> [!NOTE]
> This document specifies **technical system architecture only** (data flow, state bindings, contracts, and target context boundaries).
> All visual, aesthetic, and UI copy/layout details are defined in `design.md`.

## Context

`src/components/ControlsOverlay.tsx` is a purely controlled presentational HUD component that receives `view: 'graph' | 'list'` and `onViewChange: (view: ViewMode) => void` from `src/App.tsx`. The top-right view-mode button (`data-testid="view-toggle"`) currently maps `view === 'graph'` to visible text `'Grid'` and `aria-label="Switch to list view"`. No state schema, URL hash format, `localStorage` key, or parent prop contract changes.

## System Architecture Diagram

```mermaid
flowchart LR
  App["App.tsx (view: 'graph' | 'list')"] -->|"props: view, onViewChange"| Overlay["ControlsOverlay.tsx"]
  Overlay -->|"view === 'graph' -> text 'Projects', aria-label 'Switch to projects view'"| Toggle["button[data-testid='view-toggle']"]
  Toggle -->|"onClick -> onViewChange(next)"| App
```

## Target Context Map

| File (repo-relative) | Target Lines | Change |
| :--- | :--- | :--- |
| `src/components/ControlsOverlay.tsx` | L165-L173 | Update `aria-label` from `'Switch to list view'` to `'Switch to projects view'` (L168) and visible label from `'Grid'` to `'Projects'` (L172) when `view === 'graph'`. |
| `e2e/portfolio.spec.ts` | L171-L175, L1615-L1620 | Update `toHaveText('Grid')` -> `toHaveText('Projects')` (L173) and `toHaveAccessibleName('Switch to list view')` -> `toHaveAccessibleName('Switch to projects view')` (L1619); keep mobile single-row assertions at L589-L624 passing. |
| `DESIGN.md` | L166, L209 | Update documented top-bar navigation sequences from `Graph` / `Grid` to `Graph` / `Projects`. |

## Goals / Non-Goals

**Goals:**
- Update the user-facing label and accessible name of `view-toggle` in `ControlsOverlay.tsx` without altering internal state, prop signatures, or `data-testid` selectors.
- Keep `DESIGN.md` and Playwright E2E assertions synchronized with the new label.

**Non-Goals:**
- Renaming `ViewMode = 'graph' | 'list'`, `ListView.tsx`, or any `localStorage` / URL hash conventions.
- Modifying top-bar CSS spacing or breakpoint rules unless empirical mobile testing at `393px`/`320px` reveals wrapping regressions.

## Technical Decisions

- **Keep internal `ViewMode = 'graph' | 'list'` and `data-testid="view-toggle"` unchanged**: Renaming only the presentation string and `aria-label` isolates the blast radius to a single component (`ControlsOverlay.tsx`) and avoids touching `App.tsx`, `ListView.tsx`, or test selectors across 8+ E2E tests.
- **Align `aria-label` to `'Switch to projects view'` (over keeping `'Switch to list view'`)**: Ensures WCAG 2.5.3 Label in Name compliance (visible text `"Projects"` appears in the accessible name) and maintains exact symmetry with `'Switch to graph view'`.

## Risks / Trade-offs

- [Wider top-bar label (`Projects` vs `Grid`, ~+20–24px) could cause mobile header wrapping at `393px` or horizontal overflow at `320px`] → Mitigated by verifying the existing mobile header layout E2E test (`e2e/portfolio.spec.ts:589-624`) during implementation; if `393px` wraps, tighten mobile nav `gap-x` only as needed.

## Migration & Rollback Plan

- Zero data migration. Rollback is a single-commit revert restoring `'Grid'` and `'Switch to list view'` in `ControlsOverlay.tsx`, `e2e/portfolio.spec.ts`, and `DESIGN.md`.
