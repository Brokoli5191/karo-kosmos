'use strict';
/* =====================================================================
   Welt 10 · Stimmt’s? (ca. 3 min)
   12 Aussagen aus Merksätzen und Fehlerjagden, wahre und falsche gemischt (je mindestens 4).
   Zwei Knöpfe „Stimmt.“ / „Stimmt nicht.“, ein Versuch, danach ein Satz Begründung. Kein Wischen.
   Sterne: 3 ab 11/12, 2 ab 9/12, 1 ab 6/12. Darunter: noch nicht geschafft.
   ===================================================================== */
registerMode('w10', 'stimmts', (root, ctx) => W10.quiz(root, ctx, {
  mode: 'stimmts', kinds: 'statements', n: 12, label: 'Aussage', once: true,
  intro: 'Stimmt’s? **12 Aussagen**, manche richtig, manche falsch. Tipp auf „Stimmt.“ oder „Stimmt nicht.“, danach kommt ein Satz Begründung.',
  accept: W10.stmtMix,
  stars: right => (right >= 11 ? 3 : right >= 9 ? 2 : right >= 6 ? 1 : 0),
  scale: () => 'Drei Sterne ab 11 richtigen, zwei ab 9, einer ab 6.',
  msg: (right, n, stars) => stars ? `Stimmt’s?: **${right} von ${n}** richtig eingeschätzt.` : `Stimmt’s?: **${right} von ${n}** richtig eingeschätzt. Ab 6 richtigen ist die Runde geschafft.`
}));
