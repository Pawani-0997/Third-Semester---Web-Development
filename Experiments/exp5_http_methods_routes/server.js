const http = require('http');

let items = [
  { id: 1, name: 'Item One' },
  { id: 2, name: 'Item Two' }
];

const server = http.createServer((req, res) => {
  const { method, url } = req;
  res.setHeader('Content-Type', 'application/json');

  if (url === '/items' && method === 'GET') {
    res.writeHead(200);
    return res.end(JSON.stringify({ message: 'GET all items', data: items }));
  }

  if (url === '/items' && method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      const newItem = JSON.parse(body || '{}');
      newItem.id = items.length ? items[items.length - 1].id + 1 : 1;
      items.push(newItem);
      res.writeHead(201);
      res.end(JSON.stringify({ message: 'Item created', data: newItem }));
    });
    return;
  }

  if (url.startsWith('/items/') && method === 'PUT') {
    const id = parseInt(url.split('/')[2], 10);
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      const updated = JSON.parse(body || '{}');
      const idx = items.findIndex(item => item.id === id);
      if (idx === -1) {
        res.writeHead(404);
        return res.end(JSON.stringify({ error: 'Item not found' }));
      }
      items[idx] = { ...items[idx], ...updated, id };
      res.writeHead(200);
      res.end(JSON.stringify({ message: 'Item updated', data: items[idx] }));
    });
    return;
  }

  if (url.startsWith('/items/') && method === 'DELETE') {
    const id = parseInt(url.split('/')[2], 10);
    const idx = items.findIndex(item => item.id === id);
    if (idx === -1) {
      res.writeHead(404);
      return res.end(JSON.stringify({ error: 'Item not found' }));
    }
    const deleted = items.splice(idx, 1);
    res.writeHead(200);
    return res.end(JSON.stringify({ message: 'Item deleted', data: deleted[0] }));
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: 'Route not found' }));
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});
