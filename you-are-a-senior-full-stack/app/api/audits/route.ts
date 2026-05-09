import { NextRequest, NextResponse } from "next/server";
import { runAudit } from "@/lib/audit/engine";
import { isRateLimited } from "@/lib/rate-limit";
import { auditInputSchema } from "@/lib/validation";
import { generateAuditSummary } from "@/services/ai-summary";
import { saveAudit } from "@/services/supabase";

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "anonymous";
  if (isRateLimited(`audit:${ip}`)) {
    return NextResponse.json({ error: "Too many audit requests. Please try again shortly." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = auditInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid audit input", details: parsed.error.flatten() }, { status: 400 });
  }

  const audit = runAudit(parsed.data);
  const summary = await generateAuditSummary(audit);
  const saved = await saveAudit({ ...audit, summary });

  return NextResponse.json(saved);
}
