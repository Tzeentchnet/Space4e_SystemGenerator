import type { GeneratorMode } from './generator';

export interface SequenceStep {
  step: number;
  title: string;
  group: 'basic worldbuilding' | 'star system' | 'world details';
}

export const sourceFiles = [
  'C:\\Users\\kennpet\\AppData\\Roaming\\Python\\Python313\\site-packages\\conversion_results\\1442891531045\\1442891531045.md',
  '../space_shorter.pdf',
  '../1442891531045.md'
] as const;

export const sourceCaveats = [
  'Use the accurate converted Markdown path as the stable reference backbone.',
  'Verify exact table rows, dice ranges, and modifiers against the converted source before final use.',
  'Treat generated values as campaign drafts rather than canonical rules output.'
];

export const sequenceSteps: SequenceStep[] = [
  { step: 1, title: 'Concept', group: 'basic worldbuilding' },
  { step: 2, title: 'World Type', group: 'basic worldbuilding' },
  { step: 3, title: 'Atmosphere', group: 'basic worldbuilding' },
  { step: 4, title: 'Hydrographic Coverage', group: 'basic worldbuilding' },
  { step: 5, title: 'Climate', group: 'basic worldbuilding' },
  { step: 6, title: 'World Size', group: 'basic worldbuilding' },
  { step: 7, title: 'Resources and Habitability', group: 'basic worldbuilding' },
  { step: 8, title: 'Settlement Type', group: 'basic worldbuilding' },
  { step: 9, title: 'Technology Level', group: 'basic worldbuilding' },
  { step: 10, title: 'Population', group: 'basic worldbuilding' },
  { step: 11, title: 'Society Type', group: 'basic worldbuilding' },
  { step: 12, title: 'Control Rating', group: 'basic worldbuilding' },
  { step: 13, title: 'Economics', group: 'basic worldbuilding' },
  { step: 14, title: 'Bases and Installations', group: 'basic worldbuilding' },
  { step: 15, title: 'Number of Stars', group: 'star system' },
  { step: 16, title: 'Star Masses', group: 'star system' },
  { step: 17, title: 'Star System Age', group: 'star system' },
  { step: 18, title: 'Stellar Characteristics', group: 'star system' },
  { step: 19, title: 'Companion Star Orbits', group: 'star system' },
  { step: 20, title: 'Locate Orbital Zones', group: 'star system' },
  { step: 21, title: 'Placing First Planets', group: 'star system' },
  { step: 22, title: 'Place Planetary Orbits', group: 'star system' },
  { step: 23, title: 'Place Worlds', group: 'star system' },
  { step: 24, title: 'Place Moons', group: 'star system' },
  { step: 25, title: 'World Types', group: 'world details' },
  { step: 26, title: 'Atmosphere', group: 'world details' },
  { step: 27, title: 'Hydrographics', group: 'world details' },
  { step: 28, title: 'Climate', group: 'world details' },
  { step: 29, title: 'World Sizes', group: 'world details' },
  { step: 30, title: 'Dynamic Parameters', group: 'world details' },
  { step: 31, title: 'Geologic Activity', group: 'world details' },
  { step: 32, title: 'Resources and Habitability', group: 'world details' },
  { step: 33, title: 'Settlement Type', group: 'world details' },
  { step: 34, title: 'Technology Level', group: 'world details' },
  { step: 35, title: 'Population', group: 'world details' },
  { step: 36, title: 'Society Type', group: 'world details' },
  { step: 37, title: 'Control Rating', group: 'world details' },
  { step: 38, title: 'Economics', group: 'world details' },
  { step: 39, title: 'Bases and Installations', group: 'world details' }
];

export const generationOptions = {
  worldTypes: ['Tiny Ice', 'Small Rock', 'Small Hadean', 'Standard Garden', 'Standard Ocean', 'Standard Desert', 'Large Greenhouse'],
  atmospheres: ['None or trace', 'Very thin', 'Thin breathable', 'Standard breathable', 'Dense breathable', 'Marginal toxic', 'Corrosive or exotic'],
  hydrographics: ['0-10% surface water', '20-40% surface water', '50-70% surface water', '80-100% surface water', 'Locked ice deposits', 'Subsurface ocean'],
  climates: ['Frozen', 'Cold', 'Cool temperate', 'Warm temperate', 'Tropical', 'Hot', 'Infernal'],
  worldSizes: ['Tiny', 'Small', 'Standard', 'Large'],
  resources: ['Very poor', 'Poor', 'Average', 'Abundant', 'Rich'],
  habitability: ['Hostile', 'Marginal', 'Tolerable', 'Comfortable', 'Ideal for baseline humans'],
  settlements: ['Uninhabited survey target', 'Hidden outpost', 'Frontier colony', 'Corporate holding', 'Independent world', 'Imperial province', 'Research preserve'],
  technologyLevels: ['TL8 transitional', 'TL9 early interstellar', 'TL10 mature interstellar', 'TL11 advanced', 'Divergent local technology'],
  populations: ['Dozens', 'Thousands', 'Hundreds of thousands', 'Millions', 'Billions', 'Transient only'],
  societies: ['Clan networks', 'Bureaucratic colony', 'Corporate charter', 'Representative polity', 'Military authority', 'Aristocratic patronage', 'Anarchic settlements'],
  economics: ['Subsistence and salvage', 'Resource extraction', 'Specialized export', 'Trade crossroads', 'Research economy', 'Strategic military funding'],
  bases: ['Scout station', 'Naval depot', 'Research base', 'Corporate enclave', 'Alien ruin site', 'Refueling port', 'No permanent installations'],
  geologicActivity: ['Dead', 'Light', 'Moderate', 'Heavy', 'Extreme'],
  orbitalDynamics: ['Slow outer orbit', 'Stable habitable-zone orbit', 'Eccentric orbit', 'Tide-locked close orbit', 'Resonant moon system'],
  orbitalZones: ['inner zone', 'life zone', 'outer zone', 'cold edge', 'gas giant region'],
  bodyClasses: ['rock planet', 'greenhouse world', 'garden world', 'ocean world', 'ice world', 'asteroid belt', 'gas giant', 'dwarf iceball'],
  systemFeatures: ['dense asteroid belt', 'distant cometary halo', 'young debris disk', 'captured rogue body', 'ancient probe route', 'unstable jump limit'],
  travelHazards: ['radiation storms', 'dust-rich transfer paths', 'unreliable navigation fixes', 'pirate-friendly shadow zones', 'long refueling gaps', 'survey-data blind spots'],
  factions: ['survey service', 'merchant combine', 'colonial council', 'naval intelligence office', 'terraforming cartel', 'local defense league', 'academic expedition', 'religious diaspora'],
  conflicts: ['jurisdiction dispute', 'resource claim race', 'quarantine breach', 'succession crisis', 'missing expedition', 'labor revolt', 'first-contact panic', 'smuggling corridor'],
  secrets: ['misidentified biosphere', 'buried alien installation', 'falsified survey data', 'illegal genetic project', 'hidden military cache', 'unmapped jump route', 'ancient impact record', 'rogue artificial mind'],
  nameRoots: ['Aster', 'Brindle', 'Cyrene', 'Damaris', 'Eos', 'Haven', 'Iolanthe', 'Kepler', 'Lumen', 'Mira', 'Nysa', 'Orison']
} as const;

export const worldTypeProfiles = {
  'Tiny Ice': {
    worldSizes: ['Tiny'],
    atmospheres: ['None or trace'],
    hydrographics: ['Locked ice deposits', 'Subsurface ocean'],
    climates: ['Frozen', 'Cold'],
    habitability: ['Hostile'],
    settlements: ['Uninhabited survey target', 'Research preserve', 'Hidden outpost'],
    populations: ['Transient only', 'Dozens', 'Thousands'],
    orbitalDynamics: ['Slow outer orbit', 'Resonant moon system'],
    geologicActivity: ['Dead', 'Light']
  },
  'Small Rock': {
    worldSizes: ['Small'],
    atmospheres: ['None or trace', 'Very thin'],
    hydrographics: ['0-10% surface water', 'Locked ice deposits'],
    climates: ['Frozen', 'Cold', 'Hot'],
    habitability: ['Hostile', 'Marginal'],
    settlements: ['Uninhabited survey target', 'Hidden outpost', 'Research preserve'],
    populations: ['Transient only', 'Dozens', 'Thousands'],
    orbitalDynamics: ['Eccentric orbit', 'Slow outer orbit'],
    geologicActivity: ['Dead', 'Light']
  },
  'Small Hadean': {
    worldSizes: ['Small'],
    atmospheres: ['Corrosive or exotic', 'Marginal toxic'],
    hydrographics: ['Subsurface ocean', 'Locked ice deposits'],
    climates: ['Frozen', 'Cold'],
    habitability: ['Hostile'],
    settlements: ['Uninhabited survey target', 'Research preserve'],
    populations: ['Transient only', 'Dozens'],
    orbitalDynamics: ['Slow outer orbit', 'Eccentric orbit'],
    geologicActivity: ['Light', 'Moderate']
  },
  'Standard Garden': {
    worldSizes: ['Standard'],
    atmospheres: ['Thin breathable', 'Standard breathable', 'Dense breathable'],
    hydrographics: ['50-70% surface water', '80-100% surface water', '20-40% surface water'],
    climates: ['Cool temperate', 'Warm temperate', 'Tropical'],
    habitability: ['Comfortable', 'Ideal for baseline humans', 'Tolerable'],
    settlements: ['Frontier colony', 'Independent world', 'Imperial province', 'Research preserve'],
    populations: ['Hundreds of thousands', 'Millions', 'Billions'],
    orbitalDynamics: ['Stable habitable-zone orbit'],
    geologicActivity: ['Light', 'Moderate', 'Heavy']
  },
  'Standard Ocean': {
    worldSizes: ['Standard'],
    atmospheres: ['Standard breathable', 'Dense breathable', 'Marginal toxic'],
    hydrographics: ['80-100% surface water', 'Subsurface ocean'],
    climates: ['Cool temperate', 'Warm temperate', 'Tropical'],
    habitability: ['Tolerable', 'Comfortable'],
    settlements: ['Frontier colony', 'Research preserve', 'Corporate holding'],
    populations: ['Thousands', 'Hundreds of thousands', 'Millions'],
    orbitalDynamics: ['Stable habitable-zone orbit'],
    geologicActivity: ['Moderate', 'Heavy']
  },
  'Standard Desert': {
    worldSizes: ['Standard'],
    atmospheres: ['Thin breathable', 'Standard breathable', 'Marginal toxic'],
    hydrographics: ['0-10% surface water', '20-40% surface water'],
    climates: ['Warm temperate', 'Hot', 'Tropical'],
    habitability: ['Marginal', 'Tolerable'],
    settlements: ['Frontier colony', 'Corporate holding', 'Hidden outpost', 'Independent world'],
    populations: ['Thousands', 'Hundreds of thousands', 'Millions'],
    orbitalDynamics: ['Stable habitable-zone orbit', 'Eccentric orbit'],
    geologicActivity: ['Dead', 'Light', 'Moderate']
  },
  'Large Greenhouse': {
    worldSizes: ['Large'],
    atmospheres: ['Dense breathable', 'Marginal toxic', 'Corrosive or exotic'],
    hydrographics: ['0-10% surface water', '20-40% surface water', '80-100% surface water'],
    climates: ['Hot', 'Infernal', 'Tropical'],
    habitability: ['Hostile', 'Marginal'],
    settlements: ['Uninhabited survey target', 'Research preserve', 'Corporate holding'],
    populations: ['Transient only', 'Dozens', 'Thousands'],
    orbitalDynamics: ['Tide-locked close orbit', 'Eccentric orbit'],
    geologicActivity: ['Heavy', 'Extreme']
  }
} as const;

export function getSequenceForMode(mode: GeneratorMode): SequenceStep[] {
  if (mode === 'basic') {
    return sequenceSteps.filter((step) => step.group === 'basic worldbuilding');
  }

  if (mode === 'system') {
    return sequenceSteps.filter((step) => step.group !== 'world details');
  }

  return sequenceSteps;
}

export function formatStep(step: SequenceStep): string {
  return `Step ${step.step}: ${step.title}`;
}
