import cardsJson from "../data/cards.json";
import qaJson from "../data/qa.json";

export interface Receipt { source: string; fetched: string }
export interface CardFee extends Receipt { joining?: number; annual?: number; waiver?: string }
export interface CardData {
  id: string; name: string; issuer: string; network: string; tier: string;
  fee?: CardFee;
  rewards?: Receipt & { rate?: string; summary: string };
  lounge?: Receipt & { domestic?: string; international?: string; network?: string };
  forex?: Receipt & { markupPct: number };
  welcome?: Receipt & { summary: string };
  milestones?: Receipt & { summary: string };
  exclusions?: Receipt & { summary: string };
  tags: string[];
}
export interface QA { q: string; keywords: string[]; cardIds: string[]; answer: string }

export const cards = cardsJson.cards as CardData[];
export const fetched = cardsJson.meta.fetched;
export const qaFixtures = qaJson as QA[];
export const cardById = (id: string) => cards.find((c) => c.id === id);

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

export function feeLabel(c: CardData): string {
  if (!c.fee) return "See issuer";
  if (c.fee.joining === 0 && c.fee.annual === 0) return "Lifetime free";
  const parts: string[] = [];
  if (c.fee.joining) parts.push(`${inr(c.fee.joining)} joining`);
  if (c.fee.annual) parts.push(`${inr(c.fee.annual)}/yr`);
  return parts.join(" + ") || "See issuer";
}
