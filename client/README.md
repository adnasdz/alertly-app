# Alertly client (React + Vite)

Silent Support page. No UI library, no CSS framework: plain CSS with **CSS Modules**.

## Styling: three layers

| Layer | Where | What goes there |
|---|---|---|
| **Tokens** | `src/styles/tokens.css` | Every colour, font and radius. **Change the brand here, nowhere else.** |
| **Base** | `src/styles/base.css` | Reset, body, focus ring, `.sr-only`, reduced-motion. No component styles. |
| **Components** | `Component.module.css` next to each component | Styles for that one component only. Class names are scoped automatically, so they can never clash. |

Rules of thumb:
- Components read `var(--token)`; they never hard-code a colour.
- One `.module.css` per component, imported as `import styles from "./X.module.css"`.
- Breakpoints are literals (`800px`, `640px`) because CSS variables don't work inside `@media`.
- Comments in CSS are `/* like this */`. `//` is **not** valid CSS.

### Palette (see `tokens.css`)
Fonts: **Outfit** (logo, headings 600/700/800) and **Source Sans 3** (everything else 400-700).

| Token | Value | Use |
|---|---|---|
| `--bg` | `#000000` | page background |
| `--surface` | `#0D1424` | cards, forms |
| `--text` / `--text-2` | `#F5F4FA` / `#B9C1D0` | primary / secondary text |
| `--border` | `#30394A` | borders |
| `--accent` / `--accent-hover` | `#A4264C` / `#A8426E` | Feeling Unsafe? + emergency actions |
| `--mint` | `#8DDBC4` | active navigation, selected items |
| `--blue` | `#82AFFF` | focus, links, demo controls |
| `--capsule-header` | `#000000E7` | capsule header |
| `--demo-panel` | `#0000009B` | Demo Profiles panel (not on this page yet) |
| `--nav-capsule` / `--nav-active` | `#151F33` / `#293D61` | navigation capsule / active item |

## Structure

```
src/
  main.jsx, App.jsx
  styles/                 tokens.css, base.css
  components/
    ui/                   Button, ButtonRow, Card, Eyebrow, Icon, StatusMessage, TextField
    layout/               SiteHeader, SkipLink
  features/silent-support/
    SilentSupportPage.jsx           page layout
    SosBanner.jsx                   "Feeling Unsafe?" + Call Police
    EmergencyContactCard.jsx        state machine: view | form | confirm
      EmptyContact / ContactSummary / ContactForm / DeleteConfirm
    ShareLocationCard.jsx           geolocation, copy, share
    SupportResourcesSection.jsx     filter + list
      ResourceItem.jsx
    CallPoliceFab.jsx               floating call button (phones)
    resourcesData.js                the helplines and guides (edit content here)
    constants.js                    POLICE_NUMBER
    contact.js, useSavedContact.js  validation, formatting, localStorage
```

## Before launch
- Confirm the numbers are current: 122 (Police), 1265 (FBiH), 1264 (Republika Srpska), 033 222 000 (Sarajevo Canton).
- Police number lives in `constants.js`; helplines and guides live in `resourcesData.js`.
