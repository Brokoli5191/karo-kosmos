'use strict';
/* =====================================================================
   Welt 5 · Modus 2: Wellenfronten-Labor
   Teil A „Wellenfronten“: Sirene in ruhender Luft, Wellenberg k startet bei
   t_k = k·T am Ort der Sirene und ist ein Kreis mit Radius c·(t − t_k).
   Zwei Ohren zählen die ankommenden Wellenberge (exakte Ankunftszeiten),
   daraus die gemessene Frequenz. Umschalter: Quelle bewegt sich /
   Beobachter bewegt sich / Quelle ziehen. Zeitlupe 1 : 100.
   Teil B „Vorbeifahrt“: Rettung mit 440 Hz, Ohr im Abstand d von der Straße,
   Tonhöhen- und Lautstärke-Schreiber in Echtzeit (Sendezeit exakt gelöst).
   Layout (labSplit): Handy untereinander, Laptop Simulation links, Steuerung
   und Aufträge rechts. Solange eine Rechenfrage offen ist, zeigt das Labor
   den gesuchten Wert nicht an („?“); Vorhersagen kommen vor dem Abspielen.
   ===================================================================== */
(() => {
  const D = KKDop, C = D.C_SOUND;
  const F = 343;            // Hz, damit λ = 1 m in ruhender Luft
  const SLOW = .01;         // Zeitlupe: 1 s Animation = 10 ms Physik
  const AX = 5.2, X0 = -4, X1 = 3.6, BX0 = -1.2;
  const GAP = 1.2; // Abstand, den Sirene und Ohr B beim Start voneinander haben (= X0 + AX = −BX0)
  const F_PASS = 440, T0_PASS = -4, T1_PASS = 4.6;
  const VMAX = 300;
  const MODES = [['quelle', 'Quelle bewegt sich'], ['beob', 'Beobachter bewegt sich'], ['ziehen', 'Quelle ziehen']];
  const valBox = (title, val, sub, red = false) => `<div class="w5-val${red ? ' red' : ''}"><span class="pixel">${title}</span><div class="big-num">${val}</div><small>${sub}</small></div>`;
  const fq = x => (Number.isFinite(x) ? fmtSig(x, 4) + ' Hz' : '–');
  const vShow = x => `${fmt(x, 1)} m/s = ${fmt(x / C, 3)}·c`;
  const vbShow = x => `${fmt(x, 1)} m/s = ${fmt(x * 3.6, 0)} km/h`;
  const SITUATION_A = 'Eine Sirene mit f = 343 Hz in ruhender Luft (Schallgeschwindigkeit c = 343 m/s, also λ = 1 m). Ohr A steht rechts, Ohr B links.';

  /* ---------- Aufträge (eine Frage pro Screen) ----------
     tab = Teil des Labors, hide = Werte, die das Labor verbirgt, solange die Frage offen ist, und schon bei den
     Fragen davor im selben Teil ('lam' Wellenlänge, 'fA' Frequenz am fahrenden Ohr A, 'fB' an Ohr B bei fahrender
     Sirene), lockPlay = Vorhersage: erst antworten, dann abspielen (auch bei den Fragen davor gesperrt),
     need = Einstellung, die zur Frage gehört (wird beim Zeigen der offenen Frage gesetzt),
     m = Quellmodus: Die Frage nennt alles selbst und kommt in den Wiederholungs-Pool (Welt 10). */
  const STEPS = [
    { kind: 'custom', tab: 0, label: 'Auftrag', slider: 'v', lab: true,
      q: 'Die Sirene ($f = 343$ Hz) fährt mit $v$ durch ruhende Luft ($c = 343$ m/s) auf Ohr A zu. Stell $v$ so ein, dass Ohr A genau die **doppelte Frequenz** misst: $f\' = 686$ Hz.',
      task: 'Eine Sirene (f = 343 Hz) fährt mit der Geschwindigkeit v durch ruhende Luft (Schallgeschwindigkeit c = 343 m/s) auf ein ruhendes Ohr zu. Bei welcher Geschwindigkeit v misst das Ohr genau die doppelte Frequenz, also 686 Hz?',
      doneText: '$v = 171{,}5$ m/s $= \\frac{c}{2}$: $f\' = 343\\,\\text{Hz}·\\frac{343}{343 − 171{,}5} = 686$ Hz.',
      hint: 'Kommt die Quelle auf dich zu, gilt $f\' = f·\\frac{c}{c − v}$. Doppelte Frequenz heißt $\\frac{c}{c − v} = 2$.' },
    { kind: 'num', tab: 0, label: 'Auftrag', hide: ['lam'],
      q: 'Die Sirene ($f = 343$ Hz) fährt mit $v = 171{,}5$ m/s (halbe Schallgeschwindigkeit, $c = 343$ m/s) durch ruhende Luft. Wie groß ist der Abstand der Wellenberge **vor** der Sirene? Rechne, das Labor zeigt den Wert erst danach.',
      task: 'Eine Sirene (f = 343 Hz) fährt mit v = 171,5 m/s (halbe Schallgeschwindigkeit, c = 343 m/s) durch ruhende Luft. Wie groß ist der Abstand der Wellenberge (die Wellenlänge) vor der Sirene, in Fahrtrichtung?',
      unit: 'm', answer: .5, rel: .02,
      checks: [
        { test: x => Math.abs(x - 1.5) < .03, msg: '1,5 m ist der Abstand **hinter** der Sirene: $λ\' = \\frac{c + v}{f}$. Vorne gilt $λ\' = \\frac{c − v}{f}$.' },
        { test: x => Math.abs(x - 1) < .02, msg: '1 m ist die Wellenlänge, solange die Sirene steht. Sie fährt aber: Vorne startet jeder Wellenberg um $v·T$ näher am vorigen.' },
        { test: x => Math.abs(x - 2) < .04, msg: '2 ist das Verhältnis $f\'/f$. Gefragt ist der Abstand in Metern: $λ\' = \\frac{c − v}{f}$.' }
      ], hint: 'In einer Periode $T = \\frac{1}{f}$ läuft der Wellenberg $c·T$, die Sirene fährt $v·T$ hinterher.',
      solution: '$λ\' = \\frac{c − v}{f} = \\frac{343 − 171{,}5}{343}\\,\\text{m} = 0{,}5\\,\\text{m}$',
      after: 'Im Labor steht jetzt der Wert: vorne $0{,}5$ m, hinten $1{,}5$ m.' },
    { kind: 'num', tab: 0, label: 'Auftrag', hide: ['fB'],
      q: 'Gleiche Situation: Die Sirene ($f = 343$ Hz) fährt mit $171{,}5$ m/s durch ruhende Luft ($c = 343$ m/s). Ohr B steht **hinter** ihr, die Sirene fährt also von B weg. Welche Frequenz misst Ohr B?',
      task: 'Eine Sirene (f = 343 Hz) fährt mit v = 171,5 m/s durch ruhende Luft (c = 343 m/s) von einem ruhenden Ohr weg. Welche Frequenz misst dieses Ohr?',
      unit: 'Hz', answer: D.srcRecede(F, 171.5), rel: .005,
      checks: [
        { test: x => Math.abs(x - 171.5) < 1, msg: 'Das ist $f·\\frac{c − v}{c}$, die Formel für einen Beobachter, der sich entfernt. Hier bewegt sich aber die **Quelle**: $f\' = f·\\frac{c}{c + v}$.' },
        { test: x => Math.abs(x - 686) < 3, msg: '686 Hz misst Ohr A vorne. Ohr B steht hinter der Sirene.' },
        { test: x => Math.abs(x - 514.5) < 2, msg: '$f·\\frac{c + v}{c}$ wäre ein Beobachter, der sich nähert. Hier entfernt sich die Quelle.' },
        { test: x => Math.abs(x - 343) < 1, msg: '343 Hz ist der Originalton der Sirene. Sie fährt aber von B weg.' }
      ], hint: 'Hinter der Sirene ist $λ\' = \\frac{c + v}{f} = 1{,}5$ m, und $f\' = \\frac{c}{λ\'}$.',
      solution: '$f\' = f·\\frac{c}{c + v} = 343\\,\\text{Hz}·\\frac{343}{514{,}5} ≈ 228{,}7\\,\\text{Hz}$' },
    { kind: 'num', tab: 0, label: 'Auftrag', hide: ['fA'],
      q: 'Jetzt ruht die Sirene ($f = 343$ Hz) in der Luft, und Ohr A fährt mit $v = 171{,}5$ m/s auf sie zu ($c = 343$ m/s). Welche Frequenz misst Ohr A? Rechne zuerst, nachmessen kannst du danach.',
      task: 'Eine Sirene (f = 343 Hz) ruht in ruhender Luft (c = 343 m/s). Ein Ohr fährt mit v = 171,5 m/s auf sie zu. Welche Frequenz misst dieses Ohr?',
      unit: 'Hz', answer: D.obsApproach(F, 171.5), rel: .005,
      checks: [
        { test: x => Math.abs(x - 686) < 3, msg: '686 Hz gilt, wenn die **Quelle** fährt. Hier fährt das Ohr, $λ$ bleibt 1 m: $f\' = f·\\frac{c + v}{c}$.' },
        { test: x => Math.abs(x - 171.5) < 1, msg: '$f·\\frac{c − v}{c}$ wäre ein Ohr, das von der Sirene wegfährt.' },
        { test: x => Math.abs(x - 228.67) < 1, msg: 'Das wäre eine Quelle, die sich entfernt. Hier fährt das Ohr auf die ruhende Sirene zu.' }
      ], hint: 'Relativ zum Ohr kommen die Wellenberge mit $c + v$ an, ihr Abstand bleibt $λ = 1$ m.',
      solution: '$f\' = f·\\frac{c + v}{c} = 343\\,\\text{Hz}·\\frac{514{,}5}{343} = 514{,}5\\,\\text{Hz}$',
      after: 'Prüf es nach: Schalte auf **Beobachter bewegt sich** und stell $v = 171{,}5$ m/s ein.' },
    { kind: 'mcq', tab: 0, label: 'Auftrag', m: 'labor',
      q: 'Bei derselben Geschwindigkeit $171{,}5$ m/s misst Ohr A 686 Hz, wenn die Sirene ($f = 343$ Hz) fährt, aber nur 514,5 Hz, wenn das Ohr fährt (Luft ruht). Woran liegt das?',
      task: 'Eine Sirene (f = 343 Hz) und ein Ohr in ruhender Luft (c = 343 m/s): Fährt die Sirene mit 171,5 m/s auf das ruhende Ohr zu, misst es 686 Hz. Fährt das Ohr mit 171,5 m/s auf die ruhende Sirene zu, misst es nur 514,5 Hz. Woran liegt dieser Unterschied?',
      opts: [
        { t: 'Es zählt, ob Quelle oder Ohr gegenüber der Luft fährt.', ok: true, why: 'Genau. Fährt die Quelle, ändert sich der Abstand der Wellenberge in der Luft ($λ\' = 0{,}5$ m). Fährt das Ohr, bleibt $λ = 1$ m, nur kommen die Wellenberge relativ zum Ohr mit $c + v$ an.' },
        { t: 'Das fahrende Ohr misst wegen des Fahrtwinds zu wenig.', why: 'Fahrtwind ist nur die Luft, die am Ohr vorbeiströmt – genau das ist die Bewegung gegenüber der Luft. Die Messung ist exakt: Die Ohren zählen die ankommenden Wellenberge.' },
        { t: 'Beim fahrenden Ohr wird $λ$ in der Luft weniger verkürzt.', why: 'Fährt das Ohr, wird $λ$ in der Luft gar nicht verkürzt: Die Wellenberge starten alle am selben Ort, $λ = 1$ m. Das Ohr trifft sie nur öfter, weil sie relativ zu ihm mit $c + v$ ankommen.' }
      ], hint: 'In welchem Bezugssystem breitet sich Schall mit $c$ aus?' },
    { kind: 'custom', tab: 1, label: 'Auftrag', slider: 'vB', lab: true,
      q: 'Vorbeifahrt: Die Sirene der Rettung hat $f = 440$ Hz, Schall läuft mit $c = 343$ m/s. Stell die Geschwindigkeit der Rettung so ein, dass das Ohr beim Näherkommen (lange vor dem Vorbeifahren) **467 Hz** hört.',
      task: 'Ein Rettungsauto mit Sirene (f = 440 Hz) fährt mit konstanter Geschwindigkeit v auf ein ruhendes Ohr zu, die Luft ruht (c = 343 m/s). Bei welcher Geschwindigkeit v hört das Ohr beim Näherkommen 467 Hz?',
      doneText: '$v = 20$ m/s $= 72$ km/h: $f\' = 440\\,\\text{Hz}·\\frac{343}{323} ≈ 467{,}2$ Hz.',
      hint: 'Umstellen: $v = c·(1 − \\frac{f}{f\'})$.' },
    { kind: 'mcq', tab: 1, label: 'Vorhersage', lockPlay: true, need: { d: 0 },
      q: 'Die Rettung (Sirene $f = 440$ Hz) fährt mit konstanter Geschwindigkeit geradlinig vorbei, das Ohr steht direkt an der Straße ($d = 0$ m). Was zeigen die beiden Kurven **vor** dem Vorbeifahren? Sag es vorher, abspielen kannst du danach.',
      task: 'Ein Rettungsauto mit Sirene (f = 440 Hz) fährt mit konstanter Geschwindigkeit geradlinig an einem Ohr vorbei, das direkt an der Straße steht. Aufgezeichnet werden Tonhöhe und Lautstärke am Ohr über der Zeit. Wie verlaufen die beiden Kurven, solange die Rettung noch auf das Ohr zufährt?',
      opts: [
        { t: 'Lauter wird es, die Tonhöhe bleibt konstant über 440 Hz.', ok: true, why: 'Genau: lauter ist nicht höher. Die Tonhöhe $f\' = f·\\frac{c}{c − v}$ hängt nur von $v$ ab, die Lautstärke vom Abstand.' },
        { t: 'Beide steigen an: Je lauter der Ton ist, desto höher ist er.', why: 'Das ist die typische Verwechslung. Die Tonhöhe bleibt konstant, bis die Rettung vorbei ist; nur die Lautstärke wächst.' },
        { t: 'Die Tonhöhe steigt an, die Lautstärke bleibt dabei gleich.', why: 'Umgekehrt: Die Lautstärke wächst mit der Nähe, die Tonhöhe bleibt bei konstantem $v$ gleich.' }
      ], hint: 'Wovon hängt die Tonhöhe ab, wovon die Lautstärke?',
      after: 'Jetzt abspielen (rechts bzw. unter dem Bild) und deine Vorhersage prüfen.' },
    { kind: 'mcq', tab: 1, label: 'Vorhersage', lockPlay: true, need: { d: 30 },
      q: 'Jetzt steht das Ohr $d = 30$ m neben der Straße, und die Rettung (440 Hz) fährt wieder mit konstanter Geschwindigkeit vorbei. Wie unterscheidet sich der Tonverlauf vom Fall $d = 0$? Erst vorhersagen, dann abspielen.',
      task: 'Ein Rettungsauto mit Sirene (f = 440 Hz) fährt mit konstanter Geschwindigkeit geradlinig vorbei. Das Ohr steht diesmal 30 m neben der Straße statt direkt am Straßenrand. Wie unterscheidet sich der Verlauf der Tonhöhe am Ohr vom Fall ohne seitlichen Abstand?',
      opts: [
        { t: 'Er fällt um das Vorbeifahren rasch ab, aber ohne Sprung.', ok: true, why: 'Es zählt nur die Geschwindigkeitskomponente zum Ohr hin, $v·\\cos θ$. Mit seitlichem Abstand ändert sie sich stetig. Weit vorher und weit nachher ist der Ton fast wie bei $d = 0$.' },
        { t: 'Er bleibt bei 440 Hz, weil die Rettung nicht auf das Ohr zufährt.', why: 'Weit weg fährt die Rettung fast genau auf das Ohr zu ($\\cos θ ≈ 1$), dann hört man fast $f·\\frac{c}{c − v}$. Genau 440 Hz hat nur der Schall, der genau querab ausgesendet wurde.' },
        { t: 'Er springt genauso plötzlich wie bei $d = 0$, nur leiser.', why: 'Mit seitlichem Abstand dreht sich die Richtung zum Ohr allmählich. Darum fällt der Ton stetig, nicht in einem Sprung.' }
      ], hint: 'Wie ändert sich die Richtung von der Rettung zum Ohr, während sie vorbeifährt?',
      after: 'Spiel die Fahrt jetzt ab und vergleiche mit $d = 0$.' }
  ];
  W5Data.labor = STEPS;
  /* Wiederholung (Welt 10): nur die Frage ohne Bezug auf das Labor. Die anderen stellen ein, messen nach, spielen ab
     oder beginnen mit „Gleiche Situation“. */
  if (typeof registerReview === 'function') registerReview('w5', W5Kit.poolOf(STEPS));

  registerMode('w5', 'labor', (root, ctx) => {
    const P0 = Store.data.parts['w5/labor'] || {};
    let tab = P0.tab === 1 ? 1 : 0;
    let mode = MODES.some(m => m[0] === P0.mode) ? P0.mode : 'quelle';
    let v = Number.isFinite(P0.v) ? clamp(P0.v, 0, VMAX) : 100;
    let vB = Number.isFinite(P0.vB) ? clamp(P0.vB, 5, 60) : 25;
    let d = Number.isFinite(P0.d) ? clamp(P0.d, 0, 60) : 0;
    const mainHide = { A: false, B: false };
    let hide = [], locked = false, Fl = null, ready = false, curAt = 0;
    // Zustand der Simulation (vor allem anderen, weil die Aufträge ihn beim Anzeigen schon brauchen)
    let tA = 0, crests = [], kNext = 0;
    const srcDrag = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, active: false };
    const flash = { A: 0, B: 0 };
    let tB = T0_PASS, playingB = false;
    const histB = [];
    const save = () => { if (Fl) Fl.persist(); };
    const hidden = k => hide.includes(k);

    /* ---------- Aufbau ---------- */
    const tabBar = tabs([{ label: 'Wellenfronten' }, { label: 'Vorbeifahrt' }], i => { setTab(i); save(); }, tab);

    /* ================= Teil A: Wellenfronten ================= */
    const stageA = h('div', { class: 'w5-stage' });
    const readA = h('div', { class: 'w5-read' });
    const simA = h('div', { class: 'stack-s' }, stageA, readA);
    const modeSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Wer bewegt sich gegenüber der Luft?' });
    const modeBtns = MODES.map(([k, l]) => {
      const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(mode === k) }, l);
      b.addEventListener('click', () => { setMode(k); Sound.play('click'); save(); });
      modeSeg.append(b);
      return b;
    });
    let vMission = null;     // Regler in der Auftragskarte (synchron)
    const setV = (x, from) => {
      v = clamp(Math.round(x * 2) / 2, 0, VMAX);
      if (from !== 'main') vSlider.set(v);
      if (vMission && from !== 'mission') vMission.set(v);
      restartA(); renderReadA();
    };
    const vSlider = slider({ id: 'w5-v', label: 'Geschwindigkeit $v$ gegenüber der Luft', min: 0, max: VMAX, step: .5, value: v, show: vShow, oninput: x => setV(x, 'main') });
    vSlider.input.addEventListener('change', save);
    const zeroBtn = h('button', { class: 'btn small', type: 'button' }, 'v = 0');
    zeroBtn.addEventListener('click', () => { setV(0); save(); Sound.play('click'); });
    const dragNote = h('p', { class: 'muted', hidden: true }, 'Zieh die Sirene mit dem Finger oder der Maus. Sie kann höchstens 0,9-fache Schallgeschwindigkeit erreichen.');
    /* Hörprobe (Klang = Messung): Tick je ankommendem Wellenberg (Zeitlupe) oder Dauerton mit genau der gemessenen Frequenz */
    let hear = 'ticks', earTone = null;
    const HEARS = [['aus', 'Aus'], ['ticks', 'Ticks'], ['A', 'Ton Ohr A'], ['B', 'Ton Ohr B']];
    const hearNote = h('p', { class: 'muted' });
    const hearSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Hörprobe' });
    const hearBtns = HEARS.map(([k, l]) => {
      const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(hear === k) }, l);
      b.addEventListener('click', () => { hear = k; hearBtns.forEach((x, j) => x.setAttribute('aria-pressed', String(HEARS[j][0] === k))); Sound.play('click'); syncEar(); });
      hearSeg.append(b);
      return b;
    });
    const hearBox = h('div', { class: 'stack-s' }, h('span', { class: 'pixel muted', style: { fontSize: '.8rem' } }, 'Hören (Klang = Messung)'), hearSeg, hearNote);
    const ctrlA = h('div', { class: 'sheet w5-ctrl' }, h('h3', {}, 'Steuerung'),
      h('span', { class: 'pixel muted', style: { fontSize: '.8rem' } }, 'Wer bewegt sich gegenüber der Luft?'), modeSeg, vSlider, h('div', { class: 'row' }, zeroBtn), dragNote, hearBox,
      h('p', { class: 'muted', html: rich('Sirene: $f = 343$ Hz, in ruhender Luft also $λ = \\frac{c}{f} = 1$ m. Ohr A steht rechts, Ohr B links. Zeitlupe 1 : 100.') }));

    /* ================= Teil B: Vorbeifahrt ================= */
    const stageB = h('div', { class: 'w5-stage' });
    const plotB = h('div', { class: 'w5-plot', 'aria-label': 'Tonhöhe und Lautstärke am Ohr' });
    const readB = h('div', { class: 'w5-read' });
    const simB = h('div', { class: 'stack-s' }, stageB, plotB, readB);
    const playB = h('button', { class: 'btn small primary', type: 'button' }, 'Abspielen');
    const againB = h('button', { class: 'btn small', type: 'button' }, 'Von vorn');
    const dNote = h('p', { class: 'muted', hidden: true }, 'Den Abstand d kannst du nach der nächsten Vorhersage ändern.');
    const lockNote = h('p', { class: 'muted', hidden: true }, 'Erst die Vorhersage beantworten, dann abspielen.');
    const soundNote = h('p', { class: 'muted' });
    let vbMission = null;
    const setVB = (x, from) => {
      vB = clamp(Math.round(x * 2) / 2, 5, 60);
      if (from !== 'main') vbSlider.set(vB);
      if (vbMission && from !== 'mission') vbMission.set(vB);
      resetB();
    };
    const vbSlider = slider({ id: 'w5-vb', label: 'Geschwindigkeit der Rettung', min: 5, max: 60, step: .5, value: vB, show: vbShow, oninput: x => setVB(x, 'main') });
    vbSlider.input.addEventListener('change', save);
    const setD = x => { d = clamp(Math.round(x), 0, 60); dSlider.set(d); resetB(); };
    const dSlider = slider({ id: 'w5-d', label: 'Abstand $d$ des Ohrs zur Straße', min: 0, max: 60, step: 1, value: d, show: x => `${fmt(x, 0)} m`, oninput: x => { d = x; resetB(); } });
    dSlider.input.addEventListener('change', save);
    const ctrlB = h('div', { class: 'sheet w5-ctrl' }, h('h3', {}, 'Steuerung'), h('div', { class: 'row' }, playB, againB), lockNote, vbSlider, dSlider, dNote,
      h('p', { class: 'muted', html: rich('Sirene $f = 440$ Hz, $c = 343$ m/s, Echtzeit. Die Ringe zeigen den Schall alle 0,1 s (nicht jeden Wellenberg). Realistisch für die Rettung: 15 bis 40 m/s.') }), soundNote);

    /* ================= Aufträge ================= */
    const fAform = () => D.srcApproach(F, v);
    const fUp = () => D.srcApproach(F_PASS, vB), fDn = () => D.srcRecede(F_PASS, vB);
    function make(S, done, next) {
      if (S.slider === 'v') {
        vMission = slider({ id: 'w5-v-m', label: 'Sirene fährt mit $v$', min: 0, max: VMAX, step: .5, value: v, show: vShow, oninput: x => { setMode('quelle'); setV(x, 'mission'); } });
        vMission.input.addEventListener('change', save);
        const fineRow = W5Kit.fine([-5, -.5, .5, 5], x => fmt(x, 1), () => v, x => { setMode('quelle'); setV(x); save(); });
        return W5Kit.sliderCard({ q: S.q, label: S.label, task: S.task, extra: h('div', { class: 'stack-s' }, vMission, fineRow), done, doneText: S.doneText,
          test: () => mode === 'quelle' && Math.abs(fAform() - 686) <= 6.86,
          answer: () => `${MODES.find(m => m[0] === mode)[1]}, v = ${fmt(v, 1)} m/s`,
          ok: () => `$v = ${fmt(v, 1)}$ m/s $≈ \\frac{c}{2}$: $f\' = 343\\,\\text{Hz}·\\frac{343}{343 − ${fmt(v, 1)}} ≈ ${fmt(fAform(), 1)}$ Hz.`,
          bad: () => mode !== 'quelle' ? 'Schalte zuerst auf **Quelle bewegt sich**.' : `Bei $v = ${fmt(v, 1)}$ m/s misst Ohr A $${fmt(fAform(), 1)}$ Hz. Doppelte Frequenz heißt $\\frac{c}{c − v} = 2$.`,
          hint: S.hint, onDone: next });
      }
      vbMission = slider({ id: 'w5-vb-m', label: 'Rettung fährt mit', min: 5, max: 60, step: .5, value: vB, show: vbShow, oninput: x => setVB(x, 'mission') });
      vbMission.input.addEventListener('change', save);
      const fineRow = W5Kit.fine([-1, -.5, .5, 1], x => fmt(x, 1), () => vB, x => { setVB(x); save(); });
      return W5Kit.sliderCard({ q: S.q, label: S.label, task: S.task, extra: h('div', { class: 'stack-s' }, vbMission, fineRow), done, doneText: S.doneText,
        test: () => Math.abs(fUp() - 467) <= 2,
        answer: () => `v = ${fmt(vB, 1)} m/s`,
        ok: () => `$v = ${fmt(vB, 1)}$ m/s $= ${fmt(vB * 3.6, 0)}$ km/h: $f\' = 440\\,\\text{Hz}·\\frac{343}{343 − ${fmt(vB, 1)}} ≈ ${fmt(fUp(), 1)}$ Hz. Nach dem Vorbeifahren hört man $${fmt(fDn(), 1)}$ Hz.`,
        bad: () => `Bei $v = ${fmt(vB, 1)}$ m/s hört das Ohr beim Näherkommen $${fmt(fUp(), 1)}$ Hz.`,
        hint: S.hint, onDone: next });
    }
    const steps = STEPS.map(S => (S.kind === 'custom' ? Object.assign({}, S, { make: (done, next) => make(S, done, next) }) : S));

    Fl = W5Kit.flow({
      ctx, mode: 'labor', steps, label: 'Auftrag', stars: [1, 3],
      extra: () => ({ tab, mode, v, vB, d }),
      msg: m => `Labor geschafft! ${missText(m)} Die vier Schallformeln stehen jetzt im Formelheft.`,
      onShow: at => { curAt = at; if (ready) applyStep(); }
    });
    /** Labor passend zur Frage am Schirm: Teil, verborgene Werte, gesperrtes Abspielen, nötige Einstellung */
    function applyStep() {
      const S = STEPS[curAt];
      if (!S) return;
      const open = Fl.open(curAt);
      // Verborgen bleibt, wonach eine noch offene Frage fragt, auch eine spätere
      const keys = new Set();
      STEPS.forEach((s, j) => { if (j >= curAt && Fl.open(j)) (s.hide || []).forEach(k => keys.add(k)); });
      hide = [...keys];
      // Abspielen erst nach der Vorhersage: gesperrt, solange sie offen ist oder noch kommt,
      // auch wenn man schon vorher selbst zur Vorbeifahrt wechselt
      const pred = STEPS.findIndex((s, j) => j >= curAt && s.lockPlay && Fl.open(j));
      locked = pred === curAt || (pred > curAt && !S.lockPlay);
      lockNote.textContent = pred === curAt ? 'Erst die Vorhersage beantworten, dann abspielen.'
        : pred === curAt + 1 ? 'Abspielen geht nach deiner Vorhersage im nächsten Auftrag.' : 'Abspielen geht erst nach deiner Vorhersage in einem späteren Auftrag.';
      if (S.tab !== tab) { setTab(S.tab); tabBar.select(S.tab); }
      // Ist eine spätere Vorhersage noch offen, bleibt der Abstand dieses Auftrags eingestellt (sonst liefe der Film der späteren Antwort vorweg)
      const holdD = !!(S.need && Number.isFinite(S.need.d)) && (open || pred > curAt);
      if (holdD && d !== S.need.d) setD(S.need.d);
      const dFrozen = holdD && !open;
      dSlider.input.disabled = dFrozen;
      dNote.hidden = !dFrozen;
      // Der Auftrag bringt seinen eigenen Regler mit: Solange er offen ist, versteckt sich der Hauptregler (nicht zwei gleiche untereinander)
      const mOpen = S.kind === 'custom' && open;
      mainHide.A = mOpen && S.slider === 'v'; mainHide.B = mOpen && S.slider !== 'v';
      vbSlider.style.display = mainHide.B ? 'none' : '';
      if (locked) resetB();
      syncPlayB(); drawPlotB(); renderReadA(); renderReadB();
    }

    // Handy: Reiter, Bühne mit Werten, dann die Frage, erst danach die Steuerung (sonst steht die Frage 1000 px unter der Bühne)
    const lab = labSplit([tabBar, simA, simB], [ctrlA, ctrlB, Fl.tally, Fl.el], [tabBar, simA, simB, Fl.tally, Fl.el, ctrlA, ctrlB]);
    root.append(
      W5Kit.say(W5Kit.WHO.prof, 'Im Labor ist alles **exakt gerechnet**: Jeder Wellenberg startet dort, wo die Sirene gerade ist, und läuft als Kreis mit $c = 343$ m/s durch die **ruhende Luft**. Die Ohren zählen die ankommenden Wellenberge – daraus kommt die gemessene Frequenz.'),
      lab,
      why('**So entsteht das Bild:** Die Sirene sendet alle $T = 1/f$ einen Wellenberg. Jeder Wellenberg ist ein Kreis um den Punkt, an dem die Sirene **beim Aussenden** war, mit Radius $c·(t − t_k)$. Fährt die Sirene, wandern die Startpunkte mit ihr mit. Ein ruhendes Ohr zählt pro Sekunde $f\' = c/λ\'$ Wellenberge.<br>**Fährt das Ohr**, bleibt $λ$ in der Luft gleich, aber die Wellenberge kommen relativ zum Ohr mit $c ± v$ an.', 'Warum? (Wellenfronten)'),
      why('**Überschall:** Für $v → c$ drängen sich vorne alle Wellenberge auf einen Punkt: Das ist die „Schallmauer“. Ist die Quelle schneller als der Schall, bilden die Wellenberge einen Kegel (Machscher Kegel), am Boden hört man den Überschallknall. Die Formel $f\' = f·\\frac{c}{c − v}$ gilt dann nicht mehr. Darum geht der Regler hier nur bis $300$ m/s. Freiwillig, zählt nicht für die Sterne.', 'Bonus: Überschall'),
      why('**Wind:** Weht Wind, aber Sirene und Ohr stehen am Boden, ändert sich die Frequenz **nicht**: Gegenüber der Luft bewegen sich dann beide gleich, die Quelle weg vom Ohr und das Ohr auf die Quelle zu. Die Effekte heben sich genau auf: $f\' = f·\\frac{c + w}{c + w} = f$. Nur die Laufzeit und der Abstand der Wellenberge ändern sich. Freiwillig, zählt nicht für die Sterne.', 'Bonus: Wind'));

    /* ---------- Teil A: Rechnung ---------- */
    const SA = makeCanvas(stageA, .62, () => (lab.clientWidth >= 820 ? 340 : 380));
    const T = 1 / F;
    const xStart = () => (v < 1 ? 0 : X0);
    const srcAt = t => (mode === 'quelle' ? { x: xStart() + v * t, y: 0 } : mode === 'beob' ? { x: 0, y: 0 } : { x: srcDrag.x, y: srcDrag.y });
    const earA = () => (mode === 'beob' ? { P0: { x: AX, y: 0 }, u: { x: -v, y: 0 } } : { P0: { x: AX, y: 0 }, u: { x: 0, y: 0 } });
    const earB = () => (mode === 'beob' ? { P0: { x: BX0, y: 0 }, u: { x: -v, y: 0 } } : { P0: { x: -AX, y: 0 }, u: { x: 0, y: 0 } });
    const earPos = (e, t) => ({ x: e.P0.x + e.u.x * t, y: e.P0.y + e.u.y * t });
    function addCrest(k, S) {
      const t0 = k * T, A = earA(), B = earB();
      crests.push({ k, t0, x: S.x, y: S.y, aA: D.arrival({ S, t0, P0: A.P0, u: A.u, c: C }), aB: D.arrival({ S, t0, P0: B.P0, u: B.u, c: C }) });
    }
    const R_MAX = 30;
    function restartA() {
      tA = 0; crests = []; flash.A = flash.B = 0;
      // eingeschwungener Zustand: Die Sirene sendet schon lange (Bahn rückwärts verlängert)
      const kMin = -Math.ceil(R_MAX / C / T);
      for (let k = kMin; k <= 0; k++) addCrest(k, mode === 'ziehen' ? { x: srcDrag.x, y: srcDrag.y } : srcAt(k * T));
      kNext = 1;
    }
    function setMode(k) {
      if (mode === k) return;
      mode = k;
      modeBtns.forEach((x, j) => x.setAttribute('aria-pressed', String(MODES[j][0] === k)));
      restartA(); renderReadA();
    }
    /** gemessene Frequenz am Ohr: Abstand der letzten beiden Ankünfte bis jetzt */
    function measure(key) {
      let last = null, prev = null;
      // Ohr B: Wellenberge, die ausgesendet wurden, bevor sich Sirene und Ohr B begegnet sind, gehören noch zum „Näher“-Bereich
      // (Bahn rückwärts verlängert). Sie zählen nicht mit, sonst zeigt die Karte einen Mischwert; bis zwei „Weg“-Ankünfte da sind: –.
      const skipT = key === 'aB' && (mode === 'quelle' || mode === 'beob') && v >= 1 ? -GAP / v : -Infinity;
      for (const c of crests) { if (c.t0 < skipT) continue; const a = c[key]; if (!(a <= tA)) continue; if (last === null || a > last) { prev = last; last = a; } else if (prev === null || a > prev) prev = a; }
      return prev !== null && last !== null ? D.measured(prev, last) : NaN;
    }
    const formulaA = () => (mode === 'quelle' ? D.srcApproach(F, v) : mode === 'beob' ? D.obsApproach(F, v) : NaN);
    const formulaB = () => (mode === 'quelle' ? D.srcRecede(F, v) : mode === 'beob' ? D.obsRecede(F, v) : NaN);

    function stepA(dtReal) {
      const dt = dtReal * SLOW;
      if (mode === 'ziehen') {
        const dx = srcDrag.tx - srcDrag.x, dy = srcDrag.ty - srcDrag.y, dist = Math.hypot(dx, dy), maxS = .9 * C * dt;
        const s = dist > maxS ? maxS / dist : 1;
        const nx = srcDrag.x + dx * s, ny = srcDrag.y + dy * s;
        srcDrag.vx = dt > 0 ? (nx - srcDrag.x) / dt : 0; srcDrag.vy = dt > 0 ? (ny - srcDrag.y) / dt : 0;
        const ox = srcDrag.x, oy = srcDrag.y, t1 = tA + dt;
        while (kNext * T <= t1 + 1e-12) { const u = dt > 0 ? (kNext * T - tA) / dt : 1; addCrest(kNext, { x: ox + (nx - ox) * u, y: oy + (ny - oy) * u }); kNext++; }
        srcDrag.x = nx; srcDrag.y = ny; tA = t1;
      } else {
        tA += dt;
        while (kNext * T <= tA + 1e-12) { addCrest(kNext, srcAt(kNext * T)); kNext++; }
        const end = mode === 'quelle' ? (v >= 1 && srcAt(tA).x >= X1) : (v > 0 && earPos(earA(), tA).x <= -BX0);
        if (end) restartA();
      }
      if (crests.length > 400) crests = crests.filter(c => C * (tA - c.t0) <= R_MAX);
      for (const c of crests) {
        // Klang = Messung: Der Tick fällt auf den Bildschirmmoment, in dem der Wellenberg das Ohr erreicht (phys, ohne Variation)
        if (c.aA > tA - dt && c.aA <= tA) { flash.A = .25; if (hear === 'ticks') Sound.play('w5Tick', { ear: 'A', pan: .6 }); }
        if (c.aB > tA - dt && c.aB <= tA) { flash.B = .25; if (hear === 'ticks') Sound.play('w5Tick', { ear: 'B', pan: -.6 }); }
      }
      flash.A = Math.max(0, flash.A - dtReal); flash.B = Math.max(0, flash.B - dtReal);
    }

    const imgs = { siren: Sprites.canvas('w5siren'), ear: Sprites.canvas('w5ear'), amb: Sprites.canvas('w5amb') };
    const viewA = () => { const W = SA.w, H = SA.h, s = W / 12.4; return { W, H, s, X: x => W / 2 + x * s, Y: y => H / 2 - y * s }; };
    function drawSprite(c, im, cx, cy, sc, flip = false) {
      if (!im) return;
      c.save(); c.translate(cx, cy); if (flip) c.scale(-1, 1);
      c.drawImage(im, -im.width * sc / 2, -im.height * sc / 2, im.width * sc, im.height * sc);
      c.restore();
    }
    function dim(c, K, x1, x2, y, text, W, lift = 0) {
      W5Kit.arrowCv(c, (x1 + x2) / 2, y, x1, y, K.red, 1.8);
      W5Kit.arrowCv(c, (x1 + x2) / 2, y, x2, y, K.red, 1.8);
      W5Kit.label(c, text, clamp((x1 + x2) / 2, 64, W - 64), y - 9 - lift, { font: '13px "STIX Two Text", serif', color: K.red, align: 'center', bg: K.paper });
    }
    function drawA() {
      const K = W5Kit.palette();
      const c = SA.ctx, { W, H, s, X, Y } = viewA();
      c.clearRect(0, 0, W, H);
      c.fillStyle = K.paper; c.fillRect(0, 0, W, H);
      c.fillStyle = K.pencil; c.globalAlpha = .28;
      for (let i = 0; i < 70; i++) c.fillRect(((i * 97 + 13) % 997) / 997 * W, ((i * 61 + 29) % 991) / 991 * H, 2, 2);
      c.globalAlpha = 1;
      c.strokeStyle = K.accent; c.lineWidth = W > 520 ? 2 : 1.6;
      for (const cr of crests) {
        const r = C * (tA - cr.t0);
        if (r <= 0 || r > R_MAX) continue;
        c.globalAlpha = Math.max(.25, 1 - r / 22);
        c.beginPath(); c.arc(X(cr.x), Y(cr.y), r * s, 0, Math.PI * 2); c.stroke();
      }
      c.globalAlpha = 1;
      c.strokeStyle = K.grid; c.lineWidth = 1; c.setLineDash([4, 6]);
      c.beginPath(); c.moveTo(0, Y(0)); c.lineTo(W, Y(0)); c.stroke(); c.setLineDash([]);
      const S = mode === 'ziehen' ? srcDrag : srcAt(tA);
      const sc = W > 520 ? 3 : 2;
      drawSprite(c, imgs.siren, X(S.x), Y(S.y), sc);
      const sp = Math.hypot(srcDrag.vx, srcDrag.vy);
      if ((mode === 'quelle' && v > 0) || (mode === 'ziehen' && sp > 3)) {
        const ux = mode === 'quelle' ? 1 : srcDrag.vx / sp, uy = mode === 'quelle' ? 0 : srcDrag.vy / sp;
        W5Kit.arrowCv(c, X(S.x) + ux * 16, Y(S.y) - uy * 16, X(S.x) + ux * 44, Y(S.y) - uy * 44, K.red, 2.4);
      }
      const eA = earPos(earA(), tA), eB = earPos(earB(), tA);
      for (const [e, name, fl] of [[eA, 'A', flash.A], [eB, 'B', flash.B]]) {
        if (fl > 0) { c.strokeStyle = K.red; c.lineWidth = 3; c.globalAlpha = fl * 4; c.beginPath(); c.arc(X(e.x), Y(e.y), 16 + (1 - fl * 4) * 8, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1; }
        drawSprite(c, imgs.ear, X(e.x), Y(e.y), sc, name === 'B');
        W5Kit.label(c, 'Ohr ' + name, X(e.x), Y(e.y) + 26 + sc * 2, { font: '600 12px "Pixelify Sans", monospace', color: K.ink, align: 'center', bg: K.paper });
        if (mode === 'beob' && v > 0) W5Kit.arrowCv(c, X(e.x) - 12, Y(e.y) - 22, X(e.x) - 38, Y(e.y) - 22, K.red, 2.2);
      }
      // Wellenlängen-Pfeile zuletzt, damit nichts sie verdeckt
      if (mode === 'quelle' && v > 0) {
        const fronts = crests.map(cr => { const r = C * (tA - cr.t0); return { f: cr.x + r, b: cr.x - r, r }; }).filter(o => o.r > 0);
        const fr = fronts.map(o => o.f).filter(x => x > S.x + .2 && x < AX - .6).sort((a, b) => a - b);
        const bk = fronts.map(o => o.b).filter(x => x < S.x - .2 && x > -AX + .6).sort((a, b) => b - a);
        const q = hidden('lam');
        const tF = `λ vorne = ${q ? '?' : fmt(D.lambdaFront(F, v), 2) + ' m'}`, tB = `λ hinten = ${q ? '?' : fmt(D.lambdaBack(F, v), 2) + ' m'}`;
        // Liegen die beiden Beschriftungen auf dem schmalen Canvas übereinander, kommt „hinten“ eine Zeile höher
        let lift = 0;
        if (fr.length >= 2 && bk.length >= 2) {
          c.save(); c.font = '13px "STIX Two Text", serif';
          const w1 = c.measureText(tF).width, w2 = c.measureText(tB).width; c.restore();
          const cx1 = clamp((X(fr[0]) + X(fr[1])) / 2, 64, W - 64), cx2 = clamp((X(bk[0]) + X(bk[1])) / 2, 64, W - 64);
          if (Math.abs(cx1 - cx2) < (w1 + w2) / 2 + 6) lift = 20;
        }
        if (fr.length >= 2) dim(c, K, X(fr[0]), X(fr[1]), Y(0) - 34, tF, W);
        if (bk.length >= 2) dim(c, K, X(bk[1]), X(bk[0]), Y(0) - 34, tB, W, lift);
      } else if (mode !== 'ziehen') {
        const fr = crests.map(cr => cr.x + C * (tA - cr.t0)).filter(x => x > 1.2 && x < 4.4).sort((a, b) => a - b);
        if (fr.length >= 2) dim(c, K, X(fr[0]), X(fr[1]), Y(0) - 34, 'λ = 1,00 m überall', W);
      }
      W5Kit.label(c, 'Luft ruht', W - 8, 18, { font: '12px "Patrick Hand", cursive', color: K.pencil, align: 'right' });
      W5Kit.label(c, 'Zeitlupe 1 : 100', 8, 18, { font: '600 12px "Pixelify Sans", monospace', color: K.accent });
    }

    /* Ziehen (Maus und Touch) */
    const toWorld = e => { const r = SA.cv.getBoundingClientRect(), { W, H, s } = viewA(); return { x: clamp((e.clientX - r.left - W / 2) / s, -5.8, 5.8), y: clamp(-(e.clientY - r.top - H / 2) / s, -H / 2 / s + .3, H / 2 / s - .3) }; };
    const onDown = e => {
      if (mode !== 'ziehen') return;
      const p = toWorld(e);
      srcDrag.active = true; srcDrag.tx = p.x; srcDrag.ty = p.y; Sound.play('w5Grab', { pan: clamp(p.x / 6, -.6, .6) });
      try { SA.cv.setPointerCapture(e.pointerId); } catch (_) { /* egal */ }
      e.preventDefault();
    };
    const onMove = e => { if (mode !== 'ziehen' || !srcDrag.active) return; const p = toWorld(e); srcDrag.tx = p.x; srcDrag.ty = p.y; e.preventDefault(); };
    const onUp = () => { if (srcDrag.active) Sound.play('w5Drop', { pan: clamp(srcDrag.x / 6, -.6, .6) }); srcDrag.active = false; };
    SA.cv.addEventListener('pointerdown', onDown);
    SA.cv.addEventListener('pointermove', onMove);
    SA.cv.addEventListener('pointerup', onUp);
    SA.cv.addEventListener('pointercancel', onUp);

    function earHidden(k) { return k === 'A' ? hidden('fA') && mode === 'beob' : hidden('fB') && mode !== 'beob'; }
    function stopEar() { if (earTone) earTone.stop(); earTone = null; }
    function syncEar() {
      const tone = hear === 'A' || hear === 'B';
      const lockedEar = tone && earHidden(hear);
      hearNote.textContent = hear === 'ticks' ? 'Ein Tick, sobald ein Wellenberg das Ohr erreicht. Zeitlupe 1 : 100, links Ohr B, rechts Ohr A.'
        : tone ? (lockedEar ? 'Der gesuchte Wert ist noch verborgen: Hören geht nach dem Rechnen.' : 'Dauerton mit genau der gemessenen Frequenz, nicht verlangsamt. Höher = größeres $f\'$.')
          : 'Stumm geschaltet.';
      hearNote.innerHTML = rich(hearNote.textContent);
      const f = tone && !lockedEar && tab === 0 ? measure(hear === 'A' ? 'aA' : 'aB') : NaN;
      if (!Number.isFinite(f)) { if (earTone) earTone.set({ a: 0 }); return; }
      if (!earTone || !earTone.alive) { if (document.hidden) return; stopEar(); earTone = Sound.hold('w5Siren', { f, pan: hear === 'A' ? .5 : -.5 }); }
      earTone.set({ f, a: .6 });
    }
    function renderReadA() {
      const fA = measure('aA'), fB = measure('aB'), fa = formulaA(), fb = formulaB();
      vSlider.style.display = mode === 'ziehen' || mainHide.A ? 'none' : ''; zeroBtn.hidden = mode === 'ziehen'; dragNote.hidden = mode !== 'ziehen';
      stageA.classList.toggle('dragging', mode === 'ziehen');
      const vNow = mode === 'ziehen' ? Math.hypot(srcDrag.vx, srcDrag.vy) : v;
      // 'fA' fragt nach dem fahrenden Ohr, 'fB' nach der fahrenden Sirene: nur dort verbergen
      const qA = hidden('fA') && mode === 'beob', qB = hidden('fB') && mode !== 'beob', qL = hidden('lam');
      const later = 'erst rechnen, dann nachmessen';
      const prevA = [...readA.querySelectorAll('.big-num')].map(e => e.textContent), keepA = performance.now() < (readA._hold || 0);
      if (!keepA) readA.innerHTML =
        valBox('Ohr A · gemessen', qA ? '?' : fq(fA), qA ? later : mode === 'ziehen' ? 'aus den letzten zwei Wellenbergen' : `Formel: ${fq(fa)} · ${mode === 'quelle' ? 'Quelle kommt' : 'Ohr fährt hin'}`) +
        valBox('Ohr B · gemessen', qB ? '?' : fq(fB), qB ? later : mode === 'ziehen' ? 'aus den letzten zwei Wellenbergen' : `Formel: ${fq(fb)} · ${mode === 'quelle' ? 'Quelle fährt weg' : 'Ohr fährt weg'}`) +
        valBox(mode === 'beob' ? 'Ohren fahren mit' : 'Sirene fährt mit', `${fmt(vNow, 1)} m/s`, `= ${fmt(vNow / C, 3)}·c, c = 343 m/s`, true) +
        valBox('Wellenlänge in der Luft', mode === 'quelle' ? (qL ? '?' : `${fmt(D.lambdaFront(F, v), 2)} / ${fmt(D.lambdaBack(F, v), 2)} m`) : mode === 'beob' ? '1,00 m' : '–',
          mode === 'quelle' ? (qL ? 'erst rechnen' : 'vorne / hinten') : mode === 'beob' ? 'überall gleich, die Sirene ruht' : 'hängt von der Bewegung ab');
      if (!keepA) W5Kit.reveal(readA, prevA);
      syncEar();
      if (tab === 0) {
        const values = { 'Wer bewegt sich gegenüber der Luft': MODES.find(m => m[0] === mode)[1], 'Geschwindigkeit v': fmt(vNow, 1) + ' m/s' };
        if (!qA) values['f′ an Ohr A (rechts)'] = fq(fA);
        if (!qB) values['f′ an Ohr B (links)'] = fq(fB);
        ctx.setHelp({ task: SITUATION_A, values });
      }
    }

    /* ---------- Teil B: Rechnung ---------- */
    const SB = makeCanvas(stageB, .56, () => (lab.clientWidth >= 820 ? 230 : 300));
    const rRef = () => Math.max(d, 3);
    const LB = () => Math.max(60, 4.9 * vB + 12);
    function sampleB(tr) {
      const p = D.passAt({ f: F_PASS, v: vB, d, tr, c: C });
      if (!(p.te >= T0_PASS)) return null;
      return { tr, f: p.f, a: Math.min(1, rRef() / Math.max(.5, p.r)), te: p.te, xs: p.xs, cos: p.cos };
    }
    function resetB() { tB = T0_PASS; histB.length = 0; playingB = false; syncPlayB(); stopTone(); drawPlotB(); renderReadB(); }
    function syncPlayB() {
      playB.textContent = playingB ? 'Pause' : 'Abspielen';
      playB.disabled = againB.disabled = locked;
      lockNote.hidden = !locked;
    }
    playB.addEventListener('click', () => {
      if (locked) return;
      if (!playingB && tB >= T1_PASS) { tB = T0_PASS; histB.length = 0; }
      playingB = !playingB; syncPlayB(); Sound.play('click');
      if (playingB) startTone(); else stopTone();
    });
    againB.addEventListener('click', () => { if (locked) return; resetB(); playingB = true; syncPlayB(); startTone(); Sound.play('click'); });

    /* Hörprobe über die Ton-Engine (Lautstärke, Stummschalter, endet beim Bildschirmwechsel).
       Tonhöhe = exakt f' aus passAt (c = 343 m/s), Lautstärke getrennt davon aus dem Abstand: lauter ≠ höher. */
    let tone = null;
    function startTone() { stopTone(); tone = Sound.hold('w5Siren', { f: F_PASS }); }
    function stopTone() { if (tone) tone.stop(); tone = null; }
    function toneUpdate(sm) { if (playingB && tone && !tone.alive && !document.hidden) startTone(); if (tone) tone.set(sm ? { f: sm.f, a: sm.a } : { a: 0 }); }
    function stepB(dt) {
      if (!playingB) return;
      tB = Math.min(T1_PASS, tB + dt);
      const sm = sampleB(tB);
      if (sm) histB.push(sm);
      toneUpdate(sm);
      if (tB >= T1_PASS) { playingB = false; syncPlayB(); stopTone(); }
    }
    function drawB() {
      const K = W5Kit.palette();
      const c = SB.ctx, W = SB.w, H = SB.h;
      c.clearRect(0, 0, W, H);
      c.fillStyle = K.paper; c.fillRect(0, 0, W, H);
      const L = LB(), s = (W - 20) / (2 * L), yRoad = H * .74;
      const X = x => W / 2 + x * s, Y = y => yRoad - y * s;
      c.fillStyle = K.pencil; c.globalAlpha = .35; c.fillRect(0, yRoad - 10, W, 20); c.globalAlpha = 1;
      c.strokeStyle = K.sheet; c.setLineDash([10, 8]); c.lineWidth = 2; c.beginPath(); c.moveTo(0, yRoad); c.lineTo(W, yRoad); c.stroke(); c.setLineDash([]);
      const te0 = Math.max(T0_PASS, Math.floor((tB - 1.2) * 10) / 10);
      c.strokeStyle = K.accent; c.lineWidth = W > 520 ? 1.8 : 1.4;
      for (let te = te0; te <= tB + 1e-9; te += .1) {
        const r = C * (tB - te);
        if (r <= 0) continue;
        c.globalAlpha = Math.max(.15, .8 - r / (2.2 * L));
        c.beginPath(); c.arc(X(vB * te), yRoad, r * s, 0, Math.PI * 2); c.stroke();
      }
      c.globalAlpha = 1;
      const ey = Y(d);
      const sc = W > 520 ? 3 : 2;
      if (d > 0) {
        c.strokeStyle = K.pencil; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(X(0), yRoad); c.lineTo(X(0), ey); c.stroke(); c.setLineDash([]);
        W5Kit.label(c, `d = ${fmt(d, 0)} m`, X(0) + 10, (yRoad + ey) / 2 + 5, { font: '13px "STIX Two Text", serif', color: K.text, bg: K.paper });
      }
      drawSprite(c, imgs.ear, X(0), d > 0 ? ey : yRoad - 24, sc);
      const xs = vB * clamp(tB, T0_PASS, T1_PASS);
      drawSprite(c, imgs.amb, X(xs), yRoad - 3, W > 520 ? 2 : 1.5);
      // Bewegungslinien hinter dem Wagen: reine Deko (Fx „voll“, nur beim Abspielen), Position und Zeit der Simulation bleiben unberührt
      if (playingB && tB < T1_PASS && Fx.level() === 'voll') {
        const w = (W > 520 ? 2 : 1.5) * 26, x0 = X(xs) - w / 2 - 4, ph = Math.floor(tB * 12) % 2;
        c.strokeStyle = K.pencil; c.lineWidth = 2; c.globalAlpha = .7;
        for (let i = 0; i < 3; i++) { const y = Math.round(yRoad - 7 + i * 5), len = 10 + ((i + ph) % 2) * 8; c.beginPath(); c.moveTo(Math.round(x0), y); c.lineTo(Math.round(x0 - len), y); c.stroke(); }
        c.globalAlpha = 1;
      }
      W5Kit.label(c, `t = ${fmt(tB, 1)} s`, 8, 18, { font: '13px "STIX Two Text", serif', color: K.text, bg: K.paper });
      W5Kit.label(c, `Ausschnitt ± ${fmt(L, 0)} m`, W - 8, 18, { font: '13px "STIX Two Text", serif', color: K.pencil, align: 'right', bg: K.paper });
    }
    function drawPlotB() {
      const W = 320, H = 200, x0 = 40, x1 = 312;
      const fLo = fDn() - 4, fHi = fUp() + 4;
      const TX = t => x0 + (t - T0_PASS) / (T1_PASS - T0_PASS) * (x1 - x0);
      const FY = f => 96 - (f - fLo) / (fHi - fLo) * 82;
      const AY = a => 190 - a * 62;
      let pf = '', pa = '';
      for (const sm of histB) { pf += `${TX(sm.tr).toFixed(1)},${FY(sm.f).toFixed(1)} `; pa += `${TX(sm.tr).toFixed(1)},${AY(sm.a).toFixed(1)} `; }
      plotB.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Tonhöhe oben, Lautstärke unten, über der Zeit">
        <line x1="${x0}" y1="96" x2="${x1}" y2="96" class="ax"/><line x1="${x0}" y1="12" x2="${x0}" y2="96" class="ax"/>
        <line x1="${x0}" y1="${FY(F_PASS).toFixed(1)}" x2="${x1}" y2="${FY(F_PASS).toFixed(1)}" class="gridl" stroke-dasharray="4 4"/>
        <text x="4" y="${(FY(F_PASS) + 4).toFixed(1)}" class="num">440</text>
        ${locked ? '' : `<text x="4" y="${(FY(fUp()) + 4).toFixed(1)}" class="num">${fmt(fUp(), 0)}</text><text x="4" y="${(FY(fDn()) + 4).toFixed(1)}" class="num">${fmt(fDn(), 0)}</text>`}
        <text x="${x0 + 6}" y="22" class="lab">Tonhöhe f′ in Hz</text>
        <line x1="${TX(0).toFixed(1)}" y1="12" x2="${TX(0).toFixed(1)}" y2="190" class="gridl" stroke-dasharray="3 3"/>
        <text x="${(TX(0) + 4).toFixed(1)}" y="110" class="num">vorbei (t = 0)</text>
        <polyline points="${pf}" fill="none" stroke="var(--red)" stroke-width="2.6"/>
        <line x1="${x0}" y1="190" x2="${x1}" y2="190" class="ax"/><line x1="${x0}" y1="124" x2="${x0}" y2="190" class="ax"/>
        <text x="${x0 + 6}" y="136" class="lab">Lautstärke (relativ)</text>
        <polyline points="${pa}" fill="none" stroke="var(--ink)" stroke-width="2.6"/>
        ${locked ? `<text x="${(x0 + x1) / 2}" y="70" class="lab" text-anchor="middle">erst vorhersagen</text>` : ''}
        <text x="${x1 - 46}" y="186" class="num">Zeit in s</text>
      </svg>`;
    }
    function renderReadB() {
      const sm = histB.length ? histB[histB.length - 1] : null;
      const predOpen = !!(Fl && STEPS[curAt] && STEPS[curAt].lockPlay && Fl.open(curAt));
      readB.innerHTML =
        valBox('f′ am Ohr jetzt', sm ? fmt(sm.f, 1) + ' Hz' : '–', sm ? (sm.cos > .02 ? 'Rettung kommt (Schall von früher)' : sm.cos < -.02 ? 'Rettung fährt weg' : 'Schall von genau querab') : 'noch kein Schall angekommen', true) +
        (predOpen ? valBox('Weit vorher · nachher', '?', 'erst vorhersagen') : valBox('Weit vorher · nachher', `${fmt(fUp(), 1)} · ${fmt(fDn(), 1)} Hz`, 'f·c/(c − v) · f·c/(c + v)'));
      soundNote.textContent = Store.data.settings.sound ? 'Ton ist an: Beim Abspielen hörst du die Vorbeifahrt (440 Hz, verschoben).' : 'Tipp: Schalte auf der Weltkarte „Ton: an“, dann hörst du die Vorbeifahrt.';
      if (tab === 1) ctx.setHelp({ task: 'Simulation: Ein Rettungsauto mit Sirene (f = 440 Hz) fährt mit konstanter Geschwindigkeit geradlinig an einem Ohr vorbei, das im Abstand d neben der Straße steht. Die Luft ruht, c = 343 m/s.', values: { 'Geschwindigkeit der Rettung': `${fmt(vB, 1)} m/s`, 'Abstand des Ohrs zur Straße': `${fmt(d, 0)} m`, 'f′ am Ohr gerade': sm ? fmt(sm.f, 1) + ' Hz' : '–' } });
    }

    /* ---------- Umschalten ---------- */
    function setTab(i) {
      tab = i;
      simA.hidden = ctrlA.hidden = i !== 0;
      simB.hidden = ctrlB.hidden = i !== 1;
      if (i === 1) { stopEar(); drawPlotB(); renderReadB(); } else { playingB = false; syncPlayB(); stopTone(); renderReadA(); }
    }

    /* ---------- Schleife ---------- */
    let acc = 1;
    const stopLoop = loop(dt => {
      if (tab === 0) { stepA(dt); drawA(); } else { stepB(dt); drawB(); }
      acc += dt;
      if (acc >= .2) { acc = 0; if (tab === 0) renderReadA(); else { renderReadB(); if (playingB) drawPlotB(); } }
    });

    restartA();
    setTab(tab);
    ready = true;
    applyStep();
    syncPlayB(); renderReadA(); renderReadB(); drawPlotB();
    return () => {
      stopLoop(); SA.dispose(); SB.dispose(); stopTone(); stopEar();
      SA.cv.removeEventListener('pointerdown', onDown); SA.cv.removeEventListener('pointermove', onMove);
      SA.cv.removeEventListener('pointerup', onUp); SA.cv.removeEventListener('pointercancel', onUp);
    };
  });
})();
