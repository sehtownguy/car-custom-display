# Copyright (c) 2026 Alpas Made. Personal and noncommercial use only (see LICENSE).
"""Stage the static files for the root of a GitHub Pages publishing branch."""
import argparse
import base64
import hashlib
import re
from pathlib import Path
from shutil import copyfile

ROOT = Path(__file__).resolve().parents[1]
PAGES = ("index.html", "screen.html", "remote.html")
ASSETS = (
    "app.css",
    "shared.js",
    "LICENSE",
    "DISCLAIMER.md",
    "fonts/outfit-latin.woff2",
    "fonts/OUTFIT-LICENSE.txt",
    "vendor/peerjs.min.js",
    "vendor/PEERJS-LICENSE.txt",
    *(f"media/placeholder-{number}.png" for number in range(1, 9)),
    "media/thanks.jpg",
    "media/sorry.jpg",
    "media/let-me-in.png",
    "media/staring-cat.png",
    "media/scuba-cat.gif",
    "media/confused-cat.gif",
    "media/bruh-chill.png",
    "media/watch-it.png",
    "media/yelling-cat.png",
    "media/check-lights.png",
    "media/sorry-2.png",
    "media/vibing.gif",
    "media/christmas-cat.gif",
    "media/merry-xmas.gif",
)


def add_policy(html):
    # Authorize the existing inline application scripts by their exact contents.
    scripts = re.findall(r"<script>(.*?)</script>", html, flags=re.DOTALL)
    sources = ["'self'"]
    for script in scripts:
        digest = hashlib.sha256(script.encode("utf-8")).digest()
        sources.append(f"'sha256-{base64.b64encode(digest).decode('ascii')}'")
    policy = "; ".join((
        "default-src 'none'",
        f"script-src {' '.join(sources)}",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' blob:",
        "font-src 'self'",
        "connect-src 'self' https://0.peerjs.com wss://0.peerjs.com",
        "base-uri 'none'",
        "form-action 'none'",
    ))
    return html.replace(
        '<meta charset="utf-8">',
        f'<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="{policy}">',
        1,
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path, help="A new directory for the public files")
    args = parser.parse_args()
    if args.destination.exists():
        parser.error("The destination already exists. Choose a new directory.")
    for relative in (*PAGES, *ASSETS):
        if not (ROOT / relative).is_file():
            parser.error(f"Missing site file: {relative}")

    args.destination.mkdir(parents=True)
    for page in PAGES:
        html = (ROOT / page).read_text(encoding="utf-8")
        (args.destination / page).write_text(add_policy(html), encoding="utf-8")

    for relative in ASSETS:
        destination = args.destination / relative
        destination.parent.mkdir(parents=True, exist_ok=True)
        copyfile(ROOT / relative, destination)

    (args.destination / ".nojekyll").touch()
    print(f"Staged {len(PAGES) + len(ASSETS) + 1} public files in {args.destination.resolve()}")


if __name__ == "__main__":
    main()
