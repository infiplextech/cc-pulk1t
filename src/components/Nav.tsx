import { useEffect, useState } from "react";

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
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [route]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="site-header">
      <div className="container nav-bar">
        <a
          className="nav-brand"
          href="/"
          onClick={(e) => { e.preventDefault(); go("home"); }}
        >
          cc.pulk1t.xyz
        </a>
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="nav-panel"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="nav-toggle-bars" data-open={open ? "true" : "false"} aria-hidden="true" />
          {open ? "Close" : "Menu"}
        </button>
        <nav id="nav-panel" className={`nav-links${open ? " open" : ""}`} aria-label="Sections">
          {LINKS.map((l) => (
            <a
              key={l.r}
              href={`/${l.r}`}
              aria-current={route === l.r ? "page" : undefined}
              onClick={(e) => { e.preventDefault(); go(l.r); }}
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
