'use strict';
/* =====================================================================
   Welt 8 · Modus 6: Coriolis-Wetterkarte (mit Foucault-Pendel)
   Wetterkarte: Luftpakete im Druckfeld eines Tiefs/Hochs, abgelenkt von
   der Corioliskraft (f = 2·ω_Erde·sin φ), gebremst von Bodenreibung –
   Modell aus KKRot, mit RK4 gerechnet. Foucault: Schwingungsebene dreht
   sich gegenüber dem Boden um 360°·sin φ pro Sterntag.
   Zwei Reiter, je ein Labor (Bühne links, Aufträge rechts) mit eigener
   Fragen-Folge; ein gemeinsamer Fehlerzähler. Der Bonus ist freiwillig.
   ===================================================================== */
(() => {
  const TAU = KKRot.TAU;
  const D = 1.25e6;          // halbe Kartenbreite in m
  const SPEED = 3 * 3600;    // Simulationssekunden pro echter Sekunde (Wetterkarte)
  const DT = 600;            // RK4-Schritt in s

  /* label = Art des Auftrags; setup + todo = Labor einstellen (Beobachtung); Texte für Claude ohne Knöpfe und Regler */
  const WTASKS = [
    { type: 'mcq', m: 'wetter', label: 'Nachgedacht',
      q: 'Auf einer Wetterkarte liegt ein Tief (T): In der Mitte ist der Luftdruck am kleinsten, nach außen steigt er an. In welche Richtung beginnt ruhende Luft zu strömen?',
      opts: [
        { t: 'Zum Tief hin, vom höheren zum tieferen Druck.', ok: true, why: 'Genau. Der Druckunterschied schiebt die Luft vom hohen zum tiefen Druck – also zum Tief hin. Erst danach lenkt die Corioliskraft sie ab.' },
        { t: 'Vom Tief weg, vom tieferen zum höheren Druck.', why: 'Umgekehrt: Luft strömt vom hohen zum tiefen Druck, so wie Luft aus einem Ballon in die Umgebung entweicht.' },
        { t: 'Gar nicht, solange von außen kein Wind weht.', why: 'Der Druckunterschied selbst erzeugt den Wind. Es braucht keinen Wind von außen.' }
      ], hint: 'Luft strömt vom hohen zum tiefen Druck.' },
    { type: 'mcq', m: 'wetter', label: 'Nachgedacht',
      q: 'Auf der Nordhalbkugel strömt Luft auf ein Tief zu. Wohin lenkt die Corioliskraft sie ab, in Strömungsrichtung gesehen?',
      opts: [
        { t: 'Nach rechts.', ok: true, why: 'Genau. Von oben auf den Nordpol gesehen dreht sich die Erde gegen den Uhrzeigersinn – wie eine Drehscheibe, die sich gegen den Uhrzeigersinn dreht. Bewegte Körper werden nach rechts abgelenkt.' },
        { t: 'Nach links.', why: 'Nach links lenkt sie auf der Südhalbkugel ab. Auf der Nordhalbkugel ist es rechts.' },
        { t: 'Gar nicht, Luft ist zu leicht dafür.', why: 'Die Masse kürzt sich: Die Coriolisbeschleunigung $2·v·ω$ ist für Luft genauso groß wie für einen Stein.' }
      ], hint: 'Denk an eine Drehscheibe, die sich gegen den Uhrzeigersinn dreht.' },
    { type: 'mcq', m: 'wetter', label: 'Beobachten', setup: { low: true, phi: 50 }, todo: 'Tipp auf **Karte einstellen** (Tief, 50° N). Die Luftpakete starten dann von selbst.',
      q: 'Auf der Nordhalbkugel (50° N) strömt Luft auf ein Tief zu und wird dabei nach rechts abgelenkt. In welchem Drehsinn umströmt sie das Tief, von oben auf die Karte gesehen?',
      opts: [
        { t: 'Gegen den Uhrzeigersinn.', ok: true, why: 'Genau. Weil jede einströmende Luft nach rechts abbiegt, kreist sie gegen den Uhrzeigersinn ins Tief. Das sieht man auf jeder Wetterkarte von Europa.' },
        { t: 'Im Uhrzeigersinn.', why: 'Im Uhrzeigersinn drehen Tiefs auf der Südhalbkugel. Hier biegt die einströmende Luft nach rechts ab.' },
        { t: 'Gar nicht, sie strömt geradewegs hinein.', why: 'Geradewegs ginge es nur ohne Ablenkung, also am Äquator. Bei 50° N ist die Ablenkung deutlich.' }
      ], hint: 'Jedes Luftpaket biegt auf dem Weg ins Tief nach rechts ab. Welcher Drehsinn entsteht daraus?' },
    { type: 'mcq', m: 'wetter', label: 'Beobachten', setup: { low: true, phi: -45 }, todo: 'Tipp auf **Karte einstellen** (Tief, 45° S).',
      q: 'Auf der Südhalbkugel (45° S) strömt Luft auf ein Tief zu. In welchem Drehsinn umströmt sie das Tief, von oben auf die Karte gesehen?',
      opts: [
        { t: 'Im Uhrzeigersinn.', ok: true, why: 'Genau. Auf der Südhalbkugel lenkt Coriolis nach links ab, darum dreht das Tief im Uhrzeigersinn.' },
        { t: 'Gegen den Uhrzeigersinn.', why: 'Das gilt für die Nordhalbkugel. Im Süden ist die Ablenkung nach links, der Wirbel dreht andersrum.' },
        { t: 'Je nach Jahreszeit einmal so, einmal so.', why: 'Der Drehsinn hängt nur von der Halbkugel ab, nicht von der Jahreszeit.' }
      ], hint: 'Südhalbkugel: Ablenkung nach links.' },
    { type: 'mcq', m: 'wetter', label: 'Beobachten', setup: { low: true, phi: 0 }, todo: 'Tipp auf **Karte einstellen** (Tief, 0° Äquator).',
      q: 'Ein Tief liegt genau am Äquator (φ = 0°). Was passiert mit der Luft, die darauf zuströmt?',
      opts: [
        { t: 'Sie strömt fast geradewegs hinein, es entsteht kein Wirbel.', ok: true, why: 'Genau. Für waagrechte Bewegung ist die Coriolis-Ablenkung am Äquator null (Bonus: Der waagrechte Anteil ist $2·m·v·ω·\\sin φ$). Darum bilden sich in einem Streifen von etwa 5° um den Äquator kaum Wirbelstürme.' },
        { t: 'Sie wirbelt besonders stark, weil die Erde sich dort am schnellsten bewegt.', why: 'Die Bahngeschwindigkeit ist dort zwar am größten, für die Ablenkung zählt aber die Drehung um die senkrechte Achse – und die ist am Äquator null.' },
        { t: 'Sie dreht abwechselnd links und rechts herum.', why: 'Am Äquator gibt es keine waagrechte Ablenkung, also gar keinen Drehsinn.' }
      ], hint: 'Am Äquator liegt die Erdachse parallel zum Boden. Dreht sich der Boden dort um die senkrechte Achse?' },
    { type: 'mcq', m: 'wetter', label: 'Beobachten', setup: { low: false, phi: 50 }, todo: 'Tipp auf **Karte einstellen** (Hoch, 50° N).',
      q: 'Ein Hoch auf der Nordhalbkugel (50° N): In der Mitte ist der Luftdruck am größten, die Luft strömt aus dem Hoch heraus. In welchem Drehsinn umströmt sie das Hoch, von oben gesehen?',
      opts: [
        { t: 'Im Uhrzeigersinn.', ok: true, why: 'Genau. Die Luft strömt nach außen und wird nach rechts abgelenkt – so entsteht ein Wirbel im Uhrzeigersinn. Hochs drehen also andersrum als Tiefs.' },
        { t: 'Gegen den Uhrzeigersinn, wie ein Tief.', why: 'Beim Hoch strömt die Luft nach außen. Nach rechts abgelenkt ergibt das den umgekehrten Drehsinn wie beim Tief.' },
        { t: 'Gar nicht, Hochs haben keinen Wind.', why: 'Auch aus einem Hoch strömt Luft – und wird abgelenkt.' }
      ], hint: 'Luft strömt hinaus und biegt nach rechts ab.' },
    { type: 'num', m: 'wetter', label: 'Rechnen',
      q: 'Die Erde dreht sich in $T = 24\\,\\text{h}$ einmal um ihre Achse. Berechne ihre Winkelgeschwindigkeit $ω$ in 1/s.',
      unit: '1/s', answer: KKRot.TAU / 86400,
      checks: W8.checksOf([
        { value: KKRot.TAU / 24, msg: '$T$ steht in Stunden. In Sekunden: $24\\,\\text{h} = 86\\,400\\,\\text{s}$.' },
        { value: KKRot.TAU / 1440, msg: 'Das ist mit $T$ in Minuten gerechnet. In Sekunden: $T = 86\\,400\\,\\text{s}$.' },
        { value: 1 / 86400, msg: 'Da fehlt das $2π$: $ω = \\frac{2π}{T}$.' }
      ]),
      hint: '$ω = \\frac{2π}{T}$ mit $T$ in Sekunden.',
      solution: '$T = 24·3600\\,\\text{s} = 86\\,400\\,\\text{s}$, $ω = \\frac{2π}{T} = \\frac{2π}{86\\,400\\,\\text{s}} ≈ 7{,}27·10^{−5}\\,\\text{1/s}$',
      explain: 'Bonus: Gegenüber den Sternen braucht die Erde für eine Drehung nur 23 h 56 min (Sterntag), damit ist $ω ≈ 7{,}29·10^{−5}\\,\\text{1/s}$.' },
    { type: 'num', m: 'wetter', label: 'Rechnen',
      q: 'In einer Badewanne strömt Wasser mit $v = 0{,}1\\,\\text{m/s}$ zum Abfluss. Schätze die Coriolisbeschleunigung ab: $a = 2·v·ω$ mit $ω_{Erde} = 7{,}27·10^{−5}\\,\\text{1/s}$. Gib $a$ in m/s² an.',
      unit: 'm/s²', answer: 2 * .1 * 7.27e-5, rel: .035,
      checks: W8.checksOf([
        { value: .1 * 7.27e-5, msg: 'Der Faktor 2 fehlt: $a = 2·v·ω$.' },
        { value: 2 * .1 * 7.27e-5 * 9.81, msg: 'Nicht mit $g$ multiplizieren: $a = 2·v·ω$ ist schon die Beschleunigung.' }
      ]),
      hint: 'Setz $v = 0{,}1\\,\\text{m/s}$ und $ω_{Erde}$ in $a = 2·v·ω$ ein.',
      solution: '$a = 2·v·ω = 2·0{,}1\\,\\text{m/s}·7{,}27·10^{−5}\\,\\text{1/s} ≈ 1{,}45·10^{−5} ≈ 1{,}5·10^{−5}\\,\\text{m/s}^2$',
      explain: 'Das ist rund ein Millionstel von $g = 9{,}81\\,\\text{m/s}^2$ – viel zu wenig gegen Restströmungen und die Form der Wanne. Den Drehsinn eines Badewannen-Wirbels bestimmt Coriolis nicht: ein **Mythos**.' }
  ];
  const FTASKS = [
    { type: 'mcq', m: 'wetter', label: 'Nachgedacht', setup: { phi: 48.9 }, todo: 'Mit **Pendel einstellen** steht Paris bereit. Schau eine Weile zu.',
      q: 'Foucault ließ 1851 im Panthéon in Paris ein 67 m langes Pendel schwingen. Seine Schwingungsebene drehte sich langsam gegenüber dem Boden. Warum?',
      opts: [
        { t: 'Das Pendel behält seine Schwingungsebene, die Erde dreht sich darunter weg.', ok: true, why: 'Genau. Auf das Pendel wirkt keine Kraft, die seine Ebene drehen würde. Der Boden dreht sich mit der Erde – ein Nachweis der Erdrotation ohne Blick zum Himmel.' },
        { t: 'Der Luftzug im großen Gebäude dreht das Pendel langsam immer weiter.', why: 'Luftzug wäre zufällig, die Drehung ist aber gleichmäßig und überall auf der Nordhalbkugel im Uhrzeigersinn. Ursache ist die Erddrehung.' },
        { t: 'Das lange Seil verdrillt sich und dreht das Pendel dabei mit.', why: 'Foucault hängte das Pendel so auf, dass es frei in jeder Ebene schwingen kann. Die Drehung kommt von der Erde.' }
      ], hint: 'Was dreht sich – das Pendel oder der Boden?' },
    { type: 'mcq', m: 'wetter', label: 'Beobachten', setup: { phi: 90 }, todo: 'Tipp auf **Pendel einstellen** (Nordpol). Die Zeit läuft dann von selbst.',
      q: 'Am Nordpol schwingt ein Foucault-Pendel. In welche Richtung dreht sich seine Schwingungsebene gegenüber dem Boden, von oben gesehen?',
      opts: [
        { t: 'Im Uhrzeigersinn.', ok: true, why: 'Genau. Die Erde dreht sich (von oben auf den Nordpol gesehen) gegen den Uhrzeigersinn unter dem Pendel weg – relativ zum Boden dreht sich die Ebene darum im Uhrzeigersinn.' },
        { t: 'Gegen den Uhrzeigersinn.', why: 'Gegen den Uhrzeigersinn dreht sich die Erde selbst. Die Schwingungsebene bleibt zurück, also dreht sie sich relativ zum Boden andersrum.' },
        { t: 'Gar nicht.', why: 'Am Pol ist die Drehung sogar am schnellsten: einmal pro Tag.' }
      ], hint: 'Die Erde dreht sich unter dem Pendel gegen den Uhrzeigersinn.' },
    { type: 'num', m: 'wetter', label: 'Beobachten', setup: { phi: 90 }, todo: 'Mit **Pendel einstellen** steht der Nordpol bereit. Lies an der Uhr ab, wann sich die Ebene einmal ganz gedreht hat – oder überleg es dir.',
      q: 'Am Nordpol schwingt ein Foucault-Pendel. Nach wie vielen Stunden hat sich seine Schwingungsebene gegenüber dem Boden einmal ganz (um 360°) gedreht? Gib die Zeit in h an.',
      unit: 'h', answer: 24,
      checks: W8.checksOf([
        { value: 12, msg: 'Nach 12 h hat sich die Ebene erst um 180° gedreht. Gefragt ist eine volle Drehung um 360°.' },
        { value: 1, msg: 'So schnell geht es nicht: Am Pol dreht sich die Erde unter dem Pendel einmal pro Tag.' }
      ]),
      hint: 'Am Pol dreht sich die Erde unter dem Pendel genau einmal pro Erddrehung.',
      solution: 'Am Pol dreht sich der Boden einmal pro Erddrehung unter dem Pendel weg: $T = T_{Erde} ≈ 24\\,\\text{h}$ (Bonus: genau ein Sterntag, 23 h 56 min).',
      explain: 'Bonus: Genau ein Sterntag, 23 h 56 min – auf ganze Stunden gerundet 24 h.' },
    { type: 'mcq', m: 'wetter', label: 'Beobachten', setup: { phi: 0 }, todo: 'Tipp auf **Pendel einstellen** (Äquator).',
      q: 'Am Äquator schwingt ein Foucault-Pendel. Was passiert mit seiner Schwingungsebene gegenüber dem Boden?',
      opts: [
        { t: 'Sie dreht sich gar nicht.', ok: true, why: 'Genau. Am Äquator dreht sich der Boden nicht um die senkrechte Achse – die Schwingungsebene bleibt stehen. Je näher am Pol, desto schneller dreht sie sich.' },
        { t: 'Sie dreht sich am schnellsten, in 24 Stunden einmal.', why: 'Am schnellsten ist es an den Polen. Am Äquator dreht sich der Boden nicht unter dem Pendel weg.' },
        { t: 'Sie dreht sich im Uhrzeigersinn, nur langsamer als am Pol.', why: 'Langsamer wird es Richtung Äquator – genau am Äquator dreht sie sich gar nicht mehr.' }
      ], hint: 'Dreht sich der Boden am Äquator um die senkrechte Achse unter dem Pendel weg?' }
  ];
  const BONUS = { q: 'In Wien ($φ = 48{,}2°$) dauert eine volle Drehung der Schwingungsebene eines Foucault-Pendels $T ≈ \\frac{24\\,\\text{h}}{\\sin φ}$. Berechne $T$ in Stunden.',
    unit: 'h', answer: 24 / Math.sin(48.2 * Math.PI / 180),
    checks: [{ value: 24 * Math.sin(48.2 * Math.PI / 180), msg: 'Durch $\\sin φ$ teilen, nicht multiplizieren: Abseits des Pols dauert es **länger** als 24 h.' }, { value: 24 / Math.cos(48.2 * Math.PI / 180), msg: 'Es ist der Sinus der Breite, nicht der Kosinus.' }],
    hint: '$\\sin 48{,}2° ≈ 0{,}745$.', solution: '$T ≈ \\frac{24\\,\\text{h}}{\\sin 48{,}2°} ≈ \\frac{24\\,\\text{h}}{0{,}745} ≈ 32{,}2\\,\\text{h}$ (mit dem Sterntag 32,1 h).' };

  function render(root, ctx) {
    const KEY = 'w8/wetter';
    const part = () => Store.data.parts[KEY] || {};
    const P0 = part();
    // Zwischenstand vorhanden → weiter; fertig und ohne Zwischenstand → alles gelöst ansehen (nichts wird gespeichert)
    const has = Number.isInteger(P0.wn);
    const readOnly = !has && ctx.done();
    let wn = readOnly ? WTASKS.length : has ? clamp(P0.wn, 0, WTASKS.length) : 0;
    let fn = readOnly ? FTASKS.length : has && Number.isInteger(P0.fn) ? clamp(P0.fn, 0, FTASKS.length) : 0;
    let mistakes = has ? Math.max(0, Math.floor(+P0.mistakes || 0)) : 0, ended = false;
    let bonusSolved = has && !!P0.bonus;
    const at = { w: has ? P0.wat : null, f: has ? P0.fat : null };
    const rev = { w: new Set(has && Array.isArray(P0.rw) ? P0.rw : []), f: new Set(has && Array.isArray(P0.rf) ? P0.rf : []) };
    const st = { low: P0.low !== false, phi: Number.isFinite(P0.phi) ? clamp(P0.phi, -70, 70) : 50, fphi: Number.isFinite(P0.fphi) ? clamp(P0.fphi, -90, 90) : 48.9, tab: P0.tab === 1 ? 1 : 0 };
    const put = () => {
      if (ended || readOnly) return;
      Store.data.parts[KEY] = { wn, fn, wat: Number.isInteger(at.w) ? at.w : 0, fat: Number.isInteger(at.f) ? at.f : 0, mistakes, rw: [...rev.w], rf: [...rev.f], bonus: bonusSolved, low: st.low, phi: st.phi, fphi: st.fphi, tab: st.tab };
      Store.save();
    };
    const tally = h('p', { class: 'muted w8-tally', 'aria-live': 'polite' });
    const showTally = () => { tally.textContent = readOnly ? 'Schon geschafft: Alle Aufträge sind gelöst und lassen sich hier ansehen.' : mistakes ? `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'}` : 'Noch kein Fehler.'; };
    const miss = d => { if (!d || ended || readOnly) return; mistakes += d; showTally(); put(); };
    showTally();

    let cleanup = null, refresh = () => {};
    const body = h('div', { class: 'stack' });
    const tabBar = tabs([{ label: 'Wetterkarte', done: wn >= WTASKS.length }, { label: 'Foucault-Pendel', done: fn >= FTASKS.length }], i => { st.tab = i; put(); show(); }, st.tab);
    root.append(tabBar, body);

    function restart() { Sound.play('click'); Store.data.parts[KEY] = { wn: 0, fn: 0, mistakes: 0, tab: 0 }; Store.save(); Router.render(); }
    const goTab = i => { Sound.play('click'); tabBar.select(i); st.tab = i; put(); show(); };

    /** Nach dem letzten Auftrag eines Reiters: weiter zum anderen Reiter oder „Fertig“ */
    function allDoneRow(tabIdx) {
      return (last, fresh) => {
        if (fresh) tabBar.markDone(tabIdx);
        if (readOnly) {
          if (!fresh) last.add(h('div', { class: 'note stack-s' }, h('div', { html: rich('**Alles gelöst.** Mit „Zurück“ kannst du jeden Auftrag nochmal ansehen und dazu Claude fragen.') }),
            h('div', { class: 'row' }, h('button', { class: 'btn small', type: 'button', onclick: restart }, 'Nochmal von vorne'))));
          return;
        }
        if (ended) return;
        const otherDone = tabIdx === 0 ? fn >= FTASKS.length : wn >= WTASKS.length;
        if (!otherDone) {
          last.add(h('div', { class: 'note stack-s' },
            h('div', { html: rich(tabIdx === 0 ? '**Wetterkarte geschafft.** Jetzt fehlt noch das Foucault-Pendel.' : '**Foucault-Pendel geschafft.** Jetzt fehlt noch die Wetterkarte.') }),
            h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: () => goTab(1 - tabIdx) }, tabIdx === 0 ? 'Weiter: Foucault-Pendel' : 'Weiter: Wetterkarte'))));
          return;
        }
        const fin = h('button', { class: 'btn primary', type: 'button' }, 'Fertig');
        fin.addEventListener('click', () => {
          if (ended) return;
          ended = true; fin.disabled = true;
          ctx.finish(starsFrom(mistakes, 1, 3), `Wetterkarte und Foucault-Pendel geschafft! ${mistakes ? `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'}.` : 'Alles auf Anhieb richtig.'} Die Corioliskraft und $ω_{Erde}$ stehen jetzt im Formelheft.`);
          Progress.clearPart('w8', 'wetter');
        });
        last.add(h('div', { class: 'row' }, fin));
        if (fresh) setTimeout(() => fin.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' }), 60);
      };
    }
    /** Fragen-Folge eines Reiters: eine Frage pro Screen, Fehlversuche zählen sofort (liveMiss) */
    function taskFlow(list, key, setupLabel, applySetup, tabIdx) {
      const make = (j, done, next) => {
        const T = list[j];
        const nx = shown => { if (shown === true) rev[key].add(j); next(); };
        const card = T.type === 'mcq'
          ? mcq({ q: T.q, label: T.label, opts: T.opts, hint: T.hint, done, onDone: () => nx() })
          : numq({ q: T.q, label: T.label, unit: T.unit, answer: T.answer, rel: T.rel, checks: T.checks, hint: T.hint, solution: T.solution, explain: T.explain || '',
            done: done && rev[key].has(j) ? 'shown' : done, onDone: (first, m, shown) => nx(shown) });
        if (T.setup && !done) {
          card.insertBefore(h('div', { class: 'stack-s' }, T.todo ? h('p', { class: 'muted', html: rich(T.todo) }) : null,
            h('div', { class: 'row' }, h('button', { class: 'btn small', type: 'button', onclick: () => { applySetup(T.setup); Sound.play('click'); } }, setupLabel))),
          card.querySelector('.opts, .num-row'));
        }
        W8.own(card); // die Aufgabe steht vollständig im Text; die Einstellungen am Labor gehören nicht dazu
        if (!done && !readOnly) liveMiss(card, miss);
        return card;
      };
      const n0 = key === 'w' ? wn : fn;
      return qFlow({
        label: 'Auftrag', total: list.length, solved: n0, at: Number.isInteger(at[key]) ? at[key] : null, make,
        save: ({ n, at: a }) => { if (key === 'w') wn = n; else fn = n; at[key] = a; put(); refresh(); },
        onAll: allDoneRow(tabIdx)
      });
    }

    function show() {
      if (cleanup) { cleanup(); cleanup = null; }
      body.innerHTML = '';
      cleanup = st.tab === 0 ? weather() : foucault();
    }
    // Bühnen mit Platz für Legende und Kopfzeile (nebeneinander am Laptop: ganz auf dem Schirm)
    const hemiOf = phi => phi > .5 ? 'Nordhalbkugel' : phi < -.5 ? 'Südhalbkugel' : '';
    const stageH = () => {
      const sp = body.querySelector('.lab-split'), ih = window.innerHeight || 800;
      return sp && sp.clientWidth < 820 ? Math.min(360, Math.max(280, ih * .45)) : Math.max(280, Math.min(520, ih - 230));
    };

    /* ================= Wetterkarte ================= */
    function weather() {
      const stage = h('div', { class: 'w8-stage' });
      const runBtn = h('button', { class: 'btn primary', type: 'button' }, 'Start');
      const resetBtn = h('button', { class: 'btn small', type: 'button' }, 'Neu');
      const kindSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Druckgebiet' });
      [[true, 'Tief (T)'], [false, 'Hoch (H)']].forEach(([v, l]) => {
        const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(st.low === v) }, l);
        b.addEventListener('click', () => { st.low = v; syncKind(); reset(); put(); Sound.play('click'); });
        kindSeg.append(b);
      });
      const syncKind = () => $$('.chip', kindSeg).forEach((x, i) => x.setAttribute('aria-pressed', String((i === 0) === st.low)));
      const phiSl = W8.fineSlider({ id: 'w8-phi', label: 'Breite $φ$', min: -70, max: 70, step: 5, value: st.phi, show: v => W8.lat(v), oninput: v => { st.phi = v; reset(); put(); } });
      const liveP = h('p', { class: 'w8-live', 'aria-live': 'polite' });
      const controls = h('div', { class: 'sheet stack-s w8-controls' }, h('div', { class: 'row' }, runBtn, resetBtn), h('span', { class: 'pixel w8-cap' }, 'Druckgebiet'), kindSeg, phiSl, liveP,
        h('p', { class: 'muted w8-small', html: rich('Modell: Druckkraft zum tiefen Druck, Corioliskraft, Bodenreibung. Zeitraffer: 1 s = 3 h. Das Windrauschen ist nur Stimmung: Es zeigt nicht, wie stark der Wind weht.') }));
      const legend = h('div', { class: 'w8-legend', html: `
        <span><svg width="30" height="10" aria-hidden="true"><line x1="1" y1="5" x2="29" y2="5" class="w8-st-acc"/></svg> Spur eines Luftpakets</span>
        <span><svg width="30" height="10" aria-hidden="true"><line x1="1" y1="5" x2="29" y2="5" class="st-ink"/></svg> Druckkraft</span>
        <span><svg width="30" height="10" aria-hidden="true"><line x1="1" y1="5" x2="29" y2="5" class="st-red dash"/></svg> Corioliskraft (Scheinkraft)</span>` });
      let running = false;
      const F = taskFlow(WTASKS, 'w', 'Karte einstellen', su => {
        Object.assign(st, su); phiSl.set(st.phi); syncKind(); reset(); put();
        running = true; runBtn.textContent = 'Pause';
        stage.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
      }, 0);
      body.append(
        h('p', { class: 'muted', html: rich('Draufsicht auf eine Wetterkarte, 2500 km breit. Die Ringe sind **Isobaren** (Linien gleichen Luftdrucks, in hPa). Die Luftpakete starten in Ruhe.') }),
        labSplit([stage, legend], [controls, tally, F.el], [stage, controls, legend, tally, F.el]),
        why('**Warum dreht sich ein Tief?** Luft strömt vom hohen zum tiefen Druck, also zum Tief hin. Die Erde dreht sich unter der strömenden Luft weg: Auf der Nordhalbkugel wird die Luft nach **rechts** abgelenkt, auf der Südhalbkugel nach **links**. Die nach rechts abbiegende Luft kreist gegen den Uhrzeigersinn ins Tief. Beim Hoch strömt die Luft hinaus – der Drehsinn ist umgekehrt.<br>**Äquator:** Der waagrechte Anteil der Corioliskraft ist (Bonus) $2·m·v·ω·\\sin φ$ – bei $φ = 0°$ null.<br>**Badewanne:** $a = 2·v·ω ≈ 10^{−5}\\,\\text{m/s}^2$ – viel zu schwach. Den Drehsinn bestimmen Restströmungen und die Form der Wanne.', 'Warum? (Wetterkarte)'));

      const S = makeCanvas(stage, 1, stageH);
      let parcels = [], simT = 0, acc = 0;
      function spawn(i, n) {
        const a = (i / n) * TAU + Math.random() * .3;
        const r = st.low ? D * (.72 + .2 * Math.random()) : D * (.08 + .14 * Math.random());
        return { x: r * Math.cos(a), y: r * Math.sin(a), vx: 0, vy: 0, age: 0, trail: [] };
      }
      function reset() {
        parcels = Array.from({ length: 14 }, (_, i) => spawn(i, 14));
        simT = 0; acc = 0;
        update();
      }
      runBtn.addEventListener('click', () => { running = !running; runBtn.textContent = running ? 'Pause' : 'Start'; Sound.play('click'); });
      resetBtn.addEventListener('click', () => { reset(); Sound.play('click'); });
      function update() {
        const f = KKRot.coriolisParam(st.phi), s = Math.sin(st.phi * Math.PI / 180), hemi = hemiOf(st.phi);
        // f enthält ω_Erde: erst nach dem Auftrag „ω der Erde“ als Zahl (sonst stünde bei 30° die Antwort da)
        const fTex = readOnly || wn > 6 ? (Math.abs(f) < 1e-12 ? '0' : KKRot.sciTex(f, 3)) + '\\,\\text{1/s}' : '2·ω_{Erde}·' + (Math.abs(s) < 1e-9 ? '0' : s < 0 ? '(−' + fmt(-s, 2) + ')' : fmt(s, 2));
        liveP.innerHTML = rich(`Breite: **${W8.lat(st.phi)}**${hemi ? ` (${hemi})` : ''}<br><span class="muted">Bonus: Coriolis-Parameter $f = 2·ω_{Erde}·\\sin φ$, hier $f = ${fTex}$</span>`);
        ctx.setHelp({ task: 'Luft strömt in ein Tiefdruckgebiet hinein bzw. aus einem Hochdruckgebiet heraus und wird dabei von der Corioliskraft abgelenkt (Draufsicht wie auf einer Wetterkarte).', values: { Druckgebiet: st.low ? 'Tief' : 'Hoch', 'geografische Breite': W8.lat(st.phi) } });
      }
      refresh = update;
      let arrived = false;
      function step(dt) {
        const o = { low: st.low, phi: st.phi };
        parcels = parcels.map((p, i) => {
          let q = Object.assign(KKRot.airStep(p, dt, o), { age: p.age + dt, trail: p.trail });
          if (Math.floor(q.age / 1800) !== Math.floor(p.age / 1800)) { q.trail.push([q.x, q.y]); if (q.trail.length > 44) q.trail.shift(); }
          const r = Math.hypot(q.x, q.y);
          if ((st.low && r < .05 * D) || (!st.low && r > 1.05 * D) || q.age > 4 * 86400) {
            if (i === 0 && q.age <= 4 * 86400) arrived = true;   // Ereignis für den Klang (markiertes Paket am Ziel)
            q = spawn(i, parcels.length);
          }
          return q;
        });
      }
      function draw() {
        const k = W8.colors(); // bei jedem Bild neu: Tag/Nacht kann bei offenem Modus wechseln
        const W = S.w, H = S.h, c = S.ctx, sc = Math.min(W, H) / 2 / D, cx = W / 2, cy = H / 2;
        const P = (x, y) => [cx + x * sc, cy - y * sc];
        c.clearRect(0, 0, W, H);
        c.fillStyle = k.paper; c.fillRect(0, 0, W, H);
        // Isobaren
        const ps = st.low ? [999, 1003, 1007, 1011] : [1031, 1027, 1023, 1019];
        c.save(); c.strokeStyle = k.acc; c.globalAlpha = .7; c.lineWidth = 1.6;
        for (const Pv of ps) {
          const r = KKRot.isobarRadius(Pv, st.low) * sc;
          if (!Number.isFinite(r)) continue;
          c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke();
        }
        c.restore();
        for (const Pv of ps) {
          const r = KKRot.isobarRadius(Pv, st.low) * sc;
          if (Number.isFinite(r) && r > 24) W8.labelCv(c, String(Pv), cx + r * .72, cy - r * .72, { col: k.acc, bg: k.paper, font: '12px "STIX Two Text", serif', align: 'center' });
        }
        c.save(); c.font = '700 26px "Pixelify Sans", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = st.low ? k.red : k.ink; c.fillText(st.low ? 'T' : 'H', cx, cy); c.restore();
        // Spuren und Pakete
        c.save(); c.strokeStyle = k.acc; c.lineWidth = 2; c.lineJoin = 'round';
        for (const p of parcels) {
          if (p.trail.length < 1) continue;
          c.beginPath();
          p.trail.forEach(([x, y], i) => { const [a, b] = P(x, y); if (i) c.lineTo(a, b); else c.moveTo(a, b); });
          const [a, b] = P(p.x, p.y); c.lineTo(a, b);
          c.stroke();
        }
        c.restore();
        parcels.forEach((p, i) => {
          const [a, b] = P(p.x, p.y);
          c.fillStyle = i === 0 ? k.red : k.ink;
          c.beginPath(); c.arc(a, b, i === 0 ? 6 : 3.5, 0, TAU); c.fill();
        });
        // Kräfte am markierten Paket (pro kg)
        const p = parcels[0], [a0, b0] = P(p.x, p.y);
        const all = KKRot.airAcc(p.x, p.y, p.vx, p.vy, { low: st.low, phi: st.phi, k: 0 });
        const f = KKRot.coriolisParam(st.phi);
        const cor = { x: f * p.vy, y: -f * p.vx };
        const pr = { x: all.x - cor.x, y: all.y - cor.y };
        const draw1 = (v, col, dash) => { const m = Math.hypot(v.x, v.y); if (m * 4e4 < 4) return; const L = Math.min(80, m * 4e4), an = Math.atan2(v.y, v.x); W8.arrowCv(c, a0, b0, a0 + L * Math.cos(an), b0 - L * Math.sin(an), { col, w: 2.4, dash }); };
        draw1(pr, k.ink, null);
        draw1(cor, k.red, [5, 4]);
        // Beschriftung
        W8.labelCv(c, hemiOf(st.phi) ? `${hemiOf(st.phi)} · ${W8.lat(st.phi)}` : W8.lat(st.phi), 8, 14, { col: k.ink, bg: k.paper, font: '600 13px "Pixelify Sans", monospace' });
        W8.labelCv(c, `t = ${W8.hours(simT / 3600)}`, W - 8, 14, { col: k.text, bg: k.paper, font: W8.NUM, align: 'right' });
        W8.labelCv(c, '1000 km', 14, H - 14, { col: k.pencil, bg: k.paper, font: '12px "Patrick Hand", cursive' });
        c.save(); c.strokeStyle = k.pencil; c.lineWidth = 2; c.beginPath(); c.moveTo(70, H - 14); c.lineTo(70 + 1e6 * sc, H - 14); c.stroke(); c.restore();
      }
      reset();
      let wind = null; // Atmosphäre: Wind rauscht, solange die Luft strömt
      const stop = loop(dt => {
        if (running) {
          acc += dt * SPEED;
          let guard = 0;
          while (acc >= DT && guard++ < 40) { step(DT); acc -= DT; simT += DT; }
          if (!wind) wind = Sound.hold('w8Wind');
          if (arrived) { arrived = false; Sound.play('w8Arrive'); }
        } else if (wind) { wind.stop(); wind = null; }
        draw();
      });
      return () => { stop(); S.dispose(); if (wind) wind.stop(); };
    }

    /* ================= Foucault-Pendel ================= */
    function foucault() {
      const stage = h('div', { class: 'w8-stage' });
      const runBtn = h('button', { class: 'btn primary', type: 'button' }, 'Start');
      const resetBtn = h('button', { class: 'btn small', type: 'button' }, 'Zurücksetzen');
      const phiSl = W8.fineSlider({ id: 'w8-fphi', label: 'Breite $φ$', min: -90, max: 90, step: 1, value: st.fphi, show: v => W8.lat(v), oninput: v => { st.fphi = v; reset(); put(); } });
      const presets = h('div', { class: 'seg', role: 'group', 'aria-label': 'Orte' });
      [['Nordpol', 90], ['Paris', 48.9], ['Wien', 48.2], ['Äquator', 0], ['Südpol', -90]].forEach(([l, v]) => presets.append(h('button', { class: 'chip', type: 'button', onclick: () => { setPhi(v); Sound.play('click'); } }, l)));
      const liveP = h('p', { class: 'w8-live', 'aria-live': 'polite' });
      const controls = h('div', { class: 'sheet stack-s w8-controls' }, h('div', { class: 'row' }, runBtn, resetBtn), h('span', { class: 'pixel w8-cap' }, 'Orte'), presets, phiSl, liveP,
        h('p', { class: 'muted w8-small' }, 'Zeitraffer: 1 s = 1 h. Gezeichnet ist die Schwingungsebene von oben; die dünnen Linien zeigen sie zu jeder vollen Stunde.'));
      let t = 0, running = false;
      const F = taskFlow(FTASKS, 'f', 'Pendel einstellen', su => {
        setPhi(su.phi); running = true; runBtn.textContent = 'Pause';
        stage.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
      }, 1);
      // Bonus (freiwillig): erst nach den vier Aufträgen, Fehlversuche kosten nichts
      const bonusSlot = h('div', { class: 'stack-s' });
      const addBonus = () => {
        if (bonusSlot.firstChild || fn < FTASKS.length) return;
        bonusSlot.append(W8.own(numq({ q: BONUS.q, label: 'Bonus (freiwillig)', unit: BONUS.unit, answer: BONUS.answer, checks: W8.checksOf(BONUS.checks), hint: BONUS.hint, solution: BONUS.solution, countReveal: false,
          done: bonusSolved, onDone: () => { bonusSolved = true; put(); update(); } })));
      };
      body.append(
        W8.say(W8.FOU, 'Paris, 1851: Mein Pendel im Panthéon ist 67 m lang, die Kugel wiegt 28 kg. Schaut genau hin, was mit der Schwingungsebene passiert, während die Stunden vergehen!'),
        labSplit([stage], [controls, tally, F.el, bonusSlot]),
        why('**Foucault-Pendel:** Ein langes, frei aufgehängtes Pendel hält seine Schwingungsebene, der Boden dreht sich darunter weg. Am Pol bleibt die Ebene dabei gegenüber den Sternen fest, und der Boden dreht sich einmal pro Sterntag (Bonus: 23 h 56 min) ganz darunter weg. Abseits des Pols dreht sich der Boden langsamer unter dem Pendel weg, eine volle Drehung dauert länger. Auf der Nordhalbkugel dreht sich die Ebene relativ zum Boden im Uhrzeigersinn, auf der Südhalbkugel gegen den Uhrzeigersinn, am Äquator gar nicht.<br>**Bonus:** Bei der Breite $φ$ dauert eine volle Drehung $T ≈ \\frac{24\\,\\text{h}}{\\sin φ}$ (genauer: Sterntag/$\\sin φ$).<br>Wie lange über die Erddrehung gestritten wurde, kommt in **Welt 9**.', 'Warum? (Foucault)'));
      addBonus();

      const S = makeCanvas(stage, .86, stageH);
      function setPhi(v) { st.fphi = v; phiSl.set(v); reset(); put(); }
      function reset() { t = 0; update(); }
      runBtn.addEventListener('click', () => { running = !running; runBtn.textContent = running ? 'Pause' : 'Start'; Sound.play('click'); });
      resetBtn.addEventListener('click', () => { reset(); Sound.play('click'); });
      const fullEl = h('strong', { class: 'w8-full' });
      const fullP = h('p', { class: 'w8-live' }, 'Volle Drehung nach ', fullEl);
      let fullShown = false;
      function update() {
        const Tp = KKRot.foucaultPeriodH(st.fphi);
        // Die Dauer einer vollen Drehung steht erst nach dem Bonus da (sonst wäre er schon beantwortet)
        liveP.innerHTML = rich(`Drehung nach $${fmt(t, 1)}\\,\\text{h}$: $${fmt(Math.abs(KKRot.foucaultRate(st.fphi) * t), 1)}°$`);
        // Volle Drehung: eigene Zeile, zählt beim ersten Erscheinen kurz hoch (nur Anzeige, der Wert bleibt exakt)
        if (bonusSolved) {
          if (!fullP.isConnected) liveP.after(fullP);
          const txt = v => (Number.isFinite(Tp) ? fmt(v, 1) + ' h' : '∞');
          if (!fullShown) { fullShown = true; Fx.countUp(fullEl, 0, Number.isFinite(Tp) ? Tp : 0, { ms: 600, fmt: txt }).then(() => { fullEl.textContent = txt(KKRot.foucaultPeriodH(st.fphi)); }); }
          else if (fullEl.dataset.tp !== String(Tp)) fullEl.textContent = txt(Tp);
          fullEl.dataset.tp = String(Tp);
        }
        ctx.setHelp({ task: 'Foucault-Pendel an verschiedenen Orten der Erde: Die Schwingungsebene dreht sich langsam gegenüber dem Boden.', values: { 'geografische Breite': W8.lat(st.fphi) } });
      }
      refresh = () => { addBonus(); update(); };
      function draw() {
        const k = W8.colors(); // bei jedem Bild neu: Tag/Nacht kann bei offenem Modus wechseln
        const W = S.w, H = S.h, c = S.ctx, cx = W / 2, cy = H / 2 + 6, R = Math.min(W, H) * .4;
        c.clearRect(0, 0, W, H);
        c.fillStyle = k.paper; c.fillRect(0, 0, W, H);
        c.save(); c.fillStyle = k.sheet; c.strokeStyle = k.text; c.lineWidth = 2.5;
        c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill(); c.stroke();
        c.strokeStyle = k.pencil; c.lineWidth = 1.2;
        for (let d = 0; d < 360; d += 15) {
          const a = d * Math.PI / 180, r1 = R * (d % 90 ? .94 : .88);
          c.beginPath(); c.moveTo(cx + r1 * Math.cos(a), cy - r1 * Math.sin(a)); c.lineTo(cx + R * Math.cos(a), cy - R * Math.sin(a)); c.stroke();
        }
        c.restore();
        const rate = KKRot.foucaultRate(st.fphi) * Math.PI / 180; // rad pro h, + = im Uhrzeigersinn
        const ang = h0 => Math.PI / 2 - rate * h0;                // Winkel am Bildschirm (mathematisch)
        c.save(); c.strokeStyle = k.ink; c.globalAlpha = .28; c.lineWidth = 1.4;
        for (let hh = 0; hh <= Math.floor(t + 1e-9); hh++) {
          const a = ang(hh);
          c.beginPath(); c.moveTo(cx - R * .92 * Math.cos(a), cy + R * .92 * Math.sin(a)); c.lineTo(cx + R * .92 * Math.cos(a), cy - R * .92 * Math.sin(a)); c.stroke();
        }
        c.restore();
        const a = ang(t);
        const ex = R * .92 * Math.cos(a), ey = R * .92 * Math.sin(a);
        W8.arrowCv(c, cx - ex * .1, cy + ey * .1, cx + ex, cy - ey, { col: k.ink, w: 3 });
        W8.arrowCv(c, cx + ex * .1, cy - ey * .1, cx - ex, cy + ey, { col: k.ink, w: 3 });
        c.fillStyle = k.beam; c.strokeStyle = k.text; c.lineWidth = 1.5;
        c.beginPath(); c.arc(cx, cy, 8, 0, TAU); c.fill(); c.stroke();
        W8.labelCv(c, `${W8.lat(st.fphi)}`, 8, 14, { col: k.ink, bg: k.paper, font: '600 13px "Pixelify Sans", monospace' });
        W8.labelCv(c, `t = ${fmt(t, 1)} h`, W - 8, 14, { col: k.text, bg: k.paper, font: W8.NUM, align: 'right' });
        W8.labelCv(c, 'Schwingungsebene, von oben', cx, H - 10, { col: k.pencil, bg: k.paper, align: 'center', font: '12px "Patrick Hand", cursive' });
      }
      reset();
      let acc = 0;
      const stop = loop(dt => {
        if (running) {
          const t0 = t;
          t += dt; if (t > 72) t = 72; acc += dt; if (acc > .2) { acc = 0; update(); }
          // Klang folgt dem Bild: Tick bei jedem vollen Stunden-Strich, Glocke bei jeder vollen Drehung (360°)
          if (Math.floor(t) !== Math.floor(t0)) Sound.play('w8Hour');
          const turn = Math.abs(KKRot.foucaultRate(st.fphi));
          if (turn > 0 && Math.floor(turn * t / 360 + 1e-9) !== Math.floor(turn * t0 / 360 + 1e-9)) { Sound.play('w8Bell'); Haptics.buzz(12); }
        }
        draw();
      });
      return () => { stop(); S.dispose(); };
    }

    show();
    return () => { if (cleanup) cleanup(); };
  }
  render.data = { WTASKS, FTASKS, BONUS };
  registerMode('w8', 'wetter', render);

  /* Wiederholungs-Pool (Welt 10): alle Aufträge beider Reiter (die Texte nennen Breite, Tief oder Hoch selbst).
     Der Bonus bleibt freiwillig im Modus. */
  if (typeof registerReview === 'function') registerReview('w8', {
    mcq: [...WTASKS, ...FTASKS].filter(t => t.type === 'mcq'),
    num: [...WTASKS, ...FTASKS].filter(t => t.type === 'num')
  });
})();
