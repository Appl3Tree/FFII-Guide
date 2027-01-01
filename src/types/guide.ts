export type ActiveView =
  | 'rebellion'
  | 'walkthrough'
  | 'chests'
  | 'magic'
  | 'keywords'
  | 'bestiary'
  | 'achievements'
  | 'legacy-bonus';

export type PlaystyleMode = 'story' | 'platinum' | '100%';
export type GuideTheme = 'dark' | 'light';
export type GuidePlatform = 'pixel-remaster' | 'gba-psp';

export type RecoveryStatus =
  | 'permanent-missable'
  | 'pre-cyclone-cutoff'
  | 'revisitable'
  | 'gba-psp-bonus';

export interface GuidePreferences {
  theme: GuideTheme;
  spoilerSafe: boolean;
  platform: GuidePlatform;
}

export interface PersistedGuideState {
  schemaVersion: 2;
  guideSlug: 'ff2';
  checked: Record<string, boolean>;
  preferences: GuidePreferences;
  notes: string;
  updatedAt: number;
}

export interface CompanionState {
  playstyle: PlaystyleMode;
  focusMode: boolean;
  currentLabel: string;
  nextCutoff: string;
  updatedAt: number;
}

export type SyncStatus =
  | 'local-only'
  | 'signed-out'
  | 'syncing'
  | 'synced'
  | 'conflict'
  | 'error';

export interface SyncConflict {
  localState: PersistedGuideState;
  cloudState: PersistedGuideState;
  onlyLocalIds: string[];
  onlyCloudIds: string[];
}

export interface BossQuickCard {
  id: string;
  bestiaryNo: string;
  name: string;
  spoilerName?: string;
  hp: string;
  weaknesses: string;
  elementalResistances: string;
  statusImmunities: string;
  keyPrep: string;
  killMoveWarning: string;
  tactics: string;
  recovery: RecoveryStatus;
}

export interface InlineShopBuy {
  name: string;
  cost: string;
  note: string;
  priority: 'essential' | 'recommended' | 'optional';
}

export interface InlineShopStop {
  town: string;
  targetShopId?: string;
  shopKinds: string;
  cutoffWarning?: string;
  recommendedBuys: readonly InlineShopBuy[];
  tip?: string;
}

export interface RoutePickupCheck {
  id: string;
  label: string;
  location: string;
  category: 'chest-sweep' | 'key-item' | 'keyword' | 'missable-bestiary' | 'rare-spawn' | 'gear';
  recovery: RecoveryStatus;
  note?: string;
}

export interface PreCutoffGate {
  id: string;
  title: string;
  warning: string;
  recovery: RecoveryStatus;
  isPermanentPonr: boolean;
  requiredCheckIds: readonly string[];
}

export interface WalkthroughStep {
  id: string;
  order: number;
  act: 1 | 2 | 3 | 4;
  actTitle: string;
  phaseTag: 'rebellion' | 'dreadnought' | 'mysidia' | 'cyclone' | 'pandaemonium';
  title: string;
  spoilerTitle?: string;
  location: string;
  recommendedStats: string;
  chestDelta: number;
  cumulativeChests: number;
  missableChestCount: number;
  isOneTimeDungeon?: boolean;
  guestWarning?: string;
  summary: string;
  directions: readonly string[];
  inlineShops?: readonly InlineShopStop[];
  bossCards?: readonly BossQuickCard[];
  linkedBestiaryNos?: readonly string[];
  linkedSpellIds?: readonly string[];
  linkedChestLocationIds?: readonly string[];
  linkedKeywordIds?: readonly string[];
  linkedAchievementIds?: readonly string[];
  pickupChecks: readonly RoutePickupCheck[];
  gate?: PreCutoffGate;
  editionNote?: string;
  checkId: string;
}

export interface BestiaryDrop {
  item: string;
  note?: string;
}

export interface BestiaryEntry {
  no: string;
  id: string;
  name: string;
  spoilerName?: string;
  hp: string;
  gil: string;
  attack: number;
  defense: number;
  locations: string;
  weaknesses: string;
  elementalResistances: string;
  statusImmunities: string;
  drops: readonly BestiaryDrop[];
  notes: string;
  isBoss?: boolean;
  isMissable?: boolean;
  missableCutoff?: string;
  isRare?: boolean;
  rareRate?: string;
  act: 1 | 2 | 3 | 4;
}

export type ItemCatalogCategory = 'weapon' | 'armor' | 'consumable' | 'key-item';

export interface ItemEncyclopediaEntry {
  id: string;
  name: string;
  category: ItemCatalogCategory;
  subCategory: string;
  stats: string;
  cost: string;
  effect: string;
  sources: string;
  droppedByNos: readonly string[];
  recovery: RecoveryStatus;
}

export interface MagicTome {
  id: string;
  school: 'white' | 'black';
  name: string;
  cost: string;
  sources: string;
  effect: string;
  recommended: boolean;
  droppedByNos: readonly string[];
}

export interface TownShopEntry {
  id: string;
  town: string;
  act: 1 | 2 | 3 | 4;
  destroyedByCyclone: boolean;
  weapons: readonly { name: string; cost: number; note?: string }[];
  armor: readonly { name: string; cost: number; note?: string }[];
  items: readonly { name: string; cost: number; note?: string }[];
  magic: readonly { name: string; cost: number; note?: string }[];
}

export interface ChestLocation {
  id: string;
  name: string;
  spoilerName?: string;
  act: 1 | 2 | 3 | 4;
  chestCount: number;
  missableCount: number;
  notableLoot: readonly string[];
  walkthroughStepId: string;
  notes: string;
  recovery: RecoveryStatus;
}

export interface KeyTermEntry {
  id: string;
  term: string;
  order: number;
  learnedFrom: string;
  usedOn: string;
  missable: boolean;
  cutoffNote?: string;
  walkthroughStepId: string;
}

export interface GrowthTipEntry {
  id: string;
  title: string;
  category: 'Weapons & Shields' | 'Magic & Ultima' | 'Stats & Evasion' | 'Guest Characters';
  summary: string;
  details: readonly string[];
}

export interface GuestStartingStats {
  hp: number;
  mp: number;
  str: number;
  sta: number;
  agi: number;
  int: number;
  spr: number;
  mag: number;
}

export interface GuestDossier {
  id: string;
  name: string;
  role: string;
  handedness: 'Right-Handed' | 'Left-Handed';
  joinWindow: string;
  leaveWindow: string;
  startingStats: GuestStartingStats;
  startingSkills: string;
  startingSpells: readonly string[];
  spellNote?: string;
  startingEquipment: readonly string[];
  carriedItems: readonly string[];
  defaultMIntPercent: number;
  defaultMIntNote: string;
  buildAdvice: string;
  prAutoReturnNote: string;
  soulOfRebirthWarning: string;
  walkthroughStepId: string;
}

export type MagicInterferenceTier =
  | 'caster-safe'
  | 'light'
  | 'moderate'
  | 'heavy'
  | 'crippling';

export interface MagicInterferenceRow {
  id: string;
  category: 'weapon' | 'armor';
  slot: string;
  items: string;
  mIntPercent: number;
  weightNote?: string;
  tier: MagicInterferenceTier;
  whyItMatters: string;
}

export interface StatGrowthRule {
  id: string;
  stat: string;
  trigger: string;
  prThreshold: string;
  notes: string;
}

export interface SkillMasteryThreshold {
  level: number;
  cumulativeXp: number;
  deltaXp: number;
}

export interface ReusableCastWeaponEntry {
  id: string;
  itemId: string;
  weaponName: string;
  subCategory: string;
  castMode: 'item-menu' | 'attack-trigger';
  battleEffect: string;
  targetScope: string;
  acquisition: string;
  droppedByNos: readonly string[];
  tacticalNote: string;
}

export interface RareDropFarmTarget {
  id: string;
  targetName: string;
  bestiaryNos: readonly string[];
  farmItems: readonly string[];
  zone: string;
  spoilerZone?: string;
  encounterRate: string;
  cutoff: string;
  recovery: RecoveryStatus;
  tactics: string;
}

export interface AchievementEntry {
  id: string;
  name: string;
  trophyGrade: 'Platinum' | 'Gold' | 'Silver' | 'Bronze';
  condition: string;
  category: 'story' | 'collectible' | 'bestiary' | 'mastery' | 'keywords';
  missable: boolean;
  xboxIncluded: boolean;
  linkedStepId?: string;
  tip: string;
}

export interface EditionDeltaEntry {
  id: string;
  title: string;
  editions: string;
  pixelRemasterStatus: string;
  details: string;
  spoilerDetails?: string;
}

export interface LegacyEditionMatrixRow {
  edition: string;
  soulOfRebirth: boolean;
  arcaneLabyrinth: boolean;
  note: string;
}

export interface LegacyRuleNote {
  id: string;
  title: string;
  detail: string;
  spoilerDetail?: string;
}

export interface SoulOfRebirthHeroPrep {
  id: string;
  safeName: string;
  spoilerName: string;
  joinPointSafe: string;
  joinPointSpoiler: string;
  carryOverRuleSafe: string;
  carryOverRuleSpoiler: string;
  recommendedPrepSafe: string;
  recommendedPrepSpoiler: string;
}

export interface SoulOfRebirthArea {
  id: string;
  name: string;
  trueNameNote: string;
  spoilerTrueNameNote?: string;
  floors: string;
  summarySafe: string;
  summarySpoiler?: string;
  routeAndChests: readonly string[];
  shopsSummary?: readonly { readonly shop: string; readonly inventory: string }[];
  gotchas: readonly string[];
}

export interface SoulOfRebirthBoss {
  id: string;
  bestiaryNo: string;
  name: string;
  spoilerName?: string;
  areaAndFloor: string;
  hp: string;
  statsSummary: string;
  affinities: string;
  signatureMoves: string;
  strategySafe: string;
  strategySpoiler?: string;
  rewardOrDrop: string;
  oneTimeFight: boolean;
  sourceCaveat?: string;
}

export interface ArcaneEntranceEntry {
  id: string;
  name: string;
  worldLocation: string;
  floorsAndSeals: string;
  bossTierEarly: string;
  bossTierMid: string;
  bossTierLate: string;
}

export type ArcaneKeywordCategory =
  | 'Life & Nature'
  | 'Matter & Materials'
  | 'Magic & Spirits'
  | 'Locations'
  | 'No Category';

export interface ArcaneKeywordFloor {
  id: string;
  number: number;
  term: string;
  kind: 'Main Story' | 'Labyrinth Exclusive';
  category: ArcaneKeywordCategory;
  howObtained: string;
  floorObjective: string;
  floorReward: string;
  warning?: string;
}

export interface ArcaneBossEntry {
  id: string;
  bestiaryLabel: string;
  name: string;
  whenFought: string;
  hpAndStats: string;
  affinitiesAndImmunities: string;
  scalingOrMoves: readonly string[];
  strategy: string;
  rewardRule: string;
  sourceCaveat?: string;
}

export interface LegacyUltimateGear {
  id: string;
  name: string;
  characterSafe: string;
  characterSpoiler?: string;
  mode: 'Soul of Rebirth' | 'Arcane Sanctuary' | 'Arcane Sanctuary Spell Tome';
  editionAvailability: 'GBA / PSP / Delisted iOS & Android' | 'PSP / Delisted iOS & Android Only';
  slotAndType: string;
  statsAndBonuses: string;
  howToObtainSafe: string;
  howToObtainSpoiler?: string;
  bestKeywords?: string;
  caveat?: string;
}

export interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  category:
    | 'Walkthrough'
    | 'Bestiary'
    | 'Magic & Shops'
    | 'Chests & Items'
    | 'Key Terms & Growth'
    | 'Achievements'
    | 'Legacy Bonus';
  view: ActiveView;
  targetId: string;
  keywords: string;
}
