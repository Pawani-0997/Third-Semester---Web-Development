const express = require('express');
const path = require('path');
const app = express();
const PORT = 3002;
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let books = [
  { id: 1, title: 'Wings of Fire', author: 'A. P. J. Abdul Kalam', category: 'Biography', year: 1999 },
  { id: 2, title: 'The Alchemist', author: 'Paulo Coelho', category: 'Fiction', year: 1988 },
  { id: 3, title: 'Atomic Habits', author: 'James Clear', category: 'Self-help', year: 2018 }
];
let nextId = 4;

app.get('/api/books', (req, res) => res.json(books));
app.post('/api/books', (req, res) => {
  const { title, author, category, year } = req.body;
  if (!title?.trim() || !author?.trim() || !category?.trim() || !Number.isInteger(Number(year))) {
    return res.status(400).json({ message: 'Enter a title, author, category and valid publication year.' });
  }
  const book = { id: nextId++, title: title.trim(), author: author.trim(), category: category.trim(), year: Number(year) };
  books.push(book);
  res.status(201).json(book);
});
app.put('/api/books/:id', (req, res) => {
  const book = books.find(b => b.id === Number(req.params.id));
  if (!book) return res.status(404).json({ message: 'Book not found.' });
  const { title, author, category, year } = req.body;
  if (year !== undefined && !Number.isInteger(Number(year))) return res.status(400).json({ message: 'Publication year must be a number.' });
  if (title !== undefined) book.title = title.trim();
  if (author !== undefined) book.author = author.trim();
  if (category !== undefined) book.category = category.trim();
  if (year !== undefined) book.year = Number(year);
  res.json(book);
});
app.delete('/api/books/:id', (req, res) => {
  const index = books.findIndex(b => b.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: 'Book not found.' });
  books.splice(index, 1);
  res.json({ message: 'Book deleted successfully.' });
});
app.listen(PORT, () => console.log(`Library app running at http://localhost:${PORT}`));
