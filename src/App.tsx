import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { useCheckout } from "./context/CheckoutContext";

import Checkout from "./pages/Checkout";
import EmiEntry from "./pages/EmiEntry";
import EligibilityDetails from "./pages/EligibilityDetails";
import PersonalDetails from "./pages/PersonalDetails";
import EligibilityCheck from "./pages/EligibilityCheck";
import Offer from "./pages/Offer";
import BankStatement from "./pages/BankStatement";
import KFS from "./pages/KFS";
import OtherOffers from "./pages/OtherOffers";
import AadhaarIntro from "./pages/AadhaarIntro";
import Digilocker from "./pages/Digilocker";
import Selfie from "./pages/Selfie";
import MandateSetup from "./pages/MandateSetup";
import ConfirmTransaction from "./pages/ConfirmTransaction";
import Success from "./pages/Success";
import DownPayment from "./pages/DownPayment";

/** Requires phone + PAN to have been entered on the entry screen */
function RequireEntry({ children }: { children: React.ReactNode }) {
  const { state } = useCheckout();
  if (!state.personalDetails.phone || !state.personalDetails.pan)
    return <Navigate to="/entry" replace />;
  return <>{children}</>;
}

/** Requires BRE to have run (entry + eligibility details completed) */
function RequireBRE({ children }: { children: React.ReactNode }) {
  const { state } = useCheckout();
  if (!state.bre.ran) return <Navigate to="/entry" replace />;
  return <>{children}</>;
}

/** Requires an offer to have been selected */
function RequireOffer({ children }: { children: React.ReactNode }) {
  const { state } = useCheckout();
  if (!state.selectedOffer) return <Navigate to="/entry" replace />;
  return <>{children}</>;
}

/** Requires KFS to have been accepted */
function RequireKFS({ children }: { children: React.ReactNode }) {
  const { state } = useCheckout();
  if (!state.kfsAccepted) return <Navigate to="/kfs" replace />;
  return <>{children}</>;
}

/** Requires full KYC (Aadhaar + selfie) */
function RequireKYC({ children }: { children: React.ReactNode }) {
  const { state } = useCheckout();
  if (!state.kyc.aadhaarVerified || !state.kyc.selfieVerified)
    return <Navigate to="/aadhaar-intro" replace />;
  return <>{children}</>;
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* ── Merchant checkout entry ── */}
        <Route path="/"        element={<Checkout />} />
        <Route path="/checkout" element={<Checkout />} />

        {/* ── PineLabs EMI flow ── */}
        <Route path="/entry" element={<EmiEntry />} />

        <Route
          path="/eligibility-details"
          element={<RequireEntry><EligibilityDetails /></RequireEntry>}
        />

        {/* Legacy route — kept for back-compat, not shown in new flow */}
        <Route path="/personal-details" element={<PersonalDetails />} />

        <Route
          path="/eligibility-check"
          element={<RequireEntry><EligibilityCheck /></RequireEntry>}
        />

        <Route
          path="/offer"
          element={<RequireBRE><Offer /></RequireBRE>}
        />

        <Route
          path="/bank-statement"
          element={<RequireOffer><BankStatement /></RequireOffer>}
        />

        <Route
          path="/kfs"
          element={<RequireOffer><KFS /></RequireOffer>}
        />

        <Route
          path="/other-offers"
          element={<RequireBRE><OtherOffers /></RequireBRE>}
        />

        <Route
          path="/aadhaar-intro"
          element={<RequireKFS><AadhaarIntro /></RequireKFS>}
        />

        <Route
          path="/digilocker"
          element={<RequireKFS><Digilocker /></RequireKFS>}
        />

        <Route
          path="/selfie"
          element={<RequireKFS><Selfie /></RequireKFS>}
        />

        <Route
          path="/mandate-setup"
          element={<RequireKYC><MandateSetup /></RequireKYC>}
        />

        <Route
          path="/confirm-transaction"
          element={<RequireKYC><ConfirmTransaction /></RequireKYC>}
        />

        <Route path="/success" element={<Success />} />

        <Route
          path="/downpayment"
          element={<RequireOffer><DownPayment /></RequireOffer>}
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  );
}
