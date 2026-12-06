import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { inr, feeLabel, perHundredFor } from "../lib/data";
import { CATEGORIES, PRESETS, rankCards, type SpendProfile } from "../lib/value";
import { cards } from "../lib/data";

export default function Find({ go, highlight }: { go: (r: string, p?: string) => void; highlight?: string }) {
  const reduce = useReducedMotion();
  const [spend, setSpend] = useState<SpendProfile>({ ...PRESETS[0].spend });
  const [expanded, setExpanded] = useState<string | null>(highlight ?? null);
  const total = Object.values(spend).reduce((a, b) => a + (b || 0), 0);
  const ranked = useMemo(() => rankCards(spend, cards), [spend]);

  const setCat = (k: string, v: number) => setSpend((s) => ({ ...s, [k]: Math.max(0, v || 0) }));

  return (
    <div className="container">
      <div className="section">
        <p className="kicker">Find a card</p>
        <h2 style={{ fontSize: 34 }}>What is your spending worth, card by card?</h2>
        <p className="lede">
          Enter roughly what you spend each month, or start from a profile. Every card is scored on the same rules:
          effective rupee return under its stated assumptions, minus annual fee plus 18% GST. The arithmetic for each
          card expands below it. This runs in your browser; nothing is sent anywhere.
        </p>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 22 }}>
        {PRESETS.map((p) => (
          <button key={p.key} className="btn ghost" onClick={() => setSpend({ ...p.spend })}>{p.label}</button>
        ))}
        <button className="btn ghost" onClick={() => setSpend({})}>Clear</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 14, marginBottom: 30 }}>
        {CATEGORIES.map((cat) => (
          <div className="field" key={cat.key}>
            <label>{cat.label}</label>
            <input type="number" min={0} step={500} value={spend[cat.key] ?? ""} placeholder="₹"
                   onChange={(e) => setCat(cat.key, Number(e.target.value))} />
          </div>
        ))}
      </div>

      <section className="section">
        <h2>{cards.length} cards ranked for {inr(total)} a month</h2>
        <p className="lede">Net value a year, after fees and GST. Waivers are noted on card pages but not assumed here.</p>
        {ranked.map((v, i) => (
          <motion.div key={v.card.id}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: Math.min(i * 0.03, 0.3) }}
            id={`find-${v.card.id}`}
            style={{
              border: `1px solid ${v.card.id === highlight ? "var(--accent)" : "var(--line)"}`,
              borderRadius: 10, background: "#fff", padding: "14px 18px", marginBottom: 10,
            }}>
            <div style={{ display: "grid", gridTemplateColumns: "34px minmax(0,1fr) auto", gap: 14, alignItems: "center" }}>
              <span className="mono" style={{ color: "var(--paper-faint)", fontSize: 13 }}>{i + 1}</span>
              <div>
                <a href={`/cards/${v.card.bankSlug}/${v.card.slug}`}
                   onClick={(e) => { e.preventDefault(); go("card", `${v.card.bankSlug}/${v.card.slug}`); }}
                   style={{ color: "var(--ink)", fontWeight: 600 }}>{v.card.name}</a>
                <span style={{ color: "var(--paper-faint)", fontSize: 13 }}> · {v.card.issuer} · {feeLabel(v.card)}</span>
                {v.excluded && <div className="note">Base rate not yet structured from an issuer source; ranked on fee only where possible. See card page.</div>}
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="mono" style={{ fontSize: 17, fontWeight: 600 }}>{inr(v.netYearly)}</div>
                <div className="note">first year {inr(v.netFirstYear)}</div>
                <button className="btn ghost" style={{ marginTop: 6, padding: "4px 10px", fontSize: 11.5 }}
                        onClick={() => setExpanded(expanded === v.card.id ? null : v.card.id)}>
                  {expanded === v.card.id ? "Hide" : "How we got this"}
                </button>
              </div>
            </div>
            {expanded === v.card.id && (
              <div style={{ marginTop: 12, borderTop: "1px solid var(--line)", paddingTop: 12 }}>
                {v.breakdown.length > 0 ? (
                  <table className="rtable">
                    <thead><tr><th>Category</th><th>Monthly spend</th><th>Rate</th><th>Value/month</th></tr></thead>
                    <tbody>
                      {v.breakdown.map((b) => (
                        <tr key={b.label}>
                          <td>{b.label}</td>
                          <td className="num">{inr(spend[CATEGORIES.find((c) => c.label === b.label)?.key ?? ""] ?? 0)}</td>
                          <td className="num">{perHundredFor(v.card) !== null ? "see card" : ""}{v.card.earn ? "" : ""}</td>
                          <td className="num">{inr(b.monthly)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="note">No category spend matched a sourced rate for this card.</p>
                )}
                <div className="assume" style={{ marginTop: 10 }}>
                  Rewards {inr(v.annualRewards)}/yr − fee incl. GST {inr(Math.round(((v.card.fee?.annual ?? 0)) * 1.18))} = <strong>{inr(v.netYearly)}</strong>.
                  {v.card.earn && <> {v.card.earn.assumptionNote} {v.card.earn.capNote}</>}
                </div>
              </div>
            )}
          </motion.div>
        ))}
      </section>
    </div>
  );
}
