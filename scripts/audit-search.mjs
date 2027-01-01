import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

async function loadTsModule(relPath) {
  const result = await esbuild.build({
    entryPoints: [path.join(root, relPath)],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    target: 'node20',
  });
  const code = result.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`;
  return import(dataUrl);
}

const [searchMod, walkthroughMod, bestiaryMod, chestsMod, legacyMod] = await Promise.all([
  loadTsModule('src/lib/search.ts'),
  loadTsModule('src/data/walkthrough.ts'),
  loadTsModule('src/data/bestiary.ts'),
  loadTsModule('src/data/chestsAndKeywords.ts'),
  loadTsModule('src/data/legacyBonusModes.ts'),
]);

const { buildSearchIndex, searchGuide } = searchMod;
const { WALKTHROUGH_STEPS } = walkthroughMod;
const { BESTIARY } = bestiaryMod;
const { CHEST_LOCATIONS, RARE_DROP_FARMING_MATRIX } = chestsMod;
const {
  SOUL_OF_REBIRTH_AREAS,
  SOUL_OF_REBIRTH_BOSSES,
  SOUL_OF_REBIRTH_HEROES,
  LEGACY_ULTIMATE_GEAR,
} = legacyMod;

const safeIndex = buildSearchIndex(true);
const fullIndex = buildSearchIndex(false);

assert.equal(safeIndex.length, fullIndex.length, 'Safe and full search indices must have equal cardinality');

// 1. All 7 categories populated (6 core PR + fenced Legacy Bonus) & zero duplicate search IDs
const categories = new Set(safeIndex.map((item) => item.category));
assert.deepEqual(
  [...categories].sort(),
  [
    'Achievements',
    'Bestiary',
    'Chests & Items',
    'Key Terms & Growth',
    'Legacy Bonus',
    'Magic & Shops',
    'Walkthrough',
  ],
);
const seenIds = new Set();
for (const item of safeIndex) {
  assert.ok(!seenIds.has(item.id), `Duplicate search item id: ${item.id}`);
  assert.ok(!item.title.includes('##'), `Duplicate # prefix in safe search title '${item.title}'`);
  seenIds.add(item.id);
}
for (const item of fullIndex) {
  assert.ok(!item.title.includes('##'), `Duplicate # prefix in full search title '${item.title}'`);
}

// 2. Zero spoiler leaks in spoilerSafe=true index
const redactedTerms = [
  'Dark Knight = Leon',
  'Dark Knight Leon',
  'Emperor (Pandaemonium)',
  'Hell-Born Emperor',
  'The Hell-Citadel',
  "Ricard's Final Stand",
  'returns from Hell',
  'Josef dies',
  'Minwu dies',
  'Ricard dies',
  'Josef sacrifices',
  'Minwu sacrifices',
  'Ricard sacrifices',
  'crushed by boulder',
  'boulder trap',
  'Pandaemonium',
];

for (const step of WALKTHROUGH_STEPS) {
  if (step.spoilerTitle) redactedTerms.push(step.spoilerTitle);
  for (const boss of step.bossCards ?? []) {
    if (boss.spoilerName) redactedTerms.push(boss.spoilerName);
  }
}
for (const entry of BESTIARY) {
  if (entry.spoilerName) redactedTerms.push(entry.spoilerName);
}
for (const loc of CHEST_LOCATIONS) {
  if (loc.spoilerName) redactedTerms.push(loc.spoilerName);
}
for (const boss of SOUL_OF_REBIRTH_BOSSES) {
  if (boss.spoilerName) redactedTerms.push(boss.spoilerName);
}

for (const item of safeIndex) {
  const combined = `${item.title} ${item.subtitle} ${item.keywords}`.toLowerCase();
  for (const term of redactedTerms) {
    assert.ok(
      !combined.includes(term.toLowerCase()),
      `SPOILER LEAK in spoilerSafe=true item '${item.id}': found '${term}'`,
    );
  }
}

// Per-item dynamic spoiler suppression check for Soul of Rebirth & rare-drop spoiler fields
const safeByTarget = new Map(safeIndex.map((it) => [it.targetId, `${it.title} ${it.subtitle} ${it.keywords}`]));
for (const hero of SOUL_OF_REBIRTH_HEROES) {
  const text = safeByTarget.get(hero.id) ?? '';
  assert.ok(text.length > 0, `Missing search entry for ${hero.id}`);
  assert.ok(!/\b(Minwu|Scott|Josef|Ricard|Emperor|Borghen)\b/i.test(text), `SoR hero spoiler leak on ${hero.id}`);
}
for (const area of SOUL_OF_REBIRTH_AREAS) {
  const text = safeByTarget.get(area.id) ?? '';
  assert.ok(!/\b(Minwu|Scott|Josef|Ricard|Emperor|Borghen)\b/i.test(text), `SoR area spoiler leak on ${area.id}`);
}
for (const boss of SOUL_OF_REBIRTH_BOSSES) {
  const text = safeByTarget.get(boss.id) ?? '';
  assert.ok(!/\b(Minwu|Scott|Josef|Ricard|Emperor|Borghen)\b/i.test(text), `SoR boss spoiler leak on ${boss.id}`);
}
for (const gear of LEGACY_ULTIMATE_GEAR) {
  if (gear.mode === 'Soul of Rebirth') {
    const text = safeByTarget.get(gear.id) ?? '';
    assert.ok(!/\b(Minwu|Scott|Josef|Ricard|Emperor|Borghen)\b/i.test(text), `SoR gear spoiler leak on ${gear.id}`);
  }
}
const safeFarmText = safeByTarget.get('ref-rare-drop-farming') ?? '';
for (const target of RARE_DROP_FARMING_MATRIX) {
  if (target.spoilerZone && target.spoilerZone !== target.zone) {
    assert.ok(!safeFarmText.toLowerCase().includes(target.spoilerZone.toLowerCase()), `spoilerZone leak on ${target.id}`);
  }
}

// Also check walkthrough safe prose (including directions) never leaks Pandaemonium or boulder trap
for (const step of WALKTHROUGH_STEPS) {
  const safeProse = [
    step.actTitle,
    step.title,
    step.location,
    step.summary,
    step.guestWarning ?? '',
    ...step.directions,
    ...step.pickupChecks.map((p) => `${p.label} ${p.location}`),
    ...(step.bossCards ?? []).map((b) => b.name),
    step.gate ? `${step.gate.title} ${step.gate.warning}` : '',
  ]
    .join(' ')
    .toLowerCase();
  assert.ok(
    !safeProse.includes('pandaemonium'),
    `SPOILER LEAK in walkthrough safe prose '${step.id}': found 'Pandaemonium'`,
  );
  assert.ok(
    !safeProse.includes('boulder trap'),
    `SPOILER LEAK in walkthrough safe prose '${step.id}': found 'boulder trap'`,
  );
}

// Specifically check #128 & loc-pandaemonium do not expose Emperor or Pandaemonium when spoilerSafe=true
const safe128 = safeIndex.find((item) => item.targetId === 'bestiary-128');
assert.ok(safe128, 'Missing bestiary-128 in safe index');
assert.equal(safe128.title, '#128 The Sovereign of the Final Citadel');
assert.ok(!safe128.title.toLowerCase().includes('emperor'), '#128 leaked Emperor in spoilerSafe=true!');
assert.ok(!safe128.title.toLowerCase().includes('pandaemonium'), '#128 leaked Pandaemonium in spoilerSafe=true!');

const full128 = fullIndex.find((item) => item.targetId === 'bestiary-128');
assert.equal(full128.title, '#128 Emperor (Pandaemonium)');

const safeLocFinal = safeIndex.find((item) => item.targetId === 'loc-pandaemonium');
assert.ok(safeLocFinal, 'Missing loc-pandaemonium in safe index');
assert.equal(safeLocFinal.title, 'Final Citadel (10 chests)');
const fullLocFinal = fullIndex.find((item) => item.targetId === 'loc-pandaemonium');
assert.equal(fullLocFinal.title, 'Castle Pandaemonium (10 chests)');

// 3. Spoiler queries return 0 hits when spoilerSafe=true, and >=1 hit when spoilerSafe=false
assert.equal(searchGuide('boulder trap', true).length, 0, "Expected 0 results for 'boulder trap' in spoilerSafe=true");
for (const secretQuery of [
  'Dark Knight Leon',
  'Emperor (Pandaemonium)',
  'Hell-Born Emperor',
  'Pandaemonium',
  'Castle Pandaemonium',
  "Ricard's Final Stand",
]) {
  const safeHits = searchGuide(secretQuery, true);
  assert.equal(
    safeHits.length,
    0,
    `Expected 0 results for '${secretQuery}' in spoilerSafe=true, got ${safeHits.length}`,
  );
  const fullHits = searchGuide(secretQuery, false);
  assert.ok(
    fullHits.length > 0,
    `Expected >=1 result for '${secretQuery}' in spoilerSafe=false, got 0`,
  );
}

// 4. Empty/whitespace queries return curated spoiler-safe quick jumps spanning all 6 categories
const safeQuickJumps = searchGuide('', true, 24);
const whitespaceQuickJumps = searchGuide('   ', true, 24);
assert.ok(safeQuickJumps.length >= 6 && safeQuickJumps.length <= 24);
assert.deepEqual(whitespaceQuickJumps, safeQuickJumps, 'Whitespace query must match empty quick jumps');
assert.deepEqual(
  [...new Set(safeQuickJumps.map((r) => r.category))].sort(),
  [
    'Achievements',
    'Bestiary',
    'Chests & Items',
    'Key Terms & Growth',
    'Magic & Shops',
    'Walkthrough',
  ],
  'Quick jumps must span all 6 guide categories',
);
assert.equal(
  safeQuickJumps.find((r) => r.targetId === 'bestiary-128')?.title,
  '#128 The Sovereign of the Final Citadel',
  'Quick jumps must respect spoilerSafe=true',
);
assert.equal(
  searchGuide('', false, 24).find((r) => r.targetId === 'bestiary-128')?.title,
  '#128 Emperor (Pandaemonium)',
  'Quick jumps must reveal spoiler names when spoilerSafe=false',
);
assert.equal(searchGuide('', true, 6).length, 6, 'Empty query must respect limit');

// 5. Core player queries succeed under spoilerSafe=true
assert.ok(searchGuide('Iron Giant', true).some((r) => r.targetId === 'bestiary-124'));
assert.ok(searchGuide('Blood Sword', true).some((r) => r.targetId === 'item-weapon-blood-sword'));
assert.ok(searchGuide('Excalibur', true).some((r) => r.targetId === 'ach-sword-of-myth'));
assert.ok(searchGuide('Masamune', true).some((r) => r.targetId === 'item-weapon-masamune'));
assert.ok(searchGuide('Ultima Tome', true).some((r) => r.targetId === 'tome-white-ultima'));
assert.ok(searchGuide('Rebel Camp', true).some((r) => r.targetId === 'step-10-coliseum-rebel-camp'));
assert.ok(searchGuide('Yoichi Bow', true).some((r) => r.targetId === 'item-weapon-yoichi-bow'));
assert.ok(searchGuide("Hermes's Shoes", true).some((r) => r.targetId === 'item-battle-hermess-shoes'));
assert.ok(searchGuide('Minwu', true).some((r) => r.targetId === 'guest-minwu'));
assert.ok(searchGuide('Gordon 154%', true).some((r) => r.targetId === 'guest-gordon'));
assert.ok(searchGuide('Leila', true).some((r) => r.targetId === 'guest-leila'));
assert.ok(searchGuide('Leon', true).some((r) => r.targetId === 'guest-leon'));
assert.ok(searchGuide('Magic Interference', true).some((r) => r.targetId === 'ref-magic-interference'));
assert.ok(searchGuide('860', true).some((r) => r.targetId === 'ref-stat-growth-xp'));
assert.ok(searchGuide('Reusable Battle-Cast', true).some((r) => r.targetId === 'ref-reusable-cast-weapons'));
assert.ok(searchGuide('Rare Drop Farming', true).some((r) => r.targetId === 'ref-rare-drop-farming'));
assert.ok(searchGuide('Esuna Lv.8 KO', true).some((r) => r.targetId === 'tome-white-esuna'));
assert.ok(searchGuide('Dragon Shield', true).some((r) => r.targetId === 'item-armor-dragon-shield'));

// 6. Legacy Edition Bonus Modes search probes (spoiler-safe & full)
assert.ok(searchGuide('Machanon', true).some((r) => r.targetId === 'sor-machanon'));
assert.ok(searchGuide('Raqia', true).some((r) => r.targetId === 'sor-unknown-cave'));
assert.ok(searchGuide('Arubboth', true).some((r) => r.targetId === 'sor-unknown-palace'));
assert.ok(searchGuide('Ultima Weapon', true).some((r) => r.targetId === 'sor-boss-ultima-weapon'));
assert.ok(searchGuide('Phrekyos', true).some((r) => r.targetId === 'arcane-boss-phrekyos'));
assert.ok(searchGuide('Deumion', true).some((r) => r.targetId === 'arcane-boss-deumion'));
assert.ok(searchGuide('Ragnarok', true).some((r) => r.targetId === 'legacy-gear-ragnarok'));
assert.ok(searchGuide('Destroy Tome', true).some((r) => r.targetId === 'legacy-gear-destroy-tome'));
assert.ok(searchGuide('Guardian', true).some((r) => r.targetId === 'arcane-kw-45'));
assert.ok(searchGuide('Ogrekiller', true).some((r) => r.targetId === 'sor-machanon'));
assert.ok(searchGuide('Returning Hero', true).some((r) => r.targetId === 'sor-hero-2'));
for (const legacySecret of [
  'Zombie Borghen',
  'Emperor (Light / Heaven)',
  'Arubboth Emperor',
  'Stardust Rod Minwu',
  'Wild Rose Arubboth Scott',
  'Bracers Josef',
  'Wyvern Lance Arubboth Ricard',
]) {
  assert.equal(
    searchGuide(legacySecret, true).length,
    0,
    `Expected 0 hits for legacy spoiler '${legacySecret}' when spoilerSafe=true`,
  );
  assert.ok(
    searchGuide(legacySecret, false).length >= 1,
    `Expected >= 1 hit for legacy spoiler '${legacySecret}' when spoilerSafe=false`,
  );
}
const safeSorFinal = safeIndex.find((r) => r.targetId === 'sor-boss-light-emperor');
assert.ok(safeSorFinal, 'Missing sor-boss-light-emperor in safe index');
assert.ok(
  !`${safeSorFinal.title} ${safeSorFinal.subtitle} ${safeSorFinal.keywords}`.toLowerCase().includes('emperor'),
  'sor-boss-light-emperor leaked Emperor in spoilerSafe=true!',
);

console.log(
  `[audit-search] PASS — ${safeIndex.length} indexed items across 7 categories (6 core PR + fenced Legacy Bonus), zero spoiler leaks in spoilerSafe=true, all spoiler & player queries verified.`,
);
