## 1. Test Scaffolding (TDD)

- [x] 1.1 Update `e2e/portfolio.spec.ts` line 173 (`toHaveText('Grid')` -> `toHaveText('Projects')`) and line 1619 (`toHaveAccessibleName('Switch to list view')` -> `toHaveAccessibleName('Switch to projects view')`), plus verify toggle round-trip back to `'Graph'` / `'Switch to graph view'` and back to `'Projects'`. Run `npx playwright test e2e/portfolio.spec.ts --project=desktop -g "loads on desktop and mobile with zero console errors|controls expose clean accessible names and fluid pills" --workers=1` to confirm tests fail before implementation.

## 2. Core Implementation & Docs

- [x] 2.1 Update `src/components/ControlsOverlay.tsx` lines 165–173: change `aria-label` in graph view from `'Switch to list view'` to `'Switch to projects view'` (line 168) and visible button text in graph view from `'Grid'` to `'Projects'` (line 172).
- [x] 2.2 Update `DESIGN.md` lines 166 and 209 to replace `Graph` / `Grid` with `Graph` / `Projects` in the top-right navigation documentation.

## 3. Verification & Empirical Audit

- [x] 3.1 Run `npm run typecheck`, `npm run test:unit`, and `npx playwright test e2e/portfolio.spec.ts -g "loads on desktop and mobile with zero console errors|controls expose clean accessible names and fluid pills|mobile header is a single row at 393 and wraps without clipping at 320|accessibility: graph view|accessibility: list view" --workers=1` across desktop and mobile, confirming all checks pass and verifying the mobile `393px` single-row assumption from `research.md`.
- [x] 3.2 Populate `verification.md` with the Requirement Adherence Audit Matrix, resolved mobile-width assumption, and verbatim execution logs.
