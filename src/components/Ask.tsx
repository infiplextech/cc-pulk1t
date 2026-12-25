import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cards, fetched } from "../lib/data";
import { ask, askExamples, type AskResult } from "../lib/ask";
import Reveal from "./Reveal";

function Cited({ c }: { c: AskResult["citations"][number] }) {
  return (
    <div className="cited">
      <a className="cited-name" href={c.path}>{c.name}</a>
      <div style={{ display: "grid", gap: 3, margin: "6px 0 2px" }}>
        {c.fields.map((f) => (
          <div key={f.label} style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
            <span className="mono" style={{ flex: "0 0 auto", fontSize: 11, letterSpacing: "0.08em", color: "var(--paper-faint)", textTransform: "uppercase" }}>{f.label}</span>
            <span style={{ fontSize: 13, color: "var(--paper-dim)", minWidth: 0 }}>{f.value}</span>
          </div>
        ))}
      </div>
      {c.source && (
        <span className="receipt">
          <a href={c.source} target="_blank" rel="noreferrer">{new URL(c.source).hostname.replace("www.", "")}</a> · {c.fetched}
        </span>
      )}
    </div>
  );
}

interface ModelReply {
  ok: boolean;
  answer?: string;
  reason?: string;
  model?: string;
  neuronsUsedToday?: number;
  neuronBudget?: number;
}

export default function Ask() {
  const [q, setQ] = useState("");
  const [asked, setAsked] = useState<string | null>(null);
  const [model, setModel] = useState<ModelReply | null>(null);
  const [pending, setPending] = useState(false);
  const runId = useRef(0);
  const result = useMemo(() => (asked ? ask(asked) : null), [asked]);

  useEffect(() => {
    if (!asked) return;
    const mine = ++runId.current;
    setModel(null);
    setPending(true);
    const controller = new AbortController();
    fetch("/api/ask", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ q: asked }),
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: ModelReply) => {
        if (runId.current === mine) setModel(data);
      })
      .catch(() => {
        if (runId.current === mine) setModel(null);
      })
      .finally(() => {
        if (runId.current === mine) setPending(false);
      });
    return () => controller.abort();
  }, [asked]);

  const rewritten = model?.ok && model.answer ? model.answer : null;

  return (
    <section className="page">
      <div className="container" style={{ maxWidth: 780 }}>
        <Reveal>
          <h2>Ask the dataset</h2>
          <p className="lede" style={{ marginTop: 10, marginBottom: 8 }}>
            Answers come only from the sourced card rows, never from general knowledge about cards.
            Every answer cites the rows it used, and every row cites the issuer page it came from.
          </p>
          <p className="mono" style={{ fontSize: 12, color: "var(--paper-faint)", marginBottom: 26, lineHeight: 1.7 }}>
            {cards.length} cards · every field receipted · retrieval runs over cards.json · a language model may rephrase the
            sourced answer, and its wording is discarded if it adds a number the rows do not hold
          </p>
        </Reveal>
        <form
          className="ask-form"
          onSubmit={(e) => { e.preventDefault(); if (q.trim()) setAsked(q.trim()); }}
        >
          <input
            className="ask-input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Which card has zero forex markup?"
            aria-label="Ask a question about Indian credit cards"
          />
          <button type="submit" className="btn accent">Ask</button>
        </form>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 30 }}>
          {askExamples.slice(0, 5).map((ex) => (
            <button key={ex} className="chip" onClick={() => { setQ(ex); setAsked(ex); }}>
              {ex}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          {asked && result && (
            <motion.div
              key={asked}
              className="ask-card"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="mono" style={{ fontSize: 12, color: "var(--paper-faint)", marginBottom: 10 }}>YOU ASKED: {asked}</p>
              {rewritten && (
                <div style={{ marginBottom: 12 }}>
                  <p className="ask-rewrite">{rewritten}</p>
                  <p className="mono" style={{ fontSize: 11, color: "var(--paper-faint)", marginTop: 6 }}>
                    Rewritten from the cited rows by {model?.model?.replace("@cf/meta/", "") ?? "a language model"} · nothing outside those rows was available to it
                    {typeof model?.neuronsUsedToday === "number" && typeof model?.neuronBudget === "number"
                      ? ` · ${model.neuronsUsedToday}/${model.neuronBudget} neurons used today`
                      : ""}
                  </p>
                </div>
              )}
              <p className="ask-answer">{result.answer}</p>
              {pending && (
                <p className="mono" style={{ fontSize: 11, color: "var(--paper-faint)", marginTop: 6 }}>rewriting from the cited rows…</p>
              )}
              {result.citations.length > 0 && (
                <>
                  <p className="mono" style={{ fontSize: 12, color: "var(--accent)", letterSpacing: "0.1em", margin: "16px 0 8px" }}>CITED ROWS</p>
                  <div style={{ display: "grid", gap: 10 }}>
                    {result.citations.map((c) => <Cited key={c.cardId} c={c} />)}
                  </div>
                </>
              )}
              {!result.ok && (
                <p className="mono" style={{ fontSize: 12, color: "var(--paper-faint)", marginTop: 14, lineHeight: 1.7 }}>
                  {result.gaps?.join(" ")}
                </p>
              )}
              <p className="mono" style={{ fontSize: 11, color: "var(--paper-faint)", marginTop: 16, lineHeight: 1.7 }}>
                {result.basis}{result.ok ? ` Matched: ${result.intent}.` : ""}
                {model && !model.ok && model.reason === "daily_budget_spent"
                  ? " The model's daily allowance is spent; this is the sourced answer."
                  : ""}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
        <Reveal delay={0.1}>
          <p style={{ marginTop: 30, color: "var(--paper-faint)", fontSize: 13 }}>
            Dataset: {cards.length} cards · fetched {fetched} · receipts on every field. If a question is
            outside the rows, the page says so instead of answering from general knowledge.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
