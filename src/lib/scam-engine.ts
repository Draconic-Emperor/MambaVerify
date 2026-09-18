/**
 * ScamShield AI — local rules-based scam detection engine.
 * No AI APIs. Pure heuristics, weighted phrases and structural patterns.
 */

export type RiskLevel = "low" | "medium" | "high";

export interface RedFlag {
  phrase: string;
  label: string;
  weight: number;
  explanation: string;
  category: "urgency" | "credentials" | "money" | "reward" | "authority" | "contact" | "structure";
  match: string; // the exact substring matched in the message
}

export interface ScanResult {
  riskScore: number; // 0–100
  riskLevel: RiskLevel;
  redFlags: RedFlag[];
  summary: string;
  recommendations: string[];
}

interface Rule {
  label: string;
  weight: number;
  pattern: RegExp;
  explanation: string;
  category: RedFlag["category"];
}

const flag = (i: 0 | 1) => i;

const rules: Rule[] = [
  // ── Urgency & pressure ────────────────────────────────────────────────
  {
    label: "Artificial urgency",
    weight: 18,
    pattern: /\b(urgent|urgently|immediately|right now|act now|final (warning|notice)|last (chance|warning)|within (24|48|12) hours?|expires? (today|tomorrow|soon))\b/i,
    explanation:
      "Scammers manufacture urgency to stop you from thinking clearly or verifying the claim. Legitimate institutions never give you hours to act.",
    category: "urgency",
  },
  {
    label: "Account-suspension threat",
    weight: 22,
    pattern: /\b(account (is |has been |will be )?(suspended|blocked|locked|closed|disabled|frozen)|suspend your account|deactivate your account|verify (your|ur) account|reactivate)\b/i,
    explanation:
      "“Your account will be suspended” is a classic pressure line. Banks and service providers do not threaten closure over SMS or WhatsApp.",
    category: "authority",
  },
  {
    label: "Limited-time offer pressure",
    weight: 10,
    pattern: /\b(only (today|for today)|limited (time|slots?|spots?|offer)|hurry|hurry up|few slots (left|remaining)|first \d+ (people|responders?))\b/i,
    explanation:
      "Scarcity language (“only 5 slots left”) pushes you to act before verifying. It is a hallmark of fake offers and job scams.",
    category: "urgency",
  },

  // ── Credentials & account access ─────────────────────────────────────
  {
    label: "Asks for password",
    weight: 25,
    pattern: /\b(password|passcode|pin code|\bPIN\b|login (details|credentials)|log ?in to (your|confirm|verify))\b/i,
    explanation:
      "No legitimate organisation will ever ask for your password, PIN or login credentials by message. This alone is a near-certain scam signal.",
    category: "credentials",
  },
  {
    label: "Requests OTP / verification code",
    weight: 30,
    pattern: /\b(OTP|one[- ]time (password|code|pin)|verification code|verify (your|the) (code|number)|security code)\b/i,
    explanation:
      "An OTP is the last barrier between a scammer and your account. Anyone asking you to read out or forward a code is trying to break in.",
    category: "credentials",
  },

  // ── Money requests ────────────────────────────────────────────────────
  {
    label: "Money transfer request",
    weight: 26,
    pattern: /\b(send (money|cash|us|me|them|the)|wire (transfer|the money)|transfer (the )?money|make a payment|processing fee|delivery fee|clearance fee|registration fee|admin(istrative)? fee)\b/i,
    explanation:
      "Up-front “fees” for prizes, jobs, or deliveries are the core of advance-fee fraud. Real employers and lotteries never charge you to receive money.",
    category: "money",
  },
  {
    label: "M-PESA / mobile-money language",
    weight: 22,
    pattern: /\b(m-?pesa|send money to (this|the following) (number|till)|till number|paybill|reverse (the )?transaction|wrongly sent|wrong transaction|reversal)\b/i,
    explanation:
      "Messages referencing M-PESA reversals, till numbers or “money sent by mistake” target mobile-money users — treat any request to forward or return funds as hostile.",
    category: "money",
  },
  {
    label: "Gift card / crypto payment",
    weight: 28,
    pattern: /\b(gift card|google play card|itunes card|steam card|bitcoin|btc|usdt|crypto wallet|ethereum)\b/i,
    explanation:
      "Payment in gift cards or cryptocurrency is untraceable and irreversible — legitimate businesses do not accept them for fees, taxes or fines.",
    category: "money",
  },
  {
    label: "Unclaimed funds / refunds",
    weight: 16,
    pattern: /\b(unclaimed (funds|money)|claim your (prize|refund|inheritance)|refund of|reimburse(ment)? of|compensation)\b/i,
    explanation:
      "“You have unclaimed money waiting” preys on hope and curiosity, then monetises the claim with fake processing fees.",
    category: "reward",
  },

  // ── Rewards & jackpots ────────────────────────────────────────────────
  {
    label: "Lottery / prize claim",
    weight: 24,
    pattern: /\b(winner|winning|won|lottery|jackpot|prize|lucky dip|sweepstake|raffle draw|bingo)\b/i,
    explanation:
      "You cannot win a lottery you never entered. “Congratulations, you won!” messages are near-always fraud, especially when they ask for personal details.",
    category: "reward",
  },
  {
    label: "Investment opportunity",
    weight: 20,
    pattern: /\b(investment (opportunity|plan|platform)|double your (money|investment|mpesa|btc)|guaranteed (profit|returns?|income)|daily (earnings|profits|income|payout)|roi|passive income|forex|binary (option|trading)|trading signal)\b/i,
    explanation:
      "“Guaranteed profit” does not exist in any real market. High, certain returns with daily payouts are the signature of Ponzi schemes.",
    category: "reward",
  },
  {
    label: "Work-from-home earnings promise",
    weight: 14,
    pattern: /\b(earn(ing)?s? (up to|\d|from home|daily)|work from home|make \d+[k%]|income opportunity|be your own boss)\b/i,
    explanation:
      "Vague, high-pay, no-experience job offers are designed to harvest personal data or extract “training” and “registration” fees.",
    category: "reward",
  },

  // ── Authority impersonation ───────────────────────────────────────────
  {
    label: "Bank / institution impersonation",
    weight: 20,
    pattern: /\b(your bank|bank account|(?<![\w-])kcb|equity bank|co-?operative bank|absa|ncba|standard chartered|family bank|central bank|cbk|safaricom|mpesa (team|support|department)|customer care)\b/i,
    explanation:
      "Scammers name real institutions to borrow trust. Banks state they never ask for sensitive details over call, SMS or WhatsApp — so any such claim is fake.",
    category: "authority",
  },
  {
    label: "Government / legal threats",
    weight: 22,
    pattern: /\b(police|arrest(warrant)?|court (case|order)|legal action|lawsuit|tax authority|kra|revenue authority|immigration|warrant)\b/i,
    explanation:
      "Threats of arrest or legal action by message are intimidation, not procedure. Real agencies serve notices through official, verifiable channels.",
    category: "authority",
  },

  // ── Contact & delivery mechanics ──────────────────────────────────────
  {
    label: "Suspicious link",
    weight: 20,
    pattern: /((https?:\/\/|www\.)[^\s]+|(bit\.ly|tinyurl|cutt\.ly|t\.co|is\.gd|shorturl|rb\.gy)\/[^\s]*)/i,
    explanation:
      "Links — especially shortened ones — can lead to credential-harvesting pages or malware. Visit the organisation's site by typing its address yourself.",
    category: "contact",
  },
  {
    label: "Reply-to / call-this-number instruction",
    weight: 12,
    pattern: /\b(reply (to this|with|yes)|call (this|us on|the) (number|line)|text (us|me) (on|at)|whatsapp (us|me) (on|at)|dm (us|me))\b/i,
    explanation:
      "Off-channel replies (“WhatsApp us on this number”) move you away from official support and into the scammer's control.",
    category: "contact",
  },
  {
    label: "Personal information harvest",
    weight: 18,
    pattern: /\b(full name|date of birth|id (number|card)|national id|passport (number)?|home address|mother'?s? (maiden )?name|cv|resume|identity card)\b/i,
    explanation:
      "Requests for ID numbers, birth dates or documents enable identity theft and SIM-swap attacks. Share such data only through verified portals.",
    category: "credentials",
  },

  // ── Structural red flags ──────────────────────────────────────────────
  {
    label: "All-caps shouting",
    weight: 8,
    pattern: /\b[A-Z]{6,}(?:\s+[A-Z]{4,}){2,}\b/,
    explanation:
      "Blocks of capital letters are used to fake alarm and importance — a stylistic marker common in mass scam messages.",
    category: "structure",
  },
  {
    label: "Excessive punctuation",
    weight: 6,
    pattern: /(!{3,}|\?{3,}|\.{4,})/,
    explanation:
      "Runs of “!!!” or “???” signal emotional manipulation rather than genuine communication.",
    category: "structure",
  },
  {
    label: "Generic greeting",
    weight: 8,
    pattern: /^\s*(dear (customer|sir\/?madam|client|user|friend|account holder)|dear valued)\b/i,
    explanation:
      "Legitimate services you use address you by name. “Dear Customer” suggests a mass-mailed phishing message.",
    category: "structure",
  },
  {
    label: "Impersonal offer via unsolicited message",
    weight: 10,
    pattern: /\b(congratulations|selected|chosen)\b.*\b(receive|claim|collect|get)\b/i,
    explanation:
      "“You have been selected…” from someone you never applied to is a fabricated hook, not an opportunity.",
    category: "structure",
  },
  {
    label: "Repetition & filler text",
    weight: 5,
    pattern: /(\b\w+\b)(\s+\1){4,}/i,
    explanation:
      "Repeated words or padded text are often used to slip past spam filters — a strong sign the message is bulk-generated.",
    category: "structure",
  },
];

// Structural / contextual signals that are easier to compute than regex.
function structuralSignals(text: string): RedFlag[] {
  const out: RedFlag[] = [];
  const capsLetters = text.replace(/[^A-Za-z]/g, "");
  const capsRatio =
    capsLetters.length > 0
      ? capsLetters.split("").filter((c) => c === c.toUpperCase()).length /
        capsLetters.length
      : 0;
  if (text.length > 80 && capsRatio > 0.6) {
    out.push({
      phrase: "Overall capitalisation",
      label: "Message mostly written in capitals",
      weight: 7,
      explanation:
        "Most of the message is uppercase, a pressure tactic typical of bulk scam texts.",
      category: "structure",
      match: "…",
    });
  }

  const urls = text.match(/https?:\/\/[^\s]+/gi) ?? [];
  const suspiciousTld = /\.(xyz|top|club|online|site|buzz|click|fit|icu|cfd|sbs)(\/|$)/i;
  if (urls.some((u) => suspiciousTld.test(u))) {
    out.push({
      phrase: "Suspicious domain",
      label: "Link uses a high-risk domain",
      weight: 14,
      explanation:
        "The domain extension (.xyz, .top, .buzz, …) is heavily abused for phishing pages. Do not open it.",
      category: "contact",
      match: "…",
    });
  }

  const bareNumbers = text.match(/(?:\+?\d[\d\s-]{8,}\d)/g) ?? [];
  if (bareNumbers.length > 0 && /pay|send|till|pesa|deposit|amount/i.test(text)) {
    out.push({
      phrase: "Payment number included",
      label: "Message contains a payment target",
      weight: 12,
      explanation:
        "A phone number appears alongside payment language — likely the scammer's till or wallet. Never send money to numbers from unsolicited messages.",
      category: "money",
      match: "…",
    });
  }

  const freeMail = /@(gmail|yahoo|hotmail|outlook|mail|proton|gmx)\./i;
  const hasFreeMail = freeMail.test(text);
  const claimsOfficial =
    /\b(bank|safaricom|m-?pesa|support|customer care|official|security team)\b/i.test(text);
  if (hasFreeMail && claimsOfficial) {
    out.push({
      phrase: "Free email impersonation",
      label: "“Official” request from a free email service",
      weight: 15,
      explanation:
        "A bank or major company will never write to you from a Gmail/Yahoo address. This is impersonation.",
      category: "authority",
      match: "…",
    });
  }

  return out;
}

const CATEGORY_TITLE: Record<RedFlag["category"], string> = {
  urgency: "Urgency & pressure",
  credentials: "Credentials & identity",
  money: "Money requests",
  reward: "Rewards & returns",
  authority: "Authority claims",
  contact: "Links & contact",
  structure: "Writing style",
};

export function analyzeMessage(text: string): ScanResult {
  const trimmed = text.trim();
  const flags: RedFlag[] = [];

  for (const rule of rules) {
    const m = trimmed.match(rule.pattern);
    if (m) {
      const matched = (m[0] ?? "").trim();
      flags.push({
        phrase: rule.label,
        label: rule.label,
        weight: rule.weight + flag(0),
        explanation: rule.explanation,
        category: rule.category,
        match: matched.length > 60 ? matched.slice(0, 60) + "…" : matched,
      });
    }
  }

  flags.push(...structuralSignals(trimmed));

  // Deduplicate by label (a rule can only fire once, but keep it safe)
  const seen = new Set<string>();
  const unique = flags.filter((f) => {
    if (seen.has(f.label)) return false;
    seen.add(f.label);
    return true;
  });

  // Weighted sum with diminishing returns so one category can't max the score.
  const raw = unique.reduce((sum, f) => sum + f.weight, 0);
  const score = Math.min(100, Math.round(100 * (1 - Math.exp(-raw / 42))));

  const level: RiskLevel =
    score >= 60 ? "high" : score >= 30 ? "medium" : "low";

  const summary = buildSummary(level, unique, trimmed);
  const recommendations = buildRecommendations(level, unique);

  return { riskScore: score, riskLevel: level, redFlags: unique, summary, recommendations };
}

export function riskLevelMeta(level: RiskLevel) {
  switch (level) {
    case "high":
      return { label: "High Risk", tone: "destructive" as const };
    case "medium":
      return { label: "Medium Risk", tone: "secondary" as const };
    default:
      return { label: "Low Risk", tone: "outline" as const };
  }
}

export function categoryTitle(c: RedFlag["category"]) {
  return CATEGORY_TITLE[c];
}

function buildSummary(
  level: RiskLevel,
  flags: RedFlag[],
  text: string,
): string {
  if (flags.length === 0) {
    return text.length < 12
      ? "Not enough text to assess. Paste the full suspicious message for a meaningful analysis."
      : "No known scam patterns were detected. This doesn't guarantee safety — stay cautious with links, payments and personal data.";
  }
  const cats = [...new Set(flags.map((f) => categoryTitle(f.category)))];
  const lead =
    level === "high"
      ? "This message shows strong hallmarks of a scam."
      : level === "medium"
        ? "This message shows several warning signs."
        : "This message shows a few minor warning signs.";
  return `${lead} Detected ${flags.length} red flag${flags.length === 1 ? "" : "s"} across ${cats.length === 1 ? cats[0] : cats.slice(0, -1).join(", ") + " and " + cats[cats.length - 1]}.`;
}

function buildRecommendations(level: RiskLevel, flags: RedFlag[]): string[] {
  const recs: string[] = [];
  const has = (c: RedFlag["category"]) => flags.some((f) => f.category === c);

  if (has("credentials"))
    recs.push(
      "Never share passwords, PINs or OTP codes — no real service will ask for them in a message.",
    );
  if (has("money"))
    recs.push(
      "Do not send money or pay any “fee”. Verify requests by calling the organisation's official number from their website or your statement.",
    );
  if (has("contact"))
    recs.push(
      "Do not click links. Type the organisation's web address yourself or use their official app.",
    );
  if (has("reward"))
    recs.push(
      "Treat every unexpected prize, refund or investment offer as a scam until proven otherwise — you can't win a draw you never entered.",
    );
  if (has("authority"))
    recs.push(
      "Contact the organisation directly using the number on their official website — not any contact details in this message.",
    );
  if (has("urgency"))
    recs.push(
      "Slow down. Urgency is the tool scammers use to stop you from verifying. Nothing legitimate collapses in 24 hours.",
    );
  if (recs.length === 0) {
    recs.push(
      "Keep personal data and payment details private, and verify unexpected requests through a second, independent channel.",
    );
  }
  if (level === "high")
    recs.push(
      "Report this message to the platform it arrived on, then block the sender and share it with your community.",
    );
  return recs;
}
