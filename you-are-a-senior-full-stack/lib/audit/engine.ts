import { pricingCatalog, getToolPricing } from "@/data/pricing";
import type { AuditInput, AuditResult, ToolPricing, ToolRecommendation, ToolUsageInput, UseCase } from "@/types/audit";

const ASSISTANT_OVERLAP_THRESHOLD = 2;
const CODING_OVERLAP_THRESHOLD = 2;

function planName(tool: ToolPricing, planId: string) {
  return tool.plans.find((plan) => plan.id === planId)?.name ?? "Custom";
}

function expectedSpend(tool: ToolPricing, usage: ToolUsageInput) {
  const plan = tool.plans.find((item) => item.id === usage.planId);
  if (!plan || plan.monthlyPricePerSeat === 0) {
    return usage.monthlySpend;
  }
  return Math.max(plan.minSeats ?? 1, usage.seats) * plan.monthlyPricePerSeat;
}

function honestSavings(currentSpend: number, recommendedSpend: number) {
  return Math.max(0, Math.round(currentSpend - recommendedSpend));
}

function cheapestSuitablePlan(tool: ToolPricing, useCase: UseCase, seats: number) {
  const plans = tool.plans
    .filter((plan) => plan.monthlyPricePerSeat > 0)
    .filter((plan) => plan.bestFor.includes(useCase) || plan.bestFor.includes("mixed") || useCase === "mixed")
    .sort((a, b) => a.monthlyPricePerSeat - b.monthlyPricePerSeat);

  return plans.find((plan) => !plan.minSeats || seats >= Math.min(plan.minSeats, 2)) ?? plans[0] ?? tool.plans[0];
}

function buildRecommendation(
  usage: ToolUsageInput,
  type: ToolRecommendation["type"],
  recommendedPlan: string,
  recommendedSpend: number,
  suggestedAction: string,
  explanation: string
): ToolRecommendation {
  const tool = getToolPricing(usage.toolId);
  if (!tool) {
    throw new Error(`Unknown tool: ${usage.toolId}`);
  }
  const monthlySavings = honestSavings(usage.monthlySpend, recommendedSpend);
  return {
    toolId: usage.toolId,
    toolName: tool.name,
    type,
    currentPlan: planName(tool, usage.planId),
    currentSpend: usage.monthlySpend,
    recommendedPlan,
    suggestedAction,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    explanation
  };
}

function evaluateTool(input: AuditInput, usage: ToolUsageInput): ToolRecommendation {
  const tool = getToolPricing(usage.toolId);
  if (!tool) {
    throw new Error(`Unknown tool: ${usage.toolId}`);
  }

  const currentPlan = tool.plans.find((plan) => plan.id === usage.planId);
  const expected = expectedSpend(tool, usage);

  if (currentPlan?.minSeats && usage.seats < currentPlan.minSeats) {
    const alternative = cheapestSuitablePlan(tool, input.primaryUseCase, usage.seats);
    const recommendedSpend = alternative.monthlyPricePerSeat * usage.seats;
    return buildRecommendation(
      usage,
      "downgrade",
      alternative.name,
      recommendedSpend,
      `Move from ${currentPlan.name} to ${alternative.name}`,
      `${currentPlan.name} is priced for larger teams. With ${usage.seats} seat${usage.seats === 1 ? "" : "s"}, the lower plan keeps the core workflow without paying for unused admin capacity.`
    );
  }

  if (tool.category === "coding" && usage.seats <= 1 && ["business", "teams", "enterprise"].includes(usage.planId)) {
    const individual = tool.plans.find((plan) => ["pro", "individual"].includes(plan.id)) ?? cheapestSuitablePlan(tool, "coding", 1);
    return buildRecommendation(
      usage,
      "downgrade",
      individual.name,
      individual.monthlyPricePerSeat,
      `Downgrade ${tool.name} to ${individual.name}`,
      `A solo developer rarely needs team policy controls. The individual tier is the honest baseline unless procurement, SSO, or centralized admin is required.`
    );
  }

  if (tool.category !== "api" && usage.monthlySpend > expected * 1.25 && expected > 0) {
    return buildRecommendation(
      usage,
      "rightsize",
      currentPlan?.name ?? "Current plan",
      expected,
      "Reconcile seats and billing",
      `Reported spend is materially above catalog pricing for ${usage.seats} seat${usage.seats === 1 ? "" : "s"}. Remove inactive seats or annual add-ons before changing tools.`
    );
  }

  if (tool.category === "api" && usage.monthlySpend > 400 && input.primaryUseCase !== "data") {
    const recommendedSpend = Math.round(usage.monthlySpend * 0.82);
    return buildRecommendation(
      usage,
      "rightsize",
      "Usage tuned",
      recommendedSpend,
      "Add usage budgets, caching, and cheaper model routing",
      `API spend is high for a ${input.primaryUseCase} workflow. Caching repeated prompts and routing simple jobs to cheaper models usually reduces cost without changing product behavior.`
    );
  }

  return buildRecommendation(
    usage,
    "optimized",
    currentPlan?.name ?? "Current setup",
    usage.monthlySpend,
    "Keep current setup",
    `${tool.name} appears aligned with team size and use case. No savings are counted because there is not enough evidence of waste.`
  );
}

function applyConsolidation(input: AuditInput, recommendations: ToolRecommendation[]) {
  const activeTools = input.tools
    .map((usage) => ({ usage, tool: getToolPricing(usage.toolId) }))
    .filter((item): item is { usage: ToolUsageInput; tool: ToolPricing } => Boolean(item.tool) && item.usage.monthlySpend > 0);

  const assistantTools = activeTools.filter((item) => item.tool.category === "assistant");
  const codingTools = activeTools.filter((item) => item.tool.category === "coding");

  if (assistantTools.length >= ASSISTANT_OVERLAP_THRESHOLD) {
    const sorted = [...assistantTools].sort((a, b) => b.usage.monthlySpend - a.usage.monthlySpend);
    const keep = sorted[0];
    for (const item of sorted.slice(1)) {
      const index = recommendations.findIndex((rec) => rec.toolId === item.usage.toolId);
      const conservativeSavings = Math.round(item.usage.monthlySpend * 0.7);
      if (conservativeSavings > recommendations[index].monthlySavings) {
        recommendations[index] = buildRecommendation(
          item.usage,
          "consolidate",
          keep.tool.name,
          item.usage.monthlySpend - conservativeSavings,
          `Consolidate into ${keep.tool.name}`,
          `The stack has multiple general assistants. Keeping the highest-value assistant and removing overlapping seats from ${item.tool.name} is a conservative consolidation opportunity.`
        );
      }
    }
  }

  if (codingTools.length >= CODING_OVERLAP_THRESHOLD && input.primaryUseCase === "coding") {
    const sorted = [...codingTools].sort((a, b) => b.usage.monthlySpend - a.usage.monthlySpend);
    const keep = sorted[0];
    for (const item of sorted.slice(1)) {
      const index = recommendations.findIndex((rec) => rec.toolId === item.usage.toolId);
      const conservativeSavings = Math.round(item.usage.monthlySpend * 0.5);
      if (conservativeSavings > recommendations[index].monthlySavings) {
        recommendations[index] = buildRecommendation(
          item.usage,
          "consolidate",
          keep.tool.name,
          item.usage.monthlySpend - conservativeSavings,
          `Standardize coding assistance around ${keep.tool.name}`,
          `Two coding copilots often split usage without doubling output. Counted savings are capped at 50% to avoid overstating the benefit.`
        );
      }
    }
  }
}

export function runAudit(input: AuditInput): AuditResult {
  const recommendations = input.tools.map((usage) => evaluateTool(input, usage));
  applyConsolidation(input, recommendations);

  const countedRecommendations = recommendations.filter((item) => item.type !== "optimized");
  const totalMonthlySpend = input.tools.reduce((sum, tool) => sum + tool.monthlySpend, 0);
  const totalMonthlySavings = countedRecommendations.reduce((sum, item) => sum + item.monthlySavings, 0);

  return {
    input,
    recommendations,
    totalMonthlySpend,
    totalMonthlySavings,
    totalAnnualSavings: totalMonthlySavings * 12,
    summary: "",
    createdAt: new Date().toISOString()
  };
}

export function supportedToolOptions() {
  return pricingCatalog.map((tool) => ({
    id: tool.id,
    name: tool.name,
    plans: tool.plans.map((plan) => ({ id: plan.id, name: plan.name }))
  }));
}
