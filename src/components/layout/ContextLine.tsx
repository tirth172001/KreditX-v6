import React from "react";
import { useLocation } from "react-router-dom";
import { useCheckout } from "../../context/CheckoutContext";
import { formatRupee } from "../../lib/utils";

interface Crumb {
  label: string;
  value: string;
}

function maskPhone(phone: string) {
  if (!phone || phone.length < 6) return "";
  return `+91 ${phone.slice(0, 2)}XXXX${phone.slice(-4)}`;
}

function useContextCrumbs(): Crumb[] | null {
  const { pathname } = useLocation();
  const { state } = useCheckout();
  const d = state.personalDetails;
  const offer = state.selectedOffer;

  // Entry screen — nothing to show yet
  if (pathname === "/entry") return null;

  const crumbs: Crumb[] = [];

  // Always show phone if we have it
  if (d.phone) crumbs.push({ label: "Mobile", value: maskPhone(d.phone) });

  // After BRE ran
  if (state.bre.ran && state.bre.creditScore) {
    crumbs.push({ label: "Score", value: String(state.bre.creditScore) });
  }

  // After offer selected
  if (offer) {
    crumbs.push({ label: offer.lender.shortName, value: `${formatRupee(offer.loanAmount)} · ${offer.annualRate}%` });
    if (["/kfs", "/aadhaar-intro", "/digilocker", "/selfie", "/mandate-setup", "/confirm-transaction", "/success"].some(r => pathname.startsWith(r))) {
      crumbs.push({ label: "EMI", value: `${formatRupee(offer.emi)} × ${offer.tenure}mo` });
    }
  }

  // After KFS
  if (state.kfsAccepted && pathname !== "/kfs") {
    crumbs.push({ label: "KFS", value: "Agreed ✓" });
  }

  // After KYC
  if (state.kyc.selfieVerified) {
    crumbs.push({ label: "KYC", value: "Verified ✓" });
  }

  // After mandate
  if (state.mandate.mandateApproved) {
    crumbs.push({ label: "AutoPay", value: "Active ✓" });
  }

  return crumbs.length > 0 ? crumbs : null;
}

export function ContextLine() {
  const crumbs = useContextCrumbs();
  if (!crumbs) return null;

  // Show max 3 most relevant crumbs
  const visible = crumbs.slice(-3);

  return (
    <div className="bg-stone-50 border-b border-stone-100 px-4 py-1.5 flex items-center gap-0 overflow-x-auto no-scrollbar">
      {visible.map((crumb, i) => (
        <React.Fragment key={crumb.label}>
          <div className="flex items-center gap-1 shrink-0">
            <span className="text-[11px] text-stone-400 font-normal">{crumb.label}</span>
            <span className="text-[11px] text-stone-600 font-semibold">{crumb.value}</span>
          </div>
          {i < visible.length - 1 && (
            <div className="mx-2.5 w-px h-3 bg-stone-200 shrink-0" />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
