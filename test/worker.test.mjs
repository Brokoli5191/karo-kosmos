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
