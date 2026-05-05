# DayStack — Life Management & Daily Tracker

A full-stack daily productivity app with task tracking, habit scoring, prayer logging, and weekly reports.

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + TypeScript + Vite 5 |
| Styling | Tailwind CSS (dark mode default) |
| State | Zustand + localStorage persistence |
| Charts | Recharts |
| Backend | Node.js + Express 4 + TypeScript |
| Database | MongoDB + Mongoose 8 |

---

## Prerequisites

- Node.js 18+
- MongoDB running locally (`mongod`) **or** a MongoDB Atlas URI

---

## Setup

### 1. Install frontend dependencies

```bash
npm install
```

### 2. Configure frontend environment

Create `.env` in the project root (already provided):

```
VITE_API_URL=http://localhost:5000/api
```

### 3. Install backend dependencies

```bash
cd server
npm install
```

### 4. Configure backend environment

`server/.env` is already created with:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/daystack
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Replace `MONGO_URI` with your Atlas connection string if needed.

---

## Running the App

### Start MongoDB (if local)

```bash
mongod
```

### Start the API server

```bash
cd server
npm run dev
```

Server runs at `http://localhost:5000`. Health check: `GET /api/health`

### Start the frontend

```bash
# from project root
npm run dev
```

Frontend runs at `http://localhost:5173`

---

## API Endpoints

### Tasks — `/api/tasks`
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/tasks` | List all tasks (filter: type, category, status) |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| PATCH | `/api/tasks/:id/status` | Set status (complete/skip) |
| PATCH | `/api/tasks/:id/star` | Toggle starred |
| PATCH | `/api/tasks/:id/subtask/:subId` | Toggle subtask |
| DELETE | `/api/tasks/:id` | Delete task |
| POST | `/api/tasks/reset-daily` | Reset all daily tasks to pending |
| POST | `/api/tasks/bulk` | Upsert bulk tasks (seeding) |

### History — `/api/history`
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/history` | All records (from, to, limit params) |
| GET | `/api/history/:date` | Single day record (YYYY-MM-DD) |
| POST | `/api/history` | Upsert day record |
| DELETE | `/api/history/:date` | Delete day record |
| GET | `/api/history/stats/weekly` | Weekly avg/best/worst |

### Settings — `/api/settings`
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/settings` | Get settings |
| PUT | `/api/settings` | Update settings |

---

## Offline Mode

If the backend is unreachable, the app falls back to **localStorage** for all reads/writes. Data syncs to MongoDB the next time the server is available and the page is refreshed.

---

## Project Structure

```
todo/
├── src/
│   ├── components/
│   │   ├── dashboard/   # ScoreRing, PrayerWidget, CategoryStats
│   │   ├── layout/      # Sidebar, BottomNav, Header
│   │   └── tasks/       # TaskCard, TaskModal
│   ├── pages/           # Dashboard, Goals, Calendar, Reports, Settings
│   ├── services/        # api.ts — fetch-based REST client
│   ├── store/           # Zustand stores (tasks, history, settings)
│   ├── types/           # TypeScript interfaces
│   └── utils/           # constants, dateUtils, scoring
└── server/
    └── src/
        ├── config/      # MongoDB connection
        ├── models/      # Task, DayRecord, Settings (Mongoose)
        └── routes/      # tasks, history, settings routers
```
