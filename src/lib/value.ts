import type { CardData } from "./data";

export type SpendProfile = Record<string, number>;

export const CATEGORIES: { key: string; label: string }[] = [
  { key: "amazon", label: "Amazon" },
  { key: "flipkart", label: "Flipkart" },
  { key: "myntra", label: "Myntra" },
  { key: "online", label: "Other online shopping" },
  { key: "groceries", label: "Groceries and food apps" },
  { key: "food", label: "Food delivery and dining" },
  { key: "travel", label: "Travel" },
  { key: "fuel", label: "Fuel" },
  { key: "bills", label: "Bills and utilities" },
  { key: "upi", label: "UPI payments" },
  { key: "offline", label: "In-store and everything else" },
  { key: "intl", label: "International spends" },
];

export const PRESETS: { key: string; label: string; spend: SpendProfile }[] = [
  { key: "first", label: "First card", spend: { online: 4000, groceries: 3000, food: 2000, bills: 2500, offline: 2300 } },
  { key: "online", label: "Online shopper", spend: { amazon: 8000, flipkart: 4000, myntra: 2000, online: 6000, groceries: 4000, food: 3000, bills: 3000 } },
  { key: "travel", label: "Frequent traveller", spend: { travel: 25000, food: 6000, online: 5000, intl: 20000, offline: 10000, bills: 4000 } },
  { key: "fuel", label: "Fuel and commute", spend: { fuel: 12000, upi: 6000, groceries: 4000, bills: 3500, offline: 5500 } },
  { key: "high", label: "High spender", spend: { travel: 40000, online: 20000, amazon: 10000, food: 12000, intl: 50000, offline: 40000, bills: 10000 } },
];

export interface CardValue {
  card: CardData;
  monthlyRewards: number;
  annualRewards: number;
  netYearly: number;
  netFirstYear: number;
  breakdown: { label: string; monthly: number }[];
  excluded: boolean;
}

function rateFor(c: CardData, cat: string): number | null {
  if (!c.earn) return null;
  // A rate limited to one merchant, portal or programme cannot be assumed on general spend in
  // that category, so the general rate is used instead and the card page states the limit.
  if (c.earn.rateScope?.[cat]?.narrow) return c.earn.rates.default ?? null;
  const r = c.earn.rates[cat];
  if (r !== undefined && r !== null) return r;
  const d = c.earn.rates.default;
  return d === undefined ? null : d;
}

export function valueCard(c: CardData, spend: SpendProfile): CardValue {
  const breakdown: { label: string; monthly: number }[] = [];
  let monthly = 0;
  if (c.earn) {
    for (const cat of CATEGORIES) {
      const s = spend[cat.key] ?? 0;
      if (s <= 0) continue;
      let r = rateFor(c, cat.key);
      if (r === null) continue;
      let v = (s * r) / 100;
      const cap = c.earn.caps?.[cat.key] ?? (cat.key !== "default" ? c.earn.caps?.default : undefined);
      if (cap !== undefined && v > cap) v = cap;
      if (c.earn.cap !== undefined && monthly + v > c.earn.cap) v = Math.max(0, c.earn.cap - monthly);
      monthly += v;
      breakdown.push({ label: cat.label, monthly: v });
    }
  }
  const annualRewards = monthly * 12;
  const netYearly = annualRewards - Math.round((c.fee?.annual ?? 0) * 1.18);
  const netFirstYear = annualRewards - Math.round(((c.fee?.annual ?? 0) + (c.fee?.joining ?? 0)) * 1.18);
  return { card: c, monthlyRewards: monthly, annualRewards, netYearly, netFirstYear, breakdown, excluded: !c.earn || c.earn.rates.default === null };
}

export function rankCards(spend: SpendProfile, all: CardData[]): CardValue[] {
  return all
    .map((c) => valueCard(c, spend))
    .sort((a, b) => b.netYearly - a.netYearly);
}

export function perHundred(c: CardData): number | null {
  if (!c.earn) return null;
  const d = c.earn.rates.default;
  return d === undefined ? null : d;
}
