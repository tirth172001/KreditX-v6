import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MobileShell } from "../components/layout/MobileShell";
import { BottomCTA } from "../components/layout/BottomCTA";
import { OtpInput } from "../components/ui/OtpInput";
import { AnimatedCheckmark } from "../components/shared/AnimatedCheckmark";
import { useCheckout } from "../context/CheckoutContext";
import { RefreshCw } from "lucide-react";
import { JourneyBar } from "../components/layout/JourneyBar";
import { ContextLine } from "../components/layout/ContextLine";

type DigiStep = "captcha" | "otp" | "pin" | "verifying" | "success";

function generateCaptcha(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

function maskPhone(phone: string): string {
  if (!phone || phone.length < 5) return "+91 XXXXXX XXXX";
  return `+91 ${phone.slice(0, 2)}XXXX ${phone.slice(-4)}`;
}

export default function Digilocker() {
  const navigate = useNavigate();
  const { state, actions } = useCheckout();
  const [step, setStep] = useState<DigiStep>("captcha");
  const [captcha, setCaptcha] = useState(generateCaptcha);
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaError, setCaptchaError] = useState("");
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [resendTimer, setResendTimer] = useState(30);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (step === "otp") {
      setResendTimer(30);
      timerRef.current = setInterval(() => {
        setResendTimer((t) => {
          if (t <= 1) { clearInterval(timerRef.current!); return 0; }
          return t - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [step]);

  const handleCaptchaVerify = () => {
    if (captchaInput.toUpperCase() !== captcha) {
      setCaptchaError("Incorrect. Please try again.");
      setCaptcha(generateCaptcha()); setCaptchaInput(""); return;
    }
    setCaptchaError(""); setStep("otp");
  };

  const handleOtpVerify = () => {
    if (otp.length !== 6) { setOtpError("Enter the complete 6-digit OTP"); return; }
    setOtpError(""); setStep("pin");
  };

  const handlePinVerify = () => {
    if (pin.length !== 4) { setPinError("Enter your 4-digit Aadhaar PIN"); return; }
    setPinError(""); setStep("verifying");
    setTimeout(() => {
      actions.markAadhaarVerified();
      setStep("success");
      setTimeout(() => navigate("/selfie"), 1500);
    }, 2500);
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
        {/* DigiLocker branded header */}
        <div className="bg-[#003F88] px-4 pt-5 pb-4">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/aadhaar-intro")} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-4 h-4">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <div className="bg-white rounded-md px-2.5 py-1">
              <span className="text-[#003F88] text-[12px] font-semibold tracking-tight">DigiLocker</span>
            </div>
            <span className="text-white/40 text-[11px]">by Govt. of India</span>
          </div>
        </div>

        <JourneyBar />
        <ContextLine />

        <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-4">
          <AnimatePresence mode="wait">
            {step === "captcha" && (
              <motion.div key="captcha" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.22 }} className="pt-2">
                <p className="text-[17px] font-semibold text-stone-900 mb-0.5">Security Verification</p>
                <p className="text-[12px] text-stone-500 mb-5">Enter the characters shown below</p>

                <div className="flex gap-3 mb-4">
                  <div className="flex-1 h-16 bg-stone-100 border-2 border-dashed border-stone-300 rounded-xl flex items-center justify-center select-none">
                    {captcha.split("").map((c, i) => (
                      <span key={i} className="font-black text-[22px] mx-0.5 font-mono"
                        style={{
                          color: `hsl(${(i * 55) % 360},65%,30%)`,
                          transform: `rotate(${(i % 2 === 0 ? 1 : -1) * (5 + i * 2)}deg) translateY(${i % 2 * 3}px)`,
                          display: "inline-block",
                          textDecoration: i % 3 === 0 ? "line-through" : "none",
                        }}
                      >{c}</span>
                    ))}
                  </div>
                  <button onClick={() => { setCaptcha(generateCaptcha()); setCaptchaInput(""); setCaptchaError(""); }}
                    className="w-12 h-16 rounded-xl border border-stone-200 bg-white flex items-center justify-center">
                    <RefreshCw size={17} className="text-stone-500" />
                  </button>
                </div>

                <div className="mb-1">
                  <label className="text-[12px] font-normal text-stone-700 block mb-1.5">Type the characters above</label>
                  <input
                    type="text"
                    value={captchaInput}
                    onChange={(e) => { setCaptchaInput(e.target.value.toUpperCase()); setCaptchaError(""); }}
                    placeholder="Type here..."
                    maxLength={6}
                    className={`w-full h-12 px-4 rounded-xl border-2 text-[15px] font-mono tracking-widest outline-none bg-white transition-colors ${
                      captchaError ? "border-error" : "border-stone-200 focus:border-primary"
                    }`}
                  />
                  {captchaError && <p className="text-xs text-error mt-1">{captchaError}</p>}
                </div>
              </motion.div>
            )}

            {step === "otp" && (
              <motion.div key="otp" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.22 }} className="pt-2">
                <div className="w-11 h-11 rounded-2xl bg-stone-100 flex items-center justify-center mb-4">
                  <svg viewBox="0 0 24 24" className="w-5 h-5 text-stone-600 fill-none stroke-current" strokeWidth="2">
                    <path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-4 4v-4z" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <p className="text-[17px] font-semibold text-stone-900 mb-0.5">Verify Mobile Number</p>
                <p className="text-[12px] text-stone-500 mb-5">
                  OTP sent to <span className="font-semibold text-stone-800">{maskPhone(state.personalDetails.phone)}</span>
                </p>

                <OtpInput value={otp} onChange={setOtp} length={6} className="mb-3" />
                {otpError && <p className="text-xs text-error text-center mb-2">{otpError}</p>}

                <div className="text-center mb-4">
                  {resendTimer > 0
                    ? <p className="text-[12px] text-stone-400">Resend in <span className="font-semibold text-primary">{resendTimer}s</span></p>
                    : <button onClick={() => { setOtp(""); setResendTimer(30); }} className="text-[12px] text-primary font-semibold">Resend OTP</button>
                  }
                </div>

                <div className="p-2.5 bg-stone-50 border border-stone-200 rounded-xl">
                  <p className="text-[11px] text-stone-600 text-center font-normal">Demo: Enter any 6-digit code to proceed</p>
                </div>
              </motion.div>
            )}

            {step === "pin" && (
              <motion.div key="pin" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.22 }} className="pt-2">
                <div className="w-11 h-11 rounded-2xl bg-stone-100 flex items-center justify-center mb-4">
                  <svg viewBox="0 0 24 24" className="w-5 h-5 text-stone-600 fill-none stroke-current" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2"/>
                    <path d="M7 11V7a5 5 0 0110 0v4" strokeLinecap="round"/>
                  </svg>
                </div>
                <p className="text-[17px] font-semibold text-stone-900 mb-0.5">Enter Aadhaar PIN</p>
                <p className="text-[12px] text-stone-500 mb-5">Enter your 4-digit PIN to authorize identity verification</p>

                <OtpInput value={pin} onChange={setPin} length={4} type="password" className="mb-3" />
                {pinError && <p className="text-xs text-error text-center mb-2">{pinError}</p>}

                <div className="p-2.5 bg-stone-50 border border-stone-200 rounded-xl">
                  <p className="text-[11px] text-stone-500 text-center font-normal">Demo: Enter any 4-digit PIN to proceed</p>
                </div>
              </motion.div>
            )}

            {(step === "verifying") && (
              <motion.div key="verifying" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center pt-16">
                <div className="w-20 h-20 rounded-full border-4 border-stone-100 flex items-center justify-center mb-6"
                  style={{ animation: "pulse-ring 1.6s ease-in-out infinite" }}>
                  <svg className="w-8 h-8 animate-spin text-primary" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="31.4" strokeDashoffset="10" strokeLinecap="round"/>
                  </svg>
                </div>
                <p className="text-[17px] font-semibold text-stone-900">Verifying with UIDAI...</p>
                <p className="text-[12px] text-stone-400 mt-1">Please wait, do not close the app</p>
              </motion.div>
            )}

            {step === "success" && (
              <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center pt-16">
                <AnimatedCheckmark size={100} className="mb-6" />
                <p className="text-[20px] font-semibold text-stone-900">Aadhaar Verified!</p>
                <p className="text-[12px] text-stone-400 mt-1">Proceeding to selfie verification...</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {(step === "captcha" || step === "otp" || step === "pin") && (
          <BottomCTA
            primaryLabel={step === "captcha" ? "Verify Captcha" : step === "otp" ? "Verify OTP" : "Authorize"}
            onPrimary={step === "captcha" ? handleCaptchaVerify : step === "otp" ? handleOtpVerify : handlePinVerify}
            primaryDisabled={step === "captcha" ? captchaInput.length < 6 : step === "otp" ? otp.length < 6 : pin.length < 4}
          />
        )}
      </motion.div>
    </MobileShell>
  );
}
