// node tools/serve.mjs [port] [dir]: a tiny static server for local use
import http from "node:http"; import { readFile } from "node:fs/promises"; import path from "node:path"; import { fileURLToPath } from "node:url";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };
export function serve(port = 0, dir = fileURLToPath(new URL("../docs", import.meta.url))) {
  const s = http.createServer(async (q, r) => { const p = path.join(dir, path.normalize(decodeURIComponent(new URL(q.url, "http://x").pathname)).replace(/\/$/, "/index.html"));
    try { if (!p.startsWith(dir)) throw 0; const b = await readFile(p); r.writeHead(200, { "content-type": TYPES[path.extname(p)] || "application/octet-stream" }).end(b); } catch { r.writeHead(404).end("not found"); } });
  return new Promise((ok) => s.listen(port, "127.0.0.1", () => ok(s)));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const s = await serve(+process.argv[2] || 8080, process.argv[3] && path.resolve(process.argv[3])); console.log(`http://localhost:${s.address().port}/`); }
