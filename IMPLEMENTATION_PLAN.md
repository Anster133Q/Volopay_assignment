# RenewalRadar — Implementation Plan

## Status: Phases 1–3 Complete. Phase 4 (Database + Local Run) in progress.

---

## Stack
- **Frontend:** React 19 + TypeScript + Vite (port 5173)
- **Backend + MCP:** Node.js 24 + Express + TypeScript (port 3001)
- **Database:** PostgreSQL + Prisma ORM (Neon.tech or Render)
- **MCP Transport:** Streamable HTTP (`@modelcontextprotocol/sdk` v1.x)
- **Validation:** Zod
- **Deployment:** Render.com (render.yaml Blueprint)

---

## Architecture

```
User → Claude → MCP POST /mcp → Express Server → Prisma → PostgreSQL
                                       ↕
                              REST API /api/*
                                       ↕
                              React Dashboard (Vite SPA)
```

---

## Project Structure (implemented)

```
Volopay/
├── frontend/              ✅ React + Vite app
│   └── src/
│       ├── pages/         ✅ Dashboard, Subscriptions, Upcoming, McpSetup
│       ├── components/    ✅ Sidebar, SubscriptionForm, Badges, Toast
│       ├── api/           ✅ Typed API client
│       └── types/         ✅ TypeScript interfaces
├── server/                ✅ Express + MCP
│   └── src/
│       ├── mcp/server.ts  ✅ 7 MCP tools implemented
│       ├── routes/        ✅ REST API routes
│       ├── services/      ✅ Shared business logic
│       └── validators/    ✅ Zod schemas
├── prisma/
│   ├── schema.prisma      ✅ Database schema
│   ├── seed.ts            ✅ Demo data seeder
│   └── migrations/        ✅ Initial migration SQL
├── docs/                  ✅ MCP_SETUP, DEMO_SCRIPT, BUSINESS_MODEL
├── render.yaml            ✅ Render.com deployment config
├── README.md              ✅
└── .env.example           ✅
```

---

## Phase 1 — Foundation ✅ DONE
- Directory structure created
- Prisma schema defined
- Zod validators written

## Phase 2 — Backend ✅ DONE
- Express server with CORS
- REST API: GET/POST/PATCH/DELETE subscriptions
- Business logic: spend calc, dashboard stats, upcoming renewals
- MCP server: 7 tools with Streamable HTTP

## Phase 3 — Frontend ✅ DONE
- Dashboard with 4 stat cards
- All subscriptions with search + filters + sort
- Upcoming renewals with urgency color-coding
- MCP Setup guide page
- Create/Edit modal with full validation
- Delete with confirmation
- Toast notifications
- Dark B2B SaaS design system

## Phase 4 — Database + Local Run ⏳ IN PROGRESS
- Need: PostgreSQL connection string (Neon.tech recommended)
- Run migrations, seed demo data
- Start server + frontend

## Phase 5 — Deployment ⏳ NEXT
- Push to GitHub
- Deploy via render.yaml Blueprint
- Run production migrations + seed

## Phase 6 — End-to-End Verification ⏳ NEXT
- Connect Claude to deployed MCP
- Test all 7 tools
- Verify persistence and dashboard display
