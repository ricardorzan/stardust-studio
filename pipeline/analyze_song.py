#!/usr/bin/env python3
"""
analyze_song.py — detect exact timestamps in a full song using Gemini multimodal audio.

Outputs a JSON cue file (start/end seconds) for:
  - drums_please_fab: spoken cue + immediate drum entry (~3.0-3.5s)
  - intro_drums_hook: clean recognizable drum/synth groove near the start (~3.0s)
  - gone_now_old_times: vocal hook reference
  - instrumental_bed: ~60s mellow rhythmic/atmospheric stretch for ducked background

Usage:
  python tools/analyze_song.py --audio media/projects/vox-2-ode-to-the-mets/song.mp3 \
      --out vox-shorts/vox-2-ode-to-the-mets/song-cues.json
"""
import argparse
import base64
import json
import os
import re
import subprocess
import sys
import tempfile
import time

from _paths import CONTENT_ROOT, load_env, resolve_path

ROOT = CONTENT_ROOT
FALLBACK_MODELS = ["gemini-3.5-flash-lite", "gemini-4-carbon", "gemini-4-hydrogen"]


def probe_duration(path):
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", path],
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, check=True,
    )
    return float(r.stdout.strip())


def prepare_audio_b64(audio_path):
    """Compress large audio to mono 64k MP3 in temp dir for fast upload with 1:1 timing."""
    size_mb = os.path.getsize(audio_path) / (1024 * 1024)
    if size_mb <= 6.0 and audio_path.lower().endswith(".mp3"):
        with open(audio_path, "rb") as f:
            return base64.b64encode(f.read()).decode("ascii")
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tf:
        tmp_path = tf.name
    try:
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", audio_path,
             "-ac", "1", "-b:a", "48k", "-ar", "24000", tmp_path],
            check=True,
        )
        with open(tmp_path, "rb") as f:
            return base64.b64encode(f.read()).decode("ascii")
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


def extract_json(text):
    text = text.strip()
    m = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
    if m:
        text = m.group(1).strip()
    return json.loads(text)


def parse_ts(val):
    if isinstance(val, (int, float)):
        return float(val)
    s = str(val).strip()
    if ":" in s:
        parts = s.split(":")
        if len(parts) == 2:
            return int(parts[0]) * 60 + float(parts[1])
        if len(parts) == 3:
            return int(parts[0]) * 3600 + int(parts[1]) * 60 + float(parts[2])
    return float(s)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--audio", required=True, help="Path to full song MP3/WAV")
    ap.add_argument("--out", required=True, help="Output JSON cue file")
    ap.add_argument("--model", default=FALLBACK_MODELS[0])
    args = ap.parse_args()

    audio_path = resolve_path(args.audio)
    out_path = resolve_path(args.out)
    if not os.path.exists(audio_path):
        sys.exit(f"Audio not found: {audio_path}")

    key = load_env().get("GEMINI_API_KEY", "").strip()
    if not key:
        sys.exit("GEMINI_API_KEY not set in .env")

    duration = probe_duration(audio_path)
    print(f"Preparing {os.path.relpath(audio_path, ROOT)} ({duration:.2f}s)...", flush=True)
    b64_audio = prepare_audio_b64(audio_path)
    print(f"Payload ready ({len(b64_audio) // 1024} KB b64).", flush=True)

    from google import genai
    from google.genai import types

    client = genai.Client(api_key=key, http_options=types.HttpOptions(timeout=60_000))

    prompt = (
        f"Listen carefully to this full song (total duration: {int(duration // 60)}:{duration % 60:04.1f}, "
        f"i.e., {duration:.1f} seconds). "
        "Identify exact timestamps in MM:SS.s format (e.g. '00:01.2', '04:18.5') and return ONLY valid JSON "
        "(no markdown fences, no commentary) with this exact schema:\n"
        "{\n"
        '  "drums_please_fab": {"start": "MM:SS.s", "end": "MM:SS.s", "note": str},\n'
        '  "intro_drums_hook": {"start": "MM:SS.s", "end": "MM:SS.s", "note": str},\n'
        '  "gone_now_old_times": {"start": "MM:SS.s", "end": "MM:SS.s", "note": str},\n'
        '  "instrumental_bed": {"start": "MM:SS.s", "end": "MM:SS.s", "note": str}\n'
        "}\n"
        "Rules:\n"
        "1. drums_please_fab: exact moment when Julian Casablancas says 'Drums please, Fab' through "
        "the first ~1.5s of the drum beat that immediately follows (span ~3.0 to 3.5 seconds).\n"
        "2. intro_drums_hook: a clean, recognizable ~3.0-second drum and synth groove section near the "
        "start of the song (right after 'Drums please, Fab').\n"
        "3. gone_now_old_times: exact ~4s window in the outro where 'Gone now are the old times' is sung.\n"
        "4. instrumental_bed: a continuous ~65-second mellow rhythmic/atmospheric stretch of the song "
        "well suited to duck cleanly under narration.\n"
        "All timestamps must be strictly within the actual audio."
    )

    models_to_try = [args.model] + [m for m in FALLBACK_MODELS if m != args.model]
    last_err = None
    raw_text = None
    used_model = None

    for m in models_to_try:
        for attempt in range(2):
            try:
                print(f"  calling {m} (attempt {attempt + 1})...")
                interaction = client.interactions.create(
                    model=m,
                    input=[
                        {"type": "text", "text": prompt},
                        {"type": "audio", "data": b64_audio, "mime_type": "audio/mp3"},
                    ],
                )
                raw_text = interaction.output_text
                used_model = m
                break
            except Exception as e:
                last_err = e
                print(f"    {m} failed: {type(e).__name__}: {str(e)[:180]}")
                time.sleep(2)
        if raw_text:
            break

    if not raw_text:
        sys.exit(f"All Gemini models failed. Last error: {last_err}")

    cues = extract_json(raw_text)
    required = ["drums_please_fab", "intro_drums_hook", "gone_now_old_times", "instrumental_bed"]
    for k in required:
        if k not in cues:
            sys.exit(f"Missing key in Gemini output: {k}\nRaw: {raw_text}")
        s = parse_ts(cues[k]["start"])
        e = parse_ts(cues[k]["end"])
        if not (0.0 <= s < e <= duration):
            sys.exit(f"Invalid timestamps for {k}: {s}..{e} (duration {duration:.2f})\nRaw: {raw_text}")
        cues[k]["start"] = round(s, 2)
        cues[k]["end"] = round(e, 2)

    payload = {
        "audio": os.path.relpath(audio_path, ROOT).replace("\\", "/"),
        "duration_s": round(duration, 2),
        "model": used_model,
        "cues": cues,
    }
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)
    print(f"wrote -> {os.path.relpath(out_path, ROOT)}")
    print(json.dumps(cues, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
