import { cards, fetched, feeLabel, perHundredFor } from "../lib/data";
import Reveal from "./Reveal";

export default function Home({ go }: { go: (r: string, p?: string) => void }) {
  return (
    <div>
      <header className="masthead">
        <div className="container">
          <p className="kicker">The Indian credit cards reference</p>
          <h1>Every card, valued in rupees.</h1>
          <p className="deck">
            {cards.length} Indian credit cards with every fee, earn rate and benefit sourced from the issuer's own
            page or terms document, converted into rupees under stated assumptions, and updated {fetched}.
            No affiliate links, no sponsored rankings.
          </p>
        </div>
      </header>

      <div className="container">
        <Reveal>
          <section className="section">
            <h2>All cards</h2>
            <p className="lede">
              Net value depends on where you spend. The base column is the effective rupee return on general
              spend under each card's stated assumptions. Open a card for fees, waivers, caps, exclusions and receipts.
            </p>
            <div style={{ overflowX: "auto" }}>
              <table className="rtable">
                <thead>
                  <tr>
                    <th>Card</th><th>Issuer</th><th>Fee</th><th>Base value</th><th>Forex</th><th>Lounge</th>
                  </tr>
                </thead>
                <tbody>
                  {cards.map((c) => (
                    <tr key={c.id} style={{ cursor: "pointer" }} onClick={() => go("card", `${c.bankSlug}/${c.slug}`)}>
                      <td>
                        <a href={`/cards/${c.bankSlug}/${c.slug}`} onClick={(e) => e.preventDefault()} style={{ color: "var(--ink)", fontWeight: 600 }}>{c.name}</a>
                        <span className="sub">{c.rewards?.rate?.slice(0, 80) ?? ""}</span>
                      </td>
                      <td>{c.issuer}</td>
                      <td className="num">{feeLabel(c)}</td>
                      <td className="num">{perHundredFor(c) !== null ? `${perHundredFor(c)}%` : "—"}</td>
                      <td className="num">{typeof c.forex?.markupPct === "number" ? `${c.forex.markupPct}%` : "—"}</td>
                      <td>{c.lounge?.domestic ? "Yes" : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </Reveal>

        <section className="section" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14 }}>
          {[
            { r: "find", t: "Find your card", d: "Enter monthly spend by category; cards ranked by net rupee value after fees and GST." },
            { r: "compare", t: "Compare", d: "Two cards side by side: fees, rewards, lounge, forex, with receipts." },
            { r: "ask", t: "Ask", d: "Questions from r/CreditCardsIndia, answered from the sourced dataset." },
            { r: "changes", t: "Changes log", d: "Verified devaluations and fee changes, newest first." },
          ].map((x) => (
            <a key={x.r} href={`/${x.r}`} onClick={(e) => { e.preventDefault(); go(x.r); }}
               style={{ display: "block", border: "1px solid var(--line)", borderRadius: 10, padding: "16px 18px", background: "#fff", color: "var(--ink)" }}>
              <strong style={{ display: "block", marginBottom: 4 }}>{x.t}</strong>
              <span style={{ fontSize: 13, color: "var(--paper-dim)" }}>{x.d}</span>
            </a>
          ))}
        </section>
      </div>
    </div>
  );
}
