import { afterEach, beforeEach, describe, expect, it } from 'vitest';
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
} from '../src/data/legacyBonusModes';
import { ALL_PROGRESS_IDS, getPlaystyleIds } from '../src/data/progressIds';
import {
  COMPANION_KEY,
  loadCompanionState,
  updateCompanion,
} from '../src/lib/companionStorage';
import {
  ALLOWED_LEGACY_BOSS_IDS,
  LEGACY_BONUS_STORAGE_KEY,
  loadLegacyBonusChecked,
  MAX_LEGACY_STORAGE_BYTES,
  sanitizeLegacyChecked,
  saveLegacyBonusChecked,
} from '../src/lib/legacyBonusStorage';
import {
  createDefaultState,
  loadLocalState,
  saveLocalState,
  STORAGE_KEY,
} from '../src/lib/storage';

const SPOILER_FIELD_KEYS: Readonly<Record<string, true>> = {
  spoilerDetail: true,
  spoilerName: true,
  joinPointSpoiler: true,
  carryOverRuleSpoiler: true,
  recommendedPrepSpoiler: true,
  spoilerTrueNameNote: true,
  summarySpoiler: true,
  strategySpoiler: true,
  characterSpoiler: true,
  howToObtainSpoiler: true,
};

function collectStrings(
  value: unknown,
  options: { skipSpoilerFields: boolean; skipIds?: boolean },
  path = 'root',
  out: Array<{ path: string; text: string }> = [],
): Array<{ path: string; text: string }> {
  if (typeof value === 'string') {
    out.push({ path, text: value });
    return out;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) =>
      collectStrings(item, options, `${path}[${index}]`, out),
    );
    return out;
  }
  if (typeof value === 'object' && value !== null) {
    for (const [key, nested] of Object.entries(value)) {
      if (options.skipSpoilerFields && SPOILER_FIELD_KEYS[key] === true) continue;
      if (options.skipIds && key === 'id') continue;
      collectStrings(nested, options, `${path}.${key}`, out);
    }
  }
  return out;
}

class MemoryStorage implements Storage {
  private readonly store = new Map<string, string>();

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.has(key) ? (this.store.get(key) ?? null) : null;
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

let originalWindowDescriptor: PropertyDescriptor | undefined;
let mockStorage: MemoryStorage;

function installMockWindow(storage: Storage | (() => Storage)): void {
  const mockWin: Record<string, unknown> = {};
  if (typeof storage === 'function') {
    Object.defineProperty(mockWin, 'localStorage', {
      configurable: true,
      get: storage,
    });
  } else {
    Object.defineProperty(mockWin, 'localStorage', {
      configurable: true,
      value: storage,
    });
  }
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    writable: true,
    value: mockWin,
  });
}

describe('legacyBonusModes data catalog — cardinalities & schema', () => {
  it('matches exact verified cardinalities across every exported dataset', () => {
    expect(LEGACY_EDITION_MATRIX).toHaveLength(6);
    expect(SOUL_OF_REBIRTH_RULES).toHaveLength(7);
    expect(SOUL_OF_REBIRTH_HEROES).toHaveLength(4);
    expect(SOUL_OF_REBIRTH_AREAS).toHaveLength(4);
    expect(SOUL_OF_REBIRTH_BOSSES).toHaveLength(10);
    expect(ARCANE_LABYRINTH_RULES).toHaveLength(6);
    expect(ARCANE_ENTRANCES).toHaveLength(4);
    expect(ARCANE_ZERO_ENCOUNTER_PAIRS).toHaveLength(5);
    expect(ARCANE_KEYWORD_CATEGORIES).toEqual([
      'Life & Nature',
      'Matter & Materials',
      'Magic & Spirits',
      'Locations',
      'No Category',
    ]);
    expect(ARCANE_KEYWORDS).toHaveLength(45);
    expect(ARCANE_BOSSES).toHaveLength(2);
    expect(LEGACY_ULTIMATE_GEAR).toHaveLength(15);
    expect(ALL_LEGACY_BOSS_IDS).toHaveLength(12);
  });

  it('encodes exact edition availability for GBA, PSP, delisted mobile, Pixel Remaster, Java, and classics', () => {
    const gba = LEGACY_EDITION_MATRIX.find((r) => r.edition.includes('Dawn of Souls'));
    const psp = LEGACY_EDITION_MATRIX.find((r) => r.edition.includes('PSP'));
    const delistedMobile = LEGACY_EDITION_MATRIX.find(
      (r) => r.edition.includes('Delisted iOS') && r.edition.includes('Delisted Android'),
    );
    const pixelRemaster = LEGACY_EDITION_MATRIX.find((r) =>
      r.edition.includes('Pixel Remaster'),
    );
    const javaMobile = LEGACY_EDITION_MATRIX.find((r) => r.edition.includes('Java Mobile'));
    const classics = LEGACY_EDITION_MATRIX.find(
      (r) =>
        r.edition.includes('NES') &&
        r.edition.includes('WonderSwan') &&
        r.edition.includes('PS1'),
    );

    expect(gba).toMatchObject({ soulOfRebirth: true, arcaneLabyrinth: false });
    expect(psp).toMatchObject({ soulOfRebirth: true, arcaneLabyrinth: true });
    expect(delistedMobile).toMatchObject({ soulOfRebirth: true, arcaneLabyrinth: true });
    expect(pixelRemaster).toMatchObject({ soulOfRebirth: false, arcaneLabyrinth: false });
    expect(javaMobile).toMatchObject({ soulOfRebirth: false, arcaneLabyrinth: false });
    expect(classics).toMatchObject({ soulOfRebirth: false, arcaneLabyrinth: false });
  });

  it('has exact IDs for heroes, areas, bosses, entrances, 45 sequential Key Terms, and 15 gear entries', () => {
    expect(SOUL_OF_REBIRTH_HEROES.map((h) => h.id)).toEqual([
      'sor-hero-1',
      'sor-hero-2',
      'sor-hero-3',
      'sor-hero-4',
    ]);
    expect(SOUL_OF_REBIRTH_AREAS.map((a) => a.id)).toEqual([
      'sor-unknown-cave',
      'sor-machanon',
      'sor-chamber-of-the-seal',
      'sor-unknown-palace',
    ]);
    expect(SOUL_OF_REBIRTH_BOSSES.map((b) => b.id)).toEqual([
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
    ]);
    expect(ARCANE_ENTRANCES.map((e) => e.id)).toEqual([
      'arcane-nw',
      'arcane-ne',
      'arcane-south',
      'arcane-sanctuary',
    ]);
    expect(ARCANE_BOSSES.map((b) => b.id)).toEqual([
      'arcane-boss-phrekyos',
      'arcane-boss-deumion',
    ]);
    expect(LEGACY_ULTIMATE_GEAR.map((g) => g.id)).toEqual([
      'legacy-gear-wyvern-lance',
      'legacy-gear-wild-rose',
      'legacy-gear-stardust-rod',
      'legacy-gear-bracers',
      'legacy-gear-ragnarok',
      'legacy-gear-artemis-bow',
      'legacy-gear-gigantaxe',
      'legacy-gear-longinus',
      'legacy-gear-staff-of-light',
      'legacy-gear-dragon-claws',
      'legacy-gear-gungnir',
      'legacy-gear-dancing-dagger',
      'legacy-gear-abels-lance',
      'legacy-gear-destroy-tome',
      'legacy-gear-revive-tome',
    ]);

    const validCategories = new Set<string>(ARCANE_KEYWORD_CATEGORIES);
    ARCANE_KEYWORDS.forEach((kw, index) => {
      const expectedNum = index + 1;
      const expectedId = `arcane-kw-${String(expectedNum).padStart(2, '0')}`;
      expect(kw.number).toBe(expectedNum);
      expect(kw.id).toBe(expectedId);
      expect(validCategories.has(kw.category)).toBe(true);
    });

    const storyKeywords = ARCANE_KEYWORDS.filter((k) => k.kind === 'Main Story');
    const exclusiveKeywords = ARCANE_KEYWORDS.filter(
      (k) => k.kind === 'Labyrinth Exclusive',
    );
    expect(storyKeywords).toHaveLength(15);
    expect(exclusiveKeywords).toHaveLength(30);
    expect(new Set(ARCANE_KEYWORDS.map((k) => k.term)).size).toBe(45);
  });
});

describe('Pixel Remaster 293-ID isolation', () => {
  it('keeps ALL_PROGRESS_IDS and 100% playstyle locked at 293 with zero legacy ID overlap', () => {
    expect(ALL_PROGRESS_IDS).toHaveLength(293);
    expect(getPlaystyleIds('100%')).toHaveLength(293);

    const progressSet = new Set(ALL_PROGRESS_IDS);
    const legacyIds = [
      ...SOUL_OF_REBIRTH_RULES.map((r) => r.id),
      ...SOUL_OF_REBIRTH_HEROES.map((h) => h.id),
      ...SOUL_OF_REBIRTH_AREAS.map((a) => a.id),
      ...SOUL_OF_REBIRTH_BOSSES.map((b) => b.id),
      ...ARCANE_LABYRINTH_RULES.map((r) => r.id),
      ...ARCANE_ENTRANCES.map((e) => e.id),
      ...ARCANE_KEYWORDS.map((k) => k.id),
      ...ARCANE_BOSSES.map((b) => b.id),
      ...LEGACY_ULTIMATE_GEAR.map((g) => g.id),
    ];

    expect(new Set(legacyIds).size).toBe(legacyIds.length);
    for (const id of [...legacyIds, ...ALL_LEGACY_BOSS_IDS]) {
      expect(progressSet.has(id)).toBe(false);
    }
  });
});

describe('Ground-truth accuracy invariants', () => {
  it('verifies Raqia B1–B6, Machanon 4 shops, Chamber of the Seal, and Arubboth 1F–10F', () => {
    const cave = SOUL_OF_REBIRTH_AREAS.find((a) => a.id === 'sor-unknown-cave');
    expect(cave?.floors).toContain('B1–B6');
    expect(cave?.trueNameNote).toContain('Raqia');
    expect(cave?.shopsSummary?.[0]?.shop).toContain('Waterfall');
    expect(cave?.shopsSummary?.[0]?.inventory).toContain('Berserk Tome');
    expect(cave?.shopsSummary?.[0]?.inventory).toContain('Flare Tome');

    const machanon = SOUL_OF_REBIRTH_AREAS.find((a) => a.id === 'sor-machanon');
    expect(machanon?.shopsSummary).toHaveLength(4);

    const seal = SOUL_OF_REBIRTH_AREAS.find((a) => a.id === 'sor-chamber-of-the-seal');
    expect(seal?.routeAndChests.join(' ')).toContain('3 × Ultima Level × (Spirit + 100)');

    const palace = SOUL_OF_REBIRTH_AREAS.find((a) => a.id === 'sor-unknown-palace');
    expect(palace?.floors).toContain('1F–10F');
    expect(palace?.name).toContain('Arubboth');
    const doorText = palace?.routeAndChests.join(' ') ?? '';
    expect(doorText).toContain('1st door from right → 5F Wyvern Lance');
    expect(doorText).toContain('1st door from left → 6F Ribbon');
  });

  it('verifies boss HP, Bracers +99 bonuses, Phrekyos #170 Blood Sword immunity, Deumion 30,000 HP, and post-Deumion farming', () => {
    // Ensure bare numeric bestiaryNo & HP values so views/search formatting (`#${bestiaryNo}`, `HP ${hp}`) never double-prefix
    for (const boss of SOUL_OF_REBIRTH_BOSSES) {
      expect(boss.bestiaryNo).toMatch(/^\d{3}$/);
      expect(boss.hp).not.toMatch(/\bHP\b/i);
    }

    const roundworm = SOUL_OF_REBIRTH_BOSSES.find((b) => b.id === 'sor-boss-roundworm');
    expect(roundworm?.bestiaryNo).toBe('168');
    expect(roundworm?.hp).toBe('2,000');

    const ultimaWeapon = SOUL_OF_REBIRTH_BOSSES.find(
      (b) => b.id === 'sor-boss-ultima-weapon',
    );
    expect(ultimaWeapon?.bestiaryNo).toBe('169');
    expect(ultimaWeapon?.hp).toBe('15,000');

    const lightEmperor = SOUL_OF_REBIRTH_BOSSES.find(
      (b) => b.id === 'sor-boss-light-emperor',
    );
    expect(lightEmperor?.bestiaryNo).toBe('162');
    expect(lightEmperor?.hp).toBe('25,000');
    expect(lightEmperor?.spoilerName).toBe('Emperor (Light / Heaven)');

    const bracers = LEGACY_ULTIMATE_GEAR.find((g) => g.id === 'legacy-gear-bracers');
    expect(bracers?.statsAndBonuses).toContain('Defense 30');
    expect(bracers?.statsAndBonuses).toContain('Evasion -5%');
    expect(bracers?.statsAndBonuses).toContain('Magic Defense 34%');
    expect(bracers?.statsAndBonuses).toContain('+99 Accuracy');
    expect(bracers?.statsAndBonuses).toContain('+99 Strength');
    expect(bracers?.statsAndBonuses).toContain('+99 Stamina');
    expect(bracers?.statsAndBonuses).toContain('Spectral');

    const phrekyos = ARCANE_BOSSES.find((b) => b.id === 'arcane-boss-phrekyos');
    expect(phrekyos?.bestiaryLabel).toContain('#170');
    expect(phrekyos?.scalingOrMoves).toHaveLength(7);
    expect(phrekyos?.affinitiesAndImmunities).toContain('Blood Sword');
    expect(phrekyos?.affinitiesAndImmunities.toLowerCase()).toContain('immune');

    const deumion = ARCANE_BOSSES.find((b) => b.id === 'arcane-boss-deumion');
    expect(deumion?.hpAndStats).toContain('30,000 HP');
    expect(deumion?.bestiaryLabel).toContain('No Bestiary Entry');
    expect(deumion?.affinitiesAndImmunities).toContain('Blood Sword');
    expect(deumion?.rewardRule).toContain('does NOT stop weapon farming');

    const destroyTome = LEGACY_ULTIMATE_GEAR.find(
      (g) => g.id === 'legacy-gear-destroy-tome',
    );
    const reviveTome = LEGACY_ULTIMATE_GEAR.find(
      (g) => g.id === 'legacy-gear-revive-tome',
    );
    expect(destroyTome?.caveat).toContain('MUTUALLY EXCLUSIVE');
    expect(destroyTome?.caveat).toContain('Weapon farming STILL works');
    expect(reviveTome?.caveat).toContain('MUTUALLY EXCLUSIVE');
    expect(reviveTome?.caveat).toContain('no Bestiary entry');
  });
});

describe('Spoiler-safe mode & plain 13+ player-voice hygiene', () => {
  const ALL_EXPORTS = {
    LEGACY_EDITION_MATRIX,
    SOUL_OF_REBIRTH_RULES,
    SOUL_OF_REBIRTH_HEROES,
    SOUL_OF_REBIRTH_AREAS,
    SOUL_OF_REBIRTH_BOSSES,
    ARCANE_LABYRINTH_RULES,
    ARCANE_ENTRANCES,
    ARCANE_ZERO_ENCOUNTER_PAIRS,
    ARCANE_KEYWORD_CATEGORIES,
    ARCANE_KEYWORDS,
    ARCANE_BOSSES,
    LEGACY_ULTIMATE_GEAR,
  };

  it('contains zero spoiler leaks in any non-spoiler field across the entire module', () => {
    const safeStrings = collectStrings(ALL_EXPORTS, {
      skipSpoilerFields: true,
      skipIds: true,
    });

    const forbiddenSpoilers = [
      'pandaemonium',
      'josef dies',
      'minwu dies',
      'ricard dies',
      'sacrifices',
      'sacrificed',
      'boulder trap',
      'crushed by boulder',
      'dark knight leon',
      'dark knight = leon',
      'returns from hell',
      'hell-born emperor',
      'the hell-citadel',
      "ricard's final stand",
      'zombie borghen',
      'borghen',
      'light emperor',
      'emperor',
    ];

    for (const { path, text } of safeStrings) {
      const lower = text.toLowerCase();
      for (const term of forbiddenSpoilers) {
        expect(
          lower.includes(term),
          `Spoiler leak '${term}' in non-spoiler field ${path}: ${text}`,
        ).toBe(false);
      }
    }

    // Soul of Rebirth non-spoiler fields must never leak the 4 returning heroes' names
    const sorSafeStrings = collectStrings(
      {
        SOUL_OF_REBIRTH_RULES,
        SOUL_OF_REBIRTH_HEROES,
        SOUL_OF_REBIRTH_AREAS,
        SOUL_OF_REBIRTH_BOSSES,
        sorGear: LEGACY_ULTIMATE_GEAR.filter((g) => g.mode === 'Soul of Rebirth'),
      },
      { skipSpoilerFields: true, skipIds: true },
    );
    for (const { path, text } of sorSafeStrings) {
      for (const heroName of ['Minwu', 'Scott', 'Josef', 'Ricard']) {
        expect(
          new RegExp(`\\b${heroName}\\b`, 'i').test(text),
          `Soul of Rebirth hero spoiler '${heroName}' leaked in ${path}: ${text}`,
        ).toBe(false);
      }
    }

    // Confirm spoiler fields do populate unredacted facts when spoilerSafe is off
    expect(SOUL_OF_REBIRTH_HEROES.map((h) => h.spoilerName).join(' ')).toContain('Minwu');
    expect(SOUL_OF_REBIRTH_HEROES.map((h) => h.spoilerName).join(' ')).toContain('Scott');
    expect(SOUL_OF_REBIRTH_HEROES.map((h) => h.spoilerName).join(' ')).toContain('Josef');
    expect(SOUL_OF_REBIRTH_HEROES.map((h) => h.spoilerName).join(' ')).toContain('Ricard');
    expect(
      SOUL_OF_REBIRTH_BOSSES.find((b) => b.id === 'sor-boss-zombie-borghen')?.spoilerName,
    ).toBe('Zombie Borghen');
  });

  it('uses plain 13+ player voice with zero forbidden acronyms or dev jargon in every field', () => {
    const allCopy = collectStrings(ALL_EXPORTS, {
      skipSpoilerFields: false,
      skipIds: true,
    });

    const forbiddenJargon =
      /\b(?:AoE|DPS|RNG|MDEF|M\.DEF|EVA|ACC|ATK|DEF|STR|SPR|INT|STA|AGL|MAG|datamined|PONRs?|canonical|hydration|telemetry|monolith|payload|schema|bi-directional|unverified|TODO|TBD|single-source|GameFAQs|Firestore|localStorage|JSON|BiS|QoL)\b/;
    const forbiddenJargonCaseInsensitive =
      /\b(?:datamined|ponrs?|canonical|hydration|telemetry|monolith|payload|schema|bi-directional|unverified|single-source|gamefaqs|firestore|localstorage)\b/i;

    for (const { path, text } of allCopy) {
      expect(
        forbiddenJargon.test(text),
        `Forbidden jargon/acronym in ${path}: ${text}`,
      ).toBe(false);
      expect(
        forbiddenJargonCaseInsensitive.test(text),
        `Forbidden jargon in ${path}: ${text}`,
      ).toBe(false);

      // 'unknown' is only permitted inside the official names 'Unknown Cave' and 'Unknown Palace'
      const strippedOfficial = text.replace(/Unknown (?:Cave|Palace)/g, '');
      expect(
        /\bunknown\b/i.test(strippedOfficial),
        `Non-place-name 'unknown' in ${path}: ${text}`,
      ).toBe(false);
    }
  });
});

describe('legacyBonusStorage security, resilience & isolation', () => {
  beforeEach(() => {
    originalWindowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
    mockStorage = new MemoryStorage();
    installMockWindow(mockStorage);
  });

  afterEach(() => {
    if (originalWindowDescriptor) {
      Object.defineProperty(globalThis, 'window', originalWindowDescriptor);
    } else {
      delete (globalThis as Record<string, unknown>).window;
    }
  });

  it('maintains exact 12-ID parity between ALLOWED_LEGACY_BOSS_IDS and ALL_LEGACY_BOSS_IDS', () => {
    expect(ALLOWED_LEGACY_BOSS_IDS.size).toBe(12);
    expect([...ALLOWED_LEGACY_BOSS_IDS].sort()).toEqual([...ALL_LEGACY_BOSS_IDS].sort());
    expect(LEGACY_BONUS_STORAGE_KEY).not.toBe(STORAGE_KEY);
    expect(LEGACY_BONUS_STORAGE_KEY).not.toBe(COMPANION_KEY);
    expect(MAX_LEGACY_STORAGE_BYTES).toBe(4096);
  });

  it('round-trips allowlisted IDs and rejects unknown, Pixel Remaster, and non-true values', () => {
    saveLegacyBonusChecked({
      'sor-boss-light-emperor': true,
      'arcane-boss-phrekyos': true,
      'arcane-boss-deumion': false,
      'step-01-altair': true,
      'bestiary-128': true,
      'not-a-real-boss': true,
    });

    const loaded = loadLegacyBonusChecked();
    expect(Object.getPrototypeOf(loaded)).toBeNull();
    expect(Object.keys(loaded).sort()).toEqual([
      'arcane-boss-phrekyos',
      'sor-boss-light-emperor',
    ]);
    expect(loaded['sor-boss-light-emperor']).toBe(true);
    expect(loaded['arcane-boss-phrekyos']).toBe(true);
    expect(loaded['arcane-boss-deumion']).toBeUndefined();
    expect(loaded['step-01-altair']).toBeUndefined();

    expect(sanitizeLegacyChecked(null)).toEqual({});
    expect(sanitizeLegacyChecked(undefined)).toEqual({});
    expect(sanitizeLegacyChecked(['sor-boss-light-emperor'])).toEqual({});
    expect(sanitizeLegacyChecked('sor-boss-light-emperor')).toEqual({});
    expect(sanitizeLegacyChecked(new Date())).toEqual({});
    expect(
      sanitizeLegacyChecked({
        'sor-boss-roundworm': 'true',
        'sor-boss-ultima-weapon': 1,
        'sor-boss-black-knight': true,
      }),
    ).toEqual({ 'sor-boss-black-knight': true });
  });

  it('defends against prototype-pollution payloads in both sanitize and localStorage load', () => {
    const hostileJson =
      '{"__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}},"prototype":true,"sor-boss-ultima-weapon":true}';
    const sanitized = sanitizeLegacyChecked(JSON.parse(hostileJson));
    expect(Object.getPrototypeOf(sanitized)).toBeNull();
    expect(Object.keys(sanitized)).toEqual(['sor-boss-ultima-weapon']);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();

    mockStorage.setItem(LEGACY_BONUS_STORAGE_KEY, hostileJson);
    const loaded = loadLegacyBonusChecked();
    expect(Object.getPrototypeOf(loaded)).toBeNull();
    expect(Object.keys(loaded)).toEqual(['sor-boss-ultima-weapon']);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it('enforces the 4 KiB byte cap and survives corrupt JSON, throwing storage, quota errors, and missing window', () => {
    const oversized = `{"sor-boss-light-emperor":true${' '.repeat(MAX_LEGACY_STORAGE_BYTES)}}`;
    expect(oversized.length).toBeGreaterThan(MAX_LEGACY_STORAGE_BYTES);
    mockStorage.setItem(LEGACY_BONUS_STORAGE_KEY, oversized);
    expect(Object.keys(loadLegacyBonusChecked())).toHaveLength(0);

    mockStorage.setItem(LEGACY_BONUS_STORAGE_KEY, '{not valid json');
    expect(Object.keys(loadLegacyBonusChecked())).toHaveLength(0);

    // Throwing window.localStorage getter
    installMockWindow(() => {
      throw new Error('SecurityError');
    });
    expect(Object.keys(loadLegacyBonusChecked())).toHaveLength(0);
    expect(() =>
      saveLegacyBonusChecked({ 'sor-boss-light-emperor': true }),
    ).not.toThrow();

    // Throwing getItem and quota-exceeded setItem
    const hostileStorage: Storage = {
      length: 0,
      clear: () => undefined,
      key: () => null,
      removeItem: () => undefined,
      getItem: () => {
        throw new Error('ReadError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    installMockWindow(hostileStorage);
    expect(Object.keys(loadLegacyBonusChecked())).toHaveLength(0);
    expect(() => saveLegacyBonusChecked({ 'arcane-boss-deumion': true })).not.toThrow();

    // SSR / missing window
    delete (globalThis as Record<string, unknown>).window;
    expect(Object.keys(loadLegacyBonusChecked())).toHaveLength(0);
    expect(() => saveLegacyBonusChecked({ 'arcane-boss-deumion': true })).not.toThrow();
  });

  it('is strictly isolated from main guide STORAGE_KEY and COMPANION_KEY', () => {
    const mainState = {
      ...createDefaultState(),
      checked: { 'step-01-altair': true },
      updatedAt: 123456,
    };
    saveLocalState(mainState);
    updateCompanion({ playstyle: 'platinum', currentLabel: 'Act 1' });

    saveLegacyBonusChecked({
      'sor-boss-light-emperor': true,
      'arcane-boss-deumion': true,
    });

    // Main guide and companion states remain untouched
    expect(loadLocalState().checked).toEqual({ 'step-01-altair': true });
    expect(loadCompanionState().playstyle).toBe('platinum');
    expect(mockStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(mockStorage.getItem(COMPANION_KEY)).toContain('"platinum"');

    // Mutating main guide & companion states never touches legacy bonus key
    saveLocalState({ ...mainState, checked: { 'step-02-fynn': true } });
    updateCompanion({ playstyle: '100%' });
    expect(loadLegacyBonusChecked()).toEqual({
      'sor-boss-light-emperor': true,
      'arcane-boss-deumion': true,
    });
  });
});
