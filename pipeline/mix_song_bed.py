#!/usr/bin/env python3
"""
mix_song_bed.py — mix a real song dynamically under narration + SFX, with smooth
musical swells in transition/feature windows so the original track shines without
clashing with the voice.

Usage:
  python tools/mix_song_bed.py \
      --base vox-shorts/vox-2-ode-to-the-mets/output/vox-2-sfx.mp4 \
      --song media/projects/vox-2-ode-to-the-mets/song.mp3 \
      --cues vox-shorts/vox-2-ode-to-the-mets/song-cues.json \
      --swells "4.40:6.85:intro_drums_hook:-4.5,41.10:44.50:drums_please_fab:-3.0" \
      --bed-gain -14.5 \
      --out vox-shorts/vox-2-ode-to-the-mets/output/vox-2-final-v2.mp4
"""
import argparse
import json
import os
import subprocess
import sys

from _paths import CONTENT_ROOT, resolve_path

ROOT = CONTENT_ROOT


def rp(p):
    return resolve_path(p)


def run(cmd):
    r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    if r.returncode != 0:
        sys.stderr.write("\nFFMPEG FAILED:\n  " + " ".join(cmd) + "\n" + r.stdout[-4000:] + "\n")
        raise SystemExit(1)
    return r.stdout


def probe_duration(path):
    out = run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
               "-of", "default=nw=1:nk=1", path]).strip()
    return float(out)


def parse_swells(spec):
    if not spec:
        return []
    swells = []
    for item in spec.split(","):
        item = item.strip()
        if not item:
            continue
        parts = item.split(":")
        if len(parts) != 4:
            sys.exit(f"Invalid swell spec '{item}'; expected out_start:out_end:cue_key:gain_db")
        swells.append({
            "out_start": float(parts[0]),
            "out_end": float(parts[1]),
            "cue_key": parts[2].strip(),
            "gain_db": float(parts[3]),
        })
    return swells


def build_bed_dip_expr(swells, ramp=0.30):
    """Build smooth linear attenuation multiplier (0.0 during swells, 1.0 outside) to avoid double song layers."""
    if not swells:
        return "1"
    terms = []
    for sw in swells:
        s = sw["out_start"]
        e = sw["out_end"]
        s0 = max(0.0, s - ramp)
        e1 = e + ramp
        # 1 outside [s0, e1], linear ramp down [s0..s], 0 in [s..e], linear ramp up [e..e1]
        expr = (
            f"if(lt(t,{s0:.3f}),1,"
            f"if(lt(t,{s:.3f}),({s:.3f}-t)/{ramp:.3f},"
            f"if(lt(t,{e:.3f}),0,"
            f"if(lt(t,{e1:.3f}),(t-{e:.3f})/{ramp:.3f},1))))"
        )
        terms.append(expr)
    return "*".join(terms)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", required=True, help="Base video with voice + subtle SFX")
    ap.add_argument("--song", required=True, help="Full song audio file")
    ap.add_argument("--cues", required=True, help="JSON cues file from analyze_song.py")
    ap.add_argument("--swells", default="", help="Comma-separated out_start:out_end:cue_key:gain_db")
    ap.add_argument("--bed-gain", type=float, default=-14.5, help="Base song bed level in dB")
    ap.add_argument("--duck", type=float, default=8.0, help="Extra sidechain ducking under voice")
    ap.add_argument("--fade", type=float, default=1.2, help="Global bed fade in/out seconds")
    ap.add_argument("--out", required=True, help="Final output MP4 path")
    args = ap.parse_args()

    base = rp(args.base)
    song = rp(args.song)
    cues_path = rp(args.cues)
    out = rp(args.out)

    for p in (base, song, cues_path):
        if not os.path.exists(p):
            sys.exit(f"Missing input: {p}")

    cues_doc = json.load(open(cues_path, encoding="utf-8"))
    cues = cues_doc.get("cues", cues_doc)
    swells = parse_swells(args.swells)

    dur = probe_duration(base)
    bed_cue = cues.get("instrumental_bed", {"start": 60.0, "end": 180.0})
    bed_start = float(bed_cue["start"])

    os.makedirs(os.path.dirname(out), exist_ok=True)

    cmd = ["ffmpeg", "-y", "-hide_banner", "-i", base]
    # Input 1: continuous instrumental bed from song
    cmd += ["-ss", f"{bed_start:.3f}", "-stream_loop", "-1", "-i", song]

    # Inputs 2..N: full song input for each swell; exact sample-accurate slicing happens via atrim in filter_complex
    swell_slices = []
    for sw in swells:
        k = sw["cue_key"]
        if k not in cues:
            sys.exit(f"Cue '{k}' not found in {cues_path}")
        c_start = float(cues[k]["start"])
        c_dur = max(0.2, sw["out_end"] - sw["out_start"])
        swell_slices.append((c_start, c_dur))
        cmd += ["-i", song]

    parts = []
    # Base audio (voice + SFX): split into sidechain key and clean bus
    parts.append("[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[key][voice]")

    # Continuous bed: HPF, gentle vocal pocket EQ dip, base gain, smooth swell mutes, global fade
    dip_expr = build_bed_dip_expr(swells, ramp=0.30)
    parts.append(
        f"[1:a]aformat=sample_rates=48000:channel_layouts=stereo,"
        f"atrim=0:{dur:.3f},asetpts=N/SR/TB,"
        f"highpass=f=110,equalizer=f=2200:t=q:w=1.2:g=-2.5,"
        f"volume={args.bed_gain:.2f}dB,"
        f"volume='{dip_expr}':eval=frame,"
        f"afade=t=in:st=0:d={args.fade:.2f},afade=t=out:st={max(0.0, dur - args.fade):.3f}:d={args.fade:.2f}[bed]"
    )

    ratio = max(2.0, args.duck / 2.0)
    parts.append(
        f"[bed][key]sidechaincompress=threshold=0.02:ratio={ratio:.2f}:attack=25:release=650:makeup=1[bedduck]"
    )

    mix_labels = ["[voice]", "[bedduck]"]
    for idx, sw in enumerate(swells):
        inp = idx + 2
        c_start, c_dur = swell_slices[idx]
        ms = int(round(sw["out_start"] * 1000))
        fade_in = min(0.20, c_dur * 0.25)
        fade_out = min(0.35, c_dur * 0.30)
        fade_out_st = max(0.0, c_dur - fade_out)
        lbl = f"[sw{idx}]"
        parts.append(
            f"[{inp}:a]atrim=start={c_start:.3f}:duration={c_dur:.3f},asetpts=PTS-STARTPTS,"
            f"aformat=sample_rates=48000:channel_layouts=stereo,"
            f"highpass=f=70,volume={sw['gain_db']:.2f}dB,"
            f"afade=t=in:st=0:d={fade_in:.2f},afade=t=out:st={fade_out_st:.3f}:d={fade_out:.2f},"
            f"adelay={ms}|{ms}{lbl}"
        )
        mix_labels.append(lbl)

    parts.append(
        f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:normalize=0:dropout_transition=0[mixraw]"
    )
    parts.append("[mixraw]alimiter=level_in=1:level_out=1:limit=0.95[mix]")

    cmd += [
        "-filter_complex", ";".join(parts),
        "-map", "0:v:0", "-map", "[mix]",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
        "-t", f"{dur:.3f}", "-movflags", "+faststart", out,
    ]

    print(f"Mixing song bed ({bed_start:.1f}s @ {args.bed_gain}dB) + {len(swells)} swell(s) -> {os.path.relpath(out, ROOT)}")
    run(cmd)
    out_dur = probe_duration(out)
    print(f"done -> {os.path.relpath(out, ROOT)} ({out_dur:.2f}s)")


if __name__ == "__main__":
    main()
