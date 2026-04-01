import React, { ReactNode } from "react";
import { cn } from "../../lib/utils";

interface MobileShellProps {
  children: ReactNode;
  className?: string;
}

export function MobileShell({ children, className }: MobileShellProps) {
  return (
    <div className="min-h-screen bg-stone-200 flex justify-center">
      <div className={cn(
        "w-full max-w-mobile min-h-screen bg-background flex flex-col relative shadow-2xl",
        className
      )}>
        {children}
      </div>
    </div>
  );
}
