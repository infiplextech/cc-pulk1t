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
    <section className="page">
      <div className="container">
        <Reveal>
          <h2>Side by side</h2>
          <p className="lede" style={{ marginTop: 10 }}>
            One sourced line per cell. Tap a column to focus it.
          </p>
        </Reveal>
        <div className="table-wrap" style={{ border: "1px solid var(--line)", borderRadius: 16 }}>
          <table className="rtable rtable-stack pairs compare-table">
            <thead>
              <tr>
                <th>CARD</th>
                {COLS.map((col) => (
                  <th
                    key={col.id}
                    onClick={() => setActive(col.id)}
                    className={active === col.id ? "on" : ""}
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
                >
                  <td className="row-head">
                    <div className="row-link">{c.name}</div>
                    <div className="mono" style={{ fontSize: 12, color: "var(--paper-faint)" }}>{c.issuer}</div>
                  </td>
                  {COLS.map((col) => (
                    <td
                      key={col.id}
                      data-label={col.label}
                      className={active === col.id ? "on" : "dim"}
                    >
                      {cell(c, col.id)}
                    </td>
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
