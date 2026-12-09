/* =====================================================================
   Karo & Kosmos – Worker
   Statische Dateien kommen aus /public (ASSETS). Nur /api/* landet hier.
   /api ist zusätzlich durch Cloudflare Access geschützt; der Worker prüft
   das Access-JWT trotzdem selbst (RS256, iss, aud, exp).
   Zusammenführen und Reset-Epoch: public/js/merge.js (dieselbe Datei wie im Browser).
   ===================================================================== */
import '../public/js/merge.js';

const { merge, clean, sameContent, empty } = globalThis.KKMerge;
const enc = new TextEncoder();
const dec = new TextDecoder();
let jwks = { keys: [], at: 0 };
const JWKS_TTL = 3600e3, JWKS_COOLDOWN = 60e3; // Cache 1 h; bei unbekannter kid höchstens 1 Refetch pro Minute
const MAX_BODY = 256000;

const json = (obj, status = 200, extra = {}) => new Response(JSON.stringify(obj), {
  status,
  headers: Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, extra)
});

/** Body lesen und dabei hart bei MAX_BODY abbrechen – auch ohne oder mit falschem content-length. */
async function readBody(req) {
  if (+(req.headers.get('content-length') || 0) > MAX_BODY) return { tooLarge: true };
  if (!req.body) return { text: '' };
  const reader = req.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY) { try { await reader.cancel(); } catch (e) { /* egal */ } return { tooLarge: true }; }
    chunks.push(value);
  }
  const all = new Uint8Array(size);
  let off = 0;
  for (const c of chunks) { all.set(c, off); off += c.byteLength; }
  return { text: dec.decode(all) };
}

/** Schreibende Anfragen nur von der eigenen Seite (fehlender Origin, z. B. bei Tools, ist erlaubt). */
function sameOrigin(req, url) {
  const o = req.headers.get('origin');
  return !o || o === url.origin;
}

const ROUTES = { '/api/login': ['GET'], '/api/progress': ['GET', 'PUT'], '/api/reset': ['POST'] };

function b64url(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function issuer(env) {
  const t = String(env.TEAM_DOMAIN || '').trim().replace(/\/+$/, '');
  if (!t) return '';
  return t.startsWith('https://') ? t : 'https://' + t.replace(/^http:\/\//, '');
}

async function keys(env, force) {
  const age = Date.now() - jwks.at;
  if (jwks.keys.length && (force ? age < JWKS_COOLDOWN : age < JWKS_TTL)) return jwks.keys;
  const res = await fetch(issuer(env) + '/cdn-cgi/access/certs');
  if (!res.ok) throw new Error('JWKS nicht erreichbar');
  const data = await res.json();
  jwks = { keys: Array.isArray(data.keys) ? data.keys : [], at: Date.now() };
  return jwks.keys;
}

/** Gibt die E-Mail zurück, wenn das Access-JWT gültig ist, sonst null. */
async function verifyAccess(req, env) {
  const iss = issuer(env);
  if (!iss || !env.POLICY_AUD) return null;
  const token = req.headers.get('Cf-Access-Jwt-Assertion');
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  let header, payload;
  try {
    header = JSON.parse(dec.decode(b64url(parts[0])));
    payload = JSON.parse(dec.decode(b64url(parts[1])));
  } catch (e) { return null; }
  if (header.alg !== 'RS256' || !header.kid) return null;
  let jwk = (await keys(env, false)).find(k => k.kid === header.kid);
  if (!jwk) jwk = (await keys(env, true)).find(k => k.kid === header.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64url(parts[2]), enc.encode(parts[0] + '.' + parts[1]));
  if (!ok) return null;
  const now = Math.floor(Date.now() / 1000);
  const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (payload.iss !== iss || !aud.includes(env.POLICY_AUD)) return null;
  if (!payload.exp || payload.exp <= now) return null;
  if (payload.nbf && payload.nbf > now + 60) return null;
  if (!payload.email) return null;
  return String(payload.email).toLowerCase();
}

/** Nächstes 00:00 UTC (dann setzt Cloudflare die KV-Tageslimits zurück) */
function nextUtcMidnight(now = Date.now()) {
  const d = new Date(now);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
}

/**
 * KV.put schlägt fehl: 503 mit retryAt statt nacktem 500. Free-Plan: 1000 Writes pro Tag, danach scheitert
 * jedes put bis 00:00 UTC. Den Fehlertext dafür dokumentiert Cloudflare nicht, deshalb gilt jeder Fehler als
 * Tageslimit. Ausnahme ist der dokumentierte 429 (mehr als ein Write pro Sekunde auf denselben Schlüssel):
 * der ist nach einer Minute vorbei.
 */
function kvFailed(e, now = Date.now()) {
  const busy = /\b429\b|too many requests/i.test(String((e && e.message) || e));
  const at = busy ? now + 60e3 : nextUtcMidnight(now);
  return json({ error: busy ? 'kv-busy' : 'kv-limit', retryAt: new Date(at).toISOString() }, 503,
    { 'retry-after': String(Math.max(1, Math.ceil((at - now) / 1000))) });
}
async function put(env, key, value) {
  try { await env.PROGRESS.put(key, value); return null; } catch (e) { return kvFailed(e); }
}

async function load(env, key) {
  const raw = await env.PROGRESS.get(key);
  if (!raw) return empty(0);
  try { return clean(JSON.parse(raw)); } catch (e) { return empty(0); }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/') && url.pathname !== '/api') return env.ASSETS.fetch(req);

    let email = null;
    try { email = await verifyAccess(req, env); } catch (e) { return json({ error: 'auth-unavailable' }, 503); }
    if (!email) return json({ error: 'forbidden' }, 403);

    const p = url.pathname, m = req.method;
    if (ROUTES[p] && !ROUTES[p].includes(m)) return json({ error: 'method-not-allowed' }, 405, { allow: ROUTES[p].join(', ') });
    if ((m === 'PUT' || m === 'POST') && !sameOrigin(req, url)) return json({ error: 'bad-origin' }, 403);
    if (p === '/api/login' && m === 'GET') return Response.redirect(url.origin + '/#karte', 302);
    if (!env.PROGRESS) return json({ error: 'kv-missing' }, 503);
    const key = 'user:' + email;

    if (p === '/api/progress' && m === 'GET') return json({ email, progress: await load(env, key) });

    if (p === '/api/progress' && m === 'PUT') {
      const raw = await readBody(req);
      if (raw.tooLarge) return json({ error: 'too-large' }, 413);
      let body;
      try { body = JSON.parse(raw.text); } catch (e) { return json({ error: 'bad-json' }, 400); }
      const stored = await load(env, key);
      const merged = merge(stored, body);
      // Nur bei geändertem Inhalt schreiben: ein reiner Sprung von updatedAt oder t ist keine Änderung (KV-Schreiblimit)
      if (!sameContent(stored, merged)) { const fail = await put(env, key, JSON.stringify(merged)); if (fail) return fail; }
      return json({ email, progress: merged });
    }

    // Reset über die Epoch (Zähler, keine Uhrzeit). Neue Clients schicken den Reset per PUT mit höherer Epoch;
    // dieser Endpunkt bleibt für ältere Clients.
    if (p === '/api/reset' && m === 'POST') {
      const fresh = empty((await load(env, key)).epoch + 1);
      const fail = await put(env, key, JSON.stringify(fresh));
      if (fail) return fail;
      return json({ email, progress: fresh });
    }

    return json({ error: 'not-found' }, 404);
  }
};
