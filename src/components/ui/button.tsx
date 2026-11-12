import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

// shadcn/ui-style Button, hand-written on our tokens (no CLI dependency).
const button = cva(
  "tap inline-flex items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-cold text-cold-foreground hover:opacity-90",
        outline: "border border-border bg-surface hover:bg-background",
        ghost: "hover:bg-surface",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof button>;

export function Button({ className, variant, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(button({ variant }), className)} {...props} />;
}
