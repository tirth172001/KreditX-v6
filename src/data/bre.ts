import { calculateEmi } from "../lib/utils";
import { PRODUCT_PRICE, MAX_LTV } from "../lib/constants";
import {
  PARTNER_LENDERS,
  PartnerLender,
  getEligibleLenders,
  getRejectionCode,
  getRejectionReason,
} from "./lenders";

export interface BreInput {
  pan: string;
  dob: string;
  monthlySalary: string;
  maritalStatus: string;
}

export interface OfferResult {
  lender: PartnerLender;
  loanAmount: number;
  downPayment: number;
  tenure: number;
  emi: number;
  annualRate: number;
  processingFee: number;
}

export interface OtherOfferResult {
  lender: PartnerLender;
  loanAmount: number;
  tenure: number;
  emi: number;
  rejectionCode: string;
  rejectionLabel: string;
  rejectionReason: string;
  canSelect: boolean;
}

export interface BreOutput {
  creditScore: number;
  topOffer: OfferResult;
  otherOffers: OtherOfferResult[];
}

function deriveCreditScore(pan: string): number {
  const s = pan.toUpperCase().padEnd(10, "A");
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = (hash * 31 + s.charCodeAt(i)) & 0xffffff;
  }
  return 640 + (hash % 160); // 640-800
}

function salaryMultiplier(salary: number): number {
  if (salary >= 100000) return 1.0;
  if (salary >= 60000) return 0.9;
  if (salary >= 40000) return 0.75;
  return 0.6;
}

export function runBRE(input: BreInput): Promise<BreOutput> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const score = deriveCreditScore(input.pan);
      const salary = parseInt(input.monthlySalary) || 30000;
      const _multiplier = salaryMultiplier(salary);

      // 80% LTV — lender funds 80%, user pays 20% as down payment
      const maxLoanByLTV = Math.round(PRODUCT_PRICE * MAX_LTV);
      const eligible = getEligibleLenders(score, maxLoanByLTV);

      const primaryLender = eligible[0] ?? PARTNER_LENDERS[0];

      // Cap by lender's own max loan amount too
      const loanAmount = Math.min(maxLoanByLTV, primaryLender.maxLoanAmount);
      const downPayment = PRODUCT_PRICE - loanAmount;

      const topOffer: OfferResult = {
        lender: primaryLender,
        loanAmount,
        downPayment,
        tenure: 12,
        emi: calculateEmi(loanAmount, primaryLender.annualRate, 12),
        annualRate: primaryLender.annualRate,
        processingFee: Math.round(
          (loanAmount * primaryLender.processingFeePercent) / 100
        ),
      };

      const others: OtherOfferResult[] = PARTNER_LENDERS.filter(
        (l) => l.id !== primaryLender.id
      ).map((l) => {
        const code = getRejectionCode(l, primaryLender, score, maxLoanByLTV);
        const canSelect =
          code !== "LOW_SCORE" && code !== "MAX_EXCEEDED";
        return {
          lender: l,
          loanAmount: maxLoanByLTV,
          tenure: 12,
          emi: calculateEmi(maxLoanByLTV, l.annualRate, 12),
          rejectionCode: code,
          rejectionLabel: code.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase()),
          rejectionReason: getRejectionReason(code, l, primaryLender),
          canSelect,
        };
      });

      resolve({ creditScore: score, topOffer, otherOffers: others });
    }, 3500);
  });
}
