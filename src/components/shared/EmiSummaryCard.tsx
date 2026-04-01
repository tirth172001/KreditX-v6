import React from "react";
import { cn, formatRupee } from "../../lib/utils";
import { PartnerLender } from "../../data/lenders";
import { LenderLogo } from "./LenderLogo";

interface EmiSummaryCardProps {
  lender: PartnerLender;
  productPrice: number;
  loanAmount: number;
  downPayment: number;
  tenure: number;
  emi: number;
  processingFee: number;
  annualRate: number;
  mode?: "compact" | "full";
  className?: string;
}

export function EmiSummaryCard({
  lender,
  productPrice,
  loanAmount,
  downPayment,
  tenure,
  emi,
  processingFee,
  annualRate,
  mode = "compact",
  className,
}: EmiSummaryCardProps) {
  const totalInterest = emi * tenure - loanAmount;

  if (mode === "compact") {
    return (
      <div className={cn("bg-green-50 border border-green-200 rounded-2xl p-4", className)}>
        <div className="flex items-center gap-3 mb-3">
          <LenderLogo lender={lender} size="sm" />
          <div>
            <p className="font-semibold text-[14px] text-stone-900">{lender.shortName}</p>
            <p className="text-[12px] text-stone-500">{annualRate}% p.a.</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-[22px] font-bold text-primary">{formatRupee(emi)}</p>
            <p className="text-[11px] text-stone-400">/ month × {tenure}</p>
          </div>
        </div>
        <div className="flex gap-4 pt-3 border-t border-green-200">
          <div className="flex-1">
            <p className="text-[11px] text-stone-400">Loan amount</p>
            <p className="text-[13px] font-semibold text-stone-900">{formatRupee(loanAmount)}</p>
          </div>
          {downPayment > 0 && (
            <div className="flex-1">
              <p className="text-[11px] text-stone-400">Down payment</p>
              <p className="text-[13px] font-semibold text-amber-600">{formatRupee(downPayment)}</p>
            </div>
          )}
          <div className="flex-1">
            <p className="text-[11px] text-stone-400">Processing fee</p>
            <p className="text-[13px] font-semibold text-stone-900">{formatRupee(processingFee)}</p>
          </div>
        </div>
      </div>
    );
  }

  // Full mode for confirm-transaction
  const rows: { label: string; value: string; bold?: boolean; color?: string }[] = [
    { label: "Product price",    value: formatRupee(productPrice) },
    { label: "Down payment",     value: formatRupee(downPayment),  color: downPayment > 0 ? "text-amber-600" : undefined },
    { label: "Loan amount",      value: formatRupee(loanAmount),   color: "text-primary", bold: true },
    { label: "Tenure",           value: `${tenure} months` },
    { label: "Monthly EMI",      value: formatRupee(emi),          bold: true },
    { label: "Interest rate",    value: `${annualRate}% p.a.` },
    { label: "Total interest",   value: formatRupee(totalInterest) },
    { label: "Processing fee",   value: formatRupee(processingFee) },
    { label: "Total payable",    value: formatRupee(loanAmount + totalInterest + processingFee), bold: true },
  ];

  return (
    <div className={cn("bg-white border border-stone-200 rounded-2xl overflow-hidden", className)}>
      <div className="flex items-center gap-3 px-4 py-3 bg-stone-50 border-b border-stone-100">
        <LenderLogo lender={lender} size="sm" />
        <div>
          <p className="font-semibold text-[14px] text-stone-900">{lender.name}</p>
          <p className="text-[11px] text-stone-400">Loan Summary</p>
        </div>
      </div>
      <div className="divide-y divide-stone-100">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between px-4 py-2.5">
            <p className="text-[13px] text-stone-500">{row.label}</p>
            <p className={cn(
              "text-[13px] font-medium",
              row.bold && "font-bold text-[15px]",
              row.color ?? "text-stone-900"
            )}>
              {row.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
