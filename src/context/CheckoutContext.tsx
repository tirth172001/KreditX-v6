import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  ReactNode,
} from "react";
import {
  CheckoutState,
  CheckoutActions,
  PersonalDetails,
  SelectedOffer,
} from "./types";
import { OtherOfferResult } from "../data/bre";
import { generateId } from "../lib/utils";
import { CROMA_PREFILL } from "../lib/constants";

const STORAGE_KEY = "kreditx_v6_checkout";

// Pre-filled by Croma from the user's checkout session
const defaultPersonalDetails: PersonalDetails = {
  name: CROMA_PREFILL.name,
  phone: "",
  email: CROMA_PREFILL.email,
  pan: "",
  dob: "",
  maritalStatus: "",
  gender: "",
  monthlySalary: "",
  addressLine1: CROMA_PREFILL.addressLine1,
  addressLine2: CROMA_PREFILL.addressLine2,
  city: CROMA_PREFILL.city,
  state: CROMA_PREFILL.state,
  pincode: CROMA_PREFILL.pincode,
};

const initialState: CheckoutState = {
  personalDetails: defaultPersonalDetails,
  bre: { creditScore: 0, otherOffers: [], ran: false },
  selectedOffer: null,
  kfsAccepted: false,
  bankStatementStatus: null,
  kyc: { aadhaarVerified: false, selfieVerified: false },
  mandate: { upiId: "", mandateApproved: false },
  confirmation: null,
};

type Action =
  | { type: "UPDATE_PERSONAL"; payload: Partial<PersonalDetails> }
  | {
      type: "SET_BRE";
      payload: {
        creditScore: number;
        otherOffers: OtherOfferResult[];
        selectedOffer: SelectedOffer;
      };
    }
  | { type: "UPDATE_OFFER"; payload: Partial<SelectedOffer> }
  | { type: "SELECT_OFFER"; payload: SelectedOffer }
  | { type: "ACCEPT_KFS" }
  | { type: "SET_BANK_STATEMENT"; payload: "uploaded" | "skipped" }
  | { type: "MARK_AADHAAR" }
  | { type: "MARK_SELFIE" }
  | { type: "SET_MANDATE"; payload: string }
  | { type: "CONFIRM" }
  | { type: "RESET" }
  | { type: "HYDRATE"; payload: CheckoutState };

function reducer(state: CheckoutState, action: Action): CheckoutState {
  switch (action.type) {
    case "HYDRATE":
      return action.payload;
    case "UPDATE_PERSONAL":
      return {
        ...state,
        personalDetails: { ...state.personalDetails, ...action.payload },
      };
    case "SET_BRE":
      return {
        ...state,
        bre: {
          creditScore: action.payload.creditScore,
          otherOffers: action.payload.otherOffers,
          ran: true,
        },
        selectedOffer: action.payload.selectedOffer,
      };
    case "UPDATE_OFFER":
      if (!state.selectedOffer) return state;
      return {
        ...state,
        selectedOffer: { ...state.selectedOffer, ...action.payload },
      };
    case "SELECT_OFFER":
      return { ...state, selectedOffer: action.payload };
    case "ACCEPT_KFS":
      return { ...state, kfsAccepted: true };
    case "SET_BANK_STATEMENT":
      return { ...state, bankStatementStatus: action.payload };
    case "MARK_AADHAAR":
      return { ...state, kyc: { ...state.kyc, aadhaarVerified: true } };
    case "MARK_SELFIE":
      return { ...state, kyc: { ...state.kyc, selfieVerified: true } };
    case "SET_MANDATE":
      return {
        ...state,
        mandate: { upiId: action.payload, mandateApproved: true },
      };
    case "CONFIRM":
      return {
        ...state,
        confirmation: {
          transactionId: generateId("KX"),
          confirmedAt: new Date().toISOString(),
        },
      };
    case "RESET":
      return initialState;
    default:
      return state;
  }
}

interface ContextValue {
  state: CheckoutState;
  actions: CheckoutActions;
}

const CheckoutContext = createContext<ContextValue | null>(null);

export function CheckoutProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState, (init) => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) return JSON.parse(stored) as CheckoutState;
    } catch {
      // ignore
    }
    return init;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const actions: CheckoutActions = {
    updatePersonalDetails: (fields) =>
      dispatch({ type: "UPDATE_PERSONAL", payload: fields }),
    setBreResult: (data) => dispatch({ type: "SET_BRE", payload: data }),
    updateOffer: (fields) => dispatch({ type: "UPDATE_OFFER", payload: fields }),
    selectOffer: (offer) => dispatch({ type: "SELECT_OFFER", payload: offer }),
    acceptKFS: () => dispatch({ type: "ACCEPT_KFS" }),
    setBankStatement: (status) => dispatch({ type: "SET_BANK_STATEMENT", payload: status }),
    markAadhaarVerified: () => dispatch({ type: "MARK_AADHAAR" }),
    markSelfieVerified: () => dispatch({ type: "MARK_SELFIE" }),
    setMandate: (upiId) => dispatch({ type: "SET_MANDATE", payload: upiId }),
    confirmTransaction: () => dispatch({ type: "CONFIRM" }),
    reset: () => {
      localStorage.removeItem(STORAGE_KEY);
      dispatch({ type: "RESET" });
    },
  };

  return (
    <CheckoutContext.Provider value={{ state, actions }}>
      {children}
    </CheckoutContext.Provider>
  );
}

export function useCheckout(): ContextValue {
  const ctx = useContext(CheckoutContext);
  if (!ctx) throw new Error("useCheckout must be used within CheckoutProvider");
  return ctx;
}
