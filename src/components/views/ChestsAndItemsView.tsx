import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  FlaskConical,
  KeyRound,
  Package,
  Search,
  Shield,
  Sparkles,
  Swords,
} from 'lucide-react';
import { BESTIARY_BY_NO } from '../../data/bestiary';
import {
  CHEST_LOCATIONS,
  PR_DROP_SYSTEM_NOTE,
  RARE_DROP_FARMING_MATRIX,
  REUSABLE_CAST_WEAPONS,
} from '../../data/chestsAndKeywords';
import { ITEMS_ENCYCLOPEDIA } from '../../data/itemsEncyclopedia';
import { resolveSpoilerText } from '../../lib/spoiler';
import type { ItemCatalogCategory } from '../../types/guide';
import { CheckBoxRow } from '../ui/CheckBoxRow';
import { RecoveryBadge } from '../ui/RecoveryBadge';

type EncyclopediaTab = 'chests' | ItemCatalogCategory | 'farming';

const REUSABLE_CAST_ITEM_IDS = new Set(REUSABLE_CAST_WEAPONS.map((w) => w.itemId));

interface ChestsAndItemsViewProps {
  checked: Record<string, boolean>;
  spoilerSafe: boolean;
  highlightId?: string | null;
  highlightNonce?: number;
  onToggleChecked: (id: string, value?: boolean) => void;
  onJumpToStep: (stepId: string) => void;
  onJumpToBestiary: (bestiaryNo: string) => void;
}

const CATEGORY_PILL_CLASS: Record<ItemCatalogCategory, string> = {
  weapon: 'phase-rebellion',
  armor: 'phase-mysidia',
  consumable: 'phase-cyclone',
  'key-item': 'phase-pandaemonium',
};

const CATEGORY_META: Record<
  ItemCatalogCategory,
  { heading: string; description: string; placeholder: string }
> = {
  weapon: {
    heading: 'Pixel Remaster Weapons Catalog (53 Weapons + Unarmed)',
    description:
      'All Swords, Knives, Axes, Spears, Staves, Bows, and Unarmed scaling with ATK, ACC, EVA, Magic Interference, sources, and monster drops.',
    placeholder:
      'Search weapons by name, Blood Sword, Excalibur, Masamune, subcategory, or dropper...',
  },
  armor: {
    heading: 'Pixel Remaster Armor & Shields Catalog (49 Pieces)',
    description:
      'All Shields, Helms, Body Armor, Cuirasses, Robes, and Gloves with DEF, M.DEF, Weight/EVA, Magic Interference, resistances, and drops.',
    placeholder:
      'Search armor by name, Ribbon, Genji, Black Garb, resistance, Weight, or dropper...',
  },
  consumable: {
    heading: 'Pixel Remaster Consumables & Battle Items (31 Items)',
    description:
      'All 12 standard field consumables and 19 single-use battle spell-casting items with Gil prices, effects, chests, and monster drops.',
    placeholder:
      'Search items by name, Elixir, Gaia Drum, Sage\'s Wisdom, effect, or dropper...',
  },
  'key-item': {
    heading: 'Pixel Remaster Key Items (14 Items)',
    description:
      'Every progression key item from Scott\'s Ring and Canoe to the Crystal Rod and reusable Wyvern with exact pickup and turn-in triggers.',
    placeholder:
      'Search key items by name, Ring, Snowcraft, Sunfire, White Mask, Wyvern, or usage...',
  },
};

export function ChestsAndItemsView({
  checked,
  spoilerSafe,
  highlightId,
  highlightNonce = 0,
  onToggleChecked,
  onJumpToStep,
  onJumpToBestiary,
}: ChestsAndItemsViewProps) {
  const [activeTab, setActiveTab] = useState<EncyclopediaTab>('chests');
  const [query, setQuery] = useState('');
  const [actFilter, setActFilter] = useState<'all' | 1 | 2 | 3 | 4>('all');
  const [missableOnly, setMissableOnly] = useState(false);
  const [remainingOnly, setRemainingOnly] = useState(false);
  const [subCategoryFilter, setSubCategoryFilter] = useState<string>('all');
  const [dropsOnly, setDropsOnly] = useState(false);
  const [battleCastOnly, setBattleCastOnly] = useState(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const jumpTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (jumpTimerRef.current !== null) {
        window.clearTimeout(jumpTimerRef.current);
      }
    };
  }, []);

  function handleSelectTab(nextTab: EncyclopediaTab) {
    setActiveTab(nextTab);
    setSubCategoryFilter('all');
    setDropsOnly(false);
    setBattleCastOnly(false);
    setMissableOnly(false);
    setFocusedId(null);
  }

  useEffect(() => {
    if (!highlightId) return;

    const matchedChest = CHEST_LOCATIONS.find((loc) => loc.id === highlightId);
    if (matchedChest) {
      setActiveTab('chests');
      setQuery('');
      setActFilter('all');
      setMissableOnly(false);
      setRemainingOnly(false);
      setFocusedId(matchedChest.id);
      const timerId = window.setTimeout(() => {
        document.getElementById(matchedChest.id)?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 50);
      return () => window.clearTimeout(timerId);
    }

    const matchedItem =
      ITEMS_ENCYCLOPEDIA.find((item) => item.id === highlightId) ??
      ITEMS_ENCYCLOPEDIA.find(
        (item) => item.name.toLowerCase() === highlightId.toLowerCase(),
      );

    if (matchedItem) {
      setActiveTab(matchedItem.category);
      setQuery('');
      setSubCategoryFilter('all');
      setDropsOnly(false);
      setBattleCastOnly(false);
      setMissableOnly(false);
      setFocusedId(matchedItem.id);
      const timerId = window.setTimeout(() => {
        document.getElementById(matchedItem.id)?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 50);
      return () => window.clearTimeout(timerId);
    }

    const matchedFarmOrCast =
      highlightId === 'ref-reusable-cast-weapons' ||
      highlightId === 'ref-rare-drop-farming' ||
      REUSABLE_CAST_WEAPONS.some((w) => w.id === highlightId) ||
      RARE_DROP_FARMING_MATRIX.some((f) => f.id === highlightId);

    if (matchedFarmOrCast) {
      setActiveTab('farming');
      setQuery('');
      setFocusedId(highlightId);
      const timerId = window.setTimeout(() => {
        document.getElementById(highlightId)?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 50);
      return () => window.clearTimeout(timerId);
    }
  }, [highlightId, highlightNonce]);

  const totals = useMemo(() => {
    const totalChests = CHEST_LOCATIONS.reduce((sum, l) => sum + l.chestCount, 0);
    const doneChests = CHEST_LOCATIONS.reduce(
      (sum, l) => sum + (checked[l.id] ? l.chestCount : 0),
      0,
    );
    const totalMissableChests = CHEST_LOCATIONS.reduce((sum, l) => sum + l.missableCount, 0);
    const doneMissableChests = CHEST_LOCATIONS.reduce(
      (sum, l) => sum + (checked[l.id] ? l.missableCount : 0),
      0,
    );
    const locationsDone = CHEST_LOCATIONS.filter((l) => Boolean(checked[l.id])).length;
    return {
      totalChests,
      doneChests,
      totalMissableChests,
      doneMissableChests,
      locationsDone,
    };
  }, [checked]);

  const locationHaystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const loc of CHEST_LOCATIONS) {
      const displayName = resolveSpoilerText(loc.name, loc.spoilerName, spoilerSafe, false);
      map.set(
        loc.id,
        `${displayName} ${loc.notes} ${loc.notableLoot.join(' ')}`.toLowerCase(),
      );
    }
    return map;
  }, [spoilerSafe]);

  const encyclopediaHaystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of ITEMS_ENCYCLOPEDIA) {
      const dropperText = item.droppedByNos
        .map((rawNo) => {
          const no = rawNo.replace(/^#/, '').padStart(3, '0');
          const monster = BESTIARY_BY_NO[no];
          if (!monster) return `#${no} ${no}`;
          const name = resolveSpoilerText(monster.name, monster.spoilerName, spoilerSafe, false);
          return `#${no} ${no} ${name}`;
        })
        .join(' ');
      map.set(
        item.id,
        `${item.name} ${item.subCategory} ${item.stats} ${item.cost} ${item.effect} ${item.sources} ${dropperText}`.toLowerCase(),
      );
    }
    return map;
  }, [spoilerSafe]);

  const categoryCounts = useMemo(() => {
    const counts: Record<ItemCatalogCategory, number> = {
      weapon: 0,
      armor: 0,
      consumable: 0,
      'key-item': 0,
    };
    for (const item of ITEMS_ENCYCLOPEDIA) {
      counts[item.category] += 1;
    }
    return counts;
  }, []);

  const filteredLocations = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return CHEST_LOCATIONS.filter((loc) => {
      if (actFilter !== 'all' && loc.act !== actFilter) return false;
      if (missableOnly && loc.missableCount === 0) return false;
      if (remainingOnly && checked[loc.id]) return false;
      if (!q) return true;
      return locationHaystacks.get(loc.id)?.includes(q) ?? false;
    });
  }, [deferredQuery, actFilter, missableOnly, remainingOnly, checked, locationHaystacks]);

  const activeCategoryItems = useMemo(() => {
    if (activeTab === 'chests' || activeTab === 'farming') return [];
    return ITEMS_ENCYCLOPEDIA.filter((item) => item.category === activeTab);
  }, [activeTab]);

  const subCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of activeCategoryItems) {
      counts.set(item.subCategory, (counts.get(item.subCategory) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [activeCategoryItems]);

  const hasDropsInCategory = useMemo(
    () => activeCategoryItems.some((item) => item.droppedByNos.length > 0),
    [activeCategoryItems],
  );

  const filteredEncyclopediaItems = useMemo(() => {
    if (activeTab === 'chests' || activeTab === 'farming') return [];
    const q = deferredQuery.trim().toLowerCase();
    return activeCategoryItems.filter((item) => {
      if (subCategoryFilter !== 'all' && item.subCategory !== subCategoryFilter) return false;
      if (dropsOnly && item.droppedByNos.length === 0) return false;
      if (battleCastOnly && !REUSABLE_CAST_ITEM_IDS.has(item.id)) return false;
      if (
        missableOnly &&
        item.recovery !== 'permanent-missable' &&
        item.recovery !== 'pre-cyclone-cutoff'
      ) {
        return false;
      }
      if (!q) return true;
      return encyclopediaHaystacks.get(item.id)?.includes(q) ?? false;
    });
  }, [
    activeTab,
    activeCategoryItems,
    deferredQuery,
    subCategoryFilter,
    dropsOnly,
    battleCastOnly,
    missableOnly,
    encyclopediaHaystacks,
  ]);

  const filteredCastWeapons = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    if (!q) return REUSABLE_CAST_WEAPONS;
    return REUSABLE_CAST_WEAPONS.filter((w) =>
      `${w.weaponName} ${w.subCategory} ${w.battleEffect} ${w.targetScope} ${w.acquisition} ${w.tacticalNote}`
        .toLowerCase()
        .includes(q),
    );
  }, [deferredQuery]);

  const filteredFarmTargets = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    if (!q) return RARE_DROP_FARMING_MATRIX;
    return RARE_DROP_FARMING_MATRIX.filter((t) => {
      const zone = resolveSpoilerText(t.zone, t.spoilerZone, spoilerSafe, false);
      return `${t.targetName} ${t.farmItems.join(' ')} ${zone} ${t.encounterRate} ${t.cutoff} ${t.tactics}`
        .toLowerCase()
        .includes(q);
    });
  }, [deferredQuery, spoilerSafe]);

  const activeCategoryMeta =
    activeTab === 'chests' || activeTab === 'farming' ? null : CATEGORY_META[activeTab];

  const encyclopediaTabs = useMemo(
    () =>
      [
        {
          id: 'chests' as const,
          label: `234 Chests (${totals.totalMissableChests} Missable)`,
          icon: Package,
        },
        {
          id: 'weapon' as const,
          label: `Weapons (${categoryCounts.weapon})`,
          icon: Swords,
        },
        {
          id: 'armor' as const,
          label: `Armor & Shields (${categoryCounts.armor})`,
          icon: Shield,
        },
        {
          id: 'consumable' as const,
          label: `Consumables & Battle (${categoryCounts.consumable})`,
          icon: FlaskConical,
        },
        {
          id: 'key-item' as const,
          label: `Key Items (${categoryCounts['key-item']})`,
          icon: KeyRound,
        },
        {
          id: 'farming' as const,
          label: `Free-Casts & Rare Farms (${REUSABLE_CAST_WEAPONS.length + RARE_DROP_FARMING_MATRIX.length})`,
          icon: Sparkles,
        },
      ] as const,
    [categoryCounts, totals.totalMissableChests],
  );

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % encyclopediaTabs.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + encyclopediaTabs.length) % encyclopediaTabs.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = encyclopediaTabs.length - 1;
    }
    if (nextIdx === null) return;
    e.preventDefault();
    const target = encyclopediaTabs[nextIdx];
    if (target) {
      handleSelectTab(target.id);
      tabRefs.current[nextIdx]?.focus();
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Roving Tablist */}
      <section className="ff2-window overflow-hidden">
        <div className="ff2-window-header px-3.5 py-4 sm:px-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
                234 Treasure Chests &amp; Complete Item Encyclopedia
              </h1>
              <p className="text-xs text-rose-100 sm:text-sm">
                Every Pixel Remaster chest sweep (48 permanently missable) plus all {ITEMS_ENCYCLOPEDIA.length} Weapons, Armor, Consumables, Battle Items, and Key Items.
              </p>
            </div>
            <div className="rounded bg-black/30 px-3 py-1.5 text-right font-mono text-xs text-amber-200">
              <div className="text-sm font-bold text-white">
                {totals.doneChests} / {totals.totalChests} Chests
              </div>
              <div>
                Missables {totals.doneMissableChests}/{totals.totalMissableChests} · Areas{' '}
                {totals.locationsDone}/{CHEST_LOCATIONS.length}
              </div>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Chests and Item Encyclopedia categories"
            className="mt-4 flex flex-wrap gap-1.5 border-t border-amber-300/25 pt-3"
          >
            {encyclopediaTabs.map((tab, idx) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`ff2-enc-tab-${tab.id}`}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`ff2-enc-panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => handleSelectTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`ff2-rail-btn text-xs ${selected ? 'ff2-rail-btn-active' : ''}`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="space-y-3 p-4 sm:p-5">
          {activeTab === 'chests' ? (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="ff2-panel space-y-1 p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink-secondary">Total PR Chests</span>
                    <span className="font-mono font-bold text-ink">
                      {totals.doneChests} / {totals.totalChests}
                    </span>
                  </div>
                  <progress
                    className="ff2-progress ff2-progress-gold"
                    value={totals.doneChests}
                    max={Math.max(totals.totalChests, 1)}
                    aria-label="Total chests opened"
                  />
                </div>
                <div className="ff2-panel space-y-1 p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 font-semibold text-rose-800 dark:text-rose-300">
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Permanent Missable Chests</span>
                    </span>
                    <span className="font-mono font-bold text-ink">
                      {totals.doneMissableChests} / {totals.totalMissableChests}
                    </span>
                  </div>
                  <progress
                    className="ff2-progress ff2-progress-crimson"
                    value={totals.doneMissableChests}
                    max={Math.max(totals.totalMissableChests, 1)}
                    aria-label="Missable chests cleared"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t ff2-divider pt-3">
                <div className="relative min-w-[200px] flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search dungeon, Blood Sword, Masamune, Ribbon, Paul's House, or loot..."
                    className="ff2-input pl-9"
                    aria-label="Search chest locations"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Filter chests by Act">
                  {(['all', 1, 2, 3, 4] as const).map((act) => (
                    <button
                      key={String(act)}
                      type="button"
                      aria-pressed={actFilter === act}
                      onClick={() => setActFilter(act)}
                      className={`ff2-btn px-2.5 py-1.5 text-xs ${actFilter === act ? 'ff2-btn-garnet' : ''}`}
                    >
                      {act === 'all' ? 'All Acts' : `Act ${act}`}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  aria-pressed={missableOnly}
                  onClick={() => setMissableOnly((prev) => !prev)}
                  className={`ff2-btn px-2.5 py-1.5 text-xs ${missableOnly ? 'ff2-btn-danger' : ''}`}
                >
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Missable Only</span>
                </button>

                <button
                  type="button"
                  aria-pressed={remainingOnly}
                  onClick={() => setRemainingOnly((prev) => !prev)}
                  className={`ff2-btn px-2.5 py-1.5 text-xs ${remainingOnly ? 'ff2-btn-primary' : ''}`}
                >
                  <span>Remaining Only</span>
                </button>
              </div>
            </>
          ) : activeTab === 'farming' ? (
            <>
              <div className="ff2-panel-muted p-3 text-xs">
                <p className="font-display text-sm font-bold text-ink">
                  Reusable Battle-Cast Weapons (8) &amp; Rare Drop Farming Matrix (10 Targets)
                </p>
                <p className="mt-0.5 leading-relaxed text-ink-secondary">
                  All 7 Item-menu reusable PR spell-casting weapons (no need to equip!), the attack-triggered Healing Staff, and the 10-target endgame farming guide with exact cutoffs and Ripper PR-verified +20/hit confirmation.
                </p>
              </div>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter by Masamune, Ribbon, Iron Giant, Dragon Shield, Ripper, Healing Staff..."
                  className="ff2-input pl-9"
                  aria-label="Filter reusable battle-cast weapons and rare drop farming targets"
                />
              </div>
            </>
          ) : (
            activeCategoryMeta && (
              <>
                <div className="ff2-panel-muted p-3 text-xs">
                  <p className="font-display text-sm font-bold text-ink">
                    {activeCategoryMeta.heading}
                  </p>
                  <p className="mt-0.5 leading-relaxed text-ink-secondary">
                    {activeCategoryMeta.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative min-w-[200px] flex-1">
                    <Search
                      className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={activeCategoryMeta.placeholder}
                      className="ff2-input pl-9"
                      aria-label={`Search ${activeCategoryMeta.heading}`}
                    />
                  </div>

                  {activeTab === 'weapon' && (
                    <button
                      type="button"
                      aria-pressed={battleCastOnly}
                      onClick={() => setBattleCastOnly((prev) => !prev)}
                      className={`ff2-btn px-2.5 py-1.5 text-xs ${battleCastOnly ? 'ff2-btn-garnet' : ''}`}
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reusable Battle-Cast (8)</span>
                    </button>
                  )}

                  {hasDropsInCategory && (
                    <button
                      type="button"
                      aria-pressed={dropsOnly}
                      onClick={() => setDropsOnly((prev) => !prev)}
                      className={`ff2-btn px-2.5 py-1.5 text-xs ${dropsOnly ? 'ff2-btn-primary' : ''}`}
                    >
                      <span>Enemy Drops Only</span>
                    </button>
                  )}

                  <button
                    type="button"
                    aria-pressed={missableOnly}
                    onClick={() => setMissableOnly((prev) => !prev)}
                    className={`ff2-btn px-2.5 py-1.5 text-xs ${missableOnly ? 'ff2-btn-danger' : ''}`}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Missable / Cutoff</span>
                  </button>
                </div>

                {subCategories.length > 1 && (
                  <div
                    className="flex flex-wrap items-center gap-1.5 border-t ff2-divider pt-2.5"
                    role="group"
                    aria-label="Filter by item subcategory"
                  >
                    <button
                      type="button"
                      aria-pressed={subCategoryFilter === 'all'}
                      onClick={() => setSubCategoryFilter('all')}
                      className={`ff2-btn px-2.5 py-1 text-xs ${subCategoryFilter === 'all' ? 'ff2-btn-garnet' : ''}`}
                    >
                      All ({activeCategoryItems.length})
                    </button>
                    {subCategories.map((sub) => (
                      <button
                        key={sub.name}
                        type="button"
                        aria-pressed={subCategoryFilter === sub.name}
                        onClick={() => setSubCategoryFilter(sub.name)}
                        className={`ff2-btn px-2.5 py-1 text-xs ${subCategoryFilter === sub.name ? 'ff2-btn-garnet' : ''}`}
                      >
                        {sub.name} ({sub.count})
                      </button>
                    ))}
                  </div>
                )}
              </>
            )
          )}
        </div>
      </section>

      {/* Active Tab Panel */}
      {activeTab === 'chests' ? (
        <div
          id="ff2-enc-panel-chests"
          role="tabpanel"
          aria-labelledby="ff2-enc-tab-chests"
          className="space-y-3"
        >
          {filteredLocations.length === 0 ? (
            <div className="ff2-window p-8 text-center">
              <Package className="mx-auto h-7 w-7 text-ink-muted" aria-hidden="true" />
              <p className="mt-2 font-display text-base font-bold text-ink">
                No chest locations match your filter.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {filteredLocations.map((loc) => (
                <article
                  key={loc.id}
                  id={loc.id}
                  className={`ff2-window flex flex-col gap-3 p-4 scroll-mt-24 ${
                    focusedId === loc.id ? 'ff2-target-highlight' : ''
                  }`}
                >
                  <CheckBoxRow
                    id={`chk-${loc.id}`}
                    checked={Boolean(checked[loc.id])}
                    onToggle={() => onToggleChecked(loc.id)}
                    monoTag={`${loc.chestCount} ch`}
                    label={resolveSpoilerText(loc.name, loc.spoilerName, spoilerSafe, false)}
                    badge={
                      <span className="inline-flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-rose-950/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-muted dark:bg-white/10">
                          Act {loc.act}
                        </span>
                        {loc.missableCount > 0 && (
                          <span className="ff2-pill recovery-missable">
                            {loc.missableCount} Missable
                          </span>
                        )}
                        <RecoveryBadge status={loc.recovery} compact />
                      </span>
                    }
                  />

                  <div className="space-y-1.5 px-1 text-xs">
                    <p className="leading-relaxed text-ink-secondary">
                      <strong className="text-ink">Notable Loot:</strong>{' '}
                      {loc.notableLoot.join(', ')}
                    </p>
                    <p className="leading-relaxed text-ink-muted">{loc.notes}</p>
                  </div>

                  <div className="mt-auto pt-1">
                    <button
                      type="button"
                      onClick={() => onJumpToStep(loc.walkthroughStepId)}
                      className="ff2-btn px-2.5 py-1 text-xs"
                    >
                      <span>Jump to Walkthrough Step</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : activeTab === 'farming' ? (
        <div
          id="ff2-enc-panel-farming"
          role="tabpanel"
          aria-labelledby="ff2-enc-tab-farming"
          className="space-y-6"
        >
          {/* 8 Reusable Battle-Cast Weapons Matrix */}
          <section
            id="ref-reusable-cast-weapons"
            className={`ff2-window overflow-hidden scroll-mt-24 ${
              focusedId === 'ref-reusable-cast-weapons' ? 'ff2-target-highlight' : ''
            }`}
          >
            <div className="ff2-window-header flex flex-wrap items-center justify-between gap-2 px-3.5 py-3.5 sm:px-5">
              <div className="space-y-0.5">
                <h2 className="font-display text-base font-bold text-white">
                  All 8 Reusable Battle-Cast Weapons (0 MP Free-Cast Reference)
                </h2>
                <p className="text-xs text-rose-100">
                  Item-menu weapon casts are reusable in PR and do NOT need to be equipped! Healing Staff is attack-triggered.
                </p>
              </div>
              <span className="font-mono text-[11px] text-amber-200">
                7 Item-Menu + 1 Attack-Trigger
              </span>
            </div>

            <div className="space-y-3 p-4 sm:p-5">
              {filteredCastWeapons.length === 0 ? (
                <p className="text-center text-xs text-ink-muted">
                  No reusable battle-cast weapons match your filter.
                </p>
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {filteredCastWeapons.map((weapon) => (
                    <article
                      key={weapon.id}
                      id={weapon.id}
                      className={`ff2-panel flex flex-col gap-2 p-3.5 text-xs scroll-mt-24 ${
                        focusedId === weapon.id ? 'ff2-target-highlight' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="font-display text-sm font-bold text-ink">
                            {weapon.weaponName}
                          </h3>
                          <span className="ff2-pill phase-rebellion">{weapon.subCategory}</span>
                        </div>
                        <span
                          className={`ff2-pill ${
                            weapon.castMode === 'item-menu'
                              ? 'phase-mysidia'
                              : 'phase-pandaemonium'
                          }`}
                        >
                          {weapon.castMode === 'item-menu'
                            ? 'Item-Menu (Unequipped OK)'
                            : 'Attack-Triggered'}
                        </span>
                      </div>
                      <p className="font-mono text-xs font-bold text-gold">
                        {weapon.battleEffect} · {weapon.targetScope}
                      </p>
                      <p className="leading-relaxed text-ink-secondary">{weapon.tacticalNote}</p>
                      <p className="text-ink-muted">
                        <strong className="text-ink">Acquisition:</strong> {weapon.acquisition}
                      </p>

                      <div className="mt-auto flex flex-wrap items-center gap-1.5 border-t ff2-divider pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('weapon');
                            setQuery('');
                            setSubCategoryFilter('all');
                            setBattleCastOnly(false);
                            setFocusedId(weapon.itemId);
                            if (jumpTimerRef.current !== null) {
                              window.clearTimeout(jumpTimerRef.current);
                            }
                            jumpTimerRef.current = window.setTimeout(() => {
                              jumpTimerRef.current = null;
                              document.getElementById(weapon.itemId)?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'center',
                              });
                            }, 50);
                          }}
                          className="ff2-btn px-2 py-0.5 text-[11px]"
                        >
                          <span>Full Stats</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                        {weapon.droppedByNos.map((no) => {
                          const monster = BESTIARY_BY_NO[no];
                          const mName = monster
                            ? resolveSpoilerText(monster.name, monster.spoilerName, spoilerSafe, false)
                            : `Entry #${no}`;
                          return (
                            <button
                              key={`${weapon.id}-drop-${no}`}
                              type="button"
                              onClick={() => onJumpToBestiary(no)}
                              className="inline-flex min-h-6 items-center gap-1 rounded border border-amber-700/50 bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-ink hover:bg-amber-500/25 dark:border-amber-300/50 dark:text-amber-100"
                            >
                              <BookOpen className="h-3 w-3 shrink-0" aria-hidden="true" />
                              <span>
                                #{no} {mName}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 10-Target Rare Drop Farming Matrix */}
          <section
            id="ref-rare-drop-farming"
            className={`ff2-window overflow-hidden scroll-mt-24 ${
              focusedId === 'ref-rare-drop-farming' ? 'ff2-target-highlight' : ''
            }`}
          >
            <div className="ff2-window-header flex flex-wrap items-center justify-between gap-2 px-3.5 py-3.5 sm:px-5">
              <div className="space-y-0.5">
                <h2 className="font-display text-base font-bold text-white">
                  10-Target Rare Drop &amp; Unique Endgame Farming Matrix
                </h2>
                <p className="text-xs text-rose-100">
                  Operational PR farm zones, permanent cutoffs, and chest-only vs. drop-only distinction (Dragon Shield = drop-only; Masamune = hidden chest).
                </p>
              </div>
              <span className="font-mono text-[11px] text-amber-200">
                Ripper +20/hit PR Verified
              </span>
            </div>

            <div className="space-y-3 p-4 sm:p-5">
              <p className="ff2-guest-banner rounded-md p-3 text-xs leading-relaxed">
                {PR_DROP_SYSTEM_NOTE}
              </p>

              {filteredFarmTargets.length === 0 ? (
                <p className="text-center text-xs text-ink-muted">
                  No rare drop targets match your filter.
                </p>
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {filteredFarmTargets.map((target) => {
                    const resolvedZone = resolveSpoilerText(
                      target.zone,
                      target.spoilerZone,
                      spoilerSafe,
                      false,
                    );
                    return (
                      <article
                        key={target.id}
                        id={target.id}
                        className={`ff2-panel flex flex-col gap-2 p-3.5 text-xs scroll-mt-24 ${
                          focusedId === target.id ? 'ff2-target-highlight' : ''
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h3 className="font-display text-sm font-bold text-ink">
                            {target.targetName}
                          </h3>
                          <RecoveryBadge status={target.recovery} compact />
                        </div>
                        <p className="text-ink-secondary">
                          <strong className="text-ink">Drops / Loot:</strong>{' '}
                          {target.farmItems.join(', ')}
                        </p>
                        <p className="text-ink-secondary">
                          <strong className="text-ink">Exact Zone:</strong> {resolvedZone}
                        </p>
                        <p className="text-ink-muted">
                          <strong className="text-ink">Rate &amp; Cutoff:</strong>{' '}
                          {target.encounterRate} · {target.cutoff}
                        </p>
                        <p className="leading-relaxed text-ink-muted">{target.tactics}</p>
                        <div className="mt-auto flex flex-wrap items-center gap-1.5 border-t ff2-divider pt-2">
                          {target.bestiaryNos.map((no) => {
                            const monster = BESTIARY_BY_NO[no];
                            const mName = monster
                              ? resolveSpoilerText(monster.name, monster.spoilerName, spoilerSafe, false)
                              : `Entry #${no}`;
                            return (
                              <button
                                key={`${target.id}-jump-${no}`}
                                type="button"
                                onClick={() => onJumpToBestiary(no)}
                                className="inline-flex min-h-6 items-center gap-1 rounded border border-amber-700/50 bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-ink hover:bg-amber-500/25 dark:border-amber-300/50 dark:text-amber-100"
                              >
                                <BookOpen className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>
                                  #{no} {mName}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </div>
      ) : (
        <div
          id={`ff2-enc-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`ff2-enc-tab-${activeTab}`}
          className="space-y-3"
        >
          {filteredEncyclopediaItems.length === 0 ? (
            <div className="ff2-window p-8 text-center">
              <Search className="mx-auto h-7 w-7 text-ink-muted" aria-hidden="true" />
              <p className="mt-2 font-display text-base font-bold text-ink">
                No entries match your filter.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {filteredEncyclopediaItems.map((item) => (
                <article
                  key={item.id}
                  id={item.id}
                  className={`ff2-window flex flex-col gap-2.5 p-4 scroll-mt-24 ${
                    focusedId === item.id ? 'ff2-target-highlight' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h2 className="font-display text-base font-bold text-ink">{item.name}</h2>
                        <span className={`ff2-pill ${CATEGORY_PILL_CLASS[item.category]}`}>
                          {item.subCategory}
                        </span>
                      </div>
                      <p className="font-mono text-xs font-semibold text-ink-secondary">
                        {item.stats}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="font-mono text-xs font-bold text-gold">{item.cost}</span>
                      <RecoveryBadge status={item.recovery} compact />
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-ink-secondary">
                    <strong className="text-ink">Effect:</strong> {item.effect}
                  </p>
                  <p className="text-xs leading-relaxed text-ink-muted">
                    <strong className="text-ink">Sources:</strong> {item.sources}
                  </p>

                  {item.droppedByNos.length > 0 && (
                    <div className="mt-auto flex flex-wrap items-center gap-1.5 border-t ff2-divider pt-2.5 text-xs">
                      <span className="font-semibold text-ink-muted">Dropped By:</span>
                      {item.droppedByNos.map((rawNo) => {
                        const no = rawNo.replace(/^#/, '').padStart(3, '0');
                        const monster = BESTIARY_BY_NO[no];
                        const monsterName = monster
                          ? resolveSpoilerText(monster.name, monster.spoilerName, spoilerSafe, false)
                          : `Entry #${no}`;
                        return (
                          <button
                            key={`${item.id}-drop-${no}`}
                            type="button"
                            onClick={() => onJumpToBestiary(no)}
                            className="inline-flex min-h-6 items-center gap-1 rounded border border-amber-700/50 bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-ink transition-colors hover:bg-amber-500/25 dark:border-amber-300/50 dark:text-amber-100"
                            title={`Jump to Bestiary #${no} ${monsterName}`}
                          >
                            <BookOpen className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>
                              #{no} {monsterName}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
