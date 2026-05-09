"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { pricingCatalog } from "@/data/pricing";
import { auditInputSchema } from "@/lib/validation";
import { useAuditStore } from "@/hooks/use-audit-store";
import type { AuditInput, ToolId } from "@/types/audit";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const defaultValues: AuditInput = {
  teamSize: 3,
  primaryUseCase: "coding",
  tools: [
    { toolId: "cursor", planId: "business", monthlySpend: 120, seats: 3 },
    { toolId: "chatgpt", planId: "team", monthlySpend: 90, seats: 3 }
  ]
};

export function AuditForm() {
  const router = useRouter();
  const setLastInput = useAuditStore((state) => state.setLastInput);
  const setLastResult = useAuditStore((state) => state.setLastResult);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<AuditInput>({
    resolver: zodResolver(auditInputSchema),
    defaultValues
  });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "tools" });

  async function onSubmit(values: AuditInput) {
    setIsSubmitting(true);
    setError(null);
    setLastInput(values);

    try {
      const response = await fetch("/api/audits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "Audit failed");
      }
      setLastResult(data);
      router.push(`/audit/${data.id}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to run audit");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="glass">
      <CardHeader>
        <CardTitle className="text-xl">Run your audit</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="teamSize">Team size</Label>
              <Input id="teamSize" type="number" min={1} {...form.register("teamSize")} />
            </div>
            <div className="space-y-2">
              <Label>Primary use case</Label>
              <Select value={form.watch("primaryUseCase")} onValueChange={(value) => form.setValue("primaryUseCase", value as AuditInput["primaryUseCase"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["coding", "writing", "research", "data", "mixed"].map((item) => (
                    <SelectItem key={item} value={item}>{item[0].toUpperCase() + item.slice(1)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            {fields.map((field, index) => {
              const selectedToolId = form.watch(`tools.${index}.toolId`) as ToolId;
              const selectedTool = pricingCatalog.find((tool) => tool.id === selectedToolId) ?? pricingCatalog[0];

              return (
                <div key={field.id} className="rounded-lg border bg-background/70 p-4">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">Tool {index + 1}</p>
                    {fields.length > 1 && (
                      <Button type="button" variant="ghost" size="icon" aria-label="Remove tool" onClick={() => remove(index)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  <div className="grid gap-3 md:grid-cols-4">
                    <div className="space-y-2">
                      <Label>Tool</Label>
                      <Select
                        value={selectedToolId}
                        onValueChange={(value) => {
                          const tool = pricingCatalog.find((item) => item.id === value) ?? pricingCatalog[0];
                          form.setValue(`tools.${index}.toolId`, tool.id);
                          form.setValue(`tools.${index}.planId`, tool.plans[0].id);
                        }}
                      >
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {pricingCatalog.map((tool) => <SelectItem key={tool.id} value={tool.id}>{tool.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Plan</Label>
                      <Select value={form.watch(`tools.${index}.planId`)} onValueChange={(value) => form.setValue(`tools.${index}.planId`, value)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {selectedTool.plans.map((plan) => <SelectItem key={plan.id} value={plan.id}>{plan.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Monthly spend</Label>
                      <Input type="number" min={0} {...form.register(`tools.${index}.monthlySpend`)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Seats</Label>
                      <Input type="number" min={1} {...form.register(`tools.${index}.seats`)} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button type="button" variant="outline" onClick={() => append({ toolId: "claude", planId: "pro", monthlySpend: 20, seats: 1 })}>
              <Plus className="h-4 w-4" /> Add tool
            </Button>
            <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting ? "Auditing..." : "Generate audit"} <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
          {error ? <p className="text-sm text-red-500">{error}</p> : null}
        </form>
      </CardContent>
    </Card>
  );
}
