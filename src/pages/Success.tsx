import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MobileShell } from "../components/layout/MobileShell";
import { JourneyBar } from "../components/layout/JourneyBar";
import { AnimatedCheckmark } from "../components/shared/AnimatedCheckmark";
import { LenderLogo } from "../components/shared/LenderLogo";
import { Button } from "../components/ui/Button";
import { useCheckout } from "../context/CheckoutContext";
import { formatRupee } from "../lib/utils";
import { Download, ChevronDown, ArrowRight } from "lucide-react";
import { MERCHANT_NAME } from "../lib/constants";

function addDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

export default function Success() {
  const navigate = useNavigate();
  const { state, actions } = useCheckout();
  const offer = state.selectedOffer!;
  const confirmation = state.confirmation;
  const confettiRef = useRef<HTMLCanvasElement>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    const canvas = confettiRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const particles = Array.from({ length: 70 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      size: Math.random() * 5 + 3,
      speedY: Math.random() * 3 + 1,
      speedX: (Math.random() - 0.5) * 2,
      color: ["#00722f", "#16a34a", "#d4a243", "#78716c", "#e7e5e4"][Math.floor(Math.random() * 5)],
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 4,
    }));

    let frame: number;
    let elapsed = 0;
    const animate = () => {
      if (elapsed > 180) return;
      elapsed++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.y += p.speedY; p.x += p.speedX; p.rotation += p.rotSpeed;
        if (p.y > canvas.height) p.y = -10;
        ctx.save();
        ctx.translate(p.x + p.size / 2, p.y + p.size / 2);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, 1 - elapsed / 180);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      });
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <MobileShell>
      <motion.div
        className="flex flex-col flex-1"
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        <canvas ref={confettiRef} className="absolute inset-0 w-full h-full pointer-events-none z-10" />

        {/* Dark header */}
        <div className="bg-primary-dark px-4 pt-5 pb-5">
          <p className="text-[11px] font-normal uppercase tracking-[1.4px] text-white/40 mb-1">Done</p>
          <div className="flex items-center gap-3">
            <LenderLogo lender={offer.lender} size="md" className="ring-2 ring-white/20" />
            <div>
              <p className="text-[16px] font-semibold text-white">{formatRupee(offer.loanAmount)} approved</p>
              <p className="text-[12px] font-normal text-white/60">{offer.lender.shortName} · {formatRupee(offer.emi)}/month</p>
            </div>
          </div>
        </div>

        <JourneyBar />

        <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-6">

          {/* Checkmark — progressive appear */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1, duration: 0.4, ease: "easeOut" }}
            className="flex flex-col items-center py-6"
          >
            <AnimatedCheckmark size={80} className="mb-3" />
            <p className="text-[24px] font-semibold text-stone-900">Loan Approved!</p>
            <p className="text-[12px] font-normal text-stone-400 mt-1">
              Loan ID: {confirmation?.transactionId ?? "KX-2026-XXXXXX"}
            </p>
          </motion.div>

          {/* Primary action — down payment CTA, appears after checkmark */}
          {offer.downPayment > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.3 }}
              className="mb-4"
            >
              <div className="p-4 bg-white border-2 border-amber-300 rounded-2xl">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-[12px] font-normal text-stone-500">Next: Pay at {MERCHANT_NAME}</p>
                  <p className="text-[20px] font-semibold text-amber-600">{formatRupee(offer.downPayment)}</p>
                </div>
                <p className="text-[12px] font-normal text-stone-400 mb-3">
                  Required to confirm your iPhone purchase
                </p>
                <Button
                  fullWidth
                  className="bg-amber-500 hover:bg-amber-600 text-white font-semibold"
                  onClick={() => navigate("/downpayment")}
                >
                  Pay {formatRupee(offer.downPayment)} at {MERCHANT_NAME}
                  <ArrowRight size={16} />
                </Button>
              </div>
            </motion.div>
          )}

          {/* EMI reminder — appears after CTA */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-center mb-4"
          >
            <p className="text-[12px] font-normal text-stone-400">
              First EMI of <span className="font-semibold text-stone-700">{formatRupee(offer.emi)}</span> on{" "}
              <span className="font-semibold text-stone-700">{addDays(30)}</span> via {state.mandate.upiId}
            </p>
          </motion.div>

          {/* Collapsible loan details */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
            <button
              onClick={() => setDetailsOpen(!detailsOpen)}
              className="flex items-center justify-between w-full py-3 border-t border-stone-100"
            >
              <span className="text-[12px] font-normal text-stone-400">View loan details</span>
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
                  <div className="bg-white border border-stone-200 rounded-xl overflow-hidden mb-4">
                    {[
                      { label: "Lender",        value: offer.lender.shortName },
                      { label: "Loan amount",   value: formatRupee(offer.loanAmount) },
                      { label: "Monthly EMI",   value: formatRupee(offer.emi) },
                      { label: "Tenure",        value: `${offer.tenure} months` },
                      { label: "Interest rate", value: `${offer.annualRate}% p.a.` },
                      { label: "First EMI",     value: addDays(30) },
                      { label: "Status",        value: "Active", green: true },
                    ].map((row, i, arr) => (
                      <div key={row.label} className={`flex justify-between px-4 py-2.5 ${i < arr.length - 1 ? "border-b border-stone-100" : ""}`}>
                        <p className="text-[15px] font-normal text-stone-500">{row.label}</p>
                        <p className={`text-[15px] font-semibold ${"green" in row && row.green ? "text-primary" : "text-stone-900"}`}>
                          {row.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Secondary actions */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} className="flex gap-3 mt-2">
            <button
              className="flex-1 h-11 rounded-xl border border-stone-200 bg-white flex items-center justify-center gap-2 text-[12px] font-normal text-stone-600 active:bg-stone-50"
              onClick={() => alert("Loan agreement PDF would download here.")}
            >
              <Download size={14} className="text-stone-400" />
              Agreement
            </button>
            <button
              className="flex-1 h-11 rounded-xl border border-stone-200 bg-white flex items-center justify-center gap-2 text-[12px] font-normal text-stone-600 active:bg-stone-50"
              onClick={() => { actions.reset(); navigate("/entry"); }}
            >
              New Application
            </button>
          </motion.div>
        </div>
      </motion.div>
    </MobileShell>
  );
}
