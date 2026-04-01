import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MobileShell } from "../components/layout/MobileShell";
import { useCheckout } from "../context/CheckoutContext";
import { panIsValid, formatRupee } from "../lib/utils";
import { PRODUCT_NAME, PRODUCT_PRICE, MERCHANT_NAME } from "../lib/constants";

type Stage = "phone" | "pan" | "checking" | "no-offer";

const slideIn = {
  initial: { opacity: 0, x: 40 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -40 },
  transition: { duration: 0.22, ease: "easeOut" as const },
};

export default function EmiEntry() {
  const navigate = useNavigate();
  const { state, actions } = useCheckout();
  const [phone, setPhone] = useState(state.personalDetails.phone);
  const [pan, setPan] = useState(state.personalDetails.pan);
  const [phoneError, setPhoneError] = useState("");
  const [panError, setPanError] = useState("");
  const [stage, setStage] = useState<Stage>("phone");
  const panInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (stage === "pan") setTimeout(() => panInputRef.current?.focus(), 120);
  }, [stage]);

  const handlePhoneNext = () => {
    if (!phone || !/^\d{10}$/.test(phone)) {
      setPhoneError("Enter a valid 10-digit mobile number");
      return;
    }
    setPhoneError("");
    setStage("pan");
  };

  const handlePanCheck = () => {
    if (!pan || !panIsValid(pan)) {
      setPanError("Enter a valid PAN (e.g. ABCDE1234F)");
      return;
    }
    setPanError("");
    actions.updatePersonalDetails({ phone, pan: pan.toUpperCase() });
    setStage("checking");
    setTimeout(() => setStage("no-offer"), 2200);
  };

  return (
    <MobileShell>
      <div className="flex flex-col flex-1">
        {/* Minimal context header */}
        <div className="bg-primary-dark px-4 pt-5 pb-4">
          <p className="text-[11px] font-normal text-white/40 uppercase tracking-[1.2px]">{MERCHANT_NAME} · EMI Checkout</p>
          <div className="flex items-baseline justify-between mt-0.5">
            <p className="text-[16px] font-semibold text-white truncate pr-3">{PRODUCT_NAME}</p>
            <p className="text-[16px] font-semibold text-white shrink-0">{formatRupee(PRODUCT_PRICE)}</p>
          </div>
        </div>

        <AnimatePresence mode="wait">

          {/* ─── Step 1: Phone ─── */}
          {stage === "phone" && (
            <motion.div key="phone" {...slideIn} className="flex flex-col flex-1 px-5 pt-10 pb-6">
              <p className="text-[22px] font-semibold text-stone-900 mb-1">What's your mobile number?</p>
              <p className="text-[12px] font-normal text-stone-400 mb-8">Used to find existing offers linked to your account</p>

              <div className={`flex items-center h-14 rounded-2xl border-2 bg-white px-4 transition-colors ${phoneError ? "border-red-400" : "border-stone-200 focus-within:border-stone-800"}`}>
                <span className="text-[17px] font-normal text-stone-400 mr-3">+91</span>
                <div className="w-px h-5 bg-stone-200 mr-3" />
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="98765 43210"
                  value={phone}
                  autoFocus
                  onChange={(e) => { setPhone(e.target.value.replace(/\D/g, "")); setPhoneError(""); }}
                  onKeyDown={(e) => e.key === "Enter" && handlePhoneNext()}
                  className="flex-1 bg-transparent outline-none text-[17px] font-normal text-stone-900 placeholder-stone-300 tracking-wide"
                />
              </div>
              {phoneError && <p className="text-[12px] font-normal text-red-500 mt-2">{phoneError}</p>}

              <div className="mt-auto pt-8">
                <button
                  onClick={handlePhoneNext}
                  disabled={phone.length < 10}
                  className={`w-full h-[52px] rounded-2xl font-semibold text-[15px] transition-all ${phone.length === 10 ? "bg-primary text-white active:scale-[0.98]" : "bg-stone-100 text-stone-400"}`}
                >
                  Continue
                </button>
                <p className="text-center text-[12px] font-normal text-stone-400 mt-3">
                  Soft check only · no CIBIL impact
                </p>
              </div>
            </motion.div>
          )}

          {/* ─── Step 2: PAN ─── */}
          {stage === "pan" && (
            <motion.div key="pan" {...slideIn} className="flex flex-col flex-1 px-5 pt-10 pb-6">
              {/* Confirmed phone chip */}
              <div className="flex items-center gap-2 mb-8">
                <button onClick={() => setStage("phone")} className="flex items-center gap-1.5 bg-stone-100 rounded-full px-3 py-1.5">
                  <svg viewBox="0 0 16 16" className="w-3 h-3 text-stone-400"><path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  <span className="text-[12px] font-normal text-stone-600">+91 {phone}</span>
                </button>
              </div>

              <p className="text-[22px] font-semibold text-stone-900 mb-1">What's your PAN?</p>
              <p className="text-[12px] font-normal text-stone-400 mb-8">Used to check your credit eligibility</p>

              <div className={`flex items-center h-14 rounded-2xl border-2 bg-white px-4 transition-colors ${panError ? "border-red-400" : "border-stone-200 focus-within:border-stone-800"}`}>
                <input
                  ref={panInputRef}
                  type="text"
                  maxLength={10}
                  placeholder="ABCDE 1234 F"
                  value={pan}
                  onChange={(e) => { setPan(e.target.value.toUpperCase()); setPanError(""); }}
                  onKeyDown={(e) => e.key === "Enter" && handlePanCheck()}
                  className="flex-1 bg-transparent outline-none text-[17px] font-normal text-stone-900 placeholder-stone-300 uppercase tracking-widest"
                />
              </div>
              {panError
                ? <p className="text-[12px] font-normal text-red-500 mt-2">{panError}</p>
                : <p className="text-[12px] font-normal text-stone-400 mt-2">As printed on your PAN card</p>
              }

              <div className="mt-auto pt-8">
                <button
                  onClick={handlePanCheck}
                  disabled={pan.length < 10}
                  className={`w-full h-[52px] rounded-2xl font-semibold text-[15px] transition-all ${pan.length === 10 ? "bg-primary text-white active:scale-[0.98]" : "bg-stone-100 text-stone-400"}`}
                >
                  Check My Offers
                </button>
              </div>
            </motion.div>
          )}

          {/* ─── Checking ─── */}
          {stage === "checking" && (
            <motion.div key="checking" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col flex-1 items-center justify-center gap-4 px-6">
              <div className="w-12 h-12 rounded-full border-[3px] border-stone-200 border-t-primary animate-spin" />
              <div className="text-center">
                <p className="text-[17px] font-semibold text-stone-900">Checking your offers</p>
                <p className="text-[12px] font-normal text-stone-400 mt-1">Soft check · no CIBIL impact</p>
              </div>
            </motion.div>
          )}

          {/* ─── No offer found ─── */}
          {stage === "no-offer" && (
            <motion.div key="no-offer" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="flex flex-col flex-1 px-5 pt-10 pb-6">
              <p className="text-[22px] font-semibold text-stone-900 mb-1">No existing offer found</p>
              <p className="text-[12px] font-normal text-stone-500 mb-8">
                We'll check 8 lenders fresh to find the best EMI rate for you.
              </p>

              <div className="flex gap-3 mb-8">
                {[
                  { num: "8", label: "Lenders" },
                  { num: "~30s", label: "Time" },
                  { num: "0", label: "CIBIL impact" },
                ].map((item) => (
                  <div key={item.num} className="flex-1 text-center py-4 bg-stone-50 border border-stone-200 rounded-2xl">
                    <p className="text-[22px] font-semibold text-stone-900">{item.num}</p>
                    <p className="text-[11px] font-normal text-stone-400 mt-0.5">{item.label}</p>
                  </div>
                ))}
              </div>

              <div className="mt-auto">
                <button
                  onClick={() => navigate("/eligibility-details")}
                  className="w-full h-[52px] bg-primary rounded-2xl text-white font-semibold text-[15px] active:scale-[0.98] transition-transform"
                >
                  Find My Best Offer
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </MobileShell>
  );
}
