/* Learning logic without any page or 3D code, so it can be tested in Node. */
const Logic = (() => {
  const DAY = 864e5, WAIT = [0, 0, 1, 3, 7, 21], KNOWN = 3; // days until a part in box n is due again
  const ART = { m: "der", f: "die", n: "das", p: "die" };

  /* "Großer Brustmuskel" -> "der große Brustmuskel", "Verlängertes Mark" -> "das verlängerte Mark" (weak adjective ending after the article) */
  function withArticle(part, lang) {
    if (lang !== "de") return part.name.en;
    const w = part.name.de.split(" ");
    return [ART[part.g], ...w.map((x, i) => (i < w.length - 1 && /e[rs]?$/.test(x) ? x[0].toLowerCase() + x.slice(1).replace(/[rs]$/, "") : x))].join(" ");
  }
  const norm = (s) => s.toLowerCase().normalize("NFC").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\([^)]*\)/g, " ").trim()
    .replace(/^(the|an?|der|die|das|musculus|m\.|mm\.)\s+/, "").replace(/[^a-z0-9]/g, "");
  const answers = (part, lang) => [part.name[lang], withArticle(part, lang), ...part.alt[lang], part.la].map(norm).filter(Boolean);

  function distance(a, b) {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      row = next;
    }
    return row[b.length];
  }
  const slack = (n) => (n < 5 ? 0 : n < 9 ? 1 : 2);
  /* "exact", "close" (a typo) or "wrong". A typo never counts if it fits another part at least as well. */
  function check(input, part, lang, all) {
    const s = norm(input); if (!s) return "wrong";
    const best = (p) => Math.min(...answers(p, lang).map((a) => distance(s, a)));
    if (answers(part, lang).includes(s)) return "exact";
    const d = Math.min(...answers(part, lang).map((a) => (distance(s, a) <= slack(a.length) ? distance(s, a) : 99)));
    if (d === 99) return "wrong";
    return all.some((p) => p !== part && p.name[lang] !== part.name[lang] && best(p) <= d) ? "wrong" : "close";
  }

  const rec = (progress, lang, id) => progress[lang + ":" + id] || { b: 0, t: 0, n: 0 };
  const isKnown = (progress, lang, id) => rec(progress, lang, id).b >= KNOWN;
  function grade(progress, lang, id, ok, now) {
    const r = rec(progress, lang, id);
    return { ...progress, [lang + ":" + id]: { b: ok ? Math.min(5, r.b + 1) : Math.max(0, r.b - 2), t: now, n: r.n + 1 } };
  }
  /* newest answer per part wins; used to join two devices */
  function merge(a, b) {
    const out = { ...a };
    for (const [k, r] of Object.entries(b || {})) if (r && Number.isFinite(r.t) && r.b >= 0 && r.b <= 5 && (!out[k] || r.t > out[k].t)) out[k] = { b: r.b | 0, t: r.t, n: r.n | 0 };
    return out;
  }
  const shuffle = (a, rng) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* A round: parts that are due first (weakest first), then new ones (basics first), then the rest. */
  function round(pool, progress, lang, n, now, rng = Math.random) {
    const seen = [], fresh = [], later = [];
    for (const p of shuffle(pool, rng)) {
      const r = rec(progress, lang, p.id);
      if (!r.n) fresh.push(p); else if (now - r.t >= WAIT[r.b] * DAY) seen.push(p); else later.push(p);
    }
    const box = (p) => rec(progress, lang, p.id).b;
    seen.sort((a, b) => box(a) - box(b)); fresh.sort((a, b) => a.lvl - b.lvl); later.sort((a, b) => box(a) - box(b));
    const review = seen.slice(0, fresh.length ? Math.ceil(n * 0.7) : n);
    const pick = [...review, ...fresh, ...seen.slice(review.length), ...later].slice(0, n);
    return shuffle(pick, rng).map((p) => p.id);
  }
  /* "auto" gets harder as a part becomes familiar */
  const kind = (type, box) => (type === "auto" ? ["name", "find", "translate", "write", "write", "write"][box] : type);
  function options(part, all, lang, rng = Math.random) {
    // a fold is never offered next to the lobe it belongs to: both would be right
    const same = all.filter((p) => p !== part && p.sys === part.sys && !p.of?.includes(part.id) && !part.of?.includes(p.id) && p.name[lang] !== part.name[lang]);
    const near = shuffle(same.filter((p) => p.grp === part.grp), rng), far = shuffle(same.filter((p) => p.grp !== part.grp), rng);
    return shuffle([part, ...[...near.slice(0, 2), ...far, ...near.slice(2)].slice(0, 3)], rng).map((p) => p.id);
  }
  return { withArticle, norm, answers, distance, check, rec, isKnown, grade, merge, round, kind, options, KNOWN };
})();
if (typeof module !== "undefined") module.exports = Logic;
