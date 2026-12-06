import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cards, cardByPath, feeLabel, inr, perHundredFor, type CardData } from "../lib/data";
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
      <div className="container section">
        <h2>Card not found</h2>
        <p className="lede">No card at /cards/{bank}/{slug}. <a href="/cards" onClick={(e) => { e.preventDefault(); go("cards"); }}>Browse all cards</a>.</p>
      </div>
    );
  }
  const c: CardData = card;
  const related = cards.filter((x) => x.bankSlug === c.bankSlug && x.id !== c.id).slice(0, 3);
  const v = valueCard(c, { offline: spend });

  return (
    <div className="container">
      <nav className="crumbs">
        <a href="/" onClick={(e) => { e.preventDefault(); go("home"); }}>Home</a>
        <span className="sep">/</span>
        <a href="/cards" onClick={(e) => { e.preventDefault(); go("cards"); }}>Cards</a>
        <span className="sep">/</span>
        <span>{c.issuer}</span>
        <span className="sep">/</span>
        <span style={{ color: "var(--ink)" }}>{c.name}</span>
      </nav>

      <motion.header
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        style={{ display: "grid", gridTemplateColumns: c.image ? "minmax(0,1fr) 320px" : "1fr", gap: 36, alignItems: "start" }}
      >
        <div>
          <p className="kicker">{c.issuer} · {c.network}</p>
          <h1 style={{ fontSize: "clamp(30px,4.5vw,46px)", lineHeight: 1.05, margin: "8px 0 10px" }}>{c.name}</h1>
          <p style={{ color: "var(--paper-dim)", maxWidth: 560 }}>{c.rewards?.summary}</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
            {c.tags.map((t) => <span className="tag" key={t}>{t}</span>)}
          </div>
        </div>
        {c.image && (
          <figure style={{ margin: 0 }}>
            <img src={c.image.file} alt={c.image.alt} style={{ width: "100%", borderRadius: 10, border: "1px solid var(--line)", background: "#fff" }} />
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
          {c.earn ? (
            <>
              <p className="lede">
                Base value: <strong className="mono">{c.earn.rates.default ?? "—"}% back</strong> on general spend under the stated assumptions.
                Monthly spend <input
                  type="number" min={0} step={1000} value={spend}
                  onChange={(e) => setSpend(Math.max(0, Number(e.target.value) || 0))}
                  style={{ width: 110, margin: "0 6px", padding: "4px 8px", fontFamily: "var(--mono)", fontSize: 13, border: "1px solid var(--line)", borderRadius: 6 }}
                /> ₹: <strong className="mono">{inr(v.monthlyRewards)}/month</strong>, <strong className="mono">{inr(v.netYearly)}/year</strong> net of fee + GST.
              </p>
              <div className="assume">
                <strong>Assumptions.</strong> {c.earn.assumptionNote} {c.earn.capNote && <>Caps: {c.earn.capNote}</>} Fee treated at face value plus 18% GST; waivers not applied.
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
          <table className="rtable">
            <tbody>
              {related.map((r) => (
                <tr key={r.id}>
                  <td><a href={`/cards/${r.bankSlug}/${r.slug}`} onClick={(e) => { e.preventDefault(); go("card", `${r.bankSlug}/${r.slug}`); }} style={{ color: "var(--ink)", fontWeight: 600 }}>{r.name}</a></td>
                  <td className="num">{feeLabel(r)}</td>
                  <td className="num">{perHundredFor(r) !== null ? `${perHundredFor(r)}% base` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <p style={{ margin: "30px 0 10px" }}>
        <a className="btn ghost" href="/find" onClick={(e) => { e.preventDefault(); go("find"); }}>Rank this card against your spending</a>
      </p>
    </div>
  );
}
