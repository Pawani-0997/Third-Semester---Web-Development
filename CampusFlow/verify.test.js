// Automated E2E verification script (start the server first: npm start)
const BASE = process.env.BASE_URL || 'http://localhost:5050';

async function run() {
  const assert = (cond, msg) => {
    if (!cond) throw new Error('FAILED: ' + msg);
    console.log('PASS:', msg);
  };

  // 1. Health check
  let res = await fetch(`${BASE}/api/health`);
  let data = await res.json();
  assert(res.status === 200 && data.status === 'ok', 'GET /api/health');

  // 2. Meta check
  res = await fetch(`${BASE}/api/students/meta`);
  data = await res.json();
  assert(res.status === 200 && ['mongodb', 'json'].includes(data.storageMode), 'GET /api/students/meta');

  // 3. Create student
  const testRoll = 'E2E_' + Date.now();
  res = await fetch(`${BASE}/api/students`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      rollNo: testRoll,
      name: 'E2E Learner',
      email: `${testRoll.toLowerCase()}@abes.ac.in`,
      course: 'CSE',
      year: 2,
      age: 20,
      status: 'Active'
    })
  });
  const created = await res.json();
  assert(res.status === 201 && created._id, 'POST /api/students');

  // 4. Duplicate rejection
  res = await fetch(`${BASE}/api/students`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      rollNo: testRoll,
      name: 'Dup Learner',
      email: `${testRoll.toLowerCase()}@abes.ac.in`,
      course: 'CSE',
      year: 2,
      age: 20
    })
  });
  assert(res.status === 409, 'Duplicate roll/email rejected (409)');

  // 5. Fetch single student
  res = await fetch(`${BASE}/api/students/${created._id}`);
  assert(res.status === 200, 'GET /api/students/:id');

  // 6. Update student
  res = await fetch(`${BASE}/api/students/${created._id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...created, age: 21, status: 'Graduated' })
  });
  const updated = await res.json();
  assert(res.status === 200 && updated.age === 21, 'PUT /api/students/:id');

  // 7. Stats
  res = await fetch(`${BASE}/api/students/stats`);
  data = await res.json();
  assert(res.status === 200 && typeof data.totalStudents === 'number', 'GET /api/students/stats');

  // 8. Delete student
  res = await fetch(`${BASE}/api/students/${created._id}`, { method: 'DELETE' });
  assert(res.status === 200, 'DELETE /api/students/:id');

  console.log('\nAll E2E tests passed!');
}

run().catch(err => {
  console.error(err.message);
  process.exit(1);
});
