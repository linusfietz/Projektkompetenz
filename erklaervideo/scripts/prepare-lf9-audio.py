#!/usr/bin/env python3
"""Prepare the nine original LF9 01–03 recordings without inserting pauses."""
import argparse
from array import array
import json
import math
from pathlib import Path
import re
import subprocess
import sys
import shutil
import tempfile
import unicodedata
import wave

ROOT = Path(__file__).resolve().parents[1]
SAMPLE_RATE = 48_000
FPS = 30
SAMPLES_PER_FRAME = SAMPLE_RATE // FPS
# Dual-mono stereo raises integrated loudness by about 3 dB.
TARGET_LUFS = -19
MAX_TRUE_PEAK = -1.1
CLEAN_INTRO = "01.1_Erzaehler_clean.wav"


def ffmpeg(*args):
    return ["ffmpeg", "-hide_banner", "-nostdin", *map(str, args)]


def measure(path, filters):
    result = subprocess.run(
        ffmpeg("-i", path, "-af", f"{filters},loudnorm=print_format=json", "-f", "null", "-"),
        check=True, capture_output=True, text=True,
    )
    report = json.loads(re.search(r'\{\s*"input_i".*?\}', result.stderr, re.S)[0])
    gain = min(TARGET_LUFS - float(report["input_i"]), MAX_TRUE_PEAK - float(report["input_tp"]))
    if not math.isfinite(gain) or not math.isfinite(float(report["input_i"])):
        raise ValueError(f"{path.name}: keine messbare Sprache im gewählten Ausschnitt.")
    return round(gain, 2)


def decode(path, filters, gain):
    pcm = array("h")
    pcm.frombytes(subprocess.check_output(
        ffmpeg("-v", "error", "-xerror", "-i", path, "-af", f"{filters},volume={gain}dB",
               "-ac", "1", "-ar", SAMPLE_RATE, "-f", "s16le", "-"),
    ))
    if sys.byteorder == "big":
        pcm.byteswap()
    return pcm


def mouth_shapes(pcm):
    # Frame-aligned RMS over short subwindows avoids swallowing consonant onsets.
    window = SAMPLES_PER_FRAME // 2
    levels = []
    for frame_start in range(0, len(pcm), SAMPLES_PER_FRAME):
        windows = (pcm[i:i + window] for i in range(
            frame_start, min(frame_start + SAMPLES_PER_FRAME, len(pcm)), window,
        ))
        rms = max(math.sqrt(sum(sample * sample for sample in chunk) / len(chunk)) for chunk in windows)
        levels.append(20 * math.log10(max(1, rms) / 32768))

    voiced_reference = sorted(levels)[int(len(levels) * 0.75)]
    noise_gate = max(-42, voiced_reference - 23)
    return "".join(
        "0" if level < noise_gate else
        "1" if level < voiced_reference - 9 else
        "2" if level < voiced_reference + 1 else "3"
        for level in levels
    )


def wave_file(path, pcm, stereo=False):
    if stereo:
        interleaved = array("h", [0]) * (len(pcm) * 2)
        interleaved[::2] = pcm
        interleaved[1::2] = pcm
        pcm = interleaved
    if sys.byteorder == "big":
        pcm = pcm[:]
        pcm.byteswap()
    with wave.open(str(path), "wb") as target:
        target.setparams((2 if stereo else 1, 2, SAMPLE_RATE, 0, "NONE", "not compressed"))
        target.writeframes(pcm.tobytes())


def processing_filters(path, cut, limit_peaks):
    filters = []
    if cut is not None:
        start, end = cut
        if not (math.isfinite(start) and math.isfinite(end) and 0 <= start < end):
            raise ValueError(f"{path.name}: ungültiger Schnitt.")
        filters.extend([f"atrim=start={start}:end={end}", "asetpts=PTS-STARTPTS"])
    filters.append("aformat=channel_layouts=mono")
    if path.name != CLEAN_INTRO:
        filters.extend(["highpass=f=75", "afftdn=nr=6:nf=-44"])
    if limit_peaks:
        # Preserve timing while reducing peaks that would otherwise restrict gain.
        filters.append("alimiter=limit=0.32:attack=3:release=60:level=false:latency=true")
    return ",".join(filters)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("originals", type=Path)
    parser.add_argument("--studio-cue", type=float, required=True,
                        help="Sekunden ab Beginn der geschnittenen Aufnahme 02.1 Manuela")
    parser.add_argument("--cuts", type=Path,
                        help="Optionale JSON-Schnitte je Szenen-ID als [Startsekunden, Endsekunden]")
    args = parser.parse_args()
    recordings = json.loads((ROOT / "src/LF9/recordings.json").read_text())
    cuts = json.loads(args.cuts.read_text()) if args.cuts else {}
    if not isinstance(cuts, dict) or set(cuts) - {entry["id"] for entry in recordings}:
        parser.error("Die Schnittliste muss ausschließlich IDs aus recordings.json enthalten.")
    if not args.originals.is_dir():
        parser.error(f"Ordner mit den Originalaufnahmen fehlt: {args.originals}")
    originals = {}
    for path in sorted(args.originals.iterdir()):
        if path.is_file():
            name = unicodedata.normalize("NFC", path.name)
            if name in originals:
                parser.error(f"Mehrdeutiger Dateiname: {name}")
            originals[name] = path

    names = [entry["file"] for entry in recordings]
    if CLEAN_INTRO in originals:
        names[0] = CLEAN_INTRO
    missing = [name for name in names if name not in originals]
    if missing:
        parser.error("Fehlende Aufnahme(n): " + ", ".join(missing))

    tracks = []
    metadata = []
    start = 0
    for entry, name in zip(recordings, names):
        identity = entry["id"]
        path = originals[name]
        filters = processing_filters(path, cuts.get(identity), entry.get("limitPeaks", False))
        gain = measure(path, filters)
        pcm = decode(path, filters, gain)
        if len(pcm) < SAMPLES_PER_FRAME:
            parser.error(f"{path.name}: Aufnahme zu kurz.")
        end = start + len(pcm)
        metadata.append({
            "id": identity, "samples": len(pcm), "source": name,
            "mouth": mouth_shapes(pcm) if entry["speaker"] != "Erzähler" else "",
            "startSample": start, "endSample": end,
            "startFrame": math.ceil(start / SAMPLES_PER_FRAME),
            "endFrame": math.ceil(end / SAMPLES_PER_FRAME),
        })
        print(f"{identity}  {start / SAMPLE_RATE:8.3f}–{end / SAMPLE_RATE:8.3f} s  {gain:+6.2f} dB  {name}")
        start = end
        tracks.append(pcm)
    if not 0 <= args.studio_cue < len(tracks[2]) / SAMPLE_RATE:
        parser.error("Die Studio-Marke muss innerhalb der geschnittenen Aufnahme 02.1 Manuela liegen.")

    output = ROOT / "public/lf9-audio/01-03"
    exports = ROOT / "out"
    output.mkdir(parents=True, exist_ok=True)
    exports.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=exports) as staging:
        work = Path(staging)
        for entry, pcm in zip(recordings, tracks):
            wave_file(work / f'{entry["id"]}.wav', pcm, stereo=True)
        for first, last in [(0, 2), (2, 7), (7, 9), (0, 7), (0, 9)]:
            combined = array("h")
            for pcm in tracks[first:last]:
                combined.extend(pcm)
            first_id = recordings[first]["id"]
            last_id = recordings[last - 1]["id"]
            wave_file(work / f"{first_id}-{last_id}.wav", combined, stereo=True)
        timing = {
            "tracks": metadata,
            "studioCueSeconds": args.studio_cue,
            "sampleRate": SAMPLE_RATE,
            "fps": FPS,
        }
        (work / "timing.json").write_text(json.dumps(timing, ensure_ascii=False, indent=2), encoding="utf-8")
        shutil.copyfile(work / "01-10.wav", exports / "LF9_01_03_Tonspur.wav")
        # Publish timing last so the importer never announces an incomplete new asset set.
        for path in sorted(work.glob("*.wav")):
            path.replace(output / path.name)
        (work / "timing.json").replace(output / "timing.json")
    print(f"Tonspur: {exports / 'LF9_01_03_Tonspur.wav'}")


if __name__ == "__main__":
    main()
