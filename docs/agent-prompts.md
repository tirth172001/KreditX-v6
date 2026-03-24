# EMI Flow Agent Prompts

## Figma Map Explorer
Map the supplied KreditX Figma nodes into a screen inventory, shared layout primitives, token usage, and content-only references. Call out which old screens should be reskinned to match the newer detail and loading system.

## Flow Architect
Define the hosted EMI journey from merchant checkout tap through details, 30-second staged eligibility loading, offer selection, Aadhaar redirect, selfie verification, UPI autopay, review, OTP, and prototype success restart. Produce route map, state machine, and transition rules.

## Offer Screen Designer
Design a new offer screen in the Croma and KreditX green system with lender-first default offer, amount slider, tenure options, total down-payment math, other-offers drill-in, and a small informational bank-statement banner.

## KYC and Payments Designer
Reskin Aadhaar, selfie, autopay, review, OTP, and success screens into the newer hosted layout while preserving the behavior and content intent from the older Figma references.

## Frontend Builder
Implement the hosted EMI flow in React with Tailwind and shadcn tokens, Inter Display, only two font weights, mobile-first layouts, sticky bottom CTAs, and resumable state between internal steps.

## QA and Analytics Explorer
Create acceptance scenarios, analytics events, error states, and calculation checks for the EMI hosted flow, including alternate offers, redirect returns, OTP retries, and success-screen restart.
