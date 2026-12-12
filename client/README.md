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

## Walking-route planner

Open Map, then **Find a Route**. Choose a start and destination by searching local
Sarajevo landmarks or picking points on the map, then select **Find Route**. The routing
request sends the two manually selected points as JSON to Valhalla. Alertly keeps them
in memory until the planner closes or the user leaves Map.

By default, the planner uses the [FOSSGIS public Valhalla demo](https://valhalla.github.io/valhalla/)
for low-volume, user-initiated requests. For a dedicated instance, add the following to
`client/.env.local` and restart Vite. The instance must cover Sarajevo, support pedestrian
routing, and allow your app's origin to POST JSON with the `X-Client-Id` header.

```dotenv
VITE_VALHALLA_URL=https://your-valhalla.example
VITE_VALHALLA_CLIENT_ID=your-app.example
```

Use the base URL without `/route`. Both values are public frontend configuration.
Keep private credentials on a service you control. For end-user use of the public demo, follow the [maintainers'
fair-use and identification guidance](https://github.com/valhalla/valhalla#demo-server).

Alertly requests [pedestrian route geometry and polygon exclusions](https://github.com/valhalla/valhalla/blob/master/docs/docs/api/route/api-reference.md)
and checks the returned geometry against all 20 simulated circles. Circles containing
either endpoint remain part of evaluation but are omitted from the exclusion request.
If the constrained request yields no fully avoiding path or the provider rejects the
polygon count or perimeter, Alertly checks the ordinary route and any alternatives
Valhalla returns. When all available options intersect a simulated area, the fallback
touches the fewest areas, with walking duration breaking ties.
