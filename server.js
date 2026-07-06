const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 5000;
const ROOT = path.join(__dirname, 'selFitness');

const MIME = {
  '.html': 'text/html',
  '.css':  'text/css',
  '.js':   'application/javascript',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png':  'image/png',
  '.gif':  'image/gif',
  '.svg':  'image/svg+xml',
  '.ico':  'image/x-icon',
  '.woff': 'font/woff',
  '.woff2':'font/woff2',
  '.webp': 'image/webp',
};

/* Cache durations in seconds — CSS/JS not cached so updates show immediately */
const CACHE = {
  '.html': 0,
  '.css':  0,
  '.js':   0,
  '.jpg':  2592000,
  '.jpeg': 2592000,
  '.png':  2592000,
  '.gif':  2592000,
  '.svg':  2592000,
  '.webp': 2592000,
  '.woff': 31536000,
  '.woff2':31536000,
  '.ico':  86400,
};

function getCacheHeader(ext) {
  const maxAge = CACHE[ext];
  if (!maxAge) return { 'Cache-Control': 'no-cache, no-store, must-revalidate' };
  return { 'Cache-Control': `public, max-age=${maxAge}, immutable` };
}

const server = http.createServer((req, res) => {
  let urlPath = req.url.split('?')[0];
  if (urlPath === '/') urlPath = '/index.html';

  const filePath = path.join(ROOT, urlPath);

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      const fallback = path.join(ROOT, 'index.html');
      fs.readFile(fallback, (e2, d2) => {
        if (e2) { res.writeHead(404); return res.end('Not found'); }
        res.writeHead(200, {
          'Content-Type': 'text/html',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
        });
        res.end(d2);
      });
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      ...getCacheHeader(ext),
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'SAMEORIGIN',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    });
    res.end(data);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Frontend running at http://0.0.0.0:${PORT}`);
});
