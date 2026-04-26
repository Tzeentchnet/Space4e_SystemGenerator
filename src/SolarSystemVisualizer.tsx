import { useEffect, useMemo, useRef, useState } from 'react';
import { formatOrbitalBodyAsMarkdown, formatRadius, type MajorMoon, type NotableSite, type OrbitalBody } from './generator';

interface SolarSystemVisualizerProps {
  bodies: OrbitalBody[];
  notableSites?: NotableSite[];
  showConstructionDetails?: boolean;
  selectedBodyId?: string;
  onSelectedBodyChange?: (bodyId: string) => void;
}

export type BodyFilter = 'main' | 'rocky' | 'belts' | 'giants' | 'ice';

const filterOptions: Array<{ id: BodyFilter; label: string }> = [
  { id: 'main', label: 'Main' },
  { id: 'rocky', label: 'Rocky' },
  { id: 'belts', label: 'Belts' },
  { id: 'giants', label: 'Giants' },
  { id: 'ice', label: 'Ice' }
];

export interface BodyPosition {
  body: OrbitalBody;
  x: number;
  y: number;
  displayRadius: number;
}

export interface MajorMoonPosition {
  moon: MajorMoon;
  x: number;
  y: number;
  orbitRadius: number;
  displayRadius: number;
}

export interface OrbitalZoneBand {
  label: 'Inner' | 'Temperate' | 'Outer';
  startAu: number;
  endAu: number;
  color: string;
}

interface DrawOptions {
  showLabels: boolean;
  showZones: boolean;
  focusMainWorld: boolean;
  selectedBodyId: string;
  visibleBodyIds: Set<string>;
}

export function bodyMatchesFilter(body: OrbitalBody, filter: BodyFilter): boolean {
  if (filter === 'main') {
    return body.isMainWorld;
  }

  if (filter === 'rocky') {
    return ['rock planet', 'greenhouse world', 'garden world', 'ocean world'].includes(body.bodyClass);
  }

  if (filter === 'belts') {
    return body.bodyClass === 'asteroid belt';
  }

  if (filter === 'giants') {
    return body.bodyClass === 'gas giant';
  }

  return body.bodyClass === 'ice world' || body.bodyClass === 'dwarf iceball';
}

function computePositions(width: number, height: number, bodies: OrbitalBody[], elapsed: number, focusMainWorld: boolean): BodyPosition[] {
  const centerX = width / 2;
  const centerY = height / 2;
  const mainWorld = bodies.find((body) => body.isMainWorld);
  const maxOrbit = Math.max(...bodies.map((body) => body.orbitAu), 1);
  const focusedMaxOrbit = mainWorld ? Math.max(mainWorld.orbitAu * 1.6, 0.8) : maxOrbit;
  const orbitScale = Math.min(width, height) * 0.42 / (focusMainWorld ? focusedMaxOrbit : maxOrbit);

  return bodies.map((body) => {
    const orbitRadius = Math.max(18, body.orbitAu * orbitScale);
    const phase = body.id.split('').reduce((sum, character) => sum + character.charCodeAt(0), 0) / 17;
    const angle = elapsed / Math.max(body.orbitalPeriodDays, 1) + phase;

    return {
      body,
      x: centerX + Math.cos(angle) * orbitRadius,
      y: centerY + Math.sin(angle) * orbitRadius,
      displayRadius: body.bodyClass === 'asteroid belt' ? 2 : Math.max(3.5, Math.min(12, body.radiusEarth * 1.4))
    };
  });
}

export function computeOrbitalZoneBands(mainWorldOrbitAu: number, maxOrbitAu: number): OrbitalZoneBand[] {
  const safeMainOrbit = Math.max(0.1, mainWorldOrbitAu || 1);
  const safeMaxOrbit = Math.max(maxOrbitAu, safeMainOrbit * 1.65, 1);
  const temperateStart = Number(Math.max(0.12, safeMainOrbit * 0.72).toFixed(2));
  const temperateEnd = Number(Math.min(safeMaxOrbit, safeMainOrbit * 1.35).toFixed(2));

  return [
    { label: 'Inner', startAu: 0, endAu: temperateStart, color: 'rgba(217, 79, 53, 0.12)' },
    { label: 'Temperate', startAu: temperateStart, endAu: temperateEnd, color: 'rgba(79, 157, 105, 0.13)' },
    { label: 'Outer', startAu: temperateEnd, endAu: safeMaxOrbit, color: 'rgba(59, 130, 184, 0.11)' }
  ];
}

export function computeMajorMoonPositions(parentPosition: BodyPosition, elapsed: number): MajorMoonPosition[] {
  const maxOrbitKm = Math.max(...parentPosition.body.majorMoons.map((moon) => moon.orbitKm), 1);
  const outerOrbitRadius = Math.max(parentPosition.displayRadius + 22, Math.min(82, parentPosition.displayRadius + 62));
  const orbitScale = outerOrbitRadius / maxOrbitKm;

  return parentPosition.body.majorMoons.map((moon) => {
    const orbitRadius = Math.max(parentPosition.displayRadius + 12, moon.orbitKm * orbitScale);
    const phase = moon.id.split('').reduce((sum, character) => sum + character.charCodeAt(0), 0) / 13;
    const angle = elapsed / Math.max(moon.orbitalPeriodDays, 0.4) + phase;

    return {
      moon,
      x: parentPosition.x + Math.cos(angle) * orbitRadius,
      y: parentPosition.y + Math.sin(angle) * orbitRadius,
      orbitRadius,
      displayRadius: Math.max(2, Math.min(5, moon.radiusEarth * 8))
    };
  });
}

function drawSystem(canvas: HTMLCanvasElement, bodies: OrbitalBody[], elapsed: number, options: DrawOptions): BodyPosition[] {
  const context = canvas.getContext('2d');

  if (!context) {
    return [];
  }

  const rect = canvas.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.floor(rect.width * scale));
  canvas.height = Math.max(1, Math.floor(rect.height * scale));
  context.setTransform(scale, 0, 0, scale, 0, 0);

  const width = rect.width;
  const height = rect.height;
  const centerX = width / 2;
  const centerY = height / 2;
  const mainWorld = bodies.find((body) => body.isMainWorld);
  const maxOrbit = Math.max(...bodies.map((body) => body.orbitAu), 1);
  const focusedMaxOrbit = mainWorld ? Math.max(mainWorld.orbitAu * 1.6, 0.8) : maxOrbit;
  const orbitScale = Math.min(width, height) * 0.42 / (options.focusMainWorld ? focusedMaxOrbit : maxOrbit);
  const positions = computePositions(width, height, bodies, elapsed, options.focusMainWorld);

  context.clearRect(0, 0, width, height);
  context.fillStyle = '#111815';
  context.fillRect(0, 0, width, height);

  if (options.showZones && mainWorld) {
    for (const band of [...computeOrbitalZoneBands(mainWorld.orbitAu, maxOrbit)].reverse()) {
      const startRadius = band.startAu * orbitScale;
      const endRadius = Math.max(startRadius + 1, band.endAu * orbitScale);

      context.fillStyle = band.color;
      context.beginPath();
      context.arc(centerX, centerY, endRadius, 0, Math.PI * 2);
      context.arc(centerX, centerY, startRadius, 0, Math.PI * 2, true);
      context.fill();
    }
  }

  const starGradient = context.createRadialGradient(centerX, centerY, 2, centerX, centerY, 24);
  starGradient.addColorStop(0, '#fff6c7');
  starGradient.addColorStop(0.5, '#f0b84f');
  starGradient.addColorStop(1, 'rgba(240, 184, 79, 0)');
  context.fillStyle = starGradient;
  context.beginPath();
  context.arc(centerX, centerY, 24, 0, Math.PI * 2);
  context.fill();

  for (const body of bodies) {
    const radius = Math.max(18, body.orbitAu * orbitScale);
    const isOutOfFocus = options.focusMainWorld && mainWorld && body.orbitAu > mainWorld.orbitAu * 1.75;
    const isFilteredOut = !options.visibleBodyIds.has(body.id);
    context.strokeStyle = body.isMainWorld ? 'rgba(217, 79, 53, 0.74)' : 'rgba(255, 253, 248, 0.16)';
    context.globalAlpha = isFilteredOut ? 0.12 : isOutOfFocus ? 0.22 : 1;
    context.lineWidth = body.isMainWorld ? 1.7 : 1;
    context.beginPath();
    context.arc(centerX, centerY, radius, 0, Math.PI * 2);
    context.stroke();
  }

  context.globalAlpha = 1;

  for (const { body, x, y, displayRadius } of positions) {
    const isFilteredOut = !options.visibleBodyIds.has(body.id);
    context.globalAlpha = isFilteredOut ? 0.22 : 1;
    context.fillStyle = body.color;
    context.beginPath();
    context.arc(x, y, displayRadius, 0, Math.PI * 2);
    context.fill();

    if (body.isMainWorld) {
      context.strokeStyle = '#fffdf8';
      context.lineWidth = 2;
      context.beginPath();
      context.arc(x, y, displayRadius + 4, 0, Math.PI * 2);
      context.stroke();
    }

    if (body.id === options.selectedBodyId) {
      context.strokeStyle = '#f1b75d';
      context.lineWidth = 2;
      context.beginPath();
      context.arc(x, y, displayRadius + 7, 0, Math.PI * 2);
      context.stroke();
    }

    if (options.showLabels) {
      context.fillStyle = '#fffdf8';
      context.font = '12px system-ui, sans-serif';
      context.fillText(body.name, x + displayRadius + 6, y - displayRadius - 4);
    }
  }

  context.globalAlpha = 1;

  return positions;
}

function drawIsolatedBody(canvas: HTMLCanvasElement, body: OrbitalBody, elapsed: number, showLabels: boolean): void {
  const context = canvas.getContext('2d');

  if (!context) {
    return;
  }

  const rect = canvas.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.floor(rect.width * scale));
  canvas.height = Math.max(1, Math.floor(rect.height * scale));
  context.setTransform(scale, 0, 0, scale, 0, 0);

  const width = rect.width;
  const height = rect.height;
  const centerX = width / 2;
  const centerY = height / 2;
  const parentPosition: BodyPosition = {
    body,
    x: centerX,
    y: centerY,
    displayRadius: body.bodyClass === 'asteroid belt' ? 3 : Math.max(8, Math.min(18, body.radiusEarth * 2.2))
  };
  const moonPositions = computeMajorMoonPositions(parentPosition, elapsed);

  context.clearRect(0, 0, width, height);
  context.fillStyle = '#17201b';
  context.fillRect(0, 0, width, height);

  if (moonPositions.length) {
    context.strokeStyle = 'rgba(241, 183, 93, 0.34)';
    context.lineWidth = 1;

    for (const moonPosition of moonPositions) {
      context.beginPath();
      context.arc(centerX, centerY, moonPosition.orbitRadius, 0, Math.PI * 2);
      context.stroke();
    }
  }

  context.fillStyle = body.color;
  context.beginPath();
  context.arc(centerX, centerY, parentPosition.displayRadius, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = '#fffdf8';
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(centerX, centerY, parentPosition.displayRadius + 3, 0, Math.PI * 2);
  context.stroke();

  for (const moonPosition of moonPositions) {
    context.fillStyle = '#dce4df';
    context.beginPath();
    context.arc(moonPosition.x, moonPosition.y, moonPosition.displayRadius, 0, Math.PI * 2);
    context.fill();

    context.strokeStyle = '#111815';
    context.lineWidth = 1;
    context.beginPath();
    context.arc(moonPosition.x, moonPosition.y, moonPosition.displayRadius + 0.5, 0, Math.PI * 2);
    context.stroke();

    if (showLabels) {
      context.fillStyle = '#dce4df';
      context.font = '11px system-ui, sans-serif';
      context.fillText(moonPosition.moon.name, moonPosition.x + moonPosition.displayRadius + 4, moonPosition.y - 4);
    }
  }
}

function SolarSystemVisualizer({ bodies, notableSites = [], showConstructionDetails = false, selectedBodyId: controlledSelectedBodyId, onSelectedBodyChange }: SolarSystemVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const detailCanvasRef = useRef<HTMLCanvasElement>(null);
  const positionsRef = useRef<BodyPosition[]>([]);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [showLabels, setShowLabels] = useState(true);
  const [showZones, setShowZones] = useState(true);
  const [showOrbitDetails, setShowOrbitDetails] = useState(false);
  const [focusMainWorld, setFocusMainWorld] = useState(false);
  const [activeFilters, setActiveFilters] = useState<Record<BodyFilter, boolean>>({ main: true, rocky: true, belts: true, giants: true, ice: true });
  const [internalSelectedBodyId, setInternalSelectedBodyId] = useState(() => bodies.find((body) => body.isMainWorld)?.id ?? bodies[0]?.id ?? '');
  const selectedBodyId = controlledSelectedBodyId ?? internalSelectedBodyId;

  const setSelectedBodyId = (bodyId: string) => {
    setInternalSelectedBodyId(bodyId);
    onSelectedBodyChange?.(bodyId);
  };

  const visibleBodies = useMemo(() => {
    const hasEnabledFilter = Object.values(activeFilters).some(Boolean);

    if (!hasEnabledFilter) {
      return bodies;
    }

    return bodies.filter((body) => filterOptions.some((filter) => activeFilters[filter.id] && bodyMatchesFilter(body, filter.id)));
  }, [activeFilters, bodies]);

  const visibleBodyIds = useMemo(() => new Set(visibleBodies.map((body) => body.id)), [visibleBodies]);

  const selectedBody = useMemo(
    () => bodies.find((body) => body.id === selectedBodyId) ?? bodies.find((body) => body.isMainWorld) ?? bodies[0],
    [bodies, selectedBodyId]
  );

  const selectedBodySites = useMemo(
    () => notableSites.filter((site) => site.parentBodyId === selectedBody?.id),
    [notableSites, selectedBody]
  );

  useEffect(() => {
    const defaultBodyId = bodies.find((body) => body.isMainWorld)?.id ?? bodies[0]?.id ?? '';
    setInternalSelectedBodyId(defaultBodyId);
    onSelectedBodyChange?.(defaultBodyId);
  }, [bodies, onSelectedBodyChange]);

  useEffect(() => {
    if (visibleBodies.length && !visibleBodyIds.has(selectedBodyId)) {
      setSelectedBodyId(visibleBodies[0].id);
    }
  }, [selectedBodyId, visibleBodies, visibleBodyIds]);

  useEffect(() => {
    let animationFrame = 0;
    const start = performance.now();
    let pausedElapsed = 0;

    const animate = (timestamp: number) => {
      if (canvasRef.current) {
        const elapsed = isPaused ? pausedElapsed : ((timestamp - start) / 70) * speed;
        pausedElapsed = elapsed;
        positionsRef.current = drawSystem(canvasRef.current, bodies, elapsed, { showLabels, showZones, focusMainWorld, selectedBodyId, visibleBodyIds });

        if (detailCanvasRef.current && selectedBody) {
          drawIsolatedBody(detailCanvasRef.current, selectedBody, elapsed, showLabels);
        }
      }

      animationFrame = requestAnimationFrame(animate);
    };

    animationFrame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrame);
  }, [bodies, focusMainWorld, isPaused, selectedBody, selectedBodyId, showLabels, showZones, speed, visibleBodyIds]);

  const selectAdjacentVisibleBody = (direction: -1 | 1) => {
    if (!visibleBodies.length) {
      return;
    }

    const currentIndex = Math.max(0, visibleBodies.findIndex((body) => body.id === selectedBodyId));
    setSelectedBodyId(visibleBodies[(currentIndex + direction + visibleBodies.length) % visibleBodies.length].id);
  };

  const toggleFilter = (filter: BodyFilter) => {
    setActiveFilters((current) => ({ ...current, [filter]: !current[filter] }));
  };

  const copySelectedBody = async () => {
    if (selectedBody) {
      await navigator.clipboard?.writeText(formatOrbitalBodyAsMarkdown(selectedBody, showConstructionDetails));
    }
  };

  const selectFromCanvas = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const hit = positionsRef.current.find((position) => Math.hypot(position.x - x, position.y - y) <= position.displayRadius + 8);

    if (hit) {
      setSelectedBodyId(hit.body.id);
    }
  };

  return (
    <section className="visualizer-panel" aria-labelledby="visualizer-title">
      <div className="visualizer-header">
        <div>
          <h3 id="visualizer-title">System Visualizer</h3>
          <p>{bodies.length} generated orbital bodies, scaled for overview.</p>
        </div>
      </div>
      <div className="visualizer-controls" aria-label="Visualizer controls">
        <button type="button" onClick={() => setIsPaused((value) => !value)}>{isPaused ? 'Play' : 'Pause'}</button>
        <label>
          <span>Speed</span>
          <input type="range" min="0.25" max="4" step="0.25" value={speed} onChange={(event) => setSpeed(Number(event.target.value))} />
        </label>
        <label>
          <input type="checkbox" checked={showLabels} onChange={(event) => setShowLabels(event.target.checked)} />
          Labels
        </label>
        <label>
          <input type="checkbox" checked={showZones} onChange={(event) => setShowZones(event.target.checked)} />
          Zones
        </label>
        <label>
          <input type="checkbox" checked={showOrbitDetails} onChange={(event) => setShowOrbitDetails(event.target.checked)} />
          List details
        </label>
        <label>
          <input type="checkbox" checked={focusMainWorld} onChange={(event) => setFocusMainWorld(event.target.checked)} />
          Focus main world
        </label>
      </div>
      {showZones ? (
        <div className="zone-legend" aria-label="Orbital zone legend">
          <span><i className="zone-swatch inner" aria-hidden="true" />Inner</span>
          <span><i className="zone-swatch temperate" aria-hidden="true" />Temperate</span>
          <span><i className="zone-swatch outer" aria-hidden="true" />Outer</span>
        </div>
      ) : null}
      <div className="body-filters" aria-label="Body filters">
        {filterOptions.map((filter) => (
          <button
            key={filter.id}
            type="button"
            className={activeFilters[filter.id] ? 'active' : undefined}
            aria-pressed={activeFilters[filter.id]}
            onClick={() => toggleFilter(filter.id)}
          >
            {filter.label}
          </button>
        ))}
      </div>
      <canvas
        ref={canvasRef}
        aria-label="Animated solar system orbital simulation"
        role="img"
        tabIndex={0}
        onClick={(event) => selectFromCanvas(event.clientX, event.clientY)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
            selectAdjacentVisibleBody(1);
          }

          if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
            selectAdjacentVisibleBody(-1);
          }
        }}
      />
      {selectedBody ? (
        <div className="selected-body" aria-live="polite">
          <div className="selected-body-title">
            <span className="orbit-swatch" style={{ background: selectedBody.color }} aria-hidden="true" />
            <h4>{selectedBody.name}</h4>
            <div className="selected-body-nav" aria-label="Selected body navigation">
              <button type="button" onClick={() => selectAdjacentVisibleBody(-1)}>Previous</button>
              <button type="button" onClick={() => selectAdjacentVisibleBody(1)}>Next</button>
              <button type="button" onClick={copySelectedBody}>Copy body</button>
            </div>
          </div>
          <dl>
            <div><dt>Class</dt><dd>{selectedBody.bodyClass}</dd></div>
            <div><dt>Orbit</dt><dd>{selectedBody.orbitAu} AU</dd></div>
            <div><dt>Period</dt><dd>{selectedBody.orbitalPeriodDays} days</dd></div>
            <div><dt>Radius</dt><dd>{formatRadius(selectedBody.radiusEarth)}</dd></div>
            <div><dt>Moons</dt><dd>{selectedBody.moons}</dd></div>
          </dl>
          <div className="body-details">
            <h5>Body details</h5>
            <dl>
              <div><dt>Gravity</dt><dd>{selectedBody.details.gravityG} g</dd></div>
              <div><dt>Day</dt><dd>{selectedBody.details.dayLengthHours} hours</dd></div>
              <div><dt>Surface</dt><dd>{selectedBody.details.surfaceCondition}</dd></div>
              <div><dt>Atmosphere</dt><dd>{selectedBody.details.atmosphereNote}</dd></div>
              <div><dt>Hazard</dt><dd>{selectedBody.details.operationalHazard}</dd></div>
              <div><dt>Hook</dt><dd>{selectedBody.details.visitHook}</dd></div>
            </dl>
          </div>
          {showConstructionDetails && selectedBody.physical ? (
            <div className="body-details construction-body-details">
              <h5>Construction details</h5>
              <dl>
                <div><dt>World type</dt><dd>{selectedBody.physical.completeWorldType}</dd></div>
                <div><dt>Blackbody</dt><dd>{selectedBody.physical.blackbodyTemperatureK} K</dd></div>
                <div><dt>Average temp</dt><dd>{selectedBody.physical.averageSurfaceTemperatureK} K, {selectedBody.physical.climateType}</dd></div>
                <div><dt>Pressure</dt><dd>{selectedBody.physical.atmosphericPressureAtm} atm, {selectedBody.physical.pressureCategory}</dd></div>
                <div><dt>Hydrographics</dt><dd>{selectedBody.physical.hydrographicCoveragePercent}%</dd></div>
                <div><dt>Mass</dt><dd>{selectedBody.physical.massEarth} Earth masses</dd></div>
                <div><dt>Diameter</dt><dd>{selectedBody.physical.diameterEarth} Earth diameters</dd></div>
                <div><dt>Density</dt><dd>{selectedBody.physical.densityEarth} Earth density</dd></div>
                <div><dt>Volcanism</dt><dd>{selectedBody.physical.volcanicActivity}</dd></div>
                <div><dt>Tectonics</dt><dd>{selectedBody.physical.tectonicActivity}</dd></div>
                <div><dt>Affinity</dt><dd>{selectedBody.physical.affinityScore} ({selectedBody.physical.resourceValueModifier} RVM, {selectedBody.physical.habitabilityScore} habitability)</dd></div>
                {selectedBody.moonSystem ? <div><dt>Satellites</dt><dd>{selectedBody.moonSystem.innerMoonlets} inner moonlets, {selectedBody.moonSystem.majorMoonFamilies} major, {selectedBody.moonSystem.outerMoonlets} outer; {selectedBody.moonSystem.ringSystem} rings</dd></div> : null}
                {selectedBody.dynamic ? <div><dt>Orbit shape</dt><dd>e {selectedBody.dynamic.orbitalEccentricity}, {selectedBody.dynamic.minimumSeparationAu}-{selectedBody.dynamic.maximumSeparationAu} AU</dd></div> : null}
                {selectedBody.dynamic ? <div><dt>Rotation</dt><dd>{selectedBody.dynamic.rotationPeriodHours} hours, tilt {selectedBody.dynamic.axialTiltDegrees} deg{selectedBody.dynamic.tideLocked ? `, locked to ${selectedBody.dynamic.lockedTo}` : selectedBody.dynamic.retrogradeRotation ? ', retrograde' : ''}</dd></div> : null}
              </dl>
            </div>
          ) : null}
          <div className="selected-sites">
            <h5>Notable sites</h5>
            {selectedBodySites.length ? (
              <ul>
                {selectedBodySites.map((site) => (
                  <li key={site.id}>
                    <strong>{site.location}</strong>
                    <span>{site.siteType}</span>
                    <p>{site.hook}</p>
                    <em>{site.complication}</em>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No notable sites attached to this body.</p>
            )}
          </div>
          <div className="moon-list">
            <h5>Major moons</h5>
            <canvas
              ref={detailCanvasRef}
              aria-label={`Isolated view of ${selectedBody.name} and major moons`}
              className="moon-canvas"
              role="img"
            />
            {selectedBody.majorMoons.length ? (
              <ul>
                {selectedBody.majorMoons.map((moon) => (
                  <li key={moon.id}>
                    <strong>{moon.name}</strong>
                    <span>{moon.moonClass}</span>
                    <span>{moon.orbitKm.toLocaleString()} km</span>
                    <span>{moon.orbitalPeriodDays} days</span>
                    <span>{formatRadius(moon.radiusEarth)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No major moons generated.</p>
            )}
          </div>
        </div>
      ) : null}
      <div className="orbit-list-header">
        <span>{visibleBodies.length} visible bodies</span>
        {showOrbitDetails ? <strong>Showing gravity, moon counts, and hazard hints in the orbit list.</strong> : <strong>Compact orbit list.</strong>}
      </div>
      <ol className={showOrbitDetails ? 'orbit-list details-enabled' : 'orbit-list'}>
        {visibleBodies.map((body) => (
          <li key={body.id} className={`${body.id === selectedBodyId ? 'selected' : ''}${showOrbitDetails ? ' expanded' : ''}`.trim()}>
            <div className="orbit-row-main">
              <span className="orbit-swatch" style={{ background: body.color }} aria-hidden="true" />
              <button type="button" onClick={() => setSelectedBodyId(body.id)}>{body.name}</button>
              <span>{body.bodyClass}</span>
              <span>{body.orbitAu} AU</span>
              <span>{body.orbitalPeriodDays} days</span>
              {body.isMainWorld ? <em>Main world</em> : null}
            </div>
            {showOrbitDetails ? (
              <div className="orbit-row-details">
                <span>Gravity {body.details.gravityG} g</span>
                <span>{body.moons} moons / {body.majorMoons.length} major</span>
                <span>{body.details.operationalHazard}</span>
              </div>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

export default SolarSystemVisualizer;
