import { NextRequest, NextResponse } from "next/server";
import { isRateLimited } from "@/lib/rate-limit";
import { leadCaptureSchema } from "@/lib/validation";
import { sendAuditEmail } from "@/services/email";
import { getPublicAudit, saveLead } from "@/services/supabase";

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "anonymous";
  if (isRateLimited(`lead:${ip}`, 5)) {
    return NextResponse.json({ error: "Too many lead submissions. Please try again shortly." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = leadCaptureSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid lead details" }, { status: 400 });
  }

  await saveLead(parsed.data);
  const audit = await getPublicAudit(parsed.data.auditId);
  if (audit) {
    await sendAuditEmail(parsed.data, audit);
  }

  return NextResponse.json({ ok: true });
}
