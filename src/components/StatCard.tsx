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
  percentage?: number;
}

export function StatCard({ title, value, icon: Icon, trend, variant = "primary", subtitle, percentage = 0 }: StatCardProps) {
  // Generate sparkline data (simple trending pattern)
  const sparklineData = Array.from({ length: 12 }, (_, i) => {
    const base = 30 + Math.sin(i / 2) * 20;
    const noise = Math.random() * 10;
    return base + noise + (trend?.isPositive ? i * 2 : -i * 1.5);
  });

  // Calculate circle progress
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const progress = (percentage / 100) * circumference;

  return (
    <Card className={cn(
      "relative overflow-hidden group cursor-default",
      "bg-black border border-purple-500/20 shadow-lg shadow-purple-500/10",
      "hover:border-purple-500/40 hover:shadow-xl hover:shadow-purple-500/20 hover:scale-[1.02]",
      "transition-all duration-300"
    )}>
      <div className="p-6">
        {/* Icon with Circular Progress */}
        <div className="relative inline-flex mb-4">
          {/* Circular progress ring */}
          <svg className="absolute -inset-2 w-16 h-16 transform -rotate-90">
            <circle
              cx="32"
              cy="32"
              r={radius}
              stroke="rgb(168 85 247 / 0.1)"
              strokeWidth="3"
              fill="none"
            />
            <circle
              cx="32"
              cy="32"
              r={radius}
              stroke="rgb(168 85 247)"
              strokeWidth="3"
              fill="none"
              strokeDasharray={`${progress} ${circumference}`}
              strokeLinecap="round"
              className="transition-all duration-500"
            />
          </svg>
          <div className="relative p-3 rounded-xl bg-purple-500/10">
            <Icon className="h-6 w-6 text-purple-400" />
          </div>
        </div>

        {/* Value */}
        <div className="flex items-baseline gap-1 mb-2 flex-nowrap whitespace-nowrap">
          <span className="text-4xl font-bold tabular-nums text-white">{value}</span>
        </div>

        {/* Title */}
        <p className="text-sm font-semibold text-gray-200 mb-1">
          {title}
        </p>

        {/* Subtitle */}
        {subtitle && (
          <p className="text-xs text-gray-400 mb-3">
            {subtitle}
          </p>
        )}

        {/* Trend */}
        {trend && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              {trend.isPositive ? (
                <TrendingUp className="h-3 w-3 text-emerald-400" />
              ) : (
                <TrendingDown className="h-3 w-3 text-rose-400" />
              )}
              <span className={cn(
                "text-xs font-semibold",
                trend.isPositive ? "text-emerald-400" : "text-rose-400"
              )}>
                {trend.isPositive ? "+" : ""}{trend.value}%
              </span>
              <span className="text-xs text-gray-400">
                {trend.label || "from last week"}
              </span>
            </div>

            {/* Mini Sparkline */}
            <svg className="w-full h-10" viewBox="0 0 120 40" preserveAspectRatio="none">
              <polyline
                points={sparklineData.map((val, i) => `${i * 10},${40 - val * 0.5}`).join(" ")}
                fill="none"
                stroke="rgb(168 85 247)"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
        )}
      </div>
    </Card>
  );
}
