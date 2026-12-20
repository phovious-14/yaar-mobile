# Design QA: Chat-first procurement workflows

## Evidence

- Reference direction: the 12 generated buyer/supplier workflow mockups in `C:\Users\HP\.codex\generated_images\01a081f1-e67b-7653-842d-0425f5098b6e`.
- Representative reference states compared: buyer intake (`exec-b5859efc-ad77-41cb-a3c8-51cdfe489476.png`), guided specification (`exec-70959e4a-fc2a-4027-9ba0-838bce6fd669.png`), and supplier quote composer (`exec-958f3958-576c-4fe5-9ef4-adcd59efbb42.png`).
- Implementation captures: `qa-buyer-intake.png`, `qa-buyer-request.png`, `qa-buyer-request-focused.png`, `qa-supplier-quote.png`, and `qa-supplier-quote-focused.png`.
- Capture environment: Expo web development build, Chromium mobile emulation, 390 x 844 CSS pixels, DPR 1.
- Routes: `/buyer/new?preview=chat`, `/buyer/request/preview?preview=chat`, and `/supplier/lead/preview?preview=chat`.

## Full-view comparison

- Buyer intake preserves the reference's chat-led hierarchy, persistent composer, attachment actions, urgency control, location support, and branded assistant identity.
- Buyer request preserves the guided question pattern while adding production states for custom answers, uncertainty, editable extracted specs, routing, quotes, supplier confirmation, sharing, contact exchange, and reorder.
- Supplier lead preserves the read-only buyer RFQ and commercial quote workflow with stock, unit, delivery, notes, submit/update, decline, waiting, won, and closed states.
- The implementation uses the supplied logo everywhere the assistant identity appears instead of the text brand.

## Focused comparison

- Specification choices remain touch-friendly, visually grouped, and readable without nested cards.
- Extracted specifications use consistent key/value rows and explicit edit affordances.
- Supplier commercial controls wrap correctly at mobile width and keep the primary submit action visible in the fixed dock.
- Header actions were reduced to a single share control so both workflow titles remain untruncated at 390 px.

## Findings and fixes

- P1: initial headless screenshots used a 500 px Chromium layout viewport cropped to 390 px. Re-captured with DevTools mobile emulation; no application clipping was present.
- P2: status badges in detail headers compressed the title. Removed the redundant header badge; status remains in the subtitle and workflow content.
- No remaining P0-P2 visual issues found in the reviewed states.

## Result

passed
