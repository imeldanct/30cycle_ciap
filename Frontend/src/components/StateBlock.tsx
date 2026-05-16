import { type LucideIcon } from "lucide-react";
import { Button } from "@/src/components/layout/Button";
import { Skeleton } from "@/src/components/layout/skeleton";

export function SectionIntro({ title, description }: { title: string; description: string }) {
  return (
    <div className="space-y-1">
      <h2 className="text-lg font-semibold text-foreground font-display">{title}</h2>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

export function MetricSkeletonGrid() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="bento-card space-y-4">
          <div className="flex items-start justify-between">
            <Skeleton className="h-10 w-10 rounded-2xl" />
            <Skeleton className="h-5 w-[120px] rounded-md bg-[hsl(var(--edge-skeleton-base))]" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-10 w-[80px] rounded-lg bg-[hsl(var(--edge-skeleton-base))]" />
            <Skeleton className="h-5 w-[120px] rounded-md bg-[hsl(var(--edge-skeleton-base))]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton({
  title,
  description = 'Waiting for live analytics',
  variant = 'loading',
}: {
  title: string;
  description?: string;
  variant?: 'loading' | 'empty';
}) {
  return (
    <div className="bento-card space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-foreground font-display">{title}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
        {variant === 'loading' ? (
          <Skeleton className="h-8 w-20 rounded-full" />
        ) : (
          <span className="text-xs uppercase font-bold text-zinc-500">No data</span>
        )}
      </div>
      <div className="h-52 rounded-[inherit] border border-border/60 bg-muted/20 p-4">
        {variant === 'loading' ? (
          <svg viewBox="0 0 100 40" className="h-full w-full">
            <defs>
              <linearGradient id={`edge-chart-glow-${title}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="hsl(var(--edge-skeleton-base))" />
                <stop offset="50%" stopColor="hsl(var(--edge-skeleton-highlight))" />
                <stop offset="100%" stopColor="hsl(var(--edge-skeleton-base))" />
              </linearGradient>
            </defs>
            <path
              d="M0 30 C10 28, 18 20, 28 22 S46 8, 56 12 72 26, 84 18 96 12, 100 10"
              fill="none"
              stroke={`url(#edge-chart-glow-${title})`}
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.55"
            />
            <path
              d="M0 35 L0 30 C10 28, 18 20, 28 22 S46 8, 56 12 72 26, 84 18 96 12, 100 10 L100 35 Z"
              fill="hsl(var(--primary) / 0.08)"
            />
          </svg>
        ) : (
          <div className="flex h-full flex-col items-center justify-center text-center text-zinc-500">
            <p className="text-sm font-semibold">No chart data available</p>
            <p className="mt-2 text-xs text-muted-foreground">{description}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function PulseScoreSkeleton() {
  return (
    <div className="bento-card flex flex-col items-center justify-center gap-5">
      <div className="edge-pulse-skeleton flex h-32 w-32 items-center justify-center rounded-full border border-border/40 bg-[hsl(var(--edge-skeleton-base))]">
        <div className="h-20 w-20 rounded-full border border-border/40 bg-background/70" />
      </div>
      <Skeleton className="h-5 w-28 rounded-full bg-[hsl(var(--edge-skeleton-base))]" />
      <div className="grid w-full grid-cols-3 gap-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="space-y-2 text-center">
            <Skeleton className="mx-auto h-6 w-10 rounded-md bg-[hsl(var(--edge-skeleton-base))]" />
            <Skeleton className="mx-auto h-4 w-16 rounded-md bg-[hsl(var(--edge-skeleton-base))]" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function EmptyStatePanel({
  icon: Icon,
  title,
  description,
  primaryAction,
  secondaryAction,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  primaryAction?: { label: string; onClick: () => void };
  secondaryAction?: { label: string; onClick: () => void };
}) {
  return (
    <div className="bento-card flex min-h-[240px] flex-col items-start justify-center gap-5">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10">
        <Icon className="h-6 w-6 text-primary" />
      </div>

      <div className="space-y-2">
        <h3 className="text-xl font-semibold text-foreground font-display">{title}</h3>
        <p className="max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
      </div>

      {(primaryAction || secondaryAction) && (
        <div className="flex flex-wrap gap-3">
          {primaryAction && <Button onClick={primaryAction.onClick}>{primaryAction.label}</Button>}
          {secondaryAction && (
            <Button variant="outline" onClick={secondaryAction.onClick}>
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}