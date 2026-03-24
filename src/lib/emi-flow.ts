export type EmiStep =
  | "checkout"
  | "details"
  | "loading"
  | "offer"
  | "other-offers"
  | "aadhaar"
  | "digilocker"
  | "selfie-guidance"
  | "selfie-capture"
  | "selfie-review"
  | "selfie-processing"
  | "autopay"
  | "beam-approval"
  | "mandate-success"
  | "review"
  | "success"

export type MaritalStatus = "" | "Single" | "Married"
export type Gender = "" | "Male" | "Female" | "Other"
export type SelfieStatus = "pending" | "captured" | "verified"
export type DigilockerStatus = "idle" | "redirecting" | "cancelled" | "verified"
export type DigilockerFlowStage = "captcha" | "otp" | "pin" | "consent"
export type MandateStatus = "pending" | "authorised"
export type LoadingStageStatus = "pending" | "active" | "success"

export interface MerchantCheckoutContext {
  orderId: string
  merchantId: string
  merchantName: string
  productName: string
  productPrice: number
  currency: "INR"
  savingsCopy: string
  emiFromText: string
}

export interface ApplicantProfile {
  phone: string
  email: string
  pan: string
  dateOfBirth: string
  maritalStatus: MaritalStatus
  gender: Gender
  monthlySalary: number | null
  addressLine1: string
  city: string
  state: string
  pincode: string
}

export interface Offer {
  id: string
  lenderName: string
  badge: string
  apr: number
  maxLoanAmount: number
  minimumLoanAmount: number
  tenureOptions: number[]
  priorityReason: string
  whyNotPrioritised: string
  bankStatementHint: string
}

export interface OfferSelection {
  offerId: string
  loanAmount: number
  tenureMonths: number
}

export interface EligibilityProgress {
  startedAt: number | null
  durationMs: number
}

export interface KycStatus {
  aadhaar: DigilockerStatus
  selfie: SelfieStatus
}

export interface TransactionSummary {
  productPrice: number
  loanAmount: number
  monthlyEmi: number
  tenureMonths: number
  baseShortfall: number
  extraDownPayment: number
  totalDownPayment: number
  firstEmiDate: string
  autopayMode: string
}

export interface OtpChallenge {
  maskedPhone: string
  retriesRemaining: number
}

export interface SuccessState {
  bookingReference: string
  downPaymentAmount: number
}

export interface EmiSessionState {
  step: EmiStep
  merchant: MerchantCheckoutContext
  profile: ApplicantProfile
  offers: Offer[]
  selection: OfferSelection
  eligibility: EligibilityProgress
  kyc: KycStatus
  mandateStatus: MandateStatus
  selectedUpiApp: string | null
  otp: OtpChallenge
  success: SuccessState | null
  digilockerMessage: string | null
  digilockerStage: DigilockerFlowStage
}

export interface LoadingStage {
  id: string
  label: string
  detail: string
  status: LoadingStageStatus
}

export const API_SURFACE = [
  "POST /emi/session",
  "PATCH /emi/session/:id/profile",
  "POST /emi/session/:id/eligibility/start",
  "GET /emi/session/:id/eligibility/progress",
  "POST /emi/session/:id/offers/:offerId/select",
  "POST /emi/session/:id/digilocker/start",
  "GET /emi/session/:id/digilocker/callback",
  "POST /emi/session/:id/selfie",
  "POST /emi/session/:id/autopay/start",
  "GET /emi/session/:id/autopay/callback",
  "POST /emi/session/:id/otp/send",
  "POST /emi/session/:id/otp/verify",
  "POST /emi/session/:id/restart",
] as const

export const ELIGIBILITY_DURATION_MS = 30_000
export const SELFIE_PROCESSING_MS = 2_500
export const ORDER_VALUE = 150_000

export const TRUST_MARKERS = [
  "No impact on your credit score",
  "RBI regulated and secure",
] as const

export const UPI_APPS = ["BHIM UPI", "Google Pay", "PhonePe"] as const

export const PAYMENT_OPTIONS = [
  {
    id: "cards",
    title: "Cards",
    description: "Visa, MasterCard, RuPay and more",
  },
  {
    id: "upi",
    title: "UPI",
    description: "PhonePe, Google Pay, Paytm, CRED and more",
  },
  {
    id: "emi",
    title: "EMI",
    description: "Credit, debit and cardless EMIs from ₹ 1,999 per month",
  },
  {
    id: "bnpl",
    title: "Buy now pay later",
    description: "LazyPay, Simpl and HDFC",
  },
] as const

export const DEFAULT_MERCHANT_CONTEXT: MerchantCheckoutContext = {
  orderId: "CRX-IP16-93824",
  merchantId: "croma-online",
  merchantName: "Croma",
  productName: "Apple iPhone 16 Pro Max 256 GB",
  productPrice: ORDER_VALUE,
  currency: "INR",
  savingsCopy: "Save up to ₹5,000",
  emiFromText: "Credit, debit and cardless EMIs from ₹1,999 per month",
}

export const OFFER_CATALOGUE: Offer[] = [
  {
    id: "hdfc",
    lenderName: "HDFC Bank",
    badge: "Best match",
    apr: 15.2,
    maxLoanAmount: 120_000,
    minimumLoanAmount: 90_000,
    tenureOptions: [3, 6, 9],
    priorityReason: "Lowest overall EMI for your current profile",
    whyNotPrioritised: "This is the best overall fit for rate, tenure and approval confidence.",
    bankStatementHint: "Share bank statement data to see if HDFC can stretch your sanctioned amount.",
  },
  {
    id: "axis",
    lenderName: "Axis Bank",
    badge: "Fast approval",
    apr: 14.8,
    maxLoanAmount: 110_000,
    minimumLoanAmount: 85_000,
    tenureOptions: [6, 9, 12],
    priorityReason: "Approval turnaround is fast but the loan cap is lower.",
    whyNotPrioritised: "Needs a slightly higher down payment than the recommended offer.",
    bankStatementHint: "Share bank statement data to improve the approval confidence on this offer.",
  },
  {
    id: "idfc",
    lenderName: "IDFC First Bank",
    badge: "Longer tenure",
    apr: 16.1,
    maxLoanAmount: 100_000,
    minimumLoanAmount: 80_000,
    tenureOptions: [9, 12],
    priorityReason: "Useful when you want a lower EMI over a longer tenure.",
    whyNotPrioritised: "Monthly EMI is lower, but total cost is higher over the full tenure.",
    bankStatementHint: "Sharing bank statement data can unlock better pricing on this tenure.",
  },
]

export const DEFAULT_PROFILE: ApplicantProfile = {
  phone: "98765 43210",
  email: "rahul.shah@gmail.com",
  pan: "ABCPS1234D",
  dateOfBirth: "1994-08-24",
  maritalStatus: "",
  gender: "",
  monthlySalary: null,
  addressLine1: "402, Green View Apartments",
  city: "Bengaluru",
  state: "Karnataka",
  pincode: "560034",
}

export const DEFAULT_SELECTION: OfferSelection = {
  offerId: OFFER_CATALOGUE[0].id,
  loanAmount: OFFER_CATALOGUE[0].maxLoanAmount,
  tenureMonths: OFFER_CATALOGUE[0].tenureOptions[1],
}

export const DEFAULT_SESSION: EmiSessionState = {
  step: "checkout",
  merchant: DEFAULT_MERCHANT_CONTEXT,
  profile: DEFAULT_PROFILE,
  offers: OFFER_CATALOGUE,
  selection: DEFAULT_SELECTION,
  eligibility: {
    startedAt: null,
    durationMs: ELIGIBILITY_DURATION_MS,
  },
  kyc: {
    aadhaar: "idle",
    selfie: "pending",
  },
  mandateStatus: "pending",
  selectedUpiApp: null,
  otp: {
    maskedPhone: "xx3210",
    retriesRemaining: 3,
  },
  success: null,
  digilockerMessage: null,
  digilockerStage: "captcha",
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount)
}

export function getOfferById(offers: Offer[], offerId: string) {
  return offers.find((offer) => offer.id === offerId) ?? offers[0]
}

export function calculateBaseShortfall(
  productPrice: number,
  offer: Offer
) {
  return Math.max(productPrice - offer.maxLoanAmount, 0)
}

export function clampLoanAmount(offer: Offer, amount: number) {
  return Math.min(offer.maxLoanAmount, Math.max(offer.minimumLoanAmount, amount))
}

export function calculateExtraDownPayment(offer: Offer, loanAmount: number) {
  return Math.max(offer.maxLoanAmount - loanAmount, 0)
}

export function calculateTotalDownPayment(
  productPrice: number,
  selectedLoanAmount: number
) {
  return Math.max(productPrice - selectedLoanAmount, 0)
}

export function calculateMonthlyEmi(
  loanAmount: number,
  tenureMonths: number,
  apr: number
) {
  const monthlyRate = apr / 12 / 100
  if (monthlyRate === 0) {
    return Math.round(loanAmount / tenureMonths)
  }

  const factor = Math.pow(1 + monthlyRate, tenureMonths)
  return Math.round((loanAmount * monthlyRate * factor) / (factor - 1))
}

export function buildTransactionSummary(
  merchant: MerchantCheckoutContext,
  offer: Offer,
  selection: OfferSelection
): TransactionSummary {
  const loanAmount = selection.loanAmount
  const baseShortfall = calculateBaseShortfall(merchant.productPrice, offer)
  const extraDownPayment = calculateExtraDownPayment(offer, loanAmount)
  const totalDownPayment = calculateTotalDownPayment(
    merchant.productPrice,
    loanAmount
  )

  return {
    productPrice: merchant.productPrice,
    loanAmount,
    monthlyEmi: calculateMonthlyEmi(loanAmount, selection.tenureMonths, offer.apr),
    tenureMonths: selection.tenureMonths,
    baseShortfall,
    extraDownPayment,
    totalDownPayment,
    firstEmiDate: "6th of every month",
    autopayMode: "UPI Autopay via Beam",
  }
}

export function getEligibilityStages(elapsedMs: number): LoadingStage[] {
  const stages = [
    {
      id: "verify",
      label: "Verifying details",
      detail: "Checking your profile and consent artefacts",
    },
    {
      id: "history",
      label: "Checking history",
      detail: "Running the soft bureau pull",
    },
    {
      id: "offers",
      label: "Generating best offer",
      detail: "Ranking the best EMI offer for this purchase",
    },
  ]

  const segment = ELIGIBILITY_DURATION_MS / stages.length

  return stages.map((stage, index) => {
    const start = index * segment
    const end = (index + 1) * segment

    let status: LoadingStageStatus = "pending"

    if (elapsedMs >= end) {
      status = "success"
    } else if (elapsedMs >= start) {
      status = "active"
    }

    return { ...stage, status }
  })
}

export function createDefaultSession(): EmiSessionState {
  return {
    ...DEFAULT_SESSION,
    merchant: { ...DEFAULT_SESSION.merchant },
    profile: { ...DEFAULT_SESSION.profile },
    offers: [...DEFAULT_SESSION.offers],
    selection: { ...DEFAULT_SESSION.selection },
    eligibility: { ...DEFAULT_SESSION.eligibility },
    kyc: { ...DEFAULT_SESSION.kyc },
    otp: { ...DEFAULT_SESSION.otp },
    success: DEFAULT_SESSION.success,
  }
}

function sleep(ms: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

export const EmiApi = {
  async createSession() {
    await sleep(150)
    return createDefaultSession()
  },
  async updateProfile(profile: ApplicantProfile) {
    await sleep(200)
    return profile
  },
  async startEligibility() {
    await sleep(250)
    return {
      startedAt: Date.now(),
      durationMs: ELIGIBILITY_DURATION_MS,
    }
  },
  async selectOffer(selection: OfferSelection) {
    await sleep(150)
    return selection
  },
  async startDigilocker() {
    await sleep(250)
    return {
      redirectUrl: "https://digilocker.gov.in/",
      message: "DigiLocker opened in a secure browser tab.",
    }
  },
  async submitSelfie() {
    await sleep(SELFIE_PROCESSING_MS)
    return {
      status: "verified" as const,
    }
  },
  async startAutopay(appName: string) {
    await sleep(200)
    return {
      provider: "Beam",
      appName,
      status: "pending" as const,
    }
  },
  async sendOtp(phone: string) {
    await sleep(150)
    return {
      maskedPhone: `xx${phone.replace(/\D/g, "").slice(-4)}`,
      retriesRemaining: 3,
    }
  },
  async verifyOtp(code: string) {
    await sleep(250)
    return {
      success: code.length === 6,
    }
  },
  async restart() {
    await sleep(100)
    return createDefaultSession()
  },
}
