# Heinrich KG · Produktion 01–03

Die Gesamtkomposition beginnt in der Buchhaltung und endet nach den Maßnahmen und liquiden Reserven. Der kurze Antwortsatz aus Szene 01.3 ist gestrichen. Auf Timmys Frage folgt direkt die Aufnahme mit Manuelas Definition. Sie beginnt im Büro. Auf dem Einsatz von „Liquidität bedeutet Zahlungsfähigkeit“ beginnt die Überblendung ins Lernstudio. Die Tonspur läuft dabei durch.

## Originalaufnahmen lokal ablegen

Lege die Aufnahmen in `erklaervideo/lf9-originals/` ab. Verwende die Namen aus dieser Tabelle. Der Import akzeptiert die üblichen Unicode-Varianten von Umlauten.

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

Bei zwei Versionen des ersten Erzählerclips hat die bereinigte WAV-Datei Vorrang. FFmpeg filtert die übrigen Aufnahmen moderat und gleicht die Lautheit an. Die Originale bleiben erhalten. Nach dem Abhören können führende und abschließende Leerstellen über eine lokale JSON-Datei angegeben werden. `--cuts` akzeptiert je interner Szenen-ID das Paar aus Start- und Endzeit in Sekunden der Quelldatei. Die Zuordnung steht in [recordings.json](src/LF9/recordings.json).

Ermittle die Marke für „Liquidität bedeutet Zahlungsfähigkeit“ in Sekunden ab Beginn der **geschnittenen** Aufnahme `02.1 Manuela.m4a`. Liegt der Einsatz direkt am Anfang, ist die Marke `0`. Setze für `STUDIO_CUE` den abgehörten Wert ein.

```bash
python3 scripts/prepare-lf9-audio.py lf9-originals --studio-cue "$STUDIO_CUE"
npm run dev -- --host=0.0.0.0 --port=3000
```

Der Import schreibt Einzelaufnahmen und Abschnittsmischungen nach `public/lf9-private/`. Dort dokumentiert `timing.json` die exakten Samplegrenzen und die zugehörigen Bildgrenzen. Die Endgrenzen sind exklusiv. Der Ton wird bei 48 kHz samplegenau zusammengefügt. Bildgrenzen werden auf den nächsten Frame bei 30 fps gelegt. Die übrigen Einblendungen nutzen Drehbuchmarken, die sich mit der gemessenen Szenendauer skalieren. Ihre Wortgenauigkeit muss nach dem Import anhand der echten Aufnahmen geprüft werden.

## Export aus dem Projektordner

```bash
npx remotion render LF9-01-Einleitung out/LF9_01_Einleitung.mp4
npx remotion render LF9-02-Liquiditaet out/LF9_02_Liquiditaet.mp4
npx remotion render LF9-03-Finanzierungsluecken out/LF9_03_Finanzierungsluecken.mp4
npx remotion render LF9-01-03-Gesamt out/LF9_01_03_Gesamt.mp4
```

Die Renderbefehle setzen den erfolgreichen Audioimport voraus. Die zusammenhängende Stereo-Tonspur liegt danach auch unter `out/LF9_01_03_Tonspur.wav`. Alle drei lokalen Audio- und Ausgabeordner stehen in `.gitignore`.

## Produktionsstand

Die visuellen Szenen orientieren sich am bereitgestellten Produktionsauftrag und nutzen die Figuren und Kulissen des bestehenden Produktionsbranches. Die Rechnung ergibt 144.500 € im Januar und −42.200 € im Februar. Die Beispiele in Kapitel 03 zeigen Handlungsmöglichkeiten, ohne einen geschlossenen Fehlbetrag zu behaupten.

Für diesen Schnitt wurden die neun Originalaufnahmen importiert und mit dem Word-Skript abgeglichen. Die lokale Spracherkennung bestätigt „Liquidität bedeutet Zahlungsfähigkeit“ als ersten Satz in Aufnahme 04. Die Überblendung beginnt 90 ms nach dem geschnittenen Aufnahmebeginn. Die Marke basiert auf dem gemessenen Sprachsignal. Die übrigen Einblendungen sind anhand des Drehbuchs gesetzt und an die Aufnahmedauern angepasst. Eine vollständige manuelle Hör- und Synchronkontrolle steht aus.

Die zusammenhängende WAV-Tonspur misst rund −16 LUFS integriert bei −1,10 dBTP. Schnittliste, Samplegrenzen und die bereinigten WAV-Dateien bleiben mitsamt den vertonten Exporten im privaten Arbeitsbereich.

### Offener Abgleich der Januarzahl

Zwei lokale Spracherkennungsmodelle transkribieren den Januar-Endbestand in `02.1 Erzähler.m4a` als 544.500 €. Laut Sprecher-Skript und Rechnung sind es 144.500 € (530.000 € + 5.437.500 € − 5.823.000 €). Die Tabelle verwendet den fachlich korrekten Wert. Der Originalton bleibt erhalten. Bitte die Stelle vor der Abgabe abhören und bei Bedarf den Erzählerclip ersetzen.
