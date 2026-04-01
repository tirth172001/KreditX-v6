import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MobileShell } from "../components/layout/MobileShell";
import { JourneyBar } from "../components/layout/JourneyBar";
import { ContextLine } from "../components/layout/ContextLine";
import { BottomCTA } from "../components/layout/BottomCTA";
import { useCheckout } from "../context/CheckoutContext";
import { formatRupee } from "../lib/utils";
import { Upload, Link2, ChevronRight, X } from "lucide-react";

type Stage = "options" | "uploading" | "done";

export default function BankStatement() {
  const navigate = useNavigate();
  const { state, actions } = useCheckout();
  const offer = state.selectedOffer!;
  const [stage, setStage] = useState<Stage>("options");
  const [improved, setImproved] = useState(false);

  const handleUpload = () => {
    setStage("uploading");
    setTimeout(() => {
      setStage("done");
      setImproved(Math.random() > 0.5);
      actions.setBankStatement("uploaded");
    }, 2500);
  };

  const handleSkip = () => {
    actions.setBankStatement("skipped");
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
        <div className="bg-primary-dark px-4 pt-5 pb-5">
          <div className="flex items-center gap-2.5">
            <button onClick={() => navigate("/offer")} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-4 h-4">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="flex-1">
              <p className="text-[11px] font-normal uppercase tracking-[1.2px] text-white/50">Optional</p>
              <p className="text-[16px] font-semibold text-white">Improve Your Offer</p>
            </div>
            <button onClick={handleSkip} className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white/10 rounded-lg">
              <X size={12} className="text-white/60" />
              <span className="text-[12px] font-normal text-white/60">Skip</span>
            </button>
          </div>
        </div>

        <JourneyBar />
        <ContextLine />

        <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-4">
          <AnimatePresence mode="wait">
            {stage === "options" && (
              <motion.div key="options" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4 pt-4">

                {/* Current offer — stone only */}
                <div className="p-4 bg-white border border-stone-200 rounded-xl">
                  <p className="text-[12px] font-normal text-stone-400 mb-0.5">Current offer</p>
                  <p className="text-[28px] font-semibold text-stone-900 leading-none">{formatRupee(offer.emi)}<span className="text-[15px] font-normal text-stone-400">/month</span></p>
                  <p className="text-[12px] font-normal text-stone-400 mt-1">{offer.annualRate}% p.a. · {formatRupee(offer.loanAmount)} over {offer.tenure} months</p>
                </div>

                <p className="text-[15px] font-semibold text-stone-900">Share bank statement</p>
                <p className="text-[12px] font-normal text-stone-500 -mt-2">
                  Lenders may offer a better rate or a higher loan amount. Not guaranteed — completely optional.
                </p>

                <div className="space-y-2">
                  <button onClick={handleUpload} className="w-full flex items-center gap-3 p-4 bg-white border border-stone-200 rounded-xl active:bg-stone-50">
                    <div className="w-9 h-9 rounded-lg bg-stone-100 flex items-center justify-center shrink-0">
                      <Upload size={16} className="text-stone-600" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-[15px] font-semibold text-stone-800">Upload PDF statement</p>
                      <p className="text-[12px] font-normal text-stone-400">Last 3 months from net banking</p>
                    </div>
                    <ChevronRight size={15} className="text-stone-300" />
                  </button>

                  <button onClick={handleUpload} className="w-full flex items-center gap-3 p-4 bg-white border border-stone-200 rounded-xl active:bg-stone-50">
                    <div className="w-9 h-9 rounded-lg bg-stone-100 flex items-center justify-center shrink-0">
                      <Link2 size={16} className="text-stone-600" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-[15px] font-semibold text-stone-800">Link via Account Aggregator</p>
                      <p className="text-[12px] font-normal text-stone-400">RBI-licensed AA framework · Read-only</p>
                    </div>
                    <ChevronRight size={15} className="text-stone-300" />
                  </button>
                </div>

                <p className="text-[12px] font-normal text-stone-400">
                  🔒 Data used only for credit assessment and deleted after 48 hours.
                </p>
              </motion.div>
            )}

            {stage === "uploading" && (
              <motion.div key="uploading" className="flex flex-col flex-1 items-center justify-center py-16 gap-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="w-12 h-12 rounded-full border-[3px] border-stone-200 border-t-primary animate-spin" />
                <div className="text-center">
                  <p className="text-[17px] font-semibold text-stone-900">Analysing statement</p>
                  <p className="text-[12px] font-normal text-stone-400 mt-1">Checking income and account health</p>
                </div>
              </motion.div>
            )}

            {stage === "done" && (
              <motion.div key="done" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 pt-4">
                <div className="p-4 bg-white border border-stone-200 rounded-xl text-center">
                  <p className="text-[15px] font-semibold text-stone-900 mb-0.5">
                    {improved ? "Offer may improve" : "Statement verified"}
                  </p>
                  <p className="text-[12px] font-normal text-stone-400">
                    {improved
                      ? "Our lender may offer a lower rate based on your statement."
                      : "Your current offer is already the best match for your profile."}
                  </p>
                </div>

                <div className="p-4 bg-white border border-stone-200 rounded-xl">
                  <p className="text-[12px] font-normal text-stone-400 mb-0.5">Current offer</p>
                  <p className="text-[28px] font-semibold text-stone-900 leading-none">{formatRupee(offer.emi)}<span className="text-[15px] font-normal text-stone-400">/month</span></p>
                  <p className="text-[12px] font-normal text-stone-400 mt-1">{offer.annualRate}% p.a. · {formatRupee(offer.loanAmount)} over {offer.tenure} months</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <BottomCTA
          primaryLabel={stage === "done" ? "Continue to Agreement" : "Skip, continue with current offer"}
          onPrimary={stage === "done" ? () => navigate("/kfs") : handleSkip}
        />
      </motion.div>
    </MobileShell>
  );
}
