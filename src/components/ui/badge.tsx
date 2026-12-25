import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] rounded-[2px] px-2.5 py-1 border transition-colors",
  {
    variants: {
      variant: {
        default: "border-hairline bg-surface text-ink-secondary",
        accent: "border-accent-border bg-accent-soft text-accent",
        production: "border-hairline-strong bg-surface-elevated text-ink",
        experimental:
          "border-dashed border-hairline-strong bg-transparent text-ink-secondary",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
