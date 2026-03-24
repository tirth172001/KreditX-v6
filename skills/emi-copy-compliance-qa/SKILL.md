---
name: emi-copy-compliance-qa
description: Write or review customer-facing copy, alternate-offer explanations, consent language, trust markers, error messaging, and QA scenarios for the KreditX hosted EMI journey.
---

# EMI Copy Compliance QA

Use this skill when touching content or QA behavior for the hosted EMI prototype.

## Tone

- Clear
- Trust-building
- Short
- Conversion-focused

## Copy guardrails

1. Explain what happens next before each redirect or verification step.
2. Keep alternate-offer explanations customer-safe and non-technical.
3. Avoid exposing raw BRE decisions, bureau codes, or lender-internal reasons.
4. Down payment copy must clearly distinguish lender shortfall, extra voluntary down payment, and total down payment due.
5. Prototype behavior must be labelled when a screen restarts the flow instead of performing a real handoff.

## QA focus

- Verify down payment math across lender cap and voluntary slider scenarios.
- Verify session persistence across refresh and simulated external returns.
- Verify OTP drawer, retry behavior, and mandate completion path.
- Verify that every CTA states the next user action clearly.
