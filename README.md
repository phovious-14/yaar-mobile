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

- **🤖 AI-Powered Mission Control**: Integrated AI tools that classify raw user intent strictly against a 60-item platform taxonomy, preparing leads for local businesses.
- **🔄 The "Reverse Bounty" Engine**: Re-engineered traditional local marketplaces by pushing active Drops *to* businesses instead of waiting for searches. When users ask for help, the AI extracts the intent, mathematically checks it against nearby shops' custom catalogs, and fires instant Push Notifications directly to relevant businesses within a 5km locked radius.
- **📡 Hybrid Realtime Sync**: A high-efficiency location tracking system utilizing **Supabase Realtime (WebSockets)** alongside throttled **Postgres RPCs**.
- **🛡️ Background Reliability**: Persistent Foreground Services and `expo-location` caching to ensure proximity alerts and business locations (Reverse Geocoded) work autonomously.

## Core Mechanics

- **The "Drop" Protocol**: The fundamental unit of work. Every Drop encapsulates precise geolocation, AI-validated intent, and a custom bounty.
- **The "Shop Hub" UI**: An exclusive 3rd role built into the central hub where Business Accounts can monitor and claim algorithmically verified inbound leads.

## Recent Architectural Milestones (The "Business Pivot")

1. **Schema Expansion**: Upgraded `Profile` structure and Supabase SQL logic to accommodate dual account types (`account_type: 'business'`), `business_address`, and fixed GPS caching.
2. **AI Taxonomy Matching**: Fixed a major edge case by forcing the Gemini 2.0 (`pipeline.py`) LLM pipeline to restrict its `dynamic_category` generation exclusively to our app's predefined catalog.
3. **Signal-to-Noise Push Notifications**: Upgraded `notifications.py` to enforce a case-insensitive intersection lock, guaranteeing that businesses are *only* pinged when the AI accurately maps a Drop to a category they sell.

## Elevator Pitches & Narratives

**One-Liners (Different Perspectives):**
- *The "Action/Consumer" Angle:* "A reverse-bounty marketplace that automatically pushes your exact needs to the nearby people and shops ready to solve them instantly."
- *The "AI/Tech" Angle:* "An AI-powered local grid that instantly bridges unstructured real-world demands with hyper-localized, vetted supply."
- *The "Short & Punchy" Angle:* "The reverse-bounty marketplace for instant local action."
- *The "B2B / Zero-Waste" Angle:* "A zero-friction dispatch radar that routes high-intent local jobs directly to the service businesses and gig-workers best equipped to handle them."

**Technical Pitch ("What is the coolest technical thing you've built?"):**
Built Yaar's "Reverse Bounty" Geospatial Dispatch Engine. It’s a React Native + Supabase (PostGIS) mobility platform that inverts the traditional marketplace model. At its core is our Python-based asynchronous webhook dispatcher powered by Gemini 2.0 Flash. When a user creates a raw, unstructured "Drop" on the map (e.g., *"my sink is overflowing!"*), the prompt passes through a custom 3-layer AI pipeline (Deterministic Blocklist → Semantic Vector Cache → LLM extraction). The LLM maps the unstructured intent strictly onto our predefined 60-item taxonomy graph, instantly extracting programmatic fields like `dynamic_category: Plumbing` and specific `skills_required`. A spatial Postgres query then calculates a live 5km radius, mathematically intersects the AI's generated intent array with the indexed service catalogs of nearby local businesses, and fires highly targeted Expo Push Notifications. The result is a zero-waste, high-intent local marketplace where the AI acts as an autonomous, hyper-local dispatcher.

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
