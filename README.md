# 🏋️ Gym Workout Tracker

A full-stack **client-server application** for managing gym workouts, built for the **Data Transmission Laboratory** at the Technical University of Cluj-Napoca.

The application demonstrates **HTTP-based communication** between a Vue.js frontend and a Node.js + Express backend, with full **CRUD operations**, **SQLite database persistence**, and a **statistics dashboard**.

---

## ✨ Features

- ✅ **Full CRUD** (Create, Read, Update, Delete) operations
- ✅ **HTTP REST API** (GET, POST, PUT, DELETE)
- ✅ **SQLite database** persistence (`workouts.db`)
- ✅ **Server-side validation** with detailed error messages
- ✅ **Vue.js reactive frontend**
- ✅ **Search, filter & sort** workouts (by name, type, difficulty)
- ✅ **Statistics dashboard** with Chart.js (doughnut + bar charts)
- ✅ **CORS-enabled** backend
- ✅ **Postman collection** included for API testing
- ✅ **10 product characteristics** per workout

---

## 🗂️ Project Structure

```
gym-tracker/
├── backend/
│   ├── api.js              # Express app config (CORS, body-parser)
│   ├── db.js               # SQLite database layer (CRUD + stats queries)
│   ├── validation.js       # Server-side validation
│   ├── run.js              # Server entry point with all routes
│   ├── workouts.db         # SQLite database (auto-created on first run)
│   └── package.json
├── frontend/
│   ├── index.html          # Vue.js UI (dashboard, form, table)
│   ├── app.js              # Vue logic + axios HTTP calls + Chart.js
│   └── style.css           # Styling
├── postman/
│   └── gym-tracker.postman_collection.json
├── .gitignore
└── README.md
```

---

## 📦 The 10 Workout Characteristics

| # | Field | Type | Description |
|---|---|---|---|
| 1 | `id` | INTEGER | Unique auto-incremented primary key |
| 2 | `name` | TEXT | Workout name (e.g. "Push Day A") |
| 3 | `type` | TEXT | Strength / Cardio / Flexibility / HIIT |
| 4 | `difficulty` | TEXT | Beginner / Intermediate / Advanced |
| 5 | `duration` | INTEGER | Duration in minutes |
| 6 | `calories` | INTEGER | Estimated calories burned |
| 7 | `exercises` | INTEGER | Number of exercises |
| 8 | `equipment` | TEXT | Equipment needed |
| 9 | `notes` | TEXT | Free-text notes |
| 10 | `date` | TEXT | Date (YYYY-MM-DD) |

---

## 🚀 How to Run

### 1. Start the backend

```bash
cd backend
npm install
node run.js
```

The server starts on **http://localhost:3000**.
On the first run, `workouts.db` is automatically created and seeded with 5 example workouts.

### 2. Start the frontend

In a new terminal:

```bash
cd frontend
npx http-server -p 8080
```

(or use any static server, e.g. VS Code Live Server)

Open **http://localhost:8080** in your browser.

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Status / endpoint list |
| GET | `/workouts` | Get all workouts |
| GET | `/workouts/:id` | Get one workout by id |
| POST | `/workouts` | Create a new workout |
| PUT | `/workouts/:id` | Update a workout (supports partial updates) |
| DELETE | `/workouts/:id` | Delete a workout |
| GET | `/stats` | Get aggregated statistics |

---

## 🧪 Testing with Postman

A ready-to-import Postman collection is in `postman/gym-tracker.postman_collection.json`.

**Steps to import:**
1. Open Postman
2. Click `Import` (top left)
3. Drag & drop the file `postman/gym-tracker.postman_collection.json`
4. The "Gym Workout Tracker API" collection appears in the sidebar with 8 ready-to-run requests

The collection includes:
- All 5 CRUD endpoints with example bodies
- A statistics request
- A **validation test** request showing how the API rejects invalid input with a 400 response

### Quick examples (cURL)

```bash
# GET all workouts
curl http://localhost:3000/workouts

# CREATE a workout
curl -X POST http://localhost:3000/workouts \
  -H "Content-Type: application/json" \
  -d '{"name":"Leg Day","type":"Strength","difficulty":"Advanced","duration":75,"calories":550,"exercises":7,"equipment":"Squat rack","notes":"Heavy day","date":"2026-05-19"}'

# UPDATE (partial)
curl -X PUT http://localhost:3000/workouts/1 \
  -H "Content-Type: application/json" \
  -d '{"duration":70}'

# DELETE
curl -X DELETE http://localhost:3000/workouts/1

# STATS
curl http://localhost:3000/stats
```

---

## ❓ Q&A — Concepts behind the project

### What is client-server architecture?
A distributed system where **clients** (browser running Vue.js) request resources from a **server** (Node.js + Express) over a network. The two communicate via HTTP.

### What is CRUD?
**C**reate, **R**ead, **U**pdate, **D**elete — the four basic operations on persistent data. They map to HTTP verbs: **POST, GET, PUT, DELETE**.

### What are HTTP methods?
HTTP (HyperText Transfer Protocol) is a stateless request-response protocol:
- **GET** — retrieve data (no body, safe & idempotent)
- **POST** — create new data (with body)
- **PUT** — update existing data (with body, idempotent)
- **DELETE** — remove data

### What is CORS and why do we need it?
CORS (Cross-Origin Resource Sharing) is a browser security mechanism that blocks cross-origin requests by default. Since the frontend (port 8080) and backend (port 3000) are different origins, we use the `cors` middleware on the server to set HTTP headers allowing the frontend to call the API.

### Why SQLite (via sql.js) instead of JSON?
SQLite provides:
- **ACID transactions** (atomic operations, no data corruption on crash)
- **SQL queries** (joins, aggregations, sorting at DB level)
- **Better performance** for larger datasets
- **Indexed primary keys** (auto-increment ids handled by the DB)

We use `sql.js` — a pure-JavaScript port of SQLite — so there's **no native compilation required**. It works on any system where Node.js works (Windows, Mac, Linux) without needing build tools.

The JSON file approach (shown in Lab 2) is simpler but doesn't scale and risks data corruption on concurrent writes.

### How does the database persistence work?
- `db.js` uses `sql.js` to load `workouts.db` into memory on startup
- On startup, the `workouts` table is created (with `CREATE TABLE IF NOT EXISTS`) and seeded if empty
- Every CRUD route calls prepared SQL statements (`INSERT`, `UPDATE`, `SELECT`, `DELETE`)
- After every write, the in-memory database is exported and saved to `workouts.db` on disk
- Data survives server restarts because it's saved in the `.db` file

### What is Vue.js?
A reactive JavaScript framework for building UIs. Key features used here:
- **`v-model`** — two-way data binding between inputs and the model
- **`v-for`** — list rendering (workouts table)
- **`v-on:click`** — event handlers
- **`computed`** properties — derive `filteredWorkouts` automatically from `workouts` + `filters`

### What is axios?
A promise-based HTTP client used in the browser. We use it instead of raw `fetch` because it auto-parses JSON, has simpler error handling, and a cleaner API.

### What is Express?
A minimal web framework for Node.js used to define HTTP routes (e.g. `api.get('/workouts', ...)`).

### What is body-parser?
Express middleware that parses incoming JSON request bodies, making them available as `request.body`.

### How does validation work?
Two layers of validation:
1. **Client-side** (`app.js`): basic checks before sending (name required, date required)
2. **Server-side** (`validation.js`): comprehensive checks — type whitelist, difficulty whitelist, numeric ranges, date format. Returns `400 Bad Request` with a detailed error list if validation fails.

### How do the charts work?
- The backend has a `/stats` endpoint that runs SQL `GROUP BY` queries
- The frontend fetches stats and uses **Chart.js** to render:
  - A **doughnut chart** showing workouts by type
  - A **bar chart** showing workouts by difficulty
- Charts auto-refresh after every CRUD operation

### Why use HTTP over WebSocket here?
HTTP is **unidirectional** (client requests, server responds), which is ideal for CRUD operations where every interaction is initiated by the client. WebSocket would be more appropriate for **real-time bidirectional** communication (e.g. chat, live notifications).

### What is `npm install`?
Reads `package.json` and downloads all listed dependencies into `node_modules/`. The exact versions installed are recorded in `package-lock.json` for reproducibility.

---

## 📚 Notes

- Built using patterns from **Lab 2** (Express + Vue + axios)
- Extended with SQLite, validation, search/filter, statistics dashboard, and a Postman collection for grade 10
- All HTTP methods (GET, POST, PUT, DELETE) are demonstrated
- Data persists across server restarts

---

## 👨‍💻 Author

Project for the **Data Transmission Laboratory**, Technical University of Cluj-Napoca.
