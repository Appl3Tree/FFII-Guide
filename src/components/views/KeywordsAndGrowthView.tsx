import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calculator,
  KeyRound,
  Shield,
  Sparkles,
  Swords,
  TrendingUp,
  Users,
} from 'lucide-react';
import { BESTIARY_BY_NO } from '../../data/bestiary';
import {
  GROWTH_TIPS,
  GUEST_DOSSIERS,
  KEY_TERMS,
  MAGIC_INTERFERENCE_ARMOR,
  MAGIC_INTERFERENCE_WEAPONS,
  PR_DROP_SYSTEM_NOTE,
  PR_STAT_GROWTH_RULES,
  PR_ULTIMA_BREAKDOWN,
  RARE_DROP_FARMING_MATRIX,
  SKILL_MASTERY_FORMULA,
  SKILL_MASTERY_THRESHOLDS,
} from '../../data/chestsAndKeywords';
import { resolveSpoilerText } from '../../lib/spoiler';
import type {
  GrowthTipEntry,
  GuidePlatform,
  MagicInterferenceTier,
} from '../../types/guide';
import { CheckBoxRow } from '../ui/CheckBoxRow';
import { SpoilerText } from '../ui/SpoilerText';
import { KeywordChainSchematic } from '../ui/KeywordChainSchematic';
import { RecoveryBadge } from '../ui/RecoveryBadge';

type ReferenceTabId = 'guests' | 'mint' | 'growth' | 'ultima';

interface KeywordsAndGrowthViewProps {
  checked: Record<string, boolean>;
  spoilerSafe: boolean;
  platform: GuidePlatform;
  highlightId?: string | null;
  highlightNonce?: number;
  onToggleChecked: (id: string, value?: boolean) => void;
  onJumpToStep: (stepId: string) => void;
  onJumpToBestiary: (bestiaryNo: string) => void;
}

const REFERENCE_TABS: readonly {
  id: ReferenceTabId;
  label: string;
  icon: typeof Users;
}[] = [
  { id: 'guests', label: '6 Guest Guides', icon: Users },
  { id: 'mint', label: 'Magic Interference Table', icon: Shield },
  { id: 'growth', label: 'Stat Growth & Lv.1–16 XP', icon: TrendingUp },
  { id: 'ultima', label: 'Ultima & Rare Drop Farming', icon: Calculator },
];

const MINT_TIER_PILL: Record<MagicInterferenceTier, { label: string; className: string }> = {
  'caster-safe': { label: 'Caster Safe', className: 'recovery-revisitable' },
  light: { label: 'Light', className: 'phase-mysidia' },
  moderate: { label: 'Moderate', className: 'recovery-cyclone' },
  heavy: { label: 'Heavy Drag', className: 'phase-dreadnought' },
  crippling: { label: 'Crippling', className: 'recovery-missable' },
};

const GROWTH_CATEGORIES: readonly GrowthTipEntry['category'][] = [
  'Weapons & Shields',
  'Magic & Ultima',
  'Stats & Evasion',
  'Guest Characters',
];

function GrowthIcon({
  category,
  className,
}: {
  category: GrowthTipEntry['category'];
  className?: string;
}) {
  switch (category) {
    case 'Weapons & Shields':
      return <Swords className={className} aria-hidden="true" />;
    case 'Magic & Ultima':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'Stats & Evasion':
      return <Shield className={className} aria-hidden="true" />;
    case 'Guest Characters':
      return <Users className={className} aria-hidden="true" />;
  }
}

export function KeywordsAndGrowthView({
  checked,
  spoilerSafe,
  platform,
  highlightId,
  highlightNonce = 0,
  onToggleChecked,
  onJumpToStep,
  onJumpToBestiary,
}: KeywordsAndGrowthViewProps) {
  const [termFilter, setTermFilter] = useState<'all' | 'missable' | 'remaining'>('all');
  const [refTab, setRefTab] = useState<ReferenceTabId>('guests');
  const [mintFilter, setMintFilter] = useState<'all' | 'safe' | 'heavy'>('all');
  const [tipCategory, setTipCategory] = useState<'all' | GrowthTipEntry['category']>('all');
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const jumpTimerRef = useRef<number | null>(null);
  const refTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const orderedTerms = useMemo(
    () => [...KEY_TERMS].sort((a, b) => a.order - b.order),
    [],
  );

  useEffect(() => {
    return () => {
      if (jumpTimerRef.current !== null) {
        window.clearTimeout(jumpTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!highlightId) return;
    const matchedTerm = orderedTerms.find((t) => t.id === highlightId);
    const matchedTip = GROWTH_TIPS.find((g) => g.id === highlightId);
    const matchedGuest = GUEST_DOSSIERS.find((g) => g.id === highlightId);
    const matchedMint =
      highlightId === 'ref-magic-interference' ||
      MAGIC_INTERFERENCE_WEAPONS.some((r) => r.id === highlightId) ||
      MAGIC_INTERFERENCE_ARMOR.some((r) => r.id === highlightId);
    const matchedGrowth =
      highlightId === 'ref-stat-growth-xp' ||
      PR_STAT_GROWTH_RULES.some((r) => r.id === highlightId);
    const matchedUltima =
      highlightId === 'ref-ultima-farming' ||
      RARE_DROP_FARMING_MATRIX.some((r) => r.id === highlightId);

    if (
      !matchedTerm &&
      !matchedTip &&
      !matchedGuest &&
      !matchedMint &&
      !matchedGrowth &&
      !matchedUltima
    ) {
      return;
    }

    if (matchedTerm) {
      setTermFilter('all');
    }
    if (matchedTip) {
      setTipCategory('all');
    }
    if (matchedGuest) {
      setRefTab('guests');
    } else if (matchedMint) {
      setRefTab('mint');
      setMintFilter('all');
    } else if (matchedGrowth) {
      setRefTab('growth');
    } else if (matchedUltima) {
      setRefTab('ultima');
    }

    setFocusedId(highlightId);
    const timerId = window.setTimeout(() => {
      document.getElementById(highlightId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 50);
    return () => window.clearTimeout(timerId);
  }, [highlightId, highlightNonce, orderedTerms]);

  function handleRefTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % REFERENCE_TABS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + REFERENCE_TABS.length) % REFERENCE_TABS.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = REFERENCE_TABS.length - 1;
    }
    if (nextIdx === null) return;
    e.preventDefault();
    const target = REFERENCE_TABS[nextIdx];
    if (target) {
      setRefTab(target.id);
      refTabRefs.current[nextIdx]?.focus();
    }
  }

  const filteredArmorMInt = useMemo(() => {
    if (mintFilter === 'safe') {
      return MAGIC_INTERFERENCE_ARMOR.filter((r) => r.mIntPercent <= 5);
    }
    if (mintFilter === 'heavy') {
      return MAGIC_INTERFERENCE_ARMOR.filter((r) => r.mIntPercent >= 40);
    }
    return MAGIC_INTERFERENCE_ARMOR;
  }, [mintFilter]);

  const counts = useMemo(() => {
    const done = orderedTerms.filter((t) => Boolean(checked[t.id])).length;
    const missables = orderedTerms.filter((t) => t.missable);
    const missablesDone = missables.filter((t) => Boolean(checked[t.id])).length;
    return {
      done,
      total: orderedTerms.length,
      missablesDone,
      missablesTotal: missables.length,
    };
  }, [orderedTerms, checked]);

  const visibleTerms = useMemo(() => {
    return orderedTerms.filter((t) => {
      if (termFilter === 'missable' && !t.missable) return false;
      if (termFilter === 'remaining' && checked[t.id]) return false;
      return true;
    });
  }, [orderedTerms, termFilter, checked]);

  const visibleTips = useMemo(() => {
    if (tipCategory === 'all') return GROWTH_TIPS;
    return GROWTH_TIPS.filter((tip) => tip.category === tipCategory);
  }, [tipCategory]);

  function handleSelectSchematicTerm(termId: string) {
    setTermFilter('all');
    setFocusedId(termId);
    if (jumpTimerRef.current !== null) {
      window.clearTimeout(jumpTimerRef.current);
    }
    jumpTimerRef.current = window.setTimeout(() => {
      jumpTimerRef.current = null;
      document.getElementById(termId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 30);
  }

  return (
    <div className="space-y-6">
      {/* Header Window */}
      <section className="ff2-window overflow-hidden">
        <div className="ff2-window-header flex flex-wrap items-center justify-between gap-3 px-3.5 py-4 sm:px-5">
          <div className="space-y-1">
            <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
              Wild Rose Key Terms &amp; Growth Mechanics
            </h1>
            <p className="text-xs text-rose-100 sm:text-sm">
              All 15 passwords for Memory Lane (4 missable, including Cyclone for Blood Sword and Dragoons for Excalibur) plus FF II Pixel Remaster skill growth, Lv.16 mastery, and Armor Weight rules.
            </p>
          </div>
          <div className="rounded bg-black/30 px-3 py-1.5 text-right font-mono text-xs text-amber-200">
            <div className="text-sm font-bold text-white">
              {counts.done} / {counts.total} Learned
            </div>
            <div>
              Missable Terms: {counts.missablesDone}/{counts.missablesTotal}
            </div>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-ink-secondary">
                <KeyRound className="h-4 w-4 text-gold" aria-hidden="true" />
                <span>Memory Lane Password Progress</span>
              </span>
              <span className="font-mono font-bold text-ink">
                {counts.done} / {counts.total}
              </span>
            </div>
            <progress
              className="ff2-progress ff2-progress-gold"
              value={counts.done}
              max={Math.max(counts.total, 1)}
              aria-label="Key terms learned"
            />
          </div>

          <KeywordChainSchematic
            terms={orderedTerms}
            checked={checked}
            onSelectTerm={handleSelectSchematicTerm}
          />
        </div>
      </section>

      {/* 15 Checkable Key Terms */}
      <section className="space-y-3" aria-label="15 Key Terms checklist">
        <div className="ff2-window flex flex-wrap items-center justify-between gap-2 p-4">
          <h2 className="font-display text-base font-bold text-ink">
            All 15 Pixel Remaster Key Terms
          </h2>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter key terms">
            {(
              [
                ['all', `All (${counts.total})`],
                ['missable', `Missable (${counts.missablesTotal})`],
                ['remaining', 'Remaining Only'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={termFilter === key}
                onClick={() => setTermFilter(key)}
                className={`ff2-btn px-2.5 py-1 text-xs ${
                  termFilter === key
                    ? key === 'missable'
                      ? 'ff2-btn-danger'
                      : 'ff2-btn-garnet'
                    : ''
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {visibleTerms.map((term) => (
            <article
              key={term.id}
              id={term.id}
              className={`ff2-window flex flex-col gap-2.5 p-4 scroll-mt-24 ${
                focusedId === term.id ? 'ff2-target-highlight' : ''
              }`}
            >
              <CheckBoxRow
                id={`chk-${term.id}`}
                checked={Boolean(checked[term.id])}
                onToggle={() => onToggleChecked(term.id)}
                monoTag={`#${String(term.order).padStart(2, '0')}`}
                label={term.term}
                badge={
                  term.missable ? (
                    <span className="ff2-pill recovery-missable">
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      <span>Missable</span>
                    </span>
                  ) : (
                    <span className="ff2-pill recovery-revisitable">Story Safe</span>
                  )
                }
              />

              <div className="space-y-1.5 px-1 text-xs">
                <p className="text-ink-secondary">
                  <strong className="text-ink">Learned From:</strong> {term.learnedFrom}
                </p>
                <p className="text-ink-secondary">
                  <strong className="text-ink">Asked / Used On:</strong> {term.usedOn}
                </p>
                {term.cutoffNote && (
                  <p className="rounded-md border border-rose-700/45 bg-rose-700/10 px-2.5 py-1.5 font-medium text-rose-950 dark:border-rose-400/45 dark:bg-rose-500/20 dark:text-rose-100">
                    {term.cutoffNote}
                  </p>
                )}
              </div>

              <div className="mt-auto pt-1">
                <button
                  type="button"
                  onClick={() => onJumpToStep(term.walkthroughStepId)}
                  className="ff2-btn px-2.5 py-1 text-xs"
                >
                  <span>Jump to Walkthrough Step</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Tabbed Mechanics & Guest Party Reference */}
      <section
        id="ref-mechanics-workbench"
        className="ff2-window overflow-hidden"
        aria-label="Mechanics and Guest Party Reference"
      >
        <div className="ff2-window-header px-3.5 py-4 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <h2 className="font-display text-lg font-bold text-white">
                Mechanics &amp; Guest Party Reference
              </h2>
              <p className="text-xs text-rose-100">
                See starting stats for six party members, how gear affects magic, how much XP skills need, how Ultima works, and where to find rare drops.
              </p>
            </div>
            <span className="font-mono text-[11px] text-amber-200">
              {platform === 'gba-psp'
                ? 'Showing Pixel Remaster + GBA/PSP Soul of Rebirth notes'
                : 'Pixel Remaster Reference'}
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Mechanics and Guest Reference sections"
            className="mt-3.5 flex flex-wrap gap-1.5 border-t border-amber-300/25 pt-3"
          >
            {REFERENCE_TABS.map((tab, idx) => {
              const Icon = tab.icon;
              const selected = refTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`ff2-ref-tab-${tab.id}`}
                  ref={(el) => {
                    refTabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`ff2-ref-panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setRefTab(tab.id)}
                  onKeyDown={(e) => handleRefTabKeyDown(e, idx)}
                  className={`ff2-rail-btn text-xs ${selected ? 'ff2-rail-btn-active' : ''}`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4 sm:p-5">
          {/* TAB 1: 6 Guest Dossiers */}
          {refTab === 'guests' && (
            <div
              id="ff2-ref-panel-guests"
              role="tabpanel"
              aria-labelledby="ff2-ref-tab-guests"
              className="space-y-4"
            >
              <div className="ff2-guest-banner rounded-lg p-3.5 text-xs leading-relaxed">
                <strong className="font-display text-sm">
                  Gear After a Guest Leaves:
                </strong>{' '}
                In <strong>Pixel Remaster</strong>, every temporary guest (Minwu, Josef, Gordon, Leila, and Ricard) automatically returns all equipped gear to your inventory when leaving, so you never lose equipment.{' '}
                <SpoilerText
                  safeText="In GBA Dawn of Souls and PSP 20th Anniversary, returning guests carry their equipped gear, stats, and spells into the optional Soul of Rebirth bonus mode (not in Pixel Remaster)."
                  spoilerText="In GBA Dawn of Souls and PSP 20th Anniversary, Minwu, Josef, and Ricard carry their equipped gear, stats, and spells into the Soul of Rebirth epilogue (not in Pixel Remaster)."
                  spoilerSafe={spoilerSafe}
                />{' '}
                Watch handedness: <strong>Leila and Leon are Left-Handed!</strong>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                {GUEST_DOSSIERS.map((guest) => (
                  <article
                    key={guest.id}
                    id={guest.id}
                    className={`ff2-panel flex flex-col gap-3 p-4 scroll-mt-24 ${
                      focusedId === guest.id ? 'ff2-target-highlight' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2 border-b ff2-divider pb-2.5">
                      <div className="min-w-0 space-y-0.5">
                        <h3 className="font-display text-base font-bold text-ink">
                          {guest.name}
                        </h3>
                        <p className="text-xs font-medium text-ink-secondary">{guest.role}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`ff2-pill ${
                            guest.handedness === 'Left-Handed'
                              ? 'recovery-cyclone'
                              : 'phase-mysidia'
                          }`}
                        >
                          {guest.handedness}
                        </span>
                        <span
                          className={`ff2-pill ${
                            guest.defaultMIntPercent >= 100
                              ? 'recovery-missable'
                              : guest.defaultMIntPercent >= 40
                                ? 'phase-dreadnought'
                                : 'recovery-revisitable'
                          }`}
                        >
                          Magic Interference {guest.defaultMIntPercent}%
                        </span>
                      </div>
                    </div>

                    {/* Join & Leave Windows */}
                    <div className="space-y-1 text-xs">
                      <p className="text-ink-secondary">
                        <strong className="text-ink">Joins:</strong> {guest.joinWindow}
                      </p>
                      <p className="text-ink-secondary">
                        <strong className="text-ink">Leaves:</strong> {guest.leaveWindow}
                      </p>
                    </div>

                    {/* Starting Stats Grid (4 cols on 320px, 8 cols on sm+) */}
                    <div className="grid grid-cols-4 gap-1.5 rounded-md border ff2-divider bg-black/5 p-2 text-center font-mono text-[11px] dark:bg-white/5 sm:grid-cols-8">
                      {(
                        [
                          ['HP', guest.startingStats.hp],
                          ['MP', guest.startingStats.mp],
                          ['STR', guest.startingStats.str],
                          ['STA', guest.startingStats.sta],
                          ['AGI', guest.startingStats.agi],
                          ['INT', guest.startingStats.int],
                          ['SPR', guest.startingStats.spr],
                          ['MAG', guest.startingStats.mag],
                        ] as const
                      ).map(([label, val]) => (
                        <div key={`${guest.id}-${label}`} className="min-w-0">
                          <div className="text-[10px] font-semibold text-ink-muted">{label}</div>
                          <div className="font-bold text-ink">{val}</div>
                        </div>
                      ))}
                    </div>

                    {/* Skills, Spells & Equipment */}
                    <div className="space-y-1.5 text-xs">
                      <p className="text-ink-secondary">
                        <strong className="text-ink">Starting Skills:</strong>{' '}
                        {guest.startingSkills}
                      </p>
                      <div>
                        <strong className="text-ink">
                          Starting Spells ({guest.startingSpells.length}):
                        </strong>{' '}
                        {guest.startingSpells.length > 0 ? (
                          <span className="font-mono text-[11px] text-ink-secondary">
                            {guest.startingSpells.join(' · ')}
                          </span>
                        ) : (
                          <span className="text-ink-muted">None</span>
                        )}
                        {guest.spellNote && (
                          <p className="mt-0.5 text-[11px] text-ink-muted">{guest.spellNote}</p>
                        )}
                      </div>
                      <p className="text-ink-secondary">
                        <strong className="text-ink">Equipped:</strong>{' '}
                        {guest.startingEquipment.join(', ')}
                      </p>
                      {guest.carriedItems.length > 0 && (
                        <p className="text-ink-secondary">
                          <strong className="text-ink">Carried Items:</strong>{' '}
                          {guest.carriedItems.join(', ')}
                        </p>
                      )}
                      <p
                        className={`rounded-md border px-2.5 py-1.5 text-xs ${
                          guest.defaultMIntPercent >= 100
                            ? 'border-rose-700/45 bg-rose-700/10 font-medium text-rose-950 dark:border-rose-400/45 dark:bg-rose-500/20 dark:text-rose-100'
                            : 'ff2-panel-muted text-ink-secondary'
                        }`}
                      >
                        <strong className="text-ink">Default Magic Interference:</strong> {guest.defaultMIntNote}
                      </p>
                    </div>

                    {/* Build Advice & Edition Rules */}
                    <div className="space-y-2 border-t ff2-divider pt-2.5 text-xs">
                      <p className="leading-relaxed text-ink-secondary">
                        <strong className="text-ink">Setup Tips:</strong>{' '}
                        {guest.buildAdvice}
                      </p>
                      <p className="text-ink-muted">
                        <strong className="text-ink">Pixel Remaster Rule:</strong> {guest.prAutoReturnNote}
                      </p>
                      <p
                        className={`rounded-md border px-2.5 py-1.5 text-[11px] ${
                          platform === 'gba-psp'
                            ? 'ff2-guest-banner font-medium'
                            : 'ff2-panel-muted text-ink-muted'
                        }`}
                      >
                        <strong className="text-ink">GBA / PSP:</strong>{' '}
                        <SpoilerText
                          safeText="On GBA and PSP (not Pixel Remaster), guests do not auto-return equipped gear when leaving; returning guests keep their equipped items in the optional Soul of Rebirth mode."
                          spoilerText={guest.soulOfRebirthWarning}
                          spoilerSafe={spoilerSafe}
                        />
                      </p>
                    </div>

                    <div className="mt-auto pt-1">
                      <button
                        type="button"
                        onClick={() => onJumpToStep(guest.walkthroughStepId)}
                        className="ff2-btn px-2.5 py-1 text-xs"
                      >
                        <span>Jump to Join Step</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: Consolidated Magic Interference (M.Int) Table */}
          {refTab === 'mint' && (
            <div
              id="ff2-ref-panel-mint"
              role="tabpanel"
              aria-labelledby="ff2-ref-tab-mint"
              className="space-y-5"
            >
              <div
                id="ref-magic-interference"
                className={`grid gap-3 scroll-mt-24 md:grid-cols-2 ${
                  focusedId === 'ref-magic-interference' ? 'ff2-target-highlight rounded-lg' : ''
                }`}
              >
                <div className="ff2-panel space-y-1.5 p-3.5 text-xs">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Best Pixel Remaster Caster Gear (0%–6% Magic Interference)
                  </h3>
                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-ink">Magic Interference adds up</strong> across both hands, head, body, and gloves, reducing your effective Intelligence and Spirit down to a minimum of 0. Give spellcasters <strong className="text-ink">Unarmed (0%)</strong>, <strong className="text-ink">Masamune (0%)</strong>, or <strong className="text-ink">Knives/Staves (5%)</strong> plus <strong className="text-ink">Ribbon, Gold Hairpin, White or Black Robe, or Protect Ring (0%)</strong>, or <strong className="text-ink">Cuirasses, Black Garb, or Power Sash (1%)</strong>.
                  </p>
                </div>
                <div className="ff2-cutoff-banner space-y-1.5 rounded-lg p-3.5 text-xs">
                  <h3 className="font-display text-sm font-bold">
                    Gear That Makes Spells Weaker
                  </h3>
                  <p className="leading-relaxed">
                    Unlike GBA and PSP (which disabled weapon and shield penalties), Pixel Remaster restores <strong>70% Magic Interference on all Shields and Bows</strong>, <strong>50% on Swords and Axes</strong>, <strong>40% on Thief&apos;s Gloves</strong>, and <strong>100% on Blood Sword, Diamond Gloves, Genji Armor, and Genji Gloves</strong>. Only <strong>Ultima</strong> ignores Magic Interference completely!
                  </p>
                </div>
              </div>

              {/* Weapons & Shields Table */}
              <div className="space-y-2">
                <h3 className="font-display text-sm font-bold text-ink">
                  Magic Interference: Weapons &amp; Shields
                </h3>
                <div className="overflow-x-auto rounded-md border ff2-divider">
                  <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b ff2-divider bg-black/5 font-mono text-[11px] text-ink dark:bg-white/5">
                        <th scope="col" className="px-3 py-2">M.Int</th>
                        <th scope="col" className="px-3 py-2">Tier</th>
                        <th scope="col" className="px-3 py-2">Weapons / Shields</th>
                        <th scope="col" className="px-3 py-2">Tactical Impact</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y ff2-divider">
                      {MAGIC_INTERFERENCE_WEAPONS.map((row) => {
                        const pill = MINT_TIER_PILL[row.tier];
                        return (
                          <tr
                            key={row.id}
                            id={row.id}
                            className={`scroll-mt-24 ${
                              focusedId === row.id ? 'ff2-target-highlight' : ''
                            }`}
                          >
                            <td className="px-3 py-2 font-mono font-bold text-ink">
                              {row.mIntPercent}%
                            </td>
                            <td className="px-3 py-2">
                              <span className={`ff2-pill ${pill.className}`}>{pill.label}</span>
                            </td>
                            <td className="px-3 py-2 font-medium text-ink">{row.items}</td>
                            <td className="px-3 py-2 text-ink-secondary">{row.whyItMatters}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Armor Table */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Magic Interference &amp; Weight: Armor ({filteredArmorMInt.length} groups)
                  </h3>
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter armor M.Int rows">
                    {(
                      [
                        ['all', `All (${MAGIC_INTERFERENCE_ARMOR.length})`],
                        ['safe', 'Caster-Safe (<=5%)'],
                        ['heavy', 'Heavy / Crippling (>=40%)'],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={mintFilter === key}
                        onClick={() => setMintFilter(key)}
                        className={`ff2-btn px-2.5 py-1 text-xs ${
                          mintFilter === key
                            ? key === 'heavy'
                              ? 'ff2-btn-danger'
                              : 'ff2-btn-garnet'
                            : ''
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="overflow-x-auto rounded-md border ff2-divider">
                  <table className="w-full min-w-[580px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b ff2-divider bg-black/5 font-mono text-[11px] text-ink dark:bg-white/5">
                        <th scope="col" className="px-3 py-2">M.Int</th>
                        <th scope="col" className="px-3 py-2">Weight</th>
                        <th scope="col" className="px-3 py-2">Tier</th>
                        <th scope="col" className="px-3 py-2">Armor Piece(s)</th>
                        <th scope="col" className="px-3 py-2">Why It Matters</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y ff2-divider">
                      {filteredArmorMInt.map((row) => {
                        const pill = MINT_TIER_PILL[row.tier];
                        return (
                          <tr
                            key={row.id}
                            id={row.id}
                            className={`scroll-mt-24 ${
                              focusedId === row.id ? 'ff2-target-highlight' : ''
                            }`}
                          >
                            <td className="px-3 py-2 font-mono font-bold text-ink">
                              {row.mIntPercent}%
                            </td>
                            <td className="px-3 py-2 font-mono text-[11px] text-ink-muted">
                              {row.weightNote ?? '—'}
                            </td>
                            <td className="px-3 py-2">
                              <span className={`ff2-pill ${pill.className}`}>{pill.label}</span>
                            </td>
                            <td className="px-3 py-2 font-medium text-ink">{row.items}</td>
                            <td className="px-3 py-2 text-ink-secondary">{row.whyItMatters}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Exact PR Stat Growth, Evasion & Lv.1–16 XP Thresholds */}
          {refTab === 'growth' && (
            <div
              id="ff2-ref-panel-growth"
              role="tabpanel"
              aria-labelledby="ff2-ref-tab-growth"
              className="space-y-5"
            >
              <div
                id="ref-stat-growth-xp"
                className={`space-y-2 scroll-mt-24 ${
                  focusedId === 'ref-stat-growth-xp' ? 'ff2-target-highlight rounded-lg' : ''
                }`}
              >
                <h3 className="font-display text-sm font-bold text-ink">
                  Pixel Remaster Stat Growth, Evasion Level vs. Evasion % &amp; Magic Defense Rules
                </h3>
                <div className="overflow-x-auto rounded-md border ff2-divider">
                  <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b ff2-divider bg-black/5 font-mono text-[11px] text-ink dark:bg-white/5">
                        <th scope="col" className="px-3 py-2">Stat / Track</th>
                        <th scope="col" className="px-3 py-2">Battle Trigger</th>
                        <th scope="col" className="px-3 py-2">Threshold / Cap</th>
                        <th scope="col" className="px-3 py-2">Pixel Remaster Behavior</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y ff2-divider">
                      {PR_STAT_GROWTH_RULES.map((rule) => (
                        <tr
                          key={rule.id}
                          id={rule.id}
                          className={`scroll-mt-24 ${
                            focusedId === rule.id ? 'ff2-target-highlight' : ''
                          }`}
                        >
                          <th scope="row" className="px-3 py-2 font-semibold text-ink">
                            {rule.stat}
                          </th>
                          <td className="px-3 py-2 text-ink-secondary">{rule.trigger}</td>
                          <td className="px-3 py-2 font-mono text-[11px] font-semibold text-gold">
                            {rule.prThreshold}
                          </td>
                          <td className="px-3 py-2 text-ink-secondary">{rule.notes}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Exact Lv.1-16 Mastery XP Thresholds */}
              <div className="space-y-3">
                <div className="ff2-panel space-y-2 p-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-ink">
                      Lv.1–16 Skill Mastery Formula &amp; All 8 Weapon / Shield Tracks
                    </h3>
                    <span className="ff2-pill phase-rebellion">Max +1 Level / Battle</span>
                  </div>
                  <p className="break-words rounded bg-black/5 px-2.5 py-1.5 font-mono text-xs font-bold text-ink dark:bg-white/10">
                    {SKILL_MASTERY_FORMULA.equation}
                  </p>
                  <p className="text-ink-secondary">
                    <strong className="text-ink">8 Weapon / Shield Tracks:</strong>{' '}
                    <span className="font-mono text-ink">
                      {SKILL_MASTERY_FORMULA.weaponTracks.join(' · ')}
                    </span>{' '}
                    (plus all 16 learned spells independently Lv.1–16).
                  </p>
                  <div className="grid gap-1.5 sm:grid-cols-2">
                    {SKILL_MASTERY_FORMULA.modifiers.map((m) => (
                      <div
                        key={m.track}
                        className="ff2-panel-muted flex flex-wrap items-center justify-between gap-1 px-2.5 py-1.5"
                      >
                        <span className="font-semibold text-ink">{m.track}</span>
                        <span className="font-mono text-[11px] text-gold">{m.modifier}</span>
                      </div>
                    ))}
                  </div>
                  <p className="leading-relaxed text-ink-muted">
                    {SKILL_MASTERY_FORMULA.battleCapNote}
                  </p>
                </div>

                <div className="overflow-x-auto rounded-md border ff2-divider">
                  <table className="w-full min-w-[540px] border-collapse text-center font-mono text-xs">
                    <thead>
                      <tr className="border-b ff2-divider bg-black/5 text-[11px] text-ink dark:bg-white/5">
                        <th scope="col" className="px-2 py-2 text-left">
                          Skill Level
                        </th>
                        {SKILL_MASTERY_THRESHOLDS.slice(0, 8).map((t) => (
                          <th key={`lv-a-${t.level}`} scope="col" className="px-2 py-2">
                            Lv.{t.level}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y ff2-divider text-ink-secondary">
                      <tr>
                        <th scope="row" className="px-2 py-1.5 text-left font-semibold text-ink">
                          Total XP
                        </th>
                        {SKILL_MASTERY_THRESHOLDS.slice(0, 8).map((t) => (
                          <td key={`xp-a-${t.level}`} className="px-2 py-1.5 font-bold text-ink">
                            {t.cumulativeXp}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <th scope="row" className="px-2 py-1.5 text-left text-[11px] text-ink-muted">
                          XP to Reach This Level
                        </th>
                        {SKILL_MASTERY_THRESHOLDS.slice(0, 8).map((t) => (
                          <td key={`dl-a-${t.level}`} className="px-2 py-1.5 text-[11px] text-gold">
                            {t.deltaXp === 0 ? '—' : `+${t.deltaXp}`}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-t-2 ff2-divider bg-black/5 text-[11px] font-bold text-ink dark:bg-white/5">
                        <th scope="col" className="px-2 py-2 text-left">
                          Skill Level
                        </th>
                        {SKILL_MASTERY_THRESHOLDS.slice(8).map((t) => (
                          <th key={`lv-b-${t.level}`} scope="col" className="px-2 py-2">
                            Lv.{t.level}
                          </th>
                        ))}
                      </tr>
                      <tr>
                        <th scope="row" className="px-2 py-1.5 text-left font-semibold text-ink">
                          Total XP
                        </th>
                        {SKILL_MASTERY_THRESHOLDS.slice(8).map((t) => (
                          <td key={`xp-b-${t.level}`} className="px-2 py-1.5 font-bold text-ink">
                            {t.cumulativeXp}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <th scope="row" className="px-2 py-1.5 text-left text-[11px] text-ink-muted">
                          XP to Reach This Level
                        </th>
                        {SKILL_MASTERY_THRESHOLDS.slice(8).map((t) => (
                          <td key={`dl-b-${t.level}`} className="px-2 py-1.5 text-[11px] text-gold">
                            +{t.deltaXp}
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Exact PR Ultima Formula & 10-Target Rare Drop Farming Matrix */}
          {refTab === 'ultima' && (
            <div
              id="ff2-ref-panel-ultima"
              role="tabpanel"
              aria-labelledby="ff2-ref-tab-ultima"
              className="space-y-5"
            >
              <div
                id="ref-ultima-farming"
                className={`ff2-panel space-y-3 p-4 text-xs scroll-mt-24 ${
                  focusedId === 'ref-ultima-farming' ? 'ff2-target-highlight' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-ink">
                    Exact Pixel Remaster Ultima Formula (Non-Minwu Caster)
                  </h3>
                  <span className="ff2-pill recovery-revisitable">
                    Max Base: {PR_ULTIMA_BREAKDOWN.maxBaseDamage.toLocaleString('en-US')} (Tier 16)
                  </span>
                </div>

                <div className="space-y-1 rounded-md border ff2-divider bg-black/5 p-3 font-mono text-xs text-ink dark:bg-white/10">
                  <p className="break-words">{PR_ULTIMA_BREAKDOWN.levelsFormula}</p>
                  <p className="break-words text-gold">{PR_ULTIMA_BREAKDOWN.tierFormula}</p>
                  <p className="break-words font-bold">{PR_ULTIMA_BREAKDOWN.baseFormula}</p>
                </div>

                <ul className="list-disc space-y-1 pl-4 leading-relaxed text-ink-secondary">
                  {PR_ULTIMA_BREAKDOWN.modifiers.map((mod) => (
                    <li key={mod}>{mod}</li>
                  ))}
                </ul>

                <div className="overflow-x-auto rounded-md border ff2-divider">
                  <table className="w-full min-w-[420px] border-collapse text-left font-mono text-xs">
                    <thead>
                      <tr className="border-b ff2-divider bg-black/5 text-[11px] text-ink dark:bg-white/5">
                        <th scope="col" className="px-3 py-1.5">Tier</th>
                        <th scope="col" className="px-3 py-1.5">Combined Levels</th>
                        <th scope="col" className="px-3 py-1.5">Base @ Ultima Lv.8</th>
                        <th scope="col" className="px-3 py-1.5">Base @ Ultima Lv.16</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y ff2-divider text-ink-secondary">
                      {PR_ULTIMA_BREAKDOWN.milestones.map((m) => (
                        <tr key={`ultima-t-${m.tier}`}>
                          <td className="px-3 py-1.5 font-bold text-ink">Tier {m.tier}</td>
                          <td className="px-3 py-1.5">{m.minLevels} Levels</td>
                          <td className="px-3 py-1.5">{m.dmgAtLv8.toLocaleString('en-US')}</td>
                          <td className="px-3 py-1.5 font-bold text-gold">
                            {m.dmgAtLv16.toLocaleString('en-US')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="ff2-panel-muted rounded-md p-2.5 text-xs text-ink-secondary">
                  <strong className="text-ink">Blood Sword Boss-Melter Math:</strong> Drains{' '}
                  <span className="font-mono font-semibold text-ink">~Target Max HP ÷ 16</span> per successful hit, ignoring DEF and healing the wielder (reversed on Undead!). On the 15,000-HP final boss that is{' '}
                  <strong className="text-ink">~937 HP per hit</strong> — pairing with Haste (or Masamune&apos;s free Haste 11) makes 16+ hits and a two-attack kill routine.
                </div>
              </div>

              {/* 10-Target Rare Drop Farming Matrix */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-ink">
                    Where to Find Rare Gear: 10 Targets
                  </h3>
                </div>
                <p className="ff2-panel-muted rounded-md p-3 text-xs leading-relaxed text-ink-secondary">
                  {PR_DROP_SYSTEM_NOTE}
                </p>

                <div className="grid gap-3 md:grid-cols-2">
                  {RARE_DROP_FARMING_MATRIX.map((target) => {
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
                          <h4 className="font-display text-sm font-bold text-ink">
                            {target.targetName}
                          </h4>
                          <RecoveryBadge status={target.recovery} compact />
                        </div>
                        <p className="text-ink-secondary">
                          <strong className="text-ink">Target Loot:</strong>{' '}
                          {target.farmItems.join(', ')}
                        </p>
                        <p className="text-ink-secondary">
                          <strong className="text-ink">Zone:</strong> {resolvedZone}
                        </p>
                        <p className="text-ink-muted">
                          <strong className="text-ink">Encounter / Cutoff:</strong>{' '}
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
                                key={`${target.id}-b-${no}`}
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
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Quick Summary Cards (Existing Growth Tips) */}
      <section className="ff2-window overflow-hidden" aria-label="FF II stat growth quick tips">
        <div className="ff2-window-header flex flex-wrap items-center justify-between gap-2 px-3.5 py-3.5 sm:px-5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-amber-300" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-white">
              Quick Growth &amp; Build Summary Cards
            </h2>
          </div>
          <span className="font-mono text-[11px] text-amber-200">
            {platform === 'gba-psp'
              ? 'Highlighting Pixel Remaster vs. GBA / PSP differences'
              : 'Pixel Remaster Formulas'}
          </span>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter growth tips by category"
          >
            <button
              type="button"
              aria-pressed={tipCategory === 'all'}
              onClick={() => setTipCategory('all')}
              className={`ff2-btn px-2.5 py-1 text-xs ${tipCategory === 'all' ? 'ff2-btn-garnet' : ''}`}
            >
              All Topics ({GROWTH_TIPS.length})
            </button>
            {GROWTH_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={tipCategory === cat}
                onClick={() => setTipCategory(cat)}
                className={`ff2-btn px-2.5 py-1 text-xs ${tipCategory === cat ? 'ff2-btn-garnet' : ''}`}
              >
                <GrowthIcon category={cat} className="h-3.5 w-3.5" />
                <span>{cat}</span>
              </button>
            ))}
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {visibleTips.map((tip) => (
              <article
                key={tip.id}
                id={tip.id}
                className={`ff2-panel space-y-2.5 p-4 scroll-mt-24 ${
                  focusedId === tip.id ? 'ff2-target-highlight' : ''
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-ink">{tip.title}</h3>
                  <span className="ff2-pill phase-rebellion">
                    <GrowthIcon category={tip.category} className="h-3 w-3" />
                    <span>{tip.category}</span>
                  </span>
                </div>
                <p className="text-xs font-medium leading-relaxed text-ink-secondary">
                  {tip.summary}
                </p>
                <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-ink-muted">
                  {tip.details.map((detail, idx) => (
                    <li key={`${tip.id}-d-${idx}`}>{detail}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
