'use strict';
/* =====================================================================
   Welt 2 · Modus 7: Zuglänge messen
   Idee 1 der Mitschrift: Bahnhof mit Kette synchronisierter Uhren und Männchen.
   Idee 2 (Spritzpistolen im Zug) als Erklärung.
   Gemessen wird gleichzeitig im Bahnhofssystem. Im Zug sind die
   Markierungen nicht gleichzeitig – Rätsel für Welt 3.
   ===================================================================== */
(() => {
  const C = KKRel.C;

  registerMode('w2', 'train', (root, ctx) => {
    let beta = .8, L0 = 200, view = 'station', marked = false, riddleDone = false, mistakes = 0, frozen = false, phase = .5;
    const saved = Store.data.parts['w2/train'] || {};
    // Zwischenstand (auch bei einer Wiederholung). Ein gelöstes Rätsel ist kein Zwischenstand (alte Spielstände).
    const hasSaved = Number.isFinite(saved.beta) && !saved.riddleDone;
    if (hasSaved) { beta = clamp(saved.beta, .1, .9); L0 = clamp(saved.L0 || L0, 100, 300); marked = !!saved.marked; mistakes = saved.mistakes || 0; view = saved.view === 'train' ? 'train' : 'station'; }
    // Nach dem Abschluss ohne Zwischenstand: Rätsel gelöst zum Nachlesen, dabei wird nichts gespeichert.
    // „Nochmal von vorne“ startet eine echte Wiederholung.
    const review = !hasSaved && ctx.done();
    if (review) { marked = true; riddleDone = true; }
    let ended = false; // nach dem Abschluss nichts mehr speichern
    frozen = marked;

    const g = () => KKRel.gammaBeta(beta);
    const L = () => L0 / g();
    const dtTrain = () => (beta * L0) / C; // Sekunden; v·L0/c²

    const stageWrap = h('div', { class: 'train-wrap' });
    const resultBox = h('div', { class: 'stack-s' });
    const riddleBox = h('div', { class: 'stack-s' });
    const controls = h('div', { class: 'sheet stack-s' });
    const viewSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Sicht' });

    [['station', 'Sicht Bahnhof'], ['train', 'Sicht Zug']].forEach(([k, l]) => {
      const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(view === k) }, l);
      b.addEventListener('click', () => { view = k; $$('.chip', viewSeg).forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); persist(); drawNow(); Sound.play('click'); });
      viewSeg.append(b);
    });

    const sv = slider({ id: 'train-v', label: 'Zuggeschwindigkeit $v$', min: .1, max: .9, step: .05, value: beta, show: b => `${fmt(b, 2)} c`, oninput: b => { beta = b; resetMark(); drawNow(); updateValues(); } });
    const sl = slider({ id: 'train-l', label: 'Eigenlänge $L_0$', min: 100, max: 300, step: 10, value: L0, show: x => fmt(x, 0) + ' m', oninput: x => { L0 = x; resetMark(); drawNow(); updateValues(); } });
    const fire = h('button', { class: 'btn primary', type: 'button' }, 'Gleichzeitig markieren');
    fire.addEventListener('click', markNow);
    const again = h('button', { class: 'btn small', type: 'button' }, 'Zurücksetzen');
    again.addEventListener('click', () => { resetMark(); drawNow(); updateValues(); Sound.play('click'); });
    controls.append(h('h3', {}, 'Einstellungen'), sv, sl, h('div', { class: 'row' }, fire, again), viewSeg,
      h('p', { class: 'muted', html: rich('**Idee 1 aus der Mitschrift:** Am Bahnhof steht eine Kette synchronisierter Uhren. Die Männchen am Zuganfang und am Zugende heben **gleichzeitig** (Bahnhofszeit) die Hand und markieren die Stelle. Erst dann lässt sich die bewegte Länge messen.') }),
      h('p', { class: 'muted', html: rich('Kontrollfrage: **Für wen sind die beiden Marken gleichzeitig?**') }));

    root.append(
      profSays('Anfang und Ende eines bewegten Zuges müssen **gleichzeitig** markiert werden. Am Bahnhof stehen deshalb viele Uhren, die synchron gehen, und daneben Männchen (Idee 1 der Mitschrift). Drück auf „Gleichzeitig markieren“ und schau, was der Zug davon hält.', { scale: 2 }),
      // Laptop: Bahnhof mit dem Messergebnis links, rechts die Einstellungen und darunter das Rätsel
      w2Lab([stageWrap, resultBox], [controls, riddleBox], [stageWrap, resultBox, controls, riddleBox]),
      why('**Wie misst man eine bewegte Länge?** Man braucht zwei Markierungen **zur selben Zeit** im eigenen System: vorne und hinten. Am Bahnhof geht das mit einer Kette synchronisierter Uhren. Die Strecke zwischen den beiden Markierungen ist die gemessene Zuglänge $L$.<br>**Warum ist das schwierig?** „Gleichzeitig“ ist relativ. Die beiden Markierungen sind im Bahnhofssystem gleichzeitig, im Zugsystem aber um $Δt_{Zug} = \\frac{v·L_0}{c^2}$ versetzt. Darum misst der Zug eine andere Länge – und beide Messungen sind richtig.', 'Warum gleichzeitig?'),
      why('**Idee 2 aus der Mitschrift:** Zwei Mitreisende sitzen vorne und hinten im Zug und schießen mit Spritzpistolen Farbe auf den Bahnsteig – gleichzeitig in **Zugzeit**. Am Bahnhof misst man danach den Abstand der Farbflecken. Problem: Für den Bahnhof sind die beiden Schüsse **nicht** gleichzeitig. Der Schuss am Zuganfang kommt zu spät, der am Zugende zu früh. Die Flecken liegen darum $γ·L_0$ auseinander – das ist nicht die Zuglänge im Bahnhofssystem. Wieder steckt die Relativität der Gleichzeitigkeit dahinter (Welt 3).', 'Idee 2: Spritzpistolen im Zug')
    );

    /* ---------- Canvas ---------- */
    const S = makeCanvas(stageWrap, .56, 440);
    const pal = w2Palette();
    let cols = pal();

    function drawTrain(x, y, w, h, ghost = false) {
      const c = S.ctx;
      c.save();
      c.globalAlpha = ghost ? .28 : 1;
      c.fillStyle = ghost ? 'transparent' : cols.sheet;
      c.strokeStyle = ghost ? cols.pencil : cols.text;
      c.lineWidth = ghost ? 2 : 3;
      c.beginPath();
      if (c.roundRect) c.roundRect(x, y, w, h, 8); else c.rect(x, y, w, h);
      if (!ghost) c.fill();
      c.stroke();
      if (!ghost) {
        c.fillStyle = cols.water;
        const n = Math.max(1, Math.floor(w / 46));
        for (let i = 0; i < n; i++) {
          const ww = Math.max(12, w / n - 10);
          c.fillRect(x + 8 + i * (w - 16) / n, y + 8, Math.min(ww, (w - 16) / n - 6), h * .3);
        }
        c.fillStyle = cols.pencil;
        for (let i = 0; i < Math.max(2, Math.floor(w / 38)); i++) {
          const wx = x + 16 + i * (w - 30) / Math.max(1, Math.floor(w / 38) - 1 || 1);
          c.beginPath(); c.arc(wx, y + h + 2, 7, 0, Math.PI * 2); c.fill();
        }
      }
      c.restore();
    }

    /** Fahrtrichtungspfeil „v →“ (der Zug fährt relativ zum Bahnhof nach rechts) */
    function drawVArrow(x, y, label) {
      const c = S.ctx, len = 30;
      c.save();
      c.strokeStyle = cols.red; c.fillStyle = cols.red; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + len, y); c.stroke();
      c.beginPath(); c.moveTo(x + len + 2, y); c.lineTo(x + len - 7, y - 5); c.lineTo(x + len - 7, y + 5); c.closePath(); c.fill();
      c.font = 'italic 600 15px "STIX Two Text", serif';
      c.fillText(label, x + 8, y - 7);
      c.restore();
    }

    function drawClockMan(cx, cy, raised, flash) {
      const c = S.ctx;
      c.strokeStyle = flash ? cols.red : cols.text;
      c.fillStyle = flash ? cols.red : cols.ink;
      c.lineWidth = 2;
      // Uhr
      c.beginPath(); c.arc(cx, cy, 10, 0, Math.PI * 2);
      c.fillStyle = cols.sheet; c.fill(); c.strokeStyle = flash ? cols.red : cols.text; c.stroke();
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy - 6); c.stroke();
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 4, cy + 2); c.stroke();
      // Männchen
      const by = cy + 30;
      c.fillStyle = flash ? cols.red : cols.ink;
      c.beginPath(); c.arc(cx, cy + 14, 4, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(cx, cy + 17); c.lineTo(cx, by); c.stroke();
      c.beginPath(); c.moveTo(cx, by); c.lineTo(cx - 5, by + 8); c.moveTo(cx, by); c.lineTo(cx + 5, by + 8); c.stroke();
      if (raised) {
        c.beginPath(); c.moveTo(cx, cy + 20); c.lineTo(cx + 9, cy + 10); c.stroke();
        c.fillStyle = cols.red;
        c.beginPath(); c.arc(cx + 10, cy + 9, 3, 0, Math.PI * 2); c.fill();
      }
    }

    function drawStation(W, H) {
      const c = S.ctx, x = S.ctx;
      c.fillStyle = cols.paper; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(90,140,210,.08)'; c.fillRect(0, 0, W, H);
      const ground = H - 74;
      // Bahnsteig + Lineal
      c.strokeStyle = cols.text; c.lineWidth = 3;
      c.beginPath(); c.moveTo(10, ground); c.lineTo(W - 10, ground); c.stroke();
      const scale = (W - 80) / 320; // px pro Meter (max 300 m)
      c.strokeStyle = cols.grid; c.lineWidth = 1.5;
      for (let m = 0; m <= 300; m += 50) {
        const xx = 20 + m * scale;
        c.beginPath(); c.moveTo(xx, ground - 4); c.lineTo(xx, ground + 8); c.stroke();
        c.fillStyle = cols.pencil; c.font = '11px "Pixelify Sans", monospace';
        c.fillText(m + ' m', xx - 8, ground + 22);
      }
      const trainW = Math.max(44, L() * scale);
      const trainH = 54;
      if (!frozen) {
        phase += .0;
      }
      const total = W + trainW;
      const tx = frozen ? (W - trainW) / 2 : -trainW + (phase % 1.2) * total;
      const ty = ground - trainH - 12;
      // Geisterzug L0
      if (trainW < (W - 80) * .95) {
        const ghostW = L0 * scale;
        const gx = (W - ghostW) / 2;
        drawTrain(gx, ty - 2, ghostW, trainH, true);
        c.fillStyle = cols.pencil; c.font = '11px "Pixelify Sans", monospace';
        c.fillText('L₀', gx + 6, ty + trainH - 7);
      }
      drawTrain(tx, ty, trainW, trainH);
      // Bewegungslinien hinter dem fahrenden Zug ab β ≥ 0,6 (Deko, nur Lesen von beta und tx)
      if (!frozen && beta >= .6 && (typeof Fx === 'undefined' || Fx.on())) {
        const nL = 3 + Math.round((beta - .6) * 10), off = (Math.floor(Date.now() / 80) % 3) * 5;
        c.strokeStyle = cols.pencil; c.lineWidth = 2; c.globalAlpha = .5;
        for (let i = 0; i < nL; i++) {
          const ly = Math.round(ty + 6 + (trainH - 12) * (i + .5) / nL), len = 14 + (i % 3) * 10;
          c.beginPath(); c.moveTo(Math.round(tx - 6 - off - (i % 2) * 8), ly); c.lineTo(Math.round(tx - 6 - off - len - (i % 2) * 8), ly); c.stroke();
        }
        c.globalAlpha = 1;
      }
      drawVArrow(tx + trainW + 6, ty + trainH / 2, 'v');
      // Uhr-Männchen-Kette
      const n = 6;
      const clockY = Math.max(84, ground - 120);
      for (let i = 0; i < n; i++) {
        const cx = 30 + (i + .5) * (W - 60) / n;
        drawClockMan(cx, clockY, marked, marked);
      }
      // Markierungen
      if (marked) {
        c.strokeStyle = cols.red; c.lineWidth = 3;
        [tx, tx + trainW].forEach(mx => {
          c.beginPath(); c.moveTo(mx, ty - 8); c.lineTo(mx, ground + 2); c.stroke();
        });
        c.fillStyle = cols.red;
        c.font = '600 14px "Pixelify Sans", monospace';
        // Über den Männchen nur auf einer hohen Bühne, sonst (Handy) unter dem Lineal
        const above = clockY - 26 >= 58 && clockY - 26 <= ty - 6;
        const labelY = above ? clockY - 26 : ground + 40;
        // Der Zug fährt nach rechts: vorne = rechtes Ende. Je Marke ein Wort; ist der Zug zu kurz, stehen die Wörter außen.
        const roomy = trainW >= (c.measureText('hinten').width + c.measureText('vorne').width) / 2 + 10;
        c.textAlign = roomy ? 'center' : 'right'; c.fillText('hinten', roomy ? tx : tx + 6, labelY);
        c.textAlign = roomy ? 'center' : 'left'; c.fillText('vorne', roomy ? tx + trainW : tx + trainW - 6, labelY);
        c.textAlign = 'left';
        c.fillStyle = 'rgba(207,36,48,.8)';
        c.beginPath(); c.arc(tx, ty + 14, 5, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(tx + trainW, ty + 14, 5, 0, Math.PI * 2); c.fill();
      }
      // Beschriftung
      c.fillStyle = cols.ink; c.font = '600 13px "Pixelify Sans", monospace';
      c.fillText(marked ? `gemessen: L = ${fmt(L(), 1)} m` : 'Bahnhof: alle Uhren gleichzeitig', 14, 22);
      c.fillStyle = cols.pencil; c.font = '12px "Patrick Hand", cursive';
      c.fillText(`Zug: L₀ = ${fmt(L0, 0)} m · v = ${fmt(beta, 2)} c · γ = ${fmt(g(), 2)}`, 14, 40);
      c.fillText('Skizze, nicht maßstäblich', W - 148, H - 10);
    }

    function drawTrainView(W, H) {
      const c = S.ctx;
      c.fillStyle = cols.paper; c.fillRect(0, 0, W, H);
      // Kleine Bühne (Handy): flacherer Zug, die Uhren direkt darunter – sonst überdecken sich Texte, Zug und Uhren
      const small = H < 260;
      const th = small ? 40 : 58, r = small ? 9 : 11;
      const trainW = Math.min(W - 90, Math.max(120, L() * (W - 90) / 300));
      const tx = (W - trainW) / 2, ty = small ? 82 : H * .42;
      const cy = small ? ty + th + 21 : H - 62;
      drawTrain(tx, ty, trainW, th);
      c.fillStyle = cols.ink; c.font = '600 13px "Pixelify Sans", monospace';
      c.fillText('Sicht Zug: Der Bahnhof fliegt vorbei', 14, small ? 18 : 22);
      c.fillStyle = cols.red; c.font = `600 ${small ? 13 : 14}px "Pixelify Sans", monospace`;
      c.fillText(`Versatz: Δt (Zug) = v·L₀/c² ≈ ${fmt(dtTrain() * 1e9, 0)} ns`, 14, small ? 35 : 40);
      // Zwei Markierungen mit unterschiedlichen Zeiten
      c.strokeStyle = cols.red; c.lineWidth = 3;
      c.beginPath(); c.moveTo(tx, ty - 10); c.lineTo(tx, ty + th + 12); c.stroke();
      c.beginPath(); c.moveTo(tx + trainW, ty - 10); c.lineTo(tx + trainW, ty + th + 12); c.stroke();
      c.font = '600 13px "Pixelify Sans", monospace';
      // Zug fährt relativ zum Bahnhof nach rechts: vorne = rechtes Ende, dort früher markiert
      c.fillText('hinten: t′ = ' + fmt(dtTrain() * 1e9, 0) + ' ns', tx, ty - 26);
      c.textAlign = 'right';
      c.fillText('vorne: t′ = 0', tx + trainW, ty - 10);
      c.textAlign = 'left';
      drawVArrow(Math.min(W - 46, tx + trainW + 6), ty + th / 2, 'v');
      // Bahnhofsuhren mit Zeitunterschied
      const n = 5;
      for (let i = 0; i < n; i++) {
        const cx = 40 + i * (W - 80) / (n - 1);
        c.strokeStyle = cols.text; c.lineWidth = 2;
        c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
        const ang = -Math.PI / 2 + (i / (n - 1)) * Math.PI * .8;
        c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + (r - 4) * Math.cos(ang), cy + (r - 4) * Math.sin(ang)); c.stroke();
      }
      c.fillStyle = cols.pencil; c.font = '12px "Patrick Hand", cursive';
      c.fillText('Die Bahnhofsuhren sind im Zug nicht mehr synchron.', 14, small ? Math.min(H - 5, cy + r + 18) : H - 16);
    }

    function drawNow() {
      const W = S.w, H = S.h;
      cols = pal(); // neu, sobald hell/dunkel wechselt
      if (view === 'station') drawStation(W, H); else drawTrainView(W, H);
      updateValues();
    }

    function updateValues() {
      const d = dtTrain();
      ctx.setHelp({ values: { 'L₀': fmt(L0, 0) + ' m', 'v/c': fmt(beta, 2), γ: fmt(g(), 3), 'L = L₀/γ': fmt(L(), 1) + ' m', 'Δt_Zug = v·L₀/c²': fmt(d * 1e9, 0) + ' ns', Sicht: view === 'station' ? 'Bahnhof' : 'Zug' } });
    }

    function resetMark() {
      marked = false; frozen = false; phase = .5;
      if (!review && !ended) riddleDone = false; // Nachlesen bzw. abgeschlossen: das Rätsel bleibt gelöst
      resultBox.innerHTML = ''; riddleBox.innerHTML = '';
      persist();
    }

    function markNote() {
      const d = dtTrain();
      const msg = rich(`Im Bahnhof: Die beiden Männchen markieren zur selben Zeit. Die Strecke zwischen den Marken ist $L = ${fmt(L(), 1)}\\,\\text{m}$ – kürzer als die Eigenlänge $L_0 = ${fmt(L0, 0)}\\,\\text{m}$ (Faktor $γ = ${fmt(g(), 2)}$).<br>Im Zug sind die beiden Markierungen **nicht gleichzeitig**: $Δt_{Zug} = \\frac{v·L_0}{c^2} ≈ ${fmt(d * 1e9, 0)}\\,\\text{ns}$ versetzt.`);
      return h('div', { class: 'note result-note', html: `<span class="pixel ink">Gleichzeitig markiert</span><br>${msg}` });
    }

    function markNow() {
      if (marked) return;
      marked = true; frozen = true;
      // Beide Männchen markieren im selben Moment: zwei Stempel links und rechts im Stereobild plus Farbspritzer (Deko)
      Sound.play('stamp', { pan: -.55 }); Sound.play('stamp', { pan: .55, when: .03, pitch: 1.12 });
      if (typeof Particles !== 'undefined') {
        const r = S.cv.getBoundingClientRect(), tw = Math.max(44, L() * (S.w - 80) / 320), tx0 = (S.w - tw) / 2, gy = S.h - 74 - 50;
        for (const mx of [tx0, tx0 + tw]) Particles.burst(r.left + mx, r.top + gy, 'confetti', 8, { color: cols.red, speed: .5, dir: -Math.PI / 2, spread: 1 });
      }
      persist();
      const d = dtTrain();
      ctx.setHelp({ task: `Zuglänge messen: Ein Zug mit Eigenlänge L0 = ${fmt(L0, 0)} m fährt mit v = ${fmt(beta, 2)}c an einem Bahnhof vorbei. Zuganfang und Zugende wurden gleichzeitig nach Bahnhofszeit markiert, der Abstand der Marken ist L = ${fmt(L(), 1)} m. Im Zug sind die Markierungen um ${fmt(d * 1e9, 0)} ns versetzt.`, answer: '', feedback: '' });
      resultBox.innerHTML = '';
      resultBox.append(markNote());
      showRiddle();
      updateValues();
      drawNow();
      riddleBox.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
    }

    /* Für „Frag Claude“: die ganze Situation mit den eingestellten Werten (ohne Spielangaben) */
    const riddleTask = () => `Ein Zug mit der Eigenlänge L0 = ${fmt(L0, 0)} m fährt mit v = ${fmt(beta, 2)}c (γ ≈ ${fmt(g(), 3)}) an einem Bahnhof vorbei. Am Bahnsteig steht eine Kette synchronisierter Uhren mit Männchen. Die beiden Männchen beim Zuganfang und beim Zugende markieren die Stelle genau gleichzeitig nach Bahnhofszeit; der Abstand der Marken ist die im Bahnhof gemessene Zuglänge L = L0/γ ≈ ${fmt(L(), 1)} m. Im Zugsystem finden die beiden Markierungen aber nicht gleichzeitig statt (Versatz v·L0/c² ≈ ${fmt(dtTrain() * 1e9, 0)} ns). Warum sind die beiden Markierungen im Zugsystem nicht gleichzeitig?`;
    function showRiddle() {
      riddleBox.innerHTML = '';
      const card = mcq({
        q: 'Im Bahnhof wurden Zuganfang und Zugende **gleichzeitig** markiert. Warum sind die beiden Markierungen im Zugsystem **nicht** gleichzeitig?',
        label: 'Das Rätsel', task: riddleTask(), done: riddleDone,
        opts: [
          { t: 'Weil Gleichzeitigkeit relativ ist: Was an verschiedenen Orten längs der Fahrtrichtung im Bahnhof gleichzeitig ist, ist es im Zug nicht.', ok: true, why: 'Richtig. Die beiden Markierungen liegen im Bahnhof bei derselben Zeit $t$. Im Zugsystem ist die vordere Markierung um $Δt_{Zug} = v·L_0/c^2$ früher. Das ist die **Relativität der Gleichzeitigkeit** – Stoff von Welt 3.' },
          { t: 'Weil die Männchen zu langsam reagieren: Bis das Startsignal beim hinteren Männchen ankommt, ist der Zug schon ein Stück weitergefahren.', why: 'Die Männchen brauchen kein Signal: Jedes schaut auf seine eigene, synchronisierte Bahnhofsuhr und handelt genau zur selben Bahnhofszeit. Eine Signal-Laufzeit spielt keine Rolle – entscheidend ist, **wann** die Ereignisse in welchem System stattfinden.' },
          { t: 'Weil der Zug im Bahnhofssystem verkürzt ist und diese Verkürzung die Zeitpunkte der beiden Markierungen verschiebt.', why: 'Die Verkürzung erklärt nicht, warum die Markierungen im Zug nicht gleichzeitig sind. Das liegt daran, dass Gleichzeitigkeit vom Bezugssystem abhängt. Verkürzung und Zeitdilatation sind gleichwertige Folgen der Postulate.' },
          { t: 'Weil das Licht im fahrenden Zug langsamer ist als am Bahnsteig und die Nachricht deshalb später ankommt.', why: 'Nein: $c$ ist in beiden Systemen gleich. Die Zeitordnung der Ereignisse ändert sich, nicht die Lichtgeschwindigkeit.' }
        ],
        hint: 'Im Bahnhof haben alle Uhren dieselbe Zeit. Im Zug nicht.',
        onDone: () => {
          riddleDone = true; ended = true;
          ctx.finish(starsFrom(mistakes, 0, 1), `Zuglänge gemessen! ${mistakes ? `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'}.` : 'Das Rätsel auf Anhieb geknackt.'} Die Auflösung der Gleichzeitigkeit kommt in Welt 3.`);
          Progress.clearPart('w2', 'train');
          riddleBox.append(solvedNote());
        }
      });
      // Fehlversuche zählen sofort (auch nach dem Neuladen), nicht erst beim Lösen
      if (!riddleDone) liveMiss(card, d => { mistakes += d; persist(); });
      riddleBox.append(card);
      Help.touch(card); // die Frage am Schirm, auch wenn oben noch die Regler zu sehen sind
      if (riddleDone) riddleBox.append(solvedNote());
    }
    function solvedNote() {
      return h('div', { class: 'note stack-s' },
        h('div', { html: rich('**Rätsel gelöst:** Gleichzeitigkeit ist relativ. Die beiden Markierungen sind im Bahnhof gleichzeitig, im Zug nicht. Wie das genau zusammenhängt, rechnet **Welt 3** an einem Zug mit $L_0 = 100\\,\\text{m}$ bei $v = 0{,}6\\,c$ vor: Der Bahnhof misst $L = 80\\,\\text{m}$, im Zugsystem liegen die beiden Marken am Bahnsteig sogar nur $64\\,\\text{m}$ auseinander. Spritzen die Mitreisenden an den Zugenden gleichzeitig nach Zugzeit (Idee 2), liegen die Farbflecken am Bahnsteig $125\\,\\text{m}$ auseinander.') }),
        h('div', { class: 'row' },
          h('button', { class: 'btn small', type: 'button', onclick: () => Router.go('w3-length') }, 'Zur Auflösung in Welt 3'),
          h('button', { class: 'btn small ghost', type: 'button', onclick: replay }, 'Nochmal von vorne')));
    }
    /** Echte Wiederholung: frischer Zwischenstand, Modus neu aufbauen */
    function replay() {
      Sound.play('click');
      Store.data.parts['w2/train'] = { beta: .8, L0: 200, marked: false, riddleDone: false, mistakes: 0, view: 'station' };
      Store.save();
      Router.render();
    }

    function persist() {
      if (review || ended) return; // Nachlesen bzw. nach dem Abschluss: nichts mehr speichern
      Store.data.parts['w2/train'] = { beta, L0, marked, riddleDone, mistakes, view };
      Store.save();
    }

    const stopLoop = loop(dt => {
      if (!frozen && !marked) phase += dt / 7;
      drawNow();
    });
    ctx.setHelp({ task: 'Wie misst man die Länge eines vorbeifahrenden Zuges? Ein Zug mit Eigenlänge L0 fährt mit v an einem Bahnhof vorbei; am Bahnsteig markieren Männchen mit synchronisierten Uhren Zuganfang und Zugende gleichzeitig nach Bahnhofszeit.', answer: '', feedback: '' });
    drawNow();
    if (marked) { resultBox.innerHTML = ''; resultBox.append(markNote()); showRiddle(); }
    return () => { stopLoop(); S.dispose(); };
  });
})();
