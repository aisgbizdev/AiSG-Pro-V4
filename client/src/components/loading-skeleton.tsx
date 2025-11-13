import { Skeleton } from "@/components/ui/skeleton";
import { GlassmorphismCard } from "./glassmorphism-card";

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48 bg-white/5 backdrop-blur-sm" />
        <Skeleton className="h-10 w-32 bg-white/5 backdrop-blur-sm" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <GlassmorphismCard key={i}>
            <div className="flex items-start justify-between">
              <div className="flex-1 space-y-3">
                <Skeleton className="h-4 w-24 bg-white/5" />
                <Skeleton className="h-8 w-32 bg-white/10" />
              </div>
              <Skeleton className="h-12 w-12 rounded-lg bg-white/5" />
            </div>
          </GlassmorphismCard>
        ))}
      </div>

      <GlassmorphismCard>
        <div className="space-y-4">
          <Skeleton className="h-6 w-48 bg-white/10" />
          <Skeleton className="h-64 w-full bg-white/5" />
        </div>
      </GlassmorphismCard>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full bg-white/5 backdrop-blur-sm" />
      ))}
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div className="space-y-6">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-24 bg-white/5" />
          <Skeleton className="h-10 w-full bg-white/10 backdrop-blur-sm" />
        </div>
      ))}
      <Skeleton className="h-10 w-full bg-white/10" />
    </div>
  );
}
