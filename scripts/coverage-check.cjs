#!/usr/bin/env node
/* =====================================================================
   Abdeckung Klang × Bild: tippt auf jeder Route jedes sichtbare Bedien-
   element einmal an (Knöpfe, Optionen, Reiter, Regler, Kästchen) und
   prüft, ob danach (a) ein Klang ausgelöst wurde (Sound.play/hold oder
   Musik-Steuerung) und (b) sich sichtbar etwas tat (DOM, Klasse, Attribut,
   Bildschirmwechsel, Overlay). Ausgabe: Lücken je Route + Summe.
   Aufruf: node scripts/coverage-check.cjs  (Server auf KK_URL, Standard :8765)
   Optional: KK_ROUTES=w1,w2-labor  · KK_MAX=12 (Elemente je Route)
   ===================================================================== */
const { chromium } = require('playwright');
const BASE = process.env.KK_URL || 'http://localhost:8765/';
const MAX = +(process.env.KK_MAX || 12);

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(BASE + '#karte'); await p.waitForTimeout(500);
  await p.evaluate(() => {
    Object.assign(Store.data.settings, { soundAsked: true, musicAsked: true, onboarded: true, textInstant: true, sound: true });
    Store.save(); try { sessionStorage.setItem('kk.title', '1'); } catch (e) { /* egal */ }
  });
  await p.reload(); await p.waitForTimeout(600);
  await p.evaluate(() => {
    document.querySelectorAll('.snd-ask, .kk-title, .onboard').forEach(a => a.remove());
    // Klang-Zähler: jede Anfrage zählt, auch wenn der Kontext (headless) stumm bleibt
    window.__snd = 0;
    for (const k of ['play', 'hold']) { const o = Sound[k]; Sound[k] = function (...a) { window.__snd++; return o.apply(this, a); }; }
    if (typeof Music !== 'undefined') for (const k of ['setEnabled', 'start', 'reward']) { const o = Music[k]; Music[k] = function (...a) { window.__snd++; return o.apply(this, a); }; }
    window.__mut = 0;
    new MutationObserver(ms => { window.__mut += ms.length; }).observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
  });
  const routes = process.env.KK_ROUTES ? process.env.KK_ROUTES.split(',') : await p.evaluate(() => {
    const r = ['karte', 'info', 'formelheft', 'fehlerheft', 'erfolge', 'musik'];
    for (const w of Object.keys(WORLDS)) { r.push(w); for (const m of WORLDS[w].modes) r.push(`${w}-${m.id}`); }
    return r;
  });
  const gaps = [];
  let total = 0;
  for (const r of routes) {
    await p.evaluate(r => { Overlay.closeAll(); location.hash = r; }, r);
    await p.waitForFunction(r => Router.current === r && !document.documentElement.dataset.tr, r, { timeout: 3000 }).catch(() => {});
    await p.waitForTimeout(250);
    // Kandidaten einmal sammeln (Beschriftung als Schlüssel); Navigation weg von der Route wird danach zurückgesetzt
    const items = await p.evaluate(MAX => {
      const sel = 'button:not([disabled]), [role="button"], [role="tab"], input[type="range"], input[type="checkbox"], select, a[href^="#"]';
      const seen = new Set(), out = [];
      for (const el of document.querySelectorAll('#app ' + sel.split(', ').join(', #app '))) {
        if (!el.offsetParent || el.closest('[hidden], .topbar')) continue;
        const label = (el.getAttribute('aria-label') || el.textContent || el.type || '').trim().replace(/\s+/g, ' ').slice(0, 40);
        const key = el.tagName + ':' + label;
        if (seen.has(key)) continue;
        seen.add(key);
        el.dataset.cov = String(out.length);
        out.push({ i: out.length, label, tag: el.tagName.toLowerCase(), type: el.type || '' });
        if (out.length >= MAX) break;
      }
      return out;
    }, MAX);
    for (const it of items) {
      const loc = p.locator(`[data-cov="${it.i}"]`).first();
      if (!(await loc.count())) continue;
      await p.evaluate(() => { window.__snd = 0; window.__mut = 0; window.__r = Router.current; });
      try {
        if (it.type === 'range') { await loc.focus(); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); }
        else await loc.click({ timeout: 1500, trial: false });
      } catch (e) { continue; }
      await p.waitForTimeout(220);
      const res = await p.evaluate(() => ({ snd: window.__snd, mut: window.__mut, nav: Router.current !== window.__r, ov: !!document.querySelector('#overlay-root > *') }));
      total++;
      const vis = res.mut > 0 || res.nav || res.ov;
      if (!res.snd || !vis) gaps.push({ r, el: `${it.tag}${it.type ? '[' + it.type + ']' : ''} „${it.label}“`, snd: !!res.snd, vis });
      // zurück auf die Route, falls weggeführt
      if (res.nav || res.ov) {
        await p.evaluate(r => { Overlay.closeAll(); if (Router.current !== r) location.hash = r; }, r);
        await p.waitForTimeout(250);
        await p.evaluate(MAX => { /* Markierungen sind nach Neuaufbau weg: neu setzen */
          const sel = 'button:not([disabled]), [role="button"], [role="tab"], input[type="range"], input[type="checkbox"], select, a[href^="#"]';
          const seen = new Set(); let n = 0;
          for (const el of document.querySelectorAll('#app ' + sel.split(', ').join(', #app '))) {
            if (!el.offsetParent || el.closest('[hidden], .topbar')) continue;
            const label = (el.getAttribute('aria-label') || el.textContent || el.type || '').trim().replace(/\s+/g, ' ').slice(0, 40);
            const key = el.tagName + ':' + label; if (seen.has(key)) continue; seen.add(key);
            el.dataset.cov = String(n++); if (n >= MAX) break;
          }
        }, MAX);
      }
    }
  }
  const noSnd = gaps.filter(g => !g.snd).length, noVis = gaps.filter(g => !g.vis).length;
  console.log(`Abdeckung: ${routes.length} Routen, ${total} Interaktionen angetippt · ohne Klang: ${noSnd} · ohne sichtbare Rückmeldung: ${noVis}`);
  for (const g of gaps) console.log(`  ${g.snd ? '     ' : 'KLANG'} ${g.vis ? '    ' : 'BILD'}  ${g.r.padEnd(16)} ${g.el}`);
  await b.close();
  process.exit(noSnd || noVis ? 1 : 0);
})();
