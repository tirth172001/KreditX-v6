import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MobileShell } from "../components/layout/MobileShell";
import { JourneyBar } from "../components/layout/JourneyBar";
import { ContextLine } from "../components/layout/ContextLine";
import { BottomCTA } from "../components/layout/BottomCTA";
import { Modal } from "../components/ui/Modal";
import { Button } from "../components/ui/Button";
import { AnimatedCheckmark } from "../components/shared/AnimatedCheckmark";
import { useCheckout } from "../context/CheckoutContext";
import { formatRupee } from "../lib/utils";
import { AlertCircle } from "lucide-react";

export default function MandateSetup() {
  const navigate = useNavigate();
  const { state, actions } = useCheckout();
  const offer = state.selectedOffer!;
  const [upiId, setUpiId] = useState("yourname@upi");
  const [upiError, setUpiError] = useState("");
  const [beamOpen, setBeamOpen] = useState(false);
  const [mandateApproved, setMandateApproved] = useState(false);
  const [declined, setDeclined] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 150); }, []);

  const handleSetup = () => {
    if (!upiId || !upiId.includes("@")) { setUpiError("Enter a valid UPI ID (e.g. name@upi)"); return; }
    setUpiError(""); setBeamOpen(true);
  };

  const handleApprove = () => {
    setBeamOpen(false); actions.setMandate(upiId); setMandateApproved(true);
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
            <button onClick={() => navigate("/selfie")} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-4 h-4">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="flex-1">
              <p className="text-[11px] font-normal uppercase tracking-[1.2px] text-white/50">AutoPay Setup</p>
              <p className="text-[16px] font-semibold text-white">{formatRupee(offer.emi)}/month · {offer.tenure} months</p>
            </div>
          </div>
        </div>

        <JourneyBar />
        <ContextLine />

        {!mandateApproved ? (
          <div className="flex flex-col flex-1 px-5 pt-10 pb-6">
            <p className="text-[22px] font-semibold text-stone-900 mb-1">Your UPI ID</p>
            <p className="text-[12px] font-normal text-stone-400 mb-8">
              {formatRupee(offer.emi)} will be auto-debited every month from this UPI ID
            </p>

            <div className={`flex items-center h-14 rounded-2xl border-2 bg-white px-4 transition-colors ${upiError ? "border-red-400" : "border-stone-200 focus-within:border-stone-800"}`}>
              <input
                ref={inputRef}
                type="text"
                value={upiId}
                onChange={(e) => { setUpiId(e.target.value); setUpiError(""); }}
                placeholder="yourname@upi"
                onKeyDown={(e) => e.key === "Enter" && handleSetup()}
                className="flex-1 bg-transparent outline-none text-[17px] font-normal text-stone-900 placeholder-stone-300"
              />
            </div>
            {upiError
              ? <p className="text-[12px] font-normal text-red-500 mt-2">{upiError}</p>
              : <p className="text-[12px] font-normal text-stone-400 mt-2">Secured by NPCI · Cancel anytime from your bank app</p>
            }

            {declined && (
              <div className="flex gap-2 mt-4 bg-stone-50 border border-stone-300 rounded-xl p-3">
                <AlertCircle size={14} className="text-stone-400 shrink-0 mt-0.5" />
                <p className="text-[12px] text-stone-500">Mandate was declined. Approval is required to continue.</p>
              </div>
            )}

            <div className="mt-auto">
              <BottomCTA primaryLabel="Setup AutoPay" onPrimary={handleSetup} />
            </div>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col flex-1 items-center justify-center px-5 pb-6">
            <AnimatedCheckmark size={100} className="mb-6" />
            <p className="text-[20px] font-semibold text-stone-900">AutoPay Active</p>
            <p className="text-[12px] font-normal text-stone-400 mt-1 text-center">
              {formatRupee(offer.emi)}/month via <span className="font-semibold text-stone-700">{upiId}</span>
            </p>
            <div className="mt-auto w-full">
              <BottomCTA primaryLabel="Continue to Confirm" onPrimary={() => navigate("/confirm-transaction")} />
            </div>
          </motion.div>
        )}

        {/* Beam App Modal */}
        <Modal open={beamOpen} onClose={() => setBeamOpen(false)}>
          <div className="px-5 pb-6">
            <div className="flex items-center gap-3 py-4 mb-4 border-b border-stone-100">
              <div className="w-10 h-10 rounded-xl bg-stone-800 flex items-center justify-center">
                <span className="text-white font-semibold text-[14px]">B</span>
              </div>
              <div>
                <p className="font-semibold text-[15px] text-stone-900">Beam · UPI Auto-Pay</p>
                <p className="text-[12px] text-stone-400">{offer.lender.shortName} · {formatRupee(offer.emi)}/month</p>
              </div>
            </div>

            <div className="bg-white border border-stone-200 rounded-xl overflow-hidden mb-4">
              {[
                { label: "Payee",     value: offer.lender.shortName },
                { label: "Amount",    value: formatRupee(offer.emi) },
                { label: "Frequency", value: "Monthly" },
                { label: "Duration",  value: `${offer.tenure} months` },
                { label: "UPI ID",    value: upiId },
              ].map((row, i, arr) => (
                <div key={row.label} className={`flex justify-between px-4 py-2.5 ${i < arr.length - 1 ? "border-b border-stone-100" : ""}`}>
                  <p className="text-[15px] font-normal text-stone-500">{row.label}</p>
                  <p className="text-[15px] font-semibold text-stone-900">{row.value}</p>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <Button variant="outline" fullWidth onClick={() => { setBeamOpen(false); setDeclined(true); }}>Decline</Button>
              <Button fullWidth onClick={handleApprove}>Approve</Button>
            </div>
          </div>
        </Modal>
      </motion.div>
    </MobileShell>
  );
}
