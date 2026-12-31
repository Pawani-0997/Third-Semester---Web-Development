# CampusFlow — Student Management System (FSD Mini Project)

A full-stack Student Management System (SMS) built with Node.js, Express.js, MongoDB (Mongoose), and a responsive HTML/CSS/JS dashboard with automatic local JSON fallback (`data/students.json`).

## Run Locally (No Setup Required)
```bash
npm install
npm start
```
Open `http://localhost:5050`.

## Run with MongoDB
1. Copy `.env.example` to `.env`
2. Set `MONGO_URI=mongodb://127.0.0.1:27017/studentDB` (or your MongoDB Atlas URI)
3. Start: `npm start`

## Run with Docker Compose
```bash
docker compose up --build
```

## Run Automated E2E Tests
With the server running in another terminal:
```bash
node verify.test.js
```
