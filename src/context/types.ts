import { PartnerLender } from "../data/lenders";
import { OtherOfferResult } from "../data/bre";

export interface PersonalDetails {
  name: string;
  phone: string;
  email: string;
  pan: string;
  dob: string;
  maritalStatus: string;
  gender: string;
  monthlySalary: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
}

export interface SelectedOffer {
  lender: PartnerLender;
  productPrice: number;
  loanAmount: number;
  downPayment: number;
  tenure: number;
  emi: number;
  annualRate: number;
  processingFee: number;
}

export interface CheckoutState {
  personalDetails: PersonalDetails;
  bre: {
    creditScore: number;
    otherOffers: OtherOfferResult[];
    ran: boolean;
  };
  selectedOffer: SelectedOffer | null;
  kfsAccepted: boolean;
  bankStatementStatus: "uploaded" | "skipped" | null;
  kyc: {
    aadhaarVerified: boolean;
    selfieVerified: boolean;
  };
  mandate: {
    upiId: string;
    mandateApproved: boolean;
  };
  confirmation: {
    transactionId: string;
    confirmedAt: string;
  } | null;
}

export interface CheckoutActions {
  updatePersonalDetails: (fields: Partial<PersonalDetails>) => void;
  setBreResult: (data: {
    creditScore: number;
    otherOffers: OtherOfferResult[];
    selectedOffer: SelectedOffer;
  }) => void;
  updateOffer: (fields: Partial<SelectedOffer>) => void;
  selectOffer: (offer: SelectedOffer) => void;
  acceptKFS: () => void;
  setBankStatement: (status: "uploaded" | "skipped") => void;
  markAadhaarVerified: () => void;
  markSelfieVerified: () => void;
  setMandate: (upiId: string) => void;
  confirmTransaction: () => void;
  reset: () => void;
}
