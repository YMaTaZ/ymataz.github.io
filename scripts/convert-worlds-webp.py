#!/usr/bin/env python3
"""Convert Flow-generated world & archive scenes into optimized WebP assets.

Source directories under C:\\Users\\20769\\flow-mcp-out\\:
  - YYArchiveOuter -> public/images/worlds/archive/{desk-surface,dossier-portrait-bw,hall-backdrop,pedestal-stone,inspect-desk}.webp
  - YYDossier00    -> public/images/worlds/archive/{dossier-closed-stage,archive-paper-sheet}.webp
  - YYDossier00V2  -> public/images/worlds/archive/{dossier-open-stage,paper-sheet-01,paper-sheet-02}.webp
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

import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage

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
    "YYDossier00": [
        (1, "archive/dossier-closed-stage.webp", 1920),
        (3, "archive/archive-paper-sheet.webp", 1600),
    ],
    "YYDossier00V2": [
        (1, "archive/dossier-open-stage.webp", 1920),
        (2, "archive/paper-sheet-01.webp", 1440),
        (3, "archive/paper-sheet-02.webp", 1440),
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


def apply_vertical_gaussian_blur(
    img: Image.Image, sigma_x: float = 4.5, sigma_y: float = 32.0
) -> Image.Image:
    """Apply smooth 1D-dominant vertical Gaussian blur for silver-gelatin anonymization without grid artifacts."""
    gray = ImageOps.autocontrast(img.convert("L"), cutoff=1)
    arr = np.asarray(gray, dtype=np.float32)

    # Light horizontal pass suppresses residual pre-existing pixel blocks before vertical streak
    rx = max(1, int(round(3.0 * sigma_x)))
    kx = np.arange(-rx, rx + 1, dtype=np.float32)
    kernel_x = np.exp(-0.5 * (kx / sigma_x) ** 2)
    kernel_x /= kernel_x.sum()
    pad_x = np.pad(arr, ((0, 0), (rx, rx)), mode="edge")
    temp = np.zeros_like(arr)
    for idx, weight in enumerate(kernel_x):
        temp += weight * pad_x[:, idx : idx + arr.shape[1]]

    ry = max(1, int(round(3.0 * sigma_y)))
    ky = np.arange(-ry, ry + 1, dtype=np.float32)
    kernel_y = np.exp(-0.5 * (ky / sigma_y) ** 2)
    kernel_y /= kernel_y.sum()
    pad_y = np.pad(temp, ((ry, ry), (0, 0)), mode="edge")
    blurred = np.zeros_like(arr)
    for idx, weight in enumerate(kernel_y):
        blurred += weight * pad_y[idx : idx + arr.shape[0], :]

    rng = np.random.default_rng(2026)
    grain = rng.normal(0.0, 2.0, size=arr.shape).astype(np.float32)
    out = np.clip(blurred + grain, 0, 255).astype(np.uint8)
    return Image.fromarray(out, mode="L").convert("RGB")


def extract_paper_sheet_rgba(img: Image.Image) -> Image.Image:
    """Segment a photographed paper sheet on a matte black sweep into a zero-halo tight RGBA cutout."""
    rgb = np.asarray(img.convert("RGB"), dtype=np.float32)
    L = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]

    dark = L < 110.0
    labeled, _ = ndimage.label(dark)
    border_vals = np.concatenate([
        labeled[0, :],
        labeled[-1, :],
        labeled[:, 0],
        labeled[:, -1],
    ])
    border_labels = [int(v) for v in np.unique(border_vals) if v != 0]
    bg_mask = np.isin(labeled, border_labels) if border_labels else np.zeros_like(dark)

    fg_raw = ~bg_mask
    fg_labels, num_fg = ndimage.label(fg_raw)
    if num_fg > 0:
        sizes = np.bincount(fg_labels.ravel())
        sizes[0] = 0
        largest_label = int(sizes.argmax())
        fg_mask = fg_labels == largest_label
    else:
        fg_mask = fg_raw

    core_mask = ndimage.binary_erosion(fg_mask, iterations=2)
    outer_mask = ndimage.binary_dilation(fg_mask, iterations=2)
    ring_mask = outer_mask & ~core_mask

    alpha = np.where(core_mask, 1.0, 0.0).astype(np.float32)
    alpha[ring_mask] = np.clip((L[ring_mask] - 48.0) / (152.0 - 48.0), 0.0, 1.0)
    alpha = ndimage.gaussian_filter(alpha, sigma=0.7)
    alpha[core_mask] = 1.0
    alpha[~outer_mask] = 0.0

    # Replace edge pixel RGB with nearest interior cotton RGB to eliminate dark background halo
    _, nearest_idx = ndimage.distance_transform_edt(~core_mask, return_indices=True)
    decontam = (~core_mask) & (alpha > 0.005)
    rgb = rgb.copy()
    rgb[decontam] = rgb[nearest_idx[0][decontam], nearest_idx[1][decontam]]

    ys, xs = np.where(alpha > 0.01)
    if len(ys) > 0 and len(xs) > 0:
        pad = 12
        y0 = max(0, int(ys.min()) - pad)
        y1 = min(rgb.shape[0], int(ys.max()) + 1 + pad)
        x0 = max(0, int(xs.min()) - pad)
        x1 = min(rgb.shape[1], int(xs.max()) + 1 + pad)
        rgb = rgb[y0:y1, x0:x1]
        alpha = alpha[y0:y1, x0:x1]

    rgba = np.zeros((rgb.shape[0], rgb.shape[1], 4), dtype=np.uint8)
    rgba[..., :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    rgba[..., 3] = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)
    return Image.fromarray(rgba, mode="RGBA")


def convert_image(
    src: Path,
    dest: Path,
    max_width: int,
    quality: int = 84,
    vertical_blur_bw: bool = False,
    extract_paper_rgba: bool = False,
) -> Tuple[int, int, int]:
    dest.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as raw:
        img = ImageOps.exif_transpose(raw)
        if extract_paper_rgba:
            img = extract_paper_sheet_rgba(img.convert("RGB"))
            if img.width > max_width:
                new_height = max(1, round(img.height * (max_width / img.width)))
                img = img.resize((max_width, new_height), Image.Resampling.LANCZOS)
            img.save(dest, format="WEBP", quality=88, method=6)
            size_bytes = dest.stat().st_size
            return img.width, img.height, size_bytes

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

        if vertical_blur_bw:
            img = apply_vertical_gaussian_blur(img, sigma_x=4.5, sigma_y=32.0)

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
            is_portrait_bw = rel_out == "archive/dossier-portrait-bw.webp"
            is_paper_cutout = rel_out in ("archive/paper-sheet-01.webp", "archive/paper-sheet-02.webp")
            w, h, nbytes = convert_image(
                src_file,
                dest_file,
                max_width=max_w,
                quality=args.quality,
                vertical_blur_bw=is_portrait_bw,
                extract_paper_rgba=is_paper_cutout,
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
