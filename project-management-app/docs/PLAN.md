# Project Management App — Implementation Plan

## Status
- Stack: Vite + React 19 + TypeScript + Tailwind CSS 4.3 + json-server 0.17.4
- Language: TypeScript
- Backend: json-server (stable 0.17.4) with db.json seed data
- Entry: src/index.css uses Tailwind v4 `@import "tailwindcss"`; src/vite-env.d.ts for Vite client types

## Goals (from docs/requirements.txt)
- Sidebar: list of projects, "Add projects" button, new projects appear in sidebar
- Project Detail: show title, description, due date + tasks; edit fields inline; delete project; "no project selected" empty state
- Add Project form: Cancel/Save (top right), Title, Description, Due Date
- Tasks: add task, edit/delete each task, empty-task message
- Login (proposed): username/password so users see only their own data
- Styling: Tailwind stone palette (classes listed in requirements)
- json-server optional backend with seed data

## Key decisions

### 1. Tailwind v4 migration
Replace `@tailwind base/components/utilities` with `@import "tailwindcss"`; drop `tailwind.config.js`/`postcss.config.js` (or convert config to `@theme` in CSS). Tailwind v4 classes are compatible with the stone palette listed.

### 2. TypeScript
Convert `.jsx` → `.tsx`, add `@types/react` ^19 / `@types/react-dom` ^19, enable `noEmit` + strict in `tsconfig.json`. Matches user preference for hooks + TypeScript.

### 3. Empty state
`EmptyState.tsx` is a **reusable** component driven by props (`icon`, `title`, `message`, optional `action` button). Used for both "No project selected" and "This project does not have any tasks yet." Avoids duplicating empty-state markup in every component.

### 4. Loading & error state
Hooks (`useProjects`, `useTasks`, `useAuth`) expose `{ data, loading, error }`. Even with local state, a small loading flag helps UX; with json-server it is required. Errors surface via a small inline message, not modals.

### 5. Backend / seed data (json-server)
Seed `db.json` with three collections:
- `users`: `{ id, username, password }` (plain text — acceptable for this exercise; no tokens)
- `projects`: `{ id, userId, title, description, dueDate }`
- `tasks`: `{ id, projectId, text, done }`

Relation: **one-to-many** via `userId` on project and `projectId` on task. A many-to-many users↔projects is unnecessary here; a project belongs to one user. If sharing is ever needed, add a `projectMembers` join table later.

### 6. State management
React `useState`/`useReducer` + `useRef` where DOM access is needed. No `forwardRef`/`useImperativeHandle` and no portals — user's observation is accurate; neither is needed for this scope (modals handled with conditional rendering + fixed overlay).

### 7. Step-by-step
Implement incrementally so user can review each stage.

## Component structure (actual)
```
src/
  components/
    EmptyState.tsx
    Footer.tsx
    Header.tsx
    LanguageSwitcher.tsx
    LoginForm.tsx
    Pagination.tsx
    ProjectDetail.tsx
    ProjectForm.tsx
    ProjectTask.tsx
    Sidebar.tsx
  hooks/
    useAuth.ts
    useProjects.ts
    useTasks.ts
  http/
    http.ts
  i18n/
    en.json
    es.json
    index.ts
  models/
    Project.ts
    Task.ts
    User.ts
  services/
    authService.ts
    projectService.ts
    taskService.ts
  App.tsx
  main.tsx
  vite-env.d.ts
tests/
  components/
  hooks/
  services/
  setup.ts
```

## Implementation order
1. Fix Tailwind v4 CSS entry + remove v3 PostCSS config; verify dev/build.
2. Add TypeScript (`tsconfig.json`), rename files to `.tsx`, install `@types/react` ^19 / `@types/react-dom` ^19.
3. Add `json-server` + `db.json` seed data; verify server runs.
4. Set up `i18next` + `react-i18next` with `en`/`es` resources and `localStorage` persistence.
5. Create hooks (`useProjects`, `useTasks`, `useAuth`) wired to API; integrate `react-toastify` for success/error notifications.
6. Scaffold `App.tsx` layout (Header + sidebar + detail + Footer) with stone palette.
7. Implement `EmptyState` + `Sidebar` + `ProjectList` (with `Pagination`).
8. Implement `ProjectForm` (create project) + `ProjectDetail` (edit/delete project).
9. Implement `ProjectTask` (add/edit/delete tasks, empty message, `Pagination`).
10. `LoginForm` (required) + per-user filtering; after login show sidebar with no project selected.
11. `Pagination` component (reusable pager) — refine/extract if not already done.
13. Add unit tests under `tests/` (services, hooks, components) with Vitest + RTL.

## Pagination (decided)
Both project list (sidebar) and task list use **client-side pagination, 10 items per page**, plus a scrollable container (`max-h` with `overflow-y-auto`) so the sidebar never grows the page vertically. Virtual scrolling (e.g. `react-window`) is deferred — pagination is simpler and sufficient at this scale; revisit if lists exceed ~1000 items.

## Internationalization (i18n)
- Lib: `i18next` + `react-i18next` (standard, lightweight, supports pluralization/interpolation).
- Translation files: `src/i18n/en.json`, `src/i18n/es.json`; init in `src/i18n/index.ts`.
- Persist selected language in `localStorage`; default to browser language, fallback `en`.
- Switcher: `LanguageSwitcher` component placed in **Header** (top-right), next to logged-in user info + logout.
- **Header**: shows logged-in username + logout action (top of app).
- **Footer**: simple, elegant footer (bottom of app).

## Testing (planned)
- Framework: Vitest + React Testing Library + jsdom (Vite-native, fast).
- Location: separate `tests/` folder mirroring `src/` (tests/components, tests/hooks, tests/services). Keeps src clean.
- Coverage targets: services (http/handleResponse, authService, projectService, taskService), hooks (useAuth, useProjects, useTasks), key components (LoginForm, Sidebar, ProjectForm, ProjectTask, Pagination, LanguageSwitcher).
- Mocking: mock `fetch` via `vi.fn()` / `msw` (optional) for service tests; mock services in hook tests.
- Scripts: `test` (vitest), `test:ui` (vitest --ui), `test:coverage`.
- Setup: `tests/setup.ts` (jest-dom matchers), configured in `vite.config.ts` test block.
No routes needed for this scope. View switching is state-based (selected project id in `App` state), matching the user's "components will suffice" preference. React Router can be added later if URL sharing/deep-linking to a project is desired.

## Additional design considerations
- **Confirm delete** dialog for project/task deletion (reuse `EmptyState`-style modal or simple confirm).
- **Inline edit** for project fields and tasks (no separate edit form).
- **Date picker** for due date (`<input type="date">`).
- **Form validation** (required title) with inline error text.
- **Responsive layout** (sidebar collapses on small screens — optional).
- **Accessibility** (keyboard focus, `aria` labels on buttons).
- **Optimistic updates** when backed by json-server; rollback on error.

## Notes on user's observations
- Empty state: reusable component is the better approach (see §3).
- `isLoading`/`error`: included in hook state (see §4).
- Seeds: users/projects/tasks with `userId` FK (see §5).
- Portals/`forwardRef`: not needed; user's observation stands (see §6).
- Initial observations (component split, styling classes, no backend initially) are accurate and reflected above.

## Verification (latest)
- `npm run typecheck`: pass
- `npx tsc -p tests --noEmit`: pass
- `npm run lint`: pass
- `npm run build`: pass
- Mocked suite: 82 tests passed, 3 skipped
- Integration suite: 3 tests passed with json-server running without --watch
- Coverage: not rerun in this pass; last recorded 99.19% statements, 92.42% branches, 98.76% functions, 100% lines

## Known issue: json-server writes + Vite HMR
Vite's dev server watches the project directory, including `db.json`. When
json-server writes to `db.json` (e.g. creating a task), Vite detects the file
change and triggers a full HMR page reload, which clears React state such as
the selected project id (`selectedId` -> `null`). The user then sees
`EmptyState` instead of the previously selected project.

Fixes applied:
- `package.json`: `server` script runs `json-server db.json --port 3001`
  **without** `--watch`.
- `vite.config.ts`: `server.watch.ignored: ['**/db.json']` so Vite does not
  reload on backend database writes.
- README.md documents this behavior.

Do not re-add `--watch` to json-server when running `npm run dev`.


