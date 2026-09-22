# Yaar Mobile UI/UX Audit

Date: 2026-09-14  
Device: Android emulator, 1080 x 2400 px, 420 dpi, font scale 1.0  
Scope: Logged-in buyer workflow, visual spacing, interaction clarity, and screenshot-visible accessibility.

## Overall verdict

The redesign is coherent and much more product-like than a generic form flow. Navigation, typography, icon style, restrained radii, and status colors are consistent. The main problem is not visual quality; it is density calibration. The home priority card and request review rows are too tall, while the Activity list and account rows use a different rhythm. The chat composer is now visible when focused, but the optional media tray occupies too much of the first viewport.

Health: **Good foundation, needs one spacing and accessibility pass before release.**

## Captured flow

1. **Desk / home - Good with density issues.** Clear task entry and useful live status. The priority card consumes about 31% of usable height, delaying recent activity.
2. **Requests - Good.** Filters, search, status, and next action are easy to scan. Horizontal filter overflow hides the Closed state and gives no visible continuation cue.
3. **Activity - Good but sparse.** Strong hierarchy and readable rows. Rows are taller than their content requires and timestamps are low contrast.
4. **Account - Needs polish.** Clear grouping, but the avatar appears blank, the page is visually long, and destructive actions sit too close to routine settings.
5. **New request chat - Needs density reduction.** Strong chat-first direction and useful prompts. Media controls dominate the bottom half before the user asks for them.
6. **Focused composer - Partially verified.** Composer remains visible and usable. Emulator exposed a floating IME toolbar rather than a full keyboard, so full Gboard resize behavior still needs a real-device check.
7. **Request review - Good structure, too tall.** Summary, extracted specs, and sticky action are clear. Spec rows create excessive scrolling.
8. **Edit specification sheet - Good action clarity, oversized.** Value and save action are obvious, but the sheet uses more height than a one-field edit needs.

## Evidence

![01 Desk](01-current.png)
![02 Requests](02-requests.png)
![03 Activity](03-activity.png)
![04 Account](04-account.png)
![05 New request](05-new-request.png)
![06 Focused composer](09-software-keyboard.png)
![07 Request review](07-request-detail.png)
![08 Edit specification](08-edit-spec.png)

## Highest-impact findings

### P0 - Primary orange fails text contrast

White on `#F4511E` is **3.48:1**. This is below WCAG AA's 4.5:1 requirement for normal text. It affects New, View review status, Find suppliers, Save change, and enabled Send actions. Keep orange for fills and icons, but use a darker orange for text-bearing buttons, approximately `#C9340D` or darker. Current muted text `#69736E` on white is 4.91:1 and is acceptable; dim text `#8A918D` is 3.22:1 and should only be used for nonessential large text or decoration.

### P1 - Core screens do not share one vertical rhythm

Workspace pages use 20dp outer padding, chat and request detail use 16dp, headers vary from 72 to 84dp, list rows vary from 62 to 82dp, and spec rows render near 136px (about 52dp) before content wrapping. These values are individually reasonable, but their combinations make transitions feel like the UI changes scale between tabs.

### P1 - New-request media tray is permanently expanded

The tray uses 12dp outer margin and padding, four equal media cells, then a priority row. On the captured device this consumes roughly 390px before the composer. Collapse it behind the attachment button by default. Open it as an anchored bottom sheet or inline expansion only after the user taps attachment. Keep Location as a contextual chip above the composer because it is required for matching.

### P1 - Request review is over-scrolled

Eight specification rows are visible but the final fields continue below the fold. Use 44-48dp rows, group dimensions on one line where safe, and move edit affordance to a single Edit mode in the panel header. Repeating a pencil on every row adds visual noise and shrinks the value column.

### P1 - Account identity is incomplete

The large circular avatar is blank while the smaller home avatar shows an initial. Reuse the initial or logo fallback. Place Delete account in a separated Danger zone section and add at least 32dp space above it so it cannot be mistaken for a routine setting.

### P2 - Filter navigation hides one state

Requests has five filters in a horizontal scroller, but only four are visible at once. Add a subtle edge fade or shorten labels to `Action`, `Waiting`, `Quotes`, `Done`, `Closed`. Preserve the selected state and announce counts to screen readers.

### P2 - Mixed copy and brand voice

`Yaar team review`, `Request ready`, `Ready to send`, and `Request sent` appear simultaneously for the same item. Reduce to one lifecycle label plus one next action. Recommended: status `Team review`, next action `View review`; status `Ready`, next action `Find suppliers`.

## Spacing specification

All values below are density-independent pixels (dp).

| Component family | Current | Recommended | Reason |
|---|---:|---:|---|
| Workspace page inset | 20 | 20 | Keep as the main app grid. |
| Conversation/detail inset | 16 | 16 | Keep for wider message content. |
| Buyer header | 84 min, 20 H, 12 V, gap 12 | 76 min, 20 H, 10 V, gap 12 | Reclaims height without reducing touch targets. |
| Standard page header | 82 min, 20 H, 12/14 V | 76 min, 20 H, 10/12 V | Match buyer header rhythm. |
| Chat header | 72 min, 12 H, 10 V | 72 min, 16 H, 10 V | Align message content and header copy. |
| Bottom tab bar | 66 + safe area, 8 H | 64 + safe area, 8 H | Current is good; slightly reduce empty vertical space. |
| Tab target | 58 high | 56-58 high | Keep above 44dp accessibility minimum. |
| Section title | 10 bottom, gap 12 | 12 bottom, gap 12 | Better separation from lists. |
| Surface/card | 16 padding, radius 8 | 16 padding, radius 8 | Keep. |
| Home hero row | 18 bottom | 16 bottom | Fits 4dp grid. |
| New button | 46 min, 14 H, gap 7 | 48 min, 16 H, gap 8 | Better touch target and token consistency. |
| Metric strip | 62 min, 12 H, 18 bottom | 60 min, 12 H, 16 bottom | Compact but readable. |
| Live request card | 18 padding, 24 bottom | 16 padding, 20 bottom | Reduces dashboard dominance. |
| Live request CTA | 52 min, 16 H, 14 top | 48 min, 16 H, 12 top | Keeps hierarchy without oversized action. |
| Recent request row | 74 min, gap 12 | 68 min, gap 12 | Faster scanning. |
| Segmented filters | 44 min, gap 8, 20 H | 44 min, gap 8, 20 H | Keep; add overflow cue. |
| Search field | 46 high | 48 high | Standardize touch and input height. |
| Request card content | 16 padding, 10 bottom | 16 padding, 12 bottom | Use the 4dp rhythm. |
| Activity row | 82 min, 13 V, gap 12 | 72 min, 12 V, gap 12 | Current content does not require 82dp. |
| Account row | 62 min, gap 12 | 64 min, gap 12 | Keep generous settings targets. |
| Account section gap | 26 | 24 | Align to spacing tokens. |
| Chat message area | 16 H, 18 top, 8 bottom | 16 H, 16 top, 8 bottom | Align to 4dp grid. |
| Chat bubble | 14 H, 12 V, 14 bottom | 14 H, 10 V, 12 bottom | Reduce conversation height. |
| Prompt chips | 48 min, 11 H, 9 V, gap 8 | 48 min, 12 H, 10 V, gap 8 | Keep targets; normalize padding. |
| Media tray | 12 margin, 12 padding | Collapsed by default; sheet 16 padding | Restores chat-first priority. |
| Media action | 8 V, gap 5 | 10 V, gap 6 | Stable 48dp+ target. |
| Priority row | 42 min, 10 top | 48 min, 12 top | Stronger touch target. |
| Composer | 12 H, 10 V, gap 8 | 12 H, 8 V, gap 8 | More content height while retaining comfort. |
| Composer buttons | 44 square | 44-48 square | Keep. |
| Composer field | 44 min, 104 max, 14 H | 48 min, 96 max, 16 H | Better first-line centering and less growth. |
| Review content | 16 H, 18 top, 28 bottom | 16 H, 16 top, 24 bottom | Align to grid. |
| Review panel header | 46 min, 14 H | 48 min, 16 H | Standardize. |
| Specification row | 52 min, 14 H, gap 10 | 48 min, 16 H, gap 12 | Denser and cleaner. |
| Choice row | 52 min, 14 H, gap 11 | 48 min, 16 H, gap 12 | Match specification rows. |
| Sticky review dock | 12 H, 10 V, gap 10 | 12 H, 8 V, gap 8 | Reduce bottom obstruction. |
| Edit sheet | 18 padding, 28 bottom | 20 H, 20 top, safe+16 bottom | Better balance and safe-area handling. |

## Interaction and motion notes

- Tab selection motion is restrained and appropriate at 170ms. Keep it.
- Message entry transitions should stay within 180-240ms and avoid animating layout height while the keyboard moves.
- Do not animate the entire request review panel after each field edit. Update only the changed value and show a short saved confirmation.
- Preserve immediate cache updates; they materially improve perceived speed.
- The composer should auto-scroll the latest assistant message above the keyboard after focus and after every new response.

## Accessibility risks

- Fix orange button contrast before release.
- Several `dim` timestamps and metadata labels are below 4.5:1. Use `muted` for meaningful timestamps and IDs.
- Touch targets observed in the UI hierarchy are generally above 44dp; small status chips should remain noninteractive unless expanded to 44dp.
- Add explicit accessibility labels to status + next-action combinations so repeated cards do not read as several disconnected labels.
- Verify logical screen-reader order in the request review: header, request summary, assistant explanation, specifications, sticky action.
- Test Reduce Motion on a physical Android device; screenshots cannot prove animation compliance.

## Evidence limits

- This run audited the logged-in buyer role only. Supplier screens were not reachable without changing account state.
- The emulator used a floating keyboard toolbar even when software IME display was enabled, so the full keyboard resize path remains a physical-device verification item.
- Contrast values were calculated from source theme colors. Screen captures alone cannot verify dynamic text scaling, TalkBack announcements, or 60fps motion.
