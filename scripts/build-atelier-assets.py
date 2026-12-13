#!/usr/bin/env python3
"""Build 2.5D parallax plates and zero-halo RGBA WebP layers from Flow stills.

Inputs under C:\\Users\\20769\\flow-mcp-out\\:
  - YYAtelierPlates       (scenes 1..4) -> opaque 1920x1080 WebP plates
  - YYAtelierCutoutsWhite (scenes 1..7) -> zero-halo RGBA cutouts from #FFFFFF sweep
  - YYAtelierCutoutsBlack (scenes 1..6) -> zero-halo RGBA cutouts from #050505 sweep

Outputs:
  - public/images/atelier/*.webp (18 files)
  - Visual contact sheet under scratch/atelier-assets-grid.png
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
DEFAULT_OUT_ROOT = REPO_ROOT / "public" / "images" / "atelier"
DEFAULT_GRID_PATH = Path(
    r"C:\Users\20769\.gemini\antigravity\brain\97cf8460-2207-465b-8ead-eec408a6d43a\scratch\atelier-assets-grid.png"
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
    fg_raw: np.ndarray, min_frac: float = 0.0025, single_largest: bool = False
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
) -> np.ndarray:
    """Segment subject from flat white or black studio sweep with zero-halo RGB decontamination."""
    rgb = np.asarray(rgb_img.convert("RGB"), dtype=np.float32)
    L = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
    chroma = rgb.max(axis=-1) - rgb.min(axis=-1)

    if sweep == "white":
        thresh = 228.0 if luma_thresh is None else float(luma_thresh)
        bg_candidate = (L > thresh) & (chroma < chroma_thresh)
    elif sweep == "black":
        thresh = 62.0 if luma_thresh is None else float(luma_thresh)
        bg_candidate = (L < thresh) & (chroma < chroma_thresh + 8.0)
    else:
        raise ValueError(f"Unknown sweep: {sweep}")

    bg_mask = border_connected_bg(bg_candidate)
    fg_mask = keep_significant_components(~bg_mask, single_largest=single_largest)

    core_mask = ndimage.binary_erosion(fg_mask, iterations=erode_iters)
    outer_mask = ndimage.binary_dilation(fg_mask, iterations=2)
    ring_mask = outer_mask & ~core_mask

    alpha = np.where(core_mask, 1.0, 0.0).astype(np.float32)
    if sweep == "white":
        bg_score = np.clip((248.0 - L[ring_mask]) / 46.0, 0.0, 1.0)
        chroma_score = np.clip(chroma[ring_mask] / 24.0, 0.0, 1.0)
        alpha[ring_mask] = np.maximum(bg_score, chroma_score)
    else:
        t_val = 62.0 if luma_thresh is None else float(luma_thresh)
        lo = max(14.0, t_val - 12.0)
        hi = lo + 48.0
        alpha[ring_mask] = np.clip((L[ring_mask] - lo) / (hi - lo), 0.0, 1.0)

    alpha = ndimage.gaussian_filter(alpha, sigma=0.6)
    alpha[core_mask] = 1.0
    alpha[~outer_mask] = 0.0

    # Zero-halo RGB decontamination: replace semi-transparent edge RGB from nearest interior core pixel
    if np.any(core_mask):
        _, nearest_idx = ndimage.distance_transform_edt(~core_mask, return_indices=True)
        decontam = (~core_mask) & (alpha > 0.004)
        rgb = rgb.copy()
        rgb[decontam] = rgb[nearest_idx[0][decontam], nearest_idx[1][decontam]]

    # Fill completely transparent exterior with bleed_rgb so GPU bilinear filtering avoids halos
    trans_mask = alpha <= 0.004
    rgb[trans_mask, 0] = bleed_rgb[0]
    rgb[trans_mask, 1] = bleed_rgb[1]
    rgb[trans_mask, 2] = bleed_rgb[2]
    alpha[trans_mask] = 0.0

    rgba = np.zeros((rgb.shape[0], rgb.shape[1], 4), dtype=np.uint8)
    rgba[..., :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    rgba[..., 3] = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)
    return rgba


def crop_and_resize_rgba(
    rgba: np.ndarray, bleed_rgb: Tuple[int, int, int], max_dim: int, pad: int = 16
) -> np.ndarray:
    alpha = rgba[..., 3]
    ys, xs = np.where(alpha > 4)
    if len(ys) == 0 or len(xs) == 0:
        return rgba
    y0 = max(0, int(ys.min()) - pad)
    y1 = min(rgba.shape[0], int(ys.max()) + 1 + pad)
    x0 = max(0, int(xs.min()) - pad)
    x1 = min(rgba.shape[1], int(xs.max()) + 1 + pad)
    cropped = rgba[y0:y1, x0:x1]

    pil_img = Image.fromarray(cropped, mode="RGBA")
    w, h = pil_img.size
    if max(w, h) > max_dim:
        scale = max_dim / float(max(w, h))
        nw = max(1, round(w * scale))
        nh = max(1, round(h * scale))
        pil_img = pil_img.resize((nw, nh), Image.Resampling.LANCZOS)
        arr = np.asarray(pil_img).copy()
        trans = arr[..., 3] == 0
        arr[trans, :3] = bleed_rgb
        return arr
    return np.asarray(pil_img)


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
    col_solid = (a > 240).sum(axis=0) / float(h)
    row_solid = (a > 240).sum(axis=1) / float(w)

    # Check outer 4px edges for border anchoring
    b_l = float((a[:, :4] > 200).mean())
    b_r = float((a[:, -4:] > 200).mean())
    b_t = float((a[:4, :] > 200).mean())
    b_b = float((a[-4:, :] > 200).mean())
    anchored = [
        k
        for k, val in [("left", b_l), ("right", b_r), ("top", b_t), ("bottom", b_b)]
        if val > 0.06
    ]

    def span(fracs: np.ndarray, thresh: float) -> Optional[Tuple[float, float]]:
        idx = np.where(fracs > thresh)[0]
        if len(idx) == 0:
            return None
        return (round(100.0 * idx[0] / len(fracs), 2), round(100.0 * idx[-1] / len(fracs), 2))

    # Longest contiguous solid >85% run
    def longest_run_pct(fracs: np.ndarray, thresh: float) -> float:
        mask = fracs > thresh
        best = 0
        cur = 0
        for v in mask:
            if v:
                cur += 1
                best = max(best, cur)
            else:
                cur = 0
        return round(100.0 * best / max(1, len(fracs)), 2)

    vis_x = span(col_vis, 0.05)
    vis_y = span(row_vis, 0.05)
    sol_x = span(col_solid, 0.85)
    sol_y = span(row_solid, 0.85)
    sol_x_run = longest_run_pct(col_solid, 0.85)
    sol_y_run = longest_run_pct(row_solid, 0.85)

    anchor_str = ", ".join(anchored) if anchored else "NONE (centered object)"
    print(f"  {name}: {w}x{h}, transparent={trans_pct}%, anchored=[{anchor_str}]")
    if vis_x:
        print(f"    visible X span (>5%): {vis_x[0]:.2f}% .. {vis_x[1]:.2f}%")
    if vis_y:
        print(f"    visible Y span (>5%): {vis_y[0]:.2f}% .. {vis_y[1]:.2f}%")
    if sol_x:
        print(f"    solid X band (>85%):  {sol_x[0]:.2f}% .. {sol_x[1]:.2f}% (contiguous={sol_x_run:.2f}%)")
    if sol_y:
        print(f"    solid Y band (>85%):  {sol_y[0]:.2f}% .. {sol_y[1]:.2f}% (contiguous={sol_y_run:.2f}%)")

    return {
        "name": name,
        "w": w,
        "h": h,
        "trans_pct": trans_pct,
        "anchored": anchored,
        "vis_x": vis_x,
        "vis_y": vis_y,
        "sol_x": sol_x,
        "sol_y": sol_y,
        "sol_x_run": sol_x_run,
        "sol_y_run": sol_y_run,
    }


def make_contact_sheet(items: List[Tuple[str, Image.Image, str]], out_path: Path) -> None:
    """Render visual contact sheet compositing RGBA cutouts onto split Obsidian/Cotton sweep."""
    cols = 4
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
            bg = Image.new("RGB", (cell_w, thumb_h), (13, 13, 12))
            cotton = Image.new("RGB", (cell_w // 2, thumb_h), (234, 228, 215))
            bg.paste(cotton, (cell_w // 2, 0))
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
    print(f"\nContact sheet written -> {out_path}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Build Atelier 2.5D plates and RGBA cutouts.")
    parser.add_argument("--src", type=Path, default=DEFAULT_SRC_ROOT)
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT_ROOT)
    parser.add_argument("--grid", type=Path, default=DEFAULT_GRID_PATH)
    parser.add_argument("--strict", action="store_true")
    args = parser.parse_args()

    plates_dir = args.src / "YYAtelierPlates"
    white_dir = args.src / "YYAtelierCutoutsWhite"
    black_dir = args.src / "YYAtelierCutoutsBlack"

    specs: List[Dict[str, Any]] = [
        # Batch A: 4 opaque 16:9 base plates
        {"dir": plates_dir, "idx": 1, "out": "s1-cover-bg.webp", "mode": "opaque"},
        {"dir": plates_dir, "idx": 2, "out": "s2-plinth-bg.webp", "mode": "opaque"},
        {"dir": plates_dir, "idx": 3, "out": "s4-atelier-bg.webp", "mode": "opaque"},
        {"dir": plates_dir, "idx": 4, "out": "s5-specimens-bg.webp", "mode": "opaque"},
        # Batch B: 7 white-sweep RGBA cutouts
        {"dir": white_dir, "idx": 1, "out": "s1-cover-mid.webp", "mode": "white", "bleed": (13, 13, 12), "fit": "full", "req_anchor": ["bottom"]},
        {"dir": white_dir, "idx": 2, "out": "s1-cover-near.webp", "mode": "white", "bleed": (13, 13, 12), "fit": "full", "req_anchor_any": ["left", "bottom"]},
        {"dir": white_dir, "idx": 3, "out": "obj-pillar-1.webp", "mode": "white", "bleed": (234, 228, 215), "fit": "crop", "max_dim": 1100},
        {"dir": white_dir, "idx": 4, "out": "obj-pillar-2.webp", "mode": "white", "bleed": (234, 228, 215), "fit": "crop", "max_dim": 1100},
        {"dir": white_dir, "idx": 5, "out": "obj-pillar-3.webp", "mode": "white", "bleed": (234, 228, 215), "fit": "crop", "max_dim": 1100},
        {"dir": white_dir, "idx": 6, "out": "wipe-kraft-vertical.webp", "mode": "white", "bleed": (28, 25, 22), "fit": "full", "req_anchor": ["top", "bottom"], "min_solid_x": 12.0, "erode_iters": 3},
        {"dir": white_dir, "idx": 7, "out": "wipe-ruler-horizontal.webp", "mode": "white", "bleed": (20, 20, 19), "fit": "full", "req_anchor": ["left", "right"], "min_solid_y": 12.0},
        # Batch C: 6 black-sweep RGBA cutouts (scene 3 splits into 2 files)
        {"dir": black_dir, "idx": 1, "out": "s2-plinth-near.webp", "mode": "black", "bleed": (234, 228, 215), "fit": "full", "req_anchor_any": ["top", "right"]},
        {"dir": black_dir, "idx": 2, "out": "s4-atelier-near.webp", "mode": "black", "bleed": (13, 13, 12), "fit": "full", "req_anchor_any": ["right", "bottom"]},
        {"dir": black_dir, "idx": 3, "out": "wipe-folios", "mode": "split_black", "bleed": (230, 224, 211), "fit": "full"},
        {"dir": black_dir, "idx": 4, "out": "spec-kkh.webp", "mode": "black", "bleed": (234, 228, 215), "fit": "crop", "max_dim": 900, "luma_thresh": 64, "single_largest": True, "forbid_anchor": True},
        {"dir": black_dir, "idx": 5, "out": "spec-eodd.webp", "mode": "black", "bleed": (234, 228, 215), "fit": "crop", "max_dim": 900, "luma_thresh": 80, "single_largest": True, "forbid_anchor": True},
        {"dir": black_dir, "idx": 6, "out": "spec-md.webp", "mode": "black", "bleed": (234, 228, 215), "fit": "crop", "max_dim": 900, "luma_thresh": 88, "single_largest": True, "forbid_anchor": True},
    ]

    missing: List[str] = []
    strict_failures: List[str] = []
    grid_items: List[Tuple[str, Image.Image, str]] = []
    converted = 0

    for spec in specs:
        src_file = find_scene_file(spec["dir"], spec["idx"])
        if src_file is None:
            missing.append(f"{spec['dir'].name} scene-{spec['idx']:02d} -> {spec['out']}")
            continue

        with Image.open(src_file) as raw:
            img = resize_full_frame(ImageOps.exif_transpose(raw).convert("RGB"))

        mode = spec["mode"]
        if mode == "opaque":
            dest = args.out / spec["out"]
            dest.parent.mkdir(parents=True, exist_ok=True)
            img.save(dest, format="WEBP", quality=88, method=6)
            kb = dest.stat().st_size / 1024.0
            print(f"[PLATE] {src_file.name} -> {spec['out']} (1920x1080, {kb:.1f} KB)")
            grid_items.append((spec["out"], img.copy(), "plate"))
            converted += 1
            continue

        bleed = spec["bleed"]
        if mode == "split_black":
            rgba = extract_rgba_from_sweep(img, "black", bleed, luma_thresh=48.0)
            h_img, w_img = rgba.shape[:2]
            mid_x = w_img // 2

            # Normalize each half to bleed 100% flush to top, bottom, and outer edge while preserving deckled inner seam
            def build_full_bleed_folio(side: str, target_inner_frac: float) -> np.ndarray:
                raw_half = rgba.copy()
                if side == "left":
                    raw_half[:, mid_x:, :3] = bleed
                    raw_half[:, mid_x:, 3] = 0
                else:
                    raw_half[:, :mid_x, :3] = bleed
                    raw_half[:, :mid_x, 3] = 0

                solid = raw_half[..., 3] > 210
                # Trim top/bottom rows where folio is not full width yet so top & bottom edges are 100% solid
                row_cov = solid.mean(axis=1)
                full_rows = np.where(row_cov >= row_cov.max() * 0.90)[0]
                y0, y1 = (int(full_rows[0]), int(full_rows[-1]) + 1) if len(full_rows) else (0, h_img)

                if side == "left":
                    solid_cols = np.where(solid[y0:y1, :].mean(axis=0) > 0.85)[0]
                    outer_x0 = int(solid_cols.min()) if len(solid_cols) else 0
                    inner_x1 = min(w_img, int(solid_cols.max()) + 28) if len(solid_cols) else mid_x
                    patch = Image.fromarray(raw_half[y0:y1, outer_x0:inner_x1], mode="RGBA")
                    target_w = int(round(w_img * target_inner_frac))
                    stretched = np.asarray(patch.resize((target_w, h_img), Image.Resampling.LANCZOS)).copy()
                    out = np.zeros((h_img, w_img, 4), dtype=np.uint8)
                    out[..., :3] = bleed
                    out[:, :target_w, :] = stretched
                    return out
                else:
                    solid_cols = np.where(solid[y0:y1, :].mean(axis=0) > 0.85)[0]
                    inner_x0 = max(0, int(solid_cols.min()) - 28) if len(solid_cols) else mid_x
                    outer_x1 = int(solid_cols.max()) + 1 if len(solid_cols) else w_img
                    patch = Image.fromarray(raw_half[y0:y1, inner_x0:outer_x1], mode="RGBA")
                    target_w = int(round(w_img * (1.0 - target_inner_frac)))
                    stretched = np.asarray(patch.resize((target_w, h_img), Image.Resampling.LANCZOS)).copy()
                    out = np.zeros((h_img, w_img, 4), dtype=np.uint8)
                    out[..., :3] = bleed
                    out[:, w_img - target_w :, :] = stretched
                    return out

            left_rgba = build_full_bleed_folio("left", 0.53)
            right_rgba = build_full_bleed_folio("right", 0.47)

            for side_name, side_arr, req_edges in [
                ("wipe-folios-left.webp", left_rgba, ["left", "top", "bottom"]),
                ("wipe-folios-right.webp", right_rgba, ["right", "top", "bottom"]),
            ]:
                dest = args.out / side_name
                nbytes = save_rgba_webp(side_arr, dest)
                stats = inspect_alpha_bounds(side_arr, f"{side_name} ({nbytes/1024:.1f} KB)")
                for req in req_edges:
                    if req not in stats["anchored"]:
                        strict_failures.append(f"{side_name} missing required anchor '{req}' (got {stats['anchored']})")
                grid_items.append((side_name, Image.fromarray(side_arr, "RGBA"), "rgba"))
                converted += 1
            continue

        rgba = extract_rgba_from_sweep(
            img,
            sweep=mode,
            bleed_rgb=bleed,
            luma_thresh=spec.get("luma_thresh"),
            single_largest=bool(spec.get("single_largest", False)),
            erode_iters=int(spec.get("erode_iters", 2)),
        )
        if spec["fit"] == "crop":
            rgba = crop_and_resize_rgba(rgba, bleed, max_dim=spec["max_dim"], pad=16)

        dest = args.out / spec["out"]
        nbytes = save_rgba_webp(rgba, dest)
        stats = inspect_alpha_bounds(rgba, f"{spec['out']} ({nbytes/1024:.1f} KB)")
        grid_items.append((spec["out"], Image.fromarray(rgba, "RGBA"), "rgba"))
        converted += 1

        if stats["trans_pct"] > 99.2 or stats["trans_pct"] < 5.0:
            strict_failures.append(f"{spec['out']} suspicious transparent%={stats['trans_pct']}% (check sweep extraction)")
        if spec.get("forbid_anchor") and stats["anchored"]:
            strict_failures.append(f"{spec['out']} centered cutout touched outer border: {stats['anchored']}")
        for req in spec.get("req_anchor", []):
            if req not in stats["anchored"]:
                strict_failures.append(f"{spec['out']} missing required anchor '{req}' (got {stats['anchored']})")
        if "req_anchor_any" in spec:
            if not any(req in stats["anchored"] for req in spec["req_anchor_any"]):
                strict_failures.append(
                    f"{spec['out']} missing any of anchors {spec['req_anchor_any']} (got {stats['anchored']})"
                )
        if "min_solid_x" in spec and stats["sol_x_run"] < spec["min_solid_x"]:
            strict_failures.append(
                f"{spec['out']} contiguous solid X band {stats['sol_x_run']}% < {spec['min_solid_x']}%"
            )
        if "min_solid_y" in spec and stats["sol_y_run"] < spec["min_solid_y"]:
            strict_failures.append(
                f"{spec['out']} contiguous solid Y band {stats['sol_y_run']}% < {spec['min_solid_y']}%"
            )

    if grid_items:
        make_contact_sheet(grid_items, args.grid)

    print(f"\nSummary: processed {converted} / 18 target Atelier assets.")
    if missing:
        print(f"Missing ({len(missing)}):")
        for m in missing:
            print(f"  - {m}")
    if strict_failures:
        print(f"Alpha/Framing Checks ({len(strict_failures)}):")
        for s in strict_failures:
            print(f"  - {s}")

    if args.strict and (missing or strict_failures):
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
