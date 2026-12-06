import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { cards, feeLabel, inr } from "../lib/data";
import type { CardData } from "../lib/data";
import Reveal from "./Reveal";

function ReceiptLine({ source, fetched }: { source: string; fetched: string }) {
  const host = new URL(source).hostname.replace("www.", "");
  return (
    <span className="receipt">
      <a href={source} target="_blank" rel="noreferrer">{host}</a> · {fetched}
    </span>
  );
}

function CardFace({ c, onOpen }: { c: CardData; onOpen: () => void }) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      onClick={onOpen}
      whileHover={reduce ? {} : { y: -6, transition: { type: "spring", stiffness: 300, damping: 22 } }}
      style={{
        background: "var(--ink-2)", border: "1px solid var(--line)", borderRadius: 16,
        padding: "26px 24px", textAlign: "left", cursor: "pointer", width: "100%",
        color: "var(--paper)", fontFamily: "var(--sans)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
        <span className="mono" style={{ fontSize: 10, color: "var(--paper-faint)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
          {c.issuer}
        </span>
        <span className="tag">{c.tier}</span>
      </div>
      <h3 style={{ fontSize: 26, lineHeight: 1.15, marginBottom: 10 }}>{c.name}</h3>
      <p style={{ color: "var(--accent)", fontSize: 14, fontWeight: 600, marginBottom: 12 }}>{feeLabel(c)}</p>
      {c.rewards?.rate && <p style={{ color: "var(--paper-dim)", fontSize: 13 }}>{c.rewards.rate}</p>}
      <div style={{ marginTop: 16 }}>
        <ReceiptLine source={(c.fee ?? c.rewards)!.source} fetched={(c.fee ?? c.rewards)!.fetched} />
      </div>
    </motion.button>
  );
}

function CardSheet({ c, onClose }: { c: CardData; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.66)", zIndex: 90, display: "flex", alignItems: "flex-end", justifyContent: "center" }}
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 28 }}
        style={{
          background: "var(--ink-2)", border: "1px solid var(--line)", borderRadius: "20px 20px 0 0",
          maxWidth: 680, width: "100%", maxHeight: "84vh", overflowY: "auto", padding: "34px 32px 44px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <p className="mono" style={{ fontSize: 11, color: "var(--paper-faint)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>{c.issuer} · {c.network}</p>
            <h2 style={{ fontSize: 34 }}>{c.name}</h2>
          </div>
          <button onClick={onClose} aria-label="Close" style={{ background: "none", border: "1px solid var(--line)", color: "var(--paper-dim)", borderRadius: 8, width: 34, height: 34, cursor: "pointer", fontSize: 16 }}>×</button>
        </div>
        <div style={{ marginTop: 24, display: "grid", gap: 20 }}>
          {c.fee && (
            <div>
              <p className="mono" style={{ fontSize: 11, color: "var(--accent)", letterSpacing: "0.12em", marginBottom: 6 }}>FEES</p>
              <p style={{ fontSize: 15 }}>
                {c.fee.joining !== undefined && <>Joining {inr(c.fee.joining)}. </>}
                {c.fee.annual !== undefined && <>Annual {inr(c.fee.annual)}. </>}
                {c.fee.waiver && <span style={{ color: "var(--paper-dim)" }}>{c.fee.waiver}</span>}
              </p>
              <ReceiptLine {...c.fee} />
            </div>
          )}
          {c.rewards && (
            <div>
              <p className="mono" style={{ fontSize: 11, color: "var(--accent)", letterSpacing: "0.12em", marginBottom: 6 }}>REWARDS</p>
              {c.rewards.rate && <p style={{ fontSize: 15, fontWeight: 600 }}>{c.rewards.rate}</p>}
              <p style={{ color: "var(--paper-dim)", fontSize: 14 }}>{c.rewards.summary}</p>
              <ReceiptLine {...c.rewards} />
            </div>
          )}
          {c.lounge && (
            <div>
              <p className="mono" style={{ fontSize: 11, color: "var(--accent)", letterSpacing: "0.12em", marginBottom: 6 }}>LOUNGE ACCESS</p>
              <p style={{ fontSize: 14 }}>
                {c.lounge.domestic && <>Domestic: {c.lounge.domestic}. </>}
                {c.lounge.international && <>International: {c.lounge.international}.</>}
              </p>
              <ReceiptLine {...c.lounge} />
            </div>
          )}
          {c.forex && (
            <div>
              <p className="mono" style={{ fontSize: 11, color: "var(--accent)", letterSpacing: "0.12em", marginBottom: 6 }}>FOREX MARKUP</p>
              <p style={{ fontSize: 15 }}>{c.forex.markupPct}%</p>
              <ReceiptLine {...c.forex} />
            </div>
          )}
          {c.milestones && (
            <div>
              <p className="mono" style={{ fontSize: 11, color: "var(--accent)", letterSpacing: "0.12em", marginBottom: 6 }}>MILESTONES</p>
              <p style={{ color: "var(--paper-dim)", fontSize: 14 }}>{c.milestones.summary}</p>
              <ReceiptLine {...c.milestones} />
            </div>
          )}
          {c.welcome && (
            <div>
              <p className="mono" style={{ fontSize: 11, color: "var(--accent)", letterSpacing: "0.12em", marginBottom: 6 }}>WELCOME</p>
              <p style={{ color: "var(--paper-dim)", fontSize: 14 }}>{c.welcome.summary}</p>
              <ReceiptLine {...c.welcome} />
            </div>
          )}
          {c.exclusions && (
            <div>
              <p className="mono" style={{ fontSize: 11, color: "var(--accent-2)", letterSpacing: "0.12em", marginBottom: 6 }}>EXCLUSIONS</p>
              <p style={{ color: "var(--paper-dim)", fontSize: 14 }}>{c.exclusions.summary}</p>
              <ReceiptLine {...c.exclusions} />
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Cards() {
  const [filter, setFilter] = useState<string | null>(null);
  const [open, setOpen] = useState<CardData | null>(null);
  const tags = Array.from(new Set(cards.flatMap((c) => c.tags)));
  const shown = filter ? cards.filter((c) => c.tags.includes(filter)) : cards;
  return (
    <section style={{ padding: "110px 0 80px" }}>
      <div className="container">
        <Reveal>
          <h2 style={{ fontSize: 44, marginBottom: 10 }}>The directory</h2>
          <p style={{ color: "var(--paper-dim)", marginBottom: 26 }}>
            {cards.length} cards. Every number on every card links to the issuer page it came from.
          </p>
        </Reveal>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 30 }}>
          <button className="tag" onClick={() => setFilter(null)} style={{ cursor: "pointer", background: filter === null ? "var(--accent)" : "transparent", color: filter === null ? "var(--ink)" : "var(--paper-dim)", border: "1px solid var(--line)" }}>all</button>
          {tags.map((t) => (
            <button key={t} className="tag" onClick={() => setFilter(t === filter ? null : t)} style={{ cursor: "pointer", background: filter === t ? "var(--accent)" : "transparent", color: filter === t ? "var(--ink)" : "var(--paper-dim)", border: "1px solid var(--line)" }}>{t}</button>
          ))}
        </div>
        <motion.div layout style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 18 }}>
          <AnimatePresence mode="popLayout">
            {shown.map((c, i) => (
              <motion.div key={c.id} layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.45, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}>
                <CardFace c={c} onOpen={() => setOpen(c)} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
      <AnimatePresence>{open && <CardSheet c={open} onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  );
}
