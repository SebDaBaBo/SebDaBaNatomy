/* The 3D body: loading, camera, highlighting, picking and label anchors. Needs THREE. */
class Viewer {
  constructor(canvas, parts) {
    this.canvas = canvas; this.info = Object.fromEntries(parts.map((p) => [p.id, p]));
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.gl.setClearColor(0, 0);
    this.cam = new THREE.PerspectiveCamera(28, 1, 20, 12000);
    this.scene = new THREE.Scene(); this.ids = new THREE.Scene();
    this.meshes = []; this.sys = "organ"; this.deep = false; this.hidden = new Set(); this.marks = {}; this.ghost = false;
    this.view = { yaw: 0, pitch: 0.05, dist: 3000, x: 0, y: 900, z: 0 }; this.pad = { l: 0, r: 0, b: 0 };
    this.onpick = this.onhover = this.onsettle = this.onmove = () => {};
    this.still = matchMedia("(prefers-reduced-motion: reduce)");
    this.bindPointer(); this.tick = this.tick.bind(this); requestAnimationFrame(this.tick);
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas.parentElement); this.resize();
  }
  load(rows) {
    for (const m of this.meshes) { m.geometry.dispose(); m.material.dispose(); m.flat.material.dispose(); } this.scene.clear(); this.ids.clear(); this.meshes = [];
    const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
    rows.forEach((r, k) => {
      const q = new Uint16Array(bytes(r.v)), pos = new Float32Array(q.length);
      for (let i = 0; i < q.length; i++) pos[i] = r.lo[i % 3] + (q[i] / 65535) * r.size[i % 3];
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setIndex(new THREE.BufferAttribute(r.wide ? new Uint32Array(bytes(r.f)) : new Uint16Array(bytes(r.f)), 1));
      g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox();
      const mesh = new THREE.Mesh(g, Viewer.skin(Viewer.color(r))), flat = new THREE.Mesh(g, Viewer.flat(k + 1));
      Object.assign(mesh, { part: r.part, side: r.side, sys: r.sys.replace("ctx-", ""), ctx: r.sys.startsWith("ctx"), flat });
      this.meshes.push(mesh); this.scene.add(mesh); this.ids.add(flat);
    });
    this.update();
  }
  static color(r) {
    const ORGAN = { cerebrum: "#e3a9a0", cerebellum: "#cf8f86", brainstem: "#edc9b0", eye: "#f4f1ea", larynx: "#f0fbfb", trachea: "#eaf6f6", bronchi: "#a5c9d1", lung: "#e8a5a0",
      thymus: "#e6c79a", heart: "#b8322f", aorta: "#d8443c", venacava: "#4a72b8", spleen: "#7d3350", esophagus: "#cf8a72", stomach: "#d99078", liver: "#8a3a2c", gallbladder: "#6f9a4c",
      pancreas: "#e8bd7c", duodenum: "#dba07c", smallintestine: "#e8b096", colon: "#c27c66", appendix: "#a65a4a", rectum: "#a9604f", kidney: "#9c3f38", adrenal: "#e5b355", ureter: "#ecd08a",
      bladder: "#e6c27a", uterus: "#d9697a", cervix: "#b84a62", ovary: "#f3e3c3", tube: "#ee9f98", breast: "#f2c9a8", prostate: "#c98f7f", testis: "#e9cdb8" };
    if (ORGAN[r.part]) return new THREE.Color(ORGAN[r.part]);
    let h = 7; for (const c of r.part) h = (h * 31 + c.charCodeAt(0)) % 997;
    const u = (h % 10) / 9, v = (h % 7) / 6;
    if (r.part === "tendonrest" || r.part === "achilles") return new THREE.Color("#ebe3d2");
    if (r.part === "disc" || r.part === "costal") return new THREE.Color("#a9c8cc");
    if (r.part === "teeth") return new THREE.Color("#fffdf6");
    if (r.sys.endsWith("bone")) return new THREE.Color().setHSL(0.105 + u * 0.03, 0.34 + v * 0.16, 0.76 + u * 0.08);
    return new THREE.Color().setHSL(0.995 + u * 0.03, 0.5 + v * 0.12, 0.4 + u * 0.1);
  }
  static skin(color) {
    return new THREE.ShaderMaterial({
      uniforms: { c: { value: color }, ghost: { value: 0 }, glow: { value: 0 } }, side: THREE.DoubleSide,
      vertexShader: "varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}",
      fragmentShader: `uniform vec3 c;uniform float ghost,glow;varying vec3 n,v;
        void main(){vec3 N=normalize(n),V=normalize(v);if(dot(N,V)<0.)N=-N;float f=clamp(dot(N,V),0.,1.);
        if(ghost>.5){gl_FragColor=vec4(vec3(.93,.98,.96),pow(1.-f,2.2)*.42+.025);return;}
        float key=max(dot(N,normalize(vec3(-.45,.6,.7))),0.),sky=.5+.5*N.y,rim=pow(1.-f,3.);
        float spec=pow(max(dot(N,normalize(normalize(vec3(-.45,.6,.7))+V)),0.),36.)*.16;
        vec3 col=c*(mix(vec3(.34,.36,.42),vec3(.52,.53,.52),sky)+key*vec3(.68,.64,.58))+spec+rim*vec3(.10,.15,.15);
        col*=.72+.28*smoothstep(0.,.55,f);gl_FragColor=vec4(mix(col,c*1.05,glow*.35),1.);}`,
    });
  }
  static flat(k) {
    return new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Vector3((k & 255) / 255, (k >> 8) / 255, 0) } }, side: THREE.DoubleSide,
      vertexShader: "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}" });
  }
  /* solid | ghost | none for each mesh, from system, depth, hidden parts and marks */
  mode(m) {
    if (this.hidden.has(m.part) && !this.marks[m.part]) return "none";
    if (m.sys === this.sys) {
      if (this.marks[m.part]) return "solid";
      const p = this.info[m.part];
      if (this.sys !== "bone" && (this.deep ? m.ctx || p.sup : p?.inner)) return "none";
      return this.ghost ? (m.ctx ? "none" : "ghost") : "solid";
    }
    if (m.sys !== "bone") return "none";
    return this.sys === "muscle" ? (this.ghost ? "ghost" : "solid") : "ghost";
  }
  update() {
    const C = { sel: "#ffd21f", good: "#58d68a", bad: "#ff7a4d" };
    for (const m of this.meshes) {
      const mode = this.mode(m), u = m.material.uniforms, mark = this.marks[m.part];
      m.visible = mode !== "none"; m.flat.visible = mode === "solid"; m.base = m.base || u.c.value.clone();
      const g = mode === "ghost"; u.ghost.value = g ? 1 : 0; m.material.transparent = g; m.material.depthWrite = !g; m.renderOrder = g ? 2 : 0;
      u.c.value.copy(mark && m.sys === this.sys ? new THREE.Color(C[mark]) : m.base); u.glow.value = mark ? 1 : 0;
    }
    this.dirty = true; this.moved = performance.now();
  }
  set(o) { Object.assign(this, o); this.update(); }

  // ---- camera
  place(cam, v, aspect = this.w / this.h) {
    const cp = Math.cos(v.pitch); cam.aspect = aspect;
    cam.position.set(v.x + v.dist * Math.sin(v.yaw) * cp, v.y + v.dist * Math.sin(v.pitch), v.z + v.dist * Math.cos(v.yaw) * cp);
    cam.near = Math.max(5, v.dist - 1500); cam.far = v.dist + 2500; cam.lookAt(v.x, v.y, v.z);
  }
  box(filter) { const b = new THREE.Box3(); for (const m of this.meshes) if (filter(m)) b.union(m.geometry.boundingBox); return b; }
  fit(b, fill = 0.9) {
    const s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), t = Math.tan((this.cam.fov * Math.PI) / 360) * 2;
    const tall = Math.max(0.4, 1 - this.pad.b / this.h), free = Math.max(0.3, 1 - (this.pad.l + this.pad.r) / this.w), wide = Math.max(s.x, s.z);
    const dist = Math.max(s.y / (t * tall), wide / (t * (this.w / this.h) * free)) / fill + s.z / 2;
    return { x: c.x, y: c.y - ((1 - tall) / 2) * dist * t, z: c.z, dist };
  }
  overview(yaw = 0, now) {
    const sys = this.sys; if (!this.meshes.length) return;
    this.fly({ ...this.fit(this.box((m) => m.sys === sys), 0.93), yaw, pitch: 0.03 }, now);
    this.home = true;
  }
  /* a paired part far apart (wrists, ankles) is framed on one side only */
  frame(id) {
    const ms = this.meshes.filter((m) => m.part === id); let b = this.box((m) => ms.includes(m));
    const l = ms.find((m) => m.side === "l"), r = ms.find((m) => m.side === "r");
    if (l && r) {
      const gap = l.geometry.boundingSphere.center.distanceTo(r.geometry.boundingSphere.center), size = Math.max(...l.geometry.boundingBox.getSize(new THREE.Vector3()).toArray());
      if (gap > size * 1.6 && gap > 150) b = l.geometry.boundingBox.clone();
    }
    const s = b.getSize(new THREE.Vector3()), min = this.sys === "organ" ? 210 : 260; // keep the surroundings in sight
    return this.fit(b.expandByVector(new THREE.Vector3(...["x", "y", "z"].map((k) => Math.max((min - s[k]) / 2, s[k] * 0.22)))), 0.92);
  }
  focus(id, now) { const f = this.frame(id), see = this.bestView(id, f); this.fly({ ...f, yaw: see.yaw, pitch: see.pitch }, now); this.home = false; return see.share; }
  fly(to, now) {
    let d = (to.yaw - this.view.yaw) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
    const from = { ...this.view }; to = { ...to, yaw: from.yaw + d }; this.goal = to;
    if (now || this.still.matches) { this.view = { ...to }; this.anim = null; } else this.anim = { from, to, t0: performance.now(), ms: 650 };
    this.dirty = true; this.moved = performance.now();
  }
  zoom(f) { this.anim = null; this.view.dist = Math.min(9000, Math.max(160, this.view.dist * f)); this.home = false; this.touch(); }
  turn(dx, dy) { this.anim = null; this.view.yaw -= dx; this.view.pitch = Math.max(-1.35, Math.min(1.35, this.view.pitch + dy)); this.touch(); }
  pan(dx, dy) {
    const k = (this.view.dist * Math.tan((this.cam.fov * Math.PI) / 360) * 2) / this.h, y = this.view.yaw; this.anim = null; this.home = false;
    this.view.x -= dx * k * Math.cos(y); this.view.z += dx * k * Math.sin(y); this.view.y = Math.max(-50, Math.min(1700, this.view.y + dy * k)); this.touch();
  }
  touch() { this.dirty = true; this.moved = performance.now(); this.onmove(); }

  // ---- who is where: every solid mesh is drawn in its own flat colour and read back
  idPass(cam, w, h, only) {
    const t = this.rt && this.rt.width === w && this.rt.height === h ? this.rt : (this.rt?.dispose(), (this.rt = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })));
    const was = only && this.meshes.map((m) => m.flat.visible); if (only) for (const m of this.meshes) m.flat.visible = m.part === only;
    cam.updateProjectionMatrix(); this.gl.setRenderTarget(t); this.gl.clear(); this.gl.render(this.ids, cam);
    const px = new Uint8Array(w * h * 4); this.gl.readRenderTargetPixels(t, 0, 0, w, h, px); this.gl.setRenderTarget(null);
    if (only) this.meshes.forEach((m, i) => (m.flat.visible = was[i]));
    return px;
  }
  at(px, i) { const k = px[i * 4] + (px[i * 4 + 1] << 8); return k ? this.meshes[k - 1] : null; }
  pick(x, y, reach = 9) {
    const n = reach * 2 + 1; this.place(this.cam, this.view); this.cam.setViewOffset(this.w, this.h, Math.round(x) - reach, Math.round(y) - reach, n, n);
    const px = this.idPass(this.cam, n, n); this.cam.clearViewOffset(); this.cam.updateProjectionMatrix();
    let best = null, bd = 1e9;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const d = (i - reach) ** 2 + (j - reach) ** 2; if (d < bd) { const m = this.at(px, j * n + i); if (m) { bd = d; best = m; } } }
    return best && !best.ctx && best.sys === this.sys ? best.part : null;
  }
  count(px, id) { let c = 0; for (let i = 0; i < px.length / 4; i++) { const m = this.at(px, i); if (m && m.part === id) c++; } return c; }
  /* the angle from which most of the part can be seen, and how much of it that is */
  bestView(id, frame = this.frame(id)) {
    const cam = this.cam.clone(), N = 72, H = Math.PI; let best = { yaw: 0, pitch: 0.05, share: 0, score: -1 };
    const front = [[0, 0.05, 1.7], [0.7, 0.1, 1], [-0.7, 0.1, 1]], round = [[H, 0.05, 1.4], [H / 2, 0.05, 1], [-H / 2, 0.05, 1], [H - 0.7, 0.1, 1], [H + 0.7, 0.1, 1], [0, 0.9, 0.8], [0, -0.7, 0.8], [H, 0.8, 0.8]];
    // organs behind others are better peeled free than looked at from the back
    for (const [yaw, pitch, bonus] of this.sys === "organ" && !this.deep ? front : [...front, ...round]) {
      this.place(cam, { ...frame, yaw, pitch }, 1);
      const seen = this.count(this.idPass(cam, N, N), id), whole = this.count(this.idPass(cam, N, N, id), id) || 1, score = (seen / whole) * Math.sqrt(seen) * bonus;
      if (score > best.score) best = { yaw, pitch, share: seen / whole, score, seen };
      if (yaw === 0 && pitch === 0.05 && seen / whole > 0.7) break;
    }
    return best;
  }
  /* one anchor per visible part: its visible pixel closest to the middle of its visible area */
  anchors() {
    const k = Math.min(1, 300 / Math.max(this.w, this.h)), w = Math.max(8, Math.round(this.w * k)), h = Math.max(8, Math.round(this.h * k));
    this.place(this.cam, this.view); const px = this.idPass(this.cam, w, h), sum = new Map();
    for (let i = 0; i < w * h; i++) { const m = this.at(px, i); if (!m || m.ctx || m.sys !== this.sys) continue; const s = sum.get(m) || { x: 0, y: 0, n: 0, m }; s.x += i % w; s.y += (i / w) | 0; s.n++; sum.set(m, s); }
    for (const s of sum.values()) { s.x /= s.n; s.y /= s.n; s.d = 1e9; }
    for (let i = 0; i < w * h; i++) { const m = this.at(px, i), s = m && sum.get(m); if (!s) continue; const d = ((i % w) - s.x) ** 2 + (((i / w) | 0) - s.y) ** 2; if (d < s.d) { s.d = d; s.i = i; } }
    return [...sum.values()].filter((s) => s.n > 3).map((s) => ({ part: s.m.part, side: s.m.side, n: s.n, x: (((s.i % w) + 0.5) / w) * this.w, y: (1 - (((s.i / w) | 0) + 0.5) / h) * this.h }));
  }

  // ---- input and loop
  bindPointer() {
    const c = this.canvas, P = new Map(); let start, gap;
    c.addEventListener("pointerdown", (e) => { c.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.offsetX, e.offsetY]); start = P.size === 1 ? { x: e.offsetX, y: e.offsetY, far: false } : { far: true }; gap = 0; });
    c.addEventListener("pointermove", (e) => {
      const p = P.get(e.pointerId);
      if (!p) { if (e.pointerType === "mouse") this.hoverAt = [e.offsetX, e.offsetY]; return; }
      const dx = e.offsetX - p[0], dy = e.offsetY - p[1]; P.set(e.pointerId, [e.offsetX, e.offsetY]);
      if (P.size === 2) {
        const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) this.zoom(gap / d); gap = d; this.pan(dx / 2, dy / 2);
      } else {
        if (!start.far && Math.hypot(e.offsetX - start.x, e.offsetY - start.y) < (e.pointerType === "mouse" ? 4 : 9)) return;
        if (!start.far) { start.far = true; this.onhover(null); }
        if (e.shiftKey || e.buttons === 2) this.pan(dx, dy); else this.turn(dx * 0.008, dy * 0.006);
      }
    });
    const up = (e) => { if (!P.delete(e.pointerId)) return; gap = 0; if (e.type === "pointerup" && start && !start.far) this.onpick(this.pick(e.offsetX, e.offsetY, e.pointerType === "mouse" ? 4 : 12)); };
    c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
    c.addEventListener("pointerleave", () => { this.hoverAt = null; this.onhover(null); });
    c.addEventListener("wheel", (e) => { e.preventDefault(); this.zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.003)); }, { passive: false });
    c.addEventListener("contextmenu", (e) => e.preventDefault());
    c.addEventListener("dblclick", () => this.overview(this.view.yaw));
  }
  resize() {
    const r = this.canvas.parentElement.getBoundingClientRect(); if (!r.width || !r.height) return;
    this.w = r.width; this.h = r.height; this.gl.setSize(r.width, r.height, false); if (this.home) this.overview(this.goal?.yaw || 0, true); this.touch();
  }
  tick(now) {
    requestAnimationFrame(this.tick);
    if (this.anim) {
      const { from, to, t0, ms } = this.anim, u = Math.min(1, (now - t0) / ms), e = 1 - (1 - Math.max(0, u)) ** 3;
      for (const k in to) this.view[k] = from[k] + (to[k] - from[k]) * e;
      this.dirty = true; this.moved = now; this.onmove(); if (u >= 1) this.anim = null;
    }
    if (this.dirty && this.w) { this.dirty = false; this.settled = false; this.place(this.cam, this.view); this.cam.updateProjectionMatrix(); this.gl.render(this.scene, this.cam); }
    else if (!this.settled && now - this.moved > 90 && this.meshes.length) { this.settled = true; this.onsettle(); }
    if (this.hoverAt && !this.anim && now - (this.hoverT || 0) > 60) { this.hoverT = now; const [x, y] = this.hoverAt; this.hoverAt = null; if (this.meshes.length) this.onhover(this.pick(x, y, 2), x, y); }
  }
}
