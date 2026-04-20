# DevOps Monitor

A full-stack monitoring dashboard built with **Angular 17** (frontend) + **Node.js / Express** (API server), fully written in **TypeScript**.

Covers: Logs · Health Checks · Error Reporting · Backup Jobs

---

## Tech Stack

| Layer    | Technology                              |
|----------|-----------------------------------------|
| Frontend | Angular 17 (standalone components)     |
| Backend  | Node.js + Express                       |
| Language | TypeScript (both sides)                 |
| Styling  | Pure CSS with CSS variables             |
| HTTP     | Angular HttpClient + Express REST API   |

---

## Quick Start

### Prerequisites
- **Node.js** v18+ — https://nodejs.org
- **npm** v9+
- **Angular CLI** v17+ — `npm install -g @angular/cli`

### 1 — Install dependencies

```bash
# From the project root
npm run install:all
```

### 2 — Start both servers

```bash
npm run dev
```

This runs **concurrently**:
- API Server → http://localhost:3000/api
- Angular Dev → http://localhost:4200

---

## Open in VS Code

### Option A — Script (Mac/Linux)
```bash
chmod +x open-in-vscode.sh
./open-in-vscode.sh
```

### Option B — Direct
```bash
code devops-monitor.code-workspace
```

### Option C — Manual
Open VS Code → File → Open Workspace from File → select `devops-monitor.code-workspace`

The workspace opens **3 folders** in the Explorer:
- `🖥️ Root` — monorepo root + scripts
- `🅰️ Frontend (Angular)` — Angular app
- `⚙️ Server (Node.js API)` — Express API

---

## Project Structure

```
devops-monitor/
├── package.json                  ← root scripts (concurrently)
├── devops-monitor.code-workspace ← VS Code multi-root workspace
├── open-in-vscode.sh             ← launcher script
│
├── server/
│   ├── src/
│   │   ├── index.ts              ← Express entry point
│   │   ├── models/types.ts       ← Shared TypeScript types
│   │   ├── middleware/
│   │   │   └── cors.middleware.ts
│   │   ├── routes/
│   │   │   ├── logs.route.ts     ← GET /api/logs
│   │   │   ├── health.route.ts   ← GET /api/health, /api/health/metrics
│   │   │   ├── errors.route.ts   ← GET /api/errors, PATCH /:id/resolve
│   │   │   └── backup.route.ts   ← GET /api/backups, POST /:id/trigger
│   │   └── services/
│   │       └── mockData.service.ts
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── angular.json
    ├── proxy.conf.json           ← Proxies /api → localhost:3000
    ├── tsconfig.json
    ├── package.json
    └── src/
        ├── main.ts
        ├── index.html
        ├── styles.css            ← Global design tokens + utilities
        ├── environments/
        │   └── environment.ts
        └── app/
            ├── app.component.*   ← Shell + sidebar nav
            ├── app.config.ts     ← providers (router, http, animations)
            ├── app.routes.ts     ← Lazy-loaded routes
            ├── models/
            │   └── monitor.models.ts
            ├── services/
            │   ├── api.service.ts
            │   └── monitor.service.ts
            └── components/
                ├── dashboard/    ← Overview with KPIs + metrics
                ├── logs/         ← Filterable log stream
                ├── health/       ← Live service health (auto-refresh 10s)
                ├── errors/       ← Error triage + resolve toggle
                └── backup/       ← Backup job status + manual trigger
```

---

## API Endpoints

| Method | Endpoint                    | Description                      |
|--------|-----------------------------|----------------------------------|
| GET    | /api                        | API info + status                |
| GET    | /api/logs                   | Fetch 60 log entries             |
| GET    | /api/logs/stream            | SSE live log stream              |
| GET    | /api/health                 | All service health checks        |
| GET    | /api/health/metrics         | System metrics history           |
| GET    | /api/errors                 | All error reports                |
| PATCH  | /api/errors/:id/resolve     | Toggle resolved status           |
| GET    | /api/backups                | All backup jobs                  |
| POST   | /api/backups/:id/trigger    | Manually trigger a backup        |

---

## Pages

| Route        | Description                                           |
|--------------|-------------------------------------------------------|
| /dashboard   | System overview: KPIs, service status, recent logs   |
| /health      | Service health cards, uptime bars, auto-refresh      |
| /logs        | Log stream with level/service/text filtering         |
| /errors      | Error reports sorted by severity, stack trace viewer |
| /backup      | Backup job table, trigger button, concept info       |

---

## Monitoring Concepts Covered

### Logs
- Structured log entries with level, service, message, metadata
- Filter by level (INFO / WARN / ERROR / DEBUG), service, free text
- SSE stream endpoint for real-time log ingestion

### Health Checks
- Per-service status: healthy / degraded / down
- Response time + uptime percentage per service
- Auto-polling every 10 seconds via RxJS `interval`

### Error Reporting
- Severity tiers: low → medium → high → critical
- Occurrence counting, timestamp, optional stack trace
- Toggle resolve / reopen with PATCH API

### Backup Concepts
- Job status tracking: pending → running → success/failed
- Size, duration, retention policy, next scheduled run
- Manual trigger via POST endpoint
- 3-2-1 rule, retention policy, alerting info cards

---

## Scripts

| Command                 | Description                          |
|-------------------------|--------------------------------------|
| `npm run install:all`   | Install all dependencies             |
| `npm run dev`           | Start frontend + server concurrently |
| `npm run server`        | Server only (port 3000)              |
| `npm run frontend`      | Angular only (port 4200)             |
| `npm run build`         | Production build (both)              |
