import React from "react";
import { cn } from "../../lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "error" | "info";
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  const variants = {
    default: "bg-stone-100 text-stone-600",
    success: "bg-green-50 text-[#00722f] border border-green-200",
    warning: "bg-amber-50 text-amber-700 border border-amber-200",
    error:   "bg-red-50 text-error border border-red-200",
    info:    "bg-blue-50 text-blue-700 border border-blue-200",
  };

  return (
    <span className={cn(
      "inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full",
      variants[variant],
      className
    )}>
      {children}
    </span>
  );
}
