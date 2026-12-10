import { cards, feeLabel, perHundredFor, bankName } from "../lib/data";
import Reveal from "./Reveal";

export default function Cards({ go }: { go: (r: string, p?: string) => void }) {
  const banks = [...new Set(cards.map((c) => c.bankSlug))];
  return (
    <div className="container page">
      <div className="section">
        <p className="kicker">Directory</p>
        <h2>All {cards.length} cards</h2>
        <p className="lede">Grouped by issuer. Every fact on the card pages carries its issuer source and fetch date.</p>
      </div>
      {banks.map((b) => (
        <Reveal key={b}>
          <section className="section">
            <h2>{bankName(b)}</h2>
            <div className="table-wrap">
              <table className="rtable rtable-stack">
                <thead><tr><th>Card</th><th>Fee</th><th>Base value</th><th>Forex</th></tr></thead>
                <tbody>
                  {cards.filter((c) => c.bankSlug === b).map((c) => (
                    <tr key={c.id} onClick={() => go("card", `${c.bankSlug}/${c.slug}`)}>
                      <td className="row-head">
                        <a
                          className="row-link"
                          href={`/cards/${c.bankSlug}/${c.slug}`}
                          onClick={(e) => e.preventDefault()}
                        >
                          {c.name}
                        </a>
                      </td>
                      <td className="num" data-label="Fee">{feeLabel(c)}</td>
                      <td className="num" data-label="Base value">{perHundredFor(c) !== null ? `${perHundredFor(c)}%` : "—"}</td>
                      <td className="num" data-label="Forex">{typeof c.forex?.markupPct === "number" ? `${c.forex.markupPct}%` : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </Reveal>
      ))}
    </div>
  );
}
