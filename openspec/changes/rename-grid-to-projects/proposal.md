## Why

In the top-right header menu bar, the view-mode toggle currently reads `Grid` when the visitor is on the interactive graph canvas. `Grid` describes a layout mechanism rather than its content, making it less obvious to first-time visitors that clicking it opens the browsable list of projects; renaming the label to `Projects` communicates the destination immediately.

## What Changes

- Rename the visible text of the top-right `view-toggle` button in `ControlsOverlay` from `Grid` to `Projects` when `view === 'graph'` (retaining `Graph` when `view === 'list'`).
- Update the button's `aria-label` when `view === 'graph'` from `'Switch to list view'` to `'Switch to projects view'` so the accessible name aligns with the visible `Projects` label (WCAG 2.5.3 Label in Name) and mirrors `'Switch to graph view'`.
- Update `DESIGN.md` top-right navigation references from `Graph` / `Grid` to `Graph` / `Projects`.
- Update Playwright E2E assertions in `e2e/portfolio.spec.ts` to expect `Projects` text and `'Switch to projects view'` accessible name, and verify mobile header single-row fit at `393px` and non-clipping wrap at `320px`.

## Capabilities

### New Capabilities
<!-- None -->

### Modified Capabilities
- `portfolio-controls`: Update `Graph and list view toggle` and `Top-right header navigation sequence and theme toggle` so the top-right `view-toggle` exposes `Projects` (visible label) and `'Switch to projects view'` (`aria-label`) when in graph view, while keeping `Graph` / `'Switch to graph view'` when in list view.

## Impact

- `src/components/ControlsOverlay.tsx` (`view-toggle` visible label and `aria-label`)
- `e2e/portfolio.spec.ts` (top-bar text and accessible-name assertions; mobile header layout regression check)
- `DESIGN.md` (Floating Top Bar and Human Identity & Discoverability navigation listings)
- No internal state renames (`ViewMode = 'graph' | 'list'`, `ListView.tsx`, `data-testid="view-toggle"`), no new dependencies, and no breaking API changes.
