import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MobileShell } from "../components/layout/MobileShell";
import { JourneyBar } from "../components/layout/JourneyBar";
import { ContextLine } from "../components/layout/ContextLine";
import { Badge } from "../components/ui/Badge";
import { LenderLogo } from "../components/shared/LenderLogo";
import { useCheckout } from "../context/CheckoutContext";
import { calculateEmi, formatRupee } from "../lib/utils";
import { PRODUCT_PRICE } from "../lib/constants";
import { ChevronDown, ChevronRight, CheckCircle, XCircle } from "lucide-react";

export default function OtherOffers() {
  const navigate = useNavigate();
  const { state, actions } = useCheckout();
  const [expanded, setExpanded] = useState<string | null>(null);
  const others = state.bre.otherOffers;

  const handleSelect = (offerId: string) => {
    const other = others.find((o) => o.lender.id === offerId);
    if (!other || !other.canSelect) return;
    actions.selectOffer({
      lender: other.lender,
      productPrice: PRODUCT_PRICE,
      loanAmount: other.loanAmount,
      downPayment: 0,
      tenure: other.tenure,
      emi: calculateEmi(other.loanAmount, other.lender.annualRate, other.tenure),
      annualRate: other.lender.annualRate,
      processingFee: Math.round((other.loanAmount * other.lender.processingFeePercent) / 100),
    });
    navigate("/offer");
  };

  const codeVariant: Record<string, "warning" | "error" | "info"> = {
    HIGH_RATE: "warning",
    LOW_SCORE: "error",
    HIGH_FEE: "warning",
    MAX_EXCEEDED: "error",
    NOT_PRIORITIZED: "info",
  };

  return (
    <MobileShell>
      <motion.div
        className="flex flex-col flex-1"
        initial={{ x: "100%", opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: "-30%", opacity: 0 }}
        transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
      >
        <div className="bg-primary-dark px-4 pt-5 pb-5">
          <div className="flex items-center gap-2.5">
            <button onClick={() => navigate("/offer")} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-4 h-4">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="flex-1">
              <p className="text-[11px] font-normal uppercase tracking-[1.2px] text-white/50">Compare</p>
              <p className="text-[16px] font-semibold text-white">Other Offers</p>
            </div>
          </div>
        </div>

        <JourneyBar />
        <ContextLine />

        <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-6">
          <p className="text-[12px] font-semibold text-stone-400 uppercase tracking-[0.7px] mb-3 pt-4">Available Options</p>

          <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden mb-3">
            {others.map((offer, idx) => {
              const isOpen = expanded === offer.lender.id;
              const isLast = idx === others.length - 1;
              return (
                <div key={offer.lender.id}>
                  <div className={`${!isLast ? "border-b border-stone-100" : ""}`}>
                    <button
                      className="w-full flex items-center gap-3 px-4 py-3.5 active:bg-stone-50 transition-colors"
                      onClick={() => setExpanded(isOpen ? null : offer.lender.id)}
                    >
                      <LenderLogo lender={offer.lender} size="sm" className="shrink-0" />
                      <div className="flex-1 text-left min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="text-[15px] font-semibold text-stone-900">{offer.lender.shortName}</p>
                          <Badge variant={codeVariant[offer.rejectionCode] ?? "info"}>
                            {offer.rejectionCode === "LOW_SCORE" || offer.rejectionCode === "MAX_EXCEEDED"
                              ? <XCircle size={10} />
                              : null}
                            {offer.rejectionLabel}
                          </Badge>
                        </div>
                        <p className="text-[12px] text-stone-400 truncate">
                          {offer.lender.annualRate}% p.a. · {formatRupee(offer.emi)}/mo
                        </p>
                      </div>
                      <ChevronDown
                        size={16}
                        className={`text-stone-400 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.18 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-3 space-y-3">
                            <p className="text-[12px] text-stone-500 bg-stone-50 rounded-xl p-3 leading-relaxed">
                              {offer.rejectionReason}
                            </p>
                            {offer.canSelect && (
                              <button
                                onClick={() => handleSelect(offer.lender.id)}
                                className="w-full flex items-center justify-center gap-2 h-10 rounded-xl border-2 border-primary text-primary text-[12px] font-semibold transition-colors"
                              >
                                <CheckCircle size={14} />
                                Select this offer
                                <ChevronRight size={14} />
                              </button>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>

          {others.length === 0 && (
            <p className="text-center text-[12px] text-stone-400 py-10">No other offers available.</p>
          )}
        </div>
      </motion.div>
    </MobileShell>
  );
}
