> Historischer Produktionsstand. Für den aktuellen Schnitt und Audioimport gilt [Produktion 01–03](LF9_PRODUKTION_01_03.md).

# LF9 Produktion 01–02

Remotion-Produktion der Einleitung und des Liquiditätsplans der Heinrich KG. Alle drei Ausgaben und die separat renderbaren Einzelszenen arbeiten mit 1920 × 1080 Pixeln und 30 Bildern pro Sekunde.

## Originalaufnahmen vorbereiten

Die acht Original-MP3s anhand der Dateinamen im Zeitplan in den lokalen, ignorierten Ordner `lf9-originals/` kopieren. Die Produktion setzt Node.js 24, npm, Python 3, FFmpeg und für die folgenden Renderbefehle Chromium unter `/usr/bin/chromium` voraus. Bei einer anderen lokalen Chromium-Installation den Pfad im Renderbefehl anpassen.

```bash
cd erklaervideo
npm ci
python3 scripts/prepare-lf9-audio.py lf9-originals
npm run dev
```

Das Skript prüft die tatsächliche Samplezahl, gleicht Pegel mit konstanter Verstärkung bei maximal −2 dBTP an und schreibt die lokalen Stimmspuren samt Mundformen nach `public/lf9-private/`. Die zusammengeführte Audiospur liegt standardmäßig unter `out/LF9_01_02_Tonspur.wav`. Die Original-MP3s bleiben separat erhalten. Die kurzen Leerstellen der Aufnahmen wurden vollständig beibehalten. Es gibt keine Änderung an Tonhöhe oder Tempo und keine Musik oder zusätzlichen Stimmen.

Ein bereits vorbereitetes Paket mit `01.wav` bis `08.wav` und `mouth.json` kann direkt nach `public/lf9-private/` entpackt werden. Lade Studio anschließend neu. Ohne diese Dateien bietet Studio eine stumme Vorschau. Der Videoexport benötigt die vorbereiteten Tondateien.

## Zeitplan der Gesamtkomposition

Start und Ende der Audiospalten beziehen sich jeweils auf die ganze verwendete Aufnahme einschließlich ihrer natürlichen Pausen. Szenenenden sind exklusiv. Zwischen den Aufnahmen liegen je nach Szene neun bis vierzehn zusätzliche Frames. Nach Audio 08 bleibt die Schlussfrage weitere 38 Frames stehen.

| Szene | Sprecher | Aufnahme | Original (s) | Start Audio | Ende Audio | Ende Szene | Startframe | Szenenname |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | Erzähler | Sprecher_Einleitung01.mp3 | 14,028 | 00:00,000 | 00:14,028 | 00:14,333 | 0 | Timmy und Manuela werden vorgestellt |
| 02 | Timmy | Timmy_Einleitung01.mp3 | 7,811 | 00:14,333 | 00:22,144 | 00:22,467 | 430 | Timmy stellt seine Frage |
| 03 | Manuela | Manuelela_Einleitung01.mp3 | 2,847 | 00:22,467 | 00:25,314 | 00:25,800 | 674 | Manuela beginnt |
| 04 | Manuela | 02Liquiditätsplan.mp3 | 15,647 | 00:25,800 | 00:41,447 | 00:41,767 | 774 | Liquidität erklären |
| 05 | Timmy | 02LiquidiätsplanTimmy.mp3 | 5,956 | 00:41,767 | 00:47,723 | 00:48,033 | 1253 | Umsatz bedeutet nicht automatisch Geld |
| 06 | Manuela | Manuelea02Liqui02.mp3 | 13,479 | 00:48,033 | 01:01,513 | 01:01,867 | 1441 | Verkauf und Zahlungseingang |
| 07 | Erzähler | Erzähler02liquit.mp3 | 17,789 | 01:01,867 | 01:19,656 | 01:20,033 | 1856 | Liquiditätsplan der Heinrich KG |
| 08 | Timmy | LiquiditätsplanTimmy02.mp3 | 7,706 | 01:20,033 | 01:27,739 | 01:29,033 | 2401 | Finanzierungslücke |

Die Einleitung endet bei 00:25,800. Abschnitt 02 endet bei 01:29,033. Die Bewegung setzt an lokal ermittelten Wortmarken aus `src/LF9/timeline.ts` ein. Die vier Mundzustände folgen der Sprachenergie der vorbereiteten Tonspur, einschließlich geschlossener Mundform bei leisen Sprechpausen.

## Prüfen und rendern

Remotion erlaubt Bindestriche in Kompositions-IDs. Die MP4-Dateinamen verwenden Unterstriche.

```bash
npm run lint
npm run build -- --out-dir="$(mktemp -d)/bundle"
mkdir -p out
renderer=./node_modules/.bin/remotion
"$renderer" render LF9-01-Einleitung out/LF9_01_Einleitung.mp4 --browser-executable=/usr/bin/chromium
"$renderer" render LF9-02-Liquiditaet out/LF9_02_Liquiditaet.mp4 --browser-executable=/usr/bin/chromium
"$renderer" render LF9-01-02-Gesamt out/LF9_01_02_Gesamt.mp4 --browser-executable=/usr/bin/chromium
```

Die Kompositionen `LF9-Szene-01` bis `LF9-Szene-08` lassen sich mit demselben Befehl einzeln rendern. `src/LF9/liquidity-plan.ts` berechnet die Endbestände aus den drei Eingabepositionen und prüft beide Ergebnisse sowie den Übergang von Januar zu Februar.

`lf9-originals/`, `public/lf9-private/` und `out/` sind für private lokale Dateien vorgesehen. Der Remotion-Build kann die vorbereiteten Aufnahmen aus dem Public-Verzeichnis übernehmen. Build-Ausgaben daher ebenfalls privat halten.
