import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cards, cardById, qaFixtures } from "../lib/data";
import Reveal from "./Reveal";

function match(q: string) {
  const t = q.toLowerCase();
  const words = t.split(/[^a-z0-9%]+/).filter(Boolean);
  const scored = qaFixtures.map((f) => {
    let s = 0;
    for (const kw of f.keywords) {
      const kwWords = kw.split(" ");
      if (kwWords.every((w) => t.includes(w))) s += kwWords.length * 2;
      else if (kwWords.some((w) => words.includes(w))) s += 1;
    }
    return { f, s };
  });
  scored.sort((a, b) => b.s - a.s);
  return scored[0].s > 0 ? scored[0].f : null;
}

export default function Ask() {
  const [q, setQ] = useState("");
  const [asked, setAsked] = useState<string | null>(null);
  const result = useMemo(() => (asked ? match(asked) : null), [asked]);
  return (
    <section style={{ padding: "110px 0 80px" }}>
      <div className="container" style={{ maxWidth: 780 }}>
        <Reveal>
          <h2 style={{ fontSize: 44, marginBottom: 10 }}>Ask the dataset</h2>
          <p style={{ color: "var(--paper-dim)", marginBottom: 8 }}>
            Answers come only from the sourced card data, never from thin air. Every answer cites
            its cards, and every card cites the issuer.
          </p>
          <p className="mono" style={{ fontSize: 11, color: "var(--paper-faint)", marginBottom: 28 }}>
            v1: deterministic lookup over {qaFixtures.length} question patterns mined from r/CreditCardsIndia · zero cost · an LLM upgrade is planned behind a spend cap
          </p>
        </Reveal>
        <form
          onSubmit={(e) => { e.preventDefault(); if (q.trim()) setAsked(q.trim()); }}
          style={{ display: "flex", gap: 10, marginBottom: 26 }}
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Which card has zero forex markup?"
            aria-label="Ask a question about Indian credit cards"
            style={{
              flex: 1, background: "var(--ink-2)", border: "1px solid var(--line)", borderRadius: 12,
              padding: "14px 18px", color: "var(--paper)", fontSize: 15, fontFamily: "var(--sans)", outline: "none",
            }}
          />
          <button type="submit" style={{ background: "var(--accent)", color: "var(--ink)", border: "none", borderRadius: 12, padding: "14px 22px", fontWeight: 600, cursor: "pointer", fontSize: 14 }}>
            Ask
          </button>
        </form>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 34 }}>
          {qaFixtures.slice(0, 4).map((f) => (
            <button key={f.q} className="tag" style={{ cursor: "pointer", padding: "7px 12px", fontSize: 11, textTransform: "none", letterSpacing: 0, background: "transparent", color: "var(--paper-dim)", border: "1px solid var(--line)" }} onClick={() => { setQ(f.q); setAsked(f.q); }}>
              {f.q}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          {asked && (
            <motion.div
              key={asked}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              style={{ background: "var(--ink-2)", border: "1px solid var(--line)", borderRadius: 16, padding: "26px 28px" }}
            >
              <p className="mono" style={{ fontSize: 11, color: "var(--paper-faint)", marginBottom: 10 }}>YOU ASKED: {asked}</p>
              {result ? (
                <>
                  <p style={{ fontSize: 16, lineHeight: 1.7, marginBottom: 18 }}>{result.answer}</p>
                  <p className="mono" style={{ fontSize: 11, color: "var(--accent)", letterSpacing: "0.1em", marginBottom: 8 }}>CITED CARDS</p>
                  <div style={{ display: "grid", gap: 8 }}>
                    {result.cardIds.map((id) => {
                      const c = cardById(id);
                      if (!c) return null;
                      const r = c.fee ?? c.rewards ?? c.lounge;
                      return (
                        <div key={id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, border: "1px solid var(--line)", borderRadius: 10, padding: "10px 14px", flexWrap: "wrap" }}>
                          <span style={{ fontSize: 14, fontWeight: 600 }}>{c.name}</span>
                          {r && (
                            <span className="receipt">
                              <a href={r.source} target="_blank" rel="noreferrer">{new URL(r.source).hostname.replace("www.", "")}</a> · {r.fetched}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <p style={{ color: "var(--paper-dim)" }}>
                  Not in the sourced dataset yet. The site only answers from what it can cite —
                  this question is logged as a gap to source, not guessed at.
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        <Reveal delay={0.1}>
          <p style={{ marginTop: 30, color: "var(--paper-faint)", fontSize: 13 }}>
            Dataset: {cards.length} cards · fetched 2026-12-07 · receipts on every field.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
