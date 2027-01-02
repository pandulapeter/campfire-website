#!/usr/bin/env python3
# Writes the page of every short address in shared.json: a page that leads to the address's long link, with a link
# preview of its own. An address is the name of its zip in shared/, so campfire-songbook.com/christmas/ is
# shared/christmas.zip. It removes the page of an address no longer listed, and stops at a link the app or the
# landing page would not read. stamp.py runs it before every commit.
import html
import json
import pathlib
import re
import shutil
import sys
import urllib.parse

root = pathlib.Path(__file__).resolve().parent
marker = "<!-- Written by share.py from shared.json. -->"
# The website's links in ShareLinks.kt (data/model/…/share in the app's repository); keep the two in step.
grammar = re.compile(r"https://campfire-songbook\.com/s/#2\.site\.(song|setlist)\.([a-z0-9][a-z0-9-]{0,63})\.((?:[A-Za-z0-9_~-]|%[0-9A-Fa-f]{2})*)")
max_title_bytes = 120
# The link preview of an address with no image of its own in shared.json.
default_image = {"file": "og-image.jpg", "alt": "Campfire running on a laptop and a phone"}

template = """<!doctype html>
<html lang="en">
<head>
	{marker}
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>{title}</title>
	<meta http-equiv="refresh" content="0; url={target}">
	<meta name="robots" content="noindex">
	<meta name="description" content="{description}">
	<meta name="theme-color" content="#FAF8FE" media="(prefers-color-scheme: light)">
	<meta name="theme-color" content="#15121C" media="(prefers-color-scheme: dark)">
	<meta property="og:type" content="website">
	<meta property="og:site_name" content="Campfire">
	<meta property="og:url" content="https://campfire-songbook.com/{address}/">
	<meta property="og:title" content="{title}">
	<meta property="og:description" content="{description}">
	<meta property="og:image" content="https://campfire-songbook.com/assets/{image}">
	<meta property="og:image:width" content="1200">
	<meta property="og:image:height" content="630">
	<meta property="og:image:alt" content="{image_alt}">
	<meta name="twitter:card" content="summary_large_image">
	<link rel="icon" href="../assets/icon.svg" type="image/svg+xml">
	<link rel="stylesheet" href="../assets/site.css">
</head>
<body>
<div class="wrap">
	<main class="document">
		<h1>{title}</h1>
		<p><a href="{target}">Open it in Campfire</a></p>
	</main>
</div>
</body>
</html>
"""

def written():
	return {page.parent.name: page for page in root.glob("*/index.html") if marker in page.read_text()}

def main(finish=lambda page, text: text):
	shared = json.loads((root / "shared.json").read_text())
	existing = written()
	pages = {}
	for address, entry in shared.items():
		match = grammar.fullmatch(entry["link"])
		if not match or match[2] != address:
			sys.exit(f"shared.json: the link of {address} is not https://campfire-songbook.com/s/#2.site.<song or setlist>.{address}.<title>")
		title = urllib.parse.unquote_to_bytes(match[3])
		if not title or len(title) > max_title_bytes:
			sys.exit(f"shared.json: the title of {address} has to be 1 to {max_title_bytes} bytes long")
		if not (root / "shared" / (address + ".zip")).is_file():
			sys.exit(f"shared.json: shared/{address}.zip is missing")
		if (root / address).exists() and address not in existing:
			sys.exit(f"shared.json: /{address}/ is already something else on the site")
		image = entry.get("image", default_image)
		if not (root / "assets" / image["file"]).is_file():
			sys.exit(f"shared.json: assets/{image['file']}, the image of {address}, is missing")
		page = root / address / "index.html"
		pages[address] = finish(page, template.format(
			marker=marker, address=address, title=html.escape(title.decode()), description=html.escape(entry["description"]),
			image=html.escape(image["file"]), image_alt=html.escape(image["alt"]),
			target=html.escape(entry["link"].replace("https://campfire-songbook.com/", "../"))))
	for address in existing.keys() - pages.keys():
		shutil.rmtree(root / address)
		print("Removed", address)
	for address, text in pages.items():
		page = root / address / "index.html"
		if not page.exists() or page.read_text() != text:
			page.parent.mkdir(exist_ok=True)
			page.write_text(text)
			print("Wrote", page.relative_to(root))

if __name__ == "__main__":
	main()
