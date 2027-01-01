import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, Award, Layers, Trophy } from 'lucide-react';
import { ACHIEVEMENTS, EDITION_DELTAS } from '../../data/achievementsAndEditions';
import type { AchievementEntry, GuidePlatform } from '../../types/guide';
import { CheckBoxRow } from '../ui/CheckBoxRow';
import { RecoveryBadge } from '../ui/RecoveryBadge';
import { SpoilerText } from '../ui/SpoilerText';

interface AchievementsViewProps {
  checked: Record<string, boolean>;
  platform: GuidePlatform;
  spoilerSafe: boolean;
  highlightId?: string | null;
  highlightNonce?: number;
  onToggleChecked: (id: string, value?: boolean) => void;
  onChangePlatform: (platform: GuidePlatform) => void;
  onJumpToStep: (stepId: string) => void;
  onOpenLegacyBonus?: (targetId?: string) => void;
}

type StorefrontMode = 'ps-steam' | 'xbox';

const GRADE_STYLES: Record<AchievementEntry['trophyGrade'], string> = {
  Platinum: 'phase-mysidia',
  Gold: 'recovery-cyclone',
  Silver: 'phase-cyclone',
  Bronze: 'recovery-revisitable',
};

const CATEGORY_LABELS: Record<AchievementEntry['category'], string> = {
  story: 'Story',
  collectible: 'Collectible',
  bestiary: 'Bestiary',
  mastery: 'Mastery',
  keywords: 'Key Terms',
};

export function AchievementsView({
  checked,
  platform,
  spoilerSafe,
  highlightId,
  highlightNonce = 0,
  onToggleChecked,
  onChangePlatform,
  onJumpToStep,
  onOpenLegacyBonus,
}: AchievementsViewProps) {
  const [storefront, setStorefront] = useState<StorefrontMode>('ps-steam');
  const [category, setCategory] = useState<'all' | AchievementEntry['category']>('all');
  const [missableOnly, setMissableOnly] = useState(false);
  const [remainingOnly, setRemainingOnly] = useState(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);

  useEffect(() => {
    if (!highlightId) return;
    const targetAch = ACHIEVEMENTS.find((a) => a.id === highlightId);
    if (targetAch && !targetAch.xboxIncluded) {
      setStorefront('ps-steam');
    }
    setCategory('all');
    setMissableOnly(false);
    setRemainingOnly(false);
    setFocusedId(highlightId);
    const timerId = window.setTimeout(() => {
      document.getElementById(highlightId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 40);
    return () => window.clearTimeout(timerId);
  }, [highlightId, highlightNonce]);

  const scopedAchievements = useMemo(
    () =>
      storefront === 'xbox'
        ? ACHIEVEMENTS.filter((a) => a.xboxIncluded)
        : ACHIEVEMENTS,
    [storefront],
  );

  const summary = useMemo(() => {
    const done = scopedAchievements.filter((a) => Boolean(checked[a.id])).length;
    const total = scopedAchievements.length;
    const missableTotal = scopedAchievements.filter((a) => a.missable).length;
    const byGrade = {
      Platinum: scopedAchievements.filter((a) => a.trophyGrade === 'Platinum').length,
      Gold: scopedAchievements.filter((a) => a.trophyGrade === 'Gold').length,
      Silver: scopedAchievements.filter((a) => a.trophyGrade === 'Silver').length,
      Bronze: scopedAchievements.filter((a) => a.trophyGrade === 'Bronze').length,
    };
    return {
      done,
      total,
      missableTotal,
      percent: Math.round((done / Math.max(total, 1)) * 100),
      byGrade,
    };
  }, [scopedAchievements, checked]);

  const visibleAchievements = useMemo(() => {
    return scopedAchievements.filter((ach) => {
      if (category !== 'all' && ach.category !== category) return false;
      if (missableOnly && !ach.missable) return false;
      if (remainingOnly && checked[ach.id]) return false;
      return true;
    });
  }, [scopedAchievements, category, missableOnly, remainingOnly, checked]);

  return (
    <div className="space-y-6">
      {/* Header & Progress */}
      <section className="ff2-window overflow-hidden">
        <div className="ff2-window-header flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div className="space-y-1">
            <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
              Achievements, Trophies &amp; Edition Differences
            </h1>
            <p className="text-xs text-rose-100 sm:text-sm">
              All 28 Pixel Remaster achievements (27 on Xbox omitting Master of II; no Snowcraft minigame trophy) plus GBA Soul of Rebirth &amp; PSP Arcane Labyrinth edition differences.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Achievement storefront">
            <button
              type="button"
              aria-pressed={storefront === 'ps-steam'}
              onClick={() => setStorefront('ps-steam')}
              className={`ff2-rail-btn text-xs ${storefront === 'ps-steam' ? 'ff2-rail-btn-active' : ''}`}
            >
              PS4 / Steam (28)
            </button>
            <button
              type="button"
              aria-pressed={storefront === 'xbox'}
              onClick={() => setStorefront('xbox')}
              className={`ff2-rail-btn text-xs ${storefront === 'xbox' ? 'ff2-rail-btn-active' : ''}`}
            >
              Xbox (27)
            </button>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-ink-secondary">
                <Trophy className="h-4 w-4 text-gold" aria-hidden="true" />
                <span>
                  {storefront === 'xbox' ? 'Xbox Achievements' : 'PlayStation / Steam Trophies'}
                </span>
              </span>
              <span className="font-mono font-bold text-ink">
                {summary.done} / {summary.total} ({summary.percent}%)
              </span>
            </div>
            <progress
              className="ff2-progress ff2-progress-gold"
              value={summary.done}
              max={Math.max(summary.total, 1)}
              aria-label="Achievements unlocked"
            />
            <div className="flex flex-wrap gap-2 pt-1 font-mono text-[11px] text-ink-muted">
              {summary.byGrade.Platinum > 0 && <span>Platinum: {summary.byGrade.Platinum}</span>}
              <span>Gold: {summary.byGrade.Gold}</span>
              <span>Silver: {summary.byGrade.Silver}</span>
              <span>Bronze: {summary.byGrade.Bronze}</span>
              <span>· Missable: {summary.missableTotal}</span>
              <span>· Boost settings do NOT disable trophies · Switch has no system trophies.</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t ff2-divider pt-3">
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter achievements by category"
            >
              {(['all', 'story', 'collectible', 'bestiary', 'mastery', 'keywords'] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={category === cat}
                    onClick={() => setCategory(cat)}
                    className={`ff2-btn px-2.5 py-1 text-xs ${category === cat ? 'ff2-btn-garnet' : ''}`}
                  >
                    {cat === 'all' ? 'All Categories' : CATEGORY_LABELS[cat]}
                  </button>
                ),
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                aria-pressed={missableOnly}
                onClick={() => setMissableOnly((prev) => !prev)}
                className={`ff2-btn px-2.5 py-1 text-xs ${missableOnly ? 'ff2-btn-danger' : ''}`}
              >
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Missable Only</span>
              </button>
              <button
                type="button"
                aria-pressed={remainingOnly}
                onClick={() => setRemainingOnly((prev) => !prev)}
                className={`ff2-btn px-2.5 py-1 text-xs ${remainingOnly ? 'ff2-btn-primary' : ''}`}
              >
                <span>Remaining Only</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Achievement List */}
      <section className="grid gap-3 md:grid-cols-2" aria-label="Achievements list">
        {visibleAchievements.map((ach) => (
          <article
            key={ach.id}
            id={ach.id}
            className={`ff2-window flex flex-col gap-2.5 p-4 scroll-mt-24 ${
              focusedId === ach.id ? 'ff2-target-highlight' : ''
            }`}
          >
            <CheckBoxRow
              id={`chk-${ach.id}`}
              checked={Boolean(checked[ach.id])}
              onToggle={() => onToggleChecked(ach.id)}
              label={ach.name}
              badge={
                <span className="inline-flex flex-wrap items-center gap-1.5">
                  <span className={`ff2-pill ${GRADE_STYLES[ach.trophyGrade]}`}>
                    <Award className="h-3 w-3" aria-hidden="true" />
                    <span>{ach.trophyGrade}</span>
                  </span>
                  <span className="rounded bg-rose-950/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-ink-muted dark:bg-white/10">
                    {CATEGORY_LABELS[ach.category]}
                  </span>
                  {ach.missable && (
                    <span className="ff2-pill recovery-missable">Missable</span>
                  )}
                  {!ach.xboxIncluded && (
                    <span className="rounded border border-stone-500/40 px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted">
                      PS / Steam Only
                    </span>
                  )}
                </span>
              }
              subtitle={
                <span className="mt-1 block space-y-1">
                  <span className="block text-ink-secondary">{ach.condition}</span>
                  <span className="block text-ink-muted">{ach.tip}</span>
                </span>
              }
            />

            {ach.linkedStepId && (
              <div className="px-1">
                <button
                  type="button"
                  onClick={() => onJumpToStep(ach.linkedStepId!)}
                  className="ff2-btn px-2.5 py-1 text-xs"
                >
                  <span>Jump to Walkthrough Step</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </article>
        ))}
      </section>

      {/* Edition Delta Reference: Pixel Remaster vs. GBA Dawn of Souls & PSP 20th Anniversary */}
      <section className="ff2-window overflow-hidden" aria-label="Edition differences reference">
        <div className="ff2-window-header flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-amber-300" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-white">
              Edition Differences: Pixel Remaster vs. GBA Soul of Rebirth &amp; PSP Arcane Labyrinth
            </h2>
          </div>

          <div
            className="flex items-center gap-1.5"
            role="group"
            aria-label="Edition differences emphasis"
          >
            <button
              type="button"
              aria-pressed={platform === 'pixel-remaster'}
              onClick={() => onChangePlatform('pixel-remaster')}
              className={`ff2-rail-btn text-xs ${platform === 'pixel-remaster' ? 'ff2-rail-btn-active' : ''}`}
            >
              Pixel Remaster Focus
            </button>
            <button
              type="button"
              aria-pressed={platform === 'gba-psp'}
              onClick={() => onChangePlatform('gba-psp')}
              className={`ff2-rail-btn text-xs ${platform === 'gba-psp' ? 'ff2-rail-btn-active' : ''}`}
            >
              Highlight GBA / PSP Notes
            </button>
          </div>
        </div>

        <div className="grid gap-3 p-4 md:grid-cols-2 sm:p-5">
          {EDITION_DELTAS.map((delta) => (
            <article
              key={delta.id}
              id={delta.id}
              className={`ff2-panel space-y-2 p-4 scroll-mt-24 ${
                platform === 'gba-psp' ? 'border-purple-600/55 dark:border-purple-400/55' : ''
              } ${focusedId === delta.id ? 'ff2-target-highlight' : ''}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-ink">{delta.title}</h3>
                <RecoveryBadge status="gba-psp-bonus" compact />
              </div>
              <p className="font-mono text-[11px] font-semibold text-gold">
                {delta.editions} · Pixel Remaster: {delta.pixelRemasterStatus}
              </p>
              <p className="text-xs leading-relaxed text-ink-secondary">
                <SpoilerText
                  safeText={delta.details}
                  spoilerText={delta.spoilerDetails}
                  spoilerSafe={spoilerSafe}
                />
              </p>
              {onOpenLegacyBonus &&
                (delta.id === 'delta-soul-of-rebirth' || delta.id === 'delta-arcane-labyrinth') && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenLegacyBonus(
                          delta.id === 'delta-soul-of-rebirth'
                            ? 'soul-of-rebirth'
                            : 'arcane-labyrinth',
                        )
                      }
                      className="ff2-btn ff2-btn-garnet px-3 py-1.5 text-xs"
                    >
                      <span>
                        {delta.id === 'delta-soul-of-rebirth'
                          ? 'Open Full Soul of Rebirth Guide'
                          : 'Open Full Arcane Labyrinth & 45 Words Guide'}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
