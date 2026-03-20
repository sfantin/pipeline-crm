# Pipeline CRM

> Full-stack sales CRM with drag-and-drop Kanban pipeline, real-time metrics dashboard, and glassmorphism UI inspired by Linear and Apple design systems.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

<!-- Screenshot placeholder — replace with actual screenshot -->
<!-- ![Pipeline CRM Screenshot](docs/screenshot.png) -->

## Key Features

- **Kanban Board** — Drag-and-drop leads across a 6-stage sales pipeline (React DnD)
- **Real-time Dashboard** — Pipeline value, conversion rate, urgent follow-ups, and goal progress
- **Smart Follow-up Alerts** — Traffic-light system (critical/imminent/today/buffer) based on scheduled next actions
- **Action Mode** — One-click filter to show only overdue leads that need immediate attention
- **Lead Management** — Full CRUD with search, filters by niche/status/urgency, and sortable table view
- **Daily Metrics Tracking** — Track demo sends per day with auto-reset and historical data
- **Glassmorphism UI** — Spotlight hover effects, LED status badges, noise texture, Apple-style easing curves
- **Offline Resilience** — LocalStorage fallback when the API is unavailable

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, React Router 7, React DnD 16 |
| **State** | Zustand 5 (lightweight, no boilerplate) |
| **Styling** | Tailwind CSS 3, custom glassmorphism system |
| **Backend** | Express 5 (Node.js) |
| **Database** | MySQL 8 with connection pooling |
| **Build** | Vite 7 (instant HMR) |
| **Icons** | Lucide React |
| **Notifications** | React Hot Toast |

## Architecture

```
src/
├── components/
│   ├── Dashboard.jsx        # KPI cards, goal progress, urgent alerts
│   ├── KanbanBoard.jsx      # Drag-and-drop pipeline with 6 columns
│   ├── LeadCard.jsx         # Individual lead card with LED status
│   ├── LeadModal.jsx        # Create/edit lead form
│   ├── DemoButton.jsx       # Floating action button for quick demo registration
│   ├── DailyProgressWidget.jsx  # Daily metrics counter
│   └── SearchBar.jsx        # Search + multi-filter controls
├── pages/
│   ├── DashboardPage.jsx    # Dashboard view
│   ├── KanbanPage.jsx       # Kanban view
│   └── LeadsListPage.jsx    # Table view with sorting
├── store/
│   ├── useLeadsStore.js     # Core state: leads, filters, computed selectors
│   └── useDailyMetricStore.js  # Daily metrics with auto-sync
├── utils/
│   └── mysql.js             # API client wrapper (fetch-based)
└── index.css                # Glassmorphism design system + CSS variables

server/
└── api.js                   # Express REST API (CRUD + metrics)

scripts/
└── setup_mysql.mjs          # Database initialization
```

### Data Flow

```
User Action (drag lead, submit form)
  → React Component
    → Zustand Store Action
      → fetch() to Express API
        → MySQL Query
          → JSON Response
            → Store Update → Re-render
              ↳ LocalStorage cache (fallback)
```

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Database connection check |
| `GET` | `/api/leads` | List all leads (sorted by Kanban position) |
| `POST` | `/api/leads` | Create a new lead |
| `PUT` | `/api/leads/:id` | Update lead fields |
| `DELETE` | `/api/leads/:id` | Remove a lead |
| `GET` | `/api/metrics` | List daily metrics (last 30 days) |
| `POST` | `/api/metrics` | Upsert daily metric |

## Getting Started

### Prerequisites

- **Node.js** 18+
- **MySQL** 8+ (or any MySQL-compatible server like MariaDB)

### 1. Clone and Install

```bash
git clone https://github.com/sfantin/pipeline-crm.git
cd pipeline-crm
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your MySQL credentials:

```env
VITE_MYSQL_HOST=127.0.0.1
VITE_MYSQL_USER=root
VITE_MYSQL_PASSWORD=your_password
VITE_MYSQL_PORT=3306
VITE_MYSQL_DATABASE=pipeline_crm
VITE_API_URL=http://localhost:3001
API_PORT=3001
```

### 3. Initialize Database

```bash
npm run setup-db
```

This creates the `pipeline_crm` database with `leads` and `daily_metrics` tables.

### 4. Start Development

```bash
# Start both API server and Vite dev server
npm start
```

Or run them separately:

```bash
npm run api      # Express API on :3001
npm run dev      # Vite dev server on :5173
```

Open [http://localhost:5173](http://localhost:5173).

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start API + Vite dev server |
| `npm run dev` | Vite dev server only |
| `npm run api` | Express API server only |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run setup-db` | Initialize MySQL database |
| `npm run lint` | Run ESLint |

## Database Schema

```sql
leads
├── id             VARCHAR(255)  PK
├── nomeDecissor   VARCHAR(255)  NOT NULL
├── nomeEmpresa    VARCHAR(255)  NOT NULL
├── telefone       VARCHAR(50)
├── email          VARCHAR(255)
├── instagram      VARCHAR(255)
├── linkedin       VARCHAR(255)
├── site           VARCHAR(255)
├── nicho          VARCHAR(100)
├── colunaAtual    VARCHAR(100)  DEFAULT 'DEMO_PRODUCAO'
├── valorEstimado  DECIMAL(15,2) DEFAULT 0
├── dataPrimeiroContato  DATETIME
├── dataUltimoContato    DATETIME
├── next_action_date     DATETIME
├── observacoes    TEXT
├── motivoPerda    VARCHAR(255)
├── posicaoKanban  INT
├── createdAt      DATETIME
└── updatedAt      DATETIME

daily_metrics
├── date           DATE  PK
├── count          INT   DEFAULT 0
└── updated_at     DATETIME
```

## Pipeline Stages

| Stage | Description |
|-------|-------------|
| **Demo in Production** | Building demo for the prospect |
| **Demo Sent** | Demo link/video delivered |
| **Meeting Scheduled** | Call or meeting booked |
| **Negotiation** | Discussing terms and pricing |
| **Closed (Won)** | Deal signed |
| **Lost** | Deal did not close |

## License

[MIT](LICENSE)
