"""Shared path and environment helpers for the unified Stardust Python pipeline."""
from __future__ import annotations

import os
import shutil

PIPELINE_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(PIPELINE_DIR)
CONTENT_ROOT = os.path.join(REPO_ROOT, "content")
MEDIA_ROOT = os.path.join(CONTENT_ROOT, "media")
BIN_ROOT = os.path.join(REPO_ROOT, "bin")


def _parse_env_file(path: str, target: dict[str, str]) -> None:
    if not os.path.exists(path):
        return
    with open(path, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            target[k.strip()] = v.strip().strip('"').strip("'")


def load_env() -> dict[str, str]:
    """Load REPO_ROOT/.env, override with .env.local, then override with os.environ."""
    env: dict[str, str] = {}
    _parse_env_file(os.path.join(REPO_ROOT, ".env"), env)
    _parse_env_file(os.path.join(REPO_ROOT, ".env.local"), env)
    return {**env, **os.environ}


def resolve_path(p: str) -> str:
    """Resolve a project or media path inside CONTENT_ROOT (falling back to REPO_ROOT)."""
    if os.path.isabs(p) or os.path.exists(p):
        return p
    in_content = os.path.join(CONTENT_ROOT, p)
    if os.path.exists(in_content):
        return in_content
    in_repo = os.path.join(REPO_ROOT, p)
    if os.path.exists(in_repo):
        return in_repo
    return in_content


def find_yt_dlp() -> str:
    """Return local bin/yt-dlp.exe if present, else system yt-dlp on PATH."""
    local_exe = os.path.join(BIN_ROOT, "yt-dlp.exe" if os.name == "nt" else "yt-dlp")
    if os.path.exists(local_exe):
        return local_exe
    return shutil.which("yt-dlp") or "yt-dlp"
