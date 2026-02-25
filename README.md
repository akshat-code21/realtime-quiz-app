# ⚡ Quizly — Real-Time Quiz App

A full-stack, real-time quiz platform where admins can create and host live quizzes and participants can join, answer questions, and view live leaderboards — all powered by WebSockets.

🌐 **Live Demo:** [quizly.akshat21.me](https://quizly.akshat21.me)
📦 **Repository:** [github.com/akshat-code21/realtime-quiz-app](https://github.com/akshat-code21/realtime-quiz-app)

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture Overview](#-architecture-overview)
- [Project Structure](#-project-structure)
- [Database Schema](#-database-schema)
- [WebSocket Events](#-websocket-events)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Environment Variables](#-environment-variables)
- [API Routes](#-api-routes)

---

## ✨ Features

- 🔐 **Authentication** — Secure sign-in and sign-up via [Clerk](https://clerk.dev), with role-based access (Admin / User)
- 🧩 **Quiz Management** — Admins can create, edit, and manage multiple quizzes with custom questions and per-question timers
- 🚀 **Live Quiz Sessions** — Real-time question delivery and answer submission over WebSockets
- 📊 **Live Leaderboard** — Participant scores are tracked in real time after each answer
- 🏆 **Results Page** — Final score breakdown with correct/incorrect counts and percentage
- 🔗 **Join by Code** — Participants join a quiz using a unique join code
- 🌗 **Dark Mode** — Theme toggle support throughout the app

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 19 + TypeScript | UI framework |
| Vite | Build tool & dev server |
| Tailwind CSS v4 | Styling |
| React Router v7 | Client-side routing |
| TanStack Query v5 | Server state management & caching |
| Axios | HTTP client with Clerk auth interceptor |
| Clerk React | Authentication UI & session management |
| Lucide React / HugeIcons | Icon libraries |

### Backend
| Technology | Purpose |
|---|---|
| Bun | Runtime & WebSocket server |
| Express 5 | REST API framework |
| Prisma 7 | ORM & database migrations |
| PostgreSQL | Primary database |
| Clerk (Express SDK) | JWT verification & auth middleware |
| Zod | Request validation |

---

## 🏗 Architecture Overview

```
┌─────────────────────────────────────┐
│             Browser (Client)        │
│                                     │
│  React App  ──HTTP──►  Express API  │
│             ──WS──────► Bun WS      │
└─────────────────────────────────────┘
                              │
                         PostgreSQL
                       (via Prisma ORM)
```

- **REST API** (`Express` on port `3000`) handles CRUD operations — quiz creation, user management, fetching questions, scores, and the leaderboard.
- **WebSocket Server** (`Bun.serve` on port `8080`) manages real-time events — quiz start/end, question changes, and answer submissions.
- **Clerk** is used for authentication on both layers: JWTs are verified by Express middleware and also by the WebSocket upgrade handler.

---

## 📁 Project Structure

```
real-time-quiz-app/
├── backend/
│   ├── controller/       # Express route handlers (auth, quiz)
│   ├── service/          # Business logic (quiz, question, answer, leaderboard, etc.)
│   ├── middleware/        # Clerk auth + user sync middleware
│   ├── models/           # Prisma client instance
│   ├── validators/       # Zod validation schemas
│   ├── types/            # Shared TypeScript types
│   ├── ws/               # Bun WebSocket server
│   ├── prisma/
│   │   ├── schema.prisma # Database schema
│   │   └── migrations/   # Prisma migration history
│   └── index.ts          # Express app entry point
│
└── frontend/
    └── src/
        ├── api/          # Axios client + TanStack Query hooks
        ├── components/   # Reusable UI components
        ├── context/      # Theme context
        ├── hooks/        # Custom hooks (WebSocket, quiz state)
        ├── layouts/      # App & public layout wrappers
        ├── pages/        # Route-level page components
        │   ├── Landing.tsx
        │   ├── Login.tsx
        │   ├── Register.tsx
        │   ├── HostDashboard.tsx
        │   ├── CreateQuiz.tsx
        │   ├── EditQuiz.tsx
        │   ├── JoinQuiz.tsx
        │   ├── LiveQuiz.tsx
        │   └── QuizResults.tsx
        └── types/        # Shared frontend TypeScript types
```

---

## 🗄 Database Schema

The PostgreSQL database is managed via Prisma and includes the following models:

| Model | Description |
|---|---|
| `User` | Authenticated users with roles (`USER` / `ADMIN`) |
| `Quiz` | A quiz owned by an admin, with status (`DRAFT`, `ACTIVE`, `COMPLETED`) and a unique join code |
| `Question` | Questions belonging to a quiz, with options and the correct answer |
| `Answer` | A participant's answer to a question, including response time |
| `UserQuizScore` | Aggregated score per user per quiz (total score, correct count, percentage) |
| `QuizParticipant` | Tracks which users have joined a quiz |

---

## 📡 WebSocket Events

All WebSocket connections are established at:
```
ws://<host>:8080/ws/<quizId>?token=<clerkSessionToken>
```

### Client → Server (Admin Only)

| Event | Payload | Description |
|---|---|---|
| `start-quiz` | `{}` | Broadcasts quiz start to all participants |
| `end-quiz` | `{}` | Broadcasts quiz end to all participants |
| `change-question` | `{ questionId, questionOrder }` | Pushes the next question to all sockets |

### Client → Server (All Users)

| Event | Payload | Description |
|---|---|---|
| `submit-answer` | `{ questionId, selectedIdx, selectedOption, responseTimeMs }` | Records the participant's answer and updates their score |

### Server → Client

| Event | Payload | Description |
|---|---|---|
| `quiz-started` | `{ quizId, startTime }` | Fired when admin starts the quiz |
| `quiz-ended` | `{ quizId, endTime }` | Fired when admin ends the quiz |
| `question-changed` | `{ questionId, questionOrder, questionIndex }` | Fired on every question transition |
| `answer-recorded` | `{ answerId, isCorrect }` | Acknowledgement sent back to the answering participant |
| `answer-submitted` | `{ userId, questionId, isCorrect, responseTimeMs }` | Sent to the admin when a participant submits an answer |

---

## 🚀 Getting Started

### Prerequisites

- [Bun](https://bun.sh/) `>= 1.x`
- [Node.js](https://nodejs.org/) `>= 18.x` (for frontend tools)
- [PostgreSQL](https://www.postgresql.org/) database
- A [Clerk](https://clerk.dev) account (for auth keys)

---

### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
bun install

# Set up environment variables (see .env section below)
cp .env.example .env

# Run Prisma migrations
bunx prisma migrate dev

# Start the REST API server
bun --watch index.ts

# In a separate terminal, start the WebSocket server
bun --watch ws/index.ts
```

The API server runs on **http://localhost:3000** and the WebSocket server on **ws://localhost:8080**.

---

### Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
bun install

# Set up environment variables
cp .env.example .env

# Start the development server
bun run dev
```

The frontend dev server runs on **http://localhost:5173**.

---

## 🔑 Environment Variables

### Backend (`backend/.env`)

```env
# PostgreSQL connection string
DATABASE_URL="postgresql://user:password@localhost:5432/quizly"

# Clerk secret key (from Clerk Dashboard)
CLERK_SECRET_KEY="sk_..."

# Allowed frontend origin for CORS
FRONTEND_URL="http://localhost:5173"

# Port for the Express REST API (default: 3000)
PORT=3000
```

### Frontend (`frontend/.env`)

```env
# Your Clerk publishable key
VITE_CLERK_PUBLISHABLE_KEY="pk_..."

# Backend REST API base URL
VITE_API_URL="http://localhost:3000/api/v1"

# Backend WebSocket URL
VITE_WS_URL="ws://localhost:8080"
```

---

## 📌 API Routes

All REST routes are prefixed with `/api/v1`.

### Auth
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` | Register a new user |
| `POST` | `/auth/login` | Login an existing user |

### Quizzes
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/quizzes` | ✅ | Get all quizzes for the current user |
| `POST` | `/quizzes` | ✅ Admin | Create a new quiz |
| `GET` | `/quizzes/:id` | ✅ | Get quiz details by ID |
| `PATCH` | `/quizzes/:id` | ✅ Admin | Update quiz details |
| `DELETE` | `/quizzes/:id` | ✅ Admin | Delete a quiz |
| `POST` | `/quizzes/:id/start` | ✅ Admin | Start a quiz |
| `POST` | `/quizzes/join` | ✅ | Join a quiz using a join code |
| `GET` | `/quizzes/:id/questions` | ✅ | Get all questions for a quiz |
| `GET` | `/quizzes/:id/leaderboard` | ✅ | Get the leaderboard for a quiz |
| `GET` | `/quizzes/:id/results` | ✅ | Get the final results for a quiz |

--

