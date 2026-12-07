#!/usr/bin/env python3
"""Prepare LF9 01–02 from the eight original MP3s in a local directory."""
import argparse
from array import array
import json
import math
from pathlib import Path
import re
import subprocess
import sys
import wave

ROOT = Path(__file__).resolve().parents[1]
SAMPLE_RATE = 48_000
FPS = 30
SAMPLES_PER_FRAME = SAMPLE_RATE // FPS
TARGET_LUFS = -20
MAX_TRUE_PEAK = -2


def ffmpeg(*args):
    return ["ffmpeg", "-hide_banner", "-nostdin", *map(str, args)]


def measure(path):
    result = subprocess.run(
        ffmpeg("-i", path, "-af", "loudnorm=print_format=json", "-f", "null", "-"),
        check=True, capture_output=True, text=True,
    )
    report = json.loads(re.search(r'\{\s*"input_i".*?\}', result.stderr, re.S)[0])
    gain = min(TARGET_LUFS - float(report["input_i"]), MAX_TRUE_PEAK - float(report["input_tp"]))
    return round(gain, 2)


def decode(path, gain):
    pcm = array("h")
    pcm.frombytes(subprocess.check_output(
        ffmpeg("-v", "error", "-xerror", "-i", path, "-af", f"volume={gain}dB",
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


def wave_file(path, pcm):
    if sys.byteorder == "big":
        pcm = pcm[:]
        pcm.byteswap()
    with wave.open(str(path), "wb") as target:
        target.setparams((1, 2, SAMPLE_RATE, 0, "NONE", "not compressed"))
        target.writeframes(pcm.tobytes())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("originals", type=Path)
    parser.add_argument("--mix", type=Path, default=ROOT / "out" / "LF9_01_02_Tonspur.wav")
    args = parser.parse_args()
    recordings = json.loads((ROOT / "src/LF9/recordings.json").read_text())
    output = ROOT / "public/lf9-private"
    missing = [entry["file"] for entry in recordings if not (args.originals / entry["file"]).is_file()]
    if missing:
        parser.error("Fehlende Aufnahme(n): " + ", ".join(missing))

    tracks = []
    for entry in recordings:
        path = args.originals / entry["file"]
        gain = measure(path)
        pcm = decode(path, gain)
        if len(pcm) != entry["samples"]:
            parser.error(f"{path.name}: {len(pcm)} Samples statt {entry['samples']}. Aufnahme und Zeitplan abgleichen.")
        tracks.append((entry, pcm))
        print(f'{entry["id"]}  {len(pcm) / SAMPLE_RATE:7.3f} s  {gain:+6.2f} dB  {path.name}')

    output.mkdir(parents=True, exist_ok=True)
    args.mix.parent.mkdir(parents=True, exist_ok=True)
    combined = array("h")
    shapes = {}
    for entry, pcm in tracks:
        identity = entry["id"]
        wave_file(output / f"{identity}.wav", pcm)
        if entry["speaker"] != "Erzähler":
            shapes[identity] = mouth_shapes(pcm)
        frames = math.ceil(len(pcm) / SAMPLES_PER_FRAME) + entry["pause"]
        combined.extend(pcm)
        combined.extend(array("h", [0]) * (frames * SAMPLES_PER_FRAME - len(pcm)))
    wave_file(args.mix, combined)
    (output / "mouth.json").write_text(json.dumps(shapes), encoding="utf-8")
    print(f"{args.mix}  ({len(combined) / SAMPLE_RATE:.3f} s)")


if __name__ == "__main__":
    main()
