import React from "react";
import { cn } from "../../lib/utils";
import { TOTAL_STEPS } from "../../lib/constants";

interface ProgressBarProps {
  currentStep: number;
  totalSteps?: number;
  className?: string;
}

export function ProgressBar({ currentStep, totalSteps = TOTAL_STEPS, className }: ProgressBarProps) {
  return (
    <div className={cn("px-4 pb-3", className)}>
      <div className="flex gap-1 mb-1.5">
        {Array.from({ length: totalSteps }).map((_, i) => {
          const step = i + 1;
          const isComplete = step < currentStep;
          const isActive = step === currentStep;
          return (
            <div
              key={i}
              className={cn(
                "h-[3px] flex-1 rounded-full transition-all duration-500",
                isComplete && "bg-primary",
                isActive && "bg-primary/50",
                !isComplete && !isActive && "bg-stone-200"
              )}
            />
          );
        })}
      </div>
      <p className="text-[11px] font-medium text-stone-400 tracking-[0.3px]">
        Step {currentStep} of {totalSteps}
      </p>
    </div>
  );
}
