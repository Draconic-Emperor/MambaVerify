import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Page, PageContainer } from "@/components/layout";
import { EmptyState, ReportCard } from "@/components/report-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SearchIcon } from "lucide-react";
import { Link } from "react-router";

export default function Search() {
  const [term, setTerm] = useState("");
  const [submitted, setSubmitted] = useState("");

  const results = useQuery(
    api.scamReports.search,
    submitted.length >= 3 ? { q: submitted } : "skip" as never,
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(term.trim());
  };

  const hasSearched = submitted.length >= 3;

  return (
    <Page>
      <PageContainer wide>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-micro text-muted-foreground">
            Scam Search
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Check before you trust
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            Search a phone number, email address, website or keyword against
            community scam reports. Three characters is enough to start.
          </p>

          <Card className="mt-8 shadow-none">
            <CardContent className="pt-6">
              <form onSubmit={handleSearch} className="flex gap-2">
                <div className="relative flex-1">
                  <SearchIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={term}
                    onChange={(e) => setTerm(e.target.value)}
                    placeholder="+254 7…, name@site.com, shop.xyz, or a phrase"
                    className="pl-9 h-10"
                  />
                </div>
                <Button type="submit">Search</Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="mx-auto mt-10 max-w-2xl">
          {!hasSearched && (
            <EmptyState
              icon={SearchIcon}
              title="Search the community database"
              description="Tip: search just the number or domain without extra spaces — e.g. 0712345678 or verify-account.top."
            />
          )}

          {hasSearched && results === undefined && (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Searching…
            </p>
          )}

          {hasSearched && results !== undefined && (
            <>
              <p className="mb-4 text-[13px] text-muted-foreground">
                {results.length} matching report{results.length === 1 ? "" : "s"} for{" "}
                <span className="font-medium text-foreground">“{submitted}”</span>
              </p>
              {results.length === 0 ? (
                <EmptyState
                  icon={SearchIcon}
                  title="No reports found"
                  description="Nothing has been reported for that yet — which is not a guarantee it's safe. Stay cautious, and report it if it turns out to be a scam."
                />
              ) : (
                <div className="space-y-4">
                  {results.map((r) => (
                    <ReportCard key={r._id} report={r} />
                  ))}
                </div>
              )}
              <div className="mt-8 text-center">
                <Button variant="outline" asChild>
                  <Link to="/report">Report a scam instead</Link>
                </Button>
              </div>
            </>
          )}
        </div>
      </PageContainer>
    </Page>
  );
}
