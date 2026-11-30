> [!NOTE]
> This document specifies **technical system architecture only** (data flow, schema contracts, and planar graph invariants).
> All visual and UI design decisions are deferred to `design.md`.

## Context

`src/data/projects.catalog.json` is the single source of truth for project entries, controlled tags (`tags`, `hiddenTags`), and normalized `[0, 1]` planar node coordinates (`seeds`). At build/runtime, `src/data/projects.ts` validates the catalog via `validateCatalog()`, hydrates media via `import.meta.glob`, and `src/utils/graphTopology.ts` (`deriveEdges`) builds undirected edges between projects sharing visible tags.

## System Architecture Diagram

```mermaid
flowchart LR
  JSON["src/data/projects.catalog.json"] --> Schema["validateCatalog() / serializeCatalog()"]
  Schema --> Registry["tagRegistry.ts (ALL_TAGS, HIDDEN_TAGS)"]
  Schema --> Hydrator["projects.ts (projects[])"]
  Registry --> Edges["graphTopology.ts (deriveEdges)"]
  Hydrator --> Edges
  JSON --> Seeds["graphSeeds.ts (PLANAR_NODE_SEEDS)"]
  Edges --> Planarity["graphPlanarity.ts (countSeedCrossings === 0)"]
  Seeds --> Planarity
```

## Goals / Non-Goals

**Goals:**
- Update `projects.catalog.json` atomically in canonical `serializeCatalog()` format.
- Maintain `countSeedCrossings(positions, edges) === 0` across the expanded 11-node, re-tagged graph.
- Retire the legacy `projects.pre-refactor.json` golden-equivalence assertion in `src/data/projects.test.ts` while preserving all schema, planarity, and link-audit invariants.

**Non-Goals:**
- Modifying `catalogSchema.ts`, `graphTopology.ts`, `graphPlanarity.ts`, `vercel.json`, or UI components.
- Capturing new raster screenshots into `src/assets/screenshots/` (uses `linkout` previews for the two new projects).

## Technical Decisions

1. **Remove `terminal` preview alongside `terminalDemo`**: For `open-dungeon`, `transcribe-plus`, `sandwave-sim`, and `attention-max`, removing `terminalDemo` requires also removing `{ "kind": "terminal", "label": "Terminal" }` from `previews` so `ProjectDrawer` never renders an unbacked terminal tab.
2. **Planar Seed Placement**: Replacing `LLM`/`Agent Tooling` with `AI` and adding `rgb-pencil` + `photo-wall` (both sharing `Graphics` and `Design` with `attention-max`) alters graph edges. New `(x, y)` coordinates in `seeds` will be verified directly via `countSeedCrossings(positions, edges) === 0` in `projects.test.ts`.
3. **Retire Pre-Refactor Golden Equivalence**: `src/data/projects.test.ts` previously pinned `projects.catalog.json` to `src/data/__fixtures__/projects.pre-refactor.json`. Removing that `describe` block (keeping canonical `serializeCatalog` and schema/contract tests) unblocks intentional catalog evolution.

## Risks / Trade-offs

- **Edge crossings from denser `Graphics`/`Design` cluster** → Mitigated by computing and verifying 0-crossing `(x, y)` coordinates in `seeds` via `npm test`.
- **Hardcoded tag/edge assertions in existing tests (`graphPlanarity.test.ts`, `portfolio.spec.ts`)** → Mitigated by running the full unit test suite (`npm test`) and updating any stale assertions if discovered.

## Migration & Rollback Plan

- Pure JSON + test update; rollback is a single `git revert` of `src/data/projects.catalog.json` and `src/data/projects.test.ts`.
