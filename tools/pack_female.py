"""Builds docs/meshes-female.json.

Real female anatomy comes from the Human Reference Atlas (Visible Human Female). What that atlas lacks (skull, ribs,
spine, arms, feet, muscles, brain, stomach ...) is taken from docs/meshes.json and warped onto her body: matching
surfaces and landmarks in both bodies steer one smooth thin-plate-spline deformation.

usage: python3 tools/pack_female.py <clone of hubmapconsortium/ccf-releases> <clone of Kevin-Mattheus-Moerman/BodyParts3D>
"""
import json, os, re, struct, sys
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np, trimesh
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import binary_fill_holes, distance_transform_edt, map_coordinates
from scipy.optimize import minimize
from scipy.spatial import cKDTree
from meshlib import area, clean, row, simplify, unpack, write

hra, bp3d = Path(sys.argv[1]), Path(sys.argv[2]); docs = Path(__file__).resolve().parent.parent / "docs"
FLOOR = 795.0  # her scan has y = 0 at the hip; ours at the floor

# part -> (triangles, [(side, file, node name pattern)])
V3, V4 = "v1.3/models/VH_F_", "v1.4/models/3d-vh-f-"
both = lambda f, pat: [("l", f.replace("#", "L").replace("~", "l"), pat), ("r", f.replace("#", "R").replace("~", "r"), pat)]
FEMALE = {
  "uterus": ("organ", 2600, [("m", V3 + "Uterus.glb", r"(anterior|posterior)_wall_of_uterus|lower_uterine_segment|cornua|fundus_of_uterus|body_of_uterus")]),
  "cervix": ("organ", 900, [("m", V3 + "Uterus.glb", r"cervix|(external|internal)_cervical_os")]),
  "ovary": ("organ", 800, both(V3 + "Ovary_#.glb", r"(left|right)_ovary")),
  "tube": ("organ", 3000, both(V3 + "Fallopian_Tube_#.glb", r".*")),
  "breast": ("organ", 9000, both("v1.3/models/3d-vh-f-mammary-gland-~.glb", r"mammary_lobes_.|main_lactiferous_(ducts|sinuses)_.|nipple_.|areola_.")),
  "larynx": ("organ", 2200, [("m", V4 + "larynx.glb", r".*")]),
  "trachea": ("organ", 3500, [("m", V4 + "trachea.glb", r".*")]),
  "bronchi": ("organ", 9000, [("m", V4 + "main-bronchus.glb", r".*"), ("m", V4 + "lung.glb", r".*bronch(us|i)(_[LR])?")]),
  "lung": ("organ", 11000, [("l", V4 + "lung.glb", r"(left|lingula)_.*segm\w*"), ("r", V4 + "lung.glb", r"right_.*segm\w*")]),
  "heart": ("organ", 5000, [("m", V3 + "Heart.glb", r"(right|left)_(ventricle|cardiac_atrium)|interventricular_septum")]),
  "aorta": ("organ", 2600, [("m", V4 + "blood-vasculature.glb", r"ascending_aorta|aortic_arch|descending_aorta_.")]),
  "venacava": ("organ", 2200, [("m", V4 + "blood-vasculature.glb", r"superior_vena_cava|inferior_vena_cava_.")]),
  "thymus": ("organ", 1600, [("l", V3 + "Thymus.glb", r"thymus_lobe_L"), ("r", V3 + "Thymus.glb", r"thymus_lobe_R")]),
  "spleen": ("organ", 2200, [("m", V3 + "Spleen.glb", r".*")]),
  "liver": ("organ", 5000, [("m", V3 + "Liver.glb", r"capsule_of_the_liver|diaphragmatic_surface_of_liver|bare_area_of_liver|.*impression_of_liver|porta_hepatis")]),
  "pancreas": ("organ", 2600, [("m", "v2.0/models/3d-vh-f-pancreas.glb", r".*")]),
  "duodenum": ("organ", 1800, [("m", V3 + "Small_Intestine.glb", r"duoden\w*")]),
  "smallintestine": ("organ", 9000, [("m", V3 + "Small_Intestine.glb", r"ileum.*|jejenum")]),
  "colon": ("organ", 7000, [("m", "v1.3/models/SBU_F_Intestine_Large.glb", r"(?!rectum|vermiform).*")]),
  "appendix": ("organ", 260, [("m", "v1.3/models/SBU_F_Intestine_Large.glb", r"vermiform_appendix")]),
  "rectum": ("organ", 1200, [("m", "v1.3/models/SBU_F_Intestine_Large.glb", r"rectum")]),
  "kidney": ("organ", 4400, both(V3 + "Kidney_#.glb", r"(kidney_capsule|hilum_of_kidney)_.")),
  "ureter": ("organ", 2600, both(V3 + "Ureter_#.glb", r"(left|right)_ureter|renal_pelvis_.")),
  "bladder": ("organ", 1800, [("m", V3 + "Urinary_Bladder.glb", r".*")]),
  "hip": ("bone", 6400, [("l", V3 + "Pelvis.glb", r"(ischium|ilium|pubis)_compact_bone_L"), ("r", V3 + "Pelvis.glb", r"(ischium|ilium|pubis)_compact_bone_R")]),
  "sacrum": ("bone", 3200, [("m", V3 + "Pelvis.glb", r"sacrum|coccyx")]),
  "femur": ("bone", 6000, both(V3 + "Knee_#.glb", r"femur_.|(medial|lateral)_condyle_of.*|distal_most.*|.*perichondular.*|trochlear_groove_.|.*epicondylar.*|intercondylar_fossa_.|.*cruciate_enthesis_.")),
  "tibia": ("bone", 4400, both(V3 + "Knee_#.glb", r"tibia_.")),
  "fibula": ("bone", 2200, both(V3 + "Knee_#.glb", r"fibula_.")),
  "patella": ("bone", 800, both(V3 + "Knee_#.glb", r"patella_.")),
}
MALE_ONLY = {"prostate", "testis"}

def grab(job):
    """all matching nodes of one file, each simplified to its share of the triangles"""
    part, side, file, pat, want = job; s = trimesh.load(hra / file, process=False); got = []
    for n in s.graph.nodes_geometry:
        if re.fullmatch(pat, n.removeprefix("VH_F_")):
            T, g = s.graph[n]; m = s.geometry[g]; got.append(clean(trimesh.transform_points(m.vertices, T) * 1000 + [0, FLOOR, 0], np.asarray(m.faces)))
    assert got, (part, file, pat)
    w = [area(*g) ** 0.7 for g in got]; full = join(got)
    return part, side, join([simplify(v, f, max(40, int(want * x / sum(w)))) for (v, f), x in zip(got, w)]), full[0]
def join(ms):
    V, F, o = [], [], 0
    for v, f in ms: V.append(v); F.append(f + o); o += len(v)
    return np.concatenate(V), np.concatenate(F)

# ---------------------------------------------------------------- landmarks: where a point of his body lies in hers
def box(v): return (v.min(0) + v.max(0)) / 2, v.max(0) - v.min(0)
def match(p, q, n, rounds=25, seed=1):
    """surface registration: fit his part p onto her part q, return n point pairs"""
    rng = np.random.default_rng(seed); s = p[rng.choice(len(p), min(len(p), 1500), replace=False)]; (cp, sp), (cq, sq) = box(p), box(q)
    x = (s - cp) * (sq / sp) + cq; tree = cKDTree(q)
    for _ in range(rounds):
        near = q[tree.query(x)[1]]; A = np.c_[s - cp, np.ones(len(s))]; keep = np.argsort(np.linalg.norm(near - x, axis=1))[: int(len(s) * 0.9)]
        x = A @ np.linalg.lstsq(A[keep], near[keep], rcond=None)[0]
    d, i = tree.query(x); pick = rng.choice(len(s), min(n, len(s)), replace=False); print(f"   fit error {np.median(d):.1f} mm (median)", flush=True)
    return s[pick], q[i[pick]]
def similar(a, b, upright=False):
    """the move, turn and even scaling that best takes points a to points b: position changes, shape does not.
    upright: only nod forward or back, for bones on the midline"""
    if upright:
        f = similar(a[:, 1:], b[:, 1:]); k = np.linalg.norm(f(np.array([[0.0, 0], [0, 1]]))[1] - f(np.zeros((1, 2)))[0])
        return lambda x: np.c_[(x[:, 0] - a[:, 0].mean()) * k + b[:, 0].mean(), f(x[:, 1:])]
    ca, cb = a.mean(0), b.mean(0); U, D, W = np.linalg.svd((b - cb).T @ (a - ca)); d = np.ones(a.shape[1]); d[-1] = np.sign(np.linalg.det(U @ W)); k = (D * d).sum() / ((a - ca) ** 2).sum()
    return lambda x: (x - ca) @ (k * (U * d) @ W).T + cb
class Space:
    """signed distance to a set of organs on a 3 mm grid, negative inside them"""
    H = 3.0
    def __init__(self, organs):
        lo = np.min([v.min(0) for v, _ in organs], 0) - 45; n = np.ceil((np.max([v.max(0) for v, _ in organs], 0) + 45 - lo) / self.H).astype(int); full = np.zeros(n, bool); rng = np.random.default_rng(6)
        for v, f in organs:
            t = v[f]; a = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1); k = rng.choice(len(f), int(a.sum() / 2 * 1.5), p=a / a.sum()); u = rng.random((len(k), 2)); u[u.sum(1) > 1] = 1 - u[u.sum(1) > 1]
            shell = np.zeros(n, bool); shell[tuple(np.floor(((t[k, 0] + u[:, :1] * (t[k, 1] - t[k, 0]) + u[:, 1:] * (t[k, 2] - t[k, 0])) - lo) / self.H).astype(int).T)] = True; full |= binary_fill_holes(shell)
        self.lo, self.d = lo, (distance_transform_edt(~full) - distance_transform_edt(full)) * self.H
        self.g = np.stack(np.gradient(self.d, self.H))
    def __call__(self, x): return map_coordinates(self.d, ((x - self.lo) / self.H - 0.5).T, order=1, mode="nearest")
    def out(self, x): g = np.stack([map_coordinates(c, ((x - self.lo) / self.H - 0.5).T, order=1, mode="nearest") for c in self.g], 1); return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-6)
def settle(v, space, anchors, size=(0.85, 1.0), pull=0.02):
    """place v (his organ, roughly positioned) so that it touches its neighbours without lying inside them.
    anchors: (points of v, where they belong)"""
    c = v.mean(0); s = v[np.random.default_rng(7).choice(len(v), min(500, len(v)), replace=False)]
    def move(q, x):
        a, b, g = q[3:6]; ca, sa, cb, sb, cg, sg = np.cos(a), np.sin(a), np.cos(b), np.sin(b), np.cos(g), np.sin(g)
        R = np.array([[1, 0, 0], [0, ca, -sa], [0, sa, ca]]) @ np.array([[cb, 0, sb], [0, 1, 0], [-sb, 0, cb]]) @ np.array([[cg, -sg, 0], [sg, cg, 0], [0, 0, 1]]); return (x - c) @ R.T * np.clip(q[6], *size) + c + q[:3] * 10
    def cost(q): return (np.maximum(0, 1 - space(move(q, s))) ** 2).mean() + pull * sum(((move(q, a[None])[0] - b) ** 2).sum() for a, b in anchors) + 60 * (q[3:6] ** 2).sum() + 400 * (max(0, size[0] - q[6]) + max(0, q[6] - size[1]) + size[1] - np.clip(q[6], *size)) ** 2
    q = min((minimize(cost, np.r_[start, 0, 0, 0, size[1]], method="Powell", options=dict(maxiter=12, xtol=1e-2, ftol=1e-3)) for start in ([0, 0, 0], [0, -2, -1], [0, 0, -3])), key=lambda o: o.fun).x
    x = move(q, v); near = cKDTree(v).query(v, k=min(40, len(v)))[1]
    for _ in range(40):  # what still overlaps is pressed in softly, as organs do
        push = np.maximum(0, 0.5 - space(x))[:, None] * space.out(x); x = x + push[near].mean(1)
    shift = x - move(q, v)
    for _ in range(3): shift = shift[near].mean(1)
    return move(q, v) + shift
def stl(i):
    f = bp3d / "assets/BodyParts3D_data/stl" / f"{i}.stl"; raw = f.read_bytes(); n = struct.unpack("<I", raw[80:84])[0]
    v = np.frombuffer(raw, dtype=[("n", "<3f4"), ("v", "<9f4"), ("a", "<u2")], count=n, offset=84)["v"].reshape(-1, 3); return np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)

if __name__ == "__main__":
    his_rows = json.loads((docs / "meshes.json").read_text()); his = {(r["part"], r["side"]): unpack(r) for r in his_rows}
    jobs = []
    for part, (_, tris, srcs) in FEMALE.items():
        for side, file, pat in srcs: jobs.append((part, side, file, pat, tris // len(srcs)))
    with ProcessPoolExecutor(os.cpu_count()) as ex: got = list(ex.map(grab, jobs))
    hers, dense = defaultdict(list), defaultdict(list)
    for part, side, m, full in got: hers[(part, side)].append(m); dense[(part, side)].append(full)
    hers = {k: join(v) for k, v in hers.items()}; dense = {k: np.concatenate(v) for k, v in dense.items()}

    src, dst, soft = [], [], []
    def pin(a, b, give=8.0): src.append(np.atleast_2d(a)); dst.append(np.atleast_2d(b)); soft.append(np.full(len(src[-1]), give))
    def warp(): return RBFInterpolator(np.concatenate(src), np.concatenate(dst), kernel="thin_plate_spline", smoothing=np.concatenate(soft))
    for part, sides, n in [("hip", "lr", 260), ("sacrum", "m", 120), ("femur", "lr", 160), ("tibia", "lr", 110), ("fibula", "lr", 60), ("patella", "lr", 20), ("lung", "lr", 90)]:
        for s in sides: print(part, s); pin(*match(his[(part, s)][0], dense[(part, s)], n), 400.0 if part == "lung" else 8.0)

    # skull, brain and eyes: sized by her head 6 cm below the crown (minus 6 mm of scalp) and by the height of her eyes
    def nodes(f): g = trimesh.load(hra / f, process=False); return {n: trimesh.transform_points(g.geometry[g.graph[n][1]].vertices, g.graph[n][0]) * 1000 + [0, FLOOR, 0] for n in g.graph.nodes_geometry}
    def scan(f): return np.concatenate(list(nodes(f).values()))
    skin = scan("v1.3/models/3d-vh-f-skin.glb"); skin[:, 1] -= 7; skull = np.concatenate([his[k][0] for k in his if k[0] in ("frontal", "parietal", "occipital", "temporal", "sphenoid", "maxilla", "mandible", "zygomatic")])
    cut = lambda v: box(v[np.abs(v[:, 1].max() - 60 - v[:, 1]) < 5]); (ch, wh), (cs, ws) = cut(skull), cut(skin); eyes = np.concatenate([scan(V4 + f"eye-{x}.glb") for x in "lr"])
    ky = (skin[:, 1].max() - box(eyes)[0][1]) / (skull[:, 1].max() - box(his[("eye", "m")][0])[0][1]); k = np.array([(ws[0] - 12) / wh[0], (1 + ky) / 2, (ws[2] - 12) / wh[2]]); print("head scale", k.round(3))
    at_h, at_s = np.array([ch[0], skull[:, 1].max(), ch[2]]), np.array([cs[0], skin[:, 1].max(), cs[2]]); head = lambda v: (v - at_h) * k + at_s
    pts = skull[np.random.default_rng(2).choice(len(skull), 160, replace=False)]; pin(pts, head(pts))

    # spine: his vertebral canal onto her spinal cord, and evenly on to the sacrum below it
    order = "FMA12519 FMA12520 FMA12521 FMA12522 FMA12523 FMA12524 FMA12525 FMA9165 FMA9187 FMA9209 FMA9248 FMA9922 FMA9945 FMA9968 FMA9991 FMA10014 FMA10037 FMA10059 FMA10081 FMA13072 FMA13073 FMA13074 FMA13075 FMA13076".split()
    canal = []
    for i in order:
        v = stl(i); c = np.median(v[:, 0]); z = np.sort(v[np.abs(v[:, 0] - c) < 2.5][:, 2]); zc = z[np.flatnonzero(np.diff(z) > 8.5)[0]] + 7;  # the canal is the rearmost gap
        near = v[np.abs(v[:, 2] - zc) < 6]; canal.append([c, np.median(near[:, 1]), zc])
    canal = np.array(canal)
    cord = np.array(sorted((box(v)[0].tolist() for v in nodes(V3 + "Spinal_Cord.glb").values()), key=lambda c: -c[1]))
    sac = dense[("sacrum", "m")]; stop = sac[:, 1].max(); y_his = [canal[0, 1], (canal[19, 1] + canal[20, 1]) / 2, his[("sacrum", "m")][0][:, 1].max()]; y_her = [cord[0, 1], cord[-1, 1], stop]
    back_his, back_her = (np.median(m[m[:, 1] > m[:, 1].max() - 25][:, 2]) for m in (his[("sacrum", "m")][0], sac))
    y = np.interp(-canal[:, 1], -np.array(y_his), y_her); low = canal[-1, 2] - back_his + back_her
    line = np.vstack([cord, [np.median(sac[:, 0]), stop, low]]); to = np.stack([np.interp(-y, -line[:, 1], line[:, 0]), y, np.interp(-y, -line[:, 1], line[:, 2])], 1)
    print("spine: canal moves by", np.round((to - canal)[[0, 6, 18, 23]]).tolist())
    ks = (y_her[0] - y_her[2]) / (y_his[0] - y_his[2])
    for off in ([0, 0, 0], [22, 0, 0], [-22, 0, 0], [0, 0, 32], [0, 0, -26]): pin(canal + off, to + np.array(off) * [0.95, ks, 0.95])

    # throat
    a, b = his[("larynx", "m")][0], dense[("larynx", "m")]; b = b[b[:, 1] > b[:, 1].min()]; (ca, sa), (cb, sb) = box(a), box(b)
    pin([ca], [cb])

    # flat bones near the lungs keep their shape: they are placed by the warp, not bent by it
    body = warp()
    for key in [("sternum", "m"), ("hyoid", "m"), ("clavicle", "l"), ("clavicle", "r"), ("scapula", "l"), ("scapula", "r")]:
        v = his[key][0]; a = v[np.random.default_rng(5).choice(len(v), min(90, len(v)), replace=False)]; pin(a, similar(v, body(v), key[1] == "m")(a), 2.0)
    body = warp()
    # arms and feet keep their own shape: they follow the shoulder and the ankle
    size = 0.96
    for s in "lr":
        arm = np.concatenate([his[(p, s)][0] for p in ("humerus", "radius", "ulna", "carpals", "metacarpals", "fingers")]); hum = his[("humerus", s)][0]; joint = hum[hum[:, 1] > hum[:, 1].max() - 40].mean(0)
        a = arm[np.random.default_rng(3).choice(len(arm), 130, replace=False)]; pin(a, (a - joint) * size + body(joint[None])[0])
        foot = np.concatenate([his[(p, s)][0] for p in ("talus", "calcaneus", "tarsals", "metatarsals", "toes")]); tib = his[("tibia", s)][0]; joint = tib[tib[:, 1] < tib[:, 1].min() + 15].mean(0); hj = dense[("tibia", s)]; hj = hj[hj[:, 1] < hj[:, 1].min() + 15].mean(0)
        a = foot[np.random.default_rng(4).choice(len(foot), 80, replace=False)]; pin(a, (a - joint) * size + hj)
    body = warp()
    # soft organs she lacks sit between organs she has
    for part, sides, n in [("liver", "m", 70), ("spleen", "m", 40), ("kidney", "lr", 30), ("pancreas", "m", 40), ("duodenum", "m", 40), ("heart", "m", 40), ("trachea", "m", 30)]:
        for s in sides: print(part, s); pin(*match(his[(part, s)][0], dense[(part, s)], n), 60.0)
    inner = warp()
    # organs she lacks go where her own organs show the marks they left
    mark = lambda f, *names: np.concatenate([nodes(f)["VH_F_" + n] for n in names]).mean(0)
    cap = lambda v: v[v[:, 1] > v[:, 1].max() - 20].mean(0); placed = {}
    solid = lambda *keys: Space([hers[k] for k in keys]); liver = ("liver", "m")
    for s in "lr":
        a = (his[("adrenal", s)][0] - cap(his[("kidney", s)][0])) * 0.95 + cap(hers[("kidney", s)][0]); goal = a.mean(0) if s == "l" else mark(V3 + "Liver.glb", "suprarenal_impression_of_liver") * 0.5 + a.mean(0) * 0.5
        placed[("adrenal", s)] = settle(a, solid(liver, ("kidney", s), ("spleen", "m"), ("venacava", "m"), ("aorta", "m")), [(a.mean(0), goal)], (0.9, 1.0))
    g = his[("gallbladder", "m")][0]; a = (g - g.mean(0)) * 0.95 + mark(V4 + "blood-vasculature.glb", "cystic_artery", "cystic_vein")
    placed[("gallbladder", "m")] = settle(a, solid(liver, ("duodenum", "m"), ("colon", "m")), [(a.mean(0), a.mean(0))], (0.9, 1.0), 0.004)
    st, eso, duo = his[("stomach", "m")][0], his[("esophagus", "m")][0], his[("duodenum", "m")][0]; near = similar(st, inner(st)); a = (near(st) - near(st).mean(0)) * 0.95 / np.cbrt(abs(np.linalg.det(near(np.eye(3)) - near(np.zeros((1, 3)))))) + near(st).mean(0)
    top, low = [np.argsort(cKDTree(o).query(st)[0])[:12] for o in (eso, duo)]
    goals = [(a[top].mean(0), mark(V3 + "Liver.glb", "esophageal_impression_of_liver") + [6, -4, -6]), (a[low].mean(0), mark(V3 + "Small_Intestine.glb", "duodenal_ampulla"))]
    placed[("stomach", "m")] = settle(a, solid(liver, ("spleen", "m"), ("pancreas", "m"), ("heart", "m"), ("lung", "l"), ("kidney", "l"), ("colon", "m"), ("aorta", "m"), ("smallintestine", "m")), goals, (0.75, 1.0), 0.004)
    v = placed[("stomach", "m")]; print("stomach ends miss their marks by", [round(float(np.linalg.norm(v[i].mean(0) - g))) for i, (_, g) in zip((top, low), goals)], "mm")
    foot = eso[eso[:, 1] < eso[:, 1].min() + 8].mean(0); bend = inner(foot[None])[0]; e = inner(eso); w = np.clip((np.percentile(eso[:, 1], 45) - eso[:, 1]) / np.ptp(eso[:, 1]) / 0.45, 0, 1)[:, None]
    e = e + w * w * (3 - 2 * w) * (v[top].mean(0) - bend); placed[("esophagus", "m")] = e

    rows = [row(p, s, FEMALE[p][0], v, f) for (p, s), (v, f) in hers.items()]
    for r in his_rows:
        p = r["part"]
        if p in FEMALE or p in MALE_ONLY: continue
        v, f = his[(p, r["side"])]; v = head(v) if p in ("cerebrum", "cerebellum", "brainstem", "eye") else placed[(p, r["side"])] if (p, r["side"]) in placed else (inner if r["sys"] == "organ" else body)(v); rows.append(row(p, r["side"], r["sys"], v.astype(np.float32), f))
    rows.sort(key=lambda r: (r["part"], r["side"])); write(docs / "meshes-female.json", rows)
    lo = np.min([r["lo"] for r in rows], 0); hi = np.max([np.add(r["lo"], r["size"]) for r in rows], 0)
    print("packed", len(rows), "meshes,", sum(r["nf"] for r in rows), "triangles,", round((docs / "meshes-female.json").stat().st_size / 1e6, 2), "MB, bounds", lo.round(), hi.round())
