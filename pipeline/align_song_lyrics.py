#!/usr/bin/env python3
"""
align_song_lyrics.py — acoustic word-level lyric alignment and post-mix MP4 gate
via ElevenLabs Scribe (`scribe_v1`).

Usage (align mode — generate lyrics.gen.ts from real audio):
  python tools/align_song_lyrics.py \
      --song media/projects/vox-9-instant-crush/song.mp3 \
      --start 90.80 --end 95.70 --cue-key chorus_alone_again \
      --canonical-lines "And we will never be alone again|'Cause it doesn't happen every day" \
      --hl-words "alone,again,every,day" \
      --out-ts remotion/src/shots/vox-9/lyrics.gen.ts

Usage (inspect raw Scribe word indices before mapping):
  python tools/align_song_lyrics.py \
      --song media/projects/vox-10-sweater-weather/song.mp3 \
      --start 186.90 --end 191.70

Usage (post-mix MP4 verification gate):
  python tools/align_song_lyrics.py \
      --verify-mp4 vox-shorts/vox-9-instant-crush/output/vox-9-final.mp4 \
      --swell 40.95:45.85 \
      --lyrics-ts remotion/src/shots/vox-9/lyrics.gen.ts \
      --max-drift 0.12

Needs ELEVENLABS_API_KEY in .env and ffmpeg on PATH (or WinGet Gyan.FFmpeg).
"""
import argparse
import difflib
import glob
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.error
import urllib.request
import uuid

from _paths import CONTENT_ROOT, REPO_ROOT, load_env, resolve_path

ROOT = CONTENT_ROOT


def rp(p: str) -> str:
    return resolve_path(p)


def find_ffmpeg() -> str:
    on_path = shutil.which("ffmpeg")
    if on_path:
        return on_path
    patterns = [
        os.path.join(
            os.environ.get("LOCALAPPDATA", ""),
            "Microsoft", "WinGet", "Packages", "Gyan.FFmpeg*", "*", "bin", "ffmpeg.exe",
        ),
        os.path.join(REPO_ROOT, "node_modules", "@remotion", "compositor-*", "ffmpeg.exe"),
    ]
    for pat in patterns:
        matches = sorted(glob.glob(pat))
        if matches:
            return matches[0]
    sys.exit("ffmpeg not found on PATH or in WinGet/Remotion directories")


def slice_audio(src_path: str, start: float, end: float, out_mp3: str) -> None:
    """Sample-accurate extraction (-i first, then -ss/-t) so MP3 VBR frames never drift."""
    dur = max(0.1, end - start)
    ffmpeg_bin = find_ffmpeg()
    cmd = [
        ffmpeg_bin, "-y", "-v", "error",
        "-i", src_path,
        "-ss", f"{start:.3f}", "-t", f"{dur:.3f}",
        "-vn", "-ac", "1", "-b:a", "96k", out_mp3,
    ]
    r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    if r.returncode != 0:
        sys.exit(f"ffmpeg failed slicing {src_path}:\n{r.stdout}")


def call_scribe(audio_path: str, api_key: str, model_id: str = "scribe_v1") -> dict:
    boundary = "----Boundary" + uuid.uuid4().hex
    parts: list[bytes] = []
    for name, val in [
        ("model_id", model_id),
        ("timestamps_granularity", "word"),
        ("language_code", "en"),
    ]:
        parts.append(
            f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"\r\n\r\n{val}\r\n'.encode("utf-8")
        )
    with open(audio_path, "rb") as f:
        data = f.read()
    parts.append(
        f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="clip.mp3"\r\n'
        f'Content-Type: audio/mpeg\r\n\r\n'.encode("utf-8") + data + b"\r\n"
    )
    parts.append(f"--{boundary}--\r\n".encode("utf-8"))
    body = b"".join(parts)
    req = urllib.request.Request(
        "https://api.elevenlabs.io/v1/speech-to-text",
        data=body,
        headers={
            "xi-api-key": api_key,
            "Content-Type": f"multipart/form-data; boundary={boundary}",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=180) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8", errors="replace")
        sys.exit(f"ElevenLabs Scribe HTTP {e.code}: {err_body}")


def norm_tok(s: str) -> str:
    return re.sub(r"[^a-z0-9']", "", s.lower()).replace("'", "")


def apply_merges(words: list[dict], merge_spec: str) -> list[dict]:
    """Merge inclusive raw word index ranges like '11:12' or '0:0,5:6' into combined spans."""
    if not merge_spec:
        return words
    ranges: list[tuple[int, int]] = []
    for item in merge_spec.split(","):
        item = item.strip()
        if not item:
            continue
        a_s, b_s = item.split(":", 1)
        a, b = int(a_s), int(b_s)
        if not (0 <= a <= b < len(words)):
            sys.exit(f"Invalid --merge-pairs range {a}:{b} for {len(words)} detected words")
        ranges.append((a, b))

    ranges.sort()
    out: list[dict] = []
    idx = 0
    r_idx = 0
    while idx < len(words):
        if r_idx < len(ranges) and idx == ranges[r_idx][0]:
            a, b = ranges[r_idx]
            out.append({
                "text": " ".join(words[k]["text"] for k in range(a, b + 1)),
                "start": float(words[a]["start"]),
                "end": max(float(words[b]["end"]), float(words[a]["start"]) + 0.08),
            })
            idx = b + 1
            r_idx += 1
        else:
            out.append({
                "text": words[idx]["text"],
                "start": float(words[idx]["start"]),
                "end": max(float(words[idx]["end"]), float(words[idx]["start"]) + 0.08),
            })
            idx += 1
    return out


def parse_lyrics_ts(path: str) -> tuple[dict, list[dict]]:
    txt = open(path, encoding="utf-8").read()
    m_meta = re.search(r"export const SWELL2_META\s*=\s*(\{[\s\S]*?\})\s*as const", txt)
    m_words = re.search(r"export const SWELL2_WORDS\s*:\s*SongWord\[\]\s*=\s*(\[[\s\S]*?\]);", txt)
    if not m_meta or not m_words:
        sys.exit(f"Could not parse SWELL2_META / SWELL2_WORDS in {path}")
    meta = json.loads(m_meta.group(1))
    words = json.loads(m_words.group(1))
    return meta, words


def run_align(args, api_key: str) -> None:
    song_path = rp(args.song)
    if not os.path.exists(song_path):
        sys.exit(f"Song not found: {song_path}")
    if args.end <= args.start:
        sys.exit("--end must be greater than --start")

    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tf:
        tmp = tf.name
    try:
        slice_audio(song_path, args.start, args.end, tmp)
        res = call_scribe(tmp, api_key)
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)

    raw_words = [
        {"text": w["text"].strip(), "start": float(w["start"]), "end": max(float(w["end"]), float(w["start"]) + 0.08)}
        for w in res.get("words", [])
        if w.get("type") == "word" and w.get("text", "").strip()
    ]

    print(f"=== Scribe raw alignment ({os.path.relpath(song_path, ROOT)} [{args.start:.2f}..{args.end:.2f}s]) ===")
    print("Transcript:", res.get("text", ""))
    for i, w in enumerate(raw_words):
        print(f"  [{i:2d}] rel={w['start']:6.3f}..{w['end']:6.3f}s  song={args.start + w['start']:7.3f}..{args.start + w['end']:7.3f}s  {w['text']}")

    if not args.out_ts:
        return

    merged = apply_merges(raw_words, args.merge_pairs)
    hl_set = {norm_tok(x) for x in (args.hl_words or "").split(",") if norm_tok(x)}

    canonical_items: list[tuple[int, str]] = []
    if args.canonical_lines:
        for line_idx, line_str in enumerate(args.canonical_lines.split("|")):
            for tok in line_str.strip().split():
                if tok:
                    canonical_items.append((line_idx, tok))
        if len(canonical_items) != len(merged):
            sys.exit(
                f"Word count mismatch: canonical has {len(canonical_items)} words, "
                f"Scribe (after merges={args.merge_pairs!r}) has {len(merged)} words.\n"
                f"Use --merge-pairs or --skip-prefix / adjust window so mapping is 1-to-1."
            )
    else:
        for w in merged:
            canonical_items.append((0, w["text"]))

    dur = round(args.end - args.start, 3)
    out_words: list[dict] = []
    for (line_idx, text), span in zip(canonical_items, merged):
        rel_s = round(span["start"], 3)
        rel_e = round(min(dur, max(rel_s + 0.08, span["end"])), 3)
        if not (0.0 <= rel_s < rel_e <= dur + 0.05):
            sys.exit(f"Word '{text}' outside [0, {dur}]: {rel_s}..{rel_e}")
        entry: dict = {
            "text": text,
            "line": line_idx,
            "songStart": round(args.start + rel_s, 3),
            "songEnd": round(args.start + rel_e, 3),
            "relStart": rel_s,
            "relEnd": rel_e,
        }
        if norm_tok(text) in hl_set:
            entry["hl"] = True
        out_words.append(entry)

    meta = {
        "cueKey": args.cue_key,
        "songStart": round(args.start, 3),
        "songEnd": round(args.end, 3),
    }

    out_ts = rp(args.out_ts)
    os.makedirs(os.path.dirname(out_ts), exist_ok=True)
    ts_content = (
        "// AUTO-GENERATED by tools/align_song_lyrics.py (ElevenLabs Scribe) — do not edit.\n"
        "export type SongWord = {\n"
        "  text: string;\n"
        "  line: number;\n"
        "  songStart: number;\n"
        "  songEnd: number;\n"
        "  relStart: number;\n"
        "  relEnd: number;\n"
        "  hl?: boolean;\n"
        "};\n\n"
        f"export const SWELL2_META = {json.dumps(meta, ensure_ascii=False)} as const;\n\n"
        f"export const SWELL2_WORDS: SongWord[] = {json.dumps(out_words, indent=2, ensure_ascii=False)};\n"
    )
    with open(out_ts, "w", encoding="utf-8") as f:
        f.write(ts_content)
    print(f"wrote -> {os.path.relpath(out_ts, ROOT)} ({len(out_words)} words)")


def run_verify(args, api_key: str) -> None:
    mp4_path = rp(args.verify_mp4)
    ts_path = rp(args.lyrics_ts)
    if not os.path.exists(mp4_path):
        sys.exit(f"MP4 not found: {mp4_path}")
    if not os.path.exists(ts_path):
        sys.exit(f"Lyrics TS not found: {ts_path}")

    s_str, e_str = args.swell.split(":", 1)
    out_start, out_end = float(s_str), float(e_str)
    meta, exp_words = parse_lyrics_ts(ts_path)

    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tf:
        tmp = tf.name
    try:
        slice_audio(mp4_path, out_start, out_end, tmp)
        res = call_scribe(tmp, api_key)
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)

    meas_words = [
        {"text": w["text"].strip(), "relStart": float(w["start"]), "relEnd": float(w["end"])}
        for w in res.get("words", [])
        if w.get("type") == "word" and w.get("text", "").strip()
    ]

    print(f"\n=== VERIFY MP4: {os.path.relpath(mp4_path, ROOT)} [{out_start:.2f}..{out_end:.2f}s] (cue={meta.get('cueKey')}) ===")
    print("Measured transcript:", res.get("text", ""))

    exp_norm = [norm_tok(w["text"]) for w in exp_words]
    meas_norm = [norm_tok(w["text"]) for w in meas_words]

    sm = difflib.SequenceMatcher(None, exp_norm, meas_norm, autojunk=False)
    matched_pairs: dict[int, int] = {}
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                matched_pairs[i1 + k] = j1 + k

    lexical_ratio = len(matched_pairs) / max(1, len(exp_words))
    print(f"Lexical match: {len(matched_pairs)}/{len(exp_words)} words ({lexical_ratio:.1%})")
    print(f"{'word':<14} {'exp_rel':>8} {'meas_rel':>9} {'delta_s':>9}  status")
    print("-" * 52)

    drifts: list[float] = []
    for i, ew in enumerate(exp_words):
        exp_t = float(ew["relStart"])
        if i in matched_pairs:
            mw = meas_words[matched_pairs[i]]
            delta = mw["relStart"] - exp_t
            drifts.append(abs(delta))
            flag = "OK" if abs(delta) <= args.max_drift else "DRIFT!"
            print(f"{ew['text']:<14} {exp_t:8.3f} {mw['relStart']:9.3f} {delta:+9.3f}  {flag} ({mw['text']})")
        else:
            print(f"{ew['text']:<14} {exp_t:8.3f}       ---       ---  UNMATCHED")

    max_obs = max(drifts) if drifts else 999.0
    mean_obs = sum(drifts) / len(drifts) if drifts else 999.0
    print(f"\nSummary: matched={lexical_ratio:.1%} (min {args.min_match:.0%}), mean_drift={mean_obs:.3f}s, max_drift={max_obs:.3f}s (limit {args.max_drift:.3f}s)")

    if lexical_ratio < args.min_match:
        sys.exit(f"FAILED: lexical match {lexical_ratio:.1%} below minimum {args.min_match:.0%}")
    if max_obs > args.max_drift:
        sys.exit(f"FAILED: max onset drift {max_obs:.3f}s exceeds limit {args.max_drift:.3f}s")
    print("PASS: MP4 audio matches displayed lyrics and word timing within tolerance.")


def main() -> None:
    ap = argparse.ArgumentParser(description="Word-level song lyric alignment & post-mix MP4 verifier.")
    ap.add_argument("--song", help="Input full song mp3/wav (align mode)")
    ap.add_argument("--start", type=float, help="Song excerpt start seconds (align mode)")
    ap.add_argument("--end", type=float, help="Song excerpt end seconds (align mode)")
    ap.add_argument("--cue-key", default="swell2", help="Cue key metadata for lyrics.gen.ts")
    ap.add_argument("--canonical-lines", default="", help="Pipe-separated lyric lines matching detected words")
    ap.add_argument("--merge-pairs", default="", help="Comma-separated inclusive raw indices to merge, e.g. 11:12")
    ap.add_argument("--hl-words", default="", help="Comma-separated highlight words")
    ap.add_argument("--out-ts", help="Output TypeScript module path (lyrics.gen.ts)")

    ap.add_argument("--verify-mp4", help="Final rendered MP4 to acoustically verify")
    ap.add_argument("--swell", help="MP4 window start:end seconds, e.g. 40.95:45.85")
    ap.add_argument("--lyrics-ts", help="Path to lyrics.gen.ts to check against")
    ap.add_argument("--max-drift", type=float, default=0.12, help="Max allowed onset drift in seconds")
    ap.add_argument("--min-match", type=float, default=0.65, help="Min lexical match ratio (0..1)")
    args = ap.parse_args()

    api_key = load_env().get("ELEVENLABS_API_KEY", "").strip()
    if not api_key:
        sys.exit("ELEVENLABS_API_KEY not set in .env")

    if args.verify_mp4:
        if not args.swell or not args.lyrics_ts:
            sys.exit("--verify-mp4 requires --swell start:end and --lyrics-ts path")
        run_verify(args, api_key)
    elif args.song:
        if args.start is None or args.end is None:
            sys.exit("--song requires --start and --end")
        run_align(args, api_key)
    else:
        ap.print_help()
        sys.exit(1)


if __name__ == "__main__":
    main()
