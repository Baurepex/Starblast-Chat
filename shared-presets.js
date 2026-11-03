'use strict';

// Optional private GitHub-backed shared presets; credentials stay on the server.
// The branch must already exist. No token is ever sent to clients.
//
// Deduplication: two presets count as identical only if ALL stored fields are equal
// (badge, finish, laser, shipColor, lastNickname - including which fields are present).
// The preset NAME is deliberately not part of the comparison; the first stored name wins.

const PRESET_KEYS = ['badge', 'finish', 'laser', 'shipColor', 'lastNickname'];
const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

function contentKey(preset) {
  const parts = [];
  if (preset && typeof preset === 'object') {
    for (const key of PRESET_KEYS) {
      if (!has(preset, key)) continue;
      const value = preset[key];
      parts.push([key, value === null ? null : String(value)]);
    }
  }
  return JSON.stringify(parts);
}

function dedupe(list) {
  const seen = new Set();
  const out = [];
  for (const item of Array.isArray(list) ? list : []) {
    if (!item || typeof item !== 'object' || !item.preset || typeof item.preset !== 'object') continue;
    const key = contentKey(item.preset);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function createStore(env = process.env, request = globalThis.fetch) {
  const repo = env.PRESET_GITHUB_REPOSITORY || '';
  const branch = env.PRESET_GITHUB_BRANCH || '';
  const token = env.PRESET_GITHUB_TOKEN || '';
  const enabled = /^[\w.-]+\/[\w.-]+$/.test(repo) && /^[\w./-]{1,120}$/.test(branch) && !!token && typeof request === 'function';
  const url = 'https://api.github.com/repos/' + repo + '/contents/anonymous-shared-presets.json';
  const headers = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' };
  let serial = Promise.resolve();
  let privateCheckedAt = 0;
  async function ensurePrivate() {
    if (Date.now() - privateCheckedAt < 30000) return;
    const response = await request('https://api.github.com/repos/' + repo, {headers});
    if (!response.ok || !(await response.json()).private) throw new Error('Shared presets require an accessible private GitHub repository');
    privateCheckedAt = Date.now();
  }
  async function fetchFile() {
    await ensurePrivate();
    const response = await request(url + '?ref=' + encodeURIComponent(branch), {headers});
    if (response.status === 404) return {sha:null, presets:[]};
    if (!response.ok) throw new Error('GitHub preset read failed: HTTP ' + response.status);
    const file = await response.json();
    if (file.encoding !== 'base64' || typeof file.content !== 'string') throw new Error('Invalid preset database file');
    const parsed = JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'));
    if (!Array.isArray(parsed.presets)) throw new Error('Invalid preset database');
    // Older files may already contain content duplicates: clean them on every read.
    return {sha:file.sha, presets:dedupe(parsed.presets)};
  }
  async function list() { if (!enabled) return []; return (await fetchFile()).presets; }
  function addMany(entries) {
    if (!enabled) return Promise.reject(new Error('Shared presets are not configured'));
    const task = serial.then(async () => {
      for (let attempt = 0; attempt < 3; attempt++) {
        const file = await fetchFile();
        const keys = new Set(file.presets.map(item => contentKey(item.preset)));
        const added = [];
        for (const entry of entries) {
          if (!entry || !entry.preset) continue;
          const key = contentKey(entry.preset);
          if (keys.has(key)) continue;   // identical content already stored (name is ignored)
          keys.add(key);
          added.push(entry);
        }
        if (!added.length) return file.presets;
        const presets = [...file.presets, ...added];
        if (presets.length > 1000) throw new Error('Shared preset database is full');
        const body = {message:'Update shared presets', branch, content:Buffer.from(JSON.stringify({version:1,presets}, null, 2)).toString('base64')};
        if (file.sha) body.sha = file.sha;
        const response = await request(url, {method:'PUT', headers, body:JSON.stringify(body)});
        if (response.ok) return presets;
        if (response.status !== 409 && response.status !== 422) throw new Error('GitHub preset write failed: HTTP ' + response.status);
      }
      throw new Error('Shared preset database changed repeatedly; try again');
    });
    serial = task.catch(() => {});
    return task;
  }
  return { enabled, list, add: entry => addMany([entry]), addMany };
}
module.exports = { createStore, contentKey, dedupe };
