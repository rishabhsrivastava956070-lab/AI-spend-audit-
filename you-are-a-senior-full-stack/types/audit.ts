export const toolIds = [
  "cursor",
  "github-copilot",
  "claude",
  "chatgpt",
  "anthropic-api",
  "openai-api",
  "gemini",
  "windsurf"
] as const;

export type ToolId = (typeof toolIds)[number];
export type UseCase = "coding" | "writing" | "research" | "data" | "mixed";
export type RecommendationType = "downgrade" | "alternative" | "consolidate" | "rightsize" | "optimized";

export interface Plan {
  id: string;
  name: string;
  monthlyPricePerSeat: number;
  minSeats?: number;
  bestFor: UseCase[];
  notes: string;
}

export interface ToolPricing {
  id: ToolId;
  name: string;
  category: "assistant" | "coding" | "api";
  plans: Plan[];
}

export interface ToolUsageInput {
  toolId: ToolId;
  planId: string;
  monthlySpend: number;
  seats: number;
}

export interface AuditInput {
  teamSize: number;
  primaryUseCase: UseCase;
  tools: ToolUsageInput[];
}

export interface ToolRecommendation {
  toolId: ToolId;
  toolName: string;
  type: RecommendationType;
  currentPlan: string;
  currentSpend: number;
  recommendedPlan: string;
  suggestedAction: string;
  monthlySavings: number;
  annualSavings: number;
  explanation: string;
}

export interface AuditResult {
  id?: string;
  input: AuditInput;
  recommendations: ToolRecommendation[];
  totalMonthlySpend: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  summary: string;
  createdAt: string;
}

export interface LeadCapture {
  email: string;
  company?: string;
  auditId: string;
  honeypot?: string;
}
