/* ============================================================
 * FreelanceRPG — локальный сервер.
 * Отдаёт статические файлы и JSON API поверх SQLite (db.js).
 * Запуск:  node server.js  →  http://localhost:3000
 * ============================================================ */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

let store;
try {
  store = require('./db.js');
} catch (err) {
  console.error('\nНе удалось открыть базу данных.');
  if (err && err.code === 'ERR_UNKNOWN_BUILTIN_MODULE') {
    console.error('Нужен Node.js 22 или новее — в нём есть встроенный модуль node:sqlite.');
  }
  console.error(err);
  process.exit(1);
}

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const SESSION_COOKIE = 'frpg_session';
const SESSION_DAYS = 30;
const MAX_BODY = 200 * 1024;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8'
};

/* Файлы, которые нельзя отдавать наружу */
const BLOCKED_FILES = new Set(['server.js', 'db.js', 'package.json', 'package-lock.json', 'start-server.bat', 'README.md']);

/* ---------- Утилиты ---------- */
function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('Слишком большой запрос.'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      const text = Buffer.concat(chunks).toString('utf8').trim();
      if (!text) return resolve({});
      try {
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return reject(Object.assign(new Error('Ожидается JSON-объект.'), { status: 400 }));
        }
        resolve(parsed);
      } catch (e) {
        reject(Object.assign(new Error('Некорректный JSON.'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function parseCookies(req) {
  const out = {};
  const raw = req.headers.cookie;
  if (!raw) return out;
  raw.split(';').forEach((pair) => {
    const idx = pair.indexOf('=');
    if (idx < 0) return;
    const key = pair.slice(0, idx).trim();
    if (!key) return;
    try {
      out[key] = decodeURIComponent(pair.slice(idx + 1).trim());
    } catch (e) {
      out[key] = pair.slice(idx + 1).trim();
    }
  });
  return out;
}

function sessionToken(req) {
  const token = parseCookies(req)[SESSION_COOKIE];
  return typeof token === 'string' && token.length === 64 ? token : null;
}

function currentUserId(req) {
  const token = sessionToken(req);
  if (!token) return null;
  return store.getUserBySession(token);
}

function setSessionCookie(res, token) {
  const maxAge = SESSION_DAYS * 24 * 60 * 60;
  res.setHeader('Set-Cookie',
    SESSION_COOKIE + '=' + token + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + maxAge
  );
}

function clearSessionCookie(res) {
  res.setHeader('Set-Cookie',
    SESSION_COOKIE + '=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0'
  );
}

/* ---------- Статика ---------- */
function resolveStatic(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch (e) {
    return null;
  }
  if (decoded.includes('\0')) return null;
  if (decoded === '/' || decoded === '') decoded = '/index.html';

  const rel = decoded.replace(/^\/+/, '').split('/').filter((part) => part && part !== '.');
  if (rel.some((part) => part === '..')) return null;
  if (rel.some((part) => part.startsWith('.'))) return null;

  const lower = rel.map((p) => p.toLowerCase());
  if (lower[0] === 'data' || lower[0] === 'node_modules') return null;
  if (lower.length === 1 && BLOCKED_FILES.has(lower[0])) return null;
  if (lower.some((p) => p.endsWith('.db') || p.endsWith('.db-wal') || p.endsWith('.db-shm') || p.startsWith('.env'))) return null;

  const full = path.join(ROOT, ...rel);
  if (!full.startsWith(ROOT + path.sep)) return null;

  return { full, ext: path.extname(full).toLowerCase() };
}

function serveStatic(req, res, urlPath) {
  const target = resolveStatic(urlPath);
  if (!target) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('404 — страница не найдена');
  }

  fs.stat(target.full, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end('<!DOCTYPE html><meta charset="utf-8"><title>404</title><p style="font-family:sans-serif;padding:2rem">404 — страница не найдена. <a href="/">На главную</a></p>');
    }

    const type = MIME[target.ext] || 'application/octet-stream';
    const etag = '"' + stat.size.toString(16) + '-' + stat.mtimeMs.toString(16) + '"';
    const cacheControl = ['.html', '.js', '.css'].includes(target.ext)
      ? 'no-cache'
      : 'public, max-age=300';
    const headers = {
      'Content-Type': type,
      'Content-Length': stat.size,
      'Cache-Control': cacheControl,
      ETag: etag
    };

    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304, headers);
      return res.end();
    }

    res.writeHead(200, headers);
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(target.full).pipe(res);
  });
}

/* ---------- API ---------- */
function requireUser(req) {
  const userId = currentUserId(req);
  if (!userId) {
    throw Object.assign(new Error('Нужно войти в аккаунт.'), { status: 401 });
  }
  return userId;
}

async function handleApi(req, res, pathname) {
  const method = req.method || 'GET';

  if (pathname === '/api/bootstrap' && (method === 'GET' || method === 'HEAD')) {
    const userId = currentUserId(req);
    const data = store.getBootstrap(userId);
    res.setHeader('Cache-Control', 'no-store');
    return sendJson(res, 200, data);
  }

  if (pathname === '/api/register' && method === 'POST') {
    const body = await readBody(req);
    if (body.terms === false) {
      throw Object.assign(new Error('Подтвердите согласие с условиями.'), { status: 400 });
    }
    const userId = store.createUser(body);
    const session = store.createSession(userId);
    setSessionCookie(res, session.token);
    return sendJson(res, 201, store.getBootstrap(userId));
  }

  if (pathname === '/api/login' && method === 'POST') {
    const body = await readBody(req);
    const email = String(body.email || '').trim();
    const password = String(body.password || '');
    if (!email || !password) {
      throw Object.assign(new Error('Введите email и пароль.'), { status: 400 });
    }
    const userId = store.login(email, password);
    const session = store.createSession(userId);
    setSessionCookie(res, session.token);
    return sendJson(res, 200, store.getBootstrap(userId));
  }

  if (pathname === '/api/logout' && method === 'POST') {
    const token = sessionToken(req);
    store.deleteSession(token);
    clearSessionCookie(res);
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === '/api/applications' && method === 'POST') {
    const userId = requireUser(req);
    const body = await readBody(req);
    const projectId = String(body.projectId || '').trim();
    if (!/^\d+$/.test(projectId)) {
      throw Object.assign(new Error('Заказ не найден.'), { status: 404 });
    }
    const result = store.applyToProject(userId, Number(projectId));
    return sendJson(res, 201, result);
  }

  if (pathname === '/api/projects' && method === 'POST') {
    const userId = requireUser(req);
    const body = await readBody(req);
    const result = store.createProject(userId, body);
    return sendJson(res, 201, result);
  }

  if (pathname === '/api/orders' && method === 'POST') {
    const userId = requireUser(req);
    const body = await readBody(req);
    const result = store.createOrder(userId, body);
    return sendJson(res, 201, result);
  }

  if (/^\/api\/orders\/\d+\/take$/.test(pathname) && method === 'POST') {
    const userId = requireUser(req);
    const orderId = Number(pathname.split('/')[3]);
    const result = store.takeOrder(orderId, userId);
    return sendJson(res, 200, result);
  }

  if (/^\/api\/orders\/\d+$/.test(pathname) && method === 'PATCH') {
    const userId = requireUser(req);
    const orderId = Number(pathname.split('/')[3]);
    const body = await readBody(req);
    const result = store.updateOrderStatus(orderId, body.status, userId);
    return sendJson(res, 200, result);
  }

  if (pathname === '/api/user' && method === 'GET') {
    const url = new URL(req.url || '/', 'http://' + (req.headers.host || 'localhost'));
    const id = url.searchParams.get('id');
    if(!id || !/^\d+$/.test(id)) throw Object.assign(new Error('Пользователь не найден.'), { status: 404 });
    const user = store.getPublicUser(Number(id));
    if(!user) throw Object.assign(new Error('Пользователь не найден.'), { status: 404 });
    return sendJson(res, 200, { user });
  }

  if (pathname === '/api/me' && (method === 'PATCH' || method === 'PUT')) {
    const userId = requireUser(req);
    const body = await readBody(req);
    const user = store.updateUser(userId, body);
    return sendJson(res, 200, { user });
  }

  if (pathname === '/api/me/password' && method === 'PATCH') {
    const userId = requireUser(req);
    const body = await readBody(req);
    const result = store.changePassword(userId, body.oldPassword, body.newPassword);
    return sendJson(res, 200, result);
  }

  if (pathname === '/api/services' && method === 'POST') {
    const userId = requireUser(req);
    const body = await readBody(req);
    const result = store.createService(userId, body);
    return sendJson(res, 201, result);
  }

  if (pathname.startsWith('/api/services/') && method === 'DELETE') {
    const userId = requireUser(req);
    const idPart = pathname.slice('/api/services/'.length);
    if (!/^\d+$/.test(idPart)) {
      throw Object.assign(new Error('Услуга не найдена.'), { status: 404 });
    }
    const result = store.deleteService(userId, Number(idPart));
    return sendJson(res, 200, result);
  }

  if (pathname === '/api/messages' && method === 'POST') {
    const userId = requireUser(req);
    const body = await readBody(req);
    const toUserId = String(body.toUserId || '').trim();
    if (!/^\d+$/.test(toUserId)) {
      throw Object.assign(new Error('Специалист не найден.'), { status: 404 });
    }
    const result = store.createMessage(userId, Number(toUserId), body.text);
    return sendJson(res, 201, result);
  }

  if (pathname === '/api/order/chat' && method === 'GET') {
    const userId = requireUser(req);
    const url = new URL(req.url || '/', 'http://' + (req.headers.host || 'localhost'));
    const id = url.searchParams.get('orderId');
    if(!id || !/^\d+$/.test(id)) throw Object.assign(new Error('Заказ не найден.'), { status: 404 });
    const chat = store.getOrderChat(Number(id), userId);
    return sendJson(res, 200, chat);
  }

  if (pathname === '/api/order/chat' && method === 'POST') {
    const userId = requireUser(req);
    const body = await readBody(req);
    const orderId = Number(body.orderId);
    if(!Number.isInteger(orderId) || orderId < 1) throw Object.assign(new Error('Заказ не найден.'), { status: 404 });
    const result = store.sendOrderMessage(orderId, userId, body.text);
    return sendJson(res, 201, result);
  }

  if (pathname === '/api/subscribe' && method === 'POST') {
    const body = await readBody(req);
    const result = store.subscribe(body.email);
    return sendJson(res, 200, result);
  }

  if (pathname === '/api/project' && method === 'GET') {
    const url = new URL(req.url || '/', 'http://' + (req.headers.host || 'localhost'));
    const id = url.searchParams.get('id');
    if(!id || !/^\d+$/.test(id)) throw Object.assign(new Error('Заказ не найден.'), { status: 404 });
    const project = store.getProjectById(Number(id), currentUserId(req));
    if(!project) throw Object.assign(new Error('Заказ не найден.'), { status: 404 });
    return sendJson(res, 200, project);
  }

  if (pathname === '/api/project/applications' && method === 'GET') {
    const userId = requireUser(req);
    const url = new URL(req.url || '/', 'http://' + (req.headers.host || 'localhost'));
    const id = url.searchParams.get('projectId');
    if(!id || !/^\d+$/.test(id)) throw Object.assign(new Error('Заказ не найден.'), { status: 404 });
    const apps = store.getProjectApplications(Number(id), userId);
    return sendJson(res, 200, { applications: apps });
  }

  if (pathname === '/api/project/invite' && method === 'POST') {
    const userId = requireUser(req);
    const body = await readBody(req);
    const projectId = Number(body.projectId);
    if(!Number.isInteger(projectId) || projectId < 1) throw Object.assign(new Error('Проект не найден.'), { status: 404 });
    const result = store.inviteProjectMember(projectId, userId, body.nickname, body.role);
    return sendJson(res, 200, result);
  }

  if (pathname === '/api/project/member/role' && method === 'POST') {
    const userId = requireUser(req);
    const body = await readBody(req);
    const projectId = Number(body.projectId);
    const targetId = Number(body.userId);
    if(!Number.isInteger(projectId) || projectId < 1) throw Object.assign(new Error('Проект не найден.'), { status: 404 });
    if(!Number.isInteger(targetId) || targetId < 1) throw Object.assign(new Error('Участник не найден.'), { status: 404 });
    const result = store.updateProjectMemberRole(projectId, userId, targetId, body.role);
    return sendJson(res, 200, result);
  }

  if (pathname === '/api/project/member/remove' && method === 'POST') {
    const userId = requireUser(req);
    const body = await readBody(req);
    const projectId = Number(body.projectId);
    const targetId = Number(body.userId);
    if(!Number.isInteger(projectId) || projectId < 1) throw Object.assign(new Error('Проект не найден.'), { status: 404 });
    if(!Number.isInteger(targetId) || targetId < 1) throw Object.assign(new Error('Участник не найден.'), { status: 404 });
    const result = store.removeProjectMember(projectId, userId, targetId);
    return sendJson(res, 200, result);
  }

  if (pathname === '/api/project/chat' && method === 'GET') {
    const userId = requireUser(req);
    const url = new URL(req.url || '/', 'http://' + (req.headers.host || 'localhost'));
    const id = url.searchParams.get('projectId');
    if(!id || !/^\d+$/.test(id)) throw Object.assign(new Error('Проект не найден.'), { status: 404 });
    const messages = store.getProjectChat(Number(id), userId);
    return sendJson(res, 200, { messages });
  }

  if (pathname === '/api/project/chat' && method === 'POST') {
    const userId = requireUser(req);
    const body = await readBody(req);
    const projectId = Number(body.projectId);
    if(!Number.isInteger(projectId) || projectId < 1) throw Object.assign(new Error('Проект не найден.'), { status: 404 });
    const result = store.sendProjectMessage(projectId, userId, body.text);
    return sendJson(res, 201, result);
  }

  if (pathname === '/api/review' && method === 'POST') {
    const userId = requireUser(req);
    const body = await readBody(req);
    const result = store.createReview(userId, body);
    return sendJson(res, 201, result);
  }

  if (pathname === '/api/messages' && method === 'GET') {
    const userId = requireUser(req);
    const url = new URL(req.url || '/', 'http://' + (req.headers.host || 'localhost'));
    const otherId = url.searchParams.get('with');
    if(!otherId || !/^\d+$/.test(otherId)) throw Object.assign(new Error('Укажите собеседника.'), { status: 400 });
    store.markMessagesRead(userId, Number(otherId));
    const messages = store.getMessages(userId, Number(otherId));
    return sendJson(res, 200, { messages, unread: store.getUnreadCount(userId) });
  }

  if (pathname.startsWith('/api/project/') && method === 'PATCH') {
    const userId = requireUser(req);
    const idPart = pathname.slice('/api/project/'.length);
    if(!/^\d+$/.test(idPart)) throw Object.assign(new Error('Заказ не найден.'), { status: 404 });
    const body = await readBody(req);
    const result = store.updateProjectStatus(Number(idPart), body.status, userId);
    return sendJson(res, 200, result);
  }

  throw Object.assign(new Error('Неизвестный метод API.'), { status: 404 });
}

/* ---------- Сервер ---------- */
const server = http.createServer(async (req, res) => {
  const started = Date.now();
  let pathname = '/';

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'same-origin');

  try {
    const url = new URL(req.url || '/', 'http://' + (req.headers.host || 'localhost'));
    pathname = url.pathname;
  } catch (e) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('400 — некорректный запрос');
  }

  res.on('finish', () => {
    if (pathname.startsWith('/api/')) {
      console.log(req.method + ' ' + pathname + ' → ' + res.statusCode + ' (' + (Date.now() - started) + ' мс)');
    }
  });

  if (pathname.startsWith('/api/')) {
    try {
      await handleApi(req, res, pathname);
    } catch (err) {
      const status = err && err.status ? err.status : 500;
      if (status >= 500) console.error(pathname, err);
      if (res.headersSent) return res.end();
      const message = status >= 500
        ? 'Внутренняя ошибка сервера. Попробуйте ещё раз.'
        : (err && err.message) || 'Ошибка запроса.';
      sendJson(res, status, { error: message });
    }
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('405 — метод не поддерживается');
  }

  serveStatic(req, res, pathname);
});

server.on('clientError', (err, socket) => {
  if (socket.writable) socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
});

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.error('\nПорт ' + PORT + ' уже занят.');
    console.error('Закройте другой сервер или запустите с другим портом:');
    console.error('  set PORT=3001 && node server.js\n');
    process.exit(1);
  }
  console.error(err);
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  console.log('');
  console.log('  FreelanceRPG — локальный сервер запущен');
  console.log('  http://localhost:' + PORT);
  console.log('');
  console.log('  База данных: ' + path.join(ROOT, 'data', 'freelance.db'));
  console.log('  Демо: demo@freelancerpg.ru / demo1234');
  console.log('');
  console.log('  Остановить: Ctrl + C');
  console.log('');
});

function shutdown() {
  console.log('\nОстанавливаю сервер...');
  server.close(() => {
    try {
      store.db.close();
    } catch (e) { /* уже закрыта */ }
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 2000).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
