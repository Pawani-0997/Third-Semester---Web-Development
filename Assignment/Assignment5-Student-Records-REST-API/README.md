# Assignment 5 - Student Records REST API with MongoDB

## Setup
1. Install and start MongoDB locally, or create a MongoDB Atlas database.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set `MONGODB_URI` to your connection string.
4. Run `npm start`. Server: `http://localhost:3005`.

## API routes
- `POST /students` - add a student (returns 201)
- `GET /students` - list all students
- `GET /students?minAge=20` - list students whose age is at least 20
- `GET /students/:id` - get one student by MongoDB ID
- `PUT /students/:id` - update student fields
- `DELETE /students/:id` - delete a student

Example JSON for POST:
```json
{
  "name": "Riya Sharma",
  "email": "riya@example.com",
  "age": 20,
  "course": "B.Tech CSE"
}
```

The schema requires name, unique email, age (minimum 18), and course. `enrollmentDate` defaults to the current date. Never upload your real `.env` file to GitHub; `.gitignore` excludes it.
