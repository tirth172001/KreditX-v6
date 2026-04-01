import React from "react";
import { cn } from "../../lib/utils";

interface AnimatedCheckmarkProps {
  size?: number;
  className?: string;
}

export function AnimatedCheckmark({ size = 80, className }: AnimatedCheckmarkProps) {
  return (
    <div className={cn("flex items-center justify-center", className)}>
      <div
        style={{ width: size, height: size }}
        className="rounded-full bg-success/10 flex items-center justify-center"
      >
        <svg
          width={size * 0.6}
          height={size * 0.6}
          viewBox="0 0 40 40"
          fill="none"
        >
          <circle
            cx="20"
            cy="20"
            r="18"
            stroke="#16A34A"
            strokeWidth="2.5"
            fill="none"
            strokeDasharray="113"
            strokeDashoffset="113"
            style={{
              animation: "draw-check 0.4s ease-out 0.1s forwards",
            }}
          />
          <path
            d="M11 21L17 27L29 14"
            stroke="#16A34A"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="30"
            strokeDashoffset="30"
            style={{
              animation: "draw-check 0.35s ease-out 0.45s forwards",
            }}
          />
        </svg>
      </div>
    </div>
  );
}
