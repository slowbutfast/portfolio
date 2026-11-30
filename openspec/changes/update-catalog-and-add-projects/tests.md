## Automated Tests

- `npm test`: Runs the Vitest unit suite, verifying:
  - `src/data/projects.test.ts`: `validateCatalog()` passes with zero errors, `projects.catalog.json` matches `serializeCatalog(catalog)` byte-for-byte, all `shortTitle` values are `<= 18` characters, `countSeedCrossings(positions, edges) === 0` for the 11-node graph, `carving-simulation` and `photo-wall` metadata/links pass contract checks, `kintsugi-fracture` has `shortTitle === "Kintsugi Fracture"`, and `art-wip` remains disconnected from permanent edges.
  - `src/utils/graphPlanarity.test.ts`: Planar seed layout invariants pass against the updated edge topology.
  - `src/utils/auditLinks.test.ts`: All catalog URLs (`/photos`, GitHub repos) pass `isSafeLink()` and link-audit rules.
- `npm run build`: Verifies TypeScript compilation and production Vite bundling succeed with zero errors.

## Manual Verification

- **Tag Filter Pills & Graph Edges**:
  - **WHEN** opening the portfolio in `npm run dev`
  - **THEN** `AI` appears in the tag filter pills, `Geospatial`, `LLM`, and `Agent Tooling` do not appear, and `open-dungeon`, `agentic-resume-builder`, and `pict-climate-risk-viz-chatbot` are connected by `AI` edges without crossing edges.
- **New Projects (`Carving Simulation` & `Photo Wall`)**:
  - **WHEN** clicking `Carving Simulation` and `Photo Wall` nodes on the canvas or in Grid view
  - **THEN** `ProjectDrawer` displays the updated summaries, classifications, tags, and `linkout` actions (repo for `Carving Simulation`, `/photos` + repo for `Photo Wall`).
- **Removed Terminal Demos**:
  - **WHEN** opening `open-dungeon`, `transcribe-plus`, `sandwave-sim`, or `attention-max` in `ProjectDrawer`
  - **THEN** no `Terminal` preview tab appears, while `agentic-resume-builder` (`AI Resume Builder`) retains its `Terminal` tab.
