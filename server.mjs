import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, 'dist');
const PORT = Number(process.env.PORT) || 5174;
const HOST = '0.0.0.0';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function serveFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Internal Server Error');
      return;
    }

    const isHashedAsset = filePath.includes(`${path.sep}assets${path.sep}`);
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': data.length,
      'Cache-Control': isHashedAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(reqUrl.pathname);

  // Health check route for Render
  if (pathname === '/route') {
    if (req.method === 'HEAD') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end();
      return;
    }
    sendJson(res, 200, {
      status: 'ok',
      service: 'punjab-birth-form-autofill',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
    return;
  }

  // Free English-to-Punjabi transliteration / translation proxy (no server storage)
  if (pathname === '/api/punjabi') {
    const text = (reqUrl.searchParams.get('text') || '').trim();
    const mode = reqUrl.searchParams.get('mode') === 'translate' ? 'translate' : 'transliterate';
    if (!text) {
      sendJson(res, 200, { punjabi: '' });
      return;
    }

    try {
      if (mode === 'translate') {
        const gtxUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=pa&dt=t&q=${encodeURIComponent(text)}`;
        const upstream = await fetch(gtxUrl);
        if (!upstream.ok) throw new Error(`Upstream ${upstream.status}`);
        const json = await upstream.json();
        const translated = Array.isArray(json?.[0])
          ? json[0].map((seg) => seg?.[0] || '').join('').trim()
          : '';
        sendJson(res, 200, { punjabi: translated || text, mode });
      } else {
        const itUrl = `https://inputtools.google.com/request?text=${encodeURIComponent(text)}&itc=pa-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8&app=demopage`;
        const upstream = await fetch(itUrl);
        if (!upstream.ok) throw new Error(`Upstream ${upstream.status}`);
        const json = await upstream.json();
        const candidate = json?.[1]?.[0]?.[1]?.[0];
        sendJson(res, 200, { punjabi: typeof candidate === 'string' && candidate ? candidate : text, mode });
      }
    } catch {
      sendJson(res, 502, { error: 'Upstream Punjabi service unavailable' });
    }
    return;
  }

  // Prevent path traversal outside dist/
  const relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const safeRelPath = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
  const targetPath = path.join(DIST_DIR, safeRelPath);

  if (!targetPath.startsWith(DIST_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(targetPath, (err, stats) => {
    if (!err && stats.isFile()) {
      serveFile(res, targetPath);
      return;
    }

    // SPA fallback to index.html for client-side routes
    const indexPath = path.join(DIST_DIR, 'index.html');
    fs.stat(indexPath, (indexErr) => {
      if (indexErr) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Build not found. Run "npm run build" first.');
        return;
      }
      serveFile(res, indexPath);
    });
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT} (health: /route)`);
});
