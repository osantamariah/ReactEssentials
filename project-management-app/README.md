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
Start the API and the dev server in two terminals:

```bash
# Terminal 1 - API (json-server)
npm run server

# Terminal 2 - Vite dev server
npm run dev
```

- App: http://localhost:5173
- API: http://localhost:3001

## Build
```bash
npm run build
npm run preview
```

## Typecheck / Lint
```bash
npm run typecheck
npm run lint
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

## Demo users
- alice / alice123
- bob / bob123
