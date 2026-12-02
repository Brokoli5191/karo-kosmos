'use strict';
/* =====================================================================
   Welt 6 · Modus 7 (Bonus): Blick durchs Bullauge
   Sternenhimmel aus einem schnellen Raumschiff. Jede Sternposition exakt
   aus der Aberration: cos θ' = (cos θ + β)/(1 + β·cos θ), θ von der
   Flugrichtung aus. Farbe nach dem Dopplerfaktor D = γ·(1 + β·cos θ)
   (nur angedeutet, Rückbezug Welt 5). Dazu die Terrell-Drehung.
   Bonus: für nichts Pflicht.
   ===================================================================== */
(() => {
  const K = W6Kit, S = KKSeen;
  const tx = (x, d = 2) => fmt(x, d).replace(',', '{,}');

  /* fester Sternenhimmel: gleichmäßig auf der Kugel (reproduzierbar) */
  const STARS = (() => {
    const rng = S.mulberry32(60606);
    return Array.from({ length: 460 }, () => ({ ct: 2 * rng() - 1, ph: 2 * Math.PI * rng(), m: rng() }));
  })();

  /** Farbe nach Dopplerfaktor: rot (D klein) – weiß (D = 1) – blau (D groß) */
  function starColor(D) {
    const t = clamp(Math.log2(D) / 1.6, -1, 1);
    const mix = (a, b, u) => a.map((v, i) => Math.round(v + (b[i] - v) * u));
    const white = [255, 246, 226], red = [255, 120, 90], blue = [140, 185, 255];
    const c = t < 0 ? mix(white, red, -t) : mix(white, blue, t);
    return `rgb(${c[0]},${c[1]},${c[2]})`;
  }

  /** Bonus Terrell: Würfel quer vorbei, gemessen gegen gesehen (exakt für eine weit entfernte Kamera) */
  function terrellSvg(beta) {
    const T = S.terrellCube(1, beta), L = 64;
    const fw = T.front * L, sw = T.side * L;
    const y0 = 40;
    let out = '';
    out += K.txt(8, 16, 'gemessen (Draufsicht)', 'svt tiny ink');
    out += `<rect x="30" y="${y0}" width="${fw.toFixed(1)}" height="${L}" class="fl-sheet st-ink" stroke-width="2.2"/>`;
    out += K.arrow(30 + fw + 10, y0 + L / 2, 30 + fw + 44, y0 + L / 2, 'st-red');
    out += K.txt(30 + fw + 16, y0 + L / 2 - 8, 'v', 'svm red');
    out += K.txt(30, y0 + L + 18, `${fmt(T.front, 2)}·L lang`, 'svt tiny');
    out += K.txt(172, 16, 'gesehen (Foto von der Seite)', 'svt tiny w6-tx-see');
    const gx = 186;
    out += `<rect x="${gx}" y="${y0}" width="${sw.toFixed(1)}" height="${L}" class="w6-st-see" fill="var(--w-wash)" stroke-width="2"/>`;
    out += `<rect x="${(gx + sw).toFixed(1)}" y="${y0}" width="${fw.toFixed(1)}" height="${L}" class="fl-sheet w6-st-see" stroke-width="2.4"/>`;
    out += K.txt(gx + sw / 2, y0 + L + 18, `${fmt(T.side, 2)}·L`, 'svt tiny', 'text-anchor="middle"');
    out += K.txt(gx + sw + fw / 2, y0 + L + 18, `${fmt(T.front, 2)}·L`, 'svt tiny', 'text-anchor="middle"');
    out += K.txt(gx, y0 + L + 34, 'Rückseite + Vorderseite', 'svt tiny');
    out += K.txt(gx, y0 + L + 48, `wie um ${fmt(T.angleDeg, 0)}° gedreht`, 'svt tiny w6-tx-see');
    return K.wrap(out, '0 0 320 156', `Terrell-Drehung bei ${fmt(beta, 2)} c: gemessen verkürzt, gesehen gedreht`);
  }

  registerMode('w6', 'bullauge', (root, ctx) => {
    const sv = Store.data.parts['w6/bullauge'] || {};
    const st = { i: sv.i, pos: sv.pos, rec: sv.rec };
    let beta = Number.isFinite(sv.b) ? clamp(sv.b, 0, .99) : .3;
    let back = !!sv.back, colors = sv.col !== false;
    const save = () => { Store.data.parts['w6/bullauge'] = { i: st.i, pos: st.pos, rec: st.rec, b: beta, back, col: colors }; Store.save(); };

    const stageEl = h('div', { class: 'w6-stage', role: 'img', 'aria-label': 'Sternenhimmel durchs Bullauge' });
    const vals = h('div', { class: 'sheet stack-s w6-vals' });
    const slV = slider({ id: 'w6b-v', label: 'Geschwindigkeit $v$ des Raumschiffs', min: 0, max: .99, step: .01, value: beta, show: b => `${fmtFix(b, 2)} c`, oninput: b => { beta = b; changed(); } });
    const dirSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Blickrichtung' });
    [[false, 'Blick nach vorne'], [true, 'Blick nach hinten']].forEach(([k, l]) => {
      const c = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(back === k) }, l);
      c.addEventListener('click', () => { back = k; $$('.chip', dirSeg).forEach(x => x.setAttribute('aria-pressed', 'false')); c.setAttribute('aria-pressed', 'true'); Sound.play('click'); changed(); });
      dirSeg.append(c);
    });
    const colBtn = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(colors) }, 'Doppler-Farben');
    colBtn.addEventListener('click', () => { colors = !colors; colBtn.setAttribute('aria-pressed', String(colors)); Sound.play('click'); changed(); });

    function draw(CV) {
      const c = CV.ctx, W = CV.w, H = CV.h;
      const R = Math.min(W, H) / 2 - 3, cx = W / 2, cy = H / 2;
      c.clearRect(0, 0, W, H);
      c.fillStyle = '#0b1024'; c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.fill();
      c.save(); c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.clip();
      // Hilfskreise 30° und 60° um die Flug- bzw. Gegenrichtung
      c.strokeStyle = 'rgba(200,210,255,.22)'; c.lineWidth = 1; c.setLineDash([4, 5]);
      for (const a of [30, 60]) { c.beginPath(); c.arc(cx, cy, R * a / 90, 0, Math.PI * 2); c.stroke(); }
      c.setLineDash([]);
      K.label(c, '30°', cx + 3, cy - R * 30 / 90 - 3, { font: '11px "STIX Two Text", serif', color: 'rgba(200,210,255,.7)' });
      K.label(c, '60°', cx + 3, cy - R * 60 / 90 - 3, { font: '11px "STIX Two Text", serif', color: 'rgba(200,210,255,.7)' });
      // Sterne
      for (const s of STARS) {
        const tp = Math.acos(clamp(S.aberrCos(s.ct, beta), -1, 1)) / S.DEG;
        if (back ? tp < 90 : tp > 90) continue;
        const r = R * (back ? 180 - tp : tp) / 90;
        const x = cx + (back ? -1 : 1) * r * Math.cos(s.ph), y = cy - r * Math.sin(s.ph);
        const D = S.dopplerStar(s.ct, beta);
        const size = (.7 + 1.5 * s.m) * clamp(Math.pow(D, .5), .45, 2.2);
        c.globalAlpha = clamp(.35 + .45 * s.m + .25 * Math.log2(D), .18, 1);
        c.fillStyle = colors ? starColor(D) : '#fff6e2';
        c.beginPath(); c.arc(x, y, size, 0, Math.PI * 2); c.fill();
      }
      c.globalAlpha = 1;
      // Stern S: im Ruhesystem der Sterne genau seitlich (θ = 90°)
      const tS = S.aberrDeg(90, beta);
      if (!back || tS >= 90) {
        const r = R * (back ? 180 - tS : tS) / 90;
        const x = cx + (back ? -1 : 1) * r, y = cy;
        c.strokeStyle = '#ffd34d'; c.lineWidth = 2;
        c.beginPath(); c.arc(x, y, 7, 0, Math.PI * 2); c.stroke();
        K.label(c, 'S', x - 4, y - 11, { font: '600 13px "STIX Two Text", serif', color: '#ffd34d', align: 'right' });
      }
      // Mitte: Flugrichtung bzw. Gegenrichtung
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(cx - 7, cy); c.lineTo(cx + 7, cy); c.moveTo(cx, cy - 7); c.lineTo(cx, cy + 7); c.stroke();
      c.restore();
      K.label(c, back ? 'hinten' : 'Flugrichtung', cx, cy + 22, { font: '12px "Patrick Hand", cursive', color: 'rgba(230,235,255,.85)', align: 'center' });
    }
    const STG = K.stage(stageEl, 1, 400, draw);

    function renderVals() {
      const g = S.gammaBeta(beta), tS = S.aberrDeg(90, beta);
      const Df = Math.sqrt((1 + beta) / (1 - beta));
      const rows = [
        ['$v/c$', fmtFix(beta, 2)],
        ['Stern S (in Ruhe genau seitlich, $90°$) erscheint unter', `${fmtFix(tS, 1)}°`],
        ['Anteil aller Sterne im vorderen Halbraum $\\frac{1 + v/c}{2}$', `${fmt(50 * (1 + beta), 1)} %`],
        ['Dopplerfaktor direkt voraus $\\sqrt{\\frac{1 + v/c}{1 − v/c}}$', fmtFix(Df, 2)],
        ['Dopplerfaktor für Stern S ($= γ$)', fmtFix(g, 2)],
        ['Dopplerfaktor direkt hinten', fmtFix(1 / Df, 2)]
      ];
      vals.innerHTML = `<h3>Live-Werte <span class="w6-bonus">Bonus</span></h3><div class="tbl-wrap"><table class="vals"><tbody>${rows.map(([k, v]) => `<tr><td>${rich(k)}</td><td class="v">${v}</td></tr>`).join('')}</tbody></table></div><p class="muted">${rich('Positionen exakt aus $\\cos θ\' = \\frac{\\cos θ + v/c}{1 + v/c·\\cos θ}$. Farbe und Helligkeit sind nur angedeutet.')}</p>`;
      ctx.setHelp({ values: { 'v/c': fmtFix(beta, 2), Blick: back ? 'nach hinten' : 'nach vorne', 'Stern S erscheint unter': fmtFix(tS, 1) + '°' } });
    }
    function changed() { renderVals(); STG.redraw(); save(); }

    const SETUP = 'Ein Raumschiff fliegt mit der Geschwindigkeit v durch ein Sternenfeld, die Sterne ruhen. θ ist der Winkel zwischen Flugrichtung und Richtung zu einem Stern im Ruhesystem der Sterne, θ\' derselbe Winkel im Raumschiff: cos θ\' = (cos θ + v/c)/(1 + v/c·cos θ) (Aberration).';
    const Q1 = 'Stern S steht im Ruhesystem der Sterne **genau seitlich** ($θ = 90°$ zur Flugrichtung). Stell $v$ so ein, dass du ihn im Raumschiff unter $θ\' = 60°$ siehst (auf dem gestrichelten 60°-Kreis). Dann „Prüfen“.';
    const defs = [
      { type: 'custom', q: Q1,
        done: rec => {
          const card = qcard({ q: Q1, label: 'Bonus-Auftrag', ctx: { task: SETUP + ' Aufgabe: v so einstellen, dass ein Stern mit θ = 90° unter θ\' = 60° erscheint.', tries: rec.tries || [], solved: true, feedback: 'Bei θ = 90° ist cos θ\' = v/c, also v = cos 60° · c = 0,5 c.' } });
          card.add(feedback(true, { title: 'Schon gelöst: $v = 0{,}5\\,c$', body: 'Für $θ = 90°$ ist $\\cos θ\' = \\frac{v}{c}$, also $v = c·\\cos 60° = 0{,}5\\,c$.' }));
          return card;
        },
        make: finish => {
          const card = qcard({ q: Q1, label: 'Bonus-Auftrag', ctx: { task: SETUP + ' Aufgabe: v so einstellen, dass ein Stern mit θ = 90° unter θ\' = 60° erscheint.' } });
          const fb = h('div', { class: 'stack-s' });
          const btn = h('button', { class: 'btn primary', type: 'button' }, 'Prüfen');
          let m = 0;
          btn.addEventListener('click', () => {
            fb.innerHTML = '';
            const tS = S.aberrDeg(90, beta);
            const tryTxt = `v = ${fmtFix(beta, 2)} c (Stern S unter ${fmtFix(tS, 1)}°)`;
            if (Math.abs(beta - .5) <= .005) {
              btn.disabled = true;
              askCtx(card, { tries: card._ask.tries.concat({ t: tryTxt, ok: true }), solved: true, feedback: 'Bei θ = 90° ist cos θ\' = v/c, also v = 0,5 c.' });
              fb.append(feedback(true, { title: 'Richtig eingestellt: $v = 0{,}5\\,c$', body: 'Für $θ = 90°$ ist $\\cos θ = 0$, also $\\cos θ\' = \\frac{v}{c}$. Bei $θ\' = 60°$: $v = c·\\cos 60° = 0{,}5\\,c$.' }));
              stamp(card, true); Sound.play('ok');
              finish(m);
              return;
            }
            m++;
            const reason = `Bei $v = ${tx(beta)}\\,c$ erscheint Stern S unter $${fmtFix(tS, 1).replace(',', '{,}')}°$. ${tS > 60 ? 'Er muss weiter nach vorne rücken: schneller.' : 'Er ist schon zu weit vorne: langsamer.'}`;
            askCtx(card, { tries: card._ask.tries.concat({ t: tryTxt, ok: false }), feedback: plain(reason) });
            fb.append(feedback(false, { title: 'Noch nicht – nochmal!', reason, hint: 'Für $θ = 90°$ gilt einfach $\\cos θ\' = \\frac{v}{c}$.' }));
            stamp(card, false); Sound.play('no');
          });
          card.add(h('div', { class: 'row' }, btn), fb);
          return card;
        } },
      { type: 'numq', label: 'Bonus-Auftrag', unit: '°', answer: S.aberrDeg(90, .9), rel: .02,
        q: 'Das Raumschiff fliegt mit $v = 0{,}9\\,c$. Unter welchem Winkel $θ\'$ zur Flugrichtung siehst du Stern S, der im Ruhesystem der Sterne genau seitlich ($θ = 90°$) steht? Nutze $\\cos θ\' = \\frac{\\cos θ + v/c}{1 + v/c·\\cos θ}$.',
        checks: [
          { test: v => Math.abs(v - 90) < .5, msg: 'Ohne Bewegung wären es 90°. Bei $0{,}9\\,c$ rückt der Stern nach vorne: $\\cos θ\' = 0{,}9$.' },
          { test: v => Math.abs(v - (90 - S.aberrDeg(90, .9))) < 1, msg: 'Das ist der Winkel zur Querrichtung. Gefragt ist der Winkel zur **Flugrichtung**: $θ\' = \\arccos 0{,}9$.' }
        ],
        hint: 'Mit $\\cos 90° = 0$ bleibt $\\cos θ\' = 0{,}9$.',
        solution: '$\\cos θ\' = \\frac{0 + 0{,}9}{1 + 0} = 0{,}9$ ⇒ $θ\' = \\arccos 0{,}9 ≈ 25{,}8°$.',
        explain: 'Der halbe Himmel (alles, was in Ruhe vor dir lag) passt bei $0{,}9\\,c$ in einen Kegel mit nur $25{,}8°$ um die Flugrichtung.' },
      { type: 'mcq', label: 'Bonus-Frage', q: 'Warum drängen sich die Sterne bei hoher Geschwindigkeit in Flugrichtung zusammen (Aberration), obwohl die Sterne selbst ruhen?',
        opts: [
          { t: 'Weil das Licht im Raumschiff schräger von vorne einfällt, wie Regen beim Laufen.', ok: true, why: 'Genau: Läufst du durch senkrecht fallenden Regen, kommt er für dich schräg von vorne. Für Licht gilt die relativistische Formel $\\cos θ\' = \\frac{\\cos θ + v/c}{1 + v/c·\\cos θ}$. James Bradley entdeckte die Aberration um 1728 an Sternen, verursacht durch die Bahnbewegung der Erde (bis etwa 20″).' },
          { t: 'Weil das Raumschiff die Sterne vor sich durch seine Anziehung zusammenzieht.', why: 'Die Sterne bewegen sich nicht. Nur die Richtung, aus der ihr Licht im Raumschiff ankommt, ändert sich.' },
          { t: 'Weil die Längenkontraktion den Sternenhimmel vorne zusammenschiebt.', why: 'Es geht um Richtungen, aus denen Licht ankommt, nicht um gemessene Längen. Das ist ein Effekt beim **Sehen**: Aberration.' }
        ], hint: 'Denk an Regentropfen, durch die du läufst.' },
      { type: 'mcq', label: 'Bonus-Frage', q: 'Welche Sterne erscheinen aus dem schnellen Raumschiff **blauer** und heller (Dopplereffekt, Rückbezug Welt 5)?',
        opts: [
          { t: 'Die Sterne vorne, denen das Raumschiff entgegenfliegt.', ok: true, why: 'Beim Annähern werden die Wellen gestaucht: Dopplerfaktor $D = \\sqrt{\\frac{1 + v/c}{1 − v/c}} > 1$, die Frequenz steigt (blauer), und es kommt mehr Licht pro Sekunde an.' },
          { t: 'Die Sterne hinten, von denen sich das Raumschiff entfernt.', why: 'Von hinten kommt das Licht gedehnt an: rotverschoben und schwächer.' },
          { t: 'Alle Sterne gleich, nur ihre Positionen ändern sich.', why: 'Neben den Richtungen ändern sich auch Frequenzen: vorne blauer, hinten röter (Dopplereffekt).' }
        ], hint: 'Annäherung ⇒ gestauchte Wellen.' },
      { type: 'mcq', label: 'Bonus-Frage', q: 'Ein Würfel (Kante $L$) fliegt mit $0{,}6\\,c$ quer vor einer weit entfernten Kamera vorbei, genau seitlich. Gemessen ist er in Flugrichtung auf $0{,}8·L$ verkürzt ($γ = 1{,}25$). Was zeigt das Foto? (Bild unten)',
        opts: [
          { t: 'Er wirkt gedreht: Neben der Vorderseite ist auch die Rückseite zu sehen.', ok: true, why: 'Licht von der Rückseite flog früher los; inzwischen ist der Würfel weitergeflogen und gibt den Blick frei. Zusammen wirkt das wie ein um etwa 37° gedrehter Würfel ($\\sin α = 0{,}6$): die Terrell-Drehung (Terrell und Penrose, 1959). Eine Kugel wirkt darum trotz Kontraktion rund.' },
          { t: 'Er wirkt einfach in Flugrichtung um den Faktor $γ$ zusammengedrückt, sonst wie in Ruhe.', why: 'Das ist die **gemessene** Form. Auf dem Foto kommt die Lichtlaufzeit dazu: Die Rückseite wird sichtbar, der Würfel wirkt gedreht statt gestaucht.' },
          { t: 'Er wirkt in Flugrichtung länger, weil ihn die Bewegung verwischt.', why: 'Ein Foto ist ein Moment, verwischt ist nichts. Sichtbare Rückseite ($0{,}6·L$) und verkürzte Vorderseite ($0{,}8·L$) ergeben das Bild eines gedrehten Würfels.' }
        ], hint: 'Licht von der Rückseite des Würfels flog früher los.' }
    ];

    const series = K.series({
      label: 'Auftrag', defs, st, save,
      onAll: () => {
        const m = K.mistakesOf(st);
        ctx.finish(starsFrom(m, 1, 3), `Bonus geschafft! ${m ? m + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} Aberration, Doppler-Farben und Terrell-Drehung kennst du jetzt auch.`);
        Progress.clearPart('w6', 'bullauge');
      }
    });
    root.append(
      h('div', { class: 'note w6-bonus-note', html: rich('**Bonus:** Diese Seite geht über den Schulstoff hinaus. Sie ist für nichts Pflicht – weder für die Schularbeit noch für das Formelheft.') }),
      profSays('Zweistein schaut durchs **Bullauge** seines Raumschiffs. Je schneller er fliegt, desto mehr Sterne rücken nach vorne, und vorne werden sie blauer. Die Sternpositionen sind exakt berechnet.', { scale: 2, who: 'Zweistein', sprite: 'prof', over: K.ZW_OVER }),
      h('div', { class: 'w6-cq' }, h('div', { class: 'w6-sky' }, h('div', { class: 'w6-porthole' }, stageEl),
        h('div', { class: 'w6-controls sheet' }, h('h3', {}, 'Regler'), slV, h('div', { class: 'row' }, dirSeg, colBtn), vals))),
      series.el,
      h('section', { class: 'stack-s' }, h('h3', {}, 'Bonus: Terrell-Drehung bei 0,6 c'),
        h('div', { class: 'w6-fig w6-narrow', html: terrellSvg(.6) }),
        h('p', { class: 'muted', html: rich('Exakt für eine weit entfernte Kamera, die genau seitlich hinschaut: Vorderseite $\\frac{L}{γ} = 0{,}8·L$, sichtbare Rückseite $\\frac{v}{c}·L = 0{,}6·L$. Das sieht aus wie ein gedrehter Würfel. 2025 haben Forschende der TU Wien und der Universität Wien den Effekt im Labor nachgestellt: mit ultrakurzen Laserpulsen und einer Hochgeschwindigkeitskamera, so als wäre das Licht langsamer als 2 m/s.') })),
      why('**Aberration:** Die Richtung, aus der Licht ankommt, hängt von deiner Geschwindigkeit ab. Für einen Stern, der in Ruhe genau seitlich steht ($θ = 90°$), gilt $\\cos θ\' = \\frac{v}{c}$. Bei $0{,}5\\,c$ also $60°$, bei $0{,}9\\,c$ nur noch $25{,}8°$. Alle Sterne, die in Ruhe vor dir lagen, liegen dann in diesem Kegel.<br>**Doppler (Welt 5):** Vorne Dopplerfaktor $D = \\sqrt{\\frac{1 + v/c}{1 − v/c}}$: blauer und heller. Hinten $\\frac{1}{D}$: röter und dunkler.<br>**Sehen ≠ Messen:** Die Sterne bewegen sich nicht. Was sich ändert, ist nur, wie ihr Licht im Raumschiff ankommt.', 'Warum? (Bullauge)'));
    renderVals();
    return () => { save(); STG.dispose(); };
  });
})();
