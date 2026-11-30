## Why

The portfolio catalog (`src/data/projects.catalog.json`) needs updated titles, classifications, summaries, and previews across existing projects, a cleaner tag taxonomy (removing the single-use `Geospatial` tag and consolidating `LLM` + `Agent Tooling` into `AI`), and the addition of two recent projects: `carving-simulation` and `photo-wall`.

## What Changes

- Consolidate `LLM` and `Agent Tooling` into a single `AI` tag in `catalog.tags` and remove `Geospatial`.
- Update metadata, tags, and previews for `open-dungeon`, `agentic-resume-builder`, `pict-climate-risk-viz-chatbot`, `transcribe-plus`, `sandwave-sim`, `attention-max`, and `kintsugi-fracture` (including removing `terminalDemo` and `terminal` previews from `open-dungeon`, `transcribe-plus`, `sandwave-sim`, and `attention-max`).
- Add `carving-simulation` (`https://github.com/slowbutfast/carving-simulation`) and `photo-wall` (`/photos`) to `catalog.projects` before `art-wip`, with corresponding crossing-free `(x, y)` coordinates in `catalog.seeds`.
- Remove the legacy `projects.pre-refactor.json` golden-equivalence test block in `src/data/projects.test.ts` and update `kintsugi-fracture` assertions to match the new metadata.

## Capabilities

### New Capabilities

*(none)*

### Modified Capabilities

- `project-catalog`: Catalog entries expand from 8 numbered projects (`01`–`08`) to 10 numbered projects (`01`–`10`, plus `art-wip` with `omitIndex: true`), tag taxonomy consolidates `LLM`/`Agent Tooling` into `AI` and drops `Geospatial`, and legacy pre-refactor golden-equivalence assertions are retired.

## Impact

- `src/data/projects.catalog.json`: Top-level `tags`, `projects`, and `seeds`.
- `src/data/projects.test.ts`: Removal of `projects.pre-refactor.json` golden-equivalence suite and updated contract assertions.
- `src/utils/graphTopology.ts` / `src/utils/graphPlanarity.ts`: No code changes, but derived edges and planar seed embedding must remain crossing-free (`countSeedCrossings === 0`).
