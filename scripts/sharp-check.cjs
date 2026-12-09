#!/usr/bin/env node
/* =====================================================================
   Schärfe der Sprites bei DPR 1–3 (Abnahme 8): Galerie #sprites, je Sprite ein Bildschirmfoto
   (an Gerätepixeln ausgerichtet). Gezählt werden Pixel im Inneren des Sprites, deren Farbe weder in der
   Sprite-Quelle noch im Hintergrund vorkommt: Mischfarben = Weichzeichnung.
   Der äußerste Gerätepixel zählt nicht mit: Liegt ein Element bei gebrochenem DPR auf einer krummen
   Geräteposition, kantenglättet der Browser die Außenkante; die Sprite-Pixel selbst bleiben hart.
   Aufruf: node scripts/sharp-check.cjs  (Server auf KK_URL, Standard :8765) · KK_STEP=2 (jedes n-te Sprite)
   Grenze: Mischpixel im Inneren ≤ 3 % je Sprite. Eichung: mit image-rendering: auto (bilinear) liegen die Sprites bei
   63–95 %, mit pixelated bei höchstens 1,2 % (kleine Symbole bei gebrochenem DPR, 4,5 Gerätepixel je Sprite-Pixel).
   ===================================================================== */
const { chromium } = require('playwright');
const BASE = process.env.KK_URL || 'http://localhost:8765/';
const STEP = Math.max(1, +(process.env.KK_STEP || 2));
const LIMIT = .03;
const VARIANTS = [[1, 'light'], [1.5, 'light'], [2, 'light'], [2.625, 'light'], [3, 'light'], [3, 'dark']];

(async () => {
  const b = await chromium.launch();
  const fails = [];
  for (const [dpr, theme] of VARIANTS) {
    const W = 1440, H = 900;
    const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: dpr, colorScheme: theme });
    await p.goto(BASE + '#karte'); await p.waitForTimeout(300);
    await p.evaluate(() => {
      Object.assign(Store.data.settings, { soundAsked: true, musicAsked: true, onboarded: true, fx: 'aus' });
      Store.save(); try { sessionStorage.setItem('kk.title', '1'); } catch (e) { /* egal */ }
    });
    await p.goto(BASE + '#sprites'); await p.reload(); await p.waitForTimeout(1200);
    const els = await p.$$('#app img.px, #app canvas.px');
    let checked = 0, worst = 0, worstName = '';
    for (let i = 0; i < els.length; i += STEP) {
      const el = els[i];
      const vis = await el.evaluate(e => { e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return r.width >= 8 && r.height >= 8; });
      const box = vis && await el.boundingBox();
      if (!box) continue;
      const lo = v => Math.floor(v * dpr) / dpr, hi = v => Math.ceil(v * dpr) / dpr;
      const x0 = lo(Math.max(0, box.x - 2)), y0 = lo(Math.max(0, box.y - 2)), x1 = hi(Math.min(W, box.x + box.width + 2)), y1 = hi(Math.min(H, box.y + box.height + 2));
      if (x1 - x0 < 8 || y1 - y0 < 8) continue;
      const buf = await p.screenshot({ clip: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } });
      const r = await el.evaluate(async (e, [b64, ox, oy, dpr]) => {
        const shot = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob());
        const c = new OffscreenCanvas(shot.width, shot.height), x = c.getContext('2d'); x.drawImage(shot, 0, 0);
        const d = x.getImageData(0, 0, shot.width, shot.height).data, SW = shot.width, SH = shot.height;
        let src;
        if (e.tagName === 'IMG') { await e.decode().catch(() => {}); const s = new OffscreenCanvas(e.naturalWidth, e.naturalHeight), sx = s.getContext('2d'); sx.drawImage(e, 0, 0); src = sx.getImageData(0, 0, s.width, s.height).data; }
        else src = e.getContext('2d').getImageData(0, 0, e.width, e.height).data;
        const key = (a, i) => (a[i] << 16) | (a[i + 1] << 8) | a[i + 2];
        const pal = new Set(), bg = new Set();
        for (let i = 0; i < src.length; i += 4) if (src[i + 3] > 250) pal.add(key(src, i));
        for (let xx = 0; xx < SW; xx++) for (const yy of [0, 1, SH - 2, SH - 1]) bg.add(key(d, (yy * SW + xx) * 4));
        for (let yy = 0; yy < SH; yy++) for (const xx of [0, 1, SW - 2, SW - 1]) bg.add(key(d, (yy * SW + xx) * 4));
        const near = (v, set) => { for (const q of set) if (Math.abs((v >> 16) - (q >> 16)) + Math.abs(((v >> 8) & 255) - ((q >> 8) & 255)) + Math.abs((v & 255) - (q & 255)) <= 9) return true; return false; };
        const R = e.getBoundingClientRect(), ex0 = (R.left - ox) * dpr + 2, ex1 = (R.right - ox) * dpr - 2, ey0 = (R.top - oy) * dpr + 2, ey1 = (R.bottom - oy) * dpr - 2;
        const memo = new Map(); let mixed = 0, tot = 0;
        for (let yy = 0; yy < SH; yy++) for (let xx = 0; xx < SW; xx++) {
          if (xx < ex0 || xx > ex1 || yy < ey0 || yy > ey1) continue;
          const v = key(d, (yy * SW + xx) * 4);
          let ok = memo.get(v); if (ok === undefined) { ok = near(v, pal) || near(v, bg); memo.set(v, ok); }
          tot++; if (!ok) mixed++;
        }
        const cell = e.closest('.spr-cell, figure, [data-fig]');
        return { mixed: tot ? mixed / tot : 0, name: (e.getAttribute('alt') || (cell && cell.textContent.trim().split('\n')[0]) || e.tagName).slice(0, 30) };
      }, [buf.toString('base64'), x0, y0, dpr]);
      checked++;
      if (r.mixed > worst) { worst = r.mixed; worstName = r.name; }
      if (r.mixed > LIMIT) fails.push(`DPR ${dpr} ${theme}: ${r.name} ${(r.mixed * 100).toFixed(2)} % Mischpixel`);
    }
    console.log(`  DPR ${String(dpr).padEnd(5)} ${theme.padEnd(5)} ${checked} Sprites · Mischpixel im Inneren max ${(worst * 100).toFixed(2)} %${worst ? ` (${worstName})` : ''}`);
    await p.close();
  }
  await b.close();
  if (fails.length) { console.log('\nUnscharf:\n  ' + fails.join('\n  ')); process.exit(1); }
  console.log('\nAlle Sprites scharf (Grenze 3 % Mischpixel im Inneren).');
})();
