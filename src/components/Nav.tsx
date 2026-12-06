import { motion } from "framer-motion";

export default function Nav({ route, go }: { route: string; go: (r: string) => void }) {
  const links = [
    ["cards", "Cards"],
    ["compare", "Compare"],
    ["ask", "Ask"],
    ["blog", "Blog"],
    ["methodology", "Methodology"],
  ] as const;
  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
        backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)",
        background: "rgba(14,13,12,0.72)", borderBottom: "1px solid var(--line)",
      }}
    >
      <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 60 }}>
        <a href="/" onClick={(e) => { e.preventDefault(); go("home"); }} style={{ display: "flex", alignItems: "baseline", gap: 8, textDecoration: "none" }}>
          <span className="serif" style={{ fontSize: 22, color: "var(--paper)" }}>cc.pulk1t.xyz</span>
          <span className="mono" style={{ fontSize: 10, color: "var(--accent)", letterSpacing: "0.1em" }}>BETA</span>
        </a>
        <div style={{ display: "flex", gap: 4 }}>
          {links.map(([id, label]) => (
            <button
              key={id}
              onClick={() => go(id)}
              style={{
                background: "none", border: "none", cursor: "pointer", padding: "8px 12px",
                color: route === id ? "var(--accent)" : "var(--paper-dim)",
                fontFamily: "var(--sans)", fontSize: 13, fontWeight: route === id ? 600 : 400,
                borderBottom: route === id ? "2px solid var(--accent)" : "2px solid transparent",
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </motion.nav>
  );
}
