import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-all duration-300",
  {
    variants: {
      variant: {
        default: "bg-primary/10 text-primary border border-primary/20 hover:shadow-sm hover:shadow-primary/30",
        secondary: "bg-secondary/10 text-secondary border border-secondary/20 hover:shadow-sm hover:shadow-secondary/30",
        destructive: "bg-destructive/10 text-destructive border border-destructive/20 hover:shadow-sm hover:shadow-destructive/30",
        outline: "text-foreground border border-border",
        success: "bg-success/10 text-success border border-success/20 hover:shadow-sm hover:shadow-success/30",
        warning: "bg-warning/10 text-warning border border-warning/20 hover:shadow-sm hover:shadow-warning/30",
        danger: "bg-danger/10 text-danger border border-danger/20 hover:shadow-sm hover:shadow-danger/30",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
