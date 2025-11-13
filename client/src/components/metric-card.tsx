import { GlassmorphismCard } from "./glassmorphism-card";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  gradient?: "success" | "warning" | "critical" | "neutral";
  trend?: {
    value: string;
    isPositive: boolean;
  };
  description?: string;
}

export function MetricCard({ title, value, icon: Icon, gradient = "neutral", trend, description }: MetricCardProps) {
  const iconGradients = {
    success: "from-emerald-500 to-emerald-600",
    warning: "from-amber-500 to-amber-600",
    critical: "from-red-500 to-red-600",
    neutral: "from-blue-500 to-blue-600",
  };

  return (
    <GlassmorphismCard gradient={gradient}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground mb-2">{title}</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text" data-testid={`text-metric-${title.toLowerCase().replace(/ /g, '-')}`}>
              {value}
            </h3>
            {trend && (
              <span className={`text-sm font-medium ${trend.isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                {trend.isPositive ? '+' : ''}{trend.value}
              </span>
            )}
          </div>
          {description && (
            <p className="text-xs text-muted-foreground mt-2">{description}</p>
          )}
        </div>
        <div className={`p-3 rounded-lg bg-gradient-to-br ${iconGradients[gradient]}/20 border border-white/10`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </GlassmorphismCard>
  );
}
