# Yaar ClickUp Task Cards

Organized into two folders: **Yaar Marketing** and **Yaar Product**. Sourced from this planning session + `GROWTH-STRATEGY.md`, `one-to-one.md`, `marketing.md`.

---

# FOLDER: Yaar Marketing

## M1. WhatsApp Drop Creation Bot — P0
**Why:** Highest-impact channel per growth strategy (medium effort, very high impact).
**Subtasks:**
- Setup WhatsApp Cloud API / Twilio
- Reuse existing Gemini intent extraction pipeline
- Test flow: user texts "Need plumber in Satellite, budget 300" → Drop created → Seekers notified
- Response template: "3 people near you notified. Install Yaar to track."

## M2. Web Drop Form (Zero-Install Entry) — P0
**Why:** Lowest-effort, high-impact funnel top. Shareable everywhere (WA status, IG bio, QR).
**Subtasks:**
- Design `/post` page on waitlist: What / Where / Budget / Phone
- Success screen: "X people notified. Install app to track responses."
- Coordinates with Product task P5 (needs anonymous Drop backend)

## M3. AI Voice Agent for Shop Onboarding — P1
**Why:** 200 cold calls/day for near-zero cost.
**Subtasks:**
- Evaluate Vapi / Bland.ai / Retell
- Script: "Free customer inquiries, no fees, try it?"
- Capture WhatsApp + service catalog on call
- Target: 500 shops in Ahmedabad in first 30 days

## M4. Telegram Area Groups — P1
**Why:** Education channel before app install.
**Subtasks:**
- Create "Yaar - Satellite/PN", "Yaar - SG Highway", "Yaar - Navrangpura"
- Bot auto-posts new Drops into matching group
- Seed each group with 50+ invites

## M5. Instagram Reels Content Batch — P1
**Why:** Show, don't explain — reverse bounty only makes sense in action.
**Subtasks:**
- Sunday batch: film 4 weeks at once
- 3 scripts ready in `marketing.md` (earnings proof / host problem-solution / shop B2B)
- Weekly mix: Mon earnings / Wed problem / Fri community
- Geo-tag Navrangpura, Thaltej, SG, Iscon, Vastrapur, Satellite

## M6. Society WhatsApp Outreach — P2
**Why:** Zero effort, high reach — but positioning MUST be "strangers within 5km," not neighbor-to-neighbor.
**Subtasks:**
- Write copy that avoids "neighbor favor" framing
- Target: 20 society groups in Ahmedabad
- Post awareness link only (not spam)

## M7. QR Stickers Campaign — P2
**Why:** Physical-to-digital bridge for Ahmedabad hyperlocal.
**Subtasks:**
- Print QR stickers for shops, chai tapris, society gates
- QR → Web Drop form (M2)
- Auto-rickshaw back ads: "WhatsApp 'YAAR' to [number]"

## M8. In-App Referral Engine — P1
**Why:** Compound growth via user incentive loop.
**Subtasks:**
- Seeker: refer friend who completes task → both get bonus bounty
- Shop: refer another shop → 1 week priority matching
- Host: invite friend → first Drop gets 2x visibility
- Firebase Dynamic Links or Supabase RLS backend

## M9. Reddit r/Ahmedabad Posts — P2
**Why:** Highest-intent low-effort channel.
**Subtasks:**
- 2 posts/week: seeker hook + host hook
- Problem-centric framing ("How long to find a plumber in Ahmedabad?")
- Target: 50-100 signups

## M10. Micro-Influencer Outreach — P2
**Why:** Credibility + organic reach.
**Subtasks:**
- Identify 5 Ahmedabad creators (10K-100K)
- Send free beta access
- No upfront payment — track which post actually moves needle

## M11. CSV Bulk WhatsApp Messenger — P0
**Why:** Immediate outreach to beta users (from `one-to-one.md`).
**Subtasks:**
- Python + Twilio (30 lines)
- 5 message templates (welcome, check-in, stuck-nudge, celebration, referral)
- Test with 20 beta users

## M12. Founder-Led 1:1 Onboarding Sequences — P0
**Why:** 60-80% conversion for beta per `one-to-one.md`.
**Subtasks:**
- Day 0 welcome, Day 1 check-in, Day 2 celebration, Day 3 manual call, Day 5 first-win, Day 7 referral
- All templates already in `one-to-one.md`
- Sign off as "Krishn" for first 5 messages

## M13. Onboarding Stage Tracker Dashboard — P1
**Why:** See drop-offs, nudge stuck users.
**Subtasks:**
- Google Sheets or Metabase → Supabase
- Track 8 stages: app-open → location → profile → browse → apply → match → complete → refer
- Daily refresh

## M14. Customer Discovery Calls — P0
**Why:** Validate WhatsApp-first vs app-first vs web-first before building more.
**Subtasks:**
- 1 solo service provider (electrician/plumber, no shop) — ask: do they prefer calls, WhatsApp, or app?
- 1 recent-mover persona — ask: what did they do when they needed something done and didn't know anyone?
- 30 min each, record answers

## M15. Seeder Tasks Budget (15K) — P1
**Why:** Prime the pump + generate 15+ authentic Reels.
**Subtasks:**
- Pay 30 Seekers 500 each to complete real tasks
- Film each completion
- Turn into Phase 3 ad content

## M16. Messaging Compliance Audit — P0
**Why:** "0% fees" phrase was dropped in favor of "0% commission on bounty" — needs to stay consistent everywhere.
**Subtasks:**
- Audit: app copy, push notifications, email templates, onboarding screens
- Replace "zero fees" → "0% commission on bounty"
- Remove Olio / TaskRabbit comparisons; use JustDial / Urban Company instead

---

# FOLDER: Yaar Product

## P1. Schema Migration — Anonymous Drops — P0
**Why:** Unblocks Web Drop Form (M2) and WhatsApp Bot (M1).
**Subtasks:**
- `ALTER TABLE drops ALTER COLUMN user_id DROP NOT NULL`
- Add `contact_phone TEXT`, `contact_email TEXT`, `is_anonymous BOOLEAN DEFAULT FALSE`
- CHECK constraint: at least one of (user_id, contact_phone, contact_email) is present
- Indexes on `contact_phone`, `contact_email`
- Write migration file in `supabase/migrations/`

## P2. normalize_contact Trigger — P0
**Why:** Cross-channel identity breaks if "9876543210" ≠ "+919876543210" ≠ " +91 98765 43210".
**Subtasks:**
- Strip non-digits from phone, prepend `+91` if 10 digits → E.164
- Lowercase + trim email
- BEFORE INSERT/UPDATE trigger on `drops` and `profiles`

## P3. claim_anonymous_drops() RPC — P0
**Why:** When app user signs up with same phone/email they used on web form, their old Drops migrate to their UUID.
**Subtasks:**
- SECURITY DEFINER function, takes `p_user_id UUID`
- Lookup phone/email from `auth.users`
- UPDATE drops SET user_id, clear contact fields
- Return count claimed

## P4. AuthProvider Hook — Call claim After Sign-In — P0
**Why:** Makes P3 actually fire.
**Subtasks:**
- In `AuthProvider` on first successful sign-in per device
- Call `claim_anonymous_drops(user.id)`
- Show toast if claimed > 0: "We found N earlier requests — they're now in your account"

## P5. Updated create_drop RPC — P0
**Why:** Single RPC that handles both authenticated (app) and anonymous (web/WhatsApp) paths.
**Subtasks:**
- Accept optional `user_id`, optional `contact_phone`, optional `contact_email`
- Validate: at least one identity field present
- Normalize phone/email before insert
- Return drop_id for client-side tracking

## P6. Web Drop Form `/post` — P0
**Why:** Zero-install funnel entry (pairs with M2).
**Subtasks:**
- Route in `waitlist/app/post/page.tsx`
- Fields: description, location (map picker or autocomplete), budget, phone, optional email
- POST to Supabase `create_drop` RPC
- Success page: "X Seekers notified" + QR code to install app

## P7. Tiered Dispatch Radius — P1
**Why:** Better UX than blanket 5km notification.
**Subtasks:**
- Ring 1: 0–2km, fire immediately
- Ring 2: 2–4km, fire after 5 min if not accepted
- Ring 3: 4–5km, fire after 15 min
- Auto-expand to 7km if zero matches in Ring 1
- Extend `get_nearby_users` SQL function

## P8. Location Staleness Filter — P1
**Why:** Don't notify a Seeker based on week-old location.
**Subtasks:**
- Seekers: `updated_at > NOW() - INTERVAL '2 hours'`
- Shops: use fixed `business_location`, no staleness check
- Add to `get_nearby_users` WHERE clause

## P9. WhatsApp Cloud API Integration — P1
**Why:** Backend for M1.
**Subtasks:**
- Webhook endpoint receives inbound messages
- Pipe to Gemini intent extractor (reuse existing pipeline)
- Call `create_drop` with extracted fields + sender phone as `contact_phone`
- Send confirmation reply with deep link

## P10. Referral Link Generator — P1
**Why:** Backend for M8.
**Subtasks:**
- Unique slug per user in `profiles.referral_code`
- Attribution: `profiles.referred_by UUID`
- Bonus payout on referred user's first completed task
- Firebase Dynamic Links for cross-platform

## P11. Action-Based Reminder System — P2
**Why:** Retention without being pushy (from `one-to-one.md`).
**Subtasks:**
- Supabase `pg_cron` job every 15 min
- Triggers: Drop posted but 0 offers in 2h → nudge Host / Seeker inactive 3d → nudge
- 1 message/day max per user
- Use expo-push + WhatsApp fallback

## P12. Monetization-Ready Schema — P2
**Why:** Prevent rework when Phase 2 monetization kicks in at 6 months.
**Subtasks:**
- Add `drops.convenience_fee INT`, `drops.is_priority BOOLEAN`
- Add `shops.subscription_tier TEXT`, `shops.subscription_expires_at`
- Keep bounty column untouched — never deduct from it
- Migration stays idle until Phase 2

## P13. SMS Fallback Notifications — P2
**Why:** Users inactive 3+ days don't check app/push.
**Subtasks:**
- Twilio SMS integration
- Trigger: high-value Drop (bounty > 500) OR user inactive 3d
- Opt-out flag in profile

## P14. Weekly Email Digest — P2
**Why:** "Drops you missed near you" — re-engagement.
**Subtasks:**
- Sunday cron → per-user email
- Top 5 Drops within 5km from past 7 days
- Unsubscribe link

## P15. Rate Limiting on Anonymous Drops — P1
**Why:** Web form has no auth — spam vector.
**Subtasks:**
- IP + phone-based rate limit (3 Drops / hour / phone)
- reCAPTCHA on web form
- Flag suspicious patterns for manual review

---

# Priority Summary

**P0 this week (blockers):** M1, M2, M11, M12, M14, M16, P1, P2, P3, P4, P5, P6
**P1 next 2 weeks:** M3, M4, M5, M8, M13, M15, P7, P8, P9, P10, P15
**P2 Month 2+:** M6, M7, M9, M10, P11, P12, P13, P14
