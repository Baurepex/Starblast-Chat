'use strict';

/**
 * Starblast Survival Chat - Server
 * Passt zum Userscript "Starblast Survival Chatbox" v1.1
 *
 * Environment-Variablen (in Render unter "Environment" setzen):
 *   CODES            Pflicht. Kommagetrennte Zugangscodes, je 9 Zeichen (A-Z, 0-9)
 *   ALLOWED_ORIGINS  Optional. Standard: https://starblast.io
 *   SHOW_ALLY_ARROWS Optional. true/false. Standard: true
 *                    Schaltet die Ally-Pfeile am Bildschirmrand ein/aus.
 *                    Allys auf dem Radar/der Minimap bleiben immer sichtbar.
 *   DISCORD_WEBHOOK_URL     Optional. Security-Block: Client-Joins an Discord melden.
 *   SECURITY_NOTIFY_FAILED  Optional. true = auch falsche Code-Versuche melden.
 *   SECURITY_LOG_IP         Optional. true = IP in den Meldungen.
 *   PORT             Wird von Render automatisch gesetzt
 */

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const sharedPresets = require('./shared-presets').createStore();
const security = require('./security').createSecurity();

// ---------- Konfiguration ----------
const PORT = process.env.PORT || 3000;

const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || 'https://starblast.io')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const CODE_REGEX = /^[A-Z0-9]{9}$/;
const VALID_CODES = new Set(
  (process.env.CODES || '')
    .split(',')
    .map((c) => c.trim().toUpperCase())
    .filter((c) => CODE_REGEX.test(c))
);

if (VALID_CODES.size === 0) {
  console.error('FEHLER: Keine gültigen Codes. Setze die Variable CODES (9 Zeichen A-Z/0-9, kommagetrennt).');
  process.exit(1);
}

const MAX_HISTORY = 50;
const MAX_MSG_LEN = 200;
const MAX_NAME_LEN = 24;
const MIN_MSG_INTERVAL_MS = 500;   // Mindestabstand zwischen zwei Nachrichten
const BURST_LIMIT = 8;             // max. Nachrichten pro 10 Sekunden
const BURST_WINDOW_MS = 10000;
const VERIFY_MIN_INTERVAL_MS = 2000;
const MAX_FAILS_PER_SOCKET = 5;
const MAX_FAILS_PER_IP = 5;
const IP_BAN_MS = 10 * 60 * 1000;
// Special ECP keys (ein-/ausschaltbar)
const SPECIAL_ECP_ENABLED = String(process.env.SPECIAL_ECP_ENABLED || 'false').toLowerCase() === 'true';

// Ally-Pfeile am Bildschirmrand (Render -> Environment: SHOW_ALLY_ARROWS = true | false).
// Standard ist true. Als "aus" gelten: false, 0, no, off (Groß-/Kleinschreibung egal).
// Das Radar/die Minimap ist davon nicht betroffen.
const SHOW_ALLY_ARROWS = !['false', '0', 'no', 'off'].includes(
  String(process.env.SHOW_ALLY_ARROWS == null ? 'true' : process.env.SHOW_ALLY_ARROWS).trim().toLowerCase()
);

// Format: srcchamp=958a6-df91f,anderesbadge=xxxxx-xxxxx
const SPECIAL_ECP_KEYS = {};
for (const pair of (process.env.SPECIAL_ECP_KEYS || '').split(',')) {
  const [badge, key] = pair.split('=').map((s) => (s || '').trim());
  if (badge && key) SPECIAL_ECP_KEYS[badge.toLowerCase()] = key;
}

// ---------- Hilfsfunktionen ----------
// Entfernt Steuerzeichen und unsichtbare Richtungszeichen
const STRIP_CHARS = /[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g;
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

function cleanName(value) {
  const name = String(value == null ? '' : value).replace(STRIP_CHARS, '').trim().slice(0, MAX_NAME_LEN);
  return name || 'Player';
}

function cleanMessage(value) {
  return String(value == null ? '' : value)
    .replace(STRIP_CHARS, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_MSG_LEN);
}

function cleanColor(value) {
  return typeof value === 'string' && HEX_COLOR.test(value) ? value : '#ffffff';
}

function getIp(socket) {
  const forwarded = socket.handshake.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return socket.handshake.address;
}

// ---------- IP-Sperre bei zu vielen falschen Codes ----------
const failures = new Map(); // ip -> { count, first, until }

function isBanned(ip) {
  const entry = failures.get(ip);
  return !!entry && entry.until > Date.now();
}

function registerFailure(ip) {
  const now = Date.now();
  let entry = failures.get(ip);
  if (!entry || (entry.until && entry.until <= now) || now - entry.first > IP_BAN_MS) {
    entry = { count: 0, first: now, until: 0 };
  }
  entry.count += 1;
  if (entry.count >= MAX_FAILS_PER_IP) {
    entry.until = now + IP_BAN_MS;
  }
  failures.set(ip, entry);
}

setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of failures) {
    if (entry.until <= now && now - entry.first > IP_BAN_MS) failures.delete(ip);
  }
}, IP_BAN_MS).unref();

// ---------- HTTP ----------
const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});
app.get('/', (req, res) => res.type('text/plain').send('Starblast chat server running'));
app.get('/health', (req, res) => res.type('text/plain').send('ok'));

// Private client distribution: separate high-entropy loader tokens, never in source or URLs.
// Set CLIENT_LOADER_TOKENS to comma-separated 64-character random hex tokens on Render.
const crypto = require('crypto');
const path = require('path');
const loaderHashes = (process.env.CLIENT_LOADER_TOKENS || '').split(',')
  .map(v => v.trim()).filter(v => /^[a-fA-F0-9]{64}$/.test(v))
  .map(v => crypto.createHash('sha256').update(v).digest());
const loaderFailures = new Map();
const LOADER_WINDOW = 10 * 60 * 1000, LOADER_LIMIT = 8;
setInterval(() => { const now = Date.now(); for (const [k,v] of loaderFailures) if (now - v.start > LOADER_WINDOW) loaderFailures.delete(k); }, LOADER_WINDOW).unref();
app.post('/private-client', express.text({ type: 'text/plain', limit: '128b' }), (req, res) => {
  res.setHeader('Cache-Control', 'no-store, private');
  res.setHeader('Vary', 'Origin');
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) res.setHeader('Access-Control-Allow-Origin', origin);
  if (!loaderHashes.length) return res.status(503).send('Private client unavailable');
  // Socket address is deliberately used rather than trusting spoofable forwarding headers.
  // Behind a proxy this may rate-limit several users together.
  const ip = req.socket.remoteAddress || 'unknown', now = Date.now();
  let entry = loaderFailures.get(ip);
  if (entry && now - entry.start >= LOADER_WINDOW) { loaderFailures.delete(ip); entry = null; }
  if (entry && entry.count >= LOADER_LIMIT) return res.status(429).send('Too many attempts');
  const token = typeof req.body === 'string' ? req.body.trim() : '';
  const validFormat = /^[a-fA-F0-9]{64}$/.test(token);
  const candidate = crypto.createHash('sha256').update(token).digest();
  let allowed = false;
  for (const hash of loaderHashes) allowed = crypto.timingSafeEqual(candidate, hash) || allowed;
  if (!validFormat || !allowed) {
    if (!entry) entry = { start: now, count: 0 };
    entry.count++; loaderFailures.set(ip, entry);
    return res.status(403).send('Access denied');
  }
  loaderFailures.delete(ip);
  return res.type('application/javascript').sendFile(path.join(__dirname, 'client-prive.js'), err => {
    if (err && !res.headersSent) res.status(503).send('Private client unavailable');
  });
});

app.get('/special-keys', (req, res) => {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Cache-Control', 'no-store');

  const fwd = req.headers['x-forwarded-for'];
  const ip = typeof fwd === 'string' && fwd ? fwd.split(',')[0].trim() : req.socket.remoteAddress;

  if (isBanned(ip)) return res.status(429).json({ enabled: false });

  const code = typeof req.query.code === 'string' ? req.query.code.trim().toUpperCase() : '';
  if (!CODE_REGEX.test(code) || !VALID_CODES.has(code)) {
    registerFailure(ip);
    return res.status(403).json({ enabled: false });
  }

  if (!SPECIAL_ECP_ENABLED) return res.json({ enabled: false });

  res.json({ enabled: true, keys: SPECIAL_ECP_KEYS });
});

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: ALLOWED_ORIGINS, methods: ['GET', 'POST'] },
  maxHttpBufferSize: 3000000, // Original banner images up to 2 MB, base64 encoded.
  allowRequest: (req, callback) => {
    const origin = req.headers.origin;
    callback(null, !!origin && ALLOWED_ORIGINS.includes(origin));
  }
});

// ---------- Chat-Zustand ----------
const history = [];          // letzte Nachrichten
const users = new Map();     // socket.id -> { username, code, ... }

function broadcastOnline() {
  const names = [...users.values()].map((u) => u.username);
  io.to('verified').emit('onlineCountUpdate', { count: names.length, users: names });
}

io.on('connection', (socket) => {
  const ip = getIp(socket);
  let lastVerify = 0;
  let socketFails = 0;
  let sendTimes = [];

  socket.emit('verifyRequired', { message: 'Please verify with /verify CODE' });

  // ----- Verifizierung -----
  socket.on('verifyCode', (data) => {
    const now = Date.now();

    if (isBanned(ip)) {
      socket.emit('verifyFailed', { message: 'Too many failed attempts. Try again in a few minutes.' });
      return;
    }
    if (now - lastVerify < VERIFY_MIN_INTERVAL_MS) {
      socket.emit('verifyFailed', { message: 'Please wait a moment before trying again.' });
      return;
    }
    lastVerify = now;

    const code = data && typeof data.code === 'string' ? data.code.trim().toUpperCase() : '';

    if (!CODE_REGEX.test(code) || !VALID_CODES.has(code)) {
      registerFailure(ip);
      security.notifyFailed({ username: cleanName(data && data.username), ip });
      socketFails += 1;
      socket.emit('verifyFailed', { message: 'Invalid code.', invalid: true });
      if (socketFails >= MAX_FAILS_PER_SOCKET) socket.disconnect(true);
      return;
    }

    failures.delete(ip);
    socketFails = 0;

    const username = cleanName(data && data.username);
    const wasVerified = users.has(socket.id);

    socket.join('verified');
    // Bei erneuter Verifizierung desselben Sockets bleiben gesetzte Felder (nameStyle, gid, ...) erhalten.
    const previous = users.get(socket.id);
    users.set(socket.id, previous ? { ...previous, username, code } : { username, code });

    if (!wasVerified) {
      // Andere aktive Verbindungen mit demselben Code, aber anderem Namen
      const otherNames = [...users.entries()]
        .filter(([id, u]) => id !== socket.id && u.code === code && u.username !== username)
        .map(([, u]) => u.username);
      security.notifyJoin({ code, username, ip, otherNames });
    }

    socket.emit('verifySuccess', { message: 'Verified' });
    // Server-Einstellungen für den Client (kommt vor welcome/allyPos an).
    // Client-Brücke: window.__allyEdgeArrows = (data.edgeArrows !== false)
    socket.emit('radarSettings', { edgeArrows: SHOW_ALLY_ARROWS });
    socket.emit('nameStyles', [...users.entries()].filter(([id,u]) => id !== socket.id && u.nameStyle).map(([id,u]) => ({id, name:u.styleName || u.username, gid:u.gid, style:u.nameStyle})));
    socket.emit('welcome', {
      onlineUsers: [...users.values()].map((u) => u.username),
      history
    });
    socket.emit('sharedPresetsStatus', {available:sharedPresets.enabled});
    if (sharedPresets.enabled) sharedPresets.list().then(presets => {
      if (users.has(socket.id)) socket.emit('sharedPresets', {presets});
    }).catch(() => socket.emit('sharedPresetsError', {message:'Shared presets could not be loaded.'}));

    if (!wasVerified) {
      socket.to('verified').emit('userJoined', { message: username + ' joined the chat' });
    }
    broadcastOnline();
  });

  // ----- Chat-Nachricht -----
  socket.on('chatMessage', (data) => {
    const user = users.get(socket.id);
    if (!user) return; // nur verifizierte Nutzer

    const now = Date.now();
    sendTimes = sendTimes.filter((t) => now - t < BURST_WINDOW_MS);

    if (sendTimes.length > 0 && now - sendTimes[sendTimes.length - 1] < MIN_MSG_INTERVAL_MS) return;
    if (sendTimes.length >= BURST_LIMIT) {
      socket.emit('chatError', { message: 'You are sending messages too fast.' });
      return;
    }

    const message = cleanMessage(data && data.message);
    if (!message) return;

    sendTimes.push(now);

    const payload = {
      id: socket.id,
      username: user.username, // Name kommt vom Server, nicht aus der Nachricht
      message,
      nameColor: cleanColor(data && data.nameColor)
    };

    history.push(payload);
    if (history.length > MAX_HISTORY) history.shift();

    io.to('verified').emit('newMessage', payload);
  });

  // Squad alerts: add this block inside io.on('connection', (socket) => { ... }).
  // Existing verified users are stored in the `users` map.
  let lastSquadAlertAt = 0;
  const squadAlertMessages = Object.freeze({
    sun: 'Everyone, meet at the sun!',
    leader: 'Everyone, meet at the leader!',
    leaderAttack: 'Everyone, attack the leader!',
    help: 'I need help!'
  });
  socket.on('squadAlert', (data) => {
    const user = users.get(socket.id);
    if (!user || !data || typeof data.type !== 'string') return;
    if (data.type !== 'custom' && !Object.prototype.hasOwnProperty.call(squadAlertMessages, data.type)) return;
    const message = data.type === 'custom' ? cleanMessage(data.message).slice(0, 120) : squadAlertMessages[data.type];
    if (!message) return;
    const now = Date.now();
    if (now - lastSquadAlertAt < 2000) return;
    lastSquadAlertAt = now;
    io.to('verified').emit('squadAlert', {
      id: socket.id, username: user.username,
      type: data.type, message
    });
  });

  // Cosmetics are exchanged only between verified clients and are strictly bounded.
  let lastNameStyleAt = 0;
  socket.on('nameStyle', data => {
    const user = users.get(socket.id), now = Date.now();
    if (!user || !data || !data.style || now - lastNameStyleAt < 500) return;
    const st = data.style;
    const hex = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
    const fonts = ['Arial','Georgia','Verdana','Courier New','Trebuchet MS','Impact','Exo 2','Orbitron','Bebas Neue','Press Start 2P','Monoton','Faster One','Bungee Shade','Rubik Glitch','Cinzel','Righteous','Nosifer','Black Ops One','Creepster','Butcherman','Pirata One','UnifrakturCook','Metal Mania','Great Vibes','Sacramento','Dancing Script','Pacifico','Lobster','Bangers','Luckiest Guy','Fredoka One','Permanent Marker','Wallpoet','Aldrich','Jura','Zen Dots','Tilt Warp','Rubik Wet Paint','Rubik Iso','Rubik Spray Paint','Rubik Vinyl','Bungee Inline','Bungee Spice','Fascinate','Frijole','Trade Winds'];
    if (!hex(st.color1) || !hex(st.color2) || !hex(st.accent) || !fonts.includes(st.font) || !['none','plate','sweep','neon','chevron','split','scan','image'].includes(st.banner)) return;
    let image = '';
    if (st.banner === 'image') {
      if (typeof st.image !== 'string' || st.image.length > Math.ceil(2097152 / 3) * 4 + 32 || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(st.image)) return;
      image = st.image;
    }
    lastNameStyleAt = now;
    const opacity = Number.isFinite(st.opacity) ? Math.max(0.1, Math.min(1, st.opacity)) : 0.75;
    user.nameStyle = {enabled: st.enabled === true, color1:st.color1, color2:st.color2, accent:st.accent, font:st.font, banner:st.banner, image, opacity};
    user.styleName = cleanName(data.name) || user.username;
    socket.to('verified').emit('nameStyle', {id:socket.id, name:user.styleName, gid:user.gid, style:user.nameStyle});
  });

  socket.on('sharePresets', data => {
    if (!users.has(socket.id) || !sharedPresets.enabled || !Array.isArray(data) || !data.length || data.length > 100) return;
    const entries = [];
    for (const item of data) {
      if (!item || typeof item.name !== 'string' || !item.preset || typeof item.preset !== 'object') continue;
      const name = item.name.replace(STRIP_CHARS, '').trim().slice(0,80);
      const preset = {};
      for (const key of ['badge','finish','laser','shipColor','lastNickname']) {
        const value = item.preset[key];
        if (value === null || typeof value === 'string' && value.length <= 80 || typeof value === 'number' && Number.isFinite(value)) preset[key] = value;
      }
      if (name && Object.keys(preset).length) entries.push({name,preset});
    }
    if (!entries.length) return;
    sharedPresets.addMany(entries).then(presets => io.to('verified').emit('sharedPresets', {presets})).catch(() => socket.emit('sharedPresetsError', {message:'Shared presets could not be saved.'}));
  });

  // ----- Position (Ally-Radar) -----
  let lastPos = 0;
  socket.on('allyPos', (data) => {
    const user = users.get(socket.id);
    if (!user) return;
    const now = Date.now();
    if (now - lastPos < 80) return;
    lastPos = now;
    const x = Number(data && data.x), y = Number(data && data.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const out = { id: socket.id, x, y, name: user.username };
    const gid = Number(data && data.gid);
    if (Number.isInteger(gid) && gid >= 0 && gid <= 255) {
      out.gid = gid;
      if (user.gid !== gid) { user.gid = gid; if (user.nameStyle) socket.to('verified').emit('nameStyle', {id:socket.id, name:user.styleName || user.username, gid, style:user.nameStyle}); }
    }
    socket.to('verified').emit('allyPos', out);
  });

  // ----- Verbindung getrennt -----
  socket.on('disconnect', () => {
    const user = users.get(socket.id);
    if (!user) return;
    users.delete(socket.id);
    io.to('verified').emit('userLeft', { message: user.username + ' left the chat' });
    socket.to('verified').emit('allyGone', { id: socket.id });
    broadcastOnline();
  });
});

// ---------- Start / Shutdown ----------
server.listen(PORT, () => {
  console.log('Chat server listening on port ' + PORT + ' (' + VALID_CODES.size + ' code(s) loaded, ally edge arrows: ' + (SHOW_ALLY_ARROWS ? 'on' : 'off') + ')');
});

function shutdown() {
  console.log('Shutting down...');
  io.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
process.on('unhandledRejection', (err) => console.error('unhandledRejection:', err));
process.on('uncaughtException', (err) => console.error('uncaughtException:', err));
