// Sync mit zwei simulierten Geräten: echter Store (core.js), echter Sync-Client (sync.js),
// echter Worker (src/worker.js) mit Test-Schlüssel und KV im Speicher – ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const b64u = buf => Buffer.from(buf).toString('base64url');
const { publicKey, privateKey } = await crypto.subtle.generateKey(
  { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', publicKey)), kid: 'k1', alg: 'RS256' };
globalThis.fetch = async () => new Response(JSON.stringify({ keys: [jwk] }));
const worker = (await import('../src/worker.js')).default;

async function token() {
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' }));
  const body = b64u(JSON.stringify({ iss: 'https://team.cloudflareaccess.com', aud: ['aud123'], exp: now + 600, email: 'sync@example.com' }));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', privateKey, new TextEncoder().encode(head + '.' + body));
  return `${head}.${body}.${b64u(sig)}`;
}
const TOKEN = await token();

function makeEnv() {
  const kv = new Map();
  return {
    TEAM_DOMAIN: 'team.cloudflareaccess.com', POLICY_AUD: 'aud123',
    ASSETS: { fetch: () => new Response('asset') },
    PROGRESS: { get: async k => (kv.has(k) ? kv.get(k) : null), put: async (k, v) => { kv.set(k, v); } },
    stored: () => JSON.parse(kv.get('user:sync@example.com') || 'null')
  };
}

const src = f => fs.readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8');
let tick = 1000; // gemeinsame, streng steigende Uhr für alle Geräte
const FakeDate = Object.assign(function () { throw new Error('new Date() nicht erwartet'); }, { now: () => ++tick });

/** Ein Gerät = eigener localStorage + eigener JS-Kontext mit core.js und sync.js */
function device(env) {
  const ls = new Map();
  const dev = { online: true };
  const ctx = vm.createContext({
    console, JSON, Math, URL, Promise, Error, TypeError, encodeURIComponent,
    Date: FakeDate,
    setTimeout: () => 0, clearTimeout: () => {},
    window: {
      localStorage: { getItem: k => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)) },
      addEventListener() {}, matchMedia: () => ({ matches: false })
    },
    document: { addEventListener() {}, visibilityState: 'visible', documentElement: {} },
    location: { href: '', hash: '' },
    fetch: async (path, init = {}) => {
      if (!dev.online) throw new TypeError('Failed to fetch');
      const headers = Object.assign({}, init.headers, { 'Cf-Access-Jwt-Assertion': TOKEN });
      return worker.fetch(new Request('https://physik.cowsay.win' + path, { method: init.method || 'GET', headers, body: init.body }), env);
    }
  });
  for (const f of ['merge.js', 'core.js', 'sync.js']) vm.runInContext(src(f), ctx, { filename: f });
  Object.assign(dev, vm.runInContext('({ Store, Sync, Progress })', ctx));
  dev.Store.load();
  dev.modes = () => Object.keys(dev.Store.data.modes).filter(k => dev.Store.data.modes[k].done).sort();
  return dev;
}

test('(a) offline zurücksetzen, offline weiterspielen, reconnecten: nichts geht verloren', async () => {
  const env = makeEnv();
  const A = device(env);
  await A.Sync.pull();
  assert.equal(A.Sync.state, 'synced');
  A.Progress.complete('w1', 'boot', 3);
  await A.Sync.push();
  assert.deepEqual(Object.keys(env.stored().modes), ['w1/boot']);

  A.online = false;
  assert.equal(await A.Sync.reset(), 'pending');
  assert.deepEqual(A.modes(), []);
  A.Progress.complete('w1', 'comic', 2);           // nach dem Reset offline gespielt
  A.Progress.complete('w1', 'sorter', 1);

  A.online = true;
  await A.Sync.pull();
  assert.deepEqual(A.modes(), ['w1/comic', 'w1/sorter'], 'Gerät behält, was nach dem Reset gespielt wurde');
  assert.deepEqual(Object.keys(env.stored().modes).sort(), ['w1/comic', 'w1/sorter'], 'Server übernimmt Reset und neuen Stand');
  assert.equal(env.stored().epoch, 1);
});

test('(b) ein Reset auf Gerät A kommt auf Gerät B an – auch wenn B inzwischen offline gespielt hat', async () => {
  const env = makeEnv();
  const A = device(env), B = device(env);
  await A.Sync.pull(); await B.Sync.pull();
  A.Progress.complete('w1', 'boot', 3);
  await A.Sync.push();
  await B.Sync.pull();
  assert.deepEqual(B.modes(), ['w1/boot']);

  B.online = false;
  B.Progress.complete('w1', 'labor', 2);           // B kennt den Reset noch nicht

  assert.equal(await A.Sync.reset(), 'server');
  A.Progress.complete('w2', 'comic', 3);
  await A.Sync.push();

  B.online = true;
  await B.Sync.pull();
  assert.deepEqual(B.modes(), ['w2/comic'], 'B übernimmt den Reset und den neuen Stand von A');
  assert.deepEqual(Object.keys(env.stored().modes), ['w2/comic'], 'der alte Stand von B kommt nicht zurück');
  await A.Sync.pull();
  assert.deepEqual(A.modes(), ['w2/comic']);
});

test('(c) Schularbeit, Comic und Fehlerjagd sind angemeldet wiederholbar', async () => {
  const env = makeEnv();
  const A = device(env), B = device(env);
  await A.Sync.pull(); await B.Sync.pull();

  // Zwischenstand auf A, B holt ihn sich
  A.Store.data.parts['w1/boss'] = { pts: { a: 3, b: 2 } };
  A.Store.data.parts['w2/comic'] = { page: 7, solved: [1, 2, 3] };
  A.Store.data.parts['w2/errors'] = { i: 6, mistakes: 2 };
  A.Store.save();
  await A.Sync.push();
  await B.Sync.pull();
  assert.deepEqual(B.Store.data.parts['w1/boss'].pts, { a: 3, b: 2 });

  // A schließt alles ab: Zwischenstände werden auf { t } geleert
  for (const [w, m] of [['w1', 'boss'], ['w2', 'comic'], ['w2', 'errors']]) { A.Progress.complete(w, m, 2); A.Progress.clearPart(w, m); }
  await A.Sync.push();
  await A.Sync.pull();
  await B.Sync.pull();
  for (const dev of [A, B]) {
    assert.equal(dev.Store.data.parts['w1/boss'].pts, undefined, 'kein „Schon bearbeitet“ nach Neustart');
    assert.equal(dev.Store.data.parts['w2/comic'].page, undefined, 'kein alter Comic-Index');
    assert.equal(dev.Store.data.parts['w2/errors'].i, undefined, 'kein alter Fehlerjagd-Index');
  }

  // Neuer Versuch auf B setzt sich wieder durch
  B.Store.data.parts['w1/boss'] = { pts: { a: 1 } };
  B.Store.save();
  await B.Sync.push();
  await A.Sync.pull();
  assert.deepEqual(A.Store.data.parts['w1/boss'].pts, { a: 1 });
  assert.ok(A.modes().includes('w1/boss'), 'Abschluss bleibt erhalten');
});

test('parts: ein unverändert zurückgeschriebener Zwischenstand behält seinen Zeitstempel', () => {
  const A = device(makeEnv());
  A.Store.data.parts['w2/gamma'] = { tab: 2, solved: [1] };
  A.Store.save();
  const t = A.Store.data.parts['w2/gamma'].t;
  assert.ok(Number.isFinite(t) && t > 0);
  A.Store.data.parts['w2/gamma'] = { tab: 2, solved: [1] }; // neues Objekt, gleicher Inhalt, ohne t
  A.Store.save();
  assert.equal(A.Store.data.parts['w2/gamma'].t, t, 'Zeitstempel bleibt');
  A.Store.data.parts['w2/gamma'] = { tab: 3, solved: [1] }; // echte Änderung: neuer Zeitstempel
  A.Store.save();
  assert.ok(A.Store.data.parts['w2/gamma'].t > t, 'Änderung stempelt neu');
});

test('Altstand bis 1.2.0: pendingReset wird zur Epoch, resetAt verschwindet', async () => {
  const env = makeEnv();
  const A = device(env);
  A.Store.data.sync.email = 'sync@example.com';
  A.Store.data.sync.pendingReset = true;
  A.Store.data.resetAt = 123;
  A.Store.save();
  A.Store.load();
  assert.equal(A.Store.data.epoch, 1);
  assert.equal(A.Store.data.sync.pendingReset, undefined);
  assert.equal(A.Store.data.resetAt, undefined);
});
