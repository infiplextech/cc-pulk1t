import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cards, cardByPath, feeLabel, baseLabel, inr, type CardData } from "../lib/data";
import { CATEGORIES } from "../lib/value";

const CATEGORY_LABEL: Record<string, string> = Object.fromEntries(CATEGORIES.map((k) => [k.key, k.label]));
import { valueCard } from "../lib/value";
import Reveal from "./Reveal";

function Receipt({ source, fetched }: { source: string; fetched: string }) {
  return (
    <span className="receipt">
      <a href={source} target="_blank" rel="noreferrer">issuer source</a> · fetched {fetched}
    </span>
  );
}

function KV({ k, children, source }: { k: string; children: React.ReactNode; source?: { source: string; fetched: string } }) {
  return (
    <div className="kv">
      <dt>{k}</dt>
      <dd>
        {children}
        {source && <div style={{ marginTop: 6 }}><Receipt {...source} /></div>}
      </dd>
    </div>
  );
}

export default function CardPage({ bank, slug, go }: { bank: string; slug: string; go: (r: string, p?: string) => void }) {
  const card = cardByPath(bank, slug);
  const reduce = useReducedMotion();
  const [spend, setSpend] = useState(30000);

  if (!card) {
    return (
      <div className="container page">
        <div className="section">
          <h2>Card not found</h2>
          <p className="lede">No card at /cards/{bank}/{slug}. <a href="/cards" onClick={(e) => { e.preventDefault(); go("cards"); }}>Browse all cards</a>.</p>
        </div>
      </div>
    );
  }
  const c: CardData = card;
  const related = cards.filter((x) => x.bankSlug === c.bankSlug && x.id !== c.id).slice(0, 3);
  // When a card's headline rate is conditional (e.g. only on UPI), the spend box measures that category.
  const v = valueCard(c, { [c.earn?.baseRate?.cat ?? "offline"]: spend });

  return (
    <div className="container page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="/" onClick={(e) => { e.preventDefault(); go("home"); }}>Home</a>
        <span className="sep">/</span>
        <a href="/cards" onClick={(e) => { e.preventDefault(); go("cards"); }}>Cards</a>
        <span className="sep">/</span>
        <span>{c.issuer}</span>
        <span className="sep">/</span>
        <span className="here">{c.name}</span>
      </nav>

      <motion.header
        className="card-head"
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <div>
          <p className="kicker">{c.issuer} · {c.network}</p>
          <h1>{c.name}</h1>
          <p style={{ color: "var(--paper-dim)", maxWidth: 560 }}>{c.rewards?.summary}</p>
          <div className="tag-row">
            {c.tags.map((t) => <span className="tag" key={t}>{t}</span>)}
          </div>
        </div>
        {c.image && (
          <figure className="card-art">
            <img src={c.image.file} alt={c.image.alt} />
            <figcaption className="note" style={{ marginTop: 6 }}>
              Image: {c.image.credit}. <a href={c.image.source} target="_blank" rel="noreferrer">Source</a>.
            </figcaption>
          </figure>
        )}
      </motion.header>
      {!c.image && <p className="note" style={{ marginTop: 8 }}>No official card image was published on the issuer page when we fetched it; none is shown rather than a mock-up.</p>}

      <hr className="rule" />
      <Reveal>
        <section className="section">
          <h2>Fees and waiver</h2>
          <dl>
            <KV k="Fees" source={c.fee}>
              <strong>{feeLabel(c)}</strong>
              {c.fee?.waiver && <div className="note" style={{ marginTop: 4 }}>Waiver: {c.fee.waiver}</div>}
            </KV>
            {c.forex && typeof c.forex.markupPct === "number" && <KV k="Forex markup" source={c.forex}>{c.forex.markupPct}%</KV>}
          </dl>
        </section>
      </Reveal>

      <Reveal>
        <section className="section">
          <h2>Rewards</h2>
          <dl>
            {c.rewards?.rate && <KV k="Earn rate" source={c.rewards}>{c.rewards.rate}</KV>}
            {c.welcome && <KV k="Welcome" source={c.welcome}>{c.welcome.summary}</KV>}
            {c.milestones && <KV k="Milestones" source={c.milestones}>{c.milestones.summary}</KV>}
            {c.exclusions && <KV k="Exclusions" source={c.exclusions}>{c.exclusions.summary}</KV>}
          </dl>
        </section>
      </Reveal>

      {c.lounge && (
        <Reveal>
          <section className="section">
            <h2>Lounge access</h2>
            <dl>
              <KV k="Domestic" source={c.lounge}>{c.lounge.domestic ?? "—"}</KV>
              <KV k="International">{c.lounge.international ?? "—"}</KV>
            </dl>
          </section>
        </Reveal>
      )}

      <Reveal>
        <section className="section">
          <h2>What your spend is worth</h2>
          {c.earn && c.earn.milestone ? (
            <>
              <p className="lede">
                {c.earn.milestone.programme}: {c.earn.milestone.conversion}
              </p>
              <p className="lede">{c.earn.milestone.how}</p>
              <div className="assume">
                <strong>Why there is no single rate.</strong> {c.earn.milestone.why}
                <div style={{ marginTop: 6 }}><Receipt source={c.earn.source} fetched={c.earn.fetched} /></div>
              </div>
            </>
          ) : c.earn && c.earn.pointsNote ? (
            <>
              <p className="lede">{c.earn.pointsNote}</p>
              <div className="assume">
                <strong>Why no % back.</strong> {c.earn.assumptionNote}
                <div style={{ marginTop: 6 }}><Receipt source={c.earn.source} fetched={c.earn.fetched} /></div>
              </div>
            </>
          ) : c.earn ? (
            <>
              <p className="spend-line">
                Base value: <strong className="mono">{c.earn.baseRate ? baseLabel(c) : `${c.earn.rates.default ?? "—"}% back`}</strong>{c.earn.baseRate ? <> and nothing on other spend</> : <> on general spend</>} under the stated assumptions.
                Monthly spend <input
                  className="spend-input"
                  type="number" min={0} step={1000} value={spend}
                  aria-label="Monthly spend in rupees"
                  onChange={(e) => setSpend(Math.max(0, Number(e.target.value) || 0))}
                /> ₹: <strong className="mono">{inr(v.monthlyRewards)}/month</strong>, <strong className="mono">{inr(v.netYearly)}/year</strong> net of fee + GST.
              </p>
              <div className="assume">
                <strong>Assumptions.</strong> {c.earn.assumptionNote} {c.earn.capNote && <>Caps: {c.earn.capNote}</>} Fee treated at face value plus 18% GST; waivers not applied.
                {c.earn.rateScope && Object.keys(c.earn.rateScope).length > 0 && (
                  <div style={{ marginTop: 6 }}>
                    <strong>Where each rate applies.</strong>{" "}
                    {Object.entries(c.earn.rateScope)
                      .filter(([k]) => typeof c.earn!.rates[k] === "number")
                      .map(([k, v]) => `${(CATEGORY_LABEL[k] ?? k)}: ${v.note}${v.narrow ? " (narrow, not counted as a general rate)" : ""}`)
                      .join("; ")}.
                  </div>
                )}
                <div style={{ marginTop: 6 }}><Receipt source={c.earn.source} fetched={c.earn.fetched} /></div>
              </div>
            </>
          ) : (
            <p className="lede">The earn rate for this card is not yet structured from an issuer source, so no rupee figure is shown rather than a guessed one.</p>
          )}
        </section>
      </Reveal>

      <Reveal>
        <section className="section">
          <h2>Who it suits</h2>
          <ul style={{ paddingLeft: 20, color: "var(--paper-dim)", maxWidth: 620 }}>
            {c.suits.map((s, i) => <li key={i} style={{ marginBottom: 6 }}>{s}</li>)}
          </ul>
        </section>
      </Reveal>

      {related.length > 0 && (
        <section className="section">
          <h2>More from {c.issuer}</h2>
          <div className="table-wrap">
            <table className="rtable rtable-stack">
              <tbody>
                {related.map((r) => (
                  <tr key={r.id}>
                    <td className="row-head">
                      <a
                        className="row-link"
                        href={`/cards/${r.bankSlug}/${r.slug}`}
                        onClick={(e) => { e.preventDefault(); go("card", `${r.bankSlug}/${r.slug}`); }}
                      >
                        {r.name}
                      </a>
                    </td>
                    <td className="num" data-label="Fee">{feeLabel(r)}</td>
                    <td className="num" data-label="Base value">{baseLabel(r)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <p style={{ margin: "26px 0 10px" }}>
        <a className="btn ghost" href="/find" onClick={(e) => { e.preventDefault(); go("find"); }}>Rank this card against your spending</a>
      </p>
    </div>
  );
}
