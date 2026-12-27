"""Shared by both packers: simplifying meshes and writing the compact format the viewer reads."""
import base64, json
import numpy as np, fast_simplification

def area(v, f): return float(np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1).sum() / 2)

def clean(v, f):
    v, inv = np.unique(np.round(v, 3), axis=0, return_inverse=True); f = inv.reshape(-1)[f]
    return v.astype(np.float32), f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])].astype(np.int32)

def simplify(v, f, want):
    """Quadric edge collapse. The fast version comes first; meshes it cannot reduce enough go through MeshLab's."""
    if len(f) <= want: return v, f
    a, b = fast_simplification.simplify(v, f, target_count=want, agg=5)
    if len(b) > want * 1.15:
        import pymeshlab
        ms = pymeshlab.MeshSet(verbose=False); ms.add_mesh(pymeshlab.Mesh(v.astype(np.float64), f))
        for name, args in [("meshing_merge_close_vertices", {}), ("meshing_remove_duplicate_faces", {}), ("meshing_repair_non_manifold_edges", {}),
                           ("meshing_decimation_quadric_edge_collapse", dict(targetfacenum=want, preservenormal=True, preservetopology=False, optimalplacement=True, planarquadric=True, autoclean=True))]:
            getattr(ms, name)(**args)
        m = ms.current_mesh(); a, b = m.vertex_matrix().astype(np.float32), m.face_matrix().astype(np.int32)
    return a, b

def row(part, side, system, v, f):
    lo, hi = v.min(0), v.max(0); scale = np.maximum(hi - lo, 1e-6); wide = len(v) > 65535
    q = np.round((v - lo) / scale * 65535).astype("<u2")
    return dict(part=part, side=side, sys=system, lo=[round(float(x), 2) for x in lo], size=[round(float(x), 2) for x in scale], nv=len(v), nf=len(f), wide=wide,
                v=base64.b64encode(q.tobytes()).decode(), f=base64.b64encode(f.astype("<u4" if wide else "<u2").tobytes()).decode())

def unpack(r):
    q = np.frombuffer(base64.b64decode(r["v"]), "<u2").reshape(-1, 3).astype(float)
    return np.array(r["lo"]) + q / 65535 * np.array(r["size"]), np.frombuffer(base64.b64decode(r["f"]), "<u4" if r["wide"] else "<u2").reshape(-1, 3).astype(np.int32)

def write(path, rows): path.write_text("[\n" + ",\n".join(json.dumps(r, separators=(",", ":")) for r in rows) + "\n]\n")

def read_stl(clone, i):
    """one BodyParts3D mesh, fetched on demand from a blobless clone, y up and facing +z"""
    import struct, subprocess
    name = f"assets/BodyParts3D_data/stl/{i}.stl"; path = clone / name
    if not path.exists(): subprocess.check_call(["git", "-C", clone, "-c", "gc.auto=0", "checkout", "-q", "HEAD", "--", name])
    raw = path.read_bytes(); n = struct.unpack("<I", raw[80:84])[0]
    v = np.frombuffer(raw, dtype=np.dtype([("n", "<3f4"), ("v", "<9f4"), ("a", "<u2")]), count=n, offset=84)["v"].reshape(-1, 3)
    return clean(np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1), np.arange(len(v)).reshape(-1, 3))
