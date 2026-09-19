import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ScanSearch, ShieldAlert } from "lucide-react";
import { Link } from "react-router";

export default function NotFound() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative flex min-h-screen flex-col items-center justify-center bg-background px-5 text-center"
    >
      <div className="aurora" aria-hidden />
      <div className="grid-backdrop absolute inset-0" aria-hidden />
      <div className="relative">
        <div className="mx-auto flex size-12 items-center justify-center rounded-lg border hairline bg-card">
          <ShieldAlert className="size-5 text-muted-foreground" />
        </div>
        <p className="mt-6 text-xs font-medium uppercase tracking-micro text-muted-foreground">
          404 — Page not found
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          This page <span className="text-gradient">couldn't be verified</span>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-muted-foreground">
          Unlike a suspicious message, this one is harmless — the page simply
          doesn't exist. Head back and let's keep you protected.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild>
            <Link to="/">
              <ScanSearch className="size-4" />
              Back to home
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/analyzer">Analyze a message</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/education">Education Center</Link>
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
