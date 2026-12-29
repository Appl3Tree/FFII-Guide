import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  KeyRound,
  Shield,
  Sparkles,
  Swords,
  Users,
} from 'lucide-react';
import { GROWTH_TIPS, KEY_TERMS } from '../../data/chestsAndKeywords';
import type { GrowthTipEntry, GuidePlatform } from '../../types/guide';
import { CheckBoxRow } from '../ui/CheckBoxRow';
import { KeywordChainSchematic } from '../ui/KeywordChainSchematic';

interface KeywordsAndGrowthViewProps {
  checked: Record<string, boolean>;
  platform: GuidePlatform;
  highlightId?: string | null;
  highlightNonce?: number;
  onToggleChecked: (id: string, value?: boolean) => void;
  onJumpToStep: (stepId: string) => void;
}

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
  platform,
  highlightId,
  highlightNonce = 0,
  onToggleChecked,
  onJumpToStep,
}: KeywordsAndGrowthViewProps) {
  const [termFilter, setTermFilter] = useState<'all' | 'missable' | 'remaining'>('all');
  const [tipCategory, setTipCategory] = useState<'all' | GrowthTipEntry['category']>('all');
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const jumpTimerRef = useRef<number | null>(null);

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
    if (!matchedTerm && !matchedTip) return;

    if (matchedTerm) {
      setTermFilter('all');
    }
    if (matchedTip) {
      setTipCategory('all');
    }
    setFocusedId(highlightId);
    const timerId = window.setTimeout(() => {
      document.getElementById(highlightId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 40);
    return () => window.clearTimeout(timerId);
  }, [highlightId, highlightNonce, orderedTerms]);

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
        <div className="ff2-window-header flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div className="space-y-1">
            <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
              Wild Rose Key Terms &amp; Growth Mechanics
            </h1>
            <p className="text-xs text-rose-100 sm:text-sm">
              All 15 passwords for Memory Lane (4 missable incl. Cyclone -&gt; Blood Sword &amp; Dragoons -&gt; Excalibur) plus verified FF II PR proficiency, Lv.16 mastery, and Armor Weight rules.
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

      {/* FF II Stat-Growth, Lv.16 Mastery, Magic Interference & Armor Weight Reference */}
      <section className="ff2-window overflow-hidden" aria-label="FF II stat growth and mastery reference">
        <div className="ff2-window-header flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-amber-300" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-white">
              FF II Stat-Growth, Lv.16 Mastery &amp; Armor Weight Reference
            </h2>
          </div>
          <span className="font-mono text-[11px] text-amber-200">
            {platform === 'gba-psp'
              ? 'Highlighting PR vs. GBA / PSP differences'
              : 'Verified Pixel Remaster Formulas'}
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
