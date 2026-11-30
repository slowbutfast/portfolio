# Verification & Empirical Audit

## Requirement Adherence Matrix

| Requirement | Status | Evidence |
| --- | --- | --- |
| Mandatory engineering classification & deterministic formatters (`01`–`10`, `art-wip` omitted) | **PASS** | `src/data/projects.test.ts` (`declares a non-empty classification and short title on every project`, `configures art-wip...`); `src/utils/drafting.test.ts` (6/6 passed). |
| Consolidated `AI` tag and removal of `Geospatial`, `LLM`, `Agent Tooling` | **PASS** | `src/data/projects.test.ts` (`uses the consolidated AI tag and omits Geospatial, LLM, and Agent Tooling`). |
| Inclusion of `rgb-pencil` and `photo-wall` with valid links and planar seeds | **PASS** | `src/data/projects.test.ts` (`includes rgb-pencil and photo-wall with required metadata`, `derives a crossing-free edge set from the real catalog`); `src/utils/graphPlanarity.test.ts` (14/14 passed). |
| Terminal demo removal on `open-dungeon`, `transcribe-plus`, `sandwave-sim`, `attention-max` | **PASS** | `src/data/projects.test.ts` (`omits terminal demos on projects where terminal previews were removed`). |
| Production TypeScript & Vite build | **PASS** | `npm run build` (`tsc --noEmit -p tsconfig.build.json && vite build`) exited 0 in 3.88s. |

## Resolved Assumptions

1. **`rgb-pencil` & `Vanilla JS` $K_5$ Planarity Constraint**: Adding `Vanilla JS` to `rgb-pencil` created a 5-node `Vanilla JS` clique ($K_5$), which is mathematically non-planar. User confirmed omitting `Vanilla JS` from `rgb-pencil` (`["Graphics", "Design", "art"]`), keeping `Vanilla JS` at 4 nodes ($K_4$) and `countSeedCrossings === 0`.
2. **Dynamic Edge Count in `graphSimulation.test.ts`**: `src/physics/graphSimulation.test.ts` previously hardcoded `13` (and `14` with dynamic link). Updated to `LINKS.length` (now `19`) and `LINKS.length + 1` (`20`).

## Execution Logs

### `npm run test:unit`
```text
 Test Files  22 passed (22)
      Tests  239 passed | 2 skipped (241)
   Duration  4.38s
```
*(Note: the 2 skipped tests are pre-existing environment-gated checks in `src/utils/buildOutput.test.ts`.)*

### `npm run build`
```text
> tsc --noEmit -p tsconfig.build.json && vite build
✓ 1968 modules transformed.
✓ built in 3.88s
```
