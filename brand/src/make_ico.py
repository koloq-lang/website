#!/usr/bin/env python3
"""Pack square PNG files into one Windows .ico (PNG-compressed entries, Windows Vista and later).

Usage: make_ico.py <out.ico> <png>...   each PNG square, at most 256 px; one entry per file.
Standard library only.
"""
import struct
import sys


def png_size(data):
    if data[:8] != b"\x89PNG\r\n\x1a\n" or data[12:16] != b"IHDR":
        raise ValueError("not a PNG")
    w, h = struct.unpack(">II", data[16:24])
    return w, h


def main(out, pngs):
    entries = []
    for p in pngs:
        data = open(p, "rb").read()
        w, h = png_size(data)
        if w != h or w > 256:
            raise SystemExit(f"{p}: {w}x{h}, a square of 256 px at most is needed")
        entries.append((w, data))
    entries.sort(key=lambda e: e[0])
    header = struct.pack("<HHH", 0, 1, len(entries))
    offset = 6 + 16 * len(entries)
    table, blobs = b"", b""
    for w, data in entries:
        b = 0 if w == 256 else w          # 0 means 256 in an ICONDIRENTRY
        table += struct.pack("<BBBBHHII", b, b, 0, 0, 1, 32, len(data), offset)
        offset += len(data)
        blobs += data
    open(out, "wb").write(header + table + blobs)
    print(f"{out}: {len(entries)} sizes ({', '.join(str(w) for w, _ in entries)})")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2:])
