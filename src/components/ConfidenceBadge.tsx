import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertTriangle, XCircle } from "lucide-react";

interface ConfidenceBadgeProps {
  score: number;
  showIcon?: boolean;
}

export function ConfidenceBadge({ score, showIcon = true }: ConfidenceBadgeProps) {
  const getVariant = () => {
    if (score >= 80) return { label: "Valid", className: "bg-success/10 text-success border-success/20", icon: CheckCircle };
    if (score >= 50) return { label: "Suspicious", className: "bg-warning/10 text-warning border-warning/20", icon: AlertTriangle };
    return { label: "High Risk", className: "bg-danger/10 text-danger border-danger/20", icon: XCircle };
  };

  const variant = getVariant();
  const Icon = variant.icon;

  return (
    <Badge variant="outline" className={variant.className}>
      {showIcon && <Icon className="h-3 w-3 mr-1" />}
      {score}% - {variant.label}
    </Badge>
  );
}
