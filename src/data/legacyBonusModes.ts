import type {
  ArcaneBossEntry,
  ArcaneEntranceEntry,
  ArcaneKeywordCategory,
  ArcaneKeywordFloor,
  LegacyEditionMatrixRow,
  LegacyRuleNote,
  LegacyUltimateGear,
  SoulOfRebirthArea,
  SoulOfRebirthBoss,
  SoulOfRebirthHeroPrep,
} from '../types/guide';

export const LEGACY_EDITION_MATRIX: readonly LegacyEditionMatrixRow[] = [
  {
    edition: 'Game Boy Advance (Dawn of Souls, 2004)',
    soulOfRebirth: true,
    arcaneLabyrinth: false,
    note: 'Introduced Soul of Rebirth; does not include Arcane Labyrinth or Arcane Sanctuary. Only one Blood Sword exists in the main campaign (the Castle Fynn basement copy became a Power Staff).',
  },
  {
    edition: 'PSP (20th Anniversary Edition, 2007–2008) & PSN Digital',
    soulOfRebirth: true,
    arcaneLabyrinth: true,
    note: 'Introduced Arcane Labyrinth and Arcane Sanctuary alongside Soul of Rebirth, adding exclusive character weapons (some of which carry into Soul of Rebirth), the Defend command, Art Gallery, and Item Collection.',
  },
  {
    edition: 'Delisted iOS / iPadOS (2010–2021) & Delisted Android (2012–2021)',
    soulOfRebirth: true,
    arcaneLabyrinth: true,
    note: 'Direct ports of the PSP 20th Anniversary Edition — both old iOS and old Android kept Soul of Rebirth and Arcane Labyrinth (Art Gallery and Item Collection were removed; delisted July 28, 2021).',
  },
  {
    edition: 'Pixel Remaster (PC, Mobile, PS4, Switch, Xbox — 2021+)',
    soulOfRebirth: false,
    arcaneLabyrinth: false,
    note: 'Built around the original main story; removed Soul of Rebirth, Arcane Labyrinth, Arcane Sanctuary, and the Snowcraft memory minigame.',
  },
  {
    edition: 'Japanese Java Mobile (2005, defunct)',
    soulOfRebirth: false,
    arcaneLabyrinth: false,
    note: 'Adapted from the Game Boy Advance release, but stripped out Soul of Rebirth, portraits, and bonus cutscenes.',
  },
  {
    edition: 'NES / Famicom (1988), WonderSwan Color (2001) & PS1 Origins (2002–2003)',
    soulOfRebirth: false,
    arcaneLabyrinth: false,
    note: 'Classic editions released before the bonus-mode era. WonderSwan Color added the Snowcraft minigame, and PS1 Origins added Bestiary, Art Gallery, and Item Collection.',
  },
];

export const SOUL_OF_REBIRTH_RULES: readonly LegacyRuleNote[] = [
  {
    id: 'sor-rule-unlock',
    title: 'How to Unlock Soul of Rebirth',
    detail:
      'Defeat the final boss of the Final Citadel in the main game, save Clear Data when prompted after the ending credits, then select Soul of Rebirth on the title screen and load that Clear Data file.',
    spoilerDetail:
      'Defeat the Hell-Born Emperor in Castle Pandaemonium, save Clear Data after the credits, and load it from the Soul of Rebirth title option to play the epilogue starring the four fallen heroes.',
  },
  {
    id: 'sor-rule-carryover',
    title: 'Exact Character Carry-Over (Never Strip Guests!)',
    detail:
      'Three of the four bonus-chapter heroes keep their exact HP, MP, stats, weapon and shield levels, learned spells, spell levels, and equipped gear from the moment they permanently leave your main party. The fourth hero always joins with fixed stats and gear. Never unequip your departing temporary allies!',
    spoilerDetail:
      'Minwu, Josef, and Ricard keep everything equipped and learned at the moment of their departures (Mysidian Tower, Snow Cave boulder trap, and Cyclone/Castle Palamecia). Scott was never playable in the main story and always starts with fixed Mythril gear and stats.',
  },
  {
    id: 'sor-rule-inventory',
    title: 'Separate Bag, Starting Supplies & Gil',
    detail:
      'Your main-game bag inventory, Key Terms, and Gil do not transfer into Soul of Rebirth. You begin with 0 Gil, 10 Ethers, and 5 Phoenix Downs — only what your returning heroes had equipped and learned carries over.',
  },
  {
    id: 'sor-rule-no-teleport',
    title: 'No Teleport Escape From Dungeons',
    detail:
      'Teleport will not warp your party out of Unknown Cave or Unknown Palace; you must walk back to Machanon on foot to rest or restock. Avoid saving deep inside a dungeon with empty MP and no recovery items. (Teleport still functions in battle as an instant-knockout Matter spell.)',
  },
  {
    id: 'sor-rule-unavailable-spells',
    title: '15 Spells Unobtainable Inside Soul of Rebirth',
    detail:
      'Fifteen spells cannot be bought or found in Soul of Rebirth: Drain, Osmose, Stop, Break, Death, Barrier, Wall, Dispel, Silence, Fog, Slow, Swap, Fear, Teleport, and Ultima for anyone except Returning Hero #1. Never delete your White Wizard’s starting Dispel, Fog, Barrier, Wall, Teleport, or Swap in the main game, and teach Osmose, Stop, or Slow to your late-game Dragoon before departure.',
    spoilerDetail:
      'Fifteen spells cannot be bought or found in Soul of Rebirth: Drain, Osmose, Stop, Break, Death, Barrier, Wall, Dispel, Silence, Fog, Slow, Swap, Fear, Teleport, and Ultima for anyone except Minwu. Never delete Minwu’s starting Dispel, Fog, Barrier, Wall, Teleport, or Swap before he leaves after Altair/Bafsk, and teach Ricard Osmose, Stop, Slow, or Break before his final stand at Palamecia (teaching Ricard the unique Break Tome sacrifices it for Firion’s main party).',
  },
  {
    id: 'sor-rule-blood-sword',
    title: 'Single Blood Sword Trade-Off & Snowcraft Bonus',
    detail:
      'Only one Blood Sword exists in Game Boy Advance, PSP, and old mobile releases (Paul’s House in Fynn, missable after Cyclone; the Castle Fynn basement copy became a Power Staff). Equipping it on your late-game Dragoon carries it into Soul of Rebirth at the cost of losing it for your main party. Winning a Masamune from the Snowcraft memory minigame also lets a departing guest carry that sword into the bonus chapter.',
    spoilerDetail:
      'Only one Blood Sword exists in Game Boy Advance, PSP, and old mobile releases (Paul’s House in Fynn, missable after Cyclone; the Castle Fynn basement copy became a Power Staff). Giving Ricard the sole Blood Sword before his final stand trivializes Ultima Weapon and the Light Emperor (16 hits maximum), though Firion’s party loses it for Castle Pandaemonium. Josef or Ricard can also carry a Masamune won via the Snowcraft memory minigame into Soul of Rebirth.',
  },
  {
    id: 'sor-rule-gba-vs-psp',
    title: 'Game Boy Advance vs. PSP & Delisted Mobile Differences',
    detail:
      'PSP and delisted iOS/Android releases add the Defend command and allow the three returning guests to bring in their exclusive Arcane Sanctuary ultimate weapons to dual-wield alongside their Unknown Palace relics. On PSP, complete main-game Bestiary entries (including Phrekyos) and Arcane Sanctuary rewards before saving Clear Data if you want full Extras completion on one file. (Power Vest was renamed Power Sash on old mobile ports.)',
    spoilerDetail:
      'PSP and delisted iOS/Android releases add the Defend command and allow Minwu (Staff of Light + Stardust Rod), Josef (Dragon Claws before claiming Bracers), and Ricard (Abel’s Lance + Wyvern Lance) to carry their Arcane Sanctuary ultimate weapons into Soul of Rebirth. On PSP, complete main-game Bestiary entries (including Phrekyos) and Arcane Sanctuary rewards before saving Clear Data if you want full Extras completion on one file. (Power Vest was renamed Power Sash on old mobile ports.)',
  },
];

export const SOUL_OF_REBIRTH_HEROES: readonly SoulOfRebirthHeroPrep[] = [
  {
    id: 'sor-hero-1',
    safeName: 'Returning Hero #1 — White Wizard',
    spoilerName: 'Minwu (White Wizard of Fynn)',
    joinPointSafe: 'Starts in your party immediately on Unknown Cave B1.',
    joinPointSpoiler:
      'Awakens in Unknown Cave (Raqia) B1 after sacrificing his life to break the seal on Mysidian Tower.',
    carryOverRuleSafe:
      'Right-handed. Carries over exact HP, MP, stats, weapon and shield levels, learned spells, spell levels, and equipped gear from the moment he permanently leaves the main party.',
    carryOverRuleSpoiler:
      'Right-handed. Carries over Minwu’s exact stats, HP/MP, weapon/shield levels, spells, and equipped gear from when he left after the Bafsk and Altair story beat.',
    recommendedPrepSafe:
      'Never discard his starting Dispel, Fog, Barrier, Blink, Wall, Teleport, or Swap — six of those spells cannot be relearned in Soul of Rebirth. Raise Blink, Barrier, and Teleport early, and on PSP or delisted mobile, earn and equip his exclusive Arcane Sanctuary ultimate weapon before he departs.',
    recommendedPrepSpoiler:
      'Keep Minwu’s starting Dispel, Fog, Barrier, Blink, Wall, Teleport, and Swap before he leaves after Altair/Bafsk (six cannot be relearned in Soul of Rebirth). Raise Blink, Barrier, and Teleport early, and on PSP or delisted iOS/Android farm the Arcane Sanctuary early and equip Staff of Light so he can dual-wield it with Stardust Rod for massive Spirit-scaled Ultima casts.',
  },
  {
    id: 'sor-hero-2',
    safeName: 'Returning Hero #2 — Prince of Kashuan',
    spoilerName: 'Scott (Prince of Kashuan)',
    joinPointSafe:
      'Joins on Unknown Cave B1 right after the opening fight against Black Knight and two Sergeants.',
    joinPointSpoiler:
      'Reunites with Minwu on Raqia B1 after dying from his wounds at Altair; joins permanently after defeating Black Knight and two Sergeants.',
    carryOverRuleSafe:
      'Left-handed. Never playable in the main campaign, so he always starts with fixed stats and gear: 700 HP, 100 MP, 30 Strength, 30 Spirit, 30 Intelligence, 30 Stamina, 35 Agility, 30 Magic; Swords Level 8, Shields Level 7, all other weapon skills Level 2; full Mythril set (Sword, Shield, Helm, Armor, Gloves); Fire, Blizzard, Thunder, and Cure Level 4 plus Life Level 1.',
    carryOverRuleSpoiler:
      'Left-handed. Scott has no main-game carry-over; he always joins with 700 HP, 100 MP, 30 across most stats (35 Agility), full Mythril gear, Swords Level 8, Shields Level 7, Fire/Blizzard/Thunder/Cure Level 4, and Life Level 1.',
    recommendedPrepSafe:
      'No main-game preparation is possible. Inside Soul of Rebirth, place his main sword in his left hand for full accuracy, build his Evasion early, and equip Wild Rose from Unknown Palace 5F so he can cast stackable party-wide Berserk XVI for free.',
    recommendedPrepSpoiler:
      'No main-game prep needed. Put Scott’s sword in his left hand, level his Evasion and spells in Raqia, and give him Wild Rose from Arubboth 5F to spam party-wide Berserk XVI against Ultima Weapon and the Light Emperor.',
  },
  {
    id: 'sor-hero-3',
    safeName: 'Returning Hero #3 — Rebel Martial Artist',
    spoilerName: 'Josef (Rebel of Salamand)',
    joinPointSafe:
      'Joins on Unknown Cave B2 after defeating the Undead Commander blocking the path.',
    joinPointSpoiler:
      'Joins on Raqia B2 after defeating Zombie Borghen, the Imperial officer behind the Snow Cave boulder trap.',
    carryOverRuleSafe:
      'Right-handed. Carries over exact HP, MP, stats, unarmed/weapon/shield levels, learned spells, and equipped gear from the moment he leaves the main party.',
    carryOverRuleSpoiler:
      'Right-handed. Carries over Josef’s exact stats, unarmed and shield levels, spells, and equipped gear from the moment he died holding back the boulder in the Snow Cave.',
    recommendedPrepSafe:
      'Leave strong armor and a shield equipped on him before he departs, and consider teaching him Barrier, Teleport, or early Mysidia utility spells like Swap and Wall. On PSP or delisted mobile, earn and equip his exclusive Arcane Sanctuary ultimate weapon before his departure so he starts strong until he claims Bracers on Unknown Palace 6F.',
    recommendedPrepSpoiler:
      'Never strip Josef before the Snow Cave — leave strong armor and a shield equipped, and consider teaching him Barrier, Teleport, or early Mysidia utility magic (Swap and Wall). On PSP or delisted mobile, equip his Arcane Sanctuary Dragon Claws before he dies in the Snow Cave (or bring a Snowcraft Masamune) to carry him until he claims Bracers on Arubboth 6F.',
  },
  {
    id: 'sor-hero-4',
    safeName: 'Returning Hero #4 — Last Dragoon',
    spoilerName: 'Ricard Highwind (Last Dragoon of Deist)',
    joinPointSafe: 'Joins on Unknown Cave B5 when you engage Roundworm.',
    joinPointSpoiler:
      'Joins on Raqia B5 during the Roundworm battle after sacrificing himself in Cyclone / Castle Palamecia.',
    carryOverRuleSafe:
      'Right-handed. Carries over exact HP, MP, stats, weapon and shield levels, learned spells, and equipped gear from his late-game departure — making him the only hero who can carry late-game main-story exclusives into Soul of Rebirth.',
    carryOverRuleSpoiler:
      'Right-handed. Carries over Ricard’s exact stats, spear/sword/shield levels, spells, and equipped gear from his final stand at Castle Palamecia.',
    recommendedPrepSafe:
      'Teach him Osmose (non-elemental MP drain that bosses cannot resist), Stop, or Slow, and equip late-game gear such as Ripper, Defender, Healing Staff, Ice Lance, Flame Shield, Flame Helm, Ice Gloves, Diamond Armor, or Ruby Cuirass. Giving him the sole Blood Sword makes bonus bosses easy at the cost of removing it from your main party. On PSP or delisted mobile, equip his exclusive Arcane Sanctuary ultimate weapon before he leaves.',
    recommendedPrepSpoiler:
      'Ricard is your main supply carrier for Soul of Rebirth: teach him Osmose (non-elemental MP drain), Stop, and Slow, equip Abel’s Lance (PSP/mobile) plus late-game gear (Ripper, Defender, Healing Staff, Ice Lance, Flame Shield, Flame Helm, Ice Gloves, Diamond Armor, Ruby Cuirass, or a Snowcraft Masamune), and decide whether to give him the single Blood Sword or Break Tome before his final stand at Palamecia.',
  },
];

export const SOUL_OF_REBIRTH_AREAS: readonly SoulOfRebirthArea[] = [
  {
    id: 'sor-unknown-cave',
    name: 'Unknown Cave (Raqia)',
    trueNameNote:
      'Six-floor dungeon (B1–B6) with horizontally mirrored maps of Jade Passage; its true name is Raqia (often misremembered as "Raquel", and separate from the Chamber of the Seal).',
    spoilerTrueNameNote:
      'Six-floor dungeon (B1–B6) mirroring Jade Passage horizontally; Minwu and Scott mistake it for Jade Passage until the Light Emperor reveals its true name is Raqia (the second heaven, separate from the Chamber of the Seal).',
    floors: 'B1–B6 (6 floors)',
    summarySafe:
      'Opening six-floor cavern where you gather all four returning heroes and reach the teleporter to Machanon. Holds the crucial Ancient Sword on B2 and a hidden magic shop behind the B3 waterfall.',
    summarySpoiler:
      'Opening six-floor cavern where Minwu starts on B1, recruits Scott after Black Knight, recruits Josef on B2 after Zombie Borghen, and recruits Ricard on B5 during Roundworm before taking the B6 warp to Machanon. Holds the crucial Ancient Sword on B2 and a hidden magic shop behind the B3 waterfall.',
    routeAndChests: [
      'B1: Defeat the opening boss (Black Knight + two Sergeants) to recruit Returning Hero #2. Chests: Elixir (northeast); Ether (northwest/south alcove — reported in several walkthroughs, though omitted in some older lists).',
      'B2: Defeat the Undead Commander boss to recruit Returning Hero #3. Chests: Thief’s Gloves (+10 Agility), Hellfire, and Ancient Sword (Attack 25, Accuracy 10%, inflicts Curse — key for weakening high-Defense bonus bosses).',
      'B3: Chest: Silver Cuirass. Step behind the bottom waterfall (mirrored from Jade Passage) to access the Hidden Waterfall Magic Shop.',
      'B4: Chests: Hi-Potion, Golden Shield, Demon Spear, Eye Drops (some older guides mislist Mythril Armor here), and Aura Tome (unique copy in Soul of Rebirth).',
      'B5: Engage Roundworm to recruit Returning Hero #4. Chests: Ether, Protect Ring (resists Instant Death, Magic Defense 21%, zero caster penalty), and Hi-Potion.',
      'B6: Linear corridor with no chests leading directly to the Teleporter to Machanon.',
    ],
    shopsSummary: [
      {
        shop: 'B3 Hidden Waterfall Magic Shop',
        inventory:
          'Berserk Tome (10,000 Gil), Haste Tome (20,000 Gil), Holy Tome (20,000 Gil), Flare Tome (40,000 Gil)',
      },
    ],
    gotchas: [
      'You can walk past the B2 and B5 bosses to visit Machanon early, but the northern portal to Unknown Palace will NOT appear until all four heroes are recruited.',
      'Keep the B2 Ancient Sword — landing Curse with it slashes Attack and Defense on both Ultima Weapon and the Unknown Palace final boss.',
      'Teleport cannot exit Unknown Cave; walk to B6 for Machanon or back on foot.',
    ],
  },
  {
    id: 'sor-machanon',
    name: 'Machanon',
    trueNameNote:
      'Safe hub town mirrored horizontally from Poft, built by travelers who arrived here before your party.',
    spoilerTrueNameNote:
      'A mirrored Poft in the afterlife built by victims of the Emperor, where Cid, Tobul the Smith, and Knights of Fynn gather in the pub.',
    floors: 'Town Hub (3 Teleporters)',
    summarySafe:
      'Your sole town hub in Soul of Rebirth with an Inn, revival Sanctuary, Pub, four three-counter shops, and three portals connecting Unknown Cave B6, Chamber of the Seal, and Unknown Palace.',
    summarySpoiler:
      'Your sole afterlife town hub with an Inn, revival Sanctuary, Pub (with Cid, Tobul the Smith, and Knights of Fynn), four three-counter shops, and three portals connecting Unknown Cave (Raqia) B6, Chamber of the Seal (southeast), and Unknown Palace (Arubboth, north).',
    routeAndChests: [
      'Inn & Sanctuary: Full HP/MP recovery and revival — walk back here between Unknown Palace trips.',
      'Pub: Meet familiar faces from the main adventure for story dialogue.',
      'Return Teleporter: Warps back to Unknown Cave B6 (handy for Gil farming or visiting the B3 Hidden Waterfall Magic Shop).',
      'Southeast Teleporter: Leads to Chamber of the Seal (zero random encounters, four stat crystals, and Ultima Weapon).',
      'North / Northeast Teleporter: Leads to Unknown Palace 1F (appears only after all four party members have joined).',
    ],
    shopsSummary: [
      {
        shop: 'Weapon Shop (3 counters)',
        inventory:
          'Knife (40), Bow (20), Mythril Knife (400), Ice Bow (5,000) · Staff (50), Javelin (80), Power Staff (8,000), Flame Lance (15,000) · Broadsword (100), Axe (100), Wing Sword (5,000), Ogrekiller (15,000)',
      },
      {
        shop: 'Armor Shop (3 counters)',
        inventory:
          'Buckler (50), Leather Cap (50), Clothes (20), Leather Gloves (30) · Mythril Shield (300), Mythril Helm (300), Mythril Armor (700), Mythril Gloves (500) · Ice Shield (5,000), Giant’s Helm (500), Knight’s Armor (5,000), Giant’s Gloves (1,500)',
      },
      {
        shop: 'Magic Shop (3 counters)',
        inventory:
          'Cure (100), Fire (150), Blizzard (150), Thunder (150) · Blink (300), Protect (300), Shell (300), Basuna (600) · Esuna (600), Life (1,000), Sap (1,000), Mini (2,000)',
      },
      {
        shop: 'Item Shop (3 counters)',
        inventory:
          'Potion (30), Hi-Potion (150), Eye Drops (40), Antidote (30) · Cross (50), Mallet (60), Maiden’s Kiss (500), Gold Needle (500) · Phoenix Down (500), Ether (1,000), Gaia Drum (3,000), Elixir (50,000)',
      },
    ],
    gotchas: [
      'If the northern portal to Unknown Palace is absent, return to Unknown Cave B2 and B5 to recruit both remaining heroes.',
      'Stock up on Ethers, Phoenix Downs, and Gold Needles before deep dungeon trips since Teleport cannot escape.',
    ],
  },
  {
    id: 'sor-chamber-of-the-seal',
    name: 'Chamber of the Seal',
    trueNameNote:
      'Mirrored recreation of the upper floors of Mysidian Tower reached through Machanon’s southeast portal; contains no random encounters.',
    spoilerTrueNameNote:
      'Mirrored upper Mysidian Tower reached via Machanon’s southeast portal (zero random encounters), where Minwu safely breaks the seal on the Ultima chamber once more.',
    floors: 'Shrine Chamber (No Random Encounters)',
    summarySafe:
      'Encounter-free shrine housing four permanent +10 stat crystals and the Ultima Weapon superboss guarding Soul of Rebirth’s exclusive Ultima Tome.',
    summarySpoiler:
      'Encounter-free shrine housing four permanent +10 stat crystals (touch all four before claiming Ultima!) and the 15,000 HP Ultima Weapon superboss guarding Minwu’s exclusive Spirit-only Ultima Tome.',
    routeAndChests: [
      'Shrine Entrance: Returning Hero #1 unseals the door safely.',
      'Four Corner Stat Crystals (+10 permanent boost each): Examine all four BEFORE claiming Ultima from the central crystal! Some guides state recipients are random like the main game, while others list fixed recipients (bottom-left Agility +10, top-left Intelligence +10, top-right Spirit +10, bottom-right Strength +10) — save before touching them.',
      'Central Crystal: Defeat Ultima Weapon (15,000 HP) to claim the Ultima Tome.',
      'Exclusive Ultima Formula: Only Returning Hero #1 can learn this Ultima Tome. While every other caster’s Ultima scales from total weapon plus spell levels divided by 24, his Ultima uses a unique Spirit-only formula: 3 × Ultima Level × (Spirit + 100), ignoring armor Spirit penalties and enemy Magic Defense!',
    ],
    gotchas: [
      'MISSABLE STAT BOOSTS: Claiming the Ultima Tome makes all five crystals vanish permanently — always touch all four corner +10 stat crystals BEFORE fighting Ultima Weapon.',
      'Combined with Stardust Rod (+99 Spirit) from Unknown Palace 5F, Returning Hero #1’s Spirit-only Ultima out-damages even a maxed-out main-game caster (some older guides mistakenly cite the weapon-and-spell sum formula for him).',
    ],
  },
  {
    id: 'sor-unknown-palace',
    name: 'Unknown Palace (Arubboth)',
    trueNameNote:
      'Ten-floor final dungeon (1F–10F) mirroring the Final Citadel horizontally, complete with hidden wall passages on 3F, 5F, and 6F.',
    spoilerTrueNameNote:
      'Ten-floor final dungeon (1F–10F) mirroring Castle Pandaemonium horizontally (with hidden wall passages on 3F, 5F, and 6F); its true name is Arubboth (the seventh heaven), culminating in the 10F battle with the Light Emperor.',
    floors: '1F–10F (10 floors)',
    summarySafe:
      'Ten-floor endgame gauntlet holding all four heroes’ ultimate relics, Ribbon, Aegis Shield, the Genji armor set, five guardian bosses, and the final boss on 10F.',
    summarySpoiler:
      'Ten-floor endgame gauntlet holding Wyvern Lance (Ricard), Wild Rose (Scott), Stardust Rod (Minwu), Bracers (Josef), Ribbon, Aegis Shield, the Genji armor set, five guardian bosses, and the 10F Light Emperor.',
    routeAndChests: [
      '2F (North alcove): Ether.',
      '3F (Southeast, hidden wall shortcut mirrored from the Final Citadel): Genji Gloves (Defense 45, Evasion -47%, Magic Defense 10%, Intelligence/Spirit -100, resists Spectral).',
      '4F Hub — Exact 4-Door Map (beware: one older wiki swaps left and right here!): 1st door from right → 5F Wyvern Lance (northeast, Black Dragon) & hidden northwest room Wild Rose (Lucifer); 2nd door from right → 5F Stardust Rod (Yamatano Orochi); 1st door from left → 6F Ribbon (Steel Giant); 2nd door from left → 6F hidden right-wall room Bracers (Beelzebub Soul) and main route to upper 4F → 7F–10F.',
      '5F Treasure Rooms: Wyvern Lance (Hero #4 ultimate spear), Wild Rose (Hero #2 ultimate sword — item use casts party-wide Berserk XVI!), and Stardust Rod (Hero #1 ultimate staff — item use casts Fire XVI!).',
      '6F Treasure Rooms: Ribbon (Defense 10, Evasion 0%, Magic Defense 21%, zero caster penalty, resists all elements) and Bracers (Hero #3 ultimate arm armor — Defense 30, Evasion -5%, Magic Defense 34%, +99 Accuracy, +99 Strength, +99 Stamina, resists Spectral).',
      '7F (East/north): Genji Helm (Defense 30, Evasion -31%, Magic Defense 10%, resists Matter). Steel Giant also appears here as a very rare random encounter.',
      '8F: Aegis Shield (southwest, Evasion 10%, resists Matter, Death, Mind, Spectral) and Genji Armor (northeast, Defense 75, Evasion -79%, Magic Defense 10%, resists Instant Death).',
      '10F Throne: Final battle against the Sovereign of the Unknown Palace (25,000 HP).',
    ],
    gotchas: [
      'No Teleport Escape: Walk back out to Machanon after looting the 5F–6F ultimate gear to heal and save safely before attempting 10F.',
      'Lucifer (5F), Yamatano Orochi (5F), and Beelzebub Soul (6F) are one-time guardian fights — Lucifer is the ONLY source of a White Robe drop in Soul of Rebirth.',
      '4F door check: farthest RIGHT reaches Wyvern Lance and Wild Rose; farthest LEFT reaches Ribbon. Blood Sword is NOT in Unknown Palace (it must be carried in from the main story).',
    ],
  },
];

export const SOUL_OF_REBIRTH_BOSSES: readonly SoulOfRebirthBoss[] = [
  {
    id: 'sor-boss-black-knight',
    bestiaryNo: '166',
    name: 'Black Knight (+ Sergeant ×2)',
    areaAndFloor: 'Unknown Cave (Raqia) B1',
    hp: '1,140 (Sergeants: 420 each)',
    statsSummary:
      'Rank 6 · 0 MP · Attack 30 · Accuracy 3–80% · Defense 20 · Evasion 1–70% · Magic Defense 5–40%',
    affinities: 'No elemental weaknesses, resistances, or absorptions.',
    signatureMoves: 'Standard physical attacks backed by two Sergeants.',
    strategySafe:
      'Have Returning Hero #1 cast Blink and Protect while Returning Hero #2 cuts down the Sergeants and Black Knight. Winning recruits Hero #2 permanently.',
    strategySpoiler:
      'Minwu opens with Blink and Protect while Scott finishes the Sergeants and Black Knight; Scott joins permanently right afterward.',
    rewardOrDrop: 'Drops: Hi-Potion, Sun Blade, Yoichi’s Bow, or Diamond Shield',
    oneTimeFight: true,
  },
  {
    id: 'sor-boss-zombie-borghen',
    bestiaryNo: '167',
    name: 'Undead Commander (Unknown Cave B2)',
    spoilerName: 'Zombie Borghen',
    areaAndFloor: 'Unknown Cave (Raqia) B2',
    hp: '2,500',
    statsSummary:
      'Rank 7 · 370 MP · Attack 30 (inflicts Paralysis) · Accuracy 3–95% · Defense 5 · Evasion 1–60% · Magic Defense 1–100%',
    affinities:
      'Weak to Fire and healing spells (undead). Resists Ice, Body, Mind. Absorbs Death.',
    signatureMoves: 'Physical strikes that can inflict Paralysis.',
    strategySafe:
      'Cast Blink so his paralyzing attacks miss, then blast him with Fire and Cure magic. Defeating him recruits Returning Hero #3.',
    strategySpoiler:
      'Blink prevents Zombie Borghen’s paralyzing hits while Scott casts Fire and Minwu casts Cure; Josef joins immediately afterward.',
    rewardOrDrop: 'No item drop · Recruits Returning Hero #3',
    oneTimeFight: true,
    sourceCaveat:
      'Full Bestiary tables list Magic Defense as 1–100%, while one Soul of Rebirth walkthrough lists 10–100%.',
  },
  {
    id: 'sor-boss-roundworm',
    bestiaryNo: '168',
    name: 'Roundworm',
    areaAndFloor: 'Unknown Cave (Raqia) B5',
    hp: '2,000',
    statsSummary:
      'Rank 7 · 0 MP · Attack 25 · Accuracy 4–95% · Defense 10 · Evasion 1–10% · Magic Defense 4–50% · 2,250–3,000 Gil',
    affinities: 'No elemental weaknesses, resistances, or absorptions.',
    signatureMoves: 'Physical attacks only (no spells or abilities).',
    strategySafe:
      'Returning Hero #4 rushes in to help fight Roundworm and joins permanently afterward. Standard physicals or spells defeat it in one to two turns.',
    strategySpoiler:
      'Ricard steps in to fight alongside your group and joins afterward; plain attacks or spells finish this weakened Roundworm quickly.',
    rewardOrDrop: '2,250–3,000 Gil · No item drop · Recruits Returning Hero #4',
    oneTimeFight: true,
    sourceCaveat:
      'Some older guides list 2,500 HP by mixing up this battle (#168) with the much stronger main-game Leviathan Roundworm (#073); Bestiary data confirms 2,000 HP, Attack 25, and Defense 10 here.',
  },
  {
    id: 'sor-boss-ultima-weapon',
    bestiaryNo: '169',
    name: 'Ultima Weapon',
    areaAndFloor: 'Chamber of the Seal (Central Crystal)',
    hp: '15,000',
    statsSummary:
      'Rank 7 · 500 MP · Attack 150 · Accuracy 9–100% · Defense 190 · Evasion 1–80% · Magic Defense 8–70% · 0 Gil',
    affinities:
      'No weaknesses. Resists all 8 elements (Fire, Ice, Lightning, Poison, Body, Mind, Death, Matter). Absorbs none.',
    signatureMoves:
      'Heavy 9-hit physical attack (45%, roughly 1,350–2,700 damage on low Defense), Flare XVI (30%, single-target non-elemental), Blaze XVI (20%, party-wide Fire), Earthquake X (5%, party-wide non-elemental).',
    strategySafe:
      'Examine all four corner stat crystals first! Buff Blink, Protect, Shell, and Barrier (Level 8 party-cast blocks Blaze XVI), then attack with Berserk + Haste (+ Aura) physicals or non-elemental Flare and Holy. Three reliable shortcuts work too: inflict Curse with the Unknown Cave B2 Ancient Sword to slash its Attack and Defense; cast Dispel (Level 6+) to strip Matter resistance and follow with Teleport or Toad (Level 8+); or equip a carried-in Blood Sword.',
    strategySpoiler:
      'Examine all four corner +10 stat crystals first! Have Minwu buff Blink, Protect, Shell, and Barrier (Level 8 party-cast blocks Blaze XVI), then attack with Berserk + Haste (+ Aura) physicals or non-elemental Flare and Holy. Three reliable shortcuts also work: inflict Curse with the Raqia B2 Ancient Sword to slash Attack and Defense; cast Minwu’s Dispel (Level 6+) to strip Matter resistance before Teleport or Toad (Level 8+); or equip Ricard’s carried-in Blood Sword. Awards the Ultima Tome exclusively to Minwu.',
    rewardOrDrop: 'Ultima Tome (Returning Hero #1 only) · No item drop',
    oneTimeFight: true,
    sourceCaveat:
      'Bestiary tables record Rank 7, though one wiki summary displays an internal Rank 99 quirk; 15,000 HP and all combat numbers match across sources.',
  },
  {
    id: 'sor-boss-black-dragon',
    bestiaryNo: '159',
    name: 'Black Dragon',
    areaAndFloor:
      'Unknown Palace (Arubboth) 5F — guards Wyvern Lance (also random encounter on 2F, 4F, 10F)',
    hp: '5,000',
    statsSummary:
      'Rank 7 · 450 MP · Attack 180 · Accuracy 8–100% · Defense 180 · Evasion 1–75% · Magic Defense 8–40% · 15,000 Gil',
    affinities: 'No elemental weaknesses, resistances, or absorptions.',
    signatureMoves: 'Heavy physical strikes and Flare XIV.',
    strategySafe:
      'Cast Blink, Protect, and Shell early. Black Dragon has no Matter resistance, so both Ancient Sword Curse and Teleport or Toad work reliably.',
    strategySpoiler:
      'Found through 4F’s first door from the right guarding Ricard’s Wyvern Lance; Blink + Shell keeps you safe while Teleport/Toad or Curse ends it fast.',
    rewardOrDrop:
      'Guards Wyvern Lance · Drops: Black Garb, Holy Lance, Dragon Armor, Hermes’ Shoes, or Dragon Shield',
    oneTimeFight: false,
  },
  {
    id: 'sor-boss-lucifer',
    bestiaryNo: '165',
    name: 'Lucifer',
    areaAndFloor: 'Unknown Palace (Arubboth) 5F hidden northwest room — guards Wild Rose',
    hp: '10,000',
    statsSummary:
      'Rank 7 · 540 MP · Attack 160 (HP-draining physical) · Accuracy 9–100% · Defense 190 · Evasion 1–80% · Magic Defense 8–70% · 15,000 Gil',
    affinities: 'No weaknesses. Resists Fire, Ice, and Lightning. Absorbs none.',
    signatureMoves:
      'HP-draining physical attack, Fire XVI, Drain XVI, Scourge XVI, Death XVI, Blind XVI.',
    strategySafe:
      'Cast Blink right away to block its HP-draining strikes, add Protect and Barrier, then burn it down with non-elemental Flare/Ultima or Berserk + Haste physicals. Vulnerable to Ancient Sword Curse and Teleport or Toad (Level 8+).',
    strategySpoiler:
      'Guards Scott’s Wild Rose in the hidden 5F passage mirrored from Pandaemonium’s Masamune room. Blink shuts down Lucifer’s Drain melee; Teleport/Toad works, and this is your only shot at a White Robe drop in Soul of Rebirth.',
    rewardOrDrop:
      'Guards Wild Rose · Drops: White Robe (ONLY source in Soul of Rebirth!), Wind Flute, Saint’s Spirit, Spider’s Silk, or Mythril Mirror',
    oneTimeFight: true,
  },
  {
    id: 'sor-boss-yamatano-orochi',
    bestiaryNo: '163',
    name: 'Yamatano Orochi',
    areaAndFloor: 'Unknown Palace (Arubboth) 5F (via 4F 2nd door from right) — guards Stardust Rod',
    hp: '8,000',
    statsSummary:
      'Rank 7 · 450 MP · Attack 160 · Accuracy 9–100% · Defense 190 · Evasion 1–80% · Magic Defense 8–70% · 15,000 Gil',
    affinities: 'No weaknesses. Absorbs Fire, Ice, Lightning, and Poison.',
    signatureMoves: 'Heavy physical strikes and elemental attacks.',
    strategySafe:
      'Never use elemental spells because it absorbs Fire, Ice, Lightning, and Poison. Use Wild Rose as an item to stack party-wide Berserk XVI and smash it physically, or use non-elemental Flare, Holy, Ultima, or Teleport/Toad.',
    strategySpoiler:
      'Grab Scott’s Wild Rose first so he can cast party-wide Berserk XVI, then finish Yamatano Orochi with physicals or non-elemental spells to claim Minwu’s Stardust Rod.',
    rewardOrDrop:
      'Guards Stardust Rod · Drops: Elixir, Phoenix Down, Holy Tome, Life Tome, or Flare Tome',
    oneTimeFight: true,
    sourceCaveat:
      'One walkthrough also lists Mind resistance, while full Bestiary tables list only Fire, Ice, Lightning, and Poison absorption.',
  },
  {
    id: 'sor-boss-steel-giant',
    bestiaryNo: '161',
    name: 'Steel Giant',
    areaAndFloor:
      'Unknown Palace (Arubboth) 6F (via 4F 1st door from left) — guards Ribbon (also very rare encounter on 7F)',
    hp: '6,500',
    statsSummary:
      'Rank 7 · 480 MP · Attack 180 · Accuracy 12–100% · Defense 200 · Evasion 0% · Magic Defense 14–100% · 3,000–15,000 Gil',
    affinities:
      'Weak to Lightning (Thunder). Resists Ice, Death, Matter, Mind, Body. Absorbs Fire.',
    signatureMoves: 'Massive 12-hit physical attacks dealing 1,200+ damage on low Evasion.',
    strategySafe:
      'Blink is mandatory on Turn 1 to survive its 12-hit strikes. Exploit its Lightning weakness with Thunder magic or crush it with Wild Rose Berserk XVI physicals — never cast Fire.',
    strategySpoiler:
      'Cast Blink immediately, then blast Steel Giant with Thunder or Scott’s Wild Rose Berserk XVI buffs to open the 6F Ribbon chest (and farm rare Excalibur or Genji drops on 7F if desired).',
    rewardOrDrop:
      'Guards Ribbon · Drops: Aegis Shield, Excalibur, Genji Armor, Genji Gloves, or Genji Helm',
    oneTimeFight: false,
  },
  {
    id: 'sor-boss-beelzebub-soul',
    bestiaryNo: '164',
    name: 'Beelzebub Soul',
    areaAndFloor:
      'Unknown Palace (Arubboth) 6F hidden right-wall room (via 4F 2nd door from left) — guards Bracers',
    hp: '8,000',
    statsSummary:
      'Rank 7 · 450 MP · Attack 160 · Accuracy 9–100% · Defense 190 · Evasion 1–80% · Magic Defense 8–70% · 15,000 Gil',
    affinities:
      'Weak to Fire. Resists Ice, Lightning, Poison, Death, Mind, Matter, Body. Absorbs Lightning.',
    signatureMoves:
      'Flare XVI, Fire XVI, Stun XVI, Dispel XVI, Blaze XVI, Confuse XVI, Blink XVI.',
    strategySafe:
      'Buff Blink, Shell, and Barrier (reapply Barrier if Dispel XVI lands), then hit its Fire weakness — using Stardust Rod from the item menu casts Fire XVI for zero MP!',
    strategySpoiler:
      'Have Minwu use Stardust Rod as an item for free Fire XVI casts against Beelzebub Soul while refreshing Barrier after Dispel XVI to claim Josef’s Bracers.',
    rewardOrDrop:
      'Guards Bracers · Drops: Black Robe, Gaia Drum, Hermes’ Shoes, Sage’s Wisdom, or Betrayal Fang',
    oneTimeFight: true,
  },
  {
    id: 'sor-boss-light-emperor',
    bestiaryNo: '162',
    name: 'The Sovereign of the Unknown Palace',
    spoilerName: 'Emperor (Light / Heaven)',
    areaAndFloor: 'Unknown Palace (Arubboth) 10F',
    hp: '25,000',
    statsSummary:
      'Rank 7 · 540 MP · Attack 180 (Drains HP) · Accuracy 9–100% · Defense 220 · Evasion 1–80% · Magic Defense 16–70% · 0 Gil',
    affinities:
      'No weaknesses. Resists all 8 elements (Fire, Ice, Lightning, Poison, Body, Mind, Death, Matter). Absorbs Death and Matter (completely immune to Teleport and Toad instant knockout!).',
    signatureMoves:
      'HP-draining physical attack, Starfall XVI (heavy party-wide non-elemental), Flare XVI, Holy XVI (party-wide), Blaze XVI (party-wide Fire), Dispel XVI (strips equipment and spell elemental resistances), Slow XVI. Does NOT cast Cure or Curaga — all self-healing comes strictly from draining physical strikes.',
    strategySafe:
      'Have Hero #2 use Wild Rose as an item to stack party-wide Berserk XVI while Hero #1 casts Blink (completely negates the HP-draining strikes), Shell, and Barrier (reapply Barrier immediately after Dispel XVI to block Blaze XVI and Slow XVI). Hero #1’s Spirit-scaled Ultima paired with Stardust Rod ignores the boss’s 16–70% Magic Defense, Hero #4’s Wyvern Lance and Hero #3’s Bracers shred 220 Defense, and Ancient Sword Curse (or a carried-in Blood Sword) accelerates the win.',
    strategySpoiler:
      'Scott spams Wild Rose for stackable party-wide Berserk XVI, Minwu maintains Blink + Shell + Barrier (recasting after Dispel XVI) and fires Stardust Rod Spirit-Ultima, while Ricard (Wyvern Lance / Blood Sword) and Josef (Bracers) burn down the Light Emperor’s 25,000 HP. Completes Bestiary #162 and triggers the Soul of Rebirth epilogue.',
    rewardOrDrop:
      'Completes Bestiary #162 and unlocks the Soul of Rebirth epilogue (no New Game+ unlock).',
    oneTimeFight: true,
  },
];

export const ARCANE_LABYRINTH_RULES: readonly LegacyRuleNote[] = [
  {
    id: 'arcane-rule-access',
    title: 'Open From the Start — Minimum Key Terms per Labyrinth',
    detail:
      'All three Arcane Labyrinths and the Arcane Sanctuary appear on the world map from the very start with no story unlock requirement. Each Key Term can only be spent once per labyrinth, and opening the final boss chamber also spends one Key Term (without generating a puzzle floor), so you need at least 5 Key Terms to finish Northwest (4 floors + boss), 8 to finish Northeast (7 floors + boss), and 11 to finish Southern Keep (10 floors + boss).',
  },
  {
    id: 'arcane-rule-no-save',
    title: 'No Saving or Teleport Inside — Safe Exit via Light Pillars',
    detail:
      'Saving and Teleport are disabled inside all three Arcane Labyrinths — always save on the world map before entering, especially before the 10-floor Southern Keep. To leave early safely, inspect any floor’s light pillar, answer No to breaking the seal, and choose to return to the surface (resets that labyrinth’s used Key Terms and points). Chests respawn every trip, and once you learn a floor’s Key Term, its puzzle is optional on repeat runs.',
  },
  {
    id: 'arcane-rule-scaling',
    title: 'Boss Scaling Uses Only Main-Story Key Terms',
    detail:
      'Both the three labyrinth bosses and Phrekyos scale strictly by how many of the 15 main-story Key Terms you have learned (≤6, 7–12, and 13–15 for labyrinth bosses; seven tiers from ≤4 to 15 for Phrekyos). Learning any of the 30 Labyrinth-exclusive Key Terms never increases boss difficulty.',
  },
  {
    id: 'arcane-rule-categories',
    title: 'Floor Category Compatibility & Zero-Encounter Pairs',
    detail:
      'Forty-one Key Terms belong to four categories (Life & Nature, Matter & Materials, Magic & Spirits, Locations), while the last four Deumion lore terms have No Category. Consecutive floors in the same category yield Good chests and Low encounters. Pairing Life & Nature with Magic & Spirits, pairing Matter & Materials with Locations, Floor 1, or any floor before/after No Category yields Normal chests and Normal encounters. Other cross-category pairings yield Bad chests and High encounters. Five special pairs yield Good chests and 0% random encounters.',
  },
  {
    id: 'arcane-rule-affinity',
    title: 'Hidden 0–5 Character Affinity & Weapon Tiebreaker',
    detail:
      'Every Key Term has a hidden 0–5 compatibility score for all 9 playable main-game characters (the left Black Mage at each entrance hints at active party members’ scores with six fortune lines, from "does not bode well" at 0 to "filled with superb prosperity" at 5). All 21 puzzle floors across Northwest (4) + Northeast (7) + Southern Keep (10) add into a running total for ALL 9 characters — even characters not currently in your party. The 3 boss-seal words and your answer to Deumion do not change scores. Highest total wins that character’s 1-of-a-kind Ultimate Weapon (duplicates award an Elixir); ties break in fixed order: Firion > Minwu > Josef > Gordon > Leila > Maria > Guy > Leon > Ricard.',
  },
  {
    id: 'arcane-rule-guest-cutoff',
    title: 'Equip Guest Weapons Before Departure + Infinitely Repeatable Cycle',
    detail:
      'Clearing all three labyrinths lights three torches at the Arcane Sanctuary and opens the staircase to Phrekyos and Deumion; leaving afterward resets the Sanctuary and reopens all three labyrinths forever. Although you can win a former guest’s weapon later, you can NEVER equip it once that guest leaves your main party — earn and equip Staff of Light (Minwu), Dragon Claws (Josef), Gungnir (Gordon), Dancing Dagger (Leila), and Abel’s Lance (Ricard) before each leaves! Returning guests also carry their equipped Sanctuary weapons straight into Soul of Rebirth.',
    spoilerDetail:
      'Clearing all three labyrinths lights three torches at the Arcane Sanctuary and opens the staircase to Phrekyos and Deumion; leaving afterward resets the Sanctuary and reopens all three labyrinths forever. Earn and equip Gungnir (Gordon) and Dancing Dagger (Leila) before they leave permanently, and equip Staff of Light (Minwu), Dragon Claws (Josef), and Abel’s Lance (Ricard) before their main-story deaths so those weapons carry straight into Soul of Rebirth.',
  },
];

export const ARCANE_ENTRANCES: readonly ArcaneEntranceEntry[] = [
  {
    id: 'arcane-nw',
    name: 'Arcane Labyrinth — Northwest Quarter',
    worldLocation: 'West of Salamand',
    floorsAndSeals: '4 puzzle floors + 1 boss chamber (5 Key Terms spent)',
    bossTierEarly: '≤6 Story Key Terms: Wild Horn (300 HP)',
    bossTierMid: '7–12 Story Key Terms: Behemoth (2,000 HP)',
    bossTierLate: '13–15 Story Key Terms: Tiamat (5,000 HP)',
  },
  {
    id: 'arcane-ne',
    name: 'Arcane Labyrinth — Northeast Quarter',
    worldLocation: 'North of Bafsk (same region as east of Salamand)',
    floorsAndSeals: '7 puzzle floors + 1 boss chamber (8 Key Terms spent)',
    bossTierEarly: '≤6 Story Key Terms: Ghost (540 HP)',
    bossTierMid: '7–12 Story Key Terms: Roundworm (2,500 HP)',
    bossTierLate: '13–15 Story Key Terms: Beelzebub (5,000 HP)',
  },
  {
    id: 'arcane-south',
    name: 'Arcane Labyrinth — Southern Keep',
    worldLocation: 'Northwest of Kashuan / southwest of Bafsk on the western peninsula',
    floorsAndSeals: '10 puzzle floors + 1 boss chamber (11 Key Terms spent)',
    bossTierEarly: '≤6 Story Key Terms: Red Soul (540 HP)',
    bossTierMid: '7–12 Story Key Terms: Wood Golem (1,620 HP)',
    bossTierLate: '13–15 Story Key Terms: Black Dragon (5,000 HP)',
  },
  {
    id: 'arcane-sanctuary',
    name: 'Arcane Sanctuary',
    worldLocation: 'Just north of Poft (small white dot tucked in the rock mountains)',
    floorsAndSeals: 'Entrance hall (3 torches) + 10-floor staircase + High Altar & Treasure Vault',
    bossTierEarly: 'Phrekyos Lv.1–2 (≤6 Story Key Terms: 800–2,500 HP)',
    bossTierMid: 'Phrekyos Lv.3–5 (7–12 Story Key Terms: 4,900–10,500 HP)',
    bossTierLate:
      'Phrekyos Lv.6–7 (13–15 Story Key Terms: 13,200–15,000 HP) + Optional Deumion (30,000 HP)',
  },
];

export const ARCANE_ZERO_ENCOUNTER_PAIRS: readonly {
  readonly pair: string;
  readonly effect: string;
}[] = [
  {
    pair: 'Dragoons ↔ Wyverns',
    effect:
      'Works in either order: Good chests and 0% random encounters on the second floor (also top affinity for Ricard’s Abel’s Lance).',
  },
  {
    pair: 'Sunfire ↔ Fire',
    effect: 'Works in either order: Good chests and 0% random encounters on the second floor.',
  },
  {
    pair: 'Wizard ↔ Sorcery',
    effect: 'Works in either order: Good chests and 0% random encounters on the second floor.',
  },
  {
    pair: 'Dreadnought ↔ Palamecia',
    effect:
      'Works in either order: Good chests and 0% random encounters on the second floor (also top affinity for Leon’s Longinus).',
  },
  {
    pair: 'Candelabra ↔ Darkness',
    effect: 'Works in either order: Good chests and 0% random encounters on the second floor.',
  },
];

export const ARCANE_KEYWORD_CATEGORIES: readonly ArcaneKeywordCategory[] = [
  'Life & Nature',
  'Matter & Materials',
  'Magic & Spirits',
  'Locations',
  'No Category',
];

export const ARCANE_KEYWORDS: readonly ArcaneKeywordFloor[] = [
  {
    id: 'arcane-kw-01',
    number: 1,
    term: 'Wild Rose',
    kind: 'Main Story',
    category: 'Life & Nature',
    howObtained: 'Main story (Altair, opening scene)',
    floorObjective:
      'Defeat 5 groups of Imperial Soldiers battling Rebels, then speak to the idle Rebel.',
    floorReward: 'Key Term: Tracking',
  },
  {
    id: 'arcane-kw-02',
    number: 2,
    term: 'Tracking',
    kind: 'Labyrinth Exclusive',
    category: 'Magic & Spirits',
    howObtained: 'Wild Rose floor',
    floorObjective:
      'Follow the correct turns at the forks (south, south, west, east, east) to reach the soul; wrong turns trigger Big Horn battles.',
    floorReward: 'Hint: Mirror',
  },
  {
    id: 'arcane-kw-03',
    number: 3,
    term: 'Mythril',
    kind: 'Main Story',
    category: 'Matter & Materials',
    howObtained: 'Main story (Hilda after bringing Scott’s Ring)',
    floorObjective:
      'Speak to the miner and search wells (randomized; wrong wells spawn Dead Head fights) to recover Mythril ore.',
    floorReward: 'Key Term: Mirror',
  },
  {
    id: 'arcane-kw-04',
    number: 4,
    term: 'Mirror',
    kind: 'Labyrinth Exclusive',
    category: 'Matter & Materials',
    howObtained: 'Mythril floor',
    floorObjective:
      'Mirrored left and right walkways; the left side periodically reverses directional controls (falling warps you back to the start). Exit is on the right, hint child on the left.',
    floorReward: 'Hint: Darkness',
  },
  {
    id: 'arcane-kw-05',
    number: 5,
    term: 'Airship',
    kind: 'Main Story',
    category: 'Matter & Materials',
    howObtained: 'Main story (Hilda after Dreadnought)',
    floorObjective:
      'Gather Nails (crate), Saw (sailor), and Hammer (wood pile) for the three airship mechanics.',
    floorReward: 'Key Term: Wind',
  },
  {
    id: 'arcane-kw-06',
    number: 6,
    term: 'Wind',
    kind: 'Labyrinth Exclusive',
    category: 'Life & Nature',
    howObtained: 'Airship floor',
    floorObjective:
      'Periodic wind gusts shove you one tile in the debris direction; falling off narrow bridges warps you back to the start.',
    floorReward: 'No Key Term (Good chests include Main Gauche and Demon Axe)',
  },
  {
    id: 'arcane-kw-07',
    number: 7,
    term: 'Dreadnought',
    kind: 'Main Story',
    category: 'Matter & Materials',
    howObtained: 'Main story (Hilda when Minwu joins)',
    floorObjective:
      'Dodge red-flashing alarm tiles (trigger Sergeant fights), defeat blocking Sergeants, cool the central engine with a Blizzard Tome or Antarctic Wind, and report to the starting soldier.',
    floorReward: 'Key Term: Aquifer',
  },
  {
    id: 'arcane-kw-08',
    number: 8,
    term: 'Aquifer',
    kind: 'Labyrinth Exclusive',
    category: 'Locations',
    howObtained: 'Dreadnought floor',
    floorObjective:
      'Defeat a randomly encountered Adamantoise (weak to Ice; spawns on land or water) and speak to the boy.',
    floorReward: 'Key Term: Cave',
  },
  {
    id: 'arcane-kw-09',
    number: 9,
    term: 'Cave',
    kind: 'Labyrinth Exclusive',
    category: 'Locations',
    howObtained: 'Aquifer floor',
    floorObjective:
      'Talk to the old man and inspect blue stones (randomized; wrong stones trigger Wererat or Stunner fights) to locate his small box.',
    floorReward: 'Key Term: Wizard',
  },
  {
    id: 'arcane-kw-10',
    number: 10,
    term: 'Wizard',
    kind: 'Labyrinth Exclusive',
    category: 'Life & Nature',
    howObtained: 'Cave floor',
    floorObjective:
      'Defeat four Black Mage cultists (Sorcerers) to dispel four blue orbs trapping a girl, then speak to her.',
    floorReward: 'Key Term: Candelabra',
  },
  {
    id: 'arcane-kw-11',
    number: 11,
    term: 'Candelabra',
    kind: 'Labyrinth Exclusive',
    category: 'Matter & Materials',
    howObtained: 'Wizard floor',
    floorObjective:
      'Room lighting fades repeatedly to pitch black over narrow ledges (falling warps you back to the start).',
    floorReward: 'No Key Term (Chests include Mythril Gloves and Golden Shield)',
  },
  {
    id: 'arcane-kw-12',
    number: 12,
    term: 'Sunfire',
    kind: 'Main Story',
    category: 'Magic & Spirits',
    howObtained: 'Main story (Cid in Poft after Bafsk)',
    floorObjective:
      'Wandering flames trigger Mine battles; give the cold flame in the southwest corner a Fire item (Fire Tome or Hellfire).',
    floorReward: 'Hint: Goddess’s Bell',
  },
  {
    id: 'arcane-kw-13',
    number: 13,
    term: 'Goddess’s Bell',
    kind: 'Main Story',
    category: 'Magic & Spirits',
    howObtained: 'Main story (King of Fynn)',
    floorObjective:
      'Follow the ringing bell chime (grows louder as you get closer) to a sparkling soul on the right side.',
    floorReward: 'Key Term: Dense Fog',
  },
  {
    id: 'arcane-kw-14',
    number: 14,
    term: 'Dense Fog',
    kind: 'Labyrinth Exclusive',
    category: 'Life & Nature',
    howObtained: 'Goddess’s Bell floor',
    floorObjective:
      'Press the hidden wall switch to unlock the chest holding the Ancient Text, then hand it to the explorer.',
    floorReward: 'Hint: Dragoons',
  },
  {
    id: 'arcane-kw-15',
    number: 15,
    term: 'Dragoons',
    kind: 'Main Story',
    category: 'Life & Nature',
    howObtained: 'Main story (Hilda after Dreadnought)',
    floorObjective:
      'Defeat three Dragoon spirits in reverse age order — Maya, then Orga, then Vishuss — and speak to the Laird by the broken bridge.',
    floorReward: 'Hint: Wyverns',
  },
  {
    id: 'arcane-kw-16',
    number: 16,
    term: 'Wyverns',
    kind: 'Main Story',
    category: 'Life & Nature',
    howObtained: 'Main story (Castle Deist)',
    floorObjective:
      'Wake the sleeping Wyvern in the southern room with Goddess’s Bell, speak to it using the Pendant, and heal it with a Potion.',
    floorReward: 'Key Term: Darkness',
  },
  {
    id: 'arcane-kw-17',
    number: 17,
    term: 'Darkness',
    kind: 'Labyrinth Exclusive',
    category: 'Magic & Spirits',
    howObtained: 'Wyverns floor',
    floorObjective:
      'Cross invisible floor tiles across the central abyss and speak to all trapped spirits.',
    floorReward: 'Key Term: Thundercloud',
  },
  {
    id: 'arcane-kw-18',
    number: 18,
    term: 'Thundercloud',
    kind: 'Labyrinth Exclusive',
    category: 'Life & Nature',
    howObtained: 'Darkness floor',
    floorObjective:
      'Speak to the researcher in the southeast, walk across damaging electric floor tiles to charge energy, then report back to him.',
    floorReward: 'Hint: Mask',
  },
  {
    id: 'arcane-kw-19',
    number: 19,
    term: 'Mysidia',
    kind: 'Main Story',
    category: 'Locations',
    howObtained: 'Main story (Hilda after retaking Castle Fynn)',
    floorObjective:
      'Meet the Fire Gigas at the altar, refuse to fight, hand over a Potion, Ether, and Elixir, then bring the tablet from the statue to the explorer.',
    floorReward: 'Key Term: Desert',
  },
  {
    id: 'arcane-kw-20',
    number: 20,
    term: 'Desert',
    kind: 'Labyrinth Exclusive',
    category: 'Locations',
    howObtained: 'Mysidia floor',
    floorObjective:
      'Walk straight south from the northwest column to drop into quicksand and speak to the trapped researcher.',
    floorReward: 'Key Term: Oasis',
  },
  {
    id: 'arcane-kw-21',
    number: 21,
    term: 'Oasis',
    kind: 'Labyrinth Exclusive',
    category: 'Locations',
    howObtained: 'Desert floor',
    floorObjective:
      'Guide the flame spirit west of the entrance to the pillar by answering: Yes, Yes, Yes, No, No, Yes.',
    floorReward: 'Hint: Ekmet Teloess',
  },
  {
    id: 'arcane-kw-22',
    number: 22,
    term: 'Mask',
    kind: 'Main Story',
    category: 'Matter & Materials',
    howObtained: 'Main story (Hilda at Castle Fynn)',
    floorObjective:
      'Guide a mirrored doppelgänger of Firion (matches left/right, reverses up/down) onto the red floor switch.',
    floorReward: 'Key Term: Tundra',
  },
  {
    id: 'arcane-kw-23',
    number: 23,
    term: 'Tundra',
    kind: 'Labyrinth Exclusive',
    category: 'Locations',
    howObtained: 'Mask floor',
    floorObjective:
      'Cross the 1-HP damage ice floor without opening any beaver-guarded chests, then speak to the lone beaver in the southeast.',
    floorReward: 'Key Term: Greed',
    warning:
      'Opening any beaver-guarded chest prevents the southeast beaver from teaching you Greed on that visit — loot those chests on a repeat trip.',
  },
  {
    id: 'arcane-kw-24',
    number: 24,
    term: 'Greed',
    kind: 'Labyrinth Exclusive',
    category: 'Magic & Spirits',
    howObtained: 'Tundra floor',
    floorObjective:
      'Give the masked king in the northern throne room four golden items: Gold Needle, Golden Shield, Golden Armor, and Golden Cuirass.',
    floorReward: 'Key Term: Authority',
  },
  {
    id: 'arcane-kw-25',
    number: 25,
    term: 'Authority',
    kind: 'Labyrinth Exclusive',
    category: 'Magic & Spirits',
    howObtained: 'Greed floor',
    floorObjective: 'Give the seated king both a Saint’s Spirit and a Sage’s Wisdom.',
    floorReward: 'Hint: Woodlands',
    warning: 'Handing over the wrong items triggers an immediate battle.',
  },
  {
    id: 'arcane-kw-26',
    number: 26,
    term: 'Ekmet Teloess',
    kind: 'Main Story',
    category: 'Magic & Spirits',
    howObtained: 'Main story (ask Hilda about Mask)',
    floorObjective:
      'Three paths: left (Behemoth, free), center (King Behemoth, Unicorn Horn), or right — say Ekmet Teloess to the soldier and defeat Dark Behemoth.',
    floorReward: 'Key Term: Woodlands',
  },
  {
    id: 'arcane-kw-27',
    number: 27,
    term: 'Woodlands',
    kind: 'Labyrinth Exclusive',
    category: 'Locations',
    howObtained: 'Ekmet Teloess floor',
    floorObjective:
      'Talk to the boy, defeat at least 4 Roundworms marching across the southern path, then report back to him.',
    floorReward: 'Key Term: Fire',
  },
  {
    id: 'arcane-kw-28',
    number: 28,
    term: 'Fire',
    kind: 'Labyrinth Exclusive',
    category: 'Life & Nature',
    howObtained: 'Woodlands floor',
    floorObjective:
      'Cross damaging fire tiles to rescue the woman’s cat ("Elizabeth") to the southeast and return it to her.',
    floorReward: 'Key Term: Cauldron',
  },
  {
    id: 'arcane-kw-29',
    number: 29,
    term: 'Cauldron',
    kind: 'Labyrinth Exclusive',
    category: 'Matter & Materials',
    howObtained: 'Fire floor',
    floorObjective:
      'Inspect cauldrons (random fights, items, party-wide poison, or teleports) until you find the old man hiding inside one.',
    floorReward: 'Hint: Ultima Tome',
  },
  {
    id: 'arcane-kw-30',
    number: 30,
    term: 'Ultima Tome',
    kind: 'Main Story',
    category: 'Magic & Spirits',
    howObtained: 'Main story (Gordon at Castle Fynn)',
    floorObjective: 'Give the researching mage a Toad Tome.',
    floorReward: 'Key Term: Sorcery',
    warning:
      'Giving the mage any tome other than a Toad Tome locks you out of learning Sorcery for that visit.',
  },
  {
    id: 'arcane-kw-31',
    number: 31,
    term: 'Sorcery',
    kind: 'Labyrinth Exclusive',
    category: 'Magic & Spirits',
    howObtained: 'Ultima Tome floor',
    floorObjective:
      'Agree to assist the mage and defeat all 5 Chimera Sphinxes scattered around the floor.',
    floorReward: 'Key Term: Soul',
  },
  {
    id: 'arcane-kw-32',
    number: 32,
    term: 'Soul',
    kind: 'Labyrinth Exclusive',
    category: 'Magic & Spirits',
    howObtained: 'Sorcery floor',
    floorObjective:
      'Push and guide 3 wandering flame souls onto their matching graves, then report to the old man.',
    floorReward: 'Key Term: Mercy',
  },
  {
    id: 'arcane-kw-33',
    number: 33,
    term: 'Mercy',
    kind: 'Labyrinth Exclusive',
    category: 'Magic & Spirits',
    howObtained: 'Soul floor',
    floorObjective:
      'No enemies on this floor; speak to the goddess statue for a free full HP and MP heal (ideal fast-pass floor).',
    floorReward: 'No Key Term (Free full HP/MP restoration)',
  },
  {
    id: 'arcane-kw-34',
    number: 34,
    term: 'Cyclone',
    kind: 'Main Story',
    category: 'Life & Nature',
    howObtained: 'Main story (Hilda after Mysidian Tower)',
    floorObjective:
      'Slip through hidden passages inside thick black walls to bypass 1-HP electric tiles and talk to the old man near the exit.',
    floorReward: 'Key Term: Giants',
  },
  {
    id: 'arcane-kw-35',
    number: 35,
    term: 'Giants',
    kind: 'Labyrinth Exclusive',
    category: 'Life & Nature',
    howObtained: 'Cyclone floor',
    floorObjective:
      'Defeat mandatory Fire, Ice, and Thunder Gigases blocking the linear route to reach and speak with the Fire Gigas leader.',
    floorReward: 'Key Term: Utopia',
  },
  {
    id: 'arcane-kw-36',
    number: 36,
    term: 'Utopia',
    kind: 'Labyrinth Exclusive',
    category: 'Locations',
    howObtained: 'Giants floor',
    floorObjective:
      'Room of 20 chests; each chest yields loot until you open the one holding the tablet (all remaining chests then turn empty).',
    floorReward: 'Hint: Palamecia',
  },
  {
    id: 'arcane-kw-37',
    number: 37,
    term: 'Palamecia',
    kind: 'Main Story',
    category: 'Locations',
    howObtained: 'Main story (Hilda after Cyclone)',
    floorObjective:
      'Pitfall maze; drop down the specific pit leading to the trapped prisoner/pirate.',
    floorReward: 'Key Term: Iron Bars',
  },
  {
    id: 'arcane-kw-38',
    number: 38,
    term: 'Iron Bars',
    kind: 'Labyrinth Exclusive',
    category: 'Matter & Materials',
    howObtained: 'Palamecia floor',
    floorObjective:
      'Defeat the guard for his note, then walk through hidden black walls to step on floor switches and unlock the pirate’s cell.',
    floorReward: 'Key Term: Chronicles',
  },
  {
    id: 'arcane-kw-39',
    number: 39,
    term: 'Chronicles',
    kind: 'Labyrinth Exclusive',
    category: 'Matter & Materials',
    howObtained: 'Iron Bars floor',
    floorObjective:
      'Search bookshelves (random Green Slime encounters) for Volumes 1–10 and reshelve them to the woman’s right.',
    floorReward: 'Key Term: Miasma',
  },
  {
    id: 'arcane-kw-40',
    number: 40,
    term: 'Miasma',
    kind: 'Labyrinth Exclusive',
    category: 'Magic & Spirits',
    howObtained: 'Chronicles floor',
    floorObjective:
      'Cross damaging acid pools and drifting yellow miasma clouds, defeat 3 rebel ghosts (4 Skulls each), and report back to the starting ghost.',
    floorReward: 'Hint: Jade Passage',
  },
  {
    id: 'arcane-kw-41',
    number: 41,
    term: 'Jade Passage',
    kind: 'Main Story',
    category: 'Locations',
    howObtained: 'Main story (late-game Act 4, Hilda)',
    floorObjective:
      'Walk behind the southwest waterfall (minor tile damage) and open the chest to defeat Beelzebub.',
    floorReward: 'Key Term: Oblivion',
  },
  {
    id: 'arcane-kw-42',
    number: 42,
    term: 'Oblivion',
    kind: 'Labyrinth Exclusive',
    category: 'No Category',
    howObtained: 'Jade Passage floor',
    floorObjective:
      'No enemies (Perseria town flashback); speak to the blonde mother in the north, locate her silver-haired son (young Deumion) in the northeast, and report back.',
    floorReward: 'Key Term: Hope',
  },
  {
    id: 'arcane-kw-43',
    number: 43,
    term: 'Hope',
    kind: 'Labyrinth Exclusive',
    category: 'No Category',
    howObtained: 'Oblivion floor',
    floorObjective:
      'Fight blocking soldiers (Beast Demons, ending with 3 Generals) heading east then north until Deumion rescues you from a trap.',
    floorReward: 'Key Term: Destruction',
  },
  {
    id: 'arcane-kw-44',
    number: 44,
    term: 'Destruction',
    kind: 'Labyrinth Exclusive',
    category: 'No Category',
    howObtained: 'Hope floor',
    floorObjective:
      'No enemies; gather 3 colored Magicite shards in the castle labs for the southeast black mage, then talk to the General in the main hall twice.',
    floorReward: 'Key Term: Guardian',
  },
  {
    id: 'arcane-kw-45',
    number: 45,
    term: 'Guardian',
    kind: 'Labyrinth Exclusive',
    category: 'No Category',
    howObtained: 'Destruction floor',
    floorObjective:
      'No enemies; follow a strict low-step stealth route intercepting Perserian guards at four choke points to reach Deumion’s house before them, then pick up the glimmering light outside.',
    floorReward: 'Key Item: Light of Hope (required for Revive Tome)',
    warning:
      'Taking extra steps lets the guards reach the house first; follow the tightest path to claim Light of Hope.',
  },
];

export const ARCANE_BOSSES: readonly ArcaneBossEntry[] = [
  {
    id: 'arcane-boss-phrekyos',
    bestiaryLabel: 'Bestiary #170 (Final Bestiary Entry on PSP & Delisted Mobile)',
    name: 'Phrekyos',
    whenFought:
      'Every time you complete all three Arcane Labyrinths, pass the three lit torches in the Arcane Sanctuary, and speak to Deumion at the High Altar (defeat at least once for 100% Bestiary).',
    hpAndStats:
      'Scales across 7 levels by main-story Key Terms learned: 800 to 15,000 HP · 200 to 500 MP · Attack 50 to 200 · Defense 50 to 180 · Evasion 1–40% · Magic Defense 16–70% · 0 Gil · No drops.',
    affinitiesAndImmunities:
      'No weaknesses. Resists Fire, Ice, Lightning, Poison, and Body. Absorbs Death, Matter, and Mind. Completely immune to Blood Sword percentage drain (reduces Blood Sword to zero damage), Sap, and all instant-knockout spells (Teleport, Warp, Toad, Break, Death).',
    scalingOrMoves: [
      'Lv.1 (≤4 Story Key Terms): 800 HP · 200 MP · Attack 50 · Defense 50 · Accuracy 2–100% · Physical attack with Venom (100%).',
      'Lv.2 (5–6 Story Key Terms): 2,500 HP · 200 MP · Attack 70 · Defense 75 · Accuracy 3–100% · Attack with Paralysis (80%), Gaze V Stone (20%).',
      'Lv.3 (7–8 Story Key Terms): 4,900 HP · 200 MP · Attack 90 · Defense 100 · Accuracy 6–100% · Attack with Sleep (70%), Blaze XVI (20%), Gaze V (10%).',
      'Lv.4 (9–10 Story Key Terms): 7,900 HP · 350 MP · Attack 100 · Defense 120 · Accuracy 7–100% · Attack with Poison (70%), Icestorm XVI (10%), Blaze XVI (10%), Gaze V (10%).',
      'Lv.5 (11–12 Story Key Terms): 10,500 HP · 350 MP · Attack 120 · Defense 140 · Accuracy 8–100% · Attack with Stone (65%), Thunderbolt XVI (10%), Icestorm XVI (10%), Blaze XVI (10%), Gaze V (5%).',
      'Lv.6 (13–14 Story Key Terms): 13,200 HP · 500 MP · Attack 150 · Defense 160 · Accuracy 10–100% · Attack with Confuse (40%), Poison Cloud XVI (20%), Boulders IX (20%), Thunderbolt XVI (10%), Blaze XVI (10%).',
      'Lv.7 (15 Story Key Terms): 15,000 HP · 500 MP · Attack 200 · Defense 180 · Accuracy 11–100% · Attack with Instant Death (50%), Blaze XVI (20%), Starfall XVI (10%), Thunderbolt XVI (10%), Icestorm XVI (10%).',
    ],
    strategy:
      'Stack Blink first — dodging physicals blocks every on-hit status ailment, especially Lv.5 Stone and Lv.7 Instant Death — then add Protect, Shell, and Barrier. Bring Gold Needles or Golden Shields against Lv.2–5 Gaze V. Osmose drains his MP to zero to disable spells (be cautious on Lv.7 if a hero has low Magic Defense, since forcing 100% melee increases Instant Death checks). Deal damage with Berserk + Haste + Aura physicals or non-elemental Holy, Flare, and Ultima. Do NOT equip Blood Sword.',
    rewardRule:
      'Opens Deumion’s Key Term wish menu: say any normal Key Term for the highest-affinity character’s Ultimate Weapon (or an Elixir if already owned), say Oblivion or Guardian for backstory, say Hope while holding Light of Hope for Revive Tome, or say Destruction to challenge Deumion for Destroy Tome. Phrekyos still awaits on future cycles and continues awarding all remaining Ultimate Weapons even after you obtain either tome or defeat Deumion.',
    sourceCaveat:
      'One Japanese reference lists Magic Defense as 6–70% (likely missing the leading digit), while the main wiki lists 16–70% matching Deumion; some guides describe Tier 1 as 4–6 story words because four is the earliest practical clear threshold.',
  },
  {
    id: 'arcane-boss-deumion',
    bestiaryLabel: 'No Bestiary Entry (optional superboss — skipping him keeps 100% Bestiary intact)',
    name: 'Deumion',
    whenFought:
      'Back-to-back right after defeating Phrekyos: answer Deumion with the Key Term Destruction and confirm Yes.',
    hpAndStats:
      '30,000 HP · 900 MP · Attack 150 · Defense 190 · Magic Defense 16–70% · Accuracy 7–55% · Evasion 1–80% · 0 Gil · No drops · Mage type.',
    affinitiesAndImmunities:
      'No weaknesses. Resists Fire, Ice, Lightning, Poison, and Body. Absorbs Death, Matter, and Mind. Completely immune to Blood Sword percentage drain, Sap, and all status or instant-knockout spells.',
    scalingOrMoves: [
      'Casts strictly spells while holding MP; switches to physical strikes only after reaching 0 MP.',
      'Flare XVI (20%, single-target non-elemental) · Blaze XVI (20%, party-wide Fire) · Blizzard XVI (20%, party-wide Ice).',
      'Starfall XVI (15%, heavy party-wide non-elemental) · Holy XVI (10%, party-wide non-elemental).',
      'Slow XVI (10%, single-target reduces hit count) · Dispel XVI (5%, party-wide — strips elemental resistances including from equipped armor; reapply Barrier immediately).',
    ],
    strategy:
      'End Phrekyos healthy since Deumion fights back-to-back with no exit in between. Cast Level 8–10 Osmose immediately to drain all 900 MP in one or two turns, locking out Starfall XVI, Flare XVI, and Dispel XVI completely. Then cast Blink and Protect to shrug off his weak physical attacks while finishing him with Berserk + Haste + Aura melee or non-elemental Ultima, Flare, and Holy. Do not equip Blood Sword.',
    rewardRule:
      'Unlocks the Treasure Vault crystal behind the High Altar holding the Destroy Tome (permanently locks out Revive Tome on that save file). Contrary to older rumors, defeating Deumion does NOT stop weapon farming — Phrekyos still awaits on repeat runs and awards every remaining Ultimate Weapon!',
    sourceCaveat:
      'Older English guides worried that killing Deumion blocked future Ultimate Weapons, but both English and Japanese wikis confirm Phrekyos continues granting all remaining weapons afterward. Teaching either Destroy or Revive also unlocks PSP Art Gallery #78.',
  },
];

export const LEGACY_ULTIMATE_GEAR: readonly LegacyUltimateGear[] = [
  {
    id: 'legacy-gear-wyvern-lance',
    name: 'Wyvern Lance',
    characterSafe: 'Returning Hero #4 (Last Dragoon)',
    characterSpoiler: 'Ricard Highwind',
    mode: 'Soul of Rebirth',
    editionAvailability: 'GBA / PSP / Delisted iOS & Android',
    slotAndType: 'Weapon · Spear',
    statsAndBonuses: 'Attack 120 · Accuracy 99% · Evasion +1% · +99 Strength, +99 Agility.',
    howToObtainSafe:
      'Unknown Palace 5F northeast chest (take 4F’s 1st door from the right), guarded by Black Dragon.',
    howToObtainSpoiler:
      'Unknown Palace (Arubboth) 5F northeast chest (take 4F’s 1st door from the right), guarded by Black Dragon; Ricard can dual-wield Wyvern Lance alongside Abel’s Lance on PSP and delisted mobile.',
    caveat: 'Soul of Rebirth’s ultimate spear is officially Wyvern Lance (not Brionac).',
  },
  {
    id: 'legacy-gear-wild-rose',
    name: 'Wild Rose',
    characterSafe: 'Returning Hero #2 (Prince of Kashuan)',
    characterSpoiler: 'Scott',
    mode: 'Soul of Rebirth',
    editionAvailability: 'GBA / PSP / Delisted iOS & Android',
    slotAndType: 'Weapon · Sword',
    statsAndBonuses:
      'Attack 100 · Accuracy 99% · Evasion +1% · +99 Strength, +99 Intelligence · Using it as an item in battle casts stackable party-wide Berserk XVI!',
    howToObtainSafe:
      'Unknown Palace 5F hidden northwest room (take 4F’s 1st door from the right), guarded by one-time boss Lucifer.',
    howToObtainSpoiler:
      'Unknown Palace (Arubboth) 5F hidden northwest room (take 4F’s 1st door from the right, mirroring Pandaemonium’s Masamune room), guarded by one-time boss Lucifer. Scott has no Arcane Sanctuary weapon, making Wild Rose his sole ultimate relic.',
  },
  {
    id: 'legacy-gear-stardust-rod',
    name: 'Stardust Rod',
    characterSafe: 'Returning Hero #1 (White Wizard)',
    characterSpoiler: 'Minwu',
    mode: 'Soul of Rebirth',
    editionAvailability: 'GBA / PSP / Delisted iOS & Android',
    slotAndType: 'Weapon · Staff',
    statsAndBonuses:
      'Attack 90 · Accuracy 99% · Evasion +1% · +99 Spirit, +99 Intelligence, +99 Magic · Using it as an item in battle casts Fire XVI for zero MP!',
    howToObtainSafe:
      'Unknown Palace 5F chest (take 4F’s 2nd door from the right), guarded by one-time boss Yamatano Orochi.',
    howToObtainSpoiler:
      'Unknown Palace (Arubboth) 5F chest (take 4F’s 2nd door from the right), guarded by one-time boss Yamatano Orochi. Its +99 Spirit supercharges Minwu’s Spirit-only Ultima formula, and on PSP/mobile he can dual-wield it with Staff of Light.',
  },
  {
    id: 'legacy-gear-bracers',
    name: 'Bracers',
    characterSafe: 'Returning Hero #3 (Rebel Martial Artist)',
    characterSpoiler: 'Josef',
    mode: 'Soul of Rebirth',
    editionAvailability: 'GBA / PSP / Delisted iOS & Android',
    slotAndType: 'Armor · Arm Slot (Unarmed Build)',
    statsAndBonuses:
      'Defense 30 · Evasion -5% · Magic Defense 34% · +99 Accuracy, +99 Strength, +99 Stamina · Resists Spectral.',
    howToObtainSafe:
      'Unknown Palace 6F hidden right-wall passage (take 4F’s 2nd door from the left), guarded by one-time boss Beelzebub Soul.',
    howToObtainSpoiler:
      'Unknown Palace (Arubboth) 6F hidden right-wall passage (take 4F’s 2nd door from the left), guarded by one-time boss Beelzebub Soul; turns Josef’s unarmed strikes into a boss-shredding weapon.',
    caveat:
      'Official name is Bracers (not Dragon Gloves), and verified bonuses are +99 Accuracy, +99 Strength, and +99 Stamina (some summary tables misquote Strength +65 / Stamina +30).',
  },
  {
    id: 'legacy-gear-ragnarok',
    name: 'Ragnarok',
    characterSafe: 'Firion',
    mode: 'Arcane Sanctuary',
    editionAvailability: 'PSP / Delisted iOS & Android Only',
    slotAndType: 'Weapon · Sword (0% Magic Interference)',
    statsAndBonuses:
      'Base Attack 125 · Accuracy 95% · Evasion +4% · +50 Strength, +99 Agility, +30 Spirit · No item-use spell.',
    howToObtainSafe:
      'Clear all three Arcane Labyrinths with Firion holding the highest 21-floor compatibility total, defeat Phrekyos, and wish with any normal Key Term. Earliest reliable window: after Palamecia / Jade Passage.',
    bestKeywords:
      '5 points: Hope · 4 points: Destruction, Guardian · 3 points: Utopia, Jade Passage, Oblivion, Cyclone · Guaranteed core: Oblivion → Hope → Destruction → Guardian in all 3 labyrinths (+48 points) plus Cyclone, Jade Passage, or Utopia.',
    caveat:
      'Some older guides list Attack 150 by reading the equip screen with Strength added; verified base Attack is 125 (and Sorcery gives Firion 1 point, not 2).',
  },
  {
    id: 'legacy-gear-artemis-bow',
    name: 'Artemis Bow',
    characterSafe: 'Maria',
    mode: 'Arcane Sanctuary',
    editionAvailability: 'PSP / Delisted iOS & Android Only',
    slotAndType: 'Weapon · Bow (0% Magic Interference)',
    statsAndBonuses:
      'Base Attack 100 · Accuracy 85% · Evasion +0% · +30 Strength, +50 Intelligence, +99 Magic · No item-use spell.',
    howToObtainSafe:
      'Hold the highest 21-floor compatibility total for Maria and defeat Phrekyos. Earliest reliable window: after retaking Castle Fynn (Mysidia / Ultima Tome).',
    bestKeywords:
      '5 points: Mercy · 4 points: Mysidia, Sorcery · 3 points: Ultima Tome, Tundra, Chronicles, Miasma · Guaranteed core: Mercy, Mysidia, Sorcery, Ultima Tome, and Tundra across all 3 labyrinths (avoid Leila’s Oasis/Desert and Guy’s Giants/Iron Bars).',
    caveat: 'Verified base Attack is 100 (older guides list 117 by including Strength bonuses).',
  },
  {
    id: 'legacy-gear-gigantaxe',
    name: 'Gigantaxe',
    characterSafe: 'Guy',
    mode: 'Arcane Sanctuary',
    editionAvailability: 'PSP / Delisted iOS & Android Only',
    slotAndType: 'Weapon · Axe (0% Magic Interference)',
    statsAndBonuses:
      'Base Attack 150 · Accuracy 75% · Evasion +2% · +99 Strength, +99 Stamina · No item-use spell.',
    howToObtainSafe:
      'Hold the highest 21-floor compatibility total for Guy and defeat Phrekyos. Earliest reliable window: after Mysidian Tower (Cyclone).',
    bestKeywords:
      '5 points: Giants · 4 points: Miasma, Iron Bars · 3 points: Sorcery, Chronicles, Utopia · Guaranteed core: Giants, Iron Bars, Miasma, Utopia, Chronicles, and Sorcery across all 3 labyrinths (keep Mercy and Mysidia lower so Maria does not overtake him).',
    caveat:
      'Verified base Attack is 150 with +99 Stamina (an older English guide inflated Attack to 199 and mislisted Stamina +30).',
  },
  {
    id: 'legacy-gear-longinus',
    name: 'Longinus',
    characterSafe: 'Leon',
    mode: 'Arcane Sanctuary',
    editionAvailability: 'PSP / Delisted iOS & Android Only',
    slotAndType: 'Weapon · Spear (0% Magic Interference)',
    statsAndBonuses:
      'Base Attack 130 · Accuracy 90% · Evasion +2% · +50 Strength, +30 Stamina, +30 Spirit, +30 Agility · No item-use spell.',
    howToObtainSafe:
      'Hold the highest 21-floor compatibility total for Leon and defeat Phrekyos (can be won even before he joins your active party, since all 9 characters gain points). Earliest reliable window: after Castle Fynn (Mask / Greed / Authority) or Palamecia.',
    bestKeywords:
      '5 points: Palamecia · 4 points: Authority, Dreadnought · 3 points: Mask, Greed, Airship, Wild Rose · Guaranteed core: Dreadnought ↔ Palamecia (0% encounters!) plus Authority, Mask, Greed, and Airship across all 3 labyrinths.',
    caveat:
      'Verified base Attack is 130 (older guide lists 155), and true 3-point terms are Mask, Greed, Airship, and Wild Rose (not Ultima Tome/Tundra/Woodlands/Cauldron).',
  },
  {
    id: 'legacy-gear-staff-of-light',
    name: 'Staff of Light',
    characterSafe: 'Minwu',
    mode: 'Arcane Sanctuary',
    editionAvailability: 'PSP / Delisted iOS & Android Only',
    slotAndType: 'Weapon · Staff (0% Magic Interference)',
    statsAndBonuses:
      'Base Attack 60 · Accuracy 70% · Evasion +2% · +50 Agility, +50 Spirit, +50 Intelligence, +50 Magic · No item-use spell.',
    howToObtainSafe:
      'Hold the highest 21-floor compatibility total for Minwu and defeat Phrekyos. Available as soon as Minwu joins (Airship / Dreadnought) — MUST be earned and equipped before this guest leaves your main party.',
    howToObtainSpoiler:
      'Hold the highest 21-floor compatibility total for Minwu and defeat Phrekyos (available as soon as Minwu joins via Airship / Dreadnought). Earn and equip Staff of Light before Minwu departs after Altair/Bafsk so he brings it into Soul of Rebirth to dual-wield with Stardust Rod.',
    bestKeywords:
      '5 points: Wizard · 4 points: Wild Rose, Mirror · 3 points: Dreadnought, Airship, Aquifer, Cave · Guaranteed core: Wizard, Wild Rose, Mirror, Airship, and Dreadnought across all 3 labyrinths (limit Mythril/Tracking/Wind so Josef does not win).',
    caveat:
      'Verified base Accuracy is 70% in Japanese weapon tables (some English summaries list 75%).',
  },
  {
    id: 'legacy-gear-dragon-claws',
    name: 'Dragon Claws',
    characterSafe: 'Josef',
    mode: 'Arcane Sanctuary',
    editionAvailability: 'PSP / Delisted iOS & Android Only',
    slotAndType: 'Weapon · Knife (0% Magic Interference)',
    statsAndBonuses:
      'Base Attack 50 · Accuracy 70% · Evasion +4% · +30 Strength, +30 Agility · No item-use spell.',
    howToObtainSafe:
      'Hold the highest 21-floor compatibility total for Josef and defeat Phrekyos. Available as early as Airship / Dreadnought — MUST be earned and equipped before this guest leaves your main party.',
    howToObtainSpoiler:
      'Hold the highest 21-floor compatibility total for Josef and defeat Phrekyos (available as early as Airship / Dreadnought). Earn and equip Dragon Claws before Josef dies in the Snow Cave so he carries them straight into Soul of Rebirth.',
    bestKeywords:
      '5 points: Mythril · 4 points: Tracking, Wind · 3 points: Aquifer, Cave, Candelabra, Sunfire · Guaranteed core: Mythril, Tracking, Wind, Candelabra, Sunfire, Aquifer, and Cave across all 3 labyrinths (avoid Wizard/Wild Rose/Mirror so Minwu does not win).',
    caveat:
      'Verified base Attack is 50 and Accuracy is 70% (older English guides quote Attack 65 / Accuracy 99% by reading equip-screen bonuses).',
  },
  {
    id: 'legacy-gear-gungnir',
    name: 'Gungnir',
    characterSafe: 'Gordon',
    mode: 'Arcane Sanctuary',
    editionAvailability: 'PSP / Delisted iOS & Android Only',
    slotAndType: 'Weapon · Spear (0% Magic Interference)',
    statsAndBonuses:
      'Base Attack 65 · Accuracy 70% · Evasion +4% · +50 Strength, +50 Agility · No item-use spell.',
    howToObtainSafe:
      'Hold the highest 21-floor compatibility total for Gordon and defeat Phrekyos. Earliest reliable window: after Bafsk (Goddess’s Bell) — MUST be earned and equipped before this guest leaves your main party permanently.',
    howToObtainSpoiler:
      'Hold the highest 21-floor compatibility total for Gordon and defeat Phrekyos (earliest reliable window: after Bafsk / Goddess’s Bell). Earn and equip before he leaves permanently — Gordon does not appear in Soul of Rebirth.',
    bestKeywords:
      '5 points: Goddess’s Bell · 4 points: Sunfire, Dense Fog · 3 points: Wind, Candelabra, Darkness, Thundercloud · Guaranteed core: Goddess’s Bell, Sunfire, Dense Fog, Wind, and Candelabra (plus Darkness/Thundercloud if unlocked) across all 3 labyrinths.',
    caveat: 'Verified base Attack is 65 (older guide lists 90 with Strength added).',
  },
  {
    id: 'legacy-gear-dancing-dagger',
    name: 'Dancing Dagger',
    characterSafe: 'Leila',
    mode: 'Arcane Sanctuary',
    editionAvailability: 'PSP / Delisted iOS & Android Only',
    slotAndType: 'Weapon · Knife (0% Magic Interference)',
    statsAndBonuses:
      'Base Attack 70 · Accuracy 85% · Evasion +14% · +30 Strength, +70 Agility · No item-use spell.',
    howToObtainSafe:
      'Hold the highest 21-floor compatibility total for Leila and defeat Phrekyos. Earliest reliable window: after retaking Castle Fynn (Mysidia) — MUST be earned and equipped before this guest leaves your main party permanently.',
    howToObtainSpoiler:
      'Hold the highest 21-floor compatibility total for Leila and defeat Phrekyos (earliest reliable window: after retaking Castle Fynn / Mysidia). Earn and equip before she leaves permanently — Leila does not appear in Soul of Rebirth.',
    bestKeywords:
      '5 points: Oasis · 4 points: Desert, Ekmet Teloess · 3 points: Cauldron, Woodlands, Ultima Tome, Tundra · Guaranteed core: Oasis, Desert, Ekmet Teloess, Woodlands, Cauldron, Ultima Tome, and Tundra across all 3 labyrinths.',
    caveat: 'Verified base Attack is 70 (older guide lists 85).',
  },
  {
    id: 'legacy-gear-abels-lance',
    name: 'Abel’s Lance',
    characterSafe: 'Ricard',
    mode: 'Arcane Sanctuary',
    editionAvailability: 'PSP / Delisted iOS & Android Only',
    slotAndType: 'Weapon · Spear (0% Magic Interference)',
    statsAndBonuses:
      'Base Attack 100 · Accuracy 90% · Evasion +2% · +50 Strength, +50 Agility, +30 Stamina · No item-use spell.',
    howToObtainSafe:
      'Hold the highest 21-floor compatibility total for Ricard and defeat Phrekyos. Earliest reliable window: after Castle Deist (Dragoons / Wyverns) — MUST be earned and equipped before this guest leaves your main party.',
    howToObtainSpoiler:
      'Hold the highest 21-floor compatibility total for Ricard and defeat Phrekyos (earliest reliable window: after Castle Deist / Dragoons & Wyverns). Earn and equip Abel’s Lance before Ricard’s final stand at Cyclone / Castle Palamecia so he can dual-wield it with Wyvern Lance inside Soul of Rebirth.',
    bestKeywords:
      '5 points: Dragoons · 4 points: Wyverns, Soul · 3 points: Darkness, Thundercloud, Fire, Cauldron · Guaranteed core: Dragoons ↔ Wyverns (0% encounters!) plus Soul, Darkness, Thundercloud, Fire, and Cauldron across all 3 labyrinths.',
    caveat: 'Verified base Attack is 100 and Accuracy is 90% (older guide lists Attack 125).',
  },
  {
    id: 'legacy-gear-destroy-tome',
    name: 'Destroy Tome',
    characterSafe: 'Any Main-Party Caster (Black Magic)',
    mode: 'Arcane Sanctuary Spell Tome',
    editionAvailability: 'PSP / Delisted iOS & Android Only',
    slotAndType: 'Spell Tome · Black Magic (Mutually Exclusive with Revive Tome)',
    statsAndBonuses:
      'Costs ALL MP and leaves the caster at 1 HP; deals damage equal to current HP (up to 9,999), instantly defeats all other allies and non-boss enemies, and cuts bosses to 10% HP.',
    howToObtainSafe:
      'Unlock the Jade Passage → Oblivion → Hope → Destruction chain, defeat Phrekyos, say Destruction to Deumion, confirm Yes, defeat Deumion (30,000 HP), and examine the crystal in the Treasure Vault behind him.',
    caveat:
      'PERMANENTLY MUTUALLY EXCLUSIVE with Revive Tome (one per save file). Weapon farming STILL works afterward — Phrekyos stays at the High Altar on future cycles to grant every remaining Ultimate Weapon.',
  },
  {
    id: 'legacy-gear-revive-tome',
    name: 'Revive Tome',
    characterSafe: 'Any Main-Party Caster (White Magic)',
    mode: 'Arcane Sanctuary Spell Tome',
    editionAvailability: 'PSP / Delisted iOS & Android Only',
    slotAndType: 'Spell Tome · White Magic (Mutually Exclusive with Destroy Tome)',
    statsAndBonuses:
      'Costs ALL MP (leaving the caster at 0 MP); revives and fully restores HP and statuses of ALL allies and enemies while refilling all other allies’ MP to full.',
    howToObtainSafe:
      'Complete the full Jade Passage → Oblivion → Hope → Destruction → Guardian stealth puzzle for the Light of Hope key item, defeat Phrekyos, and say Hope to Deumion.',
    caveat:
      'PERMANENTLY MUTUALLY EXCLUSIVE with Destroy Tome (one per save file). Because Deumion has no Bestiary entry, choosing Revive Tome does NOT hurt 100% Bestiary, and Phrekyos continues awarding all remaining Ultimate Weapons afterward.',
  },
];

export const ALL_LEGACY_BOSS_IDS: readonly string[] = [
  ...SOUL_OF_REBIRTH_BOSSES.map((b) => b.id),
  ...ARCANE_BOSSES.map((b) => b.id),
];
