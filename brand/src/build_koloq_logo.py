#!/usr/bin/env python3
"""Build the koloq logo files from their geometry.

The mark is drawn from its geometry below; the wordmark "koloq" is Plus Jakarta Sans
ExtraBold (800), shaped with HarfBuzz and converted to outlines, so that no file depends
on the font being installed.

Usage: build_koloq_logo.py <PlusJakartaSans[wght].ttf> <output dir>
Needs: fonttools, uharfbuzz (pip).
"""
import os
import sys

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

# --- the brand ---------------------------------------------------------------------------
CYAN, COBALT, PURPLE = "#00F0FF", "#0052FF", "#7928CA"
BG_DARK, SURFACE_DARK = "#0B0F19", "#111827"
TEXT_ON_DARK, TEXT_ON_LIGHT = "#F8FAFC", "#0F172A"

WORD = "koloq"
WEIGHT = 800
TRACKING = -0.045  # em, the wordmark's letter spacing

# --- the mark, piste A2, in a 120 x 120 design box -----------------------------------------
# A bar and a chevron, the chevron's point a thin gap away from the bar: read as K and as "|<".
STROKE = 17
BAR = (26, 16, 104)                  # x, y top, y bottom (centre line)
CHEVRON = ((94, 20), (54, 60), (94, 100))
# The visible extent, round caps included: x 17.5..100, y 7.5..112.5.
MARK_BOX = (17.5, 7.5, 100.0 - 17.5, 112.5 - 7.5)   # x, y, width, height


def mark_paths(stroke_attr):
    x, y0, y1 = BAR
    (ax, ay), (bx, by), (cx, cy) = CHEVRON
    common = f'stroke-width="{STROKE}" stroke-linecap="round" fill="none"'
    return (f'<path d="M{x} {y0}V{y1}" {stroke_attr} {common}/>'
            f'<path d="M{ax} {ay}L{bx} {by}L{cx} {cy}" {stroke_attr} {common} stroke-linejoin="round"/>')


def gradient(gid, x0, y0, x1, y1):
    return (f'<linearGradient id="{gid}" x1="{x0:.2f}" y1="{y0:.2f}" x2="{x1:.2f}" y2="{y1:.2f}" '
            f'gradientUnits="userSpaceOnUse">'
            f'<stop offset="0" stop-color="{CYAN}"/><stop offset="0.5" stop-color="{COBALT}"/>'
            f'<stop offset="1" stop-color="{PURPLE}"/></linearGradient>')


# --- the wordmark ----------------------------------------------------------------------------
def wordmark(font_path):
    """Return (path data, width, ascender top of 'k', descender bottom of 'q') in font units,
    baseline at y = 0, y pointing down (SVG)."""
    var = TTFont(font_path)
    static = instantiateVariableFont(var, {"wght": WEIGHT})
    upem = static["head"].unitsPerEm

    blob = hb.Blob.from_file_path(font_path)
    face = hb.Face(blob)
    font = hb.Font(face)
    font.set_variations({"wght": WEIGHT})
    buf = hb.Buffer()
    buf.add_str(WORD)
    buf.guess_segment_properties()
    hb.shape(font, buf, {"kern": True, "liga": False})

    glyphset = static.getGlyphSet()
    order = static.getGlyphOrder()
    pen = SVGPathPen(glyphset)
    x = 0.0
    track = TRACKING * upem
    n = len(buf.glyph_infos)
    for i, (info, pos) in enumerate(zip(buf.glyph_infos, buf.glyph_positions)):
        name = order[info.codepoint]
        # flip y: font units point up, SVG points down
        tpen = TransformPen(pen, (1, 0, 0, -1, x + pos.x_offset, -pos.y_offset))
        glyphset[name].draw(tpen)
        x += pos.x_advance + (track if i < n - 1 else 0)
    width = x

    def bounds(ch):
        g = static.getBestCmap()[ord(ch)]
        static["glyf"][g].recalcBounds(static["glyf"])
        gl = static["glyf"][g]
        return gl.xMin, gl.yMin, gl.xMax, gl.yMax

    k_top = bounds("k")[3]
    q_bottom = bounds("q")[1]
    o_left = bounds("k")[0]
    return pen.getCommands(), width, k_top, q_bottom, o_left, upem


# --- files -------------------------------------------------------------------------------------
def svg(w, h, body, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.2f} {h:.2f}" '
            f'width="{w:.0f}" height="{h:.0f}" role="img" aria-label="{title}">'
            f'<title>{title}</title>{body}</svg>\n')


def mark_group(x, y, size, stroke_attr):
    """The mark scaled so that its visible height is `size`, its visible box at (x, y)."""
    mx, my, mw, mh = MARK_BOX
    s = size / mh
    return (f'<g transform="translate({x - mx * s:.3f} {y - my * s:.3f}) scale({s:.5f})">'
            f'{mark_paths(stroke_attr)}</g>'), mw * s


def build(font_path, out):
    os.makedirs(out, exist_ok=True)
    word_d, word_w, k_top, q_bot, k_left, upem = wordmark(font_path)

    # Lockup geometry, in units where the wordmark's font size is 100.
    fs = 100.0
    ws = fs / upem
    cap = k_top * ws                 # height of the k's ascender above the baseline
    desc = -q_bot * ws               # depth of the q below the baseline
    mark_h = cap                     # the mark is as tall as the k: top of k to baseline
    gap = 0.62 * mark_h              # space between mark and word: keeps the mark from reading as a letter of the word
    pad = 0.5 * (STROKE / MARK_BOX[3]) * mark_h * 2   # clear space: half a ribbon width, x2 for safety

    def lockup(text_fill, mark_attr, defs, name, title, bg=None):
        mg, mw = mark_group(pad, pad, mark_h, mark_attr)
        word_x = pad + mw + gap - k_left * ws
        base = pad + cap
        w = word_x + k_left * ws + word_w * ws - k_left * ws + pad
        h = pad + cap + desc + pad
        body = ""
        if bg:
            body += f'<rect width="{w:.2f}" height="{h:.2f}" fill="{bg}"/>'
        body += f'<defs>{defs}</defs>' if defs else ""
        body += mg
        body += (f'<g transform="translate({word_x:.3f} {base:.3f}) scale({ws:.5f})">'
                 f'<path d="{word_d}" fill="{text_fill}"/></g>')
        open(os.path.join(out, name), "w").write(svg(w, h, body, title))

    grad = gradient("koloq-brand", 0, 0, 120, 120)
    g_attr = 'stroke="url(#koloq-brand)"'
    lockup(TEXT_ON_DARK, g_attr, grad, "koloq_logo_horizontal_dark.svg", "koloq")
    lockup(TEXT_ON_LIGHT, g_attr, grad, "koloq_logo_horizontal_light.svg", "koloq")
    lockup("#000000", 'stroke="#000000"', "", "koloq_logo_horizontal_mono_black.svg", "koloq")
    lockup("#FFFFFF", 'stroke="#FFFFFF"', "", "koloq_logo_horizontal_mono_white.svg", "koloq")

    # The mark alone, square, with its clear space.
    def mark_file(name, attr, defs, bg=None, radius=0, size=512, inner=0.70):
        m = size * inner
        mg, mw = mark_group((size - m * MARK_BOX[2] / MARK_BOX[3]) / 2, (size - m) / 2, m, attr)
        body = ""
        if bg:
            # the dark tile, a faint cyan halo behind the mark (the charter's glow gradient)
            # and a hairline border that lifts the tile off a dark background
            body += (f'<defs><radialGradient id="koloq-glow" cx="0.5" cy="0.5" r="0.5">'
                     f'<stop offset="0" stop-color="#00F0FF" stop-opacity="0.16"/>'
                     f'<stop offset="0.5" stop-color="#0052FF" stop-opacity="0.06"/>'
                     f'<stop offset="1" stop-color="#0052FF" stop-opacity="0"/></radialGradient></defs>'
                     f'<rect width="{size}" height="{size}" rx="{radius}" fill="{bg}"/>'
                     f'<rect width="{size}" height="{size}" rx="{radius}" fill="url(#koloq-glow)"/>'
                     f'<rect x="1.5" y="1.5" width="{size - 3}" height="{size - 3}" rx="{radius - 1.5}" '
                     f'fill="none" stroke="#1E293B" stroke-width="3"/>')
        body += (f'<defs>{defs}</defs>' if defs else "") + mg
        open(os.path.join(out, name), "w").write(svg(size, size, body, "koloq"))

    mark_file("koloq_mark.svg", g_attr, grad)
    mark_file("koloq_mark_mono_black.svg", 'stroke="#000000"', "")
    mark_file("koloq_mark_mono_white.svg", 'stroke="#FFFFFF"', "")
    mark_file("koloq_app_icon.svg", g_attr, grad, bg=BG_DARK, radius=112, inner=0.66)
    mark_file("koloq_favicon.svg", g_attr, grad, size=64, inner=0.86)

    # The Windows installer: the app icon's tile, the mark moved up and left, and a badge
    # (an arrow down into a tray: "install") in the lower right corner. Below 32 px the
    # badge is unreadable: the small sizes of the .ico take the app icon instead.
    def installer(name, size=512, radius=112):
        m = size * 0.56
        mw_ = m * MARK_BOX[2] / MARK_BOX[3]
        mg, _ = mark_group((size - mw_) / 2 - size * 0.075, (size - m) / 2 - size * 0.075, m, g_attr)
        cx = cy = size * 0.755
        r = size * 0.205
        u = size / 512.0
        body = (f'<defs>{grad}<radialGradient id="koloq-glow" cx="0.42" cy="0.42" r="0.5">'
                f'<stop offset="0" stop-color="#00F0FF" stop-opacity="0.16"/>'
                f'<stop offset="0.5" stop-color="#0052FF" stop-opacity="0.06"/>'
                f'<stop offset="1" stop-color="#0052FF" stop-opacity="0"/></radialGradient>'
                f'<linearGradient id="koloq-badge" x1="{cx - r:.1f}" y1="{cy - r:.1f}" x2="{cx + r:.1f}" '
                f'y2="{cy + r:.1f}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="{CYAN}"/>'
                f'<stop offset="1" stop-color="{COBALT}"/></linearGradient></defs>'
                f'<rect width="{size}" height="{size}" rx="{radius}" fill="{BG_DARK}"/>'
                f'<rect width="{size}" height="{size}" rx="{radius}" fill="url(#koloq-glow)"/>'
                f'<rect x="1.5" y="1.5" width="{size - 3}" height="{size - 3}" rx="{radius - 1.5}" '
                f'fill="none" stroke="#1E293B" stroke-width="3"/>'
                f'{mg}'
                # the badge, ringed in the tile's colour so that it sits on the mark cleanly
                f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r + 14 * u:.1f}" fill="{BG_DARK}"/>'
                f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="url(#koloq-badge)"/>'
                f'<g stroke="#FFFFFF" stroke-width="{22 * u:.1f}" stroke-linecap="round" '
                f'stroke-linejoin="round" fill="none">'
                f'<path d="M{cx:.1f} {cy - 56 * u:.1f}V{cy + 22 * u:.1f}"/>'
                f'<path d="M{cx - 34 * u:.1f} {cy - 10 * u:.1f}L{cx:.1f} {cy + 24 * u:.1f}L{cx + 34 * u:.1f} {cy - 10 * u:.1f}"/>'
                f'<path d="M{cx - 50 * u:.1f} {cy + 54 * u:.1f}H{cx + 50 * u:.1f}"/></g>')
        open(os.path.join(out, name), "w").write(svg(size, size, body, "koloq installer"))

    installer("koloq_installer_icon.svg")

    # Share cards (OpenGraph, 1200 x 630): the lockup centred.
    def card(name, bg, text_fill):
        W, H = 1200, 630
        scale = 1.9
        mg, mw = mark_group(0, 0, mark_h, g_attr)
        lw = mw + gap + word_w * ws
        lh = cap
        ox = (W - lw * scale) / 2
        oy = (H - lh * scale) / 2
        body = (f'<rect width="{W}" height="{H}" fill="{bg}"/><defs>{grad}</defs>'
                f'<g transform="translate({ox:.2f} {oy:.2f}) scale({scale})">{mg}'
                f'<g transform="translate({mw + gap - k_left * ws:.3f} {cap:.3f}) scale({ws:.5f})">'
                f'<path d="{word_d}" fill="{text_fill}"/></g></g>')
        open(os.path.join(out, name), "w").write(svg(W, H, body, "koloq"))

    card("koloq_card_dark.svg", BG_DARK, TEXT_ON_DARK)
    card("koloq_card_light.svg", "#FFFFFF", TEXT_ON_LIGHT)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    build(sys.argv[1], sys.argv[2])
