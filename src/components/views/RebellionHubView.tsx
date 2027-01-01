import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Compass,
  KeyRound,
  Package,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../../data/achievementsAndEditions';
import { BESTIARY } from '../../data/bestiary';
import { CHEST_LOCATIONS, KEY_TERMS } from '../../data/chestsAndKeywords';
import { MAGIC_TOMES } from '../../data/magicAndShops';
import { PLAYSTYLE_META, evaluateGate, getPlaystyleSummary } from '../../data/progressIds';
import { WALKTHROUGH_STEPS } from '../../data/walkthrough';
import type { ActiveView, GuidePlatform, PlaystyleMode } from '../../types/guide';
import { PlaystyleSelect } from '../ui/PlaystyleSelect';
import { RebellionRouteSchematic } from '../ui/RebellionRouteSchematic';
import { SpoilerText } from '../ui/SpoilerText';
import { WildRoseCrest } from '../ui/WildRoseCrest';

interface RebellionHubViewProps {
  checked: Record<string, boolean>;
  playstyle: PlaystyleMode;
  spoilerSafe: boolean;
  platform: GuidePlatform;
  onChangePlaystyle: (mode: PlaystyleMode) => void;
  onChangePlatform: (platform: GuidePlatform) => void;
  onNavigate: (view: ActiveView, targetId?: string) => void;
}

export function RebellionHubView({
  checked,
  playstyle,
  spoilerSafe,
  platform,
  onChangePlaystyle,
  onChangePlatform,
  onNavigate,
}: RebellionHubViewProps) {
  const orderedSteps = useMemo(
    () => [...WALKTHROUGH_STEPS].sort((a, b) => a.order - b.order),
    [],
  );

  const activeSummary = useMemo(
    () => getPlaystyleSummary(playstyle, checked),
    [playstyle, checked],
  );

  const currentStep = useMemo(
    () => orderedSteps.find((s) => !checked[s.checkId]) ?? orderedSteps[orderedSteps.length - 1],
    [orderedSteps, checked],
  );

  const nextGate = useMemo(() => {
    for (const step of orderedSteps) {
      if (!step.gate) continue;
      const res = evaluateGate(step.gate, playstyle, checked);
      if (res.remainingIds.length > 0) {
        return {
          step,
          title: step.gate.title,
          remaining: res.remainingIds.length,
          isPermanentPonr: step.gate.isPermanentPonr,
        };
      }
    }
    return null;
  }, [orderedSteps, playstyle, checked]);

  const metrics = useMemo(() => {
    const stepsDone = orderedSteps.filter((s) => Boolean(checked[s.checkId])).length;
    const totalChests = CHEST_LOCATIONS.reduce((sum, loc) => sum + loc.chestCount, 0);
    const chestsDone = CHEST_LOCATIONS.reduce(
      (sum, loc) => sum + (checked[loc.id] ? loc.chestCount : 0),
      0,
    );
    const missableChestsTotal = CHEST_LOCATIONS.reduce((sum, loc) => sum + loc.missableCount, 0);
    const missableChestsDone = CHEST_LOCATIONS.reduce(
      (sum, loc) => sum + (checked[loc.id] ? loc.missableCount : 0),
      0,
    );

    const bestiaryDone = BESTIARY.filter((m) => Boolean(checked[m.id])).length;
    const missableBestiary = BESTIARY.filter((m) => Boolean(m.isMissable));
    const missableBestiaryDone = missableBestiary.filter((m) => Boolean(checked[m.id])).length;
    const ironGiant = BESTIARY.find((m) => m.no === '124');
    const ironGiantDone = ironGiant ? Boolean(checked[ironGiant.id]) : false;

    const tomesDone = MAGIC_TOMES.filter((t) => Boolean(checked[t.id])).length;
    const keyTermsDone = KEY_TERMS.filter((k) => Boolean(checked[k.id])).length;
    const missableKeyTerms = KEY_TERMS.filter((k) => k.missable);
    const missableKeyTermsDone = missableKeyTerms.filter((k) => Boolean(checked[k.id])).length;
    const achievementsDone = ACHIEVEMENTS.filter((a) => Boolean(checked[a.id])).length;

    return {
      stepsDone,
      totalChests,
      chestsDone,
      missableChestsTotal,
      missableChestsDone,
      bestiaryDone,
      missableBestiaryTotal: missableBestiary.length,
      missableBestiaryDone,
      ironGiantDone,
      tomesDone,
      keyTermsDone,
      missableKeyTermsTotal: missableKeyTerms.length,
      missableKeyTermsDone,
      achievementsDone,
    };
  }, [orderedSteps, checked]);

  const missableCards = [
    {
      key: 'chests',
      title: 'Missable Chests',
      done: metrics.missableChestsDone,
      total: metrics.missableChestsTotal,
      detail: spoilerSafe
        ? 'The walkthrough shows where to find all 48 chests you can miss.'
        : 'Altair (1) · Dreadnought (10) · Leviathan (5) · Paul\'s Cache (8) · Cyclone (7) · Palamecia (17)',
      view: 'chests' as const,
      progressClass: 'ff2-progress-crimson',
    },
    {
      key: 'bestiary',
      title: 'Missable Bestiary',
      done: metrics.missableBestiaryDone,
      total: metrics.missableBestiaryTotal,
      detail: spoilerSafe
        ? '12 permanently missable enemies across the World Map and one-time dungeons.'
        : '7 Pre-Cyclone Overworld/Sea + 5 Cyclone & Castle Palamecia entries (+ 1.6% #124 Iron Giant)',
      view: 'bestiary' as const,
      progressClass: 'ff2-progress-crimson',
    },
    {
      key: 'keywords',
      title: 'Missable Key Terms',
      done: metrics.missableKeyTermsDone,
      total: metrics.missableKeyTermsTotal,
      detail: spoilerSafe
        ? 'Learn these four terms in time for Memory Lane.'
        : 'Dragoons (Excalibur), Ultima Tome, Cyclone (Paul\'s Cache & Blood Sword), Palamecia',
      view: 'keywords' as const,
      progressClass: 'ff2-progress-gold',
    },
  ] as const;

  const sectionCards = [
    {
      view: 'walkthrough' as const,
      title: 'Step-by-Step Walkthrough',
      icon: Compass,
      count: `${metrics.stepsDone} / ${orderedSteps.length} stops`,
      value: metrics.stepsDone,
      max: orderedSteps.length,
      note: '20 stops in order, with boss tips and checklists for each point of no return.',
    },
    {
      view: 'chests' as const,
      title: '234 Chests & Items',
      icon: Package,
      count: `${metrics.chestsDone} / ${metrics.totalChests} chests`,
      value: metrics.chestsDone,
      max: metrics.totalChests,
      note: 'Every chest sweep (48 missable) plus all 54 weapons, 49 armor pieces, 31 items, and 14 key items.',
    },
    {
      view: 'magic' as const,
      title: 'Magic Tomes & Shops',
      icon: Sparkles,
      count: `${metrics.tomesDone} / ${MAGIC_TOMES.length} tomes`,
      value: metrics.tomesDone,
      max: MAGIC_TOMES.length,
      note: '20 White + 20 Black tomes, Magic Interference rules, and all 8 town shops.',
    },
    {
      view: 'keywords' as const,
      title: 'Key Terms & Growth',
      icon: KeyRound,
      count: `${metrics.keyTermsDone} / ${KEY_TERMS.length} terms`,
      value: metrics.keyTermsDone,
      max: KEY_TERMS.length,
      note: 'All 15 Wild Rose passwords, guest party guides, and Lv.16 stat-growth tips.',
    },
    {
      view: 'bestiary' as const,
      title: 'Bestiary Tracker',
      icon: BookOpen,
      count: `${metrics.bestiaryDone} / ${BESTIARY.length} entries`,
      value: metrics.bestiaryDone,
      max: BESTIARY.length,
      note: 'All 128 Pixel Remaster enemies (#001–#128), 12 permanent missables, and rare spawns.',
    },
    {
      view: 'achievements' as const,
      title: 'Trophies & Editions',
      icon: Trophy,
      count: `${metrics.achievementsDone} / ${ACHIEVEMENTS.length} trophies`,
      value: metrics.achievementsDone,
      max: ACHIEVEMENTS.length,
      note: '28 PS4/Steam (27 Xbox) achievements plus GBA and PSP edition notes.',
    },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Hero Wild Rose Rebellion Ledger */}
      <section className="ff2-window ff2-window-hero overflow-hidden">
        <div className="ff2-window-header px-3.5 py-5 sm:px-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <WildRoseCrest className="h-12 w-12 shrink-0" decorative={false} />
              <div className="space-y-1">
                <p className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-300">
                  Password: Wild Rose · Zero-Missable Checklist
                </p>
                <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                  Final Fantasy II · Wild Rose 100% Guide
                </h1>
                <p className="max-w-2xl text-xs leading-relaxed text-rose-100 sm:text-sm">
                  Pixel Remaster guide tracking all 234 treasure chests (48 missable), 128 bestiary entries (12 missable), 40 magic tomes, 15 Wild Rose key terms, and 28 achievements, with GBA Dawn of Souls &amp; PSP 20th Anniversary edition notes.
                </p>
              </div>
            </div>

            <div className="flex flex-col items-start gap-2 sm:items-end">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Guide edition notes">
                <button
                  type="button"
                  aria-pressed={platform === 'pixel-remaster'}
                  onClick={() => onChangePlatform('pixel-remaster')}
                  className={`ff2-rail-btn text-xs ${
                    platform === 'pixel-remaster' ? 'ff2-rail-btn-active' : ''
                  }`}
                >
                  Pixel Remaster
                </button>
                <button
                  type="button"
                  aria-pressed={platform === 'gba-psp'}
                  onClick={() => onChangePlatform('gba-psp')}
                  className={`ff2-rail-btn text-xs ${
                    platform === 'gba-psp' ? 'ff2-rail-btn-active' : ''
                  }`}
                >
                  GBA / PSP Notes
                </button>
              </div>
            </div>
          </div>

          {/* Primary Resume & Progress Row */}
          <div className="mt-5 grid gap-4 border-t border-amber-300/25 pt-4 lg:grid-cols-3">
            <div className="space-y-1.5 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-rose-100">
                <span className="font-semibold">
                  Active Goal: <strong className="text-amber-300">{PLAYSTYLE_META[playstyle].label}</strong>
                </span>
                <span className="font-mono font-bold text-white">
                  {activeSummary.done} / {activeSummary.total} ({activeSummary.percent}%)
                </span>
              </div>
              <progress
                className="ff2-progress ff2-progress-gold ff2-progress-garnet"
                value={activeSummary.done}
                max={Math.max(activeSummary.total, 1)}
                aria-label="Overall playstyle completion"
              />
              {currentStep && (
                <p className="text-xs text-rose-100">
                  <strong>Next Stop:</strong> Step #{String(currentStep.order).padStart(2, '0')} —{' '}
                  <SpoilerText
                    safeText={currentStep.title}
                    spoilerText={currentStep.spoilerTitle}
                    spoilerSafe={spoilerSafe}
                  />
                  {nextGate ? (
                    <span className="ml-2 font-mono text-amber-200">
                      · {nextGate.isPermanentPonr ? 'Next Point of No Return' : 'Next Gate'}: {nextGate.remaining} remaining
                    </span>
                  ) : (
                    <span className="ml-2 font-mono text-emerald-300">· All Cutoff Gates Cleared</span>
                  )}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-start gap-2 lg:justify-end">
              {currentStep && (
                <button
                  type="button"
                  onClick={() => onNavigate('walkthrough', currentStep.id)}
                  className="ff2-btn ff2-btn-primary px-4 py-2.5 text-sm"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>Resume Walkthrough</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Permanent Missables Watch Counter */}
        <div className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle
                className="h-5 w-5 shrink-0 text-rose-700 dark:text-rose-300"
                aria-hidden="true"
              />
              <h2 className="font-display text-base font-bold text-ink">
                Missable Items &amp; Entries
              </h2>
            </div>
            <span className="font-mono text-xs text-ink-muted">
              {spoilerSafe
                ? 'Every permanent cutoff is checked before you pass it.'
                : (
                  <>
                    Also visit Rebel Camp before Castle Fynn · #124 Iron Giant:{' '}
                    <strong className={metrics.ironGiantDone ? 'text-emerald-700 dark:text-emerald-300' : 'text-gold'}>
                      {metrics.ironGiantDone ? 'Logged' : 'Unlogged (1.6%)'}
                    </strong>
                  </>
                )}
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {missableCards.map((card) => {
              const cleared = card.done >= card.total && card.total > 0;
              return (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => onNavigate(card.view)}
                  className={`flex flex-col gap-2 rounded-lg p-3.5 text-left transition-colors ${
                    cleared
                      ? 'ff2-gate-safe'
                      : 'ff2-gate-pending hover:border-amber-600 dark:hover:border-amber-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-ink">{card.title}</span>
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-ink">
                      {cleared ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
                      ) : (
                        <ShieldAlert className="h-3.5 w-3.5 text-amber-800 dark:text-amber-300" aria-hidden="true" />
                      )}
                      <span>
                        {card.done} / {card.total}
                      </span>
                    </span>
                  </div>
                  <progress
                    className={`ff2-progress ff2-progress-sm ${cleared ? 'ff2-progress-emerald' : card.progressClass}`}
                    value={card.done}
                    max={Math.max(card.total, 1)}
                    aria-label={`${card.title} cleared`}
                  />
                  <p className="text-xs leading-relaxed text-ink-secondary">{card.detail}</p>
                </button>
              );
            })}
          </div>

          {(!spoilerSafe || currentStep.order >= 2) && (
            <div className="ff2-guest-banner flex flex-wrap items-start gap-3 rounded-lg p-3.5 text-xs">
              <Users className="mt-0.5 h-5 w-5 shrink-0 text-amber-800 dark:text-amber-300" aria-hidden="true" />
              <div className="min-w-0 flex-1 space-y-1">
                <p className="flex flex-wrap items-center gap-2 font-bold text-ink">
                  <ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
                  <span>Gear After a Guest Leaves</span>
                </p>
                <p className="leading-relaxed text-ink-secondary">
                  When a guest leaves in Pixel Remaster, their gear returns to your inventory. On Famicom, PlayStation Origins, GBA, and PSP, take back anything you want to keep before the guest leaves.
                  {platform === 'gba-psp' && !spoilerSafe &&
                    ' On GBA and PSP, Minwu, Josef, and Ricard bring the gear they are wearing into Soul of Rebirth.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Playstyle Goal Cards */}
      <section className="ff2-window p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-ink">
              Choose Your Goal
            </h2>
            <p className="text-xs text-ink-muted">
              Your goal sets what counts toward progress. You'll still see warnings for anything you can miss for good.
            </p>
          </div>
        </div>
        <PlaystyleSelect
          value={playstyle}
          onChange={onChangePlaystyle}
          checked={checked}
          variant="cards"
          idPrefix="hub-playstyle"
        />
      </section>

      {/* Interactive 20-Stop Route & Cutoff Overview */}
      <section className="ff2-window p-4 sm:p-5" aria-label="Route and Point-of-No-Return overview">
        <details className="ff2-details" open={!spoilerSafe}>
          <summary>
            <span>
              20-Stop Route &amp; Cutoff Map
              {spoilerSafe ? ' (contains later area names — click to expand)' : ''}
            </span>
            <ChevronDown className="ff2-details-chevron h-4 w-4 shrink-0" aria-hidden="true" />
          </summary>
          <div className="p-3">
            <RebellionRouteSchematic
              steps={orderedSteps}
              checked={checked}
              activeStepId={currentStep?.id}
              spoilerSafe={spoilerSafe}
              onSelectStep={(stepId) => onNavigate('walkthrough', stepId)}
            />
          </div>
        </details>
      </section>

      {/* 6-Card Section Ledger */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Guide sections overview">
        {sectionCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.view}
              type="button"
              onClick={() => onNavigate(card.view)}
              className="ff2-window flex flex-col gap-2.5 p-4 text-left transition-colors hover:border-amber-600 dark:hover:border-amber-300"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-ink">
                  <Icon className="h-4 w-4 text-gold" aria-hidden="true" />
                  <span>{card.title}</span>
                </span>
                <span className="font-mono text-xs font-bold text-gold">{card.count}</span>
              </div>
              <progress
                className="ff2-progress ff2-progress-sm"
                value={card.value}
                max={Math.max(card.max, 1)}
                aria-label={`${card.title} progress`}
              />
              <p className="text-xs leading-relaxed text-ink-secondary">{card.note}</p>
            </button>
          );
        })}
      </section>

      {/* Clearly Fenced Optional GBA / PSP Legacy Bonus Modes Entry */}
      <section
        className={`ff2-window p-5 ${
          platform === 'gba-psp' ? 'border-purple-600/60 dark:border-purple-400/60' : ''
        }`}
        aria-label="Optional GBA and PSP legacy bonus modes"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-gold">
              Optional Legacy Editions · Not in Pixel Remaster
            </p>
            <h2 className="font-display text-base font-bold text-ink">
              Playing GBA Dawn of Souls or PSP 20th Anniversary?
            </h2>
            <p className="max-w-2xl text-xs leading-relaxed text-ink-secondary">
              Open the fenced Legacy Bonus guide for <strong>Soul of Rebirth</strong> (Unknown Cave, Machanon, Chamber of the Seal &amp; Unknown Palace) and the PSP / delisted mobile <strong>Arcane Labyrinth</strong> (all 45 Key Term floors, 9 Ultimate Weapons, Phrekyos &amp; Deumion). Kept completely separate from your 293 Pixel Remaster save.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('legacy-bonus', 'soul-of-rebirth')}
              className="ff2-btn ff2-btn-garnet px-3 py-2 text-xs"
            >
              <span>Soul of Rebirth</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('legacy-bonus', 'arcane-labyrinth')}
              className="ff2-btn px-3 py-2 text-xs"
            >
              <span>Arcane Labyrinth</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
