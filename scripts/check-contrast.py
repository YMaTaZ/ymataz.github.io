#!/usr/bin/env python3
"""Python port of DemoLab's WCAG 2.1 pixel-contrast auditor for rendered screenshots."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
from PIL import Image
from scipy import ndimage

HEX_RE = re.compile(r"^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$", re.I)
RGB_RE = re.compile(
    r"^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$", re.I
)
WEIGHT_MAP = {"normal": 400, "bold": 700, "bolder": 700, "lighter": 300}

LIN_LUT = np.array(
    [
        (i / 255.0) / 12.92 if (i / 255.0) <= 0.03928 else (((i / 255.0) + 0.055) / 1.055) ** 2.4
        for i in range(256)
    ],
    dtype=np.float64,
)


def rgb_luma(r: int, g: int, b: int) -> float:
    return float(0.2126 * LIN_LUT[r] + 0.7152 * LIN_LUT[g] + 0.0722 * LIN_LUT[b])


def wcag_ratio(l1: np.ndarray | float, l2: np.ndarray | float) -> np.ndarray | float:
    return (np.maximum(l1, l2) + 0.05) / (np.minimum(l1, l2) + 0.05)


def parse_css_color(raw: str) -> Tuple[int, int, int, float]:
    s = str(raw or "").strip()
    m_hex = HEX_RE.match(s)
    if m_hex:
        h = m_hex.group(1)
        if len(h) <= 4:
            h = "".join(ch * 2 for ch in h)
        r = int(h[0:2], 16)
        g = int(h[2:4], 16)
        b = int(h[4:6], 16)
        a = int(h[6:8], 16) / 255.0 if len(h) == 8 else 1.0
        return r, g, b, a
    m_rgb = RGB_RE.match(s)
    if m_rgb:
        r = int(round(float(m_rgb.group(1))))
        g = int(round(float(m_rgb.group(2))))
        b = int(round(float(m_rgb.group(3))))
        a = float(m_rgb.group(4)) if m_rgb.group(4) is not None else 1.0
        return r, g, b, max(0.0, min(1.0, a))
    raise ValueError(f"Unsupported CSS color format: {s!r}")


def resolve_box_pixels(region: Dict[str, Any], img_w: int, img_h: int) -> Tuple[int, int, int, int]:
    if all(k in region for k in ("x0", "y0", "x1", "y1")):
        x0, y0, x1, y1 = (float(region[k]) for k in ("x0", "y0", "x1", "y1"))
        if max(abs(x0), abs(y0), abs(x1), abs(y1)) <= 1.05:
            x0 *= img_w
            x1 *= img_w
            y0 *= img_h
            y1 *= img_h
    else:
        x, y, w, h = (float(region[k]) for k in ("x", "y", "w", "h"))
        if max(abs(x), abs(y), abs(w), abs(h)) <= 1.05:
            x *= img_w
            w *= img_w
            y *= img_h
            h *= img_h
        x0, y0, x1, y1 = x, y, x + w, y + h
    ix0 = max(0, min(img_w - 2, int(round(x0))))
    iy0 = max(0, min(img_h - 2, int(round(y0))))
    ix1 = max(ix0 + 2, min(img_w, int(round(x1))))
    iy1 = max(iy0 + 2, min(img_h, int(round(y1))))
    return ix0, iy0, ix1, iy1


def patch_bg_stats(
    rgb: np.ndarray,
    x0: int,
    y0: int,
    x1: int,
    y1: int,
    fg_rgb: Tuple[int, int, int],
    fg_alpha: float,
    fg_luma: float,
) -> Dict[str, Any]:
    patch_2d = rgb[y0:y1, x0:x1].astype(np.float64)
    total = patch_2d.shape[0] * patch_2d.shape[1]
    if total == 0:
        return {"ratios": np.array([1.0]), "std": 0.0, "med_bg_rgb": [0, 0, 0]}

    patch = patch_2d.reshape(-1, 3)
    fr, fg, fb = fg_rgb
    translucent = fg_alpha < 0.999
    if translucent:
        med = np.median(patch, axis=0)
        mr = fg_alpha * fr + (1.0 - fg_alpha) * med[0]
        mg = fg_alpha * fg + (1.0 - fg_alpha) * med[1]
        mb = fg_alpha * fb + (1.0 - fg_alpha) * med[2]
    else:
        mr, mg, mb = float(fr), float(fg), float(fb)

    dr = patch[:, 0] - mr
    dg = patch[:, 1] - mg
    db = patch[:, 2] - mb
    bg_mask = (dr * dr + dg * dg + db * db) > (38.0 * 38.0)

    if not translucent and patch_2d.shape[0] >= 7 and patch_2d.shape[1] >= 7:
        ru8_all = np.clip(patch_2d[..., 0], 0, 255).astype(np.uint8)
        gu8_all = np.clip(patch_2d[..., 1], 0, 255).astype(np.uint8)
        bu8_all = np.clip(patch_2d[..., 2], 0, 255).astype(np.uint8)
        luma_2d = 0.2126 * LIN_LUT[ru8_all] + 0.7152 * LIN_LUT[gu8_all] + 0.0722 * LIN_LUT[bu8_all]
        is_dark_fg = fg_luma < float(np.median(luma_2d))
        bg_est = ndimage.percentile_filter(luma_2d, 85 if is_dark_fg else 15, size=7)
        fringe_mask = (
            ((fg_luma < bg_est) & (luma_2d < bg_est - 0.05) & (luma_2d >= fg_luma - 0.05))
            | ((fg_luma > bg_est) & (luma_2d > bg_est + 0.05) & (luma_2d <= fg_luma + 0.05))
        ).ravel()
        bg_mask = bg_mask & ~fringe_mask

    bg_pixels = patch if int(bg_mask.sum()) < max(20, int(0.35 * total)) else patch[bg_mask]

    ru8 = bg_pixels[:, 0].astype(np.uint8)
    gu8 = bg_pixels[:, 1].astype(np.uint8)
    bu8 = bg_pixels[:, 2].astype(np.uint8)
    bg_lumas = 0.2126 * LIN_LUT[ru8] + 0.7152 * LIN_LUT[gu8] + 0.0722 * LIN_LUT[bu8]

    if translucent:
        er = np.round(fg_alpha * fr + (1.0 - fg_alpha) * bg_pixels[:, 0]).astype(np.uint8)
        eg = np.round(fg_alpha * fg + (1.0 - fg_alpha) * bg_pixels[:, 1]).astype(np.uint8)
        eb = np.round(fg_alpha * fb + (1.0 - fg_alpha) * bg_pixels[:, 2]).astype(np.uint8)
        eff_lumas = 0.2126 * LIN_LUT[er] + 0.7152 * LIN_LUT[eg] + 0.0722 * LIN_LUT[eb]
    else:
        eff_lumas = fg_luma

    ratios = np.sort(wcag_ratio(eff_lumas, bg_lumas))
    std = float(np.std(bg_lumas))
    med_rgb = [int(round(float(np.median(bg_pixels[:, c])))) for c in range(3)]
    return {"ratios": ratios, "std": std, "med_bg_rgb": med_rgb}


def check_pixel_contrast(
    image_path: Path,
    regions: List[Dict[str, Any]],
    max_luma_std: float = 0.20,
    min_ratio_override: Optional[float] = None,
    worst_factor: float = 0.85,
) -> bool:
    with Image.open(image_path) as im:
        rgb = np.asarray(im.convert("RGB"), dtype=np.uint8)
    img_h, img_w = rgb.shape[:2]
    print(f"Pixel-contrast audit on {image_path.name} ({img_w}x{img_h}):")

    all_passed = True
    for reg in regions:
        label = str(reg.get("label", "text"))
        fr, fg, fb, fg_alpha = parse_css_color(reg["color"])
        fg_rgb = (fr, fg, fb)

        fs_raw = str(reg.get("fontSize", 16)).strip().rstrip("pxPX")
        font_size = float(fs_raw) if fs_raw else 16.0
        fw_raw = str(reg.get("fontWeight", 400)).strip().lower()
        font_weight = WEIGHT_MAP[fw_raw] if fw_raw in WEIGHT_MAP else int(round(float(fw_raw)))

        is_large = font_size >= 24.0 or (font_size >= 18.66 and font_weight >= 700)
        req_ratio = (
            min_ratio_override
            if min_ratio_override is not None
            else float(reg["minRatio"])
            if reg.get("minRatio") is not None
            else (3.0 if is_large else 4.5)
        )
        req_worst = req_ratio * worst_factor

        x0, y0, x1, y1 = resolve_box_pixels(reg, img_w, img_h)
        fg_luma = rgb_luma(fr, fg, fb)
        main = patch_bg_stats(rgb, x0, y0, x1, y1, fg_rgb, fg_alpha, fg_luma)
        med_ratio = float(np.percentile(main["ratios"], 50))
        worst_p15 = float(np.percentile(main["ratios"], 15))
        bg_std = main["std"]

        box_w, box_h = x1 - x0, y1 - y0
        bot_y0 = max(y0, min(y1 - 2, y0 + int(round(box_h * 0.7))))
        bot = patch_bg_stats(rgb, x0, bot_y0, x1, y1, fg_rgb, fg_alpha, fg_luma)
        last_line_med = float(np.percentile(bot["ratios"], 50))
        last_line_p20 = float(np.percentile(bot["ratios"], 20))

        worst_cell_med = med_ratio
        if box_w >= 30 and box_h >= 16:
            cols = 3 if box_w >= 90 else 2
            for r in range(2):
                cy0 = y0 + int(round((box_h * r) / 2.0))
                cy1 = y0 + int(round((box_h * (r + 1)) / 2.0))
                for c in range(cols):
                    cx0 = x0 + int(round((box_w * c) / float(cols)))
                    cx1 = x0 + int(round((box_w * (c + 1)) / float(cols)))
                    if cx1 > cx0 and cy1 > cy0:
                        cell = patch_bg_stats(rgb, cx0, cy0, cx1, cy1, fg_rgb, fg_alpha, fg_luma)
                        worst_cell_med = min(worst_cell_med, float(np.percentile(cell["ratios"], 50)))

        reasons: List[str] = []
        if med_ratio < req_ratio:
            reasons.append(f"median {med_ratio:.2f}:1 < {req_ratio:.2f}:1")
        if worst_p15 < req_worst:
            reasons.append(f"worst-15% {worst_p15:.2f}:1 < {req_worst:.2f}:1")
        if worst_cell_med < req_worst:
            reasons.append(f"worst-subcell {worst_cell_med:.2f}:1 < {req_worst:.2f}:1")
        if last_line_p20 < req_worst:
            reasons.append(f"last-line(bot-30%) {last_line_p20:.2f}:1 < {req_worst:.2f}:1")
        if not reg.get("allowBusyBg") and bg_std > max_luma_std:
            reasons.append(f"crosses horizon/busy edge (bg_std={bg_std:.2f} > {max_luma_std:.2f})")

        metrics = (
            f"med={med_ratio:.2f}:1 cell_min={worst_cell_med:.2f}:1 "
            f"p15={worst_p15:.2f}:1 last_line={last_line_med:.2f}:1(p20={last_line_p20:.2f}:1) std={bg_std:.2f}"
        )
        if reasons:
            all_passed = False
            fg_tag = ", ".join(str(v) for v in fg_rgb)
            if fg_alpha < 0.999:
                fg_tag += f", a={fg_alpha:.2f}"
            print(
                f"  [FAIL] {label} ({round(font_size)}px, box={x0},{y0}..{x1},{y1}): "
                f"fg=({fg_tag}) bg_med={main['med_bg_rgb']} | {metrics} -> {'; '.join(reasons)}"
            )
        else:
            print(f"  [PASS] {label} ({round(font_size)}px, box={x0},{y0}..{x1},{y1}): {metrics}")

    print("PIXEL-CONTRAST AUDIT PASSED." if all_passed else "PIXEL-CONTRAST AUDIT FAILED.")
    return all_passed


def main() -> int:
    parser = argparse.ArgumentParser(description="Audit WCAG 2.1 pixel contrast on screenshot.")
    parser.add_argument("--image", required=True, type=Path)
    parser.add_argument("--boxes", required=True, type=Path)
    parser.add_argument("--max-luma-std", type=float, default=0.20)
    parser.add_argument("--min-ratio", type=float, default=None)
    args = parser.parse_args()

    payload = json.loads(args.boxes.read_text(encoding="utf-8"))
    regions = payload["boxes"] if isinstance(payload, dict) and "boxes" in payload else payload
    if not isinstance(regions, list) or len(regions) == 0:
        print(f"Error: no boxes in {args.boxes}", file=sys.stderr)
        return 1

    ok = check_pixel_contrast(
        args.image,
        regions,
        max_luma_std=args.max_luma_std,
        min_ratio_override=args.min_ratio,
    )
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
