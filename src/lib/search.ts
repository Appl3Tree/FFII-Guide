import type { SearchResultItem } from '../types/guide';
import { ACHIEVEMENTS, EDITION_DELTAS } from '../data/achievementsAndEditions';
import { BESTIARY, BESTIARY_BY_NO } from '../data/bestiary';
import { CHEST_LOCATIONS, GROWTH_TIPS, KEY_TERMS } from '../data/chestsAndKeywords';
import { ITEMS_ENCYCLOPEDIA } from '../data/itemsEncyclopedia';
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
    items.push({
      id: `search-delta-${delta.id}`,
      title: delta.title,
      subtitle: `${delta.editions} · ${delta.pixelRemasterStatus}`,
      category: 'Achievements',
      view: 'achievements',
      targetId: delta.id,
      keywords: `${delta.title} ${delta.editions} ${delta.pixelRemasterStatus} ${delta.details} gba psp dawn of souls 20th anniversary edition difference`,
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
