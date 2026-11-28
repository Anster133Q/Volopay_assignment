# RenewalRadar

> **Vendor & Subscription Renewal Management** — Never miss a renewal deadline again.

RenewalRadar is a focused B2B SaaS MVP that helps startups and small businesses track, manage, and act on SaaS subscriptions and vendor contracts. Claude can create records via MCP; a team can review and edit them in the live dashboard.

---

## 🏗️ Architecture

```
User (Claude)
  │ Natural-language request
  ▼
Claude (user's own plan — NO AI inside this app)
  │ MCP tool call (Streamable HTTP)
  ▼
RenewalRadar Server (Express + TypeScript)
  ├── /mcp  — MCP endpoint
  └── /api  — REST API
         │ Prisma ORM
         ▼
   PostgreSQL database
         │
         ▼
React Dashboard (Vite SPA)
  └── Human views, edits, and manages records
```

---

## 🚀 Live URLs

| Service | URL |
|---|---|
| **Web App** | `https://renewalradar.onrender.com` |
| **MCP Endpoint** | `https://renewalradar-server.onrender.com/mcp` |

**Demo access:** No login required. Shared demo workspace.  
Demo records are labelled with a purple "Demo" badge.

---

## ✨ Features

- **Dashboard** — Summary cards, upcoming renewals, spend overview
- **Subscription table** — Search, filter by status/cycle, sort by date/amount
- **Create / Edit / Delete** — Full CRUD with validation and confirmation
- **Upcoming Renewals** — Urgency colour-coding, reminder-window indicators
- **Spend calculations** — Monthly-equivalent across billing cycles
- **Claude MCP integration** — 7 tools for natural-language subscription management
- **No AI inside** — Zero AI API calls; Claude runs on your own account

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + TypeScript + Vite |
| Styling | Vanilla CSS (design system in `index.css`) |
| Backend | Node.js 24 + Express + TypeScript |
| Database | PostgreSQL + Prisma ORM |
| MCP | `@modelcontextprotocol/sdk` — Streamable HTTP transport |
| Validation | Zod |
| Hosting | Render.com |

---

## 🏃 Local Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 14+ (or use a cloud DB like Render/Supabase/Neon)

### 1. Clone & install
```bash
git clone <repo-url>
cd Volopay

# Install server deps
cd server && npm install && cd ..
```

### 2. Configure environment
```bash
cp .env.example server/.env
# Edit server/.env — set DATABASE_URL to your PostgreSQL connection string
```

### 3. Set up the database
```bash
cd server
npx prisma migrate dev --name init --schema=../prisma/schema.prisma
npx prisma generate --schema=../prisma/schema.prisma
# Seed demo data (optional)
npx ts-node ../prisma/seed.ts
```

### 4. Start the server
```bash
cd server
npm run dev
# Server: http://localhost:3001
# MCP:    http://localhost:3001/mcp
# API:    http://localhost:3001/api
```

### 5. Start the frontend
```bash
cd frontend
npm install
npm run dev
# App: http://localhost:5173
```

---

## 🔌 MCP Connection (Claude)

1. Go to [claude.ai](https://claude.ai) → Settings → Integrations
2. Click **Add Integration**:
   - Name: `RenewalRadar`
   - URL: `https://renewalradar-server.onrender.com/mcp`
3. Save and open a new conversation
4. Try: *"Add our Figma subscription for ₹12,000/year renewing January 15, 2027, owner Aniket, remind 30 days before"*

See [docs/MCP_SETUP.md](docs/MCP_SETUP.md) for full instructions and all tool descriptions.

---

## 🗄️ Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `PORT` | Server port (default: 3001) |
| `FRONTEND_URL` | Frontend origin for CORS (default: http://localhost:5173) |
| `NODE_ENV` | `development` or `production` |

Frontend:

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL (default: `/api` via proxy) |
| `VITE_MCP_URL` | MCP endpoint URL for display in UI |

---

## ⚠️ Known Limitations

- MVP uses a **shared demo workspace** — no user authentication
- Multi-currency spend totals show per-currency (no live exchange rates)
- Email reminders are **not implemented** — reminder visibility is in-app only
- Render free tier sleeps after 15 min inactivity (30s cold start)
- PostgreSQL free tier on Render expires after 30 days

---

## 🚫 No AI Inside

This application contains **zero AI API calls**. No OpenAI, Anthropic, Gemini, or any other model inference. Claude operates entirely on the user's own account. RenewalRadar only receives structured MCP tool calls and performs deterministic CRUD operations.

---

## 📁 Project Structure

```
Volopay/
├── frontend/              # React + Vite dashboard
│   └── src/
│       ├── pages/         # Dashboard, Subscriptions, Upcoming, McpSetup
│       ├── components/    # Sidebar, SubscriptionForm, Badges, Toast
│       ├── api/           # API client
│       └── types/         # TypeScript types
├── server/                # Express + MCP server
│   └── src/
│       ├── mcp/           # MCP server + 7 tools
│       ├── routes/        # REST API routes
│       ├── services/      # Business logic (shared)
│       └── validators/    # Zod schemas
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Demo data seeder
├── docs/
│   ├── MCP_SETUP.md
│   ├── DEMO_SCRIPT.md
│   └── BUSINESS_MODEL.md
└── README.md
```
