#!/usr/bin/env node
/* =====================================================================
   Abdeckung Klang × Bild: tippt auf jeder Route jedes sichtbare Bedien-
   element einmal an (Knöpfe, Optionen, Reiter, Regler, Kästchen) und
   prüft, ob danach (a) ein Klang ausgelöst wurde (Sound.play/hold oder
   Musik-Steuerung) und (b) sich sichtbar etwas tat (DOM, Klasse, Attribut,
   Bildschirmwechsel, Overlay). Ausgabe: Lücken je Route + Summe.
   Aufruf: node scripts/coverage-check.cjs  (Server auf KK_URL, Standard :8765)
   Optional: KK_ROUTES=w1,w2-labor  · KK_MAX=12 (Elemente je Route) · KK_FX=aus|dezent|voll (Effektstufe)
   Ausgenommen: Anmelden/Abmelden und „In der Claude-App öffnen“ (verlassen die Seite).
   ===================================================================== */
const { chromium } = require('playwright');
const BASE = process.env.KK_URL || 'http://localhost:8765/';
const MAX = +(process.env.KK_MAX || 12);
const SKIP = /anmelden|abmelden|einloggen|claude-app|app öffnen/i;
const SEL = 'button:not([disabled]), [role="button"], [role="tab"], input[type="range"]:not([disabled]), input[type="checkbox"]:not([disabled]), select:not([disabled]), a[href^="#"]';

// Läuft bei jedem Laden der Seite: Zähler für Klang und DOM-Änderungen
const HOOKS = () => {
  window.addEventListener('load', () => {
    window.__snd = 0; window.__mut = 0;
    for (const k of ['play', 'hold']) { const o = Sound[k]; Sound[k] = function (...a) { window.__snd++; return o.apply(this, a); }; }
    if (typeof Music !== 'undefined') for (const k of ['setEnabled', 'start', 'reward']) {
      const o = Music[k]; if (typeof o === 'function') Music[k] = function (...a) { window.__snd++; return o.apply(this, a); };
    }
    new MutationObserver(ms => { window.__mut += ms.length; }).observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
    window.__ready = true;
  });
};

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.addInitScript(HOOKS);
  await p.goto(BASE + '#karte'); await p.waitForTimeout(500);
  await p.evaluate(fx => {
    Object.assign(Store.data.settings, { soundAsked: true, musicAsked: true, onboarded: true, textInstant: true, sound: true, certSeen: true });
    if (fx) Store.data.settings.fx = fx;
    Store.save(); try { sessionStorage.setItem('kk.title', '1'); } catch (e) { /* egal */ }
  }, process.env.KK_FX || '');
  await p.reload(); await p.waitForFunction(() => window.__ready);
  const clean = () => p.evaluate(() => document.querySelectorAll('.snd-ask, .kk-title, .onboard').forEach(a => a.remove()));
  await p.waitForTimeout(400); await clean();
  const routes = process.env.KK_ROUTES ? process.env.KK_ROUTES.split(',') : await p.evaluate(() => {
    const r = ['karte', 'info', 'formelheft', 'fehlerheft', 'erfolge', 'musik'];
    for (const w of Object.keys(WORLDS)) { r.push(w); for (const m of WORLDS[w].modes) r.push(`${w}-${m.id}`); }
    return r;
  });
  const mark = () => p.evaluate(({ MAX, SEL, SKIP }) => {
    const skip = new RegExp(SKIP, 'i'), seen = new Set(), out = [];
    document.querySelectorAll('[data-cov]').forEach(e => e.removeAttribute('data-cov'));
    for (const el of document.querySelectorAll('#app ' + SEL.split(', ').join(', #app '))) {
      if (!el.offsetParent || el.closest('[hidden], .topbar')) continue;
      const label = (el.getAttribute('aria-label') || el.textContent || el.type || '').trim().replace(/\s+/g, ' ').slice(0, 40);
      if (skip.test(label)) continue;
      const key = el.tagName + ':' + label;
      if (seen.has(key)) continue;
      seen.add(key);
      el.dataset.cov = String(out.length);
      out.push({ i: out.length, label, tag: el.tagName.toLowerCase(), type: el.type || '' });
      if (out.length >= MAX) break;
    }
    return out;
  }, { MAX, SEL, SKIP: SKIP.source });
  const goto = async r => {
    await p.evaluate(r => { Overlay.closeAll(); if (Router.current !== r) location.hash = r; }, r);
    await p.waitForFunction(r => Router.current === r && !document.documentElement.dataset.tr, r, { timeout: 3000 }).catch(() => {});
    await p.waitForTimeout(250);
  };
  const gaps = [];
  let total = 0;
  for (const r of routes) {
    await goto(r);
    const items = await mark();
    for (const it of items) {
      const loc = p.locator(`[data-cov="${it.i}"]`).first();
      if (!(await loc.count())) continue;
      await p.evaluate(() => { window.__snd = 0; window.__mut = 0; window.__r = Router.current; });
      try {
        if (it.type === 'range') { await loc.focus(); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); }
        else await loc.click({ timeout: 1500 });
      } catch (e) { continue; }
      await p.waitForTimeout(220);
      let res;
      try { res = await p.evaluate(() => ({ snd: window.__snd, mut: window.__mut, nav: Router.current !== window.__r, ov: !!document.querySelector('#overlay-root > *') })); }
      catch (e) { // Seite neu geladen: Zähler sind weg, Element nicht bewertbar
        await p.waitForFunction(() => window.__ready).catch(() => {}); await clean();
        console.log(`  (Neuladen nach ${r} ${it.label})`); await goto(r); await mark(); continue;
      }
      total++;
      const vis = res.mut > 0 || res.nav || res.ov;
      if (!res.snd || !vis) gaps.push({ r, el: `${it.tag}${it.type ? '[' + it.type + ']' : ''} „${it.label}“`, snd: !!res.snd, vis });
      if (res.nav || res.ov) { await goto(r); await mark(); }
    }
  }
  const noSnd = gaps.filter(g => !g.snd).length, noVis = gaps.filter(g => !g.vis).length;
  console.log(`Effekte: ${await p.evaluate(() => Fx.level())} · Abdeckung: ${routes.length} Routen, ${total} Interaktionen angetippt · ohne Klang: ${noSnd} · ohne sichtbare Rückmeldung: ${noVis}`);
  for (const g of gaps) console.log(`  ${g.snd ? '     ' : 'KLANG'} ${g.vis ? '    ' : 'BILD'}  ${g.r.padEnd(16)} ${g.el}`);
  await b.close();
  process.exit(noSnd || noVis ? 1 : 0);
})();
