import { ArrowRight, BarChart3, Lock, ReceiptText } from "lucide-react";
import { AuditForm } from "@/components/audit-form";
import { SiteHeader } from "@/components/site-header";

export default function HomePage() {
  return (
    <main className="mesh-bg min-h-screen">
      <SiteHeader />
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-20 pt-6 sm:px-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="animate-fade-up space-y-8">
          <div className="space-y-5">
            <p className="inline-flex items-center gap-2 rounded-md border bg-background/70 px-3 py-1 text-sm font-medium text-muted-foreground">
              <ReceiptText className="h-4 w-4" /> AI cost clarity for lean teams
            </p>
            <h1 className="max-w-3xl text-5xl font-semibold tracking-normal sm:text-7xl">
              Audit your AI stack before the next invoice lands.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
              Credex finds honest AI SaaS savings from plan fit, duplicate tools, inactive seats, and API usage patterns. The math is deterministic; the summary is AI-assisted.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Signal icon={<BarChart3 className="h-4 w-4" />} title="Savings model" text="No fake ROI math" />
            <Signal icon={<Lock className="h-4 w-4" />} title="No login" text="Anonymous share pages" />
            <Signal icon={<ArrowRight className="h-4 w-4" />} title="Fast action" text="Email-ready report" />
          </div>
        </div>
        <AuditForm />
      </section>
    </main>
  );
}

function Signal({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="rounded-lg border bg-background/75 p-4">
      <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">{icon}</div>
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
    </div>
  );
}
