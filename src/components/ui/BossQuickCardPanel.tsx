import { BookOpen, Flame, Shield, ShieldBan, Skull, Swords } from 'lucide-react';
import type { BossQuickCard } from '../../types/guide';
import { RecoveryBadge } from './RecoveryBadge';
import { SpoilerText } from './SpoilerText';

interface BossQuickCardPanelProps {
  boss: BossQuickCard;
  spoilerSafe: boolean;
  onJumpToBestiary?: (bestiaryNo: string) => void;
}

export function BossQuickCardPanel({
  boss,
  spoilerSafe,
  onJumpToBestiary,
}: BossQuickCardPanelProps) {
  return (
    <article className="ff2-boss-card rounded-lg p-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-rose-800/15 pb-2.5 dark:border-rose-300/15">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-rose-800 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white dark:bg-rose-500/30 dark:text-rose-100">
              <Swords className="h-3 w-3" aria-hidden="true" />
              <span>BOSS #{boss.bestiaryNo}</span>
            </span>
            <h4 className="font-display text-base font-bold text-ink">
              <SpoilerText
                safeText={boss.name}
                spoilerText={boss.spoilerName}
                spoilerSafe={spoilerSafe}
              />
            </h4>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold text-rose-900 dark:text-rose-200">
              HP {boss.hp}
            </span>
            <RecoveryBadge status={boss.recovery} compact />
          </div>
        </div>

        {onJumpToBestiary && (
          <button
            type="button"
            onClick={() => onJumpToBestiary(boss.bestiaryNo)}
            className="ff2-btn px-2.5 py-1 text-xs"
            title={`Inspect Bestiary entry #${boss.bestiaryNo}`}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Entry #{boss.bestiaryNo}</span>
          </button>
        )}
      </div>

      <dl className="mt-2.5 grid gap-2 text-xs sm:grid-cols-3">
        <div className="rounded-md bg-black/[0.03] px-2.5 py-2 dark:bg-white/[0.04]">
          <dt className="flex items-center gap-1 font-semibold uppercase tracking-wide text-ink-muted">
            <Flame className="h-3.5 w-3.5 text-rose-700 dark:text-rose-300" aria-hidden="true" />
            <span>Weaknesses</span>
          </dt>
          <dd className="mt-0.5 font-medium text-ink">{boss.weaknesses}</dd>
        </div>

        <div className="rounded-md bg-black/[0.03] px-2.5 py-2 dark:bg-white/[0.04]">
          <dt className="flex items-center gap-1 font-semibold uppercase tracking-wide text-ink-muted">
            <Shield className="h-3.5 w-3.5 text-sky-700 dark:text-sky-300" aria-hidden="true" />
            <span>Elemental Resistance</span>
          </dt>
          <dd className="mt-0.5 font-medium text-ink">{boss.elementalResistances}</dd>
        </div>

        <div className="rounded-md bg-black/[0.03] px-2.5 py-2 dark:bg-white/[0.04]">
          <dt className="flex items-center gap-1 font-semibold uppercase tracking-wide text-ink-muted">
            <ShieldBan className="h-3.5 w-3.5 text-purple-700 dark:text-purple-300" aria-hidden="true" />
            <span>Status Immunities</span>
          </dt>
          <dd className="mt-0.5 font-medium text-ink">{boss.statusImmunities}</dd>
        </div>
      </dl>

      <div className="mt-2.5 space-y-2 text-xs">
        <div className="rounded-md bg-rose-900/10 px-2.5 py-2 dark:bg-rose-500/15">
          <p className="flex items-center gap-1.5 font-bold text-rose-950 dark:text-rose-100">
            <Skull className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Watch for: {boss.killMoveWarning}</span>
          </p>
        </div>

        <p className="leading-relaxed text-ink-secondary">
          <strong className="text-ink">Before the fight:</strong> {boss.keyPrep}
        </p>
        <p className="leading-relaxed text-ink-secondary">
          <strong className="text-ink">How to fight:</strong> {boss.tactics}
        </p>
      </div>
    </article>
  );
}
