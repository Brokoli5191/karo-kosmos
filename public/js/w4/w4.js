'use strict';
/* =====================================================================
   Welt 4: Verknüpfung relativistischer Effekte – Garage, Raumschiff,
   Zwillingsparadoxon. Diese Datei meldet die Welt an (Modi + Formeln).
   Jeder Modus hängt sich in seiner eigenen Datei per registerMode ein.
   Kein Buchfoto im Projekt: Garage und Raumschiff sind Standardbeispiele.
   ===================================================================== */
registerWorld({
  id: 'w4',
  intro: 'Jetzt kommt alles zusammen: Zeitdilatation, Längenkontraktion und die Relativität der Gleichzeitigkeit. Drei Klassiker – **Garage**, **Raumschiff**, **Zwillinge**. Einstein bleibt auf der Erde, Zweistein reist. Für jede Aufgabe gilt dasselbe **Rezept**: Systeme benennen, Eigenzeit und Eigenlänge finden, $γ$ rechnen, in **einem** System durchrechnen, im anderen gegenprüfen. Und wenn etwas widersprüchlich aussieht: **Such nach der Gleichzeitigkeit.**',
  modes: [
    { id: 'comic', title: 'Comic: Zweistein reist, Einstein wartet', icon: 'iComic', stars: true,
      desc: 'Abschied, Reise, Umkehr, Wiedersehen – mit Vorhersage-Fragen. Wer ist am Ende jünger, und warum ist das kein Widerspruch?' },
    { id: 'rezept', title: 'Rezept-Trainer', icon: 'recipe', stars: true,
      desc: 'Verknüpfungsaufgaben mit Zufallszahlen, Schritt für Schritt nach dem Rezept. Jeder Schritt wird einzeln geprüft.' },
    { id: 'garage', title: 'Garagen-Paradoxon', icon: 'garage', stars: true,
      desc: '5-m-Auto, 4-m-Garage, $0{,}8\\,c$. Animation mit Umschalter Garagen- / Autosystem, Tor-Uhren, E1 und E2 – und $v_{min}$ finden.' },
    { id: 'raumschiff', title: 'Raumschiff-Reise', icon: 'rocket', stars: true,
      desc: 'Sternreise über 8 Lichtjahre: beide Sichten nebeneinander, Tabelle ausfüllen und die Frage „Wie spät ist es auf der Erde, wenn ich ankomme?“' },
    { id: 'zwillinge', title: 'Zwillings-Reise', icon: 'twins', stars: true,
      desc: 'Zeitleiste mit beiden Altersanzeigen, Umkehr mit Gleichzeitigkeitssprung, Regler für Entfernung und $v$ – und ein Zähler für Geburtstagsgrüße.' },
    { id: 'gericht', title: 'Paradox-Gericht', icon: 'court', stars: true,
      desc: 'Paradox-Behauptungen vor Gericht. Du bist Richter: Welcher Effekt löst sie auf, und welche Annahme war falsch?' },
    { id: 'errors', title: 'Fehlerjagd', icon: 'error', stars: true,
      desc: '„Ist ja symmetrisch“, „die Beschleunigung bremst die Uhr“, „nur eine optische Täuschung“ – finde die Fehler und begründe.' },
    { id: 'boss', title: 'Boss: Generalprobe Relativität', icon: 'iBoss', stars: true,
      desc: 'Große gemischte Schularbeit über Welt 1–4: Multiple Choice, Rechnen, eine Verknüpfungsaufgabe nach Rezept und Erklärungen.' },
    { id: 'spick', title: 'Spickzettel', icon: 'iSpick', stars: false, requires: 'boss',
      lockedText: 'Wird freigeschaltet, sobald du den Boss (Generalprobe) geschafft hast.',
      desc: 'Rezept, Garage, Sternreise, Zwillinge und alle Zahlen auf einem Zettel.' }
  ],
  formulas: [
    { id: 'w4-reise', unlock: 'raumschiff', title: 'Reise: Erdzeit, Bordzeit, Schiffsstrecke',
      tex: 't_{Erde} = \\frac{s}{v} \\;\\; τ = \\frac{t_{Erde}}{γ} \\;\\; s_{Schiff} = \\frac{s}{γ}',
      note: '$s$ = Strecke im Erdsystem (Eigenlänge, Erde und Stern ruhen dort). $τ$ = Bordzeit = **Eigenzeit** (die Schiffsuhr ist bei Start und Ankunft dabei). Gegenprobe: $\\frac{s_{Schiff}}{v} = τ$. Beispiel: 8 Lj, $0{,}8\\,c$ ⇒ 10 J, 6 J, 4,8 Lj.' },
    { id: 'w4-zwillinge', unlock: 'zwillinge', title: 'Zwillinge: Altersunterschied',
      tex: 't_{Erde} − τ = t_{Erde}·(1 − \\frac{1}{γ})',
      note: 'Der Reisende ist jünger – er wechselt bei der Umkehr das Inertialsystem, der Daheimgebliebene nicht. Beispiel: 20 J − 12 J = 20 J·(1 − 3/5) = 8 J.' },
    { id: 'w4-sprung', unlock: 'zwillinge', title: 'Gleichzeitigkeitssprung bei der Umkehr (Bonus)',
      tex: 'Δt_{Sprung} = \\frac{2·v·L}{c^2}',
      note: 'So weit springt für den Reisenden „jetzt auf der Erde“, wenn er in der Entfernung $L$ umkehrt. Mit Lj und Jahren ($c = 1$): $2·0{,}8·8 = 12{,}8$ Jahre. Bilanz: $3{,}6 + 12{,}8 + 3{,}6 = 20$.' }
  ]
});
