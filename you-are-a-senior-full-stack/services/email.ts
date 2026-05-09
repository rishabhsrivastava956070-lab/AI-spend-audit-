import { Resend } from "resend";
import type { AuditResult, LeadCapture } from "@/types/audit";
import { formatCurrency } from "@/utils/format";

export async function sendAuditEmail(lead: LeadCapture, audit: AuditResult) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return;
  }

  const resend = new Resend(apiKey);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const shareUrl = `${appUrl}/audit/${audit.id}`;

  await resend.emails.send({
    from: process.env.AUDIT_EMAIL_FROM ?? "AI Spend Audit <audit@example.com>",
    to: lead.email,
    subject: `Your AI spend audit: ${formatCurrency(audit.totalMonthlySavings)}/mo found`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;max-width:640px;margin:auto;color:#111827">
        <h1 style="font-size:28px">Your AI Spend Audit is ready</h1>
        <p style="font-size:16px;line-height:1.6">${audit.summary}</p>
        <div style="padding:20px;border:1px solid #d1d5db;border-radius:12px;margin:24px 0">
          <p style="margin:0;color:#6b7280">Estimated savings</p>
          <p style="font-size:32px;font-weight:700;margin:6px 0">${formatCurrency(audit.totalMonthlySavings)}/mo</p>
          <p style="margin:0">${formatCurrency(audit.totalAnnualSavings)} per year</p>
        </div>
        <a href="${shareUrl}" style="display:inline-block;background:#0f766e;color:white;text-decoration:none;padding:12px 18px;border-radius:8px">Open shareable report</a>
        ${audit.totalMonthlySavings > 500 ? "<p style=\"margin-top:24px\">Your savings signal is high. A Credex consultation can prioritize vendor changes and usage controls.</p>" : ""}
      </div>
    `
  });
}
