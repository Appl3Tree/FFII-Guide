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

const [
  walkthroughMod,
  bestiaryMod,
  itemsMod,
  magicMod,
  chestsMod,
  achMod,
  progressMod,
  legacyMod,
  legacyStorageMod,
] = await Promise.all([
  loadTsModule('src/data/walkthrough.ts'),
  loadTsModule('src/data/bestiary.ts'),
  loadTsModule('src/data/itemsEncyclopedia.ts'),
  loadTsModule('src/data/magicAndShops.ts'),
  loadTsModule('src/data/chestsAndKeywords.ts'),
  loadTsModule('src/data/achievementsAndEditions.ts'),
  loadTsModule('src/data/progressIds.ts'),
  loadTsModule('src/data/legacyBonusModes.ts'),
  loadTsModule('src/lib/legacyBonusStorage.ts'),
]);

const { WALKTHROUGH_STEPS, WALKTHROUGH_BY_ID } = walkthroughMod;
const { BESTIARY, BESTIARY_BY_NO } = bestiaryMod;
const { ITEMS_ENCYCLOPEDIA, ITEM_BY_ID } = itemsMod;
const { MAGIC_TOMES, TOME_BY_ID, TOWN_SHOPS, TOWN_SHOP_BY_ID } = magicMod;
const {
  CHEST_LOCATIONS,
  CHEST_LOCATION_BY_ID,
  KEY_TERMS,
  KEY_TERM_BY_ID,
  GROWTH_TIPS,
  GUEST_DOSSIERS,
  GUEST_DOSSIER_BY_ID,
  MAGIC_INTERFERENCE_WEAPONS,
  MAGIC_INTERFERENCE_ARMOR,
  PR_STAT_GROWTH_RULES,
  SKILL_MASTERY_THRESHOLDS,
  SKILL_MASTERY_FORMULA,
  PR_ULTIMA_BREAKDOWN,
  REUSABLE_CAST_WEAPONS,
  RARE_DROP_FARMING_MATRIX,
} = chestsMod;
const { ACHIEVEMENTS, ACHIEVEMENT_BY_ID, EDITION_DELTAS } = achMod;
const { ALL_PROGRESS_IDS, PROGRESS_LABELS, getPlaystyleIds } = progressMod;
const {
  LEGACY_EDITION_MATRIX,
  SOUL_OF_REBIRTH_HEROES,
  SOUL_OF_REBIRTH_AREAS,
  SOUL_OF_REBIRTH_BOSSES,
  ARCANE_ENTRANCES,
  ARCANE_ZERO_ENCOUNTER_PAIRS,
  ARCANE_KEYWORDS,
  ARCANE_BOSSES,
  LEGACY_ULTIMATE_GEAR,
  ALL_LEGACY_BOSS_IDS,
} = legacyMod;

// 1. Bestiary: exact 128 sequential entries (#001 -> #128), exact 12 missables,
//    separated 4 Direct Elements vs 4 Status Elements, #124 Iron Giant rare, #128 spoiler-safe
assert.equal(BESTIARY.length, 128, `Expected 128 bestiary entries, got ${BESTIARY.length}`);
const seenBestiaryNos = new Set();
const STATUS_ONLY_RE = /\b(Psychic|Spectral|Changeable|Instant Death)\b/i;
const ELEMENT_ONLY_RE = /\b(Fire|Ice|Lightning|Poison)\b/i;
const EXPECTED_MISSABLE_NOS = [
  '011',
  '022',
  '031',
  '040',
  '042',
  '045',
  '052',
  '054',
  '071',
  '091',
  '094',
  '106',
];
const actualMissableNos = [];
let totalBestiaryDrops = 0;

for (let i = 0; i < 128; i += 1) {
  const expectedNo = String(i + 1).padStart(3, '0');
  const entry = BESTIARY[i];
  assert.equal(entry.no, expectedNo, `Bestiary index ${i} expected no=${expectedNo}, got ${entry.no}`);
  assert.equal(entry.id, `bestiary-${expectedNo}`, `Bestiary #${expectedNo} id mismatch: ${entry.id}`);
  assert.ok(!seenBestiaryNos.has(entry.no), `Duplicate bestiary no ${entry.no}`);
  seenBestiaryNos.add(entry.no);
  assert.equal(BESTIARY_BY_NO[expectedNo], entry, `BESTIARY_BY_NO missing ${expectedNo}`);

  for (const field of ['attack', 'defense']) {
    assert.ok(
      typeof entry[field] === 'number' && Number.isInteger(entry[field]) && entry[field] >= 0,
      `Bestiary #${expectedNo} invalid numeric ${field}: ${entry[field]}`,
    );
  }
  assert.ok(typeof entry.hp === 'string' && entry.hp.trim().length > 0, `Bestiary #${expectedNo} missing hp`);
  assert.ok(typeof entry.gil === 'string' && entry.gil.trim().length > 0, `Bestiary #${expectedNo} missing gil`);
  assert.ok(
    typeof entry.elementalResistances === 'string' && entry.elementalResistances.trim().length > 0,
    `Bestiary #${expectedNo} missing elementalResistances`,
  );
  assert.ok(
    typeof entry.statusImmunities === 'string' && entry.statusImmunities.trim().length > 0,
    `Bestiary #${expectedNo} missing statusImmunities`,
  );
  assert.ok(
    !STATUS_ONLY_RE.test(entry.elementalResistances),
    `Bestiary #${expectedNo} conflates status into elementalResistances: '${entry.elementalResistances}'`,
  );
  assert.ok(
    !ELEMENT_ONLY_RE.test(entry.statusImmunities),
    `Bestiary #${expectedNo} conflates element into statusImmunities: '${entry.statusImmunities}'`,
  );
  assert.ok(Array.isArray(entry.drops), `Bestiary #${expectedNo} drops must be an array`);
  for (const drop of entry.drops) {
    assert.ok(typeof drop.item === 'string' && drop.item.trim().length > 0, `Bestiary #${expectedNo} invalid drop.item`);
    totalBestiaryDrops += 1;
  }
  if (entry.isMissable) {
    actualMissableNos.push(entry.no);
    assert.ok(
      typeof entry.missableCutoff === 'string' && entry.missableCutoff.trim().length > 0,
      `Missable bestiary #${expectedNo} missing missableCutoff`,
    );
  }
}

assert.deepEqual(
  actualMissableNos,
  EXPECTED_MISSABLE_NOS,
  `Expected exact 12 missable bestiary entries, got [${actualMissableNos.join(', ')}]`,
);
assert.equal(BESTIARY_BY_NO['001'].name, 'Leg Eater');
assert.equal(BESTIARY_BY_NO['085'].name, 'Emperor');
assert.equal(BESTIARY_BY_NO['124'].name, 'Iron Giant');
assert.equal(BESTIARY_BY_NO['124'].isRare, true);
assert.equal(
  BESTIARY_BY_NO['124'].rareRate,
  '1.6% on Pandaemonium 5F–7F (not hidden 5F Masamune room)',
);
assert.equal(BESTIARY_BY_NO['128'].spoilerName, 'Emperor (Pandaemonium)');
assert.equal(BESTIARY_BY_NO['128'].hp, '15,000');
assert.ok(
  !BESTIARY_BY_NO['128'].name.toLowerCase().includes('emperor'),
  '#128 safe name must not leak Emperor identity',
);

// 2. Items & Equipment Encyclopedia: EXACT 148 PR entries (54 weapons [53+Unarmed], 49 armor, 31 consumables, 14 key items)
assert.equal(
  ITEMS_ENCYCLOPEDIA.length,
  148,
  `Expected exact 148 ITEMS_ENCYCLOPEDIA entries, got ${ITEMS_ENCYCLOPEDIA.length}`,
);
const itemCategoryCounts = { weapon: 0, armor: 0, consumable: 0, 'key-item': 0 };
const seenItemIds = new Set();
const itemByName = new Map();

for (const item of ITEMS_ENCYCLOPEDIA) {
  assert.ok(item.id && !seenItemIds.has(item.id), `Duplicate or empty item id: ${item.id}`);
  seenItemIds.add(item.id);
  assert.equal(ITEM_BY_ID[item.id], item, `ITEM_BY_ID missing ${item.id}`);
  assert.ok(!itemByName.has(item.name), `Duplicate item name in ITEMS_ENCYCLOPEDIA: ${item.name}`);
  itemByName.set(item.name, item);

  assert.ok(item.category in itemCategoryCounts, `Invalid item category '${item.category}' on ${item.id}`);
  itemCategoryCounts[item.category] += 1;
  for (const field of ['subCategory', 'stats', 'cost', 'effect', 'sources']) {
    assert.ok(
      typeof item[field] === 'string' && item[field].trim().length > 0,
      `Item ${item.id} missing non-empty ${field}`,
    );
  }
  assert.ok(Array.isArray(item.droppedByNos), `Item ${item.id} droppedByNos must be an array`);
  const seenDropNos = new Set();
  for (const no of item.droppedByNos) {
    assert.ok(!seenDropNos.has(no), `Item ${item.id} has duplicate droppedByNos '${no}'`);
    seenDropNos.add(no);
    const enemy = BESTIARY_BY_NO[no];
    assert.ok(enemy, `Item ${item.id} (${item.name}) references unknown bestiary no '${no}'`);
    assert.ok(
      enemy.drops.some((drop) => drop.item === item.name),
      `Bidirectional drop mismatch: Item '${item.name}' lists #${no} (${enemy.name}) in droppedByNos, but #${no}.drops lacks '${item.name}'`,
    );
  }
}

assert.equal(itemCategoryCounts.weapon, 54, `Expected 54 weapons (53 + Unarmed), got ${itemCategoryCounts.weapon}`);
assert.equal(itemCategoryCounts.armor, 49, `Expected 49 PR armor pieces, got ${itemCategoryCounts.armor}`);
assert.equal(itemCategoryCounts.consumable, 31, `Expected 31 PR consumables & battle items, got ${itemCategoryCounts.consumable}`);
assert.equal(itemCategoryCounts['key-item'], 14, `Expected 14 PR key items, got ${itemCategoryCounts['key-item']}`);

// Verify exact PR names & absence of GBA/PSP-only gear
for (const exactPrName of [
  'Unarmed',
  'Yoichi Bow',
  "Hermes's Shoes",
  'Spider Silk',
  "Bacchus's Wine",
  'Protect Ring',
  'Power Sash',
  'Ripper',
  'Blood Sword',
  'Excalibur',
  'Masamune',
  'Dragon Shield',
]) {
  assert.ok(itemByName.has(exactPrName), `Missing required exact PR item name '${exactPrName}'`);
}
for (const forbiddenItem of [
  'Wyvern Lance',
  "Zeus's Wrath",
  'Wild Rose',
  'Stardust Rod',
  'Bracers',
  'Ragnarok',
  'Longinus',
  'Artemis Bow',
  'Gigantaxe',
]) {
  assert.ok(!itemByName.has(forbiddenItem), `GBA/PSP-only item '${forbiddenItem}' must NOT appear in PR catalog!`);
}

// 3. Magic Tomes (40 = 20 White + 20 Black incl. Ultima) & 8 PR Town Shops (NO Machanon!)
assert.equal(MAGIC_TOMES.length, 40, `Expected 40 Magic Tomes, got ${MAGIC_TOMES.length}`);
const whiteTomes = MAGIC_TOMES.filter((t) => t.school === 'white');
const blackTomes = MAGIC_TOMES.filter((t) => t.school === 'black');
assert.equal(whiteTomes.length, 20, `Expected 20 White Tomes, got ${whiteTomes.length}`);
assert.equal(blackTomes.length, 20, `Expected 20 Black Tomes, got ${blackTomes.length}`);
assert.ok(TOME_BY_ID['tome-white-ultima'], 'Missing Ultima Tome');

const tomeByName = new Map();
for (const tome of MAGIC_TOMES) {
  assert.equal(TOME_BY_ID[tome.id], tome, `TOME_BY_ID missing ${tome.id}`);
  assert.ok(!tomeByName.has(tome.name), `Duplicate tome name: ${tome.name}`);
  tomeByName.set(tome.name, tome);
  const seenDropNos = new Set();
  for (const no of tome.droppedByNos) {
    assert.ok(!seenDropNos.has(no), `Tome ${tome.id} has duplicate droppedByNos '${no}'`);
    seenDropNos.add(no);
    const enemy = BESTIARY_BY_NO[no];
    assert.ok(enemy, `Tome ${tome.id} references unknown bestiary no '${no}'`);
    assert.ok(
      enemy.drops.some((drop) => drop.item === tome.name),
      `Bidirectional tome drop mismatch: '${tome.name}' lists #${no}, but #${no}.drops lacks '${tome.name}'`,
    );
  }
}

// Reverse bidirectional drop check: every Bestiary drop MUST resolve to ITEMS_ENCYCLOPEDIA or MAGIC_TOMES and link back
for (const entry of BESTIARY) {
  for (const drop of entry.drops) {
    const encItem = itemByName.get(drop.item);
    const encTome = tomeByName.get(drop.item);
    assert.ok(
      encItem || encTome,
      `Bestiary #${entry.no} (${entry.name}) drop '${drop.item}' missing from ITEMS_ENCYCLOPEDIA and MAGIC_TOMES`,
    );
    if (encItem) {
      assert.ok(
        encItem.droppedByNos.includes(entry.no),
        `Bidirectional drop mismatch: #${entry.no} drops '${drop.item}', but item.droppedByNos omits '${entry.no}'`,
      );
    }
    if (encTome) {
      assert.ok(
        encTome.droppedByNos.includes(entry.no),
        `Bidirectional drop mismatch: #${entry.no} drops '${drop.item}', but tome.droppedByNos omits '${entry.no}'`,
      );
    }
  }
}

// Verify all 8 PR Town Shops
assert.equal(TOWN_SHOPS.length, 8, `Expected 8 PR town shops, got ${TOWN_SHOPS.length}`);
const destroyedTowns = TOWN_SHOPS.filter((s) => s.destroyedByCyclone).map((s) => s.town);
assert.deepEqual(destroyedTowns, ['Altair', 'Gatrea', 'Paloom', 'Poft']);
for (const shop of TOWN_SHOPS) {
  assert.equal(TOWN_SHOP_BY_ID[shop.id], shop, `TOWN_SHOP_BY_ID missing ${shop.id}`);
  assert.notEqual(shop.town.toLowerCase(), 'machanon', 'Machanon is Soul of Rebirth exclusive, NOT in PR shops!');
  for (const w of shop.weapons) {
    assert.ok(itemByName.has(w.name), `Shop ${shop.town} weapon '${w.name}' missing from ITEMS_ENCYCLOPEDIA`);
  }
  for (const a of shop.armor) {
    assert.ok(itemByName.has(a.name), `Shop ${shop.town} armor '${a.name}' missing from ITEMS_ENCYCLOPEDIA`);
  }
  for (const it of shop.items) {
    assert.ok(itemByName.has(it.name), `Shop ${shop.town} item '${it.name}' missing from ITEMS_ENCYCLOPEDIA`);
  }
  for (const m of shop.magic) {
    assert.ok(tomeByName.has(m.name), `Shop ${shop.town} tome '${m.name}' missing from MAGIC_TOMES`);
  }
  const cross = shop.items.find((it) => it.name === 'Cross');
  assert.equal(cross?.cost, 80, `PR Cross price in ${shop.town} must be 80 Gil`);
}
// Verify Paloom & Poft post-Mythril vendors + 100 Gil Axe
for (const townId of ['shop-paloom', 'shop-poft']) {
  const s = TOWN_SHOP_BY_ID[townId];
  assert.equal(s.weapons.find((w) => w.name === 'Axe')?.cost, 100, `PR Axe in ${s.town} must be 100 Gil`);
  for (const mythrilWep of ['Mythril Spear', 'Mythril Sword', 'Mythril Axe', 'Mythril Bow']) {
    assert.ok(
      s.weapons.some((w) => w.name === mythrilWep),
      `${s.town} missing post-Mythril vendor weapon '${mythrilWep}'`,
    );
  }
}

// 4. Chest Locations (exact 234 chests / 48 missable) & Key Terms (15 total / 4 missable)
const totalChestLocations = CHEST_LOCATIONS.reduce((sum, loc) => sum + loc.chestCount, 0);
const totalMissableLocations = CHEST_LOCATIONS.reduce((sum, loc) => sum + loc.missableCount, 0);
assert.equal(totalChestLocations, 234, `Expected 234 total chests across CHEST_LOCATIONS, got ${totalChestLocations}`);
assert.equal(totalMissableLocations, 48, `Expected 48 missable chests across CHEST_LOCATIONS, got ${totalMissableLocations}`);
for (const loc of CHEST_LOCATIONS) {
  assert.equal(CHEST_LOCATION_BY_ID[loc.id], loc, `CHEST_LOCATION_BY_ID missing ${loc.id}`);
  assert.ok(WALKTHROUGH_BY_ID[loc.walkthroughStepId], `Broken walkthroughStepId on ${loc.id}: ${loc.walkthroughStepId}`);
}

assert.equal(KEY_TERMS.length, 15, `Expected 15 Key Terms, got ${KEY_TERMS.length}`);
const missableTerms = KEY_TERMS.filter((t) => t.missable).map((t) => t.term);
assert.deepEqual(missableTerms, ['Dragoons', 'Ultima Tome', 'Cyclone', 'Palamecia']);
for (let i = 0; i < 15; i += 1) {
  const term = KEY_TERMS[i];
  assert.equal(term.order, i + 1, `Key Term ${term.id} expected order ${i + 1}, got ${term.order}`);
  assert.equal(KEY_TERM_BY_ID[term.id], term, `KEY_TERM_BY_ID missing ${term.id}`);
  assert.ok(WALKTHROUGH_BY_ID[term.walkthroughStepId], `Broken walkthroughStepId on ${term.id}`);
}
assert.ok(GROWTH_TIPS.length >= 5, `Expected >= 5 growth tips, got ${GROWTH_TIPS.length}`);

// 4b. Gate 0 GameFAQs Parity Assertions: 6 Guest Dossiers, M.Int Tables, PR Growth/XP/Ultima, Reusable Weapons, Rare Drops, Spell Breakpoints
assert.equal(GUEST_DOSSIERS.length, 6, `Expected 6 Guest Dossiers, got ${GUEST_DOSSIERS.length}`);
assert.deepEqual(
  GUEST_DOSSIERS.map((g) => g.name),
  ['Minwu', 'Josef', 'Gordon', 'Leila', 'Ricard Highwind', 'Leon'],
  'Guest dossiers must list Minwu, Josef, Gordon, Leila, Ricard Highwind, and Leon in chronological order',
);
assert.equal(GUEST_DOSSIER_BY_ID['guest-minwu'].startingSpells.length, 16, 'Minwu must list all 16 starting spells');
assert.equal(GUEST_DOSSIER_BY_ID['guest-gordon'].defaultMIntPercent, 154, 'Gordon default M.Int trap must be 154%');
assert.equal(GUEST_DOSSIER_BY_ID['guest-leila'].handedness, 'Left-Handed', 'Leila must be Left-Handed');
assert.ok(
  GUEST_DOSSIER_BY_ID['guest-leila'].startingSpells.some((s) => /Thunder 4/i.test(s)),
  'Leila must document PR Thunder Lv.4',
);
assert.equal(GUEST_DOSSIER_BY_ID['guest-leon'].handedness, 'Left-Handed', 'Leon must be Left-Handed');
assert.equal(GUEST_DOSSIER_BY_ID['guest-leon'].startingSpells.length, 0, 'Leon starts with 0 spells');
for (const guest of GUEST_DOSSIERS) {
  assert.equal(GUEST_DOSSIER_BY_ID[guest.id], guest, `GUEST_DOSSIER_BY_ID missing ${guest.id}`);
  assert.ok(WALKTHROUGH_BY_ID[guest.walkthroughStepId], `Broken walkthroughStepId on ${guest.id}`);
  assert.ok(
    !guest.buildAdvice.toLowerCase().includes('pandaemonium'),
    `Spoiler leak in safe guest dossier ${guest.id}`,
  );
}

// Magic Interference tables
assert.deepEqual(
  MAGIC_INTERFERENCE_WEAPONS.map((r) => r.mIntPercent),
  [0, 5, 20, 30, 40, 50, 70, 100],
  'Weapon/Shield M.Int tiers must match exact PR values [0, 5, 20, 30, 40, 50, 70, 100]',
);
assert.ok(
  MAGIC_INTERFERENCE_ARMOR.length >= 19,
  `Expected >= 19 armor M.Int breakpoints, got ${MAGIC_INTERFERENCE_ARMOR.length}`,
);
assert.equal(MAGIC_INTERFERENCE_ARMOR[0].mIntPercent, 0, 'Armor M.Int table must start at 0%');
assert.equal(
  MAGIC_INTERFERENCE_ARMOR[MAGIC_INTERFERENCE_ARMOR.length - 1].mIntPercent,
  100,
  'Armor M.Int table must end at 100%',
);
for (let i = 1; i < MAGIC_INTERFERENCE_ARMOR.length; i += 1) {
  assert.ok(
    MAGIC_INTERFERENCE_ARMOR[i].mIntPercent >= MAGIC_INTERFERENCE_ARMOR[i - 1].mIntPercent,
    'MAGIC_INTERFERENCE_ARMOR must be sorted in non-decreasing M.Int% order',
  );
}

// PR Stat Growth, Skill Mastery Lv.1-16 XP, & Ultima Breakdown
assert.ok(PR_STAT_GROWTH_RULES.length >= 9, `Expected >= 9 PR stat growth rules, got ${PR_STAT_GROWTH_RULES.length}`);
assert.deepEqual(
  SKILL_MASTERY_THRESHOLDS.map((t) => t.cumulativeXp),
  [0, 20, 45, 70, 100, 135, 175, 220, 270, 330, 400, 480, 570, 660, 760, 860],
  'SKILL_MASTERY_THRESHOLDS must match exact PR Lv.1-16 cumulative XP [0..860]',
);
assert.equal(SKILL_MASTERY_FORMULA.weaponTracks.length, 8, 'Must list all 8 weapon/shield tracks');
assert.equal(PR_ULTIMA_BREAKDOWN.maxLevels, 384, 'PR Ultima maxLevels must be 384');
assert.equal(PR_ULTIMA_BREAKDOWN.maxTier, 16, 'PR Ultima maxTier must be 16');
assert.equal(PR_ULTIMA_BREAKDOWN.maxBaseDamage, 9316, 'PR Ultima maxBaseDamage must be 9,316');

// Reusable Battle-Cast Weapons (exact 8: 7 item-menu + Healing Staff attack-trigger)
assert.equal(
  REUSABLE_CAST_WEAPONS.length,
  8,
  `Expected exact 8 REUSABLE_CAST_WEAPONS, got ${REUSABLE_CAST_WEAPONS.length}`,
);
assert.equal(
  REUSABLE_CAST_WEAPONS.filter((w) => w.castMode === 'item-menu').length,
  7,
  'Expected 7 Item-menu reusable battle-cast weapons',
);
assert.equal(
  REUSABLE_CAST_WEAPONS.find((w) => w.itemId === 'item-weapon-healing-staff')?.castMode,
  'attack-trigger',
  'Healing Staff must be categorized as attack-trigger',
);
for (const w of REUSABLE_CAST_WEAPONS) {
  assert.ok(ITEM_BY_ID[w.itemId], `REUSABLE_CAST_WEAPONS references unknown itemId '${w.itemId}'`);
  for (const no of w.droppedByNos) {
    assert.ok(BESTIARY_BY_NO[no], `REUSABLE_CAST_WEAPONS '${w.id}' references unknown bestiary no '${no}'`);
  }
}

// 10-Target Rare Drop Farming Matrix (spoiler-safe zones!)
assert.equal(
  RARE_DROP_FARMING_MATRIX.length,
  10,
  `Expected exact 10 RARE_DROP_FARMING_MATRIX targets, got ${RARE_DROP_FARMING_MATRIX.length}`,
);
for (const target of RARE_DROP_FARMING_MATRIX) {
  assert.ok(target.bestiaryNos.length > 0, `Farming target '${target.id}' must link >= 1 bestiaryNo`);
  for (const no of target.bestiaryNos) {
    assert.ok(BESTIARY_BY_NO[no], `Farming target '${target.id}' references unknown bestiary no '${no}'`);
  }
  assert.ok(
    !target.zone.toLowerCase().includes('pandaemonium'),
    `Farming target '${target.id}' safe zone leaked 'Pandaemonium' (put in spoilerZone instead!)`,
  );
}

// Exact Esuna Lv.7/Lv.8 KO, Basuna no-penalty, & Ripper +20/hit fact assertions
assert.ok(
  /Lv\.7\s+KO/i.test(TOME_BY_ID['tome-white-esuna'].effect) &&
    /Lv\.8\s+KO/i.test(TOME_BY_ID['tome-white-esuna'].effect),
  'tome-white-esuna must document both Lv.7 single-target KO and Lv.8 all-target KO!',
);
assert.ok(
  /no penalty for targeting the whole party|no all-target tier penalty/i.test(
    TOME_BY_ID['tome-white-basuna'].effect,
  ),
  'tome-white-basuna must document that targeting the whole party has no tier penalty!',
);
assert.ok(
  /\+20/.test(ITEM_BY_ID['item-weapon-ripper'].effect) &&
    /ignoring Defense/i.test(ITEM_BY_ID['item-weapon-ripper'].effect),
  'item-weapon-ripper must document its +20 damage per hit ignoring Defense!',
);

// 5. Walkthrough Steps: EXACT 20 chronological stops summing to 234 chests & 48 missable chests
assert.equal(WALKTHROUGH_STEPS.length, 20, `Expected 20 walkthrough steps, got ${WALKTHROUGH_STEPS.length}`);
let runningChests = 0;
let runningMissable = 0;
const linkedChestLocations = new Set();
const linkedKeywords = new Set();
for (let i = 0; i < WALKTHROUGH_STEPS.length; i += 1) {
  const step = WALKTHROUGH_STEPS[i];
  assert.equal(step.order, i + 1, `Step ${step.id} expected order ${i + 1}, got ${step.order}`);
  assert.equal(WALKTHROUGH_BY_ID[step.id], step, `WALKTHROUGH_BY_ID missing ${step.id}`);
  runningChests += step.chestDelta;
  runningMissable += step.missableChestCount;
  assert.equal(
    step.cumulativeChests,
    runningChests,
    `Step ${step.order} (${step.id}) cumulativeChests=${step.cumulativeChests} != running sum ${runningChests}`,
  );
  assert.ok(step.pickupChecks.length > 0, `Step ${step.id} must have >= 1 pickupCheck`);

  for (const no of step.linkedBestiaryNos ?? []) {
    assert.ok(BESTIARY_BY_NO[no], `Broken linkedBestiaryNo '${no}' on ${step.id}`);
  }
  for (const spellId of step.linkedSpellIds ?? []) {
    assert.ok(TOME_BY_ID[spellId], `Broken linkedSpellId '${spellId}' on ${step.id}`);
  }
  for (const locId of step.linkedChestLocationIds ?? []) {
    assert.ok(CHEST_LOCATION_BY_ID[locId], `Broken linkedChestLocationId '${locId}' on ${step.id}`);
    linkedChestLocations.add(locId);
  }
  for (const kwId of step.linkedKeywordIds ?? []) {
    assert.ok(KEY_TERM_BY_ID[kwId], `Broken linkedKeywordId '${kwId}' on ${step.id}`);
    linkedKeywords.add(kwId);
  }
  for (const achId of step.linkedAchievementIds ?? []) {
    assert.ok(ACHIEVEMENT_BY_ID[achId], `Broken linkedAchievementId '${achId}' on ${step.id}`);
  }
  for (const boss of step.bossCards ?? []) {
    assert.ok(BESTIARY_BY_NO[boss.bestiaryNo], `Broken bossCard bestiaryNo '${boss.bestiaryNo}' on ${step.id}`);
  }
  for (const shopStop of step.inlineShops ?? []) {
    if (shopStop.targetShopId) {
      assert.ok(TOWN_SHOP_BY_ID[shopStop.targetShopId], `Broken targetShopId '${shopStop.targetShopId}' on ${step.id}`);
    }
  }
}
assert.equal(runningChests, 234, `Expected 234 total chests across WALKTHROUGH_STEPS, got ${runningChests}`);
assert.equal(runningMissable, 48, `Expected 48 missable chests across WALKTHROUGH_STEPS, got ${runningMissable}`);
assert.equal(linkedChestLocations.size, CHEST_LOCATIONS.length, 'Every CHEST_LOCATIONS entry must be linked in WALKTHROUGH_STEPS');
assert.equal(linkedKeywords.size, 15, 'All 15 KEY_TERMS must be linked in WALKTHROUGH_STEPS');

// 6. Achievements (28 total: 1 Plat, 7 Gold, 5 Silver, 15 Bronze; 27 Xbox; NO Snowcraft trophy!)
assert.equal(ACHIEVEMENTS.length, 28, `Expected 28 PR achievements, got ${ACHIEVEMENTS.length}`);
const gradeCounts = { Platinum: 0, Gold: 0, Silver: 0, Bronze: 0 };
let xboxCount = 0;
for (const ach of ACHIEVEMENTS) {
  assert.equal(ACHIEVEMENT_BY_ID[ach.id], ach, `ACHIEVEMENT_BY_ID missing ${ach.id}`);
  assert.ok(!/snowcraft|concentration|minigame|hidden game/i.test(ach.name), `FF II PR has NO minigame trophy: '${ach.name}'`);
  gradeCounts[ach.trophyGrade] += 1;
  if (ach.xboxIncluded) xboxCount += 1;
  if (ach.linkedStepId) {
    assert.ok(WALKTHROUGH_BY_ID[ach.linkedStepId], `Broken linkedStepId '${ach.linkedStepId}' on ${ach.id}`);
  }
}
assert.deepEqual(gradeCounts, { Platinum: 1, Gold: 7, Silver: 5, Bronze: 15 });
assert.equal(xboxCount, 27, `Expected 27 Xbox achievements (omitting Master of II), got ${xboxCount}`);
assert.equal(ACHIEVEMENT_BY_ID['ach-master-of-ii'].xboxIncluded, false);
assert.ok(EDITION_DELTAS.length >= 6, `Expected >= 6 edition deltas, got ${EDITION_DELTAS.length}`);

// 7. Progress IDs uniqueness, exact 293 Pixel Remaster 1:1 Hub Parity, & playstyle monotonicity
assert.equal(
  ALL_PROGRESS_IDS.length,
  293,
  `Pixel Remaster ALL_PROGRESS_IDS must stay at 293, got ${ALL_PROGRESS_IDS.length}`,
);
const uniqueProgressIds = new Set(ALL_PROGRESS_IDS);
assert.equal(uniqueProgressIds.size, ALL_PROGRESS_IDS.length, 'Duplicate IDs found in ALL_PROGRESS_IDS');
for (const id of ALL_PROGRESS_IDS) {
  assert.ok(PROGRESS_LABELS[id] && PROGRESS_LABELS[id].trim().length > 0, `Missing PROGRESS_LABELS entry for ${id}`);
}
const storyIds = getPlaystyleIds('story');
const platIds = getPlaystyleIds('platinum');
const fullIds = getPlaystyleIds('100%');
assert.deepEqual(fullIds, ALL_PROGRESS_IDS, '1:1 Hub Parity violated: TRUE_100_IDS must equal ALL_PROGRESS_IDS!');
assert.ok(
  storyIds.length < platIds.length && platIds.length < fullIds.length,
  `Expected story (${storyIds.length}) < platinum (${platIds.length}) < 100% (${fullIds.length})`,
);

// 8. Fenced Legacy Edition Bonus Modes (GBA Soul of Rebirth + PSP Arcane Labyrinth) — strictly isolated from 293 PR IDs
assert.equal(LEGACY_EDITION_MATRIX.length, 6, `Expected 6 edition matrix rows, got ${LEGACY_EDITION_MATRIX.length}`);
assert.equal(SOUL_OF_REBIRTH_HEROES.length, 4, `Expected 4 Soul of Rebirth heroes, got ${SOUL_OF_REBIRTH_HEROES.length}`);
assert.equal(SOUL_OF_REBIRTH_AREAS.length, 4, `Expected 4 Soul of Rebirth areas, got ${SOUL_OF_REBIRTH_AREAS.length}`);
assert.equal(SOUL_OF_REBIRTH_BOSSES.length, 10, `Expected 10 Soul of Rebirth bosses, got ${SOUL_OF_REBIRTH_BOSSES.length}`);
assert.equal(ARCANE_ENTRANCES.length, 4, `Expected 4 Arcane entrances/sanctuary rows, got ${ARCANE_ENTRANCES.length}`);
assert.equal(ARCANE_ZERO_ENCOUNTER_PAIRS.length, 5, `Expected 5 zero-encounter pairs, got ${ARCANE_ZERO_ENCOUNTER_PAIRS.length}`);
assert.equal(ARCANE_KEYWORDS.length, 45, `Expected 45 Arcane Key Terms, got ${ARCANE_KEYWORDS.length}`);
assert.equal(ARCANE_BOSSES.length, 2, `Expected 2 Arcane Sanctuary bosses (Phrekyos + Deumion), got ${ARCANE_BOSSES.length}`);
assert.equal(LEGACY_ULTIMATE_GEAR.length, 15, `Expected 15 legacy ultimate weapons & spell tomes, got ${LEGACY_ULTIMATE_GEAR.length}`);
assert.equal(ALL_LEGACY_BOSS_IDS.length, 12, `Expected 12 optional local legacy boss IDs, got ${ALL_LEGACY_BOSS_IDS.length}`);
assert.deepEqual(
  [...legacyStorageMod.ALLOWED_LEGACY_BOSS_IDS].sort(),
  [...ALL_LEGACY_BOSS_IDS].sort(),
  'ALLOWED_LEGACY_BOSS_IDS in legacyBonusStorage.ts must match ALL_LEGACY_BOSS_IDS 1:1',
);
for (const legacyId of [
  ...SOUL_OF_REBIRTH_HEROES.map((h) => h.id),
  ...SOUL_OF_REBIRTH_AREAS.map((a) => a.id),
  ...ALL_LEGACY_BOSS_IDS,
  ...ARCANE_ENTRANCES.map((e) => e.id),
  ...ARCANE_KEYWORDS.map((k) => k.id),
  ...LEGACY_ULTIMATE_GEAR.map((g) => g.id),
]) {
  assert.ok(!uniqueProgressIds.has(legacyId), `Legacy ID '${legacyId}' collided with Pixel Remaster ALL_PROGRESS_IDS`);
}

console.log(
  `[audit-data] PASS — 20 steps (234 chests / 48 missable), ${CHEST_LOCATIONS.length} chest locations (234 / 48 missable), 128 bestiary (12 missable, ${totalBestiaryDrops} drops), ${ITEMS_ENCYCLOPEDIA.length} encyclopedia items (54 weapons / 49 armor / 31 consumables / 14 key items), 40 Magic Tomes across 8 PR town shops, 15 Key Terms (4 missable), 6 Guest Dossiers, ${MAGIC_INTERFERENCE_WEAPONS.length}+${MAGIC_INTERFERENCE_ARMOR.length} M.Int breakpoints, 16 Skill XP thresholds, ${REUSABLE_CAST_WEAPONS.length} reusable battle-cast weapons, ${RARE_DROP_FARMING_MATRIX.length} rare drop farming targets, 28 achievements (27 Xbox), ${ALL_PROGRESS_IDS.length} unique progress IDs (1:1 True 100% parity), plus fenced Legacy Bonus (4 SoR areas / 10 bosses + 45 Arcane words / 2 bosses / 15 ultimate gear & tomes).`,
);
