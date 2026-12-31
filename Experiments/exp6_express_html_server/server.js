const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

function serveHTML(res, filename) {
  const filePath = path.join(__dirname, 'public', filename);
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) {
      res.status(500).send('Internal Server Error');
      return;
    }
    res.status(200).type('text/html').send(data);
  });
}

app.get('/', (req, res) => serveHTML(res, 'index.html'));
app.get('/about', (req, res) => serveHTML(res, 'about.html'));
app.get('/contact', (req, res) => serveHTML(res, 'contact.html'));

app.listen(PORT, () => {
  console.log(`Express HTML server running at http://localhost:${PORT}/`);
});
