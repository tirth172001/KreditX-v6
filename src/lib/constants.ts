export const PRODUCT_PRICE = 150000;
export const PRODUCT_NAME = "Apple iPhone 16 Pro Max (256GB)";
export const MERCHANT_NAME = "Croma";

// Max loan-to-value: lender will fund 80% of product price
export const MAX_LTV = 0.80;

export const TENURES = [3, 6, 9, 12] as const;
export type Tenure = (typeof TENURES)[number];

export const MIN_DOWN_PAYMENT = 0;
export const MAX_DOWN_PAYMENT_PERCENT = 0.5;

// Croma pre-fills these from the checkout session — user doesn't retype them
export const CROMA_PREFILL = {
  name: "Rahul Sharma",
  email: "rahul.sharma@gmail.com",
  addressLine1: "204 Prestige Tower, MG Road",
  addressLine2: "Indiranagar",
  city: "Bengaluru",
  state: "Karnataka",
  pincode: "560038",
};

export const STEPS = [
  { step: 1, path: "/entry",               label: "Entry" },
  { step: 1, path: "/eligibility-details", label: "Details" },
  { step: 2, path: "/eligibility-check",   label: "Checking" },
  { step: 3, path: "/offer",               label: "Offer" },
  { step: 3, path: "/bank-statement",      label: "Offer" },
  { step: 3, path: "/other-offers",        label: "Offers" },
  { step: 4, path: "/kfs",                 label: "Agreement" },
  { step: 5, path: "/aadhaar-intro",       label: "Aadhaar" },
  { step: 5, path: "/digilocker",          label: "DigiLocker" },
  { step: 6, path: "/selfie",              label: "Selfie" },
  { step: 7, path: "/mandate-setup",       label: "AutoPay" },
  { step: 8, path: "/confirm-transaction", label: "Confirm" },
  { step: 9, path: "/success",             label: "Done" },
] as const;

export const TOTAL_STEPS = 9;

export const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Delhi", "Jammu & Kashmir", "Ladakh", "Chandigarh", "Puducherry",
];
