// Browser tests: node test/e2e.mjs [scenario ...]. Needs Playwright with Chromium.
import assert from "node:assert/strict"; import { createRequire } from "node:module"; import { serve } from "../tools/serve.mjs"; import { fileURLToPath } from "node:url";
let pw; try { pw = createRequire(import.meta.url)("playwright"); } catch { pw = createRequire("/opt/")("playwright"); }
const server = await serve(0, process.env.DIR), url = `http://127.0.0.1:${server.address().port}/`, only = process.argv.slice(2);
const browser = await pw.chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
async function open({ width = 1280, height = 800, locale = "en-US", init, hash = "", touch, gl = true, sex } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, locale, hasTouch: !!touch, reducedMotion: "reduce" }), page = await ctx.newPage(), errors = [];
  page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && errors.push(m.text()));
  if (init) await page.addInitScript(init); if (sex) await page.addInitScript((sex) => { if (!localStorage.length) localStorage.setItem("anatomy-trainer-v1", JSON.stringify({ prefs: { sex } })); }, sex); await page.goto(url + hash); if (gl) await page.waitForSelector("html[data-ready]", { state: "attached", timeout: 30000 });
  return { page, ctx, done: async () => { assert.deepEqual(errors, []); await ctx.close(); } };
}
const text = (p, s) => p.locator(s).innerText(), state = (p) => p.evaluate(() => trainer.state());
/* where on screen the wanted part can be tapped, turning the body if needed */
const spot = (p, id) => p.evaluate((id) => { const V = viewer; for (const [yaw, pitch] of [...[0, Math.PI, 1.57, -1.57, 0.8, -0.8, 2.4, -2.4].map((y) => [y]), ...[1.3, -1.3].flatMap((t) => [[0, t], [1.57, t], [-1.57, t / 2]])]) { V.overview(yaw, true); if (pitch) V.view.pitch = pitch; const a = V.anchors().filter((x) => x.part === id && V.pick(x.x, x.y, 4) === id).sort((x, y) => y.n - x.n).find((x) => x.y < V.h - 70); if (a) { const r = V.canvas.getBoundingClientRect(); return [r.x + a.x, r.y + a.y]; } } return null; }, id);
const regions = (p) => p.waitForFunction(() => window.viewer?.has("brain"), null, { timeout: 30000 });

const tests = {
  async file() { // the single-file build opens straight from disk
    const c = await browser.newContext(), p = await c.newPage(); await p.goto(new URL("../dist/index.html", import.meta.url).href); await p.waitForSelector("html[data-ready]", { state: "attached", timeout: 30000 }); await p.click(".item[data-id=heart]"); assert.match(await text(p, "#card h2"), /Heart/); await p.click("[data-sex=f]"); await p.waitForFunction(() => viewer.meshes.some((m) => m.part === "uterus")); await p.click("[data-sys=brain]"); await p.waitForFunction(() => viewer.has("brain") && document.querySelectorAll("#labels button").length > 4); await c.close();
  },
  async explore() {
    const { page: p, done } = await open(); assert.equal(await p.locator("#labels button").count() > 12, true, "labels on first view");
    await p.click(".item[data-id=liver]"); assert.equal(await text(p, "#card h2"), "Liver"); assert.equal(await text(p, "#card .other"), "die Leber"); assert.equal(await p.evaluate(() => document.documentElement.lang), "en");
    await p.click("[data-lang=de]"); assert.equal(await text(p, "#card h2"), "die Leber"); assert.equal(await text(p, "#card .other"), "Liver"); assert.match(await text(p, "#card .fact"), /größte Drüse/); assert.equal(await text(p, "h1"), "Anatomie"); assert.equal(await p.evaluate(() => document.documentElement.lang), "de");
    await p.waitForTimeout(300); assert((await p.locator("#labels button.on").allInnerTexts()).includes("Leber"), "selected label");
    await p.fill("#search", "kidney"); assert.deepEqual(await p.locator("#list .item b").allInnerTexts(), ["die Niere"]); await p.fill("#search", "schienbein"); assert((await p.locator("#list .item b").allInnerTexts()).includes("das Schienbein"), "search reaches other systems");
    await p.click(".item[data-id=tibia]"); assert.equal(await p.getAttribute("[data-sys=bone]", "aria-pressed"), "true"); await p.fill("#search", "zzzz"); assert.match(await text(p, "#list"), /Kein Körperteil/); await p.fill("#search", "");
    await p.click("[data-sys=organ]"); await p.click(".item[data-id=liver]"); await p.getByText("Ausblenden").click(); assert.equal(await p.evaluate(() => viewer.hidden.has("liver")), true); assert.match(await text(p, "#unhide"), /\(1\)/); await p.click("#unhide"); assert.equal(await p.evaluate(() => viewer.hidden.size), 0);
    await p.click(".item[data-id=pancreas]"); assert.equal(await p.getAttribute("#deep", "aria-pressed"), "true", "hidden organ switches to the deep view"); await p.click("#surface"); await p.click("[data-k=close]"); assert.equal(await p.locator("#card").isHidden(), true);
    await p.click("#back"); await p.waitForTimeout(250); assert.equal(await p.getAttribute("#back", "aria-pressed"), "true"); await p.click("#front");
    const [x, y] = await spot(p, "stomach"); await p.mouse.move(x, y); await p.waitForTimeout(200); assert.equal(await text(p, "#tip"), "Magen"); await p.mouse.click(x, y); assert.equal(await text(p, "#card h2"), "der Magen");
    const yaw = await p.evaluate(() => viewer.view.yaw); await p.mouse.move(400, 300); await p.mouse.down(); await p.mouse.move(520, 300, { steps: 4 }); await p.mouse.up(); assert.notEqual(await p.evaluate(() => viewer.view.yaw), yaw, "drag turns"); assert.equal(await text(p, "#card h2"), "der Magen", "drag does not select");
    await p.keyboard.press("Escape"); assert.equal(await p.locator("#card").isHidden(), true); await p.reload(); await p.waitForSelector("html[data-ready]", { state: "attached" }); assert.equal(await text(p, "h1"), "Anatomie", "language is remembered"); await done();
  },
  tapping: () => tapping("m"), tappingWoman: () => tapping("f"),
  quizRight: () => play([["name", "en"], ["translate", "de"], ["write", "de"]]),
  quizFind: () => play([["find", "en"]]), quizWoman: () => play([["find", "de"], ["name", "en"]], "f"), quizBrain: () => play([["find", "en"], ["name", "de"], ["write", "de"]], "m", "#brain"),
};
async function tapping(sex) { // every part must be answerable in "find it", or be left out of it on purpose
    const lost = [], out = []; await Promise.all(["organs", "bones", "muscles", ...(sex === "m" ? ["brain"] : [])].map(async (hash) => {
      const { page: p, done } = await open({ sex, hash: "#" + hash, width: 1000, height: 760 }); if (hash === "brain") await regions(p); const r = await p.evaluate(() => { const V = viewer, bad = [], skipped = []; for (const q of PARTS.filter((q) => q.sys === V.sys && (!q.sex || q.sex === trainer.state().sex))) { const f = trainer.findable(q.id); if (!f) { skipped.push(q.id); continue; } V.set({ ...f, marks: {}, ghost: false }); let ok = false; for (let k = 0; k < 24 && !ok; k++) { V.overview((k * Math.PI) / 4, true); V.view.pitch = [0.03, 1.2, -1.2][k >> 3]; ok = V.anchors().some((a) => a.part === q.id && V.pick(a.x, a.y, 4) === q.id); } if (!ok) bad.push(q.id); } return { bad, skipped }; });
      lost.push(...r.bad); out.push(...r.skipped); await done(); })); console.log("   not asked by tapping:", out.join(", ") || "none"); assert.deepEqual(lost, []); assert(out.length < 8);
  }
async function play(rounds, sex, hash) {
    const { page: p, done } = await open({ sex, hash }); if (hash) await regions(p); await p.click("#tab-quiz");
    for (const [type, lang] of rounds) {
      await p.click(`[data-lang=${lang}]`); await p.click(`label:has(#qtype-${type})`); await p.click("#start");
      for (let i = 0; i < 10; i++) {
        const s = await state(p), id = s.Q.queue[s.Q.i], kind = s.Q.kind; if (type === "write" || type === "name") assert.equal(kind, type);
        if (kind === "write") { await p.fill("#answer", await p.evaluate(([id, l]) => PARTS.find((q) => q.id === id).name[l].toLowerCase(), [id, lang])); await p.keyboard.press("Enter"); }
        else if (kind === "find") { const at = await spot(p, id); assert(at, "can tap " + id); await p.mouse.click(...at); }
        else if (i % 2) await p.click(`.opt[data-id=${id}]`); else await p.keyboard.press(String(s.Q.opts.indexOf(id) + 1));
        assert.equal((await state(p)).Q.ans?.ok, true, `${type} ${id}`); assert.equal(await p.evaluate(() => document.activeElement.id), "next"); await p.keyboard.press("Enter");
      }
      assert.match(await text(p, "#quiz .big"), /10 \/ 10/); await p.click("#fresh");
    }
    assert.equal(await p.evaluate(() => Object.keys(trainer.progress()).length >= 10), true); await p.reload(); await p.waitForSelector("html[data-ready]", { state: "attached" }); assert.equal(await p.evaluate(() => Object.keys(trainer.progress()).length >= 10), true, "progress survives a reload");
    await p.click("#tab-quiz"); await p.click("#reset"); await p.click("#reset-yes"); assert.equal(await p.evaluate(() => Object.keys(trainer.progress()).length), 0); await done();
}
Object.assign(tests, {
  async quizWrong() {
    const { page: p, done } = await open({ hash: "#bones" }); await p.click("#tab-quiz"); await p.click("label:has(#qtype-write)"); await p.click("#start"); const first = (await state(p)).Q;
    await p.fill("#answer", "<b>nonsense</b>"); await p.click("#quiz button[type=submit]"); assert.match(await text(p, ".say"), /You wrote: <b>nonsense<\/b>/, "typed text is shown as text"); await p.click("#next");
    await p.fill("#answer", "half typed"); await p.click("[data-lang=de]"); assert.equal(await p.inputValue("#answer"), "half typed", "switching language keeps typed text"); await p.click("[data-lang=en]");
    for (let i = 1; i < 10; i++) { await p.click("#skip"); await p.click("#next"); } assert.match(await text(p, "#quiz .big"), /0 \/ 10/); assert.equal(await p.locator("#quiz .item").count(), 10);
    await p.click("#retry"); assert.deepEqual((await state(p)).Q.queue.slice().sort(), first.queue.slice().sort()); await p.click("[aria-label='End round']"); assert.equal(await p.locator("#start").isVisible(), true);
    await p.click("label:has(#qtype-find)"); await p.click("#start"); const s = await state(p), id = s.Q.queue[0];
    if (s.Q.kind === "find") { const wrong = await p.evaluate((id) => { const V = viewer; V.overview(0, true); const a = V.anchors().filter((x) => x.part !== id && V.pick(x.x, x.y, 4) === x.part)[0], r = V.canvas.getBoundingClientRect(); return [r.x + a.x, r.y + a.y, a.part]; }, id); await p.mouse.click(wrong[0], wrong[1]); assert.match(await text(p, ".say"), /You tapped/); assert.equal(await p.evaluate(() => viewer.marks[trainer.state().Q.ans.given]), "bad"); }
    await p.click("#tab-explore"); await p.click("#tab-quiz"); assert.equal(await p.locator("#next").isVisible(), true, "a round survives a look at the atlas"); await done();
  },
  async layout() { // nothing may stick out sideways, at any common width, language or screen
    await Promise.all([[360, 640], [400, 860], [700, 760], [1440, 900]].map(async ([width, height]) => {
      const { page: p, done } = await open({ width, height, touch: width < 700 }); const wide = async (w) => { const r = await p.evaluate(() => { const W = innerWidth, bad = []; for (const e of document.querySelectorAll("header *, aside *")) { const b = e.getBoundingClientRect(); if (b.width && (b.right > W + 1 || b.left < -1) && !e.closest("svg")) bad.push(e.tagName + "." + e.className + " " + e.textContent.slice(0, 30)); } for (const e of document.querySelectorAll("aside button, aside b, aside h2, .seg button")) if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth) bad.push("clipped: " + e.textContent.slice(0, 40)); if (/\[object|undefined|NaN/.test(document.body.innerText)) bad.push("raw value on the page"); return [document.documentElement.scrollWidth > W, bad]; }); assert.deepEqual(r, [false, []], `${width} ${w}`); };
      for (const l of ["en", "de"]) { await p.click(`[data-lang=${l}]`); await p.click("[data-sys=brain]"); await regions(p); if (width >= 390) assert.equal(await p.evaluate(() => { const e = document.querySelector("#controls"); return e.scrollWidth <= e.clientWidth; }), true, `${width} ${l}: brain controls fit`); for (const s of ["organ", "bone", "brain", "muscle"]) { await p.click(`[data-sys=${s}]`); await wide(l + s); } await p.evaluate(() => { document.querySelector(".item[data-id=externaloblique]").click(); }); await wide(l + " card"); assert.equal(await p.locator("#card h2").isVisible(), true);
        await p.click("#tab-quiz"); await wide(l + " setup"); await p.click("label:has(#qtype-name)"); await p.click("#start"); await wide(l + " question"); for (const o of await p.locator(".opt").all()) assert.equal(await o.isVisible(), true); const st = await p.locator("#stage").boundingBox(); assert(st.height > 140, `stage ${st.height}`); await p.click("#skip"); await wide(l + " answer"); await p.click("#next", { timeout: 3000 }); await p.click("#tab-explore"); }
      await done(); }));
  },
  async bodies() { // switching between the woman and the man
    const has = (p, id) => p.waitForFunction((id) => viewer.meshes.some((m) => m.part === id), id, { timeout: 30000 }), names = (p) => p.locator("#list .item").evaluateAll((a) => a.map((e) => e.dataset.id)), on = (p, s) => p.getAttribute(`[data-sex=${s}]`, "aria-pressed");
    const { page: p, done } = await open(); assert.equal(await on(p, "m"), "true"); assert((await names(p)).includes("prostate") && !(await names(p)).includes("uterus")); await p.fill("#search", "uterus"); assert(!(await names(p)).includes("uterus")); await p.fill("#search", "");
    await p.click(".item[data-id=liver]"); await p.click("[data-sex=f]"); await has(p, "uterus"); assert.equal(await text(p, "#card h2"), "Liver", "a shared part stays selected"); assert.equal(await p.evaluate(() => viewer.meshes.some((m) => m.part === "prostate")), false); assert.equal(await p.evaluate(() => viewer.marks.liver), "sel"); assert.match(await text(p, "#note"), /real woman/);
    await p.click("[data-lang=de]"); assert.deepEqual(await p.locator("#sexes button").allInnerTexts(), ["Frau", "Mann"]); await p.fill("#search", "eileiter"); assert.deepEqual(await names(p), ["tube"]); await p.fill("#search", "eierst"); assert.deepEqual(await names(p), ["ovary"]); await p.click(".item[data-id=ovary]"); assert.equal(await text(p, "#card h2"), "der Eierstock"); assert.equal(await text(p, "#card .other"), "Ovary"); await p.fill("#search", ""); await p.click(".item[data-id=uterus]"); assert.equal(await text(p, "#card h2"), "die Gebärmutter");
    const at = await spot(p, "breast"); assert(at); await p.mouse.click(...at); assert.equal(await text(p, "#card h2"), "die Brustdrüse"); await p.click("[data-sex=m]"); await has(p, "prostate"); assert.equal(await p.locator("#card").isHidden(), true, "a part the other body lacks is deselected");
    await p.evaluate(() => { for (const s of ["f", "m", "f"]) document.querySelector(`[data-sex=${s}]`).click(); }); await has(p, "uterus"); assert.equal(await on(p, "f"), "true"); await p.waitForTimeout(300); assert.equal(await p.locator("#load").isHidden(), true);
    await p.click("#tab-quiz"); assert.equal(await p.locator("#sexes").isVisible(), true); await p.click("#start"); assert.equal(await p.locator("#sexes").isHidden(), true, "no switching inside a round"); assert(!(await state(p)).Q.queue.some((id) => ["prostate", "testis"].includes(id)));
    await p.reload(); await p.waitForSelector("html[data-ready]", { state: "attached" }); assert.equal(await on(p, "f"), "true", "the body is remembered"); await has(p, "uterus"); await done();
    // a failed download leaves the old body in place and says so
    const q = await open(); await q.page.route("**/meshes-female.json", (r) => r.fulfill({ status: 500, body: "" })); await q.page.click("[data-sex=f]"); await q.page.waitForFunction(() => document.querySelector("[data-sex=m]").getAttribute("aria-pressed") === "true" && document.querySelector("#load").hidden); assert.equal(await q.page.evaluate(() => viewer.meshes.length > 100), true); await q.page.unroute("**/meshes-female.json"); await q.page.click("[data-sex=f]"); await has(q.page, "uterus"); await q.ctx.close();
    // labels keep clear of the switch and the controls
    await Promise.all([[1280, 800], [390, 780]].map(async ([width, height]) => { const r = await open({ width, height, sex: "f" }); for (const s of ["organ", "bone", "muscle"]) { await r.page.click(`[data-sys=${s}]`); await r.page.waitForTimeout(500); assert.deepEqual(await r.page.evaluate(() => { const b = document.querySelector("#sexes").getBoundingClientRect(); return [...document.querySelectorAll("#labels button")].filter((e) => { const a = e.getBoundingClientRect(); return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top; }).map((e) => e.textContent); }), [], `${width} ${s}`); } await r.done(); }));
  },
  async brain() { // layers, the cut view, and loading in the background
    const seen = (p) => p.evaluate(() => [...new Set(viewer.meshes.filter((m) => m.visible && m.sys === "brain").map((m) => m.part))]), h2 = (p) => text(p, "#card h2");
    const { page: p, done } = await open({ hash: "#brain" }); await regions(p); await p.waitForTimeout(300); assert.equal(await p.getAttribute("[data-sys=brain]", "aria-pressed"), "true"); assert.equal(await p.locator("#load").isHidden(), true);
    let v = await seen(p); assert(v.includes("lobefrontal") && !v.includes("gyrusprecentral")); assert((await p.locator("#labels button").allInnerTexts()).includes("Frontal lobe"));
    await p.click("#folds"); v = await seen(p); assert(v.includes("gyrusprecentral") && v.includes("lobeoccipital") && !v.includes("lobefrontal")); await p.click("#deep"); v = await seen(p); assert(v.includes("thalamus") && !v.includes("gyrusprecentral") && !v.includes("lobefrontal"));
    await p.click("#half"); assert.equal(await p.evaluate(() => viewer.half), true); const at = await p.evaluate(() => { const V = viewer, a = V.anchors().find((x) => x.part === "callosum"), r = V.canvas.getBoundingClientRect(); for (let d = 0; d < 20; d++) if (V.pick(a.x, a.y - d, 1) === "callosum" && V.pick(a.x, a.y - d - 3, 1) === "callosum") return [r.x + a.x, r.y + a.y - d - 1]; }); assert(at); await p.mouse.click(...at); assert.equal(await h2(p), "Corpus callosum"); await p.click("[data-lang=de]"); assert.equal(await h2(p), "der Balken");
    await p.click("[data-k=close]"); await p.click("#surface"); await p.click(".item[data-id=gyrusprecentral]"); assert.equal(await h2(p), "die vordere Zentralwindung"); assert.equal(await p.getAttribute("#folds", "aria-pressed"), "true", "a fold opens the fold layer"); await p.click(".item[data-id=gyruscingulate]"); assert.equal(await p.getAttribute("#half", "aria-pressed"), "true", "the inner side opens the cut view"); await p.click(".item[data-id=lobetemporal]"); assert.equal(await p.getAttribute("#half", "aria-pressed"), "false");
    for (const [q, id] of [["broca", "gyrusinffrontal"], ["hypophyse", "pituitary"], ["amygdala", "amygdala"]]) { await p.fill("#search", q); assert((await p.locator("#list .item").evaluateAll((a) => a.map((e) => e.dataset.id))).includes(id), q); } await p.fill("#search", "");
    for (const s of ["organ", "bone", "muscle"]) { await p.click(`[data-sys=${s}]`); assert.equal((await seen(p)).length, 0, "no brain regions among " + s); assert.equal(await p.locator("#half").isHidden(), true); }
    await p.click("[data-sys=brain]"); await p.click("[data-sex=f]"); await p.waitForFunction(() => viewer.meshes.some((m) => m.part === "uterus") && viewer.has("brain")); assert.equal(await p.locator("#load").isHidden(), true);
    const off = await p.evaluate(() => { const V = viewer, a = V.box((m) => m.part === "cerebrum"), b = V.box((m) => m.sys === "brain" && /^(gyrus|lobe|insula)/.test(m.part)); return a.min.distanceTo(b.min) + a.max.distanceTo(b.max); }); assert(off < 5, `sits in her skull, ${off} mm off`); await done();
    // slow: the body is usable first, the brain tab waits with the loading bar; broken: it says so and works on the next try
    const q = await open({ init: () => {} }), slow = await q.ctx.newPage(); let go; const gate = new Promise((r) => (go = r)); let fail = true; await slow.route("**/meshes-brain.json", async (r) => { await gate; return fail ? r.fulfill({ status: 500, body: "" }) : r.continue(); }); await slow.goto(url); await slow.waitForSelector("html[data-ready]", { state: "attached", timeout: 30000 });
    await slow.click(".item[data-id=heart]"); assert.equal(await h2(slow), "Heart"); await slow.click("[data-sys=brain]"); assert.equal(await slow.locator("#bar").isVisible(), true); await slow.click(".item[data-id=thalamus]"); assert.equal(await h2(slow), "Thalamus"); go(); await slow.waitForFunction(() => /did not load/.test(document.querySelector("#load").textContent)); await slow.click("[data-sys=organ]"); assert.equal(await slow.locator("#load").isHidden(), true);
    fail = false; await slow.click("[data-sys=brain]"); await regions(slow); await slow.waitForFunction(() => document.querySelector("#load").hidden); assert(await slow.locator("#labels button").first().waitFor({ timeout: 4000 }).then(() => true)); await q.ctx.close();
  },
  async noWebGL() {
    const { page: p, done } = await open({ gl: false, locale: "de-DE", init: () => { HTMLCanvasElement.prototype.getContext = () => null; } }).catch((e) => { throw e; }); await p.waitForFunction(() => /WebGL/.test(document.querySelector("#load").textContent)); assert.equal(await text(p, "h1"), "Anatomie", "German browser starts in German");
    await p.click(".item[data-id=heart]"); assert.equal(await text(p, "#card h2"), "das Herz"); await p.click("#tab-quiz"); await p.click("#start"); assert.equal((await state(p)).Q.kind, "translate"); await p.click(".opt >> nth=0"); await p.click("#next"); await p.context().close();
  },
  async claude() { // inside claude.ai: voice and synced progress, with a stand-in for the host
    const { page: p, done } = await open({ init: () => { window.said = []; window.saved = null; const snap = { exists: true, metadata: { fromCache: false }, data: () => ({ progress: { "en:heart": { b: 4, t: 50, n: 4 } } }) };
      const host = { tts: { speak: async (t, o) => { said.push([t, o.language]); } }, user: { id: async () => "u1" }, db: { doc: (path) => ({ get: async () => { window.path = path; return snap; }, set: async (v) => { window.saved = v; } }) } }; window.claude = { use: async (n) => host[n] || null }; } });
    await p.waitForFunction(() => trainer.progress()["en:heart"]?.b === 4); assert.equal(await p.evaluate(() => path), "data/users/u1/progress"); await p.click(".item[data-id=stomach]"); await p.click("#card [aria-label='Hear it in German']"); await p.click("#card [aria-label='Hear it in English']"); assert.deepEqual(await p.evaluate(() => said), [["der Magen", "de"], ["Stomach", "en"]]);
    await p.click("#tab-quiz"); await p.click("#start"); await p.click("#skip"); await p.waitForFunction(() => saved && Object.keys(saved.progress).length === 2, null, { timeout: 4000 }); await done();
  },
});
let failed = 0; const run = Object.entries(tests).filter(([n]) => !only.length || only.includes(n));
const lane = async () => { for (let t; (t = run.shift()); ) { const at = Date.now(); try { await t[1](); console.log("ok  ", t[0], Date.now() - at, "ms"); } catch (e) { failed++; console.log("FAIL", t[0], "\n    ", (e.stack || e).toString().split("\n").slice(0, 14).join("\n     ")); } } };
await Promise.all([lane(), lane(), lane(), lane()]); await browser.close(); server.close(); process.exit(failed ? 1 : 0);
