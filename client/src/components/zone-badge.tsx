import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";

interface ZoneBadgeProps {
  zone: string;
  className?: string;
}

export function ZoneBadge({ zone, className }: ZoneBadgeProps) {
  const getZoneConfig = (zone: string) => {
    const normalized = zone.toLowerCase();
    
    if (normalized.includes("success") || normalized.includes("sukses")) {
      return {
        icon: CheckCircle2,
        className: "bg-gradient-to-r from-emerald-500/20 to-emerald-600/20 text-emerald-400 border-emerald-500/50",
        label: "Success Zone",
      };
    }
    
    if (normalized.includes("warning") || normalized.includes("peringatan")) {
      return {
        icon: AlertTriangle,
        className: "bg-gradient-to-r from-amber-500/20 to-amber-600/20 text-amber-400 border-amber-500/50",
        label: "Warning Zone",
      };
    }
    
    if (normalized.includes("critical") || normalized.includes("kritis")) {
      return {
        icon: XCircle,
        className: "bg-gradient-to-r from-red-500/20 to-red-600/20 text-red-400 border-red-500/50",
        label: "Critical Zone",
      };
    }
    
    return {
      icon: CheckCircle2,
      className: "bg-secondary/50 text-secondary-foreground border-border",
      label: zone,
    };
  };

  const config = getZoneConfig(zone);
  const Icon = config.icon;

  return (
    <Badge 
      variant="outline" 
      className={`${config.className} ${className} px-3 py-1.5 font-medium backdrop-blur-sm transition-all duration-200`}
      data-testid={`badge-zone-${zone.toLowerCase()}`}
    >
      <Icon className="w-3.5 h-3.5 mr-1.5" />
      {config.label}
    </Badge>
  );
}
