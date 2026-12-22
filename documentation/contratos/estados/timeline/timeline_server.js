// Zero-dependency local persistence server for LaboreBox Timeline
// Serves index.html and reads/writes crm.json, app.json, backend.json in this same folder.
const http = require('http');
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const PORT = Number(process.env.TIMELINE_PORT || 4321);
const ALLOWED_ENVS = new Set(['crm', 'app', 'backend']);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
};

function rebuildSeed() {
  const seed = {};
  for (const env of ALLOWED_ENVS) {
    const filePath = path.join(DIR, `${env}.json`);
    if (fs.existsSync(filePath)) {
      seed[env] = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  }
  const banner = '// Auto-generated mirror of crm.json, app.json and backend.json for file:// fallback.\n';
  fs.writeFileSync(
    path.join(DIR, 'timeline_seed.js'),
    `${banner}window.__TIMELINE_SEED__ = ${JSON.stringify(seed, null, 2)};\n`,
    'utf8'
  );
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const pathname = url.pathname;

  if (req.method === 'GET' && pathname === '/api/health') {
    return sendJson(res, 200, { ok: true, mode: 'local-server', dir: DIR });
  }

  if (req.method === 'POST' && pathname.startsWith('/api/save/')) {
    const env = pathname.replace('/api/save/', '').trim();
    if (!ALLOWED_ENVS.has(env)) {
      return sendJson(res, 400, { ok: false, error: 'Entorno inválido' });
    }
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 10 * 1024 * 1024) {
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(body);
        if (parsed.env !== env) {
          return sendJson(res, 400, { ok: false, error: `El campo env (${parsed.env}) no coincide con ${env}` });
        }
        parsed.updatedAt = new Date().toISOString().slice(0, 10);
        const target = path.join(DIR, `${env}.json`);
        fs.writeFileSync(target, JSON.stringify(parsed, null, 2) + '\n', 'utf8');
        rebuildSeed();
        return sendJson(res, 200, { ok: true, file: `${env}.json`, updatedAt: parsed.updatedAt });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    });
    return;
  }

  // Static files inside this directory only
  const requested = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const safePath = path.normalize(path.join(DIR, requested));
  if (!safePath.startsWith(DIR) || !fs.existsSync(safePath) || fs.statSync(safePath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Not found');
  }
  const ext = path.extname(safePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': 'no-store',
  });
  fs.createReadStream(safePath).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`LaboreBox Timeline activo en http://127.0.0.1:${PORT}`);
  console.log(`Carpeta de persistencia JSON: ${DIR}`);
});
