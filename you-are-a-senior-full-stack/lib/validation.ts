import { z } from "zod";
import { toolIds } from "@/types/audit";

export const toolUsageSchema = z.object({
  toolId: z.enum(toolIds),
  planId: z.string().min(1),
  monthlySpend: z.coerce.number().min(0).max(100000),
  seats: z.coerce.number().int().min(1).max(10000)
});

export const auditInputSchema = z.object({
  teamSize: z.coerce.number().int().min(1).max(10000),
  primaryUseCase: z.enum(["coding", "writing", "research", "data", "mixed"]),
  tools: z.array(toolUsageSchema).min(1).max(8)
});

export const leadCaptureSchema = z.object({
  email: z.string().email(),
  company: z.string().max(120).optional(),
  auditId: z.string().min(6),
  honeypot: z.string().max(0).optional()
});
