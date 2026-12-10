import { fetched } from "../lib/data";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <span className="footer-brand">cc.pulk1t.xyz</span>
          <p className="footer-meta">
            the Indian credit cards reference · dataset fetched {fetched}
          </p>
        </div>
        <div className="footer-meta right">
          <p>built by <a href="https://pulk1t.xyz" target="_blank" rel="noreferrer" style={{ color: "var(--paper-dim)" }}>pulkit</a> · every fact with a receipt</p>
          <p>release v0.5.0 · 10 december 2026</p>
        </div>
      </div>
    </footer>
  );
}
