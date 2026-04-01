import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MobileShell } from "../components/layout/MobileShell";
import { ProgressBar } from "../components/layout/ProgressBar";
import { BottomCTA } from "../components/layout/BottomCTA";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { useCheckout } from "../context/CheckoutContext";
import { panIsValid, isAdult, formatRupee } from "../lib/utils";
import { INDIAN_STATES, PRODUCT_NAME, PRODUCT_PRICE, MERCHANT_NAME } from "../lib/constants";
import { ShieldCheck, ChevronDown } from "lucide-react";

const stateOptions = INDIAN_STATES.map((s) => ({ value: s, label: s }));

export default function PersonalDetails() {
  const navigate = useNavigate();
  const { state, actions } = useCheckout();
  const d = state.personalDetails;
  const [errors, setErrors] = useState<Partial<Record<keyof typeof d, string>>>({});

  const set = (field: keyof typeof d) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    actions.updatePersonalDetails({ [field]: e.target.value });
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validate = (): boolean => {
    const errs: typeof errors = {};
    if (!d.phone || !/^\d{10}$/.test(d.phone)) errs.phone = "Enter a valid 10-digit mobile number";
    if (!d.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) errs.email = "Enter a valid email address";
    if (!d.pan || !panIsValid(d.pan)) errs.pan = "Enter a valid PAN (e.g. ABCDE1234F)";
    if (!d.dob) errs.dob = "Date of birth is required";
    else if (!isAdult(d.dob)) errs.dob = "You must be 18 years or older";
    if (!d.maritalStatus) errs.maritalStatus = "Please select marital status";
    if (!d.gender) errs.gender = "Please select gender";
    if (!d.monthlySalary || parseInt(d.monthlySalary) < 10000) errs.monthlySalary = "Minimum monthly salary is ₹10,000";
    if (!d.addressLine1) errs.addressLine1 = "Address is required";
    if (!d.city) errs.city = "City is required";
    if (!d.state) errs.state = "State is required";
    if (!d.pincode || !/^\d{6}$/.test(d.pincode)) errs.pincode = "Enter a valid 6-digit PIN code";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  return (
    <MobileShell>
      <motion.div
        className="flex flex-col flex-1"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        {/* ── Figma-style dark green header ── */}
        <div className="bg-primary-dark px-4 pt-5 pb-5">
          {/* Merchant row */}
          <div className="flex items-center gap-2.5 mb-4">
            <button onClick={() => navigate("/checkout")} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-4 h-4">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <span className="text-[13px] font-medium text-white/80 flex-1">{MERCHANT_NAME}</span>
            <button className="flex items-center gap-1">
              <span className="text-[12px] text-white/50 uppercase tracking-wide">Order Summary</span>
              <ChevronDown size={12} className="text-white/50" />
            </button>
          </div>

          {/* Price */}
          <div className="mb-1">
            <p className="text-[30px] font-semibold text-white leading-none">
              {formatRupee(PRODUCT_PRICE)}
              <span className="text-[18px] font-normal text-white/50">.00</span>
            </p>
          </div>
          <p className="text-[13px] text-white/60">{PRODUCT_NAME}</p>
        </div>

        <ProgressBar currentStep={1} className="pt-3" />

        {/* Section label */}
        <div className="px-4 pb-2">
          <p className="label-caps">Your Details</p>
        </div>

        {/* Trust badge */}
        <div className="mx-4 mb-3 flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-3 py-2">
          <ShieldCheck size={14} className="text-primary shrink-0" />
          <p className="text-[12px] text-green-700 font-medium">256-bit encrypted · No hard credit pull</p>
        </div>

        {/* Form */}
        <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-5 no-scrollbar">

          {/* Contact */}
          <div className="space-y-3">
            <p className="label-caps">Contact Information</p>
            <Input
              label="Mobile Number"
              type="tel"
              prefix="+91"
              placeholder="98765 43210"
              maxLength={10}
              value={d.phone}
              onChange={set("phone")}
              error={errors.phone}
              inputMode="numeric"
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={d.email}
              onChange={set("email")}
              error={errors.email}
            />
          </div>

          {/* Personal */}
          <div className="space-y-3">
            <p className="label-caps">Personal Information</p>
            <Input
              label="PAN Number"
              placeholder="ABCDE1234F"
              maxLength={10}
              value={d.pan}
              onChange={(e) => {
                actions.updatePersonalDetails({ pan: e.target.value.toUpperCase() });
                if (errors.pan) setErrors((p) => ({ ...p, pan: "" }));
              }}
              error={errors.pan}
              hint="As on your PAN card"
            />
            <Input
              label="Date of Birth"
              type="date"
              value={d.dob}
              onChange={set("dob")}
              error={errors.dob}
              max={new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().split("T")[0]}
            />

            {/* Gender pills */}
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-stone-700">Gender</label>
              <div className="flex gap-2">
                {["Male", "Female", "Other"].map((g) => (
                  <button
                    key={g}
                    onClick={() => { actions.updatePersonalDetails({ gender: g.toLowerCase() }); setErrors(p => ({ ...p, gender: "" })); }}
                    className={`flex-1 h-11 rounded-xl border-2 text-[14px] font-medium transition-all ${
                      d.gender === g.toLowerCase()
                        ? "border-primary bg-green-50 text-primary"
                        : "border-stone-200 bg-white text-stone-700"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
              {errors.gender && <p className="text-xs text-error">{errors.gender}</p>}
            </div>

            <Select
              label="Marital Status"
              placeholder="Select status"
              value={d.maritalStatus}
              onChange={set("maritalStatus")}
              error={errors.maritalStatus}
              options={[
                { value: "single", label: "Single" },
                { value: "married", label: "Married" },
                { value: "divorced", label: "Divorced" },
                { value: "widowed", label: "Widowed" },
              ]}
            />
          </div>

          {/* Financial */}
          <div className="space-y-3">
            <p className="label-caps">Financial Information</p>
            <Input
              label="Monthly Salary (Take-home)"
              type="number"
              prefix="₹"
              placeholder="50,000"
              value={d.monthlySalary}
              onChange={set("monthlySalary")}
              error={errors.monthlySalary}
              inputMode="numeric"
            />
          </div>

          {/* Address */}
          <div className="space-y-3">
            <p className="label-caps">Current Address</p>
            <Input
              label="Address Line 1"
              placeholder="House/Flat no., Street"
              value={d.addressLine1}
              onChange={set("addressLine1")}
              error={errors.addressLine1}
            />
            <Input
              label="Address Line 2 (Optional)"
              placeholder="Area, Landmark"
              value={d.addressLine2}
              onChange={set("addressLine2")}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input label="City" placeholder="Mumbai" value={d.city} onChange={set("city")} error={errors.city} />
              <Input label="PIN Code" placeholder="400001" maxLength={6} value={d.pincode} onChange={set("pincode")} error={errors.pincode} inputMode="numeric" />
            </div>
            <Select
              label="State"
              placeholder="Select state"
              value={d.state}
              onChange={set("state")}
              error={errors.state}
              options={stateOptions}
            />
          </div>
        </div>

        <BottomCTA
          primaryLabel="Check My Eligibility"
          onPrimary={() => { if (validate()) navigate("/eligibility-check"); }}
        />
      </motion.div>
    </MobileShell>
  );
}
