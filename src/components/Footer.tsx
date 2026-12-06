import { fetched } from "../lib/data";

export default function Footer() {
  return (
    <footer style={{ borderTop: "1px solid var(--line)", padding: "34px 0 44px", marginTop: 40 }}>
      <div className="container" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 14, alignItems: "center" }}>
        <div>
          <span className="serif" style={{ fontSize: 18 }}>cc.pulk1t.xyz</span>
          <p className="mono" style={{ fontSize: 11, color: "var(--paper-faint)", marginTop: 4 }}>
            the Indian credit cards reference · dataset fetched {fetched}
          </p>
        </div>
        <div className="mono" style={{ fontSize: 11, color: "var(--paper-faint)", textAlign: "right" }}>
          <p>built by <a href="https://pulk1t.xyz" target="_blank" rel="noreferrer" style={{ color: "var(--paper-dim)" }}>pulkit</a> · every fact with a receipt</p>
          <p style={{ marginTop: 4 }}>release v0.1.1 · 7 december 2026</p>
        </div>
      </div>
    </footer>
  );
}
