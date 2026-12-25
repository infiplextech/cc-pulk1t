// Data integrity gate. Fails the deploy on any unsourced or malformed fact.
import { readFileSync } from "node:fs";

const data = JSON.parse(readFileSync(new URL("./src/data/cards.json", import.meta.url), "utf8"));
const qa = JSON.parse(readFileSync(new URL("./src/data/qa.json", import.meta.url), "utf8"));
let failures = [];

const SOURCED = ["fee", "rewards", "lounge", "forex", "welcome", "milestones", "exclusions"];
const ids = new Set();

for (const c of data.cards) {
  if (!c.id || !c.name || !c.issuer) failures.push(`card missing identity: ${JSON.stringify(c).slice(0, 60)}`);
  if (ids.has(c.id)) failures.push(`duplicate id ${c.id}`);
  ids.add(c.id);
  for (const k of SOURCED) {
    const v = c[k];
    if (v === undefined) continue;
    if (typeof v.source !== "string" || !v.source.startsWith("https://")) failures.push(`${c.id}.${k}: missing https source`);
    if (typeof v.fetched !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v.fetched)) failures.push(`${c.id}.${k}: bad fetched date`);
    const s = JSON.stringify(v);
    if (/lorem|tbd|placeholder|xxx/i.test(s)) failures.push(`${c.id}.${k}: placeholder text`);
  }
  if (!c.fee && !c.rewards) failures.push(`${c.id}: has neither fee nor rewards data`);
  if (!c.bankSlug || !/^[a-z]+$/.test(c.bankSlug)) failures.push(`${c.id}: bad bankSlug`);
  if (!c.slug) failures.push(`${c.id}: missing slug`);
  if (!Array.isArray(c.suits) || c.suits.length < 2) failures.push(`${c.id}: needs >=2 suits`);
  if (c.forex && typeof c.forex.markupPct !== "number") failures.push(`${c.id}.forex: markupPct must be a number`);
  if (c.image) {
    if (typeof c.image.file !== "string" || !c.image.file.startsWith("/images/cards/")) failures.push(`${c.id}.image: bad file path`);
    if (typeof c.image.source !== "string" || !c.image.source.startsWith("https://")) failures.push(`${c.id}.image: missing https source`);
    if (!c.image.credit || !c.image.alt) failures.push(`${c.id}.image: missing credit or alt`);
  }
  if (c.earn) {
    if (typeof c.earn.source !== "string" || !c.earn.source.startsWith("https://")) failures.push(`${c.id}.earn: missing https source`);
    if (!c.earn.assumptionNote || c.earn.assumptionNote.length < 20) failures.push(`${c.id}.earn: assumption note missing`);
    const anyRate = Object.values(c.earn.rates).some((v) => typeof v === "number");
    const pointsOnly = typeof c.earn.pointsNote === "string" && c.earn.pointsNote.length > 40;
    const milestone = c.earn.milestone && typeof c.earn.milestone.conversion === "string" && c.earn.milestone.conversion.length > 20 && typeof c.earn.milestone.how === "string" && c.earn.milestone.how.length > 40 && typeof c.earn.milestone.why === "string" && c.earn.milestone.why.length > 20;
    if (!anyRate && !pointsOnly && !milestone) failures.push(`${c.id}.earn: no numeric rate, no pointsNote and no milestone scheme`);
    for (const [k, v] of Object.entries(c.earn.rates)) {
      if (v !== null && (typeof v !== "number" || v < 0 || v > 40)) failures.push(`${c.id}.earn.${k}: implausible rate ${v}`);
    }
  }

}
for (const f of qa) {
  for (const id of f.cardIds) if (!ids.has(id)) failures.push(`qa "${f.q.slice(0, 30)}": unknown cardId ${id}`);
  if (!f.answer || f.answer.length < 40) failures.push(`qa "${f.q.slice(0, 30)}": answer too short`);
}
if (data.cards.length < 10) failures.push(`only ${data.cards.length} cards; v1 needs 10`);

if (failures.length) {
  console.error(failures.map((f) => "FAIL " + f).join("\n"));
  process.exit(1);
}
console.log("ok");
