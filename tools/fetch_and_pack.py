"""Builds docs/meshes.json from BodyParts3D STL files.

usage: python3 tools/fetch_and_pack.py <clone of Kevin-Mattheus-Moerman/BodyParts3D> [triangle budget]
The clone may be a blobless one (--filter=blob:none): needed files are fetched on demand.
"""
import base64, json, os, re, struct, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from collections import defaultdict
from pathlib import Path
import numpy as np, fast_simplification
from manifest import PARTS

repo = Path(sys.argv[1]); budget = int(sys.argv[2]) if len(sys.argv) > 2 else 300_000
out = Path(__file__).resolve().parent.parent / "docs" / "meshes.json"
base = "assets/BodyParts3D_data"
names = {}
for line in (repo / base / "parts_list_e.txt").read_text(encoding="utf8").splitlines()[1:]:
    i, n = line.replace('"', "").split("\t"); names[i] = n.strip()
files = subprocess.check_output(["git", "-C", repo, "ls-tree", "-r", "--name-only", "HEAD", f"{base}/stl/"], text=True).split()
ids = [Path(f).stem for f in files]

groups, used, hits = defaultdict(list), set(), defaultdict(set)
for i in ids:
    n = names.get(i, ""); m = re.search(r"\b(left|right)\b", n)
    side = {"left": "l", "right": "r"}[m[1]] if m else "m"
    if n == "middle lobe of lung": side = "r"  # only the right lung has one
    bare = re.sub(r"\s+", " ", re.sub(r"\b(left|right)\b", "", n)).strip()
    for part, (system, pats) in PARTS.items():
        for p in pats:
            if re.fullmatch(p, bare):
                groups[(part, side)].append(i); used.add(i); hits[part].add(p)
missing = [(p, x) for p, (_, pats) in PARTS.items() for x in pats if x not in hits[p]]
if missing: print("patterns with no mesh:", missing)

need = [f"{base}/stl/{i}.stl" for i in sorted(used) if not (repo / base / "stl" / f"{i}.stl").exists()]
for k in range(0, len(need), 100):
    subprocess.check_call(["git", "-C", repo, "checkout", "HEAD", "--", *need[k:k + 100]])

def load(i):
    cache = repo / ".parsed" / f"{i}.npz"
    if cache.exists():
        z = np.load(cache); return z["v"], z["f"]
    raw = (repo / base / "stl" / f"{i}.stl").read_bytes(); n = struct.unpack("<I", raw[80:84])[0]
    a = np.frombuffer(raw, dtype=np.dtype([("n", "<3f4"), ("v", "<9f4"), ("a", "<u2")]), count=n, offset=84)
    v, f = np.unique(np.round(a["v"].reshape(-1, 3), 3), axis=0, return_inverse=True)
    f = f.reshape(-1, 3); ok = (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])
    v, f = v.astype(np.float32), f[ok].astype(np.int32)
    cache.parent.mkdir(exist_ok=True); np.savez(cache, v=v, f=f)
    return v, f

def area(v, f): return float(np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1).sum() / 2)

def shrink(job):
    """Quadric edge collapse. The fast version comes first; meshes it cannot reduce enough go through MeshLab's."""
    i, want = job; v, f = load(i)
    if len(f) <= want: return i, v, f
    a, b = fast_simplification.simplify(v, f, target_count=want, agg=5)
    if len(b) > want * 1.15:
        import pymeshlab
        ms = pymeshlab.MeshSet(verbose=False); ms.add_mesh(pymeshlab.Mesh(v.astype(np.float64), f))
        for name, args in [("meshing_merge_close_vertices", {}), ("meshing_remove_duplicate_faces", {}), ("meshing_repair_non_manifold_edges", {}),
                           ("meshing_decimation_quadric_edge_collapse", dict(targetfacenum=want, preservenormal=True, preservetopology=False, optimalplacement=True, planarquadric=True, autoclean=True))]:
            getattr(ms, name)(**args)
        m = ms.current_mesh(); a, b = m.vertex_matrix().astype(np.float32), m.face_matrix().astype(np.int32)
    return i, a, b

pool = ProcessPoolExecutor(os.cpu_count())
flat = [(key[0], i) for key, members in groups.items() for i in members]
src = dict(zip([i for _, i in flat], pool.map(load, [i for _, i in flat], chunksize=8)))
weight = {i: area(*src[i]) ** 0.55 * (0.45 if PARTS[part][0].startswith("ctx") else 1.0) for part, i in flat}
total = sum(weight.values()); print("source triangles", sum(len(f) for _, f in src.values()), "meshes", len(src))

small = {i: (v, f) for i, v, f in pool.map(shrink, [(i, max(200, int(budget * weight[i] / total))) for _, i in flat], chunksize=4)}
over = [(names[i], len(f)) for i, (v, f) in small.items() if len(f) > 1.5 * max(200, int(budget * weight[i] / total))]
if over: print("still too dense:", over)
rows, tris = [], 0
for (part, side), members in sorted(groups.items()):
    V, F, o = [], [], 0
    for i in members:
        v, f = small[i]
        keep, inv = np.unique(f, return_inverse=True)
        v, f = v[keep], inv.reshape(-1, 3)
        V.append(v); F.append(f + o); o += len(v)
    v, f = np.concatenate(V), np.concatenate(F)
    # mm, z up, facing -y  ->  y up, facing +z
    v = np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)
    lo, hi = v.min(0), v.max(0); scale = np.maximum(hi - lo, 1e-6)
    q = np.round((v - lo) / scale * 65535).astype("<u2")
    wide = len(v) > 65535
    rows.append(dict(part=part, side=side, sys=PARTS[part][0], lo=[round(float(x), 2) for x in lo], size=[round(float(x), 2) for x in scale],
                     nv=len(v), nf=len(f), wide=wide, v=base64.b64encode(q.tobytes()).decode(), f=base64.b64encode(f.astype("<u4" if wide else "<u2").tobytes()).decode()))
    tris += len(f)
out.write_text("[\n" + ",\n".join(json.dumps(r, separators=(",", ":")) for r in rows) + "\n]\n")
print("packed", len(rows), "meshes,", tris, "triangles,", round(out.stat().st_size / 1e6, 2), "MB")
lo = np.min([r["lo"] for r in rows], 0); hi = np.max([np.add(r["lo"], r["size"]) for r in rows], 0); print("bounds", lo, hi)
by = defaultdict(int)
for r in rows: by[r["part"]] += r["nf"]
print("largest", sorted(by.items(), key=lambda x: -x[1])[:14]); print("smallest", sorted(by.items(), key=lambda x: x[1])[:8])
