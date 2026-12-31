let currentStudents = [];
let pendingDeleteId = null;

const el = (id) => document.getElementById(id);

async function fetchStudents() {
  const params = new URLSearchParams({
    search: el('searchInput').value.trim(),
    course: el('courseFilter').value,
    year: el('yearFilter').value,
    status: el('statusFilter').value
  });
  const res = await fetch(`/api/students?${params}`);
  const data = await res.json();
  currentStudents = data.students || [];

  el('storagePill').textContent =
    data.storageMode === 'mongodb' ? 'Storage: MongoDB' : 'Storage: Local JSON';

  el('kpiTotal').textContent = data.stats.totalStudents;
  el('kpiActive').textContent = data.stats.activeStudents;
  el('kpiCourses').textContent = data.stats.coursesOffered;
  el('kpiAvgAge').textContent = data.stats.averageAge;

  renderTable(currentStudents);
}

function renderTable(list) {
  const tbody = el('studentTableBody');
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="8" class="empty">No matching student records found.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(s => {
    const badgeClass =
      s.status === 'Active' ? 'badge-active' :
      s.status === 'Graduated' ? 'badge-graduated' : 'badge-inactive';
    return `
      <tr>
        <td>${escapeHtml(s.rollNo)}</td>
        <td><strong>${escapeHtml(s.name)}</strong></td>
        <td>${escapeHtml(s.email)}</td>
        <td>${escapeHtml(s.course)}</td>
        <td>${s.year}</td>
        <td>${s.age}</td>
        <td><span class="badge ${badgeClass}">${escapeHtml(s.status)}</span></td>
        <td>
          <button class="btn btn-sm" onclick="openEditModal('${s._id}')">Edit</button>
          <button class="btn btn-sm btn-danger" onclick="openDeleteModal('${s._id}', '${escapeHtml(s.name)}')">Delete</button>
        </td>
      </tr>
    `;
  }).join('');
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function openAddModal() {
  el('modalTitle').textContent = 'Add Student';
  el('studentForm').reset();
  el('studentId').value = '';
  el('formError').textContent = '';
  el('studentModal').classList.add('open');
}

function openEditModal(id) {
  const s = currentStudents.find(item => item._id === id);
  if (!s) return;
  el('modalTitle').textContent = 'Edit Student';
  el('studentId').value = s._id;
  el('rollNo').value = s.rollNo;
  el('name').value = s.name;
  el('email').value = s.email;
  el('course').value = s.course;
  el('year').value = s.year;
  el('age').value = s.age;
  el('status').value = s.status;
  el('formError').textContent = '';
  el('studentModal').classList.add('open');
}

function openDeleteModal(id, name) {
  pendingDeleteId = id;
  el('deletePrompt').textContent = `Are you sure you want to delete "${name}"?`;
  el('deleteModal').classList.add('open');
}

function closeModals() {
  el('studentModal').classList.remove('open');
  el('deleteModal').classList.remove('open');
  pendingDeleteId = null;
}

el('addStudentBtn').addEventListener('click', openAddModal);
el('cancelModalBtn').addEventListener('click', closeModals);
el('cancelDeleteBtn').addEventListener('click', closeModals);

el('studentForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = el('studentId').value;
  const payload = {
    rollNo: el('rollNo').value.trim(),
    name: el('name').value.trim(),
    email: el('email').value.trim(),
    course: el('course').value,
    year: Number(el('year').value),
    age: Number(el('age').value),
    status: el('status').value
  };

  const url = id ? `/api/students/${id}` : '/api/students';
  const method = id ? 'PUT' : 'POST';

  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) {
    el('formError').textContent = data.error || 'Failed to save student.';
    return;
  }
  closeModals();
  fetchStudents();
});

el('confirmDeleteBtn').addEventListener('click', async () => {
  if (!pendingDeleteId) return;
  await fetch(`/api/students/${pendingDeleteId}`, { method: 'DELETE' });
  closeModals();
  fetchStudents();
});

el('exportCsvBtn').addEventListener('click', () => {
  const headers = ['Roll No', 'Name', 'Email', 'Course', 'Year', 'Age', 'Status'];
  const rows = currentStudents.map(s => [
    s.rollNo, s.name, s.email, s.course, s.year, s.age, s.status
  ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'campusflow_students.csv';
  a.click();
});

// Theme toggle
el('themeToggle').addEventListener('click', () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
  el('themeToggle').textContent = isDark ? 'Dark Mode' : 'Light Mode';
});

// Live search & filters
['searchInput', 'courseFilter', 'yearFilter', 'statusFilter'].forEach(id => {
  el(id).addEventListener('input', fetchStudents);
  el(id).addEventListener('change', fetchStudents);
});

// Keyboard shortcuts: / focuses search, Esc closes modals
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
    e.preventDefault();
    el('searchInput').focus();
  }
  if (e.key === 'Escape') closeModals();
});

fetchStudents();
