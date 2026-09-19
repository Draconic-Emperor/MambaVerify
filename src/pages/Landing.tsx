import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import { api } from "@/convex/_generated/api";
import { Page } from "@/components/layout";
import { ReportCard } from "@/components/report-card";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Globe,
  Mail,
  MessageSquare,
  Phone,
  ScanSearch,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router";

const fadeUp = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
};

const EDUCATION_PREVIEW = [
  {
    slug: "mpesa-scams",
    title: "M-PESA Scams",
    blurb: "Wrong-number deposits and fake reversals, decoded.",
  },
  {
    slug: "job-scams",
    title: "Job Scams",
    blurb: "Pay-to-work offers and fake recruiters, exposed.",
  },
  {
    slug: "investment-scams",
    title: "Investment Scams",
    blurb: "“Guaranteed returns” and how they collapse.",
  },
];

function useLiveStats() {
  const reports = useQuery(api.scamReports.list, { limit: 100 });
  const scans = useQuery(api.scans.count);
  const articles = useQuery(api.education.count);
  return {
    reports: reports?.length ?? 0,
    scans: scans ?? 0,
    articles: articles ?? 0,
  };
}

export default function Landing() {
  const stats = useLiveStats();
  const recentReports = useQuery(api.scamReports.list, { limit: 6 });

  return (
    <Page>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="aurora" aria-hidden />
        <div className="grid-backdrop absolute inset-0" aria-hidden />
        <div className="relative mx-auto w-full max-w-6xl px-5 pb-20 pt-24 sm:px-8 sm:pb-28 sm:pt-32">
          <motion.div
            {...fadeUp}
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <div className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="size-3.5 text-cyan-300/90" />
              Rules-based detection · No AI · No sign-up needed
            </div>
            <h1 className="mt-7 text-4xl font-semibold leading-[1.08] tracking-tight text-balance sm:text-6xl">
              Spot the scam
              <br />
              <span className="text-gradient">before it spots you.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Paste a suspicious message, SMS, or email and get an instant risk
              analysis. Search community reports, file your own, and learn the
              patterns behind the scams hitting inboxes every day.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Button size="lg" className="btn-gradient h-11 px-6 text-[15px] border-0" asChild>
                <Link to="/analyzer">
                  <ScanSearch className="size-4" />
                  Analyze a message
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-11 px-6 text-[15px] glow-ring border-transparent bg-card/60 backdrop-blur"
                asChild
              >
                <Link to="/education">
                  Browse the education center
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </motion.div>

          {/* Channel chips */}
          <motion.div
            {...fadeUp}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mt-16 grid grid-cols-2 gap-3 sm:grid-cols-4"
          >
            {[
              { icon: MessageSquare, label: "WhatsApp & SMS" },
              { icon: Mail, label: "Email & phishing" },
              { icon: Phone, label: "Numbers & calls" },
              { icon: Globe, label: "Websites & stores" },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="glass flex items-center gap-2.5 rounded-lg px-4 py-3.5 text-[13px] text-muted-foreground"
              >
                <Icon className="size-4 shrink-0 text-cyan-300/80" />
                {label}
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────────────── */}
      <section className="border-t hairline">
        <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8">
          <div className="grid gap-10 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Analyze",
                text: "Paste any suspicious message. A local rules engine weighs urgency, credential requests, money asks, and style tells into a 0–100 risk score.",
              },
              {
                step: "02",
                title: "Search & report",
                text: "Check numbers, emails, and websites against the community database — and file a report so the next person is warned.",
              },
              {
                step: "03",
                title: "Learn",
                text: "Read field guides on M-PESA, job, WhatsApp, romance, investment, and fake-store scams. Know the pattern before it lands.",
              },
            ].map((s, i) => (
              <motion.div
                key={s.step}
                {...fadeUp}
                transition={{ duration: 0.45, delay: i * 0.1 }}
              >
                <div className="flex items-baseline gap-3">
                  <span className="text-xs font-medium tracking-micro text-cyan-300/80">
                    {s.step}
                  </span>
                  <div className="h-px flex-1 bg-gradient-to-r from-cyan-400/40 via-violet-400/25 to-transparent" />
                </div>
                <h3 className="mt-4 text-lg font-semibold tracking-tight">
                  {s.title}
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-muted-foreground">
                  {s.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats ────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-t hairline">
        <div className="aurora" aria-hidden />
        <div className="relative mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {[
              { value: stats.scans.toLocaleString(), label: "Messages analyzed" },
              { value: stats.reports.toLocaleString(), label: "Community reports" },
              { value: stats.articles.toLocaleString(), label: "Education guides" },
              { value: "100%", label: "Free & private" },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                {...fadeUp}
                transition={{ duration: 0.45, delay: i * 0.08 }}
              >
                <p className="text-gradient text-3xl font-semibold tracking-tight sm:text-4xl">
                  {s.value}
                </p>
                <p className="mt-1.5 text-[13px] text-muted-foreground">
                  {s.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
</section>

      {/* ── Education ────────────────────────────────────────────────── */}
      <section className="border-t hairline">
        <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-micro text-muted-foreground">
                Education Center
              </p>
              <h2 className="mt-3 max-w-xl text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                Know the playbook of each scam before it plays you
              </h2>
            </div>
            <Button variant="outline" asChild>
              <Link to="/education">
                All guides
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {EDUCATION_PREVIEW.map((a, i) => (
              <motion.div
                key={a.slug}
                {...fadeUp}
                transition={{ duration: 0.45, delay: i * 0.08 }}
              >
                <Link
                  to={`/education/${a.slug}`}
                  className="group block rounded-lg border hairline bg-card p-6 transition-all hover:-translate-y-0.5 hover:border-cyan-300/30 hover:bg-accent/50 hover:shadow-[0_8px_30px_-10px_oklch(0.65_0.16_250/45%)]"
                >
                  <h3 className="text-[15px] font-semibold tracking-tight">
                    {a.title}
                </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {a.blurb}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] text-cyan-200/90 transition-colors group-hover:text-cyan-100">
                    Read guide
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Community reports ────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-t hairline">
        <div className="aurora" aria-hidden />
        <div className="relative mx-auto w-full max-w-6xl px-5 py-20 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-micro text-muted-foreground">
                Community Reports
              </p>
              <h2 className="mt-3 max-w-xl text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                Fresh from the community watchlist
              </h2>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" asChild>
                <Link to="/search">
                  Search reports
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/report">
                  Report a scam
                </Link>
              </Button>
            </div>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {(recentReports ?? []).map((r) => (
              <ReportCard key={r._id} report={r} />
            ))}
            {recentReports?.length === 0 && (
              <div className="md:col-span-2 rounded-lg border border-dashed hairline px-6 py-12 text-center">
                <p className="text-sm font-medium">No reports yet</p>
                <p className="mt-1 text-[13px] text-muted-foreground">
                  Be the first to warn the community.
                </p>
                <Button size="sm" className="btn-gradient mt-5 border-0" asChild>
                  <Link to="/report">Report a scam</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Final CTA ────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-t hairline">
        <div className="grid-backdrop absolute inset-0" aria-hidden />
        <div className="relative mx-auto w-full max-w-6xl px-5 py-24 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <div className="glass mx-auto flex w-fit items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-muted-foreground">
              <Sparkles className="size-3.5 text-violet-300/90" />
              Free forever · Your messages never leave the rules engine
            </div>
            <h2 className="mt-6 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
              One suspicious message away from{" "}
              <span className="text-gradient">peace of mind</span>
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              No account needed to analyze a message. Create a free account to
              keep your scan history and track the reports you file.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button size="lg" className="btn-gradient h-11 px-6 border-0" asChild>
                <Link to="/analyzer">Try the analyzer</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-11 px-6 border-transparent bg-card/60 backdrop-blur"
                asChild
              >
                <Link to="/auth">Create free account</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </Page>
  );
}
