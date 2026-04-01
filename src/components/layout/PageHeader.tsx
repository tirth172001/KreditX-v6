import React, { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "../../lib/utils";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backTo?: string;
  onBack?: () => void;
  rightElement?: ReactNode;
  /** When true, renders the dark green (Figma-style) variant */
  dark?: boolean;
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  backTo,
  onBack,
  rightElement,
  dark = false,
  className,
}: PageHeaderProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) return onBack();
    if (backTo) navigate(backTo);
    else navigate(-1);
  };

  if (dark) {
    return (
      <div className={cn("flex items-center gap-3 px-4 pt-5 pb-4 bg-primary-dark", className)}>
        {(backTo !== undefined || onBack) && (
          <button
            onClick={handleBack}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 shrink-0 active:scale-95 transition-transform"
          >
            <ArrowLeft size={17} className="text-white" />
          </button>
        )}
        <div className="flex-1 min-w-0">
          <h1 className="text-[17px] font-semibold text-white leading-snug">{title}</h1>
          {subtitle && <p className="text-[13px] text-white/60 mt-0.5">{subtitle}</p>}
        </div>
        {rightElement && <div className="shrink-0">{rightElement}</div>}
      </div>
    );
  }

  return (
    <div className={cn("flex items-start gap-3 px-4 pt-5 pb-3 bg-background", className)}>
      {(backTo !== undefined || onBack) && (
        <button
          onClick={handleBack}
          className="mt-0.5 w-9 h-9 flex items-center justify-center rounded-xl border border-stone-200 bg-white shrink-0 active:scale-95 transition-transform"
        >
          <ArrowLeft size={17} className="text-stone-700" />
        </button>
      )}
      <div className="flex-1 min-w-0">
        <h1 className="text-[17px] font-bold text-stone-900 leading-snug">{title}</h1>
        {subtitle && <p className="text-[13px] text-stone-500 mt-0.5">{subtitle}</p>}
      </div>
      {rightElement && <div className="shrink-0">{rightElement}</div>}
    </div>
  );
}
