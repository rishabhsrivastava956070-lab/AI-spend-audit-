import type { ToolPricing } from "@/types/audit";

export const pricingCatalog: ToolPricing[] = [
  {
    id: "cursor",
    name: "Cursor",
    category: "coding",
    plans: [
      { id: "hobby", name: "Hobby", monthlyPricePerSeat: 0, bestFor: ["coding"], notes: "Light personal usage." },
      { id: "pro", name: "Pro", monthlyPricePerSeat: 20, bestFor: ["coding"], notes: "Best default for individual builders." },
      { id: "business", name: "Business", monthlyPricePerSeat: 40, bestFor: ["coding"], notes: "Admin controls and team governance." }
    ]
  },
  {
    id: "github-copilot",
    name: "GitHub Copilot",
    category: "coding",
    plans: [
      { id: "individual", name: "Individual", monthlyPricePerSeat: 10, bestFor: ["coding"], notes: "Solo coding assistance." },
      { id: "business", name: "Business", monthlyPricePerSeat: 19, bestFor: ["coding"], notes: "Policy controls for teams." },
      { id: "enterprise", name: "Enterprise", monthlyPricePerSeat: 39, bestFor: ["coding"], notes: "Enterprise knowledge and governance." }
    ]
  },
  {
    id: "claude",
    name: "Claude",
    category: "assistant",
    plans: [
      { id: "free", name: "Free", monthlyPricePerSeat: 0, bestFor: ["writing", "research"], notes: "Useful for sporadic use." },
      { id: "pro", name: "Pro", monthlyPricePerSeat: 20, bestFor: ["writing", "research", "coding"], notes: "Strong individual research and writing." },
      { id: "team", name: "Team", monthlyPricePerSeat: 30, minSeats: 5, bestFor: ["mixed", "research"], notes: "Team collaboration and admin features." }
    ]
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    category: "assistant",
    plans: [
      { id: "free", name: "Free", monthlyPricePerSeat: 0, bestFor: ["writing", "research"], notes: "Occasional usage." },
      { id: "plus", name: "Plus", monthlyPricePerSeat: 20, bestFor: ["writing", "research", "data", "coding"], notes: "Most small teams start here." },
      { id: "team", name: "Team", monthlyPricePerSeat: 30, minSeats: 2, bestFor: ["mixed"], notes: "Shared workspace and admin controls." }
    ]
  },
  {
    id: "anthropic-api",
    name: "Anthropic API",
    category: "api",
    plans: [
      { id: "usage", name: "Usage based", monthlyPricePerSeat: 0, bestFor: ["coding", "writing", "research", "data", "mixed"], notes: "Metered usage." }
    ]
  },
  {
    id: "openai-api",
    name: "OpenAI API",
    category: "api",
    plans: [
      { id: "usage", name: "Usage based", monthlyPricePerSeat: 0, bestFor: ["coding", "writing", "research", "data", "mixed"], notes: "Metered usage." }
    ]
  },
  {
    id: "gemini",
    name: "Gemini",
    category: "assistant",
    plans: [
      { id: "free", name: "Free", monthlyPricePerSeat: 0, bestFor: ["research"], notes: "Good for low-volume research." },
      { id: "advanced", name: "Advanced", monthlyPricePerSeat: 20, bestFor: ["research", "data", "mixed"], notes: "Individual advanced assistant usage." },
      { id: "business", name: "Business", monthlyPricePerSeat: 20, bestFor: ["mixed", "data"], notes: "Workspace-oriented team access." }
    ]
  },
  {
    id: "windsurf",
    name: "Windsurf",
    category: "coding",
    plans: [
      { id: "free", name: "Free", monthlyPricePerSeat: 0, bestFor: ["coding"], notes: "Light coding usage." },
      { id: "pro", name: "Pro", monthlyPricePerSeat: 15, bestFor: ["coding"], notes: "Individual coding workflow." },
      { id: "teams", name: "Teams", monthlyPricePerSeat: 30, bestFor: ["coding"], notes: "Team controls and collaboration." }
    ]
  }
];

export function getToolPricing(toolId: string) {
  return pricingCatalog.find((tool) => tool.id === toolId);
}
