#!/usr/bin/env python3
"""Build the photography image manifest used by the static site."""

from __future__ import annotations

import argparse
import json
import re
import shutil
import struct
import subprocess
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
PHOTO_ROOT = ROOT / "assets" / "img" / "photography"
GRID_ROOT = ROOT / "assets" / "img" / "photography-grid"
MANIFEST_PATH = ROOT / "assets" / "data" / "photography-images.json"
IMAGE_SUFFIXES = {".avif", ".gif", ".jpeg", ".jpg", ".png", ".webp"}
SIZE_SUFFIX = re.compile(r"(?:^|[-_])(large|mid|full)$", re.IGNORECASE)
NUMBER_PART = re.compile(r"(\d+)")
GRID_MAX_DIMENSION = 1600
GRID_JPEG_QUALITY = 78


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
    grid_path = get_grid_path(path)
    width, height = get_image_dimensions(path)
    details = {
        "src": relative_path,
        "filename": path.name,
        "alt": alt,
        "columns": columns,
        "size": marker_name or "normal",
        "width": width,
        "height": height,
    }
    if grid_path.is_file():
        details["gridSrc"] = grid_path.relative_to(ROOT).as_posix()

    return details


def get_grid_path(path: Path) -> Path:
    project_name = path.parent.name
    return GRID_ROOT / project_name / f"{path.stem}.jpg"


def get_image_dimensions(path: Path) -> tuple[int, int]:
    with path.open("rb") as image:
        header = image.read(32)

        if header.startswith(b"\x89PNG\r\n\x1a\n") and len(header) >= 24:
            return struct.unpack(">II", header[16:24])
        if header[:6] in {b"GIF87a", b"GIF89a"} and len(header) >= 10:
            return struct.unpack("<HH", header[6:10])
        if header.startswith(b"\xff\xd8"):
            image.seek(2)
            while True:
                marker_start = image.read(1)
                if not marker_start:
                    break
                if marker_start != b"\xff":
                    continue

                marker = image.read(1)
                while marker == b"\xff":
                    marker = image.read(1)
                if not marker or marker in {b"\x00", b"\xd8", b"\xd9"}:
                    if marker == b"\xd9":
                        break
                    continue

                length_bytes = image.read(2)
                if len(length_bytes) != 2:
                    break
                segment_length = struct.unpack(">H", length_bytes)[0]
                if segment_length < 2:
                    break

                data = image.read(segment_length - 2)
                if marker in {b"\xc0", b"\xc1", b"\xc2", b"\xc3", b"\xc5", b"\xc6", b"\xc7", b"\xc9", b"\xca", b"\xcb", b"\xcd", b"\xce", b"\xcf"}:
                    if len(data) >= 5:
                        height, width = struct.unpack(">HH", data[1:5])
                        return width, height

    raise ValueError(f"Unable to read image dimensions from {path.relative_to(ROOT)}")


def find_image_tool() -> str | None:
    for tool in ("sips", "magick", "convert"):
        if shutil.which(tool):
            return tool
    return None


def generate_grid_image(source: Path, tool: str) -> Path:
    destination = get_grid_path(source)
    destination.parent.mkdir(parents=True, exist_ok=True)

    if tool == "sips":
        subprocess.run(
            [
                tool,
                "-Z",
                str(GRID_MAX_DIMENSION),
                "-s",
                "format",
                "jpeg",
                "-s",
                "formatOptions",
                str(GRID_JPEG_QUALITY),
                str(source),
                "--out",
                str(destination),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
        )
        return destination

    subprocess.run(
        [
            tool,
            str(source),
            "-auto-orient",
            "-thumbnail",
            f"{GRID_MAX_DIMENSION}x{GRID_MAX_DIMENSION}>",
            "-strip",
            "-interlace",
            "Plane",
            "-quality",
            str(GRID_JPEG_QUALITY),
            str(destination),
        ],
        check=True,
    )
    return destination


def generate_grid_images(project_names: list[str] | None) -> int:
    tool = find_image_tool()
    if not tool:
        raise RuntimeError(
            "No supported image tool found. Install ImageMagick or run on macOS with sips."
        )

    selected = set(project_names or [])
    generated = 0
    for project_dir in sorted(PHOTO_ROOT.iterdir(), key=lambda item: item.name.casefold()):
        if not project_dir.is_dir() or project_dir.name.startswith("."):
            continue
        if selected and project_dir.name not in selected:
            continue

        for source in sorted(project_dir.iterdir(), key=natural_key):
            if (
                not source.is_file()
                or source.name.startswith(".")
                or source.suffix.lower() not in IMAGE_SUFFIXES
            ):
                continue

            destination = get_grid_path(source)
            if destination.exists() and destination.stat().st_mtime_ns >= source.stat().st_mtime_ns:
                continue

            generate_grid_image(source, tool)
            generated += 1

    if selected:
        missing = selected.difference(item.name for item in PHOTO_ROOT.iterdir() if item.is_dir())
        if missing:
            raise FileNotFoundError(
                "Photography project not found: " + ", ".join(sorted(missing))
            )

    return generated


def find_stale_grid_images() -> list[str]:
    stale: list[str] = []
    for project_dir in PHOTO_ROOT.iterdir():
        if not project_dir.is_dir() or project_dir.name.startswith("."):
            continue

        for source in project_dir.iterdir():
            if (
                not source.is_file()
                or source.name.startswith(".")
                or source.suffix.lower() not in IMAGE_SUFFIXES
            ):
                continue

            grid_path = get_grid_path(source)
            if (
                grid_path.is_file()
                and grid_path.stat().st_mtime_ns < source.stat().st_mtime_ns
            ):
                stale.append(grid_path.relative_to(ROOT).as_posix())

    return stale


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
    parser.add_argument(
        "--generate-grid",
        nargs="*",
        metavar="PROJECT",
        help=(
            "Generate optimized grid images, optionally for selected project "
            "directory names."
        ),
    )
    args = parser.parse_args()

    if args.generate_grid is not None:
        count = generate_grid_images(args.generate_grid)
        print(f"Generated {count} optimized photography grid image(s).")

    manifest = build_manifest()
    content = render_manifest(manifest)
    existing = MANIFEST_PATH.read_text(encoding="utf-8") if MANIFEST_PATH.exists() else ""

    if args.check:
        stale_grid_images = find_stale_grid_images()
        if stale_grid_images:
            print(
                "Optimized photography grid images are out of date. "
                "Run this script with --generate-grid."
            )
            return 1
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
