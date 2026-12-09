#!/usr/bin/env python3
"""Make the files behind Bruce's digital business card (bruceworks.net/bruce/) from content/card.json.

Writes:
  public/bruce.vcf                        the contact file "Save my contact" opens (vCard 3.0, photo inside)
  public/media/card/bruce-headshot.webp   the photo on the card
  public/media/card/bruce-card-qr.svg     the scan code on the card, pointing at the card's own address

Not part of the build: run it by hand after changing content/card.json or the photo, then commit what it wrote.
Needs Pillow and segno (pip install pillow segno, in a throwaway venv):

  python3 scripts/make-card-files.py --photo /path/to/headshot.jpg

--photo is only needed the first time or to change the photo; without it the script reuses the card's current photo.
The QR art for print and phone screens (big PNGs) can be written anywhere with --print-dir.
"""
from __future__ import annotations

import argparse
import base64
import io
import json
from pathlib import Path

import segno
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CARD = json.loads((ROOT / "content/card.json").read_text(encoding="utf-8"))
PUBLIC = ROOT / "public"


def square(img: Image.Image) -> Image.Image:
    w, h = img.size
    s = min(w, h)
    return img.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s))


def esc(text: str) -> str:
    """vCard 3.0 text value: escape backslash, comma, semicolon and newlines."""
    return text.replace("\\", "\\\\").replace(",", "\\,").replace(";", "\\;").replace("\n", "\\n")


def fold(line: str) -> str:
    """Fold a content line at 75 octets (RFC 2425), continuation lines start with one space."""
    out, cur, room = [], "", 75
    for ch in line:  # by character, so a multi-byte letter is never split
        n = len(ch.encode("utf-8"))
        if n > room:
            out.append(cur)
            cur, room = "", 74
        cur += ch
        room -= n
    out.append(cur)
    return "\r\n ".join(out)


def tel(e164: str) -> str:
    d = e164.lstrip("+")
    return f"+{d[0]}-{d[1:4]}-{d[4:7]}-{d[7:]}"


def vcard(photo_jpeg: bytes) -> str:
    c = CARD
    lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        f"N:{esc(c['last'])};{esc(c['first'])};;;",
        f"FN:{esc(c['first'])} {esc(c['last'])}",
        f"NICKNAME:{esc(c['goesBy'])}",
        f"ORG:{esc(c['org'])}",
        f"TITLE:{esc(c['title'])}",
        f"TEL;TYPE=WORK,VOICE,pref:{tel(c['call']['tel'])}",
        f"item1.TEL:{tel(c['text']['tel'])}",
        f"item1.X-ABLabel:{esc(c['text']['what'])}",
        f"EMAIL;TYPE=INTERNET,WORK,pref:{c['email']}",
        f"item2.URL:{c['website']}",
        "item2.X-ABLabel:Website",
        f"item3.URL:{c['book']}",
        "item3.X-ABLabel:Book a free call",
        f"item4.URL:{c['url']}",
        "item4.X-ABLabel:Digital card",
        f"ADR;TYPE=WORK:;;;{esc(c['city'])};{esc(c['region'])};;USA",
    ]
    lines += [f"X-SOCIALPROFILE;TYPE={s['type']}:{s['url']}" for s in c["social"]]
    lines += [
        f"NOTE:{esc(c['note'])}",
        "PHOTO;ENCODING=b;TYPE=JPEG:" + base64.b64encode(photo_jpeg).decode("ascii"),
        "END:VCARD",
    ]
    return "\r\n".join(fold(l) for l in lines) + "\r\n"


def qr_svg(url: str) -> str:
    """Black modules on white with a four-module quiet zone, drawn as one path so it stays crisp at any size."""
    q = segno.make(url, error="m", micro=False)
    rows = [list(r) for r in q.matrix]
    n, border = len(rows), 4
    size = n + 2 * border
    d = []
    for y, row in enumerate(rows):
        x = 0
        while x < n:
            if row[x]:
                start = x
                while x < n and row[x]:
                    x += 1
                d.append(f"M{start + border} {y + border}h{x - start}v1h-{x - start}z")
            else:
                x += 1
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" shape-rendering="crispEdges" '
        f'role="img" aria-label="Scan code for {url}">'
        f'<rect width="{size}" height="{size}" fill="#fff"/><path fill="#000" d="{"".join(d)}"/></svg>\n'
    )


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--photo", type=Path, help="square-ish headshot to use (JPEG/PNG/WebP)")
    ap.add_argument("--print-dir", type=Path, help="also write big QR PNGs here, for print and phone screens")
    args = ap.parse_args()

    media = PUBLIC / "media/card"
    media.mkdir(parents=True, exist_ok=True)
    web_photo = PUBLIC / CARD["photo"].lstrip("/")

    src = Image.open(args.photo if args.photo else web_photo).convert("RGB")
    src = square(src)
    if args.photo:
        src.resize((480, 480), Image.LANCZOS).save(web_photo, "WEBP", quality=82, method=6)

    buf = io.BytesIO()
    src.resize((256, 256), Image.LANCZOS).save(buf, "JPEG", quality=82, optimize=True, progressive=False)
    (PUBLIC / CARD["vcf"].lstrip("/")).write_bytes(vcard(buf.getvalue()).encode("utf-8"))

    (PUBLIC / CARD["qr"].lstrip("/")).write_text(qr_svg(CARD["url"]), encoding="utf-8")

    if args.print_dir:
        args.print_dir.mkdir(parents=True, exist_ok=True)
        q = segno.make(CARD["url"], error="m", micro=False)
        q.save(args.print_dir / "bruce-card-qr.png", scale=40, border=4)
        q.save(args.print_dir / "bruce-card-qr.svg", scale=10, border=4)

    print(f"wrote {CARD['vcf']}, {CARD['photo']}, {CARD['qr']} for {CARD['url']}")


if __name__ == "__main__":
    main()
