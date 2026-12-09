// Upload-Regeln des Sync-Clients gegen das KV-Schreiblimit (Free-Plan: 1000 Writes pro Tag).
// Echter Store (core.js), echtes Fehlerheft, echter Sync-Client, echter Worker mit zählendem KV;
// Uhr und Timer sind simuliert, damit eine ganze Lernstunde in Millisekunden durchläuft. Ausführen mit: node --test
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

const now0 = Math.floor(Date.now() / 1000);
const head = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' }));
const claims = b64u(JSON.stringify({ iss: 'https://team.cloudflareaccess.com', aud: ['aud123'], exp: now0 + 3600, email: 'lern@example.com' }));
const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', privateKey, new TextEncoder().encode(head + '.' + claims));
const TOKEN = `${head}.${claims}.${b64u(sig)}`;

const SEC = 1e3, MIN = 60e3;
const src = f => fs.readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8');
const nextMidnightUtc = t => { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1); };

/**
 * Ein Gerät mit simulierter Uhr und Timern. Der Worker selbst läuft auf der echten Uhr (JWT),
 * retryAt kommt also aus echter Zeit; die Geräteuhr startet deshalb bei Date.now().
 */
function device(opts = {}) {
  const clock = { t: opts.start || Date.now() };
  const timers = new Map();
  let nextId = 1;
  const pending = new Set();
  const kv = new Map();
  const stats = { puts: 0, keepalive: 0, writes: 0, gets: 0 };
  const kvFail = { on: false, msg: 'KV put() limit exceeded for the day.' };
  const env = {
    TEAM_DOMAIN: 'team.cloudflareaccess.com', POLICY_AUD: 'aud123', ASSETS: { fetch: () => new Response('asset') },
    PROGRESS: {
      get: async k => (kv.has(k) ? kv.get(k) : null),
      put: async (k, v) => { if (kvFail.on) throw new Error(kvFail.msg); stats.writes++; kv.set(k, v); }
    }
  };
  class FakeDate extends Date {
    constructor(...a) { super(...(a.length ? a : [clock.t])); }
    static now() { return clock.t; }
  }
  const listeners = { doc: {}, win: {} };
  const on = (bag) => (type, fn) => { (bag[type] = bag[type] || []).push(fn); };
  const doc = { addEventListener: on(listeners.doc), visibilityState: 'visible', documentElement: {} };
  const ls = new Map(opts.ls || []);
  if (opts.kv) for (const [k, v] of opts.kv) kv.set(k, v);
  const ctx = vm.createContext({
    console, JSON, Math, URL, Promise, Error, TypeError, encodeURIComponent, Number, String, Object, Array, Set, Map, TextEncoder,
    Date: FakeDate,
    setTimeout: (fn, ms = 0) => { const id = nextId++; timers.set(id, { at: clock.t + Math.max(0, +ms || 0), fn }); return id; },
    clearTimeout: id => { timers.delete(id); },
    window: {
      localStorage: { getItem: k => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)) },
      addEventListener: on(listeners.win), matchMedia: () => ({ matches: false })
    },
    document: doc, navigator: {},
    location: { href: '', hash: '' },
    fetch: (path, init = {}) => {
      const method = init.method || 'GET';
      if (method === 'PUT') { stats.puts++; if (init.keepalive) stats.keepalive++; }
      if (method === 'GET') stats.gets++;
      const p = worker.fetch(new Request('https://physik.cowsay.win' + path,
        { method, headers: Object.assign({}, init.headers, { 'Cf-Access-Jwt-Assertion': TOKEN }), body: init.body }), env);
      pending.add(p);
      p.finally(() => pending.delete(p));
      return p;
    }
  });
  for (const f of ['merge.js', 'core.js', 'fehlerheft.js', 'sync.js']) vm.runInContext(src(f), ctx, { filename: f });
  const dev = Object.assign(vm.runInContext('({ Store, Sync, Progress, Fehlerheft, Router })', ctx), { clock, stats, kv, kvFail, env, ls });
  dev.Store.load();

  /** alle angestoßenen Requests und ihre Folgearbeit abwarten */
  dev.settle = async () => {
    for (let i = 0; i < 12; i++) {
      await new Promise(r => setImmediate(r));
      if (pending.size) { await Promise.allSettled([...pending]); i = 0; }
    }
  };
  /** Uhr vorstellen; fällige Timer laufen in zeitlicher Reihenfolge */
  dev.advance = async ms => {
    const end = clock.t + ms;
    for (;;) {
      let due = null;
      for (const [id, tm] of timers) if (tm.at <= end && (!due || tm.at < due[1].at)) due = [id, tm];
      if (!due) break;
      timers.delete(due[0]);
      clock.t = Math.max(clock.t, due[1].at);
      due[1].fn();
      await dev.settle();
    }
    clock.t = end;
  };
  /** Bildschirmwechsel wie Router.render: current setzen, dann die after-Hooks */
  dev.go = async raw => {
    dev.Router.current = raw;
    for (const f of dev.Router.after) f(raw);
    await dev.settle();
  };
  dev.hide = async () => { doc.visibilityState = 'hidden'; (listeners.doc.visibilitychange || []).forEach(f => f()); await dev.settle(); };
  dev.show = async () => { doc.visibilityState = 'visible'; (listeners.doc.visibilitychange || []).forEach(f => f()); await dev.settle(); };
  dev.pagehide = async () => { (listeners.win.pagehide || []).forEach(f => f()); await dev.settle(); };
  dev.server = () => JSON.parse(kv.get('user:lern@example.com') || 'null');
  dev.start = async () => { await dev.Sync.pull(); await dev.settle(); };
  return dev;
}

/* Bausteine wie in den Welten: Zwischenstand, Regler, Entwurf, Antwort mit Fehlerheft */
let qn = 0;
function answer(d, w, m, ok) {
  const key = `${w}/${m}`, P = d.Store.data.parts;
  const cur = P[key] || {};
  P[key] = Object.assign({}, cur, { step: (cur.step || 0) + 1, score: (cur.score || 0) + (ok ? 1 : 0) });
  d.Store.save();
  const info = { id: `${w}/${m}#q${qn++ % 40}`, w, m, k: 'mcq', d: { q: 'Frage', opts: ['a', 'b'], a: 0 } };
  if (ok) d.Fehlerheft.hit(info); else d.Fehlerheft.miss(info);
}
function slide(d, w, m, v) {
  const key = `${w}/${m}`;
  d.Store.data.parts[key] = Object.assign({}, d.Store.data.parts[key], { slider: v });
  d.Store.save();
}

test('Lernstunde: 200 Antworten, 30 Entwürfe, Regler, 5 Modi geschafft → deutlich unter 50 PUTs', async t => {
  const d = device();
  await d.start();
  assert.equal(d.Sync.state, 'synced');
  const puts0 = d.stats.puts;

  await d.go('karte');
  const modes = [['w1', 'boot'], ['w1', 'labor'], ['w1', 'puzzle'], ['w2', 'boot'], ['w2', 'labor']];
  let answers = 0, drafts = 0;
  for (const [i, [w, m]] of modes.entries()) {
    await d.go(w);
    await d.go(`${w}-${m}`);
    // 40 Antworten in ca. 10 Minuten, dazwischen Regler und Entwürfe
    for (let a = 0; a < 40; a++) {
      answer(d, w, m, a % 4 !== 0); answers++;
      if (a % 3 === 0) slide(d, w, m, (a % 10) / 10);
      if (a % 7 === 3 && drafts < 30) { d.Progress.draft(`${w}-${m}-${a}`, `Begründung ${a}: weil c konstant ist`); drafts++; }
      if (a % 7 === 5 && drafts < 30) { d.Progress.draft(`${w}-${m}-${a - 2}`, `Begründung ${a}: weil c in jedem System konstant ist`); drafts++; }
      await d.advance(15 * SEC);
      if (i === 2 && a === 25) { await d.hide(); await d.advance(3 * MIN); await d.show(); } // Handy kurz weggelegt
    }
    d.Progress.complete(w, m, 3);
    if (i === 0) { d.Store.data.erfolge.erster = d.clock.t; d.Store.save(); }  // Erfolg im selben Atemzug
    await d.advance(20 * SEC);                                                // Urkunde ansehen
    await d.go(w);                                                            // zurück zur Welt
    await d.advance(30 * SEC);
  }
  // Rest der Stunde: Fehlerheft durchgehen, Wiederholungsrunde
  await d.go('fehlerheft');
  const open = d.Fehlerheft.list ? d.Fehlerheft.list() : [];
  await d.go('wiederholen');
  for (let a = 0; a < 12; a++) {
    const ids = Object.keys(d.Store.data.fehler).filter(k => !d.Store.data.fehler[k].x);
    if (!ids.length) break;
    const e = d.Store.data.fehler[ids[0]];
    d.Fehlerheft.hit({ id: ids[0], w: e.w, m: e.m, k: e.k, d: e.d });
    await d.advance(8 * SEC);
  }
  await d.go('karte');
  await d.advance(2 * MIN);
  await d.pagehide();
  await d.advance(10 * MIN);

  const puts = d.stats.puts - puts0;
  assert.equal(answers, 200);
  assert.equal(drafts, 30);
  assert.ok(open !== undefined);
  // Ziel: < 50 Writes pro Lerntag. Eine Lernstunde darf höchstens die Hälfte davon brauchen.
  assert.ok(puts <= 25, `PUTs in der Lernstunde: ${puts}`);
  assert.ok(d.stats.writes <= d.stats.puts, 'jeder KV-Write gehört zu einem PUT');
  t.diagnostic(`Lernstunde: ${puts} PUTs, ${d.stats.writes} KV-Writes, davon keepalive ${d.stats.keepalive}`);

  // Nichts ist verloren gegangen: Server = lokaler Stand (bis auf Zeitstempel)
  const srv = d.server();
  for (const [w, m] of modes) assert.equal(srv.modes[`${w}/${m}`].stars, 3);
  assert.equal(srv.erfolge.erster > 0, true);
  assert.equal(Object.keys(srv.drafts).length, Object.keys(d.Store.data.drafts).length);
  assert.deepEqual(srv.parts['w2/labor'], d.Store.data.parts['w2/labor']);
  assert.equal(d.Sync.pending, false);
});

test('Wichtiges: gebündelt nach 10 s Ruhe, Abschluss + Erfolg + Sterne = ein PUT', async () => {
  const d = device();
  await d.start();
  await d.go('w1-boot');
  const p0 = d.stats.puts;
  d.Progress.complete('w1', 'boot', 2);
  await d.advance(4 * SEC);
  d.Store.data.erfolge.erster = d.clock.t; d.Store.save();
  await d.advance(4 * SEC);
  d.Progress.complete('w1', 'boot', 3);                  // Sterne verbessert
  await d.advance(9 * SEC);
  assert.equal(d.stats.puts, p0, 'noch keine 10 s Ruhe');
  await d.advance(2 * SEC);
  assert.equal(d.stats.puts, p0 + 1, 'ein gebündelter Upload');
  assert.equal(d.server().modes['w1/boot'].stars, 3);
  assert.ok(d.server().erfolge.erster > 0);

  // Dauerfeuer verschiebt nicht ewig: spätestens 60 s nach dem ersten Anlass
  const p1 = d.stats.puts;
  for (let i = 0; i < 12; i++) { d.Store.data.erfolge['e' + i] = d.clock.t; d.Store.save(); await d.advance(8 * SEC); }
  assert.ok(d.stats.puts - p1 >= 1 && d.stats.puts - p1 <= 2, `Dauerfeuer: ${d.stats.puts - p1} PUTs in 96 s`);
});

test('Beiläufiges: kein eigener Upload; mit beim Verlassen des Modus, beim nächsten Upload oder nach 5 Minuten', async () => {
  const d = device();
  await d.start();
  await d.go('w1');
  await d.go('w1-labor');
  const p0 = d.stats.puts;
  for (let i = 0; i < 20; i++) { slide(d, 'w1', 'labor', i / 20); d.Progress.draft('w1-labor-1', 'Text ' + i); await d.advance(5 * SEC); }
  assert.equal(d.stats.puts, p0, 'Regler und Entwürfe laden nichts hoch');
  assert.ok(d.Sync.pending);
  await d.go('w1');                                      // weg vom Modus
  assert.equal(d.stats.puts, p0 + 1);
  assert.equal(d.server().parts['w1/labor'].slider, 0.95);
  assert.equal(d.server().drafts['w1-labor-1'].v, 'Text 19');
  assert.equal(d.Sync.pending, false);

  // Wechsel zwischen Nicht-Modus-Seiten lädt nichts hoch
  slide(d, 'w1', 'labor', 0.1);
  await d.go('formelheft');
  await d.go('karte');
  assert.equal(d.stats.puts, p0 + 1);

  // fährt beim nächsten wichtigen Upload mit
  d.Progress.complete('w1', 'boot', 1);
  await d.advance(11 * SEC);
  assert.equal(d.stats.puts, p0 + 2);
  assert.equal(d.server().parts['w1/labor'].slider, 0.1);

  // sonst spätestens 5 Minuten nach der ersten offenen Änderung, egal wie viel danach kommt
  await d.go('w1-labor');
  const p2 = d.stats.puts;
  for (let i = 0; i < 70; i++) { slide(d, 'w1', 'labor', (i % 9) / 10); await d.advance(10 * SEC); }  // 11:40 min
  assert.equal(d.stats.puts - p2, 2, 'zwei 5-Minuten-Fenster');
  await d.advance(10 * MIN);
  assert.equal(d.stats.puts - p2, 3, 'der Rest geht nach 5 Minuten');
  await d.advance(30 * MIN);
  assert.equal(d.stats.puts - p2, 3, 'nichts offen, nichts hochgeladen');
});

test('Verstecken und Schließen: Offenes geht per keepalive mit, ohne Offenes kein PUT', async () => {
  const d = device();
  await d.start();
  await d.go('w1-labor');
  slide(d, 'w1', 'labor', 0.3);
  const p0 = d.stats.puts;
  await d.hide();
  assert.equal(d.stats.puts, p0 + 1);
  assert.equal(d.stats.keepalive, 1);
  assert.equal(d.server().parts['w1/labor'].slider, 0.3);
  await d.show();
  await d.hide();
  await d.pagehide();
  assert.equal(d.stats.puts, p0 + 1, 'nichts offen');
  slide(d, 'w1', 'labor', 0.4);
  await d.pagehide();
  assert.equal(d.stats.keepalive, 2);
  assert.equal(d.server().parts['w1/labor'].slider, 0.4);
});

test('Fehlerheft: im Modus fährt es mit, auf „fehlerheft“ und „wiederholen“ ist es wichtig', async () => {
  const d = device();
  await d.start();
  await d.go('w1-boot');
  const p0 = d.stats.puts;
  for (let i = 0; i < 10; i++) { answer(d, 'w1', 'boot', false); await d.advance(6 * SEC); }
  assert.equal(d.stats.puts, p0, 'falsche Antworten im Modus laden nicht sofort hoch');
  await d.go('fehlerheft');
  assert.equal(d.stats.puts, p0 + 1, 'beim Verlassen des Modus');
  const id = Object.keys(d.Store.data.fehler).find(k => !d.Store.data.fehler[k].x);
  d.Fehlerheft.remove(id);                               // bewusst gestrichen
  await d.advance(11 * SEC);
  assert.equal(d.stats.puts, p0 + 2);
  assert.equal(d.server().fehler[id].x, 1);

  await d.go('wiederholen');
  const e = Object.entries(d.Store.data.fehler).find(([, v]) => !v.x);
  d.Fehlerheft.hit({ id: e[0], w: e[1].w, m: e[1].m, k: e[1].k, d: e[1].d });
  await d.advance(11 * SEC);
  assert.equal(d.stats.puts, p0 + 3);
  assert.equal(d.server().fehler[e[0]].s, 1);
});

test('Reset: sofort, auch wenn vorher nur Beiläufiges offen war', async () => {
  const d = device();
  await d.start();
  d.Progress.complete('w1', 'boot', 3);
  await d.advance(11 * SEC);
  const p0 = d.stats.puts;
  assert.equal(await d.Sync.reset(), 'server');
  assert.equal(d.stats.puts, p0 + 1);
  assert.deepEqual(d.server().modes, {});
  assert.equal(d.server().epoch, 1);
});

test('kv-limit: „paused“ statt „offline“, alles bleibt lokal, Upload erst nach retryAt', async () => {
  const d = device();
  await d.start();
  await d.go('w1-boot');
  d.kvFail.on = true;
  d.Progress.complete('w1', 'boot', 2);
  const tFail = Date.now();
  await d.advance(11 * SEC);
  assert.equal(d.Sync.state, 'paused');
  const until = d.Sync.pausedUntil;
  assert.equal(until, nextMidnightUtc(tFail), 'bis zum nächsten 00:00 UTC');
  assert.equal(d.Store.data.sync.pausedUntil, until, 'überlebt einen Neustart');
  assert.ok(d.Sync.pending);

  // weiterlernen: wichtig und beiläufig, verstecken, Modus verlassen → kein einziger Versuch
  const p0 = d.stats.puts;
  d.Progress.complete('w1', 'labor', 3);
  for (let i = 0; i < 30; i++) { answer(d, 'w1', 'labor', i % 3 !== 0); await d.advance(20 * SEC); }
  await d.go('w1');
  await d.hide();
  await d.pagehide();
  await d.show();
  assert.equal(d.stats.puts, p0, 'kein PUT vor retryAt');
  assert.equal(d.Sync.state, 'paused');
  assert.equal(d.Store.data.modes['w1/labor'].stars, 3, 'lokal aufgehoben');

  // Mitternacht UTC: Limit zurückgesetzt, genau ein Upload bringt alles hoch
  d.kvFail.on = false;
  await d.advance(Math.max(0, until - d.clock.t) + 31 * SEC);
  assert.equal(d.stats.puts, p0 + 1);
  assert.equal(d.Sync.state, 'synced');
  assert.equal(d.Sync.pausedUntil, 0);
  assert.equal(d.server().modes['w1/boot'].stars, 2);
  assert.equal(d.server().modes['w1/labor'].stars, 3);
  assert.equal(d.server().parts['w1/labor'].step, 30);
});

test('kv-limit: Neustart während der Pause lädt nichts hoch, danach schon', async () => {
  const d = device();
  await d.start();
  d.kvFail.on = true;
  d.Progress.complete('w1', 'boot', 1);
  await d.advance(11 * SEC);
  assert.equal(d.Sync.state, 'paused');
  const until = d.Sync.pausedUntil;

  // Seite neu laden: gleicher localStorage, gleicher Server-Stand
  const e = device({ start: d.clock.t, ls: d.ls, kv: d.kv });
  e.kvFail.on = true;
  await e.start();
  assert.equal(e.Sync.state, 'paused');
  assert.equal(e.Sync.pausedUntil, until);
  assert.equal(e.stats.puts, 0, 'der Neustart probiert es nicht erneut');
  e.kvFail.on = false;
  await e.advance(until - e.clock.t + 31 * SEC);
  assert.equal(e.stats.puts, 1);
  assert.equal(e.server().modes['w1/boot'].stars, 1);
  assert.equal(e.Sync.state, 'synced');
});

test('keepalive nur bis 60 kB (Browser-Grenze 64 KiB), größere Stände gehen normal hoch', async () => {
  const d = device();
  await d.start();
  await d.go('w1-comic');
  d.Progress.draft('w1-comic-lang', 'ä'.repeat(40000));   // 80 kB in UTF-8
  await d.hide();
  assert.equal(d.stats.keepalive, 0);
  assert.equal(d.server().drafts['w1-comic-lang'].v.length, 40000);
  await d.show();
  d.Progress.draft('w1-comic-lang', 'kurz');
  await d.hide();
  assert.equal(d.stats.keepalive, 1);
});

test('Wiederholung ohne Verbesserung (z. B. Blitzrunde, Welt 10): kein eigener Upload, kommt beim Verlassen mit', async () => {
  const d = device();
  await d.start();
  await d.go('w10-blitz');
  d.Progress.complete('w10', 'blitz', 2);                // erstmals geschafft: wichtig
  await d.advance(11 * SEC);
  const p0 = d.stats.puts;
  assert.equal(d.server().modes['w10/blitz'].stars, 2);
  for (let i = 0; i < 10; i++) {                         // zehn weitere Runden, keine Verbesserung
    d.Progress.complete('w10', 'blitz', i % 2 ? 1 : 2);
    await d.advance(60 * SEC);
  }
  assert.ok(d.stats.puts - p0 <= 2, `zehn Runden ohne neue Sterne: ${d.stats.puts - p0} PUTs (nur der 5-Minuten-Takt)`);
  d.Progress.complete('w10', 'blitz', 3);                // neuer Bestwert: wieder wichtig
  await d.advance(11 * SEC);
  assert.equal(d.server().modes['w10/blitz'].stars, 3);
  const p1 = d.stats.puts;
  d.Progress.complete('w10', 'blitz', 3);
  await d.go('w10');                                     // beim Verlassen kommt „last“ mit
  assert.equal(d.stats.puts, p1 + 1);
  assert.equal(d.server().modes['w10/blitz'].last, d.Store.data.modes['w10/blitz'].last);
});
