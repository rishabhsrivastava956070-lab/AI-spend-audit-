import { describe, expect, it } from "vitest";
import { runAudit } from "@/lib/audit/engine";
import type { AuditInput } from "@/types/audit";

describe("audit engine", () => {
  it("downgrades ChatGPT Team when small seat count makes the plan unnecessary", () => {
    const result = runAudit({
      teamSize: 1,
      primaryUseCase: "writing",
      tools: [{ toolId: "chatgpt", planId: "team", monthlySpend: 60, seats: 1 }]
    });

    expect(result.recommendations[0].type).toBe("downgrade");
    expect(result.totalMonthlySavings).toBe(40);
  });

  it("downgrades Cursor Business for a solo developer", () => {
    const result = runAudit({
      teamSize: 1,
      primaryUseCase: "coding",
      tools: [{ toolId: "cursor", planId: "business", monthlySpend: 40, seats: 1 }]
    });

    expect(result.recommendations[0].recommendedPlan).toBe("Pro");
    expect(result.recommendations[0].monthlySavings).toBe(20);
  });

  it("flags spend above catalog pricing as seat reconciliation", () => {
    const result = runAudit({
      teamSize: 3,
      primaryUseCase: "coding",
      tools: [{ toolId: "github-copilot", planId: "business", monthlySpend: 100, seats: 3 }]
    });

    expect(result.recommendations[0].type).toBe("rightsize");
    expect(result.recommendations[0].monthlySavings).toBe(43);
  });

  it("conservatively consolidates overlapping assistant subscriptions", () => {
    const result = runAudit({
      teamSize: 3,
      primaryUseCase: "mixed",
      tools: [
        { toolId: "chatgpt", planId: "team", monthlySpend: 90, seats: 3 },
        { toolId: "claude", planId: "pro", monthlySpend: 60, seats: 3 },
        { toolId: "gemini", planId: "advanced", monthlySpend: 60, seats: 3 }
      ]
    });

    expect(result.recommendations.filter((item) => item.type === "consolidate")).toHaveLength(2);
    expect(result.totalMonthlySavings).toBe(84);
  });

  it("does not count fake savings when a stack is already aligned", () => {
    const input: AuditInput = {
      teamSize: 2,
      primaryUseCase: "coding",
      tools: [{ toolId: "cursor", planId: "pro", monthlySpend: 40, seats: 2 }]
    };
    const result = runAudit(input);

    expect(result.recommendations[0].type).toBe("optimized");
    expect(result.totalMonthlySavings).toBe(0);
  });

  it("adds API usage tuning only when spend is meaningfully high", () => {
    const result = runAudit({
      teamSize: 4,
      primaryUseCase: "mixed",
      tools: [{ toolId: "openai-api", planId: "usage", monthlySpend: 900, seats: 4 }]
    });

    expect(result.recommendations[0].type).toBe("rightsize");
    expect(result.recommendations[0].monthlySavings).toBe(162);
  });
});
