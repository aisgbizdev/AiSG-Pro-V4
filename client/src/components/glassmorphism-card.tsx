import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ReactNode } from "react";

interface GlassmorphismCardProps {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
  headerAction?: ReactNode;
  gradient?: "success" | "warning" | "critical" | "neutral";
}

export function GlassmorphismCard({ 
  title, 
  description, 
  children, 
  className = "", 
  headerAction,
  gradient = "neutral",
}: GlassmorphismCardProps) {
  const gradientStyles = {
    success: "border-l-4 border-l-emerald-500/50",
    warning: "border-l-4 border-l-amber-500/50",
    critical: "border-l-4 border-l-red-500/50",
    neutral: "",
  };

  return (
    <Card className={`backdrop-blur-xl bg-card/50 border-white/10 ${gradientStyles[gradient]} ${className} transition-all duration-200 hover-elevate`}>
      {(title || description || headerAction) && (
        <CardHeader className="space-y-1">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              {title && <CardTitle className="text-xl font-semibold">{title}</CardTitle>}
              {description && <CardDescription className="text-muted-foreground mt-1">{description}</CardDescription>}
            </div>
            {headerAction && <div>{headerAction}</div>}
          </div>
        </CardHeader>
      )}
      <CardContent className={title || description ? "" : "pt-6"}>
        {children}
      </CardContent>
    </Card>
  );
}
