'use strict';
/* =====================================================================
   Welt 4 · Modus 8: Boss „Generalprobe Relativität“ – Schularbeit
   Teil A Multiple Choice (je 1 P), Teil B Rechnen (je 2 P),
   Teil C Verknüpfungsaufgabe nach Rezept (5 Schritte, 8 P),
   Teil D Erklären (je 3 P). Wiederholung aus Welt 1–3: 7 von 37 Punkten.
   Eine Aufgabe pro Screen, freies Blättern, beliebig oft wiederholbar.
   ===================================================================== */
(() => {
  const MC = [
    { world: 'w1', mode: 'comic', q: 'Wie lautet das **2. Postulat** der speziellen Relativitätstheorie?',
      opts: [
        { t: 'Licht hat im Vakuum in jedem Inertialsystem die Geschwindigkeit $c$, egal wie sich Quelle oder Beobachter bewegen.', ok: true, why: 'Genau: die Konstanz von $c$.' },
        { t: 'Die Naturgesetze haben in allen Inertialsystemen dieselbe Form, kein Inertialsystem ist vor einem anderen ausgezeichnet.', why: 'Das ist **Postulat 1**, das Relativitätsprinzip.' },
        { t: 'Kein Signal kann schneller als das Licht sein, und kein Körper mit Masse erreicht je die Lichtgeschwindigkeit.', why: 'Das folgt erst aus der Theorie, ist aber kein Postulat.' }
      ], hint: 'Postulat 2 handelt von $c$.' },
    { world: 'w2', mode: 'eigenzeit', q: 'Eine Uhr fliegt an einer Beobachterin vorbei. Wer misst die **Eigenzeit** zwischen zwei Ticks dieser Uhr?',
      opts: [
        { t: 'Die Uhr selbst, in ihrem eigenen Ruhesystem.', ok: true, why: 'Beide Ticks passieren bei der Uhr, also am selben Ort. Das ist die Eigenzeit, immer die kürzeste gemessene Zeit.' },
        { t: 'Die Beobachterin, relativ zu der sich die Uhr bewegt.', why: 'Sie misst $Δt = γ·Δt_0$, die längere Zeit.' },
        { t: 'Beide dieselbe, denn Zeit vergeht für alle gleich.', why: 'Nein: $Δt = γ·Δt_0$ mit $γ > 1$, sobald sich die Uhr bewegt.' }
      ], hint: 'Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.' },
    { world: 'w3', mode: 'comic', q: 'Ein Zug fährt an einem Bahnsteig vorbei. Im Bahnsteigsystem schlagen zwei Blitze **gleichzeitig** ein, einer an der Zugspitze, einer am Zugende. Was gilt im Zugsystem?',
      opts: [
        { t: 'Der Blitz an der Zugspitze schlägt früher ein als der am Ende.', ok: true, why: 'Genau – Relativität der Gleichzeitigkeit. Im Zugsystem liegt das Ereignis vorne (in Fahrtrichtung) früher.' },
        { t: 'Die beiden Blitze schlagen auch im Zugsystem gleichzeitig ein.', why: 'Gleichzeitigkeit an verschiedenen Orten längs der Bewegung hängt vom System ab – im Zugsystem sind sie nicht gleichzeitig.' },
        { t: 'Der Blitz am Zugende schlägt früher ein als der an der Spitze.', why: 'Umgekehrt: Der Zug fährt dem vorderen Ereignis entgegen; im Zugsystem liegt es früher.' }
      ], hint: 'Gleichzeitigkeit hängt vom System ab. Welchem Blitz fährt der Zug entgegen?' },
    { world: 'w4', mode: 'zwillinge', q: 'Zweistein fliegt zu einem Stern und zurück, sein Zwilling Einstein bleibt auf der Erde. Warum ist beim Wiedersehen Zweistein der Jüngere und nicht Einstein?',
      opts: [
        { t: 'Nur Zweistein wechselt bei der Umkehr das Inertialsystem.', ok: true, why: 'Genau: Die Lage ist nicht symmetrisch. Beschleunigung ist absolut – sie ist aber nicht die Ursache, sondern zeigt den Systemwechsel an.' },
        { t: 'Die Beschleunigung bei der Umkehr hat Zweisteins Uhr gebremst.', why: 'Uhren hängen nur von $v$ ab (Myonen im Speicherring). Die Beschleunigung bremst keine Uhr.' },
        { t: 'Zweistein hat sich im Gegensatz zu Einstein „wirklich“ bewegt.', why: 'Gleichförmige Bewegung ist relativ. Entscheidend ist der Wechsel des Inertialsystems.' }
      ], hint: 'Wer spürt die Umkehr – und was bedeutet das?' },
    { world: 'w4', mode: 'garage', q: 'Garage mit Eigenlänge 4 m, Auto mit Eigenlänge 5 m, $v = 0,8\\,c$: Im Garagensystem passt das Auto hinein, im Autosystem nicht. Wer hat recht?',
      opts: [
        { t: 'Beide: „Beide Tore gleichzeitig zu“ gilt nur im Garagensystem.', ok: true, why: 'Genau. Die Reihenfolge von E1 und E2 hängt vom System ab. Messbar für alle: kein Unfall.' },
        { t: 'Nur die Garage, denn sie ruht, und ihr System ist das richtige.', why: 'Kein Inertialsystem ist ausgezeichnet.' },
        { t: 'Nur der Fahrer, denn nur das Auto hat seine volle Eigenlänge.', why: 'Die Garage hat ihre Eigenlänge im Garagensystem. Beide rechnen richtig.' }
      ], hint: 'Scheinbarer Widerspruch ⇒ nach der Gleichzeitigkeit suchen.' },
    { world: 'w4', mode: 'raumschiff', q: 'Sternreise: Ein Stern ist im Erdsystem 8 Lj entfernt, ein Schiff fliegt mit $0,8\\,c$ hin. Welche Größe ist für die Besatzung **anders** als im Erdsystem?',
      opts: [
        { t: 'Die Länge der Strecke Erde–Stern: 4,8 Lj statt 8 Lj.', ok: true, why: 'Genau. Was die Borduhr bei der Ankunft zeigt (6 J), ist dagegen in beiden Systemen gleich.' },
        { t: 'Die Anzeige der Borduhr bei der Ankunft des Schiffs am Stern.', why: 'Ein Uhrenstand bei einem Ereignis ist ein Messwert – gleich in allen Systemen.' },
        { t: 'Die Relativgeschwindigkeit von Schiff und Erde.', why: 'Die ist in beiden Systemen $0,8\\,c$.' }
      ], hint: 'Messwerte bei Ereignissen sind in allen Systemen gleich.' },
    { world: 'w4', mode: 'comic', q: 'Myonen in einem Speicherring spüren eine Beschleunigung von rund $10^{18}\\,g$ und leben trotzdem genau um den Faktor $γ$ länger. Was folgt daraus für das Zwillingsparadoxon?',
      opts: [
        { t: 'Die Beschleunigung bei der Umkehr bremst Zweisteins Uhr nicht.', ok: true, why: 'Genau. Uhren hängen nur von $v$ ab. Der Altersunterschied sammelt sich in den Flugphasen; die Umkehr zeigt nur den Wechsel des Inertialsystems an.' },
        { t: 'Der Altersunterschied entsteht nur während der Umkehr.', why: 'Umgekehrt: Er entsteht in den langen Flugphasen mit konstantem $v$.' },
        { t: 'Beschleunigte Uhren gehen schneller und gleichen das aus.', why: 'Gemessen wurde genau der $γ$-Faktor – die Beschleunigung ändert den Gang der Uhr in keine Richtung.' }
      ], hint: 'Was bestimmt, wie schnell eine Uhr geht?' },
    { world: 'w4', mode: 'errors', q: 'Am Bahnsteig wird ein vorbeifahrender Zug kürzer gemessen als seine Eigenlänge. Was stimmt?',
      opts: [
        { t: 'Das ist ein echtes Messergebnis mit gleichzeitig gesetzten Marken.', ok: true, why: 'Genau: Die Marken haben wirklich den Abstand $L_0/γ$. Wie der Zug **aussieht**, ist ein anderes Thema (Welt 6).' },
        { t: 'Das ist nur eine optische Täuschung durch die Lichtlaufzeit.', why: 'Messen ist nicht sehen. Die gleichzeitig gesetzten Marken haben einen echten Abstand.' },
        { t: 'Das ist ein Messfehler, denn der Zug ist eigentlich länger.', why: 'Beide Längen sind richtig gemessen, jede in ihrem System. Eine „eigentliche“ Länge gibt es nicht, nur die Eigenlänge im Ruhesystem.' }
      ], hint: 'Messen ist nicht dasselbe wie sehen.' }
  ];

  const CALC = [
    { world: 'w2', mode: 'eigenzeit', q: 'Ein Stab hat die Eigenlänge $L_0 = 100$ m und fliegt in Längsrichtung mit $v = 0,8\\,c$ ($γ = \\frac{5}{3}$) an einem Beobachter vorbei. Welche Länge misst der Beobachter?', unit: 'm', answer: 60, tol: .6,
      checks: [{ test: v => Math.abs(v - 100) < .6, msg: 'Das ist die Eigenlänge. Für den Beobachter bewegt sich der Stab, er ist kürzer.' }, { test: v => Math.abs(v - 500 / 3) < 1, msg: 'Durch $γ$, nicht mal $γ$: Bewegte Längen sind kürzer.' }],
      hint: '$L = L_0/γ$', solution: '$L = 100\\,\\text{m}·\\frac{3}{5} = 60$ m' },
    { world: 'w3', mode: 'order', q: 'Zwei Ereignisse liegen im System eines Beobachters $Δx = 900$ m auseinander und $Δt = 2\\,\\text{µs}$ nacheinander. Wie weit kommt Licht in dieser Zeit? Gib $c·Δt$ in m an ($c = 3·10^8$ m/s).', unit: 'm', answer: 600, tol: 6,
      checks: [{ test: v => Math.abs(v - .6) < .01, msg: 'Einheiten: $2\\,\\text{µs} = 2·10^{−6}$ s, nicht $2·10^{−9}$ s.' }, { test: v => Math.abs(v - 6e5) < 6e3, msg: 'Einheiten: µs heißt $10^{−6}$ s, nicht $10^{−3}$ s.' }, { test: v => Math.abs(v - 900) < 6, msg: 'Das ist $Δx$. Gefragt ist die Strecke, die Licht in $Δt$ schafft.' }],
      hint: '$c·Δt = 3·10^8\\,\\text{m/s}·2·10^{−6}$ s', solution: '$c·Δt = 3·10^8·2·10^{−6}\\,\\text{m} = 600$ m',
      explain: '$600$ m $< Δx = 900$ m: Kein Signal kann das eine Ereignis mit dem anderen verbinden, die Reihenfolge kann je nach System verschieden sein.' },
    { world: 'w4', mode: 'raumschiff', q: 'Ein Stern ist im Erdsystem 12 Lj entfernt, ein Raumschiff fliegt mit $0,6\\,c$ ($γ = 1,25$) hin. Wie lange dauert der Flug für die **Besatzung**, gemessen mit der Borduhr?', unit: 'Jahre', answer: 16, tol: .2,
      checks: [{ test: v => Math.abs(v - 20) < .2, msg: 'Das ist die Erdzeit. Die Bordzeit ist um den Faktor $γ = 1,25$ kürzer.' }, { test: v => Math.abs(v - 25) < .2, msg: 'Mal $γ$ ist die falsche Richtung.' }, { test: v => Math.abs(v - 9.6) < .1, msg: 'Das ist die Strecke für die Besatzung in Lj, nicht die Zeit.' }],
      hint: '$t_{Erde} = 12/0,6$, dann durch $γ$.', solution: '$t_{Erde} = 12/0,6 = 20$ J, $τ = 20/1,25 = 16$ J' },
    { world: 'w4', mode: 'raumschiff', q: 'Gleiche Reise (Strecke $s = 12$ Lj im Erdsystem, $0,6\\,c$, $γ = 1,25$): Wie lang ist die Strecke Erde–Stern für die **Besatzung**?', unit: 'Lj', answer: 9.6, tol: .1,
      checks: [{ test: v => Math.abs(v - 12) < .1, msg: 'Strecke für die Besatzung nicht kontrahiert! Für sie bewegen sich Erde und Stern.' }, { test: v => Math.abs(v - 15) < .1, msg: 'Durch $γ$, nicht mal $γ$.' }],
      hint: '$s_{Schiff} = s/γ$', solution: '$s_{Schiff} = \\frac{12}{1,25} = 9,6$ Lj; Gegenprobe $\\frac{9,6}{0,6} = 16$ J ✓' },
    { world: 'w4', mode: 'zwillinge', q: 'Zweistein fliegt mit $0,8\\,c$ ($γ = \\frac{5}{3}$) zu einem Stern, der im Erdsystem 6 Lj entfernt ist, und sofort zurück. Um wie viele Jahre ist er beim Wiedersehen jünger als sein Zwilling auf der Erde?', unit: 'Jahre', answer: 6, tol: .1,
      checks: [{ test: v => Math.abs(v - 9) < .1, msg: '9 J ist Zweisteins Bordzeit. Gefragt ist der Unterschied.' }, { test: v => Math.abs(v - 15) < .1, msg: '15 J ist die Erdzeit. Gefragt ist der Unterschied.' }, { test: v => Math.abs(v - 10) < .1, msg: 'Das wäre $t_{Erde}·(γ − 1)$. Richtig: $t_{Erde}·(1 − 1/γ)$.' }],
      hint: '$t_{Erde} = 2·6/0,8$, dann $τ = t_{Erde}/γ$.', solution: '$t_{Erde} = 2·6/0,8 = 15$ J, $τ = 15·\\frac{3}{5} = 9$ J, $t_{Erde} − τ = 15 − 9 = 6$ J' },
    { world: 'w4', mode: 'garage', q: 'Eine Garage hat die Eigenlänge 3 m, ein Auto die Eigenlänge 5 m. Wie schnell muss das Auto mindestens fahren, damit es im Garagensystem hineinpasst? Gib $v/c$ an.', unit: '', answer: .8, tol: .008,
      checks: [{ test: v => Math.abs(v - 5 / 3) < .01, msg: 'Das ist $γ_{min}$. Jetzt $v = c·\\sqrt{1 − 1/γ^2}$.' }, { test: v => Math.abs(v - .6) < .008, msg: '$0,6\\,c$ reicht für eine 4-m-Garage. Hier ist sie nur 3 m lang.' }],
      hint: 'Bedingung $5\\,\\text{m}/γ ≤ 3\\,\\text{m}$, also $γ_{min} = \\frac{5}{3}$.', solution: '$γ_{min} = 5/3$ ⇒ $v = c·\\sqrt{1 − 9/25} = 0,8\\,c$' }
  ];

  /* Teil C: Verknüpfungsaufgabe nach Rezept, 8 Punkte auf fünf Schritte */
  const RECIPE_SCENE = 'Ein Raumschiff fliegt mit $v = 0,6\\,c$ ($γ = 1,25$) von der Erde zu einem Stern; im Erdsystem ist die Strecke Erde–Stern $s = L_0 = 6$ Lj lang. Erd- und Sternuhr sind im Erdsystem synchronisiert und zeigen beim Start 0, die Borduhr auch. Rechne in Lj und Jahren ($c = 1$ Lj pro Jahr).';
  const RECIPE = [
    { type: 'mc', pts: 1, q: '**Rezept, Schritt 1 und 2:** Welche Uhr misst die Eigenzeit der Reise, und wo hat die Strecke Erde–Stern ihre Eigenlänge?',
      opts: [
        { t: 'Die Borduhr misst die Eigenzeit; Eigenlänge 6 Lj im Erdsystem.', ok: true, why: 'Genau: Die Borduhr ist bei Start und Ankunft dabei. Erde und Stern ruhen im Erdsystem.' },
        { t: 'Die Erduhr misst die Eigenzeit; Eigenlänge im Schiffssystem.', why: 'Die Erduhr ist bei der Ankunft nicht dabei, und im Schiffssystem ist die Strecke kontrahiert.' },
        { t: 'Die Sternuhr misst die Eigenzeit; Eigenlänge 6 Lj im Erdsystem.', why: 'Die Sternuhr ist beim Start nicht dabei. Eigenzeit braucht eine Uhr, die bei beiden Ereignissen dabei ist.' }
      ], hint: 'Eine Uhr, beide Ereignisse am selben Ort.' },
    { type: 'num', pts: 1, q: '**Schritt 4, Erdsystem:** Wie lange dauert der Flug, $t_{Erde}$?', unit: 'Jahre', answer: 10, tol: .1,
      checks: [{ test: v => Math.abs(v - 3.6) < .05, msg: 'Zeit ist Weg **durch** Geschwindigkeit: $6/0,6$.' }, { test: v => Math.abs(v - 6) < .05, msg: '6 ist die Strecke in Lj. Bei $v < c$ dauert der Flug länger.' }],
      hint: '$t_{Erde} = 6\\,\\text{Lj}/(0,6\\,c)$', solution: '$t_{Erde} = 6/0,6 = 10$ J' },
    { type: 'num', pts: 2, q: '**Schritt 4, Erdsystem:** Was zeigt die Borduhr bei der Ankunft, $τ$?', unit: 'Jahre', answer: 8, tol: .1,
      checks: [{ test: v => Math.abs(v - 12.5) < .1, msg: 'Durch $γ$, nicht mal $γ$: Die Borduhr ist die bewegte Uhr.' }, { test: v => Math.abs(v - 10) < .1, msg: 'Das ist die Erdzeit. Die Eigenzeit an Bord ist kürzer.' }],
      hint: '$τ = t_{Erde}/γ$', solution: '$τ = 10/1,25 = 8$ J' },
    { type: 'num', pts: 2, q: '**Schritt 5, Gegenprobe im Schiffssystem:** Wie lang ist die Strecke Erde–Stern für die Besatzung? (Prüf danach selbst: Strecke durch $0,6\\,c$ muss die Bordzeit ergeben.)', unit: 'Lj', answer: 4.8, tol: .05,
      checks: [{ test: v => Math.abs(v - 6) < .05, msg: 'Strecke für die Besatzung nicht kontrahiert!' }, { test: v => Math.abs(v - 7.5) < .05, msg: 'Durch $γ$, nicht mal $γ$.' }],
      hint: '$s_{Schiff} = s/γ$', solution: '$s_{Schiff} = \\frac{6}{1,25} = 4,8$ Lj; Gegenprobe $\\frac{4,8}{0,6} = 8$ J ✓' },
    { type: 'num', pts: 2, q: '**Schritt 6:** Laut Besatzung zeigt die Erduhr bei der Ankunft „jetzt“ $8/γ = 6,4$ J, die Sternuhr direkt neben dem Schiff aber 10 J. Um wie viele Jahre geht die Sternuhr laut Besatzung der Erduhr vor?', unit: 'Jahre', answer: 3.6, tol: .05,
      checks: [{ test: v => Math.abs(v - 7.2) < .05, msg: 'Ohne Umkehr gibt es keinen doppelten Sprung: Sternuhr minus Erduhr.' }, { test: v => Math.abs(v - 10) < .05, msg: '10 J zeigt die Sternuhr selbst. Gefragt ist ihr Vorsprung.' }, { test: v => Math.abs(v - 6.4) < .05, msg: '6,4 J zeigt die Erduhr „jetzt“. Gefragt ist der Unterschied.' }],
      hint: 'Sternuhr minus Erduhr „jetzt“.', solution: '$\\text{Sternuhr} − \\text{Erduhr} = 10 − 6,4 = 3,6$ J; das ist der Vorlauf der hinteren Uhr (Bonus-Formel: $v·L_0/c^2 = 0,6·6 = 3,6$ J) ✓' }
  ];

  const EXPLAIN = [
    { world: 'w4', mode: 'garage', id: 'g', q: 'Löse das Garagen-Paradoxon auf: Garage mit Eigenlänge 4 m, Auto mit Eigenlänge 5 m, $v = 0,8\\,c$. Im Garagensystem passt das Auto hinein, im Autosystem nicht. Wer hat recht?',
      keys: ['Garagensystem: Das Auto ist $5\\,\\text{m}/γ = 3$ m lang ⇒ passt; die Einfahrt schließt (E1) 4,2 ns vor dem Öffnen der Ausfahrt (E2).', 'Autosystem: Die Garage ist $4\\,\\text{m}/γ = 2,4$ m lang ⇒ passt nie; E2 kommt 10,8 ns vor E1.', '„Beide Tore gleichzeitig zu“ ist eine Gleichzeitigkeitsaussage – sie gilt nur im Garagensystem.', 'Die Reihenfolge darf kippen, weil $Δx = 4$ m $> c·Δt = 1,25$ m: Kein Signal verbindet E1 und E2.', 'Messbar und in beiden Systemen gleich: Kein Tor trifft das Auto. Beide haben recht.'] },
    { world: 'w4', mode: 'zwillinge', id: 'z', q: 'Zweistein fliegt mit $0,8\\,c$ zu einem Stern in 8 Lj Entfernung und zurück, Einstein bleibt auf der Erde. Erkläre, warum Zweistein bei der Rückkehr jünger ist, obwohl sich aus seiner Sicht die Erde bewegt.',
      keys: ['Erdsystem: $t_{Erde} = 20$ J, die Borduhr ist bewegt ⇒ $τ = 20\\,\\text{J}/γ = 12$ J, also 8 J jünger.', 'Nicht symmetrisch: Zweistein wechselt bei der Umkehr das Inertialsystem (Beschleunigung ist absolut), Einstein nicht.', 'Aus Zweisteins Sicht geht die Erduhr auf beiden Flügen langsam: zusammen nur $2·3,6 = 7,2$ J.', 'Bei der Umkehr springt sein „jetzt auf der Erde“ um 12,8 J nach vorn (Relativität der Gleichzeitigkeit) ⇒ zusammen 20 J ✓.', 'Nicht die Beschleunigung bremst die Uhr; Uhren hängen nur von $v$ ab (Myonen im Speicherring).'] },
    { world: 'w4', mode: 'raumschiff', id: 'r', q: 'Ein Raumschiff fliegt mit $0,8\\,c$ zu einem Stern, der im Erdsystem 8 Lj entfernt ist. Erkläre, warum Zeitdilatation und Längenkontraktion dieselbe Bordzeit liefern.',
      keys: ['Systeme: Erdsystem (Erde und Stern ruhen) und Schiffssystem (das Schiff ruht).', 'Erdsystem: $t_{Erde} = 10$ J, die Borduhr ist bewegt ⇒ $τ = 10\\,\\text{J}/γ = 6$ J (Zeitdilatation).', 'Schiffssystem: Die Strecke ist auf $8\\,\\text{Lj}/γ = 4,8$ Lj kontrahiert ⇒ $4,8/0,8 = 6$ J (Längenkontraktion).', 'Eigenzeit = Borduhr (bei Start und Ankunft dabei), Eigenlänge = 8 Lj im Erdsystem.', 'Das messbare Ergebnis (die Borduhr zeigt bei der Ankunft 6 J) ist in beiden Systemen gleich.'] }
  ];

  const GRADES = [[87.5, 'Sehr gut (1)'], [75, 'Gut (2)'], [62.5, 'Befriedigend (3)'], [50, 'Genügend (4)'], [0, 'Nicht genügend (5)']];
  const TOTAL = MC.length + CALC.length * 2 + RECIPE.reduce((a, r) => a + r.pts, 0) + EXPLAIN.length * 3;
  (W4.data = W4.data || {}).boss = { MC, CALC, RECIPE, EXPLAIN, GRADES, TOTAL };

  /** Wiederholungs-Ziel für „Zum Wiederholen“ (fehlt eine Welt, fällt der Knopf weg) */
  function target(world, mode) {
    const w = WORLDS[world];
    if (!w || !isWorldPlayable(world)) return null;
    const m = w.modes.find(x => x.id === mode && x.render);
    return m ? { go: `${world}-${mode}`, label: `Welt ${w.num}: ${m.title}` } : { go: world, label: `Welt ${w.num}` };
  }

  registerMode('w4', 'boss', (root, ctx) => {
    const KEY = 'w4/boss';
    const pts = {};
    const sv = Store.data.parts[KEY] || {};
    // Zwischenstand { pts, ek, at }; ein Altstand bis 1.4.0 ({ run, rN }) passt nicht zu den neuen Aufgaben und wird ignoriert
    const saved = sv.pts && !Number.isInteger(sv.run) ? sv.pts : {};
    const ek = Object.assign({}, sv.ek || {});
    // Fehlversuche je Aufgabe, sofort gespeichert: Nach dem Neuladen gibt es dafür nicht wieder volle Punkte
    const miss = Object.assign({}, sv.miss || {});
    const missOf = key => miss[key] || 0;
    const addMiss = key => d => { miss[key] = missOf(key) + d; persist(); };
    let ready = false, submitted = false;
    ctx.setHelp({ task: 'Schularbeit zur speziellen Relativitätstheorie: Garagen-Paradoxon, Sternreise, Zwillingsparadoxon, dazu Postulate, Eigenzeit, Längenkontraktion und Relativität der Gleichzeitigkeit.', values: {} });
    const TASKS = [];
    const st = qSteps({ label: 'Aufgabe', total: MC.length + CALC.length + RECIPE.length + EXPLAIN.length, onShow: () => { if (ready) persist(); update(); } });
    const paper = h('div', { class: 'test-paper sheet' });
    paper.append(
      h('div', { class: 'test-head' },
        h('div', { class: 'pixel red' }, 'Schularbeit · Physik · Generalprobe'),
        h('h2', {}, 'Relativität: Garage, Sternreise, Zwillinge'),
        h('div', { class: 'test-meta' }, h('span', {}, 'Name: ', h('span', { class: 'hand-line' }, 'ich')), h('span', {}, 'Punkte: ', h('b', { class: 'pts-total' }, '0'), ' / ' + TOTAL))),
      h('p', { class: 'muted', html: rich('Eine Aufgabe pro Seite, blättern mit „Zurück“ und „Weiter“. Falsche Antworten werden erklärt, du darfst nochmal: Beim 1. Versuch gibt es volle Punkte, danach weniger. Am Ende abgeben. Für Verknüpfungsaufgaben gilt das **Rezept**: Systeme festlegen, Eigenzeit und Eigenlänge, $γ$, in einem System rechnen, gegenprüfen, bei Widersprüchen die Gleichzeitigkeit suchen.') }),
      st.el
    );
    const submit = h('button', { class: 'btn primary block', disabled: true }, 'Schularbeit abgeben');
    const status = h('p', { class: 'muted center' });
    const toOpen = h('button', { class: 'btn small', type: 'button', hidden: true }, 'Zur nächsten offenen Aufgabe');
    const result = h('div');

    function persist() {
      if (submitted) return; // nach der Abgabe ist der Zwischenstand leer (Wiederholung startet frisch)
      Store.data.parts[KEY] = { pts: Object.assign({}, pts), ek: Object.assign({}, ek), miss: Object.assign({}, miss), at: Math.max(0, st.index) };
      Store.save();
    }
    function update() {
      const got = Object.values(pts).reduce((a, b) => a + (b || 0), 0);
      $('.pts-total', paper).textContent = fmt(got, 2);
      const open = TASKS.filter(t => pts[t.key] === undefined);
      submit.disabled = open.length > 0 || submitted;
      status.textContent = open.length
        ? `Noch ${open.length} Aufgabe${open.length === 1 ? '' : 'n'} offen${open.length <= 6 ? ': ' + open.map(t => t.n).join(', ') : ''}.`
        : 'Alles bearbeitet. Du kannst abgeben.';
      toOpen.hidden = !open.length || (open.length === 1 && open[0].n - 1 === st.index);
    }
    toOpen.addEventListener('click', () => {
      for (let k = 1; k <= TASKS.length; k++) { const j = (st.index + k) % TASKS.length; if (pts[TASKS[j].key] === undefined) { Sound.play('click'); st.show(j); return; } }
    });
    function task(key, points, partLabel, card, mode, world) {
      const badge = h('span', { class: 'pbox' }, `__ / ${fmt(points)} P`);
      const wrap = h('section', { class: 'task' }, h('div', { class: 'task-h' }, h('span', { class: 'tlabel' }, partLabel), badge), card);
      TASKS.push({ key, points, n: TASKS.length + 1, mode, world, wrap });
      wrap.setPts = (p, fresh = true) => {
        pts[key] = p;
        badge.textContent = `${fmt(p, 2)} / ${fmt(points)} P`;
        badge.classList.remove('full', 'part', 'zero');
        badge.classList.add(p >= points ? 'full' : p > 0 ? 'part' : 'zero');
        if (fresh) { persist(); st.refresh(); }
        update();
      };
      st.add(wrap);
      if (saved[key] !== undefined) wrap.setPts(saved[key], false);
      return wrap;
    }
    const was = key => saved[key] !== undefined;
    const tag = w => (w === 'w4' ? '' : ` · Wiederholung Welt ${w.slice(1)}`);

    MC.forEach((m, i) => {
      let t;
      const key = 'mc' + i;
      const card = mcq({ q: m.q, opts: m.opts, hint: m.hint, done: was(key), onDone: () => t.setPts(missOf(key) === 0 ? 1 : missOf(key) === 1 ? .5 : 0) });
      askCtx(card, { lab: false }, false);
      if (!was(key)) liveMiss(card, addMiss(key));
      t = task('mc' + i, 1, 'Teil A · Multiple Choice' + tag(m.world), card, m.mode, m.world);
    });
    CALC.forEach((c, i) => {
      let t;
      const key = 'r' + i;
      const card = numq(Object.assign({}, c, { countReveal: false, done: was(key) ? (saved[key] === 0 ? 'shown' : true) : false,
        onDone: (first, mis, revealed) => t.setPts(revealed ? 0 : missOf(key) === 0 ? 2 : missOf(key) === 1 ? 1 : .5) }));
      askCtx(card, { lab: false }, false);
      if (!was(key)) liveMiss(card, addMiss(key));
      t = task('r' + i, 2, 'Teil B · Rechnen' + tag(c.world), card, c.mode, c.world);
    });
    RECIPE.forEach((r, i) => {
      let t;
      const key = 'c' + i;
      // Für Claude ohne die Spiel-Etiketten „Rezept, Schritt …“ (die sechs Schritte kennt Claude nicht); Systemwörter wie „Erdsystem“ bleiben
      const taskText = `${plain(RECIPE_SCENE)} ${plain(r.q).replace(/^(?:Rezept, )?Schritte? \d+(?: und \d+)?(?:, |: )/, '')}`;
      const onDone = (first, mis, revealed) => t.setPts(revealed ? 0 : r.pts * (missOf(key) === 0 ? 1 : missOf(key) === 1 ? .5 : r.type === 'mc' ? 0 : .25));
      const card = r.type === 'mc'
        ? mcq({ q: r.q, opts: r.opts, hint: r.hint, task: taskText, done: was(key), onDone })
        : numq({ q: r.q, unit: r.unit, answer: r.answer, tol: r.tol, checks: r.checks, hint: r.hint, solution: r.solution, task: taskText, countReveal: false,
          done: was(key) ? (saved[key] === 0 ? 'shown' : true) : false, onDone });
      W4.scene(card, 'Verknüpfungsaufgabe: Sternreise', RECIPE_SCENE);
      askCtx(card, { lab: false }, false);
      if (!was(key)) liveMiss(card, addMiss(key));
      t = task(key, r.pts, `Teil C · Verknüpfung nach Rezept (${i + 1}/${RECIPE.length})`, card, 'rezept', 'w4');
    });
    EXPLAIN.forEach((e, i) => {
      let t;
      const key = 'e' + i;
      const card = explainq({ q: e.q, keys: e.keys, id: 'w4-boss-' + e.id, score: (k, n) => Math.round(k / n * 3 * 10) / 10,
        done: was(key) ? { checked: ek[key] } : null,
        onRated: (p, sel) => { ek[key] = sel; t.setPts(p); } });
      askCtx(card, { lab: false }, false);
      t = task(key, 3, 'Teil D · Erklären', card, e.mode, e.world);
    });
    if (Number.isInteger(sv.at) && !Number.isInteger(sv.run)) st.show(clamp(sv.at, 0, TASKS.length - 1), false);
    else { const firstOpen = TASKS.findIndex(t => pts[t.key] === undefined); st.show(firstOpen >= 0 ? firstOpen : 0, false); }
    ready = true;

    submit.addEventListener('click', () => {
      if (submitted) return;
      const got = Object.values(pts).reduce((a, b) => a + b, 0);
      const pct = bossPct(got, TOTAL);
      const grade = GRADES.find(g => pct >= g[0])[1];
      const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
      const weak = new Map();
      TASKS.forEach(T => { if (pts[T.key] < T.points) { const tg = target(T.world, T.mode); if (tg) weak.set(tg.go, tg.label); } });
      result.innerHTML = '';
      result.append(h('div', { class: 'sheet stack grade-card', style: { position: 'relative' } },
        h('h2', {}, 'Ergebnis'),
        h('div', { class: 'big-num' }, `${fmt(got, 2)} / ${TOTAL} Punkte · ${bossPctText(pct)} %`),
        h('div', { class: 'grade pixel' }, grade),
        h('p', { class: 'muted' }, 'Notenschlüssel nur als Beispiel (87,5 / 75 / 62,5 / 50 %). Deine Lehrkraft legt ihren eigenen fest.'),
        weak.size ? h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Zum Wiederholen:'),
          h('div', { class: 'row' }, ...[...weak].map(([go, label]) => h('button', { class: 'btn small', onclick: () => Router.go(go) }, label)))) : h('p', {}, 'Keine Schwachstellen. Stark!')));
      const stp = h('div', { class: 'stamp stay' + (pct >= 50 ? '' : ' no') }, h('span', { class: 'stamp-ink' }, pct >= 50 ? grade.split(' (')[0].toUpperCase() : 'NOCHMAL!'));
      $('.grade-card', result).append(stp);
      submitted = true;
      submit.disabled = true;
      toOpen.hidden = true;
      Progress.clearPart('w4', 'boss');
      ctx.finish(stars, `Generalprobe abgegeben: ${fmt(got, 2)} von ${TOTAL} Punkten (${grade}). Der Spickzettel ist jetzt freigeschaltet.`);
      result.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    });

    root.append(paper, status, h('div', { class: 'row', style: { justifyContent: 'center' } }, toOpen), submit, result);
    update();
  });

  /* Wiederholung (Welt 10): nur Aufgaben aus Welt 4 (world/mode = Quelle). Ohne „Gleiche Reise …“ (braucht die Aufgabe davor)
     und ohne Teil C (eine Szene über fünf Schritte). Dazu der Tipp zum Uhrenstand aus der Raumschiff-Tabelle als Aussage
     (origin 'abgeleitet'); why = Begründung zur Antwort „Anzeige der Borduhr“ von MC „Sternreise“. */
  if (typeof registerReview === 'function') registerReview('w4', {
    mcq: MC.filter(x => x.world === 'w4'),
    num: CALC.filter(x => x.world === 'w4' && !/^Gleiche /.test(x.q)),
    explain: EXPLAIN.filter(x => x.world === 'w4'),
    statements: [
      { m: 'raumschiff', t: 'Was eine Uhr **bei** einem Ereignis anzeigt, ist in jedem System gleich.', ok: true, origin: 'abgeleitet',
        why: MC.find(x => x.world === 'w4' && x.mode === 'raumschiff').opts.find(o => /^Die Anzeige der Borduhr/.test(o.t)).why }
    ]
  });
})();
