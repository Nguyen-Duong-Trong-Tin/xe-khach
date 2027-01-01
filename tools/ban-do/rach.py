"""Đo con rạch chạy dọc đường 921 và các cầu trên OpenStreetMap, đổi ra lý trình và độ lệch ngang của game, in cạnh số đang dùng trong game.
Dùng khi chỉnh RT.canal, RT.hw, RT.bridges trong trungan.js. Chạy: .cache/venv/Scripts/python tools/ban-do/rach.py"""
import json, math, os, sys
import numpy as np, shapely
from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon
import importlib
x = importlib.import_module('xu-ly')

G = json.load(open(os.path.join(x.KHO, 'game.json'), encoding='utf8'))
l = x.Duong(G['lines'][1])
v = l.hinh.buffer(300).bounds
(a, d), (c, b) = x.ungeo(v[0], v[1]), x.ungeo(v[2], v[3])
E = x.osm.tai(a, b, c, d)
D = x.duong_that(E)
x.khop(l, D, STRtree([q[0] for q in D]), ['921'], 0, 1e9)
NHA = [q[0] for q in x.doc_nha(a, b, c, d) if q[0].area > 20]
x.canh(l, NHA)
W = []
for e in E:
    t = e.get('tags', {})
    if t.get('natural') == 'water':
        R = [e['geometry']] if 'geometry' in e else [m['geometry'] for m in e.get('members', []) if m.get('role') == 'outer' and 'geometry' in m]
        for g in R:
            p = [x.geo(q['lat'], q['lon']) for q in g if q]
            if len(p) > 3:
                W.append(shapely.make_valid(Polygon(p)))
nuoc = shapely.union_all(W)
ra = []
for s in range(0, int(l.that_cum[-1]), 20):
    p, q = l.that_hinh.interpolate(max(0, s - 15)), l.that_hinh.interpolate(s + 15)
    h = math.atan2(q.x - p.x, q.y - p.y)
    o = l.that_hinh.interpolate(s)
    n = (-math.cos(h), math.sin(h))
    g = LineString([(o.x + n[0] * 4, o.y + n[1] * 4), (o.x + n[0] * 260, o.y + n[1] * 260)]).intersection(nuoc)
    K = sorted((Point(o).distance(Point(k.coords[0])), Point(o).distance(Point(k.coords[-1]))) for k in shapely.get_parts(g) if k.geom_type == 'LineString')
    K = [k for k in K if k[1] - k[0] > 12]
    gs = x.chuyen(l, o.x, o.y)
    if gs and K:
        ra.append((gs[3], (K[0][0] + K[0][1]) / 2, (K[0][1] - K[0][0]) / 2))
ra = np.array(ra)
json.dump(ra.round(1).tolist(), open(os.path.join(x.KHO, 'rach921.json'), 'w'))

# Cầu: tên, lý trình đo được, L nửa bề rộng nước, h độ vồng. Cầu Trà Ếch và Xẻo Cách đã đo bằng ảnh nên giữ nguyên trong trungan.js.
# L ước từ chiều dài cầu trên OpenStreetMap (khoảng ba phần mười), cống bản thì nhỏ hơn.
CAU = [
    ['Cầu Ngã Tư', 102, 15, 1.7],
    ['Cầu Cái He', 777, 14, 1.7],
    ['Cầu Xẻo Xây Lớn', 2177, 12, 1.5],
    ['Cống Bà Hằng', 2576, 5, 0.4],
    ['Cầu Sỹ Cuôn', 2867, 10, 1.3],
    ['Cầu Xẻo Xây Nhỏ', 3174, 11, 1.3],
    ['Cầu Xẻo Chàm', 3534, 8, 1.3],
    ['Cầu Vạn Lịch', 6838, 13, 1.7],
    ['Cầu Mương Trâu', 7808, 8, 1],
    ['Cầu Ông Tùng', 9077, 18, 1.9],
    ['Cống Thầy Tài', 9770, 4, 0.3],
    ['Cầu Bà Mãng', 10970, 14, 1.5],
    ['Cầu Rạch Rích', 11366, 13, 1.5],
    ['Cống Rạch Nhỏ', 11792, 4, 0.3],
    ['Cầu Mương Điều', 12036, 6, 0.9],
    ['Cầu Thành Long', 12413, 10, 1.3],
    ['Cầu Trà Bay', 13736, 9, 1.4],
]


def dong_rach(s0):
    """Dòng rạch phía đồng của cây cầu ở mét s0: [[cách tim đường, trôi dọc đường]...], đi theo đường nước nối nhau trên OpenStreetMap."""
    W = []
    for e in E:
        if 'waterway' in e.get('tags', {}) and 'geometry' in e:
            P = [x.geo(q['lat'], q['lon']) for q in e['geometry'] if q]
            if len(P) > 1:
                W.append(LineString(P))
    tot = None
    for g in W:
        for q in shapely.get_parts(g.intersection(l.that_hinh)):
            k = x.chuyen(l, q.x, q.y) if q.geom_type == 'Point' else None
            if k and abs(k[3] - s0) < 25 and (not tot or abs(k[3] - s0) < tot[0]):
                tot = (abs(k[3] - s0), g, q, k[3])
    if not tot:
        return None
    _, g, q, s1 = tot
    for huong in (1, -1):
        C = np.array(g.coords)[::huong]
        u = g.project(q)
        duong = [np.array((q.x, q.y))] + [p for p in C if (g.project(Point(p)) - u) * huong > 0.5]
        da = {g.wkb}
        while len(duong) < 300:
            noi = [h for h in W if h.wkb not in da and min(Point(h.coords[0]).distance(Point(duong[-1])), Point(h.coords[-1]).distance(Point(duong[-1]))) < 1]
            if not noi:
                break
            v = duong[-1] - duong[-2]

            def thang(h):
                A = np.array(h.coords)
                A = A if np.hypot(*(A[0] - duong[-1])) < 1 else A[::-1]
                w = A[1] - A[0]
                return -float(v @ w) / np.hypot(*v) / np.hypot(*w), A

            _, A = min((thang(h) for h in noi), key=lambda t: t[0])
            da.add(min(noi, key=lambda h: thang(h)[0]).wkb)
            duong += list(A[1:])
        D, xa = LineString(duong), []
        for a in np.arange(0, min(D.length, 900), 6):
            p = D.interpolate(a)
            k = x.chuyen(l, p.x, p.y)
            if k:
                xa.append((-k[4], k[3] - s1))
        if len(xa) > 4 and xa[4][0] > 0:
            B = [[0, 0]]
            for d, w in xa[1:]:
                # dòng chảy quay ngược lại hoặc gần như chạy dọc đường thì cắt ở đó
                if d < B[-1][0] - 25 or abs(w - B[-1][1]) > 3.2 * max(8, d - B[-1][0]):
                    break
                if d > B[-1][0] + 22:
                    B.append([round(float(d)), round(float(w))])
                if d > 450:
                    break
            return B
    return None


def chen(s0, L, b):
    """Nhích cầu vài mét và thu hẹp rạch cho lọt giữa hai dãy nhà thật ở hai bên bờ (trong 70 m đầu)."""
    P = []
    for g in NHA:
        k = x.chuyen(l, g.centroid.x, g.centroid.y)
        if k and abs(k[3] - s0) < 60 and -70 < k[4] < 40:
            P.append(Polygon([(q[3], q[4]) for q in (x.chuyen(l, *p) for p in g.exterior.coords) if q]) if g.geom_type == 'Polygon' else None)
    P = shapely.union_all([p.buffer(0) for p in P if p is not None and p.is_valid])
    b = b or [[0, 0]]
    dong = [(np.interp(d, [q[0] for q in b], [q[1] for q in b]) if len(b) > 1 else 0, -d) for d in range(0, 71, 10)]
    tot = (1e9, s0, L)
    for o in range(-12, 13, 2):
        for k in np.arange(max(3, L * 0.6), L + 0.1, 1):
            g = LineString([(s0 + o + u, v) for u, v in [(0, 38)] + dong]).buffer(k)
            mat = g.intersection(P).area * 1.0 + (L - k) * 12 + abs(o) * 2
            if mat < tot[0]:
                tot = (mat, s0 + o, k)
    return int(tot[1]), round(float(tot[2]), 1)


def lo_nho():
    """Lộ nhỏ nối vào đường 921: [lý trình, bên, nửa bề rộng, đoạn đầu còn thẳng dài bao nhiêu]. Trong game lộ nhỏ chỉ vẽ thẳng góc."""
    RONG = {'tertiary': 2.8, 'unclassified': 2.4, 'residential': 2, 'living_street': 2, 'service': 2, 'path': 1.4, 'track': 1.6, 'footway': 1.2}
    O = []
    for e in E:
        k = e.get('tags', {}).get('highway')
        P = [x.geo(q['lat'], q['lon']) for q in e.get('geometry', []) if q] if k in RONG else []
        if len(P) < 2 or LineString(P).distance(l.that_hinh) > 6:
            continue
        g = LineString(P)
        Q = [q for q in shapely.get_parts(g.intersection(l.that_hinh)) if q.geom_type == 'Point'] or [Point(min((P[0], P[-1]), key=lambda p: l.that_hinh.distance(Point(p))))]
        for q in Q:
            for h in (1, -1):
                s0, xa, ben, u = None, 0, 0, g.project(q)
                for a in np.arange(0, 420, 4):
                    if not 0 <= u + h * a <= g.length:
                        break
                    p = g.interpolate(u + h * a)
                    c = x.chuyen(l, p.x, p.y)
                    if not c:
                        break
                    s0 = c[3] if s0 is None else s0
                    if abs(c[3] - s0) > 30:
                        break
                    if abs(c[4]) > xa and abs(c[3] - s0) < 4 + 0.03 * abs(c[4]):
                        xa, ben = abs(c[4]), int(np.sign(c[4]))
                if xa > 50 and not any(abs(o[0] - s0) < 12 and o[1] == ben for o in O):
                    O.append([round(s0), ben, RONG[k], round(min(300, xa))])
    return sorted(O)


def rut(P, sai):
    """Bỏ bớt điểm thẳng hàng (Douglas–Peucker) trên bảng [s, tim, nửa rộng]."""
    P = np.asarray(P, float)
    if len(P) < 3:
        return P.tolist()
    t = (P[:, :1] - P[0, 0]) / (P[-1, 0] - P[0, 0])
    e = np.abs(P[:, 1:] - (P[0, 1:] * (1 - t) + P[-1, 1:] * t)).max(1)
    k = int(e.argmax())
    return [P[0].tolist(), P[-1].tolist()] if e[k] < sai else rut(P[:k + 1], sai)[:-1] + rut(P[k:], sai)


def ghi():
    lam = lambda a: np.array([np.median(a[max(0, i - 2):i + 3]) for i in range(len(a))])
    T = np.column_stack([ra[:, 0], x.smooth(lam(ra[:, 1]), 1), np.clip(x.smooth(lam(ra[:, 2]), 2), 9, 40)])
    # mép rạch phía đường cách tim đường ít nhất 11 m, để còn lề và hàng cây; chỗ bãi vật liệu Bé Hai sâu 32 m
    T[:, 1] = np.maximum(T[:, 1], T[:, 2] + np.where(abs(T[:, 0] - 5714) < 40, 33, 11))
    R = [[round(a), round(b), round(c)] for a, b, c in rut(T, 1.6)]
    C = []
    for ten, s0, L, h in CAU:
        b = dong_rach(s0)
        s0, L = chen(s0, L, b)
        C.append({'name': ten, 's': s0, 'L': L, 'h': h, 'b': b if b and len(b) > 1 else [[0, 0], [440, 0]], 'far': max(60, (b or [[200, 0]])[-1][0] - 12) if b else 200})
    f = os.path.join(x.DAY, '..', '..', 'data', 'rach921.js')
    os.makedirs(os.path.dirname(f), exist_ok=True)
    with open(f, 'w', encoding='utf8', newline='\n') as o:
        o.write('// Do tools/ban-do/rach.py ghi ra từ OpenStreetMap, đừng sửa tay. © OpenStreetMap contributors, ODbL.\n')
        o.write('// rach: [mét trên đường 921, tim rạch cách tim đường, nửa bề rộng]; cau: b là dòng rạch phía đồng [cách tim đường, trôi dọc đường]\n')
        o.write('const D921 = {\n  rach: ' + json.dumps(R) + ',\n  cau: [\n' + ''.join('    ' + json.dumps(q, ensure_ascii=False) + ',\n' for q in C) + '  ],\n  // lo: lộ nhỏ nối vào [mét, bên, nửa bề rộng, dài]\n  lo: ' + json.dumps(lo_nho()) + ',\n};\n')
    print('đã ghi', os.path.normpath(f), len(R), 'điểm rạch,', len(C), 'cầu')
if __name__ == '__main__':
    ghi()
    R = np.array(G['rach'])
    print('mét: tim rạch thật / nửa rộng | tim rạch trong game')
    for s in range(0, int(ra[-1, 0]), 100):
        k = (ra[:, 0] >= s) & (ra[:, 0] < s + 100)
        if k.any():
            print(f'{s:6d}: {np.median(ra[k, 1]):5.0f} /{np.median(ra[k, 2]):3.0f} | {np.interp(s + 50, R[:, 0], R[:, 1]):5.0f}', end='\n' if s % 300 == 200 else '    ')
    print('\nCầu trên OpenStreetMap:')
    for e in E:
        t = e.get('tags', {})
        if t.get('bridge') and '921' in t.get('ref', '') and t.get('highway') == 'secondary' and 'B' not in t['ref']:
            P = [x.geo(q['lat'], q['lon']) for q in e['geometry'] if q]
            k = [x.chuyen(l, *q) for q in P]
            if all(k) and k[0][1] < 15:
                print(f"  {t.get('name')}: mét {k[0][3]:.0f}–{k[-1][3]:.0f}, dài {LineString(P).length:.0f} m")
    print('Trong game:', ', '.join(f"{q['ten']} {q['s']:.0f} (L {q['L']})" for q in G['nuoc'] if q.get('cau')))
    print('Kênh rạch cắt ngang đường thật:')
    for e in E:
        t = e.get('tags', {})
        if 'waterway' in t and 'geometry' in e:
            P = [x.geo(q['lat'], q['lon']) for q in e['geometry'] if q]
            if len(P) > 1:
                for q in shapely.get_parts(LineString(P).intersection(l.that_hinh)):
                    k = x.chuyen(l, q.x, q.y) if q.geom_type == 'Point' else None
                    if k:
                        print(f"  mét {k[3]:.0f}: {t.get('name', '')} ({t['waterway']}, rộng {t.get('width', '?')})")
