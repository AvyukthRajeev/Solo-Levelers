<div align="center">

# ⚔️ Solo Levelers

**A gamified life tracker with RPG mechanics, built with React, TypeScript, Vite, and Firebase.**

**[🌐 Live Demo (Beta): solo-levelers.web.app](https://solo-levelers.web.app)**

[![Live Demo](https://img.shields.io/badge/Live%20Demo%20(Beta)-solo--levelers.web.app-7B2FFF?style=for-the-badge&logo=firebase&logoColor=white)](https://solo-levelers.web.app)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore%20%26%20Auth-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)

<br />

<table>
  <tr>
    <td align="center"><strong>Command Center</strong></td>
    <td align="center"><strong>Daily Logs &amp; Analytics</strong></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/dashboard.png" alt="Solo Levelers — Command Center Dashboard" width="100%" /></td>
    <td><img src="docs/screenshots/stats.png" alt="Solo Levelers — Daily Logs & Analytics" width="100%" /></td>
  </tr>
</table>

</div>

---

## ✨ Features

- **Quest Board & Daily Quests**: Create recurring daily habits or one-time tasks with custom categories, color themes, and drag-to-reorder priority (`framer-motion`).
- **Consecutive-Day Streaks**: Automatically calculates active day-by-day completion streaks for each quest from your daily logs.
- **Midnight Penalty System**: Leaving recurring habits unchecked past midnight deducts XP based on difficulty (floored at `0`). One-time tasks expire at the end of the day without penalty.
- **Infinite Leveling & Ranks**: Every `100 XP` grants a level, advancing your Hunter rank every 10 levels with no upper cap.
- **Shadow Army Showcase**: Unlock iconic shadows (`Igris`, `Tank`, `Iron`, `Tusk`, `Beru`, `Greed`, `Bellion`, `Kaisel`) as you hit milestone levels.
- **Unlockable Aura Themes**: Personalize the UI with 10 level-gated color themes plus an exclusive `Shadow` theme.
- **Daily Logs & Analytics**: Record daily Mood (`1–10`), Energy (`1–10`), and reflection notes; visualize 7-day completion bars, category distribution, and 14-day XP trends via `Recharts`.
- **Global Leaderboard & Hunter Identity**: Real-time rankings with top-3 podium, profanity-filtered Hunter Names, compressed avatar uploads, and Google Sign-In via Firebase Auth.
- **PWA Support**: Installable Progressive Web App with offline Firestore persistence (`vite-plugin-pwa`).

---

## 🎮 RPG Mechanics

### Quest Difficulty & Midnight Penalties

| Difficulty | Completion Reward | Missed Habit Penalty |
| :--- | :---: | :---: |
| **Normal** | `+10 XP` | `-5 XP` |
| **Hard** | `+15 XP` | `-10 XP` |
| **Extreme** | `+20 XP` | `-15 XP` |

### Rank Progression & Shadow Milestones

| Level Range | Hunter Rank | Shadow Unlocked |
| :--- | :--- | :--- |
| `LV 1 – 10` | E-Rank Novice | `Igris` (LV 10) |
| `LV 11 – 20` | D-Rank Tracker | `Tank` (LV 20) |
| `LV 21 – 30` | C-Rank Hunter | `Iron` (LV 30) |
| `LV 31 – 40` | B-Rank Warrior | `Tusk` (LV 40) |
| `LV 41 – 50` | A-Rank Elite | `Beru` (LV 50) |
| `LV 51 – 60` | S-Rank Master | `Greed` (LV 60) |
| `LV 61 – 70` | SS-Rank Phantom | `Bellion` (LV 70) |
| `LV 71 – 80` | SSS-Rank Sovereign | `Kaisel` (LV 80) |
| `LV 81+` | Monarch I, II, III... | — |

---

## 🗂️ Project Structure

```text
├── src/
│   ├── components/       # Layout, HabitCard, DailyLogModal, ThemePickerModal, PublicProfileModal
│   ├── constants/        # Aura themes and Shadow Army definitions
│   ├── context/          # AuthContext & GameContext (state, streaks, optimistic updates)
│   ├── pages/            # Dashboard, Habits, Stats, Leaderboard, HunterGuide, Settings, Login
│   ├── services/         # Firebase initialization & Firestore transactions/queries
│   ├── types/            # TypeScript interfaces
│   └── utils/            # Name profanity filter
├── hero-landing/         # Standalone scroll-driven hero landing site & frame-processing scripts
├── firestore.rules       # Firestore security rules (owner-scoped + level/XP math validation)
└── firebase.json         # Firebase Hosting & Firestore configuration
```

---

## 🚀 Setup Instructions

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- A **Firebase** project with **Authentication** (Google Sign-In) and **Cloud Firestore** enabled

### Local Development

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
   Copy `.env.example` to `.env` and fill in your Firebase web app config:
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

4. **Run the dev server**
   ```bash
   npm run dev
   ```

5. **Lint, build & deploy**
   ```bash
   npm run lint
   npm run build
   firebase deploy
   ```

---

## 🛠️ Bugs I Fixed

- **Live Streak Computation**: Habit streaks previously stayed at `0` because they were never calculated from logs. Added memoized consecutive-day streak computation from `dailyLogs` in `GameContext`.
- **Optimistic Rollback Race Conditions**: Failed Firestore writes in `toggleHabitCompletion` and profile updates used stale closures that could overwrite concurrent changes. Scoped rollbacks to only the targeted quest/field via functional state updates.
- **Exclusive Theme Lockout**: `ThemePickerModal` did not recognize the exclusive `shadow` theme ID, causing users who equipped it to be locked behind the modal. Added `shadow` to valid theme checks and synced theme/shadow unlocks with `profile.level`.
- **Debounced Drag-Reordering**: `framer-motion` drag-reordering previously fired a Firestore `writeBatch` on every swap frame. Debounced `reorderHabitsDB` by `350ms` while keeping UI updates instantaneous.
- **Analytics & Log Retention Consistency**: Fixed the 14-day XP trend tooltip showing `completed` instead of `+XP`, stopped hiding daily logs with default `5/10` Mood & Energy values, and aligned `logActivity` retention to 60 days.

---

## ⚠️ Known Issues

- **Client-side midnight penalties**: Missed-habit XP penalties are evaluated when the app is opened on a new day rather than via a scheduled server-side Cloud Function.
- **Client-trusted XP updates**: Firestore Security Rules validate level-to-XP math and bound single-transaction XP gains, but XP mutations are still initiated from the client rather than a backend Cloud Function.
- **Debounced drag-reorder persistence**: Reordering quests uses a 350ms debounced Firestore batch write; closing the browser immediately after dropping a quest may not persist the new order.
