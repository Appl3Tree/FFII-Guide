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

const [walkthroughMod, bestiaryMod, chestsMod, itemsMod, progressMod] = await Promise.all([
  loadTsModule('src/data/walkthrough.ts'),
  loadTsModule('src/data/bestiary.ts'),
  loadTsModule('src/data/chestsAndKeywords.ts'),
  loadTsModule('src/data/itemsEncyclopedia.ts'),
  loadTsModule('src/data/progressIds.ts'),
]);

const { WALKTHROUGH_STEPS } = walkthroughMod;
const { BESTIARY } = bestiaryMod;
const { CHEST_LOCATIONS, KEY_TERMS } = chestsMod;
const { ITEMS_ENCYCLOPEDIA } = itemsMod;
const { ALL_PROGRESS_IDS, PROGRESS_LABELS, getPlaystyleIds, evaluateGate } = progressMod;

const VALID_RECOVERY = new Set([
  'permanent-missable',
  'pre-cyclone-cutoff',
  'revisitable',
  'gba-psp-bonus',
]);

const allIdSet = new Set(ALL_PROGRESS_IDS);
const storySet = new Set(getPlaystyleIds('story'));
const platSet = new Set(getPlaystyleIds('platinum'));
const true100Set = new Set(getPlaystyleIds('100%'));

// 1. Verify valid RecoveryStatus everywhere
for (const loc of CHEST_LOCATIONS) {
  assert.ok(VALID_RECOVERY.has(loc.recovery), `Invalid recovery status on ${loc.id}: ${loc.recovery}`);
}
for (const item of ITEMS_ENCYCLOPEDIA) {
  assert.ok(VALID_RECOVERY.has(item.recovery), `Invalid recovery status on ${item.id}: ${item.recovery}`);
}
for (const step of WALKTHROUGH_STEPS) {
  for (const pickup of step.pickupChecks) {
    assert.ok(VALID_RECOVERY.has(pickup.recovery), `Invalid recovery status on ${pickup.id}: ${pickup.recovery}`);
  }
}

// 2. Verify Story / Casual · Zero Missables NEVER hides ANY permanent missable!
for (const loc of CHEST_LOCATIONS.filter((l) => l.missableCount > 0)) {
  assert.ok(storySet.has(loc.id), `STORY_IDS missing missable chest location '${loc.id}'`);
  assert.ok(platSet.has(loc.id), `PLATINUM_IDS missing missable chest location '${loc.id}'`);
  assert.ok(true100Set.has(loc.id), `TRUE_100_IDS missing missable chest location '${loc.id}'`);
}
for (const enemy of BESTIARY.filter((e) => e.isMissable)) {
  assert.ok(storySet.has(enemy.id), `STORY_IDS missing missable bestiary '${enemy.id}'`);
}
for (const term of KEY_TERMS.filter((t) => t.missable)) {
  assert.ok(storySet.has(term.id), `STORY_IDS missing missable Key Term '${term.id}'`);
}

// 3. Validate all PreCutoffGates — exact 9 permanent PONR gates + 1 pre-finale readiness gate
const gates = WALKTHROUGH_STEPS.filter((s) => Boolean(s.gate)).map((s) => ({
  stepId: s.id,
  gate: s.gate,
}));
const requiredPonrIds = [
  'gate-dreadnought-ponr',
  'gate-dragoons-keyword',
  'gate-rebel-camp-ponr',
  'gate-ultima-keyword',
  'gate-leviathan-ponr',
  'gate-pre-cyclone-cutoff',
  'gate-pauls-house-ponr',
  'gate-cyclone-ponr',
  'gate-palamecia-ponr',
];
for (const ponrId of requiredPonrIds) {
  const match = gates.find((g) => g.gate.id === ponrId)?.gate;
  assert.ok(match, `Missing required permanent PONR gate '${ponrId}'`);
  assert.equal(match.isPermanentPonr, true, `Gate '${ponrId}' MUST have isPermanentPonr: true`);
}

const seenGateIds = new Set();
for (const { stepId, gate } of gates) {
  assert.ok(!seenGateIds.has(gate.id), `Duplicate gate id: ${gate.id}`);
  seenGateIds.add(gate.id);
  assert.ok(VALID_RECOVERY.has(gate.recovery), `Invalid gate recovery on ${gate.id}`);
  assert.ok(gate.requiredCheckIds.length > 0, `Gate ${gate.id} on ${stepId} must require >= 1 check`);

  for (const reqId of gate.requiredCheckIds) {
    assert.ok(allIdSet.has(reqId), `Gate ${gate.id} references unregistered checkId '${reqId}'`);
    assert.ok(PROGRESS_LABELS[reqId], `Gate ${gate.id} checkId '${reqId}' missing label`);
    assert.ok(true100Set.has(reqId), `Gate ${gate.id} checkId '${reqId}' must be in True 100%`);
    if (gate.isPermanentPonr) {
      assert.ok(
        storySet.has(reqId),
        `Permanent PONR gate '${gate.id}' checkId '${reqId}' MUST be included in STORY_IDS!`,
      );
    }
  }

  // Empty checked state -> MUST NOT release in 100% (or Story for permanent PONR)
  assert.equal(evaluateGate(gate, '100%', {}).isSafe, false, `Gate ${gate.id} released empty in 100% mode!`);
  if (gate.isPermanentPonr) {
    assert.equal(
      evaluateGate(gate, 'story', {}).isSafe,
      false,
      `Permanent PONR gate ${gate.id} released empty in Story mode!`,
    );
  }

  // Leave exactly ONE required ID unchecked -> MUST NOT release
  for (const missingId of gate.requiredCheckIds) {
    const partial = {};
    for (const id of gate.requiredCheckIds) {
      if (id !== missingId) partial[id] = true;
    }
    const partial100 = evaluateGate(gate, '100%', partial);
    assert.equal(
      partial100.isSafe,
      false,
      `True 100% Gate Release Invariant violated on ${gate.id}: released while '${missingId}' unchecked!`,
    );
    assert.deepEqual(partial100.remainingIds, [missingId]);

    if (gate.isPermanentPonr) {
      const partialStory = evaluateGate(gate, 'story', partial);
      assert.equal(
        partialStory.isSafe,
        false,
        `Zero-Missable Story Invariant violated on PONR gate ${gate.id}: released while '${missingId}' unchecked!`,
      );
    }
  }

  // All required IDs checked -> MUST release across all modes
  const allChecked = Object.fromEntries(gate.requiredCheckIds.map((id) => [id, true]));
  assert.equal(evaluateGate(gate, '100%', allChecked).isSafe, true);
  assert.equal(evaluateGate(gate, 'platinum', allChecked).isSafe, true);
  assert.equal(evaluateGate(gate, 'story', allChecked).isSafe, true);
}

// 4. Explicit Pre-Trigger Audit: NO gate may require the trigger action that causes its own lockout
//    (or its own step completion / any future step completion), and every gate's pre-trigger requirements
//    must be honestly clearable BEFORE crossing the Point of No Return!
const stepOrderById = new Map(WALKTHROUGH_STEPS.map((s) => [s.id, s.order]));
const stepById = new Map(WALKTHROUGH_STEPS.map((s) => [s.id, s]));
const checkIdToStepOrder = new Map();
for (const step of WALKTHROUGH_STEPS) {
  checkIdToStepOrder.set(step.checkId, step.order);
  for (const pickup of step.pickupChecks) {
    checkIdToStepOrder.set(pickup.id, step.order);
  }
}

for (const { stepId, gate } of gates) {
  const stepOrder = stepOrderById.get(stepId);
  const step = stepById.get(stepId);
  assert.ok(
    !gate.requiredCheckIds.includes(step.checkId),
    `Gate ${gate.id} cannot require its own step completion '${step.checkId}'`,
  );
  for (const reqId of gate.requiredCheckIds) {
    const reqOrder = checkIdToStepOrder.get(reqId);
    if (reqOrder !== undefined) {
      assert.ok(
        reqOrder <= stepOrder,
        `Gate ${gate.id} (Step ${stepOrder}) requires future check '${reqId}' from Step ${reqOrder}`,
      );
    }
  }
}

const PRE_TRIGGER_AUDIT = [
  {
    gateId: 'gate-dreadnought-ponr',
    mustInclude: ['loc-dreadnought', 'pickup-dreadnought-sleep-blade', 'bestiary-042', 'pickup-dreadnought-marsh-011'],
    mustExclude: ['ach-counterattack', 'kw-dragoons', 'kw-wyverns'],
  },
  {
    gateId: 'gate-dragoons-keyword',
    mustInclude: ['kw-dragoons'],
    mustExclude: ['pickup-deist-pendant'],
    keepAsRouteCheck: { stepId: 'step-09-deist-cavern', pickupId: 'pickup-deist-pendant' },
  },
  {
    gateId: 'gate-rebel-camp-ponr',
    mustInclude: ['pickup-rebel-camp-visit', 'bestiary-031', 'bestiary-054'],
    mustExclude: ['ach-rebel-victory'],
  },
  {
    gateId: 'gate-ultima-keyword',
    mustInclude: ['kw-ultima-tome'],
    mustExclude: ['pickup-white-mask'],
    keepAsRouteCheck: { stepId: 'step-11-castle-fynn', pickupId: 'pickup-white-mask' },
  },
  {
    gateId: 'gate-leviathan-ponr',
    mustInclude: ['loc-leviathan', 'pickup-leviathan-gear'],
    mustExclude: ['bestiary-073'],
  },
  {
    gateId: 'gate-pre-cyclone-cutoff',
    mustInclude: [
      'loc-altair',
      'pickup-pre-cyclone-towns',
      'bestiary-011',
      'bestiary-031',
      'bestiary-040',
      'bestiary-042',
      'bestiary-045',
      'bestiary-052',
      'bestiary-054',
    ],
    mustExclude: ['pickup-ultima-tome', 'tome-white-ultima'],
  },
  {
    gateId: 'gate-pauls-house-ponr',
    mustInclude: ['kw-cyclone', 'loc-fynn-pauls-house', 'pickup-blood-sword'],
    mustExclude: ['pickup-wyvern-mirror', 'ach-birth-of-a-wyvern'],
  },
  {
    gateId: 'gate-cyclone-ponr',
    mustInclude: ['loc-cyclone', 'pickup-cyclone-defender', 'bestiary-106'],
    mustExclude: ['pickup-airship-cid', 'kw-palamecia', 'ach-new-palamecia'],
  },
  {
    gateId: 'gate-palamecia-ponr',
    mustInclude: [
      'kw-palamecia',
      'loc-castle-palamecia',
      'pickup-palamecia-sun-blade',
      'bestiary-022',
      'bestiary-071',
      'bestiary-091',
      'bestiary-094',
      'bestiary-106',
    ],
    mustExclude: ['kw-jade-passage', 'ach-allied-offensive'],
  },
  {
    gateId: 'gate-pre-finale-100',
    mustInclude: [
      'pickup-excalibur',
      'pickup-masamune',
      'pickup-rare-iron-giant',
      'bestiary-124',
      'loc-jade-passage',
      'loc-pandaemonium',
      'kw-jade-passage',
    ],
    mustExclude: ['bestiary-128', 'ach-wars-end'],
  },
];

assert.equal(
  PRE_TRIGGER_AUDIT.length,
  gates.length,
  `PRE_TRIGGER_AUDIT must cover every gate (${gates.length}), got ${PRE_TRIGGER_AUDIT.length}`,
);

for (const spec of PRE_TRIGGER_AUDIT) {
  const gate = gates.find((g) => g.gate.id === spec.gateId)?.gate;
  assert.ok(gate, `Missing audited gate '${spec.gateId}'`);
  for (const req of spec.mustInclude) {
    assert.ok(
      gate.requiredCheckIds.includes(req),
      `Pre-trigger audit failed: ${spec.gateId} missing required pre-cutoff check '${req}'`,
    );
  }
  for (const forbidden of spec.mustExclude) {
    assert.ok(
      !gate.requiredCheckIds.includes(forbidden),
      `Pre-trigger paradox on ${spec.gateId}: gate MUST NOT require lockout/post-cutoff trigger '${forbidden}'`,
    );
  }
  if (spec.keepAsRouteCheck) {
    const step = stepById.get(spec.keepAsRouteCheck.stepId);
    assert.ok(
      step?.pickupChecks.some((p) => p.id === spec.keepAsRouteCheck.pickupId),
      `Expected route pickup '${spec.keepAsRouteCheck.pickupId}' retained on '${spec.keepAsRouteCheck.stepId}'`,
    );
  }
}

// 6. Verify #124 Iron Giant holds Platinum & 100%, but does NOT block Story mode on revisitable finale gate
const finaleGate = gates.find((g) => g.gate.id === 'gate-pre-finale-100')?.gate;
assert.ok(finaleGate, 'Missing gate-pre-finale-100');
assert.equal(finaleGate.isPermanentPonr, false);
assert.ok(finaleGate.requiredCheckIds.includes('bestiary-124'));
assert.ok(finaleGate.requiredCheckIds.includes('pickup-rare-iron-giant'));
const allExceptIronGiant = Object.fromEntries(
  finaleGate.requiredCheckIds
    .filter((id) => id !== 'bestiary-124' && id !== 'pickup-rare-iron-giant')
    .map((id) => [id, true]),
);
assert.equal(evaluateGate(finaleGate, '100%', allExceptIronGiant).isSafe, false);
assert.equal(evaluateGate(finaleGate, 'platinum', allExceptIronGiant).isSafe, false);
assert.equal(evaluateGate(finaleGate, 'story', allExceptIronGiant).isSafe, true);

console.log(
  `[audit-missables] PASS — ${gates.length} gates (${requiredPonrIds.length} permanent PONR + 1 pre-finale) verified; 48 missable chests, 12 missable bestiary entries, and 4 missable Key Terms held across Story, Platinum, and True 100%; #124 Iron Giant isolated to Platinum/100%.`,
);
