'use strict';
/* =====================================================================
   Welt 9 · Modus 10: Spickzettel (nach dem Boss freigeschaltet)
   ===================================================================== */
(() => {
  const NOTES = [
    { h: 'Die Erde ist eine Kugel', b: [
      '**Erdschatten:** Bei jeder Mondfinsternis ist sein Rand ein Kreisbogen, egal zu welcher Uhrzeit. Nur eine Kugel wirft aus jeder Richtung einen runden Schatten (Aristoteles).',
      '**Schiffe** verschwinden mit dem Rumpf zuerst, die Mastspitze zuletzt – in jeder Richtung. Ein Fernglas holt den Rumpf nicht zurück.',
      '**Polarstern:** Seine Höhe über dem Horizont ist ungefähr die geografische Breite (Rom 42°, Wien 48°, Nordkap 71°). Etwa $111\\,\\text{km}$ nach Norden ⇒ $1°$ höher.',
      '**Neue Sterne im Süden:** Weiter südlich gehen Sterne auf, die man weiter nördlich nie sieht.',
      '**Kein Beleg** für die Krümmung: Sonnenauf- und -untergang (nur eine Drehung), Mondphasen (Form des Mondes), Sommer- und Winterschatten am selben Ort (Achsneigung).',
      '**Mythos:** Im Mittelalter galt die Erde **nicht** als flach. Die Kugel stand im Lehrbuch „De sphaera“ (um 1230). Der Mythos kam erst im 19. Jahrhundert auf.'] },
    { h: 'Eratosthenes (um 240 v. Chr.)', b: [
      '**Syene:** Am Mittag der Sommersonnenwende steht die Sonne im Zenit, ein senkrechter Stab wirft keinen Schatten.',
      '**Alexandria**, zur selben Zeit: Winkel zwischen Stab und Sonnenstrahl $α = 7{,}2° = 360° : 50$.',
      'Sonnenstrahlen **parallel** (Sonne sehr weit weg) ⇒ Schattenwinkel = Mittelpunktswinkel (**Wechselwinkel**).',
      'Bogen und Winkel im selben Verhältnis: $s : U = α : 360°$ ⇒ $$U = \\frac{360°}{α}·s$$',
      '$s = 5000$ Stadien ⇒ $U = 50·5000\\,\\text{Stadien} = 250\\,000$ Stadien. Heute: rund $40\\,000\\,\\text{km}$.',
      '**Unsicher:** die Länge eines Stadions (etwa 157,5 m bis 185 m) ⇒ etwa 39 000 bis 46 000 km. Annahmen: parallele Strahlen, beide Orte etwa auf einem Längengrad, $s$ richtig geschätzt.'] },
    { h: 'Zwei Weltbilder', b: [
      '**Geozentrisch** (Aristoteles; Ptolemäus, um 150 n. Chr.): Die Erde ruht in der Mitte. Jeder Planet läuft auf einem kleinen Kreis (**Epizykel**), dessen Mittelpunkt auf einem großen Kreis (**Deferent**) um die Erde zieht.',
      '**Heliozentrisch** (Aristarch, um 280 v. Chr.; Kopernikus, 1543): Die Sonne steht in der Mitte, die Erde ist ein Planet. Kopernikus hatte noch **Kreise** (mit Hilfskreisen).',
      '**Tycho Brahe** (bis 1601): Mischmodell mit ruhender Erde, die anderen Planeten kreisen um die Sonne. Vor allem: sehr **genaue Messdaten**.',
      '**Galilei** (1610, Fernrohr): **Jupitermonde** ⇒ nicht alles kreist um die Erde. **Venusphasen** ⇒ Venus läuft um die Sonne (widerlegt Ptolemäus, aber nicht Tycho).',
      '**Kepler** fand aus Tychos Marsdaten die Ellipsenbahn (1. und 2. Gesetz, 1609); 1619 folgte das 3. Gesetz. Er arbeitete in Graz, Prag und Linz.',
      '**Lange abgelehnt**, weil man keine **Fixsternparallaxe** sah: Die Sterne sind dafür sehr weit weg. **Bonus:** Bessel maß sie 1838 (61 Cygni, 0,3″). Newton erklärte die Kepler’schen Gesetze 1687 mit der Gravitation.'] },
    { h: 'Die Mars-Schleife', b: [
      'Mars wandert vor den Sternen meist nach Osten. Etwa alle 26 Monate läuft er rund um die **Opposition** einige Wochen zurück nach Westen (**rückläufig**).',
      '**Heliozentrisch:** Die Erde läuft innen und schneller. Beim Überholen schwenkt die Blickrichtung Erde → Mars zurück.',
      '**Geozentrisch:** Epizykel auf dem Deferenten. Mit Deferent = Marsbahn und Epizykel = Erdbahn liefern beide Modelle **genau dieselben Richtungen**.',
      'Die Schleife allein entscheidet also nicht zwischen den Modellen. Und: Mars läuft **nie wirklich rückwärts** um die Sonne.'] },
    { h: 'Kepler’sche Gesetze', b: [
      '**1. Gesetz:** Die Planeten laufen auf **Ellipsen**, die Sonne steht in **einem Brennpunkt**. Der andere Brennpunkt bleibt leer.',
      'Gärtnerkonstruktion: Faden der Länge $2a$, an den Enden an zwei Nadeln in den Brennpunkten befestigt ⇒ $r_1 + r_2 = 2a$ für jeden Punkt der Ellipse.',
      '**2. Gesetz:** Der Fahrstrahl Sonne–Planet überstreicht in gleichen Zeiten **gleiche Flächen** ⇒ in Sonnennähe (Perihel) schneller, in Sonnenferne (Aphel) langsamer. In Perihel und Aphel: $r_P·v_P = r_A·v_A$.',
      '**3. Gesetz:** $$\\frac{T_1^2}{T_2^2} = \\frac{a_1^3}{a_2^3}$$ $T$ = Umlaufzeit, $a$ = große Halbachse. Für alle Planeten ist $T^2/a^3$ gleich, in Jahren und AE etwa 1.',
      'Kepler 3 gilt nur für Körper um **denselben Zentralkörper**. Der Mond oder die Jupitermonde haben eine andere Konstante.'] },
    { h: 'Zahlen zum Rechnen', b: [
      'Erde: $a = 1\\,\\text{AE} ≈ 1{,}496·10^8\\,\\text{km}$, $T = 1\\,\\text{a} = 365{,}25\\,\\text{d}$, rund $30\\,\\text{km/s}$. Perihel Anfang Jänner ($147{,}1$ Mio. km), Aphel Anfang Juli ($152{,}1$ Mio. km).',
      'Mars: $a = 1{,}524\\,\\text{AE}$, $T = 1{,}881\\,\\text{a}$. Jupiter: $a = 5{,}203\\,\\text{AE}$, $T = 11{,}86\\,\\text{a}$.',
      'Mit Jahren und AE: $T = a^{3/2}$ und $a = T^{2/3}$. Beispiel: $T = 8\\,\\text{a}$ ⇒ $a = 64^{1/3}\\,\\text{AE} = 4\\,\\text{AE}$.',
      'Mond: $T = 27{,}3\\,\\text{d}$, $a = 384\\,400\\,\\text{km}$ – mit der Konstante der Planeten käme völlig Falsches heraus.',
      'Umrechnen: $1\\,\\text{d} = 86\\,400\\,\\text{s}$, $1\\,\\text{a} = 365{,}25\\,\\text{d}$.'] },
    { h: 'Häufige Fehler', b: [
      '„Im Mittelalter hielt man die Erde für flach“ ✗ → Mythos aus dem 19. Jahrhundert ✓',
      '„Die Sonne steht in der Mitte der Ellipse“ ✗ → in **einem Brennpunkt** ✓',
      '„Kopernikus hatte schon Ellipsen“ ✗ → Kreise; Ellipsen erst bei Kepler (1609) ✓',
      '„Kepler 3 mit Mond und Planeten zusammen“ ✗ → nur um **denselben Zentralkörper** ✓',
      '„Mars läuft in der Schleife rückwärts“ ✗ → nur die Blickrichtung schwenkt zurück ✓',
      '„$U = α·s$“ ✗ → $U = \\frac{360°}{α}·s$ ✓',
      '„Jupiter: 5,2-mal so weit, also 5,2 Jahre“ ✗ → $T = 5{,}2^{3/2}\\,\\text{a} ≈ 11{,}9\\,\\text{a}$ ✓',
      '„Im Juli ist Sommer, weil die Erde der Sonne am nächsten ist“ ✗ → dann ist sie am weitesten weg; die Jahreszeiten kommen von der Achsneigung ✓',
      '„Die Venusphasen beweisen, dass sich die Erde bewegt“ ✗ → sie widerlegen Ptolemäus, aber nicht Tycho ✓'] },
    { h: 'Formelheft', b: [
      '3. Kepler’sches Gesetz: $$\\frac{T_1^2}{T_2^2} = \\frac{a_1^3}{a_2^3}$$',
      'Erdumfang nach Eratosthenes (optional): $$U = \\frac{360°}{α}·s$$',
      'Flächensatz in Perihel und Aphel (optional): $$r_P·v_P = r_A·v_A$$'] }
  ];
  (globalThis.W9Q = globalThis.W9Q || {}).spick = NOTES;

  registerMode('w9', 'spick', (root, ctx) => {
    root.classList.add('w9-root');
    ctx.setHelp({ task: 'Zusammenfassung zu Weltbildern und Kepler’schen Gesetzen: Belege für die Kugelgestalt, Eratosthenes, geo- und heliozentrisches Weltbild, Mars-Schleife, Kepler 1–3, Zahlen und typische Fehler.' });
    Sound.play('rustleOpen');
    root.append(
      W9Draw.say(W9Draw.KEP, 'Dein Spickzettel für Welt 9: alles auf einen Blick, mit den typischen Fallen. (Nur zum Lernen, nicht für die echte Schularbeit!)'),
      h('div', { class: 'spick-grid' }, ...NOTES.map((n, i) => h('section', { class: `note spick kk-pop ${i % 2 ? 'tilt-r' : ''} ${i % 3 === 0 ? 'tape' : ''}`, style: { '--d': Math.min(i * 70, 420) + 'ms', '--pop-origin': '50% 50%' } },
        h('h3', { class: 'ink' }, n.h),
        h('ul', {}, ...n.b.map(t => t.startsWith('$$') ? h('li', { class: 'fx-li', html: rich(t) }) : h('li', { html: rich(t) })))))),
      h('div', { class: 'row', style: { justifyContent: 'center' } },
        h('button', { class: 'btn', type: 'button', onclick: () => Router.go('formelheft') }, 'Zum Formelheft'),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => Router.back('w9') }, 'Zurück zu Welt 9')));
  });

  /* Wiederholung (Welt 10): Aussage aus dem Spickzettel, die die Fehlerjagd nicht eigenständig hergibt (aus dem Text oben gebaut):
     Satz 1 ist die Aussage, Satz 2 die Begründung. Geübt wird das im Kepler-Labor. */
  const zk = NOTES.find(n => n.h === 'Kepler’sche Gesetze').b.find(b => b.startsWith('Kepler 3 gilt nur')).split(/(?<=\.) /);
  if (typeof registerReview === 'function') registerReview('w9', { statements: [{ m: 'kepler', t: zk[0], ok: true, why: zk[1] }] });
})();
