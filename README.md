# Space4E Generator

A Vite, React, and TypeScript app for drafting GURPS Space Fourth Edition-style star system and world briefs.

The generator creates deterministic campaign-ready systems from a seed, campaign style, realism level, and generation depth. It builds a main world, surrounding orbital bodies, major moons, system hazards, factions, conflicts, secrets, and a small set of sparse notable sites. The default presentation stays focused on playable summaries, while optional construction details expose the rule-shaped numbers behind the result.

## Features

- Seeded system generation with persistent local settings.
- Basic, system, and detailed generation depths.
- Cinematic, balanced, and hard-science realism modes.
- Animated solar system visualizer with labels, orbital zones, filters, focus mode, and body selection.
- Isolated body view for major moons.
- Selected-body details for gravity, day length, atmosphere, hazards, hooks, moons, and linked notable sites.
- Optional Construction details mode for source-shaped system construction data.
- Stellar construction data including component masses, age, luminosity, orbital limits, snow line, gas giant arrangement, and orbit slots.
- Per-body physical construction data including complete world type, blackbody and average temperature, climate, pressure, hydrographics, density, mass, resources, habitability, and affinity.
- Per-body dynamic parameters including eccentricity, minimum/maximum separation, tidal effect, tide locking, rotation period, local day, axial tilt, and retrograde rotation.
- Geologic activity generation for volcanism and tectonics, feeding resources, habitability, affinity, and main-world geology summaries.
- Gas giant and terrestrial satellite-family details, including inner moonlets, major moon families, outer moonlets, and ring visibility.
- Sparse system-level notable sites that can select their parent body in the visualizer.
- Markdown copy/export for the generated system brief, with construction details included only when the option is enabled.

## Detail Levels

- **Default view:** campaign-facing summary, visualizer, main-world profile, adventure uses, situation, notable sites, and compact orbital layout.
- **Construction details:** optional table and selected-body panel additions for users who want the underlying system-construction values.
- **Markdown export:** mirrors the current detail setting, so construction-heavy notes can be omitted from player-facing briefs.

## Source Notes

The current implementation follows the GURPS Space Fourth Edition system-construction sequence as a source-shaped generator rather than a complete canonical simulator.

Table-derived values, dice ranges, and modifiers should be checked against that converted source before using generated numbers as final rules output. The app is best treated as a campaign drafting tool with deterministic, inspectable construction scaffolding.

## Local Development

Start the dev server with:

```sh
npm run dev -- --host 127.0.0.1
```

Then open the local Vite URL shown in the terminal, usually `http://127.0.0.1:5173/`.

## Scripts

- `npm run dev` starts the local development server.
- `npm run build` type-checks and builds the production bundle.
- `npm test` runs the Vitest suite.
- `npm run preview` serves the production build locally.
