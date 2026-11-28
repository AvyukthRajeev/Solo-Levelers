<div align="center">

# Solo Levelers

A habit and life tracker built around RPG progression — earn XP for finishing daily quests, level up your Hunter rank, unlock shadows, and compete on a live leaderboard.

**[Live App (Beta): solo-levelers.web.app](https://solo-levelers.web.app)** · **[Hero Landing Page: sololevelers-start.web.app](https://sololevelers-start.web.app)**

[![Live App](https://img.shields.io/badge/Live%20App%20(Beta)-solo--levelers.web.app-7B2FFF?style=for-the-badge&logo=firebase&logoColor=white)](https://solo-levelers.web.app)
[![Landing Page](https://img.shields.io/badge/Landing%20Page-sololevelers--start.web.app-00E5FF?style=for-the-badge&logo=firebase&logoColor=black)](https://sololevelers-start.web.app)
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

## What it does

Most habit trackers feel like spreadsheets. I wanted one that feels like an RPG status screen — where sticking to a workout or deep-work session actually moves an XP bar, builds a streak, and penalizes you if you skip recurring habits.

- **Daily Quests & One-Time Tasks**: Add recurring daily habits or single-day tasks, tag them by category and color, and drag to reorder what matters most today.
- **Streaks That Actually Work**: Tracks consecutive-day streaks for every quest directly from your daily log history.
- **Midnight XP Penalties**: If you leave a recurring habit unchecked past midnight, the app deducts `5`, `10`, or `15 XP` depending on difficulty (XP floors at `0`). One-time tasks simply clear out at the end of the day.
- **Infinite Leveling & Ranks**: Every `100 XP` levels you up. Every 10 levels bumps your Hunter rank, starting at `E-Rank Novice` and scaling into `Monarch` tiers with no cap.
- **Shadow Army & Aura Themes**: Hitting level milestones unlocks shadows (`Igris`, `Tank`, `Iron`, `Tusk`, `Beru`, `Greed`, `Bellion`, `Kaisel`) and 10+ color themes.
- **Daily Logs & Charts**: Log your mood (`1–10`), energy (`1–10`), and quick notes, then check your 7-day completion rate, category split, and 14-day XP trend.
- **Leaderboard & Profiles**: Compete on a real-time Firestore leaderboard with a Top-3 podium, custom Hunter names (with profanity filtering), and compressed avatar uploads via Google Sign-In.
- **Installable PWA**: Works as an installable web app with Firestore offline caching.

---

## RPG Progression

### Quest Difficulty & Penalties

| Difficulty | Reward | Missed Habit Penalty |
| :--- | :---: | :---: |
| **Normal** | `+10 XP` | `-5 XP` |
| **Hard** | `+15 XP` | `-10 XP` |
| **Extreme** | `+20 XP` | `-15 XP` |

### Ranks & Shadow Unlocks

| Level | Rank | Shadow Unlocked |
| :---: | :--- | :--- |
| `1 – 10` | E-Rank Novice | `Igris` (LV 10) |
| `11 – 20` | D-Rank Tracker | `Tank` (LV 20) |
| `21 – 30` | C-Rank Hunter | `Iron` (LV 30) |
| `31 – 40` | B-Rank Warrior | `Tusk` (LV 40) |
| `41 – 50` | A-Rank Elite | `Beru` (LV 50) |
| `51 – 60` | S-Rank Master | `Greed` (LV 60) |
| `61 – 70` | SS-Rank Phantom | `Bellion` (LV 70) |
| `71 – 80` | SSS-Rank Sovereign | `Kaisel` (LV 80) |
| `81+` | Monarch I, II, III... | — |

---

## Project Structure

```text
├── src/
│   ├── components/       # Layout, HabitCard, DailyLogModal, ThemePickerModal, PublicProfileModal
│   ├── constants/        # Aura themes and Shadow Army milestone definitions
│   ├── context/          # AuthContext & GameContext (state, streaks, optimistic updates)
│   ├── pages/            # Dashboard, Habits, Stats, Leaderboard, HunterGuide, Settings, Login
│   ├── services/         # Firebase setup & Firestore transactions/queries
│   ├── types/            # TypeScript interfaces
│   └── utils/            # Profanity filter for display names
├── hero-landing/         # Standalone scroll-driven landing page & frame scripts
├── firestore.rules       # Security rules (owner-only writes + XP/level math checks)
└── firebase.json         # Hosting & Firestore config
```

---

## Running Locally

You'll need **Node.js** (v18+) and a **Firebase** project with **Google Authentication** and **Cloud Firestore** enabled.

1. **Clone and install**
   ```bash
   git clone https://github.com/AvyukthRajeev/Solo-Levelers.git
   cd Solo-Levelers
   npm install
   ```

2. **Add your Firebase config**
   ```bash
   cp .env.example .env
   ```
   Fill in your Firebase web app keys in `.env`:
   ```env
   VITE_FIREBASE_API_KEY="your_api_key"
   VITE_FIREBASE_AUTH_DOMAIN="your_project.firebaseapp.com"
   VITE_FIREBASE_PROJECT_ID="your_project_id"
   VITE_FIREBASE_STORAGE_BUCKET="your_project_id.appspot.com"
   VITE_FIREBASE_MESSAGING_SENDER_ID="your_sender_id"
   VITE_FIREBASE_APP_ID="your_app_id"
   ```

3. **Start the dev server**
   ```bash
   npm run dev
   ```

4. **Lint, build & deploy**
   ```bash
   npm run lint
   npm run build
   firebase deploy
   ```

---

## Bugs I Fixed

- **Streaks were stuck at 0**: Habit cards rendered a streak counter, but nothing ever calculated it. Added memoized consecutive-day streak logic in `GameContext` derived from `dailyLogs`.
- **Optimistic rollbacks overwriting other clicks**: When a Firestore write failed, the rollback restored a stale `logs` snapshot and wiped out other quests toggled in the meantime. Fixed rollbacks to only revert the specific quest or profile field that failed.
- **Shadow theme locking users out**: `ThemePickerModal` didn't recognize the unlockable `shadow` theme ID, so equipping it triggered the "choose a theme" blocker modal. Added `shadow` to the valid theme check and synced unlocks with `profile.level`.
- **Firestore write spam while dragging**: Drag-reordering quests fired a batch write on every swap frame. Added a `350ms` debounce so the UI stays instant while Firestore only writes once you drop.
- **Chart tooltip & log history quirks**: The 14-day XP chart tooltip used to say `"45 completed"` instead of `"+45 XP"`, logs saved with default `5/10` mood & energy were accidentally hidden, and `logActivity` trimmed logs at 30 days while the listener kept 60. Aligned all three.

---

## Known Issues

- **Client-side midnight penalties**: Missed-habit penalties run when you open the app on a new day rather than on a server-side cron job.
- **Client-initiated XP writes**: Firestore Security Rules verify level-to-XP math and cap single-write gains, but XP updates still originate from the client instead of a Cloud Function.
- **Quick tab close after reordering**: Because drag-reordering is debounced by `350ms`, closing the browser immediately after dropping a quest can skip saving the final order.
