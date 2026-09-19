import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  FileText,
  Mail,
  MessageSquare,
  Phone,
  Globe,
} from "lucide-react";

export type ReportLike = {
  _id?: string;
  _creationTime?: number;
  category: string;
  phoneNumber?: string;
  email?: string;
  website?: string;
  message?: string;
  description: string;
  createdAt?: number;
};

const CATEGORY_META: Record<
  string,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  phone: { label: "Phone", icon: Phone },
  email: { label: "Email", icon: Mail },
  website: { label: "Website", icon: Globe },
  message: { label: "Message", icon: MessageSquare },
};

export function formatDate(ts?: number) {
  if (!ts) return "";
  return new Date(ts).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function ReportCard({ report }: { report: ReportLike }) {
  const meta = CATEGORY_META[report.category] ?? CATEGORY_META.message;
  const Icon = meta.icon;
  const identifier =
    report.phoneNumber || report.email || report.website || report.message;

  return (
    <Card className="shadow-none transition-all hover:-translate-y-0.5 hover:border-cyan-300/30 hover:shadow-[0_8px_30px_-10px_oklch(0.65_0.16_250/45%)]">
      <CardContent className="pt-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <Badge variant="outline" className="gap-1.5 border-cyan-300/25 text-cyan-100/90">
            <Icon className="size-3" />
            {meta.label}
          </Badge>
          {identifier && (
            <span className="text-sm font-medium">
              {identifier.length > 48
                ? identifier.slice(0, 48) + "…"
                : identifier}
            </span>
          )}
          <span className="ml-auto text-xs text-muted-foreground">
            {formatDate(report.createdAt)}
          </span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {report.description}
        </p>
      </CardContent>
    </Card>
  );
}

/**
 * Minimal markdown renderer: ## headings, - lists, 1. lists, **bold**.
 * Sufficient for the seeded article content, zero dependencies.
 */
export function ArticleBody({ content }: { content: string }) {
  const blocks = content.split(/\n\n+/);
  return (
    <div className="space-y-6">
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        if (lines[0]?.startsWith("## ")) {
          return (
            <h2
              key={i}
              className="pt-2 text-lg font-semibold tracking-tight text-foreground"
            >
              {lines[0].slice(3)}
            </h2>
          );
        }
        const isOl = lines.every((l) => /^\d+\.\s/.test(l));
        const isUl = lines.every((l) => /^-\s/.test(l));
        if (isOl || isUl) {
          const items = lines.map((l) => inline(l.replace(/^(-|\d+\.)\s*/, "")));
          return isOl ? (
            <ol key={i} className="ml-5 list-decimal space-y-2.5">
              {items.map((it, j) => (
                <li key={j} className="pl-1 text-[15px] leading-relaxed text-muted-foreground marker:text-foreground/70">
                  {it}
                </li>
              ))}
            </ol>
          ) : (
            <ul key={i} className="ml-5 list-disc space-y-2.5">
              {items.map((it, j) => (
                <li key={j} className="pl-1 text-[15px] leading-relaxed text-muted-foreground marker:text-foreground/70">
                  {it}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="text-[15px] leading-relaxed text-muted-foreground">
            {inline(block)}
          </p>
        );
      })}
    </div>
  );
}

function inline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className={cn("font-semibold text-foreground")}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

export function EmptyState({
  icon: Icon = FileText,
  title,
  description,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed hairline px-6 py-16 text-center">
      <Icon className="size-6 text-muted-foreground/60" />
      <p className="mt-4 text-sm font-medium">{title}</p>
      {description && (
        <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  );
}

export function WarningStrip({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-md border border-rose-400/30 bg-rose-400/10 px-3.5 py-3 shadow-[inset_0_0_24px_oklch(0.62_0.2_15/12%)]">
      <AlertTriangle className="mt-0.5 size-4 shrink-0 text-rose-300" />
      <p className="text-[13px] leading-relaxed text-foreground/90">{children}</p>
    </div>
  );
}
