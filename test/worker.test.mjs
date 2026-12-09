// Prüft die JWT-Kontrolle des Workers mit einem selbst erzeugten Schlüssel – ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';

const b64u = buf => Buffer.from(buf).toString('base64url');
const { publicKey, privateKey } = await crypto.subtle.generateKey(
  { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', publicKey)), kid: 'k1', alg: 'RS256' };
globalThis.fetch = async () => new Response(JSON.stringify({ keys: [jwk] }));
const worker = (await import('../src/worker.js')).default;

const env = { TEAM_DOMAIN: 'team.cloudflareaccess.com', POLICY_AUD: 'aud123', ASSETS: { fetch: () => new Response('asset') }, PROGRESS: new Map() };
env.PROGRESS.get = env.PROGRESS.get.bind(env.PROGRESS);
env.PROGRESS.put = async (k, v) => Map.prototype.set.call(env.PROGRESS, k, v);

async function token(over = {}) {
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' }));
  const body = b64u(JSON.stringify({ iss: 'https://team.cloudflareaccess.com', aud: ['aud123'], exp: now + 600, email: 'Ich@Example.com', ...over }));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', privateKey, new TextEncoder().encode(head + '.' + body));
  return `${head}.${body}.${b64u(sig)}`;
}
const call = async (tok, path = '/api/progress', init = {}) => worker.fetch(new Request('https://physik.cowsay.win' + path, { ...init, headers: tok ? { 'Cf-Access-Jwt-Assertion': tok, 'content-type': 'application/json' } : {} }), env);

test('gültiges Token: Fortschritt lesen, mergen, zurücksetzen', async () => {
  const t = await token();
  let r = await call(t);
  assert.equal(r.status, 200);
  assert.equal((await r.json()).email, 'ich@example.com');
  r = await call(t, '/api/progress', { method: 'PUT', body: JSON.stringify({ modes: { 'w1/boot': { done: true, stars: 2, last: 1 } }, updatedAt: Date.now() }) });
  assert.equal((await r.json()).progress.modes['w1/boot'].stars, 2);
  r = await call(t, '/api/reset', { method: 'POST' });
  assert.deepEqual((await r.json()).progress.modes, {});
  r = await call(t, '/api/login');
  assert.equal(r.status, 302);
});

test('falsche aud, falscher iss, abgelaufen, manipuliert, ohne Token: 403', async () => {
  assert.equal((await call(await token({ aud: ['andere'] }))).status, 403);
  assert.equal((await call(await token({ iss: 'https://evil.example' }))).status, 403);
  assert.equal((await call(await token({ exp: Math.floor(Date.now() / 1000) - 5 }))).status, 403);
  const t = await token();
  const [h, , s] = t.split('.');
  const fake = b64u(JSON.stringify({ iss: 'https://team.cloudflareaccess.com', aud: ['aud123'], exp: 9999999999, email: 'boese@x.at' }));
  assert.equal((await call(`${h}.${fake}.${s}`)).status, 403);
  assert.equal((await call(null)).status, 403);
});

test('Härtung: Body-Limit auch ohne content-length, 405 mit Allow, fremder Origin', async () => {
  const t = await token();
  const big = new ReadableStream({ start(c) { for (let i = 0; i < 40; i++) c.enqueue(new Uint8Array(10000).fill(32)); c.close(); } });
  let r = await worker.fetch(new Request('https://physik.cowsay.win/api/progress', { method: 'PUT', body: big, duplex: 'half', headers: { 'Cf-Access-Jwt-Assertion': t } }), env);
  assert.equal(r.status, 413);
  r = await call(t, '/api/progress', { method: 'DELETE' });
  assert.equal(r.status, 405);
  assert.equal(r.headers.get('allow'), 'GET, PUT');
  r = await worker.fetch(new Request('https://physik.cowsay.win/api/reset', { method: 'POST', headers: { 'Cf-Access-Jwt-Assertion': t, origin: 'https://evil.example' } }), env);
  assert.equal(r.status, 403);
  r = await worker.fetch(new Request('https://physik.cowsay.win/api/progress', { method: 'PUT', body: '{}', headers: { 'Cf-Access-Jwt-Assertion': t, origin: 'https://physik.cowsay.win' } }), env);
  assert.equal(r.status, 200);
});

/* ---------- KV-Schreiblimit (Free-Plan: 1000 Writes pro Tag) ---------- */

/** Eigene Umgebung mit zählendem KV; fail(k, v) darf werfen */
function kvEnv(fail) {
  const kv = new Map(), log = [];
  return {
    log, kv,
    env: {
      TEAM_DOMAIN: 'team.cloudflareaccess.com', POLICY_AUD: 'aud123', ASSETS: { fetch: () => new Response('asset') },
      PROGRESS: { get: async k => (kv.has(k) ? kv.get(k) : null), put: async (k, v) => { if (fail) fail(k, v); log.push(v); kv.set(k, v); } }
    }
  };
}
const put = async (env, tok, body) => worker.fetch(new Request('https://physik.cowsay.win/api/progress',
  { method: 'PUT', headers: { 'Cf-Access-Jwt-Assertion': tok, 'content-type': 'application/json' }, body: JSON.stringify(body) }), env);
const nextMidnightUtc = now => { const d = new Date(now); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1); };

test('Gleichheitsprüfung: Sprung von updatedAt oder t ohne neuen Inhalt schreibt nicht in KV', async () => {
  const t = await token(), { env, log } = kvEnv();
  const base = {
    modes: { 'w1/boot': { done: true, stars: 2, last: 100 } },
    parts: { 'w1/labor': { slider: 0.6, t: 100 } },
    drafts: { 'w1-comic-1': { v: 'Licht ist überall gleich schnell', t: 100 } },
    fehler: { 'w1/boot#3': { t: 100, w: 'w1', m: 'boot', k: 'mcq', n: 1, s: 0 } },
    erfolge: { erster: 100 }, epoch: 0, updatedAt: 100
  };
  assert.equal((await put(env, t, base)).status, 200);
  assert.equal(log.length, 1, 'erster Stand wird geschrieben');

  // gleicher Inhalt, nur neuere Zeitstempel
  const bumped = structuredClone(base);
  bumped.updatedAt = 999; bumped.parts['w1/labor'].t = 900; bumped.drafts['w1-comic-1'].t = 900; bumped.fehler['w1/boot#3'].t = 900;
  let r = await put(env, t, bumped);
  assert.equal(r.status, 200);
  assert.equal(log.length, 1, 'reiner Zeitstempel-Sprung ist kein Write');
  assert.equal((await r.json()).progress.parts['w1/labor'].slider, 0.6);

  // älterer Stand (Server weiß schon mehr) und leerer Stand: nichts Neues
  r = await put(env, t, { modes: { 'w1/boot': { done: true, stars: 1, last: 50 } }, updatedAt: 1 });
  assert.equal(log.length, 1, 'Älteres ändert nichts');
  assert.equal((await r.json()).progress.modes['w1/boot'].stars, 2);
  await put(env, t, {});
  assert.equal(log.length, 1);

  // echte Änderungen werden geschrieben: Reglerwert, Entwurf, Fehlerheft-Serie, Sterne
  const steps = [
    b => { b.parts['w1/labor'] = { slider: 0.7, t: 1000 }; },
    b => { b.drafts['w1-comic-1'] = { v: 'Licht ist in jedem Inertialsystem gleich schnell', t: 1001 }; },
    b => { b.fehler['w1/boot#3'] = { ...b.fehler['w1/boot#3'], s: 1, t: 1002 }; },
    b => { b.modes['w1/boot'] = { done: true, stars: 3, last: 1003 }; }
  ];
  let cur = structuredClone(base);
  for (const [i, step] of steps.entries()) {
    step(cur);
    assert.equal((await put(env, t, cur)).status, 200);
    assert.equal(log.length, 2 + i, `Änderung ${i + 1} wird geschrieben`);
  }
});

test('kv-limit: KV.put wirft → 503 mit retryAt = nächstes 00:00 UTC, kein nackter 500', async () => {
  const t = await token();
  for (const msg of ['KV put() limit exceeded for the day.', 'Error: something unexpected']) {
    const { env, log } = kvEnv(() => { throw new Error(msg); });
    const before = Date.now();
    const r = await put(env, t, { modes: { 'w1/boot': { done: true, stars: 1, last: 1 } } });
    assert.equal(r.status, 503, msg);
    const b = await r.json();
    assert.equal(b.error, 'kv-limit', msg);
    const at = Date.parse(b.retryAt);
    assert.equal(at, nextMidnightUtc(before), 'retryAt ist das nächste 00:00 UTC');
    assert.match(b.retryAt, /T00:00:00\.000Z$/);
    const ra = +r.headers.get('retry-after');
    assert.ok(ra >= 1 && Math.abs(ra - (at - before) / 1000) < 5, 'Retry-After passt zu retryAt');
    assert.equal(log.length, 0);
  }
  // Reset-Endpunkt (ältere Clients) läuft über denselben Pfad
  const { env } = kvEnv(() => { throw new Error('KV put() limit exceeded for the day.'); });
  const r = await worker.fetch(new Request('https://physik.cowsay.win/api/reset', { method: 'POST', headers: { 'Cf-Access-Jwt-Assertion': t } }), env);
  assert.equal(r.status, 503);
  assert.equal((await r.json()).error, 'kv-limit');
});

test('kv-limit: Lesen geht weiter; nur der 429 pro Schlüssel ist nach einer Minute vorbei', async () => {
  const t = await token();
  let limit = false;
  const { env } = kvEnv(() => { if (limit) throw new Error('KV put() limit exceeded for the day.'); });
  await put(env, t, { modes: { 'w1/boot': { done: true, stars: 2, last: 1 } } });
  limit = true;
  // Gleicher Inhalt braucht keinen Write, also auch kein 503
  let r = await put(env, t, { modes: { 'w1/boot': { done: true, stars: 2, last: 1 } }, updatedAt: 5 });
  assert.equal(r.status, 200);
  r = await call(t, '/api/progress');
  assert.equal(r.status, 200);
  r = await worker.fetch(new Request('https://physik.cowsay.win/api/progress', { headers: { 'Cf-Access-Jwt-Assertion': t } }), env);
  assert.equal((await r.json()).progress.modes['w1/boot'].stars, 2);

  const busy = kvEnv(() => { throw new Error('KV PUT failed: 429 Too Many Requests'); });
  const before = Date.now();
  r = await put(busy.env, t, { modes: { 'w1/boot': { done: true, stars: 1, last: 1 } } });
  assert.equal(r.status, 503);
  const b = await r.json();
  assert.equal(b.error, 'kv-busy');
  const wait = Date.parse(b.retryAt) - before;
  assert.ok(wait >= 59e3 && wait <= 61e3 + 1000, 'eine Minute');
});
