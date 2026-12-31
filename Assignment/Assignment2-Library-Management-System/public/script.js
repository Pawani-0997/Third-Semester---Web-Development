const form = document.getElementById('bookForm');
const list = document.getElementById('bookList');
const message = document.getElementById('message');
const bookId = document.getElementById('bookId');
const fields = ['title', 'author', 'category', 'year'];

async function request(url, options = {}) {
  const response = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Something went wrong.');
  return data;
}

async function loadBooks() {
  try {
    const books = await request('/api/books');
    document.getElementById('bookCount').textContent = `${books.length} book${books.length === 1 ? '' : 's'}`;
    list.innerHTML = '';
    if (!books.length) {
      list.innerHTML = '<tr><td colspan="5">No books available. Add your first book above.</td></tr>';
      return;
    }
    books.forEach(book => {
      const row = document.createElement('tr');
      [book.title, book.author, book.category, book.year].forEach(value => {
        const cell = document.createElement('td'); cell.textContent = value; row.appendChild(cell);
      });
      const actions = document.createElement('td');
      const edit = document.createElement('button'); edit.className = 'edit'; edit.textContent = 'Edit';
      edit.addEventListener('click', () => startEdit(book));
      const del = document.createElement('button'); del.className = 'delete'; del.textContent = 'Delete';
      del.addEventListener('click', () => deleteBook(book.id));
      actions.append(edit, del); row.appendChild(actions); list.appendChild(row);
    });
  } catch (error) { showMessage(error.message, true); }
}

function showMessage(text, isError = false) {
  message.textContent = text; message.style.color = isError ? '#c34d55' : '#3c8a62';
}
function resetForm() {
  form.reset(); bookId.value = '';
  document.getElementById('saveButton').textContent = '＋ Add book';
  document.getElementById('cancelButton').classList.add('hidden');
}
function startEdit(book) {
  bookId.value = book.id;
  fields.forEach(field => document.getElementById(field).value = book[field]);
  document.getElementById('saveButton').textContent = 'Save changes';
  document.getElementById('cancelButton').classList.remove('hidden');
  showMessage(`Editing: ${book.title}`);
  form.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const data = Object.fromEntries(fields.map(field => [field, document.getElementById(field).value]));
  const id = bookId.value;
  try {
    await request(id ? `/api/books/${id}` : '/api/books', {
      method: id ? 'PUT' : 'POST', body: JSON.stringify(data)
    });
    resetForm(); await loadBooks(); showMessage(id ? 'Book updated successfully.' : 'Book added successfully.');
  } catch (error) { showMessage(error.message, true); }
});

async function deleteBook(id) {
  if (!confirm('Are you sure you want to delete this book?')) return;
  try { await request(`/api/books/${id}`, { method: 'DELETE' }); await loadBooks(); showMessage('Book deleted successfully.'); }
  catch (error) { showMessage(error.message, true); }
}
document.getElementById('cancelButton').addEventListener('click', resetForm);
loadBooks();
