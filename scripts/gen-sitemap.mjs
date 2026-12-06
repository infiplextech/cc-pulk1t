import { readFileSync, writeFileSync } from "node:fs";
const cards = JSON.parse(readFileSync(new URL("../src/data/cards.json", import.meta.url), "utf8")).cards;
const base = "https://cc.pulk1t.xyz";
const today = new Date().toISOString().slice(0, 10);
const urls = ["/", "/cards", "/find", "/compare", "/ask", "/blog", "/changes", "/methodology",
  ...cards.map((c) => `/cards/${c.bankSlug}/${c.slug}`)];
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${base}${u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`;
writeFileSync(new URL("../public/sitemap.xml", import.meta.url), xml);
console.log("sitemap:", urls.length, "urls");
