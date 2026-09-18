import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Page, PageContainer } from "@/components/layout";
import { EmptyState } from "@/components/report-card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, BookOpen, GraduationCap } from "lucide-react";
import { Link } from "react-router";

/**
 * Seeds the article library once per session when it's still empty.
 * Uses a client-side mutation so no auth is needed for first-run bootstrap.
 */
function useSeedArticles(enabled: boolean) {
  const seed = useMutation(api.education.seed);
  const [seeded, setSeeded] = useState(false);
  useEffect(() => {
    if (enabled && !seeded) {
      setSeeded(true);
      seed().catch(() => undefined);
    }
  }, [enabled, seeded, seed]);
}

export default function Education() {
  const articles = useQuery(api.education.list);
  useSeedArticles(articles?.length === 0);

  return (
    <Page>
      <PageContainer wide>
        <div className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-micro text-muted-foreground">
            Education Center
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Learn the playbook. Break the scam.
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            Every scam follows a pattern. These field guides break down how each
            one works, the warning signs to watch for, and the habits that keep
            you safe.
          </p>
        </div>

        {articles === undefined && (
          <p className="mt-12 text-sm text-muted-foreground">Loading guides…</p>
        )}

        {articles?.length === 0 && (
          <div className="mt-10 max-w-2xl">
            <EmptyState
              icon={BookOpen}
              title="Guides are being prepared"
              description="The education library seeds automatically — refresh in a moment."
            />
          </div>
        )}

        {articles && articles.length > 0 && (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <Link
                key={a._id}
                to={`/education/${a.slug}`}
                className="group flex flex-col rounded-lg border hairline bg-card p-6 transition-colors hover:bg-accent/40"
              >
                <Badge
                  variant="outline"
                  className="w-fit gap-1.5 text-[11px]"
                >
                  <GraduationCap className="size-3" />
                  {a.category}
                </Badge>
                <h2 className="mt-4 text-[15px] font-semibold tracking-tight">
                  {a.title}
                </h2>
                <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-muted-foreground">
                  {a.summary}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] text-foreground/80 transition-colors group-hover:text-foreground">
                  Read guide
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </PageContainer>
    </Page>
  );
}
