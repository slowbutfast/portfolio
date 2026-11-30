## 1. Test Scaffolding (TDD)

- [x] 1.1 Update `src/data/projects.test.ts` to remove the legacy `projects.pre-refactor.json` golden-equivalence block (`L26-L51`, keeping canonical `serializeCatalog` formatting check) and update `kintsugi-fracture` `shortTitle` assertion to `"Kintsugi Fracture"`.
- [x] 1.2 Add failing contract tests in `src/data/projects.test.ts` asserting: `ALL_TAGS` contains `"AI"` and excludes `"Geospatial"`, `"LLM"`, and `"Agent Tooling"`; `carving-simulation` and `photo-wall` exist with expected `liveUrl`, `repo`, and `tags`; and `open-dungeon`, `transcribe-plus`, `sandwave-sim`, and `attention-max` omit `terminalDemo` and `terminal` previews.

## 2. Catalog & Seed Updates

- [x] 2.1 Update `src/data/projects.catalog.json` `tags` to replace `"LLM"` and `"Agent Tooling"` with `"AI"` and remove `"Geospatial"`.
- [x] 2.2 Update metadata, tags, `previews`, and `terminalDemo` on `open-dungeon`, `agentic-resume-builder`, `pict-climate-risk-viz-chatbot`, `transcribe-plus`, `sandwave-sim` (`Chladni Sandwave Sim`), `attention-max`, and `kintsugi-fracture` in `src/data/projects.catalog.json`.
- [x] 2.3 Add `carving-simulation` and `photo-wall` entries before `art-wip` in `src/data/projects.catalog.json`.
- [x] 2.4 Compute and update `seeds` in `src/data/projects.catalog.json` (canonical `serializeCatalog` order) so `countSeedCrossings(positions, edges) === 0` across all 11 nodes.

## 3. Verification & Empirical Audit

- [x] 3.1 Run `npm run test:unit` and `npm run build` to verify all unit tests, planar layout checks, link audits, and production bundle succeed.
- [x] 3.2 Populate `verification.md` with Requirement Adherence Matrix, resolved assumptions, and verbatim execution logs.
