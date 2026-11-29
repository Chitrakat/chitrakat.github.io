#!/usr/bin/env python3
"""Build the photography image manifest used by the static site."""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
PHOTO_ROOT = ROOT / "assets" / "img" / "photography"
MANIFEST_PATH = ROOT / "assets" / "data" / "photography-images.json"
IMAGE_SUFFIXES = {".avif", ".gif", ".jpeg", ".jpg", ".png", ".webp"}
SIZE_SUFFIX = re.compile(r"(?:^|[-_])(large|mid|full)$", re.IGNORECASE)
NUMBER_PART = re.compile(r"(\d+)")


def natural_key(path: Path) -> tuple[tuple[int, object], ...]:
    """Return a case-insensitive, natural-sort key for a filename."""
    return tuple(
        (0, int(part)) if part.isdigit() else (1, part.casefold())
        for part in NUMBER_PART.split(path.name)
        if part
    )


def image_details(path: Path) -> dict[str, Any]:
    """Describe an image using the filename's optional size marker."""
    marker = SIZE_SUFFIX.search(path.stem)
    marker_name = marker.group(1).lower() if marker else ""
    columns = 3 if marker_name == "full" else 2 if marker_name in {"large", "mid"} else 1

    alt_stem = SIZE_SUFFIX.sub("", path.stem)
    alt = re.sub(r"[-_]+", " ", alt_stem).strip()

    relative_path = path.relative_to(ROOT).as_posix()
    return {
        "src": relative_path,
        "filename": path.name,
        "alt": alt,
        "columns": columns,
        "size": marker_name or "normal",
    }


def build_manifest() -> dict[str, Any]:
    """Scan every photography project directory into a serializable manifest."""
    projects: dict[str, list[dict[str, Any]]] = {}

    if not PHOTO_ROOT.is_dir():
        raise FileNotFoundError(f"Photography directory not found: {PHOTO_ROOT}")

    for project_dir in sorted(PHOTO_ROOT.iterdir(), key=lambda item: item.name.casefold()):
        if not project_dir.is_dir() or project_dir.name.startswith("."):
            continue

        images = sorted(
            (
                path
                for path in project_dir.iterdir()
                if path.is_file()
                and not path.name.startswith(".")
                and path.suffix.lower() in IMAGE_SUFFIXES
            ),
            key=natural_key,
        )
        projects[project_dir.name] = [image_details(path) for path in images]

    return {
        "generatedBy": "scripts/build_photography_manifest.py",
        "projects": projects,
    }


def render_manifest(manifest: dict[str, Any]) -> str:
    return json.dumps(manifest, ensure_ascii=False, indent=2) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate the photography image manifest."
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Fail instead of writing if the existing manifest is out of date.",
    )
    args = parser.parse_args()

    manifest = build_manifest()
    content = render_manifest(manifest)
    existing = MANIFEST_PATH.read_text(encoding="utf-8") if MANIFEST_PATH.exists() else ""

    if args.check:
        if existing != content:
            print("Photography manifest is out of date. Run this script to regenerate it.")
            return 1
        print("Photography manifest is up to date.")
        return 0

    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    if existing != content:
        MANIFEST_PATH.write_text(content, encoding="utf-8")
        print(f"Updated {MANIFEST_PATH.relative_to(ROOT)}")
    else:
        print(f"{MANIFEST_PATH.relative_to(ROOT)} is already up to date.")

    project_count = len(manifest["projects"])
    print(f"Indexed {project_count} photography project folders.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
