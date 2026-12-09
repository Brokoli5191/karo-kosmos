'use strict';
/* =====================================================================
   Welt 4 · Modus 5: Zwillings-Reise
   Einstein bleibt, Zweistein reist. Zeitleiste mit beiden Altersanzeigen,
   Umkehr mit animiertem Gleichzeitigkeitssprung, Regler für Entfernung
   und v. Daneben (Handy: darunter) eine Frage pro Screen; manche Regler sind je Frage fest.
   Bonus (freiwillig): Geburtstagsgrüße-Zähler, Teaser für Welt 5.
   ===================================================================== */
(() => {
  const AGE0 = 20;
  const JUMP_SEC = 2.6; // Dauer der Sprung-Animation (echte Sekunden)
  const SETUP = 'Zwillingsparadoxon: Einstein bleibt auf der Erde, sein Zwilling Zweistein fliegt mit konstanter Geschwindigkeit v zu einem Stern in der Entfernung L (gemessen im Erdsystem), kehrt dort sofort um und fliegt genauso schnell zurück. Beide sind beim Abschied 20 Jahre alt. Gerechnet wird in Lichtjahren und Jahren (c = 1 Lj pro Jahr).';
  /* Regler, die je Frage fest sind (nur solange die Frage offen ist) */
  const LOCKS = [{ L: 8, beta: .8 }, { L: 8, beta: .8 }, { L: 8, beta: .8 }, { L: 8 }, { beta: .6 }];

  registerMode('w4', 'zwillinge', (root, ctx) => {
    const KEY = 'w4/zwillinge';
    const sv = Store.data.parts[KEY] || {};
    const int = x => (Number.isInteger(x) ? x : 0);
    // Altstand bis 1.4.0: mi = Mission (diff, jump, half, ten, greet) → gelöste Fragen
    const OLD = [0, 2, 3, 4, 5];
    let solvedN = Number.isInteger(sv.n) ? sv.n : Number.isInteger(sv.mi) ? (OLD[clamp(sv.mi, 0, 4)] || 0) : 0;
    let at = sv.at, mistakes = int(sv.m), finished = false, F = null;
    let mode = 0, L = 8, beta = .8, greet = false;
    let T = 0, playing = !reduceMotion(), jumpT = -1, jumpDone = false;

    let tw = KKLink.twins({ L0: L, beta }), gr = KKLink.greetings({ L0: L, beta });
    const recalc = () => { tw = KKLink.twins({ L0: L, beta }); gr = KKLink.greetings({ L0: L, beta }); T = 0; jumpT = -1; jumpDone = false; };

    /* ---------- Aufbau ---------- */
    const tabBar = tabs([{ label: 'Missionen', done: ctx.done() }, { label: 'Freies Spiel' }], i => { mode = i; setupMode(); }, 0);
    const missionBox = h('div', { class: 'sheet lined mission w4-mission stack-s' });
    const freeBox = h('div', { class: 'sheet lined mission w4-mission stack-s', hidden: true },
      h('h3', {}, 'Freies Spiel'), h('p', { html: rich('Alle Regler frei. Probier extreme Werte: Bei $0,99\\,c$ wird der Sprung riesig, bei $0,1\\,c$ ist fast nichts zu sehen. Die Bilanz geht **immer** auf.') }));
    const ageE = h('div', { class: 'big-num' }), ageZ = h('div', { class: 'big-num' }), phaseEl = h('span', { class: 'pixel red' });
    const diffEl = h('span', { class: 'pixel red', hidden: true }), jungEl = h('span', { class: 'pixel red', hidden: true }, ' J jünger');
    const cake = h('span', { class: 'w4-cake', hidden: true, html: Sprites.img('w4cake', 3, { alt: 'Geburtstagskuchen' }) });
    const ages = h('div', { class: 'twin-ages' },
      h('div', { class: 'age-card' }, h('span', { class: 'pixel' }, h('span', { html: Sprites.img('w4cal', 2) }), ' Einstein'), h('small', { class: 'muted w4-sub' }, 'bleibt auf der Erde'), ageE),
      h('div', { class: 'age-card zw' }, h('span', { class: 'pixel' }, h('span', { html: Sprites.img('w4cal', 2) }), ' Zweistein'), h('small', { class: 'muted w4-sub' }, 'reist'), ageZ));
    const greetBox = h('div', { class: 'note stack-s', hidden: true });
    const stageWrap = h('div', { class: 'twin-wrap' });
    const valBox = h('div', { class: 'sheet stack-s' });
    const tally = h('span', { class: 'muted' });

    const playBtn = h('button', { class: 'btn small primary', type: 'button' });
    const syncPlay = () => { playBtn.textContent = playing ? 'Pause' : 'Abspielen'; };
    playBtn.addEventListener('click', () => { if (!playing && T >= tw.tEarth) { T = 0; jumpT = -1; jumpDone = false; } playing = !playing; syncPlay(); Sound.play('click'); });
    const againBtn = h('button', { class: 'btn small', type: 'button' }, 'Von vorn');
    againBtn.addEventListener('click', () => { T = 0; jumpT = -1; jumpDone = false; playing = true; syncPlay(); Sound.play('click'); });
    const timeSlider = h('input', { type: 'range', min: 0, max: 1000, step: 1, value: 0, id: 'tw-t', 'aria-label': 'Erdzeit' });
    timeSlider.addEventListener('input', () => { playing = false; syncPlay(); T = +timeSlider.value / 1000 * tw.tEarth; jumpT = -1; jumpDone = T >= tw.halfEarth; });
    syncPlay();
    let lFixed = false, vFixed = false; // gesperrte Regler: „(fest)“ neben dem Wert
    const lSlider = slider({ id: 'tw-l', label: 'Entfernung $L$ des Sterns', min: 1, max: 20, step: .5, value: L, show: x => fmt(x, 1) + ' Lj' + (lFixed ? ' (fest)' : ''), oninput: x => { L = x; recalc(); renderAll(); } });
    const vSlider = slider({ id: 'tw-v', label: 'Geschwindigkeit $v$', min: .1, max: .99, step: .005, value: beta, show: b => fmt(b, 3) + ' c' + (vFixed ? ' (fest)' : ''), oninput: b => { beta = b; recalc(); renderAll(); } });
    const greetBtn = h('button', { class: 'chip', type: 'button', 'aria-pressed': 'false' }, 'Bonus: Geburtstagsgrüße');
    greetBtn.addEventListener('click', () => { greet = !greet; greetBtn.setAttribute('aria-pressed', String(greet)); Sound.play('click'); renderAll(); });
    const lockNote = h('p', { class: 'muted' });
    const controls = h('div', { class: 'sheet stack-s' }, h('div', { class: 'row' }, playBtn, againBtn, greetBtn),
      h('label', { class: 'pixel muted', for: 'tw-t', style: { fontSize: '.8rem' } }, 'Erdzeit (ziehen zum Spulen)'), timeSlider, lSlider, vSlider, lockNote);

    root.append(
      profSays('Einstein bleibt auf der Erde, Zweistein fliegt zum Stern und zurück. Beide starten mit **20 Jahren**. Die rote Marke zeigt, welcher Moment auf der Erde für Zweistein gerade „**jetzt**“ ist. Pass bei der Umkehr gut auf!', { scale: 2 }),
      labSplit([tabBar, ages, h('div', { class: 'row' }, h('span', { class: 'w4-phase' }, phaseEl, diffEl, jungEl), cake), stageWrap, greetBox], [controls, missionBox, freeBox, valBox]),
      why('**Bilanz aus Zweisteins Sicht** (8 Lj, $0,8\\,c$): Hinflug 6 Jahre Bordzeit, die Erduhr läuft für ihn langsam ⇒ $+\\frac{6}{γ} = +3,6$ J. Bei der Umkehr wechselt er das Inertialsystem, seine Gleichzeitigkeit kippt: „jetzt auf der Erde“ springt um 12,8 J. Rückflug wieder $+3,6$ J. Summe: **20 J** ✓ – genau, was Einstein erlebt. **Bonus-Formel:** Sprung $= \\frac{2·v·L}{c^2}$.<br>Mitschrift: „Während Zweistein beschleunigt, altert für ihn Einstein schneller. Fliegt er mit konstanter Geschwindigkeit, vergeht die Zeit auf der Erde langsamer.“', 'Die Bilanz'),
      why('**Nicht die Beschleunigung bremst die Uhr.** Uhren hängen nur von $v$ ab. Myonen im CERN-Speicherring spüren rund $10^{18}\\,g$ und leben trotzdem genau um den Faktor $γ$ länger. Die Umkehr ist hier sogar unendlich kurz gerechnet – das Ergebnis ändert sich praktisch nicht, wenn sie ein paar Tage dauert. Die Beschleunigung zeigt nur, dass Zweistein das Inertialsystem **wechselt**.', 'Und die Beschleunigung?'));

    /* ---------- Canvas ---------- */
    const S = makeCanvas(stageWrap, .9, 400);
    let cols = {};
    const readCols = () => { cols = { text: cssVar('--text'), ink: cssVar('--ink'), red: cssVar('--red'), pencil: cssVar('--pencil'), paper: cssVar('--paper') }; };
    readCols();
    const imgs = { rocket: Sprites.canvas('rocket'), earth: Sprites.canvas('earth'), sun: Sprites.canvas('sun') };
    const sprite = (name, cx, cy, s, rot = 0) => {
      const im = imgs[name]; if (!im) return;
      const c = S.ctx; c.save(); c.imageSmoothingEnabled = false; c.translate(Math.round(cx), Math.round(cy)); if (rot) c.rotate(rot);
      c.drawImage(im, -Math.round(im.width * s / 2), -Math.round(im.height * s / 2), im.width * s, im.height * s); c.restore();
    };
    const ease = u => (u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);

    /** „jetzt auf der Erde“ laut Zweistein, inkl. Sprung-Animation */
    function nowZ() {
      const st = KKLink.twinState({ L0: L, beta }, T);
      if (jumpT >= 0) return tw.nowBefore + (tw.nowAfter - tw.nowBefore) * ease(Math.min(1, jumpT / JUMP_SEC));
      if (T >= tw.tEarth) return tw.tEarth;
      return st.nowEarth;
    }

    let prevT = 0, deco = 0, wasReunion = false;
    const timers = new Set();
    const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
    const flash = (el, cls, ms = 600) => { if (!el || Fx.level() === 'aus') return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); later(() => el.classList.remove(cls), ms); };
    function draw(dt) {
      if (playing) {
        if (jumpT >= 0) {
          jumpT += dt;
          if (jumpT >= JUMP_SEC) { jumpT = -1; jumpDone = true; }
        } else {
          const nt = T + dt * tw.tEarth / 12;
          if (!jumpDone && T < tw.halfEarth && nt >= tw.halfEarth) { T = tw.halfEarth; jumpT = reduceMotion() ? JUMP_SEC - .01 : 0; Sound.play('w4Turn'); Haptics.buzz(12); flash(ageZ.parentElement, 'w4-wobble'); }
          else T = Math.min(tw.tEarth, nt);
          if (T >= tw.tEarth) { playing = false; syncPlay(); }
        }
        timeSlider.value = Math.round(T / tw.tEarth * 1000);
        // Bonus Grüße: ein Ding pro empfangenem Gruß, genau zur Empfangszeit (Einstein links, Zweistein rechts).
        // Hörbar wird die Rate: erst 1/k, nach der Umkehr k pro Jahr (bei 0,8 c: 1/3 bzw. 3).
        if (greet && T > prevT) {
          const spd = tw.tEarth / 12; // Erdjahre pro echter Sekunde
          for (const [arr, pan, pitch] of [[gr.toEinstein, -.6, 1], [gr.toZweistein, .6, 1.335]]) {
            for (const g of arr) if (g.recvEarthTime > prevT + 1e-9 && g.recvEarthTime <= T + 1e-9) { Sound.play('w4Greet', { pan, pitch, force: true, when: Math.max(0, (g.recvEarthTime - prevT) / spd - dt) }); flash(arr === gr.toEinstein ? ageE.parentElement : ageZ.parentElement, 'w4-pulse', 350); }
          }
        }
        prevT = T;
      } else prevT = T;
      const W = S.w, H = S.h, c = S.ctx;
      c.clearRect(0, 0, W, H);
      c.fillStyle = cols.paper; c.fillRect(0, 0, W, H);
      const st = KKLink.twinState({ L0: L, beta }, T);
      const tau = st.tau;
      const flying = playing && jumpT < 0 && T > 0 && T < tw.tEarth;
      if (flying && Fx.level() !== 'aus') deco += dt;

      /* Raum-Band */
      const bandH = Math.max(74, H * .32);
      c.fillStyle = '#141a33'; c.beginPath(); if (c.roundRect) c.roundRect(8, 8, W - 16, bandH, 7); else c.rect(8, 8, W - 16, bandH); c.fill();
      const sdir = st.out ? -1 : 1;
      for (let k = 0; k < 24; k++) { const sy = 8 + (k * 41 + 7) % bandH; if (sy < 30 || sy > bandH - 12) continue; const near = k % 2, off = flying ? Math.round(deco * (near ? 26 : 12) * beta) * sdir : 0; c.fillStyle = '#fff6c9'; c.fillRect(8 + (((k * 67 + 13 + off) % (W - 16)) + (W - 16)) % (W - 16), sy, 2, 2); }
      c.strokeStyle = cols.ink; c.lineWidth = 2; c.beginPath(); if (c.roundRect) c.roundRect(8, 8, W - 16, bandH, 7); else c.rect(8, 8, W - 16, bandH); c.stroke(); // Weltraum-Fenster mit Rahmen // keine Sterne hinter den Beschriftungen
      const xa = 36, xb = W - 36, ky = 8 + bandH * .58;
      const PX = x => xa + (x / L) * (xb - xa);
      const s = W > 520 ? 3 : 2;
      sprite('earth', xa, ky, s); sprite('sun', xb, ky, s);
      const rx = Math.round(PX(st.x));
      // Deko-Ebene (liest nur den Zustand): Bewegungslinien ab 0,6 c und Parallax-Sterne, nur im Flug
      if (flying && beta >= .6) { c.fillStyle = '#c3d0ff'; const dirx = st.out ? -1 : 1; for (let k = 0; k < 3; k++) { const ly = ky - 16 + (k - 1) * 8, len = 8 + ((Math.floor(deco * 12) + k) % 3) * 6; c.fillRect(rx + dirx * (10 + k * 3) - (dirx < 0 ? len : 0), ly, len, 2); } }
      sprite('rocket', rx, ky - 16, 2, st.out ? Math.PI / 2 : -Math.PI / 2);
      c.font = '12px "Patrick Hand", cursive'; c.fillStyle = '#c3d0ff';
      c.fillText('Erde', xa - 12, 8 + bandH - 8);
      c.textAlign = 'right'; c.fillText(`Stern · ${fmt(L, 1)} Lj`, xb + 14, 8 + bandH - 8); c.textAlign = 'left';
      c.font = '600 12px "Pixelify Sans", monospace'; c.fillStyle = '#ff9d97';
      c.fillText(`v = ${fmt(beta, 3)} c   γ = ${fmt(tw.gamma, 3)}`, 16, 24);
      if (greet) {
        // Bonus: Einsteins Grüße (nach rechts) und Zweisteins Grüße (nach links) als Lichtpunkte
        // Photonen: leuchtendes 4×4-Pixel mit Schweif aus drei verblassenden Pixeln (Deko auf der Position der Simulation)
        const photon = (x, y, col, dir) => { x = Math.round(x); y = Math.round(y); c.fillStyle = col; for (let k = 1; k <= 3; k++) { c.globalAlpha = .5 - k * .12; c.fillRect(x - dir * (k * 5 + 2), y, 4, 4); } c.globalAlpha = 1; c.fillRect(x - 2, y - 2, 4, 4); c.fillStyle = '#ffffff'; c.fillRect(x - 1, y - 1, 2, 2); };
        for (const g of gr.toZweistein) if (T >= g.sent && T < g.recvEarthTime) photon(PX(T - g.sent), ky + 14, '#ffd34d', -1);
        for (const g of gr.toEinstein) if (T >= g.sentEarthTime && T < g.recvEarthTime) {
          const x0 = KKLink.twinState({ L0: L, beta }, g.sentEarthTime).x;
          photon(PX(x0 - (T - g.sentEarthTime)), ky + 22, '#a8e6ff', 1);
        }
      }

      /* Zeitleisten */
      const tl0 = 92, tl1 = W - 18;
      const TX = t => tl0 + (t / tw.tEarth) * (tl1 - tl0);
      const yE = 8 + bandH + Math.max(40, (H - bandH) * .27), yZ = yE + Math.max(42, (H - bandH) * .3);
      c.font = '600 12px "Pixelify Sans", monospace';
      c.fillStyle = cols.ink; c.fillText('Einstein', 10, yE + 4);
      c.fillStyle = cols.red; c.fillText('Zweistein', 10, yZ + 4);
      c.strokeStyle = cols.pencil; c.lineWidth = 2;
      c.beginPath(); c.moveTo(tl0, yE); c.lineTo(TX(tw.tEarth), yE); c.stroke();
      c.beginPath(); c.moveTo(tl0, yZ); c.lineTo(TX(tw.tau), yZ); c.stroke();
      // Teilstriche: so weit auseinander, dass die längste Jahreszahl plus Luft dazwischen passt
      c.font = '11px "Pixelify Sans", monospace'; c.fillStyle = cols.pencil; c.textAlign = 'center';
      const need = Math.max(28, c.measureText(fmt(tw.tEarth, 0)).width + 12) * tw.tEarth / (tl1 - tl0);
      const tickStep = [2, 5, 10, 20, 50, 100, 200, 500].find(s => s >= need) || 1000;
      for (let t = 0; t <= tw.tEarth + 1e-9; t += tickStep) {
        c.beginPath(); c.moveTo(TX(t), yE - 4); c.lineTo(TX(t), yE + 4); c.stroke();
        c.fillText(fmt(t, 0), TX(t), yE + 16);
        if (t <= tw.tau + 1e-9) { c.beginPath(); c.moveTo(TX(t), yZ - 4); c.lineTo(TX(t), yZ + 4); c.stroke(); c.fillText(fmt(t, 0), TX(t), yZ + 16); }
      }
      c.textAlign = 'left';
      c.lineWidth = 6; c.lineCap = 'round';
      c.strokeStyle = cols.ink; c.beginPath(); c.moveTo(tl0, yE); c.lineTo(TX(T), yE); c.stroke();
      c.strokeStyle = cols.red; c.beginPath(); c.moveTo(tl0, yZ); c.lineTo(TX(tau), yZ); c.stroke();
      c.lineCap = 'butt';
      // „jetzt auf der Erde“ laut Zweistein: Marke und Bilanz-Segmente auf Einsteins Leiste
      const nz = nowZ();
      const jumping = jumpT >= 0, after = jumpDone || T > tw.halfEarth;
      c.fillStyle = 'rgba(207,36,48,.22)';
      c.fillRect(TX(0), yE - 18, TX(Math.min(nz, after || jumping ? tw.nowBefore : nz)) - TX(0), 7);
      if (after && !jumping) c.fillRect(TX(tw.nowAfter), yE - 18, TX(nz) - TX(tw.nowAfter), 7);
      if (jumping || after) {
        const to = jumping ? nz : tw.nowAfter;
        c.strokeStyle = cols.red; c.setLineDash([4, 4]); c.lineWidth = 2;
        const xm = (TX(tw.nowBefore) + TX(to)) / 2, top = yE - 18 - Math.min(34, (TX(to) - TX(tw.nowBefore)) * .3);
        c.beginPath(); c.moveTo(TX(tw.nowBefore), yE - 16); c.quadraticCurveTo(xm, top, TX(to), yE - 16); c.stroke(); c.setLineDash([]);
        c.font = '600 12px "Pixelify Sans", monospace'; c.fillStyle = cols.red; c.textAlign = 'center';
        c.fillText(`Sprung +${W4.num(to - tw.nowBefore, 1)} J`, Math.max(64, Math.min(W - 64, xm)), Math.max(8 + bandH + 14, top - 2));
        c.textAlign = 'left';
      }
      const xz = TX(nz);
      c.fillStyle = cols.red;
      c.beginPath(); c.moveTo(xz, yE - 6); c.lineTo(xz - 6, yE - 16); c.lineTo(xz + 6, yE - 16); c.closePath(); c.fill();
      c.strokeStyle = cols.red; c.lineWidth = 1.5; c.setLineDash([3, 4]);
      c.beginPath(); c.moveTo(TX(tau), yZ - 6); c.lineTo(xz, yE + 6); c.stroke(); c.setLineDash([]);
      c.fillStyle = cols.ink; c.beginPath(); c.arc(TX(T), yE, 6, 0, Math.PI * 2); c.fill();
      c.fillStyle = cols.red; c.beginPath(); c.arc(TX(tau), yZ, 6, 0, Math.PI * 2); c.fill();

      /* Bilanz-Zeile */
      c.fillStyle = cols.text;
      const by = Math.max(yZ + 38, H - 28);
      const leg = tw.legEarthSeen;
      const bil = `Zweisteins Bilanz: ${W4.num(leg, 2)} + ${W4.num(tw.jump, 2)} + ${W4.num(leg, 2)} = ${W4.num(tw.balance, 2)} J (Erde: ${W4.num(tw.tEarth, 2)} J)`;
      let fs = 13; c.font = `${fs}px "STIX Two Text", serif`;
      while (fs > 9 && c.measureText(bil).width > W - 20) { fs--; c.font = `${fs}px "STIX Two Text", serif`; }   // lange Zahlen: Schrift kleiner statt abgeschnitten
      c.fillText(bil, 10, by);
      c.font = '12px "Patrick Hand", cursive'; c.fillStyle = cols.pencil;
      c.fillText(W < 480 ? 'rote Marke: „jetzt auf der Erde“ laut Zweistein' : 'rote Marke: „jetzt auf der Erde“ laut Zweistein · Leisten in Jahren', 10, Math.min(H - 4, by + 17));

      if (uiTick(dt)) renderLive(st, nz);
    }
    let acc = 1;
    const uiTick = dt => { acc += dt; if (acc >= .12) { acc = 0; return true; } return false; };

    function renderLive(st, nz) {
      ageE.textContent = `${W4.num(AGE0 + T, 1)} J`;
      ageZ.textContent = `${W4.num(AGE0 + st.tau, 1)} J`;
      const reunion = T >= tw.tEarth;
      phaseEl.textContent = jumpT >= 0 ? 'Umkehr: Zweisteins Gleichzeitigkeit kippt!' : T <= 0 ? 'Abschied' : reunion ? 'Wiedersehen: Zweistein ist ' : T < tw.halfEarth ? 'Hinflug' : 'Rückflug';
      diffEl.hidden = !reunion || jumpT >= 0;
      jungEl.hidden = diffEl.hidden;
      cake.hidden = !reunion;
      if (reunion && !wasReunion) {
        // Wiedersehen (Deko): Kuchen poppt, Funken, Klang; der Unterschied zählt kurz hoch
        Sound.play('w4Reunion'); Haptics.buzz(12); flash(cake, 'w4-pop', 700);
        Particles.at(cake, 'spark', 10);
        Fx.countUp(diffEl, 0, tw.diff, { ms: 700, fmt: v => W4.num(v, 1) });
      }
      wasReunion = reunion;
      if (greet) {
        const z = gr.receivedByZweistein(T), e = gr.receivedByEinstein(T);
        const zOut = gr.receivedByZweistein(Math.min(T, tw.halfEarth));
        greetBox.hidden = false;
        greetBox.innerHTML = '';
        greetBox.append(W4.bonus('Bonus · Teaser Welt 5'), h('span', { class: 'pixel ink' }, 'Geburtstagsgrüße (Lichtsignale)'),
          h('div', { html: rich(`Zweistein hat **${z}** von ${gr.toZweistein.length} erhalten (Hinflug ${zOut}, Rückflug ${z - zOut}).`) }),
          h('div', { html: rich(`Einstein hat **${e}** von ${gr.toEinstein.length} erhalten. Er sieht die Umkehr bei $t = ${W4.num(gr.seeTurn, 1)}$ J${T >= gr.seeTurn ? ' ✓' : ''}.`) }),
          h('div', { class: 'muted', html: rich(`Dopplerfaktor $k = ${W4.num(gr.k, 2)}$: voneinander weg ein Gruß alle $${W4.num(gr.k, 2)}$ Jahre, aufeinander zu $${W4.num(gr.k, 2)}$ pro Jahr. Mehr in Welt 5.`) }));
      } else greetBox.hidden = true;
    }

    function renderValues() {
      ctx.setHelp({ values: { L: fmt(L, 1) + ' Lj', 'v/c': fmt(beta, 3) } });
      if (mode === 0 && !finished && solvedN < 5) { valBox.hidden = true; return; }
      valBox.hidden = false;
      const rows = [
        ['$γ$', fmt(tw.gamma, 3)],
        ['Erde: $t_{Erde} = 2L/v$', W4.yr(tw.tEarth)],
        ['Zweistein: $τ = t_{Erde}/γ$', W4.yr(tw.tau)],
        ['Altersunterschied $t_{Erde}·(1 − \\frac{1}{γ})$', W4.yr(tw.diff)],
        ['Erdzeit laut Zweistein je Flug $\\frac{τ/2}{γ}$', W4.yr(tw.legEarthSeen)],
        ['Sprung (Bonus: $\\frac{2·v·L}{c^2}$)', W4.yr(tw.jump)],
        ['Bilanz', `${W4.num(tw.legEarthSeen, 2)} + ${W4.num(tw.jump, 2)} + ${W4.num(tw.legEarthSeen, 2)} = ${W4.num(tw.balance, 2)} J`],
        ['Bonus: Grüße an Zweistein (hin + zurück)', `${gr.zweisteinOut} + ${gr.zweisteinBack} = ${gr.toZweistein.length}`],
        ['Bonus: Grüße an Einstein (vor und nach dem Sehen der Umkehr)', `${gr.einsteinBefore} + ${gr.einsteinAfter} = ${gr.toEinstein.length}`]
      ];
      valBox.innerHTML = `<h3>Werte</h3><div class="tbl-wrap"><table class="vals"><tbody>${rows.map(([k, v]) => `<tr><td>${rich(k)}</td><td class="v">${v}</td></tr>`).join('')}</tbody></table></div>`;
    }

    /* ---------- Regler je Frage ---------- */
    function applyLock() {
      const i = F ? F.st.index : 0;
      const lock = mode === 0 && !finished && i >= solvedN ? (LOCKS[i] || {}) : {};
      let changed = false;
      if (lock.L !== undefined && L !== lock.L) { L = lock.L; lSlider.set(L); changed = true; }
      if (lock.beta !== undefined && beta !== lock.beta) { beta = lock.beta; vSlider.set(beta); changed = true; }
      lSlider.input.disabled = lock.L !== undefined;
      vSlider.input.disabled = lock.beta !== undefined;
      if (lFixed !== (lock.L !== undefined) || vFixed !== (lock.beta !== undefined)) {
        lFixed = lock.L !== undefined; vFixed = lock.beta !== undefined;
        lSlider.set(L); vSlider.set(beta); // Anzeige mit bzw. ohne „(fest)“
      }
      lockNote.textContent = lock.L !== undefined || lock.beta !== undefined ? 'Für diese Frage sind manche Regler fest. Im freien Spiel ist alles frei.' : '';
      if (changed) recalc();
    }

    /* ---------- Fragen: eine pro Screen ---------- */
    function persist() {
      if (finished) return; // nach dem Abschluss leer: Wiederholung startet frisch
      Store.data.parts[KEY] = { n: solvedN, at: Number.isInteger(at) ? at : 0, m: mistakes };
      Store.save();
    }
    const showTally = () => W4.tally(tally, mistakes);
    // eigene Karten zählen ihre Fehlversuche selbst (sofort), Standardkarten über liveMiss
    const qcardOwn = o => { const c = qcard(o); c._ownMiss = true; return c; };
    const wrap = card => askCtx(card, { lab: false }, false);
    const addMiss = n => { mistakes += n; showTally(); };
    const TRIP8 = SETUP + ' Hier: L = 8 Lj, v = 0,8 c (γ = 5/3), also 20 Jahre Erdzeit und 12 Jahre Bordzeit.';

    /** Regler-Auftrag mit Prüfknopf */
    function sliderCard({ q, label, task, test, okMsg, badMsg, hint }, done, next) {
      const card = qcardOwn({ q, label, ctx: { task, lab: false } });
      const chk = h('button', { class: 'btn primary', type: 'button' }, 'Einstellung prüfen');
      const fb = h('div', { class: 'stack-s' });
      card.add(h('div', { class: 'row' }, chk), fb);
      if (done) {
        chk.disabled = true;
        askCtx(card, { solved: true, tries: [{ t: plain(okMsg(true)), ok: true }], feedback: plain(okMsg(true)) }, false);
        fb.append(feedback(true, { title: 'Schon gelöst.', body: okMsg(true) }));
        return card;
      }
      chk.addEventListener('click', () => {
        if (card._ask.solved) return;
        fb.innerHTML = '';
        const said = `L = ${fmt(L, 1)} Lj, v = ${fmt(beta, 3)} c (γ = ${fmt(tw.gamma, 3)})`;
        if (test()) {
          stamp(card, true); chk.disabled = true;
          askTry(card, said, true, { solved: true, feedback: plain(okMsg(false)) });
          fb.append(feedback(true, { title: 'Richtig eingestellt!', body: okMsg(false) }));
          next();
        } else {
          addMiss(1); persist();
          stamp(card, false);
          askTry(card, said, false, { feedback: plain(badMsg()) + ' Tipp: ' + plain(hint) });
          fb.append(feedback(false, { title: 'Noch nicht.', reason: badMsg(), hint }));
        }
      });
      return card;
    }

    const Q = [
      (done, next) => wrap(numq({ q: 'Spiel die Reise mit **8 Lj** und $0,8\\,c$ bis zum Ende ab. Wie viele Jahre ist Zweistein beim Wiedersehen **jünger** als Einstein?', label: 'Wiedersehen', unit: 'Jahre', answer: 8, tol: .1,
        task: SETUP + ' Hier: L = 8 Lj, v = 0,8 c (γ = 5/3). Wie viele Jahre ist Zweistein beim Wiedersehen jünger als Einstein?',
        checks: [{ test: v => Math.abs(v - 12) < .1, msg: '12 Jahre zählt Zweisteins Borduhr für die ganze Reise. Gefragt ist der Unterschied zu Einstein.' }, { test: v => Math.abs(v - 20) < .1, msg: '20 Jahre vergehen auf der Erde. Gefragt ist der Unterschied.' }, { test: v => Math.abs(v - 40 / 3) < .1, msg: 'Das wäre $20·(γ − 1)$. Richtig: $20·(1 − 1/γ)$.' }, { test: v => Math.abs(v - 32) < .1 || Math.abs(v - 40) < .1, msg: 'Das ist ein Alter beim Wiedersehen. Gefragt ist der Unterschied der beiden Alter.' }],
        hint: 'Lies beide Altersanzeigen beim Wiedersehen ab: Einstein 40, Zweistein …', solution: '$t_{Erde}·(1 − \\frac{1}{γ}) = 20·(1 − \\frac{3}{5}) = 8$ Jahre (40 gegen 32).',
        explain: 'Einstein ist 40, Zweistein 32. Das ist ein messbares Ergebnis, darin stimmen alle Systeme überein.', done, onDone: () => next() })),
      (done, next) => wrap(numq({ q: 'Die rote Marke auf Einsteins Leiste zeigt, welcher Moment auf der Erde für Zweistein gerade „jetzt“ ist. Um wie viele Jahre springt sie bei der Umkehr?', label: 'Der Sprung', unit: 'Jahre', answer: 12.8, tol: .13,
        task: TRIP8 + ' Für Zweistein geht die Erduhr auf Hin- und Rückflug langsam: In 6 Jahren Bordzeit vergehen laut ihm auf der Erde je 6/γ = 3,6 Jahre. Vor der Umkehr ist für ihn „jetzt auf der Erde“ 3,6 Jahre nach dem Start, gleich danach 16,4 Jahre. Um wie viele Jahre springt „jetzt auf der Erde“ für Zweistein bei der Umkehr?',
        checks: [{ test: v => Math.abs(v - 6.4) < .07, msg: 'Das ist nur die halbe Wahrheit: Bei der Umkehr kippt die Gleichzeitigkeit von der einen auf die andere Seite. Lies die Marke vor (3,6 J) und nach der Umkehr (16,4 J) ab.' }, { test: v => Math.abs(v - 16.4) < .1, msg: '16,4 J ist der Stand **nach** dem Sprung. Gefragt ist die Differenz zu vorher (3,6 J).' }, { test: v => Math.abs(v - 8) < .1, msg: '8 J ist der Altersunterschied, nicht der Sprung.' }, { test: v => Math.abs(v - 3.6) < .05, msg: '3,6 J ist der Stand **vor** dem Sprung. Gefragt ist, um wie viel er springt.' }],
        hint: 'Lies die rote Marke vor der Umkehr (3,6 J) und gleich danach ab.', solution: '$Δt_{Sprung} = 16,4\\,\\text{J} − 3,6\\,\\text{J} = 12,8$ J. Bilanz: $3,6 + 12,8 + 3,6 = 20$ ✓.',
        explain: 'Vorher ist für Zweistein „jetzt auf der Erde“ 3,6 J, danach 16,4 J. Bilanz: $3,6 + 12,8 + 3,6 = 20$ J ✓ – genau Einsteins 20 Jahre. **Bonus-Formel:** $\\frac{2·v·L}{c^2} = 2·0,8·8 = 12,8$ J.', done, onDone: () => next() })),
      (done, next) => wrap(mcq({ q: 'In dieser Animation dauert die Umkehr 0 Sekunden. Was würde sich am Altersunterschied ändern, wenn die Umkehr ein paar Tage dauert?', label: 'Und die Beschleunigung?',
        task: TRIP8 + ' Die Umkehr ist hier sofort (ohne Dauer) gerechnet. Was würde sich am Altersunterschied von 8 Jahren ändern, wenn das Bremsen und Wenden ein paar Tage dauert?',
        opts: [
          { t: 'Praktisch nichts: Der Unterschied entsteht in den Flugphasen.', ok: true, why: 'Genau. Uhren hängen nur von $v$ ab (Myonen im Speicherring: riesige Beschleunigung, Lebensdauer genau um den Faktor $γ$ länger). Die 8 Jahre sammeln sich in den langen Flugphasen mit $0,8\\,c$. Die Umkehr zeigt nur, dass Zweistein das Inertialsystem wechselt.' },
          { t: 'Viel: Erst die Beschleunigung bei der Umkehr macht Zweisteins Uhr langsam.', why: 'Das ist die klassische Fehlvorstellung. Beschleunigung bremst keine Uhr – sie zeigt nur an, wer das Inertialsystem wechselt.' },
          { t: 'Zweistein wäre älter, weil er länger beschleunigt wird.', why: 'Die Beschleunigung ändert den Gang einer Uhr nicht. Ein paar Tage Umkehr fallen gegen 20 Jahre Reise kaum ins Gewicht.' }
        ], hint: 'Denk an die Myonen im Speicherring: Was bestimmt, wie schnell eine Uhr geht?', done, onDone: () => next() })),
      (done, next) => sliderCard({
        q: 'Stell $v$ so ein, dass Zweistein während der Reise **nur halb so viel** altert wie Einstein. (Entfernung fest: 8 Lj)', label: 'Regler: halb so alt',
        task: SETUP + ' Hier: L = 8 Lj, v ist mit einem Regler einstellbar. Aufgabe: v so einstellen, dass Zweisteins Bordzeit für die ganze Reise genau halb so groß ist wie die Erdzeit.',
        test: () => Math.abs(tw.gamma - 2) <= .04,
        okMsg: old => (old ? 'Halb so viel altern heißt $τ = t_{Erde}/2$, also $γ = 2$ ⇒ $v = c·\\sqrt{1 − 1/4} ≈ 0,866\\,c$. Die Entfernung spielt dafür keine Rolle.' : `$v = ${fmt(beta, 3)}\\,c$ ⇒ $γ ≈ ${fmt(tw.gamma, 3)}$. Halb so viel altern heißt $τ = t_{Erde}/2$, also $γ = 2$ ⇒ $v = c·\\sqrt{1 − 1/4} ≈ 0,866\\,c$. Die Entfernung spielt dafür keine Rolle.`),
        badMsg: () => `Bei $v = ${fmt(beta, 3)}\\,c$ ist $γ = ${fmt(tw.gamma, 3)}$: Zweistein altert ${W4.num(tw.tau, 1)} J, Einstein ${W4.num(tw.tEarth, 1)} J.`,
        hint: 'Halb so viel altern heißt $γ = 2$. Welches $v$ gehört dazu?'
      }, done, next),
      (done, next) => sliderCard({
        q: 'Bei $v = 0,6\\,c$: Stell die **Entfernung** so ein, dass Zweistein genau **10 Jahre jünger** zurückkommt.', label: 'Regler: zehn Jahre',
        task: SETUP + ' Hier: v = 0,6 c (γ = 1,25), die Entfernung L ist mit einem Regler einstellbar (Schritte 0,5 Lj). Aufgabe: L so einstellen, dass Zweistein beim Wiedersehen genau 10 Jahre jünger ist als Einstein.',
        test: () => Math.abs(tw.diff - 10) <= .2,
        okMsg: old => (old ? '$L = 15$ Lj: $t_{Erde} = \\frac{2·15}{0,6} = 50$ J, Unterschied $50·(1 − 0,8) = 10$ J ✓' : `$L = ${fmt(L, 1)}$ Lj: $t_{Erde} = \\frac{2·${fmt(L, 1)}}{0,6} = ${W4.num(tw.tEarth, 1)}$ J, Unterschied $${W4.num(tw.tEarth, 1)}·(1 − 0,8) = ${W4.num(tw.diff, 1)}$ J ✓`),
        badMsg: () => `Bei $L = ${fmt(L, 1)}$ Lj ist der Unterschied $${W4.num(tw.diff, 2)}$ J.`,
        hint: 'Bei $0,6\\,c$ ist $1 − 1/γ = 0,2$. Also muss $t_{Erde} = 50$ J sein – welche Entfernung gehört dazu?'
      }, done, next)
    ];

    /* ---------- Bonus: Geburtstagsgrüße (freiwillig, zählt nicht) ---------- */
    const bonusCard = mcq({ q: 'Schalte „Bonus: Geburtstagsgrüße“ ein und spiel die Reise mit 8 Lj und $0,8\\,c$ ab. Wie viele Grüße erhält Einstein insgesamt – und wann **sieht** er die Umkehr?', label: 'Bonus-Frage',
      task: SETUP + ' Hier: L = 8 Lj, v = 0,8 c (γ = 5/3), 20 Jahre Erdzeit, 12 Jahre Bordzeit. Jeder schickt einmal pro eigenem Lebensjahr einen Geburtstagsgruß per Licht an den anderen. Wie viele Grüße erhält Einstein insgesamt, und nach wie vielen Jahren Erdzeit sieht er (per Licht vom Umkehrpunkt) die Umkehr?',
      opts: [
        { t: '12 Grüße; die Umkehr sieht er erst nach 18 von 20 Jahren.', ok: true, why: '18 Jahre lang alle 3 Jahre einer (6), dann 3 pro Jahr für 2 Jahre (6): **12** – so viele Geburtstage hatte Zweistein. Zweistein bemerkt seine Umkehr nach der Hälfte der Reise, Einstein sieht sie erst nach 18 Jahren: Die Asymmetrie ist direkt sichtbar.' },
        { t: '20 Grüße; die Umkehr sieht er nach genau 10 Jahren.', why: '20 Grüße erhält **Zweistein** (Einstein hatte 20 Geburtstage). Und nach 10 Jahren ist das Licht der Umkehr noch 8 Jahre unterwegs.' },
        { t: '12 Grüße; die Umkehr sieht er nach genau 10 Jahren.', why: 'Die Anzahl stimmt. Aber das Licht vom Stern braucht noch 8 Jahre bis zur Erde: 10 + 8 = 18.' }
      ], hint: 'Zähl mit, und denk an die Lichtlaufzeit vom Stern (8 Lj).' });
    askCtx(bonusCard, { lab: false }, false);
    const bonusBox = h('div', { class: 'sheet stack-s w4-bonus-box', hidden: true }, W4.bonus('Bonus · Teaser Welt 5'),
      h('p', { class: 'muted' }, 'Freiwillig: zählt nicht für die Sterne und ist nicht nötig, um den Modus abzuschließen.'), bonusCard);
    valBox.after(bonusBox);

    F = qFlow({
      label: 'Frage', total: Q.length, solved: solvedN, at, make: (i, done, next) => {
        const el = Q[i](done, next);
        // Fehlversuche sofort zählen und speichern: Neuladen vor dem Lösen löscht sie nicht
        if (!done && !el._ownMiss) liveMiss(el, d => { mistakes += d; showTally(); persist(); });
        return el;
      },
      save: o => { solvedN = o.n; at = o.at; persist(); applyLock(); renderAll(false); },
      onAll: (last, fresh) => {
        if (fresh) {
          finished = true;
          ctx.finish(starsFrom(mistakes, 1, 3), `Zwillings-Reise geschafft! ${missText(mistakes)} Altersunterschied und Gleichzeitigkeitssprung stehen jetzt im Formelheft.`);
          tabBar.markDone(0);
          Progress.clearPart('w4', 'zwillinge');
        }
        last.add(h('div', { class: 'note', html: rich('**Alle Missionen geschafft!** Darunter stehen jetzt alle Werte. Freiwillig weiter: die Bonus-Frage zu den Geburtstagsgrüßen unten, oder das freie Spiel.') }));
        applyLock(); renderAll(false);
      }
    });
    missionBox.append(h('div', { class: 'w4-head' }, h('h3', {}, 'Missionen'), tally), F.el);

    function renderAll(full = true) {
      if (full) applyLock();
      renderValues();
      bonusBox.hidden = !(mode === 1 || finished || solvedN >= Q.length); // eine Frage pro Screen: Bonus erst nach den Missionen
      acc = 1;
    }
    function setupMode() {
      missionBox.hidden = mode === 1;
      freeBox.hidden = mode !== 1;
      applyLock();
      T = 0; jumpT = -1; jumpDone = false; playing = !reduceMotion(); syncPlay();
      ctx.setHelp({ task: SETUP + (mode === 1 ? ' Freies Spiel mit Reglern für Entfernung und Geschwindigkeit.' : ''), answer: '', feedback: '' });
      renderAll();
    }

    const themeObs = new MutationObserver(readCols);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    if (mq && mq.addEventListener) mq.addEventListener('change', readCols);
    const stopLoop = loop(dt => draw(dt));
    showTally();
    setupMode();
    return () => { stopLoop(); timers.forEach(clearTimeout); timers.clear(); S.dispose(); themeObs.disconnect(); if (mq && mq.removeEventListener) mq.removeEventListener('change', readCols); };
  });
})();
