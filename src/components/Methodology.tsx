import Reveal from "./Reveal";
import { cards, fetched } from "../lib/data";

const rules = [
  ["No source, no claim", "Every fee, reward rate, lounge rule and cap links to the issuer page it came from, with the date we fetched it. Fields we could not source are left out, not estimated."],
  ["Issuer pages first", "Primary sources only: bank product pages, MITC and schedule-of-charges documents. Blogs and forums are leads, never citations."],
  ["Dated receipts", "Card terms change without notice. Every receipt carries its fetch date so you can judge staleness, and the dataset is re-fetched on a schedule."],
  ["Neutral by design", "No sponsored placement. If affiliate partnerships are added, partner links are labelled and never change the data or the order."],
  ["Devaluation log", "When an issuer nerfs a card, the change is logged as a dated entry, so the history of a card is visible, not just its current state."],
];

export default function Methodology() {
  return (
    <section style={{ padding: "110px 0 80px" }}>
      <div className="container" style={{ maxWidth: 780 }}>
        <Reveal>
          <h2 style={{ fontSize: 44, marginBottom: 10 }}>How the data works</h2>
          <p style={{ color: "var(--paper-dim)", marginBottom: 36 }}>
            {cards.length} cards · dataset fetched {fetched} · five rules hold the site up.
          </p>
        </Reveal>
        <div style={{ display: "grid", gap: 16 }}>
          {rules.map(([h, p], i) => (
            <Reveal key={h} delay={i * 0.06}>
              <div style={{ background: "var(--ink-2)", border: "1px solid var(--line)", borderRadius: 14, padding: "22px 24px" }}>
                <p style={{ fontWeight: 600, fontSize: 16, marginBottom: 6 }}>
                  <span className="mono" style={{ color: "var(--accent)", fontSize: 12, marginRight: 10 }}>0{i + 1}</span>
                  {h}
                </p>
                <p style={{ color: "var(--paper-dim)", fontSize: 14 }}>{p}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.2}>
          <p style={{ marginTop: 30, color: "var(--paper-faint)", fontSize: 13 }}>
            This site is a reference, not financial advice. Card terms belong to the issuers; check the linked page before you apply.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
