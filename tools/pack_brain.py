"""Builds docs/meshes-brain.json, the brain regions, from BodyParts3D.

usage: python3 tools/pack_brain.py <clone of Kevin-Mattheus-Moerman/BodyParts3D>
"""
import os, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from meshlib import read_stl, row, simplify, write

clone = Path(sys.argv[1]); out = Path(__file__).resolve().parent.parent / "docs" / "meshes-brain.json"
# part -> (triangles per side, {side: mesh ids}). Lobes are not listed: the viewer joins them from their gyri.
lr = lambda n, l, r: (n, {"l": l.split(), "r": r.split()})
mid = lambda n, m: (n, {"m": m.split()})
PARTS = {
  "gyrusprecentral": lr(3000, "FMA72662", "FMA72661"), "gyrussupfrontal": lr(4200, "FMA72654", "FMA72653"), "gyrusmidfrontal": lr(2600, "FMA72656", "FMA72655"),
  # BodyParts3D calls this mesh "accessory short gyrus", but it is the 6 cm long gyrus below the middle frontal one
  "gyrusinffrontal": lr(2600, "FMA72702", "FMA72701"),
  "gyrusorbital": (4000, {"split": ["BP51"]}),
  "gyruspostcentral": lr(2800, "FMA72666", "FMA72665"), "gyrussupparietal": lr(3200, "BP49", "BP50"), "gyrussupramarginal": lr(1800, "FMA72668", "FMA72667"), "gyrusangular": lr(2200, "FMA72670", "FMA72669"),
  "gyrussuptemporal": lr(3000, "FMA72801 FMA72805", "FMA72800 FMA72804"), "gyrusmidtemporal": lr(2200, "FMA72686", "FMA72685"), "gyrusinftemporal": lr(2200, "FMA72688", "FMA72687"),
  "gyrusfusiform": lr(1300, "FMA72690", "FMA72689"), "gyrusparahippo": lr(900, "FMA72706", "FMA72705"), "gyruscingulate": lr(2000, "FMA72718", "FMA72717"),
  "lobeoccipital": lr(3200, "FMA72976", "FMA72975"), "insula": lr(1600, "FMA72978", "FMA72977"),
  "callosum": mid(3200, "FMA86464"), "caudate": lr(1100, "FMA72827", "FMA72826"), "putamen": lr(1000, "FMA72829", "FMA72828"), "pallidum": lr(700, "FMA72831", "FMA72830"),
  "hippocampus": lr(1000, "FMA72714", "FMA72713"), "amygdala": lr(500, "FMA72833", "FMA72832"), "fornix": mid(3000, "FMA61970 FMA72925 FMA72924"),
  "thalamus": lr(1000, "FMA258716", "FMA258714"), "hypothalamus": mid(1200, "FMA62008nsn FMA62327 FMA74877"), "pituitary": mid(700, "FMA13889"), "pineal": mid(400, "FMA62033"),
  "opticnerve": mid(2600, "FMA50878 FMA50875 FMA62045 FMA67936 FMA62382"),
  "midbrain": mid(3400, "FMA61993nsn FMA62394 FMA73435 FMA73434 FMA73423 FMA73422"), "pons": mid(2400, "FMA67943"), "medulla": mid(1800, "FMA62004"), "bcerebellum": mid(12000, "FMA67944"),
  "latventricle": lr(1800, "FMA78450", "FMA78449"), "thirdventricle": mid(900, "FMA78454"), "fourthventricle": mid(1200, "FMA78469"),
}

def join(ms):
    V, F, o = [], [], 0
    for v, f in ms: V.append(v); F.append(f + o); o += len(v)
    return np.concatenate(V), np.concatenate(F)
def make(job):
    part, side, ids, n = job; got = [read_stl(clone, i) for i in ids]; total = sum(len(f) for _, f in got) ; small = [simplify(v, f, max(60, int(n * len(f) / total))) for v, f in got]; v, f = join(small)
    if side != "split": return [(part, side, v, f)]
    x = v[f].mean(1)[:, 0]; middle = np.median(v[:, 0]); cut = []
    for s, keep in (("l", x > middle), ("r", x <= middle)): u, i = np.unique(f[keep], return_inverse=True); cut.append((part, s, v[u], i.reshape(-1, 3).astype(np.int32)))
    return cut
if __name__ == "__main__":
    jobs = [(p, s, ids, n) for p, (n, sides) in PARTS.items() for s, ids in sides.items()]
    for _, _, ids, _ in jobs:
        for i in ids: 
            if not (clone / f"assets/BodyParts3D_data/stl/{i}.stl").exists(): read_stl(clone, i)
    with ProcessPoolExecutor(os.cpu_count()) as ex: rows = [row(p, s, "brain", v, f) for got in ex.map(make, jobs) for p, s, v, f in got]
    write(out, rows); print("packed", len(rows), "meshes,", sum(r["nf"] for r in rows), "triangles,", round(out.stat().st_size / 1e6, 2), "MB")
    print("densest", sorted(((r["nf"], r["part"]) for r in rows), reverse=True)[:6])
