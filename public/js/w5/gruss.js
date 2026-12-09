'use strict';
/* =====================================================================
   Welt 5 · Modus 7: Grußkarten-Zähler (Auflösung des Zwillings-Teasers)
   Einstein bleibt, Zweistein fliegt 8 Lj mit 0,8 c hin und zurück.
   Jeder schickt pro EIGENEM Jahr einen Lichtgruß. Dopplerfaktor k = 3:
   Zweistein empfängt 2 (Hinflug) + 18 (Rückflug) = 20,
   Einstein 6 (erste 18 Jahre) + 6 (letzte 2 Jahre) = 12 und SIEHT die
   Umkehr erst nach 18 Jahren. Zeiten exakt aus physics.js.
   Einheiten: Lichtjahre und Jahre, c = 1 Lj/Jahr.
   Der Film zeigt keine Marken und Zählerstände, nach denen eine noch offene
   Frage fragt; abspielen geht erst nach der Vorhersage zum Hinflug.
   ===================================================================== */
(() => {
  const D = KKDop;
  const MAIN = { beta: .8, k: 3, L: 8, bt: '0,8' };

  /** Fragen (makeSteps(TR), TR = Reise der Transferaufgabe). hide = was der Film verbirgt, solange die Frage offen ist
      (und schon bei den Fragen davor derselben Reise; lockPlay = Vorhersage, gibt nur die unter free genannten Teile nach der Antwort frei):
      'k' Dopplerfaktor, 'zMarks'/'zCount' Empfang bei Zweistein, 'eMarks'/'eCount' Empfang bei Einstein,
      'see' Zeitpunkt, an dem Einstein die Umkehr sieht, 'zTurn' Umkehr auf Zweisteins Uhr. */
  const Z = ['zMarks', 'zCount'], E = ['eMarks', 'eCount'];
  /** Hauptreise (0,8 c, 8 Lj): feste Fragen, in jedem Durchgang dieselben Objekte. m = Quellmodus: Die Frage nennt Rate,
      Dauer bzw. Entfernung selbst und kommt in den Wiederholungs-Pool (Welt 10). Ohne m: Vorhersage vor dem Abspielen und
      die Deutung der Zählung (setzt „ein Gruß pro eigenem Jahr“ voraus, das nur im Modus steht). */
  const MAIN_STEPS = [
    { kind: 'num', trip: 'main', m: 'gruss', hide: ['k'],
      q: 'Zweistein fliegt mit $v = 0{,}8·c$ zum Stern und zurück. Wie groß ist der Dopplerfaktor $k = \\sqrt{\\frac{1 + v/c}{1 − v/c}}$?',
      task: 'Zwillinge: Zweistein fliegt mit v = 0,8·c zu einem Stern in 8 Lichtjahren Entfernung und zurück, Einstein bleibt auf der Erde. Wie groß ist der Dopplerfaktor k = √((1 + v/c)/(1 − v/c))?',
      unit: '', answer: 3, rel: .01,
      checks: [
        { test: x => Math.abs(x - 9) < .1, msg: '9 ist erst $\\frac{1{,}8}{0{,}2}$, die Wurzel fehlt noch.' },
        { test: x => Math.abs(x - 1 / 3) < .01, msg: '$\\frac{1}{3}$ ist der Kehrwert. $k = \\sqrt{\\frac{1{,}8}{0{,}2}}$ ist größer als 1.' },
        { test: x => Math.abs(x - 5 / 3) < .02, msg: '$\\frac{5}{3}$ ist $γ$. Der Dopplerfaktor ist $k = \\sqrt{\\frac{1 + v/c}{1 − v/c}}$.' }
      ], hint: 'Setz $\\frac{v}{c} = 0{,}8$ ein: erst den Bruch, dann die Wurzel.',
      solution: '$k = \\sqrt{\\frac{1 + v/c}{1 − v/c}} = \\sqrt{\\frac{1{,}8}{0{,}2}} = 3$' },
    { kind: 'mcq', trip: 'main', hide: Z, free: [], lockPlay: true,
      q: 'Auf dem Hinflug entfernen sich die Zwillinge mit $0{,}8·c$ voneinander ($k = 3$). Einstein schickt pro Jahr seiner Zeit einen Lichtgruß. Wie oft kommt bei Zweistein einer an, gemessen mit Zweisteins eigener Uhr? Sag es vorher, abspielen kannst du danach.',
      task: 'Zwillinge: Zweistein fliegt mit 0,8·c von der Erde weg (Dopplerfaktor k = 3). Einstein bleibt auf der Erde und schickt pro Jahr seiner Zeit einen Lichtgruß hinterher. Wie oft kommt bei Zweistein ein Gruß an, gemessen mit Zweisteins eigener Uhr?',
      opts: [
        { t: 'Alle 3 Jahre einer, der Takt wird durch $k$ geteilt.', ok: true, why: 'Genau: Ein Gruß pro Jahr ist eine Frequenz. Beim Entfernen kommt sie geteilt durch $k = 3$ an.' },
        { t: 'Jedes Jahr einer, Licht ist ja immer gleich schnell.', why: 'Das Licht ist gleich schnell, aber Zweistein fliegt davon: Jeder Gruß muss weiter laufen als der vorige. Darum kommen sie seltener an.' },
        { t: 'Drei pro Jahr, weil Zweisteins Uhr langsamer geht.', why: 'Beim Entfernen kommen die Grüße seltener an, nicht öfter: Frequenz geteilt durch $k = 3$. Drei pro Jahr gibt es erst auf dem Rückflug.' }
      ], hint: 'Ein Gruß pro Jahr ist eine Frequenz. Was macht der Dopplereffekt beim Entfernen mit einer Frequenz?',
      after: 'Spiel den Flug jetzt ab. Die roten Marken auf Zweisteins Zeitleiste und seinen Zähler siehst du, sobald du die beiden nächsten Fragen beantwortet hast: Dann prüfst du deine Vorhersage auch dort.' },
    { kind: 'num', trip: 'main', m: 'gruss', hide: Z,
      q: 'Der Hinflug dauert für Zweistein 6 Jahre (Bordzeit), und er empfängt dabei alle 3 Jahre einen Gruß von Einstein. Wie viele Grüße von Einstein empfängt er auf dem Hinflug?',
      task: 'Zwillinge: Zweistein fliegt mit 0,8·c von der Erde weg, der Hinflug dauert für ihn 6 Jahre Bordzeit. Einstein auf der Erde schickt pro Jahr seiner Zeit einen Lichtgruß; bei Zweistein kommt auf dem Hinflug alle 3 Jahre (Bordzeit) einer an. Wie viele Grüße empfängt Zweistein auf dem Hinflug?',
      unit: 'Grüße', answer: 2, tol: .01,
      checks: [
        { test: x => Math.abs(x - 6) < .01, msg: 'Einer pro Jahr wäre ohne Dopplereffekt. Beim Entfernen kommt nur alle 3 Jahre einer an.' },
        { test: x => Math.abs(x - 18) < .01, msg: '3 pro Jahr gilt erst beim Rückflug, wenn sie sich nähern.' }
      ], hint: 'Anzahl = Bordzeit : Abstand zwischen zwei Grüßen.',
      solution: 'Anzahl $= \\frac{6\\,\\text{J}}{3\\,\\text{J}} = 2$ Grüße (bei 3 und 6 Jahren Bordzeit).' },
    { kind: 'num', trip: 'main', m: 'gruss', hide: Z,
      q: 'Auf dem Rückflug nähern sich die Zwillinge mit $0{,}8·c$ ($k = 3$). Zweistein empfängt jetzt 3 Grüße pro Jahr seiner Zeit, und der Rückflug dauert für ihn 6 Jahre. Wie viele Grüße empfängt er auf dem Rückflug?',
      task: 'Zwillinge: Auf dem Rückflug nähert sich Zweistein der Erde mit 0,8·c (Dopplerfaktor k = 3). Er empfängt jetzt 3 Lichtgrüße von Einstein pro Jahr seiner Bordzeit, und der Rückflug dauert für ihn 6 Jahre. Wie viele Grüße empfängt er auf dem Rückflug?',
      unit: 'Grüße', answer: 18, tol: .01,
      checks: [
        { test: x => Math.abs(x - 2) < .01, msg: 'Alle 3 Jahre einer galt beim Entfernen. Jetzt nähern sie sich: 3 pro Jahr.' },
        { test: x => Math.abs(x - 6) < .01, msg: 'Einer pro Jahr wäre ohne Dopplereffekt. Beim Nähern kommen 3 pro Jahr an.' }
      ], hint: 'Anzahl = Bordzeit · Grüße pro Jahr.',
      solution: 'Anzahl $= 6\\,\\text{J}·3\\,\\frac{1}{\\text{J}} = 18$ Grüße. Zusammen mit dem Hinflug: $2 + 18 = 20$, genau Einsteins 20 Geburtstage.' },
    { kind: 'num', trip: 'main', m: 'gruss', hide: ['see', ...E],
      q: 'Zweistein kehrt am Stern (8 Lichtjahre von der Erde) nach 10 Jahren Erdzeit um. Nach wie vielen Jahren Erdzeit **sieht** Einstein die Umkehr?',
      task: 'Zwillinge: Zweistein kehrt an einem Stern, 8 Lichtjahre von der Erde entfernt, nach 10 Jahren Erdzeit um. Nach wie vielen Jahren Erdzeit sieht Einstein auf der Erde die Umkehr? Licht braucht 1 Jahr pro Lichtjahr.',
      unit: 'Jahre', answer: 18, tol: .01,
      checks: [
        { test: x => Math.abs(x - 10) < .01, msg: 'Bei 10 Jahren kehrt Zweistein um. Das Licht davon braucht noch 8 Jahre bis zur Erde.' },
        { test: x => Math.abs(x - 20) < .01, msg: '20 Jahre ist das Wiedersehen. Die Umkehr sieht Einstein früher, sobald ihr Licht ankommt.' },
        { test: x => Math.abs(x - 8) < .01, msg: '8 Jahre braucht nur das Licht. Dazu kommen die 10 Jahre bis zur Umkehr.' }
      ], hint: 'Umkehrzeitpunkt plus Lichtlaufzeit vom Stern zur Erde.',
      solution: '$t = 10\\,\\text{J} + \\frac{8\\,\\text{Lj}}{c} = 10\\,\\text{J} + 8\\,\\text{J} = 18$ Jahre Erdzeit' },
    { kind: 'num', trip: 'main', m: 'gruss', hide: E,
      q: 'Bis Einstein die Umkehr sieht (nach 18 Jahren Erdzeit), kommt Zweisteins Licht von einer Quelle, die sich entfernt ($k = 3$): einer pro 3 Jahre Erdzeit. Wie viele Grüße von Zweistein hat Einstein nach 18 Jahren?',
      task: 'Zwillinge: Zweistein schickt pro Jahr seiner Bordzeit einen Lichtgruß zur Erde. Bis Einstein die Umkehr sieht (nach 18 Jahren Erdzeit), kommt Zweisteins Licht von einer Quelle, die sich mit 0,8·c entfernt (Dopplerfaktor k = 3): ein Gruß pro 3 Jahre Erdzeit. Wie viele Grüße von Zweistein hat Einstein nach 18 Jahren?',
      unit: 'Grüße', answer: 6, tol: .01,
      checks: [
        { test: x => Math.abs(x - 18) < .01, msg: 'Einer pro Jahr wäre ohne Dopplereffekt. Solange Einstein Zweistein wegfliegen sieht, kommt nur alle 3 Jahre einer an.' },
        { test: x => Math.abs(x - 54) < .01, msg: '3 pro Jahr gilt erst, wenn Einstein die Rückkehr sieht.' }
      ], hint: 'Anzahl = Erdzeit : Abstand zwischen zwei Grüßen.',
      solution: 'Anzahl $= \\frac{18\\,\\text{J}}{3\\,\\text{J}} = 6$ Grüße (bei 3, 6, 9, 12, 15 und 18 Jahren).' },
    { kind: 'num', trip: 'main', m: 'gruss', hide: E,
      q: 'In den letzten 2 Jahren (Erdzeit 18 bis 20) sieht Einstein Zweistein näher kommen und empfängt 3 Grüße pro Jahr. Bis Jahr 18 waren es 6 Grüße. Wie viele Grüße von Zweistein erhält Einstein insgesamt?',
      task: 'Zwillinge: Bis Jahr 18 (Erdzeit) hat Einstein 6 Lichtgrüße von Zweistein erhalten. In den letzten 2 Jahren bis zum Wiedersehen nach 20 Jahren sieht er Zweistein mit 0,8·c näher kommen und empfängt 3 Grüße pro Jahr. Wie viele Grüße erhält Einstein insgesamt?',
      unit: 'Grüße', answer: 12, tol: .01,
      checks: [
        { test: x => Math.abs(x - 6) < .01, msg: 'Das sind nur die letzten 2 Jahre (oder nur die ersten 18). Zähl beides zusammen.' },
        { test: x => Math.abs(x - 20) < .01, msg: '20 Grüße erhält Zweistein. Einstein erhält so viele, wie Zweistein Geburtstage hatte.' }
      ], hint: 'Grüße bis Jahr 18 plus Grüße aus den letzten 2 Jahren.',
      solution: 'Anzahl $= 6 + 2·3 = 12$ Grüße, genau Zweisteins 12 Jahre Bordzeit.' },
    { kind: 'mcq', trip: 'main',
      q: 'Einstein empfängt insgesamt 12 Grüße, Zweistein 20. Was zeigt diese Zählung?',
      task: 'Zwillinge: Einstein bleibt auf der Erde, Zweistein fliegt mit 0,8·c zu einem Stern in 8 Lichtjahren und zurück. Jeder schickt pro eigenem Jahr einen Lichtgruß. Einstein empfängt insgesamt 12 Grüße, Zweistein 20. Was zeigt diese Zählung?',
      opts: [
        { t: 'Einstein ist um 20 Jahre gealtert, Zweistein nur um 12 Jahre.', ok: true, why: 'Genau. Jeder Gruß steht für ein Lebensjahr des Absenders: Zweistein zählt 20 von Einstein, Einstein 12 von Zweistein. Das Zwillingsparadoxon, mit Licht nachgezählt.' },
        { t: 'Beide sind gleich alt, nur die Grüße kamen ungleich schnell an.', why: 'Am Ende sind alle Grüße angekommen: 20 gegen 12. Die Zahl der Grüße ist die Zahl der Geburtstage, sie sind nicht gleich alt.' },
        { t: 'Ein Teil von Zweisteins Grüßen ging unterwegs verloren.', why: 'Kein Gruß geht verloren. Zweistein hat nur 12 abgeschickt, weil für ihn nur 12 Jahre vergangen sind.' }
      ], hint: 'Jeder schickt pro eigenem Jahr genau einen Gruß.' }
  ];
  function makeSteps(TR) {
    const tr = D.twins(TR), see = tr.seeTurn, before = tr.tau / 2, kT = fmt(TR.k, 1);
    return MAIN_STEPS.concat([
      { kind: 'num', trip: 'transfer', label: 'Transfer', hide: ['see', 'zTurn', ...E],
        q: `Neue Reise: Zweistein fliegt mit $v = ${TR.bt}·c$ (Dopplerfaktor $k = ${kT}$) zu einem Stern in ${TR.L} Lichtjahren Entfernung und kehrt dort sofort um. Nach wie vielen Jahren Erdzeit sieht Einstein die Umkehr?`,
        task: `Zwillinge: Zweistein fliegt mit v = ${TR.bt}·c (Dopplerfaktor k = ${kT}) zu einem Stern in ${TR.L} Lichtjahren Entfernung und kehrt dort sofort um, Einstein bleibt auf der Erde. Nach wie vielen Jahren Erdzeit sieht Einstein die Umkehr? Licht braucht 1 Jahr pro Lichtjahr.`,
        unit: 'Jahre', answer: see, rel: .01,
        checks: [
          { test: x => Math.abs(x - tr.half) < .02, msg: `Nach ${fmt(tr.half, 0)} Jahren kehrt Zweistein um. Das Licht davon braucht noch ${TR.L} Jahre bis zur Erde.` },
          { test: x => Math.abs(x - tr.tEarth) < .02, msg: 'Das ist das Wiedersehen. Die Umkehr sieht Einstein früher.' }
        ], hint: 'Flugzeit zum Stern $\\frac{L}{v}$ plus Lichtlaufzeit $\\frac{L}{c}$ (in Jahren, $c = 1$ Lj/J).',
        solution: `$t = \\frac{L}{v} + \\frac{L}{c} = \\frac{${TR.L}\\,\\text{Lj}}{${TR.bt}·c} + ${TR.L}\\,\\text{J} = ${fmt(tr.half, 0)}\\,\\text{J} + ${TR.L}\\,\\text{J} = ${fmt(see, 0)}$ Jahre` },
      { kind: 'num', trip: 'transfer', label: 'Transfer', hide: ['zTurn', ...E],
        q: `Gleiche Reise ($v = ${TR.bt}·c$, $k = ${kT}$, Stern in ${TR.L} Lj): Einstein sieht die Umkehr nach ${fmt(see, 0)} Jahren. Bis dahin kommt pro ${kT} Jahre Erdzeit ein Gruß von Zweistein an. Wie viele Grüße hat Einstein bis dahin erhalten?`,
        task: `Zwillinge: Zweistein fliegt mit v = ${TR.bt}·c (Dopplerfaktor k = ${kT}) zu einem Stern in ${TR.L} Lichtjahren und zurück und schickt pro Jahr seiner Bordzeit einen Lichtgruß zur Erde. Einstein sieht die Umkehr nach ${fmt(see, 0)} Jahren Erdzeit; bis dahin kommt pro ${kT} Jahre Erdzeit ein Gruß an. Wie viele Grüße hat Einstein bis dahin erhalten?`,
        unit: 'Grüße', answer: before, tol: .01,
        checks: [
          { test: x => Math.abs(x - see) < .01, msg: 'Einer pro Jahr wäre ohne Dopplereffekt. Solange Einstein Zweistein wegfliegen sieht, kommt nur alle $k$ Jahre einer an.' },
          { test: x => Math.abs(x - tr.tau) < .01, msg: `So viele erhält Einstein insgesamt (Zweisteins ${fmt(tr.tau, 0)} Jahre). Gefragt sind nur die bis zum Sehen der Umkehr.` }
        ], hint: 'Anzahl = Erdzeit bis zum Sehen der Umkehr : Abstand zwischen zwei Grüßen.',
        solution: `Anzahl $= \\frac{${fmt(see, 0)}\\,\\text{J}}{${kT}\\,\\text{J}} = ${fmt(before, 0)}$ Grüße, genau die Hälfte von Zweisteins ${fmt(tr.tau, 0)} Jahren.` }
    ]);
  }
  W5Data.grussSteps = makeSteps;

  /* Wiederholung (Welt 10): die festen Fragen der Hauptreise mit m, dazu „Wann sieht Einstein die Umkehr?“ als Generator
     über dieselben Transfer-Reisen (physics.js) und dieselbe makeSteps() wie der Modus. Die zweite Transferfrage beginnt
     mit „Gleiche Reise“ und bleibt im Modus. */
  const POOL = W5Kit.poolOf(MAIN_STEPS);
  POOL.num.push({ m: 'gruss', key: 'umkehr', gen: () => makeSteps(D.pick(Math.random, D.TWIN_TRIPS)).find(S => S.trip === 'transfer') });
  if (typeof registerReview === 'function') registerReview('w5', POOL);

  registerMode('w5', 'gruss', (root, ctx) => {
    const sv = Store.data.parts['w5/gruss'] || {};
    const seed = Number.isInteger(sv.n) && Number.isInteger(sv.seed) ? sv.seed : Math.floor(Math.random() * 1e9);
    const TR = D.TWIN_TRIPS[seed % D.TWIN_TRIPS.length];
    const STEPS = makeSteps(TR);
    let trip = MAIN, G = D.greetings(trip), T = 0, playing = false;
    let hide = [], locked = false, F = null, ready = false, curAt = 0;
    const hidden = k => hide.includes(k);

    /* ---------- Aufbau ---------- */
    const stage = h('div', { class: 'w5-stage' });
    const legendP = h('p', { class: 'muted w5-cap' }, 'Briefe im Sternband: gelb von Einstein, blau von Zweistein. Darunter die Zeitleisten mit den Empfangsmarken.');
    const counts = h('div', { class: 'w5-counts' });
    const tripNote = h('p', { class: 'muted' });
    const playBtn = h('button', { class: 'btn small primary', type: 'button' }, 'Abspielen');
    const againBtn = h('button', { class: 'btn small', type: 'button' }, 'Von vorn');
    const lockNote = h('p', { class: 'muted', hidden: true }, 'Erst die Vorhersage beantworten, dann abspielen.');
    const timeSlider = h('input', { type: 'range', min: 0, max: 1000, step: 1, value: 0, 'aria-label': 'Erdzeit' });
    const syncPlay = () => {
      playBtn.textContent = playing ? 'Pause' : 'Abspielen';
      playBtn.disabled = againBtn.disabled = timeSlider.disabled = locked;
      lockNote.hidden = !locked;
    };
    playBtn.addEventListener('click', () => { if (locked) return; if (!playing && T >= G.tw.tEarth) T = 0; playing = !playing; syncPlay(); Sound.play('click'); });
    againBtn.addEventListener('click', () => { if (locked) return; T = 0; playing = true; syncPlay(); Sound.play('click'); });
    timeSlider.addEventListener('input', () => { if (locked) return; playing = false; syncPlay(); T = +timeSlider.value / 1000 * G.tw.tEarth; renderCounts(); });
    const ctrl = h('div', { class: 'sheet w5-ctrl' }, h('h3', {}, 'Steuerung'), h('div', { class: 'row' }, playBtn, againBtn), lockNote,
      h('label', { class: 'pixel muted', style: { fontSize: '.8rem' } }, 'Erdzeit (ziehen zum Spulen)'), timeSlider, tripNote);
    const whyBox = why('**Dopplerfaktor als Takt:** Ein Gruß pro Jahr ist ein Signal mit der Frequenz $f = 1$ pro Jahr. Entfernen sich die beiden, kommt es mit $\\frac{f}{k}$ an, nähern sie sich, mit $k·f$. Bei $0{,}8\\,c$ ist $k = 3$: einer alle 3 Jahre bzw. 3 pro Jahr.<br>**Asymmetrie:** Zweistein wechselt bei der Umkehr sofort vom langsamen in den schnellen Takt, nach der Hälfte **seiner** Reise (6 von 12 Jahren). Einstein **sieht** die Umkehr erst, wenn ihr Licht ankommt: nach $10 + 8 = 18$ von 20 Jahren.', 'Warum? (Grüße)');

    F = W5Kit.flow({
      ctx, mode: 'gruss', steps: STEPS, label: 'Frage', stars: [1, 3],
      extra: () => ({ seed }),
      msg: m => `Grüße gezählt! ${missText(m)} 20 und 12: Der Dopplereffekt bestätigt das Zwillingsparadoxon.`,
      onShow: at => { curAt = at; if (ready) applyStep(); }
    });
    const lab = labSplit([stage, legendP, counts], [ctrl, F.tally, F.el]);
    root.append(
      W5Kit.say(W5Kit.WHO.zw, 'Weißt du noch? Einstein blieb auf der Erde, ich bin mit $0{,}8\\,c$ zum Stern in 8 Lichtjahren und zurück. Jeder hat pro **eigenem** Jahr einen Geburtstagsgruß per Licht geschickt. Jetzt zählen wir nach, mit dem Dopplerfaktor.'),
      lab, whyBox);
    const S = makeCanvas(stage, .78, () => (lab.clientWidth >= 820 ? 360 : 400));

    /* ---------- Zeichnen ---------- */
    const imgs = { rocket: Sprites.canvas('rocket'), earth: Sprites.canvas('earth'), sun: Sprites.canvas('sun') };
    const sprite = (name, cx, cy, s, rot = 0) => { const im = imgs[name]; if (!im) return; const c = S.ctx; c.save(); c.translate(cx, cy); if (rot) c.rotate(rot); c.drawImage(im, -im.width * s / 2, -im.height * s / 2, im.width * s, im.height * s); c.restore(); };
    const env = (c, x, y, col) => { c.fillStyle = col; c.fillRect(x - 6, y - 4, 12, 8); c.strokeStyle = '#1a1c33'; c.lineWidth = 1; c.strokeRect(x - 6, y - 4, 12, 8); c.beginPath(); c.moveTo(x - 6, y - 4); c.lineTo(x, y + 1); c.lineTo(x + 6, y - 4); c.stroke(); };
    function draw(dt) {
      const K = W5Kit.palette();
      const tw = G.tw;
      let Tprev = T;
      if (playing) {
        T = Math.min(tw.tEarth, T + dt * tw.tEarth / 14);
        if (T >= tw.tEarth) { playing = false; syncPlay(); }
        timeSlider.value = Math.round(T / tw.tEarth * 1000);
      }
      const c = S.ctx, W = S.w, H = S.h;
      c.clearRect(0, 0, W, H);
      c.fillStyle = K.paper; c.fillRect(0, 0, W, H);
      const bandH = Math.max(86, H * .36);
      c.fillStyle = '#141a33'; W5Kit.rr(c, 8, 8, W - 16, bandH, 7); c.fill();
      for (let i = 0; i < 26; i++) { c.fillStyle = '#fff6c9'; c.fillRect(11 + (i * 67 + 13) % (W - 22), 11 + (i * 41 + 7) % (bandH - 6), 2, 2); }
      const xa = 40, xb = W - 40, ky = 8 + bandH * .5;
      const PX = x => xa + x / tw.L * (xb - xa);
      const s = W > 520 ? 3 : 2;
      sprite('earth', xa, ky, s); sprite('sun', xb, ky, s);
      const zx = D.zwPos(tw, T);
      sprite('rocket', PX(zx), ky - 2, s - .5 < 1.5 ? 1.5 : s - .5, T <= tw.half ? Math.PI / 2 : -Math.PI / 2);
      // Klang = Messung (phys): ein Ping, wenn ein Gruß ankommt, ein Doppelton bei der Umkehr. Nur beim Abspielen, nie beim Spulen.
      if (playing && T > Tprev) {
        for (const g of G.toEinstein) if (g.recvEarthTime > Tprev && g.recvEarthTime <= T) Sound.play('w5Letter', { arrive: true, pan: -.5 });
        for (const g of G.toZweistein) if (g.recvEarthTime > Tprev && g.recvEarthTime <= T) Sound.play('w5Letter', { arrive: true, pan: clamp((PX(D.zwPos(tw, g.recvEarthTime)) / W) * 1.2 - .6, -.6, .6) });
        if (!hidden('zTurn') && tw.half > Tprev && tw.half <= T) Sound.play('w5Turn', { pan: .5 });
        if (!hidden('see') && tw.seeTurn > Tprev && tw.seeTurn <= T) Sound.play('w5Turn', { pan: -.5, pitch: 1.25 });
      }
      // Grüße unterwegs (Schweif und Triebwerk sind reine Deko)
      const trail = (x, y, dir, col) => { c.fillStyle = col; for (let k = 1; k <= 3; k++) { c.globalAlpha = .5 - k * .12; c.fillRect(Math.round(x + dir * (6 + k * 5)), Math.round(y - 1), 4, 2); } c.globalAlpha = 1; };
      for (const g of G.toZweistein) if (T >= g.sent && T < g.recvEarthTime) { env(c, PX(T - g.sent), ky - 22, '#ffd34d'); trail(PX(T - g.sent), ky - 22, -1, '#ffd34d'); }
      for (const g of G.toEinstein) if (T >= g.sentEarthTime && T < g.recvEarthTime) { env(c, PX(g.x - (T - g.sentEarthTime)), ky + 22, '#a8e6ff'); trail(PX(g.x - (T - g.sentEarthTime)), ky + 22, 1, '#a8e6ff'); }
      if (playing) { const fx = PX(zx), dirR = T <= tw.half ? -1 : 1; c.fillStyle = '#ff9d3b'; c.fillRect(Math.round(fx + dirR * (s * 7)), Math.round(ky - 3), 4, 4); c.fillStyle = '#ffe28a'; c.fillRect(Math.round(fx + dirR * (s * 7 + 4)), Math.round(ky - 2), 2, 2); }

      W5Kit.label(c, 'Erde', xa, 8 + bandH - 8, { font: '12px "Patrick Hand", cursive', color: '#c3d0ff', align: 'center', bg: '#141a33' });
      W5Kit.label(c, `Stern · ${fmt(tw.L, 0)} Lj`, xb, 8 + bandH - 8, { font: '12px "Patrick Hand", cursive', color: '#c3d0ff', align: 'right', bg: '#141a33' });
      W5Kit.label(c, `v = ${trip.bt}·c   k = ${hidden('k') ? '?' : fmt(trip.k, 1)}`, 16, 24, { font: '600 13px "STIX Two Text", serif', color: '#ff9d97', bg: '#141a33' });
      // Zeitleisten: eigene Zeit, gleicher Maßstab (Jahre)
      const t0 = 92, t1 = W - 18, Y1 = 8 + bandH + (H - bandH) * .32, Y2 = 8 + bandH + (H - bandH) * .74;
      const TX = t => t0 + t / tw.tEarth * (t1 - t0);
      const line = (y, len, col, name, sub) => {
        c.strokeStyle = K.pencil; c.lineWidth = 2; c.beginPath(); c.moveTo(t0, y); c.lineTo(TX(len), y); c.stroke();
        W5Kit.label(c, name, 8, y - 2, { font: '600 13px "Pixelify Sans", monospace', color: col });
        W5Kit.label(c, sub, 8, y + 13, { font: '11px "Patrick Hand", cursive', color: K.pencil });
        c.font = '11px "STIX Two Text", serif'; c.fillStyle = K.pencil; c.textAlign = 'center';
        const step = tw.tEarth > 25 ? 5 : 2;
        for (let t = 0; t <= len + 1e-9; t += step) { c.beginPath(); c.moveTo(TX(t), y + 3); c.lineTo(TX(t), y + 8); c.stroke(); c.fillText(fmt(t, 0), TX(t), y + 20); }
        c.textAlign = 'left';
      };
      line(Y1, tw.tEarth, K.ink, 'Einstein', 'Erdzeit');
      line(Y2, tw.tau, K.red, 'Zweistein', 'Bordzeit');
      // Empfangsmarken (blass: kommt noch)
      const mark = (x, y, got, col) => { c.fillStyle = col; c.globalAlpha = got ? 1 : .28; c.fillRect(x - 1.5, y - 14, 3, 11); c.globalAlpha = 1; };
      if (!hidden('eMarks')) for (const g of G.toEinstein) mark(TX(g.recvEarthTime), Y1, T >= g.recvEarthTime - 1e-9, K.ink);
      if (!hidden('zMarks')) for (const g of G.toZweistein) mark(TX(g.recvTau), Y2, T >= g.recvEarthTime - 1e-9, K.red);
      // Sehen der Umkehr (Einstein) und Umkehr auf Zweisteins Uhr
      c.strokeStyle = K.accent; c.lineWidth = 1.5;
      if (!hidden('see')) {
        c.setLineDash([4, 4]); c.beginPath(); c.moveTo(TX(tw.seeTurn), Y1 - 22); c.lineTo(TX(tw.seeTurn), Y1 + 4); c.stroke(); c.setLineDash([]);
        W5Kit.label(c, `sieht Umkehr: ${fmt(tw.seeTurn, 0)} J`, Math.min(TX(tw.seeTurn), W - 70), Y1 - 26, { font: '12px "STIX Two Text", serif', color: K.accent, align: 'center', bg: K.paper });
      }
      if (!hidden('zTurn')) {
        c.setLineDash([4, 4]); c.beginPath(); c.moveTo(TX(tw.tau / 2), Y2 - 22); c.lineTo(TX(tw.tau / 2), Y2 + 4); c.stroke(); c.setLineDash([]);
        W5Kit.label(c, `Umkehr: ${fmt(tw.tau / 2, 0)} J`, TX(tw.tau / 2), Y2 - 26, { font: '12px "STIX Two Text", serif', color: K.accent, align: 'center', bg: K.paper });
      }
      // Cursor
      c.fillStyle = K.ink; c.beginPath(); c.arc(TX(T), Y1, 5.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = K.red; c.beginPath(); c.arc(TX(T / tw.gamma), Y2, 5.5, 0, Math.PI * 2); c.fill();
      if (uiTick(dt)) renderCounts();
    }
    let acc = 1;
    const uiTick = dt => { acc += dt; if (acc >= .15) { acc = 0; return true; } return false; };
    function renderCounts() {
      const tw = G.tw, e = G.receivedByEinstein(T), z = G.receivedByZweistein(T);
      const zOut = G.receivedByZweistein(Math.min(T, tw.half));
      const eBefore = G.receivedByEinstein(Math.min(T, tw.seeTurn));
      const box = (title, val, sub, red) => `<div class="w5-val${red ? ' red' : ''}"><span class="pixel">${title}</span><div class="big-num">${val}</div><small>${sub}</small></div>`;
      const qE = hidden('eCount'), qZ = hidden('zCount');
      const prevC = [...counts.querySelectorAll('.big-num')].map(e => e.textContent), keepC = performance.now() < (counts._hold || 0);
      if (!keepC) counts.innerHTML =
        box('Einstein hat erhalten', qE ? '?' : `${e} von ${G.toEinstein.length}`, qE ? `erst rechnen · Erdzeit ${fmt(T, 1)} J` : `vor dem Sehen der Umkehr ${eBefore}, danach ${e - eBefore} · Erdzeit ${fmt(T, 1)} J`) +
        box('Zweistein hat erhalten', qZ ? '?' : `${z} von ${G.toZweistein.length}`, qZ ? `erst rechnen · Bordzeit ${fmt(T / tw.gamma, 1)} J` : `Hinflug ${zOut}, Rückflug ${z - zOut} · Bordzeit ${fmt(T / tw.gamma, 1)} J`, true);
      if (!keepC) W5Kit.reveal(counts, prevC);
      const kTxt = hidden('k') ? '' : `, $k = ${fmt(trip.k, 1)}$`;
      const totals = qE || qZ ? '' : ` Erde ${fmt(tw.tEarth, 0)} J, Zweistein ${fmt(tw.tau, 0)} J.`;
      tripNote.innerHTML = rich(`Reise: Stern in ${fmt(tw.L, 0)} Lj, $v = ${trip.bt}·c$${kTxt}.${totals}`);
      const values = { Reise: `Stern in ${fmt(tw.L, 0)} Lichtjahren, v = ${trip.bt}·c`, Erdzeit: fmt(T, 1) + ' Jahre' };
      if (!hidden('k')) values.Dopplerfaktor = 'k = ' + fmt(trip.k, 1);
      if (!qE) values['Grüße bei Einstein angekommen'] = `${e} von ${G.toEinstein.length}`;
      if (!qZ) values['Grüße bei Zweistein angekommen'] = `${z} von ${G.toZweistein.length}`;
      ctx.setHelp({ task: 'Zwillinge: Einstein bleibt auf der Erde, Zweistein fliegt zu einem Stern und sofort zurück. Jeder schickt pro eigenem Jahr einen Geburtstagsgruß per Licht (c = 1 Lichtjahr pro Jahr).', values });
    }
    const setTrip = t => { if (trip === t) return; trip = t; G = D.greetings(t); T = 0; playing = false; timeSlider.value = 0; syncPlay(); };
    function applyStep() {
      const St = STEPS[curAt];
      if (!St) return;
      setTrip(St.trip === 'transfer' ? TR : MAIN);
      // Verborgen bleibt alles, wonach eine noch offene Frage dieser Reise fragt, auch eine spätere.
      // Eine beantwortete Vorhersage gibt ihren Teil frei: Den soll man jetzt im Film beobachten.
      const keys = new Set();
      STEPS.forEach((s, j) => { if (j >= curAt && s.trip === St.trip && F.open(j)) (s.hide || []).forEach(k => keys.add(k)); });
      // Frei wird nur, was die Vorhersage selbst betrifft (St.free). Die Marken und Zähler bei Zweistein bleiben weg,
      // bis die Zählfragen 3 und 4 beantwortet sind: Es sind ihre Antworten.
      if (St.lockPlay && !F.open(curAt)) (St.free || []).forEach(k => keys.delete(k));
      hide = [...keys];
      // Abspielen erst nach der Vorhersage: gesperrt, solange sie offen ist oder noch kommt
      const pred = STEPS.findIndex((s, j) => j >= curAt && s.trip === St.trip && s.lockPlay && F.open(j));
      locked = pred === curAt || (pred > curAt && !St.lockPlay);
      lockNote.textContent = pred === curAt + 1 ? 'Abspielen geht nach deiner Vorhersage in der nächsten Frage.' : 'Erst die Vorhersage beantworten, dann abspielen.';
      if (locked) { playing = false; T = 0; timeSlider.value = 0; }
      whyBox.hidden = !(F.readOnly || F.n >= 8);
      syncPlay(); renderCounts();
    }

    const stopLoop = loop(draw);
    ready = true;
    applyStep();
    return () => { stopLoop(); S.dispose(); };
  });
})();
