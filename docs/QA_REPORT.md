# Final Fantasy II — Automated & Browser QA Report (`FFII-Guide`, slug: `ff2`)

## 1. Automated Gate Results
- **`npm run typecheck` (`tsc -b`):** PASS (0 errors)
- **`npm run lint` (`eslint .`):** PASS (0 errors, 0 warnings)
- **`npm test` (`vitest run`):** PASS (`28/28` unit tests across `storage.test.ts`, `syncEngine.test.ts`, and `companionMode.test.ts` — including note-preserving `resetProgress`, authoritative server `updatedAt` priority, `QuotaExceededError` `fallbackState` preservation, `schemaVersion: 2`, 64k joined-key cap, C0/C1/BiDi sanitization, IPv4 auth-domain rejection, and `ff-guides:companion:ff2` cloud-sync isolation)
- **`npm run audit:data`:** PASS — 20 steps (234 chests / 48 missable), 20 chest locations (234 / 48 missable), 128 Bestiary entries (12 permanent missables, 166 bidirectional drops, `#124 Iron Giant` 1.6% on 5F–7F), 148 encyclopedia items (54 weapons incl. Unarmed, 49 armor, 31 consumables/battle items, 14 key items), 40 Magic Tomes across 8 PR town shops, 15 Key Terms (4 missable), 28 achievements (27 Xbox), 293 unique progress IDs (1:1 True 100% Hub parity)
- **`npm run audit:missables`:** PASS — 10 gates (9 permanent PONR + 1 pre-finale); True 100% Gate Release Invariant & Zero-Missable Story Mode Invariant verified
- **`npm run audit:search`:** PASS — 418 indexed entries across 6 categories, zero spoiler leaks in `spoilerSafe=true` (including `Pandaemonium`, `boulder trap`, `Leon`, `Dark Knight`)
- **`npm run build`:** PASS (`dist/index.html` + `dist/404.html`; `firebase-*.js` dynamically loaded only when configured — omitted from initial `<link rel="modulepreload">`; entry `index-*.js` `190.9 kB` / `56.5 kB` gzip; Latin font subsets)
- **`npm audit --omit=dev --audit-level=moderate`:** PASS (`0` vulnerabilities)

## 2. Real Headless Chromium, PONR Guard Regression & Visual SVG Verification
Verified against `vite preview` across **Midnight Rebellion (Dark)** and **Altair Chronicle (Light)** at **Desktop (`1440×900`)**, **Tablet (`768×1024`)**, **Mobile (`390×844`)**, and **Narrow Mobile (`320×844`)**:
- **Dreadnought PONR Guard Browser Regression:** Jumped to Step #07 (`Dreadnought`) in Focus Mode; clicking `Complete Step & Advance` with `loc-dreadnought` unchecked kept Step #07 unchecked and focused while surfacing the `role="alert"` blocking warning; `Preview Next` remained separate for passive reading; after checking all required Step #07 gate items, `Complete Step & Advance` cleanly marked Step #07 complete and advanced to Step #08.
- **Zero horizontal overflow & zero inner-card clipping** across all 8 theme × viewport combinations (including verified `390×844` Mobile Focus Mode screenshot).
- **Zero runtime `[style]` attributes**, strict production CSP (`style-src 'self'; font-src 'self'; img-src 'self'`), **0 console errors**, **0 uncaught page errors**, **0 failed local asset requests**.
- **All 3 Bespoke Inline SVGs visually inspected:** `WildRoseCrest`, `RebellionRouteSchematic` (all 9 permanent PONR badges + spoiler-safe `Final Citadel` legend), and `KeywordChainSchematic` (both `#07 Dragoons -> Excalibur` and `#13 Cyclone -> Blood Sword` dashed connectors + `aria-label`s).

---

## 3. T3-02 Fenced Legacy Edition Bonus Modes Verification (Post-Final-Edit)
- **Automated Checks (All Green):**
  - `npm run typecheck` (`tsc -b`): **PASS** (`0` errors)
  - `npm run lint` (`eslint .`): **PASS** (`0` errors, `0` warnings)
  - `npm test` (`vitest run`): **PASS** — **5 test files, 50/50 tests passed** (including 13 new tests in `tests/legacyBonusModes.test.ts` covering data integrity, 293 PR isolation, spoiler safety, plain 13+ voice, and `legacyBonusStorage` security/resilience)
  - `npm run audit:data`: **PASS** — `293` untouched Pixel Remaster IDs (`1:1` True 100% parity), `ALLOWED_LEGACY_BOSS_IDS === ALL_LEGACY_BOSS_IDS` (`12`), `4` SoR heroes, `4` SoR areas, `10` SoR bosses, `4` Arcane entrances, `5` zero-encounter pairs, `45` Arcane Key Terms, `2` Arcane bosses, `15` ultimate gear & spell tomes, `0` ID collisions
  - `npm run audit:missables`: **PASS** (`10` gates verified)
  - `npm run audit:search`: **PASS** (`540` indexed items across `7` categories, `0` spoiler leaks including all 7 legacy secret-query round-trips)
  - `npm run build` + `postbuild`: **PASS** (`dist/404.html` verified; `legacy-bonus-modes` `21.41 kB` gz & `LegacyBonusView` `7.11 kB` gz strictly isolated)
  - `node ff-guides-orchestration/scripts/audit-player-voice.mjs FFII-Guide --check`: **PASS** (`0 copy candidates`)
- **Real Headless Chromium 4-Viewport QA (`1440×900`, `1024×768`, `768×1024`, `390×844` @ `http://127.0.0.1:4193/FFII-Guide/`):**
  - **Cold-Load Bundle Isolation:** Confirmed `0` requests for `legacy-bonus-modes-*.js` or `LegacyBonusView-*.js` on initial Hub load.
  - **19/19 Viewport & Sub-Tab Sweeps:** `overflow: 0`, `leaks: []`, `danglingAriaControls: []` (including 0-match keyword filter), **0 console errors · 0 page errors · 0 failed requests**.
  - **Interactive Verification:** AchievementsView spoiler-safe guest delta (`achDeltaSafe: true`) + jump to Arcane Labyrinth, Soul of Rebirth roster redaction (`sorRosterHidden: true`), inline `SpoilerText` reveal → global Spoiler-Safe OFF → ON re-hide (`true`), Command Palette jump (`Arcane Word #45: Guardian` → `#arcane-kw-45`), local-only legacy boss tracker reload persistence (`2 / 12 Bosses`) with Pixel Remaster save untouched (`0/293 (0%)`), and Dark/Light screenshots verified across `1440×900` & `390×844`.
