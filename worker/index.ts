/**
 * cc-ask — the optional language-model layer behind cc.pulk1t.xyz/ask.
 *
 * The site's /ask page answers from cards.json in the browser, deterministically, with citations.
 * This Worker takes the same question, runs the SAME deterministic retrieval server-side, and asks
 * a Workers AI model to rephrase that grounded answer. The model never sees anything but the rows
 * the retrieval layer selected, and its output is rejected if it introduces a number that is not
 * in those rows.
 *
 * Spend guard: Workers AI bills past 10,000 neurons a day on the Workers Paid plan. This Worker
 * keeps its own counter in KV and refuses to call the model once the day's budget is spent, so the
 * account's free allocation is never exceeded. Requests over budget get the deterministic answer.
 */

import { ask, type AskResult } from "../src/lib/ask";

export interface Env {
  AI: Ai;
  ASK_KV: KVNamespace;
  MODEL_ENABLED?: string;
  DAILY_NEURON_BUDGET?: string;
  ALLOWED_ORIGIN?: string;
}

const MODEL = "@cf/meta/llama-3.1-8b-instruct-fp8-fast";
// Neurons per token for this model: 4,119 per million in, 34,868 per million out.
const NEURONS_PER_IN_TOKEN = 4119 / 1_000_000;
const NEURONS_PER_OUT_TOKEN = 34868 / 1_000_000;
const DEFAULT_BUDGET = 7000; // leaves 3,000 of the 10,000/day free allocation as headroom
const MAX_QUESTION = 300;

const SYSTEM = [
  "You rewrite an answer for a credit-card reference site.",
  "Use ONLY the facts in the DATA block. Never add a card, a fee, a rate, a cap, a benefit or a claim that is not in DATA.",
  "Reproduce every rupee amount and percentage exactly as DATA gives it.",
  "If DATA does not answer the question, reply with exactly: NOT_IN_DATA",
  "Write at most 90 words, plain sentences, no markdown, no bullet points, no preamble, no mention of DATA.",
].join(" ");

function dayKey(): string {
  return new Date().toISOString().slice(0, 10); // UTC day, matching Cloudflare's reset at 00:00 UTC
}

function contextText(result: AskResult): string {
  const lines: string[] = [];
  for (const c of result.context ?? []) {
    const bits = [
      `CARD: ${c.name} (${c.issuer})`,
      `FEE: ${c.fee}`,
      `EARN: ${c.earn}`,
      c.forex ? `FOREX: ${c.forex}` : "",
      c.lounge ? `LOUNGE: domestic ${c.lounge.domestic ?? "not stated"}; international ${c.lounge.international ?? "not stated"}` : "",
      c.welcome ? `WELCOME: ${c.welcome}` : "",
      c.milestones ? `MILESTONES: ${c.milestones}` : "",
      c.exclusions ? `EXCLUSIONS: ${c.exclusions}` : "",
    ].filter(Boolean);
    lines.push(bits.join(" | "));
  }
  lines.push(`DETERMINISTIC ANSWER: ${result.answer}`);
  return lines.join("\n");
}

/** Every number in the model's answer must already appear in the grounded context. */
function numbersGrounded(answer: string, context: string): boolean {
  const strip = (s: string) => s.replace(/,/g, "");
  const ctx = strip(context);
  const nums = strip(answer).match(/\d+(?:\.\d+)?/g) ?? [];
  return nums.every((n) => ctx.includes(n));
}

function json(body: unknown, status = 200, origin: string | null): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...(origin ? { "access-control-allow-origin": origin, "vary": "Origin" } : {}),
    },
  });
}

async function budgetState(env: Env): Promise<{ used: number; budget: number }> {
  const budget = Number(env.DAILY_NEURON_BUDGET ?? DEFAULT_BUDGET);
  const raw = await env.ASK_KV.get(`neurons:${dayKey()}`);
  return { used: raw ? Number(raw) : 0, budget };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const allowed = env.ALLOWED_ORIGIN ?? "https://cc.pulk1t.xyz";
    const reqOrigin = request.headers.get("origin");
    const origin = reqOrigin && (reqOrigin === allowed || reqOrigin.endsWith(".cc.pulk1t.pages.dev")) ? reqOrigin : allowed;

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": origin,
          "access-control-allow-methods": "POST, GET, OPTIONS",
          "access-control-allow-headers": "content-type",
          "access-control-max-age": "86400",
        },
      });
    }

    const url = new URL(request.url);

    if (request.method === "GET") {
      const { used, budget } = await budgetState(env);
      return json({
        ok: true,
        model: env.MODEL_ENABLED === "1" ? MODEL : null,
        enabled: env.MODEL_ENABLED === "1",
        day: dayKey(),
        neuronsUsedToday: used,
        neuronBudget: budget,
        remainingQuestionsEstimate: Math.max(0, Math.floor((budget - used) / 9)),
      }, 200, origin);
    }

    if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405, origin);

    let q = "";
    try {
      const body = (await request.json()) as { q?: unknown };
      q = typeof body.q === "string" ? body.q.trim().slice(0, MAX_QUESTION) : "";
    } catch {
      return json({ ok: false, error: "bad_json" }, 400, origin);
    }
    if (!q) return json({ ok: false, error: "empty_question" }, 400, origin);

    // 1. Deterministic retrieval, the same code the site runs in the browser.
    const result = ask(q);
    if (!result.ok) {
      // The dataset does not hold an answer: the model must not invent one.
      return json({ ok: false, reason: "not_in_dataset", answer: result.answer, intent: result.intent }, 200, origin);
    }

    if (env.MODEL_ENABLED !== "1") {
      return json({ ok: false, reason: "model_disabled", answer: result.answer, intent: result.intent }, 200, origin);
    }

    // 2. Spend guard, checked before anything can bill.
    const { used, budget } = await budgetState(env);
    if (used >= budget) {
      return json({
        ok: false,
        reason: "daily_budget_spent",
        answer: result.answer,
        intent: result.intent,
        neuronsUsedToday: used,
        neuronBudget: budget,
      }, 200, origin);
    }

    // 3. Rephrase, grounded on the retrieved rows only.
    const context = contextText(result);
    const userMsg = `QUESTION: ${q}\n\nDATA:\n${context}`;
    let answer = "";
    let outTokens = 0;
    try {
      const res = (await env.AI.run(MODEL, {
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: userMsg },
        ],
        max_tokens: 220,
        temperature: 0.2,
      })) as { response?: string; usage?: { prompt_tokens?: number; completion_tokens?: number } };
      answer = (res.response ?? "").trim();
      outTokens = res.usage?.completion_tokens ?? Math.ceil(answer.length / 4);
    } catch {
      return json({ ok: false, reason: "model_error", answer: result.answer, intent: result.intent }, 200, origin);
    }

    // 4. Reject anything that invented a number, or refused, and fall back to the sourced answer.
    const clean = answer && !/^NOT_IN_DATA/i.test(answer) && numbersGrounded(answer, context);
    if (!clean) {
      return json({
        ok: false,
        reason: "ungrounded_model_output",
        answer: result.answer,
        intent: result.intent,
      }, 200, origin);
    }

    // 5. Record what this request cost, so the next one sees it.
    const inTokens = Math.ceil((SYSTEM.length + userMsg.length) / 4);
    const neurons = Math.ceil(inTokens * NEURONS_PER_IN_TOKEN + outTokens * NEURONS_PER_OUT_TOKEN) + 2;
    await env.ASK_KV.put(`neurons:${dayKey()}`, String(used + neurons), { expirationTtl: 172800 });

    return json({
      ok: true,
      answer: clean ? answer : result.answer,
      deterministic: result.answer,
      intent: result.intent,
      model: MODEL,
      neurons: neurons,
      neuronsUsedToday: used + neurons,
      neuronBudget: budget,
    }, 200, origin);
  },
};
