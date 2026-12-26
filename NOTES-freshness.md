# cc.pulk1t.xyz — state after 2026-12-25 pass

## Live
- Site v0.7.2 on cc.pulk1t.xyz, 82 cards, Pages project `cc`, account d887bbabb1f0a56a6a6430a33e6cf8aa.
- Worker `cc-ask` serves https://cc.pulk1t.xyz/api/ask (route `cc.pulk1t.xyz/api/*`).
  - Model @cf/meta/llama-3.1-8b-instruct-fp8-fast, grounded on the retrieval rows only.
  - KV namespace `cc-ask-budget` (a724864c4ee6429885a0eae66e205bed) holds the daily neuron counter.
  - DAILY_NEURON_BUDGET=7000 of the 10,000 free neurons; MODEL_ENABLED=1.
  - Guard proven: with budget below usage the endpoint returns reason `daily_budget_spent`
    and the deterministic answer.

## Credentials used (files written by the vault, mode 0600)
- Cloudflare (account d887bbabb…): /home/sandbox/.vault/krsna-cloudflare-setup-api-token-33c2c1/password
- GitHub push: /home/sandbox/.vault/github-infiplextech-token-5f620b/password
  (push with `git -c "http.extraheader=Authorization: Basic $(printf 'x-access-token:%s' "$G" | base64 -w0)" push`)
- The vault item "Cloudflare API token (Pages edit, ophmap account)" is the WRONG account
  (Apoorvagoyal77's); do not use it for cc.

## Deploy
```
cd /workspace/cc-pulk1t
node scripts/gen-sitemap.mjs && node test.mjs && npx vite build && node scripts/test-ask.mjs
export CLOUDFLARE_API_TOKEN=$(cat /home/sandbox/.vault/krsna-cloudflare-setup-api-token-33c2c1/password)
export CLOUDFLARE_ACCOUNT_ID=d887bbabb1f0a56a6a6430a33e6cf8aa
(cd worker && npx wrangler@3 deploy)          # only when cards.json changed (it is bundled into the Worker)
npx wrangler@3 pages deploy dist --project-name cc --branch main --commit-dirty=true --commit-message "…"
```
Custom domain lags the deployment by ~1 minute; check `https://cc.pulk1t.xyz/?cb=N` before calling it live.

## Done 2026-12-25
- Workers AI layer built, guarded, deployed; Ask page shows the rewrite above the sourced answer.
- Fee fields: all 82 re-read against the issuer document, stamped 2026-12-25.
  - ICICI Emeralde Private Metal 12,000 -> 12,499 (MITC updated 15 Dec 2026), logged in changes.json.
  - SBI Prime/Elite URLs were 404, re-pointed; Axis Atlas 502, re-pointed; BOBCARD read in a browser.
  - ICICI Platinum Chip: ₹99 legacy fee noted in the waiver field.
- ICICI point values: not published by ICICI anywhere we can see (MITC, rewards T&C, rewards page,
  five card pages). The five point-only ICICI cards stay unvalued on purpose.

## Images (done 2026-12-25)
All 82 cards have a face on one canvas: 1000x630 webp, ID-1 proportion, trimmed to the card edge,
upright, one radius and one shadow, in /public/images/cards/<id>.webp. 41 issuer images, 41 generated
faces (generated ones say so in alt text, credit line and on the card itself).
Pipeline: /workspace/fresh/normalize.py (issuer art) and /workspace/fresh/placeholder.py (generated),
/workspace/fresh/wire.py (writes the image object per card). Swapping a card to generated is
`python3 placeholder.py /workspace/fresh/ph <id>` then rerun wire.py's block or copy the file by hand.

## Not done — the next block
Earn rates, caps, forex, lounge, welcome, milestones are still dated 2026-12-07/10 and were not
re-verified. Automated presence checks are in /workspace/fresh (corpus.json = rendered text of 93 of
102 issuer URLs; tiers.py, table.py, earn.py). They cannot read "6 points per ₹200" phrasing, so this
needs per-card reading of each card's reward section.

Suggested order: the cards people actually compare first (hdfc-infinia, icici-emeralde-private-metal,
axis-atlas, hsbc-premier, sbi-cashback, scapia-federal, kiwi-rupay, amex-platinum-travel, axis-magnus,
hdfc-millennia, amazon-pay-icici, flipkart-axis), then the rest by issuer.

Also open: federal.bank.in/scapia (earn source, no www) does not load; use www.federal.bank.in/scapia.

## Close of 25 Dec (v0.7.19, live)
- Fee rows: 82 of 82 stamped 2026-12-25.
- Earn rows: 81 cards carry one; 69 stamped 2026-12-25. Kotak White / White Reserve use `earn.milestone` (programme, conversion, how, why) and are excluded from base rankings; `baseLabel` returns "milestone value". Points-only cards return "points only". `test.mjs` accepts a milestone scheme as an alternative to a numeric rate.
- Still unstamped (12): sbi-card-simplyclick, sbi-card-prime, sbi-card-elite, sbi-phonepe-select-black, axis-neo, axis-myzone, fibe-axis, hsbc-travelone, kotak-solitaire, kotak-air-plus, hdfc-diners-club-black, amex-platinum-charge. Fetchable issuer text carries no per-100 rate for these; SBI and Kotak keep rates in page JSON or images.
- No earn row (1): federal-onecard. getonecard.app returns 403 to the fetch layer; the Federal MITC and card T&Cs state no reward rate.
- Ask gate: Worker enforces card-name, headline-figure and category match; dining question drops its rewrite (ungrounded_model_output), Infinia fee keeps its rewrite. 52/52 regression.
- Deploy: worker then `wrangler pages deploy dist`; verify the custom domain after ~55s (Cloudflare Pages lag).

## Co-branded expansion, 25 Dec night (v0.8.7, live)
- 82 -> 105 cards, 18 issuers. Batches: v0.8.0 (Tata Neu Plus, ICICI HPCL SuperSaver, ixigo AU, IRCTC SBI Platinum, PVR INOX Kotak, PNB Luxura EKAA), v0.8.1 (Edge CSB/Jupiter, SC EaseMyTrip, MakeMyTrip ICICI, Apollo SBI), v0.8.2 (Apollo SBI SELECT, BPCL SBI Octane, Reliance SBI PRIME, Paytm SBI), v0.8.4 (Ola Money SBI), v0.8.5 (Emirates Sapphiro ICICI, Adani One Signature ICICI, Axis Shoppers Stop, IndianOil Kotak), v0.8.6 (HDFC PIXEL Play, Axis Freecharge), v0.8.7 (RBL BankBazaar SaveMax, Axis AURA).
- Sourcing rule confirmed by the parent: issuer pages or issuer documents only. Bank of Baroda and Yes Bank stay OUT until their own documents are reachable - their card pages time out for the fetch layer and the browser route fails (BoB: origin_tls_timeout; Yes: empty render), and their MITCs are only on third-party hosts.
- Discontinued, do not add: Myntra Kotak (Jul 2026), RBL Zomato Edition, Axis Vistara Infinite (Vistara merged into Air India), Tata Croma/Yatra/Fabindia/Aditya Birla/Central/Landmark SBI cards (in the MITC fee table but absent from SBI Card's live sitemap - closed books).
- Partners covered through one card rather than their own: Croma, Reliance Digital, Myntra, BookMyShow, Zomato, Blinkit all ride HDFC PIXEL Play's category packs.
- SBI Card MITC fee table (sbicard.com/sbi-card-en/assets/docs/pdf/most-important-terms-and-conditions/mitc-english.pdf) is the fee source for every SBI co-brand.
- Next, if approved: core cards (IndusInd Celesta/Crest/Explorer, Federal Celesta, IDFC Power/Amazing, PNB non-Luxura).

## Earn pass closed, 26 Dec (v0.8.8, live)
- All 105 cards carry a reward row dated 2026-12-25: 82 numeric, 27 points-note (issuer publishes a per-100 rate but no rupee value), 2 milestone (Kotak White, White Reserve).
- The last 12 stamped: SimplyCLICK, SBI PRIME, ELITE, PhonePe Select Black, Diners Club Black, Fibe Axis sourced with rates; Axis Neo, Axis MyZone, HSBC TravelOne, Kotak Solitaire, Kotak Air+, Amex Platinum Charge marked rate-less with the reason.
- SBI point value used: 4 points = Re 1, the issuer's own figure stated on the ELITE page.
- Federal OneCard: KFS, MITC and card T&C all read; no per-100 rate and no point value anywhere, so it is a rate-less row with that reason. No card is left without a reward row.
- Core-card expansion (IndusInd Celesta/Crest/Explorer, Federal Celesta, IDFC Power/Amazing, PNB non-Luxura) was NOT approved by the parent and is not done.
