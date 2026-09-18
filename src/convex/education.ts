import { internalMutation, mutation, query } from "./_generated/server";
import { v } from "convex/values";

interface EducationArticle {
  slug: string;
  title: string;
  category: string;
  summary: string;
  content: string;
}

// Seed content lives here so the module is self-contained for Convex bundling.
const EDUCATION_ARTICLES: EducationArticle[] = [
  {
    slug: "mpesa-scams",
    title: "M-PESA Scams",
    category: "Mobile Money",
    summary:
      "Wrong-number deposits, fake reversals and “Safaricom support” calls — how mobile-money fraud works and how to shut it down.",
    content: `## How the scam works
M-PESA fraud almost always starts with a hook that involves money in motion: a wrong-number deposit, a fake reversal confirmation, or a caller posing as Safaricom support. In the wrong-number deposit, the scammer "accidentally" sends you money, then calls begging for it back — sometimes reversing the real transaction after you refund. In the fake reversal, they send a doctored screenshot or an SMS styled like an M-PESA confirmation, claiming they sent money for something you're selling, then pressure you to release goods or send change. The third variant impersonates M-PESA staff, claiming your line was used for fraud and that you must "verify" by sharing an OTP or moving funds to a "safe account".

## Warning signs
- An SMS or screenshot confirming money that you can't see in your own balance
- Someone begging you to refund a wrong deposit before you can verify it in the official app
- Callers who know your name and ID number but ask for an OTP or PIN to "stop the fraud"
- Any pressure to move money to a "safe account" — safe accounts don't exist
- Urgency plus authority together: "act in the next 10 minutes or your line will be blocked"

## Prevention tips
1. Trust only your own phone. A refund decision waits until the money is visible in your balance or the official app.
2. Safaricom will never ask for your PIN or OTP — hang up and call 100 (or 333 for postpay) yourself.
3. Treat every "wrong deposit" as suspicious: if it's real, the sender can reverse it through M-PESA's official reversal process.
4. Enable M-PESA transaction SMS notifications and double-check the sender ID on every confirmation message.
5. Never "forward an OTP" to anyone, including people claiming to be helping you.`,
  },
  {
    slug: "job-scams",
    title: "Job Scams",
    category: "Jobs & Careers",
    summary:
      "Fake recruiters, too-good offers and pay-to-work schemes — how employment fraud harvests money and identity data.",
    content: `## How the scam works
Job fraud exploits hope. A "recruiter" reaches out on WhatsApp or LinkedIn with a high-paying role you never applied for, conducts a fast, suspiciously easy "interview" over chat, then makes the offer. The extraction point varies: a registration or training fee before you can start, a request for your ID, CV and bank details for "payroll setup", or a fake-check scheme where you're told to buy equipment through a specific vendor. Some versions use you as a money mule — your account receives and forwards "company funds", making you complicit in fraud.

## Warning signs
- You're offered the job without a real interview or after a 10-minute chat
- The salary is far above market for the role and your experience
- Any fee before you earn: registration, training, uniform, "file opening", clearance
- Communication stays on personal WhatsApp or Telegram with no company email
- Requests for full ID documents and bank logins early in the process
- The "company" website is new and thin, or the email domain doesn't match the brand

## Prevention tips
1. Never pay to get a job. Real employers charge you nothing — ever.
2. Verify the recruiter: find the company's official careers page and apply through it directly.
3. Search the company name plus "scam", "reviews", or "fraud" before sharing any documents.
4. Share identity documents only after a signed offer, through official channels.
5. Refuse any role that involves receiving and forwarding money — that's money muling, and it's a crime.`,
  },
  {
    slug: "whatsapp-scams",
    title: "WhatsApp Scams",
    category: "Messaging",
    summary:
      "Hijacked accounts, family emergencies, fake promotions and forwards — how WhatsApp trust chains get abused.",
    content: `## How the scam works
WhatsApp scams weaponise trust. In account hijacking, the scammer gets your six-digit code by pretending to be a friend who "sent a code by mistake", then locks you out and hits your contacts for money. The family-emergency scam uses a hijacked or cloned number to message a parent: "Mum, I've broken my phone, this is my new number — I need you to send money urgently." Fake promotions ride on real brands: "Forward to 10 groups and get a free 10GB data bundle," harvesting clicks or personal details. Group invites and job postings in public groups are also common bait.

## Warning signs
- A friend's account suddenly asks for money, gift cards or airtime
- A "new number" message from a relative with an urgent cash request
- Requests for the six-digit WhatsApp code — always a takeover attempt
- Promotions demanding you forward to groups or click link shorteners
- Unknown numbers opening with flattery, prizes, or "you've been selected"

## Prevention tips
1. Never share the six-digit code — not even with "WhatsApp support". Real support never asks.
2. Enable two-step verification in WhatsApp (Settings → Account → Two-step verification).
3. When a contact asks for money, call them on their old number or send a voice note to verify.
4. Be suspicious of any message that demands urgency plus secrecy — a classic combo in family-emergency fraud.
5. Report and block the number; WhatsApp's report flag helps takedowns at scale.`,
  },
  {
    slug: "romance-scams",
    title: "Romance Scams",
    category: "Relationships",
    summary:
      "Long-game affection followed by sudden emergencies — how dating fraud builds intimacy before it asks for money.",
    content: `## How the scam works
Romance fraud is patient. The scammer builds a genuine-feeling relationship over weeks or months — daily messages, affection, plans to meet. Their profile is polished, their story slightly tragic (widowed engineer on an oil rig, doctor on a peacekeeping mission). Then comes the crisis: a frozen account, a hospital bill, customs fees for a "package" they're sending you, or an investment "we can do together". Amounts start small and escalate. Some variants steer victims into pig-butchering: fake crypto platforms where early "withdrawals" work to build trust before a devastating final loss.

## Warning signs
- Intense affection very fast — love-bombing within days or weeks
- They never meet in person or video-call; the excuses are always ready
- Their profession involves travel, oil rigs, the military, or overseas contracts
- Conversations drift toward money, crypto, or "opportunities we can build together"
- They ask you to receive money into your account and forward it on
- Their photos are too polished — reverse-image-search them

## Prevention tips
1. Video-call early and often. Consistent refusal to show their face is the clearest tell.
2. Never send money, gift cards or crypto to someone you haven't met in person.
3. Reverse-image-search profile photos (Google Lens, TinEye).
4. Be extremely wary of any romance that turns into an investment pitch.
5. Talk to someone you trust before sending money — isolating you is part of the scammer's toolkit.`,
  },
  {
    slug: "investment-scams",
    title: "Investment Scams",
    category: "Finance",
    summary:
      "Guaranteed returns, daily payouts and pyramid recruits — how fake investment platforms engineer trust, then vanish.",
    content: `## How the scam works
Fake investment schemes promise what real markets can't: guaranteed daily returns — often 10–30% — from "forex", "crypto arbitrage", "AI trading bots" or "company shares". Early payouts are real: the platform pays your first "profits" from new recruits' deposits (a Ponzi structure), building confidence and referrals. Withdrawals then start failing, with new "taxes" or "unlock fees" required to release funds. Eventually the platform and its WhatsApp admins disappear. Telegram and WhatsApp groups full of "successful members" are part of the theatre — most are bots or paid shills.

## Warning signs
- Guaranteed profit with fixed daily or weekly returns
- Returns that dwarf every legitimate instrument (banks, bonds, funds)
- Pressure to recruit friends for "bonus tiers"
- Withdrawal problems appear only after you deposit more
- Management runs entirely on WhatsApp or Telegram, with no licensed entity behind it
- Fake celebrity endorsements or "regulation" badges that don't check out

## Prevention tips
1. Verify any platform with your capital-markets regulator before depositing.
2. Remember the core rule: high guaranteed returns do not exist. Risk gauge and return travel together — accept both.
3. Never borrow or use essential money to invest — that's the trap's endgame.
4. Test withdrawals early and small, and treat any "unlock fee" as the exit signal.
5. Be the friend who says no: don't recruit others, even "to help them".`,
  },
  {
    slug: "fake-online-stores",
    title: "Fake Online Store Scams",
    category: "Shopping",
    summary:
      "Too-cheap deals, cloned checkout pages and phantom deliveries — how e-commerce fraud separates buyers from money.",
    content: `## How the scam works
Fake stores clone real brands or build convincing pop-up shops on social media, advertising goods at prices too good to be true — a phone at half retail, a sofa at 70% off. You pay via a till number, direct transfer, or card details on a cloned checkout page. Then: no delivery, a cheap counterfeit, or a "customs fee" demand before release. Because payment went through an irreversible transfer rather than a protected channel, recovery is nearly impossible. Some stores harvest card details at checkout for later draining.

## Warning signs
- Prices dramatically below market — the primary bait
- The store exists only on social media, with orders taken in DMs
- Payment by direct transfer or till number only; no buyer-protection option
- A new domain, thin product pages, stolen photos and copied reviews
- "Customer service" pressures you to pay fast before stock runs out
- After payment: shipping delays, then extra fees for "customs" or "insurance"

## Prevention tips
1. Buy from established platforms with buyer protection; on-marketplace payment beats a till number.
2. Check the domain age and look for independent reviews outside the store's own page.
3. Reverse-image-search product photos — fakes recycle the same pictures.
4. Never pay a "customs fee" by transfer to a personal number after checkout.
5. If the price looks impossible, assume it is. Scarcity and countdown timers are pressure tools.`,
  },
];

/** All articles, ordered by seed order. */
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("educationalArticles").collect();
  },
});

/** Single article by slug. */
export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    return await ctx.db
      .query("educationalArticles")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
  },
});

/** Public count for stats. */
export const count = query({
  args: {},
  handler: async (ctx) => {
    const docs = await ctx.db.query("educationalArticles").collect();
    return docs.length;
  },
});

/** Seed articles. Idempotent: only inserts missing slugs, never overwrites. */
export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    let inserted = 0;
    const existing = await ctx.db.query("educationalArticles").collect();
    const have = new Set(existing.map((d) => d.slug));
    for (const a of EDUCATION_ARTICLES) {
      if (have.has(a.slug)) continue;
      await ctx.db.insert("educationalArticles", {
        slug: a.slug,
        title: a.title,
        category: a.category,
        summary: a.summary,
        content: a.content,
      });
      inserted++;
    }
    return inserted;
  },
});

export const seedInternal = internalMutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("educationalArticles").collect();
    const have = new Set(existing.map((d) => d.slug));
    let inserted = 0;
    for (const a of EDUCATION_ARTICLES) {
      if (have.has(a.slug)) continue;
      await ctx.db.insert("educationalArticles", {
        slug: a.slug,
        title: a.title,
        category: a.category,
        summary: a.summary,
        content: a.content,
      });
      inserted++;
    }
    return inserted;
  },
});
