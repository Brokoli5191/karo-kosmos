/* =====================================================================
   UI-Prüfung im echten Browser (Playwright, Chromium). Kein Teil von `node --test`.
   Start:
     python3 -m http.server 8765 --directory public
     node scripts/ui-check.cjs [Ausgabeordner]        (Standard: ui-check-out/)
   Braucht ein installiertes `playwright` (require('playwright')).

   Prüft:
   1. Sprechblasen: links/rechts/oben × kurz/lang × Prof/Einstein, Tag- und Nachtpapier,
      360 und 1440 px, DPR 3. Je Variante ein Screenshot um den Zipfel; Zipfel muss auf der
      richtigen Seite außerhalb der Blase liegen, der Ansatz auf dem geraden Kantenstück.
   2. Konsole: keine Fehler auf Karte, Info, Formelheft, Fehlerheft und allen Welt- und Modus-Seiten
      (360 und 1440 px); jede sichtbare Sprechblase hat ihren SVG-Umriss.
   3. rAF-Schleifen: 20× Modus rein/raus, danach darf auf der Karte keine Schleife mehr laufen.
   4. Bildrate beim Konfetti auf 360×780, einmal normal, einmal mit 4× gedrosselter CPU.
   Exit-Code 1, wenn eine Prüfung fehlschlägt.
   ===================================================================== */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.env.KK_URL || 'http://localhost:8765/';
const OUT = path.resolve(process.argv[2] || 'ui-check-out');
fs.mkdirSync(OUT, { recursive: true });
const fails = [];
const check = (ok, msg) => { if (!ok) fails.push(msg); console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const skipAsk = p => p.evaluate(() => {
  Object.assign(Store.data.settings, { soundAsked: true, musicAsked: true, onboarded: true }); Store.save();
  try { sessionStorage.setItem('kk.title', '1'); } catch (e) { /* egal */ }
  document.querySelectorAll('.snd-ask, .kk-title, .onboard').forEach(a => a.remove());
});
/** Hash setzen und warten, bis der Bildschirm (nach dem Übergang) steht */
const nav = async (p, r, extra = 60) => {
  await p.evaluate(r => { location.hash = r; }, r);
  await p.waitForFunction(r => Router.current === r && !document.documentElement.dataset.tr, r, { timeout: 3000 }).catch(() => {});
  await p.waitForTimeout(extra);
};

async function bubbles(b) {
  console.log('1 Sprechblasen');
  const long = 'Im 19. Jahrhundert war man sich sicher: Licht ist eine Welle, also braucht es ein Medium, den **Äther**. 1887 wollten Michelson und Morley den „Ätherwind“ messen und fanden nichts. Genau dieses Nichts hat die Physik umgekrempelt.';
  for (const theme of ['light', 'dark']) for (const w of [360, 1440]) {
    const p = await b.newPage({ viewport: { width: w, height: 1200 }, deviceScaleFactor: 3, colorScheme: theme });
    await p.goto(BASE + '#karte'); await p.waitForTimeout(400); await skipAsk(p);
    await p.evaluate(({ long }) => {
      const app = document.getElementById('app'); app.innerHTML = '';
      const wrap = h('div', { class: 'stack', style: { padding: '16px', maxWidth: '760px' } }); app.append(wrap);
      for (const side of ['left', 'right', 'top']) for (const [t, txt] of [['kurz', 'Kurz und knapp.'], ['lang', long]]) for (const sp of ['prof', 'einstein']) {
        const el = profSays(txt, { scale: 3, sprite: sp, who: sp === 'prof' ? 'Prof. Gamma' : 'Einstein', side });
        el.id = `b-${side}-${t}-${sp}`; wrap.append(el);
      }
    }, { long });
    await p.waitForTimeout(300);
    const res = await p.$$eval('.prof', ns => ns.map(n => {
      const bb = n.querySelector('.bubble'), s = bb.querySelector('.bubble-svg'), r = bb.getBoundingClientRect();
      const st = getComputedStyle(bb), rad = parseFloat(st.borderTopLeftRadius) || 0;
      return { id: n.id, side: s && s.dataset.side, tip: s ? s.dataset.tip.split(',').map(Number) : null, base: s ? s.dataset.base.split(',').map(Number) : null, W: r.width, H: r.height, x: r.left, y: r.top + scrollY, rad };
    }));
    for (const v of res) {
      const want = v.id.split('-')[1];
      if (!v.tip) { check(false, `${theme} ${w}px ${v.id}: kein SVG-Umriss`); continue; }
      const [tx, ty] = v.tip, [b0, b1] = v.base;
      const outside = want === 'left' ? tx < 0 : want === 'right' ? tx > v.W : ty < 0;
      const len = want === 'top' ? v.W : v.H;
      const straight = Math.min(b0, b1) >= v.rad && Math.max(b0, b1) <= len - v.rad;
      check(v.side === want && outside && straight, `${theme} ${w}px ${v.id}: Seite ${v.side}, Zipfel außen ${outside}, Ansatz auf gerader Kante ${straight}`);
      await p.screenshot({ path: path.join(OUT, `bubble-${theme}-${w}-${v.id}.png`), fullPage: true, clip: { x: Math.max(0, v.x + tx - 40), y: Math.max(0, v.y + ty - 40), width: 80, height: 80 } });
    }
    await p.screenshot({ path: path.join(OUT, `bubbles-${theme}-${w}.png`), fullPage: true });
    await p.close();
  }
}

async function routes(b) {
  console.log('2 Konsole und Sprechblasen auf allen Seiten');
  for (const w of [360, 1440]) {
    const p = await b.newPage({ viewport: { width: w, height: 800 } });
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|404/.test(m.text())) errs.push(m.text()); });
    await p.goto(BASE + '#karte'); await p.waitForTimeout(400); await skipAsk(p);
    const list = await p.evaluate(() => ['karte', 'info', 'formelheft', 'fehlerheft', ...Object.values(WORLDS).flatMap(W => [W.id, ...W.modes.filter(m => m.render).map(m => W.id + '-' + m.id)])]);
    const naked = [];
    for (const r of list) {
      await nav(p, r, 100);
      const bad = await p.$$eval('.prof', ns => ns.filter(n => n.getClientRects().length && !n.querySelector('.bubble-svg')).length);
      if (bad) naked.push(r);
    }
    check(!errs.length, `${w}px: ${list.length} Seiten ohne Konsolenfehler${errs.length ? ' – ' + errs.slice(0, 3).join(' | ') : ''}`);
    check(!naked.length, `${w}px: jede sichtbare Sprechblase hat ihren Umriss${naked.length ? ' – fehlt auf ' + naked.join(', ') : ''}`);
    await p.close();
  }
}

async function loops(b) {
  console.log('3 rAF-Schleifen nach 20× Modus rein/raus');
  const p = await b.newPage({ viewport: { width: 360, height: 780 } });
  await p.goto(BASE + '#karte'); await p.waitForTimeout(400); await skipAsk(p);
  // jede angemeldete rAF-Rückmeldung zählen
  await p.evaluate(() => { window.__raf = 0; const o = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => { window.__raf++; return o(f); }; });
  const modes = await p.evaluate(() => Object.values(WORLDS).flatMap(W => W.modes.filter(m => m.render).map(m => W.id + '-' + m.id)));
  // Labore mit Animation zuerst: die sind es, die Schleifen starten
  const pick = modes.filter(m => /labor|lightclock|myon|lamp|garage|zwillinge|drehscheibe|wetter|kepler|planetarium|kamera|signal|raumschiff/.test(m));
  const seq = (pick.length ? pick : modes);
  for (let i = 0; i < 20; i++) {
    await p.evaluate(r => { location.hash = r; }, seq[i % seq.length]); await p.waitForTimeout(220);
    await p.evaluate(() => { location.hash = 'karte'; }); await p.waitForTimeout(120);
  }
  await p.waitForTimeout(1000);
  const r1 = await p.evaluate(() => window.__raf); await p.waitForTimeout(1000); const r2 = await p.evaluate(() => window.__raf);
  check(r2 - r1 === 0, `nach 20 Wechseln laufen auf der Karte ${r2 - r1} rAF-Rückrufe pro Sekunde (soll 0)`);
  check(await p.evaluate(() => Fx.stops.size) === 0, 'keine Effekt-Schleife bleibt hängen');
  await p.close();
}

async function confettiFps(b) {
  console.log('4 Bildrate beim Konfetti, 360×780');
  // Je Stufe drei Messungen auf frischen Seiten (erstes Konfetti = kalter Pfad), gewertet wird der Median:
  // Ein einzelnes 600-ms-Fenster kippt sonst schon, wenn nebenher ein anderer Prozess rechnet.
  const med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
  for (const rate of [1, 4]) {
    const runs = [];
    for (let k = 0; k < 3; k++) {
      const p = await b.newPage({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 3 });
      await p.goto(BASE + '#w1'); await p.waitForTimeout(500); await skipAsk(p);
      const cdp = await p.context().newCDPSession(p);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate });
      runs.push(await p.evaluate(() => new Promise(res => {
        Fx.confetti();
        const times = []; let last = performance.now(); const t0 = last;
        const f = now => { times.push(now - last); last = now; if (now - t0 < 600) requestAnimationFrame(f); else res({ n: times.length, worst: Math.max(...times.slice(1)), fps: times.length / ((now - t0) / 1000) }); };
        requestAnimationFrame(f);
      })));
      await p.close();
    }
    const fps = med(runs.map(r => r.fps)), worst = med(runs.map(r => r.worst));
    check(fps >= 50 && worst <= 34, `CPU ×${rate}: ${Math.round(fps)} fps, längstes Bild ${Math.round(worst)} ms (Median aus 3; Einzelwerte ${runs.map(r => Math.round(r.worst)).join('/')} ms)`);
  }
}

(async () => {
  const b = await chromium.launch();
  try {
    await bubbles(b);
    await routes(b);
    await loops(b);
    await confettiFps(b);
  } finally { await b.close(); }
  console.log(fails.length ? `\n${fails.length} Prüfung(en) fehlgeschlagen.` : '\nAlles in Ordnung. Screenshots: ' + OUT);
  process.exit(fails.length ? 1 : 0);
})();
