# OpenClaw Task Manager — Architektur & Konzept

## Projektübersicht

Eine Next.js 16 Webanwendung mit PostgreSQL-Backend, die als zentrale Steuerungsoberfläche für OpenClaw dient. Nutzer können einmalige und wiederkehrende Aufgaben erstellen, eigene Skills und Abläufe verwalten und diese Aufgaben zuweisen. Die App kommuniziert über das OpenClaw Gateway WebSocket-Protokoll (`ws://127.0.0.1:18789`) direkt mit der laufenden OpenClaw-Instanz.

---

## 1. Technologie-Stack

| Komponente | Technologie | Begründung |
|---|---|---|
| **Framework** | Next.js 16.1 (App Router) | Turbopack (stable), Cache Components, `proxy.ts`, React 19.2 mit View Transitions |
| **Sprache** | TypeScript 5.x | Typsicherheit, OpenClaw ist selbst in TS geschrieben |
| **Datenbank** | PostgreSQL 16 | Robustes RDBMS, JSONB für Skill-Metadaten, pg_cron für DB-seitige Scheduler-Redundanz |
| **ORM** | Drizzle ORM | Typensicher, leichtgewichtig, SQL-nah, performante Queries |
| **Auth** | NextAuth.js v5 (Auth.js) | OAuth + Credentials, Session-Management |
| **Styling** | Tailwind CSS 4 + shadcn/ui | Konsistentes Design-System, schnelle Iteration |
| **State** | Zustand + TanStack Query v5 | Leichtgewichtiger Client-State + Server-State-Caching |
| **Echtzeit** | nativer WebSocket-Client | Direkte Verbindung zum OpenClaw Gateway WS-Protokoll |
| **Validierung** | Zod | Schema-Validierung (OpenClaw nutzt ebenfalls Zod/TypeBox) |
| **Queue** | BullMQ + Redis | Für asynchrone Task-Dispatch und Retry-Logik |
| **Testing** | Vitest + Playwright | Unit- und E2E-Tests |

---

## Kernfeatures

1. **Task-Management** - Einmalige + wiederkehrende Aufgaben
2. **Skill-Editor** - Eigene Fähigkeiten/Abläufe erstellen
3. **Workflow-Builder** - Mehrstufige Abläufe verketten
4. **Echtzeit-Monitoring** - Gateway-Status, Live Logs
5. **WebSocket-Bridge** - Direkte Gateway-Kommunikation

---

## Implementierungs-Roadmap

### Phase 1 — Foundation (Woche 1-2)
- Next.js 16 Projekt aufsetzen mit Turbopack
- PostgreSQL + Drizzle Schema, Migrationen
- Auth (NextAuth.js v5)
- Gateway-Client (WebSocket-Verbindung)
- Basis-UI mit shadcn/ui + Dashboard-Layout

### Phase 2 — Task-Management (Woche 3-4)
- Task CRUD (API Routes + Server Actions)
- Cron-Builder UI-Komponente
- Task-Liste mit Filterung/Sortierung
- Einmalige Task-Ausführung via Gateway
- Wiederkehrende Tasks mit Cron-Sync

### Phase 3 — Skill-System (Woche 5-6)
- Skill-Editor mit Code-Editor (Monaco/CodeMirror)
- Prompt-Template-Engine mit Platzhaltern
- Input-Schema-Builder (Formular-Designer)
- Skill-Test-Runner (Live-Vorschau)
- Skill-Templates / Vorlagen-Katalog

### Phase 4 — Workflows & Monitoring (Woche 7-8)
- Workflow-Builder (Drag&Drop Verkettung)
- Echtzeit-Monitoring Dashboard
- Live Execution Logs (WebSocket-Streaming)
- Kosten-Tracking & Statistiken
- Audit-Log & Execution-History

### Phase 5 — Polish & Hardening (Woche 9-10)
- E2E-Tests (Playwright)
- Performance-Optimierung (Cache Components)
- Security-Review (Prompt Injection, Rate Limiting)
- Docker-Deployment Pipeline
- Dokumentation
