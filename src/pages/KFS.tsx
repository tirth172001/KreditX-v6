import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MobileShell } from "../components/layout/MobileShell";
import { JourneyBar } from "../components/layout/JourneyBar";
import { ContextLine } from "../components/layout/ContextLine";
import { BottomCTA } from "../components/layout/BottomCTA";
import { LenderLogo } from "../components/shared/LenderLogo";
import { Modal } from "../components/ui/Modal";
import { useCheckout } from "../context/CheckoutContext";
import { formatRupee } from "../lib/utils";
import { CheckSquare, Square, ChevronRight } from "lucide-react";

const stagger = (i: number) => ({ initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.06, duration: 0.2 } });

function addMonths(n: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() + n);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

export default function KFS() {
  const navigate = useNavigate();
  const { state, actions } = useCheckout();
  const offer = state.selectedOffer!;

  const [docOpen, setDocOpen] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [docScrolled, setDocScrolled] = useState(false);

  const totalRepayment = Math.round(offer.emi * offer.tenure + offer.processingFee);
  const totalInterest = totalRepayment - offer.loanAmount - offer.processingFee;

  const handleDocScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 20) setDocScrolled(true);
  };

  const handleProceed = () => {
    if (!agreed) return;
    actions.acceptKFS();
    navigate("/aadhaar-intro");
  };

  const keyFacts = [
    { label: "Loan amount",        value: formatRupee(offer.loanAmount) },
    { label: "Interest rate",      value: `${offer.annualRate}% p.a. (fixed)` },
    { label: "Monthly EMI",        value: formatRupee(offer.emi) },
    { label: "Tenure",             value: `${offer.tenure} months` },
    { label: "Processing fee",     value: `${formatRupee(offer.processingFee)} (${offer.lender.processingFeePercent}%)` },
    { label: "Total interest",     value: formatRupee(totalInterest) },
    { label: "Total repayment",    value: formatRupee(totalRepayment) },
    { label: "Prepayment charges", value: "Nil after 6 months" },
    { label: "Penal interest",     value: "2% /month on overdue" },
    { label: "First EMI on",       value: addMonths(1) },
  ];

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
          <div className="flex items-center gap-2.5 mb-1">
            <button onClick={() => navigate("/offer")} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-4 h-4">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="flex-1">
              <p className="text-[11px] font-normal uppercase tracking-[1.2px] text-white/50">Regulatory · RBI mandated</p>
              <p className="text-[16px] font-semibold text-white">Loan Agreement</p>
            </div>
            <LenderLogo lender={offer.lender} size="sm" className="ring-1 ring-white/20" />
          </div>
        </div>

        <JourneyBar />
        <ContextLine />

        <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-4 space-y-4">

          {/* Lender name + what KFS means */}
          <motion.div {...stagger(0)} className="pt-4">
            <p className="text-[17px] font-semibold text-stone-900 mb-1">Key Fact Statement</p>
            <p className="text-[12px] font-normal text-stone-500">
              RBI requires all lenders to provide a KFS. Review the terms below before agreeing.
            </p>
          </motion.div>

          {/* Key facts — progressive stagger */}
          <motion.div {...stagger(1)}>
            <p className="text-[12px] font-semibold text-stone-400 uppercase tracking-[0.7px] mb-2">{offer.lender.name}</p>
            <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
              {keyFacts.map((fact, i) => (
                <motion.div
                  key={fact.label}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 + i * 0.05, duration: 0.15 }}
                  className={`flex justify-between items-center px-4 py-2.5 ${i < keyFacts.length - 1 ? "border-b border-stone-100" : ""}`}
                >
                  <p className="text-[15px] font-normal text-stone-500">{fact.label}</p>
                  <p className="text-[15px] font-semibold text-stone-800">{fact.value}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Read full doc link → bottom sheet */}
          <motion.div {...stagger(2)}>
            <button
              onClick={() => setDocOpen(true)}
              className="w-full flex items-center justify-between px-4 py-3 bg-white border border-stone-200 rounded-xl"
            >
              <p className="text-[15px] font-normal text-stone-600">Read full legal document</p>
              <ChevronRight size={15} className="text-stone-300" />
            </button>
          </motion.div>

          {/* Agree */}
          <motion.div {...stagger(3)}>
            <button
              onClick={() => setAgreed(!agreed)}
              className={`w-full flex items-start gap-3 p-4 rounded-xl border transition-all ${agreed ? "border-primary bg-white" : "border-stone-200 bg-white"}`}
            >
              {agreed
                ? <CheckSquare size={20} className="text-primary shrink-0 mt-0.5" />
                : <Square size={20} className="text-stone-300 shrink-0 mt-0.5" />
              }
              <p className="text-[15px] font-normal text-stone-700 text-left leading-snug">
                I have read and agree to the Key Fact Statement for this loan from{" "}
                <span className="font-semibold">{offer.lender.name}</span>.
              </p>
            </button>
          </motion.div>

          <motion.p {...stagger(4)} className="text-[12px] font-normal text-stone-400 text-center pb-2">
            🔒 Digitally signed · stored securely · RBI compliant
          </motion.p>
        </div>

        <BottomCTA
          primaryLabel="Agree & Start KYC"
          onPrimary={handleProceed}
          primaryDisabled={!agreed}
        />

        {/* Full KFS document — bottom sheet */}
        <Modal open={docOpen} onClose={() => setDocOpen(false)} title="Key Fact Statement">
          <div
            onScroll={handleDocScroll}
            className="px-5 pb-6 space-y-4 text-[15px] font-normal text-stone-600 leading-relaxed overflow-y-auto"
            style={{ maxHeight: "70vh" }}
          >
            <div className="space-y-1">
              <p className="text-[12px] font-semibold text-stone-400 uppercase tracking-[0.7px]">Lender</p>
              <p className="font-semibold text-stone-800">{offer.lender.name}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[12px] font-semibold text-stone-400 uppercase tracking-[0.7px]">Borrower</p>
              <p>{state.personalDetails.name} ({state.personalDetails.pan})</p>
            </div>
            <div className="space-y-1">
              <p className="text-[12px] font-semibold text-stone-400 uppercase tracking-[0.7px]">Date</p>
              <p>{new Date().toLocaleDateString("en-IN")}</p>
            </div>

            <div className="h-px bg-stone-200" />

            <div className="space-y-2">
              <p className="font-semibold text-stone-800">1. Loan Details</p>
              <p>Principal: {formatRupee(offer.loanAmount)} · Rate: {offer.annualRate}% p.a. (fixed) · EMI: {formatRupee(offer.emi)} · Tenure: {offer.tenure} months · Processing fee: {formatRupee(offer.processingFee)} · Total repayment: {formatRupee(totalRepayment)}.</p>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-stone-800">2. Repayment</p>
              <p>First EMI on {addMonths(1)}. Last EMI on {addMonths(offer.tenure)}. EMIs are auto-debited via UPI mandate registered by the borrower.</p>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-stone-800">3. Prepayment</p>
              <p>Allowed after 6 EMIs at no charge. Before 6 months, foreclosure charge of 2% on outstanding principal applies.</p>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-stone-800">4. Penal Charges</p>
              <p>Delayed or missed EMIs attract penal interest of 2% per month on the overdue amount. Repeated defaults may be reported to credit bureaus.</p>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-stone-800">5. Grievance</p>
              <p>Contact {offer.lender.name} at their registered office or the RBI Ombudsman at cms.rbi.org.in.</p>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-stone-800">6. Declaration</p>
              <p>By accepting this KFS, the borrower confirms they have read, understood, and agreed to all terms. This document is legally binding.</p>
            </div>

            <div className="h-px bg-stone-200" />

            <button
              onClick={() => { setDocScrolled(true); setDocOpen(false); }}
              className="w-full h-[48px] bg-stone-900 rounded-xl text-white font-semibold text-[15px]"
            >
              Close
            </button>
          </div>
        </Modal>
      </motion.div>
    </MobileShell>
  );
}
