import { useEffect, useState, useCallback } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Nav from "./components/Nav";
import Home from "./components/Home";
import Cards from "./components/Cards";
import Compare from "./components/Compare";
import Ask from "./components/Ask";
import { BlogIndex, BlogPost, AffiliateDisclosure } from "./components/Blog";
import Methodology from "./components/Methodology";
import Footer from "./components/Footer";

function parseRoute(): { route: string; param?: string } {
  const p = window.location.pathname.replace(/\/+$/, "") || "/";
  if (p.startsWith("/blog/")) return { route: "post", param: p.split("/blog/")[1] };
  if (p === "/") return { route: "home" };
  const r = p.slice(1);
  return ["cards", "compare", "ask", "blog", "methodology"].includes(r) ? { route: r } : { route: "home" };
}

export default function App() {
  const [{ route, param }, setRoute] = useState(parseRoute);
  const reduce = useReducedMotion();

  const go = useCallback((r: string, slug?: string) => {
    const path = r === "home" ? "/" : r === "post" ? `/blog/${slug}` : `/${r}`;
    window.history.pushState({}, "", path);
    setRoute({ route: r, param: slug });
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  useEffect(() => {
    const onPop = () => setRoute(parseRoute());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  return (
    <div>
      <Nav route={route} go={go} />
      <AnimatePresence mode="wait">
        <motion.main
          key={route + (param ?? "")}
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -10 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {route === "home" && <Home go={go} />}
          {route === "cards" && <><Cards /><div className="container"><AffiliateDisclosure /></div></>}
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
