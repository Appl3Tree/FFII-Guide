export const LEGACY_BONUS_STORAGE_KEY = 'ff2-guide-legacy-bonus-v1';
export const MAX_LEGACY_STORAGE_BYTES = 4096;

export const ALLOWED_LEGACY_BOSS_IDS: ReadonlySet<string> = new Set([
  'sor-boss-black-knight',
  'sor-boss-zombie-borghen',
  'sor-boss-roundworm',
  'sor-boss-ultima-weapon',
  'sor-boss-black-dragon',
  'sor-boss-lucifer',
  'sor-boss-yamatano-orochi',
  'sor-boss-steel-giant',
  'sor-boss-beelzebub-soul',
  'sor-boss-light-emperor',
  'arcane-boss-phrekyos',
  'arcane-boss-deumion',
]);

function createEmptyChecked(): Record<string, boolean> {
  return Object.create(null) as Record<string, boolean>;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

const UTF8_ENCODER = new TextEncoder();

function getSafeLocalStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

export function sanitizeLegacyChecked(raw: unknown): Record<string, boolean> {
  const out = createEmptyChecked();
  if (!isPlainRecord(raw)) {
    return out;
  }
  for (const [key, val] of Object.entries(raw)) {
    if (
      val === true &&
      ALLOWED_LEGACY_BOSS_IDS.has(key) &&
      key !== '__proto__' &&
      key !== 'constructor' &&
      key !== 'prototype'
    ) {
      out[key] = true;
    }
  }
  return out;
}

export function loadLegacyBonusChecked(): Record<string, boolean> {
  const storage = getSafeLocalStorage();
  if (!storage) return createEmptyChecked();
  try {
    const raw = storage.getItem(LEGACY_BONUS_STORAGE_KEY);
    if (
      !raw ||
      raw.length > MAX_LEGACY_STORAGE_BYTES ||
      UTF8_ENCODER.encode(raw).byteLength > MAX_LEGACY_STORAGE_BYTES
    ) {
      return createEmptyChecked();
    }
    return sanitizeLegacyChecked(JSON.parse(raw));
  } catch {
    return createEmptyChecked();
  }
}

export function saveLegacyBonusChecked(checked: Record<string, boolean>): void {
  const storage = getSafeLocalStorage();
  if (!storage) return;
  try {
    const clean = sanitizeLegacyChecked(checked);
    storage.setItem(LEGACY_BONUS_STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}
