import { describe, expect, it } from 'vitest';
import { formatOrbitalBodyAsMarkdown, formatRadius, formatSystemAsMarkdown, generateSpaceSystem, summarizeSystem } from './generator';
import { getSequenceForMode, sequenceSteps, worldTypeProfiles } from './sourceReference';

describe('generateSpaceSystem', () => {
  it('formats Earth radii with kilometer equivalents', () => {
    expect(formatRadius(1)).toBe('1 Earth (6,371 km)');
    expect(formatRadius(0.22)).toBe('0.22 Earth (1,402 km)');
  });

  it('creates a deterministic system from the same inputs', () => {
    const first = generateSpaceSystem({
      seed: 'Haven-001',
      campaignStyle: 'frontier exploration',
      realism: 'balanced',
      mode: 'system'
    });
    const second = generateSpaceSystem({
      seed: 'Haven-001',
      campaignStyle: 'frontier exploration',
      realism: 'balanced',
      mode: 'system'
    });

    expect(first).toEqual(second);
    expect(first.title).toContain('System Brief');
    expect(first.designSequence).toHaveLength(24);
    expect(first.stars.length).toBeGreaterThanOrEqual(1);
    expect(first.stars[0].massSolar).toBeGreaterThan(0);
    expect(first.stars[0].ageBillionYears).toBeGreaterThanOrEqual(0);
    expect(first.stars[0].luminositySolar).toBeGreaterThan(0);
    expect(first.orbitalZones[0].innerLimitAu).toBeGreaterThan(0);
    expect(first.orbitalZones[0].snowLineAu).toBeGreaterThan(first.orbitalZones[0].innerLimitAu);
    expect(first.orbitSlots.length).toBeGreaterThanOrEqual(first.orbitalBodies.length);
    expect(first.orbitSlots.some((slot) => slot.contents === 'empty orbit' || slot.bodyId)).toBe(true);
    expect(['No Gas Giant', 'Conventional Gas Giant', 'Eccentric Gas Giant', 'Epistellar Gas Giant']).toContain(first.gasGiantArrangement);
    expect(first.orbitalZone).toBeTruthy();
    expect(first.systemFeature).toBeTruthy();
    expect(first.travelHazard).toBeTruthy();
    expect(first.orbitalBodies.length).toBeGreaterThanOrEqual(5);
    expect(first.orbitalBodies.some((body) => body.isMainWorld)).toBe(true);
    expect(first.orbitalBodies.every((body) => body.majorMoons.length <= body.moons)).toBe(true);
    expect(first.orbitalBodies.every((body) => body.details.surfaceCondition.length > 0)).toBe(true);
    expect(first.orbitalBodies.every((body) => body.physical?.completeWorldType)).toBe(true);
    expect(first.orbitalBodies.every((body) => (body.physical?.blackbodyTemperatureK ?? 0) > 0)).toBe(true);
    expect(first.orbitalBodies.every((body) => Number.isFinite(body.physical?.affinityScore))).toBe(true);
    expect(first.orbitalBodies.every((body) => ['None', 'Light', 'Moderate', 'Heavy', 'Extreme'].includes(body.physical?.volcanicActivity ?? ''))).toBe(true);
    expect(first.orbitalBodies.every((body) => ['None', 'Light', 'Moderate', 'Heavy', 'Extreme'].includes(body.physical?.tectonicActivity ?? ''))).toBe(true);
    expect(first.orbitalBodies.every((body) => body.dynamic?.minimumSeparationAu && body.dynamic.maximumSeparationAu >= body.dynamic.minimumSeparationAu)).toBe(true);
    expect(first.orbitalBodies.every((body) => (body.dynamic?.rotationPeriodHours ?? 0) > 0)).toBe(true);
    expect(first.orbitalBodies.every((body) => (body.dynamic?.axialTiltDegrees ?? -1) >= 0 && (body.dynamic?.axialTiltDegrees ?? 91) <= 90)).toBe(true);
    expect(first.orbitalBodies.every((body) => body.moonSystem?.ringSystem)).toBe(true);
    expect(first.world.climate).toBe(first.orbitalBodies.find((body) => body.isMainWorld)?.physical?.climateType);
    expect(first.world.orbitalDynamics).toBe(first.orbitalBodies.find((body) => body.isMainWorld)?.dynamic?.note);
    expect(first.world.geologicActivity).toBe(first.orbitalBodies.find((body) => body.isMainWorld)?.physical?.geologicActivity);
    expect(first.systemSummary).toEqual(summarizeSystem(first.orbitalBodies, first.notableSites.length));
    expect(first.notableSites.length).toBe(3);
    expect(first.factions.length).toBeGreaterThan(1);
    expect(first.conflicts.length).toBeGreaterThan(0);
    expect(first.secrets.length).toBeGreaterThan(0);
    expect(first.world.worldSize).toBeTruthy();
    expect(first.world.resources).toBeTruthy();
    expect(first.world.habitability).toBeTruthy();
  });

  it('includes all detailed sequence steps in detailed mode', () => {
    const system = generateSpaceSystem({ seed: 'Cyrene', campaignStyle: 'survey mission', realism: 'hard-science', mode: 'detailed' });

    expect(system.designSequence[system.designSequence.length - 1]).toBe('Step 39: Bases and Installations');
    expect(system.world.controlRating).toMatch(/^CR \d$/);
  });

  it('falls back to a useful seed and campaign style', () => {
    const system = generateSpaceSystem({ seed: '   ', campaignStyle: '', realism: 'cinematic', mode: 'basic' });

    expect(system.world.concept).toContain('frontier exploration');
    expect(system.designSequence).toHaveLength(14);
  });

  it('formats generated systems as markdown', () => {
    const system = generateSpaceSystem({ seed: 'Orison', campaignStyle: 'trade route', realism: 'balanced', mode: 'basic' });

    expect(formatSystemAsMarkdown(system)).toContain(`# ${system.title}`);
    expect(formatSystemAsMarkdown(system)).not.toContain('## Construction Details');
    expect(formatSystemAsMarkdown(system)).not.toContain('### Stellar Components');
    expect(formatSystemAsMarkdown(system)).not.toContain('### Orbit Slots');
    expect(formatSystemAsMarkdown(system, true)).toContain('## Construction Details');
    expect(formatSystemAsMarkdown(system, true)).toContain('### Stellar Components');
    expect(formatSystemAsMarkdown(system, true)).toContain('### Orbit Slots');
    expect(formatSystemAsMarkdown(system, true)).toContain('Gas giant arrangement:');
    expect(formatSystemAsMarkdown(system, true)).toContain('Construction limits:');
    expect(formatSystemAsMarkdown(system, true)).toContain('volcanism');
    expect(formatSystemAsMarkdown(system, true)).toContain('tectonics');
    expect(formatSystemAsMarkdown(system, true)).toContain('Satellite families:');
    expect(formatSystemAsMarkdown(system, true)).toContain('Dynamics: eccentricity');
    expect(formatSystemAsMarkdown(system)).toContain('## Orbital Layout');
    expect(formatSystemAsMarkdown(system)).not.toContain('## Major Moons');
    expect(formatSystemAsMarkdown(system)).toContain('  - Major moons:');
    expect(formatSystemAsMarkdown(system)).toContain('  - Surface:');
    expect(formatSystemAsMarkdown(system)).toContain('  - Gravity/day:');
    expect(formatSystemAsMarkdown(system)).toContain('  - Visit hook:');
    expect(formatSystemAsMarkdown(system)).toContain('**System scale:**');
    expect(formatSystemAsMarkdown(system)).toContain('**Main-world orbit:**');
    expect(formatSystemAsMarkdown(system)).toMatch(/radius .+ km\)/);
    expect(formatSystemAsMarkdown(system)).not.toContain('## Design Sequence');
    expect(formatSystemAsMarkdown(system)).not.toContain('## Review Notes');
    expect(formatSystemAsMarkdown(system)).toContain('## Situation');
    expect(formatSystemAsMarkdown(system)).toContain('## Notable Sites');
    expect(formatSystemAsMarkdown(system)).toContain('**Travel hazard:**');
    expect(formatSystemAsMarkdown(system)).toContain('- Habitability:');
  });

  it('groups major moons under their parent body in markdown', () => {
    const system = generateSpaceSystem({ seed: 'moon-check', campaignStyle: 'survey', realism: 'balanced', mode: 'system' });
    const parent = system.orbitalBodies.find((body) => body.majorMoons.length > 0);
    const markdown = formatSystemAsMarkdown(system);

    expect(parent).toBeDefined();

    if (parent) {
      const parentLine = `- ${parent.name}:`;
      const moonLine = `    - ${parent.majorMoons[0].name}:`;

      expect(markdown.indexOf(parentLine)).toBeGreaterThanOrEqual(0);
      expect(markdown.indexOf('  - Major moons:', markdown.indexOf(parentLine))).toBeGreaterThan(markdown.indexOf(parentLine));
      expect(markdown.indexOf(moonLine, markdown.indexOf(parentLine))).toBeGreaterThan(markdown.indexOf(parentLine));
      expect(markdown).not.toContain(`(${parent.name}):`);
    }
  });

  it('formats a single orbital body as reusable markdown', () => {
    const system = generateSpaceSystem({ seed: 'body-copy', campaignStyle: 'survey', realism: 'balanced', mode: 'system' });
    const body = system.orbitalBodies.find((candidate) => candidate.majorMoons.length > 0) ?? system.orbitalBodies[0];
    const markdown = formatOrbitalBodyAsMarkdown(body);

    expect(markdown).toContain(`- ${body.name}:`);
    expect(markdown).toContain('  - Surface:');
    expect(markdown).toContain('  - Gravity/day:');
    expect(markdown).toContain('  - Atmosphere:');
    expect(markdown).toContain('  - Hazard:');
    expect(markdown).toContain('  - Visit hook:');
    expect(markdown).toContain('  - Major moons:');
    expect(markdown.split('\n').length).toBeGreaterThan(5);
  });

  it('keeps the source sequence grouped by generation mode', () => {
    expect(sequenceSteps).toHaveLength(39);
    expect(getSequenceForMode('basic')).toHaveLength(14);
    expect(getSequenceForMode('system')).toHaveLength(24);
    expect(getSequenceForMode('detailed')).toHaveLength(39);
  });

  it('keeps social fields inside the selected world type profile', () => {
    for (let index = 0; index < 80; index += 1) {
      const system = generateSpaceSystem({ seed: `profile-${index}`, campaignStyle: 'frontier survey', realism: 'cinematic', mode: 'detailed' });
      const profile = worldTypeProfiles[system.world.worldType as keyof typeof worldTypeProfiles];

      expect(profile.settlements).toContain(system.world.settlement);
      expect(profile.populations).toContain(system.world.population);
      expect(system.world.climate).toBe(system.orbitalBodies.find((body) => body.isMainWorld)?.physical?.climateType);
      expect(system.world.resources).toMatch(/RVM -?\d/);
      expect(system.world.habitability).toMatch(/\(-?\d\)/);
    }
  });

  it('prevents hostile minor worlds from producing mass populations', () => {
    for (let index = 0; index < 80; index += 1) {
      const system = generateSpaceSystem({ seed: `minor-${index}`, campaignStyle: 'mining route', realism: 'hard-science', mode: 'system' });

      if (system.world.worldType === 'Tiny Ice' || system.world.worldType === 'Small Rock' || system.world.worldType === 'Small Hadean') {
        expect(['Transient only', 'Dozens', 'Thousands']).toContain(system.world.population);
        expect(system.world.habitability).not.toBe('Ideal for baseline humans');
      }
    }
  });

  it('generates orbital bodies in increasing orbital order', () => {
    const system = generateSpaceSystem({ seed: 'layout-check', campaignStyle: 'survey', realism: 'balanced', mode: 'system' });

    for (let index = 1; index < system.orbitalBodies.length; index += 1) {
      expect(system.orbitalBodies[index].orbitAu).toBeGreaterThan(system.orbitalBodies[index - 1].orbitAu);
      expect(system.orbitalBodies[index].orbitalPeriodDays).toBeGreaterThan(system.orbitalBodies[index - 1].orbitalPeriodDays);
    }
  });

  it('generates construction orbit slots in increasing orbital order', () => {
    const system = generateSpaceSystem({ seed: 'slot-check', campaignStyle: 'survey', realism: 'balanced', mode: 'system' });

    expect(system.orbitSlots.length).toBeGreaterThanOrEqual(system.orbitalBodies.length);
    expect(system.orbitSlots.some((slot) => slot.contents === 'terrestrial planet')).toBe(true);

    for (let index = 1; index < system.orbitSlots.length; index += 1) {
      expect(system.orbitSlots[index].orbitAu).toBeGreaterThan(system.orbitSlots[index - 1].orbitAu);
      expect(system.orbitSlots[index].spacingRatio).toBeGreaterThan(1);
    }

    for (const body of system.orbitalBodies) {
      expect(system.orbitSlots.some((slot) => slot.bodyId === body.id)).toBe(true);
    }
  });

  it('generates major moons with ordered local orbits', () => {
    const system = generateSpaceSystem({ seed: 'moon-check', campaignStyle: 'survey', realism: 'balanced', mode: 'system' });
    const bodyWithMoons = system.orbitalBodies.find((body) => body.majorMoons.length > 1);

    expect(system.orbitalBodies.some((body) => body.majorMoons.length > 0)).toBe(true);

    if (bodyWithMoons) {
      for (let index = 1; index < bodyWithMoons.majorMoons.length; index += 1) {
        expect(bodyWithMoons.majorMoons[index].orbitKm).toBeGreaterThan(bodyWithMoons.majorMoons[index - 1].orbitKm);
        expect(bodyWithMoons.majorMoons[index].orbitalPeriodDays).toBeGreaterThanOrEqual(bodyWithMoons.majorMoons[index - 1].orbitalPeriodDays);
      }
    }
  });

  it('keeps generated moons physically plausible across a seed sweep', () => {
    for (let index = 0; index < 120; index += 1) {
      const system = generateSpaceSystem({ seed: `moon-sweep-${index}`, campaignStyle: 'survey', realism: 'balanced', mode: 'system' });

      for (const body of system.orbitalBodies) {
        expect(body.majorMoons.length).toBeLessThanOrEqual(body.moons);
        expect(body.moonSystem).toBeDefined();

        if (body.bodyClass === 'asteroid belt') {
          expect(body.moons).toBe(0);
          expect(body.majorMoons).toHaveLength(0);
          expect(body.moonSystem?.ringSystem).toBe('none');
        }

        if (body.bodyClass === 'gas giant') {
          expect(body.moonSystem?.majorMoonFamilies).toBe(body.majorMoons.length);
          expect(['none', 'faint', 'visible', 'spectacular']).toContain(body.moonSystem?.ringSystem);
        }

        if (body.bodyClass === 'dwarf iceball' || body.radiusEarth < 0.55) {
          expect(body.majorMoons.length).toBeLessThanOrEqual(1);
        }

        for (const moon of body.majorMoons) {
          const maximumRadius = body.bodyClass === 'gas giant' ? 0.42 : Math.max(0.035, Number((body.radiusEarth * 0.32).toFixed(3)));

          expect(moon.radiusEarth).toBeLessThanOrEqual(maximumRadius);
          expect(moon.orbitKm).toBeGreaterThan(0);
          expect(moon.orbitalPeriodDays).toBeGreaterThan(0);
        }
      }
    }
  });

  it('keeps selected-body details sensible across a seed sweep', () => {
    for (let index = 0; index < 120; index += 1) {
      const system = generateSpaceSystem({ seed: `detail-sweep-${index}`, campaignStyle: 'survey', realism: 'balanced', mode: 'system' });

      for (const body of system.orbitalBodies) {
        expect(body.details.gravityG).toBeGreaterThan(0);
        expect(body.details.dayLengthHours).toBeGreaterThan(0);
        expect(body.dynamic).toBeDefined();
        expect(body.dynamic?.orbitalEccentricity).toBeGreaterThanOrEqual(0);
        expect(body.dynamic?.orbitalEccentricity).toBeLessThanOrEqual(0.8);
        expect(body.dynamic?.maximumSeparationAu).toBeGreaterThanOrEqual(body.dynamic?.minimumSeparationAu ?? 0);
        expect(body.dynamic?.rotationPeriodHours).toBeGreaterThan(0);
        expect(body.dynamic?.tidalEffect).toBeGreaterThanOrEqual(0);
        expect(body.dynamic?.note).toBeTruthy();
        expect(body.details.surfaceCondition).toBeTruthy();
        expect(body.details.atmosphereNote).toBeTruthy();
        expect(body.details.operationalHazard).toBeTruthy();
        expect(body.details.visitHook).toBeTruthy();

        if (body.bodyClass === 'gas giant') {
          expect(body.details.surfaceCondition).toMatch(/cloud|atmosphere|pressure/i);
          expect(body.details.gravityG).toBeGreaterThanOrEqual(1);
        }

        if (body.bodyClass === 'asteroid belt') {
          expect(body.details.gravityG).toBeLessThanOrEqual(0.02);
          expect(body.details.atmosphereNote).toMatch(/no shared atmosphere/i);
        }

        if (body.bodyClass === 'garden world') {
          expect(body.details.gravityG).toBeGreaterThan(0.3);
          expect(body.details.atmosphereNote).toMatch(/breathable|standard|contaminants/i);
        }
      }
    }
  });

  it('summarizes generated orbital body counts', () => {
    const system = generateSpaceSystem({ seed: 'summary-check', campaignStyle: 'survey', realism: 'balanced', mode: 'system' });
    const summary = summarizeSystem(system.orbitalBodies);
    const mainWorld = system.orbitalBodies.find((body) => body.isMainWorld);

    expect(summary.totalBodies).toBe(system.orbitalBodies.length);
    expect(summary.mainWorldOrbitAu).toBe(mainWorld?.orbitAu);
    expect(summary.gasGiantCount).toBe(system.orbitalBodies.filter((body) => body.bodyClass === 'gas giant').length);
    expect(summary.beltCount).toBe(system.orbitalBodies.filter((body) => body.bodyClass === 'asteroid belt').length);
    expect(summary.majorMoonCount).toBe(system.orbitalBodies.reduce((total, body) => total + body.majorMoons.length, 0));
    expect(summary.notableSiteCount).toBe(0);
    expect(summary.outermostOrbitAu).toBe(system.orbitalBodies[system.orbitalBodies.length - 1].orbitAu);
  });

  it('generates sparse notable sites linked to existing locations', () => {
    const basic = generateSpaceSystem({ seed: 'sites-basic', campaignStyle: 'survey', realism: 'balanced', mode: 'basic' });
    const system = generateSpaceSystem({ seed: 'sites-system', campaignStyle: 'survey', realism: 'balanced', mode: 'system' });
    const detailed = generateSpaceSystem({ seed: 'sites-detailed', campaignStyle: 'survey', realism: 'balanced', mode: 'detailed' });

    expect(basic.notableSites).toHaveLength(2);
    expect(system.notableSites).toHaveLength(3);
    expect(detailed.notableSites.length).toBeGreaterThanOrEqual(4);
    expect(detailed.notableSites.length).toBeLessThanOrEqual(5);

    for (const generated of [basic, system, detailed]) {
      expect(generated.notableSites.length).toBeLessThan(generated.orbitalBodies.length);
      expect(generated.systemSummary.notableSiteCount).toBe(generated.notableSites.length);

      for (const site of generated.notableSites) {
        const body = generated.orbitalBodies.find((candidate) => candidate.id === site.parentBodyId);

        expect(body).toBeDefined();
        expect(site.location).toBeTruthy();
        expect(site.hook).toBeTruthy();
        expect(site.complication).toBeTruthy();

        if (site.moonId && body) {
          expect(body.majorMoons.some((moon) => moon.id === site.moonId)).toBe(true);
        }
      }
    }
  });
});
