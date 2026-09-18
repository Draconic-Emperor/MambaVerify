import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Page, PageContainer } from "@/components/layout";
import { ArticleBody, WarningStrip } from "@/components/report-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, GraduationCap, ScanSearch } from "lucide-react";
import { Link, useParams } from "react-router";

export default function EducationArticle() {
  const { slug } = useParams<{ slug: string }>();
  const article = useQuery(
    api.education.getBySlug,
    slug ? { slug } : "skip" as never,
  );
  const all = useQuery(api.education.list);

  if (article === undefined) {
    return (
      <Page>
        <PageContainer>
          <p className="py-16 text-center text-sm text-muted-foreground">
            Loading guide…
          </p>
        </PageContainer>
      </Page>
    );
  }

  if (article === null) {
    return (
      <Page>
        <PageContainer>
          <div className="py-16 text-center">
            <h1 className="text-2xl font-semibold">Guide not found</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              This guide doesn't exist or has been moved.
            </p>
            <Button className="mt-6" variant="outline" asChild>
              <Link to="/education">
                <ArrowLeft className="size-4" />
                Back to Education Center
              </Link>
            </Button>
          </div>
        </PageContainer>
      </Page>
    );
  }

  const related = (all ?? []).filter((a) => a.slug !== article.slug).slice(0, 3);

  return (
    <Page>
      <PageContainer>
        <Link
          to="/education"
          className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Education Center
        </Link>

        <article className="mt-8">
          <Badge variant="outline" className="gap-1.5">
            <GraduationCap className="size-3" />
            {article.category}
          </Badge>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
            {article.summary}
          </p>

          <div className="mt-10">
            <ArticleBody content={article.content} />
          </div>

          <div className="mt-12 border-t hairline pt-8">
            <WarningStrip>
              Under pressure right now? Slow everything down. No legitimate
              organisation needs your PIN, OTP or an urgent transfer — and a
              bank, telco or employer can always be verified by calling the
              number on their official website.
            </WarningStrip>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button asChild>
                <Link to="/analyzer">
                  <ScanSearch className="size-4" />
                  Analyze a suspicious message
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/report">Report a scam</Link>
              </Button>
            </div>
          </div>
        </article>

        {related.length > 0 && (
          <div className="mt-14 border-t hairline pt-10">
            <h2 className="text-sm font-semibold uppercase tracking-micro text-muted-foreground">
              Keep reading
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {related.map((a) => (
                <Link
                  key={a._id}
                  to={`/education/${a.slug}`}
                  className="group rounded-lg border hairline bg-card p-5 transition-colors hover:bg-accent/40"
                >
                  <p className="text-[11px] uppercase tracking-micro text-muted-foreground">
                    {a.category}
                  </p>
                  <h3 className="mt-2 text-sm font-semibold tracking-tight">
                    {a.title}
                  </h3>
                  <span className="mt-3 inline-flex items-center gap-1 text-[13px] text-foreground/80 group-hover:text-foreground">
                    Read
                    <ArrowRight className="size-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </PageContainer>
    </Page>
  );
}
