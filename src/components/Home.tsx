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
            <div className="table-wrap">
              <table className="rtable rtable-stack">
                <thead>
                  <tr>
                    <th>Card</th><th>Issuer</th><th>Fee</th><th>Base value</th><th>Forex</th><th>Lounge</th>
                  </tr>
                </thead>
                <tbody>
                  {cards.map((c) => (
                    <tr key={c.id} onClick={() => go("card", `${c.bankSlug}/${c.slug}`)}>
                      <td className="row-head">
                        <a
                          className="row-link"
                          href={`/cards/${c.bankSlug}/${c.slug}`}
                          onClick={(e) => e.preventDefault()}
                        >
                          {c.name}
                        </a>
                        <span className="sub">{c.rewards?.rate?.slice(0, 80) ?? ""}</span>
                      </td>
                      <td data-label="Issuer">{c.issuer}</td>
                      <td className="num" data-label="Fee">{feeLabel(c)}</td>
                      <td className="num" data-label="Base value">{perHundredFor(c) !== null ? `${perHundredFor(c)}%` : "—"}</td>
                      <td className="num" data-label="Forex">{typeof c.forex?.markupPct === "number" ? `${c.forex.markupPct}%` : "—"}</td>
                      <td data-label="Lounge">{c.lounge?.domestic ? "Yes" : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </Reveal>

        <section className="section grid-tiles">
          {[
            { r: "find", t: "Find your card", d: "Enter monthly spend by category; cards ranked by net rupee value after fees and GST." },
            { r: "compare", t: "Compare", d: "Two cards side by side: fees, rewards, lounge, forex, with receipts." },
            { r: "ask", t: "Ask", d: "Questions from r/CreditCardsIndia, answered from the sourced dataset." },
            { r: "changes", t: "Changes log", d: "Verified devaluations and fee changes, newest first." },
          ].map((x) => (
            <a key={x.r} className="tile" href={`/${x.r}`} onClick={(e) => { e.preventDefault(); go(x.r); }}>
              <strong>{x.t}</strong>
              <span>{x.d}</span>
            </a>
          ))}
        </section>
      </div>
    </div>
  );
}
