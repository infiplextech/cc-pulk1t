import Hero from "./Hero";
import Reveal from "./Reveal";
import { cards, fetched } from "../lib/data";

const stats = [
  { n: String(cards.length), label: "cards structured" },
  { n: "100%", label: "fields with receipts" },
  { n: "5", label: "issuers covered" },
  { n: fetched, label: "dataset fetched" },
];

export default function Home({ go }: { go: (r: string) => void }) {
  return (
    <>
      <Hero go={go} />
      <section style={{ borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)", padding: "44px 0", background: "var(--ink-2)" }}>
        <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 24 }}>
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.07}>
              <p className="serif" style={{ fontSize: 34, color: "var(--accent)" }}>{s.n}</p>
              <p className="mono" style={{ fontSize: 11, color: "var(--paper-faint)", letterSpacing: "0.08em", textTransform: "uppercase" }}>{s.label}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <section style={{ padding: "80px 0" }}>
        <div className="container">
          <Reveal>
            <h2 style={{ fontSize: 38, marginBottom: 14 }}>Three things, done properly</h2>
          </Reveal>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 18, marginTop: 30 }}>
            {[
              ["A directory you can trust", "Fees, rewards, lounge rules and caps, structured the same way for every card, each one linking back to the issuer page it came from.", "cards"],
              ["Honest comparisons", "Side-by-side tables and written comparisons built only on sourced numbers. Where a number is not published, the cell says so.", "compare"],
              ["Answers with citations", "Ask which card fits you. The answer comes from the dataset alone and shows exactly which cards, and which issuer pages, it used.", "ask"],
            ].map(([h, p, r], i) => (
              <Reveal key={h} delay={i * 0.09}>
                <button
                  onClick={() => go(r)}
                  style={{
                    width: "100%", height: "100%", textAlign: "left", background: "var(--ink-2)", border: "1px solid var(--line)",
                    borderRadius: 16, padding: "26px 26px 30px", cursor: "pointer", color: "var(--paper)", fontFamily: "var(--sans)",
                  }}
                >
                  <p className="mono" style={{ color: "var(--accent)", fontSize: 11, letterSpacing: "0.12em", marginBottom: 12 }}>0{i + 1}</p>
                  <h3 style={{ fontSize: 24, marginBottom: 10 }}>{h}</h3>
                  <p style={{ color: "var(--paper-dim)", fontSize: 14 }}>{p}</p>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
