import React from "react";
import { cn } from "../../lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-150 focus:outline-none active:scale-[0.98] select-none";

  const variants = {
    primary:
      "bg-primary text-white shadow-sm hover:bg-primary-light disabled:opacity-40 disabled:cursor-not-allowed",
    outline:
      "border-2 border-primary text-primary bg-transparent hover:bg-primary/5 disabled:opacity-40",
    ghost:
      "text-primary bg-transparent hover:bg-primary/5 disabled:opacity-40",
    danger:
      "bg-error text-white hover:bg-red-700 disabled:opacity-40",
  };

  const sizes = {
    sm: "h-9 px-4 text-sm gap-1.5",
    md: "h-12 px-5 text-[15px] gap-2",
    lg: "h-[52px] px-6 text-[15px] font-semibold gap-2",
  };

  return (
    <button
      className={cn(base, variants[variant], sizes[size], fullWidth && "w-full", className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {children}
    </button>
  );
}
