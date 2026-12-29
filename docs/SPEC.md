# Final Fantasy II — Bespoke Zero-Missable 100% Guide Specification

## Visual & Menu Identity
- **Game-Authentic Shell:** Wild Rose Rebellion manifesto aesthetic — completely distinct from FF I's Cornelian Royal Blue.
  - **Midnight Rebellion (Dark, default):** Palamecian obsidian-slate (`#0c0910`), Wild Rose garnet-crimson command window headers (`#631229 → #350916`), Rebellion forged brass-gold (`#e6b85c`) double-rule borders, and warm ivory prose (`#f6eee2`).
  - **Altair Chronicle (Light):** Rebel-manifesto vellum (`#f9f3e7`), Wild Rose crimson headers (`#6d142e`), deep espresso ink (`#1a1418`), antique bronze rules (`#b89356`), WCAG AA ≥4.5:1 across every badge, button, and spoiler control.
- **Typography:** `@fontsource/cinzel` (latin/latin-ext display headers), `@fontsource/inter` (latin/latin-ext readable prose), `@fontsource/jetbrains-mono` (latin stat/chest/Gil telemetry).

## Completion Scope & Zero-Missable Focus
- **Primary:** *Final Fantasy II Pixel Remaster* (Steam / PS4 / Switch / Xbox / Mobile) — **234 treasure chests** (**48 permanently missable**), **128 Bestiary entries** (`#001`–`#128`, **12 permanently missable**, **`#124 Iron Giant`** 1.6% on Pandaemonium 5F–7F), **40 Magic Tomes** (20 White + 20 Black incl. `Ultima`), **15 Key Terms**, **14 Key Items**, **53 Weapons + Unarmed**, **49 Armor**, **31 Consumables & Battle Items**, and **28 Achievements/Trophies** (27 on Xbox omitting `Master of II`, 0 on Switch).
- **Secondary Edition Delta:** Clear Pixel Remaster vs. **GBA Dawn of Souls / PSP 20th Anniversary** differences (*Soul of Rebirth* postgame campaign, *Machanon*, *Concentration* Snowcraft minigame, *Arcane Labyrinth*, `Wyvern Lance`, guest auto-unequip in PR, removed stat-down penalties, restored Magic Interference).
- **Spoiler-Safe Mode ON by default:** Redacts late-game plot twists (Dark Knight identity / Leon, Emperor's return from Hell / Pandaemonium, guest sacrifices like Josef/Minwu/Ricard) with global + click-to-reveal toggles while NEVER hiding permanent missable warnings or Point-of-No-Return banners.

## Hardened Standards (Inherited from Wave 14 6-Pass Audit)
- Canonical `schemaVersion: 2`, fail-closed `firestore.rules`, safe `updatedAt <= 8.64e15`, C0/C1/BiDi sanitization, pre-read `file.size > MAX_BACKUP_BYTES`, RFC-1123 TLD validation in `firebaseAuthOrigin`, `useModalDialog` focus trapping across all 5 dialogs, WAI-ARIA roving `tabIndex` on tablists/radiogroups, `useId()` SVG `<defs>`, `useDeferredValue` search, Latin font subsets, lazy-loaded non-default views/modals + `firebase` chunk, `0` inline `style=`, and strict dev-safe CSP.
- **Canonical Hub Parity:** `TRUE_100_IDS` matches `ALL_PROGRESS_IDS` cleanly (or any optional keys use a clean prefix excluded in `FF-Guides` `isExcludedOptionalKey('ff2', key)`).
