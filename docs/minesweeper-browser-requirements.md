# Minesweeper Browser Edition Requirements

## 1. Overview
- Deliver a faithful recreation of the Windows 98 Minesweeper experience that runs entirely in modern desktop and mobile browsers without additional plugins.
- Focus on fast loading, low memory usage, and fully offline-capable gameplay once assets are cached.
- Ship as an installable progressive web app (PWA) to support offline play and native-like UX when installed.

## 2. Goals and Non-Goals
- Goals:
  - Match the look, feel, and gameplay mechanics of the original Windows 98 Minesweeper.
  - Ensure consistent behavior and rendering on Chromium, Firefox, Safari, and Edge (latest two major releases).
  - Provide a touch-friendly experience while preserving desktop interactions.
  - Supply instrumentation to capture gameplay metrics (time, difficulty, victories, losses) for local user statistics.
- Non-Goals:
  - No social features, multiplayer, or leaderboard sync in the initial release.
  - No support for legacy browsers predating ES2018 or without WebAssembly support.
  - No server-side game logic; all gameplay runs client-side.

## 3. Stakeholders
- Product: defines gameplay parity, looks, and release scope.
- Design: ensures Win98 visual fidelity and UX polish.
- Engineering: implements UI, game logic, testing, deployment.
- QA: validates functionality, regression tests, cross-browser conformance.
- Release/DevOps: manages build pipeline, hosting, and monitoring.

## 4. Target Platforms
- Desktop: macOS, Windows, Linux running latest two major versions of Chrome, Edge, Firefox, Safari.
- Mobile: iOS Safari, Android Chrome, Android Firefox.
- Minimum viewport width: 320px; below 400px switch to compact layout preserving readability.

## 5. Technology Stack
### 5.1 Frontend
- Language: TypeScript (strict mode) targeting ES2020 for broad browser compatibility.
- Framework: React 18 with functional components and hooks.
- Styling: CSS Modules with PostCSS pipeline; leverage CSS variables for theming. Include custom styles referencing the Windows 98 palette; may optionally consume `98.css` for base styles but override as needed for accuracy.
- State management: React Context + reducer pattern; consider Zustand if complexity grows.
- Routing: none required; rely on component state.
- Assets: SVG/PNG icon set recreated to match Windows 98 sprites.

### 5.2 Tooling and Build
- Bundler: Vite with static asset inlining for icons.
- Linting/Formatting: ESLint (typescript-eslint), Stylelint, Prettier.
- Commit quality: Husky + lint-staged to enforce pre-commit checks.
- PWA: Vite plugin for service worker generation (workbox-based) enabling offline caching of static assets and last-played state.

### 5.3 Testing
- Unit tests: Vitest for game logic and utility layers.
- Component tests: React Testing Library for UI interactions.
- End-to-end tests: Playwright covering new game flows, victory/defeat states, resizing, and touch interactions.
- Visual regression: Playwright trace or Chromatic-style snapshots to ensure Win98 fidelity (optional stretch goal).

### 5.4 Deployment
- Static hosting (e.g., Netlify, Vercel, GitHub Pages) serving pre-built assets.
- CI: GitHub Actions pipeline running lint, test, build, and Playwright smoke suite.
- Versioning: Semantic versioning; track release notes in `CHANGELOG.md`.

## 6. Functional Requirements
### 6.1 Game Modes
- Provide Beginner (9x9 grid, 10 mines), Intermediate (16x16, 40 mines), Expert (30x16, 99 mines) difficulty presets.
- Support Custom mode allowing users to set width (min 8, max 30), height (min 8, max 24), and mine count (between 10% and 85% of cells).
- Persist last selected mode across sessions using local storage.

### 6.2 Board Generation and Gameplay Mechanics
- First click safety: the first revealed cell cannot contain a mine and must guarantee a zero-adjacent tile flood reveal when possible.
- Random distribution of mines respecting selected difficulty or custom configuration.
- Reveal logic matching Win98 behavior: flood-fill empty tiles, display numbers 1–8 using original colors, show mine icons when uncovered.
- Flagging via right-click (desktop) and long-press (touch). Implement question marks if enabled in settings.
- Allow chording: if a revealed numbered cell has matching flags to its number, clicking on it reveals adjacent tiles.
- Timer starts on first reveal and pauses when game window loses focus; stops on win/loss.
- Mine counter shows total mines minus current placed flags; clamps at 0 when more flags than mines.
- End states: display victory animation (sunglasses face) or defeated face showing exploded mine. Offer Restart button.

### 6.3 User Interface and Controls
- Top panel containing:
  - Menu bar with `Game` and `Help` menus replicating original options (New, Beginner, Intermediate, Expert, Custom, Marks, Sound toggle, Best Times, Exit / About).
  - Mine counter on left, timer on right, reset face button centered.
- Main grid area sized according to mode; maintain pixel-perfect borders, beveled edges, and 3D borders.
- Status line showing messages (“Game in progress”, “You won!”) consistent with Win98 phrasing.
- Keyboard support:
  - `Enter` or `Space` to click focused cell; arrow keys move focus.
  - `Ctrl+F` to toggle flag on focused cell.
  - `F2` to start a new game.
- Touch support:
  - Single tap to reveal, long press to flag, two-finger tap to chord.
  - Haptics (where supported) on flag placement and game end states.
- Settings dialog to enable/disable sound, question marks, toggle compact mode, and reset statistics.

### 6.4 Sound and Feedback
- Recreate click, explosion, and victory sounds approximating Win98 audio cues using royalty-free equivalents.
- Provide accessible pause/stop for sound effects; respect OS-level reduced motion and mute preferences.
- Animate face button transitions and pressed tile states matching original timings (~120ms press animation).

### 6.5 Persistence and Statistics
- Store best completion times per difficulty in local storage; display “Best Times” dialog replicating Win98 UI.
- Track total games played, wins, win percentage, and current/longest win streak per mode.
- Provide export/import feature (JSON) for transferring statistics between browsers (optional stretch goal).

### 6.6 Help and Onboarding
- Include `Help` menu linking to in-app modal that documents controls, rules, and scoring.
- Offer optional first-run tooltip explaining touch gestures and first-click safety.

## 7. Visual and Interaction Design Requirements
- Base palette: use Windows 98 system colors (e.g., ActiveTitleBar, ButtonFace) or hex equivalents (#C0C0C0 background, #FFFFFF highlights, #808080 shadows, #000000 borders).
- Typography: default to `MS Sans Serif` fallback stack (`"Microsoft Sans Serif", "Segoe UI", Arial, sans-serif`).
- Icons: recreate 16x16 sprites for mines, flags, numbers, face expressions using pixel art assets.
- Layout: maintain consistent 2px borders, bevel effects, and spacing identical to original application.
- Responsive behavior: on small screens, scale grid while preserving square cells; reposition menu into overflow button if width < 480px.
- Accessibility: ensure 4.5:1 contrast for text elements; provide optional high-contrast theme while preserving Win98 aesthetic.

## 8. Non-Functional Requirements
### 8.1 Performance
- Initial load time under 2 seconds on simulated Slow 3G in Lighthouse.
- JavaScript bundle under 150 KB gzipped; CSS under 30 KB.
- Maintain 60 FPS animations on mid-range mobile devices.

### 8.2 Reliability
- Handle unexpected reloads by restoring last board state from local storage snapshot (board, flags, timer).
- Gracefully degrade when local storage unavailable (play session without persistence).

### 8.3 Compatibility
- Pass automated cross-browser smoke tests on CI for Chrome, Firefox, Safari, Edge.
- Support both pointer and touch events; leverage Pointer Events API with fallbacks.
- No dependency on experimental features behind browser flags.

### 8.4 Accessibility
- Meet WCAG 2.1 AA for perceivable and operable criteria.
- Provide screen reader announcements for cell reveal, mine hits, and game end states using ARIA live regions.
- Respect user settings for reduced motion and prefers-reduced-transparency.

### 8.5 Security and Privacy
- No external analytics by default; only local telemetry stored. If remote analytics added later, require opt-in consent.
- Serve over HTTPS with subresource integrity for static assets.

### 8.6 Observability and Logging
- Client-side error boundary to capture runtime errors and show friendly fallback message.
- Optional integration with Sentry or similar for production error reporting (behind configuration flag).

## 9. Testing and QA Strategy
- Unit coverage target: 90% for core game logic (board generation, reveal algorithm).
- Component/UI tests: cover menu interactions, flagging, chording, statistics dialogs.
- Cross-browser manual QA checklist executed per release for target platforms.
- Lighthouse audit scores: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 80.
- Regression snapshots stored per release to detect visual drift.

## 10. Localization and Internationalization
- Default language English; structure UI text via i18n library (e.g., FormatJS) for future expansion.
- Ensure time, date, number formatting respects user locale when multi-language support is activated.

## 11. Deployment and Release Criteria
- CI pipeline must pass lint, unit tests, component tests, and Playwright smoke suite before release tagging.
- Manual QA sign-off on desktop Chrome, Safari, Firefox, Edge and mobile Safari, Chrome.
- Release artifacts include PWA manifest, service worker, static assets hashed for cache busting.

## 12. Open Questions
- Should we ship optional remote leaderboard integration in a later milestone? Answer: No
- Are there plans for cloud save synchronization across devices? Answer: No
- Do we need telemetry for feature usage beyond local statistics? Answer: No
