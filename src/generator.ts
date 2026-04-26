import { formatStep, generationOptions, getSequenceForMode, sourceCaveats, worldTypeProfiles } from './sourceReference';

export type GeneratorMode = 'basic' | 'system' | 'detailed';
export type RealismLevel = 'cinematic' | 'balanced' | 'hard-science';

export interface GeneratorInput {
  seed: string;
  campaignStyle: string;
  realism: RealismLevel;
  mode: GeneratorMode;
}

export interface GeneratedWorld {
  name: string;
  concept: string;
  worldType: string;
  atmosphere: string;
  hydrographics: string;
  climate: string;
  worldSize: string;
  resources: string;
  habitability: string;
  orbitalDynamics: string;
  geologicActivity: string;
  settlement: string;
  technologyLevel: string;
  population: string;
  society: string;
  controlRating: string;
  economics: string;
  bases: string[];
  adventureUses: string[];
}

export interface OrbitalBody {
  id: string;
  name: string;
  bodyClass: string;
  orbitAu: number;
  orbitalPeriodDays: number;
  radiusEarth: number;
  color: string;
  isMainWorld: boolean;
  moons: number;
  majorMoons: MajorMoon[];
  moonSystem?: MoonSystemDetails;
  dynamic?: BodyDynamicDetails;
  details: BodyDetails;
  physical?: BodyPhysicalDetails;
}

export interface BodyDynamicDetails {
  orbitalEccentricity: number;
  minimumSeparationAu: number;
  maximumSeparationAu: number;
  tidalEffect: number;
  tideLocked: boolean;
  lockedTo: string;
  rotationPeriodHours: number;
  solarDayHours?: number;
  axialTiltDegrees: number;
  retrogradeRotation: boolean;
  note: string;
}

export interface MoonSystemDetails {
  innerMoonlets: number;
  majorMoonFamilies: number;
  outerMoonlets: number;
  ringSystem: 'none' | 'faint' | 'visible' | 'spectacular';
  notes: string;
}

export type GasGiantArrangement = 'No Gas Giant' | 'Conventional Gas Giant' | 'Eccentric Gas Giant' | 'Epistellar Gas Giant';
export type OrbitContents = 'empty orbit' | 'asteroid belt' | 'terrestrial planet' | 'gas giant';

export interface StarComponent {
  id: string;
  name: string;
  massSolar: number;
  ageBillionYears: number;
  spectralType: string;
  luminosityClass: 'V' | 'IV' | 'III' | 'D';
  temperatureK: number;
  luminositySolar: number;
  radiusAu: number;
  orbitalRadiusAu?: number;
  eccentricity?: number;
  minSeparationAu?: number;
  maxSeparationAu?: number;
}

export interface ForbiddenZone {
  innerEdgeAu: number;
  outerEdgeAu: number;
}

export interface OrbitalZoneModel {
  starId: string;
  innerLimitAu: number;
  outerLimitAu: number;
  snowLineAu: number;
  forbiddenZone?: ForbiddenZone;
}

export interface OrbitSlot {
  id: string;
  starId: string;
  orbitAu: number;
  spacingRatio?: number;
  contents: OrbitContents;
  bodyId?: string;
}

export interface BodyDetails {
  gravityG: number;
  dayLengthHours: number;
  surfaceCondition: string;
  atmosphereNote: string;
  operationalHazard: string;
  visitHook: string;
}

export interface BodyPhysicalDetails {
  completeWorldType: string;
  blackbodyTemperatureK: number;
  averageSurfaceTemperatureK: number;
  climateType: string;
  densityEarth: number;
  diameterEarth: number;
  massEarth: number;
  surfaceGravityG: number;
  atmosphericPressureAtm: number;
  pressureCategory: string;
  hydrographicCoveragePercent: number;
  resourceValueModifier: number;
  habitabilityScore: number;
  affinityScore: number;
  volcanicActivity: GeologicActivityLevel;
  tectonicActivity: GeologicActivityLevel;
  geologicActivity: string;
}

type GeologicActivityLevel = 'None' | 'Light' | 'Moderate' | 'Heavy' | 'Extreme';

export interface MajorMoon {
  id: string;
  name: string;
  moonClass: string;
  orbitKm: number;
  orbitalPeriodDays: number;
  radiusEarth: number;
  note: string;
}

export interface GeneratedSystem {
  title: string;
  brief: string;
  starProfile: string;
  stars: StarComponent[];
  orbitalZones: OrbitalZoneModel[];
  gasGiantArrangement: GasGiantArrangement;
  orbitSlots: OrbitSlot[];
  orbitalZone: string;
  systemFeature: string;
  travelHazard: string;
  factions: string[];
  conflicts: string[];
  secrets: string[];
  systemSummary: SystemSummary;
  orbitalBodies: OrbitalBody[];
  notableSites: NotableSite[];
  designSequence: string[];
  world: GeneratedWorld;
  reviewNotes: string[];
}

export interface NotableSite {
  id: string;
  name: string;
  location: string;
  parentBodyId: string;
  moonId?: string;
  siteType: string;
  hook: string;
  complication: string;
}

export interface SystemSummary {
  totalBodies: number;
  mainWorldOrbitAu: number;
  gasGiantCount: number;
  beltCount: number;
  majorMoonCount: number;
  notableSiteCount: number;
  outermostOrbitAu: number;
}

export function formatRadius(radiusEarth: number): string {
  const kilometers = Math.round(radiusEarth * 6371).toLocaleString();
  return `${radiusEarth} Earth (${kilometers} km)`;
}

function createHash(value: string): number {
  return Array.from(value).reduce((hash, character) => Math.imul(hash ^ character.charCodeAt(0), 16777619), 2166136261) >>> 0;
}

function createRandom(seed: string): () => number {
  let state = createHash(seed) || 1;

  return () => {
    state += 0x6d2b79f5;
    let result = state;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function choose<T>(items: readonly T[], random: () => number): T {
  return items[Math.floor(random() * items.length)];
}

function rollDie(random: () => number): number {
  return Math.floor(random() * 6) + 1;
}

function rollDice(count: number, random: () => number): number {
  let total = 0;

  for (let index = 0; index < count; index += 1) {
    total += rollDie(random);
  }

  return total;
}

function roundTo(value: number, digits: number): number {
  return Number(value.toFixed(digits));
}

function normalizeText(value: string, fallback: string): string {
  const normalized = value.trim().replace(/\s+/g, ' ');
  return normalized || fallback;
}

function buildSequence(mode: GeneratorMode): string[] {
  return getSequenceForMode(mode).map(formatStep);
}

function buildStarProfile(realism: RealismLevel, random: () => number): string {
  const starCount = realism === 'cinematic' && random() > 0.62 ? choose(['binary', 'trinary'], random) : choose(['single', 'single', 'binary'], random);
  const spectralClass = realism === 'hard-science' ? choose(['K-class main sequence', 'G-class main sequence', 'M-class red dwarf'], random) : choose(['A-class bright star', 'F-class main sequence', 'G-class main sequence', 'K-class main sequence', 'M-class red dwarf'], random);

  return `${starCount} ${spectralClass} system`;
}

interface StellarMassEntry {
  firstRoll: (roll: number) => boolean;
  secondRoll: (roll: number) => boolean;
  mass: number;
}

interface StellarEvolutionEntry {
  mass: number;
  type: string;
  temperatureK: number;
  minLuminosity: number;
  maxLuminosity?: number;
  mainSpan?: number;
  subgiantSpan?: number;
  giantSpan?: number;
}

const stellarMassEntries: StellarMassEntry[] = [
  { firstRoll: (roll) => roll === 3, secondRoll: (roll) => roll <= 10, mass: 2 },
  { firstRoll: (roll) => roll === 3, secondRoll: (roll) => roll >= 11, mass: 1.9 },
  { firstRoll: (roll) => roll === 4, secondRoll: (roll) => roll <= 8, mass: 1.8 },
  { firstRoll: (roll) => roll === 4, secondRoll: (roll) => roll >= 9 && roll <= 11, mass: 1.7 },
  { firstRoll: (roll) => roll === 4, secondRoll: (roll) => roll >= 12, mass: 1.6 },
  { firstRoll: (roll) => roll === 5, secondRoll: (roll) => roll <= 7, mass: 1.5 },
  { firstRoll: (roll) => roll === 5, secondRoll: (roll) => roll >= 8 && roll <= 10, mass: 1.45 },
  { firstRoll: (roll) => roll === 5, secondRoll: (roll) => roll >= 11 && roll <= 12, mass: 1.4 },
  { firstRoll: (roll) => roll === 5, secondRoll: (roll) => roll >= 13, mass: 1.35 },
  { firstRoll: (roll) => roll === 6, secondRoll: (roll) => roll <= 7, mass: 1.3 },
  { firstRoll: (roll) => roll === 6, secondRoll: (roll) => roll >= 8 && roll <= 9, mass: 1.25 },
  { firstRoll: (roll) => roll === 6, secondRoll: (roll) => roll === 10, mass: 1.2 },
  { firstRoll: (roll) => roll === 6, secondRoll: (roll) => roll >= 11 && roll <= 12, mass: 1.15 },
  { firstRoll: (roll) => roll === 6, secondRoll: (roll) => roll >= 13, mass: 1.1 },
  { firstRoll: (roll) => roll === 7, secondRoll: (roll) => roll <= 7, mass: 1.05 },
  { firstRoll: (roll) => roll === 7, secondRoll: (roll) => roll >= 8 && roll <= 9, mass: 1 },
  { firstRoll: (roll) => roll === 7, secondRoll: (roll) => roll === 10, mass: 0.95 },
  { firstRoll: (roll) => roll === 7, secondRoll: (roll) => roll >= 11 && roll <= 12, mass: 0.9 },
  { firstRoll: (roll) => roll === 7, secondRoll: (roll) => roll >= 13, mass: 0.85 },
  { firstRoll: (roll) => roll === 8, secondRoll: (roll) => roll <= 7, mass: 0.8 },
  { firstRoll: (roll) => roll === 8, secondRoll: (roll) => roll >= 8 && roll <= 9, mass: 0.75 },
  { firstRoll: (roll) => roll === 8, secondRoll: (roll) => roll === 10, mass: 0.7 },
  { firstRoll: (roll) => roll === 8, secondRoll: (roll) => roll >= 11 && roll <= 12, mass: 0.65 },
  { firstRoll: (roll) => roll === 8, secondRoll: (roll) => roll >= 13, mass: 0.6 },
  { firstRoll: (roll) => roll === 9, secondRoll: (roll) => roll <= 8, mass: 0.55 },
  { firstRoll: (roll) => roll === 9, secondRoll: (roll) => roll >= 9 && roll <= 11, mass: 0.5 },
  { firstRoll: (roll) => roll === 9, secondRoll: (roll) => roll >= 12, mass: 0.45 },
  { firstRoll: (roll) => roll === 10, secondRoll: (roll) => roll <= 8, mass: 0.4 },
  { firstRoll: (roll) => roll === 10, secondRoll: (roll) => roll >= 9 && roll <= 11, mass: 0.35 },
  { firstRoll: (roll) => roll === 10, secondRoll: (roll) => roll >= 12, mass: 0.3 },
  { firstRoll: (roll) => roll === 11, secondRoll: () => true, mass: 0.25 },
  { firstRoll: (roll) => roll === 12, secondRoll: () => true, mass: 0.2 },
  { firstRoll: (roll) => roll === 13, secondRoll: () => true, mass: 0.15 },
  { firstRoll: (roll) => roll >= 14, secondRoll: () => true, mass: 0.1 }
];

const stellarEvolutionTable: StellarEvolutionEntry[] = [
  { mass: 0.1, type: 'M7', temperatureK: 3100, minLuminosity: 0.0012 },
  { mass: 0.15, type: 'M6', temperatureK: 3200, minLuminosity: 0.0036 },
  { mass: 0.2, type: 'M5', temperatureK: 3200, minLuminosity: 0.0079 },
  { mass: 0.25, type: 'M4', temperatureK: 3300, minLuminosity: 0.015 },
  { mass: 0.3, type: 'M4', temperatureK: 3300, minLuminosity: 0.024 },
  { mass: 0.35, type: 'M3', temperatureK: 3400, minLuminosity: 0.037 },
  { mass: 0.4, type: 'M2', temperatureK: 3500, minLuminosity: 0.054 },
  { mass: 0.45, type: 'M1', temperatureK: 3600, minLuminosity: 0.07, maxLuminosity: 0.08, mainSpan: 70 },
  { mass: 0.5, type: 'M0', temperatureK: 3800, minLuminosity: 0.09, maxLuminosity: 0.11, mainSpan: 59 },
  { mass: 0.55, type: 'K8', temperatureK: 4000, minLuminosity: 0.11, maxLuminosity: 0.15, mainSpan: 50 },
  { mass: 0.6, type: 'K6', temperatureK: 4200, minLuminosity: 0.13, maxLuminosity: 0.2, mainSpan: 42 },
  { mass: 0.65, type: 'K5', temperatureK: 4400, minLuminosity: 0.15, maxLuminosity: 0.25, mainSpan: 37 },
  { mass: 0.7, type: 'K4', temperatureK: 4600, minLuminosity: 0.19, maxLuminosity: 0.35, mainSpan: 30 },
  { mass: 0.75, type: 'K2', temperatureK: 4900, minLuminosity: 0.23, maxLuminosity: 0.48, mainSpan: 24 },
  { mass: 0.8, type: 'K0', temperatureK: 5200, minLuminosity: 0.28, maxLuminosity: 0.65, mainSpan: 20 },
  { mass: 0.85, type: 'G8', temperatureK: 5400, minLuminosity: 0.36, maxLuminosity: 0.84, mainSpan: 17 },
  { mass: 0.9, type: 'G6', temperatureK: 5500, minLuminosity: 0.45, maxLuminosity: 1, mainSpan: 14 },
  { mass: 0.95, type: 'G4', temperatureK: 5700, minLuminosity: 0.56, maxLuminosity: 1.3, mainSpan: 12, subgiantSpan: 1.8, giantSpan: 1.1 },
  { mass: 1, type: 'G2', temperatureK: 5800, minLuminosity: 0.68, maxLuminosity: 1.6, mainSpan: 10, subgiantSpan: 1.6, giantSpan: 1 },
  { mass: 1.05, type: 'G1', temperatureK: 5900, minLuminosity: 0.87, maxLuminosity: 1.9, mainSpan: 8.8, subgiantSpan: 1.4, giantSpan: 0.8 },
  { mass: 1.1, type: 'G0', temperatureK: 6000, minLuminosity: 1.1, maxLuminosity: 2.2, mainSpan: 7.7, subgiantSpan: 1.2, giantSpan: 0.7 },
  { mass: 1.15, type: 'F9', temperatureK: 6100, minLuminosity: 1.4, maxLuminosity: 2.6, mainSpan: 6.7, subgiantSpan: 1, giantSpan: 0.6 },
  { mass: 1.2, type: 'F8', temperatureK: 6300, minLuminosity: 1.7, maxLuminosity: 3, mainSpan: 5.9, subgiantSpan: 0.9, giantSpan: 0.6 },
  { mass: 1.25, type: 'F7', temperatureK: 6400, minLuminosity: 2.1, maxLuminosity: 3.5, mainSpan: 5.2, subgiantSpan: 0.8, giantSpan: 0.5 },
  { mass: 1.3, type: 'F6', temperatureK: 6500, minLuminosity: 2.5, maxLuminosity: 3.9, mainSpan: 4.6, subgiantSpan: 0.7, giantSpan: 0.4 },
  { mass: 1.35, type: 'F5', temperatureK: 6600, minLuminosity: 3.1, maxLuminosity: 4.5, mainSpan: 4.1, subgiantSpan: 0.6, giantSpan: 0.4 },
  { mass: 1.4, type: 'F4', temperatureK: 6700, minLuminosity: 3.7, maxLuminosity: 5.1, mainSpan: 3.7, subgiantSpan: 0.6, giantSpan: 0.4 },
  { mass: 1.45, type: 'F3', temperatureK: 6900, minLuminosity: 4.3, maxLuminosity: 5.7, mainSpan: 3.3, subgiantSpan: 0.5, giantSpan: 0.3 },
  { mass: 1.5, type: 'F2', temperatureK: 7000, minLuminosity: 5.1, maxLuminosity: 6.5, mainSpan: 3, subgiantSpan: 0.5, giantSpan: 0.3 },
  { mass: 1.6, type: 'F0', temperatureK: 7300, minLuminosity: 6.7, maxLuminosity: 8.2, mainSpan: 2.5, subgiantSpan: 0.4, giantSpan: 0.2 },
  { mass: 1.7, type: 'A9', temperatureK: 7500, minLuminosity: 8.6, maxLuminosity: 10, mainSpan: 2.1, subgiantSpan: 0.3, giantSpan: 0.2 },
  { mass: 1.8, type: 'A7', temperatureK: 7800, minLuminosity: 11, maxLuminosity: 13, mainSpan: 1.8, subgiantSpan: 0.3, giantSpan: 0.2 },
  { mass: 1.9, type: 'A6', temperatureK: 8000, minLuminosity: 13, maxLuminosity: 16, mainSpan: 1.5, subgiantSpan: 0.2, giantSpan: 0.1 },
  { mass: 2, type: 'A5', temperatureK: 8200, minLuminosity: 16, maxLuminosity: 20, mainSpan: 1.3, subgiantSpan: 0.2, giantSpan: 0.1 }
];

function stellarMass(firstRoll: number, secondRoll: number): number {
  return stellarMassEntries.find((entry) => entry.firstRoll(firstRoll) && entry.secondRoll(secondRoll))?.mass ?? 0.1;
}

function starAge(hasGardenWorld: boolean, random: () => number): number {
  const roll = hasGardenWorld ? rollDice(2, random) + 2 : rollDice(3, random);
  const ageBand = roll <= 3
    ? { base: 0, stepA: 0, stepB: 0 }
    : roll <= 6
      ? { base: 0.1, stepA: 0.3, stepB: 0.05 }
      : roll <= 10
        ? { base: 2, stepA: 0.6, stepB: 0.1 }
        : roll <= 14
          ? { base: 5.6, stepA: 0.6, stepB: 0.1 }
          : roll <= 17
            ? { base: 8, stepA: 0.6, stepB: 0.1 }
            : { base: 10, stepA: 0.6, stepB: 0.1 };

  return roundTo(ageBand.base + (rollDie(random) - 1) * ageBand.stepA + (rollDie(random) - 1) * ageBand.stepB, 2);
}

function stellarEvolution(massSolar: number, ageBillionYears: number, random: () => number): Omit<StarComponent, 'id' | 'name' | 'massSolar' | 'ageBillionYears'> {
  const entry = stellarEvolutionTable.find((candidate) => candidate.mass === massSolar) ?? stellarEvolutionTable[stellarEvolutionTable.length - 1];
  let luminosityClass: StarComponent['luminosityClass'] = 'V';
  let temperatureK = entry.temperatureK;
  let luminositySolar = entry.minLuminosity;

  if (entry.mainSpan && entry.maxLuminosity) {
    const subgiantLimit = entry.mainSpan + (entry.subgiantSpan ?? 0);
    const giantLimit = subgiantLimit + (entry.giantSpan ?? 0);

    if (ageBillionYears <= entry.mainSpan || !entry.subgiantSpan || !entry.giantSpan) {
      luminositySolar = entry.minLuminosity + (Math.min(ageBillionYears, entry.mainSpan) / entry.mainSpan) * (entry.maxLuminosity - entry.minLuminosity);
    } else if (ageBillionYears <= subgiantLimit) {
      luminosityClass = 'IV';
      luminositySolar = entry.maxLuminosity;
      temperatureK = Math.round(entry.temperatureK - ((ageBillionYears - entry.mainSpan) / entry.subgiantSpan) * (entry.temperatureK - 4800));
    } else if (ageBillionYears <= giantLimit) {
      luminosityClass = 'III';
      luminositySolar = entry.maxLuminosity * 25;
      temperatureK = 3000 + (rollDice(2, random) - 2) * 200;
    } else {
      luminosityClass = 'D';
      luminositySolar = 0.001;
      temperatureK = 8000;
    }
  }

  luminositySolar = roundTo(luminositySolar, luminositySolar < 0.01 ? 4 : 2);

  return {
    spectralType: luminosityClass === 'D' ? 'D' : entry.type,
    luminosityClass,
    temperatureK,
    luminositySolar,
    radiusAu: luminosityClass === 'D' ? 0.00004 : roundTo((155000 * Math.sqrt(luminositySolar)) / temperatureK ** 2, 5)
  };
}

function generateStars(worldType: string, realism: RealismLevel, random: () => number): StarComponent[] {
  const hasGardenWorld = worldType.includes('Garden');
  const starCountRoll = rollDice(3, random) + (realism === 'cinematic' && random() > 0.76 ? 3 : 0);
  const starCount = starCountRoll <= 10 ? 1 : starCountRoll <= 15 ? 2 : 3;
  const age = starAge(hasGardenWorld, random);
  const gardenFirstRoll = () => {
    const roll = rollDie(random);
    return roll === 1 ? 5 : roll === 2 ? 6 : roll <= 4 ? 7 : 8;
  };
  const primaryFirstRoll = hasGardenWorld ? gardenFirstRoll() : rollDice(3, random);
  const primaryMass = stellarMass(primaryFirstRoll, rollDice(3, random));
  const primary: StarComponent = {
    id: 'primary',
    name: 'Primary',
    massSolar: primaryMass,
    ageBillionYears: age,
    ...stellarEvolution(primaryMass, age, random)
  };
  const stars = [primary];
  const primaryMassIndex = stellarMassEntries.findIndex((entry) => entry.mass === primaryMass);

  for (let index = 1; index < starCount; index += 1) {
    const stepRolls = Math.max(0, rollDie(random) - 1);
    const steps = stepRolls === 0 ? 0 : rollDice(stepRolls, random);
    const massEntry = stellarMassEntries[Math.min(stellarMassEntries.length - 1, primaryMassIndex + steps)] ?? stellarMassEntries[stellarMassEntries.length - 1];
    const separationRoll = rollDice(3, random) + (hasGardenWorld ? 4 : 0) + (index === 2 ? 6 : 0);
    const separationMultiplier = separationRoll <= 6 ? 0.05 : separationRoll <= 9 ? 0.5 : separationRoll <= 11 ? 2 : separationRoll <= 14 ? 10 : 50;
    const orbitalRadiusAu = roundTo(Math.max(separationMultiplier, rollDice(2, random) * separationMultiplier), 2);
    const eccentricityRoll = rollDice(3, random) - (separationMultiplier <= 0.05 ? 6 : separationMultiplier <= 0.5 ? 4 : separationMultiplier <= 2 ? 2 : 0);
    const eccentricity = eccentricityRoll <= 3 ? 0 : eccentricityRoll <= 4 ? 0.1 : eccentricityRoll <= 6 ? 0.2 : eccentricityRoll <= 8 ? 0.3 : eccentricityRoll <= 9 ? 0.4 : eccentricityRoll <= 11 ? 0.5 : eccentricityRoll <= 13 ? 0.6 : eccentricityRoll <= 15 ? 0.7 : eccentricityRoll <= 16 ? 0.8 : eccentricityRoll <= 17 ? 0.9 : 0.95;

    stars.push({
      id: `companion-${index}`,
      name: index === 1 ? 'Companion B' : 'Companion C',
      massSolar: massEntry.mass,
      ageBillionYears: age,
      ...stellarEvolution(massEntry.mass, age, random),
      orbitalRadiusAu,
      eccentricity,
      minSeparationAu: roundTo((1 - eccentricity) * orbitalRadiusAu, 2),
      maxSeparationAu: roundTo((1 + eccentricity) * orbitalRadiusAu, 2)
    });
  }

  return stars;
}

function buildStarProfileFromComponents(stars: StarComponent[]): string {
  const starCount = stars.length === 1 ? 'single' : stars.length === 2 ? 'binary' : 'trinary';
  const primary = stars[0];

  return `${starCount} ${primary.spectralType} ${primary.luminosityClass} primary, ${primary.massSolar} solar masses, ${primary.luminositySolar} Lsol`;
}

function buildOrbitalZones(stars: StarComponent[]): OrbitalZoneModel[] {
  return stars.map((star) => {
    const closestCompanion = star.id === 'primary'
      ? stars.slice(1).filter((candidate) => candidate.minSeparationAu && candidate.maxSeparationAu).sort((left, right) => (left.minSeparationAu ?? Infinity) - (right.minSeparationAu ?? Infinity))[0]
      : star;
    const forbiddenZone = closestCompanion?.minSeparationAu && closestCompanion.maxSeparationAu
      ? { innerEdgeAu: roundTo(closestCompanion.minSeparationAu / 3, 2), outerEdgeAu: roundTo(closestCompanion.maxSeparationAu * 3, 2) }
      : undefined;
    const evolution = stellarEvolutionTable.find((entry) => entry.mass === star.massSolar) ?? stellarEvolutionTable[stellarEvolutionTable.length - 1];

    return {
      starId: star.id,
      innerLimitAu: roundTo(Math.max(0.1 * star.massSolar, 0.01 * Math.sqrt(star.luminositySolar)), 3),
      outerLimitAu: roundTo(40 * star.massSolar, 2),
      snowLineAu: roundTo(4.85 * Math.sqrt(evolution.minLuminosity), 2),
      ...(forbiddenZone ? { forbiddenZone } : {})
    };
  });
}

function chooseGasGiantArrangement(zone: OrbitalZoneModel, random: () => number): GasGiantArrangement {
  if (zone.forbiddenZone && zone.snowLineAu >= zone.forbiddenZone.innerEdgeAu && zone.snowLineAu <= zone.forbiddenZone.outerEdgeAu) {
    return 'No Gas Giant';
  }

  const roll = rollDice(3, random);

  if (roll <= 10) {
    return 'No Gas Giant';
  }

  if (roll <= 12) {
    return 'Conventional Gas Giant';
  }

  if (roll <= 14) {
    return 'Eccentric Gas Giant';
  }

  return 'Epistellar Gas Giant';
}

function orbitalSpacingRatio(random: () => number): number {
  const roll = rollDice(3, random);
  return roll <= 4 ? 1.4 : roll <= 6 ? 1.5 : roll <= 8 ? 1.6 : roll <= 12 ? 1.7 : roll <= 14 ? 1.8 : roll <= 16 ? 1.9 : 2;
}

function firstGasGiantOrbit(arrangement: GasGiantArrangement, zone: OrbitalZoneModel, random: () => number): number | undefined {
  if (arrangement === 'No Gas Giant') {
    return undefined;
  }

  if (arrangement === 'Conventional Gas Giant') {
    return roundTo(zone.snowLineAu * (1 + (rollDice(2, random) - 2) * 0.05), 2);
  }

  if (arrangement === 'Eccentric Gas Giant') {
    return roundTo(zone.snowLineAu * rollDie(random) * 0.125, 2);
  }

  return roundTo(zone.innerLimitAu * rollDice(3, random) * 0.1, 2);
}

function worldTypeToBodyClass(worldType: string): string {
  if (worldType.includes('Garden')) {
    return 'garden world';
  }

  if (worldType.includes('Ocean')) {
    return 'ocean world';
  }

  if (worldType.includes('Greenhouse') || worldType.includes('Chthonian')) {
    return 'greenhouse world';
  }

  if (worldType.includes('Ice') || worldType.includes('Hadean') || worldType.includes('Ammonia')) {
    return 'ice world';
  }

  if (worldType.includes('Asteroid')) {
    return 'asteroid belt';
  }

  return 'rock planet';
}

function bodyClassFromOrbit(slot: OrbitSlot, star: StarComponent, random: () => number): string {
  if (slot.contents === 'gas giant') {
    return 'gas giant';
  }

  if (slot.contents === 'asteroid belt') {
    return 'asteroid belt';
  }

  const blackbodyTemperature = 278 * star.luminositySolar ** 0.25 / Math.sqrt(slot.orbitAu);

  if (blackbodyTemperature <= 140) {
    return choose(['ice world', 'dwarf iceball'], random);
  }

  if (blackbodyTemperature <= 240) {
    return 'ice world';
  }

  if (blackbodyTemperature <= 320) {
    return choose(['garden world', 'ocean world', 'rock planet'], random);
  }

  if (blackbodyTemperature <= 500) {
    return choose(['greenhouse world', 'rock planet'], random);
  }

  return 'greenhouse world';
}

function buildOrbitSlots(star: StarComponent, zone: OrbitalZoneModel, arrangement: GasGiantArrangement, worldType: string, random: () => number): OrbitSlot[] {
  const forbiddenInnerEdge = zone.forbiddenZone?.innerEdgeAu ?? Infinity;
  const legalOuterLimit = forbiddenInnerEdge > zone.innerLimitAu
    ? Math.min(zone.outerLimitAu, Math.max(zone.innerLimitAu * 8, forbiddenInnerEdge - 0.01))
    : zone.outerLimitAu;
  const firstGasOrbit = firstGasGiantOrbit(arrangement, zone, random);
  const anchorOrbit = Math.min(legalOuterLimit, Math.max(zone.innerLimitAu, firstGasOrbit ?? roundTo(legalOuterLimit / (1 + rollDie(random) * 0.05), 2)));
  const orbitRadii = new Set<number>([roundTo(anchorOrbit, 2)]);
  let currentOrbit = anchorOrbit;

  while (currentOrbit > zone.innerLimitAu) {
    const ratio = orbitalSpacingRatio(random);
    const nextOrbit = currentOrbit / ratio;
    const adjustedOrbit = currentOrbit - nextOrbit < 0.15 ? currentOrbit - 0.15 : nextOrbit;

    if (adjustedOrbit < zone.innerLimitAu) {
      break;
    }

    currentOrbit = roundTo(adjustedOrbit, 2);
    orbitRadii.add(currentOrbit);
  }

  currentOrbit = anchorOrbit;

  while (currentOrbit < legalOuterLimit) {
    const ratio = orbitalSpacingRatio(random);
    const nextOrbit = currentOrbit * ratio;

    if (nextOrbit > legalOuterLimit) {
      break;
    }

    currentOrbit = roundTo(nextOrbit, 2);
    orbitRadii.add(currentOrbit);
  }

  const sortedOrbits = [...orbitRadii].sort((left, right) => left - right);

  while (sortedOrbits.length < 6) {
    const outerCandidate = roundTo(sortedOrbits[sortedOrbits.length - 1] * orbitalSpacingRatio(random), 2);

    if (outerCandidate <= legalOuterLimit && !sortedOrbits.includes(outerCandidate)) {
      sortedOrbits.push(outerCandidate);
      sortedOrbits.sort((left, right) => left - right);
      continue;
    }

    const innerCandidate = roundTo(sortedOrbits[0] / orbitalSpacingRatio(random), 2);

    if (innerCandidate >= zone.innerLimitAu && !sortedOrbits.includes(innerCandidate)) {
      sortedOrbits.unshift(innerCandidate);
      sortedOrbits.sort((left, right) => left - right);
      continue;
    }

    const fallbackCandidate = roundTo(sortedOrbits[sortedOrbits.length - 1] + 0.15, 2);
    sortedOrbits.push(fallbackCandidate);
    sortedOrbits.sort((left, right) => left - right);
  }
  const mainWorldIdealOrbit = roundTo(Math.sqrt(star.luminositySolar), 2);
  const mainWorldOrbit = sortedOrbits.reduce((best, candidate) => Math.abs(candidate - mainWorldIdealOrbit) < Math.abs(best - mainWorldIdealOrbit) ? candidate : best, sortedOrbits[0]);
  const gasOrbits = new Set<number>();

  if (firstGasOrbit) {
    const nearestGasOrbit = sortedOrbits.reduce((best, candidate) => Math.abs(candidate - firstGasOrbit) < Math.abs(best - firstGasOrbit) ? candidate : best, sortedOrbits[0]);
    gasOrbits.add(nearestGasOrbit);
  }

  for (const orbit of sortedOrbits) {
    if (orbit === mainWorldOrbit) {
      continue;
    }

    if (arrangement === 'Conventional Gas Giant' && orbit > zone.snowLineAu && rollDice(3, random) <= 15) {
      gasOrbits.add(orbit);
    } else if ((arrangement === 'Eccentric Gas Giant' || arrangement === 'Epistellar Gas Giant') && orbit < zone.snowLineAu && rollDice(3, random) <= 7) {
      gasOrbits.add(orbit);
    }
  }

  const slots = sortedOrbits.map((orbit, index) => {
    const previousOrbit = sortedOrbits[index - 1];
    const nextOrbit = sortedOrbits[index + 1];
    const adjacentToGas = gasOrbits.has(previousOrbit) || gasOrbits.has(nextOrbit);
    const nearLimit = index === 0 || index === sortedOrbits.length - 1;
    let contents: OrbitContents;

    if (orbit === mainWorldOrbit) {
      contents = worldType.includes('Asteroid') ? 'asteroid belt' : 'terrestrial planet';
    } else if (gasOrbits.has(orbit)) {
      contents = 'gas giant';
    } else {
      const roll = rollDice(3, random) - (adjacentToGas ? 3 : 0) - (nearLimit ? 3 : 0);
      contents = roll <= 3 ? 'empty orbit' : roll <= 6 ? 'asteroid belt' : 'terrestrial planet';
    }

    return {
      id: `${star.id}-orbit-${index + 1}`,
      starId: star.id,
      orbitAu: orbit,
      ...(previousOrbit ? { spacingRatio: roundTo(orbit / previousOrbit, 2) } : {}),
      contents
    };
  });

  const minimumOccupiedSlots = Math.min(6, slots.length);
  const occupiedSlotCount = slots.filter((slot) => slot.contents !== 'empty orbit').length;

  if (occupiedSlotCount < minimumOccupiedSlots) {
    let slotsToPromote = minimumOccupiedSlots - occupiedSlotCount;

    for (const slot of slots) {
      if (slotsToPromote <= 0) {
        break;
      }

      if (slot.contents === 'empty orbit') {
        slot.contents = slot.orbitAu > zone.snowLineAu && random() > 0.55 ? 'asteroid belt' : 'terrestrial planet';
        slotsToPromote -= 1;
      }
    }
  }

  return slots;
}

function classifyBody(orbitAu: number, random: () => number): string {
  if (orbitAu < 0.45) {
    return choose(['rock planet', 'greenhouse world'], random);
  }

  if (orbitAu < 1.8) {
    return choose(['rock planet', 'garden world', 'ocean world', 'asteroid belt'], random);
  }

  if (orbitAu < 5.5) {
    return choose(['ice world', 'asteroid belt', 'gas giant'], random);
  }

  return choose(['gas giant', 'ice world', 'dwarf iceball'], random);
}

function bodyColor(bodyClass: string): string {
  const colors: Record<string, string> = {
    'rock planet': '#b98962',
    'greenhouse world': '#d87c45',
    'garden world': '#4f9d69',
    'ocean world': '#3b82b8',
    'ice world': '#a9d6e5',
    'asteroid belt': '#9c8f80',
    'gas giant': '#d5a253',
    'dwarf iceball': '#c7d8e8'
  };

  return colors[bodyClass] ?? '#b98962';
}

function bodyRadius(bodyClass: string, random: () => number): number {
  if (bodyClass === 'gas giant') {
    return Number((6 + random() * 5).toFixed(2));
  }

  if (bodyClass === 'asteroid belt') {
    return 0.22;
  }

  if (bodyClass === 'dwarf iceball') {
    return Number((0.25 + random() * 0.35).toFixed(2));
  }

  return Number((0.45 + random() * 1.1).toFixed(2));
}

function orbitalPeriodDays(orbitAu: number): number {
  return Math.round(365.25 * Math.sqrt(orbitAu ** 3));
}

function bodyGravity(bodyClass: string, radiusEarth: number): number {
  if (bodyClass === 'asteroid belt') {
    return 0.01;
  }

  if (bodyClass === 'gas giant') {
    return Number(Math.min(2.8, 1.25 + radiusEarth / 9).toFixed(2));
  }

  if (bodyClass === 'dwarf iceball') {
    return Number(Math.max(0.04, radiusEarth * 0.36).toFixed(2));
  }

  return Number(Math.max(0.12, Math.min(1.65, radiusEarth * 0.82)).toFixed(2));
}

function climateType(temperatureK: number): string {
  if (temperatureK < 244) {
    return 'Frozen';
  }

  if (temperatureK < 255) {
    return 'Very Cold';
  }

  if (temperatureK < 266) {
    return 'Cold';
  }

  if (temperatureK < 278) {
    return 'Chilly';
  }

  if (temperatureK < 289) {
    return 'Cool';
  }

  if (temperatureK < 300) {
    return 'Normal';
  }

  if (temperatureK < 311) {
    return 'Warm';
  }

  if (temperatureK < 322) {
    return 'Tropical';
  }

  if (temperatureK < 333) {
    return 'Hot';
  }

  if (temperatureK < 344) {
    return 'Very Hot';
  }

  return 'Infernal';
}

function pressureCategory(pressureAtm: number): string {
  if (pressureAtm < 0.01) {
    return 'Trace';
  }

  if (pressureAtm <= 0.5) {
    return 'Very Thin';
  }

  if (pressureAtm <= 0.8) {
    return 'Thin';
  }

  if (pressureAtm <= 1.2) {
    return 'Standard';
  }

  if (pressureAtm <= 1.5) {
    return 'Dense';
  }

  if (pressureAtm <= 10) {
    return 'Very Dense';
  }

  return 'Superdense';
}

function completeWorldType(bodyClass: string, blackbodyTemperatureK: number, radiusEarth: number): string {
  if (bodyClass === 'asteroid belt') {
    return 'Asteroid Belt';
  }

  if (bodyClass === 'gas giant') {
    return 'Gas Giant';
  }

  const sizeClass = radiusEarth < 0.45 ? 'Tiny' : radiusEarth < 0.75 ? 'Small' : radiusEarth < 1.35 ? 'Standard' : 'Large';

  if (bodyClass === 'garden world') {
    return `${sizeClass === 'Large' ? 'Large' : 'Standard'} (Garden)`;
  }

  if (bodyClass === 'ocean world') {
    return `${sizeClass === 'Large' ? 'Large' : 'Standard'} (Ocean)`;
  }

  if (bodyClass === 'greenhouse world') {
    return `${sizeClass === 'Large' ? 'Large' : 'Standard'} (${blackbodyTemperatureK > 500 ? 'Chthonian' : 'Greenhouse'})`;
  }

  if (bodyClass === 'dwarf iceball') {
    return blackbodyTemperatureK <= 140 ? 'Tiny (Ice)' : 'Tiny (Rock)';
  }

  if (bodyClass === 'ice world') {
    if (sizeClass === 'Tiny') {
      return 'Tiny (Ice)';
    }

    if (blackbodyTemperatureK <= 80) {
      return `${sizeClass} (Hadean)`;
    }

    return `${sizeClass} (Ice)`;
  }

  return `${sizeClass} (Rock)`;
}

function physicalDensity(bodyClass: string, random: () => number): number {
  if (bodyClass === 'gas giant') {
    return roundTo(0.18 + random() * 0.2, 2);
  }

  if (bodyClass === 'ice world' || bodyClass === 'dwarf iceball') {
    return roundTo(0.3 + random() * 0.4, 2);
  }

  if (bodyClass === 'asteroid belt') {
    return roundTo(0.6 + random() * 0.6, 2);
  }

  return roundTo(0.8 + random() * 0.4, 2);
}

function hydrographicCoverage(bodyClass: string, random: () => number): number {
  if (bodyClass === 'garden world') {
    return Math.min(100, (rollDie(random) + 4) * 10 + Math.round((random() - 0.5) * 10));
  }

  if (bodyClass === 'ocean world') {
    return Math.min(100, 70 + Math.floor(random() * 31));
  }

  if (bodyClass === 'ice world') {
    return Math.max(0, (rollDice(2, random) - 10) * 10);
  }

  if (bodyClass === 'greenhouse world') {
    return Math.max(0, (rollDice(2, random) - 7) * 10);
  }

  return 0;
}

function atmosphericPressure(bodyClass: string, surfaceGravityG: number, random: () => number): number {
  const atmosphericMass = roundTo(0.5 + random(), 2);

  if (bodyClass === 'asteroid belt' || bodyClass === 'dwarf iceball' || bodyClass === 'rock planet') {
    return bodyClass === 'rock planet' && random() > 0.72 ? roundTo(0.01 + random() * 0.08, 2) : 0;
  }

  if (bodyClass === 'gas giant') {
    return roundTo(100 + random() * 900, 1);
  }

  if (bodyClass === 'greenhouse world') {
    return roundTo(atmosphericMass * 100 * Math.max(surfaceGravityG, 0.1), 2);
  }

  if (bodyClass === 'ice world') {
    return roundTo(atmosphericMass * 0.7 * Math.max(surfaceGravityG, 0.1), 2);
  }

  return roundTo(atmosphericMass * Math.max(surfaceGravityG, 0.1), 2);
}

function geologicActivityFromRoll(roll: number, thresholds: readonly [number, GeologicActivityLevel][]): GeologicActivityLevel {
  return thresholds.find(([maximum]) => roll <= maximum)?.[1] ?? thresholds[thresholds.length - 1][1];
}

function volcanicActivity(bodyClass: string, gravityG: number, starAgeBillionYears: number, majorMoonCount: number, random: () => number): GeologicActivityLevel {
  if (bodyClass === 'gas giant' || bodyClass === 'asteroid belt') {
    return 'None';
  }

  const age = Math.max(0.1, starAgeBillionYears);
  const moonModifier = majorMoonCount > 1 ? 10 : majorMoonCount === 1 ? 5 : 0;
  const tidalModifier = bodyClass === 'dwarf iceball' ? -4 : 0;
  const roll = rollDice(3, random) + Math.round((gravityG / age) * 40) + moonModifier + tidalModifier;

  return geologicActivityFromRoll(roll, [[16, 'None'], [20, 'Light'], [26, 'Moderate'], [70, 'Heavy'], [Infinity, 'Extreme']]);
}

function tectonicActivity(bodyClass: string, volcanic: GeologicActivityLevel, hydrographics: number, majorMoonCount: number, completeType: string, random: () => number): GeologicActivityLevel {
  if (bodyClass === 'gas giant' || bodyClass === 'asteroid belt' || completeType.startsWith('Tiny') || completeType.startsWith('Small')) {
    return 'None';
  }

  const volcanicModifier: Record<GeologicActivityLevel, number> = {
    None: -8,
    Light: -4,
    Moderate: 0,
    Heavy: 4,
    Extreme: 8
  };
  const hydrographicModifier = hydrographics <= 0 ? -4 : hydrographics < 50 ? -2 : 0;
  const moonModifier = majorMoonCount > 1 ? 4 : majorMoonCount === 1 ? 2 : 0;
  const roll = rollDice(3, random) + volcanicModifier[volcanic] + hydrographicModifier + moonModifier;

  return geologicActivityFromRoll(roll, [[6, 'None'], [10, 'Light'], [14, 'Moderate'], [18, 'Heavy'], [Infinity, 'Extreme']]);
}

function geologicActivitySummary(volcanic: GeologicActivityLevel, tectonic: GeologicActivityLevel): string {
  if (volcanic === 'None' && tectonic === 'None') {
    return 'Geologically dead: no volcanism or plate tectonics';
  }

  if (volcanic === 'Extreme' || tectonic === 'Extreme') {
    return `Extreme geology: ${volcanic.toLowerCase()} volcanism, ${tectonic.toLowerCase()} tectonics`;
  }

  if (volcanic === 'Heavy' || tectonic === 'Heavy') {
    return `Heavy geology: ${volcanic.toLowerCase()} volcanism, ${tectonic.toLowerCase()} tectonics`;
  }

  if (volcanic === 'Moderate' || tectonic === 'Moderate') {
    return `Moderate geology: ${volcanic.toLowerCase()} volcanism, ${tectonic.toLowerCase()} tectonics`;
  }

  return `Light geology: ${volcanic.toLowerCase()} volcanism, ${tectonic.toLowerCase()} tectonics`;
}

function resourceValueLabel(resourceValue: number): string {
  if (resourceValue <= -5) return 'Worthless';
  if (resourceValue === -4) return 'Very scant';
  if (resourceValue === -3) return 'Scant';
  if (resourceValue === -2) return 'Very poor';
  if (resourceValue === -1) return 'Poor';
  if (resourceValue === 0) return 'Average';
  if (resourceValue === 1) return 'Abundant';
  if (resourceValue === 2) return 'Very abundant';
  if (resourceValue === 3) return 'Rich';
  if (resourceValue === 4) return 'Very rich';
  return 'Motherlode';
}

function habitabilityLabel(score: number): string {
  if (score <= -1) return 'Hostile';
  if (score <= 1) return 'Marginal';
  if (score <= 3) return 'Tolerable';
  if (score <= 5) return 'Comfortable';
  return 'Ideal for baseline humans';
}

function worldSizeFromCompleteType(completeType: string): string {
  return completeType.split(' ')[0];
}

function resourceValueModifier(bodyClass: string, volcanic: GeologicActivityLevel, random: () => number): number {
  const volcanicModifier: Record<GeologicActivityLevel, number> = {
    None: -2,
    Light: -1,
    Moderate: 0,
    Heavy: 1,
    Extreme: 2
  };
  const roll = rollDice(3, random) + (bodyClass === 'gas giant' ? 0 : volcanicModifier[volcanic]);

  if (bodyClass === 'asteroid belt') {
    return roll <= 3 ? -5 : roll <= 4 ? -4 : roll <= 5 ? -3 : roll <= 7 ? -2 : roll <= 9 ? -1 : roll <= 11 ? 0 : roll <= 13 ? 1 : roll <= 15 ? 2 : roll <= 16 ? 3 : roll <= 17 ? 4 : 5;
  }

  return roll <= 4 ? -2 : roll <= 7 ? -1 : roll <= 13 ? 0 : roll <= 16 ? 1 : 2;
}

function habitabilityScore(bodyClass: string, pressure: number, hydrographics: number, averageSurfaceTemperatureK: number, volcanic: GeologicActivityLevel, tectonic: GeologicActivityLevel): number {
  if (bodyClass !== 'garden world' && bodyClass !== 'ocean world') {
    return bodyClass === 'rock planet' && pressure > 0.5 ? 1 : 0;
  }

  const atmosphereScore = pressure < 0.51 ? 1 : pressure <= 0.8 ? 2 : pressure <= 1.5 ? 4 : pressure <= 10 ? 2 : 0;
  const hydrographicScore = hydrographics >= 60 && hydrographics <= 90 ? 2 : hydrographics >= 1 && hydrographics <= 99 ? 1 : 0;
  const climate = climateType(averageSurfaceTemperatureK);
  const climateScore = ['Chilly', 'Cool', 'Normal', 'Warm', 'Tropical'].includes(climate) ? 2 : ['Cold', 'Hot'].includes(climate) ? 1 : 0;
  const geologicPenalty = (volcanic === 'Extreme' ? -2 : volcanic === 'Heavy' ? -1 : 0) + (tectonic === 'Extreme' ? -2 : tectonic === 'Heavy' ? -1 : 0);

  return Math.max(-2, Math.min(8, atmosphereScore + hydrographicScore + climateScore + geologicPenalty));
}

function buildBodyPhysicalDetails(bodyClass: string, star: StarComponent, orbitAu: number, radiusEarth: number, gravityG: number, majorMoonCount: number, random: () => number): BodyPhysicalDetails {
  const blackbodyTemperatureK = Math.round(278 * star.luminositySolar ** 0.25 / Math.sqrt(orbitAu));
  const greenhouseBonus = bodyClass === 'greenhouse world' ? 190 : bodyClass === 'garden world' || bodyClass === 'ocean world' ? 25 : bodyClass === 'ice world' ? 8 : 0;
  const averageSurfaceTemperatureK = Math.max(30, Math.round(blackbodyTemperatureK + greenhouseBonus));
  const densityEarth = physicalDensity(bodyClass, random);
  const diameterEarth = roundTo(radiusEarth * 2, 2);
  const massEarth = roundTo(densityEarth * diameterEarth ** 3, 2);
  const atmosphericPressureAtm = atmosphericPressure(bodyClass, gravityG, random);
  const hydrographicCoveragePercent = hydrographicCoverage(bodyClass, random);
  const completeType = completeWorldType(bodyClass, blackbodyTemperatureK, radiusEarth);
  const volcanic = volcanicActivity(bodyClass, gravityG, star.ageBillionYears, majorMoonCount, random);
  const tectonic = tectonicActivity(bodyClass, volcanic, hydrographicCoveragePercent, majorMoonCount, completeType, random);
  const resourceValue = resourceValueModifier(bodyClass, volcanic, random);
  const habitability = habitabilityScore(bodyClass, atmosphericPressureAtm, hydrographicCoveragePercent, averageSurfaceTemperatureK, volcanic, tectonic);

  return {
    completeWorldType: completeType,
    blackbodyTemperatureK,
    averageSurfaceTemperatureK,
    climateType: climateType(averageSurfaceTemperatureK),
    densityEarth,
    diameterEarth,
    massEarth,
    surfaceGravityG: gravityG,
    atmosphericPressureAtm,
    pressureCategory: pressureCategory(atmosphericPressureAtm),
    hydrographicCoveragePercent,
    resourceValueModifier: resourceValue,
    habitabilityScore: habitability,
    affinityScore: Math.max(-5, Math.min(10, resourceValue + habitability)),
    volcanicActivity: volcanic,
    tectonicActivity: tectonic,
    geologicActivity: geologicActivitySummary(volcanic, tectonic)
  };
}

function planetaryOrbitalEccentricity(bodyClass: string, orbitAu: number, arrangement: GasGiantArrangement, snowLineAu: number, random: () => number): number {
  const modifier = arrangement === 'Conventional Gas Giant'
    ? -6
    : arrangement === 'Eccentric Gas Giant' && bodyClass === 'gas giant' && orbitAu < snowLineAu
      ? 4
      : arrangement === 'Epistellar Gas Giant' && bodyClass === 'gas giant' && orbitAu < 0.5
        ? -6
        : 0;
  const roll = rollDice(3, random) + modifier;

  if (roll <= 3) return 0;
  if (roll <= 6) return 0.05;
  if (roll <= 9) return 0.1;
  if (roll <= 11) return 0.15;
  if (roll === 12) return 0.2;
  if (roll === 13) return 0.3;
  if (roll === 14) return 0.4;
  if (roll === 15) return 0.5;
  if (roll === 16) return 0.6;
  if (roll === 17) return 0.7;
  return 0.8;
}

function rotationModifier(bodyClass: string, completeType: string, radiusEarth: number): number {
  if (bodyClass === 'gas giant') {
    return radiusEarth < 7 ? 6 : 0;
  }

  if (completeType.startsWith('Tiny')) return 18;
  if (completeType.startsWith('Small')) return 14;
  if (completeType.startsWith('Large')) return 6;
  return 10;
}

function specialRotationHours(random: () => number, initialHours: number): number {
  const roll = rollDice(2, random);

  if (roll <= 6) return initialHours;
  if (roll === 7) return rollDie(random) * 2 * 24;
  if (roll === 8) return rollDie(random) * 5 * 24;
  if (roll === 9) return rollDie(random) * 10 * 24;
  if (roll === 10) return rollDie(random) * 20 * 24;
  if (roll === 11) return rollDie(random) * 50 * 24;
  return rollDie(random) * 100 * 24;
}

function axialTiltDegrees(random: () => number): number {
  const roll = rollDice(3, random);

  if (roll <= 6) return rollDice(2, random) - 2;
  if (roll <= 9) return 10 + rollDice(2, random) - 2;
  if (roll <= 12) return 20 + rollDice(2, random) - 2;
  if (roll <= 14) return 30 + rollDice(2, random) - 2;
  if (roll <= 16) return 40 + rollDice(2, random) - 2;

  const extended = rollDie(random);
  if (extended <= 2) return 50 + rollDice(2, random) - 2;
  if (extended <= 4) return 60 + rollDice(2, random) - 2;
  if (extended === 5) return 70 + rollDice(2, random) - 2;
  return 80 + rollDice(2, random) - 2;
}

function apparentSolarDayHours(orbitalPeriodDaysValue: number, rotationPeriodHours: number, retrograde: boolean): number | undefined {
  const siderealHours = orbitalPeriodDaysValue * 24;
  const rotationHours = retrograde ? -rotationPeriodHours : rotationPeriodHours;
  const denominator = siderealHours - rotationHours;

  if (Math.abs(denominator) < 0.001) {
    return undefined;
  }

  return roundTo(Math.abs((siderealHours * rotationHours) / denominator), 1);
}

function dynamicNote(dynamic: Omit<BodyDynamicDetails, 'note'>): string {
  const tiltNote = dynamic.axialTiltDegrees >= 60 ? 'extreme seasons' : dynamic.axialTiltDegrees >= 35 ? 'strong seasons' : dynamic.axialTiltDegrees <= 5 ? 'muted seasons' : 'ordinary seasonal contrast';
  const orbitNote = dynamic.orbitalEccentricity >= 0.4 ? 'highly eccentric orbit' : dynamic.orbitalEccentricity >= 0.15 ? 'noticeably eccentric orbit' : 'low-eccentricity orbit';
  const rotationNote = dynamic.tideLocked ? `tide-locked to ${dynamic.lockedTo}` : dynamic.retrogradeRotation ? 'retrograde rotation' : 'prograde rotation';

  return `${orbitNote}, ${rotationNote}, ${tiltNote}`;
}

function buildBodyDynamicDetails(bodyClass: string, star: StarComponent, arrangement: GasGiantArrangement, snowLineAu: number, body: Pick<OrbitalBody, 'orbitAu' | 'orbitalPeriodDays' | 'majorMoons'>, physical: BodyPhysicalDetails, random: () => number): BodyDynamicDetails {
  const orbitalEccentricity = planetaryOrbitalEccentricity(bodyClass, body.orbitAu, arrangement, snowLineAu, random);
  const stellarTide = (0.46 * star.massSolar * physical.diameterEarth) / Math.max(0.001, body.orbitAu ** 3);
  const moonTide = body.majorMoons.reduce((total, moon) => {
    const moonDiameterEarth = moon.radiusEarth * 2;
    const moonMassEarth = Math.max(0.0001, 0.55 * moonDiameterEarth ** 3);
    const orbitEarthDiameters = Math.max(1, moon.orbitKm / 12742);

    return total + (17_800_000 * moonMassEarth * physical.diameterEarth) / orbitEarthDiameters ** 3;
  }, 0);
  const tidalEffect = Math.round(((stellarTide + moonTide) * star.ageBillionYears) / Math.max(0.001, physical.massEarth));
  const lockedTo = body.majorMoons[0]?.name ?? 'primary star';
  const lockedPeriodHours = body.majorMoons[0] ? body.majorMoons[0].orbitalPeriodDays * 24 : body.orbitalPeriodDays * 24;
  const rotationRoll = rollDice(3, random);
  const initialRotationHours = rotationRoll + tidalEffect + rotationModifier(bodyClass, physical.completeWorldType, physical.diameterEarth / 2);
  const unlockedRotationHours = initialRotationHours > 36 || rotationRoll >= 16 ? specialRotationHours(random, initialRotationHours) : initialRotationHours;
  const tideLocked = tidalEffect >= 50 || unlockedRotationHours > lockedPeriodHours;
  const rotationPeriodHours = roundTo(tideLocked ? lockedPeriodHours : unlockedRotationHours, 1);
  const retrogradeRotation = !tideLocked && rollDice(3, random) >= 13;
  const solarDayHours = bodyClass === 'asteroid belt' ? undefined : apparentSolarDayHours(body.orbitalPeriodDays, rotationPeriodHours, retrogradeRotation);
  const dynamicWithoutNote = {
    orbitalEccentricity,
    minimumSeparationAu: roundTo((1 - orbitalEccentricity) * body.orbitAu, 2),
    maximumSeparationAu: roundTo((1 + orbitalEccentricity) * body.orbitAu, 2),
    tidalEffect,
    tideLocked,
    lockedTo,
    rotationPeriodHours,
    ...(solarDayHours ? { solarDayHours } : {}),
    axialTiltDegrees: axialTiltDegrees(random),
    retrogradeRotation
  };

  return {
    ...dynamicWithoutNote,
    note: dynamicNote(dynamicWithoutNote)
  };
}

function bodyDayLengthHours(bodyClass: string, radiusEarth: number, random: () => number): number {
  if (bodyClass === 'gas giant') {
    return Number((8 + random() * 10).toFixed(1));
  }

  if (bodyClass === 'asteroid belt') {
    return Number((3 + random() * 18).toFixed(1));
  }

  if (bodyClass === 'dwarf iceball') {
    return Number((8 + random() * 70).toFixed(1));
  }

  const slowSpinBonus = radiusEarth < 0.65 ? random() * 24 : random() * 8;
  return Number((14 + random() * 32 + slowSpinBonus).toFixed(1));
}

function surfaceCondition(bodyClass: string, orbitAu: number, isMainWorld: boolean, random: () => number): string {
  if (bodyClass === 'gas giant') {
    return choose(['deep cloud decks over high-pressure fluid layers', 'banded storm atmosphere with no solid landing surface', 'turbulent upper atmosphere over crushing pressure layers'], random);
  }

  if (bodyClass === 'asteroid belt') {
    return choose(['scattered rubble and metallic bodies', 'loose aggregate objects with unstable regolith', 'wide debris lanes with sparse station-keeping anchors'], random);
  }

  if (bodyClass === 'garden world') {
    return isMainWorld ? 'habitable terrain with active weather and local ecology' : choose(['temperate landforms with patchy biosphere signals', 'mixed oceans and continents with viable landing zones'], random);
  }

  if (bodyClass === 'ocean world') {
    return choose(['global ocean broken by ice shelves and platform sites', 'deep hydrosphere with scattered archipelagos or floating habitats'], random);
  }

  if (bodyClass === 'greenhouse world') {
    return choose(['hot pressure-baked surface under dense haze', 'corrosive lowland basins and bright highland plateaus'], random);
  }

  if (bodyClass === 'ice world' || orbitAu > 2) {
    return choose(['frozen crust with sublimation scarps', 'ice plains over fractured darker material', 'cold cratered terrain with volatile deposits'], random);
  }

  return choose(['airless cratered rock and dust', 'dry highlands with exposed mineral seams', 'rugged basaltic terrain with thermal extremes'], random);
}

function atmosphereNote(bodyClass: string, isMainWorld: boolean, random: () => number): string {
  if (bodyClass === 'gas giant') {
    return choose(['hydrogen-helium envelope with trace storms', 'deep volatile atmosphere with violent shear bands'], random);
  }

  if (bodyClass === 'asteroid belt') {
    return 'no shared atmosphere; only local sealed habitats or cometary outgassing';
  }

  if (bodyClass === 'garden world') {
    return isMainWorld ? 'breathable or near-breathable envelope after local verification' : choose(['marginal breathable envelope with biological caution', 'standard atmosphere with regional contaminants'], random);
  }

  if (bodyClass === 'ocean world') {
    return choose(['humid atmosphere with heavy cloud cover', 'dense marine weather system with storm fronts'], random);
  }

  if (bodyClass === 'greenhouse world') {
    return choose(['dense toxic atmosphere with severe heat load', 'high-pressure corrosive atmosphere'], random);
  }

  if (bodyClass === 'ice world' || bodyClass === 'dwarf iceball') {
    return choose(['trace atmosphere with volatile seasonal pulses', 'thin nitrogen or methane traces'], random);
  }

  return choose(['thin inert atmosphere', 'vacuum to trace exosphere', 'tenuous dust-charged exosphere'], random);
}

function operationalHazard(bodyClass: string, orbitAu: number, random: () => number): string {
  if (bodyClass === 'gas giant') {
    return choose(['radiation belts and severe atmospheric turbulence', 'magnetosphere interference and deep gravity well', 'fast storms with poor rescue windows'], random);
  }

  if (bodyClass === 'asteroid belt') {
    return choose(['high relative velocities through debris lanes', 'unstable anchoring and sensor clutter', 'micro-impact risk during long operations'], random);
  }

  if (bodyClass === 'greenhouse world') {
    return choose(['heat stress and corrosive exposure', 'dense haze, pressure load, and limited evacuation time'], random);
  }

  if (bodyClass === 'garden world' || bodyClass === 'ocean world') {
    return choose(['weather windows and biological contamination controls', 'storm systems and quarantine protocols', 'terrain access limited by ecology or hydrology'], random);
  }

  if (orbitAu > 2) {
    return choose(['cold-soak failures and volatile plume activity', 'low solar power and brittle surface hazards'], random);
  }

  return choose(['thermal cycling and dust abrasion', 'limited shielding from solar events', 'rough terrain and navigation shadows'], random);
}

function visitHook(bodyClass: string, isMainWorld: boolean, random: () => number): string {
  if (isMainWorld) {
    return choose(['primary campaign site with factions competing for access', 'anchor world for surveys, trade, and local disputes', 'main settlement focus with unresolved environmental stakes'], random);
  }

  if (bodyClass === 'gas giant') {
    return choose(['fuel-skimming route contested by orbital operators', 'storm-probe data worth a risky close pass', 'moon system hiding survey or smuggling traffic'], random);
  }

  if (bodyClass === 'asteroid belt') {
    return choose(['claim dispute around a high-value rock', 'hidden cache among similar signatures', 'rescue operation across drifting work sites'], random);
  }

  if (bodyClass === 'garden world' || bodyClass === 'ocean world') {
    return choose(['survey anomaly that may change settlement rights', 'remote habitat with a failing supply chain', 'protected landing site under political pressure'], random);
  }

  return choose(['prospecting target with an inconvenient discovery', 'navigation beacon or old installation needs inspection', 'brief landing window exposes a local mystery'], random);
}

function buildBodyDetails(bodyClass: string, radiusEarth: number, orbitAu: number, isMainWorld: boolean, random: () => number): BodyDetails {
  return {
    gravityG: bodyGravity(bodyClass, radiusEarth),
    dayLengthHours: bodyDayLengthHours(bodyClass, radiusEarth, random),
    surfaceCondition: surfaceCondition(bodyClass, orbitAu, isMainWorld, random),
    atmosphereNote: atmosphereNote(bodyClass, isMainWorld, random),
    operationalHazard: operationalHazard(bodyClass, orbitAu, random),
    visitHook: visitHook(bodyClass, isMainWorld, random)
  };
}

function moonPeriodDays(orbitKm: number): number {
  return Number(Math.max(0.4, (orbitKm / 384400) ** 1.5 * 27.3).toFixed(1));
}

function moonClass(parentClass: string, orbitAu: number, moonIndex: number, random: () => number): string {
  if (parentClass === 'gas giant') {
    if (moonIndex === 0 && orbitAu < 5.5) {
      return choose(['volcanic moon', 'rock-ice moon'], random);
    }

    if (moonIndex > 2) {
      return choose(['ice moon', 'captured moon', 'captured moon'], random);
    }

    return choose(['ice moon', 'rock-ice moon', 'volcanic moon', 'captured moon'], random);
  }

  if (parentClass === 'garden world' || parentClass === 'ocean world') {
    return orbitAu > 1.8 ? choose(['ice moon', 'rock moon', 'captured moon'], random) : choose(['rock moon', 'captured moon', 'ice moon'], random);
  }

  if (parentClass === 'ice world') {
    return choose(['ice moon', 'captured moon', 'dwarf moon'], random);
  }

  return choose(['rock moon', 'captured moon', 'dwarf moon'], random);
}

function moonRadius(moonKind: string, parentRadiusEarth: number, random: () => number): number {
  const parentLimit = parentRadiusEarth >= 6 ? 0.42 : Math.max(0.035, parentRadiusEarth * 0.32);
  let radius: number;

  if (moonKind === 'dwarf moon') {
    radius = 0.025 + random() * 0.055;
  } else if (moonKind === 'captured moon') {
    radius = 0.035 + random() * 0.1;
  } else if (moonKind === 'volcanic moon') {
    radius = 0.12 + random() * 0.18;
  } else if (moonKind === 'ice moon' || moonKind === 'rock-ice moon') {
    radius = 0.1 + random() * 0.26;
  } else {
    radius = 0.1 + random() * 0.2;
  }

  return Number(Math.min(radius, parentLimit).toFixed(3));
}

function moonNote(moonKind: string, isMainWorldMoon: boolean): string {
  if (isMainWorldMoon) {
    return 'visible from the main world and useful for calendars, tides, or nearby operations';
  }

  const notes: Record<string, string> = {
    'ice moon': 'volatile-rich surface and possible subsurface ocean pockets',
    'rock-ice moon': 'mixed crust with useful survey and mining targets',
    'volcanic moon': 'tidal heating, plume activity, and severe local hazards',
    'captured moon': 'irregular orbit and uncertain origin',
    'rock moon': 'airless rocky surface with stable landing sites',
    'dwarf moon': 'small irregular body suited to beacons or hidden caches'
  };

  return notes[moonKind] ?? 'minor moon of local operational interest';
}

function moonCountForBody(parentClass: string, parentRadiusEarth: number, orbitAu: number, random: () => number): number {
  if (parentClass === 'asteroid belt') {
    return 0;
  }

  if (parentClass === 'dwarf iceball') {
    return random() > 0.82 ? 1 : 0;
  }

  if (parentClass === 'gas giant') {
    const radiusBonus = Math.max(0, Math.floor((parentRadiusEarth - 6) / 1.4));
    const outerBonus = orbitAu > 5.5 ? 2 : orbitAu > 2.5 ? 1 : 0;
    return Math.min(18, Math.floor(4 + random() * 7) + radiusBonus + outerBonus);
  }

  if (parentRadiusEarth < 0.55) {
    return random() > 0.9 ? 1 : 0;
  }

  if (parentRadiusEarth < 0.85) {
    return random() > 0.68 ? 1 : 0;
  }

  const baseChance = parentClass === 'garden world' || parentClass === 'ocean world' ? 0.56 : 0.36;
  const secondChance = orbitAu > 1.8 ? 0.22 : 0.12;
  let moonCount = random() < baseChance ? 1 : 0;

  if (moonCount && random() < secondChance) {
    moonCount += 1;
  }

  return moonCount;
}

function ringSystemFromInnerMoonlets(innerMoonlets: number): MoonSystemDetails['ringSystem'] {
  if (innerMoonlets >= 10) {
    return 'spectacular';
  }

  if (innerMoonlets >= 6) {
    return 'visible';
  }

  if (innerMoonlets >= 3) {
    return 'faint';
  }

  return 'none';
}

function buildMoonSystemDetails(parentClass: string, orbitAu: number, moonCount: number, majorMoonCount: number, random: () => number): MoonSystemDetails {
  if (parentClass === 'asteroid belt') {
    return {
      innerMoonlets: 0,
      majorMoonFamilies: 0,
      outerMoonlets: 0,
      ringSystem: 'none',
      notes: 'belt objects are treated as independent small bodies rather than satellites'
    };
  }

  if (parentClass === 'gas giant') {
    const closeOrbitPenalty = orbitAu < 0.1 ? 10 : orbitAu < 0.5 ? 8 : orbitAu < 0.75 ? 6 : orbitAu < 1.5 ? 3 : 0;
    const innerMoonlets = Math.max(0, rollDice(2, random) - closeOrbitPenalty);
    const outerPenalty = orbitAu < 0.5 ? 99 : orbitAu < 0.75 ? 5 : orbitAu < 1.5 ? 4 : orbitAu < 3 ? 1 : 0;
    const outerMoonlets = outerPenalty >= 99 ? 0 : Math.max(0, rollDie(random) - outerPenalty);
    const ringSystem = ringSystemFromInnerMoonlets(innerMoonlets);

    return {
      innerMoonlets,
      majorMoonFamilies: majorMoonCount,
      outerMoonlets,
      ringSystem,
      notes: ringSystem === 'spectacular' ? 'dense inner moonlet family feeds a prominent ring system' : ringSystem === 'visible' ? 'ring system is visible to modest instruments' : ringSystem === 'faint' ? 'thin ring material is present near the inner moonlets' : 'no significant ring system generated'
    };
  }

  const moonlets = moonCount > majorMoonCount ? moonCount - majorMoonCount : Math.max(0, rollDie(random) - 4);

  return {
    innerMoonlets: 0,
    majorMoonFamilies: majorMoonCount,
    outerMoonlets: moonlets,
    ringSystem: 'none',
    notes: majorMoonCount > 0 ? 'terrestrial satellite system dominated by one or two major moons' : moonlets > 0 ? 'minor captured moonlets only' : 'no significant satellite family generated'
  };
}

function buildMajorMoons(parentName: string, parentClass: string, parentRadiusEarth: number, orbitAu: number, moonCount: number, isMainWorld: boolean, random: () => number): MajorMoon[] {
  const majorMoonCount = Math.min(moonCount, parentClass === 'gas giant' ? 5 : 2);
  const moons: MajorMoon[] = [];
  let orbitKm = parentClass === 'gas giant' ? 180000 + random() * 160000 : 90000 + random() * 120000;

  for (let index = 0; index < majorMoonCount; index += 1) {
    orbitKm = Math.round(orbitKm * (1.45 + random() * 0.75));
    const kind = moonClass(parentClass, orbitAu, index, random);
    const name = `${parentName} ${String.fromCharCode(97 + index)}`;

    moons.push({
      id: `${parentName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-moon-${index + 1}`,
      name,
      moonClass: kind,
      orbitKm,
      orbitalPeriodDays: moonPeriodDays(orbitKm),
      radiusEarth: moonRadius(kind, parentRadiusEarth, random),
      note: moonNote(kind, isMainWorld)
    });
  }

  return moons;
}

function buildOrbitalBodies(worldName: string, worldType: string, star: StarComponent, orbitSlots: OrbitSlot[], arrangement: GasGiantArrangement, snowLineAu: number, random: () => number): OrbitalBody[] {
  const occupiedSlots = orbitSlots.filter((slot) => slot.contents !== 'empty orbit');
  const terrestrialSlots = occupiedSlots.filter((slot) => slot.contents === 'terrestrial planet' || slot.contents === 'asteroid belt');
  const mainWorldIdealOrbit = Math.sqrt(star.luminositySolar);
  const mainWorldSlot = terrestrialSlots.reduce((best, slot) => Math.abs(slot.orbitAu - mainWorldIdealOrbit) < Math.abs(best.orbitAu - mainWorldIdealOrbit) ? slot : best, terrestrialSlots[0] ?? occupiedSlots[0]);

  return occupiedSlots.map((slot, index) => {
    const isMainWorld = slot.id === mainWorldSlot.id;
    const bodyClass = isMainWorld ? worldTypeToBodyClass(worldType) : bodyClassFromOrbit(slot, star, random);
    const name = isMainWorld ? worldName : `Orbit ${index + 1}`;
    const radiusEarth = bodyRadius(bodyClass, random);
    const details = buildBodyDetails(bodyClass, radiusEarth, slot.orbitAu, isMainWorld, random);
    const moonCount = moonCountForBody(bodyClass, radiusEarth, slot.orbitAu, random);
    const majorMoons = buildMajorMoons(name, bodyClass, radiusEarth, slot.orbitAu, moonCount, isMainWorld, random);
    const physical = buildBodyPhysicalDetails(bodyClass, star, slot.orbitAu, radiusEarth, details.gravityG, majorMoons.length, random);
    const moonSystem = buildMoonSystemDetails(bodyClass, slot.orbitAu, moonCount, majorMoons.length, random);
    const dynamic = buildBodyDynamicDetails(bodyClass, star, arrangement, snowLineAu, { orbitAu: slot.orbitAu, orbitalPeriodDays: orbitalPeriodDays(slot.orbitAu), majorMoons }, physical, random);

    return {
      id: `${index + 1}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      name,
      bodyClass,
      orbitAu: slot.orbitAu,
      orbitalPeriodDays: orbitalPeriodDays(slot.orbitAu),
      radiusEarth,
      color: bodyColor(bodyClass),
      isMainWorld,
      moons: moonCount,
      majorMoons,
      moonSystem,
      dynamic,
      details: {
        ...details,
        dayLengthHours: dynamic.solarDayHours ?? dynamic.rotationPeriodHours
      },
      physical
    };
  });
}

export function summarizeSystem(bodies: OrbitalBody[], notableSiteCount = 0): SystemSummary {
  const mainWorld = bodies.find((body) => body.isMainWorld) ?? bodies[0];

  return {
    totalBodies: bodies.length,
    mainWorldOrbitAu: mainWorld?.orbitAu ?? 0,
    gasGiantCount: bodies.filter((body) => body.bodyClass === 'gas giant').length,
    beltCount: bodies.filter((body) => body.bodyClass === 'asteroid belt').length,
    majorMoonCount: bodies.reduce((total, body) => total + body.majorMoons.length, 0),
    notableSiteCount,
    outermostOrbitAu: bodies.reduce((outermost, body) => Math.max(outermost, body.orbitAu), 0)
  };
}

function siteTypeForLocation(body: OrbitalBody, random: () => number): string {
  if (body.isMainWorld) {
    return choose(['contested settlement', 'survey headquarters', 'restricted ecological preserve'], random);
  }

  if (body.bodyClass === 'gas giant') {
    return choose(['fuel-skimming platform', 'storm-probe route', 'magnetosphere research station'], random);
  }

  if (body.bodyClass === 'asteroid belt') {
    return choose(['claim dispute', 'hidden cache', 'drifting work camp'], random);
  }

  if (body.bodyClass === 'garden world' || body.bodyClass === 'ocean world') {
    return choose(['protected landing zone', 'remote habitat', 'survey anomaly'], random);
  }

  if (body.bodyClass === 'ice world' || body.bodyClass === 'dwarf iceball') {
    return choose(['volatile prospect', 'buried signal', 'cold-storage outpost'], random);
  }

  return choose(['prospecting site', 'old beacon', 'unmapped hazard'], random);
}

function siteHook(siteType: string, campaignStyle: string, random: () => number): string {
  const hooks: Record<string, readonly string[]> = {
    'contested settlement': [`a ${campaignStyle} dispute has turned routine permits into a local crisis`, 'a faction claims emergency authority over the main landing corridor'],
    'survey headquarters': ['new survey data contradicts the public system brief', `the ${campaignStyle} mission depends on a missing field team`],
    'restricted ecological preserve': ['the safest route crosses protected territory', 'local biology has become evidence in a political fight'],
    'fuel-skimming platform': ['fuel access is being rationed after a near-disaster', 'a platform crew reports impossible sensor echoes below the cloud deck'],
    'storm-probe route': ['a valuable probe is descending into unrecoverable pressure layers', 'storm timing creates a short rescue or theft window'],
    'magnetosphere research station': ['interference is hiding traffic through the outer system', 'station data points to a dangerous radiation-cycle change'],
    'claim dispute': ['two crews have matching legal claims to the same body', 'a rich strike may not be natural'],
    'hidden cache': ['old transponder bursts point to concealed supplies or contraband', 'a cache exists only during a narrow orbital alignment'],
    'drifting work camp': ['a work camp has lost station-keeping authority', 'miners refuse evacuation after finding something off-manifest'],
    'protected landing zone': ['access is limited by treaty, weather, and local politics', 'the landing zone is the only practical path to a larger mystery'],
    'remote habitat': ['the habitat is quiet but still broadcasting valid credentials', 'a supply contract masks who really controls the site'],
    'survey anomaly': ['the anomaly changes value depending on who publishes first', 'repeat measurements disagree in a way crews can exploit'],
    'volatile prospect': ['the prospect is valuable enough to justify risky extraction', 'volatiles are moving in ways the model did not predict'],
    'buried signal': ['a weak signal repeats beneath ice or regolith', 'the signal matches no current faction code'],
    'cold-storage outpost': ['a dormant outpost contains time-sensitive cargo', 'the site is still cold but recently accessed'],
    'prospecting site': ['a routine assay exposes a strategic resource', 'the site is cheap to reach but difficult to hold'],
    'old beacon': ['the beacon is older than the current survey charter', 'its signal points somewhere it should not know about'],
    'unmapped hazard': ['the hazard makes normal routing unreliable', 'someone has been using the hazard as cover']
  };

  return choose(hooks[siteType] ?? ['a quiet location has become unexpectedly relevant'], random);
}

function buildNotableSites(bodies: OrbitalBody[], mode: GeneratorMode, campaignStyle: string, random: () => number): NotableSite[] {
  const targetSiteCount = mode === 'detailed' ? 5 : mode === 'system' ? 3 : 2;
  const siteCount = Math.min(targetSiteCount, Math.max(1, bodies.length - 1));
  const candidates = bodies.filter((body) => body.isMainWorld || body.majorMoons.length || body.bodyClass !== 'dwarf iceball' || random() > 0.72);
  const remaining = [...candidates];
  const sites: NotableSite[] = [];

  for (let index = 0; index < siteCount && remaining.length; index += 1) {
    const body = remaining.splice(Math.floor(random() * remaining.length), 1)[0];
    const moon = body.majorMoons.length && random() > 0.55 ? choose(body.majorMoons, random) : undefined;
    const siteType = siteTypeForLocation(body, random);
    const location = moon ? `${moon.name}, moon of ${body.name}` : body.name;

    sites.push({
      id: `${body.id}-site-${index + 1}`,
      name: `${location} ${siteType}`,
      location,
      parentBodyId: body.id,
      moonId: moon?.id,
      siteType,
      hook: siteHook(siteType, campaignStyle, random),
      complication: choose(['jurisdiction is unclear', 'local conditions limit the operating window', 'a faction is concealing key data', 'the safest approach is politically costly', 'the first report is probably incomplete'], random)
    });
  }

  return sites;
}

function refineMainWorldSummary(world: GeneratedWorld, mainWorld: OrbitalBody | undefined): GeneratedWorld {
  if (!mainWorld?.physical) {
    return world;
  }

  const pressure = mainWorld.physical.pressureCategory;
  const atmosphere = pressure === 'Trace' ? 'None or trace' : pressure === 'Very Thin' ? 'Very thin' : pressure === 'Thin' ? 'Thin breathable' : pressure === 'Standard' ? 'Standard breathable' : pressure === 'Dense' ? 'Dense breathable' : mainWorld.bodyClass === 'greenhouse world' ? 'Corrosive or exotic' : 'Marginal toxic';
  const hydrographics = mainWorld.physical.hydrographicCoveragePercent <= 10
    ? '0-10% surface water'
    : mainWorld.physical.hydrographicCoveragePercent <= 40
      ? '20-40% surface water'
      : mainWorld.physical.hydrographicCoveragePercent <= 70
        ? '50-70% surface water'
        : '80-100% surface water';

  return {
    ...world,
    atmosphere,
    hydrographics: mainWorld.bodyClass === 'ice world' || mainWorld.bodyClass === 'dwarf iceball' ? 'Locked ice deposits' : hydrographics,
    climate: mainWorld.physical.climateType,
    worldSize: worldSizeFromCompleteType(mainWorld.physical.completeWorldType),
    resources: `${resourceValueLabel(mainWorld.physical.resourceValueModifier)} (RVM ${mainWorld.physical.resourceValueModifier})`,
    habitability: `${habitabilityLabel(mainWorld.physical.habitabilityScore)} (${mainWorld.physical.habitabilityScore})`,
    orbitalDynamics: mainWorld.dynamic?.note ?? world.orbitalDynamics,
    geologicActivity: mainWorld.physical.geologicActivity
  };
}

export function formatOrbitalBodyAsMarkdown(body: OrbitalBody, includeConstructionDetails = false): string {
  const bodyLine = `- ${body.name}: ${body.bodyClass}, ${body.orbitAu} AU, ${body.orbitalPeriodDays} days, radius ${formatRadius(body.radiusEarth)}, ${body.moons} moons, ${body.majorMoons.length} major${body.isMainWorld ? ' (main world)' : ''}`;
  const detailLines = [
    `  - Surface: ${body.details.surfaceCondition}`,
    `  - Gravity/day: ${body.details.gravityG} g, ${body.details.dayLengthHours} hours`,
    `  - Atmosphere: ${body.details.atmosphereNote}`,
    `  - Hazard: ${body.details.operationalHazard}`,
    `  - Visit hook: ${body.details.visitHook}`
  ];

  if (includeConstructionDetails && body.physical) {
    detailLines.push(`  - Construction: ${body.physical.completeWorldType}, blackbody ${body.physical.blackbodyTemperatureK} K, average ${body.physical.averageSurfaceTemperatureK} K (${body.physical.climateType}), ${body.physical.atmosphericPressureAtm} atm ${body.physical.pressureCategory}, hydrographics ${body.physical.hydrographicCoveragePercent}%, volcanism ${body.physical.volcanicActivity}, tectonics ${body.physical.tectonicActivity}, RVM ${body.physical.resourceValueModifier}, habitability ${body.physical.habitabilityScore}, affinity ${body.physical.affinityScore}`);
  }

  if (includeConstructionDetails && body.moonSystem) {
    detailLines.push(`  - Satellite families: ${body.moonSystem.innerMoonlets} inner moonlets, ${body.moonSystem.majorMoonFamilies} major moons, ${body.moonSystem.outerMoonlets} outer moonlets, ${body.moonSystem.ringSystem} rings; ${body.moonSystem.notes}`);
  }

  if (includeConstructionDetails && body.dynamic) {
    detailLines.push(`  - Dynamics: eccentricity ${body.dynamic.orbitalEccentricity}, separation ${body.dynamic.minimumSeparationAu}-${body.dynamic.maximumSeparationAu} AU, tidal effect ${body.dynamic.tidalEffect}, rotation ${body.dynamic.rotationPeriodHours} hours${body.dynamic.solarDayHours ? `, local day ${body.dynamic.solarDayHours} hours` : ', no ordinary local day'}, axial tilt ${body.dynamic.axialTiltDegrees} degrees${body.dynamic.retrogradeRotation ? ', retrograde' : ''}; ${body.dynamic.note}`);
  }

  if (!body.majorMoons.length) {
    return [bodyLine, ...detailLines, '  - Major moons: none'].join('\n');
  }

  return [
    bodyLine,
    ...detailLines,
    '  - Major moons:',
    ...body.majorMoons.map((moon) => `    - ${moon.name}: ${moon.moonClass}, ${moon.orbitKm.toLocaleString()} km orbit, ${moon.orbitalPeriodDays} days, radius ${formatRadius(moon.radiusEarth)}; ${moon.note}`)
  ].join('\n');
}

export function generateSpaceSystem(input: GeneratorInput): GeneratedSystem {
  const seed = normalizeText(input.seed, 'Haven-001');
  const campaignStyle = normalizeText(input.campaignStyle, 'frontier exploration');
  const random = createRandom(`${seed}:${campaignStyle}:${input.realism}:${input.mode}`);
  const worldName = `${choose(generationOptions.nameRoots, random)}-${Math.floor(random() * 900 + 100)}`;
  const worldType = input.realism === 'hard-science' ? choose(generationOptions.worldTypes.slice(0, 6), random) : choose(generationOptions.worldTypes, random);
  const worldProfile = worldTypeProfiles[worldType];
  const selectedBases = Array.from(new Set([choose(generationOptions.bases, random), choose(generationOptions.bases, random)])).slice(0, 2);
  const factions = Array.from(new Set([choose(generationOptions.factions, random), choose(generationOptions.factions, random), choose(generationOptions.factions, random)])).slice(0, 3);
  const conflicts = Array.from(new Set([choose(generationOptions.conflicts, random), choose(generationOptions.conflicts, random)])).slice(0, 2);
  const secrets = Array.from(new Set([choose(generationOptions.secrets, random), choose(generationOptions.secrets, random)])).slice(0, 2);

  let world: GeneratedWorld = {
    name: worldName,
    concept: `${campaignStyle} world with ${choose(['political pressure', 'unmapped hazards', 'commercial stakes', 'scientific mysteries', 'cultural friction'], random)} at the center of play`,
    worldType,
    atmosphere: choose(worldProfile.atmospheres, random),
    hydrographics: choose(worldProfile.hydrographics, random),
    climate: choose(worldProfile.climates, random),
    worldSize: choose(worldProfile.worldSizes, random),
    resources: choose(generationOptions.resources, random),
    habitability: choose(worldProfile.habitability, random),
    orbitalDynamics: choose(worldProfile.orbitalDynamics, random),
    geologicActivity: choose(worldProfile.geologicActivity, random),
    settlement: choose(worldProfile.settlements, random),
    technologyLevel: choose(generationOptions.technologyLevels, random),
    population: choose(worldProfile.populations, random),
    society: choose(generationOptions.societies, random),
    controlRating: `CR ${Math.floor(random() * 6)}`,
    economics: choose(generationOptions.economics, random),
    bases: selectedBases,
    adventureUses: [
      `Open with a local problem tied to ${campaignStyle}.`,
      `Make the environment matter through ${worldType.toLowerCase()} constraints.`,
      `Put the ${factions[0]} in conflict with the ${factions[1] ?? 'local authorities'}.`
    ]
  };

  const starProfile = buildStarProfile(input.realism, random);
  const stars = generateStars(world.worldType, input.realism, random);
  const primaryStar = stars[0];
  const orbitalZones = buildOrbitalZones(stars);
  const primaryZone = orbitalZones[0];
  const gasGiantArrangement = chooseGasGiantArrangement(primaryZone, random);
  const orbitSlotsWithoutBodies = buildOrbitSlots(primaryStar, primaryZone, gasGiantArrangement, world.worldType, random);
  const orbitalZone = choose(generationOptions.orbitalZones, random);
  const systemFeature = choose(generationOptions.systemFeatures, random);
  const travelHazard = choose(generationOptions.travelHazards, random);
  const orbitalBodies = buildOrbitalBodies(world.name, world.worldType, primaryStar, orbitSlotsWithoutBodies, gasGiantArrangement, primaryZone.snowLineAu, random);
  world = refineMainWorldSummary(world, orbitalBodies.find((body) => body.isMainWorld));
  const orbitSlots = orbitSlotsWithoutBodies.map((slot) => ({ ...slot, bodyId: orbitalBodies.find((body) => body.orbitAu === slot.orbitAu)?.id }));
  const notableSites = buildNotableSites(orbitalBodies, input.mode, campaignStyle, random);

  return {
    title: `${world.name} System Brief`,
    brief: `${input.mode} generation using the stable Space 4E design sequence. Table-derived numeric details should be checked against the source document before final use.`,
    starProfile: buildStarProfileFromComponents(stars) || starProfile,
    stars,
    orbitalZones,
    gasGiantArrangement,
    orbitSlots,
    orbitalZone,
    systemFeature,
    travelHazard,
    factions,
    conflicts,
    secrets,
    systemSummary: summarizeSystem(orbitalBodies, notableSites.length),
    orbitalBodies,
    notableSites,
    designSequence: buildSequence(input.mode),
    world,
    reviewNotes: sourceCaveats
  };
}

export function formatSystemAsMarkdown(system: GeneratedSystem, includeConstructionDetails = false): string {
  const constructionDetails = includeConstructionDetails ? [
    '',
    '## Construction Details',
    `- Stellar age: ${system.stars[0].ageBillionYears} billion years`,
    `- Gas giant arrangement: ${system.gasGiantArrangement}`,
    `- Construction limits: inner ${system.orbitalZones[0].innerLimitAu} AU, snow line ${system.orbitalZones[0].snowLineAu} AU, outer ${system.orbitalZones[0].outerLimitAu} AU`,
    '',
    '### Stellar Components',
    ...system.stars.map((star) => `- ${star.name}: ${star.massSolar} solar masses, ${star.spectralType} ${star.luminosityClass}, ${star.temperatureK} K, ${star.luminositySolar} Lsol, radius ${star.radiusAu} AU${star.orbitalRadiusAu ? `, orbit ${star.orbitalRadiusAu} AU, eccentricity ${star.eccentricity}, separation ${star.minSeparationAu}-${star.maxSeparationAu} AU` : ''}`),
    '',
    '### Orbit Slots',
    ...system.orbitSlots.map((slot) => `- ${slot.orbitAu} AU: ${slot.contents}${slot.spacingRatio ? `, spacing ratio ${slot.spacingRatio}` : ''}`)
  ] : [];

  return [
    `# ${system.title}`,
    '',
    system.brief,
    '',
    `**Star profile:** ${system.starProfile}`,
    `**Orbital zone:** ${system.orbitalZone}`,
    `**System feature:** ${system.systemFeature}`,
    `**Travel hazard:** ${system.travelHazard}`,
    `**System scale:** ${system.systemSummary.totalBodies} bodies, ${system.systemSummary.gasGiantCount} gas giants, ${system.systemSummary.beltCount} belts, ${system.systemSummary.majorMoonCount} major moons, ${system.systemSummary.notableSiteCount} notable sites`,
    `**Main-world orbit:** ${system.systemSummary.mainWorldOrbitAu} AU; outermost orbit ${system.systemSummary.outermostOrbitAu} AU`,
    ...constructionDetails,
    '',
    '## Orbital Layout',
    ...system.orbitalBodies.map((body) => formatOrbitalBodyAsMarkdown(body, includeConstructionDetails)),
    '',
    '## Situation',
    `- Factions: ${system.factions.join(', ')}`,
    `- Conflicts: ${system.conflicts.join(', ')}`,
    `- Secrets: ${system.secrets.join(', ')}`,
    '',
    '## Notable Sites',
    ...system.notableSites.map((site) => `- ${site.name}: ${site.hook}; complication: ${site.complication}.`),
    '',
    '## Main World',
    `- Name: ${system.world.name}`,
    `- Concept: ${system.world.concept}`,
    `- World type: ${system.world.worldType}`,
    `- Atmosphere: ${system.world.atmosphere}`,
    `- Hydrographics: ${system.world.hydrographics}`,
    `- Climate: ${system.world.climate}`,
    `- World size: ${system.world.worldSize}`,
    `- Resources: ${system.world.resources}`,
    `- Habitability: ${system.world.habitability}`,
    `- Orbital dynamics: ${system.world.orbitalDynamics}`,
    `- Geologic activity: ${system.world.geologicActivity}`,
    `- Settlement: ${system.world.settlement}`,
    `- Technology level: ${system.world.technologyLevel}`,
    `- Population: ${system.world.population}`,
    `- Society: ${system.world.society}`,
    `- Control rating: ${system.world.controlRating}`,
    `- Economics: ${system.world.economics}`,
    `- Bases: ${system.world.bases.join(', ')}`,
    '',
    '## Adventure Uses',
    ...system.world.adventureUses.map((item) => `- ${item}`)
  ].join('\n');
}
