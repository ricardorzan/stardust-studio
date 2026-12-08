#!/usr/bin/env python3
"""
yt_download.py — Download YouTube videos, audio tracks, or clips via yt-dlp.

Integrates yt-dlp into the faceless-shorts workspace and auto-discovers ffmpeg/ffprobe
from PATH or Remotion's bundled compositor binaries.

Usage:
  python tools/yt_download.py "https://www.youtube.com/watch?v=..."
  python tools/yt_download.py URL --project short-1-chess --name ref_clip
  python tools/yt_download.py URL --mode audio --audio-format mp3
  python tools/yt_download.py URL --clip 0:15-0:45 --max-height 1080
  python tools/yt_download.py URL --mode info
  python tools/yt_download.py URL --subs --sub-lang es,en

Needs: pip install yt-dlp
"""
import argparse
import glob
import json
import os
import re
import shutil
import sys

from _paths import CONTENT_ROOT, REPO_ROOT, find_yt_dlp

ROOT = CONTENT_ROOT
DEFAULT_OUT = os.path.join(ROOT, "media", "downloads")


def find_ffmpeg_dir():
    """Return directory containing ffmpeg (PATH first, then bin/, then Remotion's compositor bundle)."""
    on_path = shutil.which("ffmpeg")
    if on_path:
        return os.path.dirname(os.path.abspath(on_path))

    exe = "ffmpeg.exe" if os.name == "nt" else "ffmpeg"
    local_bin = os.path.join(REPO_ROOT, "bin", exe)
    if os.path.exists(local_bin):
        return os.path.dirname(local_bin)

    pattern = os.path.join(REPO_ROOT, "node_modules", "@remotion", "compositor-*", exe)
    matches = sorted(glob.glob(pattern))
    if matches:
        return os.path.dirname(matches[0])
    return None


def parse_timestamp(raw: str) -> float:
    """Parse SS, MM:SS, or HH:MM:SS into seconds."""
    parts = raw.strip().split(":")
    if not 1 <= len(parts) <= 3:
        raise ValueError(f"Invalid timestamp: {raw!r}")
    try:
        nums = [float(p) for p in parts]
    except ValueError as exc:
        raise ValueError(f"Invalid timestamp: {raw!r}") from exc
    total = 0.0
    for n in nums:
        if n < 0:
            raise ValueError(f"Negative timestamp: {raw!r}")
        total = total * 60.0 + n
    return total


def parse_clip_range(spec: str):
    """Parse 'START-END' into (start_seconds, end_seconds)."""
    if "-" not in spec:
        raise ValueError(f"Clip range must be START-END (e.g. 0:15-0:45), got {spec!r}")
    start_s, end_s = spec.split("-", 1)
    start = parse_timestamp(start_s)
    end = parse_timestamp(end_s)
    if end <= start:
        raise ValueError(f"Clip end ({end}s) must be greater than start ({start}s)")
    return start, end


def resolve_output_dir(out_arg: str | None, project: str | None) -> str:
    if project:
        if out_arg:
            sys.exit("Use either --project or --out, not both.")
        return os.path.join(ROOT, "media", "projects", project)
    if out_arg:
        return out_arg if os.path.isabs(out_arg) else os.path.join(ROOT, out_arg)
    return DEFAULT_OUT


def sanitize_stem(name: str) -> str:
    cleaned = re.sub(r'[<>:"/\\|?*\x00-\x1f]+', "_", name).strip(" .")
    return cleaned or "download"


def build_ydl_opts(args, out_dir: str, ffmpeg_dir: str | None) -> dict:
    from yt_dlp.utils import download_range_func

    if args.name and len(args.urls) == 1:
        stem = sanitize_stem(args.name)
        outtmpl = os.path.join(out_dir, f"{stem}.%(ext)s")
    else:
        outtmpl = os.path.join(out_dir, "%(title).120B [%(id)s].%(ext)s")

    opts = {
        "outtmpl": outtmpl,
        "noplaylist": not args.playlist,
        "restrictfilenames": False,
        "windowsfilenames": os.name == "nt",
        "quiet": False,
        "no_warnings": False,
    }

    if ffmpeg_dir:
        opts["ffmpeg_location"] = ffmpeg_dir

    if args.mode == "audio":
        opts["format"] = "bestaudio/best"
        opts["postprocessors"] = [
            {
                "key": "FFmpegExtractAudio",
                "preferredcodec": args.audio_format,
                "preferredquality": "192",
            }
        ]
    elif args.mode == "video":
        # Prefer H.264 + AAC mp4 for Remotion/editor compatibility, fall back to best mp4/best.
        h = args.max_height
        opts["format"] = (
            f"bestvideo[height<={h}][vcodec^=avc1]+bestaudio[acodec^=mp4a]/"
            f"bestvideo[height<={h}][ext=mp4]+bestaudio[ext=m4a]/"
            f"bestvideo[height<={h}]+bestaudio/"
            f"best[height<={h}]/best"
        )
        opts["merge_output_format"] = "mp4"

    if args.clip:
        start, end = parse_clip_range(args.clip)
        opts["download_ranges"] = download_range_func(None, [(start, end)])
        opts["force_keyframes_at_cuts"] = True

    if args.subs:
        langs = [s.strip() for s in args.sub_lang.split(",") if s.strip()]
        opts["writesubtitles"] = True
        opts["writeautomaticsub"] = True
        opts["subtitleslangs"] = langs or ["en"]
        opts["subtitlesformat"] = "srt/vtt/best"

    return opts


def print_info(ydl, url: str):
    info = ydl.extract_info(url, download=False)
    summary = {
        "id": info.get("id"),
        "title": info.get("title"),
        "channel": info.get("channel") or info.get("uploader"),
        "duration_s": info.get("duration"),
        "upload_date": info.get("upload_date"),
        "view_count": info.get("view_count"),
        "webpage_url": info.get("webpage_url"),
    }
    print(json.dumps(summary, indent=2, ensure_ascii=False))


def main():
    parser = argparse.ArgumentParser(
        description="Download YouTube videos, audio, or clips using yt-dlp."
    )
    parser.add_argument("urls", nargs="+", help="One or more YouTube URLs (or video IDs).")
    parser.add_argument("--project", help="Save into media/projects/<project>/.")
    parser.add_argument("--out", help="Custom output directory (default: media/downloads/).")
    parser.add_argument(
        "--mode",
        choices=["video", "audio", "info"],
        default="video",
        help="Download video (mp4), audio only, or print metadata only [default: video].",
    )
    parser.add_argument(
        "--max-height",
        type=int,
        default=1080,
        help="Max video height in pixels [default: 1080].",
    )
    parser.add_argument(
        "--audio-format",
        choices=["mp3", "wav", "m4a", "opus"],
        default="mp3",
        help="Audio format when --mode audio [default: mp3].",
    )
    parser.add_argument(
        "--clip",
        help="Time range START-END to cut (e.g. 0:15-0:45 or 15-45).",
    )
    parser.add_argument("--name", help="Custom output filename stem (single URL only).")
    parser.add_argument("--subs", action="store_true", help="Also download subtitles/auto-captions.")
    parser.add_argument("--sub-lang", default="en,es", help="Subtitle languages [default: en,es].")
    parser.add_argument(
        "--playlist",
        action="store_true",
        help="Allow downloading full playlists instead of single video.",
    )
    args = parser.parse_args()

    ffmpeg_dir = find_ffmpeg_dir()
    if not ffmpeg_dir and (args.mode in ("video", "audio") or args.clip):
        print("Warning: ffmpeg not found on PATH or in bin/node_modules; merging/audio conversion may fail.", file=sys.stderr)

    out_dir = resolve_output_dir(args.out, args.project)
    if args.mode != "info":
        os.makedirs(out_dir, exist_ok=True)

    try:
        import yt_dlp
    except ImportError:
        yt_dlp_bin = find_yt_dlp()
        if not yt_dlp_bin or not os.path.exists(yt_dlp_bin):
            sys.exit("yt-dlp is not installed and bin/yt-dlp.exe was not found.")
        import subprocess
        cmd = [yt_dlp_bin, "--no-playlist" if not args.playlist else "--yes-playlist"]
        if ffmpeg_dir:
            cmd += ["--ffmpeg-location", ffmpeg_dir]
        if args.mode == "info":
            cmd += ["--dump-json", "--skip-download"]
        elif args.mode == "audio":
            cmd += ["-x", "--audio-format", args.audio_format, "--audio-quality", "192K"]
        else:
            h = args.max_height
            cmd += ["-f", f"bestvideo[height<={h}]+bestaudio/best[height<={h}]/best", "--merge-output-format", "mp4"]
        if args.name and len(args.urls) == 1:
            cmd += ["-o", os.path.join(out_dir, f"{sanitize_stem(args.name)}.%(ext)s")]
        else:
            cmd += ["-o", os.path.join(out_dir, "%(title).120B [%(id)s].%(ext)s")]
        cmd += args.urls
        res = subprocess.run(cmd)
        if res.returncode != 0:
            sys.exit(res.returncode)
        if args.mode != "info":
            print(f"\nSaved to: {out_dir}")
        return

    try:
        opts = build_ydl_opts(args, out_dir, ffmpeg_dir)
    except ValueError as exc:
        sys.exit(f"Argument error: {exc}")

    with yt_dlp.YoutubeDL(opts) as ydl:
        if args.mode == "info":
            for url in args.urls:
                print_info(ydl, url)
        else:
            code = ydl.download(args.urls)
            if code != 0:
                sys.exit(code)
            print(f"\nSaved to: {out_dir}")


if __name__ == "__main__":
    main()
