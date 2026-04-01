import React from "react";
import { cn } from "../../lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  prefix?: string;
  suffix?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, prefix, suffix, className, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-[13px] font-medium text-stone-700">
            {label}
          </label>
        )}
        <div
          className={cn(
            "flex items-center gap-2 h-12 rounded-xl border bg-white px-3.5 transition-colors",
            "focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10",
            error ? "border-error" : "border-stone-200",
            props.disabled && "opacity-50 bg-stone-50"
          )}
        >
          {prefix && (
            <span className="text-stone-400 text-sm shrink-0">{prefix}</span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              "flex-1 bg-transparent outline-none text-[15px] text-stone-900 placeholder:text-stone-400 min-w-0",
              className
            )}
            {...props}
          />
          {suffix && (
            <span className="text-stone-400 text-sm shrink-0">{suffix}</span>
          )}
        </div>
        {error && <p className="text-xs text-error">{error}</p>}
        {hint && !error && <p className="text-xs text-stone-400">{hint}</p>}
      </div>
    );
  }
);
Input.displayName = "Input";
