'use strict';
/* =====================================================================
   Welt 9 · Modus 8: Fehlerjagd
   Pro Karte genau eine falsche Zeile (Position gemischt). Erst die Zeile
   finden, dann begründen. Jede Zeile hat ihre eigene Begründung.
   ===================================================================== */
(() => {
  const ITEMS = [
    { title: 'Die Erde im Mittelalter',
      lines: [
        { t: 'Aristoteles begründete die Kugelgestalt der Erde mit dem runden Erdschatten bei Mondfinsternissen.', why: 'Stimmt: So steht es in seiner Schrift „Über den Himmel“ (4. Jahrhundert v. Chr.).' },
        { t: 'Im Mittelalter hielten die Gelehrten die Erde für eine flache Scheibe.', bad: true },
        { t: 'Die Gegner von Kolumbus stritten über die Größe der Erde, nicht über ihre Form.', why: 'Stimmt: Sie hielten den Weg nach Asien zu Recht für viel zu weit.' }
      ],
      reason: { q: 'Warum ist die Aussage über das Mittelalter falsch?',
        opts: [
          { t: 'Die Kugelgestalt war bekannt, etwa aus dem Lehrbuch „De sphaera“ (um 1230).', ok: true, why: 'Genau. Der Mythos von der flachen Erde im Mittelalter wurde erst im 19. Jahrhundert populär, zum Beispiel durch Washington Irvings Kolumbus-Biografie (1828).' },
          { t: 'Im Mittelalter dachte niemand über die Form der Erde nach.', why: 'Doch: Die Form der Erde stand in den Lehrbüchern der Universitäten, und dort war sie eine Kugel.' },
          { t: 'Erst Kolumbus bewies 1492, dass die Erde eine Kugel ist.', why: 'Kolumbus bewies das nicht, die Kugelgestalt war längst bekannt. Er unterschätzte sogar die Größe der Erde.' }
        ], hint: 'Was lernten Studenten im Mittelalter aus „De sphaera“?' } },
    { title: 'Erstes Kepler’sches Gesetz',
      lines: [
        { t: 'Die Planeten laufen auf Ellipsen um die Sonne.', why: 'Stimmt: Das ist das 1. Kepler’sche Gesetz.' },
        { t: 'Die Sonne steht im Mittelpunkt der Ellipse.', bad: true },
        { t: 'Der zweite Brennpunkt der Bahn bleibt leer.', why: 'Stimmt: Die Sonne besetzt nur einen der beiden Brennpunkte.' }
      ],
      reason: { q: 'Was ist an der Aussage über die Sonne falsch?',
        opts: [
          { t: 'Die Sonne steht in einem Brennpunkt, nicht in der Mitte.', ok: true, why: 'Genau. Stünde sie in der Mitte, käme der Planet ihr pro Umlauf zweimal am nächsten. Beobachtet wird genau ein Perihel pro Umlauf.' },
          { t: 'Die Sonne steht auf der Ellipse, so wie die Planeten.', why: 'Dann liefe der Planet einmal pro Umlauf durch die Sonne. Die Sonne steht innerhalb der Bahn, in einem Brennpunkt.' },
          { t: 'Eine Ellipse hat gar keinen besonderen Punkt in der Mitte.', why: 'Doch: Sie hat einen Mittelpunkt und zwei Brennpunkte. Die Sonne steht in einem der Brennpunkte.' }
        ], hint: 'Denk an die Gärtnerkonstruktion: Wo stecken die Nadeln?' } },
    { title: 'Kepler 3 und der Mond',
      lines: [
        { t: 'Für die Planeten gilt $T^2/a^3 ≈ 1\\,\\text{a}^2/\\text{AE}^3$.', why: 'Stimmt: Mit $a$ in AE und $T$ in Jahren ist $T^2/a^3$ für alle Planeten etwa 1.' },
        { t: 'Der Mond braucht 27,3 d, also etwa 0,0748 a, für einen Umlauf um die Erde.', why: 'Stimmt: $27{,}3\\,\\text{d} : 365{,}25\\,\\text{d} ≈ 0{,}0748$ a.' },
        { t: 'Also ist der Mond $a = (0{,}0748^2)^{1/3}\\,\\text{AE} ≈ 0{,}18$ AE, rund 27 Mio. km, von der Erde entfernt.', bad: true }
      ],
      reason: { q: 'Warum ist die Rechnung für den Mondabstand falsch?',
        opts: [
          { t: 'Der Mond kreist um die Erde, nicht um die Sonne: andere Konstante.', ok: true, why: 'Genau. Kepler 3 vergleicht nur Körper um denselben Zentralkörper. Für den Mond ist $T^2/a^3 ≈ 330\\,000\\,\\text{a}^2/\\text{AE}^3$. Er ist 384 400 km entfernt, nicht 27 Millionen km.' },
          { t: 'Die Rechnung stimmt, der Mond ist wirklich so weit weg.', why: 'Der Mond ist 384 400 km entfernt, rund 70-mal näher. Die Konstante der Planeten gilt nicht für ihn.' },
          { t: 'Statt der dritten Wurzel braucht man die Quadratwurzel.', why: 'Die dritte Wurzel ist richtig ($a^3 = T^2$). Das Problem ist die Konstante: Sie gilt nur für Körper um die Sonne.' }
        ], hint: 'Worum kreist der Mond?' } },
    { title: 'Kopernikus',
      lines: [
        { t: 'Kopernikus setzte 1543 die Sonne in die Mitte.', why: 'Stimmt: „De revolutionibus“ erschien 1543.' },
        { t: 'Kopernikus ließ die Planeten auf Ellipsen laufen.', bad: true },
        { t: 'Die Ellipsen fand Kepler aus Tychos Messdaten.', why: 'Stimmt: „Astronomia nova“, 1609.' }
      ],
      reason: { q: 'Was ist an der Aussage über Kopernikus falsch?',
        opts: [
          { t: 'Er blieb bei Kreisbahnen (mit kleinen Hilfskreisen).', ok: true, why: 'Genau. Kopernikus hielt an gleichförmigen Kreisbewegungen fest. Erst Kepler ersetzte die Kreise 1609 durch Ellipsen.' },
          { t: 'Er beschrieb gar keine Bahnen, nur Positionen.', why: 'Kopernikus beschrieb sehr wohl Bahnen, aber als Kreise.' },
          { t: 'Er ließ die Planeten auf Spiralen laufen.', why: 'Nein, seine Bahnen waren Kreise. Spiralen kommen in keinem der Weltbilder vor.' }
        ], hint: 'Wer hat die Ellipse gefunden, und wann?' } },
    { title: 'Die Mars-Schleife',
      lines: [
        { t: 'Mars wirkt etwa alle 26 Monate einige Wochen lang rückläufig.', why: 'Stimmt: rund um jede Opposition, etwa 70 Tage lang.' },
        { t: 'Dabei überholt die Erde den Mars auf der Innenbahn.', why: 'Stimmt: Die Erde läuft innen und ist schneller.' },
        { t: 'Während der Schleife läuft Mars auf seiner Bahn ein Stück rückwärts.', bad: true }
      ],
      reason: { q: 'Was ist an der Aussage über die Schleife falsch?',
        opts: [
          { t: 'Mars läuft immer vorwärts, nur die Blickrichtung schwenkt zurück.', ok: true, why: 'Genau. Die Schleife ist eine scheinbare Bewegung: Von der überholenden Erde aus fällt Mars vor den Sternen zurück.' },
          { t: 'Die Erde zieht Mars an und hält ihn kurz zurück.', why: 'Die Anziehung der Erde ist dafür viel zu schwach. Mars läuft unverändert um die Sonne, es ändert sich nur die Blickrichtung.' },
          { t: 'Mars läuft wirklich rückwärts, aber nur auf dem Epizykel.', why: 'Der Epizykel beschreibt die scheinbare Bewegung im geozentrischen Bild. Um die Sonne läuft Mars immer vorwärts.' }
        ], hint: 'Schau im Planetarium, wie Mars um die Sonne läuft, während er am Himmel rot ist.' } },
    { title: 'Eratosthenes rechnet',
      lines: [
        { t: '$α = 7{,}2°$ ist ein Fünfzigstel des Vollkreises.', why: 'Stimmt: $360° : 7{,}2° = 50$.' },
        { t: '$s = 5000$ Stadien ist also ein Fünfzigstel des Umfangs.', why: 'Stimmt: Bogen und Winkel wachsen im selben Verhältnis.' },
        { t: '$U = α·s = 7{,}2·5000 = 36\\,000$ Stadien.', bad: true }
      ],
      reason: { q: 'Was ist an der Rechnung für $U$ falsch?',
        opts: [
          { t: 'Richtig ist $U = \\frac{360°}{α}·s = 50·5000 = 250\\,000$ Stadien.', ok: true, why: 'Genau. Der Winkel geht als Anteil des Vollkreises in die Rechnung ein. $α·s$ hätte sogar die sinnlose Einheit „Grad mal Stadien“.' },
          { t: 'Richtig ist $U = \\frac{α}{360°}·s = 100$ Stadien.', why: 'Das ist umgedreht: Der Umfang muss viel größer sein als die Strecke $s$, nicht kleiner.' },
          { t: 'Die Zahl stimmt, nur die Einheit muss km sein.', why: 'Die Zahl selbst ist falsch: 36 000 Stadien wären nur ein Siebtel des richtigen Werts.' }
        ], hint: 'Wie oft passt $s$ in den Umfang?' } },
    { title: 'Jupiters Umlaufzeit',
      lines: [
        { t: 'Jupiter ist 5,2-mal so weit von der Sonne entfernt wie die Erde.', why: 'Stimmt: $a = 5{,}2$ AE.' },
        { t: 'Nach Kepler 3 gilt $\\frac{T_J^2}{T_E^2} = \\frac{a_J^3}{a_E^3}$.', why: 'Stimmt: Jupiter und Erde kreisen beide um die Sonne.' },
        { t: 'Also braucht Jupiter 5,2-mal so lange wie die Erde: 5,2 Jahre.', bad: true }
      ],
      reason: { q: 'Was ist an der Umlaufzeit von Jupiter falsch?',
        opts: [
          { t: '$T_J = 5{,}2^{3/2}$ Jahre ≈ 11,9 Jahre.', ok: true, why: 'Genau: $T^2$ wächst wie $a^3$, also $T$ wie $a^{3/2}$. Gemessen sind es 11,86 Jahre.' },
          { t: '$T_J = 5{,}2^3$ Jahre ≈ 141 Jahre.', why: 'Das ist erst $T^2$ (in Jahren zum Quadrat). Die Wurzel fehlt noch: $\\sqrt{141} ≈ 11{,}9$.' },
          { t: '$T_J = 5{,}2^2$ Jahre ≈ 27 Jahre.', why: 'Die Hochzahlen stimmen nicht: $T^2 = a^3$, also $T = a^{3/2}$, nicht $a^2$.' }
        ], hint: '$T^2 = a^3$ in Jahren und AE.' } },
    { title: 'Die fehlende Parallaxe',
      lines: [
        { t: 'Läuft die Erde um die Sonne, sollten nahe Sterne im Lauf des Jahres hin- und herrücken.', why: 'Stimmt: Das ist die Fixsternparallaxe.' },
        { t: 'Mit bloßem Auge (und lange auch mit Fernrohren) sah man diese Verschiebung nicht.', why: 'Stimmt: Gemessen wurde sie erst 1838.' },
        { t: 'Also steht die Erde still im Mittelpunkt der Welt.', bad: true }
      ],
      reason: { q: 'Warum ist der Schluss auf eine ruhende Erde falsch?',
        opts: [
          { t: 'Die Sterne sind so weit weg, dass die Verschiebung winzig ist.', ok: true, why: 'Genau, das sagte schon Aristarch. Selbst beim nahen Stern 61 Cygni sind es nur 0,3″, darum wurde sie erst 1838 gemessen.' },
          { t: 'Die Sterne bewegen sich so, dass sie die Parallaxe ausgleichen.', why: 'Dafür gibt es keinen Grund. Die einfache Erklärung ist die riesige Entfernung.' },
          { t: 'Eine Parallaxe gibt es nur bei Planeten, nicht bei Sternen.', why: 'Jedes Objekt zeigt eine Parallaxe, wenn sich der Beobachter bewegt. Bei Sternen ist sie nur winzig.' }
        ], hint: 'Was macht eine große Entfernung mit der Verschiebung?' } },
    { title: 'Galilei und die Venus',
      lines: [
        { t: 'Galilei sah 1610 Venus in allen Phasen, auch fast voll.', why: 'Stimmt: Fast voll ist sie klein, als Sichel groß.' },
        { t: 'Daraus folgt: Venus läuft um die Sonne.', why: 'Stimmt: Nur so kann sie hinter der Sonne stehen und fast voll erscheinen.' },
        { t: 'Damit war bewiesen, dass sich die Erde um die Sonne bewegt.', bad: true }
      ],
      reason: { q: 'Warum beweisen die Venusphasen nicht, dass sich die Erde bewegt?',
        opts: [
          { t: 'Auch Tychos Modell mit ruhender Erde erklärt die Phasen.', ok: true, why: 'Genau. Bei Tycho kreisen die Planeten um die Sonne, die Sonne um die Erde. Die Venusphasen widerlegen Ptolemäus, aber nicht Tycho. Dass sich die Erde bewegt, zeigten erst spätere Messungen, etwa die Parallaxe 1838.' },
          { t: 'Venusphasen gibt es gar nicht, Galilei hat sich geirrt.', why: 'Die Venusphasen sind echt und schon mit einem kleinen Fernrohr zu sehen.' },
          { t: 'Die Phasen zeigen nur, dass Venus selbst leuchtet.', why: 'Die Phasen zeigen gerade, dass Venus von der Sonne beleuchtet wird und kein eigenes Licht hat.' }
        ], hint: 'Denk an Tychos Mischmodell: Wo stehen dort Venus und Sonne?' } },
    { title: 'Sommer und Winter',
      lines: [
        { t: 'Die Erde ist Anfang Jänner der Sonne am nächsten (Perihel).', why: 'Stimmt: rund 147 Mio. km, Anfang Juli rund 152 Mio. km.' },
        { t: 'Im Jänner läuft die Erde deshalb am schnellsten um die Sonne.', why: 'Stimmt: 2. Kepler’sches Gesetz, rund 30,3 km/s.' },
        { t: 'Bei uns ist im Juli Sommer, weil die Erde dann der Sonne am nächsten ist.', bad: true }
      ],
      reason: { q: 'Was ist an der Erklärung für den Sommer falsch?',
        opts: [
          { t: 'Im Juli ist sie am weitesten weg; der Sommer kommt von der Achsneigung.', ok: true, why: 'Genau. Die Erdachse ist gegen die Bahn geneigt. Im Sommer steht die Sonne bei uns hoch und scheint lange. Der Abstand ändert sich übers Jahr nur um gut 3 %.' },
          { t: 'Im Juli ist die Erde schneller und reibt sich an der Luft warm.', why: 'Im Weltraum gibt es keine Luftreibung, und im Juli ist die Erde sogar am langsamsten.' },
          { t: 'Die Entfernung ist egal, die Wärme kommt aus dem Erdinneren.', why: 'Die Wärme kommt von der Sonne. Entscheidend ist, wie hoch sie steht und wie lange sie scheint – das macht die Achsneigung.' }
        ], hint: 'Wann ist die Erde der Sonne am nächsten – und welche Jahreszeit ist dann bei uns?' } },
    { title: 'Zweites Kepler’sches Gesetz',
      lines: [
        { t: 'Der Fahrstrahl Sonne–Planet überstreicht in gleichen Zeiten gleiche Flächen.', why: 'Stimmt: Das ist das 2. Kepler’sche Gesetz.' },
        { t: 'In gleichen Zeiten legt der Planet gleich lange Bahnstücke zurück.', bad: true },
        { t: 'In Sonnennähe ist der Planet schneller als in Sonnenferne.', why: 'Stimmt: Das folgt aus dem Flächensatz.' }
      ],
      reason: { q: 'Was ist an der Aussage über die Bahnstücke falsch?',
        opts: [
          { t: 'Gleich sind die Flächen; in Sonnennähe ist das Bahnstück länger.', ok: true, why: 'Genau. Ein kurzer Fahrstrahl braucht einen langen Bogen, damit die Fläche gleich groß wird.' },
          { t: 'Gleich lange Bahnstücke gibt es nur in Sonnenferne.', why: 'Auch dort nicht: Die Bahnstücke sind überall verschieden lang, nur die Flächen sind gleich.' },
          { t: 'Gleich sind weder Flächen noch Wege, nur die Zeiten.', why: 'Der Flächensatz sagt gerade: In gleichen Zeiten sind die Flächen gleich.' }
        ], hint: 'Was genau ist im Flächensatz gleich?' } }
  ];

  const listText = (I, order) => order.map((li, k) => `${k + 1}) ${plain(I.lines[li].t)}`).join(' ');

  registerMode('w9', 'errors', (root, ctx) => {
    root.classList.add('w9-root');
    const P0 = Store.data.parts['w9/errors'] || {};
    const S = { seed: P0.seed || (1 + Math.floor(Math.random() * 1e9)), n: P0.n || 0, view: P0.view, mistakes: P0.mistakes || 0, found: P0.found || -1 };
    const save = () => { Store.data.parts['w9/errors'] = { seed: S.seed, n: S.n, view: S.view, mistakes: S.mistakes, found: S.found }; Store.save(); };
    const rng = KKKepler.mulberry32(S.seed);
    const ORDERS = ITEMS.map(I => { const o = I.lines.map((_, i) => i); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; });

    function justList(I, order) {
      return h('ul', { class: 'w9-just' }, ...order.map(li => {
        const L = I.lines[li];
        return h('li', { class: L.bad ? 'bad' : 'ok', html: rich(L.bad ? `**Falsch:** ${L.t} – ${I.reason.opts.find(o => o.ok).why}` : `${L.t} – ${L.why}`) });
      }));
    }
    function reasonCard(I, order, done, preMis) {
      const wrong = I.lines.find(L => L.bad);
      const q = `${I.title}: In der Zeilen-Kette (${listText(I, order)}) ist diese Zeile falsch: „${plain(wrong.t)}“. ${I.reason.q}`;
      const card = W9Draw.mc({ q: I.reason.q, label: 'Begründen', opts: I.reason.opts, hint: I.reason.hint,
        onDone: (f, m) => { card.append(h('div', { class: 'stack-s' }, h('span', { class: 'pixel ink' }, 'Alle Zeilen begründet:'), justList(I, order))); done(preMis + m); } });
      askCtx(card, { task: q }, false);
      const head = h('div', { class: 'w9-parch' }, h('div', { class: 'pixel muted' }, 'Gefunden: Diese Zeile ist falsch'), h('div', { html: rich(wrong.t) }));
      card.insertBefore(head, card.querySelector('.opts'));
      return card;
    }
    function build(k, done) {
      const I = ITEMS[k], order = ORDERS[k];
      const box = h('div', { class: 'stack' });
      if (S.found === k) { box.append(reasonCard(I, order, done, 0)); return box; }
      const card = qcard({ q: `**${I.title}:** Genau eine Zeile ist falsch. Tipp sie an.`, label: 'Fehler finden',
        ctx: { task: `Fehlerjagd – ${I.title}. Genau eine der folgenden Zeilen ist falsch: ${listText(I, order)}. Welche Zeile ist falsch?` } });
      const list = h('div', { class: 'err-lines' });
      const fb = h('div', { class: 'stack-s' });
      let mis = 0;
      order.forEach(li => {
        const L = I.lines[li];
        const b = h('button', { class: 'err-line', type: 'button', html: rich(L.t) });
        b.addEventListener('click', () => {
          fb.innerHTML = '';
          card._ask.tries.push({ t: plain(L.t), ok: !!L.bad });
          if (L.bad) {
            Sound.play('ok');
            askCtx(card, { solved: true, feedback: 'Richtig gefunden. Jetzt kommt die Begründung.' });
            S.found = k; S.mistakes += mis; save();
            box.innerHTML = '';
            box.append(reasonCard(I, order, m => { S.found = -1; done(m); }, 0));
          } else {
            mis++;
            b.classList.add('bad'); b.disabled = true;
            askCtx(card, { feedback: `Diese Zeile stimmt. ${plain(L.why)}` });
            fb.append(feedback(false, { title: 'Diese Zeile stimmt.', reason: L.why, hint: I.reason.hint }));
            stamp(card, false); Sound.play('no');
          }
        });
        list.append(b);
      });
      card.add(list, fb);
      box.append(card);
      return box;
    }
    function solved(k) {
      const I = ITEMS[k], order = ORDERS[k], wrong = I.lines.find(L => L.bad), right = I.reason.opts.find(o => o.ok);
      const card = W9Draw.solvedCard({ q: `**${I.title}:** Welche Zeile ist falsch, und warum?`, label: 'Fehlerjagd', answer: wrong.t, why: right.why,
        task: `Fehlerjagd – ${I.title}. Zeilen: ${listText(I, order)}. Welche Zeile ist falsch, und warum?` });
      card.add(justList(I, order));
      return card;
    }
    const st = W9Draw.seq({
      label: 'Karte', total: ITEMS.length, state: S, save, build, solved,
      onFinish: () => {
        ctx.finish(starsFrom(S.mistakes, 1, 4), `Fehlerjagd geschafft! ${S.mistakes ? S.mistakes + ' Fehlversuch(e).' : 'Alle Fehler auf Anhieb gefunden.'} Die Fallen der Weltbilder kennst du jetzt.`);
        Progress.clearPart('w9', 'errors');
      }
    });
    root.append(
      W9Draw.say(W9Draw.GAL, 'In jeder Karte ist **genau eine** Zeile falsch. Tipp sie an, dann begründe, warum sie falsch ist. Manche Fehler stehen in Büchern und im Internet – fall nicht darauf herein!'),
      st.el,
      why('**Die Klassiker:** flache Erde im Mittelalter (Mythos), Sonne in der Mitte der Ellipse (richtig: in einem Brennpunkt), Kepler 3 für verschiedene Zentralkörper, Kopernikus mit Ellipsen (richtig: noch Kreise), die Schleife wörtlich nehmen (Mars läuft nie rückwärts), $U = α·s$ statt $U = \\frac{360°}{α}·s$, $T ∼ a$ statt $T ∼ a^{3/2}$.', 'Die Klassiker'));
    ctx.setHelp({ task: 'Fehlerjagd zu Weltbildern und Kepler-Gesetzen: falsche Zeile finden und begründen.' });
  });
})();
