require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
const Student = require('./models/Student');

const app = express();
const PORT = process.env.PORT || 5050;
const MONGO_URI = process.env.MONGO_URI || '';
const DATA_FILE = path.join(__dirname, 'data', 'students.json');

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));

let storageMode = 'json'; // 'mongodb' or 'json'

// --- JSON Persistence Helpers ---
function ensureDataFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]', 'utf8');
}

function readJsonStudents() {
  ensureDataFile();
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeJsonStudents(list) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), 'utf8');
}

function computeStats(list) {
  const total = list.length;
  const active = list.filter(s => s.status === 'Active').length;
  const courses = [...new Set(list.map(s => s.course))];
  const avgAge = total
    ? Number((list.reduce((sum, s) => sum + Number(s.age || 0), 0) / total).toFixed(1))
    : 0;

  const byCourse = {};
  const byStatus = {};
  const byYear = {};
  list.forEach(s => {
    byCourse[s.course] = (byCourse[s.course] || 0) + 1;
    byStatus[s.status] = (byStatus[s.status] || 0) + 1;
    byYear[s.year] = (byYear[s.year] || 0) + 1;
  });

  return {
    totalStudents: total,
    activeStudents: active,
    coursesOffered: courses.length,
    averageAge: avgAge,
    byCourse,
    byStatus,
    byYear
  };
}

function filterAndSort(list, query) {
  let result = [...list];
  const { search, course, year, status, sortBy = 'createdAt', order = 'desc' } = query;

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    result = result.filter(s =>
      String(s.name).toLowerCase().includes(q) ||
      String(s.rollNo).toLowerCase().includes(q) ||
      String(s.email).toLowerCase().includes(q) ||
      String(s.course).toLowerCase().includes(q)
    );
  }
  if (course && course !== 'All') {
    result = result.filter(s => s.course === course);
  }
  if (year && year !== 'All') {
    result = result.filter(s => Number(s.year) === Number(year));
  }
  if (status && status !== 'All') {
    result = result.filter(s => s.status === status);
  }

  result.sort((a, b) => {
    const valA = a[sortBy] ?? '';
    const valB = b[sortBy] ?? '';
    if (typeof valA === 'number' && typeof valB === 'number') {
      return order === 'asc' ? valA - valB : valB - valA;
    }
    return order === 'asc'
      ? String(valA).localeCompare(String(valB))
      : String(valB).localeCompare(String(valA));
  });

  return result;
}

async function getAllRawStudents() {
  if (storageMode === 'mongodb') {
    const docs = await Student.find().lean();
    return docs.map(d => ({ ...d, _id: String(d._id) }));
  }
  return readJsonStudents();
}

// --- API Routes ---

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'CampusFlow SMS', storageMode, timestamp: new Date().toISOString() });
});

app.get('/api/students/meta', (req, res) => {
  res.json({ storageMode });
});

app.get('/api/students/stats', async (req, res) => {
  try {
    const all = await getAllRawStudents();
    res.json({ storageMode, ...computeStats(all) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/students
app.get('/api/students', async (req, res) => {
  try {
    const all = await getAllRawStudents();
    const filtered = filterAndSort(all, req.query);
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 50);
    const start = (page - 1) * limit;
    const paginated = filtered.slice(start, start + limit);

    res.json({
      storageMode,
      stats: computeStats(all),
      totalFiltered: filtered.length,
      page,
      limit,
      students: paginated
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/students/:id
app.get('/api/students/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (storageMode === 'mongodb') {
      const student = await Student.findById(id).lean();
      if (!student) return res.status(404).json({ error: 'Student not found' });
      return res.json({ ...student, _id: String(student._id) });
    }
    const student = readJsonStudents().find(s => String(s._id) === id);
    if (!student) return res.status(404).json({ error: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(400).json({ error: 'Invalid student ID' });
  }
});

// POST /api/students
app.post('/api/students', async (req, res) => {
  try {
    const { rollNo, name, email, course, year, age, status = 'Active' } = req.body;
    if (!rollNo || !name || !email || !course || !year || !age) {
      return res.status(400).json({ error: 'All fields (rollNo, name, email, course, year, age) are required.' });
    }

    if (storageMode === 'mongodb') {
      const created = await Student.create({
        rollNo: String(rollNo).trim(),
        name: String(name).trim(),
        email: String(email).trim().toLowerCase(),
        course: String(course).trim(),
        year: Number(year),
        age: Number(age),
        status
      });
      return res.status(201).json(created);
    }

    const list = readJsonStudents();
    const normRoll = String(rollNo).trim();
    const normEmail = String(email).trim().toLowerCase();
    if (list.some(s => s.rollNo === normRoll || s.email.toLowerCase() === normEmail)) {
      return res.status(409).json({ error: 'A student with this roll number or email already exists.' });
    }

    const newStudent = {
      _id: 'stu_' + crypto.randomUUID().slice(0, 8),
      rollNo: normRoll,
      name: String(name).trim(),
      email: normEmail,
      course: String(course).trim(),
      year: Number(year),
      age: Number(age),
      status,
      createdAt: new Date().toISOString()
    };
    list.unshift(newStudent);
    writeJsonStudents(list);
    res.status(201).json(newStudent);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Duplicate roll number or email.' });
    }
    res.status(400).json({ error: err.message });
  }
});

// POST /api/students/bulk
app.post('/api/students/bulk', async (req, res) => {
  try {
    const records = Array.isArray(req.body) ? req.body : req.body.students;
    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ error: 'Provide a non-empty array of student records.' });
    }

    const inserted = [];
    const skipped = [];

    if (storageMode === 'mongodb') {
      for (const rec of records) {
        try {
          const doc = await Student.create({
            rollNo: String(rec.rollNo).trim(),
            name: String(rec.name).trim(),
            email: String(rec.email).trim().toLowerCase(),
            course: String(rec.course).trim(),
            year: Number(rec.year),
            age: Number(rec.age),
            status: rec.status || 'Active'
          });
          inserted.push(doc);
        } catch (e) {
          skipped.push({ rollNo: rec.rollNo, reason: e.code === 11000 ? 'Duplicate' : e.message });
        }
      }
      return res.status(201).json({ insertedCount: inserted.length, skippedCount: skipped.length, skipped });
    }

    const list = readJsonStudents();
    for (const rec of records) {
      if (!rec.rollNo || !rec.name || !rec.email) {
        skipped.push({ rollNo: rec.rollNo || 'unknown', reason: 'Missing required fields' });
        continue;
      }
      const normRoll = String(rec.rollNo).trim();
      const normEmail = String(rec.email).trim().toLowerCase();
      if (list.some(s => s.rollNo === normRoll || s.email.toLowerCase() === normEmail)) {
        skipped.push({ rollNo: normRoll, reason: 'Duplicate rollNo or email' });
        continue;
      }
      const item = {
        _id: 'stu_' + crypto.randomUUID().slice(0, 8),
        rollNo: normRoll,
        name: String(rec.name).trim(),
        email: normEmail,
        course: String(rec.course || 'CSE').trim(),
        year: Number(rec.year || 1),
        age: Number(rec.age || 19),
        status: rec.status || 'Active',
        createdAt: new Date().toISOString()
      };
      list.unshift(item);
      inserted.push(item);
    }
    writeJsonStudents(list);
    res.status(201).json({ insertedCount: inserted.length, skippedCount: skipped.length, skipped });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/students/:id
app.put('/api/students/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { rollNo, name, email, course, year, age, status } = req.body;

    if (storageMode === 'mongodb') {
      const updated = await Student.findByIdAndUpdate(
        id,
        { rollNo, name, email, course, year: Number(year), age: Number(age), status },
        { new: true, runValidators: true }
      );
      if (!updated) return res.status(404).json({ error: 'Student not found' });
      return res.json(updated);
    }

    const list = readJsonStudents();
    const idx = list.findIndex(s => String(s._id) === id);
    if (idx === -1) return res.status(404).json({ error: 'Student not found' });

    const normRoll = rollNo ? String(rollNo).trim() : list[idx].rollNo;
    const normEmail = email ? String(email).trim().toLowerCase() : list[idx].email;
    const dup = list.some((s, i) => i !== idx && (s.rollNo === normRoll || s.email.toLowerCase() === normEmail));
    if (dup) {
      return res.status(409).json({ error: 'Another student already uses that roll number or email.' });
    }

    list[idx] = {
      ...list[idx],
      rollNo: normRoll,
      name: name ? String(name).trim() : list[idx].name,
      email: normEmail,
      course: course ? String(course).trim() : list[idx].course,
      year: year !== undefined ? Number(year) : list[idx].year,
      age: age !== undefined ? Number(age) : list[idx].age,
      status: status || list[idx].status,
      updatedAt: new Date().toISOString()
    };
    writeJsonStudents(list);
    res.json(list[idx]);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Duplicate roll number or email.' });
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/students/:id
app.delete('/api/students/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (storageMode === 'mongodb') {
      const deleted = await Student.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ error: 'Student not found' });
      return res.json({ message: 'Student deleted', student: deleted });
    }

    const list = readJsonStudents();
    const idx = list.findIndex(s => String(s._id) === id);
    if (idx === -1) return res.status(404).json({ error: 'Student not found' });
    const [removed] = list.splice(idx, 1);
    writeJsonStudents(list);
    res.json({ message: 'Student deleted', student: removed });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Catch-all for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

async function startServer() {
  if (MONGO_URI) {
    try {
      await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 3000 });
      storageMode = 'mongodb';
      console.log('Connected to MongoDB successfully.');
    } catch (err) {
      storageMode = 'json';
      console.warn('MongoDB unreachable — falling back to local JSON storage (data/students.json).');
    }
  } else {
    storageMode = 'json';
    console.log('No MONGO_URI provided — running in local JSON storage mode (data/students.json).');
  }

  app.listen(PORT, () => {
    console.log(`CampusFlow server running at http://localhost:${PORT} [${storageMode.toUpperCase()}]`);
  });
}

startServer();
