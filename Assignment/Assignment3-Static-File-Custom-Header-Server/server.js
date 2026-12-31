const http = require('http');
const os = require('os');
const PORT = 3003;

const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, `http://${req.headers.host || 'localhost'}`).pathname;

  if (req.method === 'GET' && pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Assignment': 'Assignment 3' });
    return res.end('Hello! Welcome to my Node.js HTTP server.');
  }

  if (req.method === 'GET' && pathname === '/about') {
    const html = `<!DOCTYPE html><html><head><title>About</title></head><body><h1>About This Server</h1><p>This HTML page is served using Node.js built-in http module.</p></body></html>`;
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=60', 'X-Assignment': 'Assignment 3' });
    return res.end(html);
  }

  if (req.method === 'GET' && pathname === '/info') {
    const info = {
      server: 'Node.js built-in HTTP server',
      platform: os.platform(),
      nodeVersion: process.version,
      method: req.method,
      url: req.url,
      clientAddress: req.socket.remoteAddress,
      port: PORT,
      timestamp: new Date().toISOString()
    };
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Assignment': 'Assignment 3' });
    return res.end(JSON.stringify(info, null, 2));
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end('404 Not Found: The requested route does not exist.');
});

server.listen(PORT, () => console.log(`Server URL: http://localhost:${PORT}\nServer running on port ${PORT}`));
