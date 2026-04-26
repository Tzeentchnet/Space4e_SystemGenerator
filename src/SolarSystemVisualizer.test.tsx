import { describe, expect, it } from 'vitest';
import { bodyMatchesFilter, computeMajorMoonPositions, computeOrbitalZoneBands, type BodyPosition } from './SolarSystemVisualizer';
import type { OrbitalBody } from './generator';

const baseDetails = {
  gravityG: 0.95,
  dayLengthHours: 26.5,
  surfaceCondition: 'habitable terrain with active weather and local ecology',
  atmosphereNote: 'breathable or near-breathable envelope after local verification',
  operationalHazard: 'weather windows and biological contamination controls',
  visitHook: 'primary campaign site with factions competing for access'
};

describe('computeMajorMoonPositions', () => {
  it('creates drawable positions around the selected parent body', () => {
    const parentPosition: BodyPosition = {
      body: {
        id: '3-haven',
        name: 'Haven',
        bodyClass: 'garden world',
        orbitAu: 1.1,
        orbitalPeriodDays: 421,
        radiusEarth: 1,
        color: '#4f9d69',
        isMainWorld: true,
        moons: 2,
        details: baseDetails,
        moonSystem: {
          innerMoonlets: 0,
          majorMoonFamilies: 2,
          outerMoonlets: 0,
          ringSystem: 'none',
          notes: 'terrestrial satellite system dominated by one or two major moons'
        },
        majorMoons: [
          {
            id: 'haven-moon-1',
            name: 'Haven a',
            moonClass: 'rock moon',
            orbitKm: 210000,
            orbitalPeriodDays: 11,
            radiusEarth: 0.18,
            note: 'calendar moon'
          },
          {
            id: 'haven-moon-2',
            name: 'Haven b',
            moonClass: 'captured moon',
            orbitKm: 410000,
            orbitalPeriodDays: 29,
            radiusEarth: 0.08,
            note: 'irregular orbit'
          }
        ]
      },
      x: 220,
      y: 140,
      displayRadius: 8
    };

    const moonPositions = computeMajorMoonPositions(parentPosition, 14);

    expect(moonPositions).toHaveLength(2);
    expect(moonPositions[0].orbitRadius).toBeGreaterThan(parentPosition.displayRadius);
    expect(moonPositions[1].orbitRadius).toBeGreaterThan(moonPositions[0].orbitRadius);
    expect(moonPositions.every((position) => Number.isFinite(position.x) && Number.isFinite(position.y))).toBe(true);
    expect(moonPositions.every((position) => position.displayRadius >= 2)).toBe(true);
  });
});

describe('bodyMatchesFilter', () => {
  const body = (bodyClass: string, isMainWorld = false): OrbitalBody => ({
    id: `${bodyClass}-${isMainWorld ? 'main' : 'body'}`,
    name: bodyClass,
    bodyClass,
    orbitAu: 1,
    orbitalPeriodDays: 365,
    radiusEarth: 1,
    color: '#fffdf8',
    isMainWorld,
    moons: 0,
    majorMoons: [],
    details: baseDetails
  });

  it('categorizes orbital bodies for visualizer filters', () => {
    expect(bodyMatchesFilter(body('garden world', true), 'main')).toBe(true);
    expect(bodyMatchesFilter(body('rock planet'), 'rocky')).toBe(true);
    expect(bodyMatchesFilter(body('asteroid belt'), 'belts')).toBe(true);
    expect(bodyMatchesFilter(body('gas giant'), 'giants')).toBe(true);
    expect(bodyMatchesFilter(body('dwarf iceball'), 'ice')).toBe(true);
    expect(bodyMatchesFilter(body('gas giant'), 'rocky')).toBe(false);
  });
});

describe('computeOrbitalZoneBands', () => {
  it('creates ordered inner, temperate, and outer bands around the main world orbit', () => {
    const bands = computeOrbitalZoneBands(1.2, 7.4);

    expect(bands.map((band) => band.label)).toEqual(['Inner', 'Temperate', 'Outer']);
    expect(bands[0].startAu).toBe(0);
    expect(bands[0].endAu).toBeLessThan(bands[1].endAu);
    expect(bands[1].startAu).toBe(bands[0].endAu);
    expect(bands[2].startAu).toBe(bands[1].endAu);
    expect(bands[2].endAu).toBeGreaterThanOrEqual(7.4);
  });
});