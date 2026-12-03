// AI Crew Studio server (Drop & Go) - free, by Bryan AI. MIT.
// Local only: listens on 127.0.0.1. No npm packages. Node 18+.
// Start: double-click START-CREW.cmd (Windows) or: node ai-crew-studio/server/crew-server.js
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const STUDIO = path.resolve(__dirname, '..');          // ai-crew-studio
const KIT = path.resolve(STUDIO, '..');                  // herk-edit-kit (where Claude Code runs)
const INBOX = path.join(STUDIO, 'inbox');
const LOGFILE = path.join(STUDIO, 'server', 'crew-log.txt');
const CONFIG = path.join(STUDIO, 'server', 'crew-server.config.json');
const START_PORT = Number(process.env.CREW_PORT) || 4747;
const OK_EXT = /\.(mp4|mov|m4v|webm|jpe?g|png|txt|md)$/i;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json',
  '.md': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm', '.svg': 'image/svg+xml' };

// Background mode: runs Claude Code headless in the kit folder. The prompt goes in through stdin,
// so nothing typed on the page ever becomes part of a shell command.
let cfg = { command: 'claude', args: ['-p', '--permission-mode', 'acceptEdits'], timeoutMinutes: 90 };
try { cfg = Object.assign(cfg, JSON.parse(fs.readFileSync(CONFIG, 'utf8'))); } catch (e) { /* defaults */ }

fs.mkdirSync(INBOX, { recursive: true });
let port = START_PORT;
const clients = new Set();
let job = null;              // { prompt, child, started }
const queue = [];
let mode = 'unknown';        // 'background' | 'copy' | 'unknown'

function stamp() { return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }
function emit(type, data) {
  const line = `[${stamp()}] ${type === 'out' ? '' : type.toUpperCase() + ': '}${data}`;
  try { fs.appendFileSync(LOGFILE, line + '\n'); } catch (e) {}
  const msg = `data: ${JSON.stringify({ type, text: String(data), t: stamp() })}\n\n`;
  for (const res of clients) { try { res.write(msg); } catch (e) { clients.delete(res); } }
}
// "studio" lets a second START-CREW see that this folder already has a running server (see findRunning).
function status() { return { mode, running: !!job, current: job ? job.prompt : null, queue: queue.slice(), port, studio: STUDIO }; }

function runNext() {
  if (job || !queue.length) return;
  const prompt = queue.shift();
  emit('start', prompt);
  let child;
  try {
    child = spawn(cfg.command, cfg.args, { cwd: KIT, shell: process.platform === 'win32', windowsHide: true, env: process.env });
  } catch (e) { failToCopyMode(prompt, e.message); return; }
  job = { prompt, child, started: Date.now() };
  let gotOutput = false;
  const timer = setTimeout(() => { emit('error', 'Masyadong matagal. Itinigil ko ang run na ito.'); try { child.kill(); } catch (e) {} }, cfg.timeoutMinutes * 60000);
  const onData = buf => { gotOutput = true; String(buf).split(/\r?\n/).forEach(l => { if (l.trim()) emit('out', l); }); };
  child.stdout.on('data', onData);
  child.stderr.on('data', buf => String(buf).split(/\r?\n/).forEach(l => { if (l.trim()) emit('warn', l); }));
  child.on('error', e => { clearTimeout(timer); job = null; failToCopyMode(prompt, e.message); });
  child.on('close', code => {
    clearTimeout(timer);
    if (!job) return;
    job = null;
    if (code === 0) { mode = 'background'; emit('done', prompt); }
    else if (!gotOutput && (code === 9009 || code === 127)) { failToCopyMode(prompt, 'claude command not found'); return; }
    else emit('error', `Natapos na may error (code ${code}). Tingnan ang log, o i-type ito sa Claude Code: ${prompt}`);
    runNext();
  });
  child.stdin.write(prompt + '\n');
  child.stdin.end();
}
function failToCopyMode(prompt, why) {
  mode = 'copy';
  emit('copy', `Hindi ko mapatakbo si Claude sa background (${why}). I-paste ito sa Claude Code: ${prompt}`);
  queue.length = 0;
}

function send(res, code, body, type) { res.writeHead(code, { 'Content-Type': type || 'application/json', 'Cache-Control': 'no-store' }); res.end(typeof body === 'string' ? body : JSON.stringify(body)); }
function sameOrigin(req) {
  const host = (req.headers.host || '').toLowerCase();
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) return false;              // blocks DNS-rebinding tricks
  const o = req.headers.origin;
  if (req.method !== 'GET' && o && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o)) return false;
  return true;
}
function cleanName(n) {
  n = path.basename(String(n || 'file')).replace(/[^\w.\- ()]+/g, '_').replace(/^\.+/, '').slice(0, 120) || 'file';
  return n;
}
function uniquePath(dir, name) {
  const ext = path.extname(name), base = name.slice(0, name.length - ext.length);
  let p = path.join(dir, name), i = 2;
  while (fs.existsSync(p)) p = path.join(dir, `${base}-${i++}${ext}`);
  return p;
}
function readBody(req, max) {
  return new Promise((ok, bad) => { let s = ''; req.on('data', c => { s += c; if (s.length > max) { bad(new Error('too big')); req.destroy(); } }); req.on('end', () => ok(s)); req.on('error', bad); });
}
// Crew v2: added brief, weekly review, ideas/script/shot plan/post helper, and the Scriptwriter, Director and Caption Writer roles.
const ALLOWED_CMD = /^(run all|check inbox|status|brief|daily brief|weekly review|crew doctor|crew on|(approve|skip|revise|schedule|ideas|script|shot plan|post helper|transcript ok|transcript):\s?.{1,400}|(Producer|Strategist|Scriptwriter|Director|Caption Writer|Writer|Editor|Thumbnail|QA|Scheduler|Analyst|Community|Scout):\s?.{1,800})$/is;

// The island page has "Drop & Go" in its title and calls /api/ping; the classic page from Step 1 has neither.
function isIsland(file) {
  try { const s = fs.readFileSync(file, 'utf8'); return /Drop (&amp;|&) Go/.test(s) || s.includes('/api/ping'); } catch (e) { return false; }
}
// Backup for a skipped Step 2 rename: "/" gets the island page even if index.html is still the classic one.
function homePage() {
  const drop = path.join(STUDIO, 'index-dropgo.html');
  if (fs.existsSync(drop) && !isIsland(path.join(STUDIO, 'index.html'))) return '/index-dropgo.html';
  return '/index.html';
}

// Service worker for the island page: when this server is closed and the page is refreshed, the browser
// shows this short Taglish note instead of its own "can't reach" error. It only answers page loads that fail.
const DOWN_PAGE = '<!DOCTYPE html><html lang="tl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AI Crew · hindi tumatakbo</title></head>' +
  '<body style="margin:0;background:#0b1220;color:#eaf0f7;font:16px/1.5 system-ui,sans-serif">' +
  '<div role="alert" style="background:#e5484d;color:#fff;font-size:24px;font-weight:700;padding:28px 24px;text-align:center">Hindi tumatakbo ang crew. Isara ang page, i-double-click ang START-CREW.cmd, at buksan ang link na lalabas.</div>' +
  '<p style="text-align:center;margin:24px"><button onclick="location.reload()" style="font:inherit;padding:10px 18px;border-radius:10px;border:1px solid #24304a;background:#121a2b;color:#eaf0f7;cursor:pointer">Subukan ulit</button></p></body></html>';
const CREW_SW = `'use strict';
const DOWN = ${JSON.stringify(DOWN_PAGE)};
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(() => new Response(DOWN, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
});
`;

function serveStatic(req, res, urlPath) {
  let rel = decodeURIComponent(urlPath.split('?')[0]);
  if (rel === '/' || rel === '') rel = homePage();
  const file = path.resolve(STUDIO, '.' + rel);
  if (!file.startsWith(STUDIO + path.sep)) return send(res, 403, 'Forbidden', 'text/plain');
  if (file.startsWith(path.join(STUDIO, 'server') + path.sep)) return send(res, 403, 'Forbidden', 'text/plain');
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, 'Not found', 'text/plain');
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const range = req.headers.range;
    if (range && /^bytes=\d*-\d*$/.test(range)) {
      let [a, b] = range.slice(6).split('-'); a = a ? +a : 0; b = b ? +b : st.size - 1;
      if (a > b || b >= st.size) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${a}-${b}/${st.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': b - a + 1, 'Cache-Control': 'no-store' });
      return fs.createReadStream(file, { start: a, end: b }).pipe(res);
    }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  if (!sameOrigin(req)) return send(res, 403, { error: 'local only' });
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname === '/api/ping') return send(res, 200, Object.assign({ ok: true, live: true }, status()));
    if (url.pathname === '/crew-sw.js') return send(res, 200, CREW_SW, 'text/javascript; charset=utf-8');
    if (url.pathname === '/api/events') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
      res.write(`data: ${JSON.stringify({ type: 'hello', text: 'Connected', t: stamp() })}\n\n`);
      clients.add(res); req.on('close', () => clients.delete(res)); return;
    }
    if (url.pathname === '/api/upload' && req.method === 'POST') {
      const name = cleanName(url.searchParams.get('name'));
      if (!OK_EXT.test(name)) return send(res, 400, { error: 'Video, photo o notes lang (.mp4 .mov .m4v .webm .jpg .png .txt .md).' });
      const dest = uniquePath(INBOX, name), tmp = dest + '.part';
      const out = fs.createWriteStream(tmp);
      req.pipe(out);
      out.on('finish', () => { fs.renameSync(tmp, dest); emit('drop', `Dumating sa inbox: ${path.basename(dest)}`); send(res, 200, { ok: true, saved: path.basename(dest) }); });
      out.on('error', e => { try { fs.unlinkSync(tmp); } catch (x) {} send(res, 500, { error: e.message }); });
      req.on('aborted', () => { out.destroy(); try { fs.unlinkSync(tmp); } catch (x) {} });
      return;
    }
    if (url.pathname === '/api/cmd' && req.method === 'POST') {
      const body = JSON.parse(await readBody(req, 5000) || '{}');
      const text = String(body.text || '').trim().replace(/[\r\n]+/g, ' ');
      if (!ALLOWED_CMD.test(text)) return send(res, 400, { error: 'Hindi kilalang utos. Gamitin ang crew commands (run all, status, approve: ..., Writer: ...).' });
      if (mode === 'copy') return send(res, 200, { ok: true, mode, copy: text });
      // Answers typed on the page wait until the crew is idle, so they never land on top of a running job.
      if (body.ifIdle && (job || queue.length)) return send(res, 409, { busy: true, current: job ? job.prompt : queue[0] });
      // Same command already running or waiting (double clicks, page reloads): don't queue it twice.
      if ((job && job.prompt.toLowerCase() === text.toLowerCase()) || queue.some(q => q.toLowerCase() === text.toLowerCase()))
        return send(res, 200, { ok: true, mode, duplicate: true, queued: text });
      queue.push(text); emit('queued', text); runNext();
      return send(res, 200, { ok: true, mode, queued: text });
    }
    if (url.pathname === '/api/open-folder' && req.method === 'POST') {
      // Opens File Explorer on a file or folder inside ai-crew-studio only (never the server folder).
      const body = JSON.parse(await readBody(req, 2000) || '{}');
      const target = path.resolve(STUDIO, String(body.path || '').replace(/^ai-crew-studio[\\/]/, ''));
      if (!target.startsWith(STUDIO + path.sep) || target.startsWith(path.join(STUDIO, 'server'))) return send(res, 403, { error: 'Sa loob lang ng ai-crew-studio.' });
      let st; try { st = fs.statSync(target); } catch (e) { return send(res, 404, { error: 'Wala ang file o folder.' }); }
      if (process.platform !== 'win32') return send(res, 400, { error: 'Windows lang ito.' });
      const arg = st.isDirectory() ? target : '/select,' + target;
      try { spawn('explorer.exe', [arg], { detached: true, stdio: 'ignore', windowsHide: false }).unref(); } catch (e) { return send(res, 500, { error: e.message }); }
      return send(res, 200, { ok: true });
    }
    if (url.pathname === '/api/inbox') {
      const files = fs.readdirSync(INBOX, { withFileTypes: true }).filter(d => d.isFile() && OK_EXT.test(d.name)).map(d => d.name);
      return send(res, 200, { files });
    }
    if (req.method !== 'GET') return send(res, 405, { error: 'method' });
    return serveStatic(req, res, url.pathname);
  } catch (e) { return send(res, 500, { error: e.message }); }
});

function openBrowser(u) {
  if (!process.argv.includes('--open')) return;
  const opener = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', u]] : process.platform === 'darwin' ? ['open', [u]] : ['xdg-open', [u]];
  try { spawn(opener[0], opener[1], { detached: true, stdio: 'ignore' }).unref(); } catch (e) {}
}

// One server per studio folder: before listening, ask ports 4747-4767 if a crew server for THIS folder is already up.
const LAST_PORT = START_PORT + 20;
function probe(p) {
  return new Promise(ok => {
    const req = http.get({ host: '127.0.0.1', port: p, path: '/api/ping', timeout: 1500 }, res => {
      let s = ''; res.setEncoding('utf8');
      res.on('data', c => { if (s.length < 20000) s += c; });
      res.on('end', () => { try { ok(JSON.parse(s)); } catch (e) { ok(null); } });
    });
    req.on('timeout', () => req.destroy());
    req.on('error', () => ok(null));
  });
}
function sameFolder(a) {
  if (!a || typeof a.studio !== 'string') return false;
  const x = path.resolve(a.studio), y = STUDIO;
  return process.platform === 'win32' ? x.toLowerCase() === y.toLowerCase() : x === y;
}
async function findRunning(ports) {
  const answers = await Promise.all(ports.map(probe));
  const i = answers.findIndex(a => a && a.live && sameFolder(a));
  return i < 0 ? 0 : ports[i];
}
function useRunning(p) {
  const u = `http://localhost:${p}`;
  console.log(`\n  Bukas na ang AI Crew para sa folder na ito: ${u}\n  Binuksan ko na lang ulit ang link. Hindi na ako gagawa ng bagong server.\n`);
  openBrowser(u);
  setTimeout(() => process.exit(3), 300);   // START-CREW.cmd reads 3 as "already running"
}

function listen() {
  server.once('error', async e => {
    if (e.code !== 'EADDRINUSE') { console.error(e.message); process.exit(1); }
    const mine = await findRunning([port]);          // two START-CREW at the same moment
    if (mine) return useRunning(mine);
    if (port < LAST_PORT) { port++; return listen(); }
    console.error(`\n  Puno ang ports ${START_PORT}-${LAST_PORT}. Isara ang ibang AI Crew window (o i-restart ang PC), tapos i-double-click ulit ang START-CREW.cmd.\n`);
    process.exit(1);
  });
  server.listen(port, '127.0.0.1', () => {
    const u = `http://localhost:${port}`;
    console.log(`\n  AI Crew Studio: ${u}\n  Huwag isara ang window na ito habang gumagana ang crew.\n`);
    fs.writeFileSync(path.join(STUDIO, 'server', 'url.txt'), u);
    openBrowser(u);
  });
}

(async () => {
  const ports = []; for (let p = START_PORT; p <= LAST_PORT; p++) ports.push(p);
  const running = await findRunning(ports);
  if (running) return useRunning(running);
  listen();
})();
