# Heinrich KG · Produktion 01–03

Die Gesamtkomposition beginnt in der Buchhaltung und endet nach den Maßnahmen und liquiden Reserven. Der kurze Antwortsatz aus Szene 01.3 ist gestrichen. Auf Timmys Frage folgt direkt die Aufnahme mit Manuelas Definition. Sie beginnt im Büro. Auf dem Einsatz von „Liquidität bedeutet Zahlungsfähigkeit“ beginnt die Überblendung ins Lernstudio. Die Tonspur läuft dabei durch.

## Remotion Studio nach dem Pull

Starte Remotion Studio im Projektordner `erklaervideo`. Nach einem frischen Checkout brauchst du einmalig `npm ci`. Wähle im Studio `LF9-01-03-Gesamt`. Der Ton und das Timing werden direkt aus dem Checkout geladen.

```bash
npm run dev -- --host=0.0.0.0 --port=3000
```

Die neun Originale liegen in [lf9-originals](lf9-originals) und werden in dieser Reihenfolge verwendet.

| Nr. | Aufnahme |
|---:|---|
| 1 | `01.1 Erzähler.m4a` oder `01.1_Erzaehler_clean.wav` |
| 2 | `01.1 Timmy.mp3` |
| 3 | `02.1 Manuela.m4a` |
| 4 | `02.1 Timmy.mp3` |
| 5 | `02.2 Manuela.m4a` |
| 6 | `02.1 Erzähler.m4a` |
| 7 | `2.2 Timmy.mp3` |
| 8 | `03.1 Manuela.m4a` |
| 9 | `03.1 Erzähler.m4a` |

## Audiodateien und Timing

[public/lf9-audio/01-03](public/lf9-audio/01-03) enthält die bereinigten Einzelspuren und alle Abschnittsmischungen in Stereo bei 48 kHz. Die [Timing-Datei](public/lf9-audio/01-03/timing.json) enthält Sample- und Framegrenzen, Mundformen und die Marke für den Übergang ins Lernstudio. Die Endgrenzen sind exklusiv. [cuts.json](lf9-originals/cuts.json) hält den Schnitt der Originalaufnahmen fest. Die Zuordnung von Aufnahmen zu Szenen steht in [recordings.json](src/LF9/recordings.json).

Bei einer Änderung am Ton lassen sich die Dateien mit FFmpeg neu erzeugen. Die Angabe für `--studio-cue` ist in Sekunden ab Beginn der geschnittenen Aufnahme `02.1 Manuela.m4a`.

```bash
python3 scripts/prepare-lf9-audio.py lf9-originals --studio-cue 0.09 --cuts lf9-originals/cuts.json
```

## Veröffentlichen und herunterladen

Für das geprüfte Gesamtvideo ist der GitHub-Release-Tag `lf9-01-03` vorgesehen. Der [MP4-Download](https://github.com/linusfietz/Projektkompetenz/releases/download/lf9-01-03/LF9_01_03_Gesamt.mp4) wird mit der Veröffentlichung des Assets verfügbar. Für Änderungen am Video rendere die aktualisierte Komposition `LF9-01-03-Gesamt` und lade das MP4 als Asset eines GitHub Releases hoch. Der lokale Exportordner `out/` bleibt in `.gitignore`.

Für weitere Kapitel werden Originalaufnahmen, bereinigte Audiodateien und Timing gemeinsam mit den Kompositionen versioniert. Die Studio-Dateien gehören in einen Abschnittsordner unter `public/lf9-audio/`. Die MP4-Exporte gehören als Assets in GitHub Releases.

## Produktionsstand

Die visuellen Szenen orientieren sich am bereitgestellten Produktionsauftrag und nutzen die Figuren und Kulissen des bestehenden Produktionsbranches. Die Rechnung ergibt 144.500 € im Januar und −42.200 € im Februar. Die Beispiele in Kapitel 03 zeigen Handlungsmöglichkeiten, ohne einen geschlossenen Fehlbetrag zu behaupten.

Für diesen Schnitt wurden die neun Originalaufnahmen importiert und mit dem Word-Skript abgeglichen. Die lokale Spracherkennung bestätigt „Liquidität bedeutet Zahlungsfähigkeit“ als ersten Satz in Aufnahme 04. Die Überblendung beginnt 90 ms nach dem geschnittenen Aufnahmebeginn. Die Marke basiert auf dem gemessenen Sprachsignal. Die übrigen Einblendungen sind anhand des Drehbuchs gesetzt und an die Aufnahmedauern angepasst. Eine vollständige manuelle Hör- und Synchronkontrolle steht aus.

Die zusammenhängende WAV-Tonspur misst rund −16 LUFS integriert bei −1,10 dBTP.

### Offener Abgleich der Januarzahl

Zwei lokale Spracherkennungsmodelle transkribieren den Januar-Endbestand in `02.1 Erzähler.m4a` als 544.500 €. Laut Sprecher-Skript und Rechnung sind es 144.500 € (530.000 € + 5.437.500 € − 5.823.000 €). Die Tabelle verwendet den fachlich korrekten Wert. Der Originalton bleibt erhalten. Bitte die Stelle vor der Abgabe abhören und bei Bedarf den Erzählerclip ersetzen.
