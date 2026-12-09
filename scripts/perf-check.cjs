#!/usr/bin/env node
/* =====================================================================
   Leistung bei Musik + Effekten: 360×780, CPU ×4 (CDP-Drosselung).
   Musik läuft (Autoplay erlaubt), dann je Szene: Long Tasks (> 50 ms, PerformanceObserver)
   und Bildrate (rAF). Szenen: Karte mit Musik, Welt betreten (Thema + Signatur) und
   Themen-Feier je Welt, Konfetti + Feuerwerk, Urkunde, Bildschirmwechsel in Folge.
   Aufruf: node scripts/perf-check.cjs  (Server auf KK_URL, Standard :8765) · KK_RATE=4
   Grenze: kein Long Task > 50 ms durch Effekte oder Musik (Maximum aus 3 Läufen je Szene); Konfetti und
   Feiern ≥ 50 fps (Median). Long Tasks im Navigationsfenster (hashchange bis Ende Router.render, samt Layout),
   stehen getrennt als „Aufbau“ (Messwert, keine Grenze: das DOM einer Seite entsteht in einem Stück).
   ===================================================================== */
const { chromium } = require('playwright');
const BASE = process.env.KK_URL || 'http://localhost:8765/';
const RATE = +(process.env.KK_RATE || 4);
const med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const fails = [];
  const page = async () => {
    const p = await b.newPage({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 3 });
    const errs = []; p.on('pageerror', e => errs.push(String(e)));
    p.on('console', m => { if (m.type() === 'error' && !/status of 404/.test(m.text())) errs.push(m.text()); });
    p.on('response', r => { if (r.status() >= 400 && !r.url().includes('/api/')) errs.push(`HTTP ${r.status()} ${r.url()}`); }); // /api/ gibt es lokal nicht (kein Worker)
    await p.goto(BASE + '#karte'); await p.waitForTimeout(300);
    await p.evaluate(() => {
      Object.assign(Store.data.settings, { soundAsked: true, musicAsked: true, onboarded: true, sound: true, music: true, fx: 'voll' });
      Store.save(); try { sessionStorage.setItem('kk.title', '1'); } catch (e) { /* egal */ }
    });
    await p.reload(); await p.waitForTimeout(700);
    await p.evaluate(() => { document.querySelectorAll('.snd-ask, .kk-title, .onboard').forEach(a => a.remove()); Music.setEnabled(true); Music.start(); });
    await p.waitForTimeout(1200); // Musik eingeschwungen, Ladespitzen vorbei
    await p.waitForFunction(() => Anim.warmed, null, { timeout: 8000 }).catch(() => {}); // Filmstreifen vorgewärmt (wie nach ein paar Sekunden auf der Karte)
    const cdp = await p.context().newCDPSession(p);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
    p._errs = errs;
    return p;
  };
  // misst ms lang: Long Tasks und Bildzeiten, während act() läuft
  // build: true → der synchrone Aufruf von act (z. B. Urkunde.show baut ein Overlay) zählt als Aufbau
  const measure = (p, act, ms, build) => p.evaluate(({ act, ms, build }) => new Promise(res => {
    const lt = [], build = [], win = [];
    // Navigationsfenster: vom hashchange (Übergang startet) bis zum Ende von Router.render
    if (!Router._kkWrap) {
      addEventListener('hashchange', e => { window.__nav = e.timeStamp - 2; }, true); // timeStamp: vor allen Handlern
      const f = Router.render; Router.render = function (...a) { const t = window.__nav != null ? Math.min(window.__nav, performance.now()) : performance.now(); window.__nav = null; try { return f.apply(this, a); } finally { (window.__win || []).push([t, performance.now()]); } };
      Router._kkWrap = true;
    }
    window.__win = win;
    const ob = new PerformanceObserver(l => { for (const e of l.getEntries()) {
      const a = e.startTime, z = a + e.duration;
      (win.some(([t0, t1]) => t0 < z && t1 > a) ? build : lt).push(Math.round(e.duration));
    } });
    ob.observe({ type: 'longtask' });
    const times = []; let last = performance.now(); const t0 = last;
    const a0 = performance.now(); (0, eval)(act); if (build) win.push([a0, performance.now()]);
    const f = now => {
      times.push(now - last); last = now;
      if (now - t0 < ms) requestAnimationFrame(f);
      else setTimeout(() => { ob.disconnect(); const w = times.slice(1); res({ lt, build, fps: w.length / ((now - t0) / 1000), worst: Math.max(...w), playing: Music.playing }); }, 60);
    };
    requestAnimationFrame(f);
  }), { act, ms, build: !!build });

  const scenes = [
    { name: 'Karte, nur Musik', act: '0', ms: 2000, route: 'karte' },
    { name: 'Konfetti + Feuerwerk', act: 'Fx.confetti(); Fx.fireworks(6)', ms: 1500, route: 'w1', fps: true },
    { name: 'Urkunde (frisch, mit Feuerwerk)', act: 'Urkunde.show({ fresh: true })', ms: 3500, route: 'karte', build: true },
    { name: 'Bildschirmwechsel ×6', nav: true, act: `(() => { const r = ['w1','w1-labor','w2','w2-lightclock','w3','karte']; r.forEach((x, i) => setTimeout(() => { location.hash = x; }, i * 450)); })()`, ms: 3000, route: 'karte' }
  ];
  for (let n = 1; n <= 9; n++) {
    scenes.push({ name: `Welt ${n} betreten (Thema + Signatur)`, act: `location.hash = 'w${n}'`, ms: 1800, route: 'karte' });
    scenes.push({ name: `Welt ${n}: Themen-Feier`, act: `Fx.celebrate('w${n}', 180, 390)`, ms: 1500, route: `w${n}`, fps: true });
  }
  const rows = [];
  for (const s of scenes) {
    const runs = [];
    for (let k = 0; k < 3; k++) {
      const p = await page();
      await p.evaluate(r => { if (Router.current !== r) location.hash = r; }, s.route);
      await p.waitForTimeout(900);
      runs.push(await measure(p, s.act, s.ms, s.build));
      if (p._errs.length && k === 0) fails.push(`${s.name}: Konsole ${p._errs[0]}`);
      await p.close();
    }
    const maxLt = Math.max(...runs.map(r => Math.max(0, ...r.lt))), fps = med(runs.map(r => r.fps)), worst = med(runs.map(r => r.worst));
    const bMax = Math.max(...runs.map(r => Math.max(0, ...r.build)));
    // reine Navigationsfolge: nur Messwert (alles darin ist Aufbau, auch die ersten Frames der neuen Seiten)
    const ok = s.nav || (maxLt <= 50 && (!s.fps || fps >= 50));
    if (!ok) fails.push(s.name);
    rows.push(s.name);
    if (s.nav) { console.log(`  info ${s.name.padEnd(36)} Long Tasks max ${Math.max(maxLt, bMax)} ms (Aufbau ${bMax}, dazwischen ${maxLt}) · ${Math.round(fps)} fps`); continue; }
    console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${s.name.padEnd(36)} Effekt/Musik max ${String(maxLt).padStart(3)} ms (Läufe ${runs.map(r => Math.max(0, ...r.lt)).join('/')}) · ${Math.round(fps)} fps · längstes Bild ${Math.round(worst)} ms · Musik ${runs.every(r => r.playing) ? 'an' : 'AUS'}${bMax ? ` · Aufbau max ${bMax} ms` : ''}`);
  }
  await b.close();
  console.log(fails.length ? `\n${fails.length} Szene(n) über der Grenze: ${fails.join(' · ')}` : `\nAlle ${rows.length} Szenen in der Grenze (CPU ×${RATE}).`);
  process.exit(fails.length ? 1 : 0);
})();
