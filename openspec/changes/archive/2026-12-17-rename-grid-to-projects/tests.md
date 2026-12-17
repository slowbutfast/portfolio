## Automated Tests

- `npm run typecheck`: Verifies TypeScript compilation across `src/` and `e2e/` with zero errors.
- `npx playwright test e2e/portfolio.spec.ts -g "loads on desktop and mobile with zero console errors|controls expose clean accessible names and fluid pills|mobile header is a single row at 393 and wraps without clipping at 320" --workers=1`: Verifies on both desktop and mobile projects that:
  - `view-toggle` displays visible text `Projects` in graph view and switches to `Graph` in list/projects view (and back to `Projects` on return).
  - `view-toggle` exposes accessible name `Switch to projects view` in graph view and `Switch to graph view` in list/projects view (WCAG 2.5.3 Label in Name).
  - Mobile header stays on a single row (`< 72px` tall, zero horizontal overflow) at `393x852` and wraps cleanly without clipping or wordmark truncation at `320x568`.
- `npx playwright test e2e/portfolio.spec.ts -g "accessibility: graph view|accessibility: list view" --workers=1`: Verifies zero WCAG A/AA axe violations in both graph and projects views.

## Manual Verification

- **Top-Right Header Copy & Toggle Parity**:
  - **WHEN** loading the portfolio at `/` on desktop (`>= 640px`) and mobile (`393px` and `320px`)
  - **THEN** the top-right bar displays `Projects` where `Grid` previously appeared, clicking it opens the projects view and changes the label to `Graph`, clicking `Graph` returns to the canvas and restores `Projects`, and the mobile bar remains single-row at `393px` with no overlap against `Gregory Lazatin`.
