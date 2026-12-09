'use strict';
/* =====================================================================
   Welt 4 · Modus 7: Fehlerjagd
   In jeder Karte ist genau eine Zeile falsch (Position gemischt). Erst die
   Zeile antippen, dann begründen – eine Frage pro Screen. Jede richtige
   Zeile hat ihre eigene Begründung. Pflicht-Fehler der Welt: Symmetrie,
   Beschleunigung, Garage „einer hat unrecht“, „optische Täuschung“,
   Eigenzeit beim falschen Zwilling, Strecke nicht kontrahiert.
   ===================================================================== */
(() => {
  /* alone: Zeilen, die ohne Szene verständlich sind; sie gehen als Aussagen in die Wiederholung (Welt 10).
     Falsche Zeile ⇒ ok: false, why = die richtige Begründung; richtige Zeile ⇒ ok: true, why = ihr ok-Text. */
  const ITEMS = [
    { title: 'Zwillinge: symmetrisch?', alone: [1],
      scene: 'Zwillingsparadoxon: Einstein bleibt auf der Erde, Zweistein fliegt mit 0,8 c zu einem Stern in 8 Lichtjahren Entfernung, kehrt dort um und fliegt zurück.',
      lines: ['Einstein bleibt die ganze Zeit in einem Inertialsystem.', 'Zweistein wechselt bei der Umkehr das Inertialsystem.', 'Beide altern gleich – die Lage ist ja symmetrisch.'], wrong: 2,
      ok: ['Stimmt: Einstein wird nie beschleunigt, er bleibt im Erdsystem.', 'Stimmt: Beim Bremsen und Wenden wechselt Zweistein vom Hinflug- ins Rückflugsystem.', null],
      hint: 'Wer spürt die Umkehr? Beschleunigung ist absolut.',
      reason: { q: 'Warum ist „Beide altern gleich – die Lage ist ja symmetrisch“ falsch?', opts: [
        { t: 'Nur Zweistein wechselt das Inertialsystem; er altert 12 J, Einstein 20 J.', ok: true, why: 'Genau. Mitschrift: „Beschleunigung ist immer absolut und nicht relativ.“ Wer das Inertialsystem wechselt, darf nicht so rechnen, als wäre er die ganze Zeit in einem.' },
        { t: 'Weil Bewegung absolut ist: Zweistein bewegt sich wirklich, Einstein nicht.', why: 'Gleichförmige Bewegung ist relativ. Absolut ist die **Beschleunigung** – und die erlebt nur Zweistein.' },
        { t: 'Weil die Erde viel schwerer ist als Zweisteins Raumschiff.', why: 'Massen spielen hier keine Rolle. Entscheidend ist, wer das Inertialsystem wechselt.' }
      ], hint: 'Wer bleibt in einem Inertialsystem?' } },
    { title: 'Was bremst die Uhr?', alone: [0, 1, 2],
      scene: 'Zwillingsparadoxon: Zweistein wird bei der Umkehr am Stern stark beschleunigt. Vergleich: Myonen im CERN-Speicherring kreisen mit $γ ≈ 29$ und spüren rund $10^{18}\\,g$.',
      lines: ['Bewegte Uhren gehen um den Faktor $γ$ langsamer, und $γ$ hängt nur von $v$ ab.', 'Myonen im CERN-Speicherring leben trotz rund $10^{18}\\,g$ genau um den Faktor $γ$ länger.', 'Die Beschleunigung bei der Umkehr lässt Zweisteins Uhr langsamer gehen.'], wrong: 2,
      ok: ['Stimmt: $γ = 1/\\sqrt{1 − v^2/c^2}$ enthält nur $v$.', 'Stimmt: Gemessen wurden etwa 64 µs statt 2,2 µs, also $2,2\\,\\text{µs}·29,3$ – trotz der riesigen Beschleunigung.', null],
      hint: 'Denk an die Myonen im Speicherring.',
      reason: { q: 'Warum ist die markierte Zeile falsch?', opts: [
        { t: 'Uhren hängen nur von $v$ ab; der Unterschied entsteht in den Flugphasen.', ok: true, why: 'Genau. Die Myonen im Speicherring beweisen es: riesige Beschleunigung, aber nur der $γ$-Faktor. Eine kurze Umkehr ändert das Ergebnis praktisch nicht.' },
        { t: 'Weil Beschleunigung die Uhr im Gegenteil schneller gehen lässt, nicht langsamer.', why: 'Auch nicht. Die Beschleunigung ändert den Gang einer Uhr gar nicht.' },
        { t: 'Weil Zweistein bei der Umkehr gar nicht beschleunigt wird.', why: 'Doch – er bremst und wendet. Aber das bremst seine Uhr nicht.' }
      ], hint: 'Myonen im Speicherring: $10^{18}\\,g$, trotzdem nur der Faktor $γ$.' } },
    { title: 'Garagen-Paradoxon', alone: [0],
      scene: 'Garagen-Paradoxon: Garage mit Eigenlänge 4 m, Auto mit Eigenlänge 5 m, v = 0,8 c, γ = 5/3. E1: Das Heck passiert die Einfahrt (Einfahrt schließt). E2: Die Front erreicht die Ausfahrt (Ausfahrt öffnet).',
      lines: ['Im Garagensystem ist das 5-m-Auto bei $0,8\\,c$ nur 3 m lang.', 'Im Autosystem ist die 4-m-Garage nur 2,4 m lang.', 'Einer von beiden hat unrecht – Garage und Fahrer können nicht beide recht haben.'], wrong: 2,
      ok: ['Stimmt: $5\\,\\text{m}/γ = 5\\,\\text{m}·\\frac{3}{5} = 3$ m.', 'Stimmt: $4\\,\\text{m}/γ = 4\\,\\text{m}·\\frac{3}{5} = 2,4$ m.', null],
      hint: 'Wo steckt das Wort „gleichzeitig“?',
      reason: { q: 'Warum ist „einer hat unrecht“ falsch?', opts: [
        { t: 'Beide haben recht: „Beide Tore gleichzeitig zu“ gilt nur im Garagensystem.', ok: true, why: 'Genau. Im Autosystem öffnet die Ausfahrt (E2) vor dem Schließen der Einfahrt (E1). Die Reihenfolge darf kippen, weil $Δx = 4$ m $> c·Δt = 1,25$ m. Messbar und für alle gleich: kein Unfall.' },
        { t: 'Die Garage hat recht, weil sie ruht und ihr System das richtige ist.', why: 'Kein Inertialsystem ist ausgezeichnet – auch nicht das der Garage.' },
        { t: 'Der Fahrer hat recht, weil nur das Auto seine volle Eigenlänge hat, die Garage nicht.', why: 'Auch die Garage hat ihre Eigenlänge – im Garagensystem.' }
      ], hint: 'Scheinbarer Widerspruch ⇒ nach der Gleichzeitigkeit suchen.' } },
    { title: 'Ist Längenkontraktion echt?', alone: [0, 1, 2],
      scene: 'Ein Zug mit der Eigenlänge $L_0$ fährt an einem Bahnsteig vorbei. Am Bahnsteig werden Anfang und Ende des Zuges gleichzeitig (im Bahnsteigsystem) markiert.',
      lines: ['Längenkontraktion ist ein Messergebnis: Anfang und Ende werden im Messsystem gleichzeitig markiert.', 'Die Eigenlänge ist die größte gemessene Länge.', 'Längenkontraktion ist nur eine optische Täuschung.'], wrong: 2,
      ok: ['Stimmt: So misst man die Länge eines bewegten Objekts – beide Enden zur selben Zeit im eigenen System.', 'Stimmt: $L = L_0/γ ≤ L_0$, weil $γ ≥ 1$.', null],
      hint: 'Die Marken am Bahnsteig haben einen echten Abstand.',
      reason: { q: 'Warum ist „nur eine optische Täuschung“ falsch?', opts: [
        { t: 'Die gleichzeitig gesetzten Marken haben wirklich den Abstand $L_0/γ$.', ok: true, why: 'Genau. „Messen“ und „sehen“ sind zwei Paar Schuhe: Gemessen wird mit gleichzeitigen Markierungen im eigenen System, gesehen wird Licht, das zu verschiedenen Zeiten losgeschickt wurde. Wie bewegte Dinge **aussehen**, ist ein eigenes Thema – Welt 6.' },
        { t: 'Weil sich das Objekt wirklich zusammenquetscht und Spannungen spürt.', why: 'Im eigenen Ruhesystem passiert mit dem Objekt gar nichts. Die Kontraktion ist eine Eigenschaft der Messung im anderen System, keine Kraft.' },
        { t: 'Weil man die Kontraktion auf jedem Foto sofort erkennen kann.', why: 'Ein Foto zeigt, wie etwas **aussieht** – das ist wegen der Lichtlaufzeiten komplizierter (Welt 6). Die Längenkontraktion ist eine Messung.' }
      ], hint: 'Messen ist nicht dasselbe wie sehen.' } },
    { title: 'Eigenzeit beim falschen Zwilling', alone: [2],
      scene: 'Zwillingsparadoxon: Zweistein fliegt mit 0,8 c (γ = 5/3) zu einem Stern in 8 Lichtjahren Entfernung (Erdsystem) und zurück; Einstein bleibt auf der Erde.',
      lines: ['Im Erdsystem dauert die Reise $2·8\\,\\text{Lj}/(0,8\\,c) = 20$ J.', 'Einsteins Uhr zeigt nach der Reise $20\\,\\text{J}/γ = 12$ J.', 'Zweisteins Borduhr ist im Erdsystem die bewegte Uhr.'], wrong: 1,
      ok: ['Stimmt: hin und zurück je 8 Lj mit $0,8\\,c$, also je 10 J.', null, 'Stimmt: Im Erdsystem ruht Einstein, Zweistein fliegt.'],
      hint: 'Durch $γ$ teilt man nur bei der **bewegten** Uhr.',
      reason: { q: 'Warum ist die markierte Zeile falsch?', opts: [
        { t: 'Einsteins Uhr ruht im Erdsystem und zeigt die vollen 20 J.', ok: true, why: 'Genau: Eigenzeit beim falschen Zwilling. Durch $γ$ teilt man nur bei der **bewegten** Uhr – Zweisteins Borduhr zeigt 12 J. Erst fragen: Welche Uhr ist bei Abschied **und** Umkehr dabei, welche ist bewegt?' },
        { t: 'Weil man mal $γ$ rechnen muss: Einstein altert 33,3 Jahre.', why: 'Einstein ruht im Erdsystem – keine Umrechnung nötig. Er altert 20 J.' },
        { t: 'Weil $γ$ bei $0,8\\,c$ nicht $5/3$ ist, sondern $1,25$.', why: '$γ = 1/\\sqrt{1 − 0,64} = 5/3$ stimmt. 1,25 gehört zu $0,6\\,c$. Der Fehler ist, wessen Zeit man durch $γ$ teilt.' }
      ], hint: 'Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.' } },
    { title: 'Strecke für die Besatzung',
      scene: 'Sternreise: Ein Stern ist 8 Lichtjahre von der Erde entfernt (Erdsystem), ein Raumschiff fliegt mit v = 0,8 c (γ = 5/3) hin.',
      lines: ['Erdsystem: Strecke 8 Lj, Flugdauer 10 J.', 'Besatzung: Strecke 8 Lj, also $8/0,8 = 10$ J Flugdauer.', 'Die Borduhr zeigt bei der Ankunft 6 J.'], wrong: 1,
      ok: ['Stimmt: Im Erdsystem ruhen Erde und Stern, $8/0,8 = 10$ J.', null, 'Stimmt: $10\\,\\text{J}/γ = 6$ J, die Eigenzeit an Bord.'],
      hint: 'Für die Besatzung bewegen sich Erde und Stern.',
      reason: { q: 'Warum ist die markierte Zeile falsch?', opts: [
        { t: 'Für die Besatzung ist die Strecke auf $8/γ = 4,8$ Lj kontrahiert.', ok: true, why: 'Genau. Dann $4,8/0,8 = 6$ J – passt zur Borduhr. Die 8 Lj sind die Eigenlänge im Erdsystem; wer mit ihnen im Schiffssystem rechnet, mischt zwei Systeme.' },
        { t: 'Weil die Besatzung in ihrem System schneller als 0,8 c fliegt.', why: 'Die Relativgeschwindigkeit ist in beiden Systemen $0,8\\,c$.' },
        { t: 'Weil die Strecke für die Besatzung länger ist, nämlich $8·γ$.', why: 'Bewegte Strecken sind kürzer, nicht länger.' }
      ], hint: 'Für wen bewegt sich die Strecke Erde–Stern?' } },
    { title: 'Altersunterschied',
      scene: 'Zwillingsparadoxon: Im Erdsystem dauert die Reise $t_{Erde} = 20$ Jahre, $γ = 5/3$. Gesucht ist der Altersunterschied beim Wiedersehen.',
      lines: ['$t_{Erde} = 20$ J und $γ = \\frac{5}{3}$.', 'Zweistein altert $τ = t_{Erde}/γ = 12$ J.', 'Altersunterschied $= t_{Erde}·(γ − 1) ≈ 13,3$ J.'], wrong: 2,
      ok: ['Stimmt: $2·8\\,\\text{Lj}/(0,8\\,c) = 20$ J, und $1/\\sqrt{1 − 0,64} = 5/3$.', 'Stimmt: Die Borduhr ist die bewegte Uhr, $20·\\frac{3}{5} = 12$.', null],
      hint: 'Rechne einfach $20 − 12$.',
      reason: { q: 'Warum ist die markierte Zeile falsch?', opts: [
        { t: 'Richtig ist $t_{Erde} − τ = t_{Erde}·(1 − 1/γ) = 8$ J.', ok: true, why: 'Genau. $(γ − 1)$ statt $(1 − 1/γ)$ ist ein beliebter Umformungsfehler. Gegenprobe: $20 − 12 = 8$.' },
        { t: 'Weil der Unterschied immer genau $γ$ Jahre beträgt.', why: 'Nein, der Unterschied hängt auch von der Reisedauer ab.' },
        { t: 'Weil in Wahrheit Zweistein der Ältere von beiden ist.', why: 'Zweistein ist der Jüngere: 32 gegen 40.' }
      ], hint: 'Klammer ausmultiplizieren und mit $20 − 12$ vergleichen.' } },
    { title: 'Zweisteins Bilanz',
      scene: 'Zwillingsparadoxon (8 Lj, 0,8 c, γ = 5/3): Zweistein rechnet in seinem jeweiligen Inertialsystem, wie viel Zeit währenddessen auf der Erde vergeht. Seine Borduhr zählt pro Strecke 6 Jahre, Einstein altert insgesamt 20 Jahre.',
      lines: ['Hinflug: Für Zweistein geht die Erduhr langsam, sie rückt um $6/γ = 3,6$ J vor.', 'Rückflug: wieder $+3,6$ J auf der Erduhr.', 'Umkehr: Für Zweistein ändert sich „jetzt auf der Erde“ dabei nicht. Also vergehen für ihn auf der Erde nur 7,2 J.'], wrong: 2,
      ok: ['Stimmt: Im Hinflug-System ist die Erduhr bewegt: $6\\,\\text{J}/γ = 3,6$ J.', 'Stimmt: Im Rückflug-System genauso: $6\\,\\text{J}/γ = 3,6$ J.', null],
      hint: 'Gegenprobe (Rezept, Schritt 5): Die Summe muss Einsteins 20 J ergeben.',
      reason: { q: 'Warum ist die markierte Zeile falsch?', opts: [
        { t: 'Bei der Umkehr springt sein „jetzt auf der Erde“ um 12,8 J nach vorn.', ok: true, why: 'Genau. Mit dem Wechsel des Inertialsystems kippt Zweisteins Gleichzeitigkeit. Gegenprobe: $3,6 + 12,8 + 3,6 = 20$ J – genau Einsteins Alterung. **Bonus-Formel:** $2·v·L/c^2 = 12,8$ J.' },
        { t: 'Für Zweistein geht die Erduhr schneller, nämlich $γ$-mal so schnell.', why: 'Auf den geraden Flugstrecken geht die Erduhr für Zweistein langsamer (bewegte Uhr), nicht schneller. Die fehlenden Jahre stecken in der Umkehr.' },
        { t: 'Die Beschleunigung hält bei der Umkehr Zweisteins Borduhr eine Weile an.', why: 'Seine Uhr läuft normal weiter und zählt insgesamt 12 J. Was sich bei der Umkehr ändert, ist seine Gleichzeitigkeit, nicht der Gang seiner Uhr.' }
      ], hint: 'Die Summe muss 20 J ergeben. Wo steckt der Rest?' } },
    { title: 'Gemischt gerechnet',
      scene: 'Sternreise: Ein Stern ist 8 Lichtjahre von der Erde entfernt (Erdsystem), v = 0,8 c, γ = 5/3. Für die Besatzung ist die Strecke 4,8 Lj lang.',
      lines: ['Erdsystem: $t_{Erde} = 8\\,\\text{Lj}/(0,8\\,c) = 10$ J.', 'Erdsystem: $t_{Erde} = 4,8\\,\\text{Lj}/(0,8\\,c) = 6$ J.', 'Schiffssystem: $τ = 4,8\\,\\text{Lj}/(0,8\\,c) = 6$ J.'], wrong: 1,
      ok: ['Stimmt: Erdzeit gehört zur Erdstrecke, der Eigenlänge 8 Lj.', null, 'Stimmt: Bordzeit gehört zur Schiffsstrecke, den kontrahierten 4,8 Lj.'],
      hint: 'In welchem System gelten die 4,8 Lj?',
      reason: { q: 'Warum ist die markierte Zeile falsch?', opts: [
        { t: 'Die 4,8 Lj gelten nur im Schiffssystem: Größen nicht mischen.', ok: true, why: 'Genau. Rezept: in **einem** System durchrechnen. Erdzeit gehört zur Erdstrecke (8 Lj), Bordzeit zur Schiffsstrecke (4,8 Lj).' },
        { t: 'Weil man $4,8\\,\\text{Lj}·0,8\\,c$ rechnen muss, nicht teilen.', why: 'Zeit ist Weg durch Geschwindigkeit. Das Problem ist die Strecke aus dem falschen System.' },
        { t: 'Weil die 4,8 Lj falsch sind und $8·γ$ richtig wäre.', why: '$8/γ = 4,8$ Lj stimmt – nur gilt diese Länge nicht im Erdsystem.' }
      ], hint: 'Rezept, Schritt 4: in **einem** System rechnen.' } },
    { title: 'Reihenfolge von Ereignissen', alone: [2],
      scene: 'Garagen-Paradoxon: Im Garagensystem liegen E1 (Einfahrt schließt) und E2 (Ausfahrt öffnet) Δx = 4 m auseinander und Δt ≈ 4,2 ns; Licht schafft in dieser Zeit c·Δt = 1,25 m.',
      lines: ['Garage: E1 und E2 liegen $Δx = 4$ m auseinander, aber $c·Δt = 1,25$ m.', 'Darum darf ihre Reihenfolge je nach System kippen.', 'Die Reihenfolge zweier Ereignisse kann immer kippen – auch Ursache und Wirkung.'], wrong: 2,
      ok: ['Stimmt: $3·10^8\\,\\text{m/s}·4,17\\,\\text{ns} = 1,25$ m.', 'Stimmt: Bei $Δx > c·Δt$ kann kein Signal das eine Ereignis mit dem anderen verbinden.', null],
      hint: 'Kann ein Lichtsignal von einem Ereignis zum anderen kommen?',
      reason: { q: 'Warum ist die markierte Zeile falsch?', opts: [
        { t: 'Nur bei $Δx > c·Δt$ – bei Ursache und Wirkung also nie.', ok: true, why: 'Genau. Wäre E1 die Ursache von E2, müsste ein Signal höchstens mit $c$ von E1 nach E2 laufen – dann wäre $Δx ≤ c·Δt$ und die Reihenfolge in allen Systemen gleich.' },
        { t: 'Weil die Reihenfolge zweier Ereignisse nie kippen kann.', why: 'Doch – bei der Garage kippt sie: Garagensystem E1 vor E2, Autosystem E2 vor E1.' },
        { t: 'Weil so etwas nur bei Lichtgeschwindigkeit passieren kann.', why: 'Das Kippen hängt vom Abstand der Ereignisse ab ($Δx$ gegen $c·Δt$), nicht davon, dass etwas mit $c$ fliegt.' }
      ], hint: 'Rückbezug Welt 3: Wann kann ein Ereignis das andere verursachen?' } },
    { title: 'Mindestgeschwindigkeit',
      scene: 'Garagen-Paradoxon: Ein Auto mit der Eigenlänge 5 m soll im Garagensystem in eine Garage mit der Eigenlänge 4 m passen. Gesucht ist die Mindestgeschwindigkeit.',
      lines: ['Bedingung fürs Garagensystem: $5\\,\\text{m}/γ ≤ 4\\,\\text{m}$.', 'Also $γ_{min} = \\frac{5}{4}$.', 'Also $v_{min} = c·\\sqrt{1 − γ^2}$ mit $γ = \\frac{5}{4}$.'], wrong: 2,
      ok: ['Stimmt: Im Garagensystem ist das Auto $5\\,\\text{m}/γ$ lang, das muss in 4 m passen.', 'Stimmt: Aus $5/γ ≤ 4$ folgt $γ ≥ 5/4$.', null],
      hint: 'Setz $γ = 1,25$ ein: Was steht dann unter der Wurzel?',
      reason: { q: 'Warum ist die markierte Zeile falsch?', opts: [
        { t: 'Die Umkehrformel lautet $v = c·\\sqrt{1 − 1/γ^2}$; das ergibt $0,6\\,c$.', ok: true, why: 'Genau. Mit $γ = 5/4$: $v = c·\\sqrt{1 − 16/25} = 0,6\\,c$. Mit $1 − γ^2$ stünde eine negative Zahl unter der Wurzel – schon das zeigt, dass etwas nicht stimmt.' },
        { t: 'Weil $γ_{min}$ hier $4/5$ sein muss, denn die Garage ist kürzer als das Auto.', why: '$γ$ ist immer mindestens 1. $γ = 5/4$ stimmt.' },
        { t: 'Weil die Bedingung umgekehrt $5\\,\\text{m}·γ ≤ 4\\,\\text{m}$ lauten muss.', why: 'Bewegte Längen sind kürzer: $5/γ$. Die Bedingung stimmt.' }
      ], hint: 'Umkehrung aus Welt 2: $v = c·\\sqrt{1 − 1/γ^2}$.' } }
  ];
  const STATEMENTS = ITEMS.flatMap(I => (I.alone || []).map(i => i === I.wrong
    ? { m: 'errors', t: I.lines[i], ok: false, why: I.reason.opts.find(o => o.ok).t }
    : { m: 'errors', t: I.lines[i], ok: true, why: I.ok[i] }));
  (W4.data = W4.data || {}).errors = ITEMS;
  W4.data.errorStatements = STATEMENTS;

  registerMode('w4', 'errors', (root, ctx) => {
    const KEY = 'w4/errors';
    const TOTAL = ITEMS.length * 2; // je Karte: falsche Zeile antippen, dann begründen
    const saved = Store.data.parts[KEY] || {};
    // Zwischenstand n = gelöste Fragen (Altstand bis 1.4.0: i = fertige Karten). Nach dem Abschluss leer: dann alles gelöst zum Nachlesen.
    const hasSaved = Number.isInteger(saved.n) || Number.isInteger(saved.i);
    let solvedN = clamp(Number.isInteger(saved.n) ? saved.n : Number.isInteger(saved.i) ? saved.i * 2 : (ctx.done() ? TOTAL : 0), 0, TOTAL);
    let mistakes = hasSaved ? (saved.mistakes || saved.m || 0) : 0, at = saved.at, finished = false;
    const tally = h('span', { class: 'muted' });
    const showTally = () => W4.tally(tally, mistakes);
    ctx.setHelp({ task: 'Fehlersuche zu Verknüpfungsaufgaben der speziellen Relativitätstheorie (Zwillinge, Garage, Sternreise): In jeder Karte ist genau eine Zeile falsch. Sie finden und begründen.', values: {} });

    function persist() {
      if (finished || (!hasSaved && !solvedN && !mistakes)) return;
      Store.data.parts[KEY] = { n: solvedN, mistakes, at: Number.isInteger(at) ? at : 0 };
      Store.save();
    }
    const intro = I => `Fehlersuche zum Thema „${I.title}“. ${I.scene}`;

    /* Frage 1 je Karte: die falsche Zeile antippen (Zeilen gemischt) */
    function lineCard(k, done, next) {
      const I = ITEMS[k];
      const order = shuffle(I.lines.map((_, i) => i));
      const card = qcard({ q: 'Genau **eine** dieser Zeilen ist falsch. Tippe sie an.', label: 'Falsche Zeile finden',
        ctx: { task: intro(I) + ' Genau eine der folgenden Zeilen ist falsch. Welche?', options: order.map(i => I.lines[i]), optLabel: 'Zeilen', lab: false } });
      W4.scene(card, I.title, I.scene);
      const list = h('div', { class: 'err-lines' });
      const fb = h('div', { class: 'stack-s' });
      const btns = {};
      let found = false;
      const mark = () => {
        found = true;
        btns[I.wrong].classList.add('ok');
        Object.values(btns).forEach(x => { x.disabled = true; if (x !== btns[I.wrong]) x.classList.add('dim'); });
      };
      order.forEach(i => {
        const b = h('button', { class: 'err-line', type: 'button', html: rich(I.lines[i]) });
        btns[i] = b;
        b.addEventListener('click', () => {
          if (found) return;
          fb.innerHTML = '';
          if (i === I.wrong) {
            mark();
            stamp(card, true);
            askTry(card, I.lines[i], true, { solved: true, feedback: 'Richtig markiert: Das ist die falsche Zeile.' });
            fb.append(feedback(true, { title: 'Richtig markiert!', body: 'Jetzt begründen: Warum ist diese Zeile falsch? (Weiter)' }));
            next();
          } else {
            mistakes++; showTally(); persist();
            b.classList.add('bad', 'w4-ring-on'); b.disabled = true;
            // roter Kringel um die falsch gewählte Zeile (zeichnet sich) und ein Rauchwölkchen
            b.insertAdjacentHTML('beforeend', '<svg class="w4-ring" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="50" cy="15" rx="48" ry="13" pathLength="1" class="kk-draw" vector-effect="non-scaling-stroke"/></svg>');
            Particles.at(b, 'smoke', 4);
            stamp(card, false);
            askTry(card, I.lines[i], false, { feedback: `Diese Zeile stimmt. ${I.ok[i]} Tipp: ${I.hint}` });
            fb.append(feedback(false, { title: 'Diese Zeile stimmt.', reason: I.ok[i], hint: I.hint }));
          }
        });
        list.append(b);
      });
      card.add(h('div', { class: 'sheet stack-s' }, list), fb);
      if (done) {
        mark();
        askCtx(card, { solved: true, tries: [{ t: I.lines[I.wrong], ok: true }], feedback: 'Das ist die falsche Zeile.' }, false);
        fb.append(feedback(true, { title: 'Schon gefunden.' }));
      }
      return card;
    }
    /* Frage 2 je Karte: begründen, warum die Zeile falsch ist (die Zeile steht in der Karte) */
    function reasonCard(k, done, next) {
      const I = ITEMS[k];
      const card = mcq({ q: I.reason.q, label: 'Begründung', opts: I.reason.opts, hint: I.reason.hint, done,
        task: `${intro(I)} Diese Zeile ist falsch: „${plain(I.lines[I.wrong])}“. ${plain(I.reason.q)}`,
        onDone: () => { next(); } });
      W4.scene(card, `${I.title}: die falsche Zeile`, I.lines[I.wrong]);
      askCtx(card, { lab: false }, false);
      // Fehlversuche sofort zählen und speichern: Neuladen vor dem Lösen löscht sie nicht
      if (!done) liveMiss(card, d => { mistakes += d; showTally(); persist(); });
      return card;
    }

    // Die Liste der Klassiker verrät die Fehler: erst nach der letzten Frage (und beim Nachlesen)
    const classics = why('**Die sechs Klassiker von Welt 4:** „ist ja symmetrisch“, „die Beschleunigung bremst die Uhr“, „beim Garagen-Paradoxon hat einer unrecht“, „Längenkontraktion ist nur optisch“, Eigenzeit beim falschen Zwilling und die nicht kontrahierte Strecke für die Besatzung. Dazu: Größen aus zwei Systemen mischen. Gegen fast alle hilft das Rezept – vor allem die Gegenprobe.', 'Die Klassiker');
    classics.hidden = solvedN < TOTAL;
    const F = qFlow({
      label: 'Frage', total: TOTAL, solved: solvedN, at,
      make: (j, done, next) => (j % 2 ? reasonCard : lineCard)(Math.floor(j / 2), done, next),
      save: o => { solvedN = o.n; at = o.at; persist(); classics.hidden = solvedN < TOTAL; },
      onAll: (last, fresh) => {
        if (ctx.done() && !fresh) { last.add(h('div', { class: 'note', html: rich('**Alle Fehler gefunden!** Die Stolperfallen der Verknüpfungsaufgaben kennst du jetzt.') })); return; }
        const fin = h('button', { class: 'btn primary', type: 'button' }, 'Fertig');
        fin.addEventListener('click', () => {
          if (finished) return;
          finished = true;
          fin.disabled = true;
          ctx.finish(starsFrom(mistakes, 1, 4), `Fehlerjagd geschafft! ${missText(mistakes, 'Alle Fehler auf Anhieb gefunden.')} Die Stolperfallen der Verknüpfungsaufgaben kennst du jetzt.`);
          Progress.clearPart('w4', 'errors');
        });
        last.add(h('div', { class: 'row' }, fin));
      }
    });
    root.append(
      profSays('In jeder Karte ist **genau eine** Zeile falsch. Tippe zuerst die falsche Zeile an – dann begründe, warum sie falsch ist. Die Fehler sind die Klassiker bei Verknüpfungsaufgaben.', { scale: 2 }),
      h('div', { class: 'w4-head' }, h('span', { class: 'pixel' }, 'Fehlerjagd'), tally), F.el,
      classics
    );
    showTally();
  });

  if (typeof registerReview === 'function') registerReview('w4', { statements: STATEMENTS });
})();
