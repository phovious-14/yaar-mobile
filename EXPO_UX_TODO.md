# Expo UX And Release Notes

## Enabled in this pass

- Secure session storage with `expo-secure-store` was already present.
- Push notifications with Android `work` channel were already present.
- Location config was already present and request intake now has a one-tap current-area action.
- `expo-image-picker` is installed and configured for camera/gallery product photos.
- `expo-image` is installed and used for intake photo previews.
- `expo-file-system` and `expo-sharing` are installed for local text summary exports.
- Buyer request and supplier lead screens can share native text summaries.
- Haptic feedback is wired into OTP, inquiry creation, spec answers, routing, quote submission, quote confirmation, and decline actions.
- A central `logYaarEvent` helper sends authenticated product events to the backend audit stream.
- Product photos are uploaded to protected inquiry attachments and are visible only to the buyer and routed suppliers.

## Requires Expo SDK 55+

EAS Observe currently requires Expo SDK 55 or later. This app is on SDK 54, so do not import `expo-observe` until the SDK upgrade is complete.

Upgrade path:

1. Run `npx expo-doctor`.
2. Upgrade Expo SDK to 55+.
3. Run `npx expo install --fix`.
4. Install `expo-observe`.
5. Wrap `app/_layout.tsx` with `ObserveRoot.wrap`.
6. Replace `logYaarEvent` internals with `Observe.logEvent`.
7. Call `markInteractive()` after auth/session/splash readiness.
8. Create a new EAS build.

## Remaining platform upgrade

Move from the backend audit stream to Expo Observe after upgrading the app to Expo SDK 55 or newer. The current event path is production-safe and keeps analytics failures non-blocking.
