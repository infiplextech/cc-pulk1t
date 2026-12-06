const LINKS: { r: string; label: string }[] = [
  { r: "find", label: "Find a card" },
  { r: "cards", label: "Cards" },
  { r: "compare", label: "Compare" },
  { r: "changes", label: "Changes" },
  { r: "ask", label: "Ask" },
  { r: "blog", label: "Blog" },
  { r: "methodology", label: "Methodology" },
];

export default function Nav({ route, go }: { route: string; go: (r: string, p?: string) => void }) {
  return (
    <header style={{ borderBottom: "1px solid var(--line)", background: "var(--paper)", position: "sticky", top: 0, zIndex: 20 }}>
      <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 56 }}>
        <a href="/" onClick={(e) => { e.preventDefault(); go("home"); }}
           style={{ fontFamily: "var(--serif)", fontSize: 21, color: "var(--ink)" }}>cc.pulk1t.xyz</a>
        <nav style={{ display: "flex", gap: 20 }}>
          {LINKS.map((l) => (
            <a key={l.r} href={l.r === "home" ? "/" : `/${l.r}`}
               onClick={(e) => { e.preventDefault(); go(l.r); }}
               style={{ fontSize: 13.5, color: route === l.r ? "var(--ink)" : "var(--paper-faint)", fontWeight: route === l.r ? 600 : 400, textDecoration: "none" }}>
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
