'use strict';
/* =====================================================================
   Welt 10 · Zusammenfassung: Inhalt des Zettels (reine Daten, auch in Node lesbar)
   Quelle: docs/release-2.2/AUFTRAG.md, Abschnitt „Inhalt des Zettels“ (verbindlich und geprüft).
   Wortlaut unverändert. Geändert ist nur die Darstellung: Formeln als Mini-TeX in $…$ (Notation wie im
   Formelheft), Fettes als Textmarker ==…==, Listen, typografische Anführungszeichen „…“.
   Ein Listenpunkt ist Text oder { t, sub: [...], ol, std } (ol: nummerierte Unterliste, std: Standardbeispiel).
   warum[].a ist Text oder eine Liste von Sätzen (Aufzählung im Auftrag).
   herleitung: Blöcke { h, intro, ol | ul }. Welt 3 hat im Auftrag keine Herleitung.
   ===================================================================== */
(g => {
  g.ZETTEL = {
    saetze: [
      '==Postulat 1 (Relativitätsprinzip):== Die Naturgesetze sind in allen Inertialsystemen gleich. Kein Experiment kann eine absolute Geschwindigkeit feststellen.',
      '==Postulat 2:== Die Lichtgeschwindigkeit $c$ im Vakuum ist in allen Inertialsystemen gleich, unabhängig von der Bewegung von Quelle und Beobachter.',
      '==Zeitdilatation:== Für wen sich die Uhr bewegt, der misst die längere Zeit. Es gilt $Δt = γ·Δt_0$.',
      '==Längenkontraktion:== Bewegte Gegenstände sind in Bewegungsrichtung verkürzt, $L = L_0/γ$. Quer zur Bewegung ändert sich nichts.',
      '==Gleichzeitigkeit:== Zwei Ereignisse an verschiedenen Orten längs der Bewegungsrichtung, die in einem Inertialsystem gleichzeitig sind, sind in einem dagegen bewegten nicht gleichzeitig.',
      '==Kausalität:== Die Ursache kommt in jedem Inertialsystem vor der Wirkung.',
      '==Lichtgeschwindigkeit als Grenze:== Nichts mit Masse erreicht $c$, $γ$ würde unendlich.',
      '==Gesehen ≠ gemessen:== Was man sieht, ist Licht, das gleichzeitig ankommt, aber zu verschiedenen Zeiten losgeschickt wurde.',
      '==Doppler:== Bei Annäherung ist die Frequenz höher bzw. das Licht blauverschoben, bei Entfernung ist sie tiefer bzw. das Licht rotverschoben.',
      '==Sterne:== Je heißer ein Körper, desto kürzer $λ_{max}$ (Wien). Die Masse eines Sterns bestimmt seinen Lebensweg.',
      '==Scheinkräfte:== Sie braucht man nur in beschleunigten (z. B. rotierenden) Bezugssystemen.',
      '==Kepler:== Planeten laufen auf Ellipsen. Der Fahrstrahl überstreicht in gleichen Zeiten gleiche Flächen. $T^2/a^3$ ist für alle Planeten um dieselbe Sonne gleich.'
    ],

    welten: [
      { w: 'w1', title: 'Michelson-Morley und Postulate',
        kern: [
          'Die Annahme vor 1887: Licht braucht ein Medium, den Äther. Die Erde fliegt mit etwa 30 km/s hindurch. Dadurch müsste es einen Ätherwind geben und $c$ relativ zur Erde von der Richtung abhängen.',
          { t: 'Das Interferometer:', sub: [
            'Ein Strahlteiler schickt Licht in zwei senkrechte Arme.',
            'Spiegel werfen es zurück, die Strahlen werden überlagert, es entstehen Interferenzstreifen.',
            'Ein Laufzeitunterschied ergibt einen Gangunterschied und damit eine Verschiebung der Streifen.'] },
          'Die Erwartung: Nach dem Drehen um 90° hätten sich die Streifen um etwa 0,4 verschieben müssen. Beobachtet wurden höchstens etwa 0,02, also ein Nullresultat.',
          'Einstein 1905: Es gibt keinen Äther und kein ausgezeichnetes Ruhesystem. Daraus folgen die beiden Postulate.'
        ],
        warum: [
          { q: 'Warum dreht man den Apparat?',
            a: 'Die Arme sind nie exakt gleich lang. Der Vergleich vor und nach der Drehung hebt diesen Fehler auf und verdoppelt den erwarteten Effekt.' },
          { q: 'Warum ist das „Boot quer“ schneller als „längs“?',
            a: 'Längs kostet der Rückweg gegen die Strömung mehr Zeit, als der Hinweg gegenüber stillem Wasser spart.' },
          { q: 'Was folgt aus dem Nullresultat?',
            a: 'Kein messbarer Ätherwind. Für Einstein heißt das: $c$ ist in allen Inertialsystemen gleich (Postulat 2).' },
          { q: 'Was sagt Postulat 1 genau?',
            a: 'Die Naturgesetze sind überall gleich, nicht die Messwerte. Zeiten und Längen dürfen sich zwischen Systemen unterscheiden.' }
        ],
        herleitung: [
          { intro: '(Boot-Analogie: Strömung $v$, Boot $c$, Strecke $d$)', ol: [
            'Quer: Das Boot muss schräg gegen die Strömung halten. Nach Pythagoras ist $c^2 = v^2 + c_{eff}^2$, also $c_{eff} = \\sqrt{c^2 − v^2}$.',
            'Daraus folgt $Δt_{quer} = \\frac{2d}{\\sqrt{c^2 − v^2}} = \\frac{2d}{c}·γ$.',
            'Längs: $Δt_{längs} = \\frac{d}{c + v} + \\frac{d}{c − v} = \\frac{2dc}{c^2 − v^2} = \\frac{2d}{c}·γ^2$.',
            'Verhältnis: $\\frac{Δt_{quer}}{Δt_{längs}} = \\sqrt{1 − v^2/c^2} < 1$.'] }
        ],
        fallen: [
          '„Postulat 1 heißt: alles ist relativ.“ Falsch: Die Gesetze sind gleich, nicht die Messwerte.',
          'Michelson hatte keinen Laser, sondern eine Lampe. Laser gibt es erst seit 1960.',
          'Die klassische Geschwindigkeitsaddition $u\' = u − v$ gilt für Licht nicht.'
        ] },

      { w: 'w2', title: 'γ, Zeitdilatation, Längenkontraktion',
        kern: [
          { t: '$γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$, und es gilt immer $γ ≥ 1$.', sub: [
            '$v ≪ c$ ergibt $γ ≈ 1$ (Alltag).',
            '$v → c$ ergibt $γ → ∞$.',
            '$v = c$ ist für Körper mit Masse unmöglich, für $v > c$ ist $γ$ nicht reell.'] },
          '==Zeitdilatation:== $Δt = γ·Δt_0$ (Mitschrift: $Δt\'\' = Δt\'·γ$). $Δt_0$ ist die Eigenzeit: die Zeit der Uhr, die bei beiden Ereignissen am selben Ort ist. Sie ist immer die kürzeste gemessene Zeit.',
          '==Längenkontraktion:== $L = L_0/γ$, nur in Bewegungsrichtung. $L_0$ ist die Eigenlänge im Ruhesystem des Objekts und immer die größte gemessene Länge.',
          '==Symmetrie:== Jeder misst die Uhr des anderen als langsamer. Das ist kein Widerspruch, siehe Welt 3.',
          { t: '==Beleg Myonen== (10 km Höhe, $τ_0 = 2{,}2\\,\\text{µs}$, $v = 0{,}999\\,c$, $γ ≈ 22{,}4$):', sub: [
            'klassisch: Reichweite nur 659 m',
            'im Erdsystem: $τ ≈ 49\\,\\text{µs}$, Reichweite 14,7 km',
            'im Myonsystem: Die Atmosphäre ist nur 447 m dick',
            'Beide Systeme liefern dasselbe Ergebnis: Die Myonen kommen an.'] }
        ],
        warum: [
          { q: 'Warum gilt die Zeitdilatation für jede Uhr, nicht nur für die Lichtuhr?',
            a: 'Sonst könnte man durch den Vergleich zweier Uhrentypen die eigene Bewegung messen. Das verbietet Postulat 1.' },
          { q: 'Warum darf man im Lichtuhr-Dreieck in beiden Systemen dasselbe $d$ verwenden?',
            a: 'Quer zur Bewegungsrichtung gibt es keine Kontraktion.' },
          { q: 'Warum kontrahiert quer nichts?',
            a: 'Sonst könnte man ablesen, wer sich „wirklich“ bewegt, und das verbietet Postulat 1. Eine bewegte Kugel ist deshalb gemessen ein abgeplattetes Ellipsoid.' },
          { q: 'Warum kann ein Raumschiff nie $c$ erreichen?',
            a: '$γ$ würde unendlich, die Formel verliert ihren Sinn.' }
        ],
        herleitung: [
          { h: 'Zeitdilatation (Lichtuhr, Mitschrift)', ol: [
            'RS1: $Δt\' = d/c$, also $d = c·Δt\'$.',
            'RS2: $s = v·Δt\'\'$ und $e = c·Δt\'\'$.',
            'Pythagoras: $s^2 + d^2 = e^2$.',
            'Eingesetzt: $(c·Δt\')^2 = (c·Δt\'\')^2 − (v·Δt\'\')^2$.',
            'Durch $c^2$ geteilt: $Δt\'^2 = Δt\'\'^2·(1 − v^2/c^2)$.',
            'Wurzel gezogen: $Δt\'\' = Δt\'·γ$.'] },
          { h: 'Längenkontraktion (Zug am Bahnsteig)', ol: [
            'Ein Zug mit Eigenlänge $L_0$ fährt mit $v$ an der Beobachterin B vorbei.',
            'Im Zugsystem dauert das Vorbeifahren $Δt = L_0/v$. Diese Zeit messen zwei Zuguhren, sie ist also keine Eigenzeit.',
            'B erlebt Anfang und Ende am selben Ort, ihre Uhr misst die Eigenzeit $Δt_0 = Δt/γ$.',
            'Damit ist $L = v·Δt_0 = L_0/γ$.'] }
        ],
        fallen: [
          '$γ$ auf der falschen Seite. Die Kontrolle: Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.',
          'Die Eigenzeit dem falschen Beobachter zuordnen.',
          'Die Striche $\'$ und $\'\'$ bedeuten je nach Kapitel Verschiedenes. Deshalb über die Rolle merken, nicht über die Striche.',
          'In der Mitschrift steht „$d = e^2 − s^2$“. Richtig ist $d^2 = e^2 − s^2$.',
          '„Schwarze Löcher“ gehören zur allgemeinen RT, nicht hierher.'
        ] },

      { w: 'w3', title: 'Relativität der Gleichzeitigkeit',
        kern: [
          '„Gleichzeitig“ heißt: Synchronisierte Uhren eines Inertialsystems zeigen dieselbe Zeit. Synchronisiert wird mit einem Lichtsignal aus der Mitte.',
          { t: '==Lampe in der Zugmitte:==', sub: [
            'Im Zugsystem trifft das Licht vorne und hinten gleichzeitig ein.',
            'Im Bahnsteigsystem trifft es hinten zuerst ein, weil die hintere Wand dem Licht entgegenläuft.',
            'Das ist ==kein== Laufzeit-Effekt. Der Unterschied bleibt, auch wenn man die Laufzeit herausrechnet.'] },
          'Nur Ereignisse an verschiedenen Orten ==längs== der Bewegung sind betroffen. Liegen sie am selben Ort oder nur quer versetzt, bleiben sie gleichzeitig.',
          '==„Hintere Uhren gehen vor, vordere nach“:== Vom Bahnsteig aus gemessen zeigt die hintere Zuguhr um $\\frac{v·L_0}{c^2}$ mehr an (Bonus).',
          '==Auflösung des Zuglängen-Rätsels== (100 m, $0{,}6\\,c$): Markiert der Bahnhof gleichzeitig, misst er 80 m. Markiert der Zug gleichzeitig, liegen die Flecken 125 m auseinander. Beide messen den anderen kürzer, weil „gleichzeitig markieren“ für beide etwas anderes bedeutet.'
        ],
        warum: [
          { q: 'Warum können Ursache und Wirkung nie vertauscht werden, warum laufen Ereignisse nicht „rückwärts“?', a: [
            'Damit A das Ereignis B verursachen kann, muss ein Signal mit höchstens $c$ von A nach B kommen, also $Δx ≤ c·Δt$.',
            'Für solche Ereignisse ist die Reihenfolge in ==allen== Inertialsystemen gleich.',
            'Nur Ereignisse, die sich gar nicht beeinflussen können ($Δx > c·Δt$), können je nach System in anderer Reihenfolge gemessen werden. Bei ihnen gibt es keine Ursache und keine Wirkung, die man vertauschen könnte.',
            'Bonus: $Δt\' = γ·(Δt − v·Δx/c^2)$. Die Reihenfolge kippt nur, wenn $v·Δx/c^2 > Δt$. Mit $v < c$ geht das nur bei $Δx > c·Δt$.'] },
          { q: 'Warum sind die Zuguhren nicht „falsch gestellt“?',
            a: 'Jedes System synchronisiert mit seinem eigenen Licht korrekt. Die Ergebnisse unterscheiden sich trotzdem, weil $c$ für beide gleich ist.' },
          { q: 'Warum ist es kein Widerspruch, dass beide die Uhr des anderen als langsamer messen?',
            a: 'Jeder vergleicht die eine Uhr des anderen mit zwei eigenen, synchronisierten Uhren. Was gleichzeitig ist, hängt vom System ab.' }
        ],
        herleitung: [],
        fallen: [
          '„Das ist nur die Laufzeit des Lichts.“',
          '„Mit genug Geschwindigkeit kann man Ursache und Wirkung tauschen.“',
          '„Quer zur Bewegung ist Gleichzeitigkeit auch relativ.“'
        ] },

      { w: 'w4', title: 'Verknüpfung (Garage, Raumschiff, Zwillinge)',
        rezept: [
          'Systeme festlegen.',
          'Eigenzeit und Eigenlänge finden.',
          '$γ$ berechnen.',
          'In ==einem== System durchrechnen.',
          'Gegenprobe im anderen System.',
          'Gibt es einen Widerspruch: nach der Gleichzeitigkeit suchen.'
        ],
        // Welt 4 rechnet mit denselben Standardzahlen (w4/spick.js, garage.js, raumschiff.js) und kennzeichnet sie als Standardbeispiel
        kern: [
          { t: '==Garage== (4 m, Auto 5 m, $0{,}8\\,c$, $γ = \\frac{5}{3}$):', std: true, sub: [
            'Im Garagensystem ist das Auto 3 m lang und passt.',
            'Im Autosystem ist die Garage 2,4 m lang, das Auto passt nicht.',
            '„Beide Tore gleichzeitig zu“ gilt nur im Garagensystem. Im Autosystem ist die Front schon draußen, bevor das Heck drin ist.',
            'Beide haben recht.'] },
          { t: '==Raumschiff== (Stern in 8 Lj, $0{,}8\\,c$):', std: true, sub: [
            'Auf der Erde vergehen 10 Jahre, an Bord 6 Jahre.',
            'Für die Besatzung ist die Strecke nur 4,8 Lj lang, bei $0{,}8\\,c$ dauert das ebenfalls 6 Jahre.'] },
          { t: '==Zwillinge== (8 Lj hin und zurück, $0{,}8\\,c$):', sub: [
            'Einstein altert 20 Jahre, Zweistein 12.',
            'Zweistein ist bei der Rückkehr also 8 Jahre jünger.'] }
        ],
        warum: [
          { q: 'Warum ist Zweistein jünger und nicht Einstein, obwohl doch „alles relativ“ ist?', a: [
            'Die Lage ist nicht symmetrisch: Einstein bleibt in einem Inertialsystem, Zweistein wechselt bei der Umkehr das System.',
            'Die Umkehr ist spürbar, denn Beschleunigung ist absolut.',
            'Aus Zweisteins Sicht springt bei der Umkehr das „Jetzt auf der Erde“ um $\\frac{2·v·L}{c^2} = 12{,}8$ Jahre nach vorne (Bonus).'] },
          { q: 'Lässt die Beschleunigung die Uhr langsamer gehen?',
            a: 'Nein. Uhren hängen nur von $v$ ab. Die Beschleunigung markiert nur den Systemwechsel.' },
          { q: 'Warum ist das Garagen-Paradoxon kein Widerspruch?',
            a: '„Gleichzeitig“ bedeutet in beiden Systemen etwas anderes. Messbare Ergebnisse, etwa ob ein Tor das Auto trifft, sind in beiden Systemen gleich.' }
        ],
        herleitung: [
          { ul: [
            '$t_{Erde} = \\frac{s}{v}$.',
            '$τ = \\frac{t_{Erde}}{γ}$ (die Bordzeit ist Eigenzeit).',
            '$s_{Schiff} = \\frac{s}{γ}$, also $τ = \\frac{s_{Schiff}}{v}$.'] }
        ],
        fallen: [
          '„Symmetrisch, also altern beide gleich.“',
          'Für die Besatzung die Strecke nicht kontrahieren.',
          '„Längenkontraktion ist eine optische Täuschung.“ Sie ist eine Messung, das Aussehen ist ein eigenes Thema (Welt 6).'
        ] },

      { w: 'w5', title: 'Dopplereffekt',
        kern: [
          'Bei Annäherung ist $f$ höher bzw. $λ$ kürzer (Blauverschiebung). Bei Entfernung ist $f$ tiefer bzw. $λ$ länger (Rotverschiebung).',
          '==Schall:== Es gibt ein Medium (die Luft). Deshalb macht es einen Unterschied, ob sich die Quelle oder der Beobachter bewegt, und es gibt zwei Formelpaare. $c$ ist hier die Schallgeschwindigkeit, etwa 343 m/s.',
          '==Licht:== Es gibt kein Medium. Es zählt nur die Relativgeschwindigkeit, die Formel ist symmetrisch und enthält die Zeitdilatation.',
          'Für $v ≪ c$ gilt $z = \\frac{Δλ}{λ} ≈ \\frac{v}{c}$.',
          'Anwendungen: Spektrallinien von Sternen und Galaxien, Doppelsterne, Radar-Geschwindigkeitsmessung.'
        ],
        warum: [
          { q: 'Warum klingt die Sirene beim Vorbeifahren plötzlich tiefer?',
            a: 'Bei konstantem $v$ ist der Ton beim Kommen gleichbleibend höher und beim Wegfahren gleichbleibend tiefer. Beim Vorbeifahren fällt er rasch, aber ohne Sprung: Mit seitlichem Abstand zählt nur der Anteil von $v$ zum Ohr hin. Springen würde er nur direkt an der Fahrbahn.' },
          { q: 'Warum gibt es beim Schall zwei verschiedene Formeln, beim Licht nur eine symmetrische?',
            a: 'Beim Schall ruht die Luft in einem bestimmten System. Beim Licht gibt es kein solches System (Postulat 1).' },
          { q: 'Wird der Ton beim Annähern immer höher?',
            a: 'Nein, nur lauter. Lauter ist nicht höher.' }
        ],
        herleitung: [
          { ul: [
            '==Quelle bewegt sich auf mich zu:== Sie läuft ihren Wellenbergen hinterher. Der Abstand der Berge schrumpft auf $λ\' = \\frac{c − v}{f}$, also $f\' = \\frac{c}{λ\'} = f·\\frac{c}{c − v}$.',
            '==Ich bewege mich auf die Quelle zu:== Ich treffe die Wellenberge mit $c + v$, also $f\' = \\frac{c + v}{λ} = f·\\frac{c + v}{c}$.',
            { t: '==Licht, Quelle entfernt sich (Bonus):==', sub: [
              'Die Quelle sendet für mich nur alle $γ·T$ einen Wellenberg (Zeitdilatation) und entfernt sich dazwischen um $v·γ·T$.',
              'Damit ist $λ\' = (c + v)·γ·T = λ·(1 + v/c)·γ = λ·\\sqrt{\\frac{1 + v/c}{1 − v/c}}$.'] },
            'Auflösen nach $v$: $v ≈ z·c$ (für $v ≪ c$).'] }
        ],
        fallen: [
          'In die Schallformel die Lichtgeschwindigkeit einsetzen.',
          'Licht mit der Schallformel rechnen.',
          'Die falsche Variante wählen. Prüfe: Annäherung muss eine höhere Frequenz ergeben.'
        ] },

      { w: 'w6', title: 'Optische Verzerrung',
        kern: [
          'Sehen heißt: Licht, das ==gleichzeitig ankommt==, aber zu verschiedenen Zeiten losgeschickt wurde. „Alles, was man sieht, ist Vergangenheit.“',
          '==Hyperbolischer Stab:== Ein gerader Stab, quer zu seiner Flugrichtung, der direkt auf einen zufliegt, wird gekrümmt gesehen. Licht von den Enden ist früher gestartet, als der Stab noch weiter weg war. Gemessen ist der Stab gerade.',
          '==Scheinbare Überlichtgeschwindigkeit:== Fliegt ein Objekt direkt auf uns zu, scheint es mit $v_{schein} = \\frac{v}{1 − v/c}$ unterwegs. Bei $0{,}8\\,c$ sind das scheinbar $4\\,c$. Es ist ein reiner Laufzeiteffekt.',
          'Längenkontraktion ist eine Messung. Das Aussehen ist ein zusätzlicher Effekt.',
          'Bonus: Eine bewegte Kugel wirkt trotz Kontraktion rund (Terrell). Aus einem Raumschiff, das schnell durch ein Sternenfeld fliegt, drängen sich die Sterne nach vorne (Aberration).'
        ],
        warum: [
          { q: 'Warum sehen wir die Längenkontraktion nicht direkt?',
            a: 'Das Bild setzt sich aus Licht verschiedener Aussendezeitpunkte zusammen.' },
          { q: 'Warum ist die scheinbare Überlichtgeschwindigkeit kein Widerspruch?', a: [
            'Ein Objekt fliegt 1 Lj mit $0{,}8\\,c$ und braucht dafür 1,25 Jahre.',
            'Das Licht vom Start ist schon 1 Jahr unterwegs, bevor wir den Start sehen.',
            'Wir sehen die ganze Strecke also in 0,25 Jahren, das wirkt wie $4\\,c$.',
            'Nichts ist wirklich schneller als Licht.'] }
        ],
        herleitung: [
          { ol: [
            'Die Strecke $s$ dauert $s/v$.',
            'Den Start sehen wir nach $s/c$.',
            'Gesehene Dauer: $s/v − s/c$.',
            'Daraus folgt $v_{schein} = \\frac{s}{s/v − s/c} = \\frac{v}{1 − v/c}$.'] }
        ],
        fallen: [
          '„Wir sehen die Längenkontraktion.“',
          '„Was ich sehe, passiert jetzt.“',
          '„Scheinbare Überlichtgeschwindigkeit widerlegt die Relativitätstheorie.“'
        ] },

      { w: 'w7', title: 'Wien, HRD, Sternleben',
        kern: [
          '==Wien:== $λ_{max}·T = 2{,}9·10^{−3}\\,\\text{m·K}$. Heißer bedeutet: Das Maximum liegt bei kürzerer Wellenlänge, der Stern ist bläulicher. Die Sonne hat etwa 5800 K, ihr Maximum liegt bei etwa 500 nm.',
          { t: '==HRD:==', sub: [
            'Die Temperatur nimmt nach rechts ==ab== (O B A F G K M).',
            'Die Leuchtkraft steht logarithmisch auf der y-Achse.',
            'Die Hauptreihe ist die Phase der Wasserstofffusion.',
            'Riesen stehen oben rechts, Weiße Zwerge unten links.'] },
          { t: '==Sternleben:==', sub: [
            'Gaswolke → Protostern → Hauptreihe.',
            'Sonnenähnliche Sterne: Roter Riese → planetarischer Nebel → Weißer Zwerg.',
            'Massereiche Sterne: Überriese → Supernova → Neutronenstern oder Schwarzes Loch.'] },
          'Massereichere Sterne leben ==kürzer==.'
        ],
        warum: [
          { q: 'Warum sind Riesen hell, obwohl sie kühl sind?', a: 'Sie haben eine riesige Oberfläche.' },
          { q: 'Warum sind Weiße Zwerge lichtschwach, obwohl sie heiß sind?', a: 'Sie sind winzig.' },
          { q: 'Warum lebt ein massereicher Stern kürzer?',
            a: 'Seine Leuchtkraft steigt viel stärker als seine Masse. Er verbraucht seinen Brennstoff deshalb weit schneller.' },
          { q: 'Wird die Sonne eine Supernova?', a: 'Nein, dafür ist sie zu leicht. Sie endet als Weißer Zwerg.' }
        ],
        herleitung: [
          { ul: [
            '$λ_{max} = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{T}$ und $T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{λ_{max}}$.',
            'Einheiten: nm in m umrechnen ($·10^{−9}$), °C in K ($+273$).'] }
        ],
        fallen: [
          '„Rote Sterne sind heißer.“',
          'Die Temperaturachse des HRD verkehrt herum lesen.',
          '„Größere Masse heißt längeres Leben.“',
          'Mit °C statt K rechnen.'
        ] },

      { w: 'w8', title: 'Bezugssysteme, Scheinkräfte, Coriolis',
        kern: [
          'Bewegung ist nur relativ zu einem Bezugssystem beschreibbar. Ein ==Inertialsystem== ist unbeschleunigt, dort gilt Newtons erstes Gesetz.',
          'In beschleunigten bzw. rotierenden Systemen braucht man ==Scheinkräfte==, um Bewegungen zu erklären. Sie haben keine Wechselwirkung als Ursache.',
          '==Zentripetalkraft:== real, im Inertialsystem, zeigt zur Mitte. ==Zentrifugalkraft:== Scheinkraft im mitrotierenden System, zeigt nach außen.',
          '==Corioliskraft:== Bewegte Körper werden im rotierenden System abgelenkt, auf der Nordhalbkugel nach rechts. Folge: Tiefdruckgebiete drehen dort gegen den Uhrzeigersinn.',
          '==Foucault-Pendel:== Seine Schwingungsebene dreht sich relativ zur Erde. Das beweist die Erdrotation.'
        ],
        warum: [
          { q: 'Warum „fliegt“ die Kugel von der Drehscheibe nach außen?', a: [
            'Im Inertialsystem fliegt sie nach dem Loslassen geradeaus tangential weiter, es wirkt keine Kraft mehr.',
            'Im mitrotierenden System sieht das wie ein Wegfliegen nach außen aus. Dafür braucht man Scheinkräfte: die Zentrifugalkraft nach außen und die Corioliskraft, die die Bahn gegen die Drehrichtung krümmt.'] },
          { q: 'Warum drehen Tiefs auf der Nordhalbkugel gegen den Uhrzeigersinn?',
            a: 'Die Luft strömt ins Tief und wird dabei nach rechts abgelenkt. So entsteht ein Wirbel gegen den Uhrzeigersinn.' },
          { q: 'Dreht der Badewannenstrudel wegen Coriolis?', a: 'Nein, der Effekt ist dafür viel zu schwach.' }
        ],
        herleitung: [
          { ul: [
            '$ω = \\frac{2π}{T}$, $v = ω·r$.',
            '$F = \\frac{m·v^2}{r} = m·ω^2·r$, weil $v = ω·r$ eingesetzt wird.',
            '$F = 2·m·v·ω$ (Schulform, gilt für $v ⟂ ω$).',
            '$u\' = u − v$ (Galilei).'] }
        ],
        fallen: [
          'Zentrifugalkraft im Inertialsystem einzeichnen.',
          'Die Ablenkrichtung auf Nord- und Südhalbkugel verwechseln.',
          'Die Coriolisformel blind anwenden.'
        ] },

      { w: 'w9', title: 'Weltbilder und Kepler',
        kern: [
          { t: '==Die Erde ist eine Kugel:==', sub: [
            'Der Erdschatten bei der Mondfinsternis ist rund.',
            'Schiffe verschwinden mit dem Rumpf zuerst hinter dem Horizont.',
            'Die Höhe des Polarsterns ändert sich mit der geografischen Breite.'] },
          '==Eratosthenes:== Der Schattenwinkel von 7,2° ist 1/50 des Vollkreises. Damit ist $U = 50·s$, mit $s ≈ 5000$ Stadien bzw. rund 800 km. Ergebnis: $U ≈ 40\\,000$ km. Die genaue Länge eines Stadions ist unsicher.',
          '==Geozentrisch:== Aristoteles, Ptolemäus. Epizyklen erklären die Schleifenbahnen der Planeten.',
          '==Heliozentrisch:== Aristarch, Kopernikus (noch mit Kreisbahnen). Galilei: Jupitermonde, Venusphasen. Tycho Brahe liefert genaue Messdaten, aus denen Kepler die Ellipsen findet.',
          { t: '==Kepler:==', ol: true, sub: [
            'Ellipsenbahn, die Sonne steht in einem Brennpunkt.',
            'Gleiche Flächen in gleichen Zeiten.',
            '$T^2/a^3$ ist gleich für alle Planeten um dieselbe Sonne.'] }
        ],
        warum: [
          { q: 'Warum machen Planeten wie Mars Schleifen am Himmel?',
            a: 'Die Erde überholt den Mars auf der Innenbahn. Er scheint dann rückwärts zu laufen. Im geozentrischen Modell brauchte man dafür Epizyklen.' },
          { q: 'Warum ist ein Planet in Sonnennähe schneller?',
            a: 'Nach Kepler 2 überstreicht der Fahrstrahl in gleicher Zeit gleiche Flächen. Ist der Fahrstrahl kürzer, muss der Bogen länger sein.' },
          { q: 'Warum wurde das heliozentrische Weltbild so lange abgelehnt?',
            a: 'Man sah keine Fixsternparallaxe. Die Sterne sind dafür zu weit weg, nachgewiesen wurde sie erst 1838 (Bonus).' }
        ],
        herleitung: [
          { ul: [
            'Kepler 3 zum Rechnen: $\\frac{T_1^2}{T_2^2} = \\frac{a_1^3}{a_2^3}$. Daraus folgt $a_2 = a_1·(T_2/T_1)^{2/3}$ und $T_2 = T_1·(a_2/a_1)^{3/2}$.',
            'Eratosthenes: $U/s = 360°/α$, also $U = \\frac{360°}{α}·s$.'] }
        ],
        fallen: [
          'Die Sonne in die Mitte der Ellipse setzen.',
          'Kepler 3 auf Körper mit verschiedenen Zentralkörpern anwenden.',
          '„Im Mittelalter hielt man die Erde für flach“ (Mythos).',
          '„Kopernikus hatte schon Ellipsen.“'
        ] }
    ],

    /* Formeln umstellen: f = Formel (wie im Formelheft), auf = nach jeder Größe aufgelöst, tipp = Einheiten-Tipp */
    tabelle: [
      { f: '$γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$', auf: ['$v = c·\\sqrt{1 − 1/γ^2}$'], tipp: '$γ = 2$ ⇒ $v ≈ 0{,}866\\,c$' },
      { f: '$Δt = γ·Δt_0$', auf: ['$Δt_0 = Δt/γ$', '$γ = Δt/Δt_0$'], tipp: 'Eigenzeit ist immer die kleinere' },
      { f: '$L = \\frac{L_0}{γ}$', auf: ['$L_0 = γ·L$', '$γ = L_0/L$'], tipp: 'Eigenlänge ist immer die größere' },
      { f: '$t_{Erde} = \\frac{s}{v}$', auf: ['$s = v·t$', '$v = s/t$'], tipp: 'Lj und Jahre: $v$ in Bruchteilen von $c$' },
      { f: '$τ = \\frac{t_{Erde}}{γ}$', auf: ['$t_{Erde} = γ·τ$'], tipp: '$τ$ ist die Bordzeit' },
      { f: '$f\' = f·\\frac{c}{c ∓ v}$', auf: ['$v = c·(1 − f/f\')$ (Annäherung)'], tipp: 'Schall: $c ≈ 343$ m/s' },
      { f: '$z = \\frac{Δλ}{λ} ≈ \\frac{v}{c}$', auf: ['$v ≈ z·c$'], tipp: 'nur für $v ≪ c$' },
      { f: '$λ_{max}·T = 2{,}9·10^{−3}\\,\\text{m·K}$', auf: ['$T = \\frac{2{,}9·10^{−3}}{λ_{max}}$'], tipp: '$λ$ in m, $T$ in K' },
      { f: '$F = m·ω^2·r$', auf: ['$ω = \\sqrt{\\frac{F}{m·r}}$'], tipp: '$ω = \\frac{2π}{T}$' },
      { f: '$\\frac{T_1^2}{T_2^2} = \\frac{a_1^3}{a_2^3}$', auf: ['$a_2 = a_1·(T_2/T_1)^{2/3}$'], tipp: 'gleiche Einheiten auf beiden Seiten' },
      { f: '$U = \\frac{360°}{α}·s$', auf: ['$s = \\frac{U·α}{360°}$'], tipp: '$α$ in Grad' },
      { f: '$v_{schein} = \\frac{v}{1 − v/c}$', auf: ['$v = \\frac{v_{schein}}{1 + v_{schein}/c}$'], tipp: 'nur bei direkter Annäherung' }
    ]
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
