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
  return (
    <Card className={cn(
      "relative overflow-hidden group cursor-default min-h-[240px]",
      "bg-gray-800/90 backdrop-blur-sm border border-gray-700",
      "hover:shadow-[0_0_30px_-12px_rgb(168_85_247_/_0.1)] transition-shadow duration-300"
    )}>
      <div className="p-8">
        {/* Icon */}
        <div className="inline-flex p-3 rounded-xl mb-6 bg-gradient-to-br from-purple-500 to-purple-600">
          <Icon className="h-7 w-7 text-white" />
        </div>

        {/* Value */}
        <div className="flex items-baseline gap-1 mb-3 flex-nowrap whitespace-nowrap">
          <span className="text-4xl font-bold tabular-nums text-white">{value}</span>
        </div>

        {/* Title */}
        <p className="text-base font-semibold text-gray-200 mb-1">
          {title}
        </p>

        {/* Subtitle */}
        {subtitle && (
          <p className="text-sm text-gray-400">
            {subtitle}
          </p>
        )}

        {/* Trend */}
        {trend && (
          <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-700">
            {trend.isPositive ? (
              <TrendingUp className="h-4 w-4 text-emerald-400" />
            ) : (
              <TrendingDown className="h-4 w-4 text-rose-400" />
            )}
            <span className={cn(
              "text-sm font-semibold",
              trend.isPositive ? "text-emerald-400" : "text-rose-400"
            )}>
              {trend.isPositive ? "+" : ""}{trend.value}%
            </span>
            <span className="text-sm text-gray-400">
              {trend.label || "from last week"}
            </span>
          </div>
        )}
      </div>
    </Card>
  );
}
