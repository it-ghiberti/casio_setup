// Server Node (local + Railway): sirve index.html + /api/weather + /api/calendar
// Local: npm run dev  ->  http://localhost:3000
// Railway: Start Command = npm start (usa process.env.PORT)
// Carga .env manual (sin dependencias)
try {
  const dotenv = require('fs').readFileSync(require('path').join(__dirname, '.env'), 'utf8');
  dotenv.split(/\r?\n/).forEach(l => {
    l = l.trim();
    if (!l || l.startsWith('#') || !l.includes('=')) return;
    const i = l.indexOf('=');
    const k = l.slice(0, i).trim();
    let v = l.slice(i + 1).trim();
    if (!process.env[k]) process.env[k] = v;
  });
} catch (e) {}
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const weather = require('./api/weather');
const calendar = require('./api/calendar');

function mockRes(res) {
  return {
    setHeader: (k, v) => res.setHeader(k, v),
    status: function (c) { res.statusCode = c; return this; },
    json: function (o) {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(o));
    }
  };
}

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);
  if (parsed.pathname === '/api/weather') {
    return weather({ query: parsed.query }, mockRes(res));
  }
  if (parsed.pathname === '/api/calendar') {
    return calendar({ query: parsed.query }, mockRes(res));
  }
  let file = parsed.pathname === '/' ? '/index.html' : parsed.pathname;
  const fp = path.join(__dirname, file);
  if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    res.statusCode = 404; return res.end('Not found');
  }
  const ext = path.extname(fp);
  const mime = ext === '.html' ? 'text/html' : ext === '.js' ? 'text/javascript' : ext === '.css' ? 'text/css' : 'text/plain';
  res.setHeader('Content-Type', mime);
  fs.createReadStream(fp).pipe(res);
});

server.listen(process.env.PORT || 3000, () => console.log('MTY dashboard en puerto ' + (process.env.PORT || 3000)));
