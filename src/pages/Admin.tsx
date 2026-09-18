import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Page, PageContainer } from "@/components/layout";
import { ReportCard } from "@/components/report-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as ReTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuth } from "@/hooks/use-auth";
import {
  Database,
  FileWarning,
  Loader2,
  ScanSearch,
  Users,
} from "lucide-react";
import { useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";

const CATEGORY_LABELS: Record<string, string> = {
  phone: "Phone",
  email: "Email",
  website: "Website",
  message: "Message",
};

export default function Admin() {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  const stats = useQuery(
    api.admin.stats,
    user?.role === "admin" ? {} : "skip",
  );
  const articles = useQuery(api.education.count);
  const seed = useMutation(api.education.seed);
  const claimAdmin = useMutation(api.admin.claimAdmin);

  // Seed education articles automatically on first admin visit.
  useEffect(() => {
    if (articles === 0) {
      seed().catch(() => undefined);
    }
  }, [articles, seed]);

  const handleClaimAdmin = async () => {
    try {
      const res = await claimAdmin();
      toast.success(
        res === "promoted"
          ? "You are now the admin. Reload the dashboard."
          : "You are already admin.",
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  };

  if (isLoading) {
    return (
      <Page>
        <PageContainer>
          <Loader2 className="mx-auto mt-20 size-6 animate-spin text-muted-foreground" />
        </PageContainer>
      </Page>
    );
  }

  // Non-admins: show bootstrap option only when no admin exists yet.
  if (user?.role !== "admin") {
    return (
      <Page>
        <PageContainer>
          <div className="mx-auto max-w-md py-16 text-center">
            <FileWarning className="mx-auto size-6 text-muted-foreground" />
            <h1 className="mt-4 text-2xl font-semibold tracking-tight">
              Admin access required
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              This dashboard is restricted to administrators. If you're setting
              up a fresh deployment and no admin exists yet, you can claim the
              role once.
            </p>
            <Button className="mt-6" onClick={handleClaimAdmin}>
              Claim admin (first-time setup)
            </Button>
            <div className="mt-6">
              <Link
                to="/dashboard"
                className="text-[13px] text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                Back to dashboard
              </Link>
            </div>
          </div>
        </PageContainer>
      </Page>
    );
  }

  const loading = stats === undefined;
  const s = stats;
  const chartData = (s?.categories ?? []).map((c) => ({
    name: CATEGORY_LABELS[c.category] ?? c.category,
    count: c.count,
  }));

  return (
    <Page>
      <PageContainer wide>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-micro text-muted-foreground">
              Administration
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">
              Admin Dashboard
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Platform-wide statistics and community moderation view.
            </p>
          </div>
          <Button variant="outline" onClick={() => navigate("/dashboard")}>
            My workspace
          </Button>
        </div>

        {loading && (
          <Loader2 className="mx-auto mt-16 size-6 animate-spin text-muted-foreground" />
        )}

        {s && (
          <>
            {/* Stat cards */}
            <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                {
                  icon: Users,
                  label: "Total users",
                  value: s.totalUsers,
                },
                {
                  icon: ScanSearch,
                  label: "Total scans",
                  value: s.totalScans,
                },
                {
                  icon: FileWarning,
                  label: "Scam reports",
                  value: s.totalReports,
                },
                {
                  icon: Database,
                  label: "Guides",
                  value: articles ?? 0,
                },
              ].map(({ icon: Icon, label, value }) => (
                <Card key={label} className="shadow-none">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <p className="text-[13px] text-muted-foreground">
                        {label}
                      </p>
                      <Icon className="size-4 text-muted-foreground/70" />
                    </div>
                    <p className="mt-3 text-3xl font-semibold tracking-tight">
                      {value.toLocaleString()}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Charts + recent */}
            <div className="mt-8 grid gap-6 lg:grid-cols-5">
              <Card className="shadow-none lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-base">
                    Most reported categories
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {chartData.length === 0 ? (
                    <p className="py-10 text-center text-sm text-muted-foreground">
                      No reports yet.
                    </p>
                  ) : (
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={chartData}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="rgba(255,255,255,0.08)"
                        />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <ReTooltip
                          cursor={{ fill: "rgba(255,255,255,0.04)" }}
                          contentStyle={{
                            background: "var(--card)",
                            border: "1px solid var(--border)",
                            borderRadius: 8,
                            fontSize: 13,
                          }}
                        />
                        <Bar
                          dataKey="count"
                          name="Reports"
                          fill="var(--chart-1)"
                          radius={[4, 4, 0, 0]}
                          maxBarSize={48}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>

              <Card className="shadow-none lg:col-span-3">
                <CardHeader>
                  <CardTitle className="text-base">Recent reports</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {s.recentReports.length === 0 && (
                    <p className="py-10 text-center text-sm text-muted-foreground">
                      No community reports yet.
                    </p>
                  )}
                  {s.recentReports.map((r) => (
                    <div
                      key={r._id}
                      className="border-b hairline pb-4 last:border-0 last:pb-0"
                    >
                      <div className="flex items-center gap-2">
                        <Badgeish category={r.category} />
                        <span className="text-xs text-muted-foreground">
                          {new Date(r.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-[13.5px] text-muted-foreground">
                        {r.description}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* All recent reports grid */}
            <div className="mt-10">
              <h2 className="text-sm font-semibold uppercase tracking-micro text-muted-foreground">
                Report feed
              </h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {s.recentReports.map((r) => (
                  <ReportCard key={r._id} report={r} />
                ))}
              </div>
            </div>
          </>
        )}
      </PageContainer>
    </Page>
  );
}

function Badgeish({ category }: { category: string }) {
  return (
    <span className="rounded border hairline px-1.5 py-0.5 text-[11px] uppercase tracking-micro text-muted-foreground">
      {CATEGORY_LABELS[category] ?? category}
    </span>
  );
}
