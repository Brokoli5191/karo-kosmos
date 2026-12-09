'use strict';
/* =====================================================================
   Welt 10 · Rechen-Mix (ca. 7 min)
   5 Rechnungen aus 5 verschiedenen Welten (bei weniger ausgewählten Welten so verschieden wie möglich),
   bevorzugt aus den Zufallsgeneratoren der Rechen-Trainer. Lösen wie gewohnt: Hinweise zu typischen
   Fehlern, nach zwei Fehlversuchen der Lösungsweg. Es zählt, was beim ersten Versuch stimmt.
   Sterne: 3 bei 5/5, 2 bei 4/5, 1 bei 3/5. Darunter: noch nicht geschafft.
   ===================================================================== */
registerMode('w10', 'rechenmix', (root, ctx) => W10.quiz(root, ctx, {
  mode: 'rechenmix', kinds: 'num', n: 5, label: 'Rechnung', once: false,
  intro: 'Rechen-Mix: **5 Rechnungen aus möglichst verschiedenen Welten**, meist mit neuen Zahlen. Formelheft und Taschenrechner sind erlaubt. Es zählt, was beim ersten Versuch stimmt.',
  pickOpts: () => {
    const ws = Review.selected();
    return { maxPerWorld: ws.length >= 5 ? 1 : Math.ceil(5 / Math.max(1, ws.length)), boost: e => (typeof e.item.gen === 'function' ? 3 : 1) };
  },
  stars: right => (right >= 5 ? 3 : right >= 4 ? 2 : right >= 3 ? 1 : 0),
  scale: () => 'Drei Sterne, wenn alle fünf beim ersten Versuch stimmen, zwei bei vier, einer bei drei.',
  msg: (right, n, stars) => stars ? `Rechen-Mix: **${right} von ${n}** beim ersten Versuch richtig.` : `Rechen-Mix: **${right} von ${n}** beim ersten Versuch richtig. Ab 3 ist der Mix geschafft.`
}));
