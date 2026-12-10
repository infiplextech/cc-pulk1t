import { cardById, inr } from "../lib/data";
import Reveal from "./Reveal";

export interface Post {
  slug: string; title: string; dek: string; date: string; readMin: number;
  body: { h?: string; p?: string; table?: { head: string[]; rows: string[][] } }[];
}

export const posts: Post[] = [
  {
    slug: "super-premium-travel-maths",
    title: "Infinia vs Magnus vs HSBC Premier: the super-premium travel maths",
    dek: "Three cards people actually cross-shop, on the numbers their issuers publish.",
    date: "2026-12-07", readMin: 4,
    body: [
      { p: "The most-asked question on r/CreditCardsIndia is some version of \"which card for me\". For high spenders it usually narrows to these three. Here is what the issuer pages say, with receipts, as of 7 December 2026." },
      { h: "The fee problem" },
      { p: `HDFC Infinia charges ${inr(12500)} plus taxes, waived on ₹10 lakh annual spend. Axis Magnus charges ${inr(12500)} plus taxes, waived on ₹25 lakh. HSBC Premier is ${inr(12000)} joining and ${inr(20000)} annual, waived entirely if you hold a qualified Premier relationship. If you can hold the Premier relationship, HSBC's effective fee is zero; if not, Infinia's waiver bar is the lowest of the three.` },
      { h: "Earning" },
      { p: "Magnus is the earning outlier on big months: 12 EDGE points per ₹200 up to ₹1.5 lakh a month, then 35 EDGE per ₹200 above it. HSBC Premier earns a flat 3 points per ₹100 with no expiry, and up to 12X through its Travel with Points portal. Infinia's exact earn rate is not on the fetched issuer page, so we do not state it here. No source, no claim." },
      { h: "Getting value out" },
      { p: "Magnus converts 5 EDGE points into 2 partner miles across 20 travel partners. HSBC Premier converts 1:1 to air miles and hotel points inside the app, and values a point at ₹1 at the Apple store. Both beat statement-credit redemptions; the better pick depends on which partners you actually fly." },
      { h: "Lounges and forex" },
      { p: "HSBC Premier: unlimited domestic and international lounge access for the cardholder plus 8 international guest visits, and a 0.99% forex markup. Magnus: unlimited international via Priority Pass with 4 guest visits, unlimited domestic at select lounges. Infinia's forex markup is 2%." },
      { table: {
        head: ["", "Infinia", "Magnus", "HSBC Premier"],
        rows: [
          ["Annual fee", "₹12,500 + taxes", "₹12,500 + taxes", "₹20,000"],
          ["Waiver", "₹10L spend", "₹25L spend", "Premier relationship"],
          ["Lounge", "See issuer", "Unlimited intl + 4 guests", "Unlimited + 8 guests"],
          ["Forex markup", "2%", "See issuer", "0.99%"],
        ],
      } },
      { p: "Bottom line: existing HSBC Premier customers have the cheapest path. Heavy monthly spenders who can use travel partners get the most from Magnus. Infinia remains the default recommendation in the community, and its waiver is the easiest to hit." },
    ],
  },
  {
    slug: "lifetime-free-cards-worth-having",
    title: "Lifetime-free cards that are actually worth having",
    dek: "Zero fee does not have to mean zero value. Two stand out on sourced numbers.",
    date: "2026-12-07", readMin: 3,
    body: [
      { p: "\"Best LTF card\" is a weekly thread on r/CreditCardsIndia. Most lifetime-free cards are forgettable. On what issuers publish, two in our dataset carry real benefits." },
      { h: "IDFC FIRST Wealth" },
      { p: "A Visa Infinite with no joining or annual fee, for life. 3X reward points on regular spends, 10X on dining, travel and international purchases and on your birthday, zero forex markup, and complimentary Indian and global airport lounge access. Zero forex on a free card is rare; most no-fee cards charge around 3.5%." },
      { h: "Amazon Pay ICICI" },
      { p: "No joining or annual fee, and 5% back on Amazon.in for Prime members with no cap and no minimum purchase, posted as Amazon Pay balance. The catch from the issuer's own terms: rent payments attract a 1% fee and earn nothing, so do not route rent through it." },
      { p: "If you shop on Amazon monthly, the Amazon Pay card pays for Prime by itself. If you travel even twice a year, FIRST Wealth's zero forex and lounge access beat most paid mid-tier cards. Neither costs anything to hold." },
    ],
  },
];

function PostBody({ post }: { post: Post }) {
  return (
    <div className="post-body">
      {post.body.map((b, i) => (
        <Reveal key={i}>
          {b.h && <h3 style={{ margin: "30px 0 12px" }}>{b.h}</h3>}
          {b.p && <p>{b.p}</p>}
          {b.table && (
            <div className="post-table-wrap">
              <table className="rtable rtable-stack pairs post-table">
                <thead>
                  <tr>{b.table.head.map((h, j) => <th key={j}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {b.table.rows.map((r, j) => (
                    <tr key={j}>
                      {r.map((cellText, k) => (
                        <td key={k} className={k === 0 ? "row-head" : undefined} data-label={k === 0 ? undefined : b.table!.head[k]}>
                          {cellText}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Reveal>
      ))}
      <Reveal>
        <div className="receipts-box">
          <p className="mono" style={{ fontSize: 12, color: "var(--accent)", letterSpacing: "0.1em", marginBottom: 8 }}>RECEIPTS FOR THIS POST</p>
          <div style={{ display: "grid", gap: 6 }}>
            {["hdfc-infinia", "axis-magnus", "hsbc-premier", "idfc-first-wealth", "amazon-pay-icici"].map((id) => {
              const c = cardById(id);
              const r = c && (c.fee ?? c.rewards ?? c.lounge);
              if (!c || !r) return null;
              return (
                <span key={id} className="receipt">
                  {c.name}: <a href={r.source} target="_blank" rel="noreferrer">{new URL(r.source).hostname.replace("www.", "")}</a> · {r.fetched}
                </span>
              );
            })}
          </div>
        </div>
      </Reveal>
    </div>
  );
}

export function BlogIndex({ open }: { open: (slug: string) => void }) {
  return (
    <section className="page">
      <div className="container">
        <Reveal>
          <h2>Comparisons</h2>
          <p className="lede" style={{ marginTop: 10, marginBottom: 30 }}>
            Written from the same sourced dataset, with receipts at the foot of every post.
          </p>
        </Reveal>
        <div className="post-list">
          {posts.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.08}>
              <button className="post-card" onClick={() => open(p.slug)}>
                <p className="mono" style={{ fontSize: 12, color: "var(--paper-faint)", marginBottom: 8 }}>{p.date} · {p.readMin} min read</p>
                <h3>{p.title}</h3>
                <p>{p.dek}</p>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function BlogPost({ slug, back }: { slug: string; back: () => void }) {
  const post = posts.find((p) => p.slug === slug);
  if (!post) return null;
  return (
    <section className="page">
      <div className="container">
        <button onClick={back} className="btn ghost small" style={{ marginBottom: 22 }}>← All comparisons</button>
        <Reveal>
          <p className="mono" style={{ fontSize: 12, color: "var(--paper-faint)", marginBottom: 10 }}>{post.date} · {post.readMin} min read</p>
          <h2 style={{ lineHeight: 1.1, marginBottom: 14, maxWidth: 720 }}>{post.title}</h2>
          <p style={{ color: "var(--paper-dim)", fontSize: 16.5, marginBottom: 10, maxWidth: 640 }}>{post.dek}</p>
        </Reveal>
        <PostBody post={post} />
      </div>
    </section>
  );
}

export function AffiliateDisclosure() {
  return (
    <div style={{ border: "1px dashed var(--line)", borderRadius: 12, padding: "14px 18px", marginTop: 26 }}>
      <p style={{ fontSize: 12.5, color: "var(--paper-faint)", lineHeight: 1.6 }}>
        Disclosure: card links on this site currently go to official issuer pages. If affiliate
        partnerships are added later, those links will be labelled <span className="mono" style={{ color: "var(--accent)" }}>[partner]</span> and
        will never change the data shown. Rankings follow receipts, not commissions.
      </p>
    </div>
  );
}
