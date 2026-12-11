# Alertly

Alertly is a student project for the Web Application Development course. It demonstrates how a map-based application can show nearby demo profiles, issue configurable proximity alerts, and provide quick access to support resources.

The basemap shows Sarajevo. Profile identities, details, and marker locations are fictional. The demo follows a prerecorded route. Alertly is an educational prototype and does not monitor real incidents or contact emergency services automatically.

## Features

| Screen | Features |
| --- | --- |
| **Map** | Interactive Sarajevo map, searchable demo profiles sorted by distance, a radius filter, and a separate profile details card. |
| **Demo route** | Start, pause, resume, and reset the simulation. Show the full route or recenter the map on the current demo position. |
| **Proximity alerts** | The radius changes colour when a demo profile is within range. When alerts are enabled, entering the radius triggers a visual alert and plays a sound if browser audio is available. |
| **Alerts** | View the current session’s alert history, open a profile on the map, or clear the history. |
| **Resources** | Access Sarajevo police and SOS support contact information and navigate to trusted contact settings. |
| **Settings** | Set the alert radius, enable or disable proximity alerts, manage a trusted contact, and switch between Light and Dark themes. |

## Getting Started

### Requirements

- Git
- Node.js 24 and npm
- A CARTO Basemaps API key
- An internet connection to load the map tiles and fonts

### 1. Clone the repository and install dependencies

```bash
git clone https://github.com/adnasdz/alertly-app.git
cd alertly-app
git switch feature/user-map
npm ci
```

If you already have the repository open locally, switch to `feature/user-map`, pull the latest changes, and run `npm ci` from the repository root.

### 2. Configure the map

Create `client/.env.local` and add your key:

```env
VITE_CARTO_BASEMAP_KEY=your_carto_basemap_key
```

Get a key from [CARTO Basemaps](https://carto.com/basemaps/apikey/). Keep `client/.env.local` out of Git. Restart Vite after changing the file.

### 3. Run the application

From the repository root:

```bash
npm run dev --workspace ./client
```

Open the **Local** URL shown in the terminal, usually `http://localhost:5173/`.

### Build and lint

```bash
npm run build --workspace ./client
npm run lint --workspace ./client
```

## Try the Demo

1. Open **Settings**, set the alert radius to **250 m**, and enable **Proximity alerts**.
2. Open **Map**, click **Show Full Route**, then click **Start demo**.
3. Watch the marker follow the route. When a demo profile enters the radius, look for the colour change and the alert banner. Enable media volume if you want to hear the alert sound.
4. Open **Alerts** and click **View on Map** to return to the associated profile.
5. Click **Reset** to rerun the simulation. Use **Clear History** if you also want to remove the previous alert records.
6. Try saving a sample trusted contact and switching themes. Refresh the page to check that your settings are restored.

## How Proximity Alerts Work

On each step of the demo route, Alertly compares the previous and current distances between the demo location and each profile marker. An alert is created when the previous distance was greater than the selected radius and the current distance is less than or equal to it.

A profile that stays within range does not create an alert on every step. Leaving and re-entering the radius can trigger another alert. Search and list filters control which profiles are displayed. Proximity checks use the full demo dataset.

The browser stores the selected theme, radius, alert preference, and trusted contact in `localStorage`. Alert history is kept in memory for the current session and clears on refresh.

## Project Structure

```text
client/
├── public/                   Static assets, including profile avatars
└── src/
    ├── App.jsx               Navigation and shared state
    ├── features/
    │   ├── alerts/           Alert history and sound playback
    │   ├── map/
    │   │   ├── data/         Fictional profiles and prerecorded route
    │   │   ├── MapPage.jsx   Map screen and demo controls
    │   │   ├── MapView.jsx   Leaflet map, markers, radius, and route layers
    │   │   ├── ProfilesPanel.jsx
    │   │   ├── ProfileDetails.jsx
    │   │   ├── useDemoRoute.js
    │   │   ├── proximity.js
    │   │   └── distance.js
    │   ├── resources/       Support resources
    │   ├── safety/          Feeling Unsafe? panel
    │   └── settings/        User preferences and trusted contact form
    └── styles/              Shared map and theme styles
```

## Technologies

- **React and Vite** for the frontend
- **Leaflet and React Leaflet** for the interactive map
- **CARTO and OpenStreetMap** for the basemap
- **OSRM** for the prerecorded route geometry
- **Web Audio API** for the proximity alert sound
- **CSS** for responsive layout and themes

## Team

- **Adna** — user-facing map, demo route, proximity alerts, resources, and settings
- **Amra** — database, authentication, and admin dashboard
- **Dženana** — Silent Support

## Integration Status

The `feature/user-map` branch runs with local demo data. The shared application will connect the map to profiles published through the admin dashboard and connect **Feeling Unsafe?** to **Silent Support**.

## Map Credits

- [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
- [CARTO attribution](https://carto.com/attributions)
- [Project OSRM](https://project-osrm.org/)