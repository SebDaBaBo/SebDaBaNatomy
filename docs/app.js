{
/* the 3D files and their sizes in bytes. The brain regions are one file for both bodies, placed by the box of the man's cerebrum */
const BRAIN = { from: [-67.69, 1522.19, 4.39], size: [133.96, 111.1, 170.91] };
const BODY = { m: ["meshes.json", 3706078], f: ["meshes-female.json", 4630135] }, FILES = { ...BODY, brain: ["meshes-brain.json", 1555101] };
const KEY = "anatomy-trainer-v1", SYS = ["organ", "bone", "muscle", "brain"], HASH = { organ: "organs", bone: "bones", muscle: "muscles", brain: "brain" };
const T = {
  title: ["Anatomy", "Anatomie"], organ: ["Organs", "Organe"], bone: ["Bones", "Knochen"], muscle: ["Muscles", "Muskeln"], brain: ["Brain", "Gehirn"],
  loading: ["Loading the 3D body", "Das 3D-Modell wird geladen"], nogl: ["This browser cannot show the 3D body (WebGL is off). The list and the translation quiz still work.", "Dieser Browser kann das 3D-Modell nicht zeigen (WebGL ist aus). Liste und Übersetzungsquiz funktionieren trotzdem."],
  failed: ["The 3D body did not load. Check your connection and reload the page.", "Das 3D-Modell wurde nicht geladen. Prüfe die Verbindung und lade die Seite neu."],
  front: ["Front", "Vorn"], back: ["Back", "Hinten"], surface: ["Surface", "Außen"], deep: ["Deep", "Tief"], lobes: ["Lobes", "Lappen"], folds: ["Folds", "Windungen"], half: ["Half", "Hälfte"], halfH: ["Cut the brain in half", "Gehirn in der Mitte aufschneiden"], side: ["Side", "Seite"], labels: ["Labels", "Namen"], zoomin: ["Zoom in", "Vergrößern"], zoomout: ["Zoom out", "Verkleinern"],
  unhide: ["Show hidden", "Alle zeigen"], explore: ["Explore", "Erkunden"], quiz: ["Quiz", "Quiz"], search: ["Search in English or German", "Auf Deutsch oder Englisch suchen"], none: ["No part matches that search.", "Kein Körperteil passt zu dieser Suche."],
  body: ["Body", "Körper"], f: ["Woman", "Frau"], m: ["Man", "Mann"],
  notem: ["This body is a scan of a man. A learning aid, not medical advice.", "Dieser Körper ist der Scan eines Mannes. Eine Lernhilfe, kein medizinischer Rat."],
  notef: ["Her organs, pelvis and leg bones are modelled from scans of a real woman. The other bones, the muscles, brain, eyes, stomach, esophagus, gallbladder and adrenal glands come from the man's scan, fitted to her proportions. The vagina and vulva are missing because the source has no model of them. A learning aid, not medical advice.", "Ihre Organe, Becken- und Beinknochen sind nach Scans einer echten Frau modelliert. Die übrigen Knochen, Muskeln, Gehirn, Augen, Magen, Speiseröhre, Gallenblase und Nebennieren stammen aus dem Scan des Mannes und sind an ihre Proportionen angepasst. Vagina und Vulva fehlen, weil die Quelle kein Modell davon enthält. Eine Lernhilfe, kein medizinischer Rat."],
  canvas: ["3D model of the body. Drag to turn, scroll or pinch to zoom, tap a part to see its name.", "3D-Modell des Körpers. Ziehen zum Drehen, scrollen oder zwei Finger zum Zoomen, antippen für den Namen."],
  latin: ["Latin", "Latein"], hide: ["Hide part", "Ausblenden"], close: ["Close", "Schließen"], prev: ["Previous part", "Vorheriger Körperteil"], next: ["Next part", "Nächster Körperteil"], hear: ["Hear it in", "Anhören auf"], en: ["English", "Englisch"], de: ["German", "Deutsch"],
  setup: ["Practise", "Üben"], how: ["How do you want to practise?", "Wie möchtest du üben?"],
  auto: ["Adaptive", "Adaptiv"], autoH: ["Starts easy and gets harder with every part you learn.", "Beginnt leicht und wird mit jedem gelernten Körperteil schwerer."],
  name: ["Name it", "Benennen"], nameH: ["A part lights up. Choose its name.", "Ein Körperteil leuchtet auf. Wähle den Namen."],
  find: ["Find it", "Finden"], findH: ["Tap the right place on the body.", "Tippe die richtige Stelle am Körper an."],
  translate: ["Translate", "Übersetzen"], translateH: ["From German to English.", "Vom Englischen ins Deutsche."],
  write: ["Write it", "Schreiben"], writeH: ["Type the name. Small typos are fine.", "Schreibe den Namen. Kleine Tippfehler sind erlaubt."],
  scope: ["Which parts?", "Welche Körperteile?"], all: ["Everything", "Alles"], start: ["Start 10 questions", "10 Fragen starten"], known: ["Learned in English", "Auf Deutsch gelernt"], of: ["of", "von"],
  reset: ["Reset progress", "Fortschritt löschen"], sure: ["Delete all progress in both languages?", "Den gesamten Fortschritt in beiden Sprachen löschen?"], yes: ["Delete", "Löschen"], no: ["Keep it", "Behalten"],
  qname: ["What is this called?", "Wie heißt das?"], qwrite: ["What is this called?", "Wie heißt das?"], qfind: ["Tap on the body:", "Tippe auf den Körper:"], qtranslate: ["What is this in English?", "Wie heißt das auf Deutsch?"],
  findtip: ["Drag to turn the body, pinch or scroll to zoom.", "Ziehen dreht den Körper, zwei Finger oder Scrollen zoomt."],
  type: ["Type the English name", "Deutschen Namen eingeben"], check: ["Check", "Prüfen"], skip: ["I don't know", "Weiß ich nicht"], right: ["Correct", "Richtig"], close1: ["Correct, with a small typo", "Richtig, mit kleinem Tippfehler"], wrong: ["Not quite", "Nicht ganz"], solution: ["The answer", "Die Lösung"], taps: ["You tapped", "Angetippt"], wrote: ["You wrote", "Deine Antwort"],
  nextq: ["Next question", "Nächste Frage"], result: ["See result", "Zum Ergebnis"], quit: ["End round", "Runde beenden"], done: ["Round finished", "Runde geschafft"], correct: ["correct", "richtig"], again: ["Look at these again", "Diese noch einmal ansehen"], retry: ["Practise these", "Diese üben"], fresh: ["New round", "Neue Runde"], perfect: ["All correct. These parts come back later, a little harder.", "Alles richtig. Diese Körperteile kommen später wieder, etwas schwerer."], step: ["Question", "Frage"],
};
const $ = (s) => document.querySelector(s), byId = Object.fromEntries(PARTS.map((p) => [p.id, p]));
const h = (tag, a = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(a)) if (k.startsWith("on")) e[k] = v; else if (v === true) e.setAttribute(k, ""); else if (v !== false && v != null) e.setAttribute(k, v); e.append(...kids.flat().filter((x) => x != null && x !== false)); return e; };
const icon = (d) => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS("http://www.w3.org/2000/svg", "path"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", d); s.append(p); return s; };
const SPEAKER = "M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13", LEFT = "m15 5-7 7 7 7", RIGHT = "m9 5 7 7-7 7", CROSS = "M6 6l12 12M18 6 6 18";
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const kept = read(), t = (k) => T[k][S.lang === "de" ? 1 : 0], other = () => (S.lang === "de" ? "en" : "de"), full = (p, l = S.lang) => Logic.withArticle(p, l);

/* S is plain JSON so that a new version of the page can pick up where this one was */
let S = { lang: /^de/.test(navigator.language) ? "de" : "en", sex: "m", sys: "organ", mode: "explore", sel: null, labels: null, deep: 0, half: false, qtype: "auto", scope: "sys", Q: null, ...kept.prefs };
let progress = kept.progress || {}, V = null, tts = null, store = null, confirming = false, saveTimer;
if (!["en", "de"].includes(S.lang)) S.lang = "en"; if (!BODY[S.sex]) S.sex = "m"; if (!SYS.includes(S.sys)) S.sys = "organ";

function save(remote) {
  const { lang, sex, sys, labels, qtype, scope } = S;
  try { localStorage.setItem(KEY, JSON.stringify({ prefs: { lang, sex, sys, labels, qtype, scope }, progress })); } catch {}
  if (remote && store) { clearTimeout(saveTimer); saveTimer = setTimeout(() => store.set({ progress }).catch(() => {}), 1200); }
}
const here = (p) => !p.sex || p.sex === S.sex, body = () => PARTS.filter(here), pool = (sys = S.sys) => body().filter((p) => p.sys === sys);
const say = (s) => { $("#live").textContent = s; };

// ---------------------------------------------------------------- speech
const voices = () => (window.speechSynthesis ? speechSynthesis.getVoices() : []);
const canSpeak = (lang) => !!tts || voices().some((v) => v.lang.toLowerCase().startsWith(lang));
async function speak(p, lang) {
  const text = full(p, lang);
  if (tts) { try { await tts.speak(text, { language: lang, rate: 0.9 }); return; } catch (e) { if (e?.code === "not_granted") { tts = null; render(); } else if (e?.code !== "unavailable") return; } }
  const v = voices().find((x) => x.lang.toLowerCase().startsWith(lang)); if (!v) return;
  const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u);
}
const hear = (p, lang) => canSpeak(lang) && h("button", { class: "icon", type: "button", "aria-label": `${t("hear")} ${t(lang)}`, title: `${t("hear")} ${t(lang)}`, onclick: () => speak(p, lang) }, icon(SPEAKER));

// ---------------------------------------------------------------- the body
/* the layers a part can be looked for in, starting from the one on screen; the brain can also be cut in half */
function views(p, now = { deep: 0 }) {
  const lv = p.lv.slice(Math.max(0, p.lv.indexOf(+now.deep))), whole = lv.map((deep) => ({ deep, half: false })), cut = (p.lv.includes(1) ? [1, 2] : p.lv).filter((d) => p.lv.includes(d)).map((deep) => ({ deep, half: true }));
  if (p.sys !== "brain") return whole; if (p.half) return cut; return [...(now.half && p.lv.includes(+now.deep) ? [{ deep: +now.deep, half: true }] : []), ...whole, ...cut.slice(-1)];
}
/* show one part from its best side; go deeper, then see-through, until enough of it is visible */
function reveal(id, mark = "sel", also = {}) {
  const p = byId[id]; S.sys = p.sys; if (!V) return;
  if (!V.has(p.sys)) return void stage({ [id]: mark, ...also }); let share = 0; curtain(null);
  for (const v of views(p, S)) { V.set({ sys: p.sys, ...v, ghost: false, marks: { [id]: mark, ...also } }); share = V.focus(id); if (share >= 0.4) break; }
  if (share < 0.4) { V.set({ ghost: true }); V.focus(id); }
  S.deep = V.deep; S.half = V.half;
}
function overview(marks = {}) { if (!V) return; stage(marks); pad(); V.overview(); }
/* put the current system on screen; if its meshes are still on the way, say so and come back when they are here */
function stage(marks) { V.set({ sys: S.sys, deep: S.deep, half: S.half, ghost: false, marks }); if (V.has(S.sys)) curtain(null); else needBrain(); }
/* can this part be tapped from some side? if so, at which depth */
function findable(id) {
  const p = byId[id]; if (!V?.has(p.sys)) return null; const was = { sys: V.sys, deep: V.deep, half: V.half, ghost: V.ghost, marks: V.marks, hidden: V.hidden }; let out = null;
  for (const at of views(p)) { V.set({ sys: p.sys, ...at, ghost: false, marks: {}, hidden: new Set() }); const v = V.bestView(id); if (v.share > 0.3) { out = at; break; } }
  V.set(was); return out;
}
const labelled = () => S.mode === "explore" && (S.labels ?? innerWidth > 640);
function pad() { const w = labelled() && V ? (V.w > 560 ? Math.min(170, V.w * 0.24) : V.w * 0.27) : 0; if (V) V.pad = { l: w, r: w, b: 64 }; }
const NS = "http://www.w3.org/2000/svg";
function clearLabels() { $("#labels").replaceChildren(); $("#lines").replaceChildren(); }
function drawLabels() {
  clearLabels(); if (!V || !V.meshes.length) return;
  const q = S.mode === "quiz", show = q ? (S.Q?.ans ? S.Q.queue[S.Q.i] : null) : S.sel, every = labelled() && !(show && V.ghost);
  if (!every && !show) return;
  const W = V.w, H = V.h, step = 24, top = 8, bottom = H - 66, room = Math.max(1, Math.floor((bottom - 60) / step));
  const by = new Map(); for (const a of V.anchors()) if (a.part === show || (every && a.n > 7 && a.y < bottom)) by.set(a.part, [...(by.get(a.part) || []), a]);
  let rows = [...by].map(([id, a]) => { a.sort((x, y) => x.x - y.x); return { id, l: a[0], r: a[a.length - 1], n: a.reduce((s, x) => s + x.n, 0) + (id === show ? 1e9 : 0) }; });
  rows = rows.sort((a, b) => b.n - a.n).slice(0, room * 2).sort((a, b) => a.l.y - b.l.y);
  // parts clearly on one side are labelled there; middle and paired ones fill the emptier column
  const col = { l: [], r: [] }, put = (x, s) => { if (col[s].length >= room) s = s === "l" ? "r" : "l"; col[s].push({ id: x.id, a: x[s] }); }, off = (x) => x.l === x.r && Math.abs(x.l.x - W / 2) > W * 0.03;
  for (const x of rows) if (off(x)) put(x, x.l.x < W / 2 ? "l" : "r");
  for (const x of rows) if (!off(x)) { const near = (s) => col[s].filter((o) => Math.abs(o.a.y - x[s].y) < 90).length * 3 + col[s].length; put(x, near("l") <= near("r") ? "l" : "r"); }
  const topOf = { l: 60, r: top }, out = [], lines = [];
  for (const s of ["l", "r"]) {
    const c = col[s].sort((a, b) => a.a.y - b.a.y); c.forEach((x, i) => { x.y = Math.max(x.a.y - step / 2, i ? c[i - 1].y + step : topOf[s]); });
    for (let i = c.length - 1, lim = bottom - step; i >= 0; i--, lim -= step) { c[i].y = Math.max(topOf[s], Math.min(c[i].y, lim)); lim = c[i].y; }
    for (const x of c) { const on = x.id === show, b = h("button", { type: "button", class: on ? "on" : null, tabindex: -1, style: `top:${x.y}px;${s === "l" ? "left:10px" : "right:10px"}`, onclick: () => S.mode === "explore" && select(x.id) }, byId[x.id].name[S.lang]); out.push(b); lines.push([x, s, b, on]); }
  }
  $("#labels").append(...out);
  const wide = lines.map((l) => l[2].offsetWidth);
  $("#lines").append(...lines.flatMap(([x, s, , on], i) => {
    const l = document.createElementNS(NS, "path"), d = document.createElementNS(NS, "circle"), x0 = s === "l" ? 12 + wide[i] : W - 12 - wide[i], y0 = x.y + step / 2, bend = x0 + (s === "l" ? 12 : -12);
    l.setAttribute("d", `M${x0} ${y0}H${bend}L${x.a.x} ${x.a.y}`); l.setAttribute("fill", "none"); d.setAttribute("cx", x.a.x); d.setAttribute("cy", x.a.y); d.setAttribute("r", on ? 4 : 2.2); if (on) { l.setAttribute("class", "on"); l.setAttribute("stroke-width", 2); d.setAttribute("class", "on"); } return [l, d];
  }));
}

// ---------------------------------------------------------------- explore
function select(id) {
  S.sel = id; S.mode = "explore"; if (id && V?.hidden.has(id)) { const n = new Set(V.hidden); n.delete(id); V.hidden = n; }
  if (id) { pad(); reveal(id); } else if (V) V.set({ marks: {}, ghost: false });
  render(); if (id) { say(`${full(byId[id])}. ${full(byId[id], other())}`); $("#card").scrollTop = 0; $(`.item[data-id=${id}]`)?.scrollIntoView({ block: "nearest" }); }
}
function step(d) { const ids = pool().map((p) => p.id), i = ids.indexOf(S.sel); select(ids[(i + d + ids.length) % ids.length]); }
function card() {
  const c = $("#card"), p = byId[S.sel]; c.hidden = !p; if (!p) return;
  const o = other(), focus = document.activeElement?.dataset?.k;
  const btn = (k, d, fn) => h("button", { class: "icon", type: "button", "data-k": k, "aria-label": t(k), title: t(k), onclick: fn }, icon(d));
  c.replaceChildren(...[
    h("div", { class: "name" }, h("h2", { lang: S.lang }, full(p)), hear(p, S.lang) || h("span"), h("p", { class: "other", lang: o }, full(p, o)), hear(p, o) || h("span")),
    p.la !== p.name.en && p.la !== p.name.de && h("p", { class: "latin" }, `${t("latin")}: `, h("i", { lang: "la" }, p.la)), h("p", { class: "fact" }, p.fact[S.lang]),
    h("div", { class: "row" }, btn("prev", LEFT, () => step(-1)), btn("next", RIGHT, () => step(1)),
      V && h("button", { class: "btn", type: "button", onclick: () => { V.set({ hidden: new Set([...V.hidden, p.id]) }); select(null); } }, t("hide")),
      h("span", { class: "push" }), btn("close", CROSS, () => { select(null); if (V) { pad(); V.overview(); } }))].filter(Boolean));
  if (focus) c.querySelector(`[data-k=${focus}]`)?.focus();
}
const meter = (v) => h("span", { class: "meter" }, h("i", { style: `width:${v * 100}%` }));
function list() {
  const q = Logic.norm($("#search").value), hit = (p) => !q || ["en", "de"].some((l) => Logic.answers(p, l).some((a) => a.includes(q)));
  const from = q ? body() : pool(), out = [];
  for (const [g, [sys, en, de]] of Object.entries(GROUPS)) {
    const ps = from.filter((p) => p.grp === g && hit(p)); if (!ps.length) continue;
    out.push(h("h3", {}, q ? `${t(sys)}: ${S.lang === "de" ? de : en}` : S.lang === "de" ? de : en), ...ps.map((p) => h("button", { class: "item", type: "button", "data-id": p.id, "aria-current": p.id === S.sel ? "true" : null, onclick: () => select(p.id) },
      h("span", {}, h("b", {}, full(p)), h("small", { lang: other() }, full(p, other()))), Logic.rec(progress, S.lang, p.id).b > 0 && meter(Logic.rec(progress, S.lang, p.id).b / 5))));
  }
  $("#list").replaceChildren(...(out.length ? out : [h("p", { class: "muted" }, t("none"))]));
}

// ---------------------------------------------------------------- quiz
function begin(ids) {
  const from = S.scope === "all" ? body() : pool(); confirming = false;
  S.Q = { queue: ids || Logic.round(V?.has(S.sys) ? from : from.filter((p) => p.name.en !== p.name.de), progress, S.lang, 10, Date.now()), i: -1, log: [], ans: null, lang: S.lang }; if (V) V.hidden = new Set(); ask();
}
function ask() {
  const Q = S.Q; Q.i++; Q.ans = null; if (Q.i >= Q.queue.length) { Q.over = true; S.deep = 0; S.half = false; overview(); return render(); }
  const p = byId[Q.queue[Q.i]]; let k = Logic.kind(S.qtype, Logic.rec(progress, S.lang, p.id).b), at;
  if (!V?.has(p.sys)) k = "translate"; else if (k === "translate" && p.name.en === p.name.de) k = "name"; else if (k === "find" && !(at = findable(p.id))) k = "name";
  Q.kind = k; Q.opts = k === "name" || k === "translate" ? Logic.options(p, body(), S.lang) : null; S.deep = 0; S.half = false; stageQuestion(at); render();
  if (k === "write") $("#answer")?.focus();
}
function stageQuestion(at) {
  const Q = S.Q, p = byId[Q.queue[Q.i]]; S.sys = p.sys; if (V) V.pad = { l: 0, r: 0, b: 64 };
  if (Q.kind === "find") { at ||= findable(p.id); S.deep = at?.deep || 0; S.half = !!at?.half; overview(); } else if (Q.kind === "translate") overview(); else reveal(p.id);
}
function answer(given) {
  const Q = S.Q; if (!Q || Q.ans || Q.over) return; const p = byId[Q.queue[Q.i]]; let ok, note = null;
  if (Q.kind === "write") { const r = given == null ? "wrong" : Logic.check(given, p, S.lang, PARTS); ok = r !== "wrong"; note = r === "close" ? "close1" : null; } else ok = given === p.id;
  progress = Logic.grade(progress, S.lang, p.id, ok, Date.now()); Q.ans = { ok, given: given ?? null, note }; Q.log.push(ok); save(true);
  if (V) {
    const bad = !ok && Q.kind === "find" && given ? { [given]: "bad" } : {};
    if (Q.kind === "find" && ok) V.set({ marks: { [p.id]: "good" } }); else reveal(p.id, "good", bad);
  }
  render(); say(`${t(ok ? "right" : "wrong")}. ${full(p)}`); $("#next")?.focus();
}
function quiz() {
  const box = $("#quiz"), Q = S.Q; if (S.mode !== "quiz") return;
  if (!Q) {
    const radio = (group, val, now, label, hint, set) => h("label", { class: "pick" }, h("input", { type: "radio", name: group, id: `${group}-${val}`, checked: now === val, onchange: () => { set(val); save(); render(); $(`#${group}-${val}`)?.focus(); } }), h("b", {}, label), hint && h("small", {}, hint));
    return box.replaceChildren(...[h("h2", {}, t("setup")),
      h("fieldset", { class: "two" }, h("legend", {}, t("scope")), radio("scope", "sys", S.scope, t(S.sys), null, (v) => (S.scope = v)), radio("scope", "all", S.scope, t("all"), null, (v) => (S.scope = v))),
      h("fieldset", {}, h("legend", {}, t("how")), ["auto", "name", "find", "translate", "write"].map((k) => radio("qtype", k, S.qtype, t(k), t(k + "H"), (v) => (S.qtype = v)))),
      h("div", { class: "foot" }, h("button", { class: "btn go", type: "button", id: "start", onclick: () => begin() }, t("start"))),
      h("h3", {}, t("known")), ...SYS.map((s) => { const all = pool(s), n = all.filter((p) => Logic.isKnown(progress, S.lang, p.id)).length; return h("div", { class: "stat" }, h("span", {}, t(s)), h("span", {}, `${n} ${t("of")} ${all.length}`), meter(n / all.length)); }),
      Object.keys(progress).length ? confirming ? h("div", { class: "say b" }, h("p", {}, t("sure")), h("div", { class: "row", style: "margin-top:10px" }, h("button", { class: "btn", type: "button", id: "reset-yes", onclick: () => { progress = {}; confirming = false; save(true); render(); } }, t("yes")), h("button", { class: "btn", type: "button", onclick: () => { confirming = false; render(); } }, t("no"))))
        : h("div", {}, h("button", { class: "btn", type: "button", id: "reset", onclick: () => { confirming = true; render(); $("#reset-yes")?.focus(); } }, t("reset"))) : null].filter(Boolean));
  }
  if (Q.over) {
    const miss = [...new Set(Q.queue.filter((_, i) => !Q.log[i]))], good = Q.log.filter(Boolean).length;
    return box.replaceChildren(h("h2", {}, t("done")), h("p", {}, h("span", { class: "big" }, `${good} / ${Q.queue.length}`), ` ${t("correct")}`),
      ...(miss.length ? [h("h3", {}, t("again")), h("div", {}, miss.map((id) => h("button", { class: "item", type: "button", onclick: () => { S.Q = null; select(id); } }, h("span", {}, h("b", {}, full(byId[id])), h("small", { lang: other() }, full(byId[id], other()))), meter(Logic.rec(progress, S.lang, id).b / 5))))] : [h("p", {}, t("perfect"))]),
      h("div", { class: "row" }, miss.length ? h("button", { class: "btn go", type: "button", id: "retry", onclick: () => begin(miss) }, t("retry")) : null, h("button", { class: miss.length ? "btn" : "btn go", type: "button", id: "fresh", onclick: () => { S.Q = null; S.mode = "quiz"; overview(); render(); } }, t("fresh"))));
  }
  const p = byId[Q.queue[Q.i]], a = Q.ans, o = other(), typed = $("#answer")?.value;
  const top = h("div", { class: "row" }, h("div", { class: "steps", role: "img", "aria-label": `${t("step")} ${Q.i + 1} ${t("of")} ${Q.queue.length}` }, Q.queue.map((_, i) => h("i", { class: i < Q.log.length ? (Q.log[i] ? "g" : "b") : i === Q.i ? "n" : null }))), h("button", { class: "icon", type: "button", "aria-label": t("quit"), title: t("quit"), onclick: () => { S.Q = null; S.deep = 0; S.half = false; overview(); render(); } }, icon(CROSS)));
  const out = [top, h("p", { class: "muted" }, t("q" + Q.kind))];
  if (Q.kind === "find") out.push(h("h2", {}, full(p)), !a && h("p", { class: "muted" }, t("findtip")));
  if (Q.kind === "translate") out.push(h("h2", { lang: o }, full(p, o)));
  if (Q.opts) out.push(h("div", { class: "opts" }, Q.opts.map((id, i) => h("button", { class: "opt" + (a ? (id === p.id ? " g" : id === a.given ? " b" : "") : ""), type: "button", "data-id": id, disabled: !!a, onclick: () => answer(id) }, h("kbd", {}, String(i + 1)), h("span", {}, full(byId[id]))))));
  if (Q.kind === "write" && !a) out.push(h("form", { class: "opts", style: "grid-template-columns:1fr", onsubmit: (e) => { e.preventDefault(); const v = $("#answer").value; if (v.trim()) answer(v); } }, h("input", { id: "answer", "aria-label": t("type"), placeholder: t("type"), autocomplete: "off", autocapitalize: "off", spellcheck: "false", lang: S.lang }), h("div", { class: "row" }, h("button", { class: "btn go", type: "submit" }, t("check")), h("button", { class: "btn", type: "button", id: "skip", onclick: () => answer(null) }, t("skip")))));
  else if (!a) out.push(h("div", {}, h("button", { class: "btn", type: "button", id: "skip", onclick: () => answer(null) }, t("skip"))));
  if (a) out.push(h("div", { class: "say " + (a.ok ? "g" : "b") }, h("strong", {}, t(a.note || (a.ok ? "right" : a.given ? "wrong" : "solution"))),
      !a.ok && a.given && Q.kind === "find" && h("p", {}, `${t("taps")}: ${full(byId[a.given])}`), !a.ok && a.given && Q.kind === "write" && h("p", {}, `${t("wrote")}: ${a.given}`),
      h("div", { class: "row", style: "margin-top:4px" }, h("p", {}, h("b", {}, full(p)), " · ", h("span", { lang: o }, full(p, o))), h("span", { class: "push" }), hear(p, S.lang)), h("p", { style: "margin-top:4px" }, p.fact[S.lang])),
    h("div", { class: "foot" }, h("button", { class: "btn go", type: "button", id: "next", onclick: ask }, t(Q.i + 1 < Q.queue.length ? "nextq" : "result"))));
  box.replaceChildren(...out.filter(Boolean)); if (typed && $("#answer")) $("#answer").value = typed;
}

// ---------------------------------------------------------------- page
function render() {
  const de = S.lang === "de", Q = S.mode === "quiz"; document.documentElement.lang = S.lang;
  $("#note").dataset.t = "note" + S.sex; for (const e of document.querySelectorAll("[data-t]")) e.textContent = t(e.dataset.t);
  $("#sexes").setAttribute("aria-label", t("body")); $("#sexes").hidden = Q && S.Q && !S.Q.over; document.querySelectorAll("#sexes button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.sex === S.sex)));
  for (const e of document.querySelectorAll("[data-a]")) { e.setAttribute("aria-label", t(e.dataset.a)); e.title = t(e.dataset.a); }
  const on = (e, v) => e.setAttribute("aria-pressed", String(!!v));
  document.querySelectorAll("#systems button").forEach((b) => { b.textContent = t(b.dataset.sys); on(b, b.dataset.sys === S.sys); }); document.querySelectorAll("#langs button").forEach((b) => on(b, b.dataset.lang === S.lang));
  on($("#tab-explore"), !Q); on($("#tab-quiz"), Q); $("#explore").hidden = Q; $("#quiz").hidden = !Q;
  $("main").className = Q ? (S.Q ? (S.Q.over ? "" : "asking") : "setup") : ""; $("#search").placeholder = t("search"); $("#search").setAttribute("aria-label", t("search")); $("#body3d").setAttribute("aria-label", t("canvas"));
  const B = S.sys === "brain"; $("#surface").textContent = t(B ? "lobes" : "surface"); $("#folds").hidden = $("#side").hidden = $("#half").hidden = !B; $("#back").hidden = B; $("#controls").classList.toggle("brain", B); $("#half").title = t("halfH");
  on($("#surface"), !S.deep); on($("#folds"), S.deep === 1); on($("#deep"), S.deep === (B ? 2 : 1)); on($("#half"), S.half); $("#depth").hidden = S.sys === "bone"; on($("#names"), labelled()); $("#names").hidden = Q; $("#controls").hidden = !V; sideButtons();
  $("#unhide").hidden = Q || !V?.hidden.size; $("#unhide").textContent = V ? `${t("unhide")} (${V.hidden.size})` : "";
  card(); list(); quiz(); if (V) { V.settled = false; V.moved = 0; }
}
function sideButtons() { if (!V) return; const c = Math.cos(V.goal && V.anim ? V.goal.yaw : V.view.yaw); $("#front").setAttribute("aria-pressed", String(c > 0.8)); $("#back").setAttribute("aria-pressed", String(c < -0.8)); $("#side").setAttribute("aria-pressed", String(Math.abs(c) < 0.5)); }
function system(sys) { S.sys = sys; S.sel = null; S.deep = 0; S.half = false; if (S.Q) S.Q = null; $("#search").value = ""; if (V) V.hidden = new Set(); overview(); try { history.replaceState(null, "", "#" + HASH[sys]); } catch {} save(); render(); }
function tab(mode) { if (S.mode === mode) return; S.mode = mode; S.sel = null; if (mode === "quiz" && S.Q && !S.Q.over && S.Q.i >= 0) stageQuestion(); else { S.deep = 0; S.half = false; overview(); } render(); }

$("#systems").append(...SYS.map((s) => h("button", { type: "button", "data-sys": s, onclick: () => system(s) })));
$("#langs").onclick = (e) => {
  const l = e.target.dataset.lang; if (!l || l === S.lang) return; S.lang = l;
  const Q = S.Q; if (Q && !Q.over && !Q.ans && Q.opts) Q.opts = Logic.options(byId[Q.queue[Q.i]], body(), l); save(); render();
};
$("#sexes").onclick = (e) => change(e.target.dataset.sex);
$("#tab-explore").onclick = () => tab("explore"); $("#tab-quiz").onclick = () => tab("quiz"); $("#search").oninput = list;
$("#front").onclick = () => { V.fly({ ...(V.anim ? V.goal : V.view), yaw: 0, pitch: 0.03 }); sideButtons(); }; $("#back").onclick = () => { V.fly({ ...(V.anim ? V.goal : V.view), yaw: Math.PI, pitch: 0.03 }); sideButtons(); };
$("#side").onclick = () => { V.fly({ ...(V.anim ? V.goal : V.view), yaw: V.half ? -Math.PI / 2 : Math.PI / 2, pitch: 0.05 }); sideButtons(); };
$("#in").onclick = () => V.zoom(0.8); $("#out").onclick = () => V.zoom(1.25);
const depth = (d) => { S.deep = d; if (S.sel && !byId[S.sel].lv.includes(d)) S.sel = null; V.set({ deep: d, ghost: false, marks: S.sel ? { [S.sel]: "sel" } : S.mode === "quiz" ? V.marks : {} }); render(); };
$("#surface").onclick = () => depth(0); $("#folds").onclick = () => depth(1); $("#deep").onclick = () => depth(S.sys === "brain" ? 2 : 1);
$("#half").onclick = () => { S.half = !S.half; if (S.mode === "explore") S.sel = null; V.set({ half: S.half, ghost: false, marks: S.mode === "quiz" ? V.marks : {} }); pad(); V.overview(); render(); };
$("#names").onclick = () => { S.labels = !labelled(); save(); pad(); if (!S.sel) V.overview(V.view.yaw); render(); }; $("#unhide").onclick = () => { V.set({ hidden: new Set() }); render(); };
$("#body3d").onkeydown = (e) => { const k = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.15], ArrowDown: [0, -0.15] }[e.key]; if (!V) return; if (k) { V.turn(...k); e.preventDefault(); } else if (e.key === "+") V.zoom(0.85); else if (e.key === "-") V.zoom(1.18); };
addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || /INPUT/.test(e.target.tagName) && e.target.type !== "radio") return;
  const Q = S.mode === "quiz" && S.Q; if (Q && Q.opts && !Q.ans && /^[1-4]$/.test(e.key)) answer(Q.opts[e.key - 1]); else if (e.key === "Escape" && S.sel) select(null);
});
addEventListener("hashchange", () => { const s = SYS.find((x) => "#" + HASH[x] === location.hash); if (s && s !== S.sys) system(s); });

const loaded = {};
let awaited = null; // the file the loading bar is about
async function fetchMeshes(key) {
  if (window.MESHES?.[key]) return window.MESHES[key];
  const [file, bytes] = FILES[key], r = await fetch(file); if (!r.ok) throw Error(r.status); if (!r.body) return r.json();
  const rd = r.body.getReader(), bits = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; bits.push(value); n += value.length; if (awaited === key) $("#bar").value = Math.min(1, n / bytes); }
  return JSON.parse(await new Blob(bits).text());
}
const meshes = (key) => (loaded[key] ||= fetchMeshes(key).then((rows) => (loaded[key].rows = rows), (e) => { delete loaded[key]; throw e; }));
function fill(v, rows) { v.load(rows); if (loaded.brain?.rows) v.add(loaded.brain.rows, BRAIN); }
/* the brain regions come after the body, in the background; the curtain shows only while they are the ones wanted */
let asked = false;
function needBrain() {
  if (S.sys === "brain") { awaited = "brain"; curtain("loading"); } if (asked) return; asked = true;
  meshes("brain").then((rows) => {
    asked = false; if (!V) return; if (!V.has("brain")) V.add(rows, BRAIN); if (S.sys !== "brain") return; curtain(null);
    if (S.mode === "quiz" && S.Q && !S.Q.over && S.Q.i >= 0) { stageQuestion(); if (S.Q.ans) reveal(S.Q.queue[S.Q.i], "good"); } else if (S.sel) reveal(S.sel); else overview(); render();
  }, (e) => { asked = false; console.warn("brain", e); if (S.sys === "brain") curtain("failed"); });
}
function curtain(k) { const l = $("#load"); l.hidden = !k; if (k) { $("#load p").dataset.t = k; $("#load p").textContent = t(k); $("#bar").hidden = k !== "loading"; $("#bar").value = 0; } }
/* swap the body; what is selected stays selected if the other body has it */
async function change(sex) {
  if (sex === S.sex || !BODY[sex]) return; const before = S.sex; S.sex = sex; if (S.sel && !here(byId[S.sel])) S.sel = null; if (S.Q) S.Q = null; render(); save(); if (!V) return;
  const v = V, slow = setTimeout(() => { awaited = sex; curtain("loading"); }, 120); let rows; clearLabels();
  try { rows = await meshes(sex); } catch (e) { console.error("3D body", e); if (S.sex === sex) { S.sex = before; save(); render(); } say(t("failed")); return; } finally { clearTimeout(slow); curtain(null); }
  if (S.sex !== sex) return; v.hidden = new Set(); v.marks = {}; fill(v, rows); if (S.sel) reveal(S.sel); else overview(); render();
}
async function start(old) {
  if (old && old.lang) S = { ...S, ...old };
  const s = SYS.find((x) => "#" + HASH[x] === location.hash); if (s && !old?.lang) S.sys = s;
  render(); let v; const stop = (k) => curtain(k); S.deep = +S.deep || 0;
  try { v = new Viewer($("#body3d"), PARTS); } catch (e) { console.warn("WebGL", e); return stop("nogl"); }
  try { let sex; do { awaited = sex = S.sex; const rows = await meshes(sex); if (sex === S.sex) fill(v, rows); } while (sex !== S.sex); } catch (e) { console.error("3D body", e); return stop("failed"); }
  curtain(null); V = v; window.viewer = v;
  V.onsettle = () => { drawLabels(); sideButtons(); }; V.onmove = clearLabels;
  V.onpick = (id) => { if (S.mode === "quiz") { if (id && S.Q?.kind === "find" && !S.Q.ans) answer(id); } else select(id); };
  V.onhover = (id, x, y) => { const tip = $("#tip"), quiet = !id || S.mode === "quiz" || id === S.sel; tip.hidden = quiet; $("#body3d").style.cursor = id ? "pointer" : ""; if (!quiet) { tip.textContent = byId[id].name[S.lang]; tip.style.left = Math.min(x, V.w - tip.offsetWidth - 20) + "px"; tip.style.top = Math.max(y, 40) + "px"; } };
  let last = labelled(); new ResizeObserver(() => { pad(); if (labelled() !== last) { last = labelled(); render(); } }).observe($("#stage"));
  if (S.mode === "quiz" && S.Q && !S.Q.over && S.Q.i >= 0) { stageQuestion(); if (S.Q.ans) reveal(S.Q.queue[S.Q.i], "good"); } else if (S.sel) reveal(S.sel); else overview();
  render(); document.documentElement.dataset.ready = "1"; needBrain();
}
/* inside claude.ai: a natural voice, and progress that follows the reader to other devices */
async function connect() {
  const c = window.claude; if (!c?.use) return;
  c.use("tts").then((x) => { if (x) { tts = x; render(); } }).catch(() => {});
  try {
    const [db, user] = await Promise.all([c.use("db"), c.use("user")]); if (!db || !user) return; const id = await user.id(); if (!id) return;
    const doc = db.doc(`data/users/${id}/progress`), snap = await doc.get(); if (snap.metadata?.fromCache && !snap.exists) return;
    progress = Logic.merge(progress, snap.exists ? snap.data().progress : {}); store = doc; save(Object.keys(progress).length > 0); if (!S.Q) render(); else list();
  } catch {}
}
window.trainer = { state: () => S, progress: () => progress, findable }; // for the tests
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => render();
const hot = window.claude?.hot; hot?.snapshot?.(() => S); if (hot?.ready) hot.ready(start); else start(hot?.data); connect();
}
