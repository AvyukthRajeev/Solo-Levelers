# Solo Levelers

A gamified life tracker with RPG mechanics, built with **React**, **TypeScript**, **Vite**, and **Firebase**.

Turn your daily habits and one-off tasks into quests, earn XP to level up and climb infinite Hunter ranks, unlock your Shadow Army, and compete on the global leaderboard.

## Features

- **Quest Board & Daily Quests**: Create recurring daily habits or one-time tasks with difficulty tiers (`Normal` +10 XP, `Hard` +15 XP, `Extreme` +20 XP), custom categories, color themes, and drag-to-reorder priority.
- **Consecutive-Day Streaks**: Automatically tracks active day-by-day completion streaks for each quest from your daily logs.
- **Midnight Penalty System**: Leaving recurring habits unchecked past midnight deducts `5`, `10`, or `15 XP` depending on difficulty (XP never drops below `0`). One-time tasks expire at the end of the day without penalty.
- **Infinite Leveling & Rank Progression**: Every `100 XP` grants a level, unlocking new ranks every 10 levels (`E-Rank Novice` through `SSS-Rank Sovereign`, followed by `Monarch I, II, III...`).
- **Shadow Army Showcase**: Unlock iconic shadows (`Igris`, `Tank`, `Iron`, `Tusk`, `Beru`, `Greed`, `Bellion`, `Kaisel`) as you reach milestone levels.
- **Unlockable Aura Themes**: Customize the UI with 10 level-gated color themes plus an exclusive Shadow theme.
- **Daily Logs & Analytics**: Log daily Mood (1–10), Energy (1–10), and reflection notes; inspect 7-day completion rates, quest category distribution, and 14-day XP trends via Recharts.
- **Global Leaderboard & Hunter Identity**: Real-time rankings with top-3 podium, profanity-filtered Hunter Names, compressed profile picture uploads, and Google, Apple, or Guest (anonymous) authentication.
- **PWA Support**: Installable Progressive Web App with offline Firestore persistence.

## Setup Instructions

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- A **Firebase** project with Authentication (Google / Apple / Anonymous) and Cloud Firestore enabled

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/AvyukthRajeev/Solo-Levelers.git
   cd Solo-Levelers
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your Firebase web app credentials:
   ```bash
   cp .env.example .env
   ```
   ```env
   VITE_FIREBASE_API_KEY="your_api_key"
   VITE_FIREBASE_AUTH_DOMAIN="your_project.firebaseapp.com"
   VITE_FIREBASE_PROJECT_ID="your_project_id"
   VITE_FIREBASE_STORAGE_BUCKET="your_project_id.appspot.com"
   VITE_FIREBASE_MESSAGING_SENDER_ID="your_sender_id"
   VITE_FIREBASE_APP_ID="your_app_id"
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Lint & Production Build**
   ```bash
   npm run lint
   npm run build
   ```

6. **Deploy to Firebase** (optional, requires `firebase-tools`)
   ```bash
   firebase deploy
   ```

## Known Issues

- **Client-side midnight penalties**: Missed-habit XP penalties are evaluated when the app is opened on a new day rather than via a scheduled server-side Cloud Function.
- **Guest session persistence**: Anonymous guest accounts are tied to local browser/IndexedDB state and cannot be recovered if browser data is cleared.
- **Client-trusted XP updates**: Firestore Security Rules validate level-to-XP math and bound single-transaction XP gains, but XP mutations are still initiated from the client rather than a backend Cloud Function.
- **Debounced drag-reorder persistence**: Reordering quests uses a 350ms debounced Firestore batch write; closing the browser immediately after dropping a quest may not persist the new order.
