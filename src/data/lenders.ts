import { Tenure } from "../lib/constants";

export interface PartnerLender {
  id: string;
  name: string;
  shortName: string;
  logoInitials: string;
  logoColor: string;
  textColor: string;
  minCreditScore: number;
  annualRate: number;
  processingFeePercent: number;
  maxLoanAmount: number;
  tagline: string;
}

export const PARTNER_LENDERS: PartnerLender[] = [
  {
    id: "axis",
    name: "Axis Finance Ltd.",
    shortName: "Axis Finance",
    logoInitials: "AF",
    logoColor: "#B91C1C",
    textColor: "#ffffff",
    minCreditScore: 640,
    annualRate: 11.9,
    processingFeePercent: 1.0,
    maxLoanAmount: 300000,
    tagline: "Lowest interest rate",
  },
  {
    id: "hdfc",
    name: "HDFC Credila Financial Services",
    shortName: "HDFC Credila",
    logoInitials: "HC",
    logoColor: "#1D4ED8",
    textColor: "#ffffff",
    minCreditScore: 660,
    annualRate: 12.2,
    processingFeePercent: 1.2,
    maxLoanAmount: 250000,
    tagline: "Most trusted lender",
  },
  {
    id: "bajaj",
    name: "Bajaj Finserv Ltd.",
    shortName: "Bajaj Finserv",
    logoInitials: "BF",
    logoColor: "#1E3A5F",
    textColor: "#ffffff",
    minCreditScore: 680,
    annualRate: 13.5,
    processingFeePercent: 2.0,
    maxLoanAmount: 200000,
    tagline: "Fastest disbursal",
  },
  {
    id: "tata",
    name: "Tata Capital Financial Services",
    shortName: "Tata Capital",
    logoInitials: "TC",
    logoColor: "#0F172A",
    textColor: "#ffffff",
    minCreditScore: 670,
    annualRate: 12.8,
    processingFeePercent: 1.5,
    maxLoanAmount: 280000,
    tagline: "Trusted brand since 1868",
  },
  {
    id: "icici",
    name: "ICICI Bank Ltd.",
    shortName: "ICICI Bank",
    logoInitials: "IB",
    logoColor: "#7B341E",
    textColor: "#ffffff",
    minCreditScore: 700,
    annualRate: 14.0,
    processingFeePercent: 1.75,
    maxLoanAmount: 500000,
    tagline: "Instant approval",
  },
  {
    id: "kotak",
    name: "Kotak Mahindra Bank",
    shortName: "Kotak Bank",
    logoInitials: "KB",
    logoColor: "#B45309",
    textColor: "#ffffff",
    minCreditScore: 690,
    annualRate: 13.2,
    processingFeePercent: 1.5,
    maxLoanAmount: 350000,
    tagline: "No hidden charges",
  },
  {
    id: "piramal",
    name: "Piramal Finance Ltd.",
    shortName: "Piramal Finance",
    logoInitials: "PF",
    logoColor: "#065F46",
    textColor: "#ffffff",
    minCreditScore: 650,
    annualRate: 12.5,
    processingFeePercent: 1.25,
    maxLoanAmount: 200000,
    tagline: "Flexible repayment",
  },
  {
    id: "flexi",
    name: "Flexi Loans India Pvt. Ltd.",
    shortName: "FlexiLoans",
    logoInitials: "FL",
    logoColor: "#4338CA",
    textColor: "#ffffff",
    minCreditScore: 630,
    annualRate: 15.0,
    processingFeePercent: 2.5,
    maxLoanAmount: 150000,
    tagline: "Easy eligibility criteria",
  },
];

export function getLenderById(id: string): PartnerLender | undefined {
  return PARTNER_LENDERS.find((l) => l.id === id);
}

export function getEligibleLenders(
  creditScore: number,
  loanAmount: number
): PartnerLender[] {
  return PARTNER_LENDERS.filter(
    (l) =>
      l.minCreditScore <= creditScore && l.maxLoanAmount >= loanAmount
  ).sort((a, b) => a.annualRate - b.annualRate);
}

export type RejectionCode =
  | "HIGH_RATE"
  | "LOW_SCORE"
  | "HIGH_FEE"
  | "MAX_EXCEEDED"
  | "NOT_PRIORITIZED";

export const REJECTION_LABELS: Record<RejectionCode, string> = {
  HIGH_RATE: "Higher interest rate",
  LOW_SCORE: "Score requirement not met",
  HIGH_FEE: "Higher processing fee",
  MAX_EXCEEDED: "Loan amount exceeds limit",
  NOT_PRIORITIZED: "Better option available",
};

export function getRejectionCode(
  lender: PartnerLender,
  bestLender: PartnerLender,
  creditScore: number,
  loanAmount: number
): RejectionCode {
  if (lender.minCreditScore > creditScore) return "LOW_SCORE";
  if (lender.maxLoanAmount < loanAmount) return "MAX_EXCEEDED";
  if (lender.processingFeePercent > bestLender.processingFeePercent + 0.5) return "HIGH_FEE";
  if (lender.annualRate > bestLender.annualRate + 0.5) return "HIGH_RATE";
  return "NOT_PRIORITIZED";
}

export function getRejectionReason(code: RejectionCode, lender: PartnerLender, bestLender: PartnerLender): string {
  switch (code) {
    case "HIGH_RATE":
      return `${lender.shortName} offers ${lender.annualRate}% p.a. vs ${bestLender.annualRate}% p.a. from ${bestLender.shortName}. You'd pay more interest overall.`;
    case "LOW_SCORE":
      return `${lender.shortName} requires a minimum credit score of ${lender.minCreditScore}. Your profile doesn't meet their criteria right now.`;
    case "HIGH_FEE":
      return `Processing fee is ${lender.processingFeePercent}% vs ${bestLender.processingFeePercent}% from ${bestLender.shortName}. Higher upfront cost.`;
    case "MAX_EXCEEDED":
      return `${lender.shortName}'s maximum loan limit is ₹${(lender.maxLoanAmount / 100000).toFixed(1)}L, which is less than your requested amount.`;
    default:
      return `${bestLender.shortName} offers a better combination of rate and fees for your profile.`;
  }
}
