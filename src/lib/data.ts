import cardsJson from "../data/cards.json";
import qaJson from "../data/qa.json";
import pvJson from "../data/point-values.json";
import changesJson from "../data/changes.json";

export interface Receipt { source: string; fetched: string }
export interface CardFee extends Receipt { joining?: number; annual?: number; waiver?: string }
export interface CardImage { file: string; alt: string; credit: string; source: string; fetched: string }
export interface Earn extends Receipt {
  rates: Record<string, number | null>;
  /** When the headline rate only applies to one spending category (e.g. UPI), name it here. */
  baseRate?: { cat: string; label: string };
  /** What each category rate actually covers. A narrow rate applies at one merchant, portal or programme only. */
  rateScope?: Record<string, { narrow?: boolean; note: string }>;
  cap?: number;
  caps?: Record<string, number>;
  capNote?: string;
  assumptionNote: string;
  /** Set when the issuer pays points but publishes no rupee value for them: shown in plain words instead of a % back. */
  pointsNote?: string;
  /** Set when the issuer pays by spend milestone rather than per rupee spent: no per-100 rate exists, so it is shown instead of one. */
  milestone?: { programme: string; conversion: string; how: string; why: string };
}
export interface CardData {
  id: string; slug: string; bankSlug: string; name: string; issuer: string; network: string; tier: string;
  fee?: CardFee;
  rewards?: Receipt & { rate?: string; summary: string };
  lounge?: Receipt & { domestic?: string; international?: string; network?: string };
  forex?: Receipt & { markupPct: number };
  welcome?: Receipt & { summary: string };
  milestones?: Receipt & { summary: string };
  exclusions?: Receipt & { summary: string };
  image: CardImage | null;
  suits: string[];
  earn: Earn | null;
  tags: string[];
}
export interface QA { q: string; keywords: string[]; cardIds: string[]; answer: string }
export interface Change { date: string; card: string; change: string; source: string; type: string }

export const cards = cardsJson.cards as CardData[];
export const fetched = cardsJson.meta.fetched;
export const qaFixtures = qaJson as QA[];
export const pointValues = pvJson;
export const changes = (changesJson.changes as Change[]).sort((a, b) => b.date.localeCompare(a.date));
export const cardById = (id: string) => cards.find((c) => c.id === id);
export const cardByPath = (bank: string, slug: string) => cards.find((c) => c.bankSlug === bank && c.slug === slug);
export const bankName = (slug: string) => cards.find((c) => c.bankSlug === slug)?.issuer ?? slug;

export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export function feeLabel(c: CardData): string {
  if (!c.fee) return "See issuer";
  if (c.fee.joining === 0 && c.fee.annual === 0) return "Lifetime free";
  const parts: string[] = [];
  if (c.fee.joining) parts.push(`${inr(c.fee.joining)} joining`);
  if (c.fee.annual) parts.push(`${inr(c.fee.annual)}/yr`);
  return parts.join(" + ") || "See issuer";
}

export function annualFeeInclGst(c: CardData): number {
  return Math.round((c.fee?.annual ?? 0) * 1.18);
}
export function firstYearFeeInclGst(c: CardData): number {
  return Math.round(((c.fee?.annual ?? 0) + (c.fee?.joining ?? 0)) * 1.18);
}

/** The base-value cell: the general-spend rate, or a conditional rate with its condition spelled out. */
export function baseLabel(c: CardData): string {
  const d = c.earn?.rates.default;
  const b = c.earn?.baseRate;
  if (b && c.earn) {
    const r = c.earn.rates[b.cat];
    if (typeof r === "number") return `${r}% ${b.label}`;
  }
  if (typeof d === "number") return `${d}%`;
  if (c.earn?.milestone) return "milestone value";
  if (c.earn?.pointsNote) return "points only";
  return "—";
}

export function perHundredFor(c: CardData): number | null {
  if (!c.earn) return null;
  const v = c.earn.rates.default;
  return v === undefined ? null : v;
}
