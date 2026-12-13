#!/usr/bin/env python3
"""Build the Koloq Actor Mesh logo files.

The mark is koloq's, its bar split into three round machines; the chevron does not change.
The geometry, the colours and the outlines of the words come from build_koloq_logo.py, beside
this script, which loads it: nothing of it is copied here.

Usage: build_koloq_mesh_logo.py <PlusJakartaSans[wght].ttf> <output dir>
Needs: fonttools, uharfbuzz (pip).
"""
import importlib.util
import os
import sys

TITLE = "Koloq Actor Mesh"
DOTS, RADIUS = (26, (20, 60, 100)), 12     # the machines: x, the three y; the dots' radius
SOFT_ON_DARK, SOFT_ON_LIGHT = "#94A3B8", "#475569"
SECOND = ("actor mesh", 600, -0.01, 0.5)   # the second line: words, weight, tracking, size


def load(path):
    spec = importlib.util.spec_from_file_location("koloq_logo", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def build(font_path, out):
    b = load(os.path.join(os.path.dirname(os.path.abspath(__file__)), "build_koloq_logo.py"))
    os.makedirs(out, exist_ok=True)
    chevron_paths = b.mark_paths

    def mark_paths(stroke_attr):
        fill = stroke_attr.replace("stroke=", "fill=")
        dots = "".join(f'<circle cx="{DOTS[0]}" cy="{y}" r="{RADIUS}" {fill}/>' for y in DOTS[1])
        return dots + "<path" + chevron_paths(stroke_attr).split("<path")[2]

    # The visible extent: the dots on the left, above and below; the chevron's caps on the right.
    left, top = DOTS[0] - RADIUS, DOTS[1][0] - RADIUS
    right, bottom = b.CHEVRON[0][0] + b.STROKE / 2, DOTS[1][2] + RADIUS
    b.mark_paths = mark_paths
    b.MARK_BOX = (left, top, right - left, bottom - top)

    name_d, name_w, k_top, _, k_left, upem = b.wordmark(font_path)
    b.WORD, b.WEIGHT, b.TRACKING, ratio = SECOND
    second_d, second_w, *_ = b.wordmark(font_path)

    grad = b.gradient("koloq-mesh", 0, 0, 120, 120)
    g_attr = 'stroke="url(#koloq-mesh)"'

    def write(name, w, h, body):
        with open(os.path.join(out, name), "w") as f:
            f.write(b.svg(w, h, body, TITLE))

    # The lockup, the name's font size being 100: the mark is as tall as the two lines.
    ws = 100.0 / upem
    cap = k_top * ws
    leading = 70.0                         # from the name's baseline to the second line's
    mark_h = cap + leading
    pad = b.STROKE / b.MARK_BOX[3] * mark_h

    def lockup(name, name_fill, second_fill, attr, defs):
        mark, mark_w = b.mark_group(pad, pad, mark_h, attr)
        x = pad + mark_w + 0.3 * mark_h
        s2 = ws * ratio
        w = x + max((name_w - k_left) * ws, second_w * s2) + pad
        body = (f'<defs>{defs}</defs>' if defs else "") + mark
        body += (f'<g transform="translate({x - k_left * ws:.3f} {pad + cap:.3f}) scale({ws:.5f})">'
                 f'<path d="{name_d}" fill="{name_fill}"/></g>'
                 f'<g transform="translate({x:.3f} {pad + cap + leading:.3f}) scale({s2:.5f})">'
                 f'<path d="{second_d}" fill="{second_fill}"/></g>')
        write(name, w, mark_h + 2 * pad, body)

    lockup("koloq_mesh_logo_dark.svg", b.TEXT_ON_DARK, SOFT_ON_DARK, g_attr, grad)
    lockup("koloq_mesh_logo_light.svg", b.TEXT_ON_LIGHT, SOFT_ON_LIGHT, g_attr, grad)
    lockup("koloq_mesh_logo_mono_black.svg", "#000000", "#000000", 'stroke="#000000"', "")
    lockup("koloq_mesh_logo_mono_white.svg", "#FFFFFF", "#FFFFFF", 'stroke="#FFFFFF"', "")

    def mark_file(name, attr, defs, size=512, inner=0.70, tile=False):
        m = size * inner
        mark, _ = b.mark_group((size - m * b.MARK_BOX[2] / b.MARK_BOX[3]) / 2, (size - m) / 2, m, attr)
        body = f'<defs>{defs}</defs>' if defs else ""
        if tile:
            body += (f'<rect width="{size}" height="{size}" rx="112" fill="{b.BG_DARK}"/>'
                     f'<rect x="1.5" y="1.5" width="{size - 3}" height="{size - 3}" rx="110.5" '
                     'fill="none" stroke="#1E293B" stroke-width="3"/>')
        write(name, size, size, body + mark)

    mark_file("koloq_mesh_mark.svg", g_attr, grad)
    mark_file("koloq_mesh_mark_mono_black.svg", 'stroke="#000000"', "")
    mark_file("koloq_mesh_mark_mono_white.svg", 'stroke="#FFFFFF"', "")
    mark_file("koloq_mesh_app_icon.svg", g_attr, grad, inner=0.62, tile=True)
    mark_file("koloq_mesh_favicon.svg", g_attr, grad, size=64, inner=0.86)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    build(*sys.argv[1:])
