import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Coins,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react';
import { BESTIARY_BY_NO } from '../../data/bestiary';
import { MAGIC_TOMES, TOWN_SHOPS } from '../../data/magicAndShops';
import { resolveSpoilerText } from '../../lib/spoiler';
import type { GuidePlatform } from '../../types/guide';
import { CheckBoxRow } from '../ui/CheckBoxRow';

interface MagicAndShopsViewProps {
  checked: Record<string, boolean>;
  spoilerSafe: boolean;
  platform: GuidePlatform;
  highlightId?: string | null;
  highlightNonce?: number;
  onToggleChecked: (id: string, value?: boolean) => void;
  onJumpToBestiary: (bestiaryNo: string) => void;
}

const MAGIC_TABS = ['tomes', 'shops'] as const;

export function MagicAndShopsView({
  checked,
  spoilerSafe,
  platform,
  highlightId,
  highlightNonce = 0,
  onToggleChecked,
  onJumpToBestiary,
}: MagicAndShopsViewProps) {
  const [activeTab, setActiveTab] = useState<'tomes' | 'shops'>('tomes');
  const [query, setQuery] = useState('');
  const [school, setSchool] = useState<'all' | 'white' | 'black'>('all');
  const [recommendedOnly, setRecommendedOnly] = useState(false);
  const [dropsOnly, setDropsOnly] = useState(false);
  const [remainingOnly, setRemainingOnly] = useState(false);
  const [selectedTownId, setSelectedTownId] = useState<string>('all');
  const [cycloneDestroyedOnly, setCycloneDestroyedOnly] = useState(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!highlightId) return;
    const matchedTown = TOWN_SHOPS.find(
      (t) =>
        t.id === highlightId || t.town.toLowerCase() === highlightId.toLowerCase(),
    );
    if (matchedTown) {
      setActiveTab('shops');
      setQuery('');
      setSelectedTownId(matchedTown.id);
      setCycloneDestroyedOnly(false);
      setFocusedId(matchedTown.id);
      const timerId = window.setTimeout(() => {
        document.getElementById(matchedTown.id)?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 40);
      return () => window.clearTimeout(timerId);
    }

    const matchedTome = MAGIC_TOMES.find((t) => t.id === highlightId);
    if (matchedTome) {
      setActiveTab('tomes');
      setQuery('');
      setSchool('all');
      setRecommendedOnly(false);
      setDropsOnly(false);
      setRemainingOnly(false);
      setFocusedId(matchedTome.id);
      const timerId = window.setTimeout(() => {
        document.getElementById(matchedTome.id)?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 40);
      return () => window.clearTimeout(timerId);
    }
  }, [highlightId, highlightNonce]);

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % MAGIC_TABS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + MAGIC_TABS.length) % MAGIC_TABS.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = MAGIC_TABS.length - 1;
    }
    if (nextIdx === null) return;
    e.preventDefault();
    const nextTab = MAGIC_TABS[nextIdx];
    if (nextTab) {
      setActiveTab(nextTab);
      tabRefs.current[nextIdx]?.focus();
    }
  }

  const counts = useMemo(() => {
    const white = MAGIC_TOMES.filter((t) => t.school === 'white');
    const black = MAGIC_TOMES.filter((t) => t.school === 'black');
    return {
      totalDone: MAGIC_TOMES.filter((t) => Boolean(checked[t.id])).length,
      whiteDone: white.filter((t) => Boolean(checked[t.id])).length,
      blackDone: black.filter((t) => Boolean(checked[t.id])).length,
      whiteTotal: white.length,
      blackTotal: black.length,
    };
  }, [checked]);

  const tomeHaystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const tome of MAGIC_TOMES) {
      const droppers = tome.droppedByNos
        .map((rawNo) => {
          const no = rawNo.replace(/^#/, '').padStart(3, '0');
          const m = BESTIARY_BY_NO[no];
          if (!m) return `#${no}`;
          return `#${no} ${resolveSpoilerText(m.name, m.spoilerName, spoilerSafe, false)}`;
        })
        .join(' ');
      map.set(
        tome.id,
        `${tome.name} ${tome.school} ${tome.cost} ${tome.sources} ${tome.effect} ${droppers}`.toLowerCase(),
      );
    }
    return map;
  }, [spoilerSafe]);

  const townHaystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const shop of TOWN_SHOPS) {
      const parts = [
        shop.town,
        ...shop.weapons.map((w) => `${w.name} ${w.note ?? ''}`),
        ...shop.armor.map((a) => `${a.name} ${a.note ?? ''}`),
        ...shop.items.map((it) => `${it.name} ${it.note ?? ''}`),
        ...shop.magic.map((m) => `${m.name} ${m.note ?? ''}`),
      ];
      map.set(shop.id, parts.join(' ').toLowerCase());
    }
    return map;
  }, []);

  const filteredTomes = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return MAGIC_TOMES.filter((tome) => {
      if (school !== 'all' && tome.school !== school) return false;
      if (recommendedOnly && !tome.recommended) return false;
      if (dropsOnly && tome.droppedByNos.length === 0) return false;
      if (remainingOnly && checked[tome.id]) return false;
      if (!q) return true;
      return tomeHaystacks.get(tome.id)?.includes(q) ?? false;
    });
  }, [deferredQuery, school, recommendedOnly, dropsOnly, remainingOnly, checked, tomeHaystacks]);

  const visibleTowns = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return TOWN_SHOPS.filter((shop) => {
      if (selectedTownId !== 'all' && shop.id !== selectedTownId) return false;
      if (cycloneDestroyedOnly && !shop.destroyedByCyclone) return false;
      if (!q) return true;
      return townHaystacks.get(shop.id)?.includes(q) ?? false;
    });
  }, [deferredQuery, selectedTownId, cycloneDestroyedOnly, townHaystacks]);

  return (
    <div className="space-y-6">
      {/* Header Window */}
      <section className="ff2-window overflow-hidden">
        <div className="ff2-window-header flex flex-wrap items-center justify-between gap-3 px-3.5 py-4 sm:px-5">
          <div className="space-y-1">
            <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
              Magic Tomes &amp; Town Shops
            </h1>
            <p className="text-xs text-rose-100 sm:text-sm">
              All 40 Pixel Remaster Magic Tomes (20 White + 20 Black incl. Ultima) and all 8 Town Shops with Cyclone destruction alerts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Magic or Town Shops">
            <button
              id="ff2-magic-tab-tomes"
              ref={(el) => {
                tabRefs.current[0] = el;
              }}
              type="button"
              role="tab"
              aria-selected={activeTab === 'tomes'}
              aria-controls="ff2-magic-panel-tomes"
              tabIndex={activeTab === 'tomes' ? 0 : -1}
              onClick={() => setActiveTab('tomes')}
              onKeyDown={(e) => handleTabKeyDown(e, 0)}
              className={`ff2-rail-btn ${activeTab === 'tomes' ? 'ff2-rail-btn-active' : ''}`}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>40 Magic Tomes</span>
            </button>
            <button
              id="ff2-magic-tab-shops"
              ref={(el) => {
                tabRefs.current[1] = el;
              }}
              type="button"
              role="tab"
              aria-selected={activeTab === 'shops'}
              aria-controls="ff2-magic-panel-shops"
              tabIndex={activeTab === 'shops' ? 0 : -1}
              onClick={() => setActiveTab('shops')}
              onKeyDown={(e) => handleTabKeyDown(e, 1)}
              className={`ff2-rail-btn ${activeTab === 'shops' ? 'ff2-rail-btn-active' : ''}`}
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>8 Town Shops</span>
            </button>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {/* Magic Interference & Ultima Scaling Callout */}
          <div className="ff2-panel-muted space-y-1.5 p-3.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="font-display text-sm text-ink">
                {platform === 'gba-psp'
                  ? 'Pixel Remaster Magic Interference vs. GBA / PSP & Ultima Scaling'
                  : 'Pixel Remaster Magic Interference & Ultima Scaling'}
              </strong>
              <span className="font-mono font-bold text-gold">
                White {counts.whiteDone}/{counts.whiteTotal} · Black {counts.blackDone}/{counts.blackTotal}
              </span>
            </div>
            <p className="leading-relaxed text-ink-secondary">
              Any party member can learn up to <strong className="text-ink">16 spells</strong> (MP cost equals the spell&apos;s current level; forgetting resets a spell to Lv.1, and there is only one <strong className="text-ink">Ultima Tome</strong> on Mysidian Tower 10F). Pixel Remaster restores <strong className="text-ink">Magic Interference</strong> on weapons, shields (70%), and heavy armor—give casters Unarmed (0%), Knives or Staves (5%), Robes or Ribbons (0%), or Cuirasses (1%). <strong className="text-ink">Ultima</strong> ignores both Magic Defense and Magic Interference: <span className="font-mono text-ink">Levels = Σ8 weapons/shield + Σ16 spell slots (empty = 0)</span>, <span className="font-mono text-ink">Tier = floor(Levels/24)</span>, <span className="font-mono text-ink">Base = Lv × (Tier + floor(Tier/2))² + 100</span> (all-target ÷4; 5% crit ×2; <strong className="text-ink">9,316</strong> max base at all Lv.16).
            </p>
          </div>

          {activeTab === 'tomes' && (
            <details className="ff2-details">
              <summary className="text-xs text-ink">
                <span className="flex flex-wrap items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  <span>
                    What Each Level Cures: Esuna &amp; Basuna
                  </span>
                </span>
                <span className="ff2-details-chevron font-mono text-[11px] text-ink-muted">▾</span>
              </summary>
              <div className="space-y-3 p-3.5 text-xs">
                <div className="overflow-x-auto rounded-md border ff2-divider">
                  <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b ff2-divider bg-black/5 font-mono text-[11px] text-ink dark:bg-white/5">
                        <th scope="col" className="px-2.5 py-2">Spell / Target</th>
                        <th scope="col" className="px-2 py-2">Lv.1</th>
                        <th scope="col" className="px-2 py-2">Lv.2</th>
                        <th scope="col" className="px-2 py-2">Lv.3</th>
                        <th scope="col" className="px-2 py-2">Lv.4</th>
                        <th scope="col" className="px-2 py-2">Lv.5</th>
                        <th scope="col" className="px-2 py-2">Lv.6</th>
                        <th scope="col" className="px-2 py-2">Lv.7</th>
                        <th scope="col" className="px-2 py-2">Lv.8</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y ff2-divider text-ink-secondary">
                      <tr>
                        <th scope="row" className="px-2.5 py-2 font-semibold text-ink">
                          Esuna (Single)
                        </th>
                        <td className="px-2 py-2">Blind</td>
                        <td className="px-2 py-2">Venom</td>
                        <td className="px-2 py-2">Curse</td>
                        <td className="px-2 py-2">Amnesia</td>
                        <td className="px-2 py-2">Toad</td>
                        <td className="px-2 py-2">Stone</td>
                        <td className="px-2 py-2 font-bold text-rose-800 dark:text-rose-300">KO</td>
                        <td className="px-2 py-2 text-ink-muted">—</td>
                      </tr>
                      <tr>
                        <th scope="row" className="px-2.5 py-2 font-semibold text-ink">
                          Esuna (All-Target, −1 tier)
                        </th>
                        <td className="px-2 py-2 text-ink-muted">—</td>
                        <td className="px-2 py-2">Blind</td>
                        <td className="px-2 py-2">Venom</td>
                        <td className="px-2 py-2">Curse</td>
                        <td className="px-2 py-2">Amnesia</td>
                        <td className="px-2 py-2">Toad</td>
                        <td className="px-2 py-2">Stone</td>
                        <td className="px-2 py-2 font-bold text-rose-800 dark:text-rose-300">KO</td>
                      </tr>
                      <tr>
                        <th scope="row" className="px-2.5 py-2 font-semibold text-ink">
                          Basuna (Single / All)
                        </th>
                        <td className="px-2 py-2">Poison</td>
                        <td className="px-2 py-2">Sleep</td>
                        <td className="px-2 py-2">Silence</td>
                        <td className="px-2 py-2">Mini</td>
                        <td className="px-2 py-2">Paralysis</td>
                        <td className="px-2 py-2">Confuse</td>
                        <td className="px-2 py-2 text-ink-muted">—</td>
                        <td className="px-2 py-2 text-ink-muted">—</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="leading-relaxed text-ink-secondary">
                  <strong className="text-ink">Key Pixel Remaster Spell Rules:</strong>{' '}
                  <strong className="text-ink">Barrier</strong> grants resistances per successful hit in fixed order (<span className="font-mono text-ink">1 Changeable · 2 Fire · 3 Spectral · 4 Lightning · 5 Instant Death · 6 Poison · 7 Psychic · 8 Ice</span>).{' '}
                  <strong className="text-ink">Berserk</strong> stacks ATK without removing player control.{' '}
                  <strong className="text-ink">Toad</strong> causes enemies to flee (forfeiting drops!) and cures frogged allies; <strong className="text-ink">Mini</strong> also cures shrunk allies.{' '}
                  <strong className="text-ink">Teleport</strong> field casts leave <span className="font-mono text-ink">Remaining HP = Current HP ÷ (17 − Lv)</span> (1/16 left at Lv.1; no HP lost at Lv.16).
                </p>
              </div>
            </details>
          )}

          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-ink-secondary">Magic Tome Collection</span>
              <span className="font-mono font-bold text-ink">
                {counts.totalDone} / {MAGIC_TOMES.length}
              </span>
            </div>
            <progress
              className="ff2-progress"
              value={counts.totalDone}
              max={Math.max(MAGIC_TOMES.length, 1)}
              aria-label="Magic tomes checked"
            />
          </div>

          {/* Search & Tab-Specific Filters */}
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
                placeholder={
                  activeTab === 'tomes'
                    ? 'Search Ultima, Berserk, Haste, Osmose, Mysidia, or monster dropper...'
                    : 'Search town, Mythril refresh, weapon, armor, or spell stock...'
                }
                className="ff2-input pl-9"
                aria-label="Filter magic tomes or town shops"
              />
            </div>

            {activeTab === 'tomes' ? (
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter magic tomes">
                {(
                  [
                    ['all', 'All (40)'],
                    ['white', 'White (20)'],
                    ['black', 'Black (20)'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={school === key}
                    onClick={() => setSchool(key)}
                    className={`ff2-btn px-2.5 py-1.5 text-xs ${school === key ? 'ff2-btn-garnet' : ''}`}
                  >
                    {label}
                  </button>
                ))}
                <button
                  type="button"
                  aria-pressed={recommendedOnly}
                  onClick={() => setRecommendedOnly((prev) => !prev)}
                  className={`ff2-btn px-2.5 py-1.5 text-xs ${recommendedOnly ? 'ff2-btn-primary' : ''}`}
                >
                  <Star className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Recommended</span>
                </button>
                <button
                  type="button"
                  aria-pressed={dropsOnly}
                  onClick={() => setDropsOnly((prev) => !prev)}
                  className={`ff2-btn px-2.5 py-1.5 text-xs ${dropsOnly ? 'ff2-btn-primary' : ''}`}
                >
                  <span>Enemy Drops</span>
                </button>
                <button
                  type="button"
                  aria-pressed={remainingOnly}
                  onClick={() => setRemainingOnly((prev) => !prev)}
                  className={`ff2-btn px-2.5 py-1.5 text-xs ${remainingOnly ? 'ff2-btn-primary' : ''}`}
                >
                  <span>Remaining</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter town shops">
                <button
                  type="button"
                  aria-pressed={selectedTownId === 'all'}
                  onClick={() => setSelectedTownId('all')}
                  className={`ff2-btn px-2.5 py-1.5 text-xs ${selectedTownId === 'all' ? 'ff2-btn-garnet' : ''}`}
                >
                  All 8 Towns
                </button>
                <button
                  type="button"
                  aria-pressed={cycloneDestroyedOnly}
                  onClick={() => {
                    setSelectedTownId('all');
                    setCycloneDestroyedOnly((prev) => !prev);
                  }}
                  className={`ff2-btn px-2.5 py-1.5 text-xs ${cycloneDestroyedOnly ? 'ff2-btn-danger' : ''}`}
                >
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cyclone-Destroyed Only</span>
                </button>
              </div>
            )}
          </div>

          {activeTab === 'shops' && (
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Jump to town shop">
              {TOWN_SHOPS.map((shop) => (
                <button
                  key={shop.id}
                  type="button"
                  aria-pressed={selectedTownId === shop.id}
                  onClick={() => {
                    setCycloneDestroyedOnly(false);
                    setSelectedTownId(shop.id);
                  }}
                  className={`ff2-btn px-2.5 py-1 text-xs ${selectedTownId === shop.id ? 'ff2-btn-primary' : ''}`}
                >
                  <span>{shop.town}</span>
                  {shop.destroyedByCyclone && (
                    <span
                      className={`font-mono text-[10px] font-bold ${
                        selectedTownId === shop.id
                          ? 'text-rose-950'
                          : 'text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      (Pre-Cyclone)
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Active Panel */}
      {activeTab === 'tomes' ? (
        <div
          id="ff2-magic-panel-tomes"
          role="tabpanel"
          aria-labelledby="ff2-magic-tab-tomes"
          className="grid gap-3 md:grid-cols-2"
        >
          {filteredTomes.length === 0 ? (
            <div className="ff2-window col-span-full p-8 text-center">
              <Sparkles className="mx-auto h-7 w-7 text-ink-muted" aria-hidden="true" />
              <p className="mt-2 font-display text-base font-bold text-ink">
                No magic tomes match your filter.
              </p>
            </div>
          ) : (
            filteredTomes.map((tome) => (
              <article
                key={tome.id}
                id={tome.id}
                className={`ff2-window flex flex-col gap-2.5 p-4 scroll-mt-24 ${
                  focusedId === tome.id ? 'ff2-target-highlight' : ''
                }`}
              >
                <CheckBoxRow
                  id={`chk-${tome.id}`}
                  checked={Boolean(checked[tome.id])}
                  onToggle={() => onToggleChecked(tome.id)}
                  monoTag={tome.school === 'white' ? 'White' : 'Black'}
                  label={tome.name}
                  badge={
                    <span className="inline-flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-gold">{tome.cost}</span>
                      {tome.recommended && (
                        <span className="ff2-pill recovery-cyclone">
                          <Star className="h-3 w-3" aria-hidden="true" />
                          <span>Core Pick</span>
                        </span>
                      )}
                    </span>
                  }
                />

                <p className="px-1 text-xs leading-relaxed text-ink-secondary">{tome.effect}</p>
                <p className="px-1 text-xs leading-relaxed text-ink-muted">
                  <strong className="text-ink">Sources:</strong> {tome.sources}
                </p>

                {tome.droppedByNos.length > 0 && (
                  <div className="mt-auto flex flex-wrap items-center gap-1.5 border-t ff2-divider pt-2 text-xs">
                    <span className="font-semibold text-ink-muted">Dropped By:</span>
                    {tome.droppedByNos.map((rawNo) => {
                      const no = rawNo.replace(/^#/, '').padStart(3, '0');
                      const m = BESTIARY_BY_NO[no];
                      const name = m
                        ? resolveSpoilerText(m.name, m.spoilerName, spoilerSafe, false)
                        : `Entry #${no}`;
                      return (
                        <button
                          key={`${tome.id}-drop-${no}`}
                          type="button"
                          onClick={() => onJumpToBestiary(no)}
                          className="inline-flex min-h-6 items-center gap-1 rounded border border-amber-700/50 bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-ink hover:bg-amber-500/25 dark:border-amber-300/50 dark:text-amber-100"
                        >
                          <BookOpen className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>
                            #{no} {name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      ) : (
        <div
          id="ff2-magic-panel-shops"
          role="tabpanel"
          aria-labelledby="ff2-magic-tab-shops"
          className="space-y-4"
        >
          {visibleTowns.length === 0 ? (
            <div className="ff2-window p-8 text-center">
              <ShoppingBag className="mx-auto h-7 w-7 text-ink-muted" aria-hidden="true" />
              <p className="mt-2 font-display text-base font-bold text-ink">
                No town shops match your filter.
              </p>
            </div>
          ) : (
            visibleTowns.map((shop) => (
              <article
                key={shop.id}
                id={shop.id}
                className={`ff2-window overflow-hidden scroll-mt-24 ${
                  focusedId === shop.id ? 'ff2-target-highlight' : ''
                }`}
              >
                <div className="ff2-window-header flex flex-wrap items-center justify-between gap-2 px-3.5 py-3 sm:px-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Coins className="h-4 w-4 text-amber-300" aria-hidden="true" />
                    <h2 className="font-display text-base font-bold text-white">{shop.town}</h2>
                    <span className="rounded bg-white/15 px-2 py-0.5 font-mono text-[11px] text-rose-100">
                      Act {shop.act}
                    </span>
                  </div>
                  {shop.destroyedByCyclone ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase text-white">
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      <span>Destroyed by Cyclone</span>
                    </span>
                  ) : (
                    <span className="rounded-full bg-emerald-700/80 px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                      Open Late-Game
                    </span>
                  )}
                </div>

                <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4 sm:p-5">
                  {(
                    [
                      ['Weapons', shop.weapons],
                      ['Armor & Shields', shop.armor],
                      ['Items', shop.items],
                      ['Magic Tomes', shop.magic],
                    ] as const
                  ).map(([title, list]) => (
                    <div key={`${shop.id}-${title}`} className="ff2-panel space-y-2 p-3">
                      <h3 className="border-b ff2-divider pb-1 font-display text-xs font-bold uppercase tracking-wider text-gold">
                        {title}
                      </h3>
                      {list.length === 0 ? (
                        <p className="text-xs text-ink-muted">Not stocked here.</p>
                      ) : (
                        <ul className="space-y-1.5 text-xs">
                          {list.map((entry) => (
                            <li
                              key={`${shop.id}-${title}-${entry.name}`}
                              className="flex items-start justify-between gap-2"
                            >
                              <span className="min-w-0 text-ink">
                                <span className="font-medium">{entry.name}</span>
                                {entry.note && (
                                  <span className="block text-[11px] text-ink-muted">
                                    {entry.note}
                                  </span>
                                )}
                              </span>
                              <span className="shrink-0 font-mono font-semibold text-gold">
                                {entry.cost.toLocaleString('en-US')}G
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </article>
            ))
          )}
        </div>
      )}
    </div>
  );
}
