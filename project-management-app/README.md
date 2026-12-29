# Project Management App

Vite + React 19 + TypeScript + Tailwind CSS 4. A small project/task manager backed by json-server, with i18n (EN/ES), pagination, and toast notifications.

## Prerequisites
- Node.js 18+
- npm

## Install
```bash
npm install
```

## Run (development)
```bash
npm run dev
```
This starts json-server (port 3001) and Vite (port 5173) together.

- App: http://localhost:5173
- API: http://localhost:3001

**Important:** `npm run dev` runs json-server without `--watch`. Vite is
configured to ignore `db.json` (`vite.config.ts`, `server.watch.ignored`) so
that backend writes do not trigger a full HMR page reload. If you start
json-server with `--watch` yourself, every write to `db.json` can cause Vite
to reload the page and clear React state (e.g. the selected project).

## Build
```bash
npm run build
npm run preview
```

## Test
```bash
npm test
npm run test:ui
npm run test:coverage
```

The default suite mocks the API. An optional integration test runs the real app against json-server on port 3001; it is skipped unless enabled:

```bash
# Windows PowerShell
$env:INTEGRATION=1; npx vitest run tests/App.integration.test.tsx

# macOS / Linux
INTEGRATION=1 npx vitest run tests/App.integration.test.tsx
```

For stable integration runs, start json-server without `--watch` on port 3001 (for example, `npx json-server db.json --port 3001`). The `--watch` mode used by `npm run dev` reloads the database after writes and can reset in-flight connections, which makes the real-API test flaky.

## Quality checks
```bash
npm run typecheck
npm run lint
npm run test:coverage
```

## Seed data
`db.json` contains users, projects, and tasks. Projects belong to a user via `userId`; tasks belong to a project via `projectId`.

## API endpoints (json-server)
- `GET    /users`
- `GET    /users?username=...&password=...`
- `GET    /projects?userId={id}`
- `POST   /projects`
- `PATCH  /projects/:id`
- `DELETE /projects/:id`
- `GET    /tasks?projectId={id}`
- `POST   /tasks`
- `PATCH  /tasks/:id`
- `DELETE /tasks/:id`

## Typecheck / Lint
```bash
npm run typecheck
npm run lint
```
- alice / alice123
- bob / bob123
