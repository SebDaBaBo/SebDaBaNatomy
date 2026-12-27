// Bundles docs/ into one HTML file that opens by double click, without a server.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const src = (f) => readFileSync(new URL("../docs/" + f, import.meta.url), "utf8"), safe = (s) => s.replace(/<\/(script|style)/gi, "<\\/$1");
let html = src("index.html").replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${src("style.css")}</style>`);
html = html.replace(/<script src="([\w.]+)"><\/script>/g, (_, f) => (f === "app.js" ? `<script>window.MESHES={m:${src("meshes.json").trim()},f:${src("meshes-female.json").trim()},brain:${src("meshes-brain.json").trim()}};</script>\n` : "") + `<script>${safe(src(f))}</script>`);
if (/src="[\w.]+\.js"|href="style\.css"/.test(html)) throw Error("something was not inlined");
mkdirSync(new URL("../dist/", import.meta.url), { recursive: true }); writeFileSync(new URL("../dist/index.html", import.meta.url), html); console.log("dist/index.html", (html.length / 1e6).toFixed(2), "MB");
