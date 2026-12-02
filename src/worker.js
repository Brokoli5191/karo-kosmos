/* =====================================================================
   Karo & Kosmos – Worker
   Statische Dateien kommen aus /public (ASSETS). Nur /api/* landet hier.
   /api ist zusätzlich durch Cloudflare Access geschützt; der Worker prüft
   das Access-JWT trotzdem selbst (RS256, iss, aud, exp).
   Zusammenführen und Reset-Epoch: public/js/merge.js (dieselbe Datei wie im Browser).
   ===================================================================== */
import '../public/js/merge.js';

const { merge, clean, same, empty } = globalThis.KKMerge;
const enc = new TextEncoder();
const dec = new TextDecoder();
let jwks = { keys: [], at: 0 };

const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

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
  if (!force && jwks.keys.length && Date.now() - jwks.at < 3600e3) return jwks.keys;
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
    if (p === '/api/login' && m === 'GET') return Response.redirect(url.origin + '/#karte', 302);
    if (!env.PROGRESS) return json({ error: 'kv-missing' }, 503);
    const key = 'user:' + email;

    if (p === '/api/progress' && m === 'GET') return json({ email, progress: await load(env, key) });

    if (p === '/api/progress' && m === 'PUT') {
      if (+(req.headers.get('content-length') || 0) > 256000) return json({ error: 'too-large' }, 413);
      let body;
      try { body = await req.json(); } catch (e) { return json({ error: 'bad-json' }, 400); }
      const stored = await load(env, key);
      const merged = merge(stored, body);
      if (!same(stored, merged)) await env.PROGRESS.put(key, JSON.stringify(merged)); // nur echte Änderungen schreiben
      return json({ email, progress: merged });
    }

    // Reset über die Epoch (Zähler, keine Uhrzeit). Neue Clients schicken den Reset per PUT mit höherer Epoch;
    // dieser Endpunkt bleibt für ältere Clients.
    if (p === '/api/reset' && m === 'POST') {
      const fresh = empty((await load(env, key)).epoch + 1);
      await env.PROGRESS.put(key, JSON.stringify(fresh));
      return json({ email, progress: fresh });
    }

    return json({ error: 'not-found' }, 404);
  }
};
