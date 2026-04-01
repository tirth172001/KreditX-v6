import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MobileShell } from "../components/layout/MobileShell";
import { formatRupee } from "../lib/utils";
import { PRODUCT_NAME, PRODUCT_PRICE, MERCHANT_NAME } from "../lib/constants";
import { ChevronDown, ChevronRight, X } from "lucide-react";

const PAYMENT_METHODS = [
  {
    id: "cards",
    label: "Cards",
    subtitle: "Visa, MasterCard, RuPay & more",
    icon: (
      <svg viewBox="0 0 32 32" className="w-8 h-8">
        <rect x="2" y="7" width="28" height="18" rx="3" fill="none" stroke="#1c1917" strokeWidth="1.8"/>
        <rect x="2" y="12" width="28" height="4" fill="#1c1917" opacity="0.15"/>
        <rect x="6" y="19" width="8" height="2" rx="1" fill="#1c1917" opacity="0.4"/>
        <rect x="18" y="19" width="6" height="2" rx="1" fill="#1c1917" opacity="0.3"/>
      </svg>
    ),
  },
  {
    id: "upi",
    label: "UPI",
    subtitle: "PhonePe, GooglePay, PayTM, CRED & more",
    icon: (
      <svg viewBox="0 0 32 32" className="w-8 h-8">
        <rect x="2" y="6" width="28" height="20" rx="4" fill="#5b0eab" opacity="0.1"/>
        <text x="16" y="20" textAnchor="middle" className="text-[10px] font-black" fill="#5b0eab" fontSize="11" fontWeight="800" fontFamily="Inter">UPI</text>
      </svg>
    ),
  },
  {
    id: "emi",
    label: "EMI",
    subtitle: "Cardless EMI from ₹2,999/mo · Powered by PineLabs",
    badge: "Save ₹5,000",
    highlight: true,
    icon: (
      <svg viewBox="0 0 32 32" className="w-8 h-8">
        <rect x="2" y="5" width="28" height="22" rx="3" fill="none" stroke="#1c1917" strokeWidth="1.8"/>
        <rect x="2" y="10" width="28" height="5" fill="#1c1917" opacity="0.1"/>
        <rect x="7" y="18" width="4" height="5" rx="1" fill="#1c1917" opacity="0.25"/>
        <rect x="14" y="15" width="4" height="8" rx="1" fill="#1c1917" opacity="0.35"/>
        <rect x="21" y="13" width="4" height="10" rx="1" fill="#00722f" opacity="0.7"/>
      </svg>
    ),
  },
  {
    id: "bnpl",
    label: "Buy Now Pay Later",
    subtitle: "Lazypay, Simpl and HDFC",
    icon: (
      <svg viewBox="0 0 32 32" className="w-8 h-8">
        <circle cx="16" cy="16" r="12" fill="none" stroke="#1c1917" strokeWidth="1.8"/>
        <path d="M16 9v7l4 2" stroke="#1c1917" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      </svg>
    ),
  },
  {
    id: "wallets",
    label: "Wallets",
    subtitle: "Jio, Airtel, PayTM, Mobikwik & more",
    icon: (
      <svg viewBox="0 0 32 32" className="w-8 h-8">
        <rect x="2" y="8" width="28" height="18" rx="3" fill="none" stroke="#1c1917" strokeWidth="1.8"/>
        <rect x="20" y="14" width="8" height="6" rx="2" fill="none" stroke="#1c1917" strokeWidth="1.5"/>
        <circle cx="24" cy="17" r="1.5" fill="#1c1917" opacity="0.5"/>
        <path d="M2 13h28" stroke="#1c1917" strokeWidth="1.5" opacity="0.2"/>
      </svg>
    ),
  },
  {
    id: "netbanking",
    label: "Netbanking",
    subtitle: "Pay by scanning a QR code with any banking app",
    icon: (
      <svg viewBox="0 0 32 32" className="w-8 h-8">
        <rect x="2" y="6" width="28" height="20" rx="3" fill="none" stroke="#1c1917" strokeWidth="1.8"/>
        <rect x="6" y="10" width="20" height="3" rx="1" fill="#1c1917" opacity="0.3"/>
        <rect x="6" y="16" width="12" height="2" rx="1" fill="#1c1917" opacity="0.2"/>
        <rect x="6" y="20" width="8" height="2" rx="1" fill="#1c1917" opacity="0.15"/>
      </svg>
    ),
  },
];

const ORIGINAL_PRICE = PRODUCT_PRICE + 5000;

export default function Checkout() {
  const navigate = useNavigate();
  const [orderOpen, setOrderOpen] = useState(false);

  const handlePaymentSelect = (id: string) => {
    if (id === "emi") {
      navigate("/entry");
    }
    // other methods are just UI for prototype
  };

  return (
    <MobileShell>
      <motion.div
        className="flex flex-col flex-1"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        {/* ── Figma dark green header ── */}
        <div className="bg-primary-dark shadow-md">
          {/* Merchant bar */}
          <div className="flex items-center gap-2.5 px-4 pt-5 pb-3">
            {/* Merchant logo */}
            <div className="w-8 h-8 rounded-full bg-white border border-white/20 flex items-center justify-center shrink-0 overflow-hidden">
              <span className="text-[10px] font-semibold text-primary-dark">CR</span>
            </div>
            <span className="text-[12px] font-normal text-white/80 flex-1">{MERCHANT_NAME}</span>
            {/* Close */}
            <button className="w-7 h-7 flex items-center justify-center rounded-full bg-white/10">
              <X size={14} className="text-white/70" />
            </button>
          </div>

          {/* Price row */}
          <div className="px-4 pb-2">
            <div className="flex items-baseline gap-2">
              <span className="text-[30px] font-semibold text-white leading-none">
                {formatRupee(PRODUCT_PRICE)}
                <span className="text-[18px] font-normal text-white/40">.00</span>
              </span>
              <span className="text-[15px] font-normal text-white/40 line-through">{formatRupee(ORIGINAL_PRICE)}</span>
            </div>
          </div>

          {/* Order summary toggle */}
          <button
            onClick={() => setOrderOpen(!orderOpen)}
            className="flex items-center gap-1.5 px-4 pb-4"
          >
            <ChevronDown size={13} className={`text-white/50 transition-transform ${orderOpen ? "rotate-180" : ""}`} />
            <span className="text-[12px] font-normal text-white/50 uppercase tracking-[0.9px]">Order Summary</span>
          </button>

          {/* Order summary panel */}
          {orderOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="px-4 pb-4 border-t border-white/10"
            >
              <div className="pt-3 space-y-2">
                <div className="flex justify-between">
                  <p className="text-[12px] text-white/60">{PRODUCT_NAME}</p>
                  <p className="text-[12px] font-normal text-white">{formatRupee(ORIGINAL_PRICE)}</p>
                </div>
                <div className="flex justify-between">
                  <p className="text-[12px] text-white/60">Merchant discount</p>
                  <p className="text-[12px] font-normal text-primary">−{formatRupee(5000)}</p>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-2">
                  <p className="text-[12px] font-semibold text-white">Total</p>
                  <p className="text-[12px] font-semibold text-white">{formatRupee(PRODUCT_PRICE)}</p>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* ── Contact & Delivery (collapsed row) ── */}
        <div className="mx-4 mt-4 mb-3">
          <button className="w-full flex items-center justify-between h-[52px] px-4 bg-stone-100 border border-stone-200 rounded-xl">
            <span className="text-[11px] font-semibold uppercase tracking-[1.5px] text-stone-500">
              Contact and Delivery Details
            </span>
            <ChevronDown size={18} className="text-stone-400" />
          </button>
        </div>

        {/* ── EMI Offer Banner ── */}
        <div className="mx-4 mb-4">
          <div className="relative flex items-center h-[52px] rounded-xl border-2 border-primary bg-white overflow-hidden">
            {/* Green tint bg */}
            <div className="absolute inset-0 bg-primary/[0.04]" />

            {/* % icon */}
            <div className="relative flex items-center justify-center w-10 h-10 ml-2 shrink-0">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-[15px] font-semibold text-primary">%</span>
              </div>
            </div>

            <div className="relative flex-1 px-2">
              <p className="text-[14px] font-semibold text-stone-800">
                Save Up to{" "}
                <span className="font-semibold text-primary">₹5,000</span>
              </p>
            </div>

            {/* 4 Offers badge */}
            <div className="relative mr-3 flex items-center gap-1 bg-amber-100 border border-amber-200 rounded-md px-2.5 py-1">
              <p className="text-[12px] font-semibold text-stone-700">4 Offers</p>
              <ChevronRight size={12} className="text-stone-500" />
            </div>
          </div>
        </div>

        {/* ── Payment options ── */}
        <div className="px-4 pb-6 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[1.5px] text-stone-500 mb-3">
            Select a payment option
          </p>

          <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
            {PAYMENT_METHODS.map((method, idx) => {
              const isLast = idx === PAYMENT_METHODS.length - 1;
              const isEmi = method.id === "emi";

              return (
                <button
                  key={method.id}
                  onClick={() => handlePaymentSelect(method.id)}
                  className={`w-full flex items-center gap-3 px-4 py-0 active:bg-stone-50 transition-colors ${
                    !isLast ? "border-b border-stone-100" : ""
                  } ${isEmi ? "relative" : ""}`}
                  style={{ minHeight: 80 }}
                >
                  {/* Icon */}
                  <div className="w-8 h-8 shrink-0 flex items-center justify-center">
                    {method.icon}
                  </div>

                  {/* Text */}
                  <div className="flex-1 text-left py-4 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-[15px] font-semibold text-stone-900">{method.label}</p>
                      {method.badge && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[11px] font-semibold text-primary"
                          style={{ background: "rgba(0,114,47,0.1)" }}>
                          {method.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-stone-400 truncate">{method.subtitle}</p>
                  </div>

                  {/* Arrow */}
                  <ChevronRight size={18} className="text-stone-300 shrink-0" />
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="px-4 pb-6 flex items-center justify-center gap-3">
          <div className="flex items-center gap-1.5 opacity-50">
            <svg viewBox="0 0 24 24" className="w-4 h-4 text-stone-600" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="11" width="18" height="11" rx="2"/>
              <path d="M7 11V7a5 5 0 0110 0v4" strokeLinecap="round"/>
            </svg>
            <div>
              <p className="text-[10px] font-semibold text-stone-700 leading-none">Safe &amp; Secure</p>
              <p className="text-[8px] text-stone-500">Payments</p>
            </div>
          </div>
          <div className="w-px h-5 bg-stone-200 opacity-60" />
          <div className="opacity-50">
            <p className="text-[10px] font-semibold text-stone-600">Powered by PineLabs</p>
          </div>
        </div>
      </motion.div>
    </MobileShell>
  );
}
