# KreditX Hosted EMI Prototype

Mobile-first React prototype of the KreditX hosted EMI journey that starts from merchant checkout and continues through:

- EMI selection from merchant checkout
- editable prefilled detail collection
- 30-second eligibility loading simulation
- lender offer selection with loan or down-payment split
- Aadhaar redirect guidance
- selfie guidance, capture, and processing
- UPI Autopay setup through Beam-style approval
- final review with OTP confirmation
- success state with prototype restart for down payment

## Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- shadcn UI primitives
- Inter Display typography

## Run

```bash
npm install
npm run dev
```

## Verify

```bash
npm run lint
npm run build
```

## Key Files

- `src/App.tsx`: all prototype screens, drawers, and step transitions
- `src/lib/emi-flow.ts`: session types, mock API contracts, offer catalogue, and calculation helpers
- `skills/`: reusable Codex skills for this EMI domain
- `docs/agent-prompts.md`: prompts for the flow, design, integration, and QA agents

## Prototype Notes

- Session state is persisted in `localStorage` under `kreditx-emi-prototype-v1`.
- Eligibility loading is intentionally fixed to 30 seconds.
- DigiLocker and Beam are represented as hosted pre/post states with simulated returns.
- The final CTA restarts the flow instead of handing off to merchant payment.
