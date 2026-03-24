---
name: emi-hosted-checkout-flow
description: Design or implement the KreditX hosted EMI checkout flow that begins from merchant checkout, uses a green mobile-first shell, persists session state, and moves through details, loading, offer selection, KYC, autopay, review, OTP, and prototype success restart.
---

# EMI Hosted Checkout Flow

Use this skill when working on the hosted EMI journey in this repo.

## Source of truth

- UI implementation lives in `src/App.tsx`
- Session models, offer data, and calculations live in `src/lib/emi-flow.ts`

## Flow rules

1. The merchant checkout screen is the entry point. Tapping EMI starts the hosted flow.
2. Details are editable even when prefilled.
3. Eligibility loading is a fixed 30-second staged flow with 4 visible checks.
4. Total down payment must always equal `product price - selected loan amount`.
5. Alternate offers open as a separate full-screen list, not a bottom sheet.
6. DigiLocker and Beam are external surfaces; the hosted app owns only launch and return states.
7. Success is prototype-only and restarts the flow instead of redirecting to merchant payment.

## Visual rules

- Use the green Croma and KreditX header shell throughout the hosted flow.
- Keep layouts mobile-first and sized for a 360 to 412px viewport.
- Use Inter Display with only `400` and `600` weights.
- Prefer shadcn primitives for inputs, radio groups, drawers, buttons, cards, and sliders.

## Implementation reminders

- Keep offer math in `src/lib/emi-flow.ts`, not inline in the screen layer.
- Persist session state so refresh or tab return preserves the current step.
- Treat bank statement copy as informational only in v1.
