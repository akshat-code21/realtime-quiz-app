# Quizly: Project Report

A plain-language guide to my real-time quiz app, written so I can explain every part of it in an interview.

**Author:** Akshat Sipany · **Context:** personal project, built February 2026 (landing page updated May 2026) · **Live:** https://quizly.akshat21.me · **Code:** https://github.com/akshat-code21/realtime-quiz-app

---

## Contents

1. [The project in one minute](#1-the-project-in-one-minute)
2. [The problem it solves](#2-the-problem-it-solves)
3. [Basic concepts you must know](#3-basic-concepts-you-must-know)
4. [Big-picture architecture](#4-big-picture-architecture)
5. [The life of one answer](#5-the-life-of-one-answer)
6. [Every component explained](#6-every-component-explained)
7. [How the pieces talk to each other](#7-how-the-pieces-talk-to-each-other)
8. [The contract](#8-the-contract)
9. [How the core logic works](#9-how-the-core-logic-works)
10. [Security and isolation](#10-security-and-isolation)
11. [Deployment](#11-deployment)
12. [Technology choices and why](#12-technology-choices-and-why)
13. [Real problems I hit and how I solved them](#13-real-problems-i-hit-and-how-i-solved-them)
14. [What was verified](#14-what-was-verified)
15. [Limitations](#15-limitations)
16. [How I would scale it / future work](#16-how-i-would-scale-it--future-work)
17. [Interview questions and answers](#17-interview-questions-and-answers)
18. [The 3 weakest points an interviewer is likely to attack](#18-the-3-weakest-points-an-interviewer-is-likely-to-attack)
19. [How to run it](#19-how-to-run-it)
20. [Repository map](#20-repository-map)
21. [Glossary](#21-glossary)
22. [Numbers worth remembering](#22-numbers-worth-remembering)

---

## 1. The project in one minute

Quizly is a web app for running live multiple-choice quizzes, like a classroom quiz game.

1. A **host** signs in, writes a quiz (questions, options, the correct option, seconds per question) and gets a 6-character **join code**.
2. **Participants** sign in, type the code, and wait in a lobby.
3. The host presses **Start**. Every connected screen shows the same question with a countdown.
4. Participants tap an option. The server checks it, stores it and updates their score.
5. The host moves to the next question, then ends the quiz. Everyone sees a leaderboard, and a results page shows how many people picked each option.

**30-second pitch:**

> Quizly is a live quiz app I built to learn real-time systems. A host creates a quiz and shares a join code. When the host starts, every participant's screen moves to the same question at the same moment, through WebSockets. Answers go to a Bun WebSocket server, which checks them against the database and keeps a score per user. The leaderboard ranks people by correct answers, and speed breaks ties. It is React on the front, Express and Bun on the back, PostgreSQL through Prisma, and Clerk for sign-in, deployed on Vercel, Render and Neon.

**Extending it to 2 minutes:** add (1) why there are two backend processes: a REST API for create/read/update/delete, and a separate WebSocket server for live events; (2) the hardest part, keeping every screen on the same question, and how I moved from "each client counts forward" to "the server tells everyone the index" (section 13); (3) one honest gap, for example that the quiz details endpoint still sends the correct answers to participants (section 10).

---

## 2. The problem it solves

**Who has it.** Teachers, event hosts and study groups who want a room of people to answer the same question at the same time and see who did best.

**Why it is hard.**

- **Everyone must see the same thing at the same time.** If one phone is a question behind, the quiz is broken for that person. Normal web pages only get new data when they ask for it; a live quiz needs the server to *push* changes.
- **People join late or reload.** A participant who opens the page halfway through must land on the current question, not question 1.
- **Scores must be trustworthy.** If the browser decides whether an answer is right, a user can change their own score. The check has to happen on the server.
- **Only the host may control the quiz.** Start, next and end must be refused for normal participants.

Quizly addresses these with a WebSocket "room" per quiz, a `currentQuestionId` stored in the database, answer checking and scoring on the server, and role and ownership checks. Section 10 lists where those protections are still incomplete.

---

## 3. Basic concepts you must know

### Domain basics

| Term | Meaning in Quizly |
|---|---|
| Host / admin | The user who owns a quiz (`Quiz.adminId`). Must also have role `ADMIN` in the database to create or control quizzes. |
| Participant | A signed-in user who joined a quiz by code. Stored as a `QuizParticipant` row. |
| Join code | 6-character upper-case code, made in the browser by `Math.random().toString(36).substring(2, 8).toUpperCase()` (`frontend/src/lib/utils.ts:15-17`). Unique in the database. |
| Quiz status | `DRAFT` → `ACTIVE` → `COMPLETED` (enum `QuizStatus`). |
| Current question | `Quiz.currentQuestionId`, the question the room is on now. Set on start and on each "next". |
| Order | `Question.order`, the position of a question in its quiz. Unique per quiz. |
| Duration | Seconds allowed for a question (`Question.duration`). The create form defaults to 20. |

### Measurement basics

| Term | Meaning |
|---|---|
| `responseTimeMs` | How long the participant took, in milliseconds. The browser computes it as `(duration − timeRemaining) × 1000`, so it only has whole-second precision. |
| `correctCount` | Number of correct answers. |
| `totalScore` | 100 points per correct answer (stored in `UserQuizScore`). |
| `totalQuestions` | Number of answers a user submitted in the quiz (it counts answers, not questions in the quiz). |
| `percentage` | A column in `UserQuizScore` that is always written as 0 and never updated. Unused. |

### Systems basics

| Term | Meaning |
|---|---|
| REST API | HTTP endpoints like `GET /api/v1/quizzes/:id`. The client asks, the server answers. |
| WebSocket | A connection that stays open, so the server can send messages to the browser at any time. |
| Room | My name for the set of sockets connected to one quiz: `activeConnections: Map<quizId, Set<socket>>` in `backend/ws/index.ts:14`. |
| Broadcast | Sending the same message to every socket in a room. |
| JWT | JSON Web Token: a signed string that proves who the user is. Clerk issues it. The server checks the signature. |
| ORM | Object-relational mapper. Prisma turns `client.quiz.findUnique(...)` into SQL. |
| Upsert | "Update the row if it exists, otherwise insert it", in one call. |
| Polling | The browser re-requests data on a timer. Quizly polls the leaderboard and score every 2 s. |
| SPA | Single-page application: one HTML page and client-side routing (React Router). |

### A worked example from the domain

A quiz has one question, "2 + 2?", options `["3", "4", "5"]`, correct index 1, duration 20 s.

1. The host starts. Each participant's countdown starts at 20.
2. Riya taps "4" when her timer shows 16. Her browser sends `selectedIdx: 1`, `responseTimeMs: (20 − 16) × 1000 = 4000`.
3. The server compares `1 === correctOptionIndex (1)`, so `isCorrect = true`. It stores the answer and upserts her score to `totalScore: 100, correctCount: 1, totalQuestions: 1`.
4. Sam taps "3" at 18 s left: `isCorrect = false`, `responseTimeMs = 2000`, score `totalScore: 0, correctCount: 0, totalQuestions: 1`.
5. The leaderboard only lists users with at least one correct answer, so it shows Riya at rank 1 and does not show Sam at all.

---

## 4. Big-picture architecture

```mermaid
flowchart LR
    Browser["React SPA<br/>(Vite build on Vercel)"]
    Clerk["Clerk<br/>(hosted auth)"]
    API["Express REST API<br/>(Bun, backend/index.ts)"]
    WS["WebSocket server<br/>(Bun.serve, backend/ws/index.ts)"]
    DB[("PostgreSQL<br/>(Neon)")]

    Browser -- "sign in, get session token" --> Clerk
    Browser -- "HTTPS /api/v1/... with Bearer token" --> API
    Browser -- "WebSocket .../quiz/:id?token=..." --> WS
    API -- "clerkMiddleware checks token" --> Clerk
    WS -- "verifyToken on upgrade" --> Clerk
    API -- "Prisma + pg adapter" --> DB
    WS -- "Prisma + pg adapter" --> DB
```

**In words.** The browser runs a React app. It signs in with Clerk and gets a short-lived session token. For normal reads and writes (create a quiz, join by code, fetch the leaderboard) it calls the Express API over HTTPS and sends the token in the `Authorization` header. For live events (start, next question, submit answer, end) it opens a WebSocket to a second Bun process and passes the token in the URL query string. Both backend processes import the same service and Prisma code and talk to the same PostgreSQL database. They do not talk to each other directly; the database is the only shared state.

**Why this shape suits the problem.**

- Live events need a server push, which REST cannot do, so a WebSocket server is needed.
- Create/read/update/delete actions fit REST well, and React Query caches REST results.
- Keeping both processes stateless apart from the room map means the database holds the truth: the current question, answers and scores survive a reload.
- The cost: two processes to deploy, and the host's browser has to call both (for example, REST `POST /start` *and* WebSocket `start-quiz`), which is not atomic. See section 15.

---

## 5. The life of one answer

This traces a participant answering a question, the core action, through the real code.

1. **Join.** The participant types the code in `JoinForm`. The browser calls `POST /api/v1/quizzes/join {joinCode}`. The API checks the body with Zod, looks the quiz up by `joinCode`, refuses `COMPLETED` quizzes (400) and repeat joins (409), then inserts a `QuizParticipant` row and returns `{participant, quizId}`. The browser navigates to `/quiz/:id/live`.
2. **Load the quiz.** `LiveQuiz` calls `GET /api/v1/quizzes/:id`. The response includes all questions ordered by `order`, and the current question. React Query caches it with `staleTime: Infinity`.
3. **Open the socket.** `useQuizWebSocket` connects to `${VITE_WS_BASE_URL}/quiz/${quizId}?token=${token}`. On the server, `fetch()` reads `token`, calls Clerk's `verifyToken`, loads or creates the user row (`findOrCreateUser`), takes `quizId` from path segment 3, and upgrades the connection. The user ID, quiz ID, a random `socketId` and the user's `role` are attached to the socket.
4. **Enter the room.** `open()` checks the quiz exists (otherwise it closes with code 1008), adds the socket to `activeConnections[quizId]`, and sends a plain-text "has joined" line to the room.
5. **Host starts.** The host's browser sends `POST /quizzes/:id/start`. That sets `status = ACTIVE`, `startTime = now`, and `currentQuestionId` = the question with the lowest `order`. The browser also sends the WebSocket event `start-quiz`. The server broadcasts `quiz-started {quizId, startTime}` to every other socket in the room. Each participant shows question 1 from its cached list and starts a local countdown.
6. **Participant taps an option.** `handleSelectOption` ignores the tap if the phase is not `question`, an option is already chosen, or the user is the host. Otherwise it sends:
   `{"event":"submit-answer","data":{"questionId":"…","selectedIdx":1,"selectedOption":"4","responseTimeMs":4000}}`
7. **Server checks and stores.** `answerService.createAnswer` reads the question, sets `isCorrect = (question.correctOptionIndex === selectedIdx)`, and inserts an `Answer` row with `submittedAt = now`.
8. **Score update.** The server upserts `UserQuizScore` for `(userId, quizId)`: on a correct answer it adds 100 to `totalScore` and 1 to `correctCount`, and it always adds 1 to `totalQuestions`.
9. **Replies.** The participant gets `answer-recorded {answerId, isCorrect}` and its screen switches to the `revealed` phase, which highlights the correct option. Every socket in the room whose role is `ADMIN` gets `answer-submitted {userId, questionId, isCorrect, responseTimeMs}`. The frontend declares this event type but no screen listens for it yet, so the host's UI does not show individual answers.
10. **Leaderboard and score.** These are not pushed. Each browser polls `GET /quizzes/:id/leaderboard` and `GET /quizzes/:id/my-score` every 2 s until the quiz is finished.
11. **Next question.** The host presses Next. The browser sends `change-question {questionId, questionOrder, questionIndex}` over the socket and calls `POST /quizzes/:id/next-question`, which moves `currentQuestionId` to the next `order`. The WebSocket server reloads the quiz's questions, finds the index of `questionId`, and broadcasts `question-changed {questionId, questionOrder, questionIndex}` to everyone, the host included. Each client shows `questions[questionIndex]` from its cached list.
12. **End.** On the last question the host's button reads "See Results". It sends `end-quiz` (broadcast as `quiz-ended`) and calls `POST /quizzes/:id/end`, which sets `COMPLETED` and `endTime`. Clients show the final score and leaderboard. Polling stops.

No timings were measured, so there is no timeline. The only fixed interval is the 2-second poll.

---

## 6. Every component explained

### 6.1 Express REST API (`backend/index.ts`, `backend/controller/`)

- **Job:** create, read, update and delete for quizzes and questions; join by code; start, next and end; leaderboard, results and scores.
- **Setup:** CORS allows only `FRONTEND_URL` (default `http://localhost:5173`) with credentials; JSON body parser; `clerkMiddleware()` on every request. Routes are mounted at `/api/v1/auth` and `/api/v1/quizzes`. It listens on `PORT` or 3000.
- **Auth chain:** `authMiddleware` reads the Clerk user ID with `getAuth(req)`, returns 401 if there is none, and otherwise loads or creates the local user (`findOrCreateUser`). `adminMiddleware` returns 403 unless `user.role === "ADMIN"`. Most write routes also call `checkAdminAccessToQuiz(id, userId)`, a `findUnique` on `{id, adminId}`, which returns 403 if the caller does not own the quiz.
- **Validation:** Zod schemas in `backend/validators/index.ts` check request bodies. Examples: options need at least 2 entries, `duration` at least 1, `order` at least 0.
- **Failure handling:** each route returns explicit 400/403/404/409 responses for known cases. There is no global error handler (I removed a wrong one, see section 13). Unexpected errors go to Express 5's default handler, which returns 500.
- **Detail:** pagination defaults: leaderboard `limit=10, offset=0`; admin answers list `limit=50`, capped at 100; participants `limit=10`.

### 6.2 WebSocket server (`backend/ws/index.ts`)

- **Job:** keep one room per quiz, broadcast live events, accept answers.
- **Port:** hard-coded to 8080 (it does not read `PORT`).
- **Upgrade:** only for paths starting with `/ws`. Without a token it returns 401; with a bad or expired token, 401; if the user lookup fails, 500. The quiz ID is `pathname.split("/")[3]`, so the path must look like `/ws/<anything>/<quizId>`. The frontend builds `<VITE_WS_BASE_URL>/quiz/<quizId>`, so the base URL is expected to end in `/ws`.
- **Rooms:** `Map<quizId, Set<socket>>`, kept in this process's memory. A socket is removed on `close`. Rooms are never deleted, even when empty.
- **Events:** `submit-answer` is open to any role. `start-quiz`, `end-quiz` and `change-question` require `role === "ADMIN"`; otherwise the server replies `error: NOT AN ADMIN`. `start-quiz` and `end-quiz` skip the sender; `question-changed` goes to everyone. Unknown admin events get an `error` reply.
- **Failure handling:** `JSON.parse` of incoming messages and the database calls inside `message()` are not wrapped in try/catch.

### 6.3 Services (`backend/service/`)

| Service | What it does |
|---|---|
| `quizService` | Creates quizzes; `findUserQuizzes` (all quizzes, with participants and their users); `findQuizDetails` (questions ordered by `order`, current question, admin user); `setQuizActive` (first question by `order`); `moveToNextQuestion` (next higher `order`); `isLastQuestion`; `endQuiz`; lookup by join code. |
| `questionService` | Create/update/delete questions; `checkForDuplicateOrder`; list ordered by `order`. On create it also stores `correctOption = options[correctOptionIndex]`. |
| `answerService` | `createAnswer` (decides `isCorrect`); duplicate check (used only by the REST answer route); user answers; admin answer list; `getUserScoreForQuiz` (reads `UserQuizScore`). |
| `leaderboardService` | Ranking query (section 9). |
| `resultService` | Per-question, per-option answer counts using one `groupBy` on `(questionId, selectedIndex)`. |
| `participantService` | Join and list participants. |
| `authService` | Marked deprecated in the code; not imported anywhere. |

### 6.4 Database (`backend/prisma/schema.prisma`)

Six models: `User`, `Quiz`, `Question`, `Answer`, `UserQuizScore`, `QuizParticipant`, and two enums: `Role`, `QuizStatus`. There are 9 migrations. Important constraints:

- `Quiz.joinCode` unique; `Quiz.currentQuestionId` unique (a question can be current for only one quiz).
- `Question @@unique([quizId, order])`.
- `UserQuizScore @@unique([userId, quizId])`, which is what makes the upsert work.
- `QuizParticipant` and `UserQuizScore` rows are deleted with their quiz (`ON DELETE CASCADE`). `Question.quizId` is `ON DELETE SET NULL`, so deleting a quiz leaves its questions behind with no quiz.
- `User.id` is the Clerk user ID. `User.password` is always stored as an empty string (left over from my earlier email/password auth).
- There is no unique constraint on `Answer(userId, questionId)` or on `QuizParticipant(userId, quizId)`.

### 6.5 Frontend (`frontend/src/`)

- **Routing (`App.tsx`):** public `/`, `/login`, `/register`; protected `/dashboard`, `/create`, `/join`, `/quiz/:id/live`, `/quiz/:id/results`, `/quiz/:id/edit`. Anything else redirects to `/`. `ProtectedRoute` redirects to `/login` if the user is not signed in.
- **API client (`api/apiClient.ts`):** Axios with base URL `VITE_API_BASE_URL + "/api/v1"`. A request interceptor adds `Authorization: Bearer <Clerk token>` using a getter that `AxiosAuthSetup` registers.
- **Live page (`pages/LiveQuiz.tsx`):** a phase machine with phases `lobby → question → revealed → finished`. It decides "is host" by `quiz.adminId === userId`. It polls participants (host only), the leaderboard and my score every 2 s. A client-side countdown (`hooks/useCountdown.ts`) ticks once per second. When it reaches 0 the phase becomes `revealed`.
- **WebSocket hook (`hooks/useQuizWebSocket.ts`):** opens one socket per `(quizId, token)`, tracks status (`connecting/connected/disconnected/error`), and exposes `sendEvent(event, data)` and `on(event, handler)`, which returns an unsubscribe function. Non-JSON messages are logged and ignored. It does not reconnect.
- **Create/Edit (`pages/CreateQuiz.tsx`, `pages/EditQuiz.tsx`):** Create posts the quiz (with `quizDuration: 60` hard-coded), then posts every question in parallel with `order = index`. Edit sends only new or changed questions. The dashboard shows the edit button only for `DRAFT` quizzes.
- **Results (`pages/QuizResults.tsx`, `components/ResultCard.tsx`):** per-option counts and percentages of responses, computed in the browser.
- **Extras:** dark-mode toggle, Vercel Analytics and Speed Insights components, and React Query Devtools.

---

## 7. How the pieces talk to each other

### REST routes (prefix `/api/v1`)

All routes need a signed-in user. "Owner" means the caller must have role `ADMIN` **and** own the quiz.

| Method | Path | Access | Used by UI | Notes |
|---|---|---|---|---|
| GET | `/auth/me` | signed in | no | Returns `userId` and user row |
| POST | `/auth/logout` | signed in | no | Returns a message only |
| POST | `/quizzes` | ADMIN | yes | Body `{title, quizDuration, joinCode}` → 201 `{quizId}` |
| GET | `/quizzes/admin` | ADMIN | no | That admin's quizzes |
| GET | `/quizzes` | signed in | yes (dashboard) | **All** quizzes, with participants |
| POST | `/quizzes/join` | signed in | yes | 404 unknown code, 400 completed, 409 already joined |
| GET | `/quizzes/:id` | signed in | yes | Quiz, ordered questions, current question, admin |
| PATCH | `/quizzes/:id` | owner | yes (edit) | `{title?, quizDuration?}` |
| DELETE | `/quizzes/:id` | owner | yes | |
| POST | `/quizzes/:id/start` | owner | yes | Sets ACTIVE and first question |
| POST | `/quizzes/:id/end` | owner | yes | 400 if not ACTIVE |
| POST | `/quizzes/:id/next-question` | owner | yes | 400 on last question |
| POST | `/quizzes/:id/show-leaderboard` | owner | no | Unfinished: never sends a response |
| GET | `/quizzes/:id/leaderboard` | signed in | yes | `?limit=10&offset=0` |
| POST | `/quizzes/:id/questions` | owner | yes | 400 on duplicate order |
| GET | `/quizzes/:id/questions` | owner | no | |
| PATCH | `/quizzes/:quizId/questions/:questionId` | owner | yes (edit) | |
| DELETE | `/quizzes/:quizId/questions/:questionId` | owner | yes (edit) | Returns 204 |
| POST | `/quizzes/:quizId/questions/:questionId/answer` | signed in | no | REST answer path with duplicate check (409) |
| GET | `/quizzes/:quizId/my-answers` | signed in | no | |
| GET | `/quizzes/:quizId/answers` | owner | no | Filter uses a wrong relation name (section 15) |
| GET | `/quizzes/:quizId/participants` | owner | yes (lobby) | |
| GET | `/quizzes/:quizId/results` | signed in | yes | |
| GET | `/quizzes/:quizId/my-score` | signed in | yes | `UserQuizScore` row or `null` |

### WebSocket events

All messages are JSON `{ "event": string, "data": object }`, except the plain-text "user with userId : … has joined" line sent on connect.

| Direction | Event | Who may send | Payload |
|---|---|---|---|
| client → server | `submit-answer` | anyone | `{questionId, selectedIdx, selectedOption, responseTimeMs}` |
| client → server | `start-quiz` | role ADMIN | none |
| client → server | `change-question` | role ADMIN | `{questionId, questionOrder, questionIndex}` (server ignores `questionIndex` and computes its own) |
| client → server | `end-quiz` | role ADMIN | none |
| server → room except sender | `quiz-started` | | `{quizId, startTime}` |
| server → room except sender | `quiz-ended` | | `{quizId, endTime}` |
| server → whole room | `question-changed` | | `{questionId, questionOrder, questionIndex}` |
| server → answering socket | `answer-recorded` | | `{answerId, isCorrect}` |
| server → ADMIN sockets in room | `answer-submitted` | | `{userId, questionId, isCorrect, responseTimeMs}` |
| server → sender | `error` | | `{message}` |

### Database tables (key columns)

| Table | Key columns |
|---|---|
| `User` | `id` (Clerk ID), `name`, `username`, `email` (unique), `role` |
| `Quiz` | `id`, `adminId`, `status`, `joinCode` (unique), `currentQuestionId` (unique), `startTime`, `endTime`, `quizDuration` |
| `Question` | `id`, `quizId`, `title`, `options[]`, `correctOptionIndex`, `correctOption`, `order`, `duration` |
| `Answer` | `id`, `userId`, `questionId`, `selectedIndex`, `selectedOption`, `isCorrect`, `responseTimeMs`, `submittedAt` |
| `UserQuizScore` | `(userId, quizId)` unique, `totalScore`, `correctCount`, `totalQuestions`, `percentage` |
| `QuizParticipant` | `id`, `userId`, `quizId`, `joinedAt` |

### Protocols and client caches

| Link | Protocol | Auth |
|---|---|---|
| Browser → API | HTTPS JSON | `Authorization: Bearer <Clerk session token>` |
| Browser → WS server | WebSocket | `?token=<Clerk session token>` in the URL |
| API/WS → DB | PostgreSQL via `@prisma/adapter-pg` | `DATABASE_URL` |

React Query keys: `["quizzes"]`, `["quiz", id]`, `["participants", id]`, `["leaderboard", id]`, `["score", id]`, `["results", id]`.

---

## 8. The contract

What a client must do to take part in a live quiz:

1. **Authenticate with Clerk** and send the session token: as a Bearer header on REST, and as `?token=` on the WebSocket URL.
2. **Connect to** `wss://<ws-host>/ws/quiz/<quizId>?token=<token>`. The quiz ID must be the fourth path segment.
3. **Send JSON only**, shaped `{event, data}`. Non-JSON input is not handled.
4. **Know the question list in advance.** `question-changed` carries only an ID and an index, so the client must already have fetched `GET /quizzes/:id` and must index into the same ordering (by `order`, ascending).
5. **Ignore non-JSON messages.** The join announcement is plain text.

Example exchange for one answer:

```json
→ {"event":"submit-answer","data":{"questionId":"b1f0…","selectedIdx":1,"selectedOption":"4","responseTimeMs":4000}}
← {"event":"answer-recorded","data":{"answerId":"9c2e…","isCorrect":true}}
(to host) ← {"event":"answer-submitted","data":{"userId":"user_…","questionId":"b1f0…","isCorrect":true,"responseTimeMs":4000}}
```

Example host advance:

```json
→ {"event":"change-question","data":{"questionId":"c7d1…","questionOrder":1,"questionIndex":1}}
← (everyone) {"event":"question-changed","data":{"questionId":"c7d1…","questionOrder":1,"questionIndex":1}}
```

---

## 9. How the core logic works

### Scoring and ranking

Correctness is decided only on the server:

```
isCorrect     = (question.correctOptionIndex == selectedIdx)
totalScore   += isCorrect ? 100 : 0
correctCount += isCorrect ? 1 : 0
totalQuestions += 1
```

The leaderboard (`leaderboardService.getLeaderboard`) is computed from the `Answer` table, not from `UserQuizScore`:

```
for each user with at least one correct answer in the quiz:
    correctCount = count(answers where isCorrect)
    timeSum      = sum(responseTimeMs of those correct answers)
sort by correctCount DESC, then timeSum ASC
rank = offset + position + 1
```

It runs three queries: one `groupBy` over correct answers (sorted and paginated in the database), then in parallel a user lookup and a second `groupBy` for total answers per user.

**Worked calculation.** Three questions, each 20 s.

| User | Q1 | Q2 | Q3 | correctCount | timeSum (correct only) | totalScore |
|---|---|---|---|---|---|---|
| Alice | correct at 16 s left → 4000 ms | correct, 13 s left → 7000 ms | wrong, 3000 ms | 2 | 4000 + 7000 = 11000 | 200 |
| Bob | correct, 18 s left → 2000 ms | correct, 14 s left → 6000 ms | wrong | 2 | 2000 + 6000 = 8000 | 200 |

Both have 2 correct, so speed breaks the tie: Bob (8000 ms) ranks 1, Alice (11000 ms) ranks 2. Alice's wrong answer time does not count. Both have `totalScore` 200, which is the number shown as "You scored".

### Keeping screens on the same question

The server is the source of truth for *which* question is current:

- `Quiz.currentQuestionId` in the database, set by `/start` and `/next-question`, is used for late joiners: on page load, if the quiz is `ACTIVE`, the client jumps to `quiz.currentQuestion` (`LiveQuiz.tsx:92-107`).
- For connected clients, the server computes `questionIndex` from a fresh, ordered database query and broadcasts it. Every client, including the host, changes question only when it receives `question-changed`.

### The first approach that was replaced

My first version of client-side scoring added `max(100, timeRemaining × 10)` points in React state when `answer-recorded` said the answer was correct. The same commit that added server-side scores (`a6f7f4e`) switched the "You scored" display to the server's `UserQuizScore`. That left the client `score` state unused, and I removed it in `59c4552`. The old handler also had a hidden bug: `timeRemaining` was not in that effect's dependency list, so the handler read a stale value of the timer. The full question-sync history is in section 13.

---

## 10. Security and isolation

### What protects the system

| Protection | Where | Why it matters |
|---|---|---|
| Clerk token checked on every REST call | `clerkMiddleware` + `authMiddleware` | No anonymous API access (401) |
| Clerk token checked before WebSocket upgrade | `verifyToken` in `ws/index.ts` | No anonymous sockets (401) |
| Role check for admin routes | `adminMiddleware` | Normal users cannot create or control quizzes (403) |
| Ownership check on quiz writes | `checkAdminAccessToQuiz(id, adminId)` | One admin cannot edit, delete, start or end another admin's quiz over REST |
| Role check on WebSocket control events | `role !== "ADMIN"` in `message()` | Participants cannot send start/next/end |
| Correctness decided on the server | `answerService.createAnswer` | The browser cannot mark its own answer correct |
| Request body validation | Zod schemas | Rejects malformed bodies with 400 |
| CORS limited to `FRONTEND_URL` | `backend/index.ts` | Other sites' pages cannot call the API with credentials |
| Unique constraints | join code, `(quizId, order)`, `(userId, quizId)` score | Prevents duplicate codes, orders and score rows |
| Secrets kept out of git | `.env` in both `.gitignore` files | Keys are not committed |

### Honest gaps

1. **The answer key reaches participants.** `GET /quizzes/:id` returns every question with `correctOptionIndex` and `correctOption` to any signed-in user. The live page uses this to highlight the right option after answering. A participant can read it in the network tab before answering. The code comments say "correctOptionIndex never travels over the wire"; that is true for the WebSocket, not for REST.
2. **The WebSocket answer path trusts the client.** `submit-answer` does not check that the user joined the quiz, that the question belongs to the quiz, that the quiz is `ACTIVE`, that it is the current question, or that the user has not already answered. A hand-written socket message can answer the same question many times, and each correct copy adds 100 points and another row to the leaderboard count. `responseTimeMs` is whatever the client sends. (The REST answer route has a duplicate check, but the UI does not use it.)
3. **WebSocket control is role-based, not ownership-based.** Any user with role `ADMIN` can connect to any quiz ID and broadcast `start-quiz`/`change-question`/`end-quiz` to that room. The database state is still protected by the REST ownership checks.
4. **Too much user data in responses.** `GET /quizzes` returns every quiz with each participant's full `User` row (including email and role); `GET /quizzes/:id` includes the admin's `User` row.
5. **Any signed-in user can read any quiz's leaderboard and results** if they know its ID, and the dashboard lists all quizzes.
6. **Token in the URL.** WebSocket tokens travel in the query string, which servers and proxies may log. Clerk session tokens are short-lived, which limits the damage.
7. **Join codes come from `Math.random`** and are only 6 base-36 characters. That is fine for a classroom; it is not a secret.
8. **The database client logs every SQL query** (`log: ["query"]`).
9. **Admin role is set by hand** in the database; there is no admin management in the app.

---

## 11. Deployment

How it runs today:

```
                    ┌──────────────────────┐
  Browser ─────────►│ Vercel               │  static React build (frontend/)
     │              │ vercel.json rewrites │  all paths → /index.html
     │              └──────────────────────┘
     │  HTTPS /api/v1/*            ┌──────────────────────────┐
     ├────────────────────────────►│ Render: Express API      │──┐
     │                             │ bun index.ts (PORT/3000) │  │
     │  WSS …/ws/quiz/:id?token=   ├──────────────────────────┤  │  Prisma
     ├────────────────────────────►│ Render: WebSocket server │──┤  (pg adapter)
     │                             │ bun ws/index.ts (8080)   │  │
     │                             └──────────────────────────┘  ▼
     │  sign-in                                        ┌─────────────────┐
     └──────────────────────────► Clerk                │ Neon PostgreSQL │
                                                       └─────────────────┘
```

- **Frontend:** Vercel. `frontend/vercel.json` rewrites every path to `/index.html` so React Router can handle deep links like `/quiz/123/live`.
- **Backend:** the API and the WebSocket server run on Render as separate processes. The repo has no Render config, Dockerfile or CI, so the service settings live only in the Render dashboard.
- **Database:** Neon PostgreSQL. Migrations are Prisma migrations in `backend/prisma/migrations`.
- **Environment variables (names only).** Backend code reads `DATABASE_URL`, `CLERK_SECRET_KEY`, `FRONTEND_URL`, `PORT`; Clerk's Express SDK also reads its own keys from the environment. `backend/config/config.ts` reads `JWT_SECRET`, but nothing imports it. Frontend reads `VITE_CLERK_PUBLISHABLE_KEY`, `VITE_API_BASE_URL`, `VITE_WS_BASE_URL`.

**Trade-offs.** Two backend processes keep live traffic apart from the API, but there are two services to deploy and keep in sync. The room map lives in one process's memory, so the WebSocket server cannot run as more than one instance without a shared message bus. A restart drops all sockets, and the client does not reconnect automatically (the database state survives, and a page reload resumes from `currentQuestionId`).

---

## 12. Technology choices and why

My stated reason for the stack was learning: I wanted to learn how Bun handles WebSockets and how Clerk auth is integrated. Beyond that I do not have recorded reasons, so the "why" column below describes properties of each tool, not a comparison I made.

| Choice | What it gives (property of the tool) | Common alternative |
|---|---|---|
| Bun (runtime) + `Bun.serve` WebSockets | My learning goal; WebSocket server built into the runtime with `open/message/close` handlers and per-socket `data` | Node.js + `ws` or Socket.IO |
| Express 5 | Familiar routing and middleware; Express 5 passes rejected promises from async handlers to the error handler | Fastify, Hono |
| PostgreSQL (Neon) | Relational data with foreign keys and unique constraints; hosted | MySQL, MongoDB |
| Prisma 7 + `@prisma/adapter-pg` | Typed queries generated from the schema, migrations, `groupBy`, `upsert` | Drizzle, raw SQL |
| Clerk | My learning goal; hosted sign-in UI and JWT verification for both Express and raw tokens | Auth.js, own JWT auth (which I had first) |
| Zod 4 | Runtime validation of request bodies | Joi, Valibot |
| React 19 + Vite 7 + TypeScript | Fast dev server, typed components | Next.js |
| TanStack React Query 5 | Caching, polling (`refetchInterval`), cache invalidation after mutations | SWR, Redux Toolkit Query |
| Tailwind CSS 4 | Utility classes, dark mode | CSS modules |
| Vercel / Render | Static hosting with rewrites / long-running processes that can hold WebSockets | Netlify / Fly.io, Railway |

---

## 13. Real problems I hit and how I solved them

All of these come from the git history.

### Story 1 (STAR): keeping every screen on the same question

**Situation.** In the first live version, when the host pressed Next, the host's browser sent the whole next question (id, title, options, duration) inside `change-question`. The server forwarded it. Each participant then did `setCurrentIndex(prev => prev + 1)`, and the host's browser set its own index and restarted its own timer locally. A separate `useEffect` also kept `currentQuestion` in sync with `currentIndex`. So the question on screen had two sources: the event payload and the index counter.

**Task.** Every client, including the host and anyone who joined late, had to show the same question, with the server deciding which one.

**Action.** I made the change in three commits:
1. `9ddc999` (24 Feb 2026): the socket now carries only `questionId` and `questionOrder`. Each client looks the full question up in the list it already loaded over REST and sets its index from the lookup. I removed the index-sync effect ("that would create a dual source of truth") and the host's local advance. Now the host also moves only when the broadcast `question-changed` comes back.
2. `3f0b0ef` and `5c91cde` (25 Feb 2026, "fixed idx logic"): the WebSocket server loads the quiz's questions from the database, ordered by `order`, computes `questionIndex`, and adds it to the broadcast. Clients use that index directly and ignore out-of-range values.
3. Late joiners use `Quiz.currentQuestionId`, which `/start` and `/next-question` keep in the database.

**Result.** Every client now changes question from the same server message, and the index comes from the database order rather than from each client's own count. A client that missed an event or reloaded no longer drifts by one, because no client counts forward any more. The commit messages do not record the exact symptom that led to the "fixed idx logic" change, and I do not remember it, so I describe what the change does rather than a specific bug. Timers are still per client (section 15).

### Story 2: question order was unique across all quizzes

- **Cause:** the first schema had `order Int @unique` on `Question`. That made the order unique in the whole table, so a second quiz could not have a question with order 0 or 1 if any other quiz did.
- **Fix:** `330c43b` (18 Feb 2026) dropped `Question_order_key`, added `@@unique([quizId, order])`, and changed the duplicate check from `findUnique` to `findFirst`, because `order` alone was no longer a unique key.

### Story 3: "next question" never moved

- **Cause:** `POST /quizzes/:id/next-question` checked that the quiz was active and not on its last question, then returned the quiz without ever changing `currentQuestionId`.
- **Fix:** `16ffb86` (18 Feb 2026) added the call to `quizService.moveToNextQuestion`, which picks the next higher `order`, and a 400 if it fails.

### Story 4: moving WebSocket auth from my own JWT to Clerk

- **Cause:** the WebSocket server first read a token from the `Authorization` header and checked it with `jsonwebtoken` and `JWT_SECRET`, taking `userId` and `role` from the token. The browser WebSocket API cannot set custom headers, so a browser could not have sent that header. The frontend's WebSocket hook was only added later (`9e68d85`, 20 Feb 2026).
- **Fix:** `16ffb86` (commit message: "modified ws token logic for clerk") reads `?token=` from the URL, checks it with Clerk's `verifyToken`, and reads the role from my database via `findOrCreateUser`. `9172a03` (20 Feb 2026) then wrapped that lookup in try/catch so a database or Clerk error returns 500 instead of failing the upgrade with an unhandled error.

### Story 5: a global error handler that turned every error into 401

- **Cause:** `backend/index.ts` had `app.use((err, req, res, next) => res.status(401).send("Unauthenticated!"))`. Every error, including database errors, was reported as an auth failure.
- **Fix:** I removed it in `fc2e0e7` (18 Feb 2026). Known cases now return explicit codes in each route.

### Story 6: deleting a quiz needed cascade rules

- **Cause:** `QuizParticipant.quizId` and `UserQuizScore.quizId` were `ON DELETE RESTRICT`, which blocks deleting a quiz that has participants or scores.
- **Fix:** in the commit that added delete to the dashboard (`579546a`, 25 Feb 2026; the REST route already existed) I added two migrations that change both to `ON DELETE CASCADE`. Questions are still `SET NULL`, see section 15.

### Story 7: wrong answers were not counted

- **Cause:** in `a6f7f4e` the score upsert ran only when the answer was correct, so `totalQuestions` counted only correct answers.
- **Fix:** `a3b7a48` (25 Feb 2026) runs the upsert for every answer: it always increments `totalQuestions` and increments the score fields only when correct.

---

## 14. What was verified

I have no measured performance numbers. Nobody ran load tests or latency measurements, and the repo has no automated tests. What I checked:

| Check | How | Result |
|---|---|---|
| Backend type-check | `tsc --noEmit` on a clean copy, after `bun install` (Prisma client generated) | 0 errors |
| Frontend type-check | `tsc -b` on a clean copy | 0 errors |
| Frontend production build | `vite build` on the copy | Succeeds: JS 469.51 kB (141.38 kB gzip), CSS 53.61 kB (8.64 kB gzip) |
| Frontend lint | `eslint .` | 28 problems (26 errors, 2 warnings): 16 `no-explicit-any`, 6 `react-hooks/purity`, 2 `react-hooks/immutability`, 2 `exhaustive-deps`, 1 `set-state-in-effect`, 1 `only-export-components` |
| Real use | Informal live session with 4–5 friends | Worked end to end, by my account; no numbers recorded |
| Live deployment | https://quizly.akshat21.me | Working, by my account |

The bundle size is a size, not a speed. The landing page's "10k+ quizzes", "250k+ participants", "99.9% uptime" and "<50ms response time" are placeholder marketing text. They were never measured and do not describe real usage (`frontend/src/pages/Landing.tsx:58-63`).

---

## 15. Limitations

1. **Answer key in the quiz details response.** *Fix:* return questions without `correctOptionIndex`/`correctOption` to non-owners; send the correct index in `answer-recorded` or a `question-closed` event after the timer ends.
2. **WebSocket answers are not validated.** *Fix:* check participant membership, quiz `ACTIVE`, `questionId === currentQuestionId`, and add `@@unique([userId, questionId])` on `Answer` so the database rejects duplicates; compute response time on the server from when the question was broadcast.
3. **Timers run in each browser.** A late joiner gets the full duration again, and the server accepts answers at any time. *Fix:* store `questionStartedAt` in the database, broadcast a deadline, and reject late answers.
4. **WebSocket control checks role, not ownership.** *Fix:* compare `quiz.adminId` with the socket's `userId` on connect and store an `isOwner` flag.
5. **Start/next/end are two separate calls** (REST + WebSocket) from the host's browser. If one fails, the database and the room disagree. *Fix:* let the WebSocket server update the database and then broadcast, as one handler.
6. **In-memory rooms in one process; no reconnect.** *Fix:* Redis pub/sub between instances; client reconnect with backoff, then resync from `GET /quizzes/:id`.
7. **No automated tests, no CI.** *Fix:* tests for the services against a test database, especially scoring, ranking and the WebSocket event flow.
8. **Unhandled errors in the WebSocket handler** (`JSON.parse`, database calls). *Fix:* try/catch with an `error` reply; Zod schemas for socket messages.
9. **Two scores that can disagree.** The leaderboard counts `Answer` rows; "You scored" reads `UserQuizScore`. `percentage` is never computed. *Fix:* rank from `UserQuizScore`, or drop it and derive everything from `Answer`.
10. **Users with zero correct answers do not appear on the leaderboard.** *Fix:* start from participants and left-join answers.
11. **Over-sharing endpoints:** `GET /quizzes` returns all quizzes and full participant user rows to everyone, and the dashboard shows other people's quizzes as "Your Quizzes". *Fix:* filter by owner or participant; `select` only public user fields.
12. **Deleting a quiz orphans its questions and answers** (`Question.quizId` is `SET NULL`), although the confirm dialog says they are removed. Deleting a question that has answers fails because `Answer → Question` is `RESTRICT`. *Fix:* cascade from quiz to questions to answers, or soft-delete.
13. **Unfinished or dead code:** `POST /:id/show-leaderboard` never responds; the admin `GET /:quizId/answers` filter uses `question` instead of the relation name `Question`, which Prisma's generated types do not accept, so the query is rejected and the route returns 500 (I checked this against the generated types, not by running it); `authService`, `config/config.ts`, the `jsonwebtoken` dependency and `frontend/src/data/mock.ts` are unused; the Export button has no handler; the `poll` and `word-cloud` question types exist only in frontend types; the host UI ignores the `answer-submitted` event; `quizDuration` (hard-coded 60) and `currentQuestionOrder` are stored but unused.
14. **`POST /:id/end` does not await** `endQuiz`, so it answers 200 before the update finishes and a failure is not reported. *Fix:* `await` it.
15. **The "already joined" button breaks.** The 409 response has no `quizId`, so "Go to Quiz" opens `/quiz/undefined/live`. *Fix:* include `quizId` in the 409 body.
16. **Creating a quiz is not atomic.** The quiz is created first, then questions in parallel; if a question fails validation (for example, no correct option chosen gives index −1), the quiz is left half-built. *Fix:* one endpoint that creates the quiz and questions in a Prisma transaction.
17. **Admin role is set by hand in the database.** *Fix:* let any signed-in user host their own quizzes (ownership already protects writes), or add an admin-invite flow.
18. **README and code disagree** in several places (section 19). *Fix:* update the README.

---

## 16. How I would scale it / future work

What breaks first under load, judging from the code: polling and the database. Every browser in a live quiz calls the leaderboard (three queries) and my-score every 2 s, so 100 participants make about 50 leaderboard requests and 50 score requests per second (simple arithmetic, not a measurement), and each leaderboard request runs a `groupBy` over the quiz's answers. Next is the single WebSocket process with in-memory rooms, then the per-answer database write and upsert.

1. **Push the leaderboard** over the socket after each question instead of polling, or cache it per quiz for a second.
2. **Keep scores in Redis** sorted sets (`ZINCRBY`) during the quiz and write to PostgreSQL at the end.
3. **Run several WebSocket instances** with Redis pub/sub per quiz channel, and sticky routing by quiz ID.
4. **Server-owned quiz state machine:** the WebSocket server owns start/next/end, writes the database, sets deadlines and broadcasts. The host only sends intents.
5. **Indexes** on `Answer(questionId)`, `Answer(userId)` and `QuizParticipant(quizId)` (the schema has no non-unique indexes).
6. **Features:** the poll and word-cloud question types the frontend already has types for, CSV export, reconnect with resync, and a host view of live answer counts.
7. **Tests:** service tests with a test database, a WebSocket integration test that runs a full quiz, and CI on every push.

---

## 17. Interview questions and answers

**1. Walk me through what happens when a participant answers.**
The browser sends a `submit-answer` WebSocket message with the question ID, the chosen index and the response time. The Bun server loads the question, compares the index with `correctOptionIndex`, inserts an `Answer` row and upserts a `UserQuizScore` row with plus 100 for a correct answer. It replies `answer-recorded` to that participant and sends `answer-submitted` to the host's socket (the host UI does not display it yet). The leaderboard updates because every client polls it every 2 seconds.

**2. Why two backend processes instead of one?**
I wanted to learn Bun's own WebSocket server, so I kept it as a separate entry point next to the Express API. They share the service layer and the database, and nothing else. The downside is that the host's browser has to call both for start, next and end, which is not atomic; I would merge that into the WebSocket server.

**3. How do you keep everyone on the same question?**
The database stores `currentQuestionId`, and the WebSocket server broadcasts `question-changed` with an index it computes from the database order. Every client, the host included, only changes question when that message arrives. Late joiners read `currentQuestion` from the REST response on page load. Earlier, each client counted forward on its own, which could drift.

**4. How is a correct answer decided, and could a user cheat?**
The server decides it, by comparing indexes, so the browser cannot mark itself correct. But there are real gaps: the quiz details endpoint sends the correct index to everyone, and the socket handler does not stop duplicate answers. I would strip answers from that response and add a unique constraint on `(userId, questionId)`.

**5. How does authentication work on a WebSocket?**
The browser gets a Clerk session token and puts it in the URL as `?token=`, because the browser WebSocket API cannot set an `Authorization` header. The server checks it with Clerk's `verifyToken` before upgrading, then loads the user's role from my database and attaches it to the socket. Tokens in URLs can end up in logs; a one-time ticket from the REST API would be safer.

**6. How is the leaderboard ranked?**
By number of correct answers, highest first, then by the sum of response times for those correct answers, lowest first. It is one Prisma `groupBy` on the `Answer` table with two `orderBy` keys and pagination, plus two lookups for names and total answers.

**7. Why is response time measured on the client?**
It was simple: the countdown is already on the client, so response time is `(duration − timeRemaining) × 1000`. It only has 1-second precision and can be faked. The fix is to store when the question was broadcast and measure on the server.

**8. What breaks first under load?**
The polling. Every participant requests the leaderboard and their score every 2 seconds, and the leaderboard is three queries including a `groupBy`. After that, the single WebSocket process with an in-memory room map cannot be scaled out. I would push leaderboard updates over the socket and use Redis for scores and pub/sub.

**9. What happens if the WebSocket server restarts mid-quiz?**
All sockets drop, and the client shows "Disconnected" but does not reconnect. The database still has the current question, answers and scores, so a page reload resumes from `currentQuestionId`. Adding reconnect with resync is on my list.

**10. Why Prisma and PostgreSQL?**
The data is relational: users, quizzes, questions, answers and scores, with foreign keys and uniqueness rules such as one score row per user per quiz. Prisma gives typed queries, migrations, and `groupBy`/`upsert`, which the scoring and leaderboard use directly. I did not do a formal comparison.

**11. Why Clerk instead of your own auth?**
I first had my own JWT auth, then moved to Clerk because I wanted to learn how a hosted auth provider integrates. It gives a sign-in UI and token verification for both Express and raw WebSocket tokens. The trade-off is a dependency on an outside service and a local user table I keep in sync on first request.

**12. What tests do you have?**
None automated. I checked that both apps type-check and the frontend builds, and I ran a live quiz with 4–5 friends. The first tests I would write are for scoring and ranking, and an integration test that runs a whole quiz over WebSockets.

**13. Your landing page says 250k participants and under 50 ms. Is that real?**
No. Those numbers are placeholder text from the landing page design, never measured. The real usage was a test with 4–5 friends. I should remove them.

**14. Who can create a quiz?**
Only users with role `ADMIN`, and I set that role by hand in the database; new users are created as `USER`. Ownership checks then stop one admin from changing another admin's quiz over REST. In hindsight, letting any user host their own quiz would be simpler, because ownership already protects the data.

**15. What would you do differently?**
I would make the WebSocket server the single owner of quiz state: it writes start, next and end to the database and then broadcasts, with server deadlines for each question. I would validate socket messages with Zod like the REST bodies, and write tests from the start.

**16. Why did you remove the client-side score?**
In the commit that added server-side scores, the "You scored" display switched to the server's `UserQuizScore`, so the client `score` state was no longer shown; I deleted it in the next commit. The server is the only place a score should come from.

---

## 18. The 3 weakest points an interviewer is likely to attack

### 1. The quiz is easy to cheat

- **The attack:** "Your comments say the correct answer never goes over the wire. Can't a participant just open dev tools and read it, or send the same correct answer ten times?"
- **Why it is a fair criticism:** `GET /quizzes/:id` returns `correctOptionIndex` and `correctOption` for every question to any signed-in user (`quizService.findQuizDetails`). The WebSocket `submit-answer` handler has no duplicate, membership, active-quiz or current-question check, and there is no unique constraint on `Answer(userId, questionId)`. Each duplicate correct answer adds 100 points. `responseTimeMs` comes from the client.
- **How to answer:** "Yes, that's a real gap. I moved correctness checking to the server and stopped sending question objects over the socket, but the REST details endpoint still includes the answer index, which the UI used to highlight the correct option. The socket handler also trusts the client too much. I'd strip the answer fields for non-owners, send the correct index only after the question closes, add a unique constraint on user and question, and check the quiz state and current question on the server."
- **Likely follow-up:** "How would you measure response time securely?" Store `questionStartedAt` when the server broadcasts a question, compute `now − questionStartedAt` on submit, and reject answers after the deadline.

### 2. It cannot scale out, and state is split across two processes

- **The attack:** "What happens with two WebSocket servers, or when the host's REST call succeeds but the socket message doesn't?"
- **Why it is a fair criticism:** Rooms are an in-memory `Map` in one process (`ws/index.ts:14`). Start, next and end are a REST call plus a separate WebSocket message, both sent by the host's browser (`LiveQuiz.tsx:175-225`). Clients poll the leaderboard every 2 s, and the client has no reconnect logic.
- **How to answer:** "It's built for one WebSocket instance and small rooms; my goal was to learn how Bun handles WebSockets, not to build for scale. The double call is a real weakness: if one call fails, the database and the room disagree. I would move start, next and end into the WebSocket server so it writes the database and then broadcasts. For more instances I'd use Redis pub/sub per quiz, and I'd push leaderboard updates instead of polling."
- **Likely follow-up:** "How do you route a host and participants of one quiz?" With pub/sub you don't need to: any instance can hold any socket, and each instance subscribes to the quiz's channel. Sticky routing by quiz ID is an optimisation.

### 3. Nothing is tested or measured, but the landing page claims numbers

- **The attack:** "Your site says 10k+ quizzes, 250k+ participants, 99.9% uptime and under 50 ms. How did you measure that, and where are your tests?"
- **Why it is a fair criticism:** The numbers are hard-coded placeholders (`Landing.tsx:58-63`). The repo has no tests or CI, and the lint run reports 28 problems. Real use was one informal session with 4–5 friends. Two endpoints are visibly broken (`show-leaderboard` never responds; `/answers` filters on a wrong relation name).
- **How to answer:** "Those landing numbers are placeholder marketing copy and I should remove them; real usage was a test with four or five friends. I verified it by hand and by type-checking and building, but there are no automated tests. This was a learning project and I put the time into getting the real-time flow working. Next I would add service tests for scoring and ranking and a WebSocket integration test, and run them in CI."
- **Likely follow-up:** "What is the first test you'd write?" A ranking test: seed two users with equal correct counts and different response times, and assert the faster one ranks first and that wrong-answer times are ignored.

---

## 19. How to run it

Prerequisites: Bun, a PostgreSQL database, and a Clerk application. Commands are checked against `package.json` files. There are no `.env.example` files in the repo, so create the `.env` files by hand.

```bash
# Backend
cd backend
bun install                 # postinstall runs `prisma generate` into backend/generated/prisma
# create backend/.env with DATABASE_URL, CLERK_SECRET_KEY (and Clerk publishable key), FRONTEND_URL, PORT
bunx prisma migrate dev     # apply the 9 migrations
bun --watch index.ts        # REST API on PORT or 3000  (same as: bun run watch)
bun --watch ws/index.ts     # WebSocket server on 8080 (second terminal)

# Frontend
cd frontend
bun install
# create frontend/.env with VITE_CLERK_PUBLISHABLE_KEY, VITE_API_BASE_URL (no /api/v1 suffix),
# VITE_WS_BASE_URL (ending in /ws, e.g. ws://localhost:8080/ws)
bun run dev                 # Vite on http://localhost:5173
bun run build               # tsc -b && vite build
```

To host a quiz, set your user's `role` to `ADMIN` in the `User` table after your first sign-in.

### Where the README and the code disagree

| README says | Code does |
|---|---|
| WebSocket URL `ws://<host>:8080/ws/<quizId>` | Quiz ID must be path segment 3; frontend uses `<VITE_WS_BASE_URL>/quiz/<quizId>` |
| Frontend env `VITE_API_URL` (with `/api/v1`), `VITE_WS_URL` | Code reads `VITE_API_BASE_URL` and appends `/api/v1`; `VITE_WS_BASE_URL` |
| `cp .env.example .env` | No `.env.example` files exist |
| `POST /auth/register`, `POST /auth/login` | Only `GET /auth/me` and `POST /auth/logout`; sign-up and sign-in are Clerk's UI |
| `GET /quizzes` returns quizzes "for the current user" | Returns all quizzes |
| `GET /quizzes/:id/questions` open to any signed-in user | Owner-only |
| "Live leaderboard tracked in real time" | Polled over REST every 2 s |
| Results with "correct/incorrect counts and percentage" | Per-option counts; percentages computed in the browser; `UserQuizScore.percentage` is always 0 |
| Route list | Omits `/end`, `/next-question`, `/admin`, question CRUD, `/answers`, `/my-answers`, `/my-score`, `/participants` |

---

## 20. Repository map

```
real-time-quiz-app/
├── README.md                       project README (see disagreements above)
├── backend/
│   ├── index.ts                    Express app: CORS, Clerk middleware, routes, listen(PORT||3000)
│   ├── ws/index.ts                 Bun.serve WebSocket server on 8080: auth, rooms, events, scoring
│   ├── controller/
│   │   ├── auth.ts                 /auth/me, /auth/logout
│   │   └── quiz.ts                 all /quizzes routes (~780 lines)
│   ├── middleware/index.ts         findOrCreateUser, authMiddleware, adminMiddleware
│   ├── service/                    quiz, question, answer, leaderboard, result, participant (+ unused authService)
│   ├── validators/index.ts         Zod request schemas
│   ├── models/prisma.ts            PrismaClient with pg adapter, query logging on
│   ├── prisma/schema.prisma        6 models, 2 enums
│   ├── prisma/migrations/          9 migrations (3–25 Feb 2026)
│   ├── config/config.ts            reads JWT_SECRET (unused)
│   └── types/                      Express Request augmentation, Role type
└── frontend/
    ├── vercel.json                 SPA rewrite to /index.html
    └── src/
        ├── App.tsx                 routes, React Query, Vercel analytics
        ├── main.tsx                ClerkProvider
        ├── api/apiClient.ts        Axios + token interceptor, all API calls
        ├── hooks/useQuizWebSocket.ts   socket lifecycle, sendEvent/on
        ├── hooks/useCountdown.ts   1-second countdown
        ├── pages/LiveQuiz.tsx      live phase machine (lobby/question/revealed/finished)
        ├── pages/CreateQuiz.tsx, EditQuiz.tsx, HostDashboard.tsx, JoinQuiz.tsx, QuizResults.tsx
        ├── pages/Landing.tsx       marketing page (placeholder stats)
        ├── components/             QuizCard, JoinForm, ResultCard, QuestionOption, ui/*
        └── data/mock.ts            unused mock data
```

---

## 21. Glossary

- **Broadcast:** send one message to every socket in a room.
- **Cascade delete:** deleting a parent row automatically deletes child rows.
- **Clerk:** hosted sign-in service that issues session JWTs.
- **CORS:** browser rule that limits which websites may call an API.
- **groupBy:** a database query that groups rows and computes counts or sums per group.
- **JWT:** signed token that carries the user's identity.
- **Late join:** opening the live page after the quiz has started.
- **Migration:** a versioned SQL change to the database schema.
- **ORM:** library that maps code objects to database tables (Prisma here).
- **Polling:** re-requesting data on a fixed interval.
- **Prisma adapter (pg):** lets Prisma use the `pg` PostgreSQL driver.
- **React Query:** library that caches server data in the browser and refetches it.
- **Room:** the set of sockets connected to one quiz.
- **SPA rewrite:** hosting rule that serves `index.html` for every path.
- **Upgrade:** turning an HTTP request into a WebSocket connection.
- **Upsert:** update a row if it exists, otherwise insert it.
- **WebSocket:** a long-lived two-way connection between browser and server.
- **Zod:** library that validates data against a schema at runtime.

---

## 22. Numbers worth remembering

| Figure | Value | Source |
|---|---|---|
| REST API port | `PORT` env, default 3000 | `backend/index.ts:24` |
| WebSocket port | 8080, hard-coded | `backend/ws/index.ts:16` |
| Vite dev port | 5173 (default; CORS default origin) | `backend/index.ts:14` |
| Points per correct answer | 100 | `backend/ws/index.ts:126,132` |
| Poll interval (leaderboard, score, participants) | 2 s | `LiveQuiz.tsx:48,55,63` |
| Default question time | 20 s | `CreateQuiz.tsx:45`, `LiveQuiz.tsx:102` |
| `quizDuration` sent on create | 60 (unused) | `CreateQuiz.tsx:129` |
| Join code length | 6 characters, base 36, upper-cased | `lib/utils.ts:16`, `JoinForm.tsx:38` |
| Leaderboard page size | 10 (default) | `controller/quiz.ts:329` |
| Admin answers page size | 50 default, 100 max | `controller/quiz.ts:668-673` |
| Minimum options per question | 2 | `validators/index.ts:24` |
| Data models / migrations | 6 / 9 | `schema.prisma`, `migrations/` |
| Commits | 49 (3 Feb – 3 May 2026; core work 3–25 Feb) | `git log` |
| Frontend JS bundle | 469.51 kB (141.38 kB gzip) | `vite build`, run for this report |
| Lint findings | 28 (26 errors, 2 warnings) | `eslint .`, run for this report |
| Automated tests | 0 | repo |
| Real users tested with | 4–5 friends, informal | my account |
