"use client";

import Link from "next/link";
import { useAuditStore } from "@/hooks/use-audit-store";
import { ResultView } from "@/components/result-view";
import { Button } from "@/components/ui/button";

export function ClientReportFallback() {
  const result = useAuditStore((state) => state.lastResult);

  if (result) {
    return <ResultView result={result} />;
  }

  return (
    <main className="mesh-bg flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md rounded-lg border bg-card p-6 text-center">
        <h1 className="text-2xl font-semibold">Report unavailable</h1>
        <p className="mt-3 text-muted-foreground">
          Connect Supabase for persistent public reports, or run a new audit in this browser session.
        </p>
        <Button asChild className="mt-5">
          <Link href="/">Run audit</Link>
        </Button>
      </div>
    </main>
  );
}
