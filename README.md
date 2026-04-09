## FlowState – PWA productivity & task management

FlowState is a modern offline‑first productivity app built with React, TypeScript, Vite, TailwindCSS, and shadcn/ui.  
Users can create tasks, organize them into projects, track progress, view analytics, and install the app as a PWA.

### Tech stack

- **Frontend**: React 18, TypeScript, Vite, React Router, TailwindCSS, shadcn/ui, Recharts  
- **State & data**: @tanstack/react-query, custom GraphQL client  
- **Backend**: Node.js, Express, Apollo Server, in‑memory models for `User`, `Project`, `Task`, `UserStats`  
- **PWA**: `vite-plugin-pwa` with Workbox (injectManifest), offline caching, background sync, push notifications  
- **Serverless**: Functions for push notifications, analytics processing, and scheduled task reminders  
- **Testing**: Vitest + React Testing Library, Playwright for E2E

### Running locally

```sh
cd aura-app-main
npm install

# start frontend (Vite) and backend (Apollo/Express) together
npm run dev
```

The frontend runs on `http://localhost:8080` and the GraphQL API on `http://localhost:4000/graphql` by default.

### GraphQL API

- **Queries**
  - `getProjects` – all projects with their tasks
  - `getTasks(projectId?, status?)` – tasks filtered by project and/or status
  - `getUserStats` – aggregated productivity metrics for the current user
- **Mutations**
  - `createProject`, `deleteProject`
  - `createTask`, `updateTask`, `deleteTask`, `toggleTaskComplete`
  - `login`, `register` for email/JWT authentication

Set `JWT_SECRET` in your environment for token signing.

### Serverless functions

Located under `serverless/` and designed for Vercel/Netlify‑style deployments:

- `sendNotification.ts` – sends Web Push notifications using VAPID keys
- `processAnalytics.ts` – processes analytics batches and logs them
- `taskReminder.ts` – finds tasks due in the next 24h and logs them (ready for scheduled triggers)

Required env variables for push:

- `WEB_PUSH_EMAIL`
- `WEB_PUSH_PUBLIC_KEY`
- `WEB_PUSH_PRIVATE_KEY`

### PWA & offline

- Service worker (`src/sw.ts`) with:
  - precaching via Workbox
  - runtime caching for HTML shell, static assets, and `/graphql`
  - background sync hook (`sync-tasks` tag) and push handlers
- `vite.config.ts` is configured with `VitePWA` (injectManifest) and a manifest for FlowState.
- The Settings page exposes install and notification controls.

### Testing

#### Unit & component (Vitest + RTL)

```sh
npm test          # single run
npm run test:watch
```

Core tests live under `src/test/`, including basic task‑creation flow coverage.

#### E2E (Playwright)

```sh
npm run test:e2e
```

E2E specs live under `tests/e2e/`, including an offline‑behaviour test to ensure the dashboard loads from cache when offline after an initial visit.

### Deployment

- **Frontend**: deploy the Vite app to Vercel.
  - Build command: `npm run build`
  - Output directory: `aura-app-main/dist`
  - Ensure environment variables for GraphQL endpoint and Web Push keys are configured.
- **Backend**: deploy `backend/server.ts` as a Node server or convert to a Vercel function that mounts Apollo/Express.
- **Serverless**: map files in `serverless/` to Vercel/Netlify function routes as needed.

For production, set at minimum:

- `JWT_SECRET`
- `VITE_GRAPHQL_ENDPOINT`
- `WEB_PUSH_EMAIL`
- `WEB_PUSH_PUBLIC_KEY`
- `WEB_PUSH_PRIVATE_KEY`
