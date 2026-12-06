import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cards, feeLabel } from "../lib/data";
import Reveal from "./Reveal";

const COLS = [
  { id: "fee", label: "Fee" },
  { id: "rewards", label: "Rewards" },
  { id: "lounge", label: "Lounge" },
  { id: "forex", label: "Forex" },
] as const;

function cell(c: (typeof cards)[number], col: string): string {
  switch (col) {
    case "fee": return feeLabel(c);
    case "rewards": return c.rewards?.rate ?? (c.rewards ? "See issuer" : "—");
    case "lounge": {
      if (!c.lounge) return "—";
      const d = c.lounge.domestic ?? "";
      return d.length > 44 ? d.slice(0, 44) + "…" : d || "Yes";
    }
    case "forex": return typeof c.forex?.markupPct === "number" ? `${c.forex.markupPct}%` : "—";
    default: return "—";
  }
}

export default function Compare() {
  const [active, setActive] = useState<string>("fee");
  const reduce = useReducedMotion();
  return (
    <section style={{ padding: "110px 0 80px" }}>
      <div className="container">
        <Reveal>
          <h2 style={{ fontSize: 44, marginBottom: 10 }}>Side by side</h2>
          <p style={{ color: "var(--paper-dim)", marginBottom: 26 }}>
            One sourced line per cell. Tap a column to focus it.
          </p>
        </Reveal>
        <div style={{ overflowX: "auto", border: "1px solid var(--line)", borderRadius: 16 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 760 }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left", padding: "16px 18px", borderBottom: "1px solid var(--line)", fontFamily: "var(--mono)", fontSize: 11, color: "var(--paper-faint)", letterSpacing: "0.1em" }}>CARD</th>
                {COLS.map((col) => (
                  <th
                    key={col.id}
                    onClick={() => setActive(col.id)}
                    style={{
                      textAlign: "left", padding: "16px 18px", borderBottom: "1px solid var(--line)", cursor: "pointer",
                      fontFamily: "var(--mono)", fontSize: 11, letterSpacing: "0.1em",
                      color: active === col.id ? "var(--accent)" : "var(--paper-faint)",
                      background: active === col.id ? "rgba(232,182,76,0.06)" : "transparent",
                      transition: "background 0.3s",
                    }}
                  >
                    {col.label.toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cards.map((c, i) => (
                <motion.tr
                  key={c.id}
                  initial={reduce ? false : { opacity: 0, x: -14 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  style={{ borderBottom: "1px solid var(--line)" }}
                >
                  <td style={{ padding: "14px 18px" }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{c.name}</div>
                    <div className="mono" style={{ fontSize: 10, color: "var(--paper-faint)" }}>{c.issuer}</div>
                  </td>
                  {COLS.map((col) => (
                    <motion.td
                      key={col.id}
                      animate={{ opacity: active === col.id ? 1 : 0.45 }}
                      transition={{ duration: 0.3 }}
                      style={{
                        padding: "14px 18px", fontSize: 13, color: "var(--paper-dim)", maxWidth: 240,
                        background: active === col.id ? "rgba(232,182,76,0.05)" : "transparent",
                      }}
                    >
                      {cell(c, col.id)}
                    </motion.td>
                  ))}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="receipt" style={{ marginTop: 16 }}>every cell traces to the issuer pages linked from each card</p>
      </div>
    </section>
  );
}
