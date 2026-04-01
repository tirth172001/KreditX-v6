import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MobileShell } from "../components/layout/MobileShell";
import { JourneyBar } from "../components/layout/JourneyBar";
import { ContextLine } from "../components/layout/ContextLine";
import { BottomCTA } from "../components/layout/BottomCTA";

const stagger = (i: number) => ({ initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.07, duration: 0.18 } });

const CHECKLIST = [
  { title: "Aadhaar number",          desc: "Your 12-digit Aadhaar — you won't need to type it" },
  { title: "Aadhaar-linked mobile",   desc: "OTP will be sent to the mobile number on your Aadhaar" },
  { title: "Aadhaar PIN",             desc: "4-digit PIN you set during Aadhaar enrollment" },
  { title: "Stable internet",         desc: "Avoid poor network during the DigiLocker handoff" },
];

export default function AadhaarIntro() {
  const navigate = useNavigate();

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
            <button onClick={() => navigate("/kfs")} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-4 h-4">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="flex-1">
              <p className="text-[11px] font-normal uppercase tracking-[1.2px] text-white/50">KYC · Step 1 of 2</p>
              <p className="text-[16px] font-semibold text-white">Aadhaar Verification</p>
            </div>
            <p className="text-[12px] font-normal text-white/40">~2 min</p>
          </div>
        </div>

        <JourneyBar />
        <ContextLine />

        <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-4">

          {/* Illustration */}
          <motion.div {...stagger(0)} className="flex justify-center pt-6 pb-4">
            <div className="w-28 h-28 rounded-2xl bg-stone-100 border border-stone-200 flex items-center justify-center">
              <svg viewBox="0 0 80 80" className="w-20 h-20">
                <rect x="8" y="12" width="64" height="56" rx="8" fill="#f5f5f4" stroke="#e7e5e4" strokeWidth="2"/>
                <rect x="14" y="20" width="20" height="24" rx="4" fill="#d6d3d1"/>
                <circle cx="24" cy="28" r="6" fill="#a8a29e"/>
                <rect x="40" y="22" width="26" height="3" rx="1.5" fill="#d6d3d1"/>
                <rect x="40" y="28" width="20" height="3" rx="1.5" fill="#d6d3d1" opacity=".7"/>
                <rect x="40" y="34" width="22" height="3" rx="1.5" fill="#d6d3d1" opacity=".5"/>
                <rect x="14" y="50" width="52" height="3" rx="1.5" fill="#d6d3d1" opacity=".5"/>
                <rect x="14" y="56" width="36" height="3" rx="1.5" fill="#d6d3d1" opacity=".3"/>
              </svg>
            </div>
          </motion.div>

          <motion.div {...stagger(1)} className="text-center mb-5">
            <p className="text-[17px] font-semibold text-stone-900 mb-1">Verify via DigiLocker</p>
            <p className="text-[12px] font-normal text-stone-500 leading-relaxed">
              UIDAI's official DigiLocker verifies your Aadhaar. We fetch only name, DOB &amp; address — your Aadhaar number is never stored.
            </p>
          </motion.div>

          <motion.div {...stagger(2)}>
            <p className="text-[12px] font-semibold text-stone-400 uppercase tracking-[0.7px] mb-2">Before you proceed</p>
            <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
              {CHECKLIST.map((item, i) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.25 + i * 0.07 }}
                  className={`flex items-start gap-3 px-4 py-3.5 ${i < CHECKLIST.length - 1 ? "border-b border-stone-100" : ""}`}
                >
                  <div className="w-5 h-5 rounded-full bg-stone-100 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-[10px] font-semibold text-stone-500">{i + 1}</span>
                  </div>
                  <div>
                    <p className="text-[15px] font-semibold text-stone-800">{item.title}</p>
                    <p className="text-[12px] font-normal text-stone-400">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.p {...stagger(3)} className="text-[12px] font-normal text-stone-400 text-center pt-4 pb-2">
            🔒 No Aadhaar number stored · Govt. of India verified source
          </motion.p>
        </div>

        <BottomCTA primaryLabel="Open DigiLocker" onPrimary={() => navigate("/digilocker")} />
      </motion.div>
    </MobileShell>
  );
}
