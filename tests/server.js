// The site as GitHub Pages serves it: index.html for a folder, 404.html for what is not there. SITE is another copy of
// the site to test, for instance an older version of it.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.env.SITE || path.join(import.meta.dirname, ".."));
const types = { html: "text/html; charset=utf-8", js: "text/javascript", css: "text/css", json: "application/json", svg: "image/svg+xml", webp: "image/webp", png: "image/png", jpg: "image/jpeg", woff2: "font/woff2", wav: "audio/wav", m4a: "audio/mp4" };
http.createServer((request, response) => {
	let file = path.join(root, decodeURIComponent(new URL(request.url, "http://localhost").pathname));
	let status = 200;
	if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
	if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) { file = path.join(root, "404.html"); status = 404; }
	response.writeHead(status, { "content-type": types[file.split(".").pop()] || "application/octet-stream" });
	fs.createReadStream(file).pipe(response);
}).listen(8765, "127.0.0.1");
