import React, { ReactNode } from "react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/Button";

interface BottomCTAProps {
  primaryLabel: string;
  onPrimary: () => void;
  primaryDisabled?: boolean;
  primaryLoading?: boolean;
  secondaryLabel?: string;
  onSecondary?: () => void;
  children?: ReactNode;
  className?: string;
}

export function BottomCTA({
  primaryLabel,
  onPrimary,
  primaryDisabled,
  primaryLoading,
  secondaryLabel,
  onSecondary,
  children,
  className,
}: BottomCTAProps) {
  return (
    <div className={cn(
      "sticky bottom-0 bg-background border-t border-stone-100 px-4 pt-3 safe-bottom",
      className
    )}>
      {children}
      <Button
        fullWidth
        size="lg"
        onClick={onPrimary}
        disabled={primaryDisabled}
        loading={primaryLoading}
      >
        {primaryLabel}
      </Button>
      {secondaryLabel && onSecondary && (
        <button
          onClick={onSecondary}
          className="w-full text-center text-[13px] text-primary font-medium py-3"
        >
          {secondaryLabel}
        </button>
      )}
    </div>
  );
}
