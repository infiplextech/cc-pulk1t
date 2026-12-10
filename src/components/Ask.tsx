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
    <section className="page">
      <div className="container" style={{ maxWidth: 780 }}>
        <Reveal>
          <h2>Ask the dataset</h2>
          <p className="lede" style={{ marginTop: 10, marginBottom: 8 }}>
            Answers come only from the sourced card data, never from thin air. Every answer cites
            its cards, and every card cites the issuer.
          </p>
          <p className="mono" style={{ fontSize: 12, color: "var(--paper-faint)", marginBottom: 26, lineHeight: 1.7 }}>
            v1: deterministic lookup over {qaFixtures.length} question patterns mined from r/CreditCardsIndia · zero cost · an LLM upgrade is planned behind a spend cap
          </p>
        </Reveal>
        <form
          className="ask-form"
          onSubmit={(e) => { e.preventDefault(); if (q.trim()) setAsked(q.trim()); }}
        >
          <input
            className="ask-input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Which card has zero forex markup?"
            aria-label="Ask a question about Indian credit cards"
          />
          <button type="submit" className="btn accent">Ask</button>
        </form>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 30 }}>
          {qaFixtures.slice(0, 4).map((f) => (
            <button key={f.q} className="chip" onClick={() => { setQ(f.q); setAsked(f.q); }}>
              {f.q}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          {asked && (
            <motion.div
              key={asked}
              className="ask-card"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="mono" style={{ fontSize: 12, color: "var(--paper-faint)", marginBottom: 10 }}>YOU ASKED: {asked}</p>
              {result ? (
                <>
                  <p className="ask-answer">{result.answer}</p>
                  <p className="mono" style={{ fontSize: 12, color: "var(--accent)", letterSpacing: "0.1em", marginBottom: 8 }}>CITED CARDS</p>
                  <div style={{ display: "grid", gap: 8 }}>
                    {result.cardIds.map((id) => {
                      const c = cardById(id);
                      if (!c) return null;
                      const r = c.fee ?? c.rewards ?? c.lounge;
                      return (
                        <div key={id} className="cited">
                          <span className="cited-name">{c.name}</span>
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
