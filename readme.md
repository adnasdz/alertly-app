# Alertly

Alertly is a student project for the Web Application Development course. It shows how a map-based app can warn people about nearby risks and lead them quickly to help.

**It is a prototype, not an emergency service.** Profiles, names, incidents and marker positions are fictional. Human Support is a demonstration with a member of the project team, not a professional. In an emergency call the police on 122.

## Quick start

You need [Node.js](https://nodejs.org/) 24 and Git.

```bash
git clone https://github.com/adnasdz/alertly-app.git
cd alertly-app
npm install
npm run setup
npm run dev
```

- `npm install` installs the website.
- `npm run setup` installs the backend, creates the database and adds the demo data.
- `npm run dev` starts both. Open <http://localhost:5173>. Press Ctrl+C to stop.

The app runs without any configuration file. Only the map images need a key, see below.

### Show the map

1. Get a free key from [CARTO Basemaps](https://carto.com/basemaps/apikey/).
2. Copy `client/.env.example` to `client/.env.local`.
3. Put the key after `VITE_CARTO_BASEMAP_KEY=` and restart `npm run dev`.

### Create an account

There are no ready-made accounts. `npm run setup` adds sample identities such as Lejla Demo. Their numbers are private, as they would be in a real register, so the repository holds only hashes. Ask the team for a number, or create your own identity:

```bash
npm run add-identity -- Your Name
```

The terminal shows the number once. Register in the app with that name and number. Each number works once, and deleting an account frees it.

### Create an admin

Register an account first, then run:

```bash
npm run make-admin -- you@example.com
```

Sign out and sign in again to see the Admin Dashboard. To try Human Support, open the admin's **Human Support** tab in one browser and a normal account in another. Users see a team member as available only while that tab is open.

## After pulling new changes

```bash
npm install
npm run setup
```

This is safe to repeat. Migrations that already ran are skipped, and existing data stays. The backend also runs new migrations when it starts.

## Commands

Run these in the project root.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the backend and the website |
| `npm run setup` | Installs the backend, migrates and seeds the database |
| `npm run migrate` / `npm run seed` | Runs one of those steps |
| `npm run add-identity -- First Last` | Creates a private identity number for registration |
| `npm run make-admin -- email` | Makes a registered account an admin |
| `npm test` | Runs the backend and Safety Chatbot tests |
| `npm run lint` | Checks the website code |
| `npm run build` | Builds the website into `client/dist` |
| `npm start` | Starts the backend, which also serves `client/dist` in production |

## Settings

Copy `.env.example` to `.env` in the project root to change backend settings. The server, migrations and seeds all read this file.

| Variable | Needed? | Purpose |
| --- | --- | --- |
| `PORT` | No | Backend port, 3000 by default. The website follows it. |
| `SESSION_SECRET` | In production | Signs the sign-in cookies |
| `IDENTITY_SECRET` | In production | Encrypts identity card numbers. Do not change it later, or saved numbers cannot be read. |
| `DATABASE_PATH` | No | Database file, `server/src/db/alertly.sqlite` by default |
| `NODE_ENV` | In production | Set to `production` |
| `CHAT_RETENTION_DAYS` | No | Days before finished chats are deleted, 30 by default |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL` | No, but needed for password reset in production | Welcome emails and password reset codes |

Website settings go in `client/.env.local`: the CARTO key, an optional routing server, and `VITE_ALLOW_REAL_LOCATION`. Everything there is visible in the browser.

Never commit `.env` or `.env.local`.

## What the app does

| Page | Contents |
| --- | --- |
| **Map** | Fictional profiles, a demo route with proximity alerts, a walking-route planner, a check-in timer, nearby places to go and optional fictional zones |
| **Alerts** | Alerts from this visit, with a link to each profile |
| **Resources** | Helplines with sources and the date they were last checked, and safety guides |
| **Education** | Safety lessons and a personal checklist |
| **Silent Support** | Safety Chatbot, Human Support chat and Discreet Mode |
| **Settings** | Emergency contact, alerts, sound, appearance, privacy and account deletion |
| **Admin Dashboard** | Profiles, change history, users, activity and support chats |

Without an account, people can open Resources, Education, the Safety Chatbot and the Privacy page.

**Verified registration.** Nobody can register with an invented name. The name and identity card number must match an unused record in the database, so every account and support chat belongs to a verified person. The demo uses fictional identities, and the repository holds only hashes of their numbers. After registration the number is also saved encrypted, and only an administrator can open it in the Users tab. A real version would check an official register instead.

**Password reset.** "Forgot your password?" on the sign-in page sends a 6-digit code by email. It works once, for 15 minutes and at most 5 tries. Changing the password signs the account out on all devices. In development without a Resend key, the code is printed in the server terminal. Resend's test sender only delivers to your own Resend address, so other addresses need a verified domain.

**Proximity alerts.** An alert appears when a profile enters the chosen radius. A profile that stays inside does not repeat it, but leaving and coming back does. The closest profile on the demo route is about 270 m away, so choose 500 m or more to see one.

**Safety Chatbot.** An automated chatbot, not AI. It recognises English danger phrases and answers with prepared safety steps. Every danger reply says to call 122 immediately, or to open Human Support when calling is not possible. Medical emergencies and self-harm start with the ambulance, 124. It runs in the browser, so nothing is sent or stored.

**Discreet Mode.** It replaces the screen with a small game, also after a refresh or when the session has expired. To leave, tap "v1.0" twice. It does not remove browser history or saved chats.

## Project structure

```text
client/                 Website (React and Vite)
  src/App.jsx           Pages and the state they share
  src/features/         One folder per page or feature, with its own hooks
  src/components/       Shared components
  src/styles/           Colours, fonts and shared styles
server/                 Backend (Express and SQLite)
  src/routes/           API routes
  src/services/         Support chat, email and password reset
  src/templates/        Email templates (Handlebars)
  src/db/migrations/    Database structure and demo profiles
  src/db/seed-data/     Demo zones and hashed identities
  public/uploads/       Profile photos
scripts/dev.js          Starts both parts
```

The database is the only source of demo profiles. Do not edit a migration that has already run. Add a new one.

More about styling and routing is in [client/README.md](client/README.md).

## Put it online

The backend serves the website, `/api` and `/uploads` from one address.

1. Use a host that runs Node.js and keeps files between restarts. The database and `server/public/uploads` must survive a redeploy.
2. Set `NODE_ENV=production`, long random values for `SESSION_SECRET` and `IDENTITY_SECRET`, and `DATABASE_PATH`.
3. Set `VITE_CARTO_BASEMAP_KEY` before building.
4. Run `npm install`, `npm run setup`, `npm run build` and `npm start`.
5. Put it behind HTTPS with one reverse proxy. Sign-in does not work over plain HTTP in production.

Run a single backend process. Operator availability and request limits are kept in its memory.

Keep the fictional data and demo labels. A real service would also need professional operators, verified data and a legal privacy review.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| "The server is not responding" | The backend is not running. Start both parts with `npm run dev`. |
| The map is empty | Check the CARTO key in `client/.env.local` and restart. |
| Port 3000 is already in use | Close the other backend, or set another `PORT` in `.env`. |
| "Identity verification failed" | Spell the name exactly as you did in the list from the team or in `npm run add-identity`, or create a new number. |

## Team

- **Adna**: map, demo route, alerts, resources and settings
- **Amra**: database, authentication and admin dashboard
- **Dženana**: Silent Support

## Credits

- Map data: [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
- Map images: [CARTO](https://carto.com/attributions)
- Walking routes: [Valhalla](https://valhalla.github.io/valhalla/)
