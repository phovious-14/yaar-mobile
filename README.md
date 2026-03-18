# Yaar - Unified Distribution Platform

Yaar is a hyper-local coordination platform designed to bridge the gap between digital demand and physical action. By creating a unified peer-to-peer network, Yaar allows "Hosts" to seek immediate assistance or distribute tasks, while "Seekers" can fulfill these needs in exchange for tangible rewards. Our overarching mission is to democratize "last-meter" logistics and local services, moving beyond the rigid silos of the traditional gig economy.

## Project Scope and Design Philosophy

The platform handles a wide spectrum of geo-specific interactions, including:
- **Micro-Logistics & Delivery**: Peer-to-peer courier services and local item pickup/drop-off.
- **On-Demand Assistance (Work)**: Immediate help with physical tasks, line-waiting, or local errands.
- **Employment (Hire)**: Long-term job opportunities and monthly-salary roles visible on the map.
- **Social & Community**: Organizing impromptu meetups, community aid, and localized social discovery.

**Design Philosophy ("Pure Obsidian")**: Deep obsidian dark mode with high-contrast neon accents, subtle glassmorphism for depth, and clean typography (Outfit, Syne, Space Grotesk) to ensure an uncluttered, premium user experience.

## Core Mechanics

- **The "Drop" Protocol**: The fundamental unit of work. Every Drop encapsulates precise geolocation data, a financial incentive (a one-time bounty for gigs or a monthly salary for jobs), and specific time constraints.
- **Trust & Reputation (Aura)**: A reputation capital system where Aura points are earned only through the successful completion of tasks. Higher Aura tiers are required for higher-stakes Drops, creating a verifiable layer of trust that prevents fraud.
- **Real-Time Settlement**: The ecosystem facilitates instant agreements and settlements, utilizing a streamlined flow for task acceptance, verification, and seamless payout.

## Yaar Economy & Key Metrics

The platform's economy is designed to incentivize quality interactions and build a robust reputation system. These key metrics are tracked at the database level and serve as the foundation for the ecosystem:

- **Signup Bonus**: Every new user automatically receives **100 Aura** upon profile creation.
- **Platform Fee**: The platform takes a **20% commission** on completed Drops. When a Drop is completed, the Worker receives 80% of the `bounty`.
- **Aura Earnings (Work)**: Workers earn Aura equal to **5% of the bounty value** upon completing a Drop (e.g., 5 Aura for a 100 INR bounty).
- **Reputation System**: Both the Host and the Worker gain **+0.1 Reputation** for every successfully completed Drop.
- **Referrals (Two-Step Milestone System)**:
  - **1st Milestone (Signup)**: When a new user signs up with a referral code, the **Referrer gets +5 Aura** and the **New User gets +10 Aura** instantly.
  - **2nd Milestone (First Task)**: When the new user completes their first Drop, the **Referrer gets another +15 Aura** (total +20) and the **New User gets another +30 Aura** (total +40 bonus).
- **Pro Tiers**: Profiles are categorized into three tiers (`standard`, `hustler`, `mogul`), which can be used to manage visibility, fees, or access to premium Drops.
- **Financial Tracking**: Each user's lifetime economic activity is tracked via `total_spent` and `total_earned` metrics.

## Workflows
- **Host (Demand)**: Hosts initiate Drops via a Create Modal (choosing between gig/mission or job modes). Once broadcasted to the global map, Hosts manage incoming interest and select the best applicant or schedule interviews.
- **Seeker (Supply)**: Seekers discover nearby opportunities through the map or feed. They can either instantly claim low-stakes gigs or apply for high-stakes jobs, earning Aura points upon completion to build their local reputation.

## Tech Stack (Mobile)
- **Framework**: React Native / Expo Router
- **Styling**: TailwindCSS (via NativeWind) 
- **Icons**: Lucide React
- **Maps**: `react-native-maps` rendering Google Maps
- **Backend Integration**: Supabase client (`@supabase/supabase-js`)

## Q&A: Use of Funds

**What will you use the funds for?**  
We will use the funds to manufacture local liquidity and accelerate growth in our first launch city. Specifically, 40% will be allocated to hyper-local marketing—including geo-fenced Meta ads and offline grassroots campaigns like QR codes—to reach our goal of 2,000+ early waitlist signups. Another 25% will be used to subsidize the first 50–100 "Drops" in the app, guaranteeing payouts for our earliest Seekers and solving the initial marketplace chicken-and-egg problem. The remaining 35% will cover scaling our infrastructure—such as rising Google Maps API costs and Supabase server loads—while supporting ID verification tools and legal compliance for seamless peer-to-peer payouts.

---

## Environment & Configuration Notes
To avoid long-term confusion regarding Google Cloud services:
- **Firebase FCM**: Belongs to the `yaar` project in Google Cloud.
- **Google Maps API Key (Production)** & **AI-Verification-Backend**: Belong to the `gemini api` project in Google Cloud.

## Local Development Setup

1. Install dependencies
   ```bash
   npm install
   ```

2. Start the app
   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a
- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo
