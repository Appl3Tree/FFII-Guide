# Multi-Pass Audit & Remediation Log — Final Fantasy II Wild Rose 100% Guide

This document logs all findings from the 6-persona independent audit (`Pass 1`–`Pass 6`), visual responsive QA (`320px` / `390px` mobile viewports), and Focus Mode Point-of-No-Return (PONR) safety verification, together with every concrete remediation applied across the UI and core-data tracks.

---

## Summary Ledger

| Pass | Reviewer Persona | Critical | High | Medium | Low | Unresolved Critical / High / Medium |
|---|---|---:|---:|---:|---:|---:|
| **Pass 1** | Senior Full-Stack Developer | 0 | 1 | 2 | 0 | **0** |
| **Pass 2** | Principal UI/UX Designer | 0 | 1 | 2 | 0 | **0** |
| **Pass 3** | Veteran FF II 100% Completionist & Fact-Checker | 1 | 1 | 0 | 1 | **0** |
| **Pass 4** | Application Security Engineer | 0 | 0 | 1 | 5 | **0** *(1 hosting note documented)* |
| **Pass 5** | Performance Engineer | 1 | 0 | 1 | 0 | **0** |
| **Pass 6** | QA & Accessibility Engineer | 0 | 0 | 2 | 2 | **0** |
| **Visual QA & Safety** | Responsive (`390px`/`320px`) & PONR Guard | 1 | 0 | 1 | 1 | **0** |
| **Total** | **All Passes** | **3** | **3** | **9** | **9** | **0** |

---

## Pass 1 — Senior Full-Stack Developer

**Verified Invariants:**
- All 7 `ActiveView` routes (`rebellion`, `walkthrough`, `chests`, `magic`, `keywords`, `bestiary`, `achievements`) sit behind `ViewBoundary` + `Suspense`.
- Cross-view `navigateTo` increments `highlightTarget.nonce`, `Dropped By` chips normalize 3-digit Bestiary IDs, and view jump timers clear on unmount/re-trigger.
- `InlineShopPanel` validates `targetShopId` against `TOWN_SHOPS` before rendering `Full Shop Stock`.
- `ALL_PROGRESS_IDS.length === TRUE_100_IDS.length === 293` with monotonic playstyle scoping (`story = 72`, `platinum = 253`, `100% = 293`).
- `COMPANION_KEY = 'ff-guides:companion:ff2'` is isolated from `ff2Guide.state.v2` and Firestore; `App` owns `keepAwake`, `focusedStepId`, and `document.documentElement` theme state.

**Findings & Remediations:**
1. **`P1-1` [High] `resetProgress` wiped user notes despite `BackupModal` promising notes stay intact**
   - **Location:** `src/hooks/useGuideProgress.ts`, `src/components/ui/BackupModal.tsx`
   - **Remediation:** Preserved `notes: prev.notes` alongside `preferences: { ...prev.preferences }` inside `resetProgress` and added regression test coverage confirming reset clears `checked` while retaining both `preferences` and `notes`.
   - **Status:** Resolved.
2. **`P1-2` [Medium] `companionStorage` `fallbackState` bypassed on real-browser `QuotaExceededError`**
   - **Location:** `src/lib/companionStorage.ts`, `src/hooks/useCompanion.ts`
   - **Remediation:** Returned `{ ...fallbackState }` immediately at the top of `loadCompanionState()` whenever `fallbackState !== null` (already cleared on successful `setItem` or cross-tab `storage` events) and added a `QuotaExceededError` regression test where `getItem` returns stale data.
   - **Status:** Resolved.
3. **`P1-3` [Medium] `WalkthroughView` re-fired stale `highlightId` jumps when toggling `focusMode`**
   - **Location:** `src/components/views/WalkthroughView.tsx`
   - **Remediation:** Tracked `focusMode` via `focusModeRef` and removed `focusMode` from the `highlightId` jump `useEffect` dependency array (`[highlightId, highlightNonce, orderedSteps, onChangeFocusedStepId]`) so toggling Focus Mode preserves the active step and filters.
   - **Status:** Resolved.

---

## Pass 2 — Principal UI/UX Designer

**Verified Invariants:**
- Distinct Wild Rose Rebellion identity (Midnight Rebellion dark obsidian/garnet/brass-gold + Altair Chronicle light vellum/crimson/antique bronze), WCAG AA `>= 4.5:1` across `.ff2-spoiler-btn`, `.ff2-btn-emerald`, and `--accent-gold`.
- Zero inline `style=` attributes across `src/` and `index.html`.
- All bespoke SVGs (`WildRoseCrest`, `RebellionRouteSchematic`, `KeywordChainSchematic`) sanitize `useId()` for `<defs>` gradients/markers with non-colliding text bounds.

**Findings & Remediations:**
1. **`P2-1` [High] `1.25:1–1.55:1` WCAG AA contrast failure on active `(Pre-Cyclone)` town shop pills in Dark Mode**
   - **Location:** `src/components/views/MagicAndShopsView.tsx`
   - **Remediation:** Switched the nested `(Pre-Cyclone)` `<span>` to `selectedTownId === shop.id ? 'text-rose-950' : 'text-rose-700 dark:text-rose-300'`, raising contrast on active `.ff2-btn-primary` gold pills from `1.25:1–1.55:1` to `8.1:1–11.0:1`.
   - **Status:** Resolved.
2. **`P2-2` [Medium] Unanchored `#07 DRAGOONS -> EXCALIBUR` reward callout card in `KeywordChainSchematic`**
   - **Location:** `src/components/ui/KeywordChainSchematic.tsx`
   - **Remediation:** Added a non-overlapping `.svg-route-missable` dashed `<path>` with `markerEnd` routing from `#07 Dragoons` (`x=678, y=256`) through the inter-row channel (`y=270 -> x=18 -> y=398 -> x=28`) into the `#07 DRAGOONS -> EXCALIBUR` reward card.
   - **Status:** Resolved.
3. **`P2-3` [Medium] `RebellionRouteSchematic` omitted crimson `PONR` badges on 4 of the 9 permanent cutoff stops**
   - **Location:** `src/components/ui/RebellionRouteSchematic.tsx`
   - **Remediation:** Updated `isPonrStop(step)` to return `true` whenever `step.gate?.isPermanentPonr` is `true`, surfacing crimson `PONR` badges across all 9 permanent cutoff stops (`#07`, `#09`, `#10`, `#11`, `#14`, `#15`, `#16`, `#17`, `#18`).
   - **Status:** Resolved.

---

## Pass 3 — Veteran FF II 100% Completionist & Fact-Checker

**Verified Invariants:**
- Exact `234` Pixel Remaster chests (`48` permanent missables: `1` Altair + `10` Dreadnought + `5` Leviathan + `8` Paul's House + `7` Cyclone + `17` Castle Palamecia).
- `128` sequential Bestiary entries (`12` permanent missables + `1.6%` `#124 Iron Giant` on 5F–7F, excluding the hidden 5F Masamune room).
- `148` Item Encyclopedia entries (`53` weapons + `Unarmed`, `49` armor, `31` consumables/battle items, `14` key items) with exact PR English naming, drop-only `Dragon Shield`, zero leaked GBA/PSP-only gear, `40` Magic Tomes, `15` Key Terms, and `28` PR trophies (`27` Xbox, zero Snowcraft minigame trophy).

**Findings & Remediations:**
1. **`P3-1` [Critical] Wrong Dreadnought 2F direction for permanently missable `Sleep Blade`**
   - **Location:** `src/data/walkthrough.ts`, `src/data/chestsAndKeywords.ts`, `src/data/itemsEncyclopedia.ts`
   - **Remediation:** Corrected all three references to take 1F's central stairs to the isolated **east** 2F room and walk right/east through the hidden wall for `Sleep Blade`, keeping `Dark Bow`, `Thief's Gloves`, `Hi-Potion`, and `Potion` in the **west** 2F prison wing with Hilda and Cid.
   - **Status:** Resolved.
2. **`P3-2` [High] Unredacted guest-sacrifice and `Pandaemonium` spoilers when `spoilerSafe === true`**
   - **Location:** `src/data/walkthrough.ts`, `src/data/chestsAndKeywords.ts`, `src/data/bestiary.ts`, `src/data/achievementsAndEditions.ts`, `src/lib/search.ts`, `scripts/audit-search.mjs`, `src/components/views/RebellionHubView.tsx`, `src/components/ui/RebellionRouteSchematic.tsx`, `src/components/views/ChestsAndItemsView.tsx`, `src/components/views/WalkthroughView.tsx`
   - **Remediation:**
     - Replaced Josef's boulder-trap spoiler in Step 5 with neutral departure text.
     - Updated `RebellionHubView` to refer to `departing guests` when `spoilerSafe === true` instead of naming `Minwu, Josef, and Ricard` entering *Soul of Rebirth*.
     - Rendered `{spoilerSafe ? 'Final Citadel' : 'Pandaemonium'}` in `RebellionRouteSchematic`'s bottom legend.
     - Redacted `Pandaemonium` to `Final Citadel` / `The Sovereign of the Final Citadel` across safe fields in data files and `search.ts` while preserving `Pandaemonium` in `spoilerTitle`/`spoilerName`, rendered via `resolveSpoilerText(loc.name, loc.spoilerName, spoilerSafe, false)` in `ChestsAndItemsView` and `WalkthroughView` dossiers, and enforced in `scripts/audit-search.mjs`.
   - **Status:** Resolved.
3. **`P3-3` [Low] Dreadnought world-map landing site described as `SE Marsh`**
   - **Location:** `src/data/walkthrough.ts`
   - **Remediation:** Updated Step 7 landing directions from `SE Marsh` to `Marshland north of Fynn (south of Kashuan)`.
   - **Status:** Resolved.

---

## Pass 4 — Application Security Engineer

**Verified Invariants:**
- Fail-closed `firestore.rules` with strict `owns(userId)`, `schemaVersion == 2`, `updatedAt == request.time`, allowlisted preferences, prototype-key guards, `<= 2000` checked keys, and `<= 64,000` joined-key limit.
- Strict production CSP (`style-src 'self'`, `object-src 'none'`, `worker-src 'none'`, `assetsInlineLimit: 0`), RFC-1123 TLD validation in `firebaseAuthDomain.ts`, zero inline scripts/styles, zero DOM/XSS sinks, and SHA-pinned GitHub Actions with `persist-credentials: false`.
- Prototype-pollution hardening, `updatedAt <= 8_640_000_000_000_000`, C0/DEL/C1/BiDi stripping, and per-UID `localStorage` isolation.

**Findings & Remediations:**
1. **`P4-1` [Medium] `resetProgress` wiped synced user notes despite explicit UI consent guarantee**
   - **Location:** `src/hooks/useGuideProgress.ts`, `src/components/ui/BackupModal.tsx`
   - **Remediation:** Preserved `notes: prev.notes` in `resetProgress` (same fix as `P1-1`).
   - **Status:** Resolved.
2. **`P4-2` [Low] Unbounded `clientUpdatedAt` in `firestore.rules` & client preferred `clientUpdatedAt` over server `updatedAt`**
   - **Location:** `firestore.rules`, `src/hooks/useGuideProgress.ts`
   - **Remediation:** Capped `data.clientUpdatedAt <= 8640000000000000` in `firestore.rules` and updated `extractUpdatedAt()` to prefer authoritative server `raw.updatedAt.toMillis()` before falling back to `raw.clientUpdatedAt`.
   - **Status:** Resolved.
3. **`P4-3` [Low] Unaborted async `FileReader` in `BackupModal` lacked close/unmount cancellation and auth-session binding**
   - **Location:** `src/components/ui/BackupModal.tsx`, `src/App.tsx`
   - **Remediation:** Passed `sessionUid={user?.uid ?? null}` from `App.tsx` to `BackupModal`, tracked the active `FileReader` in `activeReaderRef` with an incrementing `readTokenRef`, aborted in-flight reads on new upload / `open === false` / unmount / `sessionUid` change, and rejected `onload` restores if `sessionUid` changed mid-read.
   - **Status:** Resolved.
4. **`P4-4` [Low] `parseBackupJson` called `raw.trim()` before size check & paste `<textarea>` was unbounded**
   - **Location:** `src/lib/storage.ts`, `src/components/ui/BackupModal.tsx`
   - **Remediation:** Moved `raw.length > MAX_BACKUP_BYTES` ahead of `raw.trim().length === 0` in `parseBackupJson`, guarded `BackupModal`'s paste `<textarea>` `onChange` against inputs `> MAX_BACKUP_BYTES` with the 1 MB error banner, and replaced per-render `importText.trim()` with non-allocating `/\S/.test(importText)`.
   - **Status:** Resolved.
5. **`P4-5` [Low] Unconstrained `workflow_dispatch` could inject build secrets on non-`main` branches**
   - **Location:** `.github/workflows/deploy.yml`
   - **Remediation:** Added `if: github.ref == 'refs/heads/main'` to `jobs.build`.
   - **Status:** Resolved.
6. **`P4-6` [Low / Accepted Hosting Limitation] Meta-only CSP cannot enforce `frame-ancestors`**
   - **Location:** `index.html`, `vite.config.ts`
   - **Documentation:** GitHub Pages does not support custom HTTP response headers, and W3C CSP Level 3 ignores `frame-ancestors` inside `<meta http-equiv="Content-Security-Policy">`. Modern browsers partition third-party `localStorage`/`IndexedDB` across origins (`github.io` is on the Public Suffix List), isolating cross-site frames to empty guest state. If deployed behind a custom CDN/reverse proxy (e.g., Cloudflare) in the future, configure HTTP headers `Content-Security-Policy: frame-ancestors 'none'` and `X-Frame-Options: DENY`.
   - **Status:** Documented (accepted GitHub Pages hosting constraint).

---

## Pass 5 — Performance Engineer

**Verified Invariants:**
- All 6 non-default views and all 4 modals are `React.lazy()`-split.
- `@fontsource` imports restrict font subsets to `latin` and `latin-ext` weights only.
- Search indices and per-view lowercase haystacks are memoized per `spoilerSafe` state.

**Findings & Remediations:**
1. **`P5-1` [Critical] `~327 KB` Firebase SDK loaded eagerly into initial JS modulepreload graph even when local-only**
   - **Location:** `src/lib/firebase.ts`, `src/hooks/useGuideProgress.ts`
   - **Remediation:** Removed all top-level static imports of `firebase/app`, `firebase/auth`, and `firebase/firestore/lite`; exposed a cached dynamic `loadFirebaseClients()` loader invoked inside `useGuideProgress` strictly when `firebaseEnabled === true` so local-only and unconfigured cold loads emit zero Firebase modulepreload overhead. (`progressIds.ts` remains statically imported for synchronous 293-ID playstyle summaries and live PONR gate labels on first paint.)
   - **Status:** Resolved.
2. **`P5-2` [Medium] `CommandPalette` omitted `useDeferredValue` on global search input**
   - **Location:** `src/components/ui/CommandPalette.tsx`
   - **Remediation:** Added `const deferredQuery = useDeferredValue(query)` driving `searchGuide(deferredQuery, spoilerSafe, 24)`, result-count display, empty-state display, and the `setSelectedIndex(0)` reset effect.
   - **Status:** Resolved.

---

## Pass 6 — QA & Accessibility Engineer

**Verified Invariants:**
- `useModalDialog` traps `Tab`/`Shift+Tab`, locks body scroll, handles `Escape`, and restores focus across all 5 `role="dialog"` surfaces.
- Roving `tabIndex` + Arrow/Home/End keys operate across all 3 `tablist`s and `PlaystyleSelect` `radiogroup`; filter pills expose `aria-pressed`; chips enforce `min-h-6`; and playstyle selectors use unique `idPrefix` values.

**Findings & Remediations:**
1. **`P6-1` [Medium] Invalid interactive `<button>` nested inside `<li role="option">` in `CommandPalette`**
   - **Location:** `src/components/ui/CommandPalette.tsx`
   - **Remediation:** Removed the inner `<button>` wrapper and attached `onClick`, `onMouseEnter`, `cursor-pointer`, and active/hover flex classes directly to `<li role="option" aria-selected={active}>` for clean WAI-ARIA 1.2 combobox semantics.
   - **Status:** Resolved.
2. **`P6-2` [Medium] Non-wrapping header tab/edition button bars clipped horizontally at `320px`**
   - **Location:** `src/components/views/MagicAndShopsView.tsx`, `src/components/views/RebellionHubView.tsx`
   - **Remediation:** Added `flex-wrap` to the header `role="tablist"` in `MagicAndShopsView` and the edition `role="group"` bar in `RebellionHubView`, and updated `.ff2-window-header` horizontal padding to `px-3.5 sm:px-5` across views.
   - **Status:** Resolved.
3. **`P6-3` [Low] Bestiary `320px` 3-column stat strip truncated multi-range `Gil` values behind hover-only `title`**
   - **Location:** `src/components/views/BestiaryView.tsx`
   - **Remediation:** Added `col-span-2 sm:col-span-1` to the `Gil` stat cell and removed `truncate` and hover-only `title` on `<dd>`, pairing `Gil` (2 cols) + `Act` (1 col) cleanly on row 2 at `320px`.
   - **Status:** Resolved.
4. **`P6-4` [Low] Interactive `<g role="button">` reward-branch cards in `KeywordChainSchematic` lacked `aria-label`**
   - **Location:** `src/components/ui/KeywordChainSchematic.tsx`
   - **Remediation:** Added explicit `aria-label` attributes (`"Inspect Key Term #7 Dragoons for Excalibur reward"` and `"Inspect Key Term #13 Cyclone for Paul's Secret Cache and Blood Sword"`) to both focusable reward-branch `<g role="button">` elements.
   - **Status:** Resolved.

---

## Visual QA (`390px` / `320px`) & PONR Completion Safety

1. **`QA-1` [Critical] Focus Mode `Complete Step & Advance` bypassed unresolved PONR / Pre-Cutoff Gates**
   - **Location:** `src/components/views/WalkthroughView.tsx`
   - **Remediation:** Guarded `handleCompleteAndAdvance` with `evaluateGate(step.gate, playstyle, checked)`. When `!gateEval.isSafe`, completion and step advancement are blocked, an inline `role="alert"` `gateBlockMessage` explains the exact remaining item count, and the viewport smoothly scrolls to `#gate-${step.gate.id}` (auto-clearing as soon as `isSafe` becomes `true` or the focused step changes). Kept passive preview navigation (`Prev`, `<select>`, and `Preview Next`) separate so players can inspect later stops without accidentally clearing a permanent cutoff.
   - **Status:** Resolved.
2. **`QA-2` [Medium] Mobile `390px` Focus Mode `<select>` and Next PONR Gate banner clipped inside `.ff2-window`**
   - **Location:** `src/components/views/WalkthroughView.tsx`
   - **Remediation:** Converted the Focus Mode toolbar into wrapping rows with `min-w-0 w-full max-w-full sm:w-auto sm:flex-1` on `#ff2-focus-step-select`, added `min-w-0` to both progress grid cards, and stacked the Next PONR Gate banner via `flex-col sm:flex-row` so no control clips at `390px` or `320px`.
   - **Status:** Resolved.
3. **`QA-3` [Low] Doubled Act badge (`Act 1 · Act I · The Wild Rose Rebellion`) in Walkthrough step headers**
   - **Location:** `src/components/views/WalkthroughView.tsx`
   - **Remediation:** Rendered `{step.actTitle}` directly instead of `Act {step.act} · {step.actTitle}`.
   - **Status:** Resolved.

---

## Post-Integration Verification Checklist

Run once both remediation tracks merge:
- `npx tsc --noEmit`
- `npx vitest run`
- `node scripts/audit-data.mjs && node scripts/audit-missables.mjs && node scripts/audit-search.mjs`
- `npm run build` (confirm zero `firebase-*.js` in `dist/index.html` modulepreload when unconfigured and zero inline `style=` attributes)
- Visual responsive check at `320px` and `390px` in Dark & Light modes (Focus Mode toolbar, active `(Pre-Cyclone)` town pills, Bestiary stat strip, `KeywordChainSchematic` Dragoons branch arrow, and `RebellionRouteSchematic` 9 PONR badges)

---

## T3-02 Legacy Bonus Modes — Independent Multi-Pass Review & Remediation (`FF2T302Reviewer` + `FF2T302SecReviewer`)

| Pass | Severity | Issue | Remediation & Verification |
|---|---|---|---|
| Pass 3 & Pass 4 (Spoiler Hygiene) | **Critical / High** | `#047 Zombie Borghen` was unredacted in 4 main-game data files (`bestiary.ts`, `walkthrough.ts`, `chestsAndKeywords.ts`, `itemsEncyclopedia.ts`), causing `audit-search.mjs` to fail when `sor-boss-zombie-borghen.spoilerName` was harvested; returning-guest Soul of Rebirth identities (`Minwu`, `Josef`, `Ricard`, `Scott`) also leaked via `delta-guest-auto-unequip`, `KeywordsAndGrowthView`, `search.ts` `soulOfRebirthWarning`, and Gordon/Leila/Sanctuary weapon notes. | Redacted `#047` to `Undead Commander` (`spoilerName: 'Zombie Borghen'`) across all 4 files; added `spoilerDetails` on `delta-guest-auto-unequip` + `<SpoilerText>` in `AchievementsView` & `KeywordsAndGrowthView`; gated `soulOfRebirthWarning` in `search.ts`; moved Gordon/Leila & named Sanctuary carry-over notes into `spoiler*` fields; verified `0` leaks in `audit-search.mjs` and live Chromium. |
| Pass 2 & Pass 3 (`SpoilerText` Supersets) | **High** | Several `spoilerDetail` / `howToObtainSpoiler` / `strategySpoiler` / `spoilerTrueNameNote` fields in `legacyBonusModes.ts` were written as short addenda rather than full replacements, erasing the 15-spell list, 4F door directions, PSP Clear Data warning, and Sanctuary reset cycle when `spoilerSafe === false` or inline `Spoiler` was clicked. | Rewrote all 12 affected `spoiler*` fields in `legacyBonusModes.ts` as complete supersets preserving 100% of gameplay mechanics alongside full character/location names. |
| Pass 4 (Search Audit Coverage) | **Medium** | `audit-search.mjs` only checked `SOUL_OF_REBIRTH_BOSSES[].spoilerName` and lacked per-item dynamic suppression assertions and legacy secret-query probes (`Zombie Borghen`, `Emperor (Light / Heaven)`, `Arubboth Emperor`, `Stardust Rod Minwu`, `Wild Rose Arubboth Scott`, `Bracers Josef`, `Wyvern Lance Arubboth Ricard`). | Expanded `audit-search.mjs` to assert zero `##` prefixes, zero SoR character/boss leaks across `SOUL_OF_REBIRTH_HEROES`/`AREAS`/`BOSSES`/`LEGACY_ULTIMATE_GEAR`, `spoilerZone` suppression on `RARE_DROP_FARMING_MATRIX`, and 7 legacy secret-query round-trips. |
| Pass 1, Pass 4 & Pass 6 (Deep-Link & Storage Polish) | **Low (×3)** | `SOUL_OF_REBIRTH_HEROES` and Machanon/Waterfall `shopsSummary` were not indexed in `search.ts`; `ARCANE_ENTRANCES` `<tr>` lacked `ff2-target-highlight`; `legacyBonusStorage.ts` checked UTF-16 `.length` without UTF-8 `TextEncoder` byte cap and `LegacyBonusView` `storage` handler needed `storageArea` check + synchronous ref update. | Indexed `SOUL_OF_REBIRTH_HEROES` & `shopsSummary` in `search.ts`, added `ff2-target-highlight` to `ARCANE_ENTRANCES` rows, added UTF-8 byte cap + `localStorage ?? null` in `legacyBonusStorage.ts`, and hardened cross-tab `handleStorage` in `LegacyBonusView.tsx`. |

**T3-02 Final Verdict:** **0 Critical · 0 High · 0 Medium · 0 Low unresolved findings.**
