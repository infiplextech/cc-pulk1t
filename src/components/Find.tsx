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
    <div className="container page">
      <div className="section">
        <p className="kicker">Find a card</p>
        <h2>What is your spending worth, card by card?</h2>
        <p className="lede">
          Enter roughly what you spend each month, or start from a profile. Every card is scored on the same rules:
          effective rupee return under its stated assumptions, minus annual fee plus 18% GST. The arithmetic for each
          card expands below it. This runs in your browser; nothing is sent anywhere.
        </p>
      </div>

      <div className="presets">
        {PRESETS.map((p) => (
          <button key={p.key} className="btn ghost small" onClick={() => setSpend({ ...p.spend })}>{p.label}</button>
        ))}
        <button className="btn ghost small" onClick={() => setSpend({})}>Clear</button>
      </div>

      <div className="find-grid">
        {CATEGORIES.map((cat) => (
          <div className="field" key={cat.key}>
            <label htmlFor={`spend-${cat.key}`}>{cat.label}</label>
            <input
              id={`spend-${cat.key}`}
              type="number" min={0} step={500} inputMode="numeric"
              value={spend[cat.key] ?? ""} placeholder="₹"
              onChange={(e) => setCat(cat.key, Number(e.target.value))}
            />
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
            className={`rank${v.card.id === highlight ? " hl" : ""}`}>
            <div className="rank-top">
              <span className="rank-pos">{i + 1}</span>
              <div>
                <a href={`/cards/${v.card.bankSlug}/${v.card.slug}`}
                   className="rank-name"
                   onClick={(e) => { e.preventDefault(); go("card", `${v.card.bankSlug}/${v.card.slug}`); }}>{v.card.name}</a>
                <span className="rank-meta">{v.card.issuer} · {feeLabel(v.card)}</span>
                {v.excluded && <div className="note">Base rate not yet structured from an issuer source; ranked on fee only where possible. See card page.</div>}
              </div>
              <div className="rank-value">
                <div>
                  <div className="rank-net">{inr(v.netYearly)}</div>
                  <div className="rank-fy">first year {inr(v.netFirstYear)}</div>
                </div>
                <button className="btn ghost small" style={{ marginTop: 6 }}
                        onClick={() => setExpanded(expanded === v.card.id ? null : v.card.id)}>
                  {expanded === v.card.id ? "Hide" : "How we got this"}
                </button>
              </div>
            </div>
            {expanded === v.card.id && (
              <div className="rank-body">
                {v.breakdown.length > 0 ? (
                  <div className="table-wrap">
                    <table className="rtable rtable-stack pairs">
                      <thead><tr><th>Category</th><th>Monthly spend</th><th>Rate</th><th>Value/month</th></tr></thead>
                      <tbody>
                        {v.breakdown.map((b) => (
                          <tr key={b.label}>
                            <td className="row-head">{b.label}</td>
                            <td className="num" data-label="Monthly spend">{inr(spend[CATEGORIES.find((c) => c.label === b.label)?.key ?? ""] ?? 0)}</td>
                            <td className="num" data-label="Rate">{perHundredFor(v.card) !== null ? "see card" : ""}{v.card.earn ? "" : ""}</td>
                            <td className="num" data-label="Value/month">{inr(b.monthly)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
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
