import React from "react";
import { cn } from "../../lib/utils";
import { PartnerLender } from "../../data/lenders";

interface LenderLogoProps {
  lender: PartnerLender;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function LenderLogo({ lender, size = "md", className }: LenderLogoProps) {
  const sizes = {
    sm: "w-8 h-8 text-xs",
    md: "w-11 h-11 text-sm",
    lg: "w-14 h-14 text-base",
  };

  return (
    <div
      className={cn(
        "rounded-xl flex items-center justify-center font-bold shrink-0",
        sizes[size],
        className
      )}
      style={{ backgroundColor: lender.logoColor, color: lender.textColor }}
    >
      {lender.logoInitials}
    </div>
  );
}
