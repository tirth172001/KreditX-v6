import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MobileShell } from "../components/layout/MobileShell";
import { JourneyBar } from "../components/layout/JourneyBar";
import { ContextLine } from "../components/layout/ContextLine";
import { BottomCTA } from "../components/layout/BottomCTA";
import { AnimatedCheckmark } from "../components/shared/AnimatedCheckmark";
import { useCheckout } from "../context/CheckoutContext";
import { Sun, Eye, UserX, Camera } from "lucide-react";

type SelfieStep = "guidelines" | "camera" | "processing" | "done";

const GUIDELINES = [
  { icon: Sun,    text: "Find a well-lit area",       desc: "Natural or bright indoor light" },
  { icon: Eye,    text: "Face the camera directly",   desc: "Look straight at the camera" },
  { icon: UserX,  text: "Remove accessories",         desc: "No glasses, hat, or mask" },
  { icon: Camera, text: "Stay still",                 desc: "Keep your phone steady" },
];

export default function Selfie() {
  const navigate = useNavigate();
  const { actions } = useCheckout();
  const [step, setStep] = useState<SelfieStep>("guidelines");
  const [checks, setChecks] = useState<string[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState("");

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 640 } },
      });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play(); }
      setStep("camera");
    } catch {
      setCameraError("Camera access denied. Please allow camera permissions and try again.");
    }
  };

  const captureSelfie = () => {
    const video = videoRef.current; const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const size = Math.min(video.videoWidth, video.videoHeight);
    canvas.width = size; canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, (video.videoWidth - size) / 2, (video.videoHeight - size) / 2, size, size, 0, 0, size, size);
    setCapturedImage(canvas.toDataURL("image/jpeg", 0.85));
    streamRef.current?.getTracks().forEach((t) => t.stop());
    setStep("processing");

    const checkList = ["Detecting face...", "Liveness check...", "Anti-spoofing...", "Matching with Aadhaar..."];
    let i = 0;
    const interval = setInterval(() => {
      if (i < checkList.length) { setChecks((prev) => [...prev, checkList[i]]); i++; }
      else {
        clearInterval(interval);
        actions.markSelfieVerified();
        setStep("done");
        setTimeout(() => navigate("/mandate-setup"), 1800);
      }
    }, 620);
  };

  useEffect(() => () => { streamRef.current?.getTracks().forEach((t) => t.stop()); }, []);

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
            <button onClick={() => navigate("/digilocker")} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-4 h-4">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="flex-1">
              <p className="text-[11px] font-normal uppercase tracking-[1.2px] text-white/50">KYC · Step 2 of 2</p>
              <p className="text-[16px] font-semibold text-white">Selfie Verification</p>
            </div>
            <p className="text-[12px] font-normal text-white/40">~1 min</p>
          </div>
        </div>

        <JourneyBar />
        <ContextLine />

        <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-4">
          <AnimatePresence mode="wait">
            {step === "guidelines" && (
              <motion.div key="guidelines" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="flex justify-center py-5">
                  <div className="w-36 h-36 rounded-full border-4 border-dashed border-stone-300 flex items-center justify-center bg-stone-50">
                    <svg viewBox="0 0 100 100" className="w-24 h-24">
                      <circle cx="50" cy="35" r="20" fill="#d6d3d1" stroke="#78716c" strokeWidth="2"/>
                      <ellipse cx="50" cy="80" rx="28" ry="16" fill="#d6d3d1" stroke="#78716c" strokeWidth="2"/>
                      <circle cx="43" cy="32" r="3" fill="#44403c"/>
                      <circle cx="57" cy="32" r="3" fill="#44403c"/>
                      <path d="M43 42 Q50 48 57 42" stroke="#44403c" strokeWidth="2" fill="none" strokeLinecap="round"/>
                    </svg>
                  </div>
                </div>

                <p className="text-[17px] font-semibold text-stone-900 text-center mb-1">Position your face</p>
                <p className="text-[12px] text-stone-500 text-center mb-5">Follow these guidelines for a successful selfie</p>

                <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden mb-4">
                  {GUIDELINES.map((g, i) => (
                    <motion.div
                      key={g.text}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06 }}
                      className={`flex items-center gap-3 px-4 py-3.5 ${i < GUIDELINES.length - 1 ? "border-b border-stone-100" : ""}`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-stone-100 flex items-center justify-center shrink-0">
                        <g.icon size={16} className="text-stone-600" />
                      </div>
                      <div>
                        <p className="text-[15px] font-semibold text-stone-900">{g.text}</p>
                        <p className="text-[12px] text-stone-400">{g.desc}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {cameraError && (
                  <div className="p-3 bg-stone-50 border border-stone-300 rounded-xl">
                    <p className="text-[12px] text-error">{cameraError}</p>
                  </div>
                )}
              </motion.div>
            )}

            {step === "camera" && (
              <motion.div key="camera" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <p className="text-[12px] text-stone-500 text-center mb-3 pt-3">Position your face within the circle</p>
                <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-black">
                  <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1]" />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-52 h-52 rounded-full border-4 border-white/80"
                      style={{ boxShadow: "0 0 0 9999px rgba(0,0,0,0.5)" }} />
                  </div>
                  <div className="absolute top-4 left-0 right-0 flex justify-center">
                    <div className="bg-black/50 backdrop-blur px-4 py-1.5 rounded-full">
                      <p className="text-white text-[11px] font-normal">Keep face within the circle</p>
                    </div>
                  </div>
                </div>
                <canvas ref={canvasRef} className="hidden" />
              </motion.div>
            )}

            {step === "processing" && (
              <motion.div key="processing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center pt-4">
                <div className="relative w-44 h-44 mb-5">
                  <div className="w-full h-full rounded-full overflow-hidden border-4 border-primary"
                    style={{ animation: "pulse-ring 1.6s ease-in-out infinite" }}>
                    {capturedImage && <img src={capturedImage} alt="Selfie" className="w-full h-full object-cover scale-x-[-1]" />}
                  </div>
                </div>
                <p className="text-[17px] font-semibold text-stone-900 mb-4">Processing...</p>
                <div className="w-full space-y-2">
                  {checks.map((check) => (
                    <motion.div key={check} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2">
                      <svg viewBox="0 0 16 16" className="w-4 h-4 text-primary shrink-0">
                        <circle cx="8" cy="8" r="7" fill="currentColor" opacity="0.15"/>
                        <path d="M5 8l2 2 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <p className="text-[12px] text-stone-700">{check}</p>
                    </motion.div>
                  ))}
                  {checks.length < 4 && (
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 animate-spin text-stone-300" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="31.4" strokeDashoffset="10" strokeLinecap="round"/>
                      </svg>
                      <p className="text-[12px] text-stone-400">Running checks...</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {step === "done" && (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center pt-16">
                <AnimatedCheckmark size={100} className="mb-6" />
                <p className="text-[20px] font-semibold text-stone-900">Selfie Verified!</p>
                <p className="text-[12px] text-stone-400 mt-1">Setting up auto payment...</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {step === "guidelines" && <BottomCTA primaryLabel="Open Camera" onPrimary={startCamera} />}
        {step === "camera" && <BottomCTA primaryLabel="Capture Selfie" onPrimary={captureSelfie} />}
      </motion.div>
    </MobileShell>
  );
}
