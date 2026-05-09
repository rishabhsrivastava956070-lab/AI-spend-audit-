"use client";

import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Mail, ShieldCheck } from "lucide-react";
import { useState } from "react";
import type { AuditResult } from "@/types/audit";
import { formatCurrency } from "@/utils/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ResultView({ result }: { result: AuditResult }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function captureLead(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, company, auditId: result.id, honeypot })
    });
    setMessage(response.ok ? "Report sent. Check your inbox for the share link and summary." : "Could not send the report right now.");
    setIsSubmitting(false);
  }

  const isOptimized = result.totalMonthlySavings < 100;
  const highSavings = result.totalMonthlySavings > 500;

  return (
    <main className="mesh-bg min-h-screen">
      <section className="mx-auto grid max-w-7xl gap-8 px-4 pb-16 pt-8 sm:px-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="animate-fade-up space-y-6">
          <Link className="text-sm text-muted-foreground hover:text-foreground" href="/">← New audit</Link>
          <div className="space-y-5">
            <p className="inline-flex rounded-md border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground">
              Anonymous public report
            </p>
            <h1 className="max-w-3xl text-4xl font-semibold tracking-normal sm:text-6xl">
              {isOptimized ? "Your stack is already optimized." : `${formatCurrency(result.totalMonthlySavings)} in monthly savings found.`}
            </h1>
            <p className="max-w-2xl text-lg text-muted-foreground">{result.summary}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Metric label="Monthly spend" value={formatCurrency(result.totalMonthlySpend)} />
            <Metric label="Monthly savings" value={formatCurrency(result.totalMonthlySavings)} />
            <Metric label="Yearly savings" value={formatCurrency(result.totalAnnualSavings)} />
          </div>
        </div>

        <Card className="glass h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Mail className="h-5 w-5" /> Capture report</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={captureLead}>
              <div className="hidden">
                <Label htmlFor="website">Website</Label>
                <Input id="website" value={honeypot} onChange={(event) => setHoneypot(event.target.value)} tabIndex={-1} autoComplete="off" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Work email</Label>
                <Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="founder@company.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company">Company</Label>
                <Input id="company" value={company} onChange={(event) => setCompany(event.target.value)} placeholder="Acme AI" />
              </div>
              <Button className="w-full" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Sending..." : "Email my report"}
              </Button>
              {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
            </form>
          </CardContent>
        </Card>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 pb-16 sm:px-6 lg:grid-cols-2">
        {result.recommendations.map((item) => (
          <Card key={item.toolId} className="bg-card/85">
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle>{item.toolName}</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">{item.currentPlan} → {item.recommendedPlan}</p>
                </div>
                <div className="rounded-md bg-primary/10 px-3 py-2 text-right text-primary">
                  <p className="text-xs">Save/mo</p>
                  <p className="font-semibold">{formatCurrency(item.monthlySavings)}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-6 text-muted-foreground">{item.explanation}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-md border p-3">
                  <p className="text-xs text-muted-foreground">Current spend</p>
                  <p className="font-medium">{formatCurrency(item.currentSpend)}/mo</p>
                </div>
                <div className="rounded-md border p-3">
                  <p className="text-xs text-muted-foreground">Suggested action</p>
                  <p className="font-medium">{item.suggestedAction}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="rounded-lg border bg-foreground p-6 text-background sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl">
              <p className="mb-2 flex items-center gap-2 text-sm opacity-80">
                {highSavings ? <ArrowUpRight className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                {highSavings ? "High savings signal" : "Clean optimization path"}
              </p>
              <h2 className="text-2xl font-semibold">
                {highSavings ? "Book a Credex consultation to prioritize the rollout." : "Review seats monthly and keep the stack focused."}
              </h2>
            </div>
            <Button variant="secondary" size="lg">
              <CheckCircle2 className="h-4 w-4" /> {highSavings ? "Request consultation" : "Save report"}
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-background/80 p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
}
