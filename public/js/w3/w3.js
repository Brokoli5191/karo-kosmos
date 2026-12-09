'use strict';
/* =====================================================================
   Welt 3: Relativität der Gleichzeitigkeit
   Diese Datei meldet die Welt an (Modi + Formeln). Jeder Modus hängt
   sich in seiner eigenen Datei per registerMode('w3', id, render) ein.
   Figuren: Einstein am Bahnsteig, Zweistein im Zug.
   ===================================================================== */
registerWorld({
  id: 'w3',
  intro: 'In Welt 2 blieb ein Rätsel offen: Der Zug hält die Farbmarkierungen des Bahnhofs nicht für gleichzeitig. Jetzt klären wir, was **gleichzeitig** überhaupt heißt. Zwei Ereignisse an verschiedenen Orten sind in einem **Inertialsystem (IS)** gleichzeitig, wenn **synchronisierte Uhren dieses IS** dort dieselbe Zeit zeigen. Jedes IS synchronisiert mit seinem eigenen Licht korrekt – und trotzdem sind sich Bahnsteig und Zug nicht einig. **Keiner hat falsch synchronisiert.**',
  modes: [
    { id: 'comic', title: 'Comic: Zwei Blitze, ein Zug', icon: 'iComic', stars: true,
      desc: 'Vom Synchronisieren über die Lampe in der Zugmitte bis zu Einsteins Blitzen – mit Fragen zum Mitdenken.' },
    { id: 'lamp', title: 'Lampen-Labor', icon: 'lamp', stars: true,
      desc: 'Lampe in der Zugmitte, Regler $v$, Umschalter Zug/Bahnsteig, Zeitstempel und Zuguhren an beiden Enden.' },
    { id: 'signal', title: 'Sehen oder Passieren?', icon: 'eye', stars: true,
      desc: 'Signale empfangen, Laufzeit herausrechnen, dann urteilen. Der Unterschied zwischen den Systemen bleibt.' },
    { id: 'clocks', title: 'Uhrenkette', icon: 'clockchain', stars: true,
      desc: 'Zuguhren per Lichtblitz synchronisieren und im Bahnsteigsystem ablesen: Welche Uhr geht vor? Mit Profi-Check.' },
    { id: 'order', title: 'Reihenfolge-Richter', icon: 'gavel', stars: true,
      desc: 'Ereignis-Paare mit $Δx$ und $Δt$: Ist die Reihenfolge fix oder hängt sie vom IS ab? Inklusive Grenzfall Licht.' },
    { id: 'length', title: 'Zuglänge: Die Auflösung', icon: 'train', stars: true,
      desc: 'Das Rätsel aus Welt 2: beide Markier-Versionen aus beiden Systemen, mit 80/64 m und 100/125 m.' },
    { id: 'errors', title: 'Fehlerjagd', icon: 'error', stars: true,
      desc: 'Falsche Aussagen finden und begründen – auch Sätze aus der Mitschrift kommen vor.' },
    { id: 'boss', title: 'Boss: Schularbeit', icon: 'iBoss', stars: true,
      desc: 'Multiple Choice, Rechnungen, Profi-Check ordnen, Erklär-Fragen – und ca. 20 % Wiederholung aus Welt 1 und 2.' },
    { id: 'spick', title: 'Spickzettel', icon: 'iSpick', stars: false, requires: 'boss',
      lockedText: 'Wird freigeschaltet, sobald du den Boss (Schularbeit) abgegeben hast.',
      desc: 'Die ganze Welt auf einem Zettel: Definition, Lampe, Blitze, Uhren, Kausalität, korrigierte Merksätze.' }
  ],
  formulas: [
    { id: 'w3-sim', unlock: 'lamp', title: 'Gleichzeitigkeit',
      text: 'Licht aus der Mitte kommt **gleichzeitig** an $\\;⇔\\;$ Ereignisse **gleichzeitig** (in diesem IS)',
      note: 'Gilt in **jedem** IS mit dessen eigenem Licht und dessen eigenen Uhren. Verschiedene IS kommen zu verschiedenen Ergebnissen – keines hat falsch synchronisiert.' },
    { id: 'w3-lead', unlock: 'clocks', title: 'Hintere Uhr geht vor um (Bonus)',
      tex: 'Δt = \\frac{v·L_0}{c^2}',
      note: 'Zuguhren, im Zugsystem synchronisiert, im Bahnsteigsystem gleichzeitig abgelesen. $L_0$ = Abstand der Uhren im Zugsystem. Beispiel: $100\\,\\text{m}$ bei $0{,}6\\,c$ ⇒ $200\\,\\text{ns}$.' },
    { id: 'w3-order', unlock: 'order', title: 'Reihenfolge kann nur kippen, wenn',
      tex: 'Δx > c·Δt',
      note: '$Δx$: Abstand, $Δt$: Zeitabstand der beiden Ereignisse, beide im selben IS gemessen (Beträge). Ist $Δx > c·Δt$, gibt es ein IS mit $v = \\frac{c^2·Δt}{Δx}$ (entlang der Verbindungslinie), in dem beide gleichzeitig sind. Bei $Δx ≤ c·Δt$ ist die Reihenfolge in allen IS gleich: Ursache vor Wirkung.' }
  ]
});

/* Klänge: Blitz und Ping, wenn Licht ein Zugende erreicht (Gleichzeitigkeit wird hörbar) */
if (typeof Sound !== 'undefined') {
Sound.register('w3Ping', K => { K.tone(1318.5, 0, .35, { type: 'sine', v: .55 }); K.tone(2637, 0, .08, { type: 'triangle', v: .1 }); }, { cls: 'phys', vary: false });
Sound.register('w3Flash', K => { K.noise(0, .12, { type: 'highpass', f: 3000, f2: 900, v: .7, a: .002 }); K.tone(220, 0, .1, { type: 'sawtooth', v: .12, f2: 90 }); }, { cls: 'phys' });
}

/* Textkorrekturen (Release 2.0, Inhaltsfreigabe w3-01 bis w3-04): erreichen auch Einträge, die das Fehlerheft schon gespeichert hat */
if (typeof Fehlerheft !== 'undefined' && Fehlerheft.correct) {
  Fehlerheft.correct('w3', [
    ['Welche Aussage sorgt dafür, dass der Lichtblitz aus der Mitte in **jedem** IS beide Uhren gleichzeitig erreicht?',
      'Welche Aussage sorgt dafür, dass in **jedem** IS ein Lichtblitz aus der Mitte zwei Uhren, die in diesem IS ruhen, gleichzeitig erreicht?'],
    [String.raw`Die vordere Uhr startete im Bahnsteigsystem $200\,\text{ns}$ im Rückstand und läuft bis zum Eintreffen genau $200\,\text{ns}$ weiter.`,
      String.raw`Die vordere Uhr liegt im Bahnsteigsystem $200\,\text{ns}$ hinter der hinteren und läuft in den $250\,\text{ns}$ zwischen den beiden Treffern genau $250/1{,}25 = 200\,\text{ns}$ weiter.`],
    [String.raw`Die vordere Uhr muss noch $200\,\text{ns}$ (Zugzeit) laufen. Im Bahnhofssystem dauert das $γ·200\,\text{ns} = 1{,}25·200\,\text{ns} = 250\,\text{ns}$.`,
      String.raw`$Δt = γ·200\,\text{ns} = 1{,}25·200\,\text{ns} = 250\,\text{ns}$. Die vordere Uhr muss noch $200\,\text{ns}$ (Zugzeit) laufen, im Bahnhofssystem dauert das um den Faktor $γ$ länger.`],
    [String.raw`Laufzeit: $\frac{240\,\text{m}}{0{,}3\,\text{m/ns}} = 800\,\text{ns}$. Einschlag: $1000\,\text{ns} − 800\,\text{ns} = 200\,\text{ns}$.`,
      String.raw`$t_L = \frac{240\,\text{m}}{0{,}3\,\text{m/ns}} = 800\,\text{ns}$ (Laufzeit). Einschlag: $t_E = 1000\,\text{ns} − 800\,\text{ns} = 200\,\text{ns}$.`],
    [String.raw`Bahnhof: $200/1{,}25 = 160\,\text{m}$. Zug: $160/1{,}25 = 128\,\text{m}$`,
      String.raw`$L = 200/1{,}25 = 160\,\text{m}$ (Bahnhof). Zug: $d = 160/1{,}25 = 128\,\text{m}$`]
  ]);
}
