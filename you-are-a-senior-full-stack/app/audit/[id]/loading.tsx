import { Skeleton } from "@/components/ui/skeleton";

export default function AuditLoading() {
  return (
    <main className="mesh-bg min-h-screen px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-8">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-24 max-w-3xl" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    </main>
  );
}
