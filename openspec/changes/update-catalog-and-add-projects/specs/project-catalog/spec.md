## MODIFIED Requirements

### Requirement: Mandatory engineering classification and stable deterministic catalog formatters
The system SHALL require a non-empty `classification: string` on every `ProjectData` catalog entry (e.g., `"GENERATIVE VIDEO GAME // CHOOSE YOUR OWN ADVENTURE"`), and derive catalog index codes (`01`–`10`) and plate numbers (`PL-01`–`PL-10`) deterministically via dedicated utility functions (`src/utils/drafting.ts`) adhering to stable catalog order, while allowing `omitIndex: true` projects (`art-wip`) to suppress the index stamp in `ProjectDrawer` and `ListView` so its index remains reserved.

#### Scenario: Engineering classification and plate number formatting
- **WHEN** any numbered project is rendered in the catalog, inspector, or grid
- **THEN** it displays its uppercase classification string and deterministic plate number formatted between `PL-01` and `PL-10`, while `art-wip` omits its index stamp.

## ADDED Requirements

### Requirement: Consolidated AI tag and removal of Geospatial, LLM, and Agent Tooling tags
The catalog tag registry (`catalog.tags`) SHALL declare `["AI", "Audio", "Design", "Express", "Graphics", "LaTeX", "Vanilla JS", "WebExtension", "art"]` with `["art"]` in `catalog.hiddenTags`, omitting `Geospatial`, `LLM`, and `Agent Tooling`. `open-dungeon`, `agentic-resume-builder`, and `pict-climate-risk-viz-chatbot` SHALL carry `AI` instead of `LLM`/`Agent Tooling`, and `transcribe-plus` SHALL NOT carry `AI`.

#### Scenario: AI tag replaces LLM and Agent Tooling in filter pills and graph edges
- **WHEN** the portfolio initializes from `src/data/projects.catalog.json`
- **THEN** `ALL_TAGS` includes `AI` and excludes `Geospatial`, `LLM`, and `Agent Tooling`, and `open-dungeon`, `agentic-resume-builder`, and `pict-climate-risk-viz-chatbot` are connected by `AI` edges.

### Requirement: Inclusion of carving-simulation and photo-wall catalog entries
The catalog (`src/data/projects.catalog.json`) SHALL include `carving-simulation` (repo `https://github.com/slowbutfast/carving-simulation`, tags `["Graphics", "art"]` to avoid a non-planar $K_5$ under `Vanilla JS`, no `liveUrl`) and `photo-wall` (liveUrl `/photos`, repo `https://github.com/slowbutfast/photo-wall`, tags `["Graphics", "Design", "art"]`) before `art-wip`, each with `linkout` previews and crossing-free planar `seeds` entries.

#### Scenario: Hydrating carving-simulation and photo-wall with valid links and planar seeds
- **WHEN** `validateCatalog()` validates `src/data/projects.catalog.json`
- **THEN** `carving-simulation` and `photo-wall` pass schema validation, `isSafeLink()` accepts `/photos` and their GitHub URLs, and `countSeedCrossings(positions, edges)` equals `0`.

### Requirement: Terminal demo removal for selected projects
`open-dungeon`, `transcribe-plus`, `sandwave-sim`, and `attention-max` SHALL omit `terminalDemo` and any `{ "kind": "terminal" }` preview entry, while `agentic-resume-builder` retains its `terminal` preview and `terminalDemo`.

#### Scenario: Inspecting projects without terminal demos
- **WHEN** the user opens `open-dungeon`, `transcribe-plus`, `sandwave-sim`, or `attention-max` in `ProjectDrawer`
- **THEN** no Terminal tab is rendered, while `agentic-resume-builder` continues to render its Terminal tab and `$ python3 build_resume.py` prompt.
