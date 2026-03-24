---
name: emi-kyc-mandate-integrations
description: Handle the DigiLocker, selfie verification, Beam UPI autopay, and OTP confirmation steps for the KreditX EMI flow, including hosted pre and post states, callback behavior, and recoverable failures.
---

# EMI KYC And Mandate Integrations

Use this skill when changing Aadhaar, selfie, Beam, or OTP behavior for the hosted EMI flow.

## Integration boundaries

- DigiLocker is launched from the hosted flow and returns into it.
- Selfie capture happens in the hosted flow, with liveness or match checks abstracted behind a processing state.
- Autopay uses a hosted UPI app choice, then a Beam-style approval handoff, then a hosted success return.
- OTP confirmation is hosted in the flow as a bottom drawer.

## State expectations

- Aadhaar states: `idle`, `redirecting`, `cancelled`, `verified`
- Selfie states: `pending`, `captured`, `verified`
- Mandate states: `pending`, `authorised`

## UX rules

1. Do not recreate DigiLocker screens. Show only guidance, launch, cancellation, and successful return states.
2. Selfie flow must include guidance, capture, confirmation, and background verification.
3. Autopay offers only one method in v1: UPI.
4. OTP submission must remain a bottom drawer interaction.
5. Recoverable errors should explain the next user action in plain language.
