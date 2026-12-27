#!/usr/bin/env python3
"""Make the static QR code that goes in the paperback.

    pip install segno
    python3 make_qr.py rubenfavela.com

Writes book-qr.svg (vector, for LibreOffice/print) and book-qr.png (600 dpi
fallback). Static by design: it encodes your own URL directly, so no redirect
service can expire, inject ads, or start charging you in 2031.
"""
import sys, segno

domain = (sys.argv[1] if len(sys.argv) > 1 else "").strip().rstrip("/")
if not domain:
    sys.exit("usage: python3 make_qr.py yourdomain.com")
if not domain.startswith(("http://", "https://")):
    domain = "https://" + domain
url = domain + "/library/what-intuition-cannot-see/"

# error correction M survives ink spread on matte KDP stock without bloating
# the module count; border=4 is the quiet zone the spec requires to scan.
qr = segno.make(url, error="m")
qr.save("book-qr.svg", kind="svg", scale=10, border=4, dark="#000000", light="#ffffff")
qr.save("book-qr.png", kind="png", scale=24, border=4, dark="#000000", light="#ffffff")
print("encoded:", url)
print("wrote book-qr.svg and book-qr.png")
print("place at 0.85-1.0 in square, black on white, with the quiet zone intact")
