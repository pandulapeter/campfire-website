#!/usr/bin/env python3
# Marks every link to a file in assets/ with ?v= and the first characters of the file's hash, so browsers and Cloudflare,
# which keep those files for hours, fetch a file again as soon as it changes and keep it as long as it does not.
# The stylesheet goes first, as the fonts it links change its own hash. It also writes the questions and answers of the
# support page, in every language, into that page's FAQPage structured data for search engines, so the two never
# disagree. It writes the pages of the other languages with localize.py first, handing it both, so that each of them is
# written once, finished. Before that, it writes the version each channel serves, from latest/versions.json, under every
# button of the home page's download section marked data-platform, so localize.py carries them into every language; a
# channel the file does not name gets no version at all. Run it from anywhere before committing.
import hashlib
import html
import json
import pathlib
import re
import sys

# Without leaving a __pycache__ folder next to the pages.
sys.dont_write_bytecode = True
import localize  # noqa: E402

root = pathlib.Path(__file__).resolve().parent
pages = [root / "assets/site.css", root / "index.html", root / "support/index.html", root / "privacy/index.html",
         root / "404.html", root / "s/index.html"]
link = re.compile(r'(?P<path>(?:https://campfire-songbook\.com/|/|(?:\.\./)*)?(?:assets/)?[\w./-]+\.(?:css|js|webp|png|jpg|svg|woff2))(?:\?v=\w+)?(?=["\')\s,])')

platform_link = re.compile(r'<a [^>]*\bdata-platform="(?P<platform>\w+)".*?</a>', re.S)
# The button's texts, then its version or nothing: the label is translated as a text of its own, the number never is.
version_line = re.compile(r'(?P<texts><span><strong>.*?</strong>[^<]*</span>)(?:<small class="version">.*?</small>)?(?=</span>)', re.S)

def with_versions(text):
	versions = json.loads((root / "latest/versions.json").read_text())
	def replace(match):
		version = versions.get(match["platform"], {}).get("version")
		if version is not None and not re.fullmatch(r"[\w.+-]+", version):
			sys.exit(f"stamp.py: latest/versions.json names {match['platform']}'s version as {version!r}, which is no version.")
		line = f'<small class="version"><span>Version</span> <bdi dir="ltr" translate="no">{version}</bdi></small>' if version else ""
		updated, count = version_line.subn(lambda texts: texts["texts"] + line, match[0], count=1)
		if not count:
			sys.exit(f"stamp.py: the {match['platform']} button of index.html has no <span><span><strong>…</strong>…</span></span> for its version.")
		return updated
	return platform_link.sub(replace, text)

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
		return path + "?v=" + hashlib.sha256(target.read_bytes()).hexdigest()[:8]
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

update(pages[0], "Stamped")
home = root / "index.html"
if (versioned := with_versions(home.read_text())) != home.read_text():
	home.write_text(versioned)
	print("Wrote the versions into index.html")
localize.main(finish=finished)
for page in pages[1:]:
	update(page, "Stamped")
