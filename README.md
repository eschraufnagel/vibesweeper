# VibeSweeper

Recreation of the Windows 98 Minesweeper experience for modern browsers.

## Getting Started

```bash
npm install
npm run dev
```

Visit http://localhost:5173 to play the game locally.

## Available Scripts

- `npm run dev` – start the development server with hot reloading.
- `npm run build` – produce a production build with PWA assets.
- `npm run preview` – preview the production build locally.
- `npm run lint` – run ESLint on the codebase.
- `npm run test` – execute unit and component tests with Vitest.
- `npm run test:e2e` – run Playwright smoke tests (requires Node 18.19+).

## Features

- Authentic Windows 98 look and feel with responsive layout adjustments.
- Beginner, Intermediate, Expert, and fully customizable difficulty modes.
- First-click safety, chording, keyboard navigation, and touch support (long-press flags).
- Local statistics tracking with best times, streaks, and per-mode breakdown.
- Settings for sound, question marks, compact mode, and high-contrast visuals.
- Offline-capable Progressive Web App with install prompt support.

## Testing Notes

End-to-end tests rely on Playwright. Running them requires Node.js 18.19 or newer because Playwright's ES module loader needs that runtime.
