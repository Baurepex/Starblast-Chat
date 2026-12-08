'use strict';

/**
 * Security-Block: meldet Client-Joins an einen Discord-Kanal (Webhook).
 * Env (Render):
 *   DISCORD_WEBHOOK_URL   Pflicht für Meldungen. Ohne Wert ist der Block aus.
 *   SECURITY_NOTIFY_FAILED  optional, true = auch falsche Code-Versuche melden
 *   SECURITY_LOG_IP         optional, true = IP in der Meldung (Standard: aus)
 */

const WEBHOOK_URL = (process.env.DISCORD_WEBHOOK_URL || '').trim();
const WEBHOOK_OK = /^https:\/\/(?:discord|discordapp)\.com\/api\/webhooks\/\d+\/[\w-]+$/.test(WEBHOOK_URL);
const flag = (v) => String(v || 'false').trim().toLowerCase() === 'true';
const NOTIFY_FAILED = flag(process.env.SECURITY_NOTIFY_FAILED);
const LOG_IP = flag(process.env.SECURITY_LOG_IP);

const DEDUPE_MS = 10 * 60 * 1000;  // gleicher Code + Name: höchstens 1 Meldung pro 10 min (Reconnects)
const MAX_QUEUE = 50;
const SEND_GAP_MS = 1000;          // Discord-Ratenlimit schonen

function createSecurity() {
  const enabled = WEBHOOK_OK;
  if (WEBHOOK_URL && !WEBHOOK_OK) console.error('[security] DISCORD_WEBHOOK_URL hat ein ungültiges Format.');
  console.log('[security] Discord-Meldungen: ' + (enabled ? 'an' : 'aus'));

  const lastSent = new Map(); // "code|name" -> timestamp
  const queue = [];
  let busy = false;

  const clean = (s, n) => String(s == null ? '' : s).replace(/`/g, "'").replace(/[\r\n]+/g, ' ').slice(0, n);

  async function post(body) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const res = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: ctrl.signal
      });
      if (res.status === 429) {
        const j = await res.json().catch(() => ({}));
        return Math.min(10000, Math.ceil((j.retry_after || 2) * 1000)); // später nochmal
      }
      return 0;
    } catch (_) {
      return 0; // Netzwerkfehler: Meldung verwerfen, Chat darf nie daran hängen
    } finally {
      clearTimeout(timer);
    }
  }

  async function pump() {
    if (busy) return;
    busy = true;
    while (queue.length) {
      const wait = await post(queue[0]);
      if (wait) { await new Promise((r) => setTimeout(r, wait)); continue; }
      queue.shift();
      await new Promise((r) => setTimeout(r, SEND_GAP_MS));
    }
    busy = false;
  }

  function enqueue(embed) {
    if (!enabled || queue.length >= MAX_QUEUE) return;
    queue.push({
      username: 'Anon Security',
      allowed_mentions: { parse: [] }, // Namen können niemals @everyone auslösen
      embeds: [{ ...embed, timestamp: new Date().toISOString() }]
    });
    pump();
  }

  return {
    enabled,

    // Erfolgreiche Verifizierung (neue Verbindung)
        // Erfolgreiche Verifizierung (neue Verbindung)
    // otherNames: Namen anderer gleichzeitig aktiver Verbindungen mit demselben Code
    notifyJoin({ code, username, ip, otherNames = [] }) {
      const conflict = otherNames.length > 0;
      const key = code + '|' + username + '|' + (conflict ? 'c' : 'ok');
      const now = Date.now();
      if (now - (lastSent.get(key) || 0) < DEDUPE_MS) return;
      lastSent.set(key, now);
      if (lastSent.size > 2000) for (const [k, t] of lastSent) if (now - t > DEDUPE_MS) lastSent.delete(k);

      const fields = [
        { name: 'Code', value: '`' + clean(code, 9) + '`', inline: true },
        { name: 'Name', value: '`' + clean(username, 24) + '`', inline: true }
      ];
      if (conflict) {
        fields.push({
          name: 'Gleichzeitig aktiv als',
          value: [...new Set(otherNames)].slice(0, 5).map((n) => '`' + clean(n, 24) + '`').join(', '),
          inline: false
        });
      }
      if (LOG_IP) fields.push({ name: 'IP', value: '`' + clean(ip, 64) + '`', inline: true });
      enqueue({
        title: conflict ? '⚠️ Code gleichzeitig mit anderem Namen aktiv' : '✅ Client-Join',
        color: conflict ? 0xffd23f : 0x1fd39b,
        fields
      });
    },

      const fields = [
        { name: 'Code', value: '`' + clean(code, 9) + '`', inline: true },
        { name: 'Name', value: '`' + clean(username, 24) + '`', inline: true },
        { name: 'Aktive Verbindungen mit diesem Code', value: String(activeWithCode), inline: true }
      ];
      if (LOG_IP) fields.push({ name: 'IP', value: '`' + clean(ip, 64) + '`', inline: true });
      enqueue({
        title: activeWithCode > 1 ? '⚠️ Client-Join (Code mehrfach aktiv)' : '✅ Client-Join',
        color: activeWithCode > 1 ? 0xffd23f : 0x1fd39b,
        fields
      });
    },

    // Falscher Code (der eingegebene Code wird bewusst nicht ausgegeben)
    notifyFailed({ username, ip }) {
      if (!NOTIFY_FAILED) return;
      const key = 'fail|' + ip;
      const now = Date.now();
      if (now - (lastSent.get(key) || 0) < 60 * 1000) return;
      lastSent.set(key, now);
      const fields = [{ name: 'Name', value: '`' + clean(username, 24) + '`', inline: true }];
      if (LOG_IP) fields.push({ name: 'IP', value: '`' + clean(ip, 64) + '`', inline: true });
      enqueue({ title: '❌ Falscher Code', color: 0xff5a5a, fields });
    }
  };
}

module.exports = { createSecurity };
