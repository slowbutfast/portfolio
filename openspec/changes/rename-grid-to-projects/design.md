> [!NOTE]
> This document specifies **visual, aesthetic, and UI design decisions** for renaming the top-right `Grid` label to `Projects`.
> All technical data flow and target context bindings are in `architecture.md`.

## 1. Visual Theme & Aesthetic Direction

- **Unchanged aesthetic**: Preserves the Swiss-editorial naked-typography top bar defined in `DESIGN.md` — no pills, backgrounds, borders, or icons added to the view toggle.
- **Label clarity**: Replaces the abstract layout word `Grid` with the direct content noun `Projects` when in graph view, while keeping `Graph` when in projects/list view.

---

## 2. Color System & Contrast Tokens

No new color tokens are introduced. `view-toggle` inherits the existing `bareText` utility (`text-[var(--color-muted)]`, hover `text-[var(--color-text)]`) defined in `src/components/ControlsOverlay.tsx:30-32` and `DESIGN.md`.

| Token | Dark Mode | Light Mode | Role |
| :--- | :--- | :--- | :--- |
| `--color-muted` | `#8e8e93` | `#525257` | Default top-bar navigation text (`Projects` / `Graph`) |
| `--color-text` | `#ffffff` | `#0a0a0c` | Hover top-bar navigation text |
| `--color-bg` | `#0a0a0c` | `#f6f6f4` | Top bar progressive scrim backdrop |

---

## 3. Typography Hierarchy

Inherits the existing top-right nav bar container (`font-secondary text-xs font-light`) at `src/components/ControlsOverlay.tsx:147`:

| Level | Font Family | Size | Weight | Intended Usage |
| :--- | :--- | :--- | :--- | :--- |
| Top-bar nav link | `font-secondary` (Helvetica Light) | `12px` (`text-xs`) | `300` (`font-light`) | `Projects` / `Graph` toggle text alongside `About`, `GitHub ↗`, `Sound`, `Dark`/`Light` |

---

## 4. Component Anatomy & States

### Component: Top-Right View Toggle (`button[data-testid="view-toggle"]`)

- **Visual Hierarchy & Placement**: Remains at index 3 on desktop (`About`, `GitHub ↗`, `Projects`/`Graph`, `Sound`, `Dark`/`Light`, `...`) and index 2 on mobile (`About`, `Projects`/`Graph`, `Dark`/`Light`, `...`) inside the right-aligned header group (`ml-auto`).
- **Component States**:
  - **Graph View (Default)**: Displays `Projects`; `aria-label="Switch to projects view"`; `text-[var(--color-muted)]`.
  - **Projects / List View**: Displays `Graph`; `aria-label="Switch to graph view"`; `text-[var(--color-muted)]`.
  - **Hover**: Transitions color smoothly (`transition-colors`) to `text-[var(--color-text)]`.
  - **Focus**: Retains existing keyboard focus ring styling without clipping.

---

## 5. Responsive Layout & Breakpoints

| Viewport | Breakpoint | Layout Pattern | Navigation / Sizing Rules |
| :--- | :--- | :--- | :--- |
| **Mobile** | `< 640px` | Single-row header at `>= 360px` (`393px` verified), graceful wrap at `320px` | `min-h-11` (`44px`) touch target preserved; `Projects` (~+20–24px wider than `Grid`) must not cause header height `>= 72px` at `393px` or horizontal overflow / wordmark truncation at `320px`. |
| **Desktop** | `>= 640px` (`md:` compact height) | Single-row floating header | `md:min-h-0`, `sm:gap-x-4 md:gap-x-6` unchanged. |

---

## 6. Interaction, Motion & Sound

- **Transitions**: Preserves `transition-colors` on hover; zero new motion or audio changes.

---

## 7. Do's and Don'ts

- **DO** keep `Projects` as bare text matching `About`, `Graph`, and `Dark`/`Light` (`className={bareText}`).
- **DO** update `DESIGN.md` lines 166 and 209 from `Graph` / `Grid` to `Graph` / `Projects` so the design doc stays canonical.
- **DON'T** add an icon, badge, pill wrapper, or uppercase transform to `Projects`.
- **DON'T** change `Graph` when switching back from list/projects view.
