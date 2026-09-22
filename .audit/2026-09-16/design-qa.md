# Yaar Chat-First UI QA

Date: 2026-09-16

## Result

Passed code-level QA. Visual emulator QA is blocked by the local Android Debug Bridge reporting the visible emulator as `offline`.

## Checked

- TypeScript: passed with `npx tsc --noEmit`.
- Lint: passed with `npm run lint -- --no-cache`.
- Expo dev server: running on `http://localhost:8081`.
- Emulator connection: visible emulator is open, but `adb devices -l` reports `emulator-5554 offline`.

## UI Updates Confirmed In Code

- Buyer first tab now opens the chat-first sourcing request flow instead of the old desk dashboard.
- First tab label changed from `Desk` to `Source`.
- First tab icon changed to product sourcing/package search.
- Bottom tab bar hides while the keyboard is open.
- Chat composer Android multiline text now uses top alignment, explicit padding, cursor color, and scroll behavior so typed text stays visible.

## Remaining Manual QA

Restart or reconnect the emulator, then reload the Expo dev client and verify:

- First buyer screen is `New sourcing request`.
- Typing in the composer shows text immediately.
- Keyboard does not cover the input.
- Attachment sheet still opens from the paperclip action.
