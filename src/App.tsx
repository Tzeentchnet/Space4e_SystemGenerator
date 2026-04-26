import { useEffect, useMemo, useState } from 'react';
import { Clipboard, Download, FileText, Shuffle, Sparkles } from 'lucide-react';
import { formatSystemAsMarkdown, generateSpaceSystem, type GeneratorMode, type RealismLevel } from './generator';
import SolarSystemVisualizer from './SolarSystemVisualizer';

const storageKey = 'space4e-generator-draft';

interface DraftState {
  seed: string;
  campaignStyle: string;
  realism: RealismLevel;
  mode: GeneratorMode;
}

function loadDraft(): DraftState {
  const fallback: DraftState = {
    seed: 'Haven-001',
    campaignStyle: 'frontier exploration',
    realism: 'balanced',
    mode: 'system'
  };

  try {
    const stored = window.localStorage.getItem(storageKey);

    if (!stored) {
      return fallback;
    }

    const parsed = JSON.parse(stored) as Partial<DraftState>;
    const mode = parsed.mode === 'basic' || parsed.mode === 'detailed' ? parsed.mode : 'system';
    const realism = parsed.realism === 'cinematic' || parsed.realism === 'hard-science' ? parsed.realism : 'balanced';

    return {
      seed: parsed.seed ?? fallback.seed,
      campaignStyle: parsed.campaignStyle ?? fallback.campaignStyle,
      realism,
      mode
    };
  } catch {
    return fallback;
  }
}

function App() {
  const draft = useMemo(loadDraft, []);
  const [seed, setSeed] = useState(draft.seed);
  const [campaignStyle, setCampaignStyle] = useState(draft.campaignStyle);
  const [realism, setRealism] = useState<RealismLevel>(draft.realism);
  const [mode, setMode] = useState<GeneratorMode>(draft.mode);
  const [selectedBodyId, setSelectedBodyId] = useState('');
  const [showConstructionDetails, setShowConstructionDetails] = useState(false);

  const system = useMemo(() => generateSpaceSystem({ seed, campaignStyle, realism, mode }), [seed, campaignStyle, realism, mode]);
  const markdown = useMemo(() => `${formatSystemAsMarkdown(system, showConstructionDetails)}\n`, [showConstructionDetails, system]);

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify({ seed, campaignStyle, realism, mode }));
  }, [seed, campaignStyle, realism, mode]);

  useEffect(() => {
    setSelectedBodyId(system.orbitalBodies.find((body) => body.isMainWorld)?.id ?? system.orbitalBodies[0]?.id ?? '');
  }, [system]);

  const copyPlan = async () => {
    await navigator.clipboard?.writeText(markdown);
  };

  const rerollSeed = () => {
    setSeed(`${seed.replace(/-r\d+$/i, '')}-r${Math.floor(Date.now() % 100000)}`);
  };

  const exportPlan = () => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${system.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'space4e-system'}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="app-shell">
      <section className="workspace" aria-labelledby="app-title">
        <div className="intro-panel">
          <div className="title-row">
            <div className="mark" aria-hidden="true">
              <Sparkles size={22} />
            </div>
            <div>
              <p className="eyebrow">Space4E Generator</p>
              <h1 id="app-title">Generate campaign-ready star worlds.</h1>
            </div>
          </div>

          <label className="field">
            <span>Seed</span>
            <input value={seed} onChange={(event) => setSeed(event.target.value)} />
          </label>

          <label className="field">
            <span>Campaign style</span>
            <input value={campaignStyle} onChange={(event) => setCampaignStyle(event.target.value)} />
          </label>

          <div className="mode-row" role="radiogroup" aria-label="Realism level">
            {(['cinematic', 'balanced', 'hard-science'] as RealismLevel[]).map((option) => (
              <button
                className={realism === option ? 'mode active' : 'mode'}
                key={option}
                onClick={() => setRealism(option)}
                role="radio"
                aria-checked={realism === option}
                type="button"
              >
                {option}
              </button>
            ))}
          </div>

          <div className="mode-row" role="radiogroup" aria-label="Generation depth">
            {(['basic', 'system', 'detailed'] as GeneratorMode[]).map((option) => (
              <button
                className={mode === option ? 'mode active' : 'mode'}
                key={option}
                onClick={() => setMode(option)}
                role="radio"
                aria-checked={mode === option}
                type="button"
              >
                {option}
              </button>
            ))}
          </div>

          <div className="actions">
            <button type="button" onClick={rerollSeed} title="Reroll generated system">
              <Shuffle size={18} />
              Reroll
            </button>
            <button type="button" onClick={copyPlan} title="Copy generated system">
              <Clipboard size={18} />
              Copy
            </button>
            <button type="button" onClick={exportPlan} title="Export generated system">
              <Download size={18} />
              Export
            </button>
          </div>
        </div>

        <div className="output-panel" aria-live="polite">
          <div className="output-header">
            <FileText size={20} />
            <div>
              <h2>{system.title}</h2>
              <p>{system.brief}</p>
            </div>
          </div>

          <section className="system-summary" aria-label="System summary">
            <div><span>Star</span><strong>{system.starProfile}</strong></div>
            <div><span>Bodies</span><strong>{system.systemSummary.totalBodies}</strong></div>
            <div><span>Main orbit</span><strong>{system.systemSummary.mainWorldOrbitAu} AU</strong></div>
            <div><span>Gas giants</span><strong>{system.systemSummary.gasGiantCount}</strong></div>
            <div><span>Belts</span><strong>{system.systemSummary.beltCount}</strong></div>
            <div><span>Major moons</span><strong>{system.systemSummary.majorMoonCount}</strong></div>
            <div><span>Sites</span><strong>{system.systemSummary.notableSiteCount}</strong></div>
            <div><span>Outer edge</span><strong>{system.systemSummary.outermostOrbitAu} AU</strong></div>
          </section>

          <SolarSystemVisualizer
            bodies={system.orbitalBodies}
            notableSites={system.notableSites}
            showConstructionDetails={showConstructionDetails}
            selectedBodyId={selectedBodyId}
            onSelectedBodyChange={setSelectedBodyId}
          />

          <section className="stat-grid" aria-label="Generated world profile">
            <div><span>Star profile</span><strong>{system.starProfile}</strong></div>
            <div><span>Orbital zone</span><strong>{system.orbitalZone}</strong></div>
            <div><span>System feature</span><strong>{system.systemFeature}</strong></div>
            <div><span>Travel hazard</span><strong>{system.travelHazard}</strong></div>
            <div><span>World type</span><strong>{system.world.worldType}</strong></div>
            <div><span>World size</span><strong>{system.world.worldSize}</strong></div>
            <div><span>Atmosphere</span><strong>{system.world.atmosphere}</strong></div>
            <div><span>Hydrographics</span><strong>{system.world.hydrographics}</strong></div>
            <div><span>Climate</span><strong>{system.world.climate}</strong></div>
            <div><span>Habitability</span><strong>{system.world.habitability}</strong></div>
            <div><span>Resources</span><strong>{system.world.resources}</strong></div>
            <div><span>Dynamics</span><strong>{system.world.orbitalDynamics}</strong></div>
            <div><span>Geology</span><strong>{system.world.geologicActivity}</strong></div>
            <div><span>Settlement</span><strong>{system.world.settlement}</strong></div>
            <div><span>Population</span><strong>{system.world.population}</strong></div>
            <div><span>Control</span><strong>{system.world.controlRating}</strong></div>
          </section>

          <label className="detail-toggle">
            <input
              checked={showConstructionDetails}
              onChange={(event) => setShowConstructionDetails(event.target.checked)}
              type="checkbox"
            />
            <span>Construction details</span>
          </label>

          {showConstructionDetails ? (
            <section className="output-section construction-details" aria-label="Construction details">
              <h3>Construction Details</h3>
              <div className="construction-grid">
                <div><span>Primary age</span><strong>{system.stars[0].ageBillionYears} BY</strong></div>
                <div><span>Primary mass</span><strong>{system.stars[0].massSolar} solar masses</strong></div>
                <div><span>Luminosity</span><strong>{system.stars[0].luminositySolar} Lsol</strong></div>
                <div><span>Gas pattern</span><strong>{system.gasGiantArrangement}</strong></div>
                <div><span>Inner limit</span><strong>{system.orbitalZones[0].innerLimitAu} AU</strong></div>
                <div><span>Snow line</span><strong>{system.orbitalZones[0].snowLineAu} AU</strong></div>
                <div><span>Outer limit</span><strong>{system.orbitalZones[0].outerLimitAu} AU</strong></div>
                <div><span>Orbit slots</span><strong>{system.orbitSlots.length}</strong></div>
              </div>
              <div className="construction-table" role="table" aria-label="Body construction details">
                <div role="row" className="construction-row construction-header">
                  <span role="columnheader">Body</span>
                  <span role="columnheader">Type</span>
                  <span role="columnheader">Temp</span>
                  <span role="columnheader">Atm</span>
                  <span role="columnheader">Hydro</span>
                  <span role="columnheader">Geo</span>
                  <span role="columnheader">Dyn</span>
                  <span role="columnheader">Affinity</span>
                </div>
                {system.orbitalBodies.map((body) => (
                  <div role="row" className="construction-row" key={body.id}>
                    <span role="cell">{body.name}</span>
                    <span role="cell">{body.physical?.completeWorldType ?? body.bodyClass}</span>
                    <span role="cell">{body.physical ? `${body.physical.averageSurfaceTemperatureK} K ${body.physical.climateType}` : 'n/a'}</span>
                    <span role="cell">{body.physical ? `${body.physical.atmosphericPressureAtm} atm ${body.physical.pressureCategory}` : 'n/a'}</span>
                    <span role="cell">{body.physical ? `${body.physical.hydrographicCoveragePercent}%` : 'n/a'}</span>
                    <span role="cell">{body.physical ? `${body.physical.volcanicActivity}/${body.physical.tectonicActivity}` : 'n/a'}</span>
                    <span role="cell">{body.dynamic ? `e ${body.dynamic.orbitalEccentricity}, tilt ${body.dynamic.axialTiltDegrees} deg` : 'n/a'}</span>
                    <span role="cell">{body.physical ? `${body.physical.affinityScore} (${body.physical.resourceValueModifier}/${body.physical.habitabilityScore})` : 'n/a'}</span>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section className="output-section">
            <h3>Main world</h3>
            <p className="world-concept">{system.world.concept}</p>
            <div className="signal-row">
              {[system.world.technologyLevel, system.world.society, system.world.economics, ...system.world.bases].map((signal) => (
                <span key={signal}>{signal}</span>
              ))}
            </div>
          </section>

          <section className="output-section split">
            <div>
              <h3>Adventure uses</h3>
              <ul>
                {system.world.adventureUses.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Situation</h3>
              <ul>
                <li>Factions: {system.factions.join(', ')}</li>
                <li>Conflicts: {system.conflicts.join(', ')}</li>
                <li>Secrets: {system.secrets.join(', ')}</li>
              </ul>
            </div>
          </section>

          <section className="output-section notable-sites">
            <h3>Notable sites</h3>
            <ul>
              {system.notableSites.map((site) => (
                <li key={site.id}>
                  <button
                    type="button"
                    className={site.parentBodyId === selectedBodyId ? 'active' : undefined}
                    aria-pressed={site.parentBodyId === selectedBodyId}
                    aria-label={`Select notable site ${site.name} in visualizer`}
                    onClick={() => setSelectedBodyId(site.parentBodyId)}
                  >
                    <strong>{site.location}</strong>
                    <span>{site.siteType}</span>
                    <p>{site.hook}</p>
                    <em>{site.complication}</em>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </section>
    </main>
  );
}

export default App;
