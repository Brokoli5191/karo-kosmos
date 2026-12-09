// Eingaben lesen: Zahlen, Brüche, Hochzahlen, Einheiten – ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const ctx = vm.createContext({ console, Math, JSON, Date, window: {}, document: {} });
vm.runInContext(fs.readFileSync(new URL('../public/js/merge.js', import.meta.url), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(new URL('../public/js/core.js', import.meta.url), 'utf8'), ctx);
const { parseNum, parseQty, toUnit, canonUnit, unitHint, fmt, fmtFix, fmtSci, fmtSig, fmtQty, supNum } = vm.runInContext('({ parseNum, parseQty, toUnit, canonUnit, unitHint, fmt, fmtFix, fmtSci, fmtSig, fmtQty, supNum })', ctx);
const near = (a, b) => assert.ok(Math.abs(a - b) <= Math.abs(b) * 1e-12, `${a} ≉ ${b}`);

test('Zahlen: Komma, Punkt, Zehnerpotenzen, Unicode-Hochzahlen, Brüche', () => {
  near(parseNum('0,4'), .4);
  near(parseNum('62.5'), 62.5);
  near(parseNum('1,1·10^-7'), 1.1e-7);
  near(parseNum('1,1·10⁻⁷'), 1.1e-7);
  near(parseNum('3·10⁸'), 3e8);
  near(parseNum('3 × 10^8'), 3e8);
  near(parseNum('1.5E8'), 1.5e8);
  near(parseNum('5/3'), 5 / 3);
  near(parseNum('5/4'), 1.25);
  near(parseNum('−0,5'), -.5);
  near(parseNum('1.234,5'), 1234.5);
  near(parseNum('10 000'), 10000);
  assert.ok(Number.isNaN(parseNum('abc')));
  assert.ok(Number.isNaN(parseNum('5/0')));
});

test('Einheiten: umrechnen, gleiche Dimension, sonst gezielte Meldung', () => {
  near(toUnit(parseQty('3,2 µm'), 'nm').value, 3200);
  near(toUnit(parseQty('3,2 μm'), 'nm').value, 3200);   // griechisches μ
  near(toUnit(parseQty('3165nm'), 'nm').value, 3165);
  near(toUnit(parseQty('0,0032 mm'), 'nm').value, 3200);
  near(toUnit(parseQty('49,2 µs'), 'µs').value, 49.2);
  near(toUnit(parseQty('4,92·10^-5 s'), 'µs').value, 49.2);
  near(toUnit(parseQty('0,08 km'), 'm').value, 80);
  near(toUnit(parseQty('5 ns'), 'ns').value, 5);
  near(toUnit(parseQty('5'), 'nm').value, 5);
  near(toUnit(parseQty('5 Jahre'), 'Jahre').value, 5);
  near(toUnit(parseQty('0,4 Streifen'), 'Streifen').value, .4);
  near(toUnit(parseQty('0,866 c'), '').value, .866);
  assert.equal(toUnit(parseQty('3 s'), 'nm').error, 'Einheit passt nicht, gefragt ist eine Angabe in nm. Du hast eine Zeit eingegeben, gefragt ist eine Länge.');
  assert.equal(toUnit(parseQty('3 kg'), 'm').error, 'Einheit passt nicht, gefragt ist eine Angabe in m. Du hast eine Masse eingegeben, gefragt ist eine Länge.');
  assert.equal(toUnit(parseQty('3 xyz'), 'm').error, 'Einheit passt nicht, gefragt ist eine Angabe in m.');
  assert.ok(toUnit(parseQty('1,25 m'), '').error);
});

test('Einheiten mit Schrägstrich, Grad, Kelvin, Hertz, Jahren und $c$', () => {
  near(toUnit(parseQty('343 m/s'), 'm/s').value, 343);
  near(toUnit(parseQty('343m/s'), 'm/s').value, 343);
  near(toUnit(parseQty('3·10^8 m/s'), 'm/s').value, 3e8);
  near(toUnit(parseQty('108 km/h'), 'm/s').value, 30);
  near(toUnit(parseQty('300 km/s'), 'm/s').value, 3e5);
  near(toUnit(parseQty('30 m/s'), '\\text{m/s}').value, 30);
  near(toUnit(parseQty('7,27·10^-5 1/s'), '1/s').value, 7.27e-5);
  near(toUnit(parseQty('7,27·10⁻⁵ s⁻¹'), '1/s').value, 7.27e-5);
  near(toUnit(parseQty('0,26 rad/s'), '1/s').value, 0.26);
  near(toUnit(parseQty('2 m/s²'), 'm/s²').value, 2);
  near(toUnit(parseQty('5800 K'), 'K').value, 5800);
  near(toUnit(parseQty('5800 k'), 'K').value, 5800);
  near(toUnit(parseQty('5800'), 'K').value, 5800);
  assert.match(toUnit(parseQty('5527 °C'), 'K').error, /Kelvin/);
  assert.match(toUnit(parseQty('5527°C'), 'K').error, /273,15/);
  assert.match(toUnit(parseQty('5800 K'), '°C').error, /°C/);
  near(toUnit(parseQty('4,6·10^14 Hz'), 'Hz').value, 4.6e14);
  near(toUnit(parseQty('460 THz'), 'Hz').value, 4.6e14);
  near(toUnit(parseQty('1,2 kHz'), 'Hz').value, 1200);
  near(toUnit(parseQty('1,2 khz'), 'Hz').value, 1200);
  near(toUnit(parseQty('7,2°'), '°').value, 7.2);
  near(toUnit(parseQty('7,2 Grad'), '°').value, 7.2);
  near(toUnit(parseQty('1 AE'), 'km').value, 1.495978707e8);
  near(toUnit(parseQty('1,5 AE'), 'AE').value, 1.5);
  near(toUnit(parseQty('2 h'), 'min').value, 120);
  near(toUnit(parseQty('3,6 J'), 'J').value, 3.6);
  near(toUnit(parseQty('3,6 a'), 'J').value, 3.6);
  near(toUnit(parseQty('3,6 Jahre'), 'Jahre').value, 3.6);
  near(toUnit(parseQty('0,6 c'), '$c$').value, 0.6);
  near(toUnit(parseQty('0,6c'), 'c').value, 0.6);
  near(toUnit(parseQty('0,385·c'), 'c').value, 0.385);
  near(toUnit(parseQty('0,385 · c'), '$c$').value, 0.385);
  near(toUnit(parseQty('5/13·c'), 'c').value, 5 / 13);
  near(toUnit(parseQty('2*c'), 'c').value, 2);
  near(toUnit(parseQty('2·m/s'), 'm/s').value, 2);
  near(parseNum('3·10^8'), 3e8);
  near(toUnit(parseQty('8 Lj'), 'Lj').value, 8);
  near(toUnit(parseQty('12 N'), 'N').value, 12);
  near(toUnit(parseQty('0,012 kN'), 'N').value, 12);
  near(parseNum('5/3 s'), 5 / 3);
  assert.equal(canonUnit('$c$'), 'c');
  assert.equal(canonUnit('\\text{m/s}'), 'm/s');
  assert.equal(canonUnit('MHZ'), 'MHz');
  assert.equal(canonUnit('Jahre'), 'a');
  assert.match(toUnit(parseQty('5 Hz'), 'nm').error, /Frequenz eingegeben, gefragt ist eine Länge/);
  assert.match(toUnit(parseQty('3 m'), '°').error, /Du hast eine Länge eingegeben, gefragt ist ein Winkel\./);
  assert.match(toUnit(parseQty('3°'), 'm').error, /Du hast einen Winkel eingegeben, gefragt ist eine Länge\./);
  assert.match(unitHint('nm'), /µm|pm/);
  assert.match(unitHint('K'), /K/);
  assert.match(unitHint(''), /nur die Zahl/);
});

test('Ausgabe: wissenschaftlich, gültige Stellen, passende Vorsilbe (nie „0 µs“)', () => {
  const ns = s => s.replace(/\u00a0/g, ' ');
  assert.equal(supNum(-7), '⁻⁷');
  assert.equal(supNum(14), '¹⁴');
  assert.equal(fmtSci(3e8), '3·10⁸');
  assert.equal(fmtSci(4.6e14, 2), '4,6·10¹⁴');
  assert.equal(fmtSci(7.27e-5), '7,27·10⁻⁵');
  assert.equal(fmtSci(9.996e5, 3), '1·10⁶');
  assert.equal(fmtSci(-2.9e-3, 2), '−2,9·10⁻³');
  assert.equal(fmtSci(5.5, 2), '5,5');
  assert.equal(fmtSig(0.004567), '0,00457');
  assert.equal(fmtSig(2.5), '2,5');
  assert.equal(ns(fmtSig(123456)), '123 000');
  assert.equal(fmtSig(2.9e-4), '2,9·10⁻⁴');
  assert.equal(fmtSig(6e24, 2), '6·10²⁴');
  assert.equal(fmtQty(4.92e-5, 's'), '49,2 µs');
  assert.equal(fmtQty(2.2e-6, 's'), '2,2 µs');
  assert.equal(fmtQty(5.2e-7, 'm'), '520 nm');
  assert.equal(fmtQty(5e-7, 'm'), '500 nm');
  assert.equal(fmtQty(1500, 'm'), '1,5 km');
  assert.equal(fmtQty(4.6e14, 'Hz'), '460 THz');
  assert.equal(fmtQty(440, 'Hz'), '440 Hz');
  assert.equal(fmtQty(0, 's'), '0 ns');
  assert.equal(fmtQty(500, 'nm'), '500 nm');
  assert.equal(fmtQty(5000, 'nm'), '5 µm');
  assert.equal(fmtQty(3.2e-5, 's', 3, ['µs', 's']), '32 µs');
  assert.equal(fmtQty(10, 'a'), '10 a');
  assert.equal(fmtQty(5800, 'K'), '5800 K'.replace('5800', fmtSig(5800)));
  // Tausender-Abstand erst ab fünf Stellen, wie in den handgeschriebenen Texten (2900 K, 10 000 K)
  assert.equal(fmt(2911), '2911');
  assert.equal(fmtSig(5800), '5800');
  assert.equal(fmtFix(1234.5, 1), '1234,5');
  assert.equal(ns(fmt(12911)), '12 911');
  assert.equal(ns(fmtFix(10000, 0)), '10 000');
});

test('Minuszeichen: Ausgabe mit U+2212, nie „−0“, und die Eingabe liest es zurück', () => {
  assert.equal(fmt(-1.2), '−1,2');
  assert.equal(fmt(-0.001, 2), '0');
  assert.equal(fmt(-0, 2), '0');
  assert.equal(fmtFix(-3.456, 1), '−3,5');
  assert.equal(fmtFix(-0.04, 1), '0,0');
  assert.equal(fmtSig(-0.004567), '−0,00457');
  assert.equal(fmtSig(-2.9e-9), '−2,9·10⁻⁹');
  assert.equal(fmtQty(-1.2e-9, 's').replace(/ /g, ' '), '−1,2 ns');
  assert.equal(fmtSci(-Infinity), '−∞');
  for (const f of [fmt(-1.2), fmtSci(-2.9e-3, 2), fmtSig(-34.5), fmtQty(-1.2e-9, 's'), fmtFix(-7.25, 2)]) {
    assert.ok(!f.includes('-'), f);
    assert.ok(Number.isFinite(parseNum(f)), `${f} lesbar`);
  }
  near(parseNum(fmt(-1.2)), -1.2);
  near(parseNum(fmtSci(-2.9e-3, 2)), -2.9e-3);
  near(toUnit(parseQty(fmtQty(-1.2e-9, 's')), 'ns').value, -1.2);
});

test('Lange Formeln: Umbruch nur nach =, ≈, ⇒ auf oberster Ebene, kurze bleiben ein Stück', () => {
  const TeX = vm.runInContext('TeX', ctx);
  assert.deepEqual([...TeX.splitRel("Δt'' = Δt'·\\frac{1}{\\sqrt{1 − v^2/c^2}} = Δt'·γ")], ["Δt'' =", "Δt'·\\frac{1}{\\sqrt{1 − v^2/c^2}} =", "Δt'·γ"]);
  // nicht in Klammern, Brüchen oder Indizes, nicht ohne Leerzeichen davor
  assert.deepEqual([...TeX.splitRel('f(x = 1) = \\frac{a = b}{c} ≈ 2')], ['f(x = 1) =', '\\frac{a = b}{c} ≈', '2']);
  assert.deepEqual([...TeX.splitRel('a_{i=1}=b')], ['a_{i=1}=b']);
  // kurz: eine Formel, ohne Rahmen; lang: Rahmen mit je einem .m pro Stück
  assert.equal(TeX.inline('E = m·c^2'), '<span class="m"><i>E</i> = <i>m</i>·<i>c</i><sup>2</sup></span>');
  const long = TeX.inline("(c·Δt')^2 = (c·Δt'')^2 − (v·Δt'')^2");
  assert.match(long, /^<span class="m-long"><span class="m">.*=<\/span> <span class="m">.*<\/span><\/span>$/);
  assert.equal((long.match(/class="m"/g) || []).length, 2);
});

test('Satzzeichen nach einer langen Formel bleiben im Formelrahmen', () => {
  const rich = vm.runInContext('rich', ctx);
  const html = rich("So: $Δt'' = Δt'·\\frac{1}{\\sqrt{1 − v^2/c^2}} = Δt'·γ$. Fertig");
  assert.match(html, /<\/span>\.<\/span> Fertig$/);
  assert.equal(rich('Mit $x$, dann $y$.'), 'Mit <span class="m"><i>x</i></span>, dann <span class="m"><i>y</i></span>.');
});
