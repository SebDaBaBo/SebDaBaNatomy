import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync, statSync } from "node:fs"; import { createRequire } from "node:module";
const require = createRequire(import.meta.url), { PARTS, GROUPS, LOBES } = require("../docs/parts.js"), L = require("../docs/logic.js");
const load = (f) => JSON.parse(readFileSync(new URL("../docs/" + f, import.meta.url))), BODIES = { m: load("meshes.json"), f: load("meshes-female.json") }, brain = load("meshes-brain.json"), on = (sex) => PARTS.filter((p) => !p.sex || p.sex === sex), byId = Object.fromEntries(PARTS.map((p) => [p.id, p])), DAY = 864e5;
const seeded = (s = 1) => () => (s = (s * 16807) % 2147483647) / 2147483647;

test("content: every part is complete, unique and has a mesh in its own system, in every body it belongs to", () => {
  const ids = new Set(); for (const p of PARTS) {
    assert(!ids.has(p.id), p.id); ids.add(p.id); assert(GROUPS[p.grp] && [1, 2].includes(p.lvl) && "mfnp".includes(p.g), p.id);
    for (const l of ["en", "de"]) { assert(p.name[l] && /^\p{Lu}/u.test(p.name[l]), `${p.id} ${l}`); assert(/[.!]$/.test(p.fact[l]) && p.fact[l].length > 20, `${p.id} fact ${l}`); }
    for (const [sex, meshes] of Object.entries(BODIES)) assert.equal([...meshes, ...brain].some((m) => (p.of || [p.id]).includes(m.part) && m.sys === p.sys), !p.sex || p.sex === sex, `mesh ${p.id} ${sex}`);
  }
  for (const m of [...BODIES.m, ...BODIES.f, ...brain]) assert(ids.has(m.part) || m.sys.startsWith("ctx-"), m.part);
  for (const l of ["en", "de"]) for (const sys of ["organ", "bone", "muscle", "brain"]) { const n = PARTS.filter((p) => p.sys === sys).map((p) => p.name[l]); assert.equal(new Set(n).size, n.length, `${sys} ${l}`); }
});
test("content: what only one body has", () => {
  const only = (sex) => PARTS.filter((p) => p.sex === sex).map((p) => p.id).sort(); assert.deepEqual(only("f"), ["breast", "cervix", "ovary", "tube", "uterus"]); assert.deepEqual(only("m"), ["prostate", "testis"]);
  assert.deepEqual(byId.breast.lv, [0], "breast is a surface part"); assert.equal(byId.liver.sex, "");
});
test("brain: lobes and folds fit together, and every region shows in some layer", () => {
  const regions = PARTS.filter((p) => p.sys === "brain"), folds = regions.filter((p) => p.grp.startsWith("gyr")).map((p) => p.id), used = Object.values(LOBES).flat();
  assert.deepEqual(used.slice().sort(), folds.slice().sort(), "each fold belongs to exactly one lobe"); for (const p of regions) { assert(p.lv.length && p.lv.every((d) => d >= 0 && d <= 2), p.id); assert(p.of ? p.lv.join() === "0" : true, p.id); }
  for (const id of [...used, "lobeoccipital", "insula", "thalamus", "hippocampus"]) assert.deepEqual(brain.filter((m) => m.part === id).map((m) => m.side).sort(), ["l", "r"], id);
  const r = seeded(9); for (let i = 0; i < 40; i++) for (const p of regions) for (const id of L.options(p, PARTS, "en", r)) assert(!p.of?.includes(id) && !byId[id].of?.includes(p.id), `${id} next to ${p.id}`);
});
test("brain: its regions fill the cerebrum of the man they were scanned with", () => {
  const app = readFileSync(new URL("../docs/app.js", import.meta.url), "utf8"), { from, size } = eval("(" + app.match(/BRAIN = (\{.*?\});/)[1] + ")");
  const box = (rows) => [0, 1, 2].map((i) => [Math.min(...rows.map((r) => r.lo[i])), Math.max(...rows.map((r) => r.lo[i] + r.size[i]))]);
  const cortex = box(brain.filter((m) => m.part.startsWith("gyrus") || ["lobeoccipital", "insula"].includes(m.part))), whole = box(BODIES.m.filter((m) => m.part === "cerebrum"));
  for (const i of [0, 1, 2]) { assert(Math.abs(whole[i][0] - from[i]) < 0.1 && Math.abs(whole[i][1] - from[i] - size[i]) < 0.1); for (const k of [0, 1]) assert(Math.abs(cortex[i][k] - whole[i][k]) < 2, `axis ${i}: ${cortex[i]} vs ${whole[i]}`); }
});
test("content: mesh indices stay in range and both sides exist for paired parts", () => {
  for (const meshes of [...Object.values(BODIES), brain]) {
  for (const m of meshes) { const b = Buffer.from(m.f, "base64"), a = m.wide ? new Uint32Array(b.buffer, b.byteOffset, m.nf * 3) : new Uint16Array(new Uint8Array(b).buffer); assert.equal(a.length, m.nf * 3); assert(a.every((i) => i < m.nv), m.part); }
  if (meshes !== brain) for (const id of ["kidney", "lung", "femur", "scapula", "biceps", "deltoid", "gastrocnemius", ...(meshes === BODIES.f ? ["ovary", "tube", "breast"] : ["testis"])]) assert.deepEqual(meshes.filter((m) => m.part === id).map((m) => m.side).sort(), ["l", "r"], id);
  }
});
test("German articles inflect the adjective", () => {
  const de = (id) => L.withArticle(byId[id], "de");
  assert.equal(de("pectoralismajor"), "der große Brustmuskel"); assert.equal(de("externaloblique"), "der äußere schräge Bauchmuskel"); assert.equal(de("liver"), "die Leber"); assert.equal(de("ribs"), "die Rippen"); assert.equal(de("heart"), "das Herz"); assert.equal(de("iliopsoas"), "der Lenden-Darmbein-Muskel"); assert.equal(L.withArticle(byId.liver, "en"), "Liver");
  for (const p of PARTS) assert(!/ \p{Ll}+er \p{Lu}/u.test(de(p.id)), de(p.id));
});
test("typing: own names, articles, umlaut spellings and synonyms count", () => {
  for (const p of PARTS) for (const l of ["en", "de"]) for (const s of [p.name[l], p.name[l].toUpperCase(), L.withArticle(p, l), "the " + p.name[l], ...p.alt[l], p.la]) assert.equal(L.check(s, p, l, PARTS), "exact", `${p.id} ${l} ${s}`);
  const ok = (s, id, l) => assert.notEqual(L.check(s, byId[id], l, PARTS), "wrong", s), no = (s, id, l) => assert.equal(L.check(s, byId[id], l, PARTS), "wrong", s);
  ok("Dünndarm", "smallintestine", "de"); ok("duenndarm", "smallintestine", "de"); ok("Dunndarm", "smallintestine", "de"); ok("fussknochen" && "Fußwurzelknochen", "tarsals", "de"); ok("mittelfussknochen", "metatarsals", "de"); ok("oesophagus", "esophagus", "en"); ok("shoulderblade", "scapula", "en"); ok("grosser brustmuskel", "pectoralismajor", "de"); ok("stomache", "stomach", "en");
  no("", "liver", "en"); no("   ", "liver", "en"); no("Lunge", "liver", "de"); no("Dickdarm", "smallintestine", "de"); no("pectoralis minor", "pectoralismajor", "en"); no("kleiner Brustmuskel", "pectoralismajor", "de"); no("Speiche", "ulna", "de"); no("quadriceps", "rectusfemoris", "en"); no("metacarpal bones", "metatarsals", "en"); no("Mittelhandknochen", "metatarsals", "de"); no("semitendinosus", "semimembranosus", "en");
});
test("typing: no part ever accepts the name of another", () => {
  for (const l of ["en", "de"]) for (const p of PARTS) for (const q of PARTS) if (p !== q) for (const s of [q.name[l], q.la]) if (!L.answers(p, l).includes(L.norm(s))) assert.equal(L.check(s, p, l, PARTS), "wrong", `${s} accepted for ${p.id}`);
});
test("typing: one wrong letter is forgiven in long names", () => {
  let n = 0, hit = 0; for (const p of PARTS) for (const l of ["en", "de"]) if (L.norm(p.name[l]).length > 7) { n++; const s = p.name[l]; hit += L.check(s.slice(0, 4) + "x" + s.slice(5), p, l, PARTS) !== "wrong"; } assert(hit / n > 0.97, `${hit}/${n}`);
});
test("rounds: basics first, then what is due, weakest first, no repeats", () => {
  const bones = PARTS.filter((p) => p.sys === "bone"), now = 1e12; const a = L.round(bones, {}, "en", 10, now, seeded());
  assert.equal(new Set(a).size, 10); assert(a.every((id) => byId[id].lvl === 1 && byId[id].sys === "bone"));
  let pr = {}; for (const id of ["femur", "tibia", "ulna"]) pr = L.grade(pr, "en", id, true, now - 5 * DAY); pr = L.grade(pr, "en", "skull", true, now); pr["en:ribs"] = { b: 5, t: now - DAY, n: 9 };
  const b = L.round(bones, pr, "en", 10, now, seeded(5)); for (const id of ["femur", "tibia", "ulna"]) assert(b.includes(id), id); assert(!b.includes("ribs"));
  assert.equal(L.round(bones.slice(0, 4), {}, "de", 10, now).length, 4); assert(!L.round(bones, pr, "de", 10, now, seeded()).some((id) => !byId[id]));
});
test("progress: boxes go up, fall by two, stay per language and merge by newest answer", () => {
  let p = {}; for (let i = 0; i < 7; i++) p = L.grade(p, "de", "liver", true, i); assert.equal(L.rec(p, "de", "liver").b, 5); assert(L.isKnown(p, "de", "liver")); assert(!L.isKnown(p, "en", "liver"));
  p = L.grade(p, "de", "liver", false, 9); assert.equal(L.rec(p, "de", "liver").b, 3); assert.equal(L.grade({}, "en", "x", false, 1)["en:x"].b, 0);
  const m = L.merge({ a: { b: 1, t: 5, n: 1 }, c: { b: 2, t: 1, n: 1 } }, { a: { b: 4, t: 2, n: 1 }, c: { b: 3, t: 8, n: 2 }, d: { b: 99, t: 8 }, e: null }); assert.deepEqual([m.a.b, m.c.b, m.d, m.e], [1, 3, undefined, undefined]);
});
test("choices: four different names from the same system, the right one among them", () => {
  const r = seeded(3); for (const sex of ["m", "f"]) for (const p of on(sex)) for (const l of ["en", "de"]) { const o = L.options(p, on(sex), l, r); assert(o.every((i) => on(sex).includes(byId[i]))); assert.equal(new Set(o.map((i) => byId[i].name[l])).size, 4); assert(o.includes(p.id) && o.every((i) => byId[i].sys === p.sys)); }
  assert.deepEqual([0, 1, 2, 3, 5].map((b) => L.kind("auto", b)), ["name", "find", "translate", "write", "write"]); assert.equal(L.kind("find", 0), "find");
});
test("loading bar matches the real download sizes", () => {
  const app = readFileSync(new URL("../docs/app.js", import.meta.url), "utf8"); for (const f of ["meshes.json", "meshes-female.json", "meshes-brain.json"]) { const said = +app.match(new RegExp(`"${f}", (\\d+)`))[1], real = statSync(new URL("../docs/" + f, import.meta.url)).size; assert(Math.abs(said / real - 1) < 0.02, `${f} ${said} vs ${real}`); }
});
