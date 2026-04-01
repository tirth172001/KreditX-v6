import React, { useRef, KeyboardEvent, ClipboardEvent } from "react";
import { cn } from "../../lib/utils";

interface OtpInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "password";
  disabled?: boolean;
  className?: string;
}

export function OtpInput({
  length = 6,
  value,
  onChange,
  type = "text",
  disabled = false,
  className,
}: OtpInputProps) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = value.split("").concat(Array(length).fill("")).slice(0, length);

  const focus = (idx: number) =>
    inputs.current[Math.min(Math.max(idx, 0), length - 1)]?.focus();

  const handleChange = (idx: number, char: string) => {
    const d = char.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[idx] = d;
    onChange(next.join(""));
    if (d && idx < length - 1) focus(idx + 1);
  };

  const handleKey = (idx: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (digits[idx]) {
        const next = [...digits]; next[idx] = ""; onChange(next.join(""));
      } else if (idx > 0) focus(idx - 1);
    } else if (e.key === "ArrowLeft") focus(idx - 1);
    else if (e.key === "ArrowRight") focus(idx + 1);
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    onChange(pasted.padEnd(length, "").slice(0, length));
    focus(Math.min(pasted.length, length - 1));
  };

  return (
    <div className={cn("flex gap-2 justify-center", className)}>
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => { inputs.current[i] = el; }}
          type={type === "password" ? "password" : "tel"}
          inputMode="numeric"
          maxLength={1}
          value={digits[i] || ""}
          disabled={disabled}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKey(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          className={cn(
            "w-12 h-14 text-center text-xl font-bold rounded-xl border-2 outline-none transition-all bg-white text-stone-900",
            digits[i] ? "border-primary bg-green-50" : "border-stone-200",
            "focus:border-primary focus:ring-2 focus:ring-primary/15",
            disabled && "opacity-50"
          )}
        />
      ))}
    </div>
  );
}
