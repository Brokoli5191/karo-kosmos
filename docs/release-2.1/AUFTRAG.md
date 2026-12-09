# Update 2.1: Welt 10 „Generalprobe“ (Wiederholung, kurz und knackig)

Auftrag des Projektinhabers (sinngemäß vollständig, Grundlage für alle Agenten).

## Konzept
- Eigene Welt nur zum Wiederholen. Kein neuer Stoff. Sie mischt, was in Welt 1–9 gelernt wurde, und zeigt Lücken.
- Kurz: jeder Modus höchstens ca. 7 min, nur die Generalprobe ca. 20 min. Die geschätzte Dauer steht auf jeder Modus-Karte („ca. 3 min“).
- Inhalte werden wiederverwendet, nicht neu geschrieben. Fragen, Rechengeneratoren, Formeln und Aussagen kommen aus den bestehenden, geprüften Modi.
  - Jede Welt exportiert einen Aufgaben-Pool über die Kern-API `registerReview(worldId, { mcq, num, order, gap, statements, explain })`.
    Aufgaben bleiben reine Daten im bestehenden Format (mcq/numq/orderq/gapq).
  - Wo Aufgaben heute in Render-Funktionen stecken, werden sie in Datenarrays herausgezogen, die Modus und Pool gemeinsam nutzen. Keine Kopie.
  - Neue Texte nur, wo es nicht anders geht (z. B. die „wahre“ Fassung einer Fehlerjagd-Aussage), abgeleitet aus Merksätzen und Spickzetteln,
    geprüft von einem Physik-Agenten (Opus).
- Auswahl: Standard „Nur Welten, in denen ich schon einen Modus geschafft habe“, Umschalter „Alle Welten“. Adaptiv (Fehlerheft, Sterne,
  lange nicht geübt). Jede Runde mindestens 1 Aufgabe je ausgewählter Welt, sofern die Rundenlänge reicht. Keine Wiederholung aus den letzten zwei Runden.
- Fehlerheft: falsch beantwortete Aufgaben landen wie überall im Fehlerheft.

## Modi
1. Blitzrunde (ca. 5 min): 10 gemischte Fragen, ein Versuch, sofort kurze Erklärung, jede Runde neu gemischt.
2. Formel-Memory (ca. 3 min): 8 Paare Formel ↔ Bedeutung/typische Situation aus dem Formelheft, eindeutig, Zeit und Züge gezählt.
3. Stimmt's? (ca. 3 min): 12 Aussagen aus Merksätzen und Fehlerjagden, wahr/falsch gemischt, Knöpfe „stimmt“/„stimmt nicht“, je ein Satz Begründung. Kein Wischen.
4. Rechen-Mix (ca. 7 min): 5 Rechenaufgaben aus 5 verschiedenen Welten, aus den numq-Generatoren mit Zufallszahlen, Lösungswege wie gewohnt.
5. Generalprobe (ca. 20 min): A 8 MC, B 3 Rechnungen, C 1 Herleitung (Welt 1 oder 2), D 2 Erklär-Fragen. Prüfungsruhe, Notenschlüssel wie bisher,
   beliebig wiederholbar. Ergebnis: Schwachstellen-Karte (Ampel je Welt, Knopf „Hier üben“).

Kein eigenes Formelheft, kein eigener Spickzettel; Knopf „Alle Spickzettel“ (Übersicht mit Links zu Welt 1–9).
Schnellstart: Knopf „Schnell wiederholen“ auf der Weltkarte startet eine Blitzrunde.

## Style
Prüfungsraum (Tafel, Kreide, Wanduhr, Bankreihen) im Pixel-Stil; auf der Karte letzter Knoten mit Fahne/Gipfel. Ruhiges, konzentriertes Musikthema
derselben Klangfamilie, Prüfungsruhe in der Generalprobe. Feier: Zeugnis-Stempel und Kreidestaub. Prof als Prüfer mit allen 2.0-Animationen,
Generalprobe mit Boss-Inszenierung. Alle 2.0-Regeln gelten (Effekt-Stufen, Pixelgenauigkeit, Sprachregeln, Frag-Claude-Kontext pro Karte, Tap-Ziele, kein Wischen).

## Sterne und Erfolge
Blitzrunde: 3 Sterne ab 9/10, 2 ab 7/10, 1 ab 5/10; andere Modi ähnlich streng. Erfolge: „Blitzmerker“ (10/10), „Formelfuchs“ (Memory ohne Fehlzug),
„Generalprobe Sehr gut“, „Alles grün“ (Schwachstellen-Karte komplett grün). Upload nur über die wichtigen Ereignisse des KV-Hotfixes.

## Prüfung
Physik-Agent prüft alle neuen/abgeleiteten Texte und die Treue jeder Pool-Aufgabe zur Quelle (Schlüssel, Toleranzen, Einheiten).
Mechanisch: 200 Blitzrunden (keine Doppelten, alle Welten vertreten, kein fehlender Schlüssel), Memory-Paare eindeutig, Release-Checks grün.
Version 2.1.0 mit Changelog.
