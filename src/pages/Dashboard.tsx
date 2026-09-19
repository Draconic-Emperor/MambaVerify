import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Page, PageContainer } from "@/components/layout";
import { EmptyState, ReportCard } from "@/components/report-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import {
  FileText,
  LogOut,
  Pencil,
  ScanSearch,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";

function riskBadge(level: string) {
  if (level === "high") return "destructive" as const;
  if (level === "medium") return "secondary" as const;
  return "outline" as const;
}

function scoreColor(score: number) {
  if (score >= 60) return "text-rose-400";
  if (score >= 30) return "text-amber-300";
  return "text-cyan-300";
}

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const scans = useQuery(api.scans.mine);
  const reports = useQuery(api.scamReports.mine);
  const updateProfile = useMutation(api.admin.updateProfile);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user && !editing) setName(user.name ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, editing]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile({ name });
      toast.success("Profile updated");
      setEditing(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <Page>
      <PageContainer wide>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-micro text-muted-foreground">
              Your Workspace
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">
              Welcome{user?.name ? `, ${user.name}` : ""} <span className="text-gradient">✦</span>
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {user?.email ?? "Signed in"} · Member since{" "}
              {user ? new Date(user._creationTime).toLocaleDateString() : "—"}
            </p>
          </div>
          <div className="flex gap-2">
            {user?.role === "admin" && (
              <Button variant="outline" onClick={() => navigate("/admin")}>
                Admin dashboard
              </Button>
              )}
            <Button variant="outline" onClick={handleSignOut}>
              <LogOut className="size-4" />
              Sign out
            </Button>
          </div>
          </div>

        {/* Profile card */}
        <Card className="mt-8 shadow-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="size-4" />
              Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            {editing ? (
              <div className="flex flex-wrap items-end gap-3">
                <div className="flex-1 space-y-2 min-w-[220px]">
                  <label className="text-[13px] text-muted-foreground">
                    Display name
                  </label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="How should we show your name?"
                    maxLength={60}
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSave} disabled={saving}>
                    {saving ? "Saving…" : "Save"}
                  </Button>
                  <Button variant="ghost" onClick={() => setEditing(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">
                    {user?.name || "Unnamed member"}
                  </p>
                  <p className="text-[13px] text-muted-foreground">
                    {user?.email ?? "Anonymous guest account"}
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                  <Pencil className="size-3.5" />
                  Edit profile
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Scan history */}
        <div className="mt-10">
          <h2 className="text-sm font-semibold uppercase tracking-micro text-muted-foreground">
            Scan history
          </h2>
          {scans === undefined && (
            <p className="mt-4 text-sm text-muted-foreground">Loading…</p>
          )}
          {scans?.length === 0 && (
            <div className="mt-4">
              <EmptyState
                icon={ScanSearch}
                title="No scans yet"
                description="Analyze your first suspicious message and it will appear here."
              />
            </div>
          )}
          {scans && scans.length > 0 && (
            <div className="mt-4 divide-y hairline rounded-lg border hairline">
              {scans.map((s) => (
                <div key={s._id} className="flex items-center gap-4 px-4 py-3.5">
                  <span
                    className={`w-10 text-center text-sm font-semibold ${scoreColor(s.riskScore)}`}
                  >
                    {s.riskScore}
                  </span>
                  <p className="min-w-0 flex-1 truncate text-[13.5px] text-muted-foreground">
                    {s.submittedText}
                  </p>
                  <span className="hidden text-xs text-muted-foreground sm:block">
                    {new Date(s.createdAt).toLocaleDateString()}
                  </span>
                  <Badge variant={riskBadge(s.riskLevel)} className="capitalize">
                    {s.riskLevel}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My reports */}
        <div className="mt-10">
          <h2 className="text-sm font-semibold uppercase tracking-micro text-muted-foreground">
            Reports you filed
          </h2>
          {reports === undefined && (
            <p className="mt-4 text-sm text-muted-foreground">Loading…</p>
          )}
          {reports?.length === 0 && (
            <div className="mt-4">
              <EmptyState
                icon={FileText}
                title="No reports yet"
                description="Filed a report about a scam number, email, or site? It will show up here."
              />
            </div>
          )}
          {reports && reports.length > 0 && (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {reports.map((r) => (
                <ReportCard key={r._id} report={r} />
              ))}
            </div>
          )}
        </div>
      </PageContainer>
    </Page>
  );
}
