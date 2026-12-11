#!/usr/bin/env python3
"""Convert Flow-generated world & archive scenes into optimized WebP assets.

Source directories under C:\\Users\\20769\\flow-mcp-out\\:
  - YYArchiveOuter -> public/images/worlds/archive/{desk-surface,dossier-portrait-bw,hall-backdrop,pedestal-stone,inspect-desk}.webp
  - YYWorldKKH     -> public/images/worlds/kkh/{data-office,meeting-room,nurse-station,ward-corridor}.webp
  - YYWorldEODD    -> public/images/worlds/eodd/{lab-atrium,darkroom-console,eval-booth}.webp
  - YYWorldMD      -> public/images/worlds/minimal-design/{drafting-table,optical-lightbox,qc-bench}.webp
  - YYWorldDigest  -> public/images/worlds/cyber-newspaper/{wire-room,press-debug,morning-table}.webp
  - YYWorldChair   -> public/images/worlds/pet-bench/{park-walkway,shade-plaza,dusk-pavilion}.webp
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path
from typing import Dict, List, Tuple

from PIL import Image, ImageFilter, ImageOps

DEFAULT_SRC_ROOT = Path(r"C:\Users\20769\flow-mcp-out")
REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT_ROOT = REPO_ROOT / "public" / "images" / "worlds"

IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tif", ".tiff"}

# Mapping: source folder -> list of (1-based scene index, target relative webp path, max width)
WORLD_SPECS: Dict[str, List[Tuple[int, str, int]]] = {
    "YYArchiveOuter": [
        (1, "archive/desk-surface.webp", 1920),
        (2, "archive/dossier-portrait-bw.webp", 900),
        (3, "archive/hall-backdrop.webp", 1920),
        (4, "archive/pedestal-stone.webp", 1024),
        (5, "archive/inspect-desk.webp", 1920),
    ],
    "YYWorldKKH": [
        (1, "kkh/data-office.webp", 1920),
        (2, "kkh/meeting-room.webp", 1920),
        (3, "kkh/nurse-station.webp", 1920),
        (4, "kkh/ward-corridor.webp", 1920),
    ],
    "YYWorldEODD": [
        (1, "eodd/lab-atrium.webp", 1920),
        (2, "eodd/darkroom-console.webp", 1920),
        (3, "eodd/eval-booth.webp", 1920),
    ],
    "YYWorldMD": [
        (1, "minimal-design/drafting-table.webp", 1920),
        (2, "minimal-design/optical-lightbox.webp", 1920),
        (3, "minimal-design/qc-bench.webp", 1920),
    ],
    "YYWorldDigest": [
        (1, "cyber-newspaper/wire-room.webp", 1920),
        (2, "cyber-newspaper/press-debug.webp", 1920),
        (3, "cyber-newspaper/morning-table.webp", 1920),
    ],
    "YYWorldChair": [
        (1, "pet-bench/park-walkway.webp", 1920),
        (2, "pet-bench/shade-plaza.webp", 1920),
        (3, "pet-bench/dusk-pavilion.webp", 1920),
    ],
}


def natural_sort_key(path: Path) -> Tuple[int, str]:
    match = re.search(r"(\d+)", path.stem)
    if match:
        return (int(match.group(1)), path.name.lower())
    return (999999, path.name.lower())


def find_scene_file(folder: Path, scene_idx: int, sorted_files: List[Path]) -> Path | None:
    patterns = [f"scene-{scene_idx:02d}", f"scene-{scene_idx}", f"{scene_idx:02d}"]
    for prefix in patterns:
        for file in sorted_files:
            if file.stem.lower().startswith(prefix):
                return file
    if 1 <= scene_idx <= len(sorted_files):
        return sorted_files[scene_idx - 1]
    return None


def convert_image(
    src: Path,
    dest: Path,
    max_width: int,
    quality: int = 84,
    mosaic_bw: bool = False,
) -> Tuple[int, int, int]:
    dest.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as raw:
        img = ImageOps.exif_transpose(raw)
        if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
            rgba = img.convert("RGBA")
            bg = Image.new("RGB", rgba.size, (239, 235, 225))
            bg.paste(rgba, mask=rgba.split()[3])
            img = bg
        elif img.mode != "RGB":
            img = img.convert("RGB")

        if img.width > max_width:
            new_height = max(1, round(img.height * (max_width / img.width)))
            img = img.resize((max_width, new_height), Image.Resampling.LANCZOS)

        if mosaic_bw:
            w, h = img.size
            img = (
                img.convert("L")
                .resize((28, 36), Image.Resampling.BILINEAR)
                .resize((w, h), Image.Resampling.NEAREST)
                .filter(ImageFilter.GaussianBlur(radius=1.2))
                .convert("RGB")
            )

        img.save(dest, format="WEBP", quality=quality, method=6)
        size_bytes = dest.stat().st_size
        return img.width, img.height, size_bytes


def main() -> int:
    parser = argparse.ArgumentParser(description="Convert Flow world images to WebP.")
    parser.add_argument("--src", type=Path, default=DEFAULT_SRC_ROOT, help="Flow output root directory")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT_ROOT, help="Target public/images/worlds directory")
    parser.add_argument("--quality", type=int, default=84, help="WebP quality (default: 84)")
    parser.add_argument("--strict", action="store_true", help="Exit 1 if any expected source image is missing")
    args = parser.parse_args()

    converted = 0
    missing: List[str] = []

    for folder_name, items in WORLD_SPECS.items():
        folder = args.src / folder_name
        if not folder.exists():
            for _, rel_out, _ in items:
                missing.append(f"{folder_name} -> {rel_out} (missing folder: {folder})")
            continue

        candidates = sorted(
            [p for p in folder.iterdir() if p.is_file() and p.suffix.lower() in IMAGE_EXTS],
            key=natural_sort_key,
        )

        for scene_idx, rel_out, max_w in items:
            src_file = find_scene_file(folder, scene_idx, candidates)
            if src_file is None:
                missing.append(f"{folder_name} scene-{scene_idx:02d} -> {rel_out}")
                continue
            dest_file = args.out / rel_out
            is_mosaic_portrait = rel_out == "archive/dossier-portrait-bw.webp"
            w, h, nbytes = convert_image(
                src_file,
                dest_file,
                max_width=max_w,
                quality=args.quality,
                mosaic_bw=is_mosaic_portrait,
            )
            converted += 1
            print(f"[OK] {src_file.name} -> {rel_out} ({w}x{h}, {nbytes / 1024:.1f} KB)")

    print(f"\nSummary: converted {converted} / {sum(len(v) for v in WORLD_SPECS.values())} assets.")
    if missing:
        print(f"Missing ({len(missing)}):")
        for entry in missing:
            print(f"  - {entry}")
        if args.strict:
            return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
