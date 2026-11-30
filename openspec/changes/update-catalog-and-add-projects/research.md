## Source material

User planning feedback and catalog specification (2026-11-29):
- Replace `LLM` and `Agent Tooling` with a single `AI` tag on `open-dungeon`, `agentic-resume-builder`, and `pict-climate-risk-viz-chatbot` (not on `transcribe-plus`).
- Remove `Geospatial` tag.
- Add `rgb-pencil`:
  - `summary`: `An online tool that translates images into colored-pencil RGB strips.`
  - `classification`: `OPTICAL COLOR MIXING // DIGITAL TOOL`
  - `repo`: `https://github.com/slowbutfast/rgb-pencil`
  - `liveUrl`: `https://rgb-pencil.vercel.app/`
  - `tags`: `["Graphics", "Design", "Vanilla JS", "art"]`
- Add `photo-wall`:
  - `summary`: `Infinite 3D gallery built on R3F and WebGL meant to showcase my photography`
  - `classification`: `INFINITE 3D GALLERY // R3F & NEXT.JS`
  - `repo`: `https://github.com/slowbutfast/photo-wall`
  - `liveUrl`: `/photos`
  - `tags`: `["Graphics", "Design", "art"]`
- Update existing 9 projects:
  - `open-dungeon`: classification `GENERATIVE VIDEO GAME // CHOOSE YOUR OWN ADVENTURE`, updated summary, tags `["Express", "Vanilla JS", "AI"]`, remove `terminalDemo` and terminal preview.
  - `agentic-resume-builder`: shortTitle `AI Resume Builder`, classification `AGENTIC RESUME TOOL // LaTeX`, updated summary, tags `["AI", "LaTeX"]`, keep terminal demo.
  - `pict-climate-risk-viz-chatbot`: title `PICT Climate Risk Visualization Tool`, classification `PACIFIC SMALL ISLANDS // DATA VIZ`, updated summary, tags `["Express", "AI"]`.
  - `transcribe-plus`: title `Transcribe+`, classification `FRONTEND DEMO // TRANSCRIPTION TOOL`, updated summary, tags `["Express", "Vanilla JS", "Audio", "art"]`, remove `terminalDemo` and terminal preview.
  - `sandwave-sim`: title `Chladni Sandwave Sim`, updated summary, tags `["Vanilla JS", "Audio", "art"]`, remove `terminalDemo` and terminal preview.
  - `attention-max`: title `AttentionMax`, classification `FOCUS EXTENSION // MV3`, updated summary, tags `["Vanilla JS", "WebExtension", "Design", "Graphics"]`, remove `terminalDemo` and terminal preview.
  - `kintsugi-fracture`: shortTitle `Kintsugi Fracture`, updated summary, tags `["Graphics", "art"]`.
  - `ivy-film-festival-2026` and `art-wip`: unchanged.

### Raised but not acted on

- Capturing new screenshots into `src/assets/screenshots/` for `rgb-pencil` and `photo-wall` was discussed in planning; the initial catalog addition uses `linkout` previews only (screenshots can be added in a follow-up).
- Adding `AI` to `transcribe-plus` was explicitly rejected by the user.

## Glossary

| Term | Means | Does NOT mean |
| :--- | :--- | :--- |
| Controlled tag (`catalog.tags`) | A string declared in `projects.catalog.json` `tags` array, validated by `validateCatalog()`. | A TypeScript union type in `portfolio.ts` (`ParadigmTag` is `string`). |
| Hidden tag (`catalog.hiddenTags`) | A tag kept latent in `catalog.tags` and excluded from UI chips and permanent graph edges (`art`). | An unused or deleted tag. |
| Planar seed (`catalog.seeds`) | Normalized `[0, 1]` `(x, y)` coordinates per project ID producing zero proper edge crossings (`countSeedCrossings === 0`). | Arbitrary initial positions that may cross edges. |

## External research

| Source | What it establishes | Licence | Accessed |
| :--- | :--- | :--- | :--- |
| `../pencil-rbg-tool/package.json` & `.git/config` | Package name `rgb-pencil`, GitHub remote `https://github.com/slowbutfast/rgb-pencil`. | Private local repo | 2026-11-29 |
| `../photo-wall/package.json`, `README.md`, `.git/config` | Package `photo-wall`, R3F/Next.js stack, `/photos` base path, GitHub remote `https://github.com/slowbutfast/photo-wall`. | Private local repo | 2026-11-29 |

## Candidate tech

| Option | Decision | Reason | Date |
| :--- | :--- | :--- | :--- |
| `projects.catalog.json` as single source of truth | Adopted | Existing architecture (`src/data/projects.ts`, `catalogSchema.ts`, `tagRegistry.ts`) hydrates all data from JSON. | 2026-11-29 |

## Patterns adopted

- Canonical JSON formatting via `serializeCatalog()` in `src/data/catalogSchema.ts` (sorted `tags`, `hiddenTags`, `seeds`, deterministic project field order, 2-space indent, trailing newline).

## Verified facts

| Claim | Value | How verified | Date | Volatility |
| :--- | :--- | :--- | :--- | :--- |
| `ParadigmTag` type allows arbitrary strings | `export type ParadigmTag = string;` | Read `src/types/portfolio.ts#L6` | 2026-11-29 | stable |
| `shortTitle` max length in tests | `<= 18` characters | Read `src/data/projects.test.ts#L75` | 2026-11-29 | stable |
| `AI Resume Builder` & `Kintsugi Fracture` lengths | Both 17 characters (`<= 18`) | Character count check against `projects.test.ts#L75` | 2026-11-29 | stable |
| `/photos` rewrite already exists | `/photos` and `/photos/:path*` → `https://photo-wall-phi.vercel.app/photos` | Read `vercel.json#L6-L15` | 2026-11-29 | stable |
| `isSafeLink` accepts `/photos` and `https://` URLs | Returns `true` for `/` paths (not `//`) and `https:` URLs | Read `src/data/catalogSchema.ts#L77-L86` | 2026-11-29 | stable |
| `projects.test.ts` asserts pre-refactor golden equivalence | `describe('golden equivalence with the pre-refactor catalog')` and `kintsugi?.shortTitle === 'Kintsugi 3D'` | Read `src/data/projects.test.ts#L35-L56, L97` | 2026-11-29 | stable |
| `e2e/portfolio.spec.ts` references `kintsugi-fracture` and `ivy-film-festival-2026` | Used by ID in route/hover/edge tests | Grepped `e2e/portfolio.spec.ts` | 2026-11-29 | stable |

## Unverified assumptions

- Exact `(x, y)` seed coordinates for the 11-node graph with the updated tag edges have not yet been computed and run through `countSeedCrossings(positions, edges)`. Checking costs running `npm test` after drafting candidate coordinates.
- `e2e/portfolio.spec.ts` and `src/utils/graphPlanarity.test.ts` have not yet been checked for any hardcoded edge assertions (e.g., `open-dungeon` or `kintsugi-fracture` shared-tag edges) that might change when tags are edited.

## Superseded claims

- Earlier draft proposed keeping `LLM` and `Agent Tooling` alongside `AI` and using `Chaldni Sandwave Sim`. Superseded by user feedback on 2026-11-29: `AI` replaces both `LLM` and `Agent Tooling`, and `sandwave-sim` title is `Chladni Sandwave Sim`.

## Links out

- [openspec/specs/project-catalog/spec.md](../../specs/project-catalog/spec.md)
- [src/data/catalogSchema.ts](../../../src/data/catalogSchema.ts)
- [src/data/projects.catalog.json](../../../src/data/projects.catalog.json)
