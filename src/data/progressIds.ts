import type { PlaystyleMode, PreCutoffGate } from '../types/guide';
import { ACHIEVEMENTS } from './achievementsAndEditions';
import { BESTIARY } from './bestiary';
import { CHEST_LOCATIONS, KEY_TERMS } from './chestsAndKeywords';
import { MAGIC_TOMES } from './magicAndShops';
import { WALKTHROUGH_STEPS } from './walkthrough';

export interface PlaystyleSummary {
  mode: PlaystyleMode;
  label: string;
  description: string;
  done: number;
  total: number;
  percent: number;
}

export const PLAYSTYLE_META: Record<
  PlaystyleMode,
  { label: string; shortLabel: string; description: string }
> = {
  story: {
    label: 'Story / Casual · Zero Missables',
    shortLabel: 'Story',
    description:
      'All 20 chronological stops, essential key items, and EVERY permanent missable (48 missable chests, 12 missable bestiary entries, 4 missable Key Terms, Blood Sword, Rebel Camp)—zero rare-spawn grinding.',
  },
  platinum: {
    label: 'Platinum / Achievements',
    shortLabel: 'Platinum',
    description:
      'Every requirement for Master of II: all 20 stops, route pickups, 234 chests (48 missable), 15 Key Terms, 128 Bestiary entries (incl. #124 Iron Giant), Excalibur, and 28 achievements.',
  },
  '100%': {
    label: 'True 100% Completion',
    shortLabel: 'True 100%',
    description:
      'Everything in Platinum plus all 40 Pixel Remaster Magic Tomes (20 White + 20 Black including Ultima)—1:1 canonical completion count.',
  },
};

const STEP_CHECK_IDS: readonly string[] = WALKTHROUGH_STEPS.map((step) => step.checkId);
const ALL_PICKUP_IDS: readonly string[] = WALKTHROUGH_STEPS.flatMap((step) =>
  step.pickupChecks.map((pickup) => pickup.id),
);
const STORY_PICKUP_IDS: readonly string[] = WALKTHROUGH_STEPS.flatMap((step) =>
  step.pickupChecks
    .filter(
      (pickup) =>
        pickup.category === 'key-item' ||
        pickup.recovery === 'permanent-missable' ||
        pickup.recovery === 'pre-cyclone-cutoff',
    )
    .map((pickup) => pickup.id),
);
const CHEST_LOCATION_IDS: readonly string[] = CHEST_LOCATIONS.map((loc) => loc.id);
const MISSABLE_CHEST_LOCATION_IDS: readonly string[] = CHEST_LOCATIONS.filter(
  (loc) => loc.missableCount > 0,
).map((loc) => loc.id);
const KEY_TERM_IDS: readonly string[] = KEY_TERMS.map((term) => term.id);
const MISSABLE_KEY_TERM_IDS: readonly string[] = KEY_TERMS.filter((term) => term.missable).map(
  (term) => term.id,
);
const BESTIARY_IDS: readonly string[] = BESTIARY.map((entry) => entry.id);
const MISSABLE_BESTIARY_IDS: readonly string[] = BESTIARY.filter((entry) => entry.isMissable).map(
  (entry) => entry.id,
);
const ACHIEVEMENT_IDS: readonly string[] = ACHIEVEMENTS.map((ach) => ach.id);
const MAGIC_TOME_IDS: readonly string[] = MAGIC_TOMES.map((tome) => tome.id);

export const ALL_PROGRESS_IDS: readonly string[] = [
  ...STEP_CHECK_IDS,
  ...ALL_PICKUP_IDS,
  ...CHEST_LOCATION_IDS,
  ...KEY_TERM_IDS,
  ...BESTIARY_IDS,
  ...ACHIEVEMENT_IDS,
  ...MAGIC_TOME_IDS,
];

const labelEntries: [string, string][] = [];
for (const step of WALKTHROUGH_STEPS) {
  labelEntries.push([step.checkId, `Step ${step.order}: ${step.title}`]);
  for (const pickup of step.pickupChecks) {
    labelEntries.push([pickup.id, pickup.label]);
  }
}
for (const loc of CHEST_LOCATIONS) {
  const missTag = loc.missableCount > 0 ? ` · ${loc.missableCount} missable` : '';
  labelEntries.push([loc.id, `${loc.name} (${loc.chestCount} chests${missTag})`]);
}
for (const term of KEY_TERMS) {
  labelEntries.push([term.id, `Key Term #${term.order}: ${term.term}`]);
}
for (const entry of BESTIARY) {
  labelEntries.push([entry.id, `#${entry.no} ${entry.name}`]);
}
for (const ach of ACHIEVEMENTS) {
  labelEntries.push([ach.id, `${ach.name} (${ach.trophyGrade})`]);
}
for (const tome of MAGIC_TOMES) {
  labelEntries.push([
    tome.id,
    `${tome.name} (${tome.school === 'white' ? 'White' : 'Black'} Magic)`,
  ]);
}

export const PROGRESS_LABELS: Readonly<Record<string, string>> = Object.fromEntries(labelEntries);

// Story / Casual · Zero Missables ALWAYS includes every permanent missable & PONR check
const STORY_IDS: readonly string[] = [
  ...STEP_CHECK_IDS,
  ...STORY_PICKUP_IDS,
  ...MISSABLE_CHEST_LOCATION_IDS,
  ...MISSABLE_KEY_TERM_IDS,
  ...MISSABLE_BESTIARY_IDS,
];

const PLATINUM_IDS: readonly string[] = [
  ...STEP_CHECK_IDS,
  ...ALL_PICKUP_IDS,
  ...CHEST_LOCATION_IDS,
  ...KEY_TERM_IDS,
  ...BESTIARY_IDS,
  ...ACHIEVEMENT_IDS,
];

// 1:1 Hub Parity: TRUE_100_IDS equals ALL_PROGRESS_IDS cleanly (zero orphan keys!)
const TRUE_100_IDS: readonly string[] = ALL_PROGRESS_IDS;

const PLAYSTYLE_SETS: Record<PlaystyleMode, ReadonlySet<string>> = {
  story: new Set(STORY_IDS),
  platinum: new Set(PLATINUM_IDS),
  '100%': new Set(TRUE_100_IDS),
};

export function getPlaystyleIds(mode: PlaystyleMode): readonly string[] {
  if (mode === 'story') return STORY_IDS;
  if (mode === 'platinum') return PLATINUM_IDS;
  return TRUE_100_IDS;
}

export function getPlaystyleSummary(
  mode: PlaystyleMode,
  checked: Record<string, boolean>,
): PlaystyleSummary {
  const ids = getPlaystyleIds(mode);
  let done = 0;
  for (const id of ids) {
    if (checked[id]) done += 1;
  }
  const total = ids.length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  const meta = PLAYSTYLE_META[mode];
  return {
    mode,
    label: meta.label,
    description: meta.description,
    done,
    total,
    percent,
  };
}

/**
 * Evaluates a PreCutoffGate under the active PlaystyleMode.
 * - Permanent PONR gates hold across ALL playstyles (including Story / Zero Missables).
 * - In '100%' mode every single requiredCheckId on any gate MUST be checked before isSafe is true.
 */
export function evaluateGate(
  gate: PreCutoffGate,
  mode: PlaystyleMode,
  checked: Record<string, boolean>,
): { remainingIds: string[]; completedIds: string[]; isSafe: boolean } {
  const relevantIds =
    mode === '100%' || gate.isPermanentPonr
      ? gate.requiredCheckIds
      : gate.requiredCheckIds.filter((id) => PLAYSTYLE_SETS[mode].has(id));

  const completedIds: string[] = [];
  const remainingIds: string[] = [];

  for (const id of relevantIds) {
    if (checked[id]) {
      completedIds.push(id);
    } else {
      remainingIds.push(id);
    }
  }

  return {
    remainingIds,
    completedIds,
    isSafe: remainingIds.length === 0,
  };
}
