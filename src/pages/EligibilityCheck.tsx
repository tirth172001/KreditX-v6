import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MobileShell } from "../components/layout/MobileShell";
import { JourneyBar } from "../components/layout/JourneyBar";
import { ContextLine } from "../components/layout/ContextLine";
import { LenderLogo } from "../components/shared/LenderLogo";
import { useCheckout } from "../context/CheckoutContext";
import { runBRE } from "../data/bre";
import { PARTNER_LENDERS } from "../data/lenders";
import { calculateEmi } from "../lib/utils";
import { PRODUCT_PRICE } from "../lib/constants";

const STEPS_LIST = [
  "Validating PAN details",
  "Running soft bureau check",
  "Matching lenders",
  "Scoring offers",
  "Preparing result",
];

export default function EligibilityCheck() {
  const navigate = useNavigate();
  const { state, actions } = useCheckout();
  const [stepIndex, setStepIndex] = useState(0);
  const [lenderIndex, setLenderIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [statsVisible, setStatsVisible] = useState([false, false, false]);

  useEffect(() => {
    const progressInterval = setInterval(() => setProgress((p) => Math.min(p + 1.4, 94)), 50);
    const stepInterval = setInterval(() => setStepIndex((i) => Math.min(i + 1, STEPS_LIST.length - 1)), 700);
    const lenderInterval = setInterval(() => setLenderIndex((i) => (i + 1) % PARTNER_LENDERS.length), 350);

    // Progressive stats reveal
    const s1 = setTimeout(() => setStatsVisible([true, false, false]), 400);
    const s2 = setTimeout(() => setStatsVisible([true, true, false]), 1400);
    const s3 = setTimeout(() => setStatsVisible([true, true, true]), 2600);

    runBRE({
      pan: state.personalDetails.pan,
      dob: state.personalDetails.dob,
      monthlySalary: state.personalDetails.monthlySalary,
      maritalStatus: state.personalDetails.maritalStatus,
    }).then((result) => {
      clearInterval(progressInterval);
      clearInterval(stepInterval);
      clearInterval(lenderInterval);
      setProgress(100);

      const { topOffer, otherOffers, creditScore } = result;
      actions.setBreResult({
        creditScore,
        otherOffers,
        selectedOffer: {
          lender: topOffer.lender,
          productPrice: PRODUCT_PRICE,
          loanAmount: topOffer.loanAmount,
          downPayment: topOffer.downPayment,
          tenure: topOffer.tenure,
          emi: calculateEmi(topOffer.loanAmount, topOffer.lender.annualRate, topOffer.tenure),
          annualRate: topOffer.lender.annualRate,
          processingFee: topOffer.processingFee,
        },
      });

      setTimeout(() => navigate("/offer", { replace: true }), 700);
    });

    return () => {
      clearInterval(progressInterval);
      clearInterval(stepInterval);
      clearInterval(lenderInterval);
      clearTimeout(s1);
      clearTimeout(s2);
      clearTimeout(s3);
    };
  }, []);

  const stats = [
    { label: "Lenders checked", value: `${PARTNER_LENDERS.length}` },
    { label: "Processing bureau", value: progress < 60 ? "—" : "Complete" },
    { label: "Best rate found", value: progress >= 90 ? "11.9% p.a." : "—" },
  ];

  return (
    <MobileShell>
      <div className="bg-primary-dark px-4 py-5">
        <p className="text-[11px] font-normal uppercase tracking-[1.4px] text-white/40 mb-0.5">Checking</p>
        <p className="text-[16px] font-semibold text-white">Finding the best offer</p>
      </div>

      <JourneyBar />
      <ContextLine />

      <div className="flex flex-col flex-1 items-center justify-center px-6 py-8 gap-8">

        {/* Progress ring with cycling lender */}
        <div className="relative">
          <svg className="w-32 h-32 -rotate-90" viewBox="0 0 128 128">
            <circle cx="64" cy="64" r="54" stroke="#e7e5e4" strokeWidth="5" fill="none" />
            <circle
              cx="64" cy="64" r="54"
              stroke="#00722f"
              strokeWidth="5"
              fill="none"
              strokeLinecap="round"
              strokeDasharray="339.3"
              strokeDashoffset={339.3 - (339.3 * progress) / 100}
              style={{ transition: "stroke-dashoffset 0.3s ease" }}
            />
          </svg>

          <div className="absolute inset-0 flex items-center justify-center">
            {progress >= 99 ? (
              <motion.div initial={{ scale: 0.6 }} animate={{ scale: 1 }} className="flex flex-col items-center gap-1">
                <svg viewBox="0 0 28 28" className="w-7 h-7">
                  <path d="M5 14l6 6L23 8" stroke="#00722f" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"
                    strokeDasharray="35" strokeDashoffset="35"
                    style={{ animation: "draw-check 0.4s ease-out forwards" }}
                  />
                </svg>
              </motion.div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={lenderIndex}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex flex-col items-center gap-1"
                >
                  <LenderLogo lender={PARTNER_LENDERS[lenderIndex]} size="sm" />
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>

        {/* Current step — slides */}
        <div className="h-5 overflow-hidden w-full">
          <AnimatePresence mode="wait">
            <motion.p
              key={stepIndex}
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="text-[15px] font-normal text-stone-600 text-center"
            >
              {STEPS_LIST[Math.min(stepIndex, STEPS_LIST.length - 1)]}…
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Stats — progressive reveal */}
        <div className="w-full bg-white border border-stone-200 rounded-xl overflow-hidden">
          {stats.map((s, i) => (
            <AnimatePresence key={s.label}>
              {statsVisible[i] && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  transition={{ duration: 0.25 }}
                  className={i < stats.length - 1 ? "border-b border-stone-100" : ""}
                >
                  <div className="flex items-center justify-between px-4 py-3">
                    <p className="text-[15px] font-normal text-stone-500">{s.label}</p>
                    <p className="text-[15px] font-semibold text-stone-900">{s.value}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          ))}
        </div>

        {/* Lender logo strip */}
        <div className="w-full">
          <p className="text-[12px] font-normal text-stone-400 text-center mb-2.5">Checking with</p>
          <div className="flex gap-2 justify-center flex-wrap">
            {PARTNER_LENDERS.slice(0, 6).map((l, i) => (
              <motion.div
                key={l.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.1 }}
              >
                <LenderLogo lender={l} size="sm" />
              </motion.div>
            ))}
            <div className="w-8 h-8 rounded-xl bg-stone-100 flex items-center justify-center">
              <span className="text-[11px] font-semibold text-stone-400">+2</span>
            </div>
          </div>
        </div>
      </div>
    </MobileShell>
  );
}
