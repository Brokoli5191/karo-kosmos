'use strict';
/* =====================================================================
   Erfolge (Orden)
   Store.data.erfolge = { id: Zeitstempel }. Sync monoton (merge.js): einmal freigeschaltet bleibt freigeschaltet.
   Zähler, die nur als Weg zum Erfolg dienen (Musikminuten, erledigte Fehlerheft-Einträge, Noten je Schularbeit),
   liegen nur auf dem Gerät (localStorage 'kk.erfolgZ'); der Erfolg selbst wird synchronisiert.
   Freischalten zeigt einen Zettel mit Orden und spielt „erfolg“, nie während einer Schularbeit (aufgehoben bis danach).
   ===================================================================== */
const Erfolge = (() => {
  const LIST = [
    { id: 'ersterModus', title: 'Erster Schritt', how: 'Schließe deinen ersten Modus ab.' },
    { id: 'ersteWelt', title: 'Weltenbummler', how: 'Schaffe eine ganze Welt (alle Modi mit Sternen).' },
    { id: 'weltSterne', title: 'Volle Welt', how: 'Hol alle Sterne einer Welt.' },
    { id: 'alleWelten', title: 'Kosmos-Kenner', how: 'Schaffe alle neun Welten.' },
    { id: 'serie10', title: 'Lauf', how: '10 richtige Antworten in Folge.' },
    { id: 'serie25', title: 'Unaufhaltsam', how: '25 richtige Antworten in Folge.' },
    { id: 'fehlerfrei', title: 'Sauber gearbeitet', how: 'Schließe einen Modus ohne Fehlversuch ab.' },
    { id: 'lichtgeschwindigkeit', title: 'Lichtgeschwindigkeit', how: 'Schaffe ein Labor oder eine Übung in unter 2 Minuten, ohne Fehlversuch und mit 3 Sternen.' },
    { id: 'sehrGut', title: 'Sehr gut', how: 'Schreib eine Schularbeit mit „Sehr gut“.' },
    { id: 'auszeichnung', title: 'Mit ausgezeichnetem Erfolg', how: 'Alle neun Schularbeiten mit „Sehr gut“.' },
    { id: 'zweiterAnlauf', title: 'Zweiter Anlauf', how: 'Bestehe eine Schularbeit, die vorher „Nicht genügend“ war.' },
    { id: 'aufgeraeumt', title: 'Aufgeräumt', how: 'Streiche 5 Aufgaben aus deinem Fehlerheft.' },
    { id: 'heftSauber', title: 'Heft sauber', how: 'Leere dein Fehlerheft ganz.' },
    { id: 'sternsammler', title: 'Sternsammler', how: 'Sammle die Hälfte aller Sterne.' },
    { id: 'sternenhimmel', title: 'Sternenhimmel', how: 'Sammle alle Sterne.' },
    { id: 'leseratte', title: 'Leseratte', how: 'Lies alle Comics bis zum Ende.' },
    { id: 'spickzettel', title: 'Spickzettel-Sammlung', how: 'Schalte alle Spickzettel frei.' },
    { id: 'formelsammler', title: 'Formelsammler', how: 'Sammle alle Formeln für dein Formelheft.' },
    { id: 'kitzlig', title: 'Kitzlig', how: 'Tippe Prof. Gamma 10-mal an.' },
    { id: 'nachtschicht', title: 'Nachtschicht', how: 'Schließe nach 22 Uhr einen Modus ab.' },
    { id: 'ohrwurm', title: 'Ohrwurm', how: 'Spiele 10 Minuten mit Musik.' },
    { id: 'blitzmerker', title: 'Blitzmerker', how: 'Beantworte in Welt 10 eine Blitzrunde mit 10 von 10.' },
    { id: 'formelfuchs', title: 'Formelfuchs', how: 'Löse in Welt 10 ein Formel-Memory ohne Fehlzug.' },
    { id: 'generalprobeSehrGut', title: 'Generalprobe: Sehr gut', how: 'Schreib in Welt 10 die Generalprobe mit „Sehr gut“.' },
    { id: 'allesGruen', title: 'Alles grün', how: 'Eine Generalprobe über alle neun Welten, in der die Schwachstellen-Karte komplett grün ist.' }
  ];
  const BY = Object.fromEntries(LIST.map(e => [e.id, e]));
  const KEY = 'kk.erfolgZ';

  const all = () => { const d = Store.data; if (!d.erfolge || typeof d.erfolge !== 'object' || Array.isArray(d.erfolge)) d.erfolge = {}; return d.erfolge; };
  const has = id => +all()[id] > 0;
  const count = () => LIST.filter(e => has(e.id)).length;

  // Gerätezähler
  function z() { try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function zSet(fn) { const v = z(); fn(v); try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* privat: dann eben nicht */ } return v; }

  // Während einer Schularbeit nur merken; danach der Reihe nach zeigen
  const queue = [];
  let showing = false, examOver = false, holdUntil = 0;
  const inExam = () => !examOver && typeof Router !== 'undefined' && /-boss$/.test(Router.current || '');
  function flush(delay = 0) {
    if (showing || !queue.length || inExam()) return;
    const wait = holdUntil - Date.now();
    if (wait > 0) { setTimeout(flush, wait + 20); return; }
    showing = true;
    setTimeout(() => { const id = queue.shift(); note(id); setTimeout(() => { showing = false; flush(); }, 2600); }, delay);
  }
  function note(id) {
    const e = BY[id]; if (!e || typeof document === 'undefined') return;
    const t = h('div', { class: 'toast erfolg-toast', role: 'status' },
      h('span', { class: 'et-icon', html: Sprites.img('e_' + id, 3, { alt: '' }) }),
      h('span', { class: 'et-txt' }, h('span', { class: 'et-k pixel' }, 'Erfolg!'), h('b', {}, e.title)));
    t.addEventListener('click', () => { if (typeof Router !== 'undefined') Router.go('erfolge'); });
    document.body.append(t);
    if (typeof Sound !== 'undefined') Sound.play('erfolg');
    const im = $('img', t);
    if (im && typeof Particles !== 'undefined') setTimeout(() => { if (im.isConnected) Particles.at(im, 'spark', 6, { at: 'top' }); }, 200);
    setTimeout(() => t.remove(), 2400);
  }

  /** freischalten (einmalig); true, wenn neu. silent: ohne Zettel (Nachtrag beim ersten Start mit 2.0) */
  function unlock(id, silent = false) {
    if (!BY[id] || has(id)) return false;
    all()[id] = Date.now();
    Store.save();
    document.dispatchEvent(new CustomEvent('kk-erfolg', { detail: { id, silent } }));
    if (silent) return true;
    queue.push(id);
    flush(inExam() ? 0 : 900);
    return true;
  }

  const unlockOne = (id, silent) => unlock(id, silent);

  /* ---------- Bedingungen ---------- */
  // Sammel-Orden zählen nur Welten mit eigenem Stoff; die Wiederholungswelt (review) hat eigene Orden
  const worlds = () => (typeof WORLD_INDEX !== 'undefined' ? WORLD_INDEX : []).filter(w => !w.review).map(w => w.id).filter(id => typeof isWorldPlayable === 'function' && isWorldPlayable(id));
  function checkProgress(silent = false) {
    const unlock = id => unlockOne(id, silent);
    const ws = worlds();
    if (!ws.length) return;
    let got = 0, max = 0, comics = 0, comicsDone = 0, boss = 0, bossDone = 0, complete = 0;
    for (const wid of ws) {
      const st = Progress.worldStars(wid); got += st.got; max += st.max;
      const w = WORLDS[wid];
      for (const m of w.modes) {
        if (m.id === 'comic') { comics++; if (Progress.isDone(wid, m.id)) comicsDone++; }
        if (m.id === 'boss') { boss++; if (Progress.isDone(wid, m.id)) bossDone++; }
      }
      if (worldComplete(wid)) complete++;
      if (st.max && st.got >= st.max) unlock('weltSterne');
    }
    if (complete >= 1) unlock('ersteWelt');
    if (ws.length >= 9 && complete >= ws.length) unlock('alleWelten');
    if (max && got * 2 >= max) unlock('sternsammler');
    if (max && got >= max) unlock('sternenhimmel');
    if (comics && comicsDone >= comics) unlock('leseratte');
    if (boss && bossDone >= boss) unlock('spickzettel');
    const fs = typeof allFormulas === 'function' ? allFormulas() : [];
    if (fs.length && fs.every(f => Progress.isDone(f.world, f.unlock))) unlock('formelsammler');
  }

  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('kk-mode-done', ev => {
      const d = ev.detail || {};
      unlock('ersterModus');
      if (!d.mistakes && d.mode !== 'boss' && d.stars > 0) unlock('fehlerfrei');
      // schnell und sauber: nur Labore und Übungen (Comic, Spickzettel und Schularbeit haben eigenes Tempo)
      if (!d.mistakes && d.stars === 3 && d.ms > 0 && d.ms < 120000 && !/^(comic|spick|boss)$/.test(d.mode)) unlock('lichtgeschwindigkeit');
      const hr = new Date().getHours();
      if (hr >= 22 || hr < 4) unlock('nachtschicht');
      if (d.grade) {
        const v = zSet(o => {
          o.grade = o.grade || {};
          if (d.grade <= 4 && o.fail && o.fail[d.world]) o.second = true;
          if (d.grade === 5) (o.fail = o.fail || {})[d.world] = 1;
          o.grade[d.world] = Math.min(o.grade[d.world] || 9, d.grade);
        });
        if (d.grade === 1) unlock('sehrGut');
        if (v.second) unlock('zweiterAnlauf');
        const ws = worlds();
        if (ws.length >= 9 && ws.every(w => v.grade[w] === 1)) unlock('auszeichnung');
      }
      checkProgress();
      // Schularbeit vorbei: aufgehobene Orden nach der Notenvergabe zeigen
      if (d.mode === 'boss') { examOver = true; holdUntil = Date.now() + 2800; flush(); }
    });
    document.addEventListener('kk-answer', ev => {
      const s = (ev.detail || {}).streak || 0;
      if (s >= 10) unlock('serie10');
      if (s >= 25) unlock('serie25');
    });
    if (typeof Router !== 'undefined' && Router.after) {
      let first = true;
      Router.after.push(() => {
        examOver = false;
        // Wer schon vor 2.0 gespielt hat, bekommt erreichte Orden still nachgetragen
        if (first) { first = false; try { checkProgress(true); } catch (e) { console.error(e); } }
        flush(400);
      });
    }
    // Fehlerheft: gestrichene Einträge zählen (nur auf diesem Gerät)
    document.addEventListener('kk-fehler-weg', () => {
      const v = zSet(o => { o.weg = (o.weg || 0) + 1; });
      if (v.weg >= 5) unlock('aufgeraeumt');
      if (typeof Fehlerheft !== 'undefined' && !Fehlerheft.list().length) unlock('heftSauber');
    });
    // Musik: Minuten zählen, solange sie läuft und die Seite sichtbar ist
    setInterval(() => {
      if (document.hidden || typeof Music === 'undefined' || !Music.playing) return;
      const v = zSet(o => { o.musik = (o.musik || 0) + 15; });
      if (v.musik >= 600) unlock('ohrwurm');
    }, 15000);
  }

  return { LIST, BY, has, unlock, count, checkProgress, _z: z };
})();
