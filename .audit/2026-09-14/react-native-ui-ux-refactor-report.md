# Yaar React Native UI/UX Improvement and Refactor Report

Date: 2026-09-14  
Role: Senior product design and React Native architecture review  
Scope: Buyer and shared UI architecture, with supplier parity recommendations  
Primary evidence: Logged-in Android audit at 1080 x 2400 px, 420 dpi, font scale 1.0

## Executive decision

Yaar does **not** need another visual redesign or a new UI framework. The app already has a credible product language: restrained cards, clear work states, strong icon consistency, six screen-template concepts, React Query for data state, and Reanimated for motion.

The next step is a focused **UI systems refactor**:

1. Fix accessibility and density defects visible in the current build.
2. Turn the existing theme into semantic design tokens.
3. Replace screen-owned controls with a small set of reusable primitives.
4. Make chat, keyboard, sheets, loading, and list behavior consistent.
5. Migrate buyer and supplier flows onto the same workflow components.

Recommended outcome: preserve the current product direction while making it easier to change, smoother on Android, more accessible, and less visually inconsistent.

## Current product health

### What is working

- The brand mark is consistently visible and recognizable.
- Navigation is predictable: Desk, work list, Activity, Account.
- Workflow colors are useful and not dependent on a single hue.
- The chat-first request experience is more natural than a multi-page form.
- Request review explains what the system understood before supplier matching.
- Core tap targets are generally at least 44dp.
- Reanimated motion respects the system Reduce Motion setting.
- React Query optimistic cache updates improve perceived response time.
- Expo Router preserves route-level deep links while shared templates reduce conceptual screen count.

### What is holding the experience back

- White text on the primary orange is 3.48:1 and fails WCAG AA for normal text.
- Screen density changes between tabs: headers range from 72-84dp and rows from 52-82dp.
- The media tray is expanded before the user requests media actions.
- Request review repeats an edit icon on every field and creates long scrolling.
- The same work item exposes several competing status labels.
- Account identity falls back to a blank avatar instead of an initial or logo.
- Full Android keyboard motion is managed by several different `KeyboardAvoidingView` implementations.
- The visual system exists, but most screens bypass it with inline styles.

## Codebase evidence

| Signal | Current state | Design consequence |
|---|---:|---|
| TSX files | 42 | Manageable product size; no framework rewrite needed. |
| User-facing route files | 20 | Routes are valid, but should render shared workflow compositions. |
| Inline style blocks | 288 | Spacing, typography, and states drift between screens. |
| `StyleSheet.create` references | 6 | Most visual decisions are not reusable or discoverable. |
| `TouchableOpacity` references | 59 | Press behavior, disabled states, haptics, and accessibility vary. |
| `MotionPressable` references | 36 | A motion primitive exists but adoption is incomplete. |
| `ScrollView` instances | 15 | Several data-heavy surfaces are not virtualized. |
| `FlatList` instances | 3 | List behavior is inconsistent across work queues. |
| UI test files | 0 | Keyboard, accessibility, and workflow regressions are easy to reintroduce. |
| Buyer request detail | 460 lines | UI state, workflow logic, modal logic, and rendering are coupled. |
| Supplier lead detail | 295 lines | Similar workflow concepts are implemented separately. |
| Chat UI | 306 lines | Good shared base, but too many unrelated concerns in one module. |
| Authentication screen | 317 lines | Verification state and visual composition should be separated. |

The six-template layer is a good direction, but adoption is partial. Launch, onboarding, auth, inbox, account, and request creation use templates; buyer home, requests, supplier home, notifications, profile, support, and both detail flows still compose their own screen shells.

## Product experience improvements

### 1. Make chat the primary request surface

- Start with assistant prompt, suggestion chips, and composer.
- Keep attachment, camera, voice, and location behind the attachment action.
- Show location as a required contextual chip once missing, not as a permanently expanded tool tray.
- Stream assistant progress through one compact activity row instead of changing entire layouts.
- Auto-scroll the latest message above the keyboard after focus and assistant responses.
- Preserve user-entered text and attachments across accidental navigation.

### 2. Compress work surfaces

- Reduce the home live-work card padding from 18dp to 16dp.
- Reduce activity rows from 82dp to 72dp.
- Reduce recent-work rows from 74-76dp to 68-72dp.
- Standardize specification and choice rows at 48dp minimum.
- Keep settings rows at 64dp because they include title and supporting copy.
- Standardize standard headers at 76dp and chat headers at 72dp.

### 3. Simplify lifecycle language

Every work item should expose exactly:

- One **status**: Team review, Matching, Quotes ready, Confirmed, Closed.
- One **next action**: Complete details, Find suppliers, Compare quotes, Contact supplier.
- One optional **system message** explaining what changed.

Remove simultaneous combinations such as `Request ready`, `Ready to send`, `Request sent`, and `Yaar team review` on the same screen.

### 4. Improve request review

- Use a compact key/value summary with 48dp rows.
- Add one Edit button in the panel header; entering edit mode reveals row controls.
- Group related values where comprehension is preserved: `M8 x 20mm`, `MS / zinc`, `Grade 4.6`.
- Keep the primary action sticky, but reduce the dock's vertical padding from 10dp to 8dp.
- Confirm edits inline and update only the changed value.

### 5. Improve account hierarchy

- Reuse the initial avatar fallback from the Desk header.
- Place business identity and buyer/supplier role in one compact profile header.
- Separate Privacy, Support, and app version from account destruction.
- Create a dedicated Danger zone with 32dp separation above Delete account.
- Keep Sign out separate from Delete account and avoid equal visual weight.

### 6. Create buyer/supplier parity

- Use the same `WorkHeader`, `WorkCard`, `StatusBadge`, `ActivityRow`, `SpecSummary`, and `StickyActionDock` components.
- Allow role-specific copy and actions through props rather than separate visual implementations.
- Preserve supplier-specific pricing and availability controls as domain components, not screen-local layouts.

## Target UI architecture

```text
components/
  primitives/
    AppText.tsx
    AppPressable.tsx
    AppButton.tsx
    IconButton.tsx
    AppInput.tsx
    AppChip.tsx
    Divider.tsx
  layout/
    ScreenShell.tsx
    ScreenHeader.tsx
    Section.tsx
    StickyActionDock.tsx
    KeyboardScreen.tsx
  feedback/
    LoadingSkeleton.tsx
    InlineStatus.tsx
    EmptyState.tsx
    ErrorState.tsx
    Toast.tsx
  work/
    WorkCard.tsx
    WorkQueue.tsx
    StatusBadge.tsx
    WorkflowTimeline.tsx
    SpecSummary.tsx
    QuoteCard.tsx
  chat/
    ChatMessage.tsx
    ChatComposer.tsx
    PromptSuggestions.tsx
    AttachmentSheet.tsx
    AssistantActivity.tsx
features/
  buyer-request/
  supplier-lead/
  account/
  notifications/
```

Routes should fetch route parameters and select a feature composition. They should not own typography, spacing, modal layout, or press feedback.

## Design token refactor

Keep `Theme.ts`, but add semantic layers instead of introducing a styling framework.

```ts
layout.pageInset = 20
layout.conversationInset = 16
layout.headerStandard = 76
layout.headerConversation = 72
layout.tabBar = 64

control.heightSm = 40
control.heightMd = 48
control.heightLg = 52
control.iconButton = 44

list.rowCompact = 56
list.rowStandard = 72
list.rowSettings = 64

motion.instant = 90
motion.fast = 170
motion.standard = 220
```

Add semantic colors:

- `actionPrimary`: a darker orange that supports white text at 4.5:1.
- `brandOrange`: keep `#F4511E` for the logo, icons, outlines, and large decorative marks.
- `textMetadata`: use the current muted color for meaningful timestamps and IDs.
- `textDecorative`: reserve dim text for nonessential labels.

## Component refactor priorities

### P0 primitives

1. `AppText`: variants for display, title, body, label, metadata; controlled scaling and line height.
2. `AppPressable`: shared press scale, disabled state, hit slop, accessibility role, optional haptic.
3. `AppButton`: primary, secondary, danger, ghost; one loading and disabled implementation.
4. `IconButton`: 44dp target with tooltip/accessibility label requirements.
5. `ScreenHeader`: standard and conversation variants.

### P1 workflow components

1. `WorkCard` and `WorkRow` for buyer requests and supplier leads.
2. `WorkflowStatus` mapping one state to badge, color, message, and next action.
3. `SpecSummary` with view/edit modes.
4. `StickyActionDock` with safe-area and keyboard awareness.
5. `ActivityRow` shared by notification and timeline surfaces.

### P1 chat components

1. Split `ChatUI.tsx` into message, composer, suggestions, activity, and dock files.
2. Keep conversation state outside visual components.
3. Move media actions into an attachment sheet.
4. Animate opacity and translation only; avoid layout animation during keyboard movement.

### P2 screen migration

Migrate in this order:

1. New request and buyer request review.
2. Supplier lead and quote flow.
3. Buyer and supplier home queues.
4. Requests, leads, and Activity lists.
5. Account, notifications, profile, and support.
6. Onboarding and authentication.

## Library decisions

### Keep and standardize

| Library | Decision | UI/UX role |
|---|---|---|
| Expo Router | Keep | Route composition, deep links, modal routes. |
| React Native Reanimated | Keep | Press feedback, message entry, tab and sheet motion. |
| Gesture Handler | Keep | Gestures and bottom-sheet compatibility. |
| React Native Screens | Keep | Native navigation performance. |
| Safe Area Context | Keep | Consistent edge-to-edge layout. |
| Expo Image | Keep | Logo, product photos, caching, transitions. |
| Lucide React Native | Keep | One coherent icon family. |
| React Query | Keep | Loading, optimistic state, and background refresh. |
| React Native Paper | Keep behind wrappers | Useful controls, but screens should not import Paper directly. |

### Add now

#### `react-native-keyboard-controller`

Use it for the chat composer, profile forms, support replies, and auth. Expo recommends it for advanced cross-platform keyboard behavior and notes that it provides more consistent native-feeling behavior than the built-in APIs. Replace the scattered `KeyboardAvoidingView` configurations with one `KeyboardScreen` abstraction. Official reference: [Expo keyboard handling](https://docs.expo.dev/guides/keyboard-handling/).

#### `@gorhom/bottom-sheet`

Use it for attachment actions, edit-spec controls, quote editing, and compact contextual menus. The current app already has its required foundations: Reanimated and Gesture Handler. Version 5 supports dynamic sizing and interactive keyboard behavior. Official references: [Bottom Sheet v5 props](https://gorhom.dev/react-native-bottom-sheet/props) and [keyboard handling](https://gorhom.dev/react-native-bottom-sheet/keyboard-handling).

### Add as development tooling

- `@testing-library/react-native` for component behavior and accessibility labels.
- `jest-expo` for Expo-compatible unit and interaction tests.
- Maestro flows outside the runtime bundle for login, create request, keyboard visibility, edit specification, submit quote, and sign out.

### Add only when evidence justifies it

#### `@shopify/flash-list`

Do not add it merely to replace three small lists. Add it when Requests, Leads, or Activity regularly exceed approximately 100 complex rows or performance traces show dropped frames. FlashList 2 targets React Native's new architecture and is supported in Expo development builds. Official reference: [FlashList documentation](https://shopify.github.io/flash-list/docs/).

### Do not add now

- NativeWind, Tamagui, or another styling system: the current theme can become a strong design system without migration churn.
- Redux or Zustand: React Query plus local feature state is sufficient for the current workflows.
- Skia, Rive, Lottie, or custom shader effects: they do not solve the observed UX issues.
- A second icon library: Lucide already covers the interface.
- A second component kit: wrap Paper or gradually replace it; do not run two public design systems.

## Motion specification

| Interaction | Duration | Behavior |
|---|---:|---|
| Press down | 80-100ms | Scale to 0.98; no bounce on dense rows. |
| Press release | 160-220ms | Spring to 1; haptic only for meaningful selection. |
| Tab state | 150-180ms | Color + 1dp translation; preserve current behavior. |
| Message entry | 180-220ms | Fade + 6-8dp vertical movement. |
| Sheet open | 240-300ms | Native spring, interactive dismissal. |
| Status update | 160-200ms | Crossfade changed region only. |
| Skeleton exit | 150-180ms | Crossfade into stable layout. |

Rules:

- Never animate scroll container height while the keyboard is moving.
- Never replay all message animations after cache refresh.
- Respect Reduce Motion globally.
- Use one shared easing/spring configuration.
- Avoid haptic feedback on ordinary navigation taps.

## Accessibility requirements

1. Darken text-bearing orange buttons to at least 4.5:1 against white.
2. Use `text.muted`, not `text.dim`, for timestamps, IDs, and instructions.
3. Preserve 44dp minimum interactive targets and add hit slop where icons are visually smaller.
4. Make status announcements readable as one phrase: `Team review. View review status.`
5. Add selected state to filters, urgency choices, and multi-select options.
6. Confirm message sending, uploads, quote submission, and saved edits through accessible live regions.
7. Test at font scales 1.0, 1.3, and 1.6.
8. Test TalkBack reading order on request review and sticky actions.
9. Ensure content never hides behind the bottom tab bar, keyboard, or gesture inset.

## Refactor roadmap

### Phase 0: Release blockers, 1-2 days

- Fix primary button contrast.
- Fix blank avatar fallback.
- Standardize meaningful metadata color.
- Verify composer and sticky docks on physical Android.
- Add screenshot baselines for eight audited states.

### Phase 1: Foundations, 3-5 days

- Add semantic tokens and motion constants.
- Build P0 primitives.
- Move every screen shell to the six template families.
- Hide Paper and raw touchables behind wrappers.
- Add keyboard controller and bottom-sheet infrastructure.

### Phase 2: Core workflows, 5-8 days

- Refactor new-request chat and attachment sheet.
- Split buyer request detail into feature components.
- Reuse workflow components in supplier lead and quote flow.
- Normalize statuses and next-action copy.

### Phase 3: Workspaces, 4-6 days

- Refactor buyer and supplier dashboards.
- Standardize Requests, Leads, and Activity lists.
- Compact Account and add a Danger zone.
- Replace data-backed `ScrollView.map` surfaces with virtualized lists where required.

### Phase 4: Verification, 2-4 days

- Add interaction and accessibility tests.
- Run Android and iOS keyboard/device matrix.
- Test low-end Android performance and Reduce Motion.
- Confirm OTA-safe JavaScript changes versus native-build-required dependency changes.

Estimated total: **15-25 focused engineering days**, depending on supplier-flow parity and automated test depth. This should be delivered incrementally, not as a long-lived rewrite branch.

## Success measures

- Create-request composer remains visible in 100% of keyboard states tested.
- First useful action is visible without scrolling on standard Android and iPhone viewports.
- No normal text falls below 4.5:1 contrast.
- All interactive targets are at least 44dp.
- Requests, Leads, and Activity hold 55-60fps on a low-end Android test device.
- A status change updates only the affected work item, without full-screen loading.
- Buyer and supplier equivalents use the same primitive and workflow components.
- New screens use no unapproved spacing, colors, or direct touchable implementations.

## Definition of done

- Semantic tokens and component contracts are documented in code.
- The six template families cover every route.
- Screens import primitives and feature components, not Paper controls directly.
- New request, request review, supplier quote, activity, and account pass visual regression checks.
- Keyboard, TalkBack, large-text, Reduce Motion, and safe-area behavior are verified on devices.
- Native library additions are shipped through a new development/store build before OTA-only updates resume.

## Recommendation

Start with Phase 0 and the chat/request-review slice of Phase 1. It fixes the most visible user pain while creating the primitives needed for the rest of the app. Avoid redesigning all screens simultaneously; migrate one complete workflow at a time and keep the app shippable after each slice.
