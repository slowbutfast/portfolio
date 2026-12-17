## Source material

- **User request (2026-12-17)**:
  > "can you propose a brief change where we rename \"grid\" to \"projects\" to make it more obvious"
  > "in the top right menu bar"

### Raised but not acted on

- **Renaming internal view mode identifiers (`'list'`, `ListView.tsx`, `data-testid="view-toggle"`)**: Out of scope. The request targets the top-right menu bar label for visitor clarity; internal React state (`ViewMode = 'graph' | 'list'`), component filenames (`ListView.tsx`), and `data-testid="view-toggle"` remain unchanged to avoid unnecessary churn.
- **Renaming the opposite toggle label (`Graph`)**: Not requested. When currently in list/projects view (`view === 'list'`), the toggle continues to display `Graph` to return to the interactive canvas.
- **Renaming Grid card layout terminology in unrelated specs (`project-catalog`, `graph-simulation`, `ambient-audio`)**: Those specs describe the underlying two-column grid layout and card structure rather than the top-right header label; leaving their structural terminology intact keeps the change minimal and strictly scoped.

## Glossary

| Term | Means | Does NOT mean |
| :--- | :--- | :--- |
| `Projects` (top-bar label) | Visible text rendered inside `data-testid="view-toggle"` in `ControlsOverlay` when `view === 'graph'`, signaling that clicking opens the full projects view. | A separate route/URL, a dropdown menu, or renaming `ListView` / `ViewMode` internals. |
| `view-toggle` | The single top-right header `<button data-testid="view-toggle">` that switches between `'graph'` and `'list'` views (`Projects` when in graph view, `Graph` when in list view). | Two separate side-by-side buttons (`Graph` and `Projects`). |
| `aria-label` on `view-toggle` | Accessible name exposed to assistive technologies and Playwright `toHaveAccessibleName` (`"Switch to projects view"` when `view === 'graph'`, `"Switch to graph view"` when `view === 'list'`). | Visual label text; however, WCAG 2.5.3 Label in Name requires the accessible name to contain the visible label (`"Projects"` / `"Graph"`). |

## External research

| Source | What it establishes | Licence | Accessed |
| :--- | :--- | :--- | :--- |
| W3C WCAG 2.1 SC 2.5.3 (Label in Name) | When a UI control has visible text (`Projects`), its accessible name (`aria-label`) should contain that visible text (`Switch to projects view`) so speech-input users can activate it by saying the visible label. | W3C Document License | 2026-12-17 |

## Candidate tech

| Option | Decision | Reason | Date |
| :--- | :--- | :--- | :--- |
| Keep `aria-label="Switch to list view"` | Rejected | Mismatches the new visible `"Projects"` label and fails WCAG 2.5.3 Label in Name for voice-control users. | 2026-12-17 |
| Update `aria-label` to `"Switch to projects view"` | Adopted | Matches `"Switch to graph view"` symmetrically, reflects the visible `"Projects"` text (WCAG 2.5.3), and only requires updating one existing E2E assertion (`e2e/portfolio.spec.ts:1619`). | 2026-12-17 |

## Patterns adopted

- Preserve the existing bare-text top-right toggle pattern in `src/components/ControlsOverlay.tsx` (`className={bareText}`, `data-testid="view-toggle"`) and symmetric `"Switch to <target> view"` accessible-name convention.

## Verified facts

| Claim | Value | How verified | Date | Volatility |
| :--- | :--- | :--- | :--- | :--- |
| View toggle markup location | `src/components/ControlsOverlay.tsx:165-173` renders `{view === 'graph' ? 'Grid' : 'Graph'}` with `aria-label={view === 'graph' ? 'Switch to list view' : 'Switch to graph view'}` and `data-testid="view-toggle"` | Direct read of `src/components/ControlsOverlay.tsx` | 2026-12-17 | stable |
| Exhaustive `Grid` UI occurrences in `src/` | Only `src/components/ControlsOverlay.tsx:172` renders user-visible `"Grid"` text (other matches in `src/` are CSS classes `grid` / `.drafting-grid` and code comments) | `grep -rn -i "grid" src/` and `grep -rn "Grid" src/` | 2026-12-17 | stable |
| E2E assertions coupled to `'Grid'` and `'Switch to list view'` | `e2e/portfolio.spec.ts:173` asserts `toHaveText('Grid')`; `e2e/portfolio.spec.ts:1619` asserts `toHaveAccessibleName('Switch to list view')`; all other view-toggle interactions select by `data-testid="view-toggle"` | `grep -rn "view-toggle\|Grid\|Switch to list" e2e/` and direct reads of `e2e/portfolio.spec.ts` | 2026-12-17 | stable |
| Mobile header layout test | `e2e/portfolio.spec.ts:589-624` verifies single-row header height `< 72px` and zero horizontal overflow at `393x852`, plus non-truncated wordmark and zero overflow at `320x568` | Direct read of `e2e/portfolio.spec.ts:589-624` | 2026-12-17 | stable |
| Design doc references to top-bar `Grid` label | `DESIGN.md:166` (desktop & mobile sequences) and `DESIGN.md:209` (Floating Top Bar anatomy) list `Graph` / `Grid` | Direct read of `DESIGN.md:160-220` | 2026-12-17 | stable |
| Main spec references to top-bar `Grid` label | `openspec/specs/portfolio-controls/spec.md` lines 8, 11, 91, 95, 99 specify `Grid` / `Graph`/`Grid` | Direct read of `openspec/specs/portfolio-controls/spec.md` | 2026-12-17 | stable |

## Unverified assumptions

- **Mobile single-row width fit at `393px` and `360px`**: Changing `Grid` (4 chars) to `Projects` (8 chars) adds roughly `~20–24px` to the top-right nav row at `12px` (`text-xs font-light`). Static calculation indicates it fits on a single row at `393px` (available `361px`, estimated total `~320px`) and likely at `360px` (`328px` available), but real rendered font metrics (including when `Art` is also unlocked) are unverified until checked by Playwright in `e2e/portfolio.spec.ts`. Verification cost: one targeted mobile Playwright run.

## Superseded claims

<!-- None -->

## Links out

- [ControlsOverlay.tsx](../../../src/components/ControlsOverlay.tsx)
- [e2e/portfolio.spec.ts](../../../e2e/portfolio.spec.ts)
- [DESIGN.md](../../../DESIGN.md)
- [portfolio-controls spec](../../specs/portfolio-controls/spec.md)
