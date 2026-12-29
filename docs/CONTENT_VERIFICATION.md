# Final Fantasy II — Content & Ground-Truth Verification Log

**Primary Baseline:** *Final Fantasy II Pixel Remaster* (PC / PS4 / Switch / Xbox / Mobile)  
**Secondary Edition Delta:** *Dawn of Souls* (GBA) & *20th Anniversary Edition* (PSP)  
**Verification Standard:** Every Bestiary stat, elemental/status immunity, drop table, treasure chest count, shop price, spell formula, Key Term cutoff, trophy/achievement condition, and edition delta in `src/data/*` was cross-checked across multiple independent authoritative sources.

---

## 1. Key Discrepancies Audited & Resolved

| Topic | Conflicting Claims Found | Verified Ground Truth (Pixel Remaster) | Resolution Sources |
|---|---|---|---|
| **Total Treasure Chests** | Older/port guides cite `235`, `236`, or `239` chests | Exact **`234` chests** across 20 chest-bearing segments, with **`48` permanently missable chests** (`1` Altair, `10` Dreadnought, `5` Leviathan, `8` Paul's House in Fynn, `7` Cyclone, `17` Castle Palamecia). Key-item chests (`Mythril`, `Pass`, `Snowcraft`, `Egil's Torch`, `White Mask`, `Black Mask`, `Crystal Rod`) **do** count toward `234`; the `Ultima Tome` crystal does **not**. | PSNProfiles (`16576`/`16577`), IGN PR Chests, Vorxu Missables, Steam `2599601129`, The Wayside |
| **Iron Giant Bestiary Number & Floors** | Commonly misremembered as `#128`, or listed on `8F` (`Vorxu`) | Iron Giant is **`#124`** (`#128` is Pandaemonium's final boss at `15,000` HP). Spawns at **`1.6%` on Pandaemonium `5F–7F`** (**not** `8F`, and **not** inside the 5F northeastern hidden Masamune room). | GCGX PR Datamine (`iron_giant.html`, `pandaemonium.html`), GamerCorner, PSNProfiles |
| **Missable Bestiary Count** | Some summaries tag Leviathan sea foes (`#041`, `#053`, `#055`) or `#086 Imperial Shadow` as missable | Exact **`12` permanently missable Bestiary entries**: **7 pre-Cyclone World Map** (`#011`, `#031`, `#040`, `#042`, `#045`, `#052`, `#054` — `#042 Helldiver` also appears in Dreadnought) + **5 Cyclone / Castle Palamecia** (`#022`, `#071`, `#091`, `#094`, `#106`). `#041`, `#053`, `#055`, and `#086` all appear on the post-Cyclone World Map/Sea. `#044`, `#046`, `#085`, `#090`, `#093`, `#128` are mandatory story battles. | GCGX (`monster.html`, `drop.html`, `back.html`), PSNProfiles Bestiary, Vorxu individual enemy cards |
| **Snowcraft `Concentration` Minigame** | Present in WSC / PS1 *Origins* / GBA / PSP | **Removed in Pixel Remaster.** FF II PR has **28 trophies** (27 on Xbox omitting `Master of II`) and **no minigame trophy** (unlike FF I PR's 15-Puzzle). | GCGX (`diff.html`, `tips.html`, `trophy.html`), PSNProfiles `21821`, TrueAchievements, Final Fantasy Wiki |
| **`Machanon` & GBA/PSP-Only Equipment** | Included in *Dawn of Souls* / *20th Anniversary* references | **`Machanon`**, **`Wyvern Lance`**, **`Wild Rose` (sword)**, **`Stardust Rod`**, **`Bracers`**, and all 9 PSP *Arcane Labyrinth* weapons do **not** exist in Pixel Remaster. **`Zeus's Wrath`** also does **not** exist in FF II PR. Documented strictly in `EDITION_DELTAS`. | GCGX (`weapon.html`, `shop.html`, `diff.html`), Vorxu, Jinsoku, SoloPlayGuide, FF Wiki |
| **PR Exact Item Naming & Encyclopedia Counts** | Older ports use `Yoichi's Bow`, `Hermes' Shoes`, `Spider's Silk`, `Bacchus's Cider`, `Protection Ring`, `Power Vest`, `Ripper Knife` | Exact PR catalog = **`148` entries** (`53` Weapons + `Unarmed`, `49` Armor, `12` Standard Consumables + `19` Battle Items, `14` Key Items) using exact PR names: **`Yoichi Bow`**, **`Hermes's Shoes`**, **`Spider Silk`**, **`Bacchus's Wine`**, **`Protect Ring`**, **`Power Sash`**, **`Ripper`**. **`Dragon Shield`** is strictly drop-only (`#122 Blue Dragon`, `#123 Red Dragon`)—no Jade Passage chest in PR. | GCGX (`english.html`, `weapon.html`, `protector.html`, `item.html`), Vorxu, Jinsoku, SoloPlayGuide |
| **Shop Prices & Paloom/Poft Mythril Vendors** | GBA/PSP lists `Cross` at 50G and `Axe` at 150G; GCGX shop table omits Paloom/Poft post-Mythril NPCs | In PR, **`Cross` = 80 Gil** and **`Axe` (Paloom/Poft) = 100 Gil**. After giving Tobul the Mythril in Altair, **Paloom and Poft** both gain Mythril weapon vendors (`Mythril Spear`, `Mythril Sword`, `Mythril Axe`, `Mythril Bow`). | GCGX (`shop.html`), Vorxu Shops, Final Fantasy Wiki, GameFAQs `faqs/41133`, Jinsoku |
| **Cyclone 5F Chest Contents** | GCGX `cyclone.html` accidentally pasted `Ice Lance, Ice Brand` from Mysidian Tower 5F | Verified as **`Defender`** and **`Diamond Armor` (`#106 General x2` ambush)** across GCGX `chart03.html`, Vorxu Missables, and RPG Guides. | GCGX `chart03.html`, Vorxu Missables, RPG Guides |
| **Temporary Guest Gear & PR System Fixes** | Classic guides warn that departing guests permanently delete equipped gear | Pixel Remaster **automatically unequips** leaving temporary guests back into inventory, removes Famicom/PS1 stat-down penalties, fixes mid-battle HP/MP growth (cumulative loss tracked), restores visible Magic Interference on weapons & shields, and fixes the **Ultima** damage formula (`Levels = Sum(8 Weapons) + Sum(All Learned Spells)`, ignores M.DEF and M.Int). | GCGX (`diff.html`, `interference.html`, `ultima.html`, `slv.html`), GameFAQs PR Board `79831142`, `ffx.sakura.ne.jp`, Vorxu |
| **Minor Datamine Notes (`#085`, `#095`, `#120`, `#121`)** | GCGX `monster.html` lists `#085` DEF `76` (vs. `75` in `emperor.html`/Vorxu), duplicates `Lightning` on `#095 Mythril Golem`, and prints `Poison` on `#120 White Dragon` | Reconciled via Vorxu cross-check: `#085` DEF `75`, `#095` Weak `Lightning` / Resists `Fire, Ice, Poison`, `#120` Weak `Fire` / Absorbs `Ice`, `#121` Weak `Lightning` / Absorbs `Poison`. | GCGX (`monster.html`, `emperor.html`), Vorxu Bestiary |

---

## 1b. GameFAQs Top-Guide TOC Parity Matrix

Cross-referenced against [Draspie893's 2025 FF II PR Walkthrough](https://gamefaqs.gamespot.com/pc/323459-final-fantasy-ii-pixel-remaster/faqs/82229), [SneakyHeather's 2026 100% / Guest-Structured Walkthrough](https://gamefaqs.gamespot.com/pc/323459-final-fantasy-ii-pixel-remaster/faqs/82346), [Yoshitora's System FAQ](https://gamefaqs.gamespot.com/pc/323459-final-fantasy-ii-pixel-remaster/faqs/82770), and GCGX/Vorxu PR datamines:

| TOC Reference Area | Status | Verified Pixel Remaster Implementation |
|---|---|---|
| **6 Guest Party Member Dossiers** (`Minwu`, `Josef`, `Gordon`, `Leila`, `Ricard`, `Leon`) | **Complete (P0)** | `GUEST_DOSSIERS` in `src/data/chestsAndKeywords.ts` & `KeywordsAndGrowthView.tsx` — handedness (`Leila` & `Leon` Left-Handed), exact PR starting HP/MP/stats/skills, Minwu's 16 spells, Leila's PR `Thunder Lv.4` (vs. FC Lv.2), Gordon's `154%` default M.Int trap, Leon's empty-spell-slot Ultima caveat & `320%` M.Int / `Wt 92` Diamond Armor drag, PR auto-return rule vs. GBA/PSP *Soul of Rebirth* warning. |
| **Consolidated Magic Interference (M.Int) Table** | **Complete (P0)** | `MAGIC_INTERFERENCE_WEAPONS` (8 tiers: `0%` Unarmed/Masamune → `70%` Bows/All Shields → `100%` Blood Sword) & `MAGIC_INTERFERENCE_ARMOR` (19 breakpoints: `0%` Ribbon/Gold Hairpin/Robes/Protect Ring & `1%` Cuirasses/Power Sash/Black Garb → `40%` Thief's Gloves trap → `100%` Diamond Gloves/Genji Armor/Genji Gloves), indexed in `src/lib/search.ts`. |
| **Exact PR Stat Growth, Evasion & Lv.1–16 XP Thresholds** | **Complete (P0/P1)** | `PR_STAT_GROWTH_RULES` (HP/STA & MP/MAG `>1/10` cumulative loss threshold with safe mid-battle healing, STR/INT/SPR/AGI, `Evasion Level` [left `#` in `NxYY%`] vs. `Evasion %` [right `#`], `Magic Defense Level`, both Lv.16 at `1,600` XP) + exact `SKILL_MASTERY_THRESHOLDS` (`0, 20, 45, 70, 100, 135, 175, 220, 270, 330, 400, 480, 570, 660, 760, 860`) & formula (`uses + avgRank + mod − currentLv`, max `+1`/battle). |
| **Exact PR Ultima Formula & Blood Sword Math** | **Complete (P1/P2)** | `PR_ULTIMA_BREAKDOWN` (`Levels = Σ8 weapons/shield + Σ16 magic slots [empty = 0]`, `Tier = floor(Levels/24)`, `Base = UltimaLv × (Tier + floor(Tier/2))² + 100`, all-target `÷4`, random `0…(Base mod 256)`, `5%` crit `×2`, ignores M.DEF & M.Int, `9,316` max base at all Lv.16) + Blood Sword `~Max HP / 16` per hit callout (`~937`/hit on final boss). |
| **Esuna Lv.7/Lv.8 KO & Exact Spell Mechanics** | **Complete (P0/P1)** | `MAGIC_TOMES` & `MagicAndShopsView.tsx` — Esuna single-target (`Lv.1 Blind → Lv.6 Stone → Lv.7 KO`) vs. all-target 1-tier penalty (`Lv.2 Blind → Lv.8 KO`), Basuna (`Lv.1–6`, no all-target penalty), Barrier 8-element unlock order, Teleport field HP remaining `Current HP / (17 − Lv)` (`0` HP lost at Lv.16), Toad flee-forfeits-drop + ally cure, Mini ally cure, Swap, Berserk (keeps player control!), Haste, Osmose. |
| **8 Reusable Battle-Cast Weapons & 10-Target Rare Drop Matrix** | **Complete (P1/P2)** | `REUSABLE_CAST_WEAPONS` (7 Item-menu reusable without equipping + attack-triggered `Healing Staff`) & `RARE_DROP_FARMING_MATRIX` (`#124 Iron Giant` 1.6% 5F–7F NOT hidden Masamune room, `#113 Lamia Queen`, `#092 Death Rider`, `#122/#123/#121 Dragons`, `#106 General` missable cutoff, `#033 Gottos`, `#125/#126/#127` guardians, chest-only `Masamune`) + PR weighted-slot drop note + `Ripper` PR-verified `+20`/hit confidence note in `ChestsAndItemsView.tsx` & `KeywordsAndGrowthView.tsx`. |
| **Snowcraft Concentration & Stardust Rod** | **Explicitly Excluded from PR** | Confirmed non-PR content (removed in Pixel Remaster / *Soul of Rebirth* exclusive); kept strictly inside `EDITION_DELTAS` so PR parity remains 100% pure. |

---

## 2. Automated Integrity Audits

All data invariants are verified by three Node ESM scripts in `scripts/`:
- `node scripts/audit-data.mjs` — verifies 128 sequential Bestiary entries (`12` missable, separated Direct vs. Status elements, `#124 Iron Giant` rare, `#128` spoiler-safe), exact `148` `ITEMS_ENCYCLOPEDIA` entries (`54` weapons / `49` armor / `31` consumables / `14` key items, zero GBA/PSP-only gear), 100% bidirectional drop parity across `BESTIARY`, `ITEMS_ENCYCLOPEDIA`, and `MAGIC_TOMES`, all `40` Magic Tomes across `8` PR Town Shops (no `Machanon`), exact `234` chests (`48` missable) across both `CHEST_LOCATIONS` and `WALKTHROUGH_STEPS` (20 stops), all `15` Key Terms (`4` missable), `28` PR Achievements (`27` Xbox, no Snowcraft trophy), and 1:1 `TRUE_100_IDS === ALL_PROGRESS_IDS` Hub parity.
- `node scripts/audit-missables.mjs` — enforces the **True 100% Gate Release Invariant** across all 10 `PreCutoffGate`s, guarantees all 9 permanent PONR gates also hold in `Story / Casual · Zero Missables` mode for every permanent missable (`48` chests, `12` bestiary entries, `4` Key Terms, Rebel Camp, Blood Sword), and verifies `#124 Iron Giant` gates Platinum/100% without blocking Story mode.
- `node scripts/audit-search.mjs` — verifies all 6 search categories, zero duplicate search IDs, **zero spoiler leaks** under `spoilerSafe === true` (Dark Knight = Leon, Emperor returning from Hell / Pandaemonium, guest sacrifices), and complete discoverability when `spoilerSafe === false`.

---

## 3. Authoritative Source URLs

### GCGX — *FF II Pixel Remaster* Datamine (JP)
- https://gcgx.games/ff2/re/
- https://gcgx.games/ff2/re/monster.html
- https://gcgx.games/ff2/re/drop.html
- https://gcgx.games/ff2/re/attribute.html
- https://gcgx.games/ff2/re/weapon.html
- https://gcgx.games/ff2/re/protector.html
- https://gcgx.games/ff2/re/shield.html
- https://gcgx.games/ff2/re/item.html
- https://gcgx.games/ff2/re/shop.html
- https://gcgx.games/ff2/re/magic.html
- https://gcgx.games/ff2/re/ultima.html
- https://gcgx.games/ff2/re/interference.html
- https://gcgx.games/ff2/re/slv.html
- https://gcgx.games/ff2/re/words.html
- https://gcgx.games/ff2/re/back.html
- https://gcgx.games/ff2/re/diff.html
- https://gcgx.games/ff2/re/tips.html
- https://gcgx.games/ff2/re/trophy.html
- https://gcgx.games/ff2/re/english.html
- https://gcgx.games/ff2/re/chart01.html · https://gcgx.games/ff2/re/chart02.html · https://gcgx.games/ff2/re/chart03.html
- https://gcgx.games/ff2/re/iron_giant.html · https://gcgx.games/ff2/re/emperor.html · https://gcgx.games/ff2/re/blood_sword.html · https://gcgx.games/ff2/re/excalibur.html
- https://gcgx.games/ff2/re/dreadnought.html · https://gcgx.games/ff2/re/leviathan.html · https://gcgx.games/ff2/re/cyclone.html · https://gcgx.games/ff2/re/palamecia_castle.html · https://gcgx.games/ff2/re/jade.html · https://gcgx.games/ff2/re/pandaemonium.html

### Vorxu — *Final Fantasy II Pixel Remaster* Complete Reference (EN)
- https://vorxu.com/final-fantasy-2-pixel-remaster/bestiary
- https://vorxu.com/final-fantasy-2-pixel-remaster/weapons
- https://vorxu.com/final-fantasy-2-pixel-remaster/armor
- https://vorxu.com/final-fantasy-2-pixel-remaster/shops
- https://vorxu.com/final-fantasy-2-pixel-remaster/magic
- https://vorxu.com/final-fantasy-2-pixel-remaster/key-items
- https://vorxu.com/final-fantasy-2-pixel-remaster/key-terms
- https://vorxu.com/final-fantasy-2-pixel-remaster/missables
- https://vorxu.com/final-fantasy-2-pixel-remaster/leveling
- https://vorxu.com/final-fantasy-2-pixel-remaster/trophy-guide
- https://vorxu.com/final-fantasy-2-pixel-remaster/walkthrough/pandaemonium

### Trophies, Achievements, Chests & Cross-Edition References
- PSNProfiles (28 PS4 Trophies / 234 Chests / 48 Missable / 128 Bestiary / 27 Locations):
  - https://psnprofiles.com/trophies/21821-final-fantasy-ii
  - https://psnprofiles.com/guide/16576-final-fantasy-ii-trophy-guide
  - https://psnprofiles.com/guide/16577-final-fantasy-ii-the-pixel-remaster-walkthrough
- Steam & Xbox Achievement Registries:
  - https://truesteamachievements.com/game/FINAL-FANTASY-II/achievements
  - https://steamvault.dev/games/1173780
  - https://www.trueachievements.com/game/FINAL-FANTASY-II/achievements
  - https://steamcommunity.com/sharedfiles/filedetails/?id=2599601129
- IGN FF II Pixel Remaster Chests:
  - https://www.ign.com/wikis/final-fantasy-ii/Final_Fantasy_2_Pixel_Remaster_Chests
  - https://www.ign.com/wikis/final-fantasy-ii/Fynn_Chests
  - https://www.ign.com/wikis/final-fantasy-ii/Semitt_Falls_Chests
  - https://www.ign.com/wikis/final-fantasy-ii/Cave_of_Mysidia_Chests
  - https://www.ign.com/wikis/final-fantasy-ii/Castle_Pandaemonium_Chests
- Jinsoku PR Equipment & Key Item Tables (JP):
  - https://jinsoku.net/ff2/item/buki.html · `shield.html` · `head.html` · `body.html` · `arm.html` · `items.html` · `key_items.html` · `password.html`
- SoloPlayGuide, GamerCorner, RPG Guides, Final Fantasy Wiki & GameFAQs:
  - https://www.soloplayguide.com/games/final-fantasy-ii-pixel-remaster/equipment
  - https://guides.gamercorner.net/ffii/monsters/iron-giant
  - https://rpg-guides.co.uk/final-fantasy/ff2/
  - https://finalfantasywiki.com/wiki/Final_Fantasy_II_shops
  - https://finalfantasywiki.com/wiki/Final_Fantasy_II_weapons
  - https://finalfantasywiki.com/wiki/Final_Fantasy_II_armor
  - https://finalfantasywiki.com/wiki/Final_Fantasy_II_items
  - https://finalfantasywiki.com/wiki/Concentration
  - https://finalfantasy.fandom.com/wiki/Ultima_(Final_Fantasy_II)
  - https://finalfantasy.fandom.com/wiki/Arcane_Labyrinth
  - https://gamefaqs.gamespot.com/boards/323459-final-fantasy-ii-pixel-remaster/79831142
  - https://gamefaqs.gamespot.com/pc/323459-final-fantasy-ii-pixel-remaster/faqs/41133
  - https://ffx.sakura.ne.jp/ff2pr_chart.html
  - https://thewayside.no/guides/trophies/final-fantasy-ii-pixel-remaster
  - https://strategywiki.org/wiki/Final_Fantasy_II/Achievements_and_trophies
