import type { Metadata } from "next";
import { ClientReportFallback } from "@/components/client-report-fallback";
import { ResultView } from "@/components/result-view";
import { getPublicAudit } from "@/services/supabase";
import { formatCurrency } from "@/utils/format";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const audit = await getPublicAudit(id);
  const title = audit ? `${formatCurrency(audit.totalMonthlySavings)}/mo AI savings found` : "AI Spend Audit Report";
  const description = audit
    ? `Anonymous AI spend report with ${formatCurrency(audit.totalAnnualSavings)} in annual savings.`
    : "Anonymous AI spend audit report.";

  return {
    title,
    description,
    openGraph: { title, description, type: "article", url: `/audit/${id}` },
    twitter: { card: "summary_large_image", title, description }
  };
}

export default async function AuditPage({ params }: PageProps) {
  const { id } = await params;
  const audit = await getPublicAudit(id);

  if (!audit) {
    return <ClientReportFallback />;
  }

  return <ResultView result={audit} />;
}
