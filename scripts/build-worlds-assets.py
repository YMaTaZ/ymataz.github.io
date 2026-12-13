#!/usr/bin/env python3
"""Build unified photorealistic 2.5D case-world plates and zero-halo RGBA cutouts.

Inputs under C:\\Users\\20769\\flow-mcp-out\\:
  - YYWorldsPlatesA       (scenes 1..7) -> KKH (4) + EODD (3) opaque 1920x1080 WebP plates
  - YYWorldsPlatesB       (scenes 1..8) -> minimal-design (3) + cyber-newspaper (2) + pet-bench (3) opaque plates
    (Preserves existing public/images/worlds/cyber-newspaper/morning-table.webp as benchmark)
  - YYWorldsCutoutsWhite  (scenes 1..7) -> zero-halo RGBA cutouts from #FFFFFF sweep
  - YYWorldsCutoutsBlack  (scenes 1..3) -> zero-halo RGBA cutouts from #050505 sweep

Outputs:
  - public/images/worlds/{kkh,eodd,minimal-design,cyber-newspaper,pet-bench}/*.webp (15 written + 1 preserved = 16)
  - public/images/worlds/layers/{kkh,eodd,md,cn,pb}-{mid,near}.webp (10 RGBA layers)
  - Contact sheets under scratch/worlds-plates-grid.png and scratch/worlds-cutouts-grid.png
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
from PIL import Image, ImageDraw, ImageOps
from scipy import ndimage

DEFAULT_SRC_ROOT = Path(r"C:\Users\20769\flow-mcp-out")
REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT_ROOT = REPO_ROOT / "public" / "images" / "worlds"
DEFAULT_SCRATCH_DIR = Path(
    r"C:\Users\20769\.gemini\antigravity\brain\97cf8460-2207-465b-8ead-eec408a6d43a\scratch"
)

IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tif", ".tiff"}
TARGET_SIZE = (1920, 1080)


def natural_sort_key(path: Path) -> Tuple[int, str]:
    match = re.search(r"(\d+)", path.stem)
    if match:
        return (int(match.group(1)), path.name.lower())
    return (999999, path.name.lower())


def find_scene_file(folder: Path, scene_idx: int) -> Optional[Path]:
    if not folder.exists():
        return None
    candidates = sorted(
        [p for p in folder.iterdir() if p.is_file() and p.suffix.lower() in IMAGE_EXTS],
        key=natural_sort_key,
    )
    prefixes = [f"scene-{scene_idx:02d}", f"scene-{scene_idx}", f"{scene_idx:02d}"]
    for prefix in prefixes:
        for f in candidates:
            if f.stem.lower().startswith(prefix):
                return f
    if 1 <= scene_idx <= len(candidates):
        return candidates[scene_idx - 1]
    return None


def resize_full_frame(img: Image.Image, size: Tuple[int, int] = TARGET_SIZE) -> Image.Image:
    if img.size == size:
        return img
    return img.resize(size, Image.Resampling.LANCZOS)


def border_connected_bg(mask_candidate: np.ndarray) -> np.ndarray:
    """Return boolean mask of pixels in mask_candidate connected to image outer borders."""
    labeled, _ = ndimage.label(mask_candidate)
    border_vals = np.concatenate(
        [
            labeled[0, :],
            labeled[-1, :],
            labeled[:, 0],
            labeled[:, -1],
        ]
    )
    border_labels = [int(v) for v in np.unique(border_vals) if v != 0]
    if not border_labels:
        return np.zeros_like(mask_candidate, dtype=bool)
    return np.isin(labeled, border_labels)


def keep_significant_components(
    fg_raw: np.ndarray, min_frac: float = 0.002, single_largest: bool = False
) -> np.ndarray:
    """Despeckle isolated noise islands (or keep only the single dominant foreground component)."""
    labeled, num = ndimage.label(fg_raw)
    if num == 0:
        return fg_raw
    sizes = np.bincount(labeled.ravel())
    sizes[0] = 0
    if single_largest:
        return labeled == int(sizes.argmax())
    min_pixels = max(120, int(fg_raw.size * min_frac))
    valid_labels = np.where(sizes >= min_pixels)[0]
    if len(valid_labels) == 0:
        return labeled == int(sizes.argmax())
    return np.isin(labeled, valid_labels)


def extract_rgba_from_sweep(
    rgb_img: Image.Image,
    sweep: str,
    bleed_rgb: Tuple[int, int, int],
    luma_thresh: Optional[float] = None,
    chroma_thresh: float = 28.0,
    single_largest: bool = False,
    erode_iters: int = 2,
    all_bg: bool = False,
    fill_holes: bool = False,
) -> np.ndarray:
    """Segment subject from flat white or black studio sweep with zero-halo RGB decontamination."""
    rgb = np.asarray(rgb_img.convert("RGB"), dtype=np.float32)
    L = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
    chroma = rgb.max(axis=-1) - rgb.min(axis=-1)

    if sweep == "white":
        thresh = 228.0 if luma_thresh is None else float(luma_thresh)
        bg_candidate = (L > thresh) & (chroma < chroma_thresh)
    elif sweep == "black":
        thresh = 16.0 if luma_thresh is None else float(luma_thresh)
        bg_candidate = (L < thresh) & (chroma < chroma_thresh + 6.0)
    else:
        raise ValueError(f"Unknown sweep: {sweep}")

    bg_mask = bg_candidate if all_bg else border_connected_bg(bg_candidate)
    fg_mask = keep_significant_components(~bg_mask, single_largest=single_largest)
    if fill_holes:
        fg_mask = ndimage.binary_fill_holes(fg_mask)

    core_mask = ndimage.binary_erosion(fg_mask, iterations=erode_iters)
    outer_mask = ndimage.binary_dilation(fg_mask, iterations=2)
    ring_mask = outer_mask & ~core_mask

    alpha = np.where(core_mask, 1.0, 0.0).astype(np.float32)
    if sweep == "white":
        bg_score = np.clip((248.0 - L[ring_mask]) / 46.0, 0.0, 1.0)
        chroma_score = np.clip(chroma[ring_mask] / 24.0, 0.0, 1.0)
        alpha[ring_mask] = np.maximum(bg_score, chroma_score)
    else:
        t_val = 16.0 if luma_thresh is None else float(luma_thresh)
        lo = max(6.0, t_val - 6.0)
        hi = lo + 32.0
        alpha[ring_mask] = np.clip((L[ring_mask] - lo) / (hi - lo), 0.0, 1.0)

    alpha = ndimage.gaussian_filter(alpha, sigma=0.6)
    alpha[core_mask] = 1.0
    alpha[~outer_mask] = 0.0

    # Zero-halo RGB decontamination: pull semi-transparent border pixels from nearest opaque interior
    if np.any(core_mask):
        _, nearest_idx = ndimage.distance_transform_edt(~core_mask, return_indices=True)
        decontam = (~core_mask) & (alpha > 0.004)
        rgb = rgb.copy()
        rgb[decontam] = rgb[nearest_idx[0][decontam], nearest_idx[1][decontam]]

    trans_mask = alpha <= 0.004
    rgb[trans_mask, 0] = bleed_rgb[0]
    rgb[trans_mask, 1] = bleed_rgb[1]
    rgb[trans_mask, 2] = bleed_rgb[2]
    alpha[trans_mask] = 0.0

    rgba = np.zeros((rgb.shape[0], rgb.shape[1], 4), dtype=np.uint8)
    rgba[..., :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    rgba[..., 3] = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)
    return rgba


def save_rgba_webp(rgba: np.ndarray, dest: Path, quality: int = 90) -> int:
    dest.parent.mkdir(parents=True, exist_ok=True)
    img = Image.fromarray(rgba, mode="RGBA")
    img.save(dest, format="WEBP", quality=quality, alpha_quality=100, exact=True, method=6)
    return dest.stat().st_size


def inspect_alpha_bounds(rgba: np.ndarray, name: str) -> Dict[str, Any]:
    h, w = rgba.shape[:2]
    a = rgba[..., 3]
    total = h * w
    zeros = int((a == 0).sum())
    trans_pct = round(100.0 * zeros / max(1, total), 1)

    col_vis = (a > 20).sum(axis=0) / float(h)
    row_vis = (a > 20).sum(axis=1) / float(w)

    b_l = float((a[:, :6] > 180).mean())
    b_r = float((a[:, -6:] > 180).mean())
    b_t = float((a[:6, :] > 180).mean())
    b_b = float((a[-6:, :] > 180).mean())
    anchored = [
        k
        for k, val in [("left", b_l), ("right", b_r), ("top", b_t), ("bottom", b_b)]
        if val > 0.05
    ]

    def span(fracs: np.ndarray, thresh: float) -> Optional[Tuple[float, float]]:
        idx = np.where(fracs > thresh)[0]
        if len(idx) == 0:
            return None
        return (round(100.0 * idx[0] / len(fracs), 2), round(100.0 * idx[-1] / len(fracs), 2))

    vis_x = span(col_vis, 0.02)
    vis_y = span(row_vis, 0.02)
    anchor_str = ", ".join(anchored) if anchored else "NONE (unanchored)"
    print(f"  {name}: {w}x{h}, transparent={trans_pct}%, anchored=[{anchor_str}]")
    if vis_x:
        print(f"    visible X span (>2%): {vis_x[0]:.2f}% .. {vis_x[1]:.2f}%")
    if vis_y:
        print(f"    visible Y span (>2%): {vis_y[0]:.2f}% .. {vis_y[1]:.2f}%")

    return {
        "name": name,
        "w": w,
        "h": h,
        "trans_pct": trans_pct,
        "anchored": anchored,
        "vis_x": vis_x,
        "vis_y": vis_y,
    }


def make_contact_sheet(
    items: List[Tuple[str, Image.Image, str]], out_path: Path, cols: int = 4
) -> None:
    cell_w, cell_h = 440, 260
    pad = 16
    rows = max(1, (len(items) + cols - 1) // cols)
    sheet = Image.new(
        "RGB",
        (cols * cell_w + (cols + 1) * pad, rows * cell_h + (rows + 1) * pad),
        (28, 27, 25),
    )
    draw = ImageDraw.Draw(sheet)

    for idx, (label, img, kind) in enumerate(items):
        r = idx // cols
        c = idx % cols
        x0 = pad + c * (cell_w + pad)
        y0 = pad + r * (cell_h + pad)
        thumb_h = cell_h - 28

        if kind == "rgba":
            # Split top/bottom between obsidian darkroom and warm cotton plaster so left-anchored cutouts test on both
            bg = Image.new("RGB", (cell_w, thumb_h), (13, 13, 12))
            cotton = Image.new("RGB", (cell_w, thumb_h - thumb_h // 2), (234, 228, 215))
            bg.paste(cotton, (0, thumb_h // 2))
            contain = ImageOps.contain(img.convert("RGBA"), (cell_w - 8, thumb_h - 8))
            ox = (cell_w - contain.width) // 2
            oy = (thumb_h - contain.height) // 2
            bg.paste(contain, (ox, oy), contain.split()[3])
        else:
            bg = img.convert("RGB").resize((cell_w, thumb_h), Image.Resampling.LANCZOS)

        sheet.paste(bg, (x0, y0))
        draw.rectangle([x0, y0 + thumb_h, x0 + cell_w - 1, y0 + cell_h - 1], fill=(20, 19, 17))
        draw.text((x0 + 8, y0 + thumb_h + 7), label, fill=(239, 235, 225))

    out_path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_path, format="PNG")
    print(f"Contact sheet written -> {out_path}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Build Phase 2 case-world plates and RGBA cutouts.")
    parser.add_argument("--src", type=Path, default=DEFAULT_SRC_ROOT)
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT_ROOT)
    parser.add_argument("--scratch", type=Path, default=DEFAULT_SCRATCH_DIR)
    parser.add_argument("--strict", action="store_true")
    args = parser.parse_args()

    plates_a = args.src / "YYWorldsPlatesA"
    plates_a_fix05 = args.src / "YYWorldsPlatesA_Fix05"
    plates_b = args.src / "YYWorldsPlatesB"
    plates_b_fix06 = args.src / "YYWorldsPlatesB_Fix06"
    plates_b_fix08 = args.src / "YYWorldsPlatesB_Fix08"
    white_dir = args.src / "YYWorldsCutoutsWhite"
    black_dir = args.src / "YYWorldsCutoutsBlack"

    plate_specs: List[Dict[str, Any]] = [
        {"dir": plates_a, "idx": 1, "out": "kkh/data-office.webp"},
        {"dir": plates_a, "idx": 2, "out": "kkh/meeting-room.webp"},
        {"dir": plates_a, "idx": 3, "out": "kkh/nurse-station.webp"},
        {"dir": plates_a, "idx": 4, "out": "kkh/ward-corridor.webp"},
        {"dir": plates_a_fix05, "idx": 1, "out": "eodd/lab-atrium.webp"},
        {"dir": plates_a, "idx": 6, "out": "eodd/darkroom-console.webp"},
        {"dir": plates_a, "idx": 7, "out": "eodd/eval-booth.webp"},
        {"dir": plates_b, "idx": 1, "out": "minimal-design/drafting-table.webp"},
        {"dir": plates_b, "idx": 2, "out": "minimal-design/optical-lightbox.webp"},
        {"dir": plates_b, "idx": 3, "out": "minimal-design/qc-bench.webp"},
        {"dir": plates_b, "idx": 4, "out": "cyber-newspaper/wire-room.webp"},
        {"dir": plates_b, "idx": 5, "out": "cyber-newspaper/press-debug.webp"},
        {"dir": plates_b_fix06, "idx": 1, "out": "pet-bench/park-walkway.webp"},
        {"dir": plates_b, "idx": 7, "out": "pet-bench/shade-plaza.webp", "crop_box": (0, 48, 2544, 1479)},
        {"dir": plates_b_fix08, "idx": 1, "out": "pet-bench/dusk-pavilion.webp"},
    ]

    cutout_specs: List[Dict[str, Any]] = [
        {"dir": white_dir, "idx": 1, "out": "layers/kkh-near.webp", "mode": "white", "bleed": (234, 228, 215), "req_anchor": ["left"], "role": "near"},
        {"dir": white_dir, "idx": 2, "out": "layers/eodd-near.webp", "mode": "white", "bleed": (13, 13, 12), "crop_box": (224, 108, 2544, 1413), "req_anchor": ["left"], "role": "near"},
        {"dir": white_dir, "idx": 3, "out": "layers/md-mid.webp", "mode": "white", "bleed": (234, 228, 215), "req_anchor_any": ["bottom", "left"], "role": "mid"},
        {"dir": white_dir, "idx": 4, "out": "layers/md-near.webp", "mode": "white", "bleed": (234, 228, 215), "req_anchor": ["left"], "role": "near"},
        {"dir": white_dir, "idx": 5, "out": "layers/cn-near.webp", "mode": "white", "bleed": (13, 13, 12), "req_anchor": ["left"], "role": "near"},
        {"dir": white_dir, "idx": 6, "out": "layers/pb-mid.webp", "mode": "white", "bleed": (234, 228, 215), "req_anchor_any": ["bottom", "left"], "role": "mid"},
        {"dir": white_dir, "idx": 7, "out": "layers/pb-near.webp", "mode": "white", "bleed": (234, 228, 215), "luma_thresh": 212, "chroma_thresh": 26, "all_bg": True, "single_largest": True, "req_anchor": ["left"], "role": "near"},
        {"dir": black_dir, "idx": 1, "out": "layers/kkh-mid.webp", "mode": "black", "bleed": (234, 228, 215), "req_anchor_any": ["bottom", "left"], "luma_thresh": 15, "fill_holes": True, "single_largest": True, "role": "mid"},
        {"dir": black_dir, "idx": 2, "out": "layers/eodd-mid.webp", "mode": "black", "bleed": (13, 13, 12), "req_anchor_any": ["bottom", "left"], "luma_thresh": 14, "fill_holes": True, "single_largest": True, "role": "mid"},
        {"dir": black_dir, "idx": 3, "out": "layers/cn-mid.webp", "mode": "black", "bleed": (13, 13, 12), "req_anchor_any": ["bottom", "left"], "luma_thresh": 13, "fill_holes": True, "single_largest": True, "role": "mid"},
    ]

    missing: List[str] = []
    strict_failures: List[str] = []
    plate_grid_items: List[Tuple[str, Image.Image, str]] = []
    cutout_grid_items: List[Tuple[str, Image.Image, str]] = []
    plates_ok = 0
    cutouts_ok = 0

    for spec in plate_specs:
        src_file = find_scene_file(spec["dir"], spec["idx"])
        if src_file is None:
            missing.append(f"{spec['dir'].name} scene-{spec['idx']:02d} -> {spec['out']}")
            continue
        with Image.open(src_file) as raw:
            oriented = ImageOps.exif_transpose(raw).convert("RGB")
            if spec.get("crop_box"):
                oriented = oriented.crop(spec["crop_box"])
            img = resize_full_frame(oriented)
        dest = args.out / spec["out"]
        dest.parent.mkdir(parents=True, exist_ok=True)
        img.save(dest, format="WEBP", quality=86, method=6)
        kb = dest.stat().st_size / 1024.0
        print(f"[PLATE] {src_file.name} -> {spec['out']} (1920x1080, {kb:.1f} KB)")
        plate_grid_items.append((spec["out"], img.copy(), "plate"))
        plates_ok += 1

    # Preserve existing morning-table.webp and include it on plates contact sheet
    morning_path = args.out / "cyber-newspaper/morning-table.webp"
    if morning_path.exists():
        with Image.open(morning_path) as m_img:
            plate_grid_items.append(
                ("cyber-newspaper/morning-table.webp (KEEP)", m_img.convert("RGB"), "plate")
            )
    else:
        missing.append("cyber-newspaper/morning-table.webp (preserved benchmark missing!)")

    for spec in cutout_specs:
        src_file = find_scene_file(spec["dir"], spec["idx"])
        if src_file is None:
            missing.append(f"{spec['dir'].name} scene-{spec['idx']:02d} -> {spec['out']}")
            continue
        with Image.open(src_file) as raw:
            oriented = ImageOps.exif_transpose(raw).convert("RGB")
            if spec.get("crop_box"):
                oriented = oriented.crop(spec["crop_box"])
            img = resize_full_frame(oriented)

        rgba = extract_rgba_from_sweep(
            img,
            sweep=spec["mode"],
            bleed_rgb=spec["bleed"],
            luma_thresh=spec.get("luma_thresh"),
            chroma_thresh=float(spec.get("chroma_thresh", 28.0)),
            single_largest=bool(spec.get("single_largest", False)),
            erode_iters=int(spec.get("erode_iters", 2)),
            all_bg=bool(spec.get("all_bg", False)),
            fill_holes=bool(spec.get("fill_holes", False)),
        )
        dest = args.out / spec["out"]
        nbytes = save_rgba_webp(rgba, dest)
        stats = inspect_alpha_bounds(rgba, f"{spec['out']} ({nbytes / 1024:.1f} KB)")
        cutout_grid_items.append((spec["out"], Image.fromarray(rgba, "RGBA"), "rgba"))
        cutouts_ok += 1

        if spec["role"] == "mid":
            if not (40.0 <= stats["trans_pct"] <= 96.0):
                strict_failures.append(
                    f"{spec['out']} transparent%={stats['trans_pct']}% outside [40.0, 96.0]"
                )
        else:
            if not (50.0 <= stats["trans_pct"] <= 96.0):
                strict_failures.append(
                    f"{spec['out']} transparent%={stats['trans_pct']}% outside [50.0, 96.0]"
                )
        for req in spec.get("req_anchor", []):
            if req not in stats["anchored"]:
                strict_failures.append(
                    f"{spec['out']} missing required anchor '{req}' (got {stats['anchored']})"
                )
        if "req_anchor_any" in spec:
            if not any(req in stats["anchored"] for req in spec["req_anchor_any"]):
                strict_failures.append(
                    f"{spec['out']} missing any of anchors {spec['req_anchor_any']} (got {stats['anchored']})"
                )

    if plate_grid_items:
        make_contact_sheet(plate_grid_items, args.scratch / "worlds-plates-grid.png", cols=4)
    if cutout_grid_items:
        make_contact_sheet(cutout_grid_items, args.scratch / "worlds-cutouts-grid.png", cols=4)

    print(f"\nSummary: {plates_ok}/15 new plates + morning-table.webp, {cutouts_ok}/10 RGBA layers processed.")
    if missing:
        print(f"Missing ({len(missing)}):")
        for m in missing:
            print(f"  - {m}")
    if strict_failures:
        print(f"Strict Alpha/Framing Failures ({len(strict_failures)}):")
        for s in strict_failures:
            print(f"  - {s}")

    if args.strict and (missing or strict_failures):
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
