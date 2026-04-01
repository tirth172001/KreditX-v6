import React from "react";
import { cn } from "../../lib/utils";
import { ChevronDown } from "lucide-react";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}

export function Select({ label, error, options, placeholder, className, id, ...props }: SelectProps) {
  const selectId = id || label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-[13px] font-medium text-stone-700">
          {label}
        </label>
      )}
      <div className={cn(
        "relative flex items-center h-12 rounded-xl border bg-white transition-colors",
        "focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10",
        error ? "border-error" : "border-stone-200"
      )}>
        <select
          id={selectId}
          className={cn(
            "w-full h-full bg-transparent outline-none text-[15px] text-stone-900 px-3.5 appearance-none pr-9",
            !props.value && "text-stone-400",
            className
          )}
          {...props}
        >
          {placeholder && <option value="" disabled>{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <ChevronDown size={16} className="absolute right-3.5 text-stone-400 pointer-events-none" />
      </div>
      {error && <p className="text-xs text-error">{error}</p>}
    </div>
  );
}
