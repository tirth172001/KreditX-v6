import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MobileShell } from "../components/layout/MobileShell";
import { useCheckout } from "../context/CheckoutContext";
import { formatRupee } from "../lib/utils";
import { PRODUCT_NAME, MERCHANT_NAME } from "../lib/constants";
import { ShieldCheck, ChevronRight, CheckCircle2 } from "lucide-react";

const UPI_APPS = [
  { id: "phonepe",  name: "PhonePe",  color: "#5f259f", initials: "Pe" },
  { id: "gpay",     name: "Google Pay",color: "#4285f4", initials: "G" },
  { id: "paytm",    name: "Paytm",    color: "#002970", initials: "Pa" },
  { id: "bhim",     name: "BHIM",     color: "#00722f", initials: "Bh" },
  { id: "cred",     name: "CRED",     color: "#1a1a2e", initials: "Cr" },
  { id: "amazonpay",name: "Amazon",   color: "#ff9900", initials: "Am" },
];

type Stage = "select" | "processing" | "done";

export default function DownPayment() {
  const navigate = useNavigate();
  const { state } = useCheckout();
  const offer = state.selectedOffer!;
  const [selected, setSelected] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>("select");

  const handlePay = () => {
    if (!selected) return;
    setStage("processing");
    setTimeout(() => setStage("done"), 2500);
  };

  return (
    <MobileShell>
      <motion.div
        className="flex flex-col flex-1"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
      >
        {/* Amber header — semantic down payment color */}
        <div className="bg-amber-600 px-4 pt-5 pb-5">
          <div className="flex items-center gap-2.5 mb-3">
            {stage === "select" && (
              <button
                onClick={() => navigate("/success")}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 shrink-0"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-4 h-4">
                  <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            )}
            <div className="flex-1">
              <p className="text-[11px] font-normal uppercase tracking-[1.2px] text-white/60">
                {MERCHANT_NAME} · Down Payment
              </p>
              <p className="text-[16px] font-semibold text-white">Complete Your Purchase</p>
            </div>
          </div>

          {/* Amount hero */}
          <div className="text-center">
            <p className="text-[12px] text-white/60 mb-1">Amount to pay at {MERCHANT_NAME}</p>
            <p className="text-[42px] font-semibold text-white leading-none">{formatRupee(offer.downPayment)}</p>
            <p className="text-[12px] text-white/70 mt-1">{PRODUCT_NAME}</p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {stage === "select" && (
            <motion.div
              key="select"
              className="flex flex-col flex-1 px-4 pt-5 pb-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {/* What this pays for */}
              <div className="p-4 bg-white border border-stone-200 rounded-2xl mb-4">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-[12px] text-stone-500">{PRODUCT_NAME}</p>
                  <p className="text-[12px] font-semibold text-stone-900">{formatRupee(offer.productPrice)}</p>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <p className="text-[12px] text-stone-500">Loan disbursed by {offer.lender.shortName}</p>
                  <p className="text-[12px] font-semibold text-primary">−{formatRupee(offer.loanAmount)}</p>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-stone-100">
                  <p className="text-[15px] font-semibold text-stone-900">You pay now</p>
                  <p className="text-[17px] font-semibold text-amber-600">{formatRupee(offer.downPayment)}</p>
                </div>
              </div>

              <p className="text-[11px] font-semibold uppercase tracking-[1px] text-stone-400 mb-2.5">
                Pay with UPI
              </p>

              {/* UPI app grid */}
              <div className="grid grid-cols-3 gap-2.5 mb-4">
                {UPI_APPS.map((app) => (
                  <button
                    key={app.id}
                    onClick={() => setSelected(app.id)}
                    className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border-2 transition-all ${
                      selected === app.id
                        ? "border-primary bg-white"
                        : "border-stone-200 bg-white"
                    }`}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-semibold text-[13px]"
                      style={{ backgroundColor: app.color }}
                    >
                      {app.initials}
                    </div>
                    <p className="text-[11px] font-normal text-stone-700">{app.name}</p>
                    {selected === app.id && (
                      <CheckCircle2 size={12} className="text-primary" />
                    )}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 mb-4">
                <ShieldCheck size={13} className="text-stone-400 shrink-0" />
                <p className="text-[12px] text-stone-500 font-normal">
                  Secured by NPCI · Payment goes directly to {MERCHANT_NAME}
                </p>
              </div>

              <div className="mt-auto">
                <button
                  onClick={handlePay}
                  disabled={!selected}
                  className={`w-full flex items-center justify-center gap-2 rounded-2xl font-semibold text-[15px] transition-all ${
                    selected
                      ? "bg-amber-500 text-white active:scale-[0.98]"
                      : "bg-stone-200 text-stone-400"
                  }`}
                  style={{ height: 52 }}
                >
                  Pay {formatRupee(offer.downPayment)}
                  {selected && <ChevronRight size={18} />}
                </button>
              </div>
            </motion.div>
          )}

          {stage === "processing" && (
            <motion.div
              key="processing"
              className="flex flex-col flex-1 items-center justify-center px-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="relative mb-6">
                <div className="w-20 h-20 rounded-full border-4 border-stone-100 border-t-amber-500 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[22px]">💳</span>
                </div>
              </div>
              <p className="text-[17px] font-semibold text-stone-900 mb-1">Processing payment…</p>
              <p className="text-[12px] text-stone-500 text-center">
                Waiting for confirmation from {UPI_APPS.find(a => a.id === selected)?.name}
              </p>
            </motion.div>
          )}

          {stage === "done" && (
            <motion.div
              key="done"
              className="flex flex-col flex-1 px-4 pt-6 pb-6"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Big success */}
              <div className="flex flex-col items-center py-8">
                <div className="w-20 h-20 rounded-full bg-stone-100 flex items-center justify-center mb-4">
                  <span className="text-[40px]">🎉</span>
                </div>
                <p className="text-[24px] font-semibold text-stone-900 mb-1">Your iPhone is confirmed!</p>
                <p className="text-[12px] text-stone-500 text-center">
                  Payment of {formatRupee(offer.downPayment)} to {MERCHANT_NAME} is successful.
                </p>
              </div>

              {/* Order summary */}
              <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden mb-4">
                <div className="px-4 py-3 border-b border-stone-100">
                  <p className="text-[12px] font-semibold text-stone-400 uppercase tracking-[1px]">Purchase Summary</p>
                </div>
                {[
                  { label: "Product", value: "iPhone 16 Pro Max (256GB)" },
                  { label: "Paid to Croma", value: formatRupee(offer.downPayment) },
                  { label: "Loan from " + offer.lender.shortName, value: formatRupee(offer.loanAmount) },
                  { label: "Monthly EMI", value: `${formatRupee(offer.emi)} × ${offer.tenure} months` },
                  { label: "Order Status", value: "✅ Confirmed", green: true },
                ].map((row, i, arr) => (
                  <div key={row.label} className={`flex justify-between px-4 py-2.5 ${i < arr.length - 1 ? "border-b border-stone-100" : ""}`}>
                    <p className="text-[15px] text-stone-500">{row.label}</p>
                    <p className={`text-[15px] font-semibold ${"green" in row && row.green ? "text-primary" : "text-stone-900"}`}>
                      {row.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl text-[12px] text-stone-500 text-center">
                Order confirmation sent to {state.personalDetails.email}.<br />
                Croma will dispatch your iPhone within 1–2 business days.
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </MobileShell>
  );
}
