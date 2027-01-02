"""Bước 3 của công cụ bản đồ: khớp nhà thật với đường trong game rồi ghi data/nha/.
Chạy: .cache/venv/Scripts/python tools/ban-do/xu-ly.py 921     (tên đoạn nằm trong DOAN bên dưới; thêm --khong-anh để khỏi vẽ ảnh)
Không sửa tay data/nha/. Muốn chỉnh một căn thì ghi vào sua-tay.json rồi chạy lại.

Tọa độ trong này là tọa độ của game: mét, x tăng về tây, z tăng về bắc. Mỗi đường có điểm, hướng h và pháp tuyến n = (-cos h, sin h);
"lệch ngang" d là khoảng cách có dấu theo n. Nhà ghi bằng tâm mặt trước, hướng nhìn ra, rộng, sâu."""
import collections, json, math, os, re, sys
import duckdb, numpy as np, shapely
from shapely import STRtree
from shapely.geometry import LineString, MultiPolygon, Point, Polygon, box
import osm

DAY = os.path.dirname(os.path.abspath(__file__))
KHO = os.path.join(DAY, '.cache')
RA = os.path.join(DAY, '..', '..', 'data', 'nha')
GOC = 1000  # cạnh ô dữ liệu
XA = 150  # giữ nhà cách đường dưới chừng này

# Mỗi đoạn: các đường chính (số thứ tự trong game.json) và khoảng lý trình. Ô dữ liệu là những ô các đoạn đường này đi qua.
DOAN = {
    '921': {'duong': [(1, 0, 10600)], 'ref': {1: ['921']}},
}
# Vùng khóa và khu chợ giữ bản cũ, theo thước của trungan.js (A9 = 4499,6)
KHOA = (4360, 4730, 80)
CHO = (4110, 4360)

geo = lambda lat, lon: (-(lon - 105.55247) * 109540, (lat - 10.2195) * 110600)
ungeo = lambda x, z: (10.2195 + z / 110600, 105.55247 - x / 109540)
wrap = lambda a: (a + math.pi) % (2 * math.pi) - math.pi


def smooth(a, n):
    a = np.asarray(a, float)
    w = min(n, (len(a) - 1) // 2)
    if w < 1:
        return a
    p = np.concatenate([np.full(w, a[0]), a, np.full(w, a[-1])])
    c = np.cumsum(np.insert(p, 0, 0))
    return (c[2 * w + 1:] - c[:-2 * w - 1]) / (2 * w + 1)


class Duong:
    def __init__(s, l):
        s.__dict__.update({k: l[k] for k in ('li', 'ten', 'hw', 'kind', 'own', 'neu', 'sg', 'stub', 'ds')})
        s.p = np.column_stack([l['x'], l['z']])
        s.cao = np.array(l['cao'])
        d = np.zeros_like(s.p)
        d[1:-1] = s.p[2:] - s.p[:-2]
        d[0], d[-1] = s.p[1] - s.p[0], s.p[-1] - s.p[-2]
        s.h = np.arctan2(d[:, 0], d[:, 1])
        s.n = np.column_stack([-np.cos(s.h), np.sin(s.h)])
        s.hinh = LineString(s.p)
        s.lech = None

    def chieu(s, x, z):
        """Điểm gần nhất trên đường: (chỉ số, lệch ngang, khoảng cách)."""
        i = min(len(s.p) - 1, max(0, round(s.hinh.project(Point(x, z)) / s.ds)))
        a, b = max(0, i - 4), i + 5
        i = a + int(np.argmin(((s.p[a:b] - (x, z)) ** 2).sum(1)))
        v = np.array((x, z)) - s.p[i]
        return i, float(v @ s.n[i]), float(np.hypot(*v))

    def dai(s, a, b, d0, d1):
        """Dải đất dọc đường từ mét a tới mét b, lệch ngang d0 tới d1."""
        i, j = max(0, int(a / s.ds)), min(len(s.p) - 1, int(math.ceil(b / s.ds)))
        q = s.p[i:j + 1:4] if (j - i) % 4 == 0 else np.vstack([s.p[i:j + 1:4], s.p[j]])
        n = s.n[i:j + 1:4] if (j - i) % 4 == 0 else np.vstack([s.n[i:j + 1:4], s.n[j]])
        return shapely.make_valid(Polygon(np.vstack([q + n * d0, (q + n * d1)[::-1]])))


def le(l):
    """Mặt tiền phải cách tim đường ít nhất chừng này: hết mặt đường, lề và vỉa hè mà game vẽ."""
    if l.li == 1:
        return 7.7
    if l.li in (0, 2):
        return 15.4
    if l.own:
        return l.hw + 0.8
    if l.kind == 'B':
        return l.hw + 4
    return l.hw + (3 if l.hw >= 3 else 1.15)


# ---------- Khớp đường ----------
LOAI = {'motorway': 0, 'trunk': 1, 'primary': 2, 'secondary': 3, 'tertiary': 4, 'unclassified': 5, 'residential': 6, 'living_street': 6, 'service': 7, 'track': 8}


def duong_that(E):
    D = []
    for e in E:
        t = e.get('tags', {})
        k = t.get('highway', '').replace('_link', '')
        if k in LOAI:
            p = [geo(q['lat'], q['lon']) for q in e['geometry'] if q]
            if len(p) > 1:
                D.append((LineString(p), LOAI[k], t.get('ref', '') + ' ' + t.get('name', ''), t))
    return D


def khop(l, D, cay, ref, s0, s1):
    """Dựng lại đường thật chạy song song với một đường trong game: cứ 10 m tìm điểm tương ứng trên OpenStreetMap."""
    buoc = max(1, round(10 / l.ds))
    K = np.arange(max(0, int(s0 / l.ds)), min(len(l.p), int(s1 / l.ds) + 1), buoc)
    xa = 90 if l.li < 3 or l.hw >= 5 else 30
    ung = []
    for i in K:
        p, n = l.p[i], l.n[i]
        ngang = LineString([p - n * xa, p + n * xa])
        C = []
        for j in cay.query(ngang, 'intersects'):
            g, loai, ten, t = D[j]
            trung = any(r in ten for r in ref) or bool(l.ten and l.ten.lower() in ten.lower())
            for q in shapely.get_parts(g.intersection(ngang)):
                if q.geom_type != 'Point':
                    continue
                u = g.project(q)
                a, b = g.interpolate(max(0, u - 6)), g.interpolate(min(g.length, u + 6))
                lech = abs(wrap(math.atan2(b.x - a.x, b.y - a.y) - l.h[i]))
                nguoc = lech > math.pi / 2
                if min(lech, math.pi - lech) > math.radians(60 if trung else 25):
                    continue
                d = float((np.array((q.x, q.y)) - p) @ n)
                phat = 0 if trung else 14 + 3 * max(0, loai - (3 if l.hw >= 3 else 7))
                C.append([d, abs(d) * 0.15 + phat, t.get('oneway') == 'yes', nguoc])
        # đường đôi vẽ thành hai chiều riêng: lấy đường giữa
        M = [c for c in C if c[2]]
        for a in M:
            doi = [b for b in M if b[3] != a[3] and 4 < abs(b[0] - a[0]) < 45]
            if doi:
                b = min(doi, key=lambda b: abs(b[0] - a[0]))
                C.append([(a[0] + b[0]) / 2, min(a[1], b[1]) - 6, False, False])
        ung.append(sorted(C, key=lambda c: c[1])[:6])
    # chọn chuỗi liền mạch nhất (quy hoạch động): không nhảy qua nhảy lại giữa hai đường song song
    KHONG, NHAY = 30, 1.2
    truoc, vet, giatri = [0], [], [[None]]
    for C in ung:
        V = [c[0] for c in C] + [None]
        moi, v = [], []
        for d, g in zip(V, [c[1] for c in C] + [KHONG]):
            ho = [t + (5 if d is None or p is None else NHAY * abs(d - p)) for t, p in zip(truoc, giatri[-1])]
            k = int(np.argmin(ho))
            moi.append(ho[k] + g)
            v.append(k)
        vet.append(v)
        truoc = moi
        giatri.append(V)
    k = int(np.argmin(truoc))
    O = []
    for b in range(len(ung) - 1, -1, -1):
        O.append(giatri[b + 1][k])
        k = vet[b][k]
    O = O[::-1]
    ok = [i for i, v in enumerate(O) if v is not None]
    if len(ok) < max(3, len(O) * 0.3):
        return
    l.lech = np.interp(range(len(O)), ok, [O[i] for i in ok])
    # bỏ giá trị nhảy vọt, làm mượt nhẹ rồi nối thành đường
    med = np.array([np.median(l.lech[max(0, i - 2):i + 3]) for i in range(len(O))])
    l.K = K
    dat_that(l, l.p[K] + l.n[K] * smooth(med, 1)[:, None])


def dat_that(l, P):
    l.that = P
    l.that_hinh = LineString(P)
    l.that_cum = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))])


def canh(l, hinh, rong=6.5):
    """Nền nhà và tim đường vẽ từ hai ảnh vệ tinh khác nhau nên lệch nhau vài mét. Nhích tim đường thật sang bên nào
    mà dải đường đè lên ít nhà nhất, tính cho từng đoạn 300 m rồi làm mượt."""
    cay = STRtree(hinh)
    D = np.arange(-10, 10.5, 1)
    G = np.zeros((len(l.that), len(D)))
    d = np.gradient(l.that, axis=0)
    h = np.arctan2(d[:, 0], d[:, 1])
    n = np.column_stack([-np.cos(h), np.sin(h)])
    for i, (p, m) in enumerate(zip(l.that, n)):
        # độ dài của lát cắt ngang nằm trong nhà, lấy mẫu mỗi 1 m trong 18 m hai bên
        v = LineString([p - m * 18, p + m * 18])
        T = np.zeros(37)
        for j in cay.query(v, 'intersects'):
            for q in shapely.get_parts(hinh[j].intersection(v)):
                if q.geom_type == 'LineString':
                    a = sorted(float((np.array(c) - p) @ m) for c in (q.coords[0], q.coords[-1]))
                    T[max(0, round(a[0]) + 18):min(37, round(a[1]) + 19)] = 1
        for k, o in enumerate(D):
            G[i, k] = T[max(0, int(round(o - rong)) + 18):int(round(o + rong)) + 19].sum()
    w = 15
    C = np.cumsum(np.vstack([np.zeros(len(D)), G]), 0)
    o = np.zeros(len(l.that))
    for i in range(len(o)):
        a, b = max(0, i - w), min(len(o), i + w + 1)
        o[i] = D[int(np.argmin((C[b] - C[a]) / (b - a) + 0.012 * D ** 2))]
    o = smooth(smooth(o, 10), 6)
    dat_that(l, l.that + n * o[:, None])
    l.nhich = o


def chuyen(l, x, z):
    """Chỗ (x, z) ngoài đời ứng với chỗ nào trong game, so theo đường l: giữ nguyên bên nào, cách tim đường bao nhiêu, đi được bao xa.
    Trả về (vị trí mới, khoảng cách tới đường thật, góc phải xoay thêm); None nếu nằm ngoài hai đầu đường."""
    u = l.that_hinh.project(Point(x, z))
    if u <= 0.01 or u >= l.that_cum[-1] - 0.01:
        return None
    k = min(len(l.that) - 2, int(np.searchsorted(l.that_cum, u, 'right')) - 1)
    t = (u - l.that_cum[k]) / (l.that_cum[k + 1] - l.that_cum[k])
    a, b = l.that[k], l.that[k + 1]
    v = b - a
    w = np.array((x, z)) - (a + v * t)
    e = float(np.hypot(*w))
    d = e if v[1] * -w[0] + v[0] * w[1] > 0 else -e
    i = l.K[k] + (l.K[k + 1] - l.K[k]) * t
    j = int(i)
    f = i - j
    j2 = min(len(l.p) - 1, j + 1)
    h = l.h[j] + wrap(l.h[j2] - l.h[j]) * f
    p = l.p[j] * (1 - f) + l.p[j2] * f + np.array((-math.cos(h), math.sin(h))) * d
    a, b = l.that[max(0, k - 1)], l.that[min(len(l.that) - 1, k + 2)]
    return p, e, wrap(h - math.atan2(b[0] - a[0], b[1] - a[1])), i * l.ds, d


# ---------- Nhà ----------
def khung(r):
    """Bốn góc của một căn (x, z, hướng, rộng, sâu)."""
    x, z, a, w, d = r
    c, s = math.cos(a), math.sin(a)
    return Polygon([(x + u * c + v * s, z - u * s + v * c) for u, v in ((-w / 2, 0), (w / 2, 0), (w / 2, -d), (-w / 2, -d))])


def chu_nhat(g):
    """Hình chữ nhật nhỏ nhất: tâm, hướng cạnh thứ nhất, hai cạnh."""
    q = np.array(shapely.minimum_rotated_rectangle(g).exterior.coords)[:4]
    a, b = q[1] - q[0], q[2] - q[1]
    return q.mean(0), math.atan2(a[0], a[1]), float(np.hypot(*a)), float(np.hypot(*b))


def quay(tam, huong, a, b, muon):
    """Chọn cạnh làm mặt tiền sao cho hướng nhìn gần `muon` nhất. a là cạnh nằm dọc `huong`."""
    T = [(huong, b, a), (huong + math.pi, b, a), (huong + math.pi / 2, a, b), (huong - math.pi / 2, a, b)]
    ry, w, d = min(T, key=lambda t: abs(wrap(t[0] - muon)))
    return [tam[0] + math.sin(ry) * d / 2, tam[1] + math.cos(ry) * d / 2, ry, w, d]


def o_trong(r, g):
    """Hình g đổi sang tọa độ riêng của căn r: u ngang mặt tiền, v từ mặt tiền (0) vào trong (âm)."""
    c, s = math.cos(r[2]), math.sin(r[2])
    return shapely.transform(g, lambda p: np.column_stack([(p[:, 0] - r[0]) * c - (p[:, 1] - r[1]) * s, (p[:, 0] - r[0]) * s + (p[:, 1] - r[1]) * c]))


def con(r, u0, u1, v0, v1):
    """Phần [u0, u1] x [v0, v1] của căn r, thành một căn riêng (v1 là mặt trước)."""
    c, s, u = math.cos(r[2]), math.sin(r[2]), (u0 + u1) / 2
    return [r[0] + u * c + v1 * s, r[1] - u * s + v1 * c, r[2], u1 - u0, v1 - v0]


def cat_lat(r, g):
    """Nền nhà khuyết, hình chữ L, chữ U hay nhiều căn dính nhau: cắt thành từng lát theo bề ngang, lát nào sâu bằng nhau thì gộp lại."""
    w, d = r[3], r[4]
    if g.area > 0.84 * w * d or w < 7:
        return [r]
    q = o_trong(r, g)
    n = max(2, min(40, round(w / 2.5)))
    sai = max(2.6, 0.14 * d)  # hai lát sâu lệch nhau dưới chừng này coi là một căn
    L = []
    for i in range(n):
        u0, u1 = -w / 2 + w * i / n, -w / 2 + w * (i + 1) / n
        m = q.intersection(box(u0, -d - 1, u1, 1))
        P = [p for p in shapely.get_parts(m) if p.area > 0.25 * (u1 - u0) * 4]
        if not P:
            continue
        v0, v1 = min(p.bounds[1] for p in P), max(p.bounds[3] for p in P)
        day = m.area / ((u1 - u0) * (v1 - v0))  # lát bị khoét giữa hay xiên thì thu lại cho đúng diện tích
        t = (1 - day) * (v1 - v0) / 2
        L.append([u0, u1, v0 + t, v1 - t])
    K = []
    for a in L:
        b = K[-1] if K else None
        if b and a[0] - b[1] < 0.1 and abs(a[2] - b[2]) < sai and abs(a[3] - b[3]) < sai:
            k = (b[1] - b[0]) / (a[1] - b[0])
            K[-1] = [b[0], a[1], b[2] * k + a[2] * (1 - k), b[3] * k + a[3] * (1 - k)]
        else:
            K.append(a)
    # lát quá hẹp thì nhập vào lát bên cạnh sâu gần bằng nó nhất
    while len(K) > 1:
        i = min(range(len(K)), key=lambda i: K[i][1] - K[i][0])
        if K[i][1] - K[i][0] >= max(3.4, 0.08 * w):
            break
        j = min((j for j in (i - 1, i + 1) if 0 <= j < len(K)), key=lambda j: abs(K[j][2] - K[i][2]) + abs(K[j][3] - K[i][3]))
        a, b = K[min(i, j)], K[max(i, j)]
        k = (a[1] - a[0]) / (a[1] - a[0] + b[1] - b[0])
        K[min(i, j)] = [a[0], b[1], a[2] * k + b[2] * (1 - k), a[3] * k + b[3] * (1 - k)]
        del K[max(i, j)]
    K = [a for a in K if (a[1] - a[0]) * (a[3] - a[2]) >= 15]
    return [con(r, *a) for a in K] or [r]


def tia(r, cac, con_lai=0.5, nhe=1):
    """Xén căn r cho khỏi chồng lên các căn đã đặt: mỗi lần xén ở cạnh mất ít đất nhất. None nếu mất quá nhiều."""
    goc = r[3] * r[4]
    for _ in range(6):
        g, te = khung(r), None
        for k in cac:
            m = k.intersection(g)
            if m.area > nhe and (m.area > 0.05 * g.area or m.area > 4 or nhe < 1):
                te = m if te is None or m.area > te.area else te
        if te is None:
            return r
        a, b, c, d = o_trong(r, te).bounds
        w, s = r[3] / 2, r[4]
        C = [(w - c, [c, w, -s, 0]), (a + w, [-w, a, -s, 0]), (-d, [-w, w, -s, b]), (b + s, [-w, w, d, 0])]
        ung = [con(r, *q) for _, q in C if q[1] - q[0] > 2.8 and q[3] - q[2] > 2.8]
        ung = [q for q in ung if q[3] * q[4] > con_lai * goc]
        if not ung:
            return None
        r = max(ung, key=lambda q: q[3] * q[4])
    return None


def hat(x, z):
    """Số giả ngẫu nhiên 0..1 lấy từ tọa độ căn nhà, để sửa một căn không làm đổi căn khác."""
    v = (int(round(x * 10)) * 73856093) ^ (int(round(z * 10)) * 19349663)
    v = (v ^ (v >> 13)) * 1274126177 & 0xffffffff
    return ((v ^ (v >> 16)) & 0xffffff) / 0x1000000


def lam(ten):
    cfg = DOAN[ten]
    G = json.load(open(os.path.join(KHO, 'game.json'), encoding='utf8'))
    L = [Duong(l) for l in G['lines']]
    A9 = G['A9']
    thuoc = lambda v: A9 + v - 4499.6
    sua = json.load(open(os.path.join(DAY, 'sua-tay.json'), encoding='utf8'))

    O = set()
    for li, a, b in cfg['duong']:
        for p in L[li].p[int(a / L[li].ds):int(b / L[li].ds)]:
            O.add((math.floor(p[0] / GOC), math.floor(p[1] / GOC)))
    vung = shapely.union_all([box(i * GOC, j * GOC, (i + 1) * GOC, (j + 1) * GOC) for i, j in O])
    rong = vung.buffer(260)
    gan = [l for l in L if l.hinh.intersects(rong)]
    print(f'{len(O)} ô, {len(gan)} đường trong game')

    x0, z0, x1, z1 = rong.bounds
    (v0, k1), (v1, k0) = ungeo(x0, z0), ungeo(x1, z1)
    E = osm.tai(v0, k0, v1, k1)
    D = duong_that(E)
    cay = STRtree([d[0] for d in D])
    for l in gan:
        if l.own or l.stub or len(l.p) * l.ds < 60:
            continue
        q = l.hinh.intersection(rong)
        u = [l.hinh.project(Point(c)) for g in shapely.get_parts(q) for c in g.coords]
        khop(l, D, cay, cfg['ref'].get(l.li, []), min(u), max(u))

    # ---------- Chỗ không được đặt nhà ----------
    nuoc = []
    for q in G['nuoc']:
        P = np.array(q['p'])
        g = LineString(P[:, :2])
        if g.intersects(rong):
            nuoc += [shapely.convex_hull(shapely.union_all([Point(a[:2]).buffer(a[2], 8), Point(b[:2]).buffer(b[2], 8)])) for a, b in zip(P, P[1:])]
    nuoc = shapely.union_all(nuoc)
    shapely.prepare(nuoc)
    M = L[1]
    cam_duong = []
    for l in gan:
        cam_duong.append((l, l.hinh.buffer(le(l) - 0.05, cap_style='square' if l.own else 'flat')))
    cam_cay = STRtree([g for _, g in cam_duong])
    khoa = M.dai(thuoc(KHOA[0]), thuoc(KHOA[1]), -KHOA[2], KHOA[2])
    # mảnh 100 m nào chạm vùng khóa thì chạy nguyên mã cũ, nên dãy mặt tiền của cả mảnh đó giữ bản cũ
    m0, m1 = math.floor(thuoc(KHOA[0]) / 100) * 100, math.ceil(thuoc(KHOA[1]) / 100) * 100
    giu = khoa.union(M.dai(m0, m1, -46, 120))
    cho = M.dai(thuoc(CHO[0]), m0, -90, 60)
    chiem = [(q['ten'], khung(q['r'])) for q in G['chiem'] if q['r'][3] > 2 and not q.get('cong')]
    cong = [khung(q['r']) for q in G['chiem'] if q.get('cong')]  # cổng nhà máy: nhà xưởng thật đứng ngay sau cổng
    chiem = [q for q in chiem if q[1].intersects(rong)]
    chiem_cay = STRtree([q[1] for q in chiem]) if chiem else None

    # ---------- Đọc nhà ----------
    hinh = doc_nha(v0, k0, v1, k1)
    print(len(hinh), 'nhà trong khung')
    BAO = collections.Counter()

    # hai nguồn cùng vẽ một căn: bỏ hình nhỏ hơn
    cay_nha, trung = STRtree([q[0] for q in hinh]), set()
    for a, b in cay_nha.query([q[0] for q in hinh], 'overlaps').T.tolist() + cay_nha.query([q[0] for q in hinh], 'contains_properly').T.tolist():
        if a < b or hinh[a][0].area > hinh[b][0].area:
            p, q = hinh[a][0], hinh[b][0]
            if p.intersection(q).area > 0.45 * min(p.area, q.area):
                trung.add(a if p.area < q.area else b)
    BAO['trùng nhau trong dữ liệu'] = len(trung)
    hinh = [q for i, q in enumerate(hinh) if i not in trung]
    duong_cay = STRtree([l.hinh for l in gan])
    for l in gan:
        if l.lech is not None:
            canh(l, [q[0] for q in hinh], min(6.5, l.hw + 3))
    KQ = []
    bo_ra = []
    vao = 0
    for g, cao, tang, loai, tennha in hinh:
        if g.area < 20:
            BAO['nền dưới 20 m²'] += 1
            continue
        tam, huong, a, b = chu_nhat(g)
        # dời theo các đường ở gần, đường càng gần càng nặng
        W, V, gan_nhat = 0, np.zeros(2), None
        for j in duong_cay.query(Point(tam).buffer(XA + 90)):
            l = gan[j]
            q = chuyen(l, *tam) if l.lech is not None else None
            if not q or q[1] > XA:
                continue
            w = 1 / (max(0, q[1] - l.hw) + 3) ** 2
            W += w
            V += w * q[0]
            if not gan_nhat or q[1] - l.hw < gan_nhat[0]:
                gan_nhat = (q[1] - l.hw, q[2])
        if W == 0:
            continue
        moi = V / W
        xoay = gan_nhat[1]
        huong += xoay
        c, s = math.cos(xoay), math.sin(xoay)
        g2 = shapely.transform(g, lambda p: np.column_stack([moi[0] + (p[:, 0] - tam[0]) * c + (p[:, 1] - tam[1]) * s, moi[1] - (p[:, 0] - tam[0]) * s + (p[:, 1] - tam[1]) * c]))
        # đường gần nhất sau khi dời
        T = []
        for j in duong_cay.query(Point(moi).buffer(XA)):
            l = gan[j]
            i, d, e = l.chieu(*moi)
            if e <= XA:
                T.append((e - l.hw, l, i, d))
        if not T or (math.floor(moi[0] / GOC), math.floor(moi[1] / GOC)) not in O:
            continue
        vao += 1
        T.sort(key=lambda t: t[0])
        # mặt tiền: đường có mép cách nhà dưới 25 m; nhà vừa sát hẻm vừa sát đường lớn thì quay ra đường lớn
        H = khung(quay(moi, huong, a, b, 0))
        ung = [(H.distance(t[1].hinh), t) for t in T[:6] if not t[1].stub]
        ung = [(e, t) for e, t in ung if e - le(t[1]) < 25 and t[1].kind not in 'CR']
        mat = None
        if ung:
            mat = min(ung, key=lambda q: q[0] - le(q[1][1]) - min(12, q[1][1].hw * 2))[1]
        if mat:
            _, l, i, d = mat
            side = 1 if d > 0 else -1
            ra = l.h[i] + side * math.pi / 2
            r = quay(moi, huong, a, b, ra)
            if abs(wrap(r[2] - ra)) < math.radians(14):  # gần vuông góc thì nắn cho thẳng dãy
                tx, tz = r[0] - math.sin(r[2]) * r[4] / 2, r[1] - math.cos(r[2]) * r[4] / 2
                r = [tx + math.sin(ra) * r[4] / 2, tz + math.cos(ra) * r[4] / 2, ra, r[3], r[4]]
        else:
            r = quay(moi, huong, a, b, huong)
        r[2] = wrap(r[2])
        for k in cat_lat(r, g2):
            KQ.append({'r': k, 'so': vao, 'goc': g, 'nen': k[3] * k[4], 'mat': mat and (mat[1].li, side), 'tang': tang or (round(cao / 3.3) if cao else 0), 'ten': tennha})
    for vi, kinh in sua['xoa']:
        p = Point(geo(vi, kinh))
        KQ = [q for q in KQ if q['goc'].distance(p) > 2]
    for vi, kinh, tang in sua['tang']:
        p = Point(geo(vi, kinh))
        for q in KQ:
            if q['goc'].distance(p) < 2:
                q['tang'] = tang
    # mặt tiền, rồi nhà lớn, được chọn chỗ trước
    KQ.sort(key=lambda q: (q['mat'] is None, -q['nen']))
    XONG, hop = [], []
    luoi = collections.defaultdict(list)

    def o_luoi(g):
        x0, z0, x1, z1 = g.bounds
        return [(i, j) for i in range(int(x0 // 40), int(x1 // 40) + 1) for j in range(int(z0 // 40), int(z1 // 40) + 1)]

    def vuong(r, chat=False):
        """Căn này vướng gì: đường, nước; rỗng là trống."""
        g = khung(r)
        for j in cam_cay.query(g, 'intersects'):
            if cam_duong[j][1].intersection(g).area > 0.3:
                return 'đường'
        if nuoc.intersects(g) and nuoc.intersection(g).area > 0.3:
            return 'nước'
        return ''

    for q in KQ:
        r, mt = q['r'], q['mat']
        g = khung(r)
        nhan = 'mặt tiền' if mt else 'phía trong'
        BAO[f'{nhan}: vào'] += 1
        def bo_di(ly):
            BAO[f'{nhan}: bỏ vì {ly}'] += 1
            q['ly'] = ly
            bo_ra.append(q)
        if g.intersects(giu):
            bo_di('vùng khóa')
            continue
        if chiem_cay is not None:
            j = [j for j in chiem_cay.query(g, 'intersects') if chiem[j][1].intersection(g).area > 0.25 * min(g.area, chiem[j][1].area)]
            if j:
                bo_di('trùng công trình có tên')
                continue
        if any(k.intersects(g) for k in cong) and r[4] > 12:
            r = con(r, -r[3] / 2, r[3] / 2, -r[4], -6.5)
        ok, ly = None, ''
        w, d = r[3], r[4]
        # thử lần lượt: để nguyên, bớt phần hiên trước, lùi vào trong, rồi lùi và bớt phía sau
        thu = [r] + [con(r, -w / 2, w / 2, -d, -k) for k in np.arange(0.5, 6.01, 0.5) if d - k >= max(5, 0.62 * d)]
        thu += [con(r, -w / 2, w / 2, -k - d * sau, -k) for sau in (1, 0.85, 0.7, 0.55) for k in np.arange(0, 6.01, 0.5) if d * sau >= 4]
        # nhà sát hoặc lấn tim đường: bớt hiên rồi lùi tối đa 6 m
        thu += [con(r, -w / 2, w / 2, -d - k, -truoc - k) for truoc in np.arange(1, 0.55 * d, 1) for k in (3, 4.5, 6) if d - truoc >= 4]
        if not mt:  # nhà phía trong thì lùi về phía nào cũng được
            thu += [[r[0] + math.sin(a * math.pi / 4) * k, r[1] + math.cos(a * math.pi / 4) * k, *r[2:]] for k in (2, 4, 6) for a in range(8)]
        # vướng lộ nhỏ hay mé rạch ở bên hông: xén bên đó
        can = [cam_duong[j][1] for j in cam_cay.query(g, 'intersects')] + ([nuoc.intersection(g.buffer(4))] if nuoc.intersects(g) else [])
        q2 = tia(r, can, 0.5, 0.2) if can else None
        thu += [q2] if q2 else []
        for t in thu:
            v = vuong(t)
            if not v:
                ok = t
                break
            ly = ly or v
        if not ok:
            bo_di(ly)
            continue
        # chồng lên căn đã đặt thì xén bớt; vẫn chồng thì nhích ra sau hoặc sang bên, tổng cộng không quá 6 m
        t, da_lui = None, math.hypot(ok[0] - r[0], ok[1] - r[1])
        for lui, ngang in ((0, 0), (1.5, 0), (3, 0), (0, 2), (0, -2), (4.5, 0), (3, 2.5), (3, -2.5), (6, 0)):
            if lui and da_lui + lui > 6.01:
                continue
            n = con(ok, -ok[3] / 2 + ngang, ok[3] / 2 + ngang, -ok[4] - lui, -lui)
            g = khung(n)
            n = tia(n, [XONG[k]['g'] for k in {k for o in o_luoi(g) for k in luoi[o]} if XONG[k]['g'].intersects(g)], 0.4)
            if n and not vuong(n):
                t = n
                break
        if not t:
            bo_di('chồng lên nhà khác')
            continue
        g = khung(t)
        BAO[f'{nhan}: giữ'] += 1
        if math.hypot(t[0] - r[0], t[1] - r[1]) > 0.1 or t[3] * t[4] < 0.99 * r[3] * r[4]:
            BAO[f'{nhan}: có lùi hoặc xén bớt'] += 1
        q.update(r=t, g=g, cho=g.intersects(cho))
        for o in o_luoi(g):
            luoi[o].append(len(XONG))
        XONG.append(q)
    for q in XONG:
        phan_loai(q, {**G, 'gan': gan}, M)
    for x, z, a, w, d, tang, loai in sua['them']:  # căn thêm tay ghi thẳng theo tọa độ trong game
        XONG.append({'r': [x, z, a, w, d], 'mat': None, 'goc': Point(x, z), 'g': khung([x, z, a, w, d]), 'tang': tang, 'loai': loai, 'lui': 0, 'pho': False, 'cho': False})
    return dict(G=G, L=L, O=O, D=D, E=E, gan=gan, nuoc=nuoc, khoa=khoa, giu=giu, cho=cho, chiem=chiem, XONG=XONG, bo_ra=bo_ra, BAO=BAO, vao=vao, cfg=cfg, M=M, geo=geo, khung=khung)


def phan_loai(q, G, M):
    """Loại: 0 nhà mặt tiền, 1 nhà phía trong, 2 xưởng hoặc kho, 3 tòa nhà lớn trong phố, 4 chái bếp, chòi nhỏ. Số tầng theo quy tắc khu."""
    r = q['r']
    w, d, S = r[3], r[4], r[3] * r[4]
    u = hat(r[0], r[1])
    i, _, e = M.chieu(r[0], r[1])
    q['lui'] = 0  # mặt tiền cách mép lề: 0 dưới 1,5 m, 1 dưới 4 m, 2 dưới 8 m, 3 xa hơn
    if q['mat']:
        l = next(l for l in G['gan'] if l.li == q['mat'][0])
        k = l.chieu(r[0], r[1])[2] - le(l)
        q['lui'] = sum(k > v for v in (1.5, 4, 8))
    q['pho'] = e < 40 and any(a <= i * M.ds <= b for a, b in G['pho'])
    # ở quê, nền trên 320 m² sát đường gần như luôn là kho, vựa, xưởng; trong phố thì là tòa nhà lớn
    if S > 600 or q['nen'] > 600 or (not q['pho'] and S > 320 and min(w, d) > 10):
        q['loai'] = 3 if q['pho'] else 2
    elif S < 34:
        q['loai'] = 4
    else:
        q['loai'] = 0 if q['mat'] else 1
    if not q['tang']:
        if q['loai'] in (2, 4):
            q['tang'] = 1
        elif q['loai'] == 3:
            q['tang'] = 2 + int(u * 2.5)
        elif not q['pho'] and S > 190:  # nhà quê nền rộng: nhà trệt nhiều gian
            q['tang'] = 1
        elif q['mat']:  # cùng tỉ lệ với hàm house trong town.js
            v = hat(r[1], r[0])
            # phố chợ xã: tỉ lệ 1, 2, 3 tầng đếm từ các căn đã đo bằng ảnh ở Trung An
            q['tang'] = (1 if u < 0.62 else 2 if u < 0.81 else 3) if q['pho'] else (1 if u < 0.56 else 1 + int(v * 2.3))
        else:
            q['tang'] = 1 if u < 0.74 else 2
    q['tang'] = min(31, q['tang'])


CHU = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'


def nen_chu(v, n):
    return ''.join(CHU[(v >> (6 * i)) & 63] for i in range(n - 1, -1, -1))


def ghi(ten, W):
    """Mỗi ô 1 km một tệp. Mỗi căn 12 chữ (72 bit): x, z tính bằng dm từ góc ô cộng 2000, rộng, sâu, hướng, tầng, loại, cờ.
    Mặt nạ 20 x 20 ô con 50 m: chỗ nào đã có dữ liệu thật thì game không tự rải nhà nữa."""
    os.makedirs(RA, exist_ok=True)
    O = collections.defaultdict(list)
    for q in W['XONG']:
        c = q['g'].centroid
        O[(math.floor(c.x / GOC), math.floor(c.y / GOC))].append(q)
    gan = STRtree([l.hinh for l in W['gan']])
    tong = 0
    for i, j in sorted(W['O']):
        D = []
        for q in sorted(O[(i, j)], key=lambda q: (q['r'][0], q['r'][1])):
            x, z, a, w, d = q['r']
            b = 0
            for v, so in ((round((x - i * GOC) * 10) + 2000, 14), (round((z - j * GOC) * 10) + 2000, 14), (round(w * 10), 11), (round(d * 10), 11),
                          (round((a % (2 * math.pi)) / (2 * math.pi) * 1024) % 1024, 10), (q['tang'], 5), (q['loai'], 3), (q['cho'] | q['pho'] << 1 | q['lui'] << 2, 4)):
                assert 0 <= v < 1 << so, (v, so, q['r'])
                b = b << so | v
            D.append(nen_chu(b, 12))
        nap = 0
        for a in range(20):
            for b in range(20):
                p = Point(i * GOC + a * 50 + 25, j * GOC + b * 50 + 25)
                nap |= bool(len(gan.query(p, 'dwithin', XA))) << (a * 20 + b)
        with open(os.path.join(RA, f'{i}_{j}.js'), 'w', encoding='utf8', newline='\n') as f:
            f.write(f"NT.nhan({i},{j},'{nen_chu(nap, 67)}',\n'{''.join(D)}');\n")
        tong += len(D)
    f = os.path.join(RA, 'muc-luc.js')
    goc = open(f, encoding='utf8').read() if os.path.exists(f) else ''
    cu = json.loads(goc.split('NHA_O = ', 1)[1].rstrip(' ;\n')) if goc else {}
    cu.update({f'{i}_{j}': ten for i, j in W['O']})
    trong = json.loads(re.search(r'NHA_TRONG = (.*);', goc).group(1)) if 'NHA_TRONG' in goc else {}
    trong[ten] = {W['L'][li].li: khoang_trong(W['L'][li], W, a, b) for li, a, b in W['cfg']['duong']}
    dai = {n: [[round(a, 1), round(b, 1)] for a, b in shapely.simplify(W[n], 0.1).exterior.coords[:-1]] for n in ('giu', 'cho')}
    with open(f, 'w', encoding='utf8', newline='\n') as o:
        o.write('// Do tools/ban-do/xu-ly.py ghi ra, đừng sửa tay. Nhà: © OpenStreetMap contributors, Overture Maps, Microsoft, Google Open Buildings, ODbL.\n')
        o.write('// NHA_GIU: chỗ game giữ nhà cũ. giu là vùng khóa (cầu Trà Ếch đến THPT Trung An), cho là khu chợ Trung An\n')
        o.write('const NHA_GIU = ' + json.dumps(dai) + ';\n')
        o.write('// NHA_TRONG: đoạn -> đường -> bên -> những khúc dài từ 50 m không có nhà nào trong 45 m\n')
        o.write('const NHA_TRONG = ' + json.dumps(trong) + ';\n')
        o.write('const NHA_O = ' + json.dumps(dict(sorted(cu.items())), ensure_ascii=False) + ';\n')
    nang = sum(os.path.getsize(os.path.join(RA, f'{i}_{j}.js')) for i, j in W['O'])
    print(f'  đã ghi {tong} căn vào {len(W["O"])} ô, {nang / 1024:.0f} KB')


def khoang_trong(l, W, a, b, dai=50, gan=45):
    """Những khúc đường từ mét a tới mét b mà một bên không có nhà nào trong 45 m: { bên: [[từ, tới]] }."""
    KQ = {}
    for ben in (1, -1):
        co = np.zeros(int((b - a) / 2) + 1, bool)
        for g in [q['g'] for q in W['XONG']] + [q['g'] if 'g' in q else khung(q['r']) for q in W['bo_ra']]:
            k = [l.chieu(*p) for p in list(g.exterior.coords)[:4]]
            if min(q[2] for q in k) > gan or np.sign(np.mean([q[1] for q in k])) != ben:
                continue
            s = [q[0] * l.ds for q in k]
            co[max(0, int((min(s) - a) / 2)):max(0, int((max(s) - a) / 2) + 1)] = True
        L, i = [], 0
        while i < len(co):
            j = i
            while j < len(co) and co[j] == co[i]:
                j += 1
            if not co[i] and (j - i) * 2 >= dai:
                L.append([a + i * 2 + 4, a + j * 2 - 4])
            i = j
        KQ[str(ben)] = L
    return KQ


def kiem(W):
    """Kiểm tra lại từ đầu kết quả cuối cùng: không căn nào trên mặt đường, dưới nước hay trong vùng khóa."""
    duong = STRtree([l.hinh.buffer(l.hw, cap_style='flat') for l in W['gan']])
    loi = collections.Counter()
    for q in W['XONG']:
        g = khung(q['r'])
        if any(duong.geometries[k].intersection(g).area > 0.05 for k in duong.query(g, 'intersects')):
            loi['trên mặt đường'] += 1
            print('   ', q['r'], 'đường', [W['gan'][k].ten or W['gan'][k].li for k in duong.query(g, 'intersects')])
        if W['nuoc'].intersection(g).area > 0.35:
            loi['dưới nước'] += 1
        if W['khoa'].intersects(g):
            loi['trong vùng khóa'] += 1
    print('  kiểm tra kết quả:', dict(loi) or 'không căn nào trên mặt đường, dưới nước hay trong vùng khóa')
    return not loi


def doc_nha(v0, k0, v1, k1):
    f = os.path.join(KHO, 'nha.parquet').replace(os.sep, '/')
    c = duckdb.connect()
    kieu = c.execute(f"select typeof(geometry) from '{f}' limit 1").fetchone()[0]
    cot = 'geometry' if kieu == 'BLOB' else 'st_aswkb(geometry)'
    if kieu != 'BLOB':
        c.execute(f"set extension_directory='{KHO.replace(os.sep, '/')}/duckdb'")
        try:
            c.execute(f"select {cot} from '{f}' limit 1")
        except Exception:
            c.execute('install spatial')
            c.execute('load spatial')
    R = c.execute(f"select {cot}, height, num_floors, class, ten from '{f}' order by id").fetchall()
    g = shapely.from_wkb([bytes(r[0]) for r in R])
    b = shapely.bounds(g)
    trong = (b[:, 2] > k0) & (b[:, 0] < k1) & (b[:, 3] > v0) & (b[:, 1] < v1)
    K = np.flatnonzero(trong)
    g = shapely.transform(g[K], lambda p: np.column_stack([-(p[:, 0] - 105.55247) * 109540, (p[:, 1] - 10.2195) * 110600]))
    return [(shapely.make_valid(q), *R[k][1:]) for q, k in zip(g, K)]


def bao_cao(ten, W):
    B, M = W['BAO'], W['M']
    print(f"\nĐoạn {ten}: {W['vao']} nhà trong {XA} m quanh đường")
    for k in sorted(B):
        print(f'  {k}: {B[k]}')
    # tính theo căn gốc: một nền nhà cắt thành nhiều lát mà còn giữ được lát nào thì căn đó vẫn còn
    con_lai = {q['so'] for q in W['XONG']}
    mat = {q['so']: q['ly'] for q in W['bo_ra'] if q['mat'] and q['so'] not in con_lai}
    ly = collections.Counter(mat.values())
    b = sum(n for k, n in ly.items() if k in ('đường', 'nước', 'chồng lên nhà khác'))
    v = b + len({q['so'] for q in W['XONG'] if q['mat']})
    print(f'  => căn mặt tiền mất hẳn: {dict(ly)}')
    print(f'  => mất vì vướng đường, nước, nhà khác: {b}/{v} = {100 * b / max(1, v):.1f}%')
    for li, a, c in W['cfg']['duong']:
        l = W['L'][li]
        if l.lech is None:
            continue
        o = l.lech[(l.K * l.ds >= a) & (l.K * l.ds <= c)]
        print(f'  {l.ten}: đường thật lệch trung vị {np.median(abs(o)):.0f} m, 90% dưới {np.percentile(abs(o), 90):.0f} m, lớn nhất {abs(o).max():.0f} m; nhích thêm theo nhà từ {l.nhich.min():+.0f} tới {l.nhich.max():+.0f} m')
        K = np.flatnonzero(abs(o) > 40)
        if len(K):
            G = np.split(K, np.flatnonzero(np.diff(K) > 1) + 1)
            print('    lệch trên 40 m ở mét:', ', '.join(f'{int(a + g[0] * 10)}–{int(a + g[-1] * 10)} ({o[g].mean():+.0f})' for g in G))


if __name__ == '__main__':
    ten = sys.argv[1]
    W = lam(ten)
    bao_cao(ten, W)
    if not kiem(W):
        raise SystemExit('Kết quả chưa đạt, không ghi dữ liệu')
    ghi(ten, W)
    import ve
    if '--khong-anh' not in sys.argv:
        ve.ve(ten, W)
