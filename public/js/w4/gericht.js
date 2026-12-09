'use strict';
/* =====================================================================
   Welt 4 · Modus 6: Paradox-Gericht
   Paradox-Behauptungen vor Gericht. Ich bin Richter: Welcher Effekt löst
   sie auf (Zeitdilatation, Längenkontraktion, Gleichzeitigkeit), und
   welche Annahme war falsch? Zwei Fragen pro Fall, eine pro Screen;
   nach der zweiten steht das Urteil in der Karte.
   ===================================================================== */
(() => {
  /* Die drei Werkzeuge, gleich lang formuliert (die richtige Antwort darf nicht auffallen) */
  const EFFECTS = {
    td: 'Zeitdilatation: Bewegte Uhren gehen langsamer.',
    lc: 'Längenkontraktion: Bewegte Längen sind kürzer.',
    sim: 'Gleichzeitigkeit: Sie hängt vom System ab.'
  };

  const CASES = [
    { who: 'Herr Klassisch', title: 'Die Garage, die passt und nicht passt',
      claim: 'Eine Garage hat die Eigenlänge 4 m, ein Auto die Eigenlänge 5 m; es fährt mit $0,8\\,c$ hinein ($γ = \\frac{5}{3}$). Die Garage sagt: Das Auto ist nur 3 m lang und passt hinein, kurz sind beide Tore zu. Der Fahrer sagt: Die Garage ist nur 2,4 m lang, es passt nie. **Die Relativitätstheorie widerspricht sich!**',
      effQ: 'Welcher Effekt löst den Widerspruch zwischen Garage und Fahrer auf?',
      effect: 'sim', effectOk: 'Richtig: „Beide Tore gleichzeitig zu“ verknüpft zwei Ereignisse an verschiedenen Orten. Gleichzeitigkeit ist relativ.',
      effectWhy: {
        td: 'Uhrengänge spielen hier keine Hauptrolle. Der Knackpunkt ist das Wort „gleichzeitig“ in „beide Tore gleichzeitig zu“.',
        lc: 'Die Längenkontraktion **erzeugt** das Paradoxon (3 m bzw. 2,4 m), sie löst es nicht auf. Aufgelöst wird es durch die Gleichzeitigkeit.' },
      assume: [
        { t: '„Beide Tore sind gleichzeitig zu“ gilt in jedem System.', ok: true, why: 'Genau. Im Garagensystem schließt die Einfahrt 4,2 ns vor dem Öffnen der Ausfahrt. Im Autosystem öffnet die Ausfahrt 10,8 ns **vor** dem Schließen der Einfahrt.' },
        { t: 'Das Auto ist im Garagensystem nur 3 m lang, also kürzer als 4 m.', why: 'Das stimmt: $5\\,\\text{m}/γ = 3$ m. Daran liegt es nicht.' },
        { t: 'Die Garage ist im Autosystem nur 2,4 m lang, also kürzer als 5 m.', why: 'Das stimmt: $4\\,\\text{m}/γ = 2,4$ m. Daran liegt es nicht.' }
      ],
      verdict: 'Klage abgewiesen. Beide Rechnungen sind richtig. „Passt hinein“ heißt „beide Tore gleichzeitig zu“ – und Gleichzeitigkeit an verschiedenen Orten ist relativ. Messbar und für alle gleich: Kein Tor trifft das Auto.' },

    { who: 'Zweistein', title: 'Wer ist hier eigentlich der Jüngere?',
      claim: 'Ich bin mit $0,8\\,c$ zu einem Stern in 8 Lichtjahren Entfernung und sofort wieder zurück geflogen, mein Zwilling Einstein blieb auf der Erde. Für mich hat sich doch die Erde bewegt, erst weg, dann zurück. Also gingen **Einsteins** Uhren langsamer. **Einstein muss beim Wiedersehen jünger sein als ich!**',
      effQ: 'Welcher Effekt fehlt in Zweisteins Gegenrechnung?',
      effect: 'sim', effectOk: 'Richtig: Bei der Umkehr wechselt Zweistein das Inertialsystem, und sein „jetzt auf der Erde“ springt nach vorn.',
      effectWhy: {
        td: 'Die Zeitdilatation steckt in Zweisteins Rechnung schon drin (die Erduhr geht für ihn langsam). Was fehlt, ist der Sprung der Gleichzeitigkeit bei der Umkehr.',
        lc: 'Die Längenkontraktion steckt in Zweisteins Rechnung schon drin (4,8 Lj). Was fehlt, ist der Sprung der Gleichzeitigkeit bei der Umkehr.' },
      assume: [
        { t: 'Zweistein bleibt die ganze Zeit in einem einzigen Inertialsystem.', ok: true, why: 'Genau. Zweistein wechselt bei der Umkehr das Inertialsystem, Einstein nicht – die Lage ist nicht symmetrisch. Dabei springt Zweisteins „jetzt auf der Erde“ um 12,8 J nach vorn (Bonus-Formel $2·v·L/c^2$). Bilanz: $3,6 + 12,8 + 3,6 = 20$ J.' },
        { t: 'Auf jedem geraden Teilstück gehen Einsteins Uhren für Zweistein langsamer.', why: 'Das stimmt sogar, auf jedem geraden Teilstück. Das Problem ist der Wechsel des Systems bei der Umkehr.' },
        { t: 'Der Stern ist im Erdsystem 8 Lichtjahre von der Erde entfernt.', why: 'Das stimmt, im Erdsystem. Daran liegt es nicht.' }
      ],
      assumeHint: 'Zwei der drei Aussagen stimmen. Wer wechselt bei der Umkehr das Inertialsystem?',
      verdict: 'Klage abgewiesen. Einstein bleibt in einem Inertialsystem, Zweistein wechselt es bei der Umkehr („Beschleunigung ist absolut“). Mit dem Gleichzeitigkeitssprung kommt auch Zweistein auf 20 Erdjahre. Zweistein ist 8 Jahre jünger.' },

    { who: 'Frau Schnellrechner', title: 'Die Besatzung muss lügen',
      claim: 'Ein Stern ist im Erdsystem 8 Lichtjahre entfernt, ein Raumschiff fliegt mit $0,8\\,c$ hin. Das dauert **mindestens 10 Jahre**. Wenn die Borduhr bei der Ankunft 6 Jahre zeigt und die Besatzung sagt, sie sei in ihrem System nur 6 Jahre unterwegs gewesen, dann rechnet die Besatzung falsch!',
      effQ: 'Mit welchem Effekt erklärt die **Besatzung in ihrem eigenen System**, dass sie nur 6 Jahre braucht?',
      effect: 'lc', effectOk: 'Richtig: Für die Besatzung bewegt sich die Strecke Erde–Stern und ist auf $8/γ = 4,8$ Lj kontrahiert.',
      effectWhy: {
        td: 'Aus Erdsicht stimmt das: Die Borduhr geht langsam. Gefragt ist aber die Sicht der Besatzung – in ihrem System ruht ihre Uhr. Ihr Argument ist die kürzere Strecke.',
        sim: 'Für die Flugdauer an Bord braucht man keine Gleichzeitigkeit, nur die Strecke im Schiffssystem.' },
      assume: [
        { t: 'Die Strecke ist auch für die Besatzung 8 Lj lang.', ok: true, why: 'Genau. Für die Besatzung fliegen Erde und Stern, die Strecke ist auf $8/γ = 4,8$ Lj kontrahiert: $4,8/0,8 = 6$ Jahre.' },
        { t: 'Das Schiff fliegt relativ zur Erde mit 0,8 c.', why: 'Das stimmt in beiden Systemen: Die Relativgeschwindigkeit ist für beide gleich.' },
        { t: 'Im Erdsystem dauert der Flug 10 Jahre.', why: 'Das stimmt: $8/0,8 = 10$ Jahre im Erdsystem.' }
      ],
      verdict: 'Klage abgewiesen. Die Erde rechnet mit Zeitdilatation ($10/γ = 6$), die Besatzung mit Längenkontraktion ($4,8/0,8 = 6$). Dasselbe messbare Ergebnis: Die Borduhr zeigt 6 Jahre.' },

    { who: 'Herr Myonski', title: 'Myonen ohne Zeitdilatation', alone: true,
      claim: 'Ein Myon entsteht in 10 km Höhe und fliegt mit $0,999\\,c$ Richtung Boden. Im Ruhesystem des Myons läuft seine Uhr ganz normal: mittlere Lebensdauer $τ_0 = 2,2\\,\\text{µs}$. In dieser Zeit schafft es nur etwa 660 m. **Im Myonsystem dürfte also kein Myon den Boden erreichen!**',
      effQ: 'Mit welchem Effekt erklärt man **im Myonsystem**, dass viele Myonen den Boden erreichen?',
      effect: 'lc', effectOk: 'Richtig: Im Myonsystem rast die Atmosphäre heran und ist auf $10\\,\\text{km}/γ ≈ 447$ m kontrahiert.',
      effectWhy: {
        td: 'Im Myonsystem ruht das Myon, seine eigene Uhr ist nicht gedehnt. Die Zeitdilatation ist die Erklärung im **Erdsystem**.',
        sim: 'Die Gleichzeitigkeit braucht man hier nicht. Im Myonsystem ist einfach die Atmosphäre kürzer.' },
      assume: [
        { t: 'Die Atmosphäre ist auch im Myonsystem 10 km dick.', ok: true, why: 'Genau. Im Myonsystem rast die Atmosphäre heran und ist auf $10\\,\\text{km}/γ ≈ 447$ m kontrahiert ($γ ≈ 22,4$ bei $0,999\\,c$). Das schafft das Myon.' },
        { t: 'Im Myonsystem lebt das Myon im Mittel 2,2 µs.', why: 'Das stimmt, das ist seine Eigenzeit.' },
        { t: 'Das Myon fliegt relativ zur Erde fast mit c.', why: 'Das stimmt: $0,999\\,c$.' }
      ],
      verdict: 'Klage abgewiesen. Erdsystem: Zeitdilatation ($τ = γ·τ_0$). Myonsystem: Längenkontraktion der Atmosphäre. Gleiches messbares Ergebnis: Viele Myonen kommen am Boden an.' },

    { who: 'Frau Symmetrie', title: 'Zwei langsame Uhren', alone: true,
      claim: 'Ein Raumschiff fliegt gleichförmig an der Erde vorbei. Die Erde sagt: Die Schiffsuhr geht langsamer. Das Schiff sagt: Die Erduhr geht langsamer. **Beide Uhren können nicht gleichzeitig die langsamere sein!**',
      effQ: 'Welcher Effekt löst auf, dass beide die Uhr des anderen als langsamer messen?',
      effect: 'sim', effectOk: 'Richtig: Wer zwei entfernte Uhren vergleicht, braucht „gleichzeitig“ – und das ist in jedem System anders.',
      effectWhy: {
        td: 'Die Zeitdilatation ist ja gerade die Behauptung. Aufgelöst wird der scheinbare Widerspruch durch das, was „gleichzeitig“ beim Uhrenvergleich bedeutet.',
        lc: 'Längen spielen hier keine Rolle – es geht um den Vergleich zweier Uhren an verschiedenen Orten.' },
      assume: [
        { t: 'Beide vergleichen dieselben Uhrenstände „zur selben Zeit“.', ok: true, why: 'Genau. Wer eine bewegte Uhr mit eigenen Uhren an verschiedenen Orten vergleicht, braucht „gleichzeitig“ – und das ist in jedem System anders. Jeder vergleicht andere Ereignispaare, darum gibt es keinen Widerspruch.' },
        { t: 'Für die Erde geht die Uhr im Schiff langsamer.', why: 'Das stimmt – im Erdsystem.' },
        { t: 'Für das Schiff geht umgekehrt die Uhr auf der Erde langsamer.', why: 'Das stimmt auch – im Schiffssystem.' }
      ],
      verdict: 'Klage abgewiesen. Solange keiner umkehrt, misst jeder die Uhr des anderen als langsamer – beide haben recht. Erst ein Treffpunkt (Umkehr, Wiedersehen) liefert einen direkten Vergleich, und der ist eindeutig.' },

    { who: 'Herr Blitz', title: 'Der Zug im Tunnel',
      claim: 'Ein Zug mit 100 m Eigenlänge fährt mit $0,6\\,c$ ($γ = 1,25$) durch einen Tunnel mit 90 m Eigenlänge. Im Tunnelsystem ist der Zug nur 80 m lang und ganz im Tunnel, als an beiden Tunnelenden **gleichzeitig** ein Blitz einschlägt. Im Zugsystem ist aber der Tunnel nur 72 m lang – **der Zug ragt hinaus und wird getroffen!**',
      effQ: 'Welcher Effekt löst den Widerspruch auf?',
      effect: 'sim', effectOk: 'Richtig: „Gleichzeitig“ gilt nur im Tunnelsystem. Im Zugsystem schlagen die Blitze nacheinander ein.',
      effectWhy: {
        td: 'Uhrengänge erklären nicht, warum der Zug im Zugsystem verschont bleibt. Es geht um die Reihenfolge der Blitze.',
        lc: 'Die Längenkontraktion steckt in der Behauptung (80 m bzw. 72 m). Sie löst den Widerspruch nicht auf.' },
      assume: [
        { t: 'Die Blitze schlagen auch im Zugsystem gleichzeitig ein.', ok: true, why: 'Genau. Im Zugsystem schlägt der Blitz am Ausgang **früher** ein – da liegt der heranrückende Tunnelausgang noch vor der Zugspitze – und der Blitz am Eingang **später**, wenn der Tunneleingang schon hinter dem Zugende ist. Kein Treffer, in beiden Systemen.' },
        { t: 'Im Zugsystem ist der Tunnel nur 72 m lang, also zu kurz.', why: 'Das stimmt: $90\\,\\text{m}/1,25 = 72$ m.' },
        { t: 'Im Tunnelsystem ist der Zug nur 80 m lang und passt hinein.', why: 'Das stimmt: $100\\,\\text{m}/1,25 = 80$ m.' }
      ],
      verdict: 'Klage abgewiesen. Das messbare Ergebnis (Treffer ja oder nein) ist in beiden Systemen gleich: kein Treffer. Die Blitze sind nur im Tunnelsystem gleichzeitig.' },

    { who: 'Frau Sternuhr', title: 'Die Uhr am Stern lügt',
      claim: 'Ein Raumschiff fliegt mit $0,8\\,c$ zu einem Stern, der im Erdsystem 8 Lichtjahre entfernt ist. Bei der Ankunft sagt die Besatzung: Auf der Erde ist es jetzt 3,6 Jahre nach dem Start. Die Uhr am Stern zeigt aber 10 Jahre – und die ist mit der Erduhr synchronisiert! **Eine der beiden Uhren geht falsch.**',
      effQ: 'Welcher Effekt erklärt, dass trotzdem beide Uhren richtig gehen?',
      effect: 'sim', effectOk: 'Richtig: Erd- und Sternuhr sind nur im Erdsystem synchron.',
      effectWhy: {
        td: 'Die 3,6 J kommen aus der Zeitdilatation – aber warum die Sternuhr trotzdem 10 J zeigt, erklärt erst die Gleichzeitigkeit.',
        lc: 'Die Längenkontraktion liefert nur die kürzere Strecke für die Besatzung (4,8 Lj, also 6 J Bordzeit). Warum die Sternuhr bei der Ankunft 10 J zeigt, obwohl laut Besatzung auf der Erde „jetzt“ erst 3,6 J vergangen sind, erklärt erst die Gleichzeitigkeit.' },
      assume: [
        { t: 'Erd- und Sternuhr sind auch für die Besatzung synchron.', ok: true, why: 'Genau. Synchron sind sie nur im Erdsystem. Vom Schiff aus geht die hintere Uhr – die Sternuhr – um 6,4 J vor (Bonus-Formel $v·L_0/c^2$): $3,6 + 6,4 = 10$ ✓.' },
        { t: 'Die Sternuhr zeigt bei der Ankunft des Schiffs 10 Jahre an.', why: 'Das stimmt – das kann man direkt ablesen, in jedem System.' },
        { t: 'Für die Besatzung geht die Erduhr langsamer.', why: 'Das stimmt: In 6 Jahren Bordzeit vergehen für die Besatzung auf der Erde $6/γ = 3,6$ J.' }
      ],
      verdict: 'Klage abgewiesen. Beide Uhren gehen richtig. „Jetzt auf der Erde“ ist eine Gleichzeitigkeitsaussage und damit relativ.' },

    { who: 'Herr Bremser', title: 'Die gebremste Uhr',
      claim: 'Beim Zwillingsparadoxon (Stern in 8 Lichtjahren, $0,8\\,c$) ist Zweistein am Ende 8 Jahre jünger. Klar: Bei der Umkehr wird er heftig beschleunigt, und **Beschleunigung bremst die Uhr**. Ohne die Beschleunigung gäbe es keinen Altersunterschied.',
      effQ: 'Welcher Effekt erzeugt den Altersunterschied tatsächlich?',
      effect: 'td', effectOk: 'Richtig: In den langen Flugphasen geht Zweisteins Uhr im Erdsystem um den Faktor $γ$ langsamer – abhängig nur von $v$.',
      effectWhy: {
        lc: 'Längenkontraktion beschreibt Strecken. Der Altersunterschied entsteht, weil Zweisteins Uhr im Erdsystem in den langen Flugphasen langsamer geht.',
        sim: 'Die Gleichzeitigkeit erklärt Zweisteins Bilanz bei der Umkehr. Hier geht es aber darum, was den Gang einer Uhr bestimmt: nur $v$.' },
      assume: [
        { t: 'Beschleunigung lässt eine Uhr langsamer gehen.', ok: true, why: 'Genau. Uhren hängen nur von $v$ ab (Zeitdilatation mit $γ$). Myonen im CERN-Speicherring spüren rund $10^{18}\\,g$ und leben trotzdem genau um den Faktor $γ$ länger. Eine kurze Umkehr ändert das Ergebnis praktisch nicht.' },
        { t: 'Zweistein wird bei der Umkehr stark beschleunigt.', why: 'Das stimmt – und darum wechselt er das Inertialsystem.' },
        { t: 'Zweistein ist beim Wiedersehen der Jüngere.', why: 'Das stimmt: 8 Jahre jünger.' }
      ],
      assumeHint: 'Zwei der drei Aussagen stimmen. Wovon hängt der Gang einer Uhr ab?',
      verdict: 'Klage abgewiesen. Der Altersunterschied entsteht in den langen Flugphasen durch die Zeitdilatation. Die Beschleunigung zeigt nur an, wer das Inertialsystem wechselt – sie bremst keine Uhr.' },

    { who: 'Herr Schaffner', title: 'Einer misst falsch',
      claim: 'Ich habe meinen Zug im Stillstand vermessen: 100 m. Die Bahnsteigaufsicht misst ihn beim Vorbeifahren mit $0,8\\,c$ nur 60 m lang. **Sie misst falsch – oder es ist nur eine optische Täuschung!**',
      effQ: 'Welcher Effekt steckt hinter den 60 m?',
      effect: 'lc', effectOk: 'Richtig: $L = L_0/γ = 100\\,\\text{m}·\\frac{3}{5} = 60$ m.',
      effectWhy: {
        td: 'Gemessen wird eine Länge, keine Zeitdauer.',
        sim: 'Die Gleichzeitigkeit steckt in der Messmethode (Anfang und Ende gleichzeitig markieren). Der Effekt selbst ist aber die Längenkontraktion.' },
      assume: [
        { t: 'Es gibt nur eine einzige „wahre“ Länge des Zuges.', ok: true, why: 'Genau. $L_0 = 100$ m ist die Eigenlänge im Zugsystem. Im Bahnsteigsystem ist der Zug $L_0/γ = 60$ m lang. Beide messen richtig, mit ihrer jeweiligen Gleichzeitigkeit. Und es ist keine Täuschung: Die Marken am Bahnsteig haben wirklich 60 m Abstand.' },
        { t: 'Im eigenen Ruhesystem, dem Zugsystem, ist der Zug 100 m lang.', why: 'Das stimmt: Das ist seine Eigenlänge.' },
        { t: 'Der Zug fährt relativ zum Bahnsteig mit 0,8 c.', why: 'Das stimmt, und daraus folgt $γ = 5/3$.' }
      ],
      verdict: 'Klage abgewiesen. Längenkontraktion ist eine echte Messung, keine Täuschung. Wie der Zug dabei **aussieht** (Fotos, Lichtlaufzeiten), ist ein eigenes Thema – Welt 6.' }
  ];
  const effOpts = K => Object.entries(EFFECTS).map(([k, t]) => ({ t, ok: k === K.effect, why: k === K.effect ? K.effectOk : K.effectWhy[k] }));
  /* Frage 1 je Fall (Welcher Effekt?) als Daten für Modus und Wiederholung (Welt 10).
     alone im Fall: Die Frage ist ohne die Klage verständlich, dann trägt sie m und kommt in den Pool. */
  const EFF_HINT = 'Geht es um eine Dauer, eine Länge oder um „gleichzeitig an verschiedenen Orten“?';
  const EFFECT_QS = CASES.map(K => Object.assign(K.alone ? { m: 'gericht' } : {}, { q: K.effQ, opts: effOpts(K), hint: EFF_HINT }));
  (W4.data = W4.data || {}).gericht = { CASES, EFFECTS, EFFECT_QS };

  registerMode('w4', 'gericht', (root, ctx) => {
    const KEY = 'w4/gericht';
    const TOTAL = CASES.length * 2;
    const sv = Store.data.parts[KEY] || {};
    const int = x => (Number.isInteger(x) ? x : 0);
    // Zwischenstand n = gelöste Fragen (Altstand bis 1.4.0: i = Fall, p = Phase). Nach dem Abschluss leer: dann alles zum Nachlesen.
    const hasSaved = Number.isInteger(sv.n) || Number.isInteger(sv.i);
    let solvedN = Number.isInteger(sv.n) ? sv.n : Number.isInteger(sv.i) ? Math.min(TOTAL, sv.i * 2 + Math.min(2, int(sv.p))) : (ctx.done() ? TOTAL : 0);
    let at = sv.at, mistakes = hasSaved ? int(sv.m) : 0, finished = false;
    const tally = h('span', { class: 'muted' });
    const box = h('div', { class: 'stack' });
    root.append(
      profSays('Willkommen im **Paradox-Gericht**. Du bist Richter. Jede Klage behauptet, die Relativitätstheorie widerspreche sich. Du entscheidest: **Welcher Effekt löst das auf** – und **welche Annahme** des Klägers war falsch?', { scale: 2 }),
      h('div', { class: 'w4-head' }, h('span', { class: 'pixel' }, 'Verhandlung'), tally), box,
      why('**Die drei Werkzeuge des Gerichts:**<br>**Zeitdilatation:** Bewegte Uhren gehen langsamer, $Δt = γ·Δt_0$.<br>**Längenkontraktion:** Bewegte Längen sind kürzer, $L = L_0/γ$.<br>**Relativität der Gleichzeitigkeit:** Was in einem System gleichzeitig ist, ist es in einem anderen nicht (Welt 3). Faustregel: Wenn zwei Systeme Widersprüchliches über **gleichzeitige** Dinge an **verschiedenen Orten** sagen – Garage, Tunnel, „jetzt auf der Erde“ –, ist es fast immer die Gleichzeitigkeit.', 'Werkzeugkasten'));
    ctx.setHelp({ task: 'Paradoxa der speziellen Relativitätstheorie beurteilen: Welcher Effekt (Zeitdilatation, Längenkontraktion, Relativität der Gleichzeitigkeit) löst eine Behauptung auf, und welche Annahme ist falsch?', answer: '', feedback: '', values: {} });
    const showTally = () => W4.tally(tally, mistakes);

    function persist() {
      if (finished) return; // nach dem Abschluss leer
      Store.data.parts[KEY] = { n: solvedN, at: Number.isInteger(at) ? at : 0, m: mistakes };
      Store.save();
    }
    const claimTask = K => `Paradox-Behauptung (${K.who}): ${plain(K.claim)}`;
    const scene = (card, k) => W4.scene(card, `Fall ${k + 1}: ${CASES[k].title}`, `**Kläger: ${CASES[k].who}.** ${CASES[k].claim}`);
    // Fehlversuche sofort zählen und speichern: Neuladen vor dem Lösen löscht sie nicht
    const miss = d => { mistakes += d; showTally(); persist(); };
    const timers = new Set();
    function verdictBox(K, fresh = false) {
      const stampEl = h('div', { class: 'stamp stay' + (fresh ? ' w4-drop' : ''), 'aria-hidden': 'true' }, h('span', { class: 'stamp-ink' }, 'ABGEWIESEN'));
      const box = h('div', { class: 'note court-verdict stack-s' }, h('span', { class: 'pixel ink' }, 'Urteil'), h('div', { html: rich(K.verdict) }), stampEl);
      if (fresh) {
        // Hammerschlag: Der Stempel fällt von oben, beim Aufprall Klang, Staub und kleines Wackeln (Fx-Stufen regeln die Stärke)
        Sound.play('w4Hammer');
        const id = setTimeout(() => { timers.delete(id); if (!stampEl.isConnected) return; Haptics.buzz(12); Fx.shake(2, 150); Particles.at(stampEl, 'dust', 6); }, 240);
        timers.add(id);
      }
      return box;
    }
    /* Frage 1 je Fall: Welcher Effekt? */
    function effectCard(k, done, next) {
      const K = CASES[k], E = EFFECT_QS[k];
      const card = mcq({ q: E.q, label: 'Welcher Effekt?', opts: E.opts, hint: E.hint,
        task: `${claimTask(K)} ${plain(K.effQ)} Zur Wahl stehen: Zeitdilatation, Längenkontraktion, Relativität der Gleichzeitigkeit.`, done,
        onDone: () => { next(); } });
      askCtx(scene(card, k), { lab: false, about: `${K.title}: ${plain(K.effQ)}` }, false);
      if (!done) liveMiss(card, miss);
      return card;
    }
    /* Frage 2 je Fall: Welche Annahme ist falsch? Danach das Urteil in der Karte. */
    function assumeCard(k, done, next) {
      const K = CASES[k];
      const q = 'Welche Annahme des Klägers ist falsch?';
      const card = mcq({ q, label: 'Welche Annahme ist falsch?', opts: K.assume, hint: K.assumeHint || 'Zwei der drei Aussagen stimmen. Welche schmuggelt etwas Absolutes ein?',
        task: `${claimTask(K)} ${q} (Genau eine der Aussagen ist falsch.)`, done,
        onDone: () => { card.add(verdictBox(K, true)); askCtx(card, { feedback: plain(K.assume.find(o => o.ok).why) + ' Urteil: ' + plain(K.verdict) }); next(); } });
      if (done) card.add(verdictBox(K));
      askCtx(scene(card, k), { lab: false, about: `${K.title}: ${q}` }, false);
      if (!done) liveMiss(card, miss);
      return card;
    }
    function startFlow() {
      box.innerHTML = '';
      const F = qFlow({
        label: 'Frage', total: TOTAL, solved: solvedN, at,
        make: (j, done, next) => (j % 2 ? assumeCard : effectCard)(Math.floor(j / 2), done, next),
        save: o => { solvedN = o.n; at = o.at; persist(); },
        onAll: (last, fresh) => {
          if (!fresh && ctx.done()) {
            last.add(h('div', { class: 'note', html: rich('**Alle Klagen verhandelt!** Keine einzige hat gehalten – die Relativitätstheorie widerspricht sich nicht.') }),
              h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { Sound.play('click'); restart(); } }, 'Nochmal verhandeln')));
            return;
          }
          const fin = h('button', { class: 'btn primary', type: 'button' }, 'Sitzung schließen');
          fin.addEventListener('click', () => {
            if (finished) return;
            finished = true; fin.disabled = true;
            ctx.finish(starsFrom(mistakes, 1, 4), `Alle Paradoxa abgewiesen! ${missText(mistakes, 'Kein einziges Fehlurteil.')}`);
            Progress.clearPart('w4', 'gericht');
          });
          last.add(h('div', { class: 'row' }, fin));
        }
      });
      box.append(F.el);
    }
    function restart() {
      solvedN = 0; at = 0; mistakes = 0; finished = false;
      persist(); showTally(); startFlow();
      box.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    }
    showTally();
    startFlow();
    return () => { timers.forEach(clearTimeout); timers.clear(); };
  });

  /* Wiederholung (Welt 10): Effekt-Fragen ohne Klage verständlich; zwei falsche Annahmen als Aussagen für „Stimmt's?“.
     Die Annahme steht wörtlich da, das why ist der Kernsatz ihrer Begründung (gekürzt: origin 'abgeleitet'). */
  if (typeof registerReview === 'function') registerReview('w4', {
    mcq: EFFECT_QS.filter(E => E.m),
    statements: [
      { m: 'gericht', t: CASES[3].assume[0].t, ok: false, origin: 'abgeleitet',
        why: 'Im Myonsystem rast die Atmosphäre heran und ist auf $10\\,\\text{km}/γ ≈ 447$ m kontrahiert ($γ ≈ 22,4$ bei $0,999\\,c$).' },
      { m: 'gericht', t: CASES[6].assume[0].t, ok: false, origin: 'abgeleitet',
        why: 'Synchron sind sie nur im Erdsystem.' }
    ]
  });
})();
