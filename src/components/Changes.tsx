import { changes } from "../lib/data";
import Reveal from "./Reveal";

export default function Changes() {
  return (
    <div className="container">
      <div className="section">
        <p className="kicker">Changes log</p>
        <h2 style={{ fontSize: 34 }}>Devaluations and fee changes</h2>
        <p className="lede">
          Verified changes to card terms, newest first, each with the issuer source where we saw it.
          We log what the issuer documents say; dates are the stated effective dates.
        </p>
      </div>
      <Reveal>
        <section className="section">
          {changes.map((ch, i) => (
            <div key={i} className="kv" style={{ gridTemplateColumns: "130px 1fr" }}>
              <dt className="mono" style={{ fontSize: 12.5 }}>{ch.date}</dt>
              <dd>
                <span className="tag" style={{ marginRight: 8 }}>{ch.type}</span>
                <strong>{ch.card}</strong>
                <p style={{ marginTop: 4, color: "var(--paper-dim)" }}>{ch.change}</p>
                <span className="receipt" style={{ marginTop: 6 }}>
                  <a href={ch.source} target="_blank" rel="noreferrer">issuer source</a>
                </span>
              </dd>
            </div>
          ))}
        </section>
      </Reveal>
    </div>
  );
}
