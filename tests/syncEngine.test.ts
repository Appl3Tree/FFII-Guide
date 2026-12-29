import { describe, expect, it } from 'vitest';
import {
  createDefaultState,
  MAX_CHECKED_KEYS,
  MAX_NOTES_LENGTH,
  sanitizeState,
} from '../src/lib/storage';
import {
  buildSyncConflict,
  hashState,
  isSameProgress,
  mergeStates,
  runSessionScopedWrite,
  shouldPushLocalPreferences,
  statesDiffer,
  type WriteSessionOwner,
} from '../src/lib/syncEngine';

describe('FF II syncEngine hashing, conflict diffing, and deterministic merge', () => {
  it('hashes states canonically independent of checked key insertion order and updatedAt', () => {
    const a = sanitizeState({
      checked: { 'step-03': true, 'step-01': true, 'bestiary-001': true },
      preferences: {
        theme: 'dark',
        spoilerSafe: true,
        platform: 'pixel-remaster',
      },
      notes: 'Buy Teleport and Blink Tomes in Mysidia',
      updatedAt: 1000,
    });
    const b = sanitizeState({
      checked: {
        'bestiary-001': true,
        'step-01': true,
        'step-03': true,
        'step-99': false,
      },
      preferences: {
        theme: 'dark',
        spoilerSafe: true,
        platform: 'pixel-remaster',
      },
      notes: 'Buy Teleport and Blink Tomes in Mysidia',
      updatedAt: 999_999,
    });

    expect(hashState(a)).toBe(hashState(b));
    expect(statesDiffer(a, b)).toBe(false);
  });

  it('detects differences across checked items, notes, and preferences', () => {
    const base = createDefaultState();

    const diffChecked = sanitizeState({
      ...base,
      checked: { 'step-01': true },
    });
    const diffNotes = sanitizeState({
      ...base,
      notes: 'Farm Iron Giant on Pandaemonium 5F-7F',
    });
    const diffTheme = sanitizeState({
      ...base,
      preferences: { ...base.preferences, theme: 'light' },
    });
    const diffSpoiler = sanitizeState({
      ...base,
      preferences: { ...base.preferences, spoilerSafe: false },
    });
    const diffPlatform = sanitizeState({
      ...base,
      preferences: { ...base.preferences, platform: 'gba-psp' },
    });

    expect(statesDiffer(base, diffChecked)).toBe(true);
    expect(statesDiffer(base, diffNotes)).toBe(true);
    expect(statesDiffer(base, diffTheme)).toBe(true);
    expect(statesDiffer(base, diffSpoiler)).toBe(true);
    expect(statesDiffer(base, diffPlatform)).toBe(true);

    // Preference-only differences keep isSameProgress true so UI toggles never raise false checklist conflicts.
    expect(isSameProgress(base, diffTheme)).toBe(true);
    expect(isSameProgress(base, diffSpoiler)).toBe(true);
    expect(isSameProgress(base, diffPlatform)).toBe(true);
    expect(isSameProgress(base, diffChecked)).toBe(false);
    expect(isSameProgress(base, diffNotes)).toBe(false);
  });

  it('builds sorted, sanitized SyncConflict diffs with exact onlyLocalIds and onlyCloudIds', () => {
    const local = sanitizeState({
      checked: {
        'step-04': true,
        'step-01': true,
        'bestiary-020': true,
        'step-02': true,
      },
      notes: 'Local note',
      updatedAt: 2000,
    });
    const cloud = sanitizeState({
      checked: {
        'step-01': true,
        'step-05': true,
        'bestiary-005': true,
        'step-02': true,
      },
      notes: 'Cloud note',
      updatedAt: 3000,
    });

    const conflict = buildSyncConflict(local, cloud);
    expect(conflict.onlyLocalIds).toEqual(['bestiary-020', 'step-04']);
    expect(conflict.onlyCloudIds).toEqual(['bestiary-005', 'step-05']);
    expect(conflict.localState).toEqual(local);
    expect(conflict.cloudState).toEqual(cloud);
  });

  it('merges checked maps by union, preserves local UI preferences, stamps fresh updatedAt, and deduplicates or combines notes safely', () => {
    const beforeMerge = Date.now();
    const local = sanitizeState({
      checked: { 'step-01': true, 'step-02': true, 'chest-dreadnought': true },
      preferences: {
        theme: 'light',
        spoilerSafe: true,
        platform: 'pixel-remaster',
      },
      notes: 'Swept Dreadnought chests before blowing up the engine',
      updatedAt: 5000,
    });
    const cloud = sanitizeState({
      checked: { 'step-01': true, 'step-03': true, 'bestiary-124': true },
      preferences: {
        theme: 'dark',
        spoilerSafe: false,
        platform: 'gba-psp',
      },
      notes: 'Encountered Iron Giant on Pandaemonium 6F',
      updatedAt: 8000,
    });

    const merged = mergeStates(local, cloud);
    expect(merged.schemaVersion).toBe(2);
    expect(merged.guideSlug).toBe('ff2');
    expect(merged.checked).toEqual({
      'step-01': true,
      'step-02': true,
      'step-03': true,
      'chest-dreadnought': true,
      'bestiary-124': true,
    });
    expect(merged.preferences).toEqual(local.preferences);
    expect(merged.notes).toBe(
      'Swept Dreadnought chests before blowing up the engine\n---\nEncountered Iron Giant on Pandaemonium 6F',
    );
    expect(merged.updatedAt).toBeGreaterThanOrEqual(beforeMerge);

    // Identical notes are not duplicated on merge.
    const sameNoteMerged = mergeStates(
      { ...local, notes: 'Same note' },
      { ...cloud, notes: '  Same note  ' },
    );
    expect(sameNoteMerged.notes).toBe('Same note');

    // Empty local note takes cloud note cleanly without separator.
    const emptyLocalMerged = mergeStates(
      { ...local, notes: '' },
      { ...cloud, notes: 'Cloud only' },
    );
    expect(emptyLocalMerged.notes).toBe('Cloud only');
  });

  it('caps merged notes at MAX_NOTES_LENGTH and merged checked keys at MAX_CHECKED_KEYS', () => {
    const localChecked: Record<string, boolean> = {};
    const cloudChecked: Record<string, boolean> = {};
    for (let i = 0; i < 1500; i += 1) {
      localChecked[`local-${i}`] = true;
      cloudChecked[`cloud-${i}`] = true;
    }

    const local = sanitizeState({
      checked: localChecked,
      notes: 'L'.repeat(6000),
      updatedAt: 100,
    });
    const cloud = sanitizeState({
      checked: cloudChecked,
      notes: 'C'.repeat(6000),
      updatedAt: 200,
    });

    const merged = mergeStates(local, cloud);
    expect(Object.keys(merged.checked).length).toBeLessThanOrEqual(
      MAX_CHECKED_KEYS,
    );
    expect(merged.notes.length).toBeLessThanOrEqual(MAX_NOTES_LENGTH);
    expect(merged.notes).toContain('L');
    expect(merged.notes).toContain('C');
    expect(merged.notes).toContain('\n---\n');
  });

  it('scopes the single-flight write lock to (uid, gen) so session switches never drop or stall new-user writes', async () => {
    const lock = {
      inFlight: { current: false },
      pending: { current: false },
      activePromise: { current: null as Promise<void> | null },
      activeOwner: { current: null as WriteSessionOwner | null },
    };

    let currentSession: WriteSessionOwner = { uid: 'uidA', gen: 1 };
    const drainedSessions: string[] = [];

    let markUserAStarted!: () => void;
    const userAStarted = new Promise<void>((resolve) => {
      markUserAStarted = resolve;
    });
    let releaseUserA!: () => void;
    const userAGate = new Promise<void>((resolve) => {
      releaseUserA = resolve;
    });

    const writeA = runSessionScopedWrite(
      lock,
      { uid: 'uidA', gen: 1 },
      () => currentSession.uid === 'uidA' && currentSession.gen === 1,
      async () => {
        drainedSessions.push('uidA:1:start');
        markUserAStarted();
        await userAGate;
        drainedSessions.push('uidA:1:end');
      },
    );

    await userAStarted;

    currentSession = { uid: 'uidB', gen: 2 };
    lock.pending.current = false;

    const writeB1 = runSessionScopedWrite(
      lock,
      { uid: 'uidB', gen: 2 },
      () => currentSession.uid === 'uidB' && currentSession.gen === 2,
      async () => {
        drainedSessions.push('uidB:2');
      },
    );

    const writeB2 = runSessionScopedWrite(
      lock,
      { uid: 'uidB', gen: 2 },
      () => currentSession.uid === 'uidB' && currentSession.gen === 2,
      async () => {
        drainedSessions.push('uidB:2:duplicate');
      },
    );

    releaseUserA();
    await Promise.all([writeA, writeB1, writeB2]);

    expect(drainedSessions).toEqual(['uidA:1:start', 'uidA:1:end', 'uidB:2']);
    expect(lock.inFlight.current).toBe(false);
    expect(lock.activePromise.current).toBeNull();
    expect(lock.activeOwner.current).toBeNull();
  });

  it('guards against stale local UID caches overwriting newer cloud preferences when progress matches', () => {
    expect(shouldPushLocalPreferences(false, true, 1000, 2000)).toBe(false);
    expect(shouldPushLocalPreferences(false, true, 2000, 2000)).toBe(false);
    expect(shouldPushLocalPreferences(false, false, 5000, 1000)).toBe(false);
    expect(shouldPushLocalPreferences(false, true, 3000, 2000)).toBe(true);
    expect(shouldPushLocalPreferences(true, false, 1000, 2000)).toBe(true);
  });
});
