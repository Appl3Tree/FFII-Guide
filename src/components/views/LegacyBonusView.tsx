import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Compass,
  Flame,
  Info,
  KeyRound,
  Package,
  Search,
  ShieldAlert,
  Sparkles,
  Swords,
} from 'lucide-react';
import {
  ALL_LEGACY_BOSS_IDS,
  ARCANE_BOSSES,
  ARCANE_ENTRANCES,
  ARCANE_KEYWORD_CATEGORIES,
  ARCANE_KEYWORDS,
  ARCANE_LABYRINTH_RULES,
  ARCANE_ZERO_ENCOUNTER_PAIRS,
  LEGACY_EDITION_MATRIX,
  LEGACY_ULTIMATE_GEAR,
  SOUL_OF_REBIRTH_AREAS,
  SOUL_OF_REBIRTH_BOSSES,
  SOUL_OF_REBIRTH_HEROES,
  SOUL_OF_REBIRTH_RULES,
} from '../../data/legacyBonusModes';
import {
  ALLOWED_LEGACY_BOSS_IDS,
  LEGACY_BONUS_STORAGE_KEY,
  loadLegacyBonusChecked,
  sanitizeLegacyChecked,
  saveLegacyBonusChecked,
} from '../../lib/legacyBonusStorage';
import type { ArcaneKeywordCategory, LegacyUltimateGear } from '../../types/guide';
import { CheckBoxRow } from '../ui/CheckBoxRow';
import { RecoveryBadge } from '../ui/RecoveryBadge';
import { SpoilerText } from '../ui/SpoilerText';

interface LegacyBonusViewProps {
  spoilerSafe: boolean;
  highlightId?: string | null;
  highlightNonce?: number;
}

type LegacySubTab = 'soul-of-rebirth' | 'arcane-labyrinth' | 'ultimate-gear';
type GearModeFilter = 'All' | LegacyUltimateGear['mode'];

export function LegacyBonusView({
  spoilerSafe,
  highlightId,
  highlightNonce = 0,
}: LegacyBonusViewProps) {
  const [subTab, setSubTab] = useState<LegacySubTab>('soul-of-rebirth');
  const [selectedAreaId, setSelectedAreaId] = useState<string>(
    SOUL_OF_REBIRTH_AREAS[0]?.id ?? 'sor-unknown-cave',
  );
  const [selectedCategory, setSelectedCategory] = useState<'All' | ArcaneKeywordCategory>('All');
  const [keywordKindFilter, setKeywordKindFilter] = useState<
    'All' | 'Main Story' | 'Labyrinth Exclusive'
  >('All');
  const [keywordQuery, setKeywordQuery] = useState('');
  const [keywordsOpen, setKeywordsOpen] = useState(false);
  const [gearMode, setGearMode] = useState<GearModeFilter>('All');
  const [gearQuery, setGearQuery] = useState('');

  const [legacyChecked, setLegacyChecked] = useState<Record<string, boolean>>(() =>
    loadLegacyBonusChecked(),
  );
  const legacyCheckedRef = useRef<Record<string, boolean>>(legacyChecked);
  legacyCheckedRef.current = legacyChecked;

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      try {
        if (event.storageArea && event.storageArea !== window.localStorage) {
          return;
        }
      } catch {
        return;
      }
      if (event.key === LEGACY_BONUS_STORAGE_KEY || event.key === null) {
        const reloaded = loadLegacyBonusChecked();
        legacyCheckedRef.current = reloaded;
        setLegacyChecked(reloaded);
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const toggleLegacyBoss = (id: string) => {
    if (!ALLOWED_LEGACY_BOSS_IDS.has(id)) return;
    const next = sanitizeLegacyChecked(legacyCheckedRef.current);
    if (next[id]) {
      delete next[id];
    } else {
      next[id] = true;
    }
    legacyCheckedRef.current = next;
    setLegacyChecked(next);
    saveLegacyBonusChecked(next);
  };

  const resetLegacyTracker = () => {
    const empty = sanitizeLegacyChecked({});
    legacyCheckedRef.current = empty;
    setLegacyChecked(empty);
    saveLegacyBonusChecked(empty);
  };

  useEffect(() => {
    if (!highlightId) return;

    const matchedArea = SOUL_OF_REBIRTH_AREAS.find((a) => a.id === highlightId);
    if (
      highlightId === 'soul-of-rebirth' ||
      matchedArea ||
      highlightId.startsWith('sor-boss-') ||
      highlightId.startsWith('sor-hero-')
    ) {
      setSubTab('soul-of-rebirth');
      if (matchedArea) setSelectedAreaId(matchedArea.id);
    } else if (
      highlightId === 'arcane-labyrinth' ||
      highlightId.startsWith('arcane-boss-') ||
      highlightId.startsWith('arcane-kw-') ||
      highlightId.startsWith('arcane-')
    ) {
      setSubTab('arcane-labyrinth');
      if (highlightId.startsWith('arcane-kw-')) {
        setSelectedCategory('All');
        setKeywordKindFilter('All');
        setKeywordQuery('');
        setKeywordsOpen(true);
      }
    } else if (highlightId === 'ultimate-gear' || highlightId.startsWith('legacy-gear-')) {
      setSubTab('ultimate-gear');
      setGearMode('All');
      setGearQuery('');
    }

    const isSectionContainer =
      highlightId === 'soul-of-rebirth' ||
      highlightId === 'arcane-labyrinth' ||
      highlightId === 'ultimate-gear' ||
      Boolean(matchedArea);

    const timerId = window.setTimeout(() => {
      const target = document.getElementById(highlightId);
      if (target) {
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({
          behavior: reduced ? 'auto' : 'smooth',
          block: isSectionContainer ? 'start' : 'center',
        });
      }
    }, 60);
    return () => window.clearTimeout(timerId);
  }, [highlightId, highlightNonce]);

  const activeArea = useMemo(
    () =>
      SOUL_OF_REBIRTH_AREAS.find((a) => a.id === selectedAreaId) ?? SOUL_OF_REBIRTH_AREAS[0],
    [selectedAreaId],
  );

  const sorDone = useMemo(
    () => SOUL_OF_REBIRTH_BOSSES.filter((b) => Boolean(legacyChecked[b.id])).length,
    [legacyChecked],
  );
  const arcaneDone = useMemo(
    () => ARCANE_BOSSES.filter((b) => Boolean(legacyChecked[b.id])).length,
    [legacyChecked],
  );
  const totalLegacyDone = sorDone + arcaneDone;

  const filteredKeywords = useMemo(() => {
    const q = keywordQuery.trim().toLowerCase();
    return ARCANE_KEYWORDS.filter((kw) => {
      if (selectedCategory !== 'All' && kw.category !== selectedCategory) return false;
      if (keywordKindFilter !== 'All' && kw.kind !== keywordKindFilter) return false;
      if (!q) return true;
      return `${kw.number} ${kw.term} ${kw.kind} ${kw.category} ${kw.howObtained} ${kw.floorObjective} ${kw.floorReward} ${kw.warning ?? ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [selectedCategory, keywordKindFilter, keywordQuery]);

  const effectiveKeywordsOpen =
    keywordsOpen ||
    Boolean(keywordQuery.trim()) ||
    selectedCategory !== 'All' ||
    keywordKindFilter !== 'All';

  const filteredGear = useMemo(() => {
    const q = gearQuery.trim().toLowerCase();
    return LEGACY_ULTIMATE_GEAR.filter((item) => {
      if (gearMode !== 'All' && item.mode !== gearMode) return false;
      if (!q) return true;
      const charText = spoilerSafe
        ? item.characterSafe
        : `${item.characterSafe} ${item.characterSpoiler ?? ''}`;
      const obtainText = spoilerSafe
        ? item.howToObtainSafe
        : `${item.howToObtainSafe} ${item.howToObtainSpoiler ?? ''}`;
      return `${item.name} ${charText} ${item.mode} ${item.slotAndType} ${item.statsAndBonuses} ${obtainText} ${item.bestKeywords ?? ''} ${item.caveat ?? ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [gearMode, gearQuery, spoilerSafe]);

  return (
    <div className="space-y-6">
      {/* Fenced Legacy Edition Banner */}
      <section className="ff2-window ff2-window-hero overflow-hidden">
        <div className="ff2-window-header flex flex-wrap items-start justify-between gap-4 px-5 py-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <RecoveryBadge status="gba-psp-bonus" />
              <span className="rounded border border-amber-300/50 bg-amber-400/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-200">
                NOT in Pixel Remaster · Optional Reference
              </span>
            </div>
            <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
              Legacy Edition Bonus Modes (GBA &amp; PSP)
            </h1>
            <p className="max-w-3xl text-xs leading-relaxed text-amber-50/90 sm:text-sm">
              Complete guide for <strong>Soul of Rebirth</strong> (GBA Dawn of Souls, PSP 20th Anniversary, and delisted iOS/Android) and the <strong>Arcane Labyrinth &amp; Arcane Sanctuary</strong> (PSP 20th Anniversary and delisted iOS/Android). Playing Pixel Remaster? You can safely skip this entire page.
            </p>
          </div>

          <div className="flex flex-col items-start gap-1.5 sm:items-end">
            <span className="font-mono text-xs font-bold text-amber-200">
              Local Bonus Tracker: {totalLegacyDone} / {ALL_LEGACY_BOSS_IDS.length} Bosses
            </span>
            <span className="text-[11px] text-amber-100/90">
              Saved on this device only · Separate from your 293 Pixel Remaster save
            </span>
            {totalLegacyDone > 0 && (
              <button
                type="button"
                onClick={resetLegacyTracker}
                className="ff2-rail-btn mt-0.5 text-[11px]"
              >
                Reset Local Bonus Checks
              </button>
            )}
          </div>
        </div>

        {/* Edition Availability Fence Table */}
        <div className="space-y-4 p-4 sm:p-5">
          <div className="ff2-panel-muted flex items-start gap-2.5 rounded-lg border ff2-divider p-3 text-xs text-ink-secondary">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
            <p className="leading-relaxed">
              <strong className="text-ink">Zero impact on Pixel Remaster 100%:</strong> Neither <em>Soul of Rebirth</em> nor <em>Arcane Labyrinth</em> exists in <em>Final Fantasy II Pixel Remaster</em>, Famicom/NES, WonderSwan Color, or PS1 <em>Origins</em>. Checking bosses below never touches your 293 Pixel Remaster checklist or cloud save.
            </p>
          </div>

          <div className="w-full overflow-x-auto rounded-lg border ff2-divider">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead>
                <tr className="ff2-panel-muted border-b ff2-divider font-mono text-[11px] text-ink">
                  <th scope="col" className="px-3 py-2 font-bold">Edition</th>
                  <th scope="col" className="px-3 py-2 font-bold">Soul of Rebirth</th>
                  <th scope="col" className="px-3 py-2 font-bold">Arcane Labyrinth</th>
                  <th scope="col" className="px-3 py-2 font-bold">Key Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y ff2-divider">
                {LEGACY_EDITION_MATRIX.map((row) => (
                  <tr key={row.edition}>
                    <th scope="row" className="px-3 py-2 font-semibold text-ink">
                      {row.edition}
                    </th>
                    <td className="px-3 py-2 font-mono text-[11px] font-semibold">
                      <span
                        className={
                          row.soulOfRebirth
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-ink-muted'
                        }
                      >
                        {row.soulOfRebirth ? 'Included' : 'Not Included'}
                      </span>
                    </td>
                    <td className="px-3 py-2 font-mono text-[11px] font-semibold">
                      <span
                        className={
                          row.arcaneLabyrinth
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-ink-muted'
                        }
                      >
                        {row.arcaneLabyrinth ? 'Included' : 'Not Included'}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-ink-secondary">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 3 Calm Sub-Tabs */}
          <div
            className="flex flex-wrap items-center gap-2 border-t ff2-divider pt-3"
            role="group"
            aria-label="Legacy bonus mode sections"
          >
            <button
              type="button"
              aria-pressed={subTab === 'soul-of-rebirth'}
              onClick={() => setSubTab('soul-of-rebirth')}
              className={`ff2-btn px-3 py-1.5 text-xs ${
                subTab === 'soul-of-rebirth' ? 'ff2-btn-garnet' : ''
              }`}
            >
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Soul of Rebirth (4 Areas · {sorDone}/10 Bosses)</span>
            </button>
            <button
              type="button"
              aria-pressed={subTab === 'arcane-labyrinth'}
              onClick={() => setSubTab('arcane-labyrinth')}
              className={`ff2-btn px-3 py-1.5 text-xs ${
                subTab === 'arcane-labyrinth' ? 'ff2-btn-garnet' : ''
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Arcane Labyrinth &amp; Sanctuary ({arcaneDone}/2 Bosses · 45 Words)</span>
            </button>
            <button
              type="button"
              aria-pressed={subTab === 'ultimate-gear'}
              onClick={() => setSubTab('ultimate-gear')}
              className={`ff2-btn px-3 py-1.5 text-xs ${
                subTab === 'ultimate-gear' ? 'ff2-btn-garnet' : ''
              }`}
            >
              <Package className="h-3.5 w-3.5" aria-hidden="true" />
              <span>13 Ultimate Weapons &amp; 2 Spell Tomes</span>
            </button>
          </div>
        </div>
      </section>

      {/* SUB-TAB 1: SOUL OF REBIRTH */}
      {subTab === 'soul-of-rebirth' && activeArea && (
        <div id="soul-of-rebirth" className="space-y-6 scroll-mt-24">
          {/* Core Rules & Main-Game Carry-Over */}
          <section className="ff2-window overflow-hidden" aria-label="Soul of Rebirth rules">
            <div className="ff2-window-header flex items-center gap-2 px-5 py-3">
              <Compass className="h-4 w-4 text-amber-300" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-white">
                Soul of Rebirth Rules &amp; Main-Game Carry-Over
              </h2>
            </div>
            <div className="grid gap-3 p-4 md:grid-cols-2 sm:p-5">
              {SOUL_OF_REBIRTH_RULES.map((rule) => (
                <article key={rule.id} className="ff2-panel space-y-1.5 p-3.5 text-xs">
                  <h3 className="font-display text-sm font-bold text-ink">{rule.title}</h3>
                  <p className="leading-relaxed text-ink-secondary">
                    <SpoilerText
                      safeText={rule.detail}
                      spoilerText={rule.spoilerDetail}
                      spoilerSafe={spoilerSafe}
                    />
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* 4 Returning Party Members Prep */}
          <section className="ff2-window overflow-hidden" aria-label="Soul of Rebirth party preparation">
            <div className="ff2-window-header flex flex-wrap items-center justify-between gap-2 px-5 py-3">
              <h2 className="font-display text-base font-bold text-white">
                Your 4 Bonus-Mode Party Members &amp; Main-Game Prep
              </h2>
              <span className="font-mono text-[11px] text-amber-200">
                {spoilerSafe ? 'Spoiler-Safe Mode hides story identities' : 'Full spoiler identities shown'}
              </span>
            </div>
            <div className="grid gap-3 p-4 md:grid-cols-2 sm:p-5">
              {SOUL_OF_REBIRTH_HEROES.map((hero) => (
                <article
                  key={hero.id}
                  id={hero.id}
                  className={`ff2-panel space-y-1.5 p-3.5 text-xs scroll-mt-24 ${
                    highlightId === hero.id ? 'ff2-target-highlight' : ''
                  }`}
                >
                  <h3 className="font-display text-sm font-bold text-ink">
                    <SpoilerText
                      safeText={hero.safeName}
                      spoilerText={hero.spoilerName}
                      spoilerSafe={spoilerSafe}
                    />
                  </h3>
                  <p className="text-ink-secondary">
                    <strong className="text-ink">Joins:</strong>{' '}
                    <SpoilerText
                      safeText={hero.joinPointSafe}
                      spoilerText={hero.joinPointSpoiler}
                      spoilerSafe={spoilerSafe}
                    />
                  </p>
                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-ink">Carry-Over:</strong>{' '}
                    <SpoilerText
                      safeText={hero.carryOverRuleSafe}
                      spoilerText={hero.carryOverRuleSpoiler}
                      spoilerSafe={spoilerSafe}
                    />
                  </p>
                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-gold">Best Prep:</strong>{' '}
                    <SpoilerText
                      safeText={hero.recommendedPrepSafe}
                      spoilerText={hero.recommendedPrepSpoiler}
                      spoilerSafe={spoilerSafe}
                    />
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* 4-Area Selector */}
          <section className="ff2-window space-y-4 p-4 sm:p-5" aria-label="Choose a Soul of Rebirth area">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-ink">
                Area-by-Area Walkthrough (Unknown Cave → Machanon → Seal → Palace)
              </h2>
              <span className="font-mono text-xs text-ink-muted">
                Teleport cannot exit dungeons — walk back to Machanon
              </span>
            </div>

            <div
              className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4"
              role="group"
              aria-label="Soul of Rebirth areas"
            >
              {SOUL_OF_REBIRTH_AREAS.map((area) => {
                const isSelected = area.id === activeArea.id;
                return (
                  <button
                    key={area.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedAreaId(area.id)}
                    className={`flex flex-col items-start gap-1 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                      isSelected ? 'ff2-btn-garnet' : 'ff2-panel hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    <span className="font-display text-sm font-bold">{area.name}</span>
                    <span className="font-mono text-[11px] opacity-85">{area.floors}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Active Area Details */}
          <section
            id={activeArea.id}
            className={`ff2-window overflow-hidden scroll-mt-24 ${
              highlightId === activeArea.id ? 'ff2-target-highlight' : ''
            }`}
          >
            <div className="ff2-window-header flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
              <div>
                <h2 className="font-display text-lg font-bold text-white">{activeArea.name}</h2>
                <p className="text-xs text-amber-100">
                  <SpoilerText
                    safeText={activeArea.trueNameNote}
                    spoilerText={activeArea.spoilerTrueNameNote}
                    spoilerSafe={spoilerSafe}
                  />
                </p>
              </div>
              <span className="rounded bg-white/15 px-2.5 py-1 font-mono text-xs font-semibold text-amber-200">
                {activeArea.floors}
              </span>
            </div>

            <div className="space-y-4 p-4 sm:p-5 text-xs">
              <p className="leading-relaxed text-ink-secondary">
                <SpoilerText
                  safeText={activeArea.summarySafe}
                  spoilerText={activeArea.summarySpoiler}
                  spoilerSafe={spoilerSafe}
                />
              </p>

              <div className="space-y-2">
                <h3 className="font-display text-sm font-bold text-ink">
                  Floor Route, Chests &amp; Key Stops
                </h3>
                <ul className="space-y-1.5 text-ink-secondary">
                  {activeArea.routeAndChests.map((line) => (
                    <li
                      key={line}
                      className="ff2-panel-muted rounded border ff2-divider px-3 py-2 leading-relaxed"
                    >
                      {line}
                    </li>
                  ))}
                </ul>
              </div>

              {activeArea.shopsSummary && activeArea.shopsSummary.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Town Shops &amp; Stock
                  </h3>
                  <div className="grid gap-2.5 md:grid-cols-2">
                    {activeArea.shopsSummary.map((s) => (
                      <div key={s.shop} className="ff2-panel space-y-1 p-3">
                        <p className="font-display text-xs font-bold text-gold">{s.shop}</p>
                        <p className="leading-relaxed text-ink-secondary">{s.inventory}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeArea.gotchas.length > 0 && (
                <div className="ff2-gate-pending space-y-1.5 rounded-lg p-3.5">
                  <p className="flex items-center gap-1.5 font-bold text-ink">
                    <AlertTriangle
                      className="h-4 w-4 shrink-0 text-amber-800 dark:text-amber-300"
                      aria-hidden="true"
                    />
                    <span>Important Tips &amp; Missables Here</span>
                  </p>
                  <ul className="list-disc space-y-1 pl-5 text-ink-secondary">
                    {activeArea.gotchas.map((g) => (
                      <li key={g} className="leading-relaxed">
                        {g}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>

          {/* All 10 Soul of Rebirth Bosses */}
          <section className="ff2-window overflow-hidden" aria-label="All 10 Soul of Rebirth bosses">
            <div className="ff2-window-header flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Swords className="h-4 w-4 text-amber-300" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  All 10 Soul of Rebirth Bosses &amp; Guardians
                </h2>
              </div>
              <span className="font-mono text-xs text-amber-200">
                {sorDone} / {SOUL_OF_REBIRTH_BOSSES.length} checked locally
              </span>
            </div>

            <div className="grid gap-3 p-4 lg:grid-cols-2 sm:p-5">
              {SOUL_OF_REBIRTH_BOSSES.map((boss) => (
                <article
                  key={boss.id}
                  id={boss.id}
                  className={`ff2-panel flex flex-col gap-2.5 p-4 scroll-mt-24 ${
                    highlightId === boss.id ? 'ff2-target-highlight' : ''
                  }`}
                >
                  <CheckBoxRow
                    id={`chk-${boss.id}`}
                    checked={Boolean(legacyChecked[boss.id])}
                    onToggle={() => toggleLegacyBoss(boss.id)}
                    label={
                      <SpoilerText
                        safeText={`#${boss.bestiaryNo} ${boss.name}`}
                        spoilerText={
                          boss.spoilerName ? `#${boss.bestiaryNo} ${boss.spoilerName}` : undefined
                        }
                        spoilerSafe={spoilerSafe}
                      />
                    }
                    badge={
                      <span className="inline-flex flex-wrap items-center gap-1.5">
                        <span className="ff2-pill recovery-bonus">HP {boss.hp}</span>
                        <span className="rounded bg-rose-950/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-muted dark:bg-white/10">
                          {boss.areaAndFloor}
                        </span>
                        {boss.oneTimeFight && (
                          <span className="ff2-pill recovery-missable">One-Time Boss</span>
                        )}
                      </span>
                    }
                  />

                  <div className="space-y-1.5 pl-1 text-xs leading-relaxed text-ink-secondary">
                    <p>
                      <strong className="text-ink">Stats:</strong> {boss.statsSummary}
                    </p>
                    <p>
                      <strong className="text-ink">Affinities:</strong> {boss.affinities}
                    </p>
                    <p>
                      <strong className="text-ink">Attacks:</strong> {boss.signatureMoves}
                    </p>
                    <p>
                      <strong className="text-ink">How to Win:</strong>{' '}
                      <SpoilerText
                        safeText={boss.strategySafe}
                        spoilerText={boss.strategySpoiler}
                        spoilerSafe={spoilerSafe}
                      />
                    </p>
                    <p className="rounded border ff2-divider bg-[var(--bg-panel-muted)] px-2.5 py-1.5">
                      <strong className="text-gold">Reward / Drops:</strong> {boss.rewardOrDrop}
                    </p>
                    {boss.sourceCaveat && (
                      <p className="text-[11px] italic text-ink-muted">{boss.sourceCaveat}</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* SUB-TAB 2: ARCANE LABYRINTH & ARCANE SANCTUARY */}
      {subTab === 'arcane-labyrinth' && (
        <div id="arcane-labyrinth" className="space-y-6 scroll-mt-24">
          {/* 3 Entrances + Sanctuary */}
          <section className="ff2-window overflow-hidden" aria-label="Arcane Labyrinth entrances and rules">
            <div className="ff2-window-header flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-amber-300" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  Arcane Labyrinth &amp; Sanctuary — 3 Quarters, Scaling &amp; Rules
                </h2>
              </div>
              <span className="ff2-pill recovery-bonus">
                PSP &amp; Delisted iOS / Android Only (NOT GBA)
              </span>
            </div>

            <div className="space-y-4 p-4 sm:p-5">
              <div className="w-full overflow-x-auto rounded-lg border ff2-divider">
                <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="ff2-panel-muted border-b ff2-divider font-mono text-[11px] text-ink">
                      <th scope="col" className="px-3 py-2 font-bold">Location</th>
                      <th scope="col" className="px-3 py-2 font-bold">World Map</th>
                      <th scope="col" className="px-3 py-2 font-bold">Floors &amp; Seals</th>
                      <th scope="col" className="px-3 py-2 font-bold">Boss (≤6 Story Words)</th>
                      <th scope="col" className="px-3 py-2 font-bold">Boss (7–12)</th>
                      <th scope="col" className="px-3 py-2 font-bold">Boss (13–15)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y ff2-divider">
                    {ARCANE_ENTRANCES.map((loc) => (
                      <tr
                        key={loc.id}
                        id={loc.id}
                        className={`scroll-mt-24 ${
                          highlightId === loc.id ? 'ff2-target-highlight' : ''
                        }`}
                      >
                        <th scope="row" className="px-3 py-2 font-semibold text-ink">
                          {loc.name}
                        </th>
                        <td className="px-3 py-2 text-ink-secondary">{loc.worldLocation}</td>
                        <td className="px-3 py-2 font-mono text-[11px] text-gold">
                          {loc.floorsAndSeals}
                        </td>
                        <td className="px-3 py-2 text-ink-secondary">{loc.bossTierEarly}</td>
                        <td className="px-3 py-2 text-ink-secondary">{loc.bossTierMid}</td>
                        <td className="px-3 py-2 text-ink-secondary">{loc.bossTierLate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mechanics Rules */}
              <div className="grid gap-3 md:grid-cols-2">
                {ARCANE_LABYRINTH_RULES.map((rule) => (
                  <article key={rule.id} className="ff2-panel space-y-1.5 p-3.5 text-xs">
                    <h3 className="font-display text-sm font-bold text-ink">{rule.title}</h3>
                    <p className="leading-relaxed text-ink-secondary">
                      <SpoilerText
                        safeText={rule.detail}
                        spoilerText={rule.spoilerDetail}
                        spoilerSafe={spoilerSafe}
                      />
                    </p>
                  </article>
                ))}
              </div>

              {/* 5 Zero-Encounter Pairs */}
              <div className="ff2-panel space-y-2 p-4 text-xs">
                <h3 className="font-display text-sm font-bold text-ink">
                  5 Special Zero-Encounter Key Term Pairs (Works in Either Order!)
                </h3>
                <p className="text-ink-secondary">
                  Using either term right after its partner grants <strong>Good treasure chests</strong> and <strong>0% random encounters</strong> on the second floor:
                </p>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {ARCANE_ZERO_ENCOUNTER_PAIRS.map((item) => (
                    <div
                      key={item.pair}
                      className="ff2-panel-muted rounded border ff2-divider px-3 py-2"
                    >
                      <p className="font-mono font-bold text-gold">{item.pair}</p>
                      <p className="mt-0.5 text-[11px] text-ink-secondary">{item.effect}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Arcane Sanctuary Bosses: Phrekyos (#170) & Deumion */}
          <section className="ff2-window overflow-hidden" aria-label="Arcane Sanctuary bosses">
            <div className="ff2-window-header flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-amber-300" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  Arcane Sanctuary Bosses: Phrekyos (#170) &amp; Deumion
                </h2>
              </div>
              <span className="font-mono text-xs text-amber-200">
                Both are 100% immune to Blood Sword drain!
              </span>
            </div>

            <div className="grid gap-4 p-4 lg:grid-cols-2 sm:p-5">
              {ARCANE_BOSSES.map((boss) => (
                <article
                  key={boss.id}
                  id={boss.id}
                  className={`ff2-panel flex flex-col gap-2.5 p-4 scroll-mt-24 ${
                    highlightId === boss.id ? 'ff2-target-highlight' : ''
                  }`}
                >
                  <CheckBoxRow
                    id={`chk-${boss.id}`}
                    checked={Boolean(legacyChecked[boss.id])}
                    onToggle={() => toggleLegacyBoss(boss.id)}
                    label={boss.name}
                    badge={
                      <span className="ff2-pill recovery-bonus">{boss.bestiaryLabel}</span>
                    }
                  />

                  <div className="space-y-1.5 pl-1 text-xs leading-relaxed text-ink-secondary">
                    <p>
                      <strong className="text-ink">When Fought:</strong> {boss.whenFought}
                    </p>
                    <p>
                      <strong className="text-ink">Stats:</strong> {boss.hpAndStats}
                    </p>
                    <p>
                      <strong className="text-ink">Affinities &amp; Immunities:</strong>{' '}
                      {boss.affinitiesAndImmunities}
                    </p>
                    <div className="space-y-1 pt-0.5">
                      <p className="font-semibold text-ink">Scaling / Attack Pattern:</p>
                      <ul className="list-disc space-y-0.5 pl-4">
                        {boss.scalingOrMoves.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    </div>
                    <p>
                      <strong className="text-ink">How to Win:</strong> {boss.strategy}
                    </p>
                    <p className="rounded border ff2-divider bg-[var(--bg-panel-muted)] px-2.5 py-1.5">
                      <strong className="text-gold">Reward Rule:</strong> {boss.rewardRule}
                    </p>
                    {boss.sourceCaveat && (
                      <p className="text-[11px] italic text-ink-muted">{boss.sourceCaveat}</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* All 45 Arcane Labyrinth Key Terms & Floor Puzzles */}
          <section className="ff2-window overflow-hidden" aria-label="All 45 Arcane Labyrinth Key Terms">
            <div className="ff2-window-header flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
              <div>
                <h2 className="font-display text-base font-bold text-white">
                  All 45 Arcane Labyrinth Key Terms (15 Story + 30 Exclusive)
                </h2>
                <p className="text-xs text-amber-100">
                  Once you learn a floor&apos;s Key Term, its puzzle is optional on future visits.
                </p>
              </div>
              <button
                type="button"
                aria-expanded={effectiveKeywordsOpen}
                aria-controls={effectiveKeywordsOpen ? 'arcane-keywords-panel' : undefined}
                onClick={() => {
                  if (effectiveKeywordsOpen) {
                    setKeywordsOpen(false);
                    setSelectedCategory('All');
                    setKeywordKindFilter('All');
                    setKeywordQuery('');
                  } else {
                    setKeywordsOpen(true);
                  }
                }}
                className="ff2-rail-btn text-xs"
              >
                {effectiveKeywordsOpen ? 'Hide 45 Key Term Floors ▲' : 'Show All 45 Key Term Floors ▼'}
              </button>
            </div>

            <div className="space-y-4 p-4 sm:p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={keywordQuery}
                    onChange={(e) => {
                      setKeywordQuery(e.target.value);
                      if (e.target.value.trim()) setKeywordsOpen(true);
                    }}
                    placeholder="Filter 45 Key Term floors by word, puzzle, item needed, or reward (e.g. Oasis, Toad Tome, Guardian)..."
                    aria-label="Filter 45 Arcane Labyrinth Key Term floors"
                    className="ff2-input w-full py-1.5 pl-8 pr-3 text-xs"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={selectedCategory}
                    onChange={(e) => {
                      const next = e.target.value as 'All' | ArcaneKeywordCategory;
                      setSelectedCategory(next);
                      if (next !== 'All') setKeywordsOpen(true);
                    }}
                    aria-label="Filter Key Terms by category"
                    className="ff2-select px-3 py-1.5 text-xs"
                  >
                    <option value="All">All 5 Categories (45)</option>
                    {ARCANE_KEYWORD_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <select
                    value={keywordKindFilter}
                    onChange={(e) => {
                      const next = e.target.value as
                        | 'All'
                        | 'Main Story'
                        | 'Labyrinth Exclusive';
                      setKeywordKindFilter(next);
                      if (next !== 'All') setKeywordsOpen(true);
                    }}
                    aria-label="Filter Key Terms by origin"
                    className="ff2-select px-3 py-1.5 text-xs"
                  >
                    <option value="All">Story + Labyrinth (45)</option>
                    <option value="Main Story">Main Story Roots (15)</option>
                    <option value="Labyrinth Exclusive">Labyrinth Exclusive (30)</option>
                  </select>
                </div>
              </div>

              {effectiveKeywordsOpen ? (
                <div id="arcane-keywords-panel">
                  {filteredKeywords.length === 0 ? (
                    <p className="py-4 text-center text-xs text-ink-muted">
                      No Key Term floors matched that filter. Clear the search box or reset the dropdowns.
                    </p>
                  ) : (
                    <div className="grid gap-2.5 md:grid-cols-2">
                      {filteredKeywords.map((kw) => (
                        <article
                          key={kw.id}
                          id={kw.id}
                          className={`ff2-panel space-y-1.5 p-3.5 text-xs scroll-mt-24 ${
                            highlightId === kw.id ? 'ff2-target-highlight' : ''
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-display text-sm font-bold text-ink">
                              #{kw.number} {kw.term}
                            </h3>
                            <span className="inline-flex flex-wrap items-center gap-1">
                              <span className="rounded bg-rose-950/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-muted dark:bg-white/10">
                                {kw.kind}
                              </span>
                              <span className="font-mono text-[10px] font-semibold text-gold">
                                {kw.category}
                              </span>
                            </span>
                          </div>
                          <p className="text-[11px] text-ink-muted">
                            <strong className="text-ink">Learned From:</strong> {kw.howObtained}
                          </p>
                          <p className="leading-relaxed text-ink-secondary">
                            <strong className="text-ink">Floor Objective:</strong>{' '}
                            {kw.floorObjective}
                          </p>
                          <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                            Reward: {kw.floorReward}
                          </p>
                          {kw.warning && (
                            <p className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[11px] text-ink">
                              <strong>Watch Out:</strong> {kw.warning}
                            </p>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-ink-muted">
                  Click <strong>Show All 45 Key Term Floors</strong> or type a keyword above to look up floor puzzles, unlock chains, and traps while exploring.
                </p>
              )}
            </div>
          </section>
        </div>
      )}

      {/* SUB-TAB 3: 13 ULTIMATE WEAPONS & 2 SPELL TOMES */}
      {subTab === 'ultimate-gear' && (
        <section id="ultimate-gear" className="ff2-window overflow-hidden scroll-mt-24">
          <div className="ff2-window-header flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-300" aria-hidden="true" />
              <div>
                <h2 className="font-display text-base font-bold text-white">
                  All 13 Ultimate Weapons &amp; 2 Arcane Spell Tomes ({filteredGear.length} Shown)
                </h2>
                <p className="text-xs text-amber-100">
                  4 Soul of Rebirth ultimates + 9 Arcane Sanctuary weapons (with best keyword routes) + Destroy / Revive Tomes.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4 p-4 sm:p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={gearQuery}
                  onChange={(e) => setGearQuery(e.target.value)}
                  placeholder="Filter by weapon, character, keyword route, or spell (e.g. Ragnarok, Wild Rose, Bracers, Destroy Tome)..."
                  aria-label="Filter legacy ultimate weapons and spell tomes"
                  className="ff2-input w-full py-1.5 pl-8 pr-3 text-xs"
                />
              </div>

              <select
                value={gearMode}
                onChange={(e) => setGearMode(e.target.value as GearModeFilter)}
                aria-label="Filter legacy ultimate gear by source mode"
                className="ff2-select px-3 py-1.5 text-xs"
              >
                <option value="All">All Bonus Modes (15)</option>
                <option value="Soul of Rebirth">Soul of Rebirth (4)</option>
                <option value="Arcane Sanctuary">Arcane Sanctuary Weapons (9)</option>
                <option value="Arcane Sanctuary Spell Tome">Arcane Sanctuary Tomes (2)</option>
              </select>
            </div>

            {filteredGear.length === 0 ? (
              <p className="py-6 text-center text-xs text-ink-muted">
                No ultimate gear matched that filter. Reset the dropdown or clear the search box.
              </p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {filteredGear.map((item) => (
                  <article
                    key={item.id}
                    id={item.id}
                    className={`ff2-panel space-y-1.5 p-3.5 text-xs scroll-mt-24 ${
                      highlightId === item.id ? 'ff2-target-highlight' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-ink">{item.name}</h3>
                      <span className="inline-flex flex-wrap items-center gap-1">
                        <span className="rounded bg-rose-950/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-muted dark:bg-white/10">
                          {item.slotAndType}
                        </span>
                        <span className="font-mono text-[10px] font-semibold text-gold">
                          {item.mode}
                        </span>
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-ink-muted">
                      <SpoilerText
                        safeText={item.characterSafe}
                        spoilerText={item.characterSpoiler}
                        spoilerSafe={spoilerSafe}
                      />{' '}
                      · {item.editionAvailability}
                    </p>
                    <p className="leading-relaxed text-ink-secondary">
                      <strong className="text-ink">Stats &amp; Effect:</strong>{' '}
                      {item.statsAndBonuses}
                    </p>
                    <p className="leading-relaxed text-ink-secondary">
                      <strong className="text-ink">How to Obtain:</strong>{' '}
                      <SpoilerText
                        safeText={item.howToObtainSafe}
                        spoilerText={item.howToObtainSpoiler}
                        spoilerSafe={spoilerSafe}
                      />
                    </p>
                    {item.bestKeywords && (
                      <p className="rounded border ff2-divider bg-[var(--bg-panel-muted)] px-2.5 py-1.5 leading-relaxed text-ink-secondary">
                        <strong className="text-gold">Best Keywords:</strong> {item.bestKeywords}
                      </p>
                    )}
                    {item.caveat && (
                      <p className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[11px] text-ink">
                        <strong>Note:</strong> {item.caveat}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
