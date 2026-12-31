Experiment 10: Push MongoDB + Express Project to GitHub
# CampusFlow — Student Management System (FSD Mini Project)

A full-stack **Student Management System (SMS)** built with **Node.js**, **Express.js**, **MongoDB (Mongoose)**, and a modern responsive **HTML/CSS/JS** dashboard.  
Inspired by Value-Added Experiments 11 & 12 of **B.Tech III Semester FSD Workshop-I (25VA351)**.

## Live Demo
- **Deployed App:** [https://campusflow-fve3.onrender.com/](https://campusflow-fve3.onrender.com/)
- **Health Check:** [https://campusflow-fve3.onrender.com/api/health](https://campusflow-fve3.onrender.com/api/health)

---

## Features
- **Full CRUD REST API:** Create, read, update, and delete student records with duplicate roll-number and email validation (`409 Conflict`).
- **Smart Dual Storage Mode:**
  - Connects to **MongoDB Atlas** (or local MongoDB) when `MONGO_URI` is configured.
  - Automatically falls back to **local JSON persistence** (`data/students.json`) if MongoDB isn't configured or reachable.
- **Modern Dashboard UI:**
  - Live KPI cards (Total Students, Active Students, Courses Offered, Average Age)
  - Real-time search & filters (Course, Year, Status)
  - Add / Edit modal with validation & Delete confirmation modal
  - Export to CSV
  - Dark / Light theme toggle
  - Active storage indicator pill (`Storage: MongoDB` or `Storage: Local JSON`)
  - Keyboard shortcuts: `/` focuses search, `Esc` closes any open modal
- **Docker & Cloud Ready:** Includes `Dockerfile`, `docker-compose.yml`, and `render.yaml`.

---

## Run Locally (No Setup Required)
```bash
npm install
npm start
```
Open `http://localhost:5050` in your browser. It runs immediately in **Local JSON** mode.

---

## Run with MongoDB Atlas
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Set your environment variables in `.env` (replace `<password>` with your URL-encoded password — e.g., encode `@` as `%40`):
   ```env
   PORT=5050
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.ylc3ce6.mongodb.net/studentDB?retryWrites=true&w=majority
   ```
   > **Security Note:** Never commit your real password or `.env` file to GitHub. `.env` is already listed in `.gitignore`.
3. Start the server:
   ```bash
   npm start
   ```

---

## Run with Docker Compose
```bash
docker compose up --build
```

---

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/students` | List students with stats & filters (`?search=&course=&year=&status=&sortBy=&order=&page=&limit=`) |
| `GET` | `/api/students/:id` | Fetch a single student profile |
| `POST` | `/api/students` | Add a new student |
| `POST` | `/api/students/bulk` | Bulk import multiple student records |
| `PUT` | `/api/students/:id` | Update a student record |
| `DELETE` | `/api/students/:id` | Delete a student record |
| `GET` | `/api/students/stats` | Analytics breakdown by course, status, and year |
| `GET` | `/api/students/meta` | Active storage mode (`mongodb` or `json`) |
| `GET` | `/api/health` | Health check |

---

## Automated E2E Testing
Run the included end-to-end verification script against your local server:
```bash
node verify.test.js
```
Or run it directly against the **live Render deployment**:
- **PowerShell (Windows):**
  ```powershell
  $env:BASE_URL="https://campusflow-fve3.onrender.com"; node verify.test.js
  ```
- **Bash / macOS / Linux:**
  ```bash
  BASE_URL="https://campusflow-fve3.onrender.com" node verify.test.js
  ```
