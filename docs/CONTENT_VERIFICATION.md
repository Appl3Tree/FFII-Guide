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
| **PR 100% Single-Slot Drop Table** | Earlier notes omitted reported slot weights | **100% drop** confirmed across GCGX and Vorxu for enemies with table entries (Gil shares slots). Per-slot weights (`20%×3 / 10%×3 / 5%×2`) are reported by Vorxu only (`https://vorxu.com/final-fantasy-2-pixel-remaster/tips`) and not published on GCGX (`https://gcgx.games/ff2/re/drop`), so the UI displays them with a caveat. | https://gcgx.games/ff2/re/drop · https://vorxu.com/final-fantasy-2-pixel-remaster/tips |
| **Bafsk Pass B1/1F Warp Tile** | Floor labels varied (`1F`, `B1F`, `B2F`) and exit path was understated | Pass chest sits in the room right beside the post-Dreadnought launch exit (`B1F`/`1F`/`B2F` depending on guide), and the same room contains a **warp tile returning directly to Bafsk's exterior**. | https://gcgx.games/ff2/re/bafsk_sewers · https://www.gamerguruguides.com/guides/final-fantasy-2-walkthrough-part-4 · https://vorxu.com/final-fantasy-2-pixel-remaster/walkthrough/bafsk-cave |

---

## 1b. GameFAQs Top-Guide TOC Parity Matrix

Cross-referenced against [Draspie893's 2025 FF II Origins Walkthrough (PR-linked)](https://gamefaqs.gamespot.com/pc/323459-final-fantasy-ii-pixel-remaster/faqs/82229), [SneakyHeather's 2026 100% / Guest-Structured PSP Walkthrough](https://gamefaqs.gamespot.com/pc/323459-final-fantasy-ii-pixel-remaster/faqs/82346), [Yoshitora's System FAQ](https://gamefaqs.gamespot.com/pc/323459-final-fantasy-ii-pixel-remaster/faqs/82770), and GCGX/Vorxu PR datamines:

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

## 1A. Top-5 GameFAQs Walkthrough Parity Ledger (Playable Steps & Edition Conflicts)

Following `FACT_CHECK_PROTOCOL.md` §1A, all **20 chronological Pixel Remaster walkthrough stops** in `src/data/walkthrough.ts` were upgraded and audited as **playable step-by-step instructions** (not just headings/checklists) against the **top 5 GameFAQs walkthroughs** plus **Pixel Remaster datamines/maps** to prevent legacy port mechanics from leaking into Pixel Remaster.

### Primary GameFAQs Guides Inspected (Top 5)

| Author | Guide / URL | Edition Covered | Selection Basis & Status |
|---|---|---|---|
| **Action (R Jackson)** | [FFII Guide and Walkthrough](https://gamefaqs.gamespot.com/pc/323459-final-fantasy-ii-pixel-remaster/faqs/50500) (v1.5, 2007) | PSP / GBA *Dawn of Souls* | #1 *Most Recommended* (FAQ of the Month Oct 2007); inspected Semitt/Snow/Kashuan/Dreadnought/Snowcraft routes. Note: PSP `Arcane Labyrinth` and `Soul of Rebirth` marked `[IN PROGRESS]` in Action v1.5. |
| **Cyril (Stephanie Nutter)** | [FFII Origins Full FAQ/Guide](https://gamefaqs.gamespot.com/pc/323459-final-fantasy-ii-pixel-remaster/faqs/39694) (v1.2, 2006) | PlayStation *Origins* | #2 *Most Recommended*; inspected Castle Fynn 4F/1F false walls and Castle Palamecia room-by-room path + legacy Warp block. |
| **SneakyHeather** | [FFII Walkthrough](https://gamefaqs.gamespot.com/pc/323459-final-fantasy-ii-pixel-remaster/faqs/82346) (updated 2026-01-21) | PSP 20th Anniversary | #3 / FAQ of the Month Jan 2026; read all main-game chapters (`Pre-Minwu` through `Leon`), exact guest setups, false walls, door orders, and PSP *Arcane Labyrinth* boundary. |
| **Draspie893** | [FFII No Grinding Walkthrough](https://gamefaqs.gamespot.com/pc/323459-final-fantasy-ii-pixel-remaster/faqs/82229) (v1.0, 2025-11-09) | PS1 *Origins* (PR-linked listing) | Modern accessible no-grind route; inspected Altair/Fynn/Semitt/Bafsk/Snow/Kashuan/Tropical/Coliseum/Palamecia sections & combat cues. |
| **KeyBlade999** | [FFIIj Guide and Walkthrough](https://gamefaqs.gamespot.com/pc/323459-final-fantasy-ii-pixel-remaster/faqs/70140) (Final, 2014-09-23) | NES / Famicom | Detailed classic baseline; inspected TOC + Semitt Falls/Altea/Bofsk routing and legacy mechanics baseline. |

### Independent Pixel Remaster Corroboration Sources Used

Because all 5 GameFAQs full walkthroughs above cover **NES / PS1 Origins / GBA / PSP** rather than Pixel Remaster directly, every high-risk PR claim (Teleport rules, trap-room encounter equalization, false walls, floor naming, stat crystals, and PR-only item/Gil values) was corroborated directly against PR sources:
- **GCGX *FF2 Pixel Remaster* Datamine & Maps** (`chart01–03.html` + `chart01.webp`, `semitt_falls.html`, `bafsk_sewers.html`, `snow_cave.html`, `kashuan.html`, `dreadnought.html`, `deist_cave.html`, `colosseum.html`, `south_island.html` + `south_island04.jpg`, `fynn_castle.html`, `mysidia_cave01.jpg`, `mysidia_tower.html` + `mysidia_tower05.jpg`, `cyclone.html`, `palamecia_castle.html`, `excalibur.html`, `jade.html`, `pandaemonium.html`, `teleport.html`, `diff.html`) and **Jinsoku PR Dreadnought Map** (`jinsoku.net/ff2/map/daisenkan.PNG`)
- **Vorxu *FF2 Pixel Remaster* Walkthrough** (route, chest, false-wall, and boss sections inspected across all 19 chapters, including Masked Village `1F` and Paul's Bed east-wall screenshots)
- **RPG Guides PR Walkthrough** (`rpg-guides.co.uk/final-fantasy/ff2/`), **Jinsoku PR Guides** (`jinsoku.net/ff2/`), **FF Dic Wiki** (`wikiwiki.jp/ffdic/` for PR equalized trap rooms & PR Castle Palamecia Teleport), **Final Fantasy Wiki** (`Trap_Room`, `Concentration`, `Mysidian_Tower`)

### Edition Conflicts & Verification Resolutions Logged

| Conflict / High-Risk Claim | Legacy GameFAQs Claim | Verified Pixel Remaster Ground Truth | Resolution |
|---|---|---|---|
| **Empty / "Trap Room" Encounter Rate** | FC/PS1/GBA/PSP: `128/256` (50%/step) forced battles from center of empty rooms (`wikiwiki.jp`, `FF Wiki`, `SneakyHeather`) | **PR equalized dungeon encounter rates** (~15–20 steps/fight, toggleable via Boost); empty side doors are lootless dead ends in PR (`wikiwiki.jp/ffdic`, `vorxu.com/tips`) | Updated inline warning to accurately distinguish PR dead-end rooms from legacy 50%/step Trap Rooms. |
| **Castle Palamecia Teleport** | NES (below 7F), PS1 Origins (`Cyril`), GBA, PSP (`SneakyHeather`, `Action`): Teleport/Warp **disabled** | **PR allows Teleport escape from all floors** (still **no foot exit** after 7F trapdoor) (`gcgx.games/ff2/re/palamecia_castle.html`, `wikiwiki.jp/ffdic`) | Stated PR Teleport escape + no foot exit + explicit legacy edition note on Step 18. |
| **Cyclone Exit Rules** | PS1/GBA/PSP (`SneakyHeather`): only Teleport/Warp exits before 7F | **PR allows Teleport AND walking out** (`gcgx.games/ff2/re/cyclone.html`, `rpg-guides.co.uk`, `wikiwiki.jp/ffdic`) | Clarified PR vs. legacy exit rules on Step 17. |
| **Castle Fynn Basement Teleport** | `rpg-guides.co.uk`: Teleport/Warp disabled in basement | `gcgx.games/ff2/re/teleport.html` only confirms Snow Cavern & Leviathan (`他にもありましたら…`) | **Evidence gap noted:** routed players safely out via the B5F warp pad and noted some guides block Teleport/Warp. |
| **Snow Cavern B1F Gil Chests** | Scout ledger noted `100G / 150G` (legacy/unverified) | **PR has `300 Gil` and `350 Gil`** (`gcgx.games/ff2/re/snow_cave.html`, `vorxu`, `Action`, `SneakyHeather`) | Kept PR `300 Gil / 350 Gil`; removed unverified FC Gil amounts. |
| **Paul's House Secret Passage Direction** | Scout ledger said "northeast wall" | **Southeast bedroom -> east wall right beside Paul's bed** (`vorxu` screenshot, `rpg-guides`, `ffx.sakura.ne.jp`) | Corrected to east wall right beside Paul's bed (Step 16). |
| **Tropical Island Hidden Village Floor** | Legacy guides sometimes label B3F/B1F | **PR labels the Masked Village `1F`** (`gcgx.games/ff2/re/south_island.html`, `vorxu`) | Standardized on PR-labeled `1F` Masked Village reached via B2F NW -> B3F -> SW B4F (Step 12). |
| **Mysidian Tower 10F Corner Silver Crystals** | FC/PS1/PSP: +10 to one random member; `gcgx.games/ff2/re/mysidia_tower` & `asobigokoro.work` put TR Agility / BR Intellect vs. `chart02` / `FF Wiki` / `SneakyHeather` putting TR Intellect / BR Agility | **`FRAME_VERIFIED` (FFII Pixel Remaster):** PR grants `+10` to ALL 4 party members with **Upper-left = `Spirit`**, **Lower-left = `Strength`**, **Upper-right = `Intellect` (`+10`)**, and **Lower-right = `Agility` (`+10`)**. Verified in PR gameplay footage (`https://www.youtube.com/watch?v=3sLWrQkaSEQ` @ `53:54`/`53:58` lower-right Agility +10; `54:31`/`54:35` upper-right Intellect +10). | Resolved conclusively in Step 15; removed the right-hand swap hedge while still directing players to touch all four outer crystals before the center gold crystal. |
| **Semitt Falls B2F Potion vs. Hi-Potion** | `SneakyHeather` swaps top-middle & SE water chests | **PR verified (`vorxu` chest screenshots):** NW Eye Drops, SE water Potion, top-middle (left of 4 doors) Hi-Potion | Corrected Step 03 B2F chest placement to match PR screenshots. |
| **Castle Palamecia 2F SE Chest** | FC/Origins (`Cyril`): `Knife` | **PR: `Ether`** (`gcgx.games/ff2/re/palamecia_castle.html`, `vorxu`, `rpg-guides`) | Listed `Ether in PR; Knife in FC/Origins` (Step 18). |
| **Dreadnought Post-Rescue Exit Blocker** | `SneakyHeather`: "Dark Knight blocks exit"; `rpg-guides`: "a guard blocks the exit ramp" | Confirmed **cannot leave normally once Hilda & Cid are rescued**; exact NPC identity varies by guide phrasing | Stated "a guard blocks the exit ramp" without over-specifying NPC sprite (Step 7). |
| **#124 Iron Giant Floor Pool** | `vorxu` lists `5F / 7F–8F` | **GCGX PR datamine lists `5F–7F` (1.6%)**, NOT 8F, NOT hidden Masamune room | Preserved `5F–7F` (1.6%) across Step 20 & Bestiary. |
| **Bafsk Cave Pass Floor Naming** | `Action`/`SneakyHeather`/`vorxu`: B2F; `gcgx`/`jinsoku`: 1F (or B1F) | Exact room location identical (east room immediately beside the launch cutscene exit + warp pad) | Routed cleanly from the launch cutscene exit back east to Pass + warp pad (Step 4). |

### Stop-by-Stop Playable Parity Ledger (20 / 20 PR Stops Verified; Browser Spot-Check Pending Parent Run)

| Stop | Directly Inspected Sources | Key Gaps Closed in `src/data/walkthrough.ts` | Status |
|---|---|---|---|
| **01 — Altair** | SneakyHeather (`pre-minwu`), Draspie (`altair`), Vorxu PR, GCGX PR (`chart01`) | Explicit `Hilda -> Wild Rose -> Minwu` keyword chain, east bedroom layout, hideout west Potion chest, PR Front/Back Row + M.Int growth note. | **Verified (PR)** |
| **02 — Gatrea / Fynn** | SneakyHeather (`pre-minwu`), Draspie (`fynn`), Vorxu PR, GCGX PR (`chart01`) | Occupied Fynn outer perimeter path (avoid Captains), Pub Bartender `Wild Rose` -> basement 3 Potions -> Scott `Wild Rose` -> Ring -> Altair `Mythril -> Minwu -> Dreadnought -> Airship` chain. | **Verified (PR)** |
| **03 — Paloom / Poft / Salamand / Semitt** | SneakyHeather (`minwu`), KeyBlade999 (`page=1`), Draspie (`semitt-falls`), Vorxu PR, GCGX PR (`semitt_falls.html`), wikiwiki.jp/ffdic PR | PR-calibrated Empty Room / Trap Room rule, `#076 Green Slime` 210 DEF magic cue, exact B1F–B5F route (`far-left door ONLY` on B2F & B3F), B5F Land Turtle + Sergeant + Teleport exit. | **Verified (PR)** |
| **04 — Bafsk Cave** | SneakyHeather (`minwu`), Draspie (`bafsk`), Vorxu PR, RPG Guides, GCGX PR (`bafsk_sewers.html`), Jinsoku PR | Bafsk spy (`Wild Rose` -> `Dreadnought`), B1F Longsword/Longbow path, post-cutscene Pass re-entry + warp pad exit, Poft Cid `Airship -> Sunfire` chain. | **Verified (PR)** |
| **05 — Snowcraft / Snow Cavern** | Action (`WALK.109–110`), SneakyHeather (`josef`), Draspie (`snow-cavern`), Vorxu PR, GCGX PR (`snow_cave.html`, `teleport.html`), FF Wiki (`Concentration`) | Minwu departure / Josef unarmed setup & PR auto-unequip vs. GBA/PSP/NES note, Semitt B1F blue-crystal hidden wall, No-Teleport warning, B1F–B6F exact order (`300G/350G` PR), B5F Beaver false wall, B6F shortcut -> Borghen, inline PS1/GBA/PSP Snowcraft Concentration delta. | **Verified (PR)** |
| **06 — Kashuan Keep / Chocobo** | Action (`WALK.151`), SneakyHeather (`gordon-1`), Draspie (`kasion-keep`), Vorxu PR, GCGX PR (`kashuan.html`) | Gordon `154% M.Int` trap & Back Row cue, exact 1F–5F door route (`middle` 3F pillar path, 4F upper-left central door, SW stairs to 4F isolated), physical-only Red Soul alert (+ non-elemental Drain/Osmose/Ancient Sword Curse), Chocobo Forest route. | **Verified (PR)** |
| **07 — Dreadnought** | Action (`WALK.155`), SneakyHeather (`gordon-1`), Vorxu PR, RPG Guides, GCGX PR (`dreadnought.html`), Jinsoku PR (`daisenkan.PNG`) | `Pass` vs. `Wild Rose` entry, walkway 600G, hidden 2F East wall (`Sleep Blade`), 2F West prison order + pre-cell no-exit warning, 4F chest row & delayed `Ice Shield` Hill Gigas ambush, Captain-free 5F engine route (visually verified on `jinsoku.net/ff2/map/daisenkan.PNG`), Altair `Dragoons -> Wyverns` chain. | **Verified (PR)** |
| **08 — Leila's Ship / Castle Deist** | SneakyHeather (`leila-1`), Vorxu PR, RPG Guides, GCGX PR (`chart02`) | Ship moored **east of Paloom** (not ferry dock), zigzag sea route to Deist, Lightning weakness on Killer Fish/Sea Snake, Left-Handed Leila setup, Castle Deist zero-encounter 2F/1F exact chest-room order. | **Verified (PR)** |
| **09 — Deist Cavern** | SneakyHeather (`leila-1`), Vorxu PR, GCGX PR (`chart02`) | Two-pass B1F split (`SE` vs. `SW`), Pendant -> Wyvern Egg interlude, **do not cross B3F east-west falling bridge**, `#081 Green Soul` physical-only ambush, B5F `second door from right` (`3rd from left`) Life Spring. | **Verified (PR)** |
| **10 — Coliseum / Rebel Camp** | SneakyHeather (`gordon-2`), Draspie (`coliseum`), Vorxu PR, GCGX PR (`colosseum.html`), RPG Site | B2F exact cell -> Antidote ambush -> central 3-chest vault route, B1F clockwise perimeter -> rightmost cell (Hilda), No-Teleport exit, Rebel Camp canoe/NW approach before Gottos. | **Verified (PR)** |
| **11 — Castle Fynn** | SneakyHeather (`leila-2`), Cyril (`Part 8`), Vorxu PR, GCGX PR (`fynn_castle.html`), RPG Guides | Rush Gottos first (clears upper-floor encounters), exact `Hilda Mysidia -> Mask -> Ekmet Teloess` + `Gordon Mysidia -> Ultima Tome` sequence, both 2F hidden walls (`Werebuster`, `Giant's Gloves`), 1F secret exterior wall hug, B1F–B5F route & B5F `second door from right` (`White Mask`). | **Verified (B1F–B5F Teleport gap noted)** |
| **12 — Mysidia / Tropical Island** | SneakyHeather (`leila-2`), Draspie (`tropical-island`), Vorxu PR, RPG Guides, GCGX PR (`south_island.html`, `south_island04.jpg`) | White Mask placed on Mysidia central-stairs Goddess statue first, exact B1F–B5F + PR `1F` Masked Village detour (Warp x3 option), B4F 3 isolated branches (`Phoenix Down`, `Gaia Drum/Sleepgrass x2`, `Death Idol`), Big Horn x4 + exit pad. | **Verified (PR)** |
| **13 — Cave of Mysidia** | SneakyHeather (`leila-2`), Vorxu PR, RPG Guides, GCGX PR (`mysidia_cave01.jpg`), Jinsoku PR | B1F NE -> west `Gold Hairpin`, central-east `Black Garb` + SW stair loop to Doppelganger (visually verified on `mysidia_cave01.jpg`), B2F east false wall (`3rd tile from bottom`), B3F west false wall (`4th tile from bottom`), B4F middle door (`Bell of Silence`), B5F right-side wall midpoint into boxed vault -> **NW (top-left) door** for Crystal Rod/Osmose (corroborated via RPG Guides + Vorxu, correcting SneakyHeather's "NE corner" typo). | **Verified (PR)** |
| **14 — Leviathan** | SneakyHeather (`ricard`), Vorxu PR, GCGX PR (`chart02`, `teleport.html`), `ffx.sakura.ne.jp` PR | No-Teleport warning, 1 HP/step acid tiles, `#041 Bolt Fish` Lightning-absorb cue, linear 1F/2F/3F chest order, Ricard heavy-plate swap cue, finish all 5 chests before Roundworm. | **Verified (PR)** |
| **15 — Mysidian Tower** | SneakyHeather (`ricard`), Vorxu PR, RPG Guides, GCGX PR (`mysidia_tower.html`, `mysidia_tower05.jpg`), Jinsoku PR, FF Wiki (`Mysidian_Tower`), YouTube PR (`3sLWrQkaSEQ`) | 1F hidden wall (`White Robe`), 3F far-west door (one-way), 4F->5F isolated `Ice Lance`, 5F east `<->` wall shortcut (`mysidia_tower05.jpg`), 7F NW door, 8F Flare ambush & door south of Flare, 9F `second door from left`, 10F PR whole-party corner crystals (UL Spirit, LL Strength, UR Intellect, LR Agility) + pre-Cyclone gate. | **Verified (PR · `FRAME_VERIFIED`)** |
| **16 — Paul's House / Mirror** | SneakyHeather (`ricard`), Vorxu PR (bedroom screenshot), RPG Guides, `ffx.sakura.ne.jp` PR, GCGX PR (`chart03`) | Exact `Hilda/Gordon Cyclone` -> SW Fynn Paul's House -> `east wall beside bed` (8 chests + Blood Sword) -> **then** Castle Fynn SW stairs -> 3F NW mirror (`Pendant`). | **Verified (PR)** |
| **17 — Cyclone** | SneakyHeather (`ricard`), Vorxu PR, RPG Guides, GCGX PR (`cyclone.html`), `wikiwiki.jp/ffdic` PR | Two-entry 1F split (`top-right` Ripper/Poison Axe -> `middle/top-left` Diamond Gloves/Helm), 4F dual stairs (**left first** for Defender/Diamond Armor + `#106 General x2`, then right for Wind Flute + Green Dragon), 7F boss rush, PR vs. legacy exit rules. | **Verified (PR)** |
| **18 — Castle Palamecia** | SneakyHeather (`ricard`), Cyril (`Part 12: Liberation`), Draspie (`castle-palamecia`), Vorxu PR, RPG Guides, GCGX PR (`palamecia_castle.html`), `wikiwiki.jp/ffdic` PR | North/top roof landing -> 7F trapdoor to 1F, 1F–2F routes (`Ether` PR vs. `Knife` FC), 3F SW `Thunder Spear` (Undead warning!), 4F cross intersection, 5F->6F/7F side branch first (`Sun Blade`, `Elixir x3`), 8F NW `Hellfire`/`Wind Flute`, PR Teleport vs. legacy no-Teleport note, permanent 4th ally Left-Handed / 92-Wt plate strip. | **Verified (PR)** |
| **19 — Excalibur / Jade Passage** | SneakyHeather (`leon`), Draspie (`castle-palamecia`), Vorxu PR, RPG Guides, GCGX PR (`jade.html`) | Castle Deist 2F Elina `Dragoons` -> Excalibur, B1F–B6F chest routes, elemental-absorb warnings, B3F **walk behind bottom waterfall** (`Death/Berserk/Haste/Flare`), B6F portal (`Warp Lv.2+` / Teleport), inline PSP `Arcane Labyrinth` / `Revive`–`Destroy` exclusion note. | **Verified (PR)** |
| **20 — Pandaemonium (Final Citadel)** | SneakyHeather (`leon`), Vorxu PR, RPG Guides, GCGX PR (`pandaemonium.html`), `wikiwiki.jp/ffdic` PR | 1F–3F (+ 3F 1-tile wall shortcut), 4F exact door order (`1 -> 2 -> 4 -> 3`), Door 1 hidden walls (`Genji Gloves` -> `Masamune`, unequip Blood Sword vs. Zombie Borghen!), Doors 2/4/3 wall shortcuts, 8F wall shortcut, `#124 Iron Giant` `5F–7F` (1.6%), 10F prep/save, inline GBA/PSP `Soul of Rebirth` exclusion note. | **Verified (PR)** |

---

## Unknown / Unverified Data

This section records unresolved gaps and conflicts that affect the walkthrough or its reference pages. See §§1 and 1A for other edition differences and resolved discrepancies.

| Item / Case | Edition(s) Affected | What Is Unknown or Conflicting | Why It Could Not Be Verified / How the Guide Handles It |
|---|---|---|---|
| **Per-slot drop weights (`20%×3 / 10%×3 / 5%×2`)** | Pixel Remaster | Populated with caveat: `https://gcgx.games/ff2/re/drop` confirms 100% single-slot drops (Gil shares the table) without listing slot weights; only `https://vorxu.com/final-fantasy-2-pixel-remaster/tips` publishes the 8-slot `20%/20%/20%/10%/10%/10%/5%/5%` weights. | `PR_DROP_SYSTEM_NOTE` and `BestiaryView.tsx` present the confirmed 100% rule alongside the reported 8-slot weights clearly labeled as unconfirmed across multiple guides. |
| **`Dragoons` Key Term exact cutoff trigger** | Pixel Remaster | Populated with caveat: `https://gcgx.games/ff2/re/back` lists Gordon (after Dreadnought until Wyvern Egg) and Elina (first meeting until Pendant) with its own inline disclaimer that the table needs confirmation (`確認が足りていない`), while `https://vorxu.com/final-fantasy-2-pixel-remaster/missables` differs. | `kw-dragoons` and Steps 7–9 present both reported windows with a caveat and enforce learning `Dragoons` before picking up the Pendant so the player is safe under the strictest rule. |
| **Castle Fynn Basement (B1F–B5F) Teleport/Warp restriction** | Pixel Remaster | **B5F purple warp tile `FRAME_VERIFIED`:** glowing purple diamond warp tile past the White Mask chamber prompts `"Leave? Yes / No"` and warps directly to the World Map outside Castle Fynn (`https://www.youtube.com/watch?v=a0zlWilNGXA` @ `19:00`, `9-LTFXv7ofg` @ `25:15`, `P0Rl45WVEGo` @ `34:50–35:10`, FFII Pixel Remaster). **Field `Teleport`/`Warp` spell flag `NO_CLEAR_FOOTAGE_FOUND`:** checked 5 PR runs (`a34lidkg5H8`, `9-LTFXv7ofg`, `a0zlWilNGXA`, `P0Rl45WVEGo`, `26yGGEylGPI`), none opened the Magic menu in B1F–B5F. | Step 11 and `loc-castle-fynn` keep `Teleport`/`Warp` caveated as reported disabled (not confirmed in Pixel Remaster) and route players cleanly out via the confirmed glowing purple warp tile past the White Mask chamber. |
| **Dreadnought post-rescue exit blocker NPC identity** | Pixel Remaster / PSP | **`NO_CLEAR_FOOTAGE_FOUND` (partial sprite frames verified):** FFII Pixel Remaster footage (`https://www.youtube.com/watch?v=l02t9B4Hw70` @ `23:40` & `37:54`; also checked `CH823DeJW6w`, `sv6rgWBoWkM`, `zMAwcSBdYE0`) confirms 1F post-rescue patrolling/stairway guards are regular Imperial soldier/guard sprites and the 5F post-Sunfire escape cutscene blocker is the Dark Knight, but no checked run walked back to the southern 1F entrance doorway after rescuing Hilda & Cid. | The gameplay consequence (you cannot exit to rest once Hilda and Cid are freed until the 5F engine is destroyed) is unanimous; Step 7 states "a guard blocks the exit ramp" without over-specifying the southern doorway sprite. |
| **Minor Bestiary stat/element discrepancies (`#085`, `#095`, `#120`, `#121`)** | Pixel Remaster | `gcgx` `monster.html` lists `#085 Emperor` DEF as `76` (while `emperor.html` and Vorxu list `75`), duplicates `Lightning` on `#095 Mythril Golem`, and lists `Poison` on `#120 White Dragon`. | Reconciled by majority cross-check against `emperor.html` and Vorxu (`#085` DEF `75`; `#095` weak Lightning / resists Fire, Ice, Poison; `#120` weak Fire / absorbs Ice; `#121` weak Lightning / absorbs Poison). |
| **Deist Cavern B5F Chimera count** | Pixel Remaster | The old directions said 1–4 Chimeras while the boss card and item reference said four. | [GCGX’s Deist Cavern map](https://gcgx.games/ff2/re/deist_cave) lists four #035 Chimeras in the scripted Life Spring fight, not a variable random encounter. The walkthrough and boss card now agree. |
| **King’s room in Altair** | Pixel Remaster | The Key Terms reference previously said southeast; the walkthrough said northeast. | The route places the King in the top-right of the two east rooms and Hilda in the bottom-right. Both now give the same directions. |
| **Sleep from Lamia Queen** | Pixel Remaster | Older copy said attacks either did not wake a sleeper or did not do so reliably. | [GCGX’s status guide](https://gcgx.games/ff2/re/status) explicitly states that attacks do not remove Sleep. The boss tip tells players to use Basuna or a Unicorn Horn instead. |
| **Evasion `8×99%` vs. guaranteed melee immunity on `#128`** | Pixel Remaster | Legacy guides often claim `8×99%` Evasion "completely nullifies" the final boss's HP-draining melee, even though each hit roll still caps at 99% (not 100%). | Reworded across Bestiary, Walkthrough, and Growth tips to state accurately that `8×99%` Evasion lets you dodge almost every hit from the HP-draining melee rather than claiming absolute 100% immunity. |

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

---

## T3-02 GameFAQs Deepening Pass — Fenced Legacy Edition Bonus Modes (GBA Soul of Rebirth & PSP Arcane Labyrinth)

- **Live GameFAQs Index Counts Recorded:**
  - GBA *Final Fantasy I & II: Dawn of Souls* (`https://gamefaqs.gamespot.com/gba/920240-final-fantasy-i-and-ii-dawn-of-souls/faqs`): **337** total guides listed.
  - PSP *Final Fantasy II: 20th Anniversary Edition* (`https://gamefaqs.gamespot.com/psp/937910-final-fantasy-ii/faqs`): **107** total guides listed.
- **Primary Authoritative Sources Cross-Checked (≥2 Independent Sources per Claim):**
  - `Mr_Jingles` — *Arcane Labyrinth Guide* (`#52406`, v1.3, `https://gamefaqs.gamespot.com/psp/937910-final-fantasy-ii/faqs/52406`)
  - `SneakyHeather` — *Walkthrough (PSP)* (`#82346`, Jan 2026 FAQ of the Month, `https://gamefaqs.gamespot.com/psp/937910-final-fantasy-ii/faqs/82346`)
  - `jorgom` — *Soul of Rebirth Guide* (`#34081`), `_Young-Gamer_` — *Walkthrough* (`#76935`) & *Bestiary* (`#76936`), `sco412` — *Soul of Rebirth Walkthrough* (`#47014`), `CptnJustc` — *Ultimate Weapon FAQ* (`#49816`)
  - Final Fantasy Wiki (`Soul of Rebirth`, `Raqia`, `Machanon`, `Chamber of the Seal`, `Arubboth`, `Emperor (Soul of Rebirth)`, `Bracers (Final Fantasy II)`, `Arcane Labyrinth`, `Phrekyos`, `Deumion (boss)`, `Final Fantasy II version differences`), StrategyWiki (`Dawn of Souls / Soul of Rebirth`), and Japanese reference wikis (`cour89.com`, `game8.jp`).
- **Key Multi-Source Corrections & Discrepancies Resolved:**
  - **Mobile Port Contrast vs. FF I:** Confirmed across FF Wiki, `cour89.com`, and `game8.jp` that **both** delisted iOS (2010–2021) and delisted Android (2012–2021) ports of *Final Fantasy II* retained *Soul of Rebirth* AND *Arcane Labyrinth* (whereas the 2005 JP Java Mobile release and 2021+ *Pixel Remaster* omitted both).
  - **Area & Relic Naming Precision:** Clarified *Unknown Cave*'s true name **Raqia** (`B1–B6`, mirrored Jade Passage, distinct from *Chamber of the Seal*), *Unknown Palace*'s true name **Arubboth** (`1F–10F`, mirrored Castle Pandaemonium, correcting StrategyWiki's swapped left/right 4F door directions), Ricard's **Wyvern Lance** (not Brionac), and Josef's **Bracers** (`Defense 30`, `Evasion -5%`, `Magic Defense 34%`, `+99 Accuracy / +99 Strength / +99 Stamina`, Spectral).
  - **Soul of Rebirth Boss & Formula Corrections:** Verified Roundworm `#168` at **2,000 HP** (`Attack 25`, `Defense 10`, vs. `jorgom` misquoting main-game 2,500 HP), Minwu's exclusive **Spirit-only Ultima formula** (`3 × Ultima Level × (Spirit + 100)`), and Light Emperor `#162` (`25,000 HP`) healing strictly via HP-draining physicals (no Cure/Curaga).
  - **Arcane Sanctuary Weapon Stats & Post-Deumion Farming:** Cross-checked base weapon Attack values across `cour89.com` & `game8.jp` (`Ragnarok 125`, `Gigantaxe 150 / +99 Stamina`, `Longinus 130`, `Artemis Bow 100`, `Abel's Lance 100`, `Dancing Dagger 70`, `Gungnir 65`, `Staff of Light 60`, `Dragon Claws 50`, noting `CptnJustc` `#49816` displayed Attack + Strength bonus), and verified via FF Wiki + `cour89.com` that **Phrekyos (`#170`) continues awarding all remaining Ultimate Weapons even after claiming `Revive Tome` or defeating Deumion (`30,000 HP`) for `Destroy Tome`**.
  - **Pixel Remaster Save & Progress Isolation:** `ALL_PROGRESS_IDS.length === 293` (`1:1` True 100% Hub parity), `storage.ts`, `syncEngine.ts`, and `firestore.rules` remain 100% untouched; optional local-only bonus boss checks live strictly in `ff2-guide-legacy-bonus-v1`.
