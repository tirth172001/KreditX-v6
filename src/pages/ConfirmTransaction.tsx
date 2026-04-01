import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MobileShell } from "../components/layout/MobileShell";
import { JourneyBar } from "../components/layout/JourneyBar";
import { ContextLine } from "../components/layout/ContextLine";
import { BottomCTA } from "../components/layout/BottomCTA";
import { OtpInput } from "../components/ui/OtpInput";
import { useCheckout } from "../context/CheckoutContext";
import { formatRupee } from "../lib/utils";
import { ChevronDown } from "lucide-react";

function maskPhone(phone: string): string {
  if (!phone || phone.length < 5) return "+91 XXXXXX XXXX";
  return `+91 ${phone.slice(0, 2)}XXXX ${phone.slice(-4)}`;
}

function addMonths(n: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() + n);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function ConfirmTransaction() {
  const navigate = useNavigate();
  const { state, actions } = useCheckout();
  const offer = state.selectedOffer!;
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [resendTimer, setResendTimer] = useState(30);
  const [confirming, setConfirming] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setResendTimer((t) => {
        if (t <= 1) { clearInterval(timerRef.current!); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  const handleConfirm = () => {
    if (otp.length !== 6) { setOtpError("Enter the complete 6-digit OTP"); return; }
    setOtpError("");
    setConfirming(true);
    setTimeout(() => { actions.confirmTransaction(); navigate("/success"); }, 1500);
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
        <div className="bg-primary-dark px-4 pt-5 pb-4">
          <div className="flex items-center gap-2.5">
            <button onClick={() => navigate("/mandate-setup")} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-4 h-4">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="flex-1">
              <p className="text-[11px] font-normal uppercase tracking-[1.2px] text-white/50">Confirm Loan</p>
              <p className="text-[16px] font-semibold text-white">{formatRupee(offer.loanAmount)} · {offer.lender.shortName}</p>
            </div>
          </div>
        </div>

        <JourneyBar />
        <ContextLine />

        <div className="flex flex-col flex-1 px-5 pt-8 pb-6">
          <p className="text-[22px] font-semibold text-stone-900 mb-1">Enter OTP to confirm</p>
          <p className="text-[12px] font-normal text-stone-400 mb-8">
            Sent to <span className="font-semibold text-stone-700">{maskPhone(state.personalDetails.phone)}</span>
          </p>

          <OtpInput value={otp} onChange={setOtp} length={6} className="mb-3" />
          {otpError && <p className="text-[12px] font-normal text-red-500 text-center mb-2">{otpError}</p>}

          <div className="text-center mb-6">
            {resendTimer > 0
              ? <p className="text-[12px] text-stone-400">Resend in <span className="font-semibold text-primary">{resendTimer}s</span></p>
              : <button onClick={() => { setOtp(""); setResendTimer(30); }} className="text-[12px] text-primary font-semibold">Resend OTP</button>
            }
          </div>

          {/* Demo hint */}
          <p className="text-[11px] text-stone-400 text-center mb-6">Demo: enter any 6-digit code</p>

          {/* Collapsible loan details */}
          <button
            onClick={() => setDetailsOpen(!detailsOpen)}
            className="flex items-center justify-between w-full py-3 border-t border-stone-100"
          >
            <span className="text-[12px] font-normal text-stone-400">What you're confirming</span>
            <ChevronDown size={14} className={`text-stone-400 transition-transform ${detailsOpen ? "rotate-180" : ""}`} />
          </button>

          <AnimatePresence>
            {detailsOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="bg-stone-50 rounded-xl overflow-hidden mb-2">
                  {[
                    { label: "Lender", value: offer.lender.name },
                    { label: "Loan amount", value: formatRupee(offer.loanAmount) },
                    { label: "Monthly EMI", value: formatRupee(offer.emi) },
                    { label: "Tenure", value: `${offer.tenure} months` },
                    { label: "First EMI", value: addMonths(1) },
                    ...(offer.downPayment > 0 ? [{ label: "Down payment", value: formatRupee(offer.downPayment) }] : []),
                  ].map((row, i, arr) => (
                    <div key={row.label} className={`flex justify-between px-4 py-2.5 ${i < arr.length - 1 ? "border-b border-stone-100" : ""}`}>
                      <p className="text-[12px] font-normal text-stone-500">{row.label}</p>
                      <p className="text-[12px] font-semibold text-stone-800">{row.value}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="text-[11px] font-normal text-stone-400 text-center mt-auto pt-4 leading-relaxed">
            By confirming you agree to the loan agreement with {offer.lender.name}
          </p>
        </div>

        <BottomCTA
          primaryLabel={confirming ? "Processing..." : "Confirm Loan"}
          onPrimary={handleConfirm}
          primaryDisabled={otp.length < 6 || confirming}
          primaryLoading={confirming}
        />
      </motion.div>
    </MobileShell>
  );
}
