# VibeSweeper

A pixel-perfect, browser-based recreation of the Windows 98 Minesweeper experience. The project was produced collaboratively with **OpenAI Codex (`gpt-5-codex` – high creativity profile)** running inside the Codex CLI. This README documents the build process, tooling, requirements, and how to play.

## Built With OpenAI Codex

- **Model & Environment**: OpenAI Codex (`gpt-5-codex`, high) operating as a coding agent within the Codex CLI.
- **Workflow Overview**:
  1. **Requirements authoring** – Asked Codex to act as a system architect and draft comprehensive browser-game requirements in Markdown. The result lives at `docs/minesweeper-browser-requirements.md`.
  2. **Implementation planning** – Codex confirmed scope (React + TypeScript build) and generated a multi-step plan covering scaffolding, core gameplay, PWA support, testing, and polish.
  3. **Project scaffolding** – Vite React/TS template crafted manually (due to network constraints) including linting, formatting, testing, and PWA tooling.
  4. **Game logic & UI** – Iterative prompts guided Codex through building board-generation utilities, React state management, Win98-styled components, dialogs, accessibility tweaks, and sound hooks.
  5. **Persistence & PWA** – Added local storage snapshots, service worker, and manifest via Vite PWA plugin with an injected Workbox service worker.
  6. **Testing & QA** – Codex generated Vitest unit/component tests and a Playwright smoke test (note Node ≥ 18.19 required to run Playwright locally).
  7. **Tooling fixes** – Resolved TypeScript/eslint compatibility, added documentation, and initialized git under Codex’s instructions.

## Tech Stack

| Layer | Tools |
| --- | --- |
| Language | TypeScript (strict, ES2020 target) |
| Framework | React 18 + Hooks |
| Bundler & Dev Server | Vite 5 |
| Styling | CSS Modules mimicking Windows 98 palette |
| State & Logic | Custom React context + reducer, board utilities in pure TS |
| Testing | Vitest + Testing Library; Playwright for E2E smoke |
| PWA | `vite-plugin-pwa` with Workbox injectManifest service worker |
| Tooling | ESLint (`@typescript-eslint`), Prettier, Stylelint, Husky/lint-staged |

## Game Requirements Snapshot

- **Platforms**: Chromium, Firefox, Safari, Edge (desktop & mobile) – latest two major releases.
- **Game Modes**: Beginner (9×9/10), Intermediate (16×16/40), Expert (30×16/99), plus fully customizable boards (8–30 width, 8–24 height, 10–85 % mines).
- **Gameplay Mechanics**:
  - First-click safety with seeded zero-adjacent flood.
  - Chording, flag/question mark cycles, mine counter, and timer with pause on blur.
  - Local statistics (best times, win % and streaks) persisted per difficulty.
- **UX & Accessibility**:
  - Authentic Win98 chrome, keyboard navigation (arrows, Space/Enter, Ctrl+F, F2).
  - Touch gestures (tap reveal, long-press flag) with haptic-friendly cues.
  - High-contrast toggle, ARIA live updates, reduced-motion respect.
- **Non-Functional**:
  - <150 KB gzipped JS bundle target, offline PWA capability, error boundary fallbacks.
  - Automated linting/tests in CI, manual cross-browser QA envisioned per release.

Full requirements spec: [`docs/minesweeper-browser-requirements.md`](docs/minesweeper-browser-requirements.md).

## Getting Started

```bash
npm install
npm run dev
```

Open <http://localhost:5173> in your browser. Other useful scripts:

- `npm run build` – production build (generates PWA assets).
- `npm run preview` – serve the production build locally.
- `npm run lint` – ESLint across the repo.
- `npm run test` – Vitest unit & component suites.
- `npm run test:e2e` – Playwright smoke test *(requires Node.js ≥ 18.19 due to Playwright ESM loader)*.

## How to Play

1. **Choose a difficulty** from the `Game` menu (Beginner/Intermediate/Expert/Custom) or press **F2** for a fresh board.
2. **Reveal tiles** with:
   - Mouse: left-click.
   - Touch: single tap.
   - Keyboard: focus a cell with arrow keys, press **Space** or **Enter**.
3. **Place or cycle flags** to mark suspected mines:
   - Mouse: right-click.
   - Touch: long press (~350 ms).
   - Keyboard: **Ctrl + F** toggles flag/question/hidden on the focused cell.
4. **Chord** (reveal surrounding cells) by double-clicking or pressing Space on a revealed number once you’ve flagged the exact number of adjacent mines.
5. **Win** by clearing every safe tile. The timer pauses when the browser tab loses focus and records best times per difficulty. Use the `Best Times…` dialog to view or reset stats.
6. **Settings** button (title bar) opens toggles for sound, question marks, compact layout, and high-contrast theme. Help/About dialogs mirror Windows 98 content for onboarding.

Enjoy reliving classic Minesweeper vibes—now portable, offline-capable, and touch-friendly thanks to Codex-assisted development!
