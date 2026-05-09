import { createClient } from "@supabase/supabase-js";
import type { AuditResult, LeadCapture } from "@/types/audit";

function hasSupabaseEnv() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function getSupabaseAdmin() {
  if (!hasSupabaseEnv()) {
    return null;
  }

  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false }
  });
}

export async function saveAudit(result: AuditResult) {
  const supabase = getSupabaseAdmin();
  const id = crypto.randomUUID().slice(0, 8);
  const publicId = `audit-${id}`;

  if (!supabase) {
    return { ...result, id: publicId };
  }

  const { error } = await supabase.from("audits").insert({
    id: publicId,
    input: result.input,
    recommendations: result.recommendations,
    total_monthly_spend: result.totalMonthlySpend,
    total_monthly_savings: result.totalMonthlySavings,
    total_annual_savings: result.totalAnnualSavings,
    summary: result.summary
  });

  if (error) {
    throw error;
  }

  return { ...result, id: publicId };
}

export async function getPublicAudit(id: string) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase.from("audits").select("*").eq("id", id).single();
  if (error || !data) {
    return null;
  }

  return {
    id: data.id,
    input: data.input,
    recommendations: data.recommendations,
    totalMonthlySpend: data.total_monthly_spend,
    totalMonthlySavings: data.total_monthly_savings,
    totalAnnualSavings: data.total_annual_savings,
    summary: data.summary,
    createdAt: data.created_at
  } satisfies AuditResult;
}

export async function saveLead(lead: LeadCapture) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return;
  }

  const { error } = await supabase.from("leads").insert({
    email: lead.email,
    company: lead.company,
    audit_id: lead.auditId
  });

  if (error) {
    throw error;
  }
}
