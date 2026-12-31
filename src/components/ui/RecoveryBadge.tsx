import { AlertTriangle, CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';
import type { RecoveryStatus } from '../../types/guide';

interface RecoveryBadgeProps {
  status: RecoveryStatus;
  compact?: boolean;
}

const RECOVERY_CONFIG: Record<
  RecoveryStatus,
  { label: string; shortLabel: string; hint: string; className: string }
> = {
  'permanent-missable': {
    label: 'Permanently Missable',
    shortLabel: 'Missable',
    hint: 'You cannot come back for this after the cutoff.',
    className: 'recovery-missable',
  },
  'pre-cyclone-cutoff': {
    label: 'Act 3 Cutoff',
    shortLabel: 'Act 3 Cutoff',
    hint: 'Must be completed before a major world change partway through Act 3.',
    className: 'recovery-cyclone',
  },
  revisitable: {
    label: 'Can Return',
    shortLabel: 'Can Return',
    hint: 'You can come back for this later.',
    className: 'recovery-revisitable',
  },
  'gba-psp-bonus': {
    label: 'GBA / PSP Bonus',
    shortLabel: 'GBA / PSP',
    hint: 'Bonus content exclusive to Dawn of Souls (GBA) or 20th Anniversary (PSP), not in Pixel Remaster.',
    className: 'recovery-bonus',
  },
};

export function RecoveryBadge({ status, compact = false }: RecoveryBadgeProps) {
  const cfg = RECOVERY_CONFIG[status];
  return (
    <span className={`ff2-pill ${cfg.className}`} title={cfg.hint}>
      {status === 'permanent-missable' && (
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      {status === 'pre-cyclone-cutoff' && (
        <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      {status === 'revisitable' && (
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      {status === 'gba-psp-bonus' && (
        <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>{compact ? cfg.shortLabel : cfg.label}</span>
    </span>
  );
}
