import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MobileShell } from "../components/layout/MobileShell";
import { JourneyBar } from "../components/layout/JourneyBar";
import { ContextLine } from "../components/layout/ContextLine";
import { BottomCTA } from "../components/layout/BottomCTA";
import { LenderLogo } from "../components/shared/LenderLogo";
import { Modal } from "../components/ui/Modal";
import { useCheckout } from "../context/CheckoutContext";
import { calculateEmi, formatRupee } from "../lib/utils";
import { PRODUCT_PRICE, TENURES } from "../lib/constants";
import { SlidersHorizontal } from "lucide-react";

const stagger = (i: number) => ({ initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.07, duration: 0.2 } });

export default function Offer() {
  const navigate = useNavigate();
  const { state, actions } = useCheckout();
  const offer = state.selectedOffer!;

  const [customiseOpen, setCustomiseOpen] = useState(false);
  const [breakdownOpen, setBreakdownOpen] = useState(false);

  const downPayment = offer.downPayment;
  const loanAmount = PRODUCT_PRICE - downPayment;
  const baseDp = PRODUCT_PRICE - offer.loanAmount;
  const maxExtraDp = Math.floor(PRODUCT_PRICE * 0.3);
  const extraDp = downPayment - baseDp;

  const emi = useMemo(() => calculateEmi(loanAmount, offer.annualRate, offer.tenure), [loanAmount, offer.annualRate, offer.tenure]);
  const processingFee = useMemo(() => Math.round((loanAmount * offer.lender.processingFeePercent) / 100), [loanAmount, offer.lender.processingFeePercent]);
  const totalRepayment = useMemo(() => emi * offer.tenure + processingFee, [emi, offer.tenure, processingFee]);

  const handleTenureChange = (t: number) => {
    actions.updateOffer({ tenure: t, emi: calculateEmi(loanAmount, offer.annualRate, t) });
  };

  const handleExtraDpChange = (extra: number) => {
    const dp = baseDp + Math.round(extra / 500) * 500;
    const la = PRODUCT_PRICE - dp;
    actions.updateOffer({
      downPayment: dp,
      loanAmount: la,
      emi: calculateEmi(la, offer.annualRate, offer.tenure),
      processingFee: Math.round((la * offer.lender.processingFeePercent) / 100),
    });
  };

  const handleProceed = () => {
    actions.updateOffer({ emi, processingFee, loanAmount, downPayment });
    navigate("/kfs");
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
        {/* Hero header */}
        <div className="bg-primary-dark px-4 pt-5 pb-5">
          <div className="flex items-center gap-2.5 mb-4">
            <button onClick={() => navigate("/eligibility-details")} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-4 h-4">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <p className="text-[11px] font-normal uppercase tracking-[1.2px] text-white/50 flex-1">Approved</p>
            <div className="bg-white/10 rounded-lg px-2.5 py-1.5">
              <p className="text-[11px] font-normal text-white/50">CIBIL</p>
              <p className="text-[15px] font-semibold text-white">{state.bre.creditScore}</p>
            </div>
          </div>

          <div className="text-center">
            <p className="text-[11px] font-normal uppercase tracking-[1.4px] text-white/40 mb-1.5">Loan approved for</p>
            <p className="text-[40px] font-semibold text-white leading-none">{formatRupee(loanAmount)}</p>
            <p className="text-[13px] font-normal text-white/50 mt-2">{formatRupee(emi)}/month · {offer.tenure} months · {offer.annualRate}% p.a.</p>
          </div>
        </div>

        <JourneyBar />
        <ContextLine />

        <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-2">

          {/* Lender */}
          <motion.div {...stagger(0)} className="mt-4 mb-3">
            <div className="flex items-center gap-3 p-3.5 bg-white border border-stone-200 rounded-xl">
              <LenderLogo lender={offer.lender} size="md" />
              <div className="flex-1">
                <p className="text-[15px] font-semibold text-stone-900">{offer.lender.name}</p>
                <p className="text-[12px] font-normal text-stone-400">{offer.lender.tagline}</p>
              </div>
              <p className="text-[15px] font-semibold text-stone-800">{offer.annualRate}%</p>
            </div>
          </motion.div>

          {/* Tenure + customise — single row */}
          <motion.div {...stagger(1)} className="mb-3">
            <div className="flex items-center justify-between p-3.5 bg-white border border-stone-200 rounded-xl">
              <div>
                <p className="text-[12px] font-normal text-stone-400 mb-0.5">Repayment</p>
                <p className="text-[15px] font-semibold text-stone-900">{offer.tenure} months · {formatRupee(emi)}/month</p>
              </div>
              <button
                onClick={() => setCustomiseOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-stone-100 rounded-lg"
              >
                <SlidersHorizontal size={13} className="text-stone-600" />
                <span className="text-[12px] font-semibold text-stone-700">Customise</span>
              </button>
            </div>
          </motion.div>

          {/* Down payment — only if applicable */}
          {downPayment > 0 && (
            <motion.div {...stagger(2)} className="mb-3 px-3.5 py-3 bg-white border border-stone-200 rounded-xl flex items-start gap-2.5">
              <div className="w-1 self-stretch bg-amber-400 rounded-full shrink-0 min-h-[1.5rem]" />
              <div>
                <p className="text-[15px] font-semibold text-stone-800">{formatRupee(downPayment)} at Croma</p>
                <p className="text-[12px] font-normal text-stone-400">Pay this at Croma after loan approval</p>
              </div>
            </motion.div>
          )}

          {/* Secondary actions — small inline links, not full buttons */}
          <motion.div {...stagger(3)} className="flex items-center justify-center gap-4 py-2 mb-1">
            <button onClick={() => setBreakdownOpen(true)} className="text-[12px] font-normal text-stone-400 underline-offset-2 underline">
              View breakdown
            </button>
            <span className="text-stone-200">·</span>
            <button onClick={() => navigate("/bank-statement")} className="text-[12px] font-normal text-stone-400 underline-offset-2 underline">
              Improve rate
            </button>
            <span className="text-stone-200">·</span>
            <button onClick={() => navigate("/other-offers")} className="text-[12px] font-normal text-stone-400 underline-offset-2 underline">
              Other offers
            </button>
          </motion.div>
        </div>

        <BottomCTA primaryLabel="Confirm This Offer" onPrimary={handleProceed} />

        {/* Customise sheet */}
        <Modal open={customiseOpen} onClose={() => setCustomiseOpen(false)} title="Customise offer">
          <div className="px-5 pb-6 space-y-5">
            <div>
              <p className="text-[12px] font-semibold text-stone-400 uppercase tracking-[0.7px] mb-2.5">Tenure</p>
              <div className="grid grid-cols-4 gap-2">
                {TENURES.map((t) => {
                  const e = calculateEmi(loanAmount, offer.annualRate, t);
                  const isActive = offer.tenure === t;
                  return (
                    <button
                      key={t}
                      onClick={() => handleTenureChange(t)}
                      className={`flex flex-col items-center py-3 rounded-xl border transition-all ${isActive ? "border-primary bg-white" : "border-stone-200 bg-white"}`}
                    >
                      <span className={`text-[15px] font-semibold ${isActive ? "text-primary" : "text-stone-800"}`}>{t}</span>
                      <span className="text-[12px] font-normal text-stone-400">mo</span>
                      <span className={`text-[12px] font-semibold mt-0.5 ${isActive ? "text-primary" : "text-stone-500"}`}>{formatRupee(e)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <p className="text-[12px] font-semibold text-stone-400 uppercase tracking-[0.7px]">Pay more upfront</p>
                <p className="text-[15px] font-semibold text-stone-800">+{formatRupee(extraDp)}</p>
              </div>
              <input type="range" min={0} max={maxExtraDp} step={500} value={extraDp}
                onChange={(e) => handleExtraDpChange(Number(e.target.value))} className="w-full" />
              <div className="flex justify-between mt-1">
                <p className="text-[12px] font-normal text-stone-400">No extra</p>
                <p className="text-[12px] font-normal text-stone-400">+{formatRupee(maxExtraDp)} max</p>
              </div>
            </div>

            <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl">
              <p className="text-[12px] font-normal text-stone-400 mb-1">Your EMI</p>
              <p className="text-[28px] font-semibold text-stone-900">{formatRupee(emi)}<span className="text-[15px] font-normal text-stone-400">/month</span></p>
              <p className="text-[12px] font-normal text-stone-500 mt-0.5">{formatRupee(loanAmount)} over {offer.tenure} months</p>
            </div>

            <button onClick={() => setCustomiseOpen(false)} className="w-full h-[48px] bg-stone-900 rounded-xl text-white font-semibold text-[15px]">
              Apply
            </button>
          </div>
        </Modal>

        {/* Breakdown sheet */}
        <Modal open={breakdownOpen} onClose={() => setBreakdownOpen(false)} title="Loan breakdown">
          <div className="px-5 pb-6">
            <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
              {[
                { label: "Loan amount", value: formatRupee(loanAmount) },
                { label: "Down payment (at Croma)", value: downPayment > 0 ? formatRupee(downPayment) : "None" },
                { label: "Interest rate", value: `${offer.annualRate}% p.a.` },
                { label: "Monthly EMI", value: formatRupee(emi) },
                { label: "Tenure", value: `${offer.tenure} months` },
                { label: "Processing fee", value: `${formatRupee(processingFee)} (${offer.lender.processingFeePercent}%)` },
                { label: "Total repayment", value: formatRupee(totalRepayment) },
              ].map((row, i, arr) => (
                <div key={row.label} className={`flex justify-between px-4 py-3 ${i < arr.length - 1 ? "border-b border-stone-100" : ""}`}>
                  <p className="text-[15px] font-normal text-stone-500">{row.label}</p>
                  <p className="text-[15px] font-semibold text-stone-800">{row.value}</p>
                </div>
              ))}
            </div>
          </div>
        </Modal>
      </motion.div>
    </MobileShell>
  );
}
