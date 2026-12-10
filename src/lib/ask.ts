import { cards, cardById, feeLabel, baseLabel, inr, type CardData } from "./data";
import { CATEGORIES, valueCard, type SpendProfile } from "./value";

/**
 * Retrieval and answer layer for the Ask page.
 *
 * Everything here is deterministic: the answer text is assembled from fields that exist in
 * cards.json, and each citation carries the issuer source of the field it used. When the
 * question asks for something the dataset does not hold, the layer says so and names what it
 * does hold. No model is involved, so nothing here can invent a number.
 */

export interface AskField { label: string; value: string }
export interface AskCitation {
  cardId: string;
  name: string;
  path: string;
  fields: AskField[];
  source: string;
  fetched: string;
}
export interface AskContextCard {
  id: string;
  name: string;
  issuer: string;
  fee: string;
  earn: string;
  forex: string | null;
  lounge: { domestic: string | null; international: string | null } | null;
  welcome: string | null;
  milestones: string | null;
  exclusions: string | null;
  sources: string[];
}
export interface AskResult {
  ok: boolean;
  intent: string;
  answer: string;
  citations: AskCitation[];
  basis: string;
  gaps?: string[];
  /** The grounded bundle an optional language model would be allowed to rephrase. */
  context?: AskContextCard[];
}

const lc = (s: string) => s.toLowerCase();
const tokenize = (s: string) => lc(s).split(/[^a-z0-9%₹]+/).filter(Boolean);
const GENERIC = new Set(["card", "cards", "credit", "bank", "india", "the", "of", "a", "an", "and", "edition", "pay", "limited", "ltd"]);

/** Spend-category words are not card names: "travel" must not pick the Amex Travel card. */


const CATEGORY_WORDS: Record<string, string[]> = {
  amazon: ["amazon"],
  flipkart: ["flipkart"],
  myntra: ["myntra"],
  online: ["online", "ecommerce", "e-commerce", "shopping", "internet"],
  groceries: ["grocery", "groceries", "supermarket", "supermarkets"],
  food: ["food", "dining", "restaurant", "restaurants", "swiggy", "zomato"],
  travel: ["travel", "flight", "flights", "hotel", "hotels", "airline", "airlines", "airfare"],
  fuel: ["fuel", "petrol", "diesel"],
  bills: ["bill", "bills", "utility", "utilities", "insurance"],
  upi: ["upi", "rupay"],
  offline: ["offline", "store", "pos", "swipe"],
  intl: ["international", "foreign", "abroad", "overseas"],
};
const CATEGORY_TOKENS = new Set(Object.values(CATEGORY_WORDS).flat());

/** How many card names use a token: a token shared by many cards ("travel", "hdfc") cannot name one. */
const TOKEN_DF = (() => {
  const df = new Map<string, number>();
  for (const c of cards) {
    for (const t of new Set(tokenize(c.name).filter((x) => !GENERIC.has(x)))) df.set(t, (df.get(t) ?? 0) + 1);
  }
  return df;
})();

type Attr = "fee" | "forex" | "lounge" | "earn" | "welcome" | "milestones" | "exclusions" | "network";

const ATTR_WORDS: { attr: Attr; words: string[] }[] = [
  { attr: "fee", words: ["fee", "fees", "annual", "joining", "charges", "cost", "costs", "price", "expensive", "cheap", "cheapest"] },
  { attr: "forex", words: ["forex", "markup", "mark-up", "foreign", "abroad", "overseas"] },
  { attr: "lounge", words: ["lounge", "lounges", "airport", "priority"] },
  { attr: "welcome", words: ["welcome", "signup", "sign-up"] },
  { attr: "milestones", words: ["milestone", "milestones", "threshold", "spend target"] },
  { attr: "exclusions", words: ["exclusion", "exclusions", "excluded", "surcharge", "not earn", "no rewards"] },
  { attr: "network", words: ["network", "visa", "mastercard", "rupay", "amex", "american express", "diners"] },
  { attr: "earn", words: ["earn", "earns", "earning", "rate", "rates", "cashback", "reward", "rewards", "points", "value", "%"] },
];

const ASC_WORDS = ["cheapest", "lowest", "least", "minimum", "smallest", "cheap", "low", "zero", "no", "nil"];
const DESC_WORDS = ["highest", "best", "most", "maximum", "max", "top", "largest", "greatest"];
const LIST_WORDS = ["which cards", "what cards", "list", "show me", "all cards", "any card", "how many", "give me"];

/** Topics people ask about that the dataset deliberately does not hold. */
const UNSUPPORTED: { match: RegExp; topic: string }[] = [
  { match: /\b(credit score|cibil|eligibility|eligible|approval|approve|income|salary)\b/, topic: "eligibility rules and credit-score cut-offs" },
  { match: /\b(movie|movies|tickets|bookmyshow|pvr|inox)\b/, topic: "movie and entertainment offers" },
  { match: /\b(offer|offers|deal|deals|discount|discounts|coupon)\b/, topic: "running offers and merchant discounts" },
  { match: /\b(interest rate|emi|interest|loan against|balance transfer)\b/, topic: "interest rates, EMI and loan terms" },
  { match: /\b(apply|application|document|documents|kyc)\b/, topic: "how to apply and what documents are needed" },
  { match: /\b(customer care|helpline|phone number|contact|email)\b/, topic: "issuer contact details" },
  { match: /\b(add-on|addon|supplementary|family card)\b/, topic: "add-on and supplementary card rules" },
];

const FIELD_LABEL: Record<Attr, string> = {
  fee: "a fee",
  forex: "a forex markup",
  lounge: "lounge access",
  earn: "a sourced earn rate",
  welcome: "a welcome benefit",
  milestones: "milestone benefits",
  exclusions: "an exclusions note",
  network: "network details",
};

const BASIS = "Answered from the sourced card rows in cards.json, one row per card, each carrying the issuer page it came from.";

function hasWord(tokens: string[], words: string[]) {
  return words.some((w) => (w.includes(" ") ? tokens.join(" ").includes(w) : tokens.includes(w)));
}

function detectAttr(tokens: string[]): Attr | null {
  for (const { attr, words } of ATTR_WORDS) if (hasWord(tokens, words)) return attr;
  return null;
}

function detectCategory(tokens: string[]): string | null {
  for (const [cat, words] of Object.entries(CATEGORY_WORDS)) if (words.some((w) => tokens.includes(w))) return cat;
  return null;
}

function detectDirection(tokens: string[]): "asc" | "desc" | null {
  if (hasWord(tokens, ASC_WORDS)) return "asc";
  if (hasWord(tokens, DESC_WORDS)) return "desc";
  return null;
}

function cardTokens(c: CardData): string[] {
  return tokenize(`${c.name} ${c.slug}`).filter((t) => !GENERIC.has(t) && (TOKEN_DF.get(t) ?? 99) <= 3);
}

/** Cards named in the question, most distinctive first. Issuer words alone never name a card. */
function namedCards(tokens: string[], ranking = false): CardData[] {
  const qt = new Set(tokens.filter((t) => t.length > 2 && !GENERIC.has(t)));
  const scored: { c: CardData; s: number }[] = [];
  for (const c of cards) {
    let s = 0;
    for (const t of cardTokens(c)) {
      if (ranking && CATEGORY_TOKENS.has(t)) continue;
      if (qt.has(t)) s += t.length >= 5 ? 2 : 1;
    }
    if (s > 0) scored.push({ c, s });
  }
  scored.sort((a, b) => b.s - a.s);
  if (!scored.length) return [];
  const top = scored[0].s;
  return scored.filter((x) => x.s === top).map((x) => x.c);
}

function scopeOf(c: CardData, cat: string) {
  return c.earn?.rateScope?.[cat] ?? null;
}

/** Rupee cap per cycle for a category, when the row states one. */
function capOf(c: CardData, cat: string): number | null {
  const caps = c.earn?.caps;
  if (!caps) return null;
  const v = caps[cat] ?? caps.default;
  return typeof v === "number" ? v : null;
}

function rateFor(c: CardData, cat: string): number | null {
  const r = c.earn?.rates?.[cat];
  return typeof r === "number" ? r : null;
}
function baseRate(c: CardData): number | null {
  if (!c.earn) return null;
  const b = c.earn.baseRate;
  return b ? rateFor(c, b.cat) : rateFor(c, "default");
}
function forexOf(c: CardData): number | null {
  return typeof c.forex?.markupPct === "number" ? c.forex.markupPct : null;
}
function isLifetimeFree(c: CardData): boolean {
  return !!c.fee && (c.fee.joining ?? 0) === 0 && (c.fee.annual ?? 0) === 0;
}

function cite(c: CardData, fields: AskField[], receipt?: { source: string; fetched: string }): AskCitation {
  const r = receipt ?? c.fee ?? c.earn ?? c.rewards ?? c.lounge ?? undefined;
  return {
    cardId: c.id,
    name: c.name,
    path: `/cards/${c.bankSlug}/${c.slug}`,
    fields,
    source: r?.source ?? "",
    fetched: r?.fetched ?? "",
  };
}

function contextCard(c: CardData): AskContextCard {
  const sources = [c.fee, c.earn, c.forex, c.lounge, c.welcome, c.milestones, c.exclusions]
    .map((x) => x?.source)
    .filter((x): x is string => !!x);
  return {
    id: c.id,
    name: c.name,
    issuer: c.issuer,
    fee: feeLabel(c),
    earn: c.earn ? (c.earn.pointsNote ? c.earn.pointsNote : baseLabel(c)) : "not in dataset",
    forex: forexOf(c) === null ? null : `${forexOf(c)}%`,
    lounge: c.lounge ? { domestic: c.lounge.domestic ?? null, international: c.lounge.international ?? null } : null,
    welcome: c.welcome?.summary ?? null,
    milestones: c.milestones?.summary ?? null,
    exclusions: c.exclusions?.summary ?? null,
    sources,
  };
}

function joinNames(list: string[]): string {
  if (list.length <= 1) return list[0] ?? "";
  return `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`;
}

const HOLDS = "It holds, for each of the 82 cards: joining and annual fee with waiver rules, earn rates by spend category with caps, forex markup, lounge access, welcome and milestone benefits, exclusions, network and who the card suits.";

function refusal(topic?: string): AskResult {
  return {
    ok: false,
    intent: "unknown",
    answer: topic
      ? `The dataset does not hold ${topic}, so there is nothing to answer from. ${HOLDS} It also holds nothing on live offers, or on cards outside these 82.`
      : `The dataset does not hold an answer to that question. ${HOLDS} It holds nothing on eligibility rules, live offers, or cards outside these 82.`,
    citations: [],
    basis: BASIS,
    gaps: ["Question did not map to a field the dataset holds. It is logged as a gap to source rather than guessed at."],
    context: [],
  };
}

function earnText(c: CardData): string {
  if (c.earn?.pointsNote) return c.earn.pointsNote;
  if (c.earn) return `${baseLabel(c)} on general spend`;
  return "not in dataset";
}

function feeText(c: CardData): string {
  return feeLabel(c);
}

function fieldFor(c: CardData, attr: Attr): { fields: AskField[]; sentence: string; receipt?: { source: string; fetched: string } } | null {
  if (attr === "fee") {
    const fields: AskField[] = [{ label: "Fee", value: feeText(c) }];
    if (c.fee?.waiver) fields.push({ label: "Waiver", value: c.fee.waiver });
    return { fields, sentence: `${c.name}: ${feeText(c)}.${c.fee?.waiver ? ` ${c.fee.waiver}` : ""}`, receipt: c.fee };
  }
  if (attr === "forex") {
    const m = forexOf(c);
    if (m === null) return null;
    return { fields: [{ label: "Forex markup", value: `${m}%` }], sentence: `${c.name} charges a ${m}% forex markup.`, receipt: c.forex };
  }
  if (attr === "lounge") {
    if (!c.lounge) return null;
    const parts = [c.lounge.domestic && `domestic: ${c.lounge.domestic}`, c.lounge.international && `international: ${c.lounge.international}`].filter(Boolean);
    return {
      fields: [{ label: "Domestic", value: c.lounge.domestic ?? "not stated" }, { label: "International", value: c.lounge.international ?? "not stated" }],
      sentence: `${c.name} lounge access. ${parts.join("; ")}.`,
      receipt: c.lounge,
    };
  }
  if (attr === "welcome" || attr === "milestones" || attr === "exclusions") {
    const row = attr === "welcome" ? c.welcome : attr === "milestones" ? c.milestones : c.exclusions;
    if (!row) return null;
    return { fields: [{ label: attr, value: row.summary }], sentence: `${c.name}: ${row.summary}`, receipt: row };
  }
  if (attr === "network") {
    return { fields: [{ label: "Network", value: c.network }], sentence: `${c.name} runs on ${c.network}.` };
  }
  // earn
  if (!c.earn) return null;
  const fields: AskField[] = [{ label: "Earn", value: earnText(c) }];
  if (c.earn.capNote) fields.push({ label: "Caps", value: c.earn.capNote });
  if (c.earn.pointsNote) return { fields, sentence: `${c.name}: ${c.earn.pointsNote}`, receipt: c.earn };
  return { fields, sentence: `${c.name} pays ${earnText(c)}.${c.earn.capNote ? ` ${c.earn.capNote}` : ""}`, receipt: c.earn };
}

function parseAmount(q: string): number | null {
  const m = lc(q).replace(/,/g, "").match(/(?:₹|rs\.?\s*)?(\d+(?:\.\d+)?)\s*(k|thousand|lakh|lac|l)?\b/);
  if (!m) return null;
  const n = Number(m[1]);
  if (!Number.isFinite(n) || n < 500) return null;
  const unit = m[2];
  if (unit === "k" || unit === "thousand") return n * 1000;
  if (unit === "lakh" || unit === "lac" || unit === "l") return n * 100000;
  return n;
}

function issuerInQuestion(tokens: string[]): string | null {
  const qt = tokens.join(" ");
  const found = [...new Set(cards.map((c) => c.issuer))].filter((iss) => {
    const words = tokenize(iss).filter((t) => !GENERIC.has(t));
    return words.length > 0 && words.every((w) => qt.includes(w));
  });
  return found.length ? found.sort((a, b) => b.length - a.length)[0] : null;
}

function rankBySpend(cat: string, amount: number): AskResult | null {
  const profile: SpendProfile = { [cat]: amount };
  const ranked = cards
    .map((c) => ({ c, v: valueCard(c, profile) }))
    .filter((x) => x.v.monthlyRewards > 0)
    .sort((a, b) => b.v.netYearly - a.v.netYearly)
    .slice(0, 3);
  if (!ranked.length) return null;
  const label = CATEGORIES.find((k) => k.key === cat)?.label ?? cat;
  const sentences = ranked.map(({ c, v }) => `${c.name} at ${inr(v.monthlyRewards)} a month and ${inr(v.netYearly)} a year after fee and GST`);
  const demoted = cards
    .filter((c) => scopeOf(c, cat)?.narrow && typeof c.earn?.rates[cat] === "number")
    .sort((a, b) => (b.earn!.rates[cat] as number) - (a.earn!.rates[cat] as number))
    .slice(0, 2)
    .map((c) => `${c.name} (${c.earn?.rates[cat]}% only on ${scopeOf(c, cat)?.note})`);
  return {
    ok: true,
    intent: "spend-rank",
    answer: `On ${inr(amount)} a month of ${label.toLowerCase()}, the dataset ranks ${joinNames(sentences)}. Cards whose higher rate is limited to one merchant, portal or programme are ranked on their broad rate instead${demoted.length ? `, such as ${joinNames(demoted)}` : ""}. Fees are treated at face value plus 18% GST and waivers are not applied.`,
    citations: ranked.map(({ c, v }) => cite(c, [
      { label: `${label} rate`, value: `${rateFor(c, cat) ?? baseRate(c) ?? 0}%` },
      ...(scopeOf(c, cat)?.note ? [{ label: "Applies to", value: scopeOf(c, cat)!.note }] : []),
      { label: "Monthly value", value: inr(v.monthlyRewards) },
      { label: "Yearly net", value: inr(v.netYearly) },
    ])),
    basis: BASIS,
    context: ranked.map((r) => contextCard(r.c)),
  };
}

/** Answer a question from the dataset. */
export function ask(question: string): AskResult {
  const q = question.trim();
  const tokens = tokenize(q);
  if (!q) return refusal();
  const lq = lc(q);

  // 1. Whole-dataset counts.
  if (/\bhow many (cards|issuers|banks)\b/.test(lq)) {
    return {
      ok: true,
      intent: "count",
      answer: `The dataset holds ${cards.length} cards from ${new Set(cards.map((c) => c.issuer)).size} issuers. Every field carries the issuer page it came from.`,
      citations: [],
      basis: BASIS,
      context: [],
    };
  }

  // 2. Topics the dataset deliberately does not hold.
  const unsupported = UNSUPPORTED.find((u) => u.match.test(lq));
  if (unsupported) return refusal(unsupported.topic);

  // Lifetime-free list, which is asked both with and without the word "fee".
  if (/lifetime free|\bltf\b|no annual fee|zero fee|without (an )?annual fee|free cards?/.test(lq)) {
    const ltf = cards.filter(isLifetimeFree);
    return {
      ok: true,
      intent: "filter-ltf",
      answer: `${ltf.length} cards in the dataset have no joining and no annual fee: ${joinNames(ltf.slice(0, 6).map((c) => c.name))}${ltf.length > 6 ? ` and ${ltf.length - 6} more` : ""}. Each is sourced to its issuer fee page.`,
      citations: ltf.slice(0, 6).map((c) => cite(c, [{ label: "Fee", value: "Lifetime free" }], c.fee)),
      basis: BASIS,
      context: ltf.slice(0, 6).map(contextCard),
    };
  }

  // 5b. Rent and other exclusion rules, which live in the exclusions rows.
  if (/\brent\b/.test(lq)) {
    const rows = cards.filter((c) => c.exclusions && /rent/i.test(c.exclusions.summary));
    if (!rows.length) return refusal("a rent payment rule");
    return {
      ok: true,
      intent: "exclusions-rent",
      answer: `${rows.length} cards in the dataset carry a rent rule: ${joinNames(rows.slice(0, 4).map((c) => `${c.name} (${c.exclusions?.summary})`))}${rows.length > 4 ? ", and more" : ""}.`,
      citations: rows.slice(0, 4).map((c) => cite(c, [{ label: "Exclusions", value: c.exclusions?.summary ?? "" }], c.exclusions)),
      basis: BASIS,
      context: rows.slice(0, 4).map(contextCard),
    };
  }

  // Off-topic guard: a question with no card vocabulary and no named card or issuer is not ours.
  const DOMAIN = /\b(card|cards|credit|reward|rewards|cashback|point|points|fee|fees|forex|markup|lounge|bank|issuer|network|spend|spends|waiver|joining|annual|upi|rate|rates)\b/;
  const issuerMention = issuerInQuestion(tokens);
  if (!DOMAIN.test(lq) && !namedCards(tokens).length && !issuerMention) {
    return refusal("anything outside the card rows");
  }

  const cat = detectCategory(tokens);
  const attr = detectAttr(tokens);
  const dir = detectDirection(tokens);
  const ranking = /\b(best|highest|lowest|cheapest|top|most)\b/.test(lq) || /\bwhich card\b/.test(lq);
  const named = namedCards(tokens, ranking);
  const issuer = issuerInQuestion(tokens);
  const wantsList = hasWord(tokens, LIST_WORDS) || /\blist\b/.test(lq);

  // 4. Two or more named cards: side by side.
  if (named.length >= 2) {
    const picks = named.slice(0, 2);
    const rows = picks.map((c) => {
      const fields: AskField[] = [{ label: "Fee", value: feeText(c) }, { label: "Earn", value: earnText(c) }];
      if (attr === "forex") fields.push({ label: "Forex markup", value: forexOf(c) === null ? "not in dataset" : `${forexOf(c)}%` });
      if (attr === "lounge") fields.push({ label: "Lounge", value: c.lounge ? [c.lounge.domestic, c.lounge.international].filter(Boolean).join("; ") : "not in dataset" });
      return fields;
    });
    return {
      ok: true,
      intent: "compare",
      answer: `${picks[0].name}: ${feeText(picks[0])}, ${earnText(picks[0])}. ${picks[1].name}: ${feeText(picks[1])}, ${earnText(picks[1])}. Both rows carry the issuer page each figure came from.`,
      citations: picks.map((c, i) => cite(c, rows[i])),
      basis: BASIS,
      context: picks.map(contextCard),
    };
  }

  // 5. One named card: the field that was asked about, and nothing else.
  if (named.length === 1) {
    const c = named[0];
    const wanted: Attr = attr ?? "earn";
    const got = fieldFor(c, wanted);
    if (!got) {
      const label = FIELD_LABEL[wanted];
      return {
        ok: false,
        intent: `card-${wanted}`,
        answer: `The dataset does not hold ${label} for ${c.name}. The field is empty because the issuer page we read did not state it, so nothing is shown rather than a guess.`,
        citations: [cite(c, [{ label, value: "not in dataset" }])],
        basis: BASIS,
        gaps: [`No ${label} sourced for ${c.name}.`],
        context: [contextCard(c)],
      };
    }
    return { ok: true, intent: `card-${wanted}`, answer: got.sentence, citations: [cite(c, got.fields, got.receipt)], basis: BASIS, context: [contextCard(c)] };
  }

  // 3. Issuer listing.
  if (issuer && (wantsList || tokens.includes("cards") || tokens.includes("card"))) {
    const list = cards.filter((c) => c.issuer === issuer);
    return {
      ok: true,
      intent: "issuer-list",
      answer: `${list.length} ${issuer} cards in the dataset: ${joinNames(list.map((c) => `${c.name} (${feeText(c)})`))}.`,
      citations: list.slice(0, 6).map((c) => cite(c, [{ label: "Fee", value: feeText(c) }, { label: "Earn", value: earnText(c) }], c.fee)),
      basis: BASIS,
      context: list.slice(0, 6).map(contextCard),
    };
  }

  // 3b. Spend-based ranking, which beats a card name when the question states an amount and a category.
  const earlyAmount = parseAmount(q);
  if (earlyAmount && cat) {
    const ranked = rankBySpend(cat, earlyAmount);
    if (ranked) return ranked;
  }

  // 7. Spend-based ranking.
  const amount = parseAmount(q);
  if (amount && cat) {
    const ranked = rankBySpend(cat, amount);
    if (ranked) return ranked;
  }

  // 8. Category ranking, broad rates first, then the narrow ones with their limits spelled out.
  if (cat && (dir || /\bbest\b|\bwhich\b|\bwhat\b|\bhighest\b/.test(lq))) {
    const label = CATEGORIES.find((k) => k.key === cat)?.label ?? cat;
    const all = cards
      .map((c) => ({ c, r: rateFor(c, cat) }))
      .filter((x): x is { c: CardData; r: number } => typeof x.r === "number" && x.r > 0)
      .sort((a, b) => b.r - a.r);
    if (!all.length) return refusal(`a separate rate for ${label.toLowerCase()}`);
    const broad = all.filter((x) => !scopeOf(x.c, cat)?.narrow);
    const narrow = all.filter((x) => scopeOf(x.c, cat)?.narrow);
    const describe = (x: { c: CardData; r: number }) => {
      const sc = scopeOf(x.c, cat);
      const cap = capOf(x.c, cat);
      const bits = [`${x.c.name} at ${x.r}%`];
      if (sc?.note) bits.push(`on ${sc.note}`);
      if (cap !== null) bits.push(`capped at ${inr(cap)} a cycle`);
      return bits.join(", ");
    };
    const top = broad.slice(0, 3);
    const narrowTop = narrow.slice(0, 3);
    const parts: string[] = [];
    parts.push(top.length
      ? `Broadest ${label.toLowerCase()} rates in the dataset: ${joinNames(top.map(describe))}.`
      : `No card in the dataset pays a broad ${label.toLowerCase()} rate.`);
    if (narrowTop.length) {
      parts.push(`Higher rates exist but only at one merchant, portal or programme, so they do not count as a ${label.toLowerCase()} rate: ${joinNames(narrowTop.map(describe))}.`);
    }
    return {
      ok: true,
      intent: "category-rank",
      answer: parts.join(" "),
      citations: [...top, ...narrowTop].map(({ c, r }) => {
        const sc = scopeOf(c, cat);
        const cap = capOf(c, cat);
        return cite(c, [
          { label: `${label} rate`, value: `${r}%` },
          ...(sc?.note ? [{ label: "Applies to", value: `${sc.note}${sc.narrow ? " (narrow)" : ""}` }] : []),
          ...(cap !== null ? [{ label: "Cap", value: `${inr(cap)} a cycle` }] : []),
        ], c.earn ?? undefined);
      }),
      basis: BASIS,
      context: [...top, ...narrowTop].map((x) => contextCard(x.c)),
    };
  }

  // 9. Lifetime-free list.
  if (attr === "fee" && (hasWord(tokens, ["free", "ltf", "zero"]) || /lifetime free|\bltf\b|no annual fee|zero fee/.test(lq))) {
    const ltf = cards.filter(isLifetimeFree);
    return {
      ok: true,
      intent: "filter-ltf",
      answer: `${ltf.length} cards in the dataset have no joining and no annual fee: ${joinNames(ltf.slice(0, 6).map((c) => c.name))}${ltf.length > 6 ? ` and ${ltf.length - 6} more` : ""}. Each is sourced to its issuer fee page.`,
      citations: ltf.slice(0, 6).map((c) => cite(c, [{ label: "Fee", value: "Lifetime free" }], c.fee)),
      basis: BASIS,
      context: ltf.slice(0, 6).map(contextCard),
    };
  }

  // 10. Forex markup, lowest first.
  if (attr === "forex") {
    const withForex = cards.filter((c) => forexOf(c) !== null).sort((a, b) => (forexOf(a) ?? 99) - (forexOf(b) ?? 99));
    const zero = withForex.filter((c) => forexOf(c) === 0);
    const list = zero.length ? zero : withForex.slice(0, 3);
    return {
      ok: true,
      intent: "forex-rank",
      answer: `${zero.length ? `${zero.length} cards charge no forex markup: ` : "Lowest forex markup in the dataset: "}${joinNames(list.map((c) => `${c.name} (${forexOf(c)}%${isLifetimeFree(c) ? ", lifetime free" : ""})`))}.`,
      citations: list.map((c) => cite(c, [{ label: "Forex markup", value: `${forexOf(c)}%` }], c.forex)),
      basis: BASIS,
      context: list.map(contextCard),
    };
  }

  // 11. Lounge access across cards.
  if (attr === "lounge") {
    const withLounge = cards.filter((c) => c.lounge && (c.lounge.domestic || c.lounge.international));
    return {
      ok: true,
      intent: "filter-lounge",
      answer: `${withLounge.length} cards in the dataset list lounge access. ${joinNames(withLounge.slice(0, 4).map((c) => `${c.name} (${[c.lounge?.domestic ? "domestic" : null, c.lounge?.international ? "international" : null].filter(Boolean).join(" + ")})`))}${withLounge.length > 4 ? ", among others" : ""}. Open a card row for the exact wording the issuer uses.`,
      citations: withLounge.slice(0, 4).map((c) => cite(c, [{ label: "Domestic", value: c.lounge?.domestic ?? "not stated" }, { label: "International", value: c.lounge?.international ?? "not stated" }], c.lounge)),
      basis: BASIS,
      context: withLounge.slice(0, 4).map(contextCard),
    };
  }

  // 11b. Highest or lowest base reward rate across cards.
  if (attr === "earn" && dir) {
    const ranked = cards
      .map((c) => ({ c, r: baseRate(c) }))
      .filter((x): x is { c: CardData; r: number } => typeof x.r === "number" && !x.c.earn?.pointsNote)
      .sort((a, b) => (dir === "asc" ? a.r - b.r : b.r - a.r));
    if (ranked.length) {
      const top = ranked.slice(0, 3);
      return {
        ok: true,
        intent: "earn-extreme",
        answer: `${dir === "asc" ? "Lowest" : "Highest"} base reward rate in the dataset: ${joinNames(top.map(({ c, r }) => `${c.name} at ${r}%`))}. Base means general spend, before any category bonus; cards whose issuer publishes no rupee value for its points are left out of this ranking.`,
        citations: top.map(({ c, r }) => cite(c, [{ label: "Base value", value: `${r}%` }], c.earn ?? undefined)),
        basis: BASIS,
        context: top.map((x) => contextCard(x.c)),
      };
    }
  }

  // 12. Cheapest or most expensive fee.
  if (attr === "fee" && dir) {
    const sorted = [...cards.filter((c) => c.fee)].sort((a, b) => {
      const fa = (a.fee?.annual ?? 0) + (a.fee?.joining ?? 0);
      const fb = (b.fee?.annual ?? 0) + (b.fee?.joining ?? 0);
      return dir === "asc" ? fa - fb : fb - fa;
    });
    return {
      ok: true,
      intent: "fee-extreme",
      answer: `${dir === "asc" ? "Cheapest" : "Most expensive"} first-year fee in the dataset: ${sorted[0].name} at ${feeText(sorted[0])}.`,
      citations: sorted.slice(0, 3).map((c) => cite(c, [{ label: "Fee", value: feeText(c) }], c.fee)),
      basis: BASIS,
      context: sorted.slice(0, 3).map(contextCard),
    };
  }

  return refusal();
}

/** The grounded bundle an optional language model may rephrase. Empty when nothing matched. */
export function askContext(question: string): AskContextCard[] {
  return ask(question).context ?? [];
}

export const askExamples = [
  "Which card has zero forex markup?",
  "What is the annual fee on HDFC Infinia?",
  "Best card for ₹40,000 a month on travel",
  "Which cards are lifetime free?",
  "Highest reward rate on fuel",
  "Infinia vs Atlas",
  "Which ICICI cards are in the dataset?",
  "What is the rent payment rule?",
];

export { cardById };
