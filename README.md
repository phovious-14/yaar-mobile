# Yaar - Unified Distribution Platform

Yaar is a hyper-local coordination platform designed to bridge the gap between digital demand and physical action. By creating a unified peer-to-peer network, Yaar allows "Hosts" to seek immediate assistance or distribute tasks, while "Seekers" can fulfill these needs in exchange for tangible rewards. Our overarching mission is to democratize "last-meter" logistics and local services, moving beyond the rigid silos of the traditional gig economy.

## Project Scope and Design Philosophy

The platform handles a wide spectrum of geo-specific interactions, including:
- **Micro-Logistics & Delivery**: Peer-to-peer courier services and local item pickup/drop-off.
- **On-Demand Assistance (Work)**: Immediate help with physical tasks, line-waiting, or local errands.
- **Employment (Hire)**: Long-term job opportunities and monthly-salary roles visible on the map.
- **Social & Community**: Organizing impromptu meetups, community aid, and localized social discovery.

**Design Philosophy ("Pure Obsidian")**: Deep obsidian dark mode with high-contrast neon accents, subtle glassmorphism for depth, and clean typography (Outfit, Syne, Space Grotesk) to ensure an uncluttered, premium user experience.

## Key Features & Technical Highlights

Yaar is built for performance, precision, and a premium user experience. Our latest architecture includes:

- **🤖 AI-Powered Mission Control**: Integrated AI estimation tools (`CreateDrop.tsx`) that analyze task complexity and local market data to suggest optimal bounty amounts for missions.
- **📡 Hybrid Realtime Sync**: A high-efficiency location tracking system that utilizes **Supabase Realtime (WebSockets)** for live "on-map" movement while using throttled **Postgres RPCs** (150m/15min) for background persistence, maximizing battery life without sacrificing UI fluidity.
- **🛡️ Background Reliability**: Implementation of persistent Android Foreground Services and Expo TaskManager to ensure proximity alerts work even when the app is minimized or the screen is locked.

## Core Mechanics

- **The "Drop" Protocol**: The fundamental unit of work. Every Drop encapsulates precise geolocation data, an AI-validated bounty, and specific time constraints.

## Tech Stack (Mobile)

- **Framework**: React Native / Expo (Router + SDK 51)
- **Realtime**: Supabase Realtime (Broadcast & Presence)
- **Database**: PostgreSQL via Supabase (RPC & Row-Level Security)
- **Styling**: Vanilla CSS + NativeWind (Tailwind)
- **Typography**: Syne (Headers), Space Grotesk (Data), Inter (Body)
- **Maps**: Google Maps Platform (SDK) with custom silver-minimalist styling
- **Animations**: React Native Reanimated (Spring-based fluid transitions)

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
