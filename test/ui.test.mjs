// Gemeinsame UI-Bausteine ohne DOM: Klartext für Claude, Rechenschritt-Hinweise, Kontext-Text – ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const ctx = vm.createContext({ console, Math, JSON, Date, window: {}, document: {} });
for (const f of ['merge.js', 'core.js', 'ui.js']) vm.runInContext(fs.readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8'), ctx, { filename: f });
const { plain, firstStep, askText, unitDat, unitName, Help } = vm.runInContext('({ plain, firstStep, askText, unitDat, unitName, Help })', ctx);

test('plain: verschachtelte Brüche, Wurzeln, {,}, Hoch- und Tiefzahlen', () => {
  assert.equal(plain('$γ = 1/\\sqrt{0{,}64} = 1{,}25$'), 'γ = 1/√0,64 = 1,25');
  assert.equal(plain('$γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$'), 'γ = 1/√(1 − v^2/c^2)');
  assert.equal(plain('$N = \\frac{2·11·10^{−8}}{5{,}5·10^{−7}} = 0{,}4$'), 'N = (2·11·10^−8)/(5,5·10^−7) = 0,4');
  assert.equal(plain('$s_{Schiff} = \\frac{12}{1{,}25} = 9{,}6$ Lj'), 's_Schiff = 12/1,25 = 9,6 Lj');
  assert.equal(plain('$L_0 = 100\\,\\text{m}$ und $Δt_0$'), 'L₀ = 100 m und Δt₀');
  assert.equal(plain('$\\frac{s_{Schiff}}{v} = \\frac{6{,}4}{0{,}6}$'), 's_Schiff/v = 6,4/0,6');
  assert.equal(plain('$x^{a+b}$ und $t_{Erde}$'), 'x^(a+b) und t_Erde');
  assert.equal(plain('**fett** und ==markiert==, <b>HTML</b> &amp; mehr'), 'fett und markiert, HTML & mehr');
  // Fließtext ohne TeX bleibt unverändert, auch mit ^ oder Klammern
  assert.equal(plain('Hochzahl 10^8 und (Klammer)'), 'Hochzahl 10^8 und (Klammer)');
  // TeX ohne $…$ (ältere Texte) wird trotzdem lesbar
  assert.equal(plain('Wurzel \\sqrt{0{,}64}'), 'Wurzel √0,64');
  for (const s of ['$\\frac{1}{\\sqrt{1-0{,}8^2}}$', '$a_{\\text{E}}$', '$\\frac{5\\,\\text{m} − 2{,}4\\,\\text{m}}{0{,}8\\,c}$']) {
    assert.ok(!/[\\{}$]/.test(plain(s)), `Roh-TeX in ${plain(s)}`);
  }
});

test('firstStep: verrät nie die gesuchte Antwort, Zwischenergebnisse bleiben', () => {
  const near = (x, rel = .02) => v => Math.abs(v - x) <= Math.abs(x) * rel;
  // Größe = Ansatz = Ergebnis → Größe = Ansatz (wie bisher)
  assert.equal(firstStep('$L = \\frac{100}{1{,}25} = 80$', near(80)), '$L = \\frac{100}{1{,}25}$');
  // Ansatz = Ergebnis → nur der Ansatz
  assert.equal(firstStep('$\\frac{12}{1{,}25} = 9{,}6$ Lj', near(9.6)), '$\\frac{12}{1{,}25}$');
  assert.equal(firstStep('$10 − 6{,}4 = 3{,}6$ J', near(3.6)), '$10 − 6{,}4$');
  // Ergebnis in anderer Vorsilbe (Lösungsweg in s, gefragt in ns)
  assert.equal(firstStep('$\\frac{2{,}6}{2{,}4·10^8} ≈ 1{,}08·10^{−8}$ s', near(10.8)), '$\\frac{2{,}6}{2{,}4·10^8}$');
  // Größe = Ergebnis → kein Rechenschritt übrig
  assert.equal(firstStep('$τ = 6$ J', near(6)), '');
  assert.equal(firstStep('$9{,}6$ Lj', near(9.6)), '');
  assert.equal(firstStep('$γ = \\frac{5}{3}$', near(5 / 3)), '');
  // Zwischenergebnis (nicht die Antwort) darf stehen bleiben
  assert.equal(firstStep('$γ = 1{,}25$, also $L = 100/1{,}25 = 80$', near(80)), '$γ = 1{,}25$');
  // Text vor der Formel bleibt
  assert.equal(firstStep('Im Erdsystem: $t = \\frac{8}{0{,}8} = 10$ J', near(10)), 'Im Erdsystem: $t = \\frac{8}{0{,}8}$');
  // ohne Prüffunktion: altes Verhalten (bis vor das zweite „=“)
  assert.equal(firstStep('$a = b + c = 5$'), '$a = b + c$');
});

test('Einheiten-Namen für Rückmeldungen', () => {
  assert.equal(unitName('Jahre'), 'Jahre');
  assert.equal(unitName('a'), 'Jahre');
  assert.equal(unitDat('Jahre'), 'Jahren');
  assert.equal(unitDat('Lj'), 'Lichtjahren');
  assert.equal(unitDat('$\\text{m/s}$'), 'm/s');
  assert.equal(unitDat('ns'), 'ns');
});

test('askText: Erklärung, unbewertete Antwort, falsche und richtige Antworten', () => {
  Help.where = null; Help.cur = null;
  const card = o => ({ _ask: Object.assign({ tries: [] }, o) });
  // Erklär-Frage (own): eigener Text
  let t = askText('', card({ task: 'Warum?', own: true, tries: [{ t: 'Weil …', ok: null }] }));
  assert.match(t, /Meine Erklärung: „Weil …“/);
  assert.match(t, /was an meiner Erklärung stimmt/);
  // Vorhersage ohne Richtig/Falsch: keine Erklärung, neutrale Bitte
  t = askText('', card({ task: 'Passt das Auto hinein?', tries: [{ t: 'Ja', ok: null }], solved: true }));
  assert.match(t, /Meine Antwort: „Ja“/);
  assert.match(t, /ob meine Antwort stimmt/);
  assert.doesNotMatch(t, /Erklärung: „/);
  // falsch, dann richtig
  t = askText('', card({ task: 'Berechne γ.', tries: [{ t: '0,8', ok: false }, { t: '1,25', ok: true }], solved: true }));
  assert.match(t, /Meine Antworten: „0,8“ \(falsch\), „1,25“ \(richtig\)/);
  assert.match(t, /warum die richtige Antwort stimmt/);
  // keine Spiel-Angaben, kein Roh-TeX
  t = askText('', card({ task: 'Berechne $γ = 1/\\sqrt{0{,}64}$ (Welt 2).' }));
  assert.doesNotMatch(t, /Welt|\\sqrt|[{}$]/);
});

test('plain: „<“ und „>“ als Rechenzeichen bleiben, nur echte Tags fallen weg', () => {
  assert.equal(plain('Setze $a<b$ und $c>d$ ein.'), 'Setze a<b und c>d ein.');
  assert.equal(plain('bei v = 0, v ≪ c, 0 < v < c, v → c, v = c und v > c?'), 'bei v = 0, v ≪ c, 0 < v < c, v → c, v = c und v > c?');
  assert.equal(plain('$< 1$, weil $v^2/c^2 > 0$ ist.'), '< 1, weil v^2/c^2 > 0 ist.');
  assert.equal(plain('<span class="x">Uhr</span> A<br>B <svg><line x1="1"/></svg>'), 'Uhr A B');
});

test('askClean: Punktestände gehen nicht an Claude', () => {
  const askClean = vm.runInContext('askClean', ctx);
  assert.equal(askClean('Richtig geordnet. 4 von 6 Punkten.'), 'Richtig geordnet.');
  assert.equal(askClean('Gut (5 von 6 Punkten).'), 'Gut.');
});

test('Einheiten: Dativ-Formen wie in den Fragen („in Jahren“)', () => {
  const { parseQty, toUnit } = vm.runInContext('({ parseQty, toUnit })', ctx);
  assert.equal(toUnit(parseQty('4,84 Jahren'), 'a').value, 4.84);
  assert.ok(Math.abs(toUnit(parseQty('365,25 Tagen'), 'a').value - 1) < 1e-9);
  assert.equal(toUnit(parseQty('3 Lichtjahren'), 'Lj').value, 3);
  assert.equal(unitDat('Jahre'), 'Jahren');
});

test('fmtSig/fmtQty: erst runden, dann Schreibweise und Einheit wählen', () => {
  const { fmtSig, fmtQty } = vm.runInContext('({ fmtSig, fmtQty })', ctx);
  assert.equal(fmtQty(0.9999, 's'), '1 s');
  assert.equal(fmtQty(999.96, 'ns'), '1 µs');
  assert.equal(fmtQty(999.5, 'm'), '1 km');
  assert.equal(fmtQty(49.2e-6, 's'), '49,2 µs');
  assert.equal(fmtSig(0.0009999), '0,001');
  assert.equal(fmtSig(999999.5), '1·10⁶');
  assert.match(fmtSig(12300), /^12\s300$/);
  assert.equal(fmtSig(0.0015), '0,0015');
});

test('missText: Einzahl, Mehrzahl, eigener Text bei null', () => {
  const { missText } = vm.runInContext('({ missText })', ctx);
  assert.equal(missText(0), 'Alles auf Anhieb.');
  assert.equal(missText(0, 'Ohne Fehler.'), 'Ohne Fehler.');
  assert.equal(missText(undefined), 'Alles auf Anhieb.');
  assert.equal(missText(1), 'Ein Fehlversuch.');
  assert.equal(missText(2), '2 Fehlversuche.');
  assert.equal(missText(11, 'x'), '11 Fehlversuche.');
});
