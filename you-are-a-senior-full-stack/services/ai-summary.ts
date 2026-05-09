import Anthropic from "@anthropic-ai/sdk";
import type { AuditResult } from "@/types/audit";
import { formatCurrency } from "@/utils/format";

function fallbackSummary(result: AuditResult) {
  if (result.totalMonthlySavings < 100) {
    return "Your AI stack is already running lean. The audit found limited evidence of waste, so the best next move is quarterly seat reviews and usage alerts rather than disruptive tool changes.";
  }

  const top = result.recommendations
    .filter((item) => item.monthlySavings > 0)
    .sort((a, b) => b.monthlySavings - a.monthlySavings)[0];

  return `Your team can conservatively save ${formatCurrency(result.totalMonthlySavings)} per month, mostly by acting on ${top?.toolName ?? "overlapping subscriptions"}. The recommendations avoid speculative savings and focus on plan fit, inactive capacity, and consolidation. Start with the highest monthly savings item, then review usage again after one billing cycle.`;
}

export async function generateAuditSummary(result: AuditResult) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return fallbackSummary(result);
  }

  try {
    const anthropic = new Anthropic({ apiKey });
    const response = await anthropic.messages.create({
      model: "claude-3-5-sonnet-latest",
      max_tokens: 180,
      temperature: 0.4,
      system:
        "You write concise, founder-friendly SaaS audit summaries. Do not invent savings. Mention the deterministic savings total only.",
      messages: [
        {
          role: "user",
          content: `Write a ~100 word personalized AI spend audit summary. Monthly spend: ${result.totalMonthlySpend}. Monthly savings: ${result.totalMonthlySavings}. Use case: ${result.input.primaryUseCase}. Team size: ${result.input.teamSize}. Recommendations: ${JSON.stringify(result.recommendations)}`
        }
      ]
    });

    const text = response.content
      .map((block) => (block.type === "text" ? block.text : ""))
      .join(" ")
      .trim();

    return text.length > 40 ? text : fallbackSummary(result);
  } catch {
    return fallbackSummary(result);
  }
}
