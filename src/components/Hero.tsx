import { motion, useReducedMotion } from "framer-motion";
import { cards, fetched } from "../lib/data";

const ease = [0.22, 1, 0.36, 1] as const;

function CardArt() {
  const reduce = useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 340 214"
      style={{ width: "100%", maxWidth: 420, filter: "drop-shadow(0 30px 60px rgba(0,0,0,0.5))" }}
      animate={reduce ? {} : { rotate: [-2, 2, -2], y: [0, -8, 0] }}
      transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      role="img" aria-label="Illustration of a credit card with a receipt"
    >
      <defs>
        <linearGradient id="cardg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#201e1b" />
          <stop offset="100%" stopColor="#3a332a" />
        </linearGradient>
        <linearGradient id="shine" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e8b64c" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#d4633a" stopOpacity="0.7" />
        </linearGradient>
      </defs>
      <rect x="4" y="14" width="332" height="196" rx="18" fill="url(#cardg)" stroke="#4a4238" strokeWidth="1" />
      <rect x="28" y="56" width="46" height="34" rx="6" fill="none" stroke="url(#shine)" strokeWidth="2" />
      <line x1="28" y1="66" x2="74" y2="66" stroke="url(#shine)" strokeWidth="1.5" />
      <line x1="28" y1="76" x2="74" y2="76" stroke="url(#shine)" strokeWidth="1.5" />
      <line x1="28" y1="84" x2="74" y2="84" stroke="url(#shine)" strokeWidth="1.5" />
      <text x="28" y="140" fill="#cfc7ba" fontFamily="JetBrains Mono, monospace" fontSize="17" letterSpacing="4">5312 &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; 2026</text>
      <text x="28" y="178" fill="#8f887c" fontFamily="Inter, sans-serif" fontSize="11" letterSpacing="2">EVERY FACT WITH A RECEIPT</text>
      <circle cx="292" cy="166" r="20" fill="none" stroke="#e8b64c" strokeWidth="1.5" opacity="0.8" />
      <circle cx="310" cy="166" r="20" fill="none" stroke="#d4633a" strokeWidth="1.5" opacity="0.8" />
    </motion.svg>
  );
}

export default function Hero({ go }: { go: (r: string) => void }) {
  const reduce = useReducedMotion();
  return (
    <section style={{ paddingTop: 150, paddingBottom: 90, position: "relative", overflow: "hidden" }}>
      <div className="container" style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 48, alignItems: "center" }}>
        <div>
          <motion.p
            className="mono"
            style={{ color: "var(--accent)", fontSize: 12, letterSpacing: "0.14em", marginBottom: 20 }}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            THE INDIAN CREDIT CARDS REFERENCE
          </motion.p>
          <motion.h1
            style={{ fontSize: "clamp(40px, 6vw, 68px)", lineHeight: 1.04, marginBottom: 24 }}
            initial={reduce ? false : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease }}
          >
            Every card fact,{" "}
            <em style={{ color: "var(--accent)" }}>with its receipt.</em>
          </motion.h1>
          <motion.p
            style={{ color: "var(--paper-dim)", fontSize: 17, maxWidth: 480, marginBottom: 34 }}
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.35, ease }}
          >
            {cards.length} Indian credit cards, structured. Every fee, reward rate and lounge rule
            links to the issuer page it came from, with the date we fetched it. No source, no claim.
          </motion.p>
          <motion.div
            style={{ display: "flex", gap: 14, flexWrap: "wrap" }}
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease }}
          >
            <button
              onClick={() => go("cards")}
              style={{
                background: "var(--accent)", color: "var(--ink)", border: "none", cursor: "pointer",
                padding: "13px 26px", borderRadius: 10, fontSize: 14, fontWeight: 600, fontFamily: "var(--sans)",
              }}
            >
              Browse the cards
            </button>
            <button
              onClick={() => go("ask")}
              style={{
                background: "transparent", color: "var(--paper)", border: "1px solid var(--line)", cursor: "pointer",
                padding: "13px 26px", borderRadius: 10, fontSize: 14, fontWeight: 500, fontFamily: "var(--sans)",
              }}
            >
              Ask a question
            </button>
          </motion.div>
        </div>
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.4, ease }}
        >
          <CardArt />
          <p className="receipt" style={{ marginTop: 18, justifyContent: "center", width: "100%" }}>
            dataset fetched {fetched}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
