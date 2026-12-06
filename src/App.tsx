import { useEffect, useState, useCallback } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Nav from "./components/Nav";
import Home from "./components/Home";
import Cards from "./components/Cards";
import CardPage from "./components/CardPage";
import Find from "./components/Find";
import Changes from "./components/Changes";
import Compare from "./components/Compare";
import Ask from "./components/Ask";
import { BlogIndex, BlogPost, AffiliateDisclosure } from "./components/Blog";
import Methodology from "./components/Methodology";
import Footer from "./components/Footer";
import { cardByPath } from "./lib/data";

const BASE = "cc.pulk1t.xyz";

function parseRoute(): { route: string; param?: string; highlight?: string } {
  const p = window.location.pathname.replace(/\/+$/, "") || "/";
  const highlight = new URLSearchParams(window.location.search).get("highlight") ?? undefined;
  if (p.startsWith("/blog/")) return { route: "post", param: p.split("/blog/")[1] };
  if (p.startsWith("/cards/")) {
    const [bank, slug] = p.split("/cards/")[1].split("/");
    if (bank && slug) return { route: "card", param: `${bank}/${slug}` };
    return { route: "cards" };
  }
  if (p === "/") return { route: "home" };
  const r = p.slice(1);
  return ["cards", "compare", "ask", "blog", "methodology", "find", "changes"].includes(r) ? { route: r, highlight } : { route: "home" };
}

function titleFor(route: string, param?: string): string {
  if (route === "card" && param) {
    const [bank, slug] = param.split("/");
    const c = cardByPath(bank, slug);
    if (c) return `${c.name} - fees, rewards, value in rupees - ${BASE}`;
  }
  const t: Record<string, string> = {
    home: `Indian credit cards, valued in rupees - ${BASE}`,
    cards: `All cards - ${BASE}`,
    find: `Find a card for your spending - ${BASE}`,
    changes: `Changes and devaluations - ${BASE}`,
    compare: `Compare cards - ${BASE}`,
    ask: `Ask - ${BASE}`,
    blog: `Blog - ${BASE}`,
    methodology: `Methodology - ${BASE}`,
  };
  return t[route] ?? BASE;
}

export default function App() {
  const [{ route, param, highlight }, setRoute] = useState(parseRoute);
  const reduce = useReducedMotion();

  const go = useCallback((r: string, slug?: string) => {
    const path = r === "home" ? "/" : r === "post" ? `/blog/${slug}` : r === "card" ? `/cards/${slug}` : `/${r}`;
    window.history.pushState({}, "", path);
    setRoute({ route: r, param: slug });
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  useEffect(() => {
    const onPop = () => setRoute(parseRoute());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    document.title = titleFor(route, param);
  }, [route, param]);

  return (
    <div>
      <Nav route={route} go={go} />
      <AnimatePresence mode="wait">
        <motion.main
          key={route + (param ?? "")}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {route === "home" && <Home go={go} />}
          {route === "cards" && <><Cards go={go} /><div className="container"><AffiliateDisclosure /></div></>}
          {route === "card" && param && <CardPage bank={param.split("/")[0]} slug={param.split("/")[1]} go={go} />}
          {route === "find" && <Find go={go} highlight={highlight} />}
          {route === "changes" && <Changes />}
          {route === "compare" && <Compare />}
          {route === "ask" && <Ask />}
          {route === "blog" && <BlogIndex open={(slug) => go("post", slug)} />}
          {route === "post" && param && <BlogPost slug={param} back={() => go("blog")} />}
          {route === "methodology" && <Methodology />}
          <Footer />
        </motion.main>
      </AnimatePresence>
    </div>
  );
}
