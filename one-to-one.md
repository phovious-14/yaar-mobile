# Yaar One-to-One Onboarding Strategy

**Status**: Pre-Launch / Beta Phase  
**Approach**: Founder-led, automated, no upfront pay  
**Timeline**: Ready for Phase 2 soft launch  
**Owner**: Solo Founder (Krishn)

---

## 🎯 Overview

One-to-one onboarding is critical for Yaar because we have **3 different user types** (Seekers, Hosts, Shops) with different value propositions. Personal automation ensures high conversion rates (60-80%) for early beta users without requiring payments.

**Core Strategy**: Founder-led WhatsApp/Telegram sequences + lightweight automation tools to track & nudge users through their first action.

---

## 📋 Top 5 Marketing Ideas (From Library)

1. **Founder-Led Sales (#47)** ← Your primary tactic
   - Direct personal outreach via WhatsApp/Telegram
   - Personal touch = highest conversion (60-80% for beta)

2. **Onboarding Sequences (#46)**
   - Automated follow-ups based on user action
   - Drip reminders without being pushy

3. **In-App Guided Tours (#91)**
   - First-time user flows (highlight map, show first task, celebrate first action)
   - Automate the "aha moment"

4. **Community Engagement (#35, #44)**
   - Telegram group as extended onboarding
   - Social proof speeds adoption

5. **Referral Loops (#93)**
   - Each user invites 2-3 friends → compound growth
   - Incentivized but not paid upfront

---

## 🛠️ Automation Tools to Build (Minimal Code)

### **1. WhatsApp/Telegram Bot for Onboarding Sequences** 🔴 CRITICAL

**What it does:**
- User signs up → Bot auto-sends welcome message
- Based on user type (Seeker/Host/Shop), sends personalized first steps
- Tracks user actions in app → sends contextual reminders
- Examples:
  - Seeker signed up → "Your first task is waiting 🗺️. Browse tasks in Navrangpura area"
  - Host posted Drop → "3 Seekers are interested! Review offers in 2 mins"
  - Shop idle 24h → "You got a lead! New Drop for plumbing services"

**Tech Stack** (choose one):
- **No-code**: Zapier + Telegram/WhatsApp Business API (fastest, free tier works)
- **Low-code**: Python + `python-telegram-bot` library (5 KB of code)
- **Hybrid**: Use Supabase webhooks → trigger Lambda → send message

**Build Time**: 2-3 hours
**Expected Impact**: 40-50% higher completion of first action
**Cost**: Free tier (covers 100 users)

---

### **2. CSV Bulk Messaging Tool** 🔴 CRITICAL

**What it does:**
- Upload CSV of phone numbers → Send personalized WhatsApp messages
- Template variables: `{name}`, `{referral_link}`, `{task_count}`
- Example: "Hey {name}, 3 gigs available in your area. Join: {link}"

**Tech Stack**:
- Python script (30 lines) + Twilio API or WhatsApp Business API
- OR: Use Zapier's bulk email + WhatsApp connector

**Build Time**: 1 hour
**Use Case**: Send personalized waitlist → onboarding messages to 100 beta users at once
**Cost**: Free (Twilio free tier)

---

### **3. Onboarding Stage Tracker (Mini Dashboard)** 🟡 HIGH

**What it does:**
- Track where each user is in onboarding funnel:
  - Signed up (Day 0)
  - Completed profile (Day 1)
  - Browsed tasks (Day 2)
  - First action taken (Day 3)
  - First task/booking (Day 5)
- Shows you who's stuck and needs a nudge
- Identify drop-offs at each stage

**Tech Stack**:
- Google Sheets + Supabase + simple query
- OR: Metabase dashboard (free, queries your Supabase DB)

**Build Time**: 1 hour
**Use Case**: Identify drop-offs, trigger manual follow-ups
**Cost**: Free

---

### **4. Referral Link Generator** 🟡 HIGH

**What it does:**
- User completes first task → Generate unique referral link
- Reward: "Invite 2 friends → Get ₹100 bonus"
- Auto-track who referred whom
- Incentivize without upfront payment

**Tech Stack**:
- Supabase RLS + simple URL slug system
- Firebase Dynamic Links (pre-built, free)

**Build Time**: 1 hour
**Expected Impact**: 30-40% of new signups from referrals
**Cost**: Free

---

### **5. Action-Based Reminder System** 🟢 MEDIUM

**What it does:**
- User signed up but didn't browse tasks within 1h → "Hey! 5 tasks waiting in your neighborhood"
- User posted Drop but no offers in 2h → "Try lowering bounty or adjusting description"
- User idle 3 days → "Miss you! New high-paying gigs posted"
- Completely automated based on user behavior

**Tech Stack**:
- Supabase cron jobs (PostgreSQL pg_cron)
- OR: Simple Node.js script running on your laptop/server
- OR: Zapier with conditional logic

**Build Time**: 3 hours
**Expected Impact**: 50% increase in follow-through
**Cost**: Free

---

## 📊 Build Priority (Do This Order)

| Tool | Priority | Build Time | Impact | Start | Status |
|---|---|---|---|---|---|
| **WhatsApp Bot (Template Sequences)** | 🔴 CRITICAL | 2-3 hrs | 40-50% conversion boost | Today | Pending |
| **CSV Bulk Messenger** | 🔴 CRITICAL | 1 hr | Immediate outreach to beta | Today | Pending |
| **Onboarding Stage Tracker** | 🟡 HIGH | 1 hr | Visibility + manual nudges | Tomorrow | Pending |
| **Referral Link Generator** | 🟡 HIGH | 1 hr | Viral loop activation | Tomorrow | Pending |
| **Action-Based Reminders** | 🟢 MEDIUM | 3 hrs | Long-term retention | Week 2 | Pending |

**Total Build Time**: ~8 hours over 2 weeks

---

## 🎬 One-to-One Onboarding Flow (Copy-Paste Ready)

### **Day 0: Welcome Sequence**

**Message 1** (Immediate, via WhatsApp/Telegram):
```
Hey {name}! 🚀

Welcome to Yaar! I'm Krishn, founder.

You're now in Ahmedabad's reverse bounty marketplace.
Here's your first task:

📍 Open the app → Enable location
👀 Browse 5 tasks in your area
🎯 Apply to 1 task TODAY

You can earn ₹500+ in your first hour.

Questions? Reply here. I'm checking messages constantly.

- Krishn
```

**Why this works**: Personal (from founder), low friction (3 simple steps), urgency (TODAY), specific (₹500+)

---

### **Day 1: Action Check**

**Auto-Trigger** (if user didn't browse tasks):
```
Hey {name}! Quick check-in 👋

Noticed you haven't seen the tasks yet. Here's why Yaar is different:

✅ Real money (₹500-2000/task)
✅ Instant payouts (no waiting)
✅ Zero fees (you keep 100%)

Top tasks right now in {neighborhood}:
- Delivery items (₹300)
- Help moving (₹1500)
- Social media help (₹400)

Pick any task → Apply → Earn today.

Let me know if you're stuck!
```

---

### **Day 2: First Action Celebration**

**Auto-Trigger** (if user applied to task):
```
YES! 🎉 {name}, you just applied!

You're now competing with {other_applicants} others.

Tips to win:
→ Respond fast (within 5 mins)
→ Be specific (your experience)
→ Offer timeline (when can you do it?)

Check your notifications. Host might message you soon!

You got this! 💪
```

---

### **Day 3: If Stuck (Manual Intervention)**

**Manual Check** (you personally reach out if no progress):
```
Hey {name}, how's it going?

I noticed you haven't gotten a booking yet.

A few things that help:
1. Apply to 3-5 tasks (increase odds)
2. Complete profile fully (adds trust)
3. Read task descriptions carefully (custom message for each)

Want me to help you find a good first task? 
Reply here or I can jump on a quick 5-min call.

- Krishn
```

---

### **Day 5: First Win Celebration**

**Auto-Trigger** (if user completed first task):
```
🚀 {name}, you just EARNED ₹{amount}!

That's ₹{amount_per_hour}/hour in your spare time.

You just joined {total_users} Yaar Seekers making real money locally.

Next level: Refer 2 friends → Get ₹100 bonus
{referral_link}

Keep going! More tasks coming 👇
```

---

### **Day 7: Referral Loop Activation**

**Auto-Trigger** (if user completed first task):
```
Hey {name}! 🎁

Your friends are missing out on what you just discovered.

Share your link → Each friend who joins = ₹100 for you

{referral_link}

Copy & paste in Telegram, WhatsApp, Instagram. Takes 10 seconds. Real money. 🚀
```

---

## 📊 Onboarding Metrics to Track

Track these **daily** in your Onboarding Stage Tracker. This shows you what's working and where users are dropping off.

| Metric | Target | Day | Action If Missed | What It Means |
|---|---|---|---|---|
| **App Opened** | 80%+ | Day 0 | Message didn't resonate | Message optimization needed |
| **Location Enabled** | 75%+ | Day 0-1 | Clearer permission request | Core feature understanding |
| **Profile Completed** | 70%+ | Day 1 | Simplify profile form | Low friction onboarding |
| **Browsed Tasks** | 60%+ | Day 1 | Highlight tasks in welcome | Product working as intended |
| **First Apply** | 40%+ | Day 2 | Manual coaching calls | Value proposition understood |
| **First Accept/Match** | 25%+ | Day 3-4 | Encourage more applications | Market matching working |
| **First Completion** | 15%+ | Day 5 | Celebrate win, ask for feedback | Retention signal + product validation |
| **Referral Invite** | 30%+ of completers | Day 7 | Remind about referral bonus | Network effect activated |

### **Dashboard Setup**
Create a simple Google Sheets or Metabase dashboard showing:
- Total users at each stage
- Drop-off rate between stages (%)
- Cohort analysis (daily: which day's signups convert best?)

---

## 🎯 User Type-Specific Onboarding

### **Seeker Onboarding** (Primary - 70% of effort)

**Goal**: Complete first task within 5 days  
**Key Messages**:
- Earnings proof (₹500+ possible)
- Speed (get paid instantly)
- Control (pick your own tasks)

**Milestones**:
1. App open + location enabled
2. Browse 5 tasks
3. Apply to 1 task
4. Respond to Host inquiry
5. Complete task → earn

**Nudge Triggers**:
- Stuck at step 2? → Send top 3 local tasks
- Stuck at step 3? → Show success stories of similar users
- Stuck at step 4? → Coach on how to respond (speed, specificity)

---

### **Host Onboarding** (Secondary - 20% of effort)

**Goal**: Post first Drop and get 3+ offers within 3 days  
**Key Messages**:
- Speed (get offers in minutes)
- Quality (AI filters irrelevant offers)
- Cost savings (vs TaskRabbit)

**Milestones**:
1. Describe your problem/need
2. Set bounty amount
3. AI classifies and pushes to Seekers
4. Review offers (compare candidates)
5. Accept Seeker + task starts

**Nudge Triggers**:
- Didn't get offers in 2h? → Suggest lowering bounty
- Got offers but didn't accept? → Coach on selection criteria
- Task completed? → Celebrate + ask for testimonial

---

### **Shop Onboarding** (Tertiary - 10% of effort)

**Goal**: Accept first lead and convert to booking within 24h  
**Key Messages**:
- Lead quality (pre-qualified Drops)
- Zero ads cost
- Real bookings

**Milestones**:
1. Setup business profile + catalog
2. Map your service categories
3. Receive first Drop notification
4. Review & accept lead
5. Contact Host + confirm booking

**Nudge Triggers**:
- Missing first lead notification? → Re-send with context
- Got lead but didn't respond? → Remind of opportunity
- Booked first customer? → Celebrate + ask for review

---

## 🚀 Implementation Timeline

### **Monday (Today)**
- [ ] Build CSV bulk WhatsApp messenger (Twilio API setup)
- [ ] Write 5 message templates (welcome, check-in, celebration, nudge, referral)
- [ ] Test with yourself + 2 friends
- [ ] Setup WhatsApp Business Account (if not done)

### **Tuesday**
- [ ] Setup Supabase webhook to trigger WhatsApp messages automatically
- [ ] Build Onboarding Stage Tracker (Google Sheets query + daily refresh)
- [ ] Create tracking spreadsheet (sign-up name, phone, status, last action)
- [ ] Prepare to invite first 20 beta testers

### **Wednesday**
- [ ] Send bulk WhatsApp messages to first 20 beta users
- [ ] Monitor Telegram group for questions/feedback
- [ ] Daily check-in calls (30 min total) with top 5 interested users
- [ ] Update tracker with Day 0 metrics

### **Thursday-Friday**
- [ ] Analyze Day 0-1 metrics, refine messages based on response
- [ ] Build Referral Link Generator (simple Supabase + URL slug)
- [ ] Prepare to scale to 50+ users
- [ ] Record first user wins for marketing content

### **Week 2**
- [ ] Build Action-Based Reminder System
- [ ] Scale to 100 beta testers
- [ ] Daily metric reviews (conversion rate by stage)
- [ ] Manual 5-min coaching calls with stuck users (goal: move them 1 step forward)

---

## 💡 Key Principles (For Personal Automation)

1. **Automated ≠ Impersonal**: 
   - Messages feel personal even if triggered automatically
   - Use `{name}`, reference their specific action
   - Sign off as "Krishn" for the first few messages

2. **Action-Based Triggers**:
   - Send messages based on what user did, not when you felt like it
   - "User applied to task" → Celebrate message (NOT: "It's been 2 days")
   - "User idle 24h" → Gentle nudge with new opportunities

3. **Response Ready**:
   - Check WhatsApp every 30 min during Day 0-2
   - First-time users expect founder responsiveness
   - Set auto-reply: "In beta testing - replying within 30 mins"

4. **Celebrate Wins**:
   - Every first task completion → You personally send message
   - This creates emotional hook + encourages referrals
   - Takes 2 min per user

5. **Problem Solving**:
   - If user stuck 24h+ → Personal 5-min call (not message)
   - 70% of blockers resolve with quick founder chat
   - This is better than any automation

6. **Transparency**:
   - Tell users you're manually involved (beta phase)
   - "This is my personal number - reach out anytime"
   - This builds trust + gets you better feedback

---

## 📱 Message Template Library

### **Welcome (Day 0)**
```
Hey {name}! 🚀

Welcome to Yaar! I'm Krishn, founder.

You're now in Ahmedabad's reverse bounty marketplace.
Here's your first task:

📍 Open the app → Enable location
👀 Browse 5 tasks in your area
🎯 Apply to 1 task TODAY

You can earn ₹500+ in your first hour.

Questions? Reply here. I'm checking messages constantly.

- Krishn
```

### **Stuck at Step 2 (Browse)**
```
Hey {name}! 👋

Quick question - haven't seen you browsing tasks yet.

Here's what's waiting in {neighborhood}:
- Delivery items (₹300)
- Help moving (₹1500)
- Social media help (₹400)

The app should show your location automatically. If not:
1. Open app
2. Go to Settings → Permissions
3. Enable "Location"

Then refresh. Tasks should pop up.

Stuck? I can screen-share with you for 5 mins. Just reply!

- Krishn
```

### **Stuck at Step 3 (Apply)**
```
Hey {name}!

I noticed you're browsing tasks but haven't applied yet. Let me help!

When applying to a task:
1. Read the full description (understand what they need)
2. Message back your experience (be specific)
3. Suggest when you can do it (ASAP is better)

Here's an example:
"Hi, I've delivered 50+ times. I can be there in 20 mins. Looking good?"

Try applying to this task → {task_link}

You've got this! 💪

- Krishn
```

### **First Win (Day 5)**
```
🚀 {name}, you just EARNED ₹{amount}!

That's ₹{amount_per_hour}/hour in your spare time. Not bad for Day 1! 

You just joined {total_users} Yaar Seekers making real money locally.

Next: 
→ Refer 2 friends → Get ₹100 bonus
→ Keep applying → Average ₹1000/day possible

{referral_link}

Keep crushing it! 🎯

- Krishn
```

### **Referral Nudge (Day 7)**
```
Hey {name}! 🎁

Your friends are missing out on what you just discovered.

Share your link → Each friend who joins = ₹100 for you

{referral_link}

Copy & paste in Telegram, WhatsApp, Instagram. Takes 10 seconds.

How many friends can you refer this week?

- Krishn
```

### **Inactive User (Day 10)**
```
Hey {name}! 👋 Miss you!

It's been a week since your first earn. You were doing great!

New high-paying gigs just posted:
- Photography help (₹2000)
- Moving assistance (₹3000)
- Event setup (₹1500)

These go fast. Hop in? 

{app_link}

- Krishn
```

---

## 🔧 Recommended Tech Stack (Minimal)

```
Supabase (your DB) 
    ↓
Zapier or Python webhooks
    ↓
WhatsApp Business API / Twilio
    ↓
Tracked metrics in Google Sheets + Metabase
```

**Cost**: ₹0 (all free tier)  
**Setup Time**: 5 hours total  
**Daily Time Investment**: 30 min (check messages, manual nudges)

### **Specific Tools**:
- **Message Sending**: Twilio ($0 for testing, then ₹0.04 per SMS equivalent)
- **Automation**: Zapier (free tier: 100 tasks/month = enough)
- **Webhooks**: Use Supabase directly (built-in)
- **Metrics Dashboard**: Google Sheets (free) or Metabase (free self-hosted)
- **Referral Links**: Firebase Dynamic Links (free) or simple Supabase RLS

---

## ✅ Week 1 Checklist

- [ ] Build WhatsApp bulk messenger (CSV → personalized messages)
- [ ] Write & test 5 message templates
- [ ] Setup Supabase webhook for auto-welcome message
- [ ] Create Onboarding Stage Tracker (Google Sheets)
- [ ] Setup WhatsApp Business Account
- [ ] Invite first 20 beta testers
- [ ] Monitor Day 0 metrics (app opens, location enables)
- [ ] Respond to all Day 0 questions personally

---

## ✅ Week 2 Checklist

- [ ] Build Referral Link Generator
- [ ] Build Action-Based Reminder System
- [ ] Analyze Day 1-5 metrics, refine messages
- [ ] Setup 5-min coaching calls for stuck users
- [ ] Scale to 50+ beta testers
- [ ] Record first 3 user success stories (for marketing Reels)
- [ ] Daily metric reviews + iteration

---

## 📈 Success Metrics (Phase 2)

By end of Week 2, with 50-100 beta testers:
- ✅ 80%+ Day 0 activation (app opened)
- ✅ 60%+ Day 1 browsing (saw tasks)
- ✅ 40%+ Day 2 first apply (applied to task)
- ✅ 25%+ Day 3-4 first match (got accepted)
- ✅ 15%+ Day 5 first completion (earned money)
- ✅ 30%+ referrals from completers (network effect starting)

**If hitting these targets**: Scale to 500 users over 4 weeks  
**If missing targets**: Double down on manual nudges, identify friction points

---

## 🔗 Related Documentation

- **marketing.md** — Social media & waitlist strategy
- **README.md** — Product overview & value props
- **app.config.js** — Expo build configuration

---

## 📝 Notes

**Automations to avoid** (at this stage):
- Don't auto-pay users (defeats chicken-and-egg problem)
- Don't auto-send more than 1 message per day (feels pushy)
- Don't auto-remove inactive users (re-engage instead)

**Manual touches to prioritize**:
- Personal welcome (founder message)
- Celebrations (you personally congratulate first win)
- Coaching calls (for stuck users)
- Testimonial collection (ask for quotes/recordings)

---

**Last Updated**: 2026-04-10  
**Owner**: Solo Founder (Krishn)  
**Status**: Ready for Phase 2 Implementation
