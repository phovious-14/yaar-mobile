# Yaar Mobile

Yaar is a React Native mobile app for AI-assisted B2B sourcing. Buyers describe a product requirement in natural language, by voice, or with photos. Yaar turns that input into a structured request, asks for a delivery area, matches the request with suppliers, and presents comparable quotes. Suppliers receive qualified leads, review the requirement, and respond with availability, pricing, and delivery terms.

## Product Workflows

### Buyer

1. Sign in with a phone number.
2. Start a sourcing request from the chat-first Source screen.
3. Enter a requirement, record a voice note, attach photos, or combine inputs.
4. Add or change the delivery area with a PIN code, area name, or device location.
5. Review the structured request and send it to matched suppliers.
6. Track request status, supplier activity, and quotes from the Requests and Activity tabs.
7. Compare supplier price, stock, MOQ, dispatch time, and delivery terms.

### Supplier

1. Sign in and open the supplier workspace.
2. Review incoming sourcing leads matched to the supplier profile and catalog.
3. Open a lead to inspect the buyer requirement, attachments, delivery area, and timing.
4. Submit or update a quote with price, availability, MOQ, dispatch, and delivery details.
5. Manage the catalog, earnings, inbox, and account settings from the supplier tabs.

## Main App Areas

- `/onboarding` - initial product onboarding.
- `/auth/phone` - phone authentication.
- Buyer tabs - Source, Requests, Activity, and Account.
- `/inquiry/[id]` - request details and supplier conversations.
- Supplier tabs - dashboard, leads, inbox, catalog, earnings, and account.
- `/supplier/lead/[routeId]` - supplier lead review and quoting.
- `/notifications` - push notification activity.
- `/support` - support and help.

## Features

- Chat-first sourcing request creation.
- Natural-language requirements with structured specification handling.
- Voice request capture using `expo-audio`.
- Product photo selection and camera capture using `expo-image-picker`.
- Delivery area selection using PIN/area entry and `expo-location`.
- Buyer and supplier workflows in one application.
- Request, quote, inquiry, profile, notification, and support API clients.
- Push notifications through Expo Notifications.
- Persistent session storage with Expo Secure Store.
- React Query caching and request state management.
- Reanimated and Gesture Handler motion with Gorhom Bottom Sheet interactions.
- Space Grotesk typography and a shared Yaar design system.
- Expo Updates and EAS build profiles for development, preview, and production.

## Tech Stack

- React Native `0.81` with Expo SDK `54`.
- Expo Router for file-based navigation.
- TypeScript.
- React `19`.
- React Native Paper, Lucide React Native, and shared theme components.
- TanStack React Query.
- Expo Audio, Location, Image Picker, Notifications, Secure Store, Sharing, and Updates.
- React Native Reanimated, Gesture Handler, and Gorhom Bottom Sheet.
- Remote Yaar API configured through `EXPO_PUBLIC_YAAR_API_URL`.

## Requirements

- Node.js and npm.
- Android Studio and an Android emulator, or a USB-connected Android device.
- Xcode and CocoaPods for iOS development on macOS.
- A reachable Yaar backend API.

## Setup

```bash
npm install
```

Create a local `.env` file and set the mobile API endpoint:

```bash
EXPO_PUBLIC_YAAR_API_URL=https://your-yaar-api.example.com
```

For Android builds, provide `google-services.json` in the project root or set `GOOGLE_SERVICES_JSON` to its path. Do not commit secrets, service-account files, or production credentials.

## Run Locally

```bash
npm run start
npm run android
npm run web
npm run lint
```

## EAS Builds and OTA Updates

The EAS profiles are defined in `eas.json`:

```bash
npx eas build --profile development --platform android
npx eas build --profile preview --platform android
npx eas build --profile production --platform android
```

Publish a JavaScript-only update to the matching channel:

```bash
npx eas update --channel preview --message "Describe the update"
```

Native changes, permissions, SDK changes, and version-code changes require a new EAS build. Test preview builds on a physical device or emulator before submitting to Google Play.

## Project Structure

```text
app/                 Expo Router screens and route layouts
components/work/     Buyer and supplier product screens
components/ui/       Shared UI, typography, motion, and tab bar
components/providers/Providers for auth, toast, and app state
constants/           Theme, typography, and Paper theme tokens
hooks/               Query and device-integration hooks
lib/api/             Authenticated API clients
lib/                 Session, workflow, location, sharing, and utilities
assets/images/       Yaar logos and app artwork
```

## Configuration Notes

- The app uses the `com.yaar.mobile` Android package and iOS bundle identifier.
- Android version code and iOS build number are maintained in `app.config.js`.
- Runtime updates are tied to the app version through Expo Updates.
- Microphone, camera, photo library, location, and notification permissions are declared through the Expo plugins in `app.config.js`.
- Keep the API URL and Firebase configuration environment-specific for development, preview, and production.

## Demo Day Video

The `demo-day-video/` folder contains the separate Remotion demo-day presentation project. It is not part of the mobile runtime.
