# Verification Report: `update-catalog-and-add-projects`

## Requirement Adherence Matrix

| Requirement | Status | Evidence |
| --- | --- | --- |
| Consolidated `AI` tag & removal of `Geospatial`, `LLM`, `Agent Tooling` | **PASS** | `src/data/projects.test.ts` (`consolidates AI tag and removes Geospatial, LLM, and Agent Tooling`) |
| Inclusion of `carving-simulation` & `photo-wall` | **PASS** | `src/data/projects.test.ts` (`includes carving-simulation and photo-wall with expected metadata`) |
| Terminal demo removal on 4 projects (`agentic-resume-builder` retained) | **PASS** | `src/data/projects.test.ts` (`omits terminalDemo and terminal previews on projects where terminal was removed`) |
| Planar topology invariant (`countSeedCrossings === 0`) | **PASS** | `src/utils/graphPlanarity.test.ts` (14/14 passed, including 300-tick simulations on `1440x900`, `393x852`, and `320x900`) |
| Canonical serialization & schema validation | **PASS** | `src/data/projects.test.ts` (`commits projects.catalog.json in canonical serializeCatalog form`, `validates the real catalog against the canonical schema`) |
| Safe links & production build | **PASS** | `src/utils/auditLinks.test.ts` (14/14 passed), `npm run build` (`tsc --noEmit -p tsconfig.build.json && vite build` exited 0) |

## Resolved Assumptions

- **Planarity constraint on `carving-simulation`**: Assigning `Vanilla JS` to `carving-simulation` would create a 5-node `Vanilla JS` clique ($K_5$), which is mathematically non-planar in 2D. Using `["Graphics", "art"]` keeps `Vanilla JS` at 4 nodes ($K_4$) and `Graphics` at 4 nodes ($K_4$), preserving 0 crossings across all viewports.
- **Dynamic edge count in `graphSimulation.test.ts`**: Updated 3 hardcoded `13` / `14` edge-count assertions in `src/physics/graphSimulation.test.ts` to use `LINKS.length` / `LINKS.length + 1` (18 permanent edges).

## Execution Logs

```text
$ npm run test:unit && npm run build
Test Files  22 passed (22)
     Tests  241 passed (241)
  Duration  4.31s

vite v7.3.6 building client environment for production...
✓ 1968 modules transformed.
✓ built in 3.62s
```
