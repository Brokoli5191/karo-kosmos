/* =====================================================================
   Musik-Prüfung im echten Browser (Playwright, Chromium, OfflineAudioContext). Kein Teil von `node --test`.
   Start:
     python3 -m http.server 8780 --directory public      (läuft keiner, startet das Skript ihn selbst)
     node scripts/music-check.cjs [Ausgabeordner]         (Standard: /tmp/musik/, Screenshots der Musik-Box)
   Umgebung: KK_URL (Standard http://localhost:8780/), KK_ONLY=karte,w3 (nur diese Themen, zum Ausprobieren).

   Rendert jedes Thema mit derselben Signalkette wie im Spiel (Music-Engine → Sound.musicIn() → Kompressor des Kerns,
   über Sound._test.use(OfflineAudioContext)) und misst:
   - Pegel: RMS und Peak (dBFS) hinter dem Kompressor, Clipping-Samples (|x| ≥ 1)
       A  normal, Musik-Lautstärke 35 % (Standard), mit Papierknistern, 60 s
       B  ruhig (wenigste Stimmen), 35 %, ohne Knistern, 60 s  → Stillelücken (> 2 s unter −60 dBFS)
       C  lebendig + Belohnung, Lautstärke 100 % (schlimmster Fall), 60 s → Peak, Clipping
   - Wiederholung: Autokorrelation auf dem Takt-Raster über ≥ 36 Takte (Render A verlängert). Merkmal je Sechzehntel:
     positiver spektraler Fluss des Bandbetrags in 24 Bändern (Einsätze; robust gegen Bandschwanken und Knistern),
     davon abgezogen das mittlere Taktprofil (Metrum und gleichmäßiges Ticken gelten nicht als Wiederholung).
     Für jedes Paar 16-Takt-Fenster (Abstand 1…20 Takte) die Pearson-Korrelation r16. Kontrollprobe je Thema:
     dasselbe Thema als echte 4-Takt-Schleife (L). Verlangt: r16 < REP_MAX und r16 ≤ r16(L) − REP_GAP.
   - Stimmen: höchstes gleichzeitiges Maximum aus dem Scheduler (Lanes + Einzelstimmen), ≤ 8.
   - Ducking-Nachweis: dieselbe Musik mit und ohne Ducking, Pegelunterschied im Duck-Fenster: trockene Kette (ohne Hall)
     −8 dB ± 0,5; volle Kette mit Hall weicher (die Hallfahne von vorher läuft weiter), −5…−9 dB.
   - Musik-Box (#musik): lädt ohne Konsolenfehler, alle 10 Themen als Knöpfe, Tippflächen ≥ 44 px.
   Ausgabe als Tabelle, Exit-Code 1 bei Verstoß.
   ===================================================================== */
const { chromium } = require('playwright');
const http = require('http');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const BASE = process.env.KK_URL || 'http://localhost:8780/';
const OUT = path.resolve(process.argv[2] || '/tmp/musik');
const PEAK_MAX = -1;        // dBFS
const GAP_MAX = 2;          // s unter −60 dBFS
const REP_MAX = .85;        // Korrelation der Einsatz-Merkmale zweier 16-Takt-Fenster
const REP_GAP = .1;         // Abstand zur echten Schleife desselben Themas
const VOICES_MAX = 8;
fs.mkdirSync(OUT, { recursive: true });

const fails = [];
const check = (ok, msg) => { if (!ok) fails.push(msg); return ok; };
const up = url => new Promise(res => { http.get(url, r => { r.resume(); res(r.statusCode < 500); }).on('error', () => res(false)); });
const sleep = ms => new Promise(r => setTimeout(r, ms));

/** Läuft im Browser: rendern und messen. Rückgabe nur Zahlen (keine Samples). */
async function renderInPage(o) {
  const sr = 44100, n = Math.ceil(o.seconds * sr);
  const off = new OfflineAudioContext(2, n, sr);
  Sound._test.use(off);                       // gleiche Kette wie im Spiel: musicIn → Kompressor des Kerns
  if (o.noReverb) off.createConvolver = undefined;   // nur für den Ducking-Nachweis der trockenen Kette
  const info = Music._render(off, Sound.musicIn(), o);
  const t0 = performance.now();
  const buf = await off.startRendering();
  const ms = performance.now() - t0;
  const L = buf.getChannelData(0), R = buf.getChannelData(1);
  const db = x => (x > 0 ? 20 * Math.log10(x) : -Infinity);
  // Pegel über das Messfenster (die ersten o.levelSec Sekunden)
  const nl = Math.min(n, Math.floor((o.levelSec || o.seconds) * sr));
  let peak = 0, sum = 0, clip = 0;
  for (let i = 0; i < nl; i++) {
    const a = Math.abs(L[i]), b = Math.abs(R[i]);
    if (a > peak) peak = a; if (b > peak) peak = b;
    if (a >= 1 || b >= 1) clip++;
    sum += L[i] * L[i] + R[i] * R[i];
  }
  // Stillelücken: 50-ms-Fenster unter −60 dBFS, längster Lauf
  const W = Math.floor(sr * .05), thr = Math.pow(10, -60 / 20);
  let run = 0, gap = 0;
  for (let i = 0; i + W <= nl; i += W) {
    let s = 0; for (let k = i; k < i + W; k++) s += L[k] * L[k] + R[k] * R[k];
    if (Math.sqrt(s / (2 * W)) < thr) { run += .05; gap = Math.max(gap, run); } else run = 0;
  }
  const res = { info, ms: Math.round(ms), rms: db(Math.sqrt(sum / (2 * nl))), peak: db(peak), clip, gap: Math.round(gap * 100) / 100 };
  // Pegel in Fenstern (Ducking-Nachweis)
  if (o.windows) res.win = o.windows.map(([a, b]) => { let s = 0; const i0 = Math.floor(a * sr), i1 = Math.floor(b * sr); for (let i = i0; i < i1; i++) s += L[i] * L[i] + R[i] * R[i]; return db(Math.sqrt(s / (2 * (i1 - i0)))); });
  if (!o.rep) return res;
  // Wiederholung: Mono, auf 11025 Hz, FFT 1024 / Hop 256, 24 Bänder (60 Hz … 5 kHz), spektraler Fluss je Sechzehntel
  const ds = 4, fs2 = sr / ds, m = new Float32Array(Math.floor(n / ds));
  for (let i = 0; i < m.length; i++) { let s = 0; for (let k = 0; k < ds; k++) s += L[i * ds + k] + R[i * ds + k]; m[i] = s / (2 * ds); }
  const N = 1024, H = 256, NB = 24, win = new Float32Array(N);
  for (let i = 0; i < N; i++) win[i] = .5 - .5 * Math.cos(2 * Math.PI * i / N);
  const edges = []; for (let b = 0; b <= NB; b++) edges.push(Math.round(60 * Math.pow(5000 / 60, b / NB) / (fs2 / N)));
  const re = new Float32Array(N), im = new Float32Array(N);
  function fft() {
    for (let i = 1, j = 0; i < N; i++) { let bit = N >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= N; len <<= 1) {
      const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a);
      for (let i = 0; i < N; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const xr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, xi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr; re[i + k + len / 2] = re[i + k] - xr; im[i + k + len / 2] = im[i + k] - xi; re[i + k] += xr; im[i + k] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } }
    }
  }
  const frames = Math.floor((m.length - N) / H), bandE = [];
  for (let f = 0; f < frames; f++) {
    for (let i = 0; i < N; i++) { re[i] = m[f * H + i] * win[i]; im[i] = 0; }
    fft();
    const e = new Float32Array(NB);
    // Bandbetrag (Wurzel der Energie): Einsätze tragen, Rauschen in leisen Bändern kaum
    for (let b = 0; b < NB; b++) { let s = 0; for (let k = edges[b]; k <= Math.max(edges[b], edges[b + 1] - 1); k++) s += re[k] * re[k] + im[k] * im[k]; e[b] = Math.sqrt(s); }
    bandE.push(e);
  }
  const bd = info.barDur, s16 = bd / 16, origin = .05, bars = Math.floor((o.seconds - origin) / bd);
  const feat = Array.from({ length: bars * 16 }, () => new Float32Array(NB));
  for (let f = 1; f < frames; f++) {
    const tc = (f * H + N / 2) / fs2, slot = Math.floor((tc - origin) / s16);
    if (slot < 0 || slot >= bars * 16) continue;
    for (let b = 0; b < NB; b++) feat[slot][b] += Math.max(0, bandE[f][b] - bandE[f - 1][b]);
  }
  // mittleres Taktprofil abziehen: was in jedem Takt gleich ist (Metrum, Uhr-Ticken), ist keine Abschnitts-Wiederholung
  const mean = Array.from({ length: 16 }, () => new Float32Array(NB));
  for (let s = 0; s < bars * 16; s++) for (let b = 0; b < NB; b++) mean[s % 16][b] += feat[s][b] / bars;
  for (let s = 0; s < bars * 16; s++) for (let b = 0; b < NB; b++) feat[s][b] -= mean[s % 16][b];
  const corr = (i, j, len) => {   // Pearson über len Takte ab Takt i bzw. j
    let sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0, cnt = 0;
    for (let s = 0; s < len * 16; s++) for (let b = 0; b < NB; b++) {
      const x = feat[i * 16 + s][b], y = feat[j * 16 + s][b];
      sa += x; sb += y; saa += x * x; sbb += y * y; sab += x * y; cnt++;
    }
    const cov = sab / cnt - (sa / cnt) * (sb / cnt), va = saa / cnt - (sa / cnt) ** 2, vb = sbb / cnt - (sb / cnt) ** 2;
    return va > 0 && vb > 0 ? cov / Math.sqrt(va * vb) : 0;
  };
  const maxCorr = len => { let best = -1, at = null; for (let i = 0; i + len <= bars; i++) for (let j = i + 1; j + len <= bars; j++) { const r = corr(i, j, len); if (r > best) { best = r; at = [i, j]; } } return { r: Math.round(best * 1000) / 1000, at }; };
  res.bars = bars;
  res.rep16 = maxCorr(16);
  res.rep4 = maxCorr(4);
  return res;
}

async function main() {
  let srv = null;
  if (!(await up(BASE))) {
    const port = new URL(BASE).port || '80';
    srv = spawn('python3', ['-m', 'http.server', port, '--directory', path.join(__dirname, '..', 'public')], { stdio: 'ignore' });
    for (let i = 0; i < 50 && !(await up(BASE)); i++) await sleep(100);
  }
  const b = await chromium.launch();
  const errors = [];
  try {
    const page = await b.newPage({ viewport: { width: 1440, height: 900 } });
    // /api/* gibt es lokal nicht (Sync ohne Worker): 404 dort ist kein Fehler der Musik
    const isErr = m => m.type() === 'error' && !/Failed to load resource|404/.test(m.text());
    page.on('console', m => { if (isErr(m)) errors.push(m.text()); });
    page.on('pageerror', e => errors.push(String(e)));
    await page.addInitScript(() => {
      localStorage.setItem('karoKosmos.v1', JSON.stringify({ settings: { soundAsked: true, musicAsked: true, onboarded: true } }));
      sessionStorage.setItem('kk.title', '1');
    });
    await page.goto(BASE + '#karte');
    await page.waitForFunction(() => typeof Music !== 'undefined' && typeof Sound !== 'undefined');
    const only = (process.env.KK_ONLY || '').split(',').filter(Boolean);
    const ids = (await page.evaluate(() => Music.IDS)).filter(id => !only.length || only.includes(id));
    const R = o => page.evaluate(renderInPage, o);

    console.log('Musik-Prüfung: 60 s je Thema offline gerendert (44,1 kHz, Kette bis hinter den Kompressor)\n');
    const head = ['Thema', 'Tonart', 'BPM', 'RMS A', 'Peak A', 'RMS B', 'Lücke B', 'Peak C', 'Clip', 'r16', 'r16 L', 'r4', 'Stimmen', 'verworfen', 'ok'];
    const rows = [];
    for (const id of ids) {
      const bd = await page.evaluate(i => 240 / Music.THEMES[i].bpm, id);
      const seed = 20261208;
      const A = await R({ theme: id, mood: 'normal', vol: .35, seconds: Math.max(60, .05 + 36 * bd + .5), levelSec: 60, rep: true, seed });
      const Lp = await R({ theme: id, mood: 'normal', vol: .35, seconds: .05 + 36 * bd + .5, levelSec: 1, rep: true, seed, loop: 4 });
      const Bc = await R({ theme: id, mood: 'calm', vol: .35, crackle: false, seconds: 60, seed: seed + 1 });
      const C = await R({ theme: id, mood: 'lively', vol: 1, reward: 2, seconds: 60, seed: seed + 2 });
      const peak = Math.max(A.peak, Bc.peak, C.peak), clip = A.clip + Bc.clip + C.clip, voices = Math.max(A.info.voices, Bc.info.voices, C.info.voices);
      const drops = A.info.drops + Bc.info.drops + C.info.drops, played = A.info.played + Bc.info.played + C.info.played;
      let ok = true;
      ok = check(peak < PEAK_MAX, `${id}: Peak ${peak.toFixed(2)} dBFS ≥ ${PEAK_MAX}`) && ok;
      ok = check(clip === 0, `${id}: ${clip} Clipping-Samples`) && ok;
      ok = check(Math.max(A.gap, Bc.gap, C.gap) <= GAP_MAX, `${id}: Stillelücke ${Math.max(A.gap, Bc.gap, C.gap)} s`) && ok;
      ok = check(A.rep16.r < REP_MAX, `${id}: 16-Takt-Fenster ${A.rep16.at} korrelieren mit r = ${A.rep16.r}`) && ok;
      ok = check(A.rep16.r <= Lp.rep16.r - REP_GAP, `${id}: r16 ${A.rep16.r} liegt zu nah an der echten Schleife (${Lp.rep16.r})`) && ok;
      ok = check(voices <= VOICES_MAX, `${id}: ${voices} Stimmen`) && ok;
      ok = check(A.info.late + Bc.info.late + C.info.late === 0, `${id}: verspätete Ereignisse`) && ok;
      rows.push([id, A.info.key, A.info.bpm, A.rms.toFixed(1), A.peak.toFixed(1), Bc.rms.toFixed(1), Bc.gap.toFixed(2), C.peak.toFixed(1), clip, `${A.rep16.r} (${A.bars} T.)`, Lp.rep16.r, A.rep4.r, voices, `${drops}/${played}`, ok ? 'ok' : 'FEHLER']);
      process.stdout.write(`  ${id} gerendert (${A.ms + Lp.ms + Bc.ms + C.ms} ms)\n`);
    }
    // Ducking-Nachweis: gleiche Musik mit und ohne Ducking (Duck ab 10,00 s für 0,4 s), Fenster 10,05–10,40 s und davor
    const dk = { theme: 'karte', mood: 'normal', vol: .35, seconds: 12, seed: 77, crackle: false, windows: [[10.05, 10.4], [9.2, 9.9]] };
    const duck = async extra => {
      const D0 = await R(Object.assign({}, dk, extra)), D1 = await R(Object.assign({}, dk, extra, { ducks: [[10, .4]] }));
      return { db: D1.win[0] - D0.win[0], rest: D1.win[1] - D0.win[1] };
    };
    const dDry = await duck({ noReverb: true }), dFull = await duck({});
    check(Math.abs(dDry.db + 8) <= .5, `Ducking (trocken): ${dDry.db.toFixed(2)} dB statt −8 dB`);
    check(dFull.db <= -5 && dFull.db >= -9, `Ducking (mit Hall): ${dFull.db.toFixed(2)} dB`);
    check(Math.abs(dDry.rest) < .05 && Math.abs(dFull.rest) < .05, `Ducking wirkt außerhalb des Fensters (${dDry.rest.toFixed(2)} / ${dFull.rest.toFixed(2)} dB)`);

    const w = head.map((h, i) => Math.max(String(h).length, ...rows.map(r => String(r[i]).length)));
    const line = r => r.map((c, i) => String(c).padEnd(w[i])).join(' | ');
    console.log('\n' + line(head));
    console.log(w.map(n => '-'.repeat(n)).join('-|-'));
    rows.forEach(r => console.log(line(r)));
    console.log(`\nA = normal, 35 %, mit Knistern (Pegel über 60 s, Wiederholung über ≥ 36 Takte) · B = ruhig, 35 %, ohne Knistern · C = lebendig + Belohnung, 100 %`);
    console.log(`r16/r4 = höchste Korrelation zweier 16- bzw. 4-Takt-Fenster (Einsatz-Merkmale ohne mittleres Taktprofil); r16 L = dasselbe Thema als echte 4-Takt-Schleife`);
    console.log(`Grenzen: r16 < ${REP_MAX} und r16 ≤ r16 L − ${REP_GAP}`);
    console.log(`Ducking-Nachweis: trocken ${dDry.db.toFixed(2)} dB, mit Hall ${dFull.db.toFixed(2)} dB im Duck-Fenster; davor ${dDry.rest.toFixed(2)} / ${dFull.rest.toFixed(2)} dB`);

    // Musik-Box: lädt, alle Themen da, Tippflächen
    for (const [vw, vh] of [[360, 780], [1440, 900]]) {
      const p = await b.newPage({ viewport: { width: vw, height: vh } });
      const errs = [];
      p.on('console', m => { if (isErr(m)) errs.push(m.text()); });
      p.on('pageerror', e => errs.push(String(e)));
      await p.addInitScript(() => {
        localStorage.setItem('karoKosmos.v1', JSON.stringify({ settings: { soundAsked: true, musicAsked: true, onboarded: true } }));
        sessionStorage.setItem('kk.title', '1');
      });
      await p.goto(BASE + '#musik');
      await p.waitForSelector('#mb-play');
      await p.click('#mb-play');          // Geste: Musik an
      await p.waitForTimeout(600);
      await p.locator('.seg[aria-label="Thema"] .chip').nth(4).click();
      await p.locator('.seg[aria-label="Stimmung"] .chip').nth(2).click();
      await p.waitForTimeout(900);
      const st = await p.evaluate(() => ({
        themes: document.querySelectorAll('.seg[aria-label="Thema"] .chip').length,
        status: document.getElementById('mb-status').textContent,
        small: [...document.querySelectorAll('#app button, #app input')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.height < 44; }).map(e => e.id || e.textContent.trim()).slice(0, 5),
        wide: document.documentElement.scrollWidth > innerWidth + 1,
        playing: Music.playing, cur: Music.current
      }));
      await p.screenshot({ path: path.join(OUT, `musik-box-${vw}.png`), fullPage: true });
      check(errs.length === 0, `Musik-Box ${vw}px: Konsolenfehler ${errs.slice(0, 2).join(' / ')}`);
      check(st.themes === 11, `Musik-Box ${vw}px: ${st.themes} Themen-Knöpfe`);
      check(st.cur === 'w4', `Musik-Box ${vw}px: Thema ${st.cur}`);
      check(st.small.length === 0, `Musik-Box ${vw}px: Tippflächen < 44 px: ${st.small.join(', ')}`);
      check(!st.wide, `Musik-Box ${vw}px: Überbreite`);
      console.log(`Musik-Box ${vw}px: ${st.status} · Screenshot ${path.join(OUT, `musik-box-${vw}.png`)}`);
      await p.close();
    }
    check(errors.length === 0, `Konsolenfehler: ${errors.slice(0, 3).join(' / ')}`);
  } finally {
    await b.close();
    if (srv) srv.kill();
  }
  if (fails.length) { console.log('\nFEHLER:\n  ' + fails.join('\n  ')); process.exit(1); }
  console.log('\nAlle Musik-Prüfungen bestanden.');
}
if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
module.exports = { renderInPage };
