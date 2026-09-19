import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Page, PageContainer } from "@/components/layout";
import { EmptyState } from "@/components/report-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import {
  analyzeMessage,
  categoryTitle,
  riskLevelMeta,
  type ScanResult,
} from "@/lib/scam-engine";
import {
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Loader2,
  ScanSearch,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

const SAMPLE = `Dear Customer, your account has been suspended due to unusual activity. Click here to verify account within 24 hours or it will be closed permanently. Send your OTP and password to reactivate. Congratulations, you have also won the Safaricom lottery! Send KSh 500 processing fee via M-PESA to claim your prize!!!`;

const CATEGORY_ORDER = [
  "urgency",
  "authority",
  "credentials",
  "money",
  "reward",
  "contact",
  "structure",
] as const;

function scoreColor(score: number) {
  if (score >= 60) return "text-rose-400";
  if (score >= 30) return "text-amber-300";
  return "text-cyan-300";
}

function progressColor(score: number) {
  if (score >= 60) return "bg-rose-500";
  if (score >= 30) return "bg-amber-400";
  return "bg-cyan-400";
}

export default function Analyzer() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState(false);

  const runScan = useMutation(api.scans.run);
  const history = useQuery(api.scans.mine);

  const handleAnalyze = async () => {
    if (!text.trim()) {
      toast.error("Paste a message first.");
      return;
    }
    setLoading(true);
    try {
      const res = await runScan({ text });
      setResult(res);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Analysis failed. Try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const meta = result ? riskLevelMeta(result.riskLevel) : null;

  return (
    <Page>
      <PageContainer wide>
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-medium uppercase tracking-micro text-muted-foreground">
            Scam Analyzer
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Paste a suspicious message
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            SMS, WhatsApp, email, DM or job offer — the rules engine checks
            urgency, credential requests, money asks and writing style, then
            scores the risk from 0 to 100. Nothing leaves this app.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-3xl">
          <Card className="shadow-none">
            <CardContent className="pt-6">
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste the full suspicious message here…"
                className="min-h-[160px] resize-y border-0 bg-transparent p-0 text-[15px] leading-relaxed shadow-none focus-visible:ring-0"
                maxLength={10_000}
              />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t hairline pt-4">
                <button
                  type="button"
                  onClick={() => setText(SAMPLE)}
                  className="text-xs text-muted-foreground underline-offset-4 hover:text-cyan-200 hover:underline"
                >
                  <Sparkles className="mr-1 inline size-3.5 text-violet-300/90" />
                  Try an example scam message
                </button>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">
                    {text.length.toLocaleString()} / 10,000
                  </span>
                  <Button onClick={handleAnalyze} disabled={loading} className="btn-gradient border-0">
                    {loading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <ScanSearch className="size-4" />
                    )}
                    Analyze
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {result && (
          <div className="mx-auto mt-8 max-w-3xl space-y-6">
            {/* Verdict */}
            <Card className="shadow-none">
              <CardContent className="pt-6">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-lg border hairline">
                    <span
                      className={`text-2xl font-semibold ${scoreColor(result.riskScore)} drop-shadow-[0_0_12px_oklch(0.7_0.15_240/40%)]`}
                    >
                      {result.riskScore}
                    </span>
                    <span className="text-[9px] uppercase tracking-micro text-muted-foreground">
                      /100
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      {result.riskLevel === "high" ? (
                        <ShieldAlert className="size-4 text-destructive" />
                      ) : result.riskLevel === "medium" ? (
                        <AlertTriangle className="size-4 text-yellow-500" />
                      ) : (
                        <CheckCircle2 className="size-4 text-emerald-500" />
                      )}
                      <p className="text-lg font-semibold tracking-tight">
                        {meta?.label}
                      </p>
                      <Badge variant={meta?.tone} className="capitalize">
                        {result.riskLevel}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {result.summary}
                    </p>
                  </div>
                </div>
                <Progress
                  value={result.riskScore}
                  className="mt-5 h-1.5 bg-secondary"
                />
                <p className="sr-only">{result.riskScore} out of 100</p>
              </CardContent>
            </Card>

            {/* Red flags */}
            {result.redFlags.length > 0 && (
              <Card className="shadow-none">
                <CardContent className="pt-6">
                  <h2 className="text-sm font-semibold uppercase tracking-micro text-muted-foreground">
                    Detected red flags ({result.redFlags.length})
                  </h2>
                  <div className="mt-4 space-y-5">
                    {CATEGORY_ORDER.map((cat) => {
                      const group = result.redFlags.filter(
                        (f) => f.category === cat,
                      );
                      if (group.length === 0) return null;
                      return (
                        <div key={cat}>
                          <p className="text-xs font-medium uppercase tracking-micro text-muted-foreground/80">
                            {categoryTitle(cat)}
                          </p>
                          <ul className="mt-2.5 space-y-3">
                            {group.map((f, i) => (
                              <li key={i} className="flex gap-3">
                                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-rose-400/80 shadow-[0_0_6px_oklch(0.65_0.2_15/70%)]" />
                                <div>
                                  <p className="text-sm font-medium">
                                    {f.label}
                                    <span className="ml-2 text-xs font-normal text-muted-foreground">
                                      matched “{f.match}” · weight {f.weight}
                                    </span>
                                  </p>
                                  <p className="mt-1 text-[13.5px] leading-relaxed text-muted-foreground">
                                    {f.explanation}
                                  </p>
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Recommendations */}
            <Card className="shadow-none">
              <CardContent className="pt-6">
                <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-micro text-muted-foreground">
                  <Lightbulb className="size-4" />
                  What to do now
                </h2>
                <ul className="mt-4 space-y-3">
                  {result.recommendations.map((rec, i) => (
                    <li key={i} className="flex gap-3">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-cyan-300/90" />
                      <p className="text-[14.5px] leading-relaxed text-muted-foreground">
                        {rec}
                      </p>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        )}

        {/* History (signed-in users) */}
        {history !== undefined && history.length > 0 && (
          <div className="mx-auto mt-14 max-w-3xl">
            <h2 className="text-sm font-semibold uppercase tracking-micro text-muted-foreground">
              Your recent scans
            </h2>
            <div className="mt-4 divide-y hairline rounded-lg border hairline">
              {history.slice(0, 5).map((s) => (
                <div
                  key={s._id}
                  className="flex items-center gap-4 px-4 py-3.5"
                >
                  <span
                    className={`w-10 text-center text-sm font-semibold ${scoreColor(s.riskScore)}`}
                  >
                    {s.riskScore}
                  </span>
                  <p className="min-w-0 flex-1 truncate text-[13.5px] text-muted-foreground">
                    {s.submittedText}
                  </p>
                  <Badge variant="outline" className="capitalize">
                    {s.riskLevel}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {history?.length === 0 && (
          <div className="mx-auto mt-14 max-w-3xl">
            <EmptyState
              icon={ScanSearch}
              title="No scan history yet"
              description="Sign in to keep a private history of everything you've analyzed."
            />
          </div>
        )}
      </PageContainer>
    </Page>
  );
}
