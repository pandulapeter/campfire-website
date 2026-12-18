#!/usr/bin/env python3
# Marks every link to a file in assets/ with ?v= and the first characters of the file's hash, so browsers and Cloudflare,
# which keep those files for hours, fetch a file again as soon as it changes and keep it as long as it does not.
# The stylesheets go first, as the fonts and images they link change their own hashes. It also writes the questions and answers of the
# support page, in every language, into that page's FAQPage structured data for search engines, so the two never
# disagree. It writes the pages of the other languages with localize.py first, handing it both, so that each of them is
# written once, finished, and the pages of the short addresses in shared.json with share.py. Run it from anywhere before committing.
import hashlib
import html
import json
import pathlib
import re
import sys

# Without leaving a __pycache__ folder next to the pages.
sys.dont_write_bytecode = True
import localize  # noqa: E402
import share  # noqa: E402

root = pathlib.Path(__file__).resolve().parent
stylesheets = [root / "assets/site.css", root / "assets/tour.css"]
pages = [root / "index.html", root / "support/index.html", root / "privacy/index.html",
         root / "support/backing-tracks/index.html", root / "support/backing-format/index.html", root / "support/song-format/index.html",
         root / "404.html", root / "s/index.html"]
link = re.compile(r'(?P<path>(?:https://campfire-songbook\.com/|/|(?:\.\./)*)?(?:assets/)?[\w./-]+\.(?:css|js|webp|png|jpg|svg|woff2))(?:\?v=\w+)?(?=["\')\s,])')

def stamped(page, text):
	def replace(match):
		path = match["path"]
		if path.startswith("https://campfire-songbook.com/") or path.startswith("/"):
			target = root / path.removeprefix("https://campfire-songbook.com").lstrip("/")
		else:
			target = page.parent / path
		target = target.resolve()
		if not target.is_file() or root / "assets" not in target.parents:
			return match[0]
		# A text file is hashed as the repository holds it, whatever line endings Git gave it on this computer.
		content = target.read_bytes()
		if target.suffix in (".css", ".js", ".svg"):
			content = content.replace(b"\r\n", b"\n")
		return path + "?v=" + hashlib.sha256(content).hexdigest()[:8]
	if page.suffix == ".css":
		# Only what a stylesheet loads, not the files its comments name.
		return re.sub(r'url\("[^"]*"\)', lambda url: link.sub(replace, url[0]), text)
	return link.sub(replace, text)

def with_faq(text):
	section = re.search(r'<h2 id="faq">.*?</h2>(.*?)<h2', text, re.S)[1]
	section = re.sub(r"<h3\b[^>]*>.*?</h3>", "", section)
	parts = re.split(r"<h4>(.*?)</h4>", section)[1:]
	def plain(fragment):
		fragment = re.sub(r"</?(?:p|ul|ol|li|br)\b[^>]*>", " ", fragment)
		return " ".join(html.unescape(re.sub(r"<[^>]+>", "", fragment)).split())
	data = {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		"mainEntity": [
			{"@type": "Question", "name": plain(question), "acceptedAnswer": {"@type": "Answer", "text": plain(answer)}}
			for question, answer in zip(parts[0::2], parts[1::2])
		]
	}
	block = json.dumps(data, indent="\t", ensure_ascii=False).replace("</", "<\\/").replace("\n", "\n\t")
	block = '\t<script type="application/ld+json">\n\t' + block + "\n\t</script>\n"
	existing = re.compile(r'\t<script type="application/ld\+json">\n.*?\n\t</script>\n', re.S)
	if existing.search(text):
		return existing.sub(lambda _: block, text, count=1)
	return text.replace("\t<link rel=\"icon\"", block + "\t<link rel=\"icon\"", 1)

def finished(page, text):
	return stamped(page, with_faq(text) if page.parent.name == "support" else text)

def update(page, describe):
	text = page.read_text()
	updated = finished(page, text)
	if updated != text:
		page.write_text(updated)
		print(describe, page.relative_to(root))

for stylesheet in stylesheets:
	update(stylesheet, "Stamped")
localize.main(finish=finished)
share.main(finish=stamped)
for page in pages:
	update(page, "Stamped")
