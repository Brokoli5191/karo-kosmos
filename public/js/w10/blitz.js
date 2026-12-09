'use strict';
/* =====================================================================
   Welt 10 · Blitzrunde (ca. 5 min)
   10 MC-Fragen aus den ausgewählten Welten, jede Runde neu gemischt (adaptiv, mindestens eine je Welt,
   nichts aus den letzten zwei Runden). Ein Versuch pro Frage, sofort die Erklärung, dann weiter.
   Sterne: 3 ab 9/10, 2 ab 7/10, 1 ab 5/10. Darunter: noch nicht geschafft.
   ===================================================================== */
registerMode('w10', 'blitz', (root, ctx) => W10.quiz(root, ctx, {
  mode: 'blitz', kinds: 'mcq', n: 10, label: 'Frage', once: true,
  intro: 'Blitzrunde: **10 Fragen, ein Versuch pro Frage.** Nach jeder Antwort kommt sofort die Erklärung, dann geht es weiter.',
  stars: right => (right >= 9 ? 3 : right >= 7 ? 2 : right >= 5 ? 1 : 0),
  scale: () => 'Drei Sterne ab 9 richtigen, zwei ab 7, einer ab 5.',
  msg: (right, n, stars) => stars ? `Blitzrunde: **${right} von ${n}** richtig.` : `Blitzrunde: **${right} von ${n}** richtig. Ab 5 richtigen ist sie geschafft. Die falschen stehen jetzt in deinem Fehlerheft.`,
  erfolg: (right, n) => { if (right === n && n >= 10 && typeof Erfolge !== 'undefined') Erfolge.unlock('blitzmerker'); }
}));
