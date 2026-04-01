import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MobileShell } from "../components/layout/MobileShell";
import { JourneyBar } from "../components/layout/JourneyBar";
import { useCheckout } from "../context/CheckoutContext";
import { isAdult, formatRupee } from "../lib/utils";
import { PRODUCT_PRICE, CROMA_PREFILL } from "../lib/constants";

type Step = "salary" | "gender" | "marital" | "dob";
const STEPS: Step[] = ["salary", "gender", "marital", "dob"];

const slideIn = {
  initial: { opacity: 0, x: 40 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -40 },
  transition: { duration: 0.22, ease: "easeOut" as const },
};

export default function EligibilityDetails() {
  const navigate = useNavigate();
  const { state, actions } = useCheckout();
  const d = state.personalDetails;

  const [step, setStep] = useState<Step>("salary");
  const [salary, setSalary] = useState(d.monthlySalary);
  const [gender, setGender] = useState(d.gender);
  const [marital, setMarital] = useState(d.maritalStatus);
  const [dob, setDob] = useState(d.dob);
  const [salaryError, setSalaryError] = useState("");
  const [dobError, setDobError] = useState("");
  const salaryRef = useRef<HTMLInputElement>(null);
  const dobRef = useRef<HTMLInputElement>(null);

  const currentIndex = STEPS.indexOf(step);

  useEffect(() => {
    if (step === "salary") setTimeout(() => salaryRef.current?.focus(), 120);
    if (step === "dob") setTimeout(() => dobRef.current?.focus(), 120);
  }, [step]);

  const goNext = () => {
    const next = STEPS[currentIndex + 1];
    if (next) setStep(next);
  };

  const handleSalaryNext = () => {
    if (!salary || parseInt(salary) < 10000) {
      setSalaryError("Minimum ₹10,000 monthly take-home");
      return;
    }
    setSalaryError("");
    goNext();
  };

  const handleGenderSelect = (g: string) => {
    setGender(g);
    setTimeout(() => goNext(), 180);
  };

  const handleMaritalSelect = (m: string) => {
    setMarital(m);
    setTimeout(() => goNext(), 180);
  };

  const handleDobSubmit = () => {
    if (!dob) { setDobError("Date of birth is required"); return; }
    if (!isAdult(dob)) { setDobError("You must be 18 or older"); return; }
    setDobError("");
    actions.updatePersonalDetails({
      dob, gender, maritalStatus: marital, monthlySalary: salary, ...CROMA_PREFILL,
    });
    navigate("/eligibility-check");
  };

  // Answered chips to show at top
  const chips = [
    step !== "salary" && salary ? `₹${parseInt(salary).toLocaleString("en-IN")}/mo` : null,
    (step === "marital" || step === "dob") && gender ? gender.charAt(0).toUpperCase() + gender.slice(1) : null,
    step === "dob" && marital ? marital.charAt(0).toUpperCase() + marital.slice(1) : null,
  ].filter(Boolean) as string[];

  return (
    <MobileShell>
      <div className="flex flex-col flex-1">
        {/* Header */}
        <div className="bg-primary-dark px-4 pt-5 pb-4">
          <p className="text-[11px] font-normal text-white/40 uppercase tracking-[1.2px]">Eligibility · {currentIndex + 1} of {STEPS.length}</p>
          <p className="text-[16px] font-semibold text-white mt-0.5">About you</p>
        </div>

        <JourneyBar />

        <div className="flex flex-col flex-1 px-5 pt-6 pb-6">
          {/* Confirmed answers */}
          {chips.length > 0 && (
            <div className="flex gap-2 mb-6 flex-wrap">
              {chips.map((chip) => (
                <span key={chip} className="bg-stone-100 text-stone-600 text-[12px] font-normal rounded-full px-3 py-1">{chip}</span>
              ))}
            </div>
          )}

          <AnimatePresence mode="wait">

            {/* ─── Salary ─── */}
            {step === "salary" && (
              <motion.div key="salary" {...slideIn} className="flex flex-col flex-1">
                <p className="text-[22px] font-semibold text-stone-900 mb-1">Monthly take-home salary?</p>
                <p className="text-[12px] font-normal text-stone-400 mb-8">Helps determine your loan amount and EMI</p>

                <div className={`flex items-center h-14 rounded-2xl border-2 bg-white px-4 transition-colors ${salaryError ? "border-red-400" : "border-stone-200 focus-within:border-stone-800"}`}>
                  <span className="text-[17px] font-normal text-stone-400 mr-3">₹</span>
                  <input
                    ref={salaryRef}
                    type="number"
                    inputMode="numeric"
                    placeholder="50,000"
                    value={salary}
                    onChange={(e) => { setSalary(e.target.value); setSalaryError(""); }}
                    onKeyDown={(e) => e.key === "Enter" && handleSalaryNext()}
                    className="flex-1 bg-transparent outline-none text-[17px] font-normal text-stone-900 placeholder-stone-300"
                  />
                  <span className="text-[12px] font-normal text-stone-400">/month</span>
                </div>
                {salaryError
                  ? <p className="text-[12px] font-normal text-red-500 mt-2">{salaryError}</p>
                  : <p className="text-[12px] font-normal text-stone-400 mt-2">Net salary after tax deductions</p>
                }

                <div className="mt-auto pt-8">
                  <button
                    onClick={handleSalaryNext}
                    disabled={!salary}
                    className={`w-full h-[52px] rounded-2xl font-semibold text-[15px] transition-all ${salary ? "bg-primary text-white active:scale-[0.98]" : "bg-stone-100 text-stone-400"}`}
                  >
                    Continue
                  </button>
                </div>
              </motion.div>
            )}

            {/* ─── Gender ─── */}
            {step === "gender" && (
              <motion.div key="gender" {...slideIn} className="flex flex-col flex-1">
                <p className="text-[22px] font-semibold text-stone-900 mb-1">What's your gender?</p>
                <p className="text-[12px] font-normal text-stone-400 mb-8">Required for loan documentation</p>

                <div className="space-y-3">
                  {["Male", "Female", "Other"].map((g) => (
                    <button
                      key={g}
                      onClick={() => handleGenderSelect(g.toLowerCase())}
                      className={`w-full h-[56px] rounded-2xl border-2 text-[17px] font-normal transition-all active:scale-[0.98] ${gender === g.toLowerCase() ? "border-primary text-primary font-semibold bg-white" : "border-stone-200 bg-white text-stone-700"}`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ─── Marital Status ─── */}
            {step === "marital" && (
              <motion.div key="marital" {...slideIn} className="flex flex-col flex-1">
                <p className="text-[22px] font-semibold text-stone-900 mb-1">Marital status?</p>
                <p className="text-[12px] font-normal text-stone-400 mb-8">Required for loan documentation</p>

                <div className="space-y-3">
                  {["Single", "Married", "Divorced", "Widowed"].map((s) => (
                    <button
                      key={s}
                      onClick={() => handleMaritalSelect(s.toLowerCase())}
                      className={`w-full h-[56px] rounded-2xl border-2 text-[17px] font-normal transition-all active:scale-[0.98] ${marital === s.toLowerCase() ? "border-primary text-primary font-semibold bg-white" : "border-stone-200 bg-white text-stone-700"}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ─── Date of Birth ─── */}
            {step === "dob" && (
              <motion.div key="dob" {...slideIn} className="flex flex-col flex-1">
                <p className="text-[22px] font-semibold text-stone-900 mb-1">Date of birth?</p>
                <p className="text-[12px] font-normal text-stone-400 mb-8">You must be 18 or older to apply</p>

                <div className={`flex items-center h-14 rounded-2xl border-2 bg-white px-4 transition-colors ${dobError ? "border-red-400" : "border-stone-200 focus-within:border-stone-800"}`}>
                  <input
                    ref={dobRef}
                    type="date"
                    value={dob}
                    max={new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().split("T")[0]}
                    onChange={(e) => { setDob(e.target.value); setDobError(""); }}
                    className="flex-1 bg-transparent outline-none text-[17px] font-normal text-stone-900"
                  />
                </div>
                {dobError && <p className="text-[12px] font-normal text-red-500 mt-2">{dobError}</p>}

                <div className="mt-auto pt-8">
                  <button
                    onClick={handleDobSubmit}
                    disabled={!dob}
                    className={`w-full h-[52px] rounded-2xl font-semibold text-[15px] transition-all ${dob ? "bg-primary text-white active:scale-[0.98]" : "bg-stone-100 text-stone-400"}`}
                  >
                    Check My Eligibility
                  </button>
                  <p className="text-center text-[12px] font-normal text-stone-400 mt-3">
                    🔒 Encrypted · shared only with matched lenders
                  </p>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </MobileShell>
  );
}
