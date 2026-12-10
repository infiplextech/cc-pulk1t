// Regression set for the Ask layer. Runs the built site in a headless browser and checks
// what each question answers. Run by deploy.sh before every deploy:
//   node scripts/test-ask.mjs
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".json": "application/json", ".txt": "text/plain", ".xml": "application/xml", ".ico": "image/x-icon" };
const server = createServer(async (req, res) => {
  const url = decodeURIComponent((req.url || "/").split("?")[0]);
  let p = join(root, url);
  try { const s = await stat(p); if (s.isDirectory()) p = join(p, "index.html"); } catch { p = join(root, "index.html"); }
  try {
    const buf = await readFile(p);
    res.writeHead(200, { "content-type": types[extname(p)] || "application/octet-stream" });
    res.end(buf);
  } catch { res.writeHead(404); res.end("nf"); }
});
await new Promise((r) => server.listen(4199, r));

const puppeteer = (await import(join(root, "..", "node_modules", "puppeteer-core", "lib", "esm", "puppeteer", "puppeteer-core.js"))).default;
const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const page = await browser.newPage();
await page.goto("http://localhost:4199/ask", { waitUntil: "networkidle0", timeout: 60000 });

/**
 * Each case: q, plus
 *   has:    substrings that must appear in the answer
 *   hasNot: substrings that must not appear
 *   broad:  substring that must appear before the narrow-rate caveat ("Higher rates exist")
 *   narrow: substring that must appear after that caveat
 *   refuse: true when the dataset must not answer
 */
const cases = [
  // filters and lists
  { q: "Which card has zero forex markup?", has: ["no forex markup", "Scapia"] },
  { q: "Which cards are lifetime free?", has: ["no joining and no annual fee"] },
  { q: "ltf cards", has: ["no joining and no annual fee"] },
  { q: "Which card is best for airport lounge access?", has: ["cards in the dataset list lounge access"] },
  { q: "How many cards are in the dataset?", has: ["82 cards", "16 issuers"] },
  { q: "How many issuers are there?", has: ["82 cards from 16 issuers"] },
  { q: "What is the rent payment rule?", has: ["rent rule"] },

  // single card fields
  { q: "What is the annual fee on HDFC Infinia?", has: ["12,500", "waived"] },
  { q: "What is the annual fee on Axis Atlas?", has: ["5,000"] },
  { q: "What is the annual fee on IndusInd Pinnacle?", has: ["15,000", "Grand"] },
  { q: "What is the forex markup on Scapia Federal Bank?", has: ["0% forex markup"] },
  { q: "Does Axis Atlas give lounge access?", has: ["does not hold lounge access"], refuse: true },
  { q: "What is the forex markup on Kiwi RuPay?", has: ["does not hold a forex markup"], refuse: true },
  { q: "What is the welcome benefit on HDFC Infinia?", has: ["reward points"] },
  { q: "Tell me about HDFC Infinia exclusions", has: ["HDFC Bank Infinia"] },

  // comparisons and issuer listings
  { q: "Infinia vs Atlas", has: ["HDFC Bank Infinia Metal Edition", "Axis Bank Atlas", "5,000"] },
  { q: "Which ICICI cards are in the dataset?", has: ["ICICI Bank", "cards in the dataset"] },
  { q: "Which HDFC cards are there?", has: ["HDFC Bank cards in the dataset"] },

  // category rankings: broad rates first, narrow ones caveated
  {
    q: "Best card for ₹40,000 a month on travel",
    has: ["On ₹40,000 a month of travel", "broad rate instead", "IRCTC BOBCARD", "peak booking windows"],
    broad: "Axis Bank Atlas",
  },
  {
    q: "Highest reward rate on travel",
    has: ["Broadest travel rates", "Higher rates exist"],
    broad: "Axis Bank Atlas",
    narrow: "IRCTC BOBCARD",
  },
  {
    q: "Highest reward rate on fuel",
    has: ["Broadest fuel rates", "Higher rates exist"],
    broad: "Kotak Cashback+",
    narrow: "BPCL",
  },
  {
    q: "Best card for groceries",
    has: ["Broadest groceries and food apps rates"],
    broad: "HSBC Live+",
    narrow: "Swiggy",
  },
  {
    q: "Best card for online shopping",
    has: ["Broadest other online shopping rates"],
  },
  {
    q: "Best card for UPI payments",
    has: ["upi payments rate"],
  },
  {
    q: "Highest base reward rate",
    has: ["base reward rate", "Base means general spend"],
  },
  { q: "Best card for Amazon spends of 20000", has: ["On ₹20,000 a month of amazon", "ranks"] },
  { q: "Best card for fuel spends of 8000", has: ["On ₹8,000 a month of fuel"] },

  // refusals: topics the dataset does not hold
  { q: "What is the credit score needed for Infinia?", has: ["does not hold eligibility"], refuse: true },
  { q: "Does HDFC Infinia offer free movie tickets?", has: ["does not hold movie"], refuse: true },
  { q: "What is the EMI conversion fee?", has: ["does not hold interest rates"], refuse: true },
  { q: "How do I apply for the card?", has: ["does not hold how to apply"], refuse: true },
  { q: "What is the customer care number?", has: ["does not hold issuer contact"], refuse: true },
  { q: "Can I add my wife as an add-on cardholder?", has: ["does not hold add-on"], refuse: true },
  { q: "Is the SBI Card Elite a good card?", has: ["SBI Card ELITE"] },
  { q: "What is the best restaurant in Bandra?", has: [], refuse: true },

  // data honesty: no invented figures
  { q: "What is the annual fee on Amex Platinum Travel?", has: ["American Express Platinum Travel"] },
  { q: "What is the fee on ICICI Emeralde Private Metal?", has: ["12,000"] },
  { q: "Tell me the reward rate on ICICI Coral", has: ["reward points per ₹100"] },
  { q: "Best card for ICICI spends", has: ["ICICI Bank cards in the dataset"] },
  { q: "What is the network on Kiwi RuPay?", has: ["RuPay"] },
  { q: "Which card has the lowest fee?", has: ["Cheapest first-year fee"] },
  { q: "Which card has the highest fee?", has: ["Most expensive first-year fee"] },
  { q: "Which cards give lounge access?", has: ["list lounge access"] },
  { q: "What is the forex markup on Axis Atlas?", has: ["forex markup"] },
  { q: "Swiggy HDFC annual fee", has: ["500"] },
  { q: "What is the fee on Kotak Solitaire?", has: ["Solitaire"] },
  { q: "Which card is best for dining?", has: ["Broadest food delivery and dining rates"] },
  { q: "Highest rate on bills", has: ["Broadest bills and utilities rates"] },
  { q: "Best card for international spends", has: ["international"] },
  { q: "Which card gives 5% cashback?", has: [] },
  { q: "hello", has: [], refuse: true },
  { q: "", has: [], refuse: true },
];

let pass = 0;
const failures = [];
for (const c of cases) {
  const out = await page.evaluate(async (qq) => {
    const input = document.querySelector("input.ask-input");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(input, qq);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.form.requestSubmit();
    const deadline = Date.now() + 4000;
    while (Date.now() < deadline) {
      const card = document.querySelector(".ask-card");
      if (card && (card.innerText || "").includes("YOU ASKED: " + qq)) {
        return {
          answer: card.querySelector(".ask-answer")?.innerText || "",
          citations: [...card.querySelectorAll(".cited-name")].map((e) => e.innerText),
        };
      }
      await new Promise((r) => setTimeout(r, 40));
    }
    return { answer: "", citations: [], timeout: true };
  }, c.q);

  const problems = [];
  const a = out.answer;
  if (out.timeout) problems.push("no answer rendered");
  for (const h of c.has || []) if (!a.includes(h)) problems.push(`missing "${h}"`);
  for (const n of c.hasNot || []) if (a.includes(n)) problems.push(`unexpected "${n}"`);
  if (c.broad || c.narrow) {
    const cut = a.indexOf("Higher rates exist");
    const head = cut >= 0 ? a.slice(0, cut) : a;
    const tail = cut >= 0 ? a.slice(cut) : "";
    if (c.broad && !head.includes(c.broad)) problems.push(`broad winner "${c.broad}" not in the leading sentence`);
    if (c.narrow && !tail.includes(c.narrow)) problems.push(`narrow rate "${c.narrow}" not in the caveat sentence`);
  }
  if (c.refuse && a && !/does not hold|not in the sourced|no card in the dataset/i.test(a)) problems.push("expected a refusal, got an answer");
  if (problems.length) failures.push({ q: c.q, problems, answer: a.slice(0, 300) });
  else pass++;
}

await browser.close();
server.close();

console.log(`ask regression: ${pass}/${cases.length} passed`);
for (const f of failures) {
  console.log(`FAIL ${JSON.stringify(f.q)}\n  ${f.problems.join("; ")}\n  got: ${f.answer.replace(/\n/g, " ")}`);
}
if (failures.length) process.exit(1);
console.log("ok");
