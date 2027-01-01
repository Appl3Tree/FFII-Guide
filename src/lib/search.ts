import type { SearchResultItem } from '../types/guide';
import { ACHIEVEMENTS, EDITION_DELTAS } from '../data/achievementsAndEditions';
import { BESTIARY, BESTIARY_BY_NO } from '../data/bestiary';
import {
  CHEST_LOCATIONS,
  GROWTH_TIPS,
  GUEST_DOSSIERS,
  KEY_TERMS,
  MAGIC_INTERFERENCE_ARMOR,
  MAGIC_INTERFERENCE_WEAPONS,
  PR_DROP_SYSTEM_NOTE,
  PR_STAT_GROWTH_RULES,
  PR_ULTIMA_BREAKDOWN,
  RARE_DROP_FARMING_MATRIX,
  REUSABLE_CAST_WEAPONS,
  SKILL_MASTERY_FORMULA,
  SKILL_MASTERY_THRESHOLDS,
} from '../data/chestsAndKeywords';
import { ITEMS_ENCYCLOPEDIA } from '../data/itemsEncyclopedia';
import {
  ARCANE_BOSSES,
  ARCANE_ENTRANCES,
  ARCANE_KEYWORDS,
  LEGACY_ULTIMATE_GEAR,
  SOUL_OF_REBIRTH_AREAS,
  SOUL_OF_REBIRTH_BOSSES,
  SOUL_OF_REBIRTH_HEROES,
} from '../data/legacyBonusModes';
import { MAGIC_TOMES, TOWN_SHOPS } from '../data/magicAndShops';
import { WALKTHROUGH_STEPS } from '../data/walkthrough';

interface IndexedSearchEntry {
  item: SearchResultItem;
  titleLower: string;
  subtitleLower: string;
  haystack: string;
}

const QUICK_JUMP_TARGET_IDS: readonly string[] = [
  'step-07-dreadnought',
  'bestiary-124',
  'tome-white-ultima',
  'loc-fynn-pauls-house',
  'kw-cyclone',
  'ach-master-of-ii',
  'step-15-mysidian-tower',
  'bestiary-091',
  'tome-black-flare',
  'item-weapon-blood-sword',
  'kw-dragoons',
  'ach-sword-of-myth',
  'step-18-castle-palamecia',
  'bestiary-128',
  'shop-mysidia',
  'loc-pandaemonium',
  'growth-ultima-scaling',
  'ach-adventurous-wayfarer',
];

const cachedIndices: {
  safe?: readonly IndexedSearchEntry[];
  full?: readonly IndexedSearchEntry[];
} = {};

const cachedQuickJumps: {
  safe?: readonly SearchResultItem[];
  full?: readonly SearchResultItem[];
} = {};

function pickText(safeText: string, spoilerText: string | undefined, spoilerSafe: boolean): string {
  if (spoilerSafe || !spoilerText) return safeText;
  return spoilerText;
}

function redactSpoilerTerms(text: string, spoilerSafe: boolean): string {
  if (!spoilerSafe) return text;
  return text.replace(/\bPandaemonium\b/gi, 'Final Citadel');
}

function createSearchItems(spoilerSafe: boolean): SearchResultItem[] {
  const items: SearchResultItem[] = [];

  // 1. Walkthrough (20 chronological stops)
  for (const step of WALKTHROUGH_STEPS) {
    const resolvedTitle = pickText(step.title, step.spoilerTitle, spoilerSafe);
    const bossNames = (step.bossCards ?? []).map((boss) =>
      pickText(boss.name, boss.spoilerName, spoilerSafe),
    );
    const pickupLabels = step.pickupChecks.map((p) => p.label);
    const shopTowns = (step.inlineShops ?? []).map((s) => s.town);
    const missTag =
      step.missableChestCount > 0 ? ` · ${step.missableChestCount} missable` : '';

    items.push({
      id: `search-walkthrough-${step.id}`,
      title: `Step ${step.order}: ${resolvedTitle}`,
      subtitle: `${step.location} · ${step.cumulativeChests}/234 chests${missTag}`,
      category: 'Walkthrough',
      view: 'walkthrough',
      targetId: step.id,
      keywords: [
        step.actTitle,
        step.phaseTag === 'pandaemonium'
          ? spoilerSafe
            ? 'final citadel final assault'
            : 'pandaemonium final assault'
          : step.phaseTag,
        step.location,
        step.summary,
        step.isOneTimeDungeon ? 'one-time dungeon missable ponr' : '',
        step.gate ? `${step.gate.title} ${step.gate.warning}` : '',
        ...bossNames,
        ...pickupLabels,
        ...shopTowns,
      ]
        .filter(Boolean)
        .join(' '),
    });
  }

  // 2. Bestiary (all 128 entries)
  for (const entry of BESTIARY) {
    const resolvedName = pickText(entry.name, entry.spoilerName, spoilerSafe);
    items.push({
      id: `search-bestiary-${entry.no}`,
      title: `#${entry.no} ${resolvedName}`,
      subtitle: `HP ${entry.hp} · ATK ${entry.attack} · DEF ${entry.defense} · ${entry.gil} · ${entry.locations}`,
      category: 'Bestiary',
      view: 'bestiary',
      targetId: entry.id,
      keywords: [
        entry.no,
        `#${entry.no}`,
        resolvedName,
        entry.locations,
        entry.weaknesses,
        entry.elementalResistances,
        entry.statusImmunities,
        ...entry.drops.map((d) => `${d.item} ${d.note ?? ''}`),
        entry.notes,
        entry.isBoss ? 'boss' : '',
        entry.isMissable ? `missable ${entry.missableCutoff ?? ''}` : '',
        entry.isRare ? `rare spawn ${redactSpoilerTerms(entry.rareRate ?? '', spoilerSafe)}` : '',
      ]
        .filter(Boolean)
        .join(' '),
    });
  }

  // 3. Magic Tomes (all 40) & Town Shops (all 8)
  for (const tome of MAGIC_TOMES) {
    const schoolLabel = tome.school === 'white' ? 'White Magic' : 'Black Magic';
    const droppedByTerms = tome.droppedByNos.map((no) => {
      const enemy = BESTIARY_BY_NO[no];
      if (!enemy) return `#${no}`;
      return `#${no} ${pickText(enemy.name, enemy.spoilerName, spoilerSafe)}`;
    });
    items.push({
      id: `search-tome-${tome.id}`,
      title: `${tome.name} (${schoolLabel})`,
      subtitle: `${tome.cost} · ${tome.sources}`,
      category: 'Magic & Shops',
      view: 'magic',
      targetId: tome.id,
      keywords: [
        tome.name,
        schoolLabel,
        tome.cost,
        tome.sources,
        tome.effect,
        tome.recommended ? 'recommended core spell' : 'optional',
        ...droppedByTerms,
      ]
        .filter(Boolean)
        .join(' '),
    });
  }

  for (const shop of TOWN_SHOPS) {
    const inventoryNames = [
      ...shop.weapons.map((w) => w.name),
      ...shop.armor.map((a) => a.name),
      ...shop.magic.map((m) => m.name),
    ];
    items.push({
      id: `search-shop-${shop.id}`,
      title: `${shop.town} Shops`,
      subtitle: `Act ${shop.act} · ${shop.destroyedByCyclone ? 'Destroyed by Cyclone · ' : ''}${shop.weapons.length} weapons · ${shop.armor.length} armor · ${shop.magic.length} tomes`,
      category: 'Magic & Shops',
      view: 'magic',
      targetId: shop.id,
      keywords: [
        shop.town,
        'shop vendor merchant buy',
        shop.destroyedByCyclone ? 'cyclone destroyed missable pre-cyclone' : 'always open',
        ...inventoryNames,
      ].join(' '),
    });
  }

  // 4. Chest Locations (20 segments = 234 chests / 48 missable) & Items Encyclopedia (148)
  for (const loc of CHEST_LOCATIONS) {
    const resolvedName = spoilerSafe ? loc.name : (loc.spoilerName ?? loc.name);
    items.push({
      id: `search-chest-${loc.id}`,
      title: `${resolvedName} (${loc.chestCount} chests)`,
      subtitle:
        loc.missableCount > 0
          ? `Act ${loc.act} · ${loc.missableCount} permanently missable`
          : `Act ${loc.act} · Revisitable`,
      category: 'Chests & Items',
      view: 'chests',
      targetId: loc.id,
      keywords: [
        resolvedName,
        'chest treasure',
        loc.missableCount > 0 ? 'missable one-time ponr' : 'revisitable',
        ...loc.notableLoot,
        loc.notes,
      ]
        .filter(Boolean)
        .join(' '),
    });
  }

  const itemCategoryLabels = {
    weapon: 'Weapon',
    armor: 'Armor',
    consumable: 'Consumable',
    'key-item': 'Key Item',
  } as const;

  for (const item of ITEMS_ENCYCLOPEDIA) {
    const catLabel = itemCategoryLabels[item.category];
    const droppedByTerms = item.droppedByNos.map((no) => {
      const enemy = BESTIARY_BY_NO[no];
      if (!enemy) return `#${no}`;
      return `#${no} ${pickText(enemy.name, enemy.spoilerName, spoilerSafe)}`;
    });

    items.push({
      id: `search-item-${item.id}`,
      title: item.name,
      subtitle: `${catLabel} · ${item.subCategory} · ${item.stats} · ${item.cost}`,
      category: 'Chests & Items',
      view: 'chests',
      targetId: item.id,
      keywords: [
        item.name,
        catLabel,
        item.category,
        item.subCategory,
        item.stats,
        item.cost,
        item.effect,
        item.sources,
        item.recovery,
        ...droppedByTerms,
      ]
        .filter(Boolean)
        .join(' '),
    });
  }

  // 5. Key Terms (15) & Growth Mechanics Tips (5)
  for (const term of KEY_TERMS) {
    items.push({
      id: `search-keyword-${term.id}`,
      title: `Key Term #${term.order}: ${term.term}`,
      subtitle: `${term.missable ? 'MISSABLE · ' : ''}Learned from ${term.learnedFrom}`,
      category: 'Key Terms & Growth',
      view: 'keywords',
      targetId: term.id,
      keywords: [
        term.term,
        'keyword key term password memory lane',
        term.learnedFrom,
        term.usedOn,
        term.missable ? `missable ${term.cutoffNote ?? ''}` : '',
      ]
        .filter(Boolean)
        .join(' '),
    });
  }

  for (const tip of GROWTH_TIPS) {
    items.push({
      id: `search-growth-${tip.id}`,
      title: tip.title,
      subtitle: `${tip.category} · ${tip.summary}`,
      category: 'Key Terms & Growth',
      view: 'keywords',
      targetId: tip.id,
      keywords: [tip.title, tip.category, tip.summary, ...tip.details, 'growth leveling mechanics'].join(' '),
    });
  }

  // 5b. Guest Party Member Guides (all 6: Minwu, Josef, Gordon, Leila, Ricard, Leon)
  for (const guest of GUEST_DOSSIERS) {
    items.push({
      id: `search-guest-${guest.id}`,
      title: `Guest Guide: ${guest.name} (${guest.handedness})`,
      subtitle: `${guest.role} · HP ${guest.startingStats.hp} / MP ${guest.startingStats.mp} · Default Magic Interference ${guest.defaultMIntPercent}%`,
      category: 'Key Terms & Growth',
      view: 'keywords',
      targetId: guest.id,
      keywords: [
        guest.name,
        guest.role,
        guest.handedness,
        'guest guide party member',
        guest.joinWindow,
        guest.leaveWindow,
        guest.startingSkills,
        ...guest.startingSpells,
        guest.spellNote ?? '',
        ...guest.startingEquipment,
        ...guest.carriedItems,
        `${guest.defaultMIntPercent}%`,
        guest.defaultMIntNote,
        guest.buildAdvice,
        guest.prAutoReturnNote,
        spoilerSafe ? '' : guest.soulOfRebirthWarning,
      ]
        .filter(Boolean)
        .join(' '),
    });
  }

  // 5c. Consolidated Magic Interference Table + Breakpoints
  items.push({
    id: 'search-ref-magic-interference',
    title: 'Magic Interference Complete Weapons & Armor Table',
    subtitle: 'Additive Pixel Remaster casting penalties: 0% Unarmed/Masamune/Ribbon/Robes to 70% Shields/Bows and 100% Blood Sword/Genji',
    category: 'Key Terms & Growth',
    view: 'keywords',
    targetId: 'ref-magic-interference',
    keywords: [
      'magic interference m.int mint caster penalty shield armor weapon',
      ...MAGIC_INTERFERENCE_WEAPONS.map((r) => `${r.mIntPercent}% ${r.items} ${r.whyItMatters}`),
      ...MAGIC_INTERFERENCE_ARMOR.map((r) => `${r.mIntPercent}% ${r.items} ${r.whyItMatters}`),
    ].join(' '),
  });

  for (const row of [...MAGIC_INTERFERENCE_WEAPONS, ...MAGIC_INTERFERENCE_ARMOR]) {
    items.push({
      id: `search-mint-${row.id}`,
      title: `M.Int ${row.mIntPercent}% (${row.category === 'weapon' ? 'Weapon/Shield' : 'Armor'}): ${row.items}`,
      subtitle: `${row.slot}${row.weightNote ? ` · ${row.weightNote}` : ''} · ${row.whyItMatters}`,
      category: 'Key Terms & Growth',
      view: 'keywords',
      targetId: row.id,
      keywords: [
        'magic interference m.int mint',
        `${row.mIntPercent}%`,
        row.slot,
        row.items,
        row.weightNote ?? '',
        row.tier,
        row.whyItMatters,
      ]
        .filter(Boolean)
        .join(' '),
    });
  }

  // 5d. Stat Growth, Evasion Level vs. Evasion %, Lv.1-16 XP Thresholds & Ultima Breakdown
  items.push({
    id: 'search-ref-stat-growth-xp',
    title: 'Pixel Remaster Stat Growth, Evasion Level vs. Evasion % & Lv.1–16 Mastery XP Table',
    subtitle: 'HP/MP >1/10 cumulative loss, Evasion & Magic Defense 1,600 XP cap, Skill XP 0–860 thresholds',
    category: 'Key Terms & Growth',
    view: 'keywords',
    targetId: 'ref-stat-growth-xp',
    keywords: [
      'stat growth evasion level evasion percent magic defense 1600 xp 860 lv16 mastery threshold cumulative loss',
      SKILL_MASTERY_FORMULA.equation,
      ...SKILL_MASTERY_FORMULA.weaponTracks,
      ...SKILL_MASTERY_THRESHOLDS.map((t) => `lv${t.level} ${t.cumulativeXp}`),
      ...PR_STAT_GROWTH_RULES.map((r) => `${r.stat} ${r.trigger} ${r.prThreshold} ${r.notes}`),
    ].join(' '),
  });

  items.push({
    id: 'search-ref-ultima-farming',
    title: 'Pixel Remaster Ultima Exact Formula (9,316 Max Base) & Rare Drop Farming',
    subtitle: `${PR_ULTIMA_BREAKDOWN.tierFormula} · ${PR_ULTIMA_BREAKDOWN.baseFormula}`,
    category: 'Key Terms & Growth',
    view: 'keywords',
    targetId: 'ref-ultima-farming',
    keywords: [
      'ultima formula tier 16 9316 empty slots direct sum blood sword max hp 16 rare drop farming',
      PR_ULTIMA_BREAKDOWN.levelsFormula,
      PR_ULTIMA_BREAKDOWN.tierFormula,
      PR_ULTIMA_BREAKDOWN.baseFormula,
      ...PR_ULTIMA_BREAKDOWN.modifiers,
    ].join(' '),
  });

  // 4b. Reusable Battle-Cast Weapons (8) & 10-Target Rare Drop Farming Matrix (Chests & Items view)
  items.push({
    id: 'search-ref-reusable-cast-weapons',
    title: 'All 8 Reusable Battle-Cast Weapons (0 MP Free-Cast Reference)',
    subtitle: "Mage's Staff, Wizard's Staff, Thunder Spear, Holy Lance, Rune Axe, Yoichi Bow, Masamune + Healing Staff",
    category: 'Chests & Items',
    view: 'chests',
    targetId: 'ref-reusable-cast-weapons',
    keywords: [
      'reusable battle cast free cast item menu weapon unequipped 0 mp',
      ...REUSABLE_CAST_WEAPONS.map(
        (w) => `${w.weaponName} ${w.battleEffect} ${w.targetScope} ${w.acquisition} ${w.tacticalNote}`,
      ),
    ].join(' '),
  });

  items.push({
    id: 'search-ref-rare-drop-farming',
    title: '10-Target Rare Drop & Unique Endgame Farming Matrix',
    subtitle: 'Iron Giant 1.6%, Lamia Queen/Death Rider Ribbons, Dragon Shield (drop-only), General cutoff, Ripper +20/hit',
    category: 'Chests & Items',
    view: 'chests',
    targetId: 'ref-rare-drop-farming',
    keywords: [
      'rare drop farming matrix weighted slot ripper +20 bonus damage dragon shield drop only',
      PR_DROP_SYSTEM_NOTE,
      ...RARE_DROP_FARMING_MATRIX.map((t) => {
        const resolvedZone = pickText(t.zone, t.spoilerZone, spoilerSafe);
        return `${t.targetName} ${t.farmItems.join(' ')} ${resolvedZone} ${t.cutoff} ${t.tactics}`;
      }),
    ].join(' '),
  });

  // 6. Achievements (28) & Edition Deltas (6)
  for (const ach of ACHIEVEMENTS) {
    items.push({
      id: `search-ach-${ach.id}`,
      title: ach.name,
      subtitle: `${ach.trophyGrade} · ${ach.condition}`,
      category: 'Achievements',
      view: 'achievements',
      targetId: ach.id,
      keywords: [
        ach.name,
        ach.trophyGrade,
        ach.condition,
        ach.category,
        ach.tip,
        ach.missable ? 'missable' : '',
        'trophy achievement',
        ach.xboxIncluded ? 'xbox' : 'playstation steam platinum',
      ]
        .filter(Boolean)
        .join(' '),
    });
  }

  for (const delta of EDITION_DELTAS) {
    const deltaDetails = pickText(delta.details, delta.spoilerDetails, spoilerSafe);
    items.push({
      id: `search-delta-${delta.id}`,
      title: delta.title,
      subtitle: `${delta.editions} · ${delta.pixelRemasterStatus}`,
      category: 'Achievements',
      view: 'achievements',
      targetId: delta.id,
      keywords: `${delta.title} ${delta.editions} ${delta.pixelRemasterStatus} ${deltaDetails} gba psp dawn of souls 20th anniversary edition difference`,
    });
  }

  // 7. Fenced Legacy Edition Bonus Modes (GBA Soul of Rebirth + PSP Arcane Labyrinth)
  for (const hero of SOUL_OF_REBIRTH_HEROES) {
    const heroName = pickText(hero.safeName, hero.spoilerName, spoilerSafe);
    const joinPoint = pickText(hero.joinPointSafe, hero.joinPointSpoiler, spoilerSafe);
    const carryOver = pickText(hero.carryOverRuleSafe, hero.carryOverRuleSpoiler, spoilerSafe);
    const prep = pickText(hero.recommendedPrepSafe, hero.recommendedPrepSpoiler, spoilerSafe);
    items.push({
      id: `search-legacy-${hero.id}`,
      title: `${heroName} (Soul of Rebirth)`,
      subtitle: joinPoint,
      category: 'Legacy Bonus',
      view: 'legacy-bonus',
      targetId: hero.id,
      keywords: `${heroName} ${joinPoint} ${carryOver} ${prep} soul of rebirth party hero prep carry over gba psp`,
    });
  }

  for (const area of SOUL_OF_REBIRTH_AREAS) {
    const note = pickText(area.trueNameNote, area.spoilerTrueNameNote, spoilerSafe);
    const summary = pickText(area.summarySafe, area.summarySpoiler, spoilerSafe);
    const shops = (area.shopsSummary ?? [])
      .map((s) => `${s.shop} ${s.inventory}`)
      .join(' ');
    items.push({
      id: `search-legacy-${area.id}`,
      title: `${area.name} (${area.floors} · Legacy GBA/PSP)`,
      subtitle: note,
      category: 'Legacy Bonus',
      view: 'legacy-bonus',
      targetId: area.id,
      keywords: `${area.name} ${note} ${summary} ${area.routeAndChests.join(' ')} ${shops} soul of rebirth gba psp bonus mode dawn of souls`,
    });
  }

  for (const boss of SOUL_OF_REBIRTH_BOSSES) {
    const bossName = pickText(boss.name, boss.spoilerName, spoilerSafe);
    const strat = pickText(boss.strategySafe, boss.strategySpoiler, spoilerSafe);
    items.push({
      id: `search-legacy-${boss.id}`,
      title: `#${boss.bestiaryNo} ${bossName} (Soul of Rebirth)`,
      subtitle: `Legacy GBA/PSP Boss · HP ${boss.hp} · ${boss.areaAndFloor}`,
      category: 'Legacy Bonus',
      view: 'legacy-bonus',
      targetId: boss.id,
      keywords: `${bossName} ${boss.bestiaryNo} ${boss.areaAndFloor} ${boss.affinities} ${boss.signatureMoves} ${strat} ${boss.rewardOrDrop} soul of rebirth boss gba psp`,
    });
  }

  for (const entrance of ARCANE_ENTRANCES) {
    items.push({
      id: `search-legacy-${entrance.id}`,
      title: `${entrance.name} (Legacy PSP/Mobile)`,
      subtitle: `${entrance.worldLocation} · ${entrance.floorsAndSeals}`,
      category: 'Legacy Bonus',
      view: 'legacy-bonus',
      targetId: entrance.id,
      keywords: `${entrance.name} ${entrance.worldLocation} ${entrance.floorsAndSeals} ${entrance.bossTierEarly} ${entrance.bossTierMid} ${entrance.bossTierLate} arcane labyrinth sanctuary psp`,
    });
  }

  for (const boss of ARCANE_BOSSES) {
    items.push({
      id: `search-legacy-${boss.id}`,
      title: `${boss.name} (${boss.bestiaryLabel} · Arcane Sanctuary)`,
      subtitle: `Legacy PSP/Mobile Boss · ${boss.whenFought}`,
      category: 'Legacy Bonus',
      view: 'legacy-bonus',
      targetId: boss.id,
      keywords: `${boss.name} ${boss.bestiaryLabel} ${boss.hpAndStats} ${boss.affinitiesAndImmunities} ${boss.strategy} ${boss.rewardRule} arcane sanctuary boss psp`,
    });
  }

  for (const kw of ARCANE_KEYWORDS) {
    items.push({
      id: `search-legacy-${kw.id}`,
      title: `Arcane Word #${kw.number}: ${kw.term}`,
      subtitle: `Arcane Labyrinth · ${kw.kind} (${kw.category})`,
      category: 'Legacy Bonus',
      view: 'legacy-bonus',
      targetId: kw.id,
      keywords: `${kw.term} ${kw.kind} ${kw.category} ${kw.howObtained} ${kw.floorObjective} ${kw.floorReward} ${kw.warning ?? ''} arcane labyrinth keyword floor psp`,
    });
  }

  for (const gear of LEGACY_ULTIMATE_GEAR) {
    const charName = pickText(gear.characterSafe, gear.characterSpoiler, spoilerSafe);
    const obtain = pickText(gear.howToObtainSafe, gear.howToObtainSpoiler, spoilerSafe);
    items.push({
      id: `search-legacy-${gear.id}`,
      title: `${gear.name} (${gear.mode})`,
      subtitle: `${charName} · ${gear.slotAndType}`,
      category: 'Legacy Bonus',
      view: 'legacy-bonus',
      targetId: gear.id,
      keywords: `${gear.name} ${charName} ${gear.mode} ${gear.slotAndType} ${gear.statsAndBonuses} ${obtain} ${gear.bestKeywords ?? ''} ${gear.caveat ?? ''} legacy ultimate weapon tome gba psp`,
    });
  }

  return items;
}

function getCachedIndex(spoilerSafe: boolean): readonly IndexedSearchEntry[] {
  const key = spoilerSafe ? 'safe' : 'full';
  const existing = cachedIndices[key];
  if (existing) return existing;

  const built: IndexedSearchEntry[] = createSearchItems(spoilerSafe).map((item) => {
    const titleLower = item.title.toLowerCase();
    const subtitleLower = item.subtitle.toLowerCase();
    return {
      item,
      titleLower,
      subtitleLower,
      haystack: `${titleLower} ${subtitleLower} ${item.keywords.toLowerCase()}`,
    };
  });
  cachedIndices[key] = built;
  return built;
}

function getQuickJumps(spoilerSafe: boolean): readonly SearchResultItem[] {
  const key = spoilerSafe ? 'safe' : 'full';
  const existing = cachedQuickJumps[key];
  if (existing) return existing;

  const byTarget = new Map<string, SearchResultItem>();
  for (const entry of getCachedIndex(spoilerSafe)) {
    byTarget.set(entry.item.targetId, entry.item);
  }
  const picks: SearchResultItem[] = [];
  for (const targetId of QUICK_JUMP_TARGET_IDS) {
    const match = byTarget.get(targetId);
    if (match) picks.push(match);
  }
  cachedQuickJumps[key] = picks;
  return picks;
}

export function buildSearchIndex(spoilerSafe: boolean): SearchResultItem[] {
  return getCachedIndex(spoilerSafe).map((entry) => entry.item);
}

export function searchGuide(
  query: string,
  spoilerSafe: boolean,
  limit = 24,
): SearchResultItem[] {
  const cap = Math.max(1, limit);
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return getQuickJumps(spoilerSafe).slice(0, cap);
  }

  const tokens = normalized.split(/\s+/).filter(Boolean);
  const index = getCachedIndex(spoilerSafe);
  const scored: { item: SearchResultItem; score: number }[] = [];

  for (const entry of index) {
    let matchedAll = true;
    for (const token of tokens) {
      if (!entry.haystack.includes(token)) {
        matchedAll = false;
        break;
      }
    }
    if (!matchedAll) continue;

    let score = 0;
    if (entry.titleLower === normalized) score += 100;
    else if (entry.titleLower.startsWith(normalized)) score += 60;
    else if (entry.titleLower.includes(normalized)) score += 40;
    if (entry.subtitleLower.includes(normalized)) score += 20;

    for (const token of tokens) {
      if (entry.titleLower.includes(token)) score += 15;
      else if (entry.subtitleLower.includes(token)) score += 8;
      else score += 4;
    }

    scored.push({ item: entry.item, score });
  }

  scored.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));
  return scored.slice(0, cap).map((entry) => entry.item);
}
