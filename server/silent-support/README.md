# Silent Support service (prototype)

Carries messages between the Human Support chat and an operator. **It is not an emergency
service and no police department is connected to it.**

## Run it

From the repository root, in separate terminals:

```bash
node server/silent-support/server.mjs
node server/silent-support/operatorConsole.mjs <token printed by the server>
npm run dev --workspace ./client
```

No extra packages are needed. In the operator console use `/accept`, type to reply, `/end` to finish.

## Settings

| Variable | Where | Meaning |
| --- | --- | --- |
| `VITE_SILENT_SUPPORT_URL` | `client/.env.local` | Service address. Defaults to `http://localhost:8787` in development, empty in production builds. |
| `SUPPORT_OPERATOR_TOKEN` | server | Fixed operator token. A random one is generated if unset. |
| `SUPPORT_ALLOWED_ORIGIN` | server | Web origin allowed besides localhost. |
| `HOST`, `PORT` | server | Defaults to `127.0.0.1:8787`. |

## API for the Police Admin Dashboard

Operator requests need `Authorization: Bearer <token>`. All bodies are JSON.

| Request | Body | Purpose |
| --- | --- | --- |
| `GET /api/operator/conversations` | | All conversations with messages |
| `GET /api/operator/conversations/:id?after=<messageId>` | | One conversation, newer messages only |
| `POST /api/operator/conversations/:id/accept` | `{ "name": "..." }` | Take a waiting conversation |
| `POST /api/operator/conversations/:id/messages` | `{ "text": "..." }` | Reply |
| `POST /api/operator/conversations/:id/end` | | Close |

Poll every few seconds. An operator counts as available for 15 seconds after any operator request.

The app uses:

| Request | Body |
| --- | --- |
| `GET /api/support/availability` | |
| `POST /api/conversations` | |
| `GET /api/conversations/:id?after=<messageId>` | |
| `POST /api/conversations/:id/messages` | `{ "text": "..." }` |
| `POST /api/conversations/:id/end` | |

A conversation is
`{ id, status: "waiting" | "connected" | "ended", operator: { name } | null, createdAt, userLastSeenAt, messages: [{ id, from: "user" | "operator", text, sentAt }] }`.

## Before real use

Conversations are kept in memory (`conversationStore.mjs`) and lost on restart. Real use would
need a database, operator accounts, HTTPS, rate limiting and a data protection review.
