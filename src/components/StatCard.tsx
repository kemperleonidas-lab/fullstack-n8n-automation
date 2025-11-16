import { Card } from "@/components/ui/card";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
    label?: string;
  };
  variant?: "success" | "warning" | "danger" | "primary";
  subtitle?: string;
}

export function StatCard({ title, value, icon: Icon, trend, variant = "primary", subtitle }: StatCardProps) {
  const variantConfig = {
    success: {
      iconBg: "bg-success/10",
      iconColor: "text-success",
      borderColor: "border-l-success",
      glowColor: "hover:shadow-success/20",
    },
    warning: {
      iconBg: "bg-warning/10",
      iconColor: "text-warning",
      borderColor: "border-l-warning",
      glowColor: "hover:shadow-warning/20",
    },
    danger: {
      iconBg: "bg-danger/10",
      iconColor: "text-danger",
      borderColor: "border-l-danger",
      glowColor: "hover:shadow-danger/20",
    },
    primary: {
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      borderColor: "border-l-primary",
      glowColor: "hover:shadow-primary/20",
    },
  };

  const config = variantConfig[variant];

  return (
    <Card className={cn(
      "relative overflow-hidden border-l-4 group cursor-default animate-fade-in",
      config.borderColor,
      config.glowColor
    )}>
      <div className="p-6">
        {/* Icon */}
        <div className={cn("inline-flex p-3 rounded-xl mb-4", config.iconBg)}>
          <Icon className={cn("h-6 w-6", config.iconColor)} />
        </div>

        {/* Value */}
        <div className={cn("text-4xl font-bold mb-2 tabular-nums", config.iconColor)}>
          {value}
        </div>

        {/* Title */}
        <p className="text-sm font-medium text-muted-foreground mb-1">
          {title}
        </p>

        {/* Subtitle */}
        {subtitle && (
          <p className="text-xs text-muted-foreground">
            {subtitle}
          </p>
        )}

        {/* Trend */}
        {trend && (
          <div className="flex items-center gap-1 mt-3 pt-3 border-t border-border">
            {trend.isPositive ? (
              <TrendingUp className="h-3 w-3 text-success" />
            ) : (
              <TrendingDown className="h-3 w-3 text-danger" />
            )}
            <span className={cn(
              "text-xs font-medium",
              trend.isPositive ? "text-success" : "text-danger"
            )}>
              {trend.isPositive ? "+" : ""}{trend.value}%
            </span>
            <span className="text-xs text-muted-foreground">
              {trend.label || "from last week"}
            </span>
          </div>
        )}
      </div>

      {/* Hover glow effect */}
      <div className={cn(
        "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none",
        "bg-gradient-to-br from-transparent via-transparent",
        variant === "success" && "to-success/5",
        variant === "warning" && "to-warning/5",
        variant === "danger" && "to-danger/5",
        variant === "primary" && "to-primary/5"
      )} />
    </Card>
  );
}
