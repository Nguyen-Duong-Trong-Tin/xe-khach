// Chế độ đi dạo: một bản đồ liền gồm Trung An, Thốt Nốt và quốc lộ 91 về tới bến Ninh Kiều, Cần Thơ, đúng khoảng cách ngoài đời.
// Hai trục chính dùng lại nguyên cảnh của tuyến Thốt Nốt và tuyến Chợ Trung An; đường nội ô lấy từ net.js. Nạp sau sedan.js.
const RM = (() => {
  const GY = TN.GY,
    BASE = 0.13,
    CELLN = 12,
    K9 = ROUTES.findIndex(q => q.rural),
    pp = a => {
      const P = [];
      for (let i = 0; i < a.length; i += 2) P.push(NET.px(a[i], a[i + 1]));
      return P;
    },
    ll = p => [10.2195 + p.z / 110600, 105.55247 - p.x / 109540];
  // ---------- Hai trục chính ----------
  // Quốc lộ 91 trong ảnh: đồ lại theo ảnh cho đúng khúc cua, ngoài ảnh giữ tọa độ trạm xe buýt
  const QL = [
    1790, 1398, 1750, 1345, 1700, 1287, 1660, 1236, 1600, 1160, 1560, 1116, 1500, 1045, 1475, 1015, 1453, 988, 1440, 970, 1410,
    935, 1385, 903, 1362, 881, 1345, 872, 1300, 858, 1245, 842, 1200, 829, 1165, 819, 1100, 797, 1045, 778, 1010, 765, 990, 752,
    962, 735, 947, 720, 917, 680, 903, 640, 892, 600, 880, 550, 872, 530, 858, 470, 850, 425, 837, 370, 820, 325, 805, 290, 800,
    284, 780, 262, 745, 228, 700, 186, 650, 136, 603, 86,
  ];
  // Đường 921 từ chùa Vi Phước về Thốt Nốt: đoạn ngoài nội ô đồ theo ảnh thứ hai (CT.r921), từ cầu Trà Bay trở đi theo ảnh nội ô
  const WP = a => {
    const P = [];
    for (let i = 0; i < a.length; i += 2) P.push({ x: a[i], z: a[i + 1] });
    return P;
  }; // tọa độ mét
  const X921 = [
    ...WP(CT.r921)
      .reverse()
      .filter(p => p.z < NET.px(0, 1470).z && p.z > NET.px(0, 3745).z),
    ...pp([
      1034, 1450, 1042, 1410, 1050, 1385, 1058, 1350, 1066, 1305, 1080, 1240, 1092, 1190, 1102, 1145, 1112, 1090, 1127, 1030,
      1137, 985, 1145, 955, 1150, 930, 1157, 885, 1163, 850, 1165, 826,
    ]),
  ];
  const RIVER921 = [
      [1104, 1404, 27],
      [1126, 1300, 28],
      [1147, 1200, 28],
      [1168, 1100, 26],
      [1189, 1000, 24],
      [1214, 900, 19],
      [1230, 848, 18],
    ],
    NM = 3; // ba trục chính: 0 quốc lộ 91 Thốt Nốt, 1 đường 921, 2 quốc lộ 91 về Cần Thơ
  // // rạch Thốt Nốt: tim nước, nửa bề rộng
  let M = null,
    c8,
    c9,
    c10,
    CUR = null,
    lines = null,
    nodes = [],
    grid = new Map(),
    marks = {},
    SHO = [];
  const grab = () => ({ RT, SCALE, STOPS, RESTS, ZONES, LIGHTS, CAMS, LIMITS, TOWNS, R, NODES, LINKS }),
    use = c => {
      if (CUR !== c) {
        CUR = c;
        ({ RT, SCALE, STOPS, RESTS, ZONES, LIGHTS, CAMS, LIMITS, TOWNS, R, NODES, LINKS } = c);
      }
    },
    within = (c, f) => {
      const o = CUR;
      use(c);
      const v = f();
      if (o) use(o);
      return v;
    };
  const at = (x, y) => {
    const p = NET.px(x, y);
    return locate(p.x, p.z);
  };
  // Bo tròn hướng đi làm tim đường trôi vài chục mét ở cuối tuyến dài: ghim lại cho nằm đúng trên đường đã đồ
  function pin(P, from) {
    const i0 = locate(from.x, from.z).idx - 20,
      N = R.N;
    for (let t = 0; t < 3; t++) {
      const off = new Array(N).fill(0);
      for (let i = Math.max(0, i0 - 60); i < N; i++) {
        let b = null;
        for (let k = 0; k < P.length - 1; k++) {
          const q = onSeg({ x: R.x[i], z: R.z[i] }, P[k], P[k + 1]);
          if (!b || q.e < b.e) b = q;
        }
        off[i] = (-(b.x - R.x[i]) * Math.cos(R.h[i]) + (b.z - R.z[i]) * Math.sin(R.h[i])) * smooth((i - i0) / 100);
      }
      const B = boxBlur(off, 14);
      for (let i = Math.max(0, i0); i < N; i++) {
        const d = i > N - 16 ? off[i] : B[i];
        R.x[i] -= Math.cos(R.h[i]) * d;
        R.z[i] += Math.sin(R.h[i]) * d;
      }
      const X = R.x,
        Z = R.z,
        h = R.h.slice();
      for (let i = Math.max(1, i0); i < N; i++) {
        const a = Math.max(0, i - 3),
          c = Math.min(N - 1, i + 3);
        h[i] = Math.atan2(X[c] - X[a], Z[c] - Z[a]);
      }
      R.h = h;
    }
    const h = boxBlur(R.h, 3);
    for (let i = Math.max(1, i0); i < N; i++) R.h[i] = h[i];
    R.cv = R.h.map((v, i) => -((R.h[i + 1] ?? v) - v) / DS);
  }
  function load9() {
    const src = ROUTES[K9],
      ext = X921.map(ll),
      end0 = src.path[src.path.length - 1];
    TN.load({
      ...src,
      open: true,
      net: true,
      path: [...src.path, ...ext],
      build() {
        pin(
          [TN.geo(...src.path[src.path.length - 3]), TN.geo(...src.path[src.path.length - 2]), TN.geo(...end0), ...X921],
          TN.geo(...end0),
        );
        {
          const e = at(1165, 827.6).idx + 1;
          for (const k of ['x', 'y', 'z', 'h', 'cv']) R[k].length = e;
          R.N = e;
          R.len = (e - 1) * DS;
        }
        src.build();
        const g = TN.geo(...end0),
          s0 = locate(g.x, g.z).s,
          L = R.len,
          tb = at(1036, 1413).s,
          wat = [
            ...RIVER921.map(([x, y, w]) => {
              const q = at(x, y);
              return [q.s, q.d, w];
            }),
            ...Array.from({ length: CT.w921.length / 3 }, (_, i) => {
              const q = locate(CT.w921[i * 3], CT.w921[i * 3 + 1]);
              return [q.s, q.d, CT.w921[i * 3 + 2]];
            }).filter(q => q[0] < tb - 60 && q[0] > s0 + 40),
          ].sort((a, b) => a[0] - b[0]);
        RT.K.TB = tb;
        RT.K.END0 = s0;
        RT.bridges.push(
          { name: 'Cầu Thầy Tài', s: at(1512, 4140).s, L: 10, h: 1.4, k: -0.8, r: 34 },
          { name: 'Cầu Rạch Rích', s: at(947, 3066).s, L: 8, h: 1.2, k: 0.7, r: 34 },
          { name: 'Cầu Trà Bay', s: tb, L: 9, h: 1.4, k: 0, r: 34, far: 24 },
        );
        const b = RT.canal.pop();
        RT.canal.push([s0, b[1]], ...wat.map(q => [q[0], q[1]]));
        RT.hw = [[s0 - 200, 16], ...wat.map(q => [q[0], q[2]])];
        RT.ke = tb + 6; // từ cầu Trà Bay: bờ kè bê tông
        const t = RT.towns[RT.towns.length - 1];
        t[1] = tb + 12;
        RT.towns.push([tb + 12, L, 'town']);
        RT.limits.push([s0 + 200, 60], [tb - 90, 40]);
        for (const k of [1, -1])
          RT.block[k] = [
            ...RT.block[k].filter(q => q[1] < L - 0.1),
            [L - 44, L],
            ...RT.bridges.slice(-3).map(q => [q.s - q.L - 5, q.s + q.L + 5]),
          ].sort((a, b) => a[0] - b[0]);
      },
    });
    c9 = grab();
  }
  function load8() {
    const src = TN.route,
      P = src.path,
      i0 = P.findIndex(q => q[0] === 10.25784),
      i1 = P.findIndex(q => q[0] === 10.28022);
    TN.load({
      ...src,
      open: true,
      net: true,
      hb: [13, 8],
      path: [...P.slice(0, i0 + 1), ...pp(QL).map(ll), ...P.slice(i1)],
      build() {
        TN.buildMap();
        const K = RT.K,
          far = /^(Mai Văn Bộ|Nguyễn Thị Lưu|Thới Thuận|Vào KCN|Quốc lộ 80)/;
        const b = RT.bridges.find(q => q.name === 'Cầu Thốt Nốt');
        Object.assign(b, { s: at(1240, 840).s, L: 19, h: 2.4, r: 42, big: false });
        K.CTN = b.s;
        RT.thin = [b.s - 34, b.s + 34];
        RT.old = RT.streets;
        RT.streets = RT.streets.filter(q => far.test(q.n));
        RT.inner = [];
        {
          const n = CT.by.length,
            q = locate(CT.by[n - 2], CT.by[n - 1]);
          K.B0 = q.s;
        }
        K.B1 = K.TU + 420;
        RT.block = null;
      },
    });
    c8 = grab();
  }
  // Quốc lộ 91 về Cần Thơ: đi ngược hướng với c8, chồng lên c8 đúng 60 m đầu để xe và đường nối nhau liền mạch
  const SEAM = 60;
  function load10() {
    const P = [road(SEAM), road(30), ...WP(CT.main)].map(p => ({ x: p.x, z: p.z })),
      l = finish({}, smoothPts(P, 24)),
      N = l.n;
    RT = { ...TN.route, open: true, net: true, busy: 1.8 };
    SCALE = 1;
    setLinks();
    const h = l.h.slice();
    for (let i = 1; i < N; i++) h[i] = h[i - 1] + wrapA(h[i] - h[i - 1]);
    const H = boxBlur(h, 3);
    R = {
      N,
      len: (N - 1) * DS,
      x: l.x,
      z: l.z,
      h: H,
      y: new Array(N).fill(GY),
      cv: H.map((v, i) => -((H[i + 1] ?? v) - v) / DS),
    };
    STOPS = [];
    RESTS = [];
    ZONES = [];
    CAMS = [];
    CTH.route(SEAM / DS);
    LIGHTS = RT.lights;
    LIMITS = RT.limits;
    TOWNS = RT.towns;
    RT.block = null;
    c10 = grab();
  }
  // Cầu chỉ đặt được sau khi đã có sông rạch
  function rise10() {
    use(c10);
    CTH.fit(creekAt);
    const up = s => {
      let y = GY;
      for (const q of RT.bridges) y = Math.max(y, GY + q.h * smooth((q.L + q.r - Math.abs(s - q.s)) / q.r));
      return y;
    };
    boxBlur(
      R.y.map((_, i) => up(i * DS)),
      RT.blur,
    ).forEach((v, i) => {
      R.y[i] = v;
    });
  }
  const ctx = li => [c8, c9, c10][li];
  // Ô lưới 120 m ghi trục chính nào chạy qua gần đó, để khỏi dò cả trục dài mấy chục cây số
  let zone = new Map();
  const ZC = 120,
    zoneOf = (x, z) => zone.get(Math.floor(x / ZC) * 65536 + Math.floor(z / ZC));
  function zones() {
    zone = new Map();
    [c8, c9, c10].forEach((c, li) => {
      for (let i = 0; i < c.R.N; i += 10) {
        const cx = Math.floor(c.R.x[i] / ZC),
          cz = Math.floor(c.R.z[i] / ZC);
        for (let a = cx - 1; a <= cx + 1; a++)
          for (let b = cz - 1; b <= cz + 1; b++) {
            const k = a * 65536 + b;
            let g = zone.get(k);
            if (!g) zone.set(k, (g = { m: 0, p: [] }));
            g.m |= 1 << li;
            g.p.push(c.R.x[i], c.R.z[i]);
          }
      }
    });
  }
  // ---------- Mạng đường ----------
  const cellKey = (x, z) => Math.floor(x / CELLN) * 65536 + Math.floor(z / CELLN);
  const put = (li, i, x, z) => {
    const k = cellKey(x, z);
    let a = grid.get(k);
    if (!a) grid.set(k, (a = []));
    a.push(li, i);
  };
  // Các đường ở gần (x, z): mỗi đường một điểm gần nhất, {l, i, e: khoảng cách}
  function near(x, z, rad, skip = -1) {
    const M = new Map(),
      n = Math.ceil(rad / CELLN),
      cx = Math.floor(x / CELLN),
      cz = Math.floor(z / CELLN),
      r2 = (rad + 1) ** 2;
    for (let a = cx - n; a <= cx + n; a++)
      for (let b = cz - n; b <= cz + n; b++) {
        const g = grid.get(a * 65536 + b);
        if (g)
          for (let k = 0; k < g.length; k += 2) {
            const li = g[k];
            if (li === skip) continue;
            const l = lines[li],
              i = g[k + 1],
              q = (l.x[i] - x) ** 2 + (l.z[i] - z) ** 2;
            if (q > r2) continue;
            const o = M.get(li);
            if (!o || q < o.q) M.set(li, { li, l, i, q });
          }
      }
    const out = [];
    for (const o of M.values()) {
      const l = o.l,
        i = o.i,
        dx = x - l.x[i],
        dz = z - l.z[i],
        sh = Math.sin(l.h[i]),
        ch = Math.cos(l.h[i]);
      o.u = dx * sh + dz * ch;
      o.d = -dx * ch + dz * sh;
      const off = (i === 0 && o.u < 0) || (i === l.n - 1 && o.u > 0) ? o.u : 0;
      o.e = Math.hypot(o.d, off);
      o.off = off;
      o.m = l.un ? l.un(i, o.e) : o.e;
      if (o.e <= rad) out.push(o);
    }
    return out.sort((a, b) => a.e - b.e);
  }
  const smoothPts = (P, r) => {
    // đi đều 1 m rồi làm tròn góc, hai đầu giữ nguyên
    const Q = [];
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i],
        b = P[i + 1],
        l = Math.hypot(b.x - a.x, b.z - a.z),
        n = Math.max(1, Math.round(l));
      for (let k = 0; k < n; k++) Q.push({ x: a.x + ((b.x - a.x) * k) / n, z: a.z + ((b.z - a.z) * k) / n });
    }
    Q.push(P[P.length - 1]);
    const N = Q.length,
      w = Math.min(r, Math.floor((N - 1) / 2));
    if (w < 1) return Q;
    let q = Q;
    for (let t = 0; t < 2; t++) {
      const A = q[0],
        Z = q[N - 1],
        g = i =>
          i < 0
            ? { x: 2 * A.x - q[-i].x, z: 2 * A.z - q[-i].z }
            : i >= N
              ? { x: 2 * Z.x - q[2 * N - 2 - i].x, z: 2 * Z.z - q[2 * N - 2 - i].z }
              : q[i],
        o = [];
      let sx = 0,
        sz = 0;
      for (let k = -w; k <= w; k++) {
        sx += g(k).x;
        sz += g(k).z;
      }
      for (let i = 0; i < N; i++) {
        o.push({ x: sx / (2 * w + 1), z: sz / (2 * w + 1) });
        const p = g(i + w + 1),
          m = g(i - w);
        sx += p.x - m.x;
        sz += p.z - m.z;
      }
      q = o;
    }
    return q;
  };
  function finish(l, P) {
    // P cách nhau khoảng 1 m, đổi ra mẫu mỗi 2 m
    let len = 0;
    const cum = [0];
    for (let i = 1; i < P.length; i++) cum.push((len += Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z)));
    const n = Math.max(2, Math.round(len / DS) + 1);
    l.x = [];
    l.z = [];
    l.h = [];
    let j = 0;
    for (let k = 0; k < n; k++) {
      const s = (len * k) / (n - 1);
      while (j < P.length - 2 && cum[j + 1] < s) j++;
      const t = clamp((s - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]), 0, 1);
      l.x.push(P[j].x + (P[j + 1].x - P[j].x) * t);
      l.z.push(P[j].z + (P[j + 1].z - P[j].z) * t);
    }
    for (let k = 0; k < n; k++) {
      const a = Math.max(0, k - 1),
        b = Math.min(n - 1, k + 1);
      l.h.push(Math.atan2(l.x[b] - l.x[a], l.z[b] - l.z[a]));
    }
    l.n = n;
    l.len = len;
    l.ds = len / (n - 1);
    return l;
  }
  const onSeg = (p, a, b) => {
    const dx = b.x - a.x,
      dz = b.z - a.z,
      t = clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / Math.max(1e-6, dx * dx + dz * dz), 0, 1),
      x = a.x + dx * t,
      z = a.z + dz * t;
    return { x, z, e: Math.hypot(p.x - x, p.z - z), side: dx * (p.z - a.z) - dz * (p.x - a.x) };
  };
  // Nước: rạch lớn cạnh 921, đoạn từ quốc lộ ra sông, rạch Trà Bay, sông Hậu
  const MOUTH = [
    [1228, 850, 18],
    [1240, 815, 19],
    [1260, 775, 18],
    [1278, 740, 14],
    [1304, 702, 17],
    [1328, 668, 24],
  ];
  let CRK = []; // {p: [{x, z, w}], n}
  // lưới riêng cho tim nước các rạch, để hỏi nhanh "cách mép nước bao xa"
  let wet = new Map();
  const WC = 48,
    WR = 52,
    wput = (x, z, w) => {
      const q = w + WR;
      for (let a = Math.floor((x - q) / WC); a <= Math.floor((x + q) / WC); a++)
        for (let b = Math.floor((z - q) / WC); b <= Math.floor((z + q) / WC); b++) {
          const k = a * 65536 + b;
          let g = wet.get(k);
          if (!g) wet.set(k, (g = []));
          g.push(x, z, w);
        }
    };
  const creekAt = (x, z) => {
    const g = wet.get(Math.floor(x / WC) * 65536 + Math.floor(z / WC));
    let e = 99;
    if (g)
      for (let k = 0; k < g.length; k += 3) {
        const q = Math.hypot(g[k] - x, g[k + 1] - z) - g[k + 2];
        if (q < e) e = q;
      }
    return e;
  };
  let sgrid = new Map(),
    SHL = [];
  const SC = 300; // mỗi ô 300 m chỉ xét các khúc bờ sông gần nhất
  const shoreAt = (x, z) => (x > -25500 ? shoreR(x, z) : Math.min(shoreR(x, z), shoreL(x, z))); // xuống tới Cần Thơ thì sông Hậu có cả bờ bên Vĩnh Long
  let lgrid = new Map();
  const shoreL = (x, z) => {
    const cx = Math.floor(x / SC),
      cz = Math.floor(z / SC),
      k = cx * 65536 + cz;
    let g = lgrid.get(k);
    if (!g) {
      const p = { x: (cx + 0.5) * SC, z: (cz + 0.5) * SC },
        E = SHL.slice(0, -1).map((_, i) => onSeg(p, SHL[i], SHL[i + 1]).e),
        m = Math.min(...E) + SC * 1.5;
      g = [];
      E.forEach((e, i) => {
        if (e <= m) g.push(i);
      });
      lgrid.set(k, g);
    }
    let b = null;
    for (const i of g) {
      const q = onSeg({ x, z }, SHL[i], SHL[i + 1]);
      if (!b || q.e < b.e) b = q;
    }
    return b.side > 0 ? -b.e : b.e;
  };
  const shoreR = (x, z) => {
    const cx = Math.floor(x / SC),
      cz = Math.floor(z / SC),
      k = cx * 65536 + cz;
    let g = sgrid.get(k);
    if (!g) {
      const p = { x: (cx + 0.5) * SC, z: (cz + 0.5) * SC },
        E = SHO.slice(0, -1).map((_, i) => onSeg(p, SHO[i], SHO[i + 1]).e),
        m = Math.min(...E) + SC * 1.5;
      g = [];
      E.forEach((e, i) => {
        if (e <= m) g.push(i);
      });
      sgrid.set(k, g);
    }
    let b = null;
    for (const i of g) {
      const q = onSeg({ x, z }, SHO[i], SHO[i + 1]);
      if (!b || q.e < b.e) b = q;
    }
    return b.side > 0 ? b.e : -b.e;
  }; // dương: ngoài sông
  const waterAt = (x, z) => Math.min(creekAt(x, z), -shoreAt(x, z));
  // Cồn Ấu, cồn Sơn: dương là vào trong cồn bao nhiêu mét
  const ISLE = CT.isles.map(P => ({
    P,
    x0: Math.min(...P.map(p => p[0])) - 60,
    x1: Math.max(...P.map(p => p[0])) + 60,
    z0: Math.min(...P.map(p => p[1])) - 60,
    z1: Math.max(...P.map(p => p[1])) + 60,
  }));
  const isleAt = (x, z) => {
    let v = -99;
    for (const o of ISLE)
      if (x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1) {
        let e = 1e9,
          inn = false;
        const P = o.P;
        for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
          const a = P[i],
            b = P[j];
          e = Math.min(e, onSeg({ x, z }, { x: a[0], z: a[1] }, { x: b[0], z: b[1] }).e);
          if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) inn = !inn;
        }
        v = Math.max(v, inn ? e : -e);
      }
    return v;
  };
  // Loại đất đọc từ ảnh: 2-5 mật độ nhà, d vườn, g ruộng xanh, y ruộng chín hoặc đất trống, p ao
  const LAND = new Map(Object.entries(CT.land).map(([j, a]) => [+j, a]));
  for (const [j, a] of Object.entries(SG.land)) LAND.set(+j, [...(LAND.get(+j) || []), ...a]);
  const landAt = (x, z) => {
      const r = LAND.get(Math.floor(z / 50));
      if (!r) return hcm(x, z) ? '5' : null;
      const i = Math.floor(x / 50);
      for (let k = 0; k < r.length; k += 2) {
        const u = i - r[k];
        if (u >= 0 && u < r[k + 1].length) {
          const c = r[k + 1][u];
          if (c !== '.') return c;
        }
      }
      return hcm(x, z) ? '5' : null;
    },
    hcm = (x, z) => x < -100000 && z > 54000;
  const denOf = (l, i, side) => {
    if (!l.den) return 1;
    const D = l.den[side > 0 ? 0 : 1],
      u = Math.max(0, (i * l.ds) / 40 - 0.5),
      k = Math.min(D.length - 1, Math.floor(u)),
      j = Math.min(D.length - 1, k + 1);
    return Math.min(1, (D[k] + (D[j] - D[k]) * (u - k)) / 7.5);
  };

  function build() {
    if (lines) return;
    load9();
    load8();
    load10();
    zones();
    lines = [];
    grid = new Map();
    const main = (c, name, hw) => {
      const l = { name, hw, kind: 'M', ctx: c, x: c.R.x, z: c.R.z, h: c.R.h, y: c.R.y, n: c.R.N, len: c.R.len, ds: DS, nd: [] },
        li = lines.push(l) - 1;
      for (let i = 0; i < l.n; i++) put(li, i, l.x[i], l.z[i]);
    };
    main(c8, 'Quốc lộ 91', 8.6);
    main(c9, 'Đường tỉnh 921', 3.1);
    main(c10, 'Quốc lộ 91', 8.6);
    lines[2].un = (i, e) => c10.RT.unlat(i * DS, e);
    {
      const P = MOUTH.map(([x, y]) => NET.px(x, y)),
        Q = smoothPts(P, 9).filter((_, i, a) => i % 4 === 0 || i === a.length - 1);
      CRK = [
        {
          n: 'Rạch Thốt Nốt',
          ke: true,
          p: Q.map(q => {
            let b = null,
              w = 18;
            for (let k = 0; k < P.length - 1; k++) {
              const o = onSeg(q, P[k], P[k + 1]),
                t = Math.hypot(o.x - P[k].x, o.z - P[k].z) / Math.hypot(P[k + 1].x - P[k].x, P[k + 1].z - P[k].z);
              if (!b || o.e < b.e) {
                b = o;
                w = MOUTH[k][2] + (MOUTH[k + 1][2] - MOUTH[k][2]) * t;
              }
            }
            return { x: q.x, z: q.z, w };
          }),
        },
      ];
    }
    CRK = [
      ...CRK,
      ...NET.CREEKS.map(c => ({
        n: c.n,
        p: smoothPts(pp(c.p), 9)
          .filter((_, i, a) => i % 5 === 0 || i === a.length - 1)
          .map(q => ({ ...q, w: c.w })),
      })),
    ];
    for (const [n, a] of CT.creeks) {
      const P = [];
      for (let i = 0; i < a.length; i += 3) P.push({ x: a[i], z: a[i + 1], w: a[i + 2] });
      const mw = Math.max(...P.map(p => p.w)),
        Q = smoothPts(P, Math.round(Math.min(40, 8 + mw * 0.5))).filter((_, i, A) => i % 12 === 0 || i === A.length - 1);
      CRK.push({
        n,
        far: true,
        ke: /Cái Khế|Xáng Thổi/.test(n),
        p: Q.map(q => {
          let b = null,
            w = mw;
          for (let k = 0; k < P.length - 1; k++) {
            const o = onSeg(q, P[k], P[k + 1]),
              t = Math.hypot(o.x - P[k].x, o.z - P[k].z) / Math.max(1, Math.hypot(P[k + 1].x - P[k].x, P[k + 1].z - P[k].z));
            if (!b || o.e < b.e) {
              b = o;
              w = P[k].w + (P[k + 1].w - P[k].w) * t;
            }
          }
          return { x: q.x, z: q.z, w };
        }),
      });
    }
    for (const [n, ...a] of SG.creeks) {
      const P = [];
      for (let i = 0; i < a.length; i += 3) P.push({ x: a[i], z: a[i + 1], w: a[i + 2] });
      const mw = Math.max(...P.map(p => p.w)),
        Q = smoothPts(P, Math.round(Math.min(90, 10 + mw * 0.5))).filter((_, i, A) => i % 14 === 0 || i === A.length - 1);
      let k0 = 0;
      CRK.push({
        n,
        far: true,
        sg: true,
        ke: /Tàu Hủ|Bến Nghé|Nhiêu Lộc/.test(n),
        p: Q.map(q => {
          let b = null,
            w = mw;
          for (let k = Math.max(0, k0 - 1); k < Math.min(P.length - 1, k0 + 3); k++) {
            const o = onSeg(q, P[k], P[k + 1]),
              t = Math.hypot(o.x - P[k].x, o.z - P[k].z) / Math.max(1, Math.hypot(P[k + 1].x - P[k].x, P[k + 1].z - P[k].z));
            if (!b || o.e < b.e) {
              b = { e: o.e, k };
              w = P[k].w + (P[k + 1].w - P[k].w) * t;
            }
          }
          k0 = b.k;
          return { x: q.x, z: q.z, w };
        }),
      });
    }
    wet = new Map();
    for (const c of CRK)
      for (let i = 0; i < c.p.length - 1; i++) {
        const a = c.p[i],
          b = c.p[i + 1],
          n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.z - a.z) / clamp(a.w / 6, 3, a.w > 110 ? a.w / 7 : 14)));
        for (let k = 0; k < n; k++) wput(a.x + ((b.x - a.x) * k) / n, a.z + ((b.z - a.z) * k) / n, a.w + ((b.w - a.w) * k) / n);
      }
    use(c9);
    for (let s = 0; s < R.len; s += 3) {
      const p = road(s, lerpKeys(RT.canal, s));
      wput(p.x, p.z, lerpKeys(RT.hw, s));
    }
    rise10();
    // bờ sông Hậu: nam lên bắc, trong ảnh theo ảnh, ngoài ảnh theo khoảng cách ước trong map.js
    {
      const A = [],
        B = [];
      use(c8);
      const e0 = at(2166, 1700).s,
        e1 = at(560, 40).s;
      for (let s = 0; s < e0; s += 60) {
        const p = road(s, TN.riverAt(s));
        A.push(p);
      }
      for (let s = e1; s < RT.K.TM + 700; s += 60) B.push(road(s, TN.riverAt(s)));
      const M = pp(NET.SHORE).reverse();
      SHO = [...WP(CT.shore), ...A, ...M, ...B].map(q => ({ x: q.x, z: q.z }));
      sgrid = new Map();
      SHL = WP(SG.shoreL);
      lgrid = new Map();
    }
    // đường nội ô
    const raw = NET.ROADS.map(([name, hw, kind, ...p]) => ({ name, hw, kind, P: pp(p) }));
    for (const [name, hw, kind, med, lim, p, den] of [...CT.roads, ['Nguyễn Trọng Quyền', 3, 'B', 0, 40, ...CT.ntq]])
      raw.push({ name, hw, kind, med, lim, den, neu: true, P: WP(p) });
    use(c8);
    const j0 = road(RT.K.B0, -4),
      j1 = road(RT.K.B1, -4),
      side = (s, d) => road(s, d);
    raw.push({
      name: 'Tuyến tránh QL91',
      hw: 5.5,
      kind: 'b',
      P: [j0, ...WP(CT.by).reverse().slice(3), ...pp([-84, 120, -92, -40, -120, -190]), side(RT.K.B1, -70), j1],
    });
    const poly = (P, q) => {
      let b = null;
      for (let i = 0; i < P.length - 1; i++) {
        const o = onSeg(q, P[i], P[i + 1]);
        if (!b || o.e < b.e) b = o;
      }
      return b;
    };
    for (const l of raw)
      for (const k of [0, l.P.length - 1]) {
        // kéo hai đầu cho chạm đúng tim đường khác
        const p = l.P[k];
        if (
          l.neu &&
          raw.some(m => m !== l && m.neu && [m.P[0], m.P[m.P.length - 1]].some(q => Math.hypot(q.x - p.x, q.z - p.z) < 2))
        )
          continue;
        const zg = zoneOf(p.x, p.z)?.m || 0;
        let best = null;
        for (const [ci, c] of [c8, c9, c10].entries()) {
          if (!((zg >> ci) & 1)) continue;
          use(c);
          const o = locate(p.x, p.z),
            D = Math.abs(o.d);
          if (D < (ci === 0 ? 22 : ci === 2 ? 30 : 11) && o.s > 1 && o.s < R.len - 1 && (!best || D < best.e)) {
            const q = road(o.s, 0);
            best = { x: q.x, z: q.z, e: D };
          }
        }
        if (c9.R.len) {
          const n = c9.R.N - 1;
          const e = Math.hypot(p.x - c9.R.x[n], p.z - c9.R.z[n]);
          if (e < 6) best ||= { x: c9.R.x[n], z: c9.R.z[n], e };
        }
        if (!best)
          for (const m of raw)
            if (m !== l) {
              const q = poly(m.P, p);
              if (q.e < (l.neu && m.neu ? 32 : 13) && (!best || q.e < best.e)) best = q;
            }
        if (best) l.P[k] = { x: best.x, z: best.z };
      }
    raw.sort((a, b) => b.hw - a.hw);
    for (const r of raw) {
      const l = finish(
          { name: r.name, hw: r.hw, kind: r.kind, med: r.med || 0, lim: r.lim, den: r.den, neu: r.neu, nd: [] },
          smoothPts(r.P, r.kind === 'b' ? 26 : r.kind === 'B' ? (r.hw > 5 ? 20 : 11) : r.hw > 3 ? 7 : 4),
        ),
        li = lines.push(l) - 1;
      l.id = li;
      for (let i = 0; i < l.n; i++) put(li, i, l.x[i], l.z[i]);
    }
    M = MIEN({
      get lines() {
        return lines;
      },
      get nodes() {
        return nodes;
      },
      get ISL() {
        return ISL;
      },
      get CRK() {
        return CRK;
      },
      near,
      waterAt,
      put,
      unput(li) {
        const l = lines[li];
        for (let i = 0; i < l.n; i++) {
          const k = cellKey(l.x[i], l.z[i]),
            g = grid.get(k);
          if (g) for (let j = g.length - 2; j >= 0; j -= 2) if (g[j] === li) g.splice(j, 2);
        }
      },
    });
    M.add();
    // lộ ngang có sẵn của hai tuyến: đã có hình, chỉ thêm chỗ cho xe chạy
    for (const c of [c8, c9, c10]) {
      use(c);
      const hwC = 16;
      for (const q of RT.streets) {
        if (c !== c9 && road(q.s).y - GY > 0.35) continue;
        const P = [];
        for (let d = 0; d <= q.L; d++) {
          const p = road(q.s, q.side * d);
          P.push({ x: p.x, z: p.z });
        }
        const l = finish(
            { name: (q.n || (q.L < 40 ? 'Lối vào chợ' : 'Lộ nhỏ')).replace(/ \(.*/, ''), hw: q.w, kind: 'o', nd: [], own: true },
            P,
          ),
          li = lines.push(l) - 1,
          y0 = road(q.s).y - GY,
          cc = c === c9 ? lerpKeys(RT.canal, q.s) : 0;
        l.id = li;
        l.y = l.x.map((_, i) => {
          const d = i * l.ds;
          return c !== c9
            ? GY + (d < 9 ? y0 * (1 - d / 9) : 0.19)
            : GY +
                (d < 4.3
                  ? y0
                  : Math.max(q.side > 0 ? 2 * smooth((hwC + 20 - Math.abs(d - cc)) / 20) : 0, y0 * smooth((13 - d) / 8)) + 0.07);
        });
        for (let i = 0; i < l.n; i++) put(li, i, l.x[i], l.z[i]);
      }
    }
    M.heights();
    heights();
    crossings();
    corners();
    joinMains();
    places();
    lots();
    for (const c of [c9, c10, c8]) {
      use(c);
      RT.keep = keep;
      RT.lotBad = lotBad;
    }
    segs();
  }
  function heights() {
    lines.forEach((l, li) => {
      if (l.y) return;
      const n = l.n,
        rank = l.hw >= 3 ? 2 : l.hw >= 2.4 ? 1 : 0,
        y = (l.y = new Array(n).fill(GY + BASE + (l.neu ? 0.03 + l.hw * 0.004 + (li % 4) * 0.007 : rank * 0.012)));
      l.wet = new Uint8Array(n);
      const w = l.x.map((x, i) => waterAt(x, l.z[i]));
      if (l.kind === 'Q')
        l.wd = boxBlur(
          w.map(v => clamp(v - 0.7, l.hw + 1.5, l.hw + (l.neu ? 46 : 9))),
          6,
        );
      const up0 = l.name === 'Lê Thị Tạo' ? 3 : l.kind === 'b' ? 34 : 9,
        H0 = l.kind === 'b' ? 2 : l.name === 'Lê Thị Tạo' ? 1.15 : 1; // gặp nước thì bắc cầu
      for (let i = 0; i < n; i++)
        if (w[i] < 1) {
          let a = i,
            b = i;
          while (a > 0 && w[a - 1] < 1) a--;
          while (b < n - 1 && w[b + 1] < 1) b++;
          if (a > 0 && b < n - 1) {
            const m = (a + b) / 2,
              BL = ((b - a) / 2) * l.ds,
              big = l.neu,
              H = !big ? H0 : BL < 14 ? 1.5 : BL < 40 ? 2.5 : BL < 80 ? 4.2 : 6.4,
              up = !big ? up0 : BL < 14 ? 26 : BL < 40 ? 48 : BL < 80 ? 80 : 120,
              half = BL + up;
            (l.br ||= []).push({ a, b, i: Math.round(m), L: ((b - a) / 2) * l.ds });
            for (let k = 0; k < n; k++) {
              const u = half - Math.abs(k - m) * l.ds;
              if (u > 0) y[k] += H * smooth(u / half);
            }
            for (let k = a; k <= b; k++) l.wet[k] = 1;
          }
          i = b;
        }
      // sát hai trục chính: bám cao độ mặt đường, phần nằm dưới mặt nhựa trục chính thì hạ xuống cho khỏi chồng hình
      for (let i = 0; i < n; i++)
        if (zoneOf(l.x[i], l.z[i]))
          for (const q of near(l.x[i], l.z[i], 60, li)) {
            if (q.li >= NM || q.off) continue;
            const M = lines[q.li],
              D = q.m,
              e0 = q.li === 1 ? 3.1 : 8.7,
              my = M.y[q.i] - GY,
              k = smooth((D - e0) / Math.max(8, my * 16));
            y[i] =
              D < e0
                ? GY + my + (q.li === 1 ? 0.02 : -0.03)
                : GY + my * (1 - k) + (y[i] - GY) * Math.min(1, 0.35 + (0.65 * (D - e0)) / (q.li === 1 ? 2 : 6.7));
          }
    });
  }
  function crossings() {
    nodes = [];
    const NG = new Map(),
      nk = (x, z) => Math.floor(x / 16) * 65536 + Math.floor(z / 16),
      add = (x, z, refs, r = 7) => {
        let q = null;
        for (let a = -1; a <= 1 && !q; a++)
          for (let b = -1; b <= 1 && !q; b++)
            q = (NG.get(nk(x + a * 16, z + b * 16)) || []).find(q => Math.hypot(q.x - x, q.z - z) < r) || null;
        const nw = !q;
        if (nw) {
          nodes.push((q = { x, z, ref: new Map(), id: nodes.length }));
          const k = nk(x, z),
            g = NG.get(k);
          g ? g.push(q) : NG.set(k, [q]);
        }
        for (const [li, i] of refs) if (!q.ref.has(li)) q.ref.set(li, i);
      };
    const multi = new Set();
    for (const [k, g] of grid)
      for (let j = 2; j < g.length; j += 2)
        if (g[j] !== g[0]) {
          multi.add(k);
          break;
        }
    const solo = (x, z) => {
        const a = Math.floor(x / CELLN),
          b = Math.floor(z / CELLN);
        const g0 = grid.get(a * 65536 + b);
        for (let i = a - 1; i <= a + 1; i++)
          for (let j = b - 1; j <= b + 1; j++) {
            const k = i * 65536 + j,
              g = grid.get(k);
            if (g && (multi.has(k) || g[0] !== g0[0])) return false;
          }
        return true;
      },
      skip = l => l.kind === 'C' || l.kind === 'R' || l.stub;
    lines.forEach((l, li) => {
      let run = null;
      if (skip(l)) return;
      for (let i = 0; i < l.n; i++)
        if (!l.sg || !solo(l.x[i], l.z[i]))
          for (const q of near(l.x[i], l.z[i], 2.2, li)) {
            if (skip(q.l)) continue;
            if (Math.abs(l.y[i] - q.l.y[q.i]) > 1.6) continue;
            if (q.li < li && i !== 0 && i !== l.n - 1 && q.i !== 0 && q.i !== q.l.n - 1 && !(q.e < 1.3)) continue;
            if (run && run.li === q.li && i - run.i < 8) {
              run.i = i;
              continue;
            }
            run = { li: q.li, i };
            add(l.x[i], l.z[i], [
              [li, i],
              [q.li, q.i],
            ]);
          }
    });
    {
      const m = lines[1],
        i = m.n - 1,
        q = near(m.x[i], m.z[i], 14, 1).find(q => q.li === 0);
      if (q)
        add(m.x[i], m.z[i], [
          [1, i],
          [0, q.i],
        ]);
    } // 921 gặp quốc lộ 91
    M.nodes(add);
    for (const l of lines) l.nd = [];
    nodes.forEach(q => {
      for (const [li, i] of q.ref) lines[li].nd.push([i, q.id]);
    });
    for (const l of lines) l.nd.sort((a, b) => a[0] - b[0]);
  }
  // Vạt góc: mỗi ngã ba, ngã tư, chỗ quẹo gắt có một khoảng tròn trải mặt đường cho xe đủ chỗ rẽ
  let discs = [],
    dgrid = new Map();
  const discNear = (x, z) => dgrid.get(Math.floor(x / 14) * 65536 + Math.floor(z / 14)) || [];
  function corners() {
    discs = [];
    ISL = [];
    dgrid = new Map();
    const add = (x, z, r, li, i) => {
      if (discNear(x, z).some(o => Math.hypot(o.x - x, o.z - z) < 4 && o.r >= r - 0.8)) return;
      const o = { x, z, r, li, i };
      discs.push(o);
      for (let a = Math.floor((x - r - 2) / 14); a <= Math.floor((x + r + 2) / 14); a++)
        for (let b = Math.floor((z - r - 2) / 14); b <= Math.floor((z + r + 2) / 14); b++) {
          const k = a * 65536 + b,
            g = dgrid.get(k);
          g ? g.push(o) : dgrid.set(k, [o]);
        }
    };
    const sharp = L => {
      const A = [];
      for (const [li, i] of L) {
        const l = lines[li];
        if (i > 4) A.push(l.h[Math.max(0, i - 4)] + Math.PI);
        if (i < l.n - 5) A.push(l.h[Math.min(l.n - 1, i + 4)]);
      }
      for (let a = 0; a < A.length; a++)
        for (let b = a + 1; b < A.length; b++) if (Math.abs(wrapA(A[a] - A[b])) < 1.05) return true;
      return false;
    }; // hai nhánh chụm lại góc nhọn
    for (const q of nodes) {
      const L = [...q.ref].filter(
        ([li]) => li >= NM && !lines[li].own && !lines[li].stub && lines[li].kind !== 'C' && lines[li].kind !== 'R',
      );
      if (L.length > 1 || (L.length === 1 && !(lines[L[0][0]].sg && q.ref.size > 1) && ![...q.ref].some(([li]) => li < NM))) {
        const w = L.map(([li]) => lines[li].hw),
          a = Math.max(...w),
          b = Math.min(...w),
          [li, i] = L.sort((p, q) => lines[q[0]].hw - lines[p[0]].hw)[0];
        if (![...q.ref].some(([l]) => l < NM))
          add(
            lines[li].x[i],
            lines[li].z[i],
            L.length > 1 && lines[li].neu
              ? Math.hypot(a, b) + (sharp(L) ? 6 : 3)
              : sharp(L)
                ? Math.max(a + 5, b + 6.4)
                : Math.max(a + 2.4, b + 3.9),
            li,
            i,
          );
      }
    }
    for (const k of M.LINKS)
      if (!k.par) {
        const l = lines[k.li],
          p = lines[k.lj],
          j = Math.min(l.n - 1, Math.round((p.hw + 1) / l.ds)),
          i = k.e ? l.n - 1 - j : j;
        add(l.x[i], l.z[i], l.hw + 4.2, k.li, i);
      }
    for (const l of lines)
      if (l.stub) {
        const p = lines[l.stub.li],
          i = Math.min(l.n - 1, Math.round(p.hw / l.ds));
        add(l.x[i], l.z[i], l.hw + 2.8, l.id, i);
      }
    lines.forEach((l, li) => {
      if (li < NM || l.own || l.kind === 'C' || l.kind === 'R' || l.stub) return;
      let prev = null;
      for (let i = 0; i < l.n; i++) {
        const q = zoneOf(l.x[i], l.z[i]) && near(l.x[i], l.z[i], 19, li).find(q => q.li < NM && !q.off),
          D = q ? q.m - (q.li === 1 ? 5.6 : 11.8) : 99;
        if (prev != null && Math.sign(D) !== Math.sign(prev) && Math.abs(D) < 6 && Math.abs(prev) < 6)
          add(l.x[i], l.z[i], l.hw + 3.5, li, i);
        prev = D;
      }
      for (let i = 3; i < l.n - 3; i++) {
        const t = Math.abs(wrapA(l.h[Math.min(l.n - 1, i + 4)] - l.h[Math.max(0, i - 4)]));
        if (t > 1 && t >= Math.abs(wrapA(l.h[Math.min(l.n - 1, i + 5)] - l.h[Math.max(0, i - 3)])))
          add(l.x[i], l.z[i], l.hw + (t > 1.55 ? 6.4 : t > 1.1 ? 4.4 : 3), li, i);
      }
    });
    {
      const m = lines[1],
        i = m.n - 1;
      add(m.x[i - 1], m.z[i - 1], 8.4, 1, i - 1);
    }
    for (const [k, R0, r, nm] of [
      ['round', 25, 7.5, 'Trần Phú'],
      ['round2', 27, 11, 'Võ Văn Kiệt'],
    ]) {
      const [p] = CT.pts[k],
        li = lines.findIndex(l => l.name === nm),
        l = lines[li];
      let b = 1e9,
        bi = 0;
      for (let i = 0; i < l.n; i++) {
        const e = Math.hypot(l.x[i] - p[0], l.z[i] - p[1]);
        if (e < b) {
          b = e;
          bi = i;
        }
      }
      discs = discs.filter(o => Math.hypot(o.x - l.x[bi], o.z - l.z[bi]) > 12);
      add(l.x[bi], l.z[bi], R0, li, bi);
      ISL.push({ x: l.x[bi], z: l.z[bi], r, k });
    }
    M.RB().forEach(([x, z, R0, r], k) => {
      const q = near(x, z, 6)
        .filter(q => q.l.sg)
        .sort((a, b) => b.l.hw - a.l.hw)[0];
      if (!q) return;
      discs = discs.filter(o => Math.hypot(o.x - x, o.z - z) > 14);
      for (const [g, a] of dgrid)
        dgrid.set(
          g,
          a.filter(o => Math.hypot(o.x - x, o.z - z) > 14),
        );
      add(x, z, R0, q.li, q.i);
      ISL.push({ x, z, r, k: 'sg' + k });
    });
  }
  let ISL = []; // đảo tròn giữa vòng xoay
  // Chừa cửa trên vỉa hè và dãy nhà của hai trục chính ở mỗi chỗ có đường nội ô chạy vào
  function joinMains() {
    for (const [mi, c, A, B] of [
      [0, c8, [8, 16.4], [14, 35]],
      [1, c9, [3, 9], [6.6, 27]],
      [2, c10, [8, 16.4], [14, 35]],
    ]) {
      const st = [],
        bl = { 1: [], [-1]: [] };
      lines.forEach((l, li) => {
        if (li < NM || l.own) return;
        const S = {};
        for (let i = 0; i < l.n; i++) {
          if (!(((zoneOf(l.x[i], l.z[i])?.m || 0) >> mi) & 1)) continue;
          const q = near(l.x[i], l.z[i], B[1] + 10, li).find(q => q.li === mi);
          if (!q || q.off) continue;
          const D = q.m,
            k = Math.sign(q.d) || 1,
            s = q.i * DS + q.u;
          if (D > A[0] && D < A[1]) {
            const g = (S[k] ||= []);
            const o = g.find(o => s > o[0] - 9 && s < o[1] + 9);
            o ? ((o[0] = Math.min(o[0], s)), (o[1] = Math.max(o[1], s))) : g.push([s, s]);
          }
          if (D > B[0] - l.hw && D < B[1] + l.hw) bl[k].push([s - l.hw - 3.2, s + l.hw + 3.2]);
        }
        for (const k in S)
          for (const [a, b] of S[k])
            st.push({ n: l.name, s: (a + b) / 2, side: +k, w: (b - a) / 2 + l.hw + 1.4, L: 34, net: true });
      });
      use(c);
      if (mi === 1) {
        RT.block[1].push(...bl[1]);
        RT.block[-1].push(...bl[-1]);
      } else {
        RT.block = { 1: bl[1], [-1]: bl[-1] };
      }
      RT.streets.push(...st);
      if (mi === 2) {
        for (const q of RT.streets) if (!q.net) RT.block[q.side].push([q.s - q.w - 1.6, q.s + q.w + 1.6]);
        for (const k of [1, -1]) {
          for (const q of RT.bridges) RT.block[k].push([q.s - q.L - 7, q.s + q.L + 7]);
          RT.block[k].push([-9, 64], [R.len - 30, R.len + 9], [CTH.TOLL - 26, CTH.TOLL + 26]);
        }
      }
      if (!mi) {
        for (const q of RT.streets) if (!q.net) RT.block[q.side].push([q.s - q.w - 1.6, q.s + q.w + 1.6]);
        for (const q of RT.bridges) for (const k of [1, -1]) RT.block[k].push([q.s - q.L - 7, q.s + q.L + 7]);
        for (const k of [1, -1]) RT.block[k].push([RT.over.s - 34, RT.over.s + 34], [R.len - 14, R.len]);
        {
          const m = lines[1],
            q = near(m.x[m.n - 1], m.z[m.n - 1], 14, 1).find(q => q.li === 0),
            s = q.i * DS + q.u;
          RT.streets.push({ n: 'Đường tỉnh 921', s: s, side: -1, w: 6, L: 34, net: true });
          RT.block[-1].push([s - 10, s + 10]);
        }
      }
    }
  }
  // ---------- Công trình ----------
  const DEEP = {
    mart: 126,
    cemetery: 96,
    fire: 44,
    stadium: 128,
    army: 70,
    culture: 58,
    hospital: 92,
    school: 72,
    gov: 66,
    police: 34,
    market: 52,
    pagoda: 62,
    factory: 150,
    gas: 34,
    showroom: 30,
    station: 60,
  };
  let rects = []; // chỗ đất đã có chủ: {x, z, c, s, w, d} (tâm mặt trước, sâu về phía sau)
  const inRect = (r, x, z, m = 0) => {
    const dx = x - r.x,
      dz = z - r.z,
      a = dx * r.c - dz * r.s,
      b = dx * r.s + dz * r.c;
    return Math.abs(a) < r.w / 2 + m && b < m && b > -r.d - m;
  };
  const rect = (f, w, d) => ({ x: f.x, z: f.z, c: Math.cos(f.ry), s: Math.sin(f.ry), w, d });
  const cover = (r, st = 5) => {
    const P = [],
      na = Math.max(1, Math.ceil(r.w / st)),
      nb = Math.max(1, Math.ceil(r.d / st));
    for (let i = 0; i <= na; i++)
      for (let j = 0; j <= nb; j++) {
        const a = -r.w / 2 + (r.w * i) / na,
          b = (-r.d * j) / nb;
        P.push([r.x + a * r.c + b * r.s, r.z - a * r.s + b * r.c]);
      }
    return P;
  };
  let special = [];
  function places() {
    const log = [];
    for (const [mi, c] of [
      [0, c8],
      [2, c10],
    ]) {
      use(c);
      const keepP = [];
      for (const p of RT.places) {
        const d = DEEP[p.t] || CTH.D9[p.t] || 17,
          ok = s => {
            if (RT.block[p.side].some(b => mi && s + p.w / 2 > b[0] && s - p.w / 2 < b[1])) return null;
            const f = TN.kit.frame(s, p.side, 15.4),
              r = rect(f, p.w, d);
            return cover(r, mi ? 7 : 5).every(
              ([x, z]) =>
                near(x, z, 14).every(q => q.li === mi || q.e > q.l.hw + 1) && ((mi && p.t === 'port') || waterAt(x, z) > 3),
            ) && !keepP.some(q => q.side === p.side && Math.abs(q.s - s) < (q.w + p.w) / 2 + 0.3)
              ? f
              : null;
          };
        let done = false;
        for (const o of mi
          ? [0, 6, -6, 12, -12, 20, -20, 30, -30, 42, -42, 56, -56, 72, -72, 90, -90]
          : [0, 4, -4, 8, -8, 14, -14, 22, -22, 32, -32, 45, -45])
          if (ok(p.s + o)) {
            p.s += o;
            done = true;
            if (o) log.push(p.n + ' ' + o);
            break;
          }
        done ? keepP.push(p) : log.push('bỏ ' + (p.m || p.n));
      }
      RT.places = keepP;
      for (const p of keepP) {
        RT.block[p.side].push([p.s - p.w / 2 - 0.2, p.s + p.w / 2 + 0.2]);
        rects.push(rect(TN.kit.frame(p.s, p.side, 15.4), p.w, DEEP[p.t] || CTH.D9[p.t] || 17));
      }
    }
    for (const c of [c8, c9, c10]) for (const k of [1, -1]) c.RT.block[k].sort((a, b) => a[0] - b[0]);
    RM.log = log;
    use(c8);
    // Công trình nằm trong phố, đặt theo ảnh: [loại, x, y tâm mặt trước, x, y điểm mặt trước nhìn tới, bề ngang, sâu, chữ trên bảng, tên trên bản đồ]
    special = [
      ['hospital2', 1752, 1172, 1726, 1200, 42, 30, 'BỆNH VIỆN ĐA KHOA THỐT NỐT', 'Bệnh viện Thốt Nốt'],
      ['hall2', 1212, 628, 1190, 602, 40, 26, 'TTTM THỐT NỐT', 'Chợ Thốt Nốt'],
      ['mart2', 1398, 868, 1380, 884, 44, 40, 'CO.OPMART', 'Co.opmart'],
      ['bigschool', 1050, 466, 1030, 492, 42, 34, 'TRƯỜNG THCS THỐT NỐT', 'THCS Thốt Nốt'],
      ['church', 1012, 470, 998, 488, 17, 34, '', 'Nhà thờ Thốt Nốt'],
      ['post', 905, 368, 890, 378, 20, 13, 'BƯU ĐIỆN THỐT NỐT', 'Bưu điện'],
      ['bigschool', 1074, 652, 1096, 662, 38, 34, 'TRƯỜNG TIỂU HỌC THỐT NỐT 1', 'TH Thốt Nốt 1'],
      ['pagoda2', 712, 376, 704, 362, 26, 18, 'CHÙA PHỔ QUANG', 'Chùa Phổ Quang'],
      ['pagoda2', 793, 1020, 806, 1014, 26, 20, 'TỊNH XÁ NGỌC QUANG', 'Tịnh xá Ngọc Quang'],
      ['flats', 566, 300, 576, 312, 44, 15, 'CHUNG CƯ HUỲNH CHÂU', 'Chung cư Huỳnh Châu'],
      ...CTH.CITY.map(([t, k, w, d, n, m]) => {
        const [a, b] = CT.pts[k];
        return [t, a, 0, b, 0, w, d, n, m];
      }),
    ].map(([t, x, y, x1, y1, w, d, n, m]) => {
      const G2 = Array.isArray(x),
        p = G2 ? { x: x[0], z: x[1] } : NET.px(x, y),
        q = G2 ? { x: x1[0], z: x1[1] } : NET.px(x1, y1);
      let f = TN.kit.frameAt(p.x, GY, p.z, Math.atan2(q.x - p.x, q.z - p.z));
      const bad = f =>
        cover(rect(f, w, d), 4).filter(
          ([x, z]) =>
            near(x, z, 16).some(q => (q.li < NM ? q.m < 15 : q.e < q.l.hw + (q.l.neu ? 5 : 1.2))) || (G2 && waterAt(x, z) < 2),
        ).length;
      if (bad(f)) {
        let b = null;
        const e = G2 ? 44 : 24;
        for (let a = -e; a <= e; a += 4)
          for (let c = -e; c <= e; c += 4) {
            const v = f.v(a, 0, c),
              g = TN.kit.frameAt(v[0], GY, v[2], f.ry),
              k = bad(g) * 100 + Math.hypot(a, c);
            if (!b || k < b.k) b = { k, g };
          }
        f = b.g;
        if (b.k >= 100) log.push('chật: ' + m);
      }
      rects.push(rect(f, w, d));
      return { t, f, w, d, n, m, x: f.x, z: f.z };
    });
    M.places(rect, rects, special, cover, log);
  }
  const LM2 = {
    hospital2(X, f, w, n) {
      const K = TN.kit,
        { B, G } = X,
        H = K.campus(X, f, w, 15, 4, 30, '#fbf6e2', null, 0);
      K.campus(X, f, 13, 30, 3, 30, '#f3f0e6', '#9c4a35', -1);
      K.label(G, f, 0, H + 1.2, 0.3, w * 0.8, 2, n, '#0f5e8c');
      K.bx(B, f, w * 0.82, 2.3, 0.4, '#e9ecec', 0, H + 1.2, -0.1);
      K.bx(B, f, 14, 0.4, 6, '#e9ecec', 0, 3.7, 3);
      for (const x of [-6, 6]) K.bx(B, f, 0.45, 3.6, 0.45, '#e9ecec', x, 1.8, 5.4);
      K.label(G, f, 0, 4.2, 6.1, 7, 0.8, 'CẤP CỨU', '#c8271c');
      const p = f.v(w * 0.36, H - 2, 0.3);
      B.box(0.9, 2.6, 0.3, '#17803d', p[0], p[1], p[2], f.ry).box(2.6, 0.9, 0.3, '#17803d', p[0], p[1], p[2], f.ry);
    },
    hall2(X, f, w, n) {
      const K = TN.kit,
        { B, G, L } = X,
        H = K.campus(X, f, w, 26, 2, 30, '#fff0c4', null, 0);
      K.gable(X.F, f, -w / 2, w / 2, -26, 0, H, 3.6, '#a4452f', 1.2, true);
      K.label(G, f, 0, H + 1.7, 1.5, w * 0.7, 2.3, n, '#8f1f1b', '#ffe27a');
      K.bx(B, f, w * 0.72, 2.7, 0.4, '#e9e2cf', 0, H + 1.7, 1.2);
      L.box(w - 6, 0.1, 0.5, '#fff3d6', ...f.v(0, 3.4, 0.8), f.ry);
    },
    mart2(X, f, w, n) {
      const K = TN.kit,
        { B, F, G, L } = X,
        h = w / 2;
      K.shell(F, f, -h, h, -40, 0, -0.4, 10.4, '#eef1f2', '#a7a096', false);
      K.wall(F, f, -h, h, 0, 4.8, 0, '#ffffff', 31, 0, 1, 6);
      K.wall(F, f, -h, h, 4.8, 10.4, 0, '#dfe5e8', 30, 1, 2, 5);
      K.bx(B, f, w - 6, 2.4, 0.7, '#1c5c46', 0, 9, 0.3);
      K.label(G, f, 0, 9, 0.7, w * 0.6, 2.1, n, '#1c5c46');
      L.box(w * 0.6, 0.1, 0.6, '#fff7e6', ...f.v(0, 4.7, 0.6), f.ry);
      for (let i = 0; i < 14; i++) K.moto(B, f, -h + 3 + i * 1.1, 4, 0, ['#22272b', '#8f1f1b', '#1f3f6e', '#a4a9ad'][i % 4]);
    },
  };
  // Không dựng nhà, trồng cây lên mặt đường nội ô
  const keep = (x, z, m) => near(x, z, 13).some(q => q.li >= NM && q.e < q.l.hw + (q.l.own ? 0.4 : m));
  const lotBad = (f, w, d) => {
    const r = rect(f, w, d);
    return cover(r, 4).some(
      ([x, z]) =>
        near(x, z, 13).some(q => q.li >= NM && !q.l.own && q.e < q.l.hw + 0.7) ||
        rects.some(
          o =>
            inRect(o, x, z, -0.3) && !(Math.abs(o.x - r.x) < 0.1 && Math.abs(o.z - r.z) < 0.1) && special.some(s => s.x === o.x),
        ),
    );
  };
  let LOT = []; // LOT[đường] = [{i, f: [x, z, ry], w, d, k}]
  const used = new Set(),
    ukey = (x, z) => Math.floor(x / 2.4) * 65536 + Math.floor(z / 2.4);
  const freeAt = (li, x, z) => {
    for (const q of near(x, z, 34)) {
      if (q.li === 1) {
        if (q.e < 25.5) return false;
      } else if (q.li < NM) {
        if (q.m < 33.6) return false;
      } else if (q.e < q.l.hw + (q.li === li ? 0.8 : 1.1)) return false;
    }
    return (
      !discNear(x, z).some(o => Math.hypot(o.x - x, o.z - z) < o.r + 0.35) &&
      !rects.some(o => inRect(o, x, z, 0.6)) &&
      waterAt(x, z) > 3
    );
  };
  // vỉa hè lát gạch ở chỗ nhà dày, còn lại là lề đất
  const walkAt = (l, i, side) => (l.kind === 't' ? l.hw >= 3 : l.kind === 'B' && denOf(l, i, side) > 0.62);
  function lotLine(li, S0, S1, r) {
    const l = lines[li],
      T = { t: l.hw >= 3 ? 0.97 : 0.9, n: 0.12, q: 0.95, Q: 0.95, B: 0.97, x: 0, f: 0, h: 0, b: 0 }[l.kind] || 0;
    if (!T) return;
    for (const side of l.kind === 'Q' ? [1] : [-1, 1]) {
      let s = S0;
      while (s < S1) {
        const town = l.kind === 'B' ? walkAt(l, Math.floor(s / l.ds), side) : l.hw >= 3 && l.kind !== 'n',
          F = l.hw + (l.kind === 'B' ? (town ? 4 : 5.4) : l.hw >= 3 ? 3 : 1.15),
          w = 4.2 + r() * (l.hw >= 3 ? 1.6 : 2.6),
          m = s + w / 2;
        if (r() > T * (l.den ? Math.min(1, denOf(l, Math.floor(m / l.ds), side) * 1.1 + 0.03) : 1)) {
          s += w * (l.kind === 'n' ? 1.6 : 1);
          continue;
        }
        const u = Math.min(l.n - 2, Math.floor(m / l.ds)),
          t = m / l.ds - u,
          h = l.h[u],
          x = l.x[u] + (l.x[u + 1] - l.x[u]) * t - Math.cos(h) * side * F,
          z = l.z[u] + (l.z[u + 1] - l.z[u]) * t + Math.sin(h) * side * F,
          ry = h + (side * Math.PI) / 2;
        let ok = 0;
        if (l.y[u] - GY > 0.5) {
          s += 4;
          continue;
        }
        for (const d of [14.5, 11, 8]) {
          const R0 = { x, z, c: Math.cos(ry), s: Math.sin(ry), w: w - 0.5, d };
          const P = cover(R0, 2.3);
          if (P.every(([a, b]) => !used.has(ukey(a, b))) && cover(R0, 4).every(([a, b]) => freeAt(li, a, b))) {
            for (const [a, b] of P) used.add(ukey(a, b));
            ok = d;
            break;
          }
        }
        if (ok) {
          LOT[li].push({
            i: u,
            x,
            z,
            ry,
            w,
            d: ok,
            sd: side,
            k:
              l.kind === 'B'
                ? town
                  ? l.sg && z > 52500
                    ? 'city'
                    : 'town'
                  : 'ribbon'
                : l.hw >= 3 && l.kind !== 'n'
                  ? 'town'
                  : 'alley',
          });
          s += w + 0.05;
        } else s += 1.6;
      }
    }
  }
  function lots() {
    used.clear();
    const r = rng(921),
      order = lines
        .map((_, i) => i)
        .filter(i => i >= NM && !lines[i].own && !lines[i].neu)
        .sort((a, b) => lines[b].hw - lines[a].hw);
    LOT = lines.map(() => []);
    for (const li of order) lotLine(li, 3, lines[li].len - 3, r);
  }
  // đường mới dài nên chia lô lúc dựng tới mảnh đó, chia rồi thì nhớ lại
  const doneLot = new Set(),
    lazyLots = (li, a, e) => {
      const l = lines[li],
        k = li + ':' + a;
      if (!l.neu || doneLot.has(k)) return;
      doneLot.add(k);
      lotLine(li, Math.max(3, a * l.ds), Math.min(l.len - 3, e * l.ds - 2.4), rng(li * 131 + a));
    };
  // ---------- Mảnh cảnh ----------
  let SEG = [];
  function segs() {
    SEG = [];
    for (const [c, t] of [
      [c8, 8],
      [c9, 9],
      [c10, 10],
    ])
      for (let k = 0; k <= Math.floor((c.R.N - 2) / 50); k++) {
        const i = Math.min(c.R.N - 1, k * 50 + 25);
        SEG.push({
          id: t + ':' + k,
          x: c.R.x[i],
          z: c.R.z[i],
          r: t === 9 ? 560 : 620,
          make: () => within(c, () => TN.segment(k)),
        });
      }
    lines.forEach((l, li) => {
      if (li < NM || l.own) return;
      if (l.kind === 'C') {
        for (let a = 0; a < l.n - 1; a += 30) {
          const e = Math.min(l.n - 1, a + 30),
            m = (a + e) >> 1;
          SEG.push({
            id: 'n' + li + ':' + a,
            x: l.x[m],
            z: l.z[m],
            r: 720,
            make: () => within(c8, () => one(X => M.cseg(X, li, a, e))),
          });
        }
        return;
      }
      for (let a = 0; a < l.n - 1; a += 50) {
        const e = Math.min(l.n - 1, a + 50),
          m = (a + e) >> 1;
        SEG.push({
          id: 'n' + li + ':' + a,
          x: l.x[m],
          z: l.z[m],
          r: /[bB]/.test(l.kind) ? 620 : 430,
          make: () => within(c8, () => netSeg(li, a, e)),
        });
      }
    });
    special.forEach((q, i) =>
      SEG.push({
        id: 's' + i,
        x: q.x,
        z: q.z,
        r: 520,
        make: () =>
          within(c8, () =>
            one(X => {
              (LM2[q.t] || TN.kit.LM[q.t])(X, q.f, q.w, q.n);
              if (q.fr) M.square(X, q);
            }),
          ),
      }),
    );
    extras();
    fills();
    M.scenes((id, x, z, r, f) => SEG.push({ id, x, z, r, make: () => within(c8, () => one(f)) }));
    CRK.forEach((c, ci) => {
      for (let a = 0; a < c.p.length - 1; a += 12) {
        const e = Math.min(c.p.length - 1, a + 12),
          m = c.p[(a + e) >> 1];
        SEG.push({
          id: 'c' + ci + ':' + a,
          x: m.x,
          z: m.z,
          r: 520 + m.w,
          make: () => within(c8, () => one(X => bank(X, c.p.slice(a, e + 1), c.ke))),
        });
      }
    });
    const S = [];
    for (let i = 0; i < SHO.length - 1; i++) {
      const a = SHO[i],
        b = SHO[i + 1],
        n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.z - a.z) / 15));
      for (let k = 0; k < n; k++) S.push({ x: a.x + ((b.x - a.x) * k) / n, z: a.z + ((b.z - a.z) * k) / n });
    }
    for (let a = 0; a < S.length - 1; a += 10) {
      const P = S.slice(a, a + 11),
        m = P[P.length >> 1];
      SEG.push({ id: 'h' + a, x: m.x, z: m.z, r: 640, make: () => within(c8, () => one(X => shoreBank(X, P))) });
    }
    const f = lines.find(l => l.name === 'Nguyễn Thái Học');
    if (f) {
      const i = f.n - 1;
      SEG.push({ id: 'pha', x: f.x[i], z: f.z[i], r: 620, make: () => within(c8, () => one(X => ferry(X, f))) });
    }
  }
  // Nhà phía trong, không giáp đường: rải theo mật độ đọc từ ảnh để phố xá, xóm làng dày thưa như thật
  let HS = [];
  function fills() {
    HS = [];
    lines.forEach((l, li) => {
      if (li === 1 || l.own) return;
      for (let i = 0; i < l.n; i += 30) HS.push(l.x[i], l.z[i], l.h[i], li, i);
    });
    const S = new Map();
    for (const [j, a] of LAND)
      for (let k = 0; k < a.length; k += 2)
        for (let u = 0; u < a[k + 1].length; u++)
          if (/[2-5k]/.test(a[k + 1][u])) {
            const x = (a[k] + u + 0.5) * 50,
              z = (j + 0.5) * 50;
            if (z > -60 && x > -25000) continue;
            S.set(Math.floor(x / 120) * 65536 + Math.floor(z / 120), [Math.floor(x / 120), Math.floor(z / 120)]);
          }
    for (const [a, b] of S.values())
      SEG.push({
        id: 'f' + a + ',' + b,
        x: (a + 0.5) * 120,
        z: (b + 0.5) * 120,
        r: 400,
        make: () => within(c8, () => one(X => fill(X, a, b))),
      });
  }
  function fill(X, ca, cb) {
    const K = TN.kit,
      { F, B } = X,
      r = rng(ca * 7919 + cb * 104729 + 17),
      cx = (ca + 0.5) * 120,
      cz = (cb + 0.5) * 120;
    let b = 1e12,
      hd = 0,
      bl = 0,
      bi = 0;
    for (let k = 0; k < HS.length; k += 5) {
      const q = (HS[k] - cx) ** 2 + (HS[k + 1] - cz) ** 2;
      if (q < b) {
        b = q;
        hd = HS[k + 2];
        bl = HS[k + 3];
        bi = HS[k + 4];
      }
    }
    const l0 = lines[bl],
      side = (cx - l0.x[bi]) * -Math.cos(l0.h[bi]) + (cz - l0.z[bi]) * Math.sin(l0.h[bi]),
      kcn =
        l0.name === 'Đường KCN Trà Nóc' ||
        (bl === 2 && side < 0 && bi * DS > 24950 && bi * DS < 26900) ||
        (l0.sg && landAt(cx, cz) === 'k'),
      big = l0.sg && cz > M.HCM + 2500,
      core = big && Math.hypot(cx - M.BT[0], cz - M.BT[1]) < 1700,
      st = kcn ? 40 : 14.6,
      sh = Math.sin(hd),
      ch = Math.cos(hd),
      n = Math.floor(120 / st);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const u = (i + 0.5) * st - 60 + (r() - 0.5) * 3,
          v = (j + 0.5) * st - 60 + (r() - 0.5) * 3,
          x = cx + u,
          z = cz + v,
          k = landAt(x, z),
          go = r(),
          w = kcn ? 30 + r() * 6 : 6 + r() * 5,
          dep = kcn ? 32 + r() * 4 : 9 + r() * 4.5,
          tn = Math.floor(r() * K.TINTS.length),
          tr = Math.floor(r() * 6),
          fl0 = r();
        if (go > ({ 5: 0.94, 4: 0.62, 3: 0.34, 2: 0.15, k: 0.8 }[k] || 0)) continue;
        const m = kcn ? 26 : 9,
          Q = near(x, z, 40 + m),
          clash = q => (q.li < NM ? q.m < 38 + m : q.e < q.l.hw + m + (q.l.own ? 17 : q.l.neu || q.l.kind !== 'x' ? 18.5 : 4));
        if (
          Q.some(clash) ||
          waterAt(x, z) < (z < -19000 && x < -25400 ? 78 : m + 4) ||
          rects.some(o => inRect(o, x, z, m + 2)) ||
          special.some(s => s.t === 'terminal' && Math.hypot(s.x - x, s.z - z) < 210)
        )
          continue;
        const near1 = Q.sort((a, b) => a.e - b.e)[0],
          h = (near1 ? near1.l.h[near1.i] : hd) + (Math.floor(r() * 4) * Math.PI) / 2,
          f = K.frameAt(x + (Math.sin(h) * dep) / 2, GY - 0.3, z + (Math.cos(h) * dep) / 2, h);
        if (kcn) {
          const H = 8 + r() * 4,
            c = ['#3f78a0', '#8a9aa3', '#4f8f78', '#5b86b0'][tr % 4];
          K.shell(F, f, -w / 2, w / 2, -dep, 0, -0.3, H, '#e3e8ea', null, true, 37);
          K.gable(F, f, -w / 2, w / 2, -dep, 0, H, 2.6, c, 0.3);
          continue;
        }
        const fl = core
            ? fl0 < 0.3
              ? 3
              : fl0 < 0.55
                ? 4
                : fl0 < 0.75
                  ? 5
                  : fl0 < 0.9
                    ? 6
                    : 8 + Math.floor(go * 12)
            : big && k === '5'
              ? fl0 < 0.16
                ? 1
                : fl0 < 0.42
                  ? 2
                  : fl0 < 0.7
                    ? 3
                    : fl0 < 0.88
                      ? 4
                      : fl0 < 0.985
                        ? 5
                        : 8 + Math.floor(go * 9)
              : k === '5'
                ? fl0 < 0.4
                  ? 1
                  : fl0 < 0.72
                    ? 2
                    : fl0 < 0.92
                      ? 3
                      : 4
                : fl0 < 0.74
                  ? 1
                  : 2,
          H = fl === 1 ? 3.4 : fl * 3.35,
          t = K.TINTS[tn],
          flat = fl > 1 && r() < 0.45;
        K.shell(F, f, -w / 2, w / 2, -dep, 0, -0.3, H, t, flat ? '#c9c4b8' : null, false);
        K.wall(F, f, -w / 2, w / 2, 0, fl > 4 ? 13.4 : H, 0, t, fl === 1 ? 28 : 24 + (tn % 4), 0, Math.min(4, fl));
        for (let q = 4; q < fl; q += 3)
          K.wall(F, f, -w / 2, w / 2, q * 3.35, Math.min(fl, q + 3) * 3.35, 0, t, 24 + (tn % 4), 1, 1 + Math.min(3, fl - q));
        if (!flat) K.gable(F, f, -w / 2, w / 2, -dep, 0, H, 1.35, K.TIN[tr], 0.3);
        else if (tr < 3) {
          const p = f.v(w * 0.2, H + 1.2, -dep * 0.7);
          B.add(TREES.trunk, '#cfd6da', M4(p[0], p[1], p[2], 0, 3.4, 1.6, 3.4));
        }
      }
  }
  // Vật riêng: vòng xoay, sân bay, công viên bến Ninh Kiều, cầu đi bộ
  function extras() {
    const push = (id, x, z, r, f) => SEG.push({ id, x, z, r, make: () => within(c8, () => one(f)) }),
      K = TN.kit,
      P = CT.pts,
      ring = (Q, x, z, r0, r1, y, c, n = 28) => {
        for (let k = 0; k < n; k++) {
          const p = (r, u) => [x + Math.cos((u / n) * 6.2832) * r, y, z + Math.sin((u / n) * 6.2832) * r];
          Q.quad(p(r1, k), p(r1, k + 1), p(r0, k + 1), p(r0, k), c, [0, 0, 0.5, 0.5]);
        }
      };
    for (const o of ISL)
      push('v' + o.k, o.x, o.z, 540, X => {
        const { B, D, L } = X,
          y = GY + 0.2,
          r = rng(3);
        ring(D, o.x, o.z, 0, o.r - 0.3, y + 0.32, '#7f9a4a');
        ring(B, o.x, o.z, o.r - 0.3, o.r, y + 0.34, '#e9e6da');
        for (let k = 0; k < 28; k++) {
          const p = (u, h) => [o.x + Math.cos((u / 28) * 6.2832) * o.r, y + h, o.z + Math.sin((u / 28) * 6.2832) * o.r];
          B.quad(p(k, -0.2), p(k, 0.34), p(k + 1, 0.34), p(k + 1, -0.2), k % 2 ? '#e9e6da' : '#c8453a');
        }
        for (let k = 0; k < 16; k++)
          B.box(
            1.3,
            0.5,
            0.9,
            k % 2 ? '#c2607c' : '#e2b84a',
            o.x + Math.cos(k * 0.3927) * (o.r - 1.4),
            y + 0.5,
            o.z + Math.sin(k * 0.3927) * (o.r - 1.4),
            -k * 0.3927,
          );
        B.box(3.4, 0.8, 3.4, '#d8d2c2', o.x, y + 0.7, o.z)
          .box(1.5, 7, 1.5, '#e9e2cf', o.x, y + 4.4, o.z)
          .box(2.3, 0.5, 2.3, '#c9b78e', o.x, y + 8, o.z);
        for (let k = 0; k < 6; k++)
          B.add(
            TREES.cone,
            '#f0c96a',
            M4(o.x + Math.cos(k * 1.047) * 0.7, y + 8.7, o.z + Math.sin(k * 1.047) * 0.7, 0, 0.5, 1.6, 0.5),
          );
        L.box(1, 0.5, 1, '#fff0cc', o.x, y + 8.5, o.z);
        for (let k = 0; k < 6; k++)
          K.plantRaw(
            B,
            'areca',
            o.x + Math.cos(k * 1.047 + 0.5) * o.r * 0.62,
            y + 0.2,
            o.z + Math.sin(k * 1.047 + 0.5) * o.r * 0.62,
            r,
          );
      });
    {
      const [a, b] = P.rw,
        L0 = Math.hypot(b[0] - a[0], b[1] - a[1]),
        ux = (b[0] - a[0]) / L0,
        uz = (b[1] - a[1]) / L0;
      for (let s = 0; s < L0; s += 160)
        push('rw' + s, a[0] + ux * (s + 80), a[1] + uz * (s + 80), 640, X => {
          const p = (u, o, y) => [a[0] + ux * u - uz * o, GY + y, a[1] + uz * u + ux * o],
            q = (Q, u0, u1, o0, o1, y, c, m) =>
              Q.quad(p(u0, o0, y), p(u0, o1, y), p(u1, o1, y), p(u1, o0, y), c, m && [o0 / m, u0 / m, o1 / m, u1 / m]),
            e = Math.min(L0, s + 160);
          q(X.D, s, e, -34, 34, -0.02, '#8aa552', 14);
          q(X.V, s, e, -22.5, 22.5, 0.06, '#6d6f72', 9);
          for (let u = s; u < e; u += 40) q(X.B, u, Math.min(e, u + 22), -0.45, 0.45, 0.1, '#f0efe9');
          for (const o of [-21.5, 21]) q(X.B, s, e, o, o + 0.5, 0.1, '#f0efe9');
        });
    }
    {
      const [a, , , d] = P.plane,
        f = K.frameAt(a[0], GY + 0.05, a[1], Math.atan2(d[0] - a[0], d[1] - a[1]));
      push('mb', a[0], a[1], 700, X => {
        K.yard(X.B, f, 190, -60, 60, '#b1aea4');
        for (const x of [-52, 6]) K.LM.plane(X, K.frameAt(...f.v(x, 0.1, 0), f.ry + 0.2));
      });
    }
    const hb = lines.find(l => l.name === 'Hai Bà Trưng' && l.neu);
    if (hb) {
      const i = Math.round(hb.n * 0.46),
        w = hb.wd[i],
        g = o =>
          K.frameAt(hb.x[i] + Math.cos(hb.h[i]) * o, GY + 0.13, hb.z[i] - Math.sin(hb.h[i]) * o, hb.h[i] + Math.PI / 2 + Math.PI);
      push('nk', hb.x[i], hb.z[i], 560, X => {
        // cổng chữ và đài hoa ở công viên bến Ninh Kiều
        const f = g(hb.hw + 9),
          { B, G, L } = X,
          F2 = K.frameAt(f.x, f.y, f.z, hb.h[i] - Math.PI / 2 + Math.PI * 0 + Math.PI);
        void F2;
        for (const x of [-8.6, 8.6]) K.bx(B, f, 0.7, 4.6, 0.7, '#c9b78e', x, 2.3, 0);
        K.bx(B, f, 18, 2.2, 0.5, '#8f1f1b', 0, 4.7, 0);
        for (const [z, a] of [
          [0.28, 0],
          [-0.28, Math.PI],
        ])
          K.label(G, K.frameAt(...f.v(0, 0, z), f.ry + a), 0, 4.7, 0, 16.4, 1.8, 'BẾN NINH KIỀU', '#8f1f1b', '#ffe27a');
        const q = g(Math.min(w - 8, hb.hw + 26));
        for (let k = 0; k < 3; k++)
          K.bx(B, q, 9 - k * 2.4, 0.45, 9 - k * 2.4, k % 2 ? '#e9e2cf' : '#d8d2c2', 0, 0.22 + k * 0.45, 0);
        K.bx(B, q, 2.4, 4.6, 2.4, '#b9a98a', 0, 3.4, 0);
        const c = q.v(0, 5.6, 0);
        for (let k = 0; k < 8; k++)
          B.add(
            TREES.cone,
            k % 2 ? '#e88fb2' : '#f7c6d8',
            M4(c[0] + Math.cos(k * 0.785) * 1.1, c[1] + 0.6, c[2] + Math.sin(k * 0.785) * 1.1, 0, 0.75, 2.2, 0.75),
          );
        L.box(1.4, 0.7, 1.4, '#fff0cc', c[0], c[1] + 0.5, c[2]);
        for (let k = 0; k < 14; k++) {
          const p = f.v(-40 + k * 6, 0.5, -10 - (k % 3) * 7);
          if (k % 2) B.box(1.9, 0.1, 0.5, '#a9743f', ...p, f.ry);
          else person(B, p[0], p[1] - 0.5, p[2], k, CLOTHES[k % 7]);
        }
      });
    }
    {
      const [a, m, b] = P.bridgew,
        at = t => {
          const u = 1 - t;
          return [a[0] * u * u + 2 * m[0] * u * t + b[0] * t * t, a[1] * u * u + 2 * m[1] * u * t + b[1] * t * t];
        };
      push('lt', m[0], m[1], 620, X => {
        const { B, L } = X,
          N = 26,
          H = t => GY + 1.2 + 4.6 * Math.sin(Math.PI * t);
        for (let i = 0; i < N; i++) {
          const t0 = i / N,
            t1 = (i + 1) / N,
            p = at(t0),
            q = at(t1),
            dx = q[0] - p[0],
            dz = q[1] - p[1],
            l = Math.hypot(dx, dz),
            nx = (-dz / l) * 3.6,
            nz = (dx / l) * 3.6,
            A = [p[0] + nx, H(t0), p[1] + nz],
            C = [q[0] + nx, H(t1), q[1] + nz],
            E = [q[0] - nx, H(t1), q[1] - nz],
            G2 = [p[0] - nx, H(t0), p[1] - nz],
            dn = v => [v[0], v[1] - 0.6, v[2]],
            up = v => [v[0], v[1] + 1.1, v[2]];
          B.quad(A, C, E, G2, '#c9b9a0');
          B.quad(G2, E, C, A, '#c9b9a0');
          for (const [u, v] of [
            [A, C],
            [E, G2],
          ]) {
            B.quad(dn(u), dn(v), v, u, '#e9e6da');
            B.quad(u, v, dn(v), dn(u), '#e9e6da');
            B.quad(up(u), up(v), [v[0], v[1] + 0.95, v[2]], [u[0], u[1] + 0.95, u[2]], '#d9dee0');
            B.quad([u[0], u[1] + 0.95, u[2]], [v[0], v[1] + 0.95, v[2]], up(v), up(u), '#d9dee0');
            L.box(0.35, 0.16, 0.35, ['#ff9ec4', '#9ad8ff', '#ffe08a'][i % 3], u[0], u[1] + 1.15, u[2]);
          }
          if (i % 5 === 2) B.box(1.1, H(t0) + 3, 1.1, '#c9c4b6', p[0], (H(t0) - 3) / 2 - 0.3, p[1]);
        }
        for (const t of [0.3, 0.7]) {
          const p = at(t),
            y = H(t);
          B.box(0.5, 6, 0.5, '#e9e6da', p[0] + 4, y + 2.4, p[1]);
          for (let k = 0; k < 9; k++)
            B.add(
              TREES.cone,
              k % 2 ? '#f0a8c4' : '#e88fb2',
              M4(p[0] + 4 + Math.cos(k * 0.698) * 1.2, y + 6.2, p[1] + Math.sin(k * 0.698) * 1.2, 0, 0.8, 2.6, 0.8),
            );
          L.box(1.2, 0.8, 1.2, '#ffd0e4', p[0] + 4, y + 6, p[1]);
        }
      });
    }
  }
  // Mặt đường nội ô: nhựa cho đường lớn, bê tông đổ ô cho đường nhỏ. Màu đỉnh nhân lên trên
  function mats() {
    while (LIGHT_MAT.length < 16) {
      const M = () => new THREE.MeshBasicMaterial({ toneMapped: false });
      LIGHT_MAT.push({ r: M(), y: M(), g: M() });
    }
    if (MAT.asp) return;
    const crack = (c, w, h, r, n, col) => {
        c.strokeStyle = col;
        c.lineWidth = 1.6;
        for (let i = 0; i < n; i++) {
          let x = r() * w,
            y = r() * h;
          c.beginPath();
          c.moveTo(x, y);
          for (let k = 0; k < 8; k++) c.lineTo((x += r() * 34 - 17), (y += r() * 34 - 8));
          c.stroke();
        }
      },
      blot = (c, w, h, r, n, dark, light, a) => {
        for (let i = 0; i < n; i++) {
          const x = r() * w,
            y = r() * h,
            q = 26 + r() * 80,
            g = c.createRadialGradient(x, y, 0, x, y, q),
            k = a * (0.4 + r() * 0.6);
          g.addColorStop(0, `rgba(${r() < 0.55 ? dark : light},${k})`);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = g;
          c.fillRect(x - q, y - q, q * 2, q * 2);
        }
      };
    MAT.asp = new THREE.MeshLambertMaterial({
      vertexColors: true,
      map: canvasTex(
        512,
        512,
        (c, w, h) => {
          grain(c, w, h, '#d2d2d0', 0.1, 34000);
          const r = rng(61);
          blot(c, w, h, r, 22, '60,60,62', '226,220,206', 0.22);
          crack(c, w, h, r, 5, 'rgba(50,50,52,.32)');
        },
        true,
      ),
    });
    MAT.asp = DH.road(MAT.asp, 'asp');
    MAT.con = new THREE.MeshLambertMaterial({
      vertexColors: true,
      map: canvasTex(
        512,
        512,
        (c, w, h) => {
          grain(c, w, h, '#dedacf', 0.08, 22000);
          const r = rng(62);
          for (let i = 0; i < 2; i++) {
            c.fillStyle = `rgba(${i ? '90,84,70' : '255,252,240'},.09)`;
            c.fillRect(0, (i * h) / 2, w, h / 2);
          }
          blot(c, w, h, r, 26, '84,78,62', '244,240,228', 0.26);
          crack(c, w, h, r, 4, 'rgba(84,76,60,.4)');
          c.fillStyle = 'rgba(80,74,60,.5)';
          for (const y of [0, h / 2]) c.fillRect(0, y, w, 3);
        },
        true,
      ),
    });
    MAT.con = DH.road(MAT.con, 'con');
  }
  function one(fn) {
    // dựng một mảnh rồi gộp theo vật liệu
    const kit = TN.kit,
      { T, S, D } = kit.begin(),
      G = new THREE.Group(),
      X = { G, T, S, D, B: new Batch(), F: new Batch(), L: new Batch(), W: new Batch(), V: new Batch(), K: new Batch() };
    fn(X);
    const add = (b, m, sh) => {
      if (!b.p.length) return;
      const q = new THREE.Mesh(b.geo(), m);
      q.castShadow = q.receiveShadow = sh;
      G.add(q);
    };
    add(X.V, MAT.asp, true);
    add(X.K, MAT.con, true);
    add(S, MAT.pave, true);
    add(D, MAT.dirt, true);
    add(T, MAT.leaf, true);
    add(X.B, MAT.solid, true);
    add(X.F, MAT.house, true);
    add(X.L, MAT.lamp, false);
    add(X.W, MAT.glow, false);
    kit.end();
    G.userData.gates = [];
    return G;
  }
  const DUST = {
    B: '#77787b',
    b: '#7b7c7e',
    t3: '#7f7f80',
    t2: '#9a9790',
    t1: '#c3bdb0',
    n: '#87878a',
    f: '#c2ae8a',
    h: '#94958f',
    q: '#9d9a93',
  };
  const hw3 = l => l.hw >= 3 || /[bBnhqQ]/.test(l.kind);
  function netSeg(li, a, e) {
    const l = lines[li],
      K = TN.kit;
    lazyLots(li, a, e);
    return one(X => {
      const { B, D, S, L, W, G } = X,
        RD = l.kind === 'f' ? D : hw3(l) ? X.V : X.K,
        r = rng(li * 97 + a),
        hw = l.hw,
        big = hw >= 3 && l.kind !== 'b',
        main =
          l.kind === 'b' || l.kind === 'R' || l.kind === 'r'
            ? DUST.b
            : l.kind === 'n'
              ? DUST.n
              : l.kind === 'f'
                ? DUST.f
                : l.kind === 'h'
                  ? DUST.h
                  : /q/i.test(l.kind)
                    ? DUST.q
                    : hw >= 3
                      ? DUST.t3
                      : hw >= 2.4
                        ? DUST.t2
                        : DUST.t1;
      const P = (i, d, y) => [l.x[i] - Math.cos(l.h[i]) * d, l.y[i] + y, l.z[i] + Math.sin(l.h[i]) * d],
        strip = (Q, i, d0, d1, y0, y1, c, m = 0) => {
          const j = i + 1,
            A = P(i, d0, y0),
            b = P(i, d1, y1),
            C = P(j, d1, y1),
            E = P(j, d0, y0),
            up = d1 > d0,
            s0 = i * l.ds,
            s1 = j * l.ds,
            t = m ? [s0 / m, d0 / m, s1 / m, d1 / m] : null;
          up ? Q.quad(b, C, E, A, c, t && [t[0], t[3], t[2], t[1]]) : Q.quad(A, E, C, b, c, t);
        };
      let ci = a;
      const cut = (x, z, m) =>
          near(x, z, 17, li).some(
            q =>
              Math.abs(q.l.y[q.i] - l.y[clamp(ci, 0, l.n - 1)]) < 1.6 &&
              (q.li === 1 ? q.e < 5 : q.li < NM ? q.m < 10 : q.e < q.l.hw + m),
          ) || discNear(x, z).some(o => Math.hypot(o.x - x, o.z - z) < o.r - 0.2),
        node = i => l.nd.some(q => Math.abs(q[0] - i) * l.ds < 8),
        hid = i => near(l.x[i], l.z[i], 9, li).some(q => (q.li === 1 ? q.e < 2.2 : q.li < NM && q.m < 7.6 - hw * 0.5));
      for (let i = a; i < e; i++) {
        ci = i;
        if (hid(i) && hid(i + 1)) continue;
        strip(RD, i, -hw, hw, 0, 0, main, RD === X.K ? 8 : 6);
        const nd = node(i),
          wet = l.wet[i] || l.wet[i + 1];
        if (l.kind === 'B') {
          const md = l.med,
            ham = l.key === 33 && i * l.ds < 1700,
            nj = (l.sg && md < 0.62) || ham,
            shut = md && medShut(li, i) && medShut(li, i + 1),
            mid = !cut(l.x[i], l.z[i], 0.5) && !nd,
            Y = 0.014;
          if (md && shut && nj) {
            for (const k of [-1, 1]) {
              const A = P(i, k * 0.28, 0),
                b = P(i + 1, k * 0.28, 0),
                C = P(i + 1, k * 0.1, 0.82),
                E = P(i, k * 0.1, 0.82);
              k > 0 ? B.quad(b, A, E, C, '#d5d2c7') : B.quad(A, b, C, E, '#d5d2c7');
              strip(B, i, k * (md + 0.12) - 0.06, k * (md + 0.12) + 0.06, Y, Y, '#e6c063');
            }
            strip(B, i, -0.1, 0.1, 0.82, 0.82, '#e3e0d6');
            if (i % 12 === 6) {
              const p = P(i, 0, 0.9);
              B.box(0.16, 0.16, 0.16, i % 24 < 12 ? '#e0a100' : '#c8453a', ...p);
            }
            if (hw > 9 && i % 20 === 9 && !ham && (denOf(l, i, 1) > 0.55 || denOf(l, i, -1) > 0.55 || wet)) {
              const p = P(i, 0, 0);
              B.box(0.18, 9, 0.18, '#8b9194', p[0], p[1] + 4.9, p[2]);
              for (const k of [-1, 1]) {
                const t = P(i, k * 2, 0);
                B.box(2, 0.1, 0.1, '#8b9194', (p[0] + t[0]) / 2, p[1] + 9.3, (p[2] + t[2]) / 2, l.h[i]);
                L.box(1, 0.13, 0.4, '#ffe2b0', t[0], p[1] + 9.25, t[2], l.h[i]);
                W.quad(
                  [t[0] - 8, p[1] + 0.2, t[2] + 8],
                  [t[0] + 8, p[1] + 0.2, t[2] + 8],
                  [t[0] + 8, p[1] + 0.2, t[2] - 8],
                  [t[0] - 8, p[1] + 0.2, t[2] - 8],
                  '#ffffff',
                  [0, 0, 1, 1],
                );
              }
            }
          } else if (md && shut) {
            const m = md - 0.1;
            for (const k of [-1, 1]) {
              const A = P(i, k * m, 0),
                b = P(i + 1, k * m, 0),
                C = P(i + 1, k * m, 0.2),
                E = P(i, k * m, 0.2),
                c = i % 2 ? '#e9e6da' : '#c8453a';
              k > 0 ? B.quad(A, E, C, b, c) : B.quad(A, b, C, E, c);
              strip(B, i, k * (md + 0.3) - 0.06, k * (md + 0.3) + 0.06, Y, Y, '#efeee8');
            }
            strip(wet ? B : D, i, -m, m, 0.2, 0.2, wet ? '#b5b1a6' : '#7f9a4a', wet ? 0 : 9);
            if (!wet) {
              const p = P(i, 0, 0.2);
              if (i % 8 === 0 && md > 0.6)
                K.plantRaw(
                  B,
                  ['areca', 'cassia', 'trumpet', 'palm'][((i / 8) % (md > 1.8 ? 4 : 3)) | 0],
                  p[0],
                  p[1] - 0.05,
                  p[2],
                  r,
                );
              K.hedge(
                (u, y) => {
                  const j = Math.min(l.n - 1, i + 1),
                    t = u / 2;
                  return [l.x[i] + (l.x[j] - l.x[i]) * t, l.y[i] + y, l.z[i] + (l.z[j] - l.z[i]) * t];
                },
                2,
                Math.min(1.7, md * 0.85),
                (i >> 2) % 4,
                l.h[i],
                r,
              );
            }
            if (i % 18 === 9) {
              const p = P(i, 0, 0);
              B.box(0.2, 9, 0.2, '#6b7276', p[0], p[1] + 4.5, p[2]);
              for (const k of [-1, 1]) {
                const t = P(i, k * 2.3, 0);
                B.box(2.3, 0.1, 0.1, '#6b7276', (p[0] + t[0]) / 2, p[1] + 8.9, (p[2] + t[2]) / 2, l.h[i]);
                L.box(1, 0.13, 0.4, '#ffe2b0', t[0], p[1] + 8.85, t[2], l.h[i]);
                W.quad(
                  [t[0] - 8, p[1] + 0.2, t[2] + 8],
                  [t[0] + 8, p[1] + 0.2, t[2] + 8],
                  [t[0] + 8, p[1] + 0.2, t[2] - 8],
                  [t[0] - 8, p[1] + 0.2, t[2] - 8],
                  '#ffffff',
                  [0, 0, 1, 1],
                );
              }
            }
          } else if (mid && !md)
            for (const o of hw > 5 ? [-0.14, 0.14] : [0])
              if (hw > 5 || i % 4 < 2) strip(B, i, o - 0.06, o + 0.06, Y, Y, '#e6c063');
          if (mid && hw > 6.4) {
            const g = md || 0.2,
              w = hw - 0.5 - g,
              nl = w > 8.4 ? 3 : 2;
            for (let q = 1; q < nl; q++)
              if (i % 5 < 2)
                for (const k of [-1, 1]) {
                  const o = k * (g + (w * q) / nl);
                  strip(B, i, o - 0.06, o + 0.06, Y, Y, '#efeee8');
                }
          }
          if (mid) for (const k of [-1, 1]) strip(B, i, k * (hw - 0.4) - 0.05, k * (hw - 0.4) + 0.05, Y, Y, '#efeee8');
        } else if (l.kind === 'R' && !cut(...(q => [q[0], q[2]])(P(i, 0, 0)), -1))
          for (const k of [-1, 1]) strip(B, i, k * (hw - 0.4) - 0.06, k * (hw - 0.4) + 0.06, 0.012, 0.012, '#efeee8');
        else if (hw >= 3.2 && !nd && l.kind !== 'h' && l.kind !== 'R' && i % 4 < 1 + (l.kind === 'b'))
          strip(B, i, -0.06, 0.06, 0.012, 0.012, l.kind === 'b' ? '#efeee8' : '#e6c063');
        if (l.kind === 'b' && !nd)
          for (const k of [-1, 1]) strip(B, i, k * (hw - 0.55) - 0.06, k * (hw - 0.55) + 0.06, 0.012, 0.012, '#efeee8');
        for (const k of [-1, 1]) {
          if (wet && l.sg) {
            const p0 = P(i, k * (hw + 0.6), 0);
            if (!cut(p0[0], p0[2], 0.2)) M.edge(X, l, i, k, hw, P);
            continue;
          }
          if (wet) {
            // lan can cầu
            const q = (d0, d1, y0, y1, c) => (k > 0 ? strip(B, i, d0, d1, y0, y1, c) : strip(B, i, -d1, -d0, y1, y0, c));
            q(hw, hw + 0.3, 0.28, 0.28, '#e6e2d6');
            for (const [d, s] of [
              [hw, 1],
              [hw + 0.3, -1],
            ]) {
              const A = P(i, k * d, -0.5),
                b = P(i + 1, k * d, -0.5),
                u = P(i + 1, k * d, 0.28),
                v = P(i, k * d, 0.28);
              B.quad(A, b, u, v, '#cfcabc');
            }
            for (const y of [0.62, 0.95]) {
              const A = P(i, k * (hw + 0.15), y),
                b = P(i + 1, k * (hw + 0.15), y);
              B.quad(A, b, [b[0], b[1] + 0.07, b[2]], [A[0], A[1] + 0.07, A[2]], '#8fb0c0');
            }
            const p = P(i, k * (hw + 0.15), 0);
            B.box(0.12, 0.8, 0.12, '#dfe3e4', p[0], p[1] + 0.62, p[2]);
            continue;
          }
          const o = P(i, k * (hw + 0.9), 0),
            c1 = !(l.kind === 'Q' && l.neu && k < 0) && cut(o[0], o[2], 0.5);
          if (c1) continue;
          if (l.kind === 'Q' && k < 0 && l.y[i] - GY < 0.4) {
            const e0 = l.wd[i],
              e1 = l.wd[i + 1];
            strip(B, i, -hw - 0.02, -hw, 0.13, 0, '#a5a094');
            {
              const A = P(i, -hw - 0.02, 0.13),
                b = P(i + 1, -hw - 0.02, 0.13),
                C = P(i + 1, -e1, 0.13),
                E = P(i, -e0, 0.13);
              S.quad(E, A, b, C, '#dcc9b8', [0, 0, e0 / 4, 0.5]);
            }
            for (const y of [0.62, 1.02]) {
              const A = P(i, -e0 + 0.15, y),
                b = P(i + 1, -e1 + 0.15, y);
              for (const [u, v] of [
                [A, b],
                [b, A],
              ])
                B.quad(u, v, [v[0], v[1] + 0.07, v[2]], [u[0], u[1] + 0.07, u[2]], '#e4e8ea');
            }
            const p = P(i, -e0 + 0.15, 0);
            B.box(0.12, 1.1, 0.12, i % 4 ? '#e4e8ea' : '#2f6f8f', p[0], p[1] + 0.6, p[2]);
            continue;
          }
          const y = l.y[i] - GY,
            up = y > 0.4;
          if (up) {
            const q = (d0, d1, a0, a1, b0, b1, c) => {
                const A = P(i, k * d0, 0),
                  b = P(i + 1, k * d0, 0),
                  C = P(i + 1, k * d1, 0),
                  E = P(i, k * d1, 0);
                A[1] = a0;
                b[1] = b0;
                C[1] = b1;
                E[1] = a1;
                k > 0 ? D.quad(E, C, b, A, c, [0, 1, 1, 0]) : D.quad(A, b, C, E, c, [0, 0, 1, 1]);
              },
              z = l.y[i + 1];
            q(hw, hw + y * 1.6 + 0.4, l.y[i] - 0.01, GY - 0.1, z - 0.01, GY - 0.1, '#a9a290');
            continue;
          }
          if (walkAt(l, i, k)) {
            const w4 = l.kind === 'B' ? 4 : 3.2,
              q = (d0, d1, y0, y1, Q, c, m) => (k > 0 ? strip(Q, i, d0, d1, y0, y1, c, m) : strip(Q, i, -d1, -d0, y1, y0, c, m));
            q(hw, hw + 0.02, 0, 0.12, B, '#a5a094', 0);
            q(hw + 0.02, hw + w4, 0.12, 0.12, S, '#d3ccbe', 4);
          } else {
            const w = l.kind === 'b' ? 5 : l.kind === 'B' ? 4 : 1.7,
              q = (d0, d1, y0, y1, c) => (k > 0 ? strip(D, i, d0, d1, y0, y1, c, 9) : strip(D, i, -d1, -d0, y1, y0, c, 9));
            q(
              hw,
              hw + w,
              -0.012,
              l.kind === 'b' ? -0.5 : -0.16,
              l.kind === 'f' || l.kind === 'b' || l.kind === 'n' ? '#93a05f' : '#b4ab98',
            );
          }
        }
      }
      for (const o of discs)
        if (o.li === li && o.i >= a && o.i < e + (e === l.n - 1)) {
          const n = 18,
            y = l.y[o.i] - 0.008,
            m = hw3(l) ? 6 : 8;
          if (l.wet[o.i]) continue;
          for (let k = 0; k < n; k++) {
            const p = u => [o.x + Math.cos((u / n) * 6.2832) * o.r, y - 0.03, o.z + Math.sin((u / n) * 6.2832) * o.r],
              A = p(k),
              C = p(k + 1),
              c = [o.x, y, o.z];
            for (const v of [c, C, A]) {
              const col = paintOf(main);
              RD.p.push(...v);
              RD.n.push(0, 1, 0);
              RD.c.push(col.r, col.g, col.b);
              RD.t.push(v[0] / m, v[2] / m);
            }
          }
        }
      if (l.sg) M.under(X, l, li, a, e, P);
      else
        for (const q of l.br || [])
          if (q.i >= a && q.i < e)
            for (let o = -q.L + 1; o <= q.L; o += Math.max(5, q.L / 2)) {
              const i = clamp(Math.round(q.i + o / l.ds), 0, l.n - 1);
              for (const d of [-hw * 0.75, hw * 0.75]) {
                const p = P(i, d, 0);
                B.box(0.5, 5, 0.5, '#b5b1a5', p[0], p[1] - 3, p[2]);
              }
              const p = P(i, 0, 0);
              B.box(hw * 2 + 0.4, 0.45, 0.6, '#aaa699', p[0], p[1] - 0.5, p[2], l.h[i]);
            }
      X.porch = hw >= 3 ? 2.5 : 0.9;
      for (const q of LOT[li])
        if (q.i >= a && q.i < e) {
          K.house(X, r, K.frameAt(q.x, GY + 0.02, q.z, q.ry), q.w, q.k, q.d);
        }
      // cột điện, dây, đèn đường một bên
      ci = a;
      if (!/[fRr]/.test(l.kind) && !(l.kind === 'x' && l.sg)) {
        const gap = big ? 17 : 20,
          dp = hw + (big ? 0.75 : 0.65),
          good = i => {
            ci = i;
            const p = P(clamp(i, 0, l.n - 1), -dp, 0);
            return i < l.n && !cut(p[0], p[2], 0.3) && !l.wet[i];
          };
        for (let i = Math.ceil((a + 5) / gap) * gap; i < e; i += gap) {
          if (!good(i)) continue;
          const p = P(i, -dp, 0),
            t = P(i, -dp + (big ? 2.2 : 1.1), 0),
            H = big ? 7.6 : 6.2;
          B.box(0.2, H, 0.2, '#9d988c', p[0], GY + H / 2, p[2]);
          B.box(big ? 2.3 : 1.2, 0.08, 0.08, '#8b9194', (p[0] + t[0]) / 2, GY + H - 0.2, (p[2] + t[2]) / 2, l.h[i]);
          L.box(0.7, 0.12, 0.32, '#ffe2b0', t[0], GY + H - 0.25, t[2], l.h[i]);
          W.quad(
            [t[0] - 7, GY + 0.4, t[2] + 7],
            [t[0] + 7, GY + 0.4, t[2] + 7],
            [t[0] + 7, GY + 0.4, t[2] - 7],
            [t[0] - 7, GY + 0.4, t[2] - 7],
            '#ffffff',
            [0, 0, 1, 1],
          );
          if (l.kind !== 'n' && l.kind !== 'b' && l.kind !== 'h' && good(i + gap))
            for (const [y, sag, th] of [
              [H - 0.5, 0.6, 0.06],
              [H - 0.8, 0.8, 0.1],
              [H - 1.05, 1, 0.05],
            ])
              for (let u = 0; u < 4; u++) {
                const f = v => {
                    const q = P(Math.round(i + gap * v), -dp, 0);
                    return [q[0], GY + y - 4 * sag * v * (1 - v), q[2]];
                  },
                  A = f(u / 4),
                  C = f((u + 1) / 4);
                B.quad(A, C, [C[0], C[1] + th, C[2]], [A[0], A[1] + th, A[2]], '#1f2123');
              }
        }
      }
      // cây: khu dân cư mới và đường tránh có hàng cây, chỗ khác lác đác
      {
        const st = l.kind === 'n' ? 5 : l.kind === 'b' ? 8 : 9;
        for (let i = a + 2; i < e; i += st)
          for (const k of [-1, 1]) {
            if (
              r() >
              (l.kind === 'n' ? 0.92 : l.kind === 'b' ? 0.55 : l.kind === 'f' ? 0.5 : l.kind === 'B' ? 0.3 : big ? 0.25 : 0.16)
            )
              continue;
            ci = i;
            const d = k * (hw + (l.kind === 'b' ? 7 + r() * 6 : l.kind === 'n' ? 1.5 : 1.3)),
              p = P(i, d, 0);
            if (
              cut(p[0], p[2], 1.2) ||
              waterAt(p[0], p[2]) < 1 ||
              (!/[nbf]/.test(l.kind) && LOT[li].some(q => q.sd === k && Math.abs(q.i - i) * l.ds < q.w / 2 + 1.2))
            )
              continue;
            within(c8, () => {
              const o = RT.keep;
              RT.keep = null;
              K.plant(
                B,
                l.kind === 'b'
                  ? ['leaf', 'palm', 'leaf'][Math.floor(r() * 3)]
                  : l.kind === 'n'
                    ? 'leaf'
                    : ['leaf', 'cassia', 'areca', 'trumpet'][Math.floor(r() * 4)],
                p[0],
                GY - 0.1,
                p[2],
                r,
              );
              RT.keep = o;
            });
          }
      }
      if (l.kind === 'Q')
        for (let i = Math.ceil(a / 9) * 9; i < e; i += 9)
          for (const o of l.wd[i] > hw + 20 ? [1.15, 12, 24, 36] : [1.15]) {
            if (o + hw > l.wd[i] - 2) continue;
            const p = P(i, -hw - o, 0);
            if (cut(p[0], p[2], 1) || l.wet[i]) continue;
            if (i % 18) {
              const o = c8.RT.keep;
              c8.RT.keep = null;
              K.plant(B, ['areca', 'trumpet', 'cassia'][((i / 9) % 3) | 0], p[0], GY + 0.1, p[2], r);
              c8.RT.keep = o;
            } else {
              B.box(0.14, 3.6, 0.14, '#2f4a3f', p[0], GY + 1.9, p[2]);
              L.box(0.34, 0.34, 0.34, '#fff0cc', p[0], GY + 3.8, p[2]);
              W.quad(
                [p[0] - 5, GY + 0.4, p[2] + 5],
                [p[0] + 5, GY + 0.4, p[2] + 5],
                [p[0] + 5, GY + 0.4, p[2] - 5],
                [p[0] - 5, GY + 0.4, p[2] - 5],
                '#ffffff',
                [0, 0, 1, 1],
              );
            }
          } // hàng cây, đèn dọc bờ kè
      // bảng tên đường ở hai đầu
      if (l.name && l.kind !== 'R' && l.kind !== 'r')
        for (const q of [l.nd[0], l.nd[l.nd.length - 1]])
          if (q) {
            const s = q[0] < l.n / 2 ? 1 : -1;
            let i = q[0] + s * 7;
            for (let n = 0; n < 9; n++) {
              const p = P(clamp(i, 0, l.n - 1), hw + 1, 0);
              if (!cut(p[0], p[2], 0.6)) break;
              i += s * 2;
            }
            if (i < a || i >= e || i < 0) continue;
            const p = P(i, hw + 0.9, 0);
            B.box(0.08, 3, 0.08, '#8b9194', p[0], GY + 1.5, p[2]);
            if (l.kind === 'B') {
              const m = signMesh({ limit: l.lim }),
                d = (s > 0 ? 1 : -1) * (hw + 0.9),
                j = clamp(i + s * 14, a, e - 1),
                u = P(j, d, 0),
                h = l.h[j] + (s > 0 ? Math.PI : 0);
              m.position.set(u[0], GY + 2.7, u[2]);
              m.rotation.y = h;
              G.add(m);
              B.box(0.08, 3.2, 0.08, '#8b9194', u[0] - Math.sin(h) * 0.08, GY + 1.6, u[2] - Math.cos(h) * 0.08);
            }
            for (const t of [0, Math.PI]) {
              const h = l.h[i] + t,
                m = textPanel(
                  2.3,
                  0.6,
                  (/^(Đường|Lộ|Bờ|Bến|Vào|Tuyến|Quốc|ĐT|Hầm|Xa)/.test(l.name) ? '' : 'ĐƯỜNG ') + l.name.toUpperCase(),
                  '#1f4fa3',
                );
              m.rotation.y = h;
              m.position.set(p[0] + Math.sin(h) * 0.04, GY + 2.85, p[2] + Math.cos(h) * 0.04);
              G.add(m);
            }
          }
    });
  }
  // Mé rạch: bờ đất cỏ hoặc bờ kè bê tông có lan can
  function bank(X, P, ke) {
    const { B, D } = X,
      wet = WATER - 0.45,
      N = P.map((p, i) => {
        const a = P[Math.max(0, i - 1)],
          b = P[Math.min(P.length - 1, i + 1)],
          l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
        return [(b.z - a.z) / l, -(b.x - a.x) / l];
      }),
      at = (i, o, y) => [P[i].x + N[i][0] * o, y, P[i].z + N[i][1] * o],
      up = (Q, a, b, c, d, col, t) =>
        (c[0] - a[0]) * (b[2] - a[2]) - (b[0] - a[0]) * (c[2] - a[2]) > 0
          ? Q.quad(a, b, c, d, col, t)
          : Q.quad(d, c, b, a, col, t);
    for (let i = 0; i < P.length - 1; i++)
      for (const k of [-1, 1]) {
        const w0 = P[i].w,
          w1 = P[i + 1].w,
          mx = (P[i].x + P[i + 1].x) / 2 + N[i][0] * k * w0,
          mz = (P[i].z + P[i + 1].z) / 2 + N[i][1] * k * w0;
        if (
          near(mx, mz, 13).some(q => q.li < NM && (q.li === 1 ? q.e < 4 : q.m < 9.4)) ||
          (w0 > 9 && (creekAt(mx, mz) < -3 || (shoreAt(mx, mz) > 4 && isleAt(mx, mz) < 0)))
        )
          continue;
        if (ke) {
          up(
            D,
            at(i, k * w0, GY + 0.1),
            at(i + 1, k * w1, GY + 0.1),
            at(i + 1, k * (w1 + 9), GY + 0.02),
            at(i, k * (w0 + 9), GY + 0.02),
            '#b5aea0',
            [0, 0, 1, 1],
          );
          for (const [a, b] of [
            [i, i + 1],
            [i + 1, i],
          ])
            B.quad(
              at(a, k * (a === i ? w0 : w1), wet - 0.5),
              at(b, k * (b === i ? w0 : w1), wet - 0.5),
              at(b, k * (b === i ? w0 : w1), GY + 0.1),
              at(a, k * (a === i ? w0 : w1), GY + 0.1),
              '#9c978a',
            );
          if (!near(mx, mz, 16).some(q => q.li >= NM && (q.l.kind === 'Q' || q.e < q.l.hw + 2.6)))
            for (const y of [0.55, 1])
              for (const [a, b] of [
                [i, i + 1],
                [i + 1, i],
              ]) {
                const u = at(a, k * ((a === i ? w0 : w1) + 0.2), GY + y),
                  v = at(b, k * ((b === i ? w0 : w1) + 0.2), GY + y);
                B.quad(u, v, [v[0], v[1] + 0.08, v[2]], [u[0], u[1] + 0.08, u[2]], '#d9dee0');
              }
        } else {
          up(
            D,
            at(i, k * (w0 - 2.6), wet),
            at(i + 1, k * (w1 - 2.6), wet),
            at(i + 1, k * w1, GY - 0.08),
            at(i, k * w0, GY - 0.08),
            '#77684a',
            [0, 0, 1, 1],
          );
          up(
            D,
            at(i, k * w0, GY - 0.08),
            at(i + 1, k * w1, GY - 0.08),
            at(i + 1, k * (w1 + 14), GY - 0.3),
            at(i, k * (w0 + 14), GY - 0.3),
            '#8b9660',
            [0, 0, 1, 1],
          );
        }
      }
  }
  function shoreBank(X, P) {
    const { D } = X,
      sunk = P.map(p => creekAt(p.x, p.z) < -6),
      wet = WATER - 0.6,
      N = P.map((p, i) => {
        const a = P[Math.max(0, i - 1)],
          b = P[Math.min(P.length - 1, i + 1)],
          l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
        return [-(b.z - a.z) / l, (b.x - a.x) / l];
      }),
      at = (i, o, y) => [P[i].x + N[i][0] * o, y, P[i].z + N[i][1] * o],
      up = (a, b, c, d, col) =>
        (c[0] - a[0]) * (b[2] - a[2]) - (b[0] - a[0]) * (c[2] - a[2]) > 0
          ? D.quad(a, b, c, d, col, [0, 0, 1, 1])
          : D.quad(d, c, b, a, col, [0, 0, 1, 1]);
    for (let i = 0; i < P.length - 1; i++) {
      if (sunk[i] || sunk[i + 1]) continue;
      up(at(i, -15, GY - 0.22), at(i + 1, -15, GY - 0.22), at(i + 1, 0, GY - 0.1), at(i, 0, GY - 0.1), '#a79f8c');
      up(at(i, 0, GY - 0.1), at(i + 1, 0, GY - 0.1), at(i + 1, 4, wet), at(i, 4, wet), '#7d705a');
    }
  }
  function ferry(X, l) {
    // bến phà: cầu dẫn, phao và chiếc phà đang đậu
    const K = TN.kit,
      { B, G, L } = X,
      i = l.n - 1,
      f = K.frameAt(l.x[i], GY, l.z[i], l.h[i]),
      bx = K.bx;
    bx(B, f, 11, 0.3, 16, '#8d8b85', 0, -0.25, 11);
    for (const x of [-5.4, 5.4]) bx(B, f, 0.12, 1, 16, '#d9dee0', x, 0.5, 11);
    bx(B, f, 12, 1.4, 24, '#2f5f86', 0, -1.35, 33);
    bx(B, f, 11.4, 0.2, 23.4, '#7f8486', 0, -0.58, 33);
    for (const x of [-5.7, 5.7]) {
      bx(B, f, 0.5, 3.4, 9, '#e9ecec', x, 1.2, 33);
      bx(B, f, 0.52, 0.8, 7.6, '#1d2930', x, 2, 33);
    }
    bx(B, f, 12, 0.25, 9.4, '#c8271c', 0, 3, 33);
    for (const x of [-4.8, 4.8]) bx(B, f, 0.22, 5.4, 0.22, '#8b9194', x, 2.7, -3);
    K.label(G, K.frameAt(...f.v(0, 0, -3.1), f.ry + Math.PI), 0, 4.9, 0.1, 9.6, 1.2, 'BẾN PHÀ THỐT NỐT – TÂN LỘC', '#1f4fa3');
    for (let k = 0; k < 9; k++) bx(B, f, 1, 0.28, 0.1, k % 2 ? '#ffffff' : '#d8281c', -4 + k, 1, 1.6);
    bx(B, f, 9.4, 0.06, 0.14, '#8b9194', 0, 0.84, 1.6);
    for (const x of [-4.6, 4.6]) bx(B, f, 0.2, 1.3, 0.2, '#8b9194', x, 0.6, 1.6);
  }
  // ---------- Địa hình ----------
  function ground(l, D0, x, z) {
    const Q = near(x, z, 62);
    let D = 400,
      D8 = 999,
      D9 = null,
      dn = 99;
    for (const q of Q) {
      D = Math.min(D, q.e + (q.li < NM ? 0 : 6));
      if (q.li === 0 || q.li === 2) D8 = Math.min(D8, q.m);
      else if (q.li === 1) D9 = q;
      else dn = Math.min(dn, q.e - q.l.hw);
    }
    const wide = D > 60 ? mainDist(x, z) : D,
      sh = shoreAt(x, z);
    let y = GY - 0.28 - 0.5 * smooth((Math.min(D, wide) - 70) / 60) + (noise(x / 40, z / 40) - 0.5) * 0.3 * smooth((D - 60) / 40),
      deep = smooth((sh + 11) / 9);
    const isle = z > -3000 ? (sh > 370 ? smooth((sh - 370) / 26) : 0) : sh > 0 ? smooth((isleAt(x, z) + 8) / 22) : 0,
      cls = z < 0 || x < -25000 ? landAt(x, z) : null;
    deep *= 1 - isle;
    deep = Math.max(deep, smooth((9 - creek8(x, z)) / 8.5));
    deep = Math.max(deep, deep9(x, z), deep8(x, z));
    let pond = 0;
    if (cls) {
      if (cls === 'p' && D > 58)
        pond = smooth((22 - Math.max(Math.abs((((x % 50) + 50) % 50) - 25), Math.abs((((z % 50) + 50) % 50) - 25))) / 5);
    } else if (D > 58 && sh < -120) {
      const u = x / 78,
        v = z / 52,
        a = Math.floor(u),
        b = Math.floor(v);
      if (lat(a + 71, b + 13) < 0.15)
        pond =
          smooth((0.5 - Math.abs(u - a - 0.5) - 0.06) * 12) *
          smooth((0.5 - Math.abs(v - b - 0.5) - 0.08) * 9) *
          smooth((D - 58) / 8);
    }
    y -= pond * 2.6;
    y += (-3 - y) * deep;
    const busy = D8 < 35 || (D9 && D9.e < 28) || dn < 19 || rects.some(o => inRect(o, x, z, 3));
    D = busy ? 10 : D + 24;
    const tr = M.trench(x, z);
    if (tr != null) y = Math.min(y, tr);
    return { y, D, s: 0, d: sh > 0 ? 300 : -300, deep, isle, pond, t: D < 84 ? 'ribbon' : null };
  }
  const creek8 = creekAt,
    mainDist = (x, z) => {
      const g = zoneOf(x, z);
      let b = 400 * 400;
      if (g)
        for (let i = 0; i < g.p.length; i += 2) {
          const q = (g.p[i] - x) ** 2 + (g.p[i + 1] - z) ** 2;
          if (q < b) b = q;
        }
      return Math.sqrt(b);
    };
  const boxOf = c =>
      (c.box ||= {
        x0: Math.min(...c.R.x) - 520,
        x1: Math.max(...c.R.x) + 520,
        z0: Math.min(...c.R.z) - 520,
        z1: Math.max(...c.R.z) + 520,
      }),
    inBox = (c, x, z) => {
      const b = boxOf(c);
      return x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1;
    };
  const sOf = (c, x, z) => {
    let b = 1e12,
      bi = 0;
    for (let i = 0; i < c.R.N; i += 12) {
      const q = (c.R.x[i] - x) ** 2 + (c.R.z[i] - z) ** 2;
      if (q < b) {
        b = q;
        bi = i;
      }
    }
    return b > 480 * 480 ? null : bi;
  };
  const deep9 = (x, z) =>
    !inBox(c9, x, z)
      ? 0
      : within(c9, () => {
          const i = sOf(c9, x, z);
          if (i == null) return 0;
          const l = locate(x, z, i);
          if (l.idx < 2 || l.idx > R.N - 3) return 0;
          const D = Math.hypot(x - R.x[l.idx], z - R.z[l.idx]),
            s = l.s,
            d = Math.sign(l.d) * D,
            c = lerpKeys(RT.canal, s),
            HW = lerpKeys(RT.hw, s);
          let v = smooth((HW + 11 - Math.abs(d - c)) / 9);
          for (const q of RT.bridges)
            if (Math.abs(s - q.s) < 70 && d < c) {
              const b = d < 0 ? Math.sin((-d - 45) / 95) * 26 * smooth((-d - 45) / 60) * q.k : 0;
              v = Math.max(v, smooth((q.L + 9 - Math.abs(s - q.s - b)) / 8) * smooth(((q.far || 440) - D) / 20));
            }
          return v;
        });
  const deep8 = (x, z) =>
    !inBox(c8, x, z)
      ? 0
      : within(c8, () => {
          const i = sOf(c8, x, z);
          if (i == null) return 0;
          const l = locate(x, z, i);
          const c = TN.brAt(l.s);
          return c && c.s !== RT.K.CTN
            ? smooth((c.L - Math.abs(l.s - c.s)) / Math.min(11, c.L * 0.6)) * (l.d < 0 ? smooth((230 + l.d) / 30) : 1)
            : 0;
        });
  const TINT = Object.fromEntries(
      Object.entries({ 5: '#9a9482', 4: '#918f70', 3: '#829158', 2: '#7a9a4c', d: '#5f8438', p: '#5f7a46', k: '#a29d8e' }).map(
        ([k, v]) => [k, new THREE.Color(v)],
      ),
    ),
    PARK = ['#76875a', '#7f8a5f', '#6f8052'].map(v => new THREE.Color(v)),
    FIELD = ['#7fae40', '#6f9d3a', '#8fb545', '#79a63c'].map(v => new THREE.Color(v)),
    DRY = ['#b9ad4c', '#a89a68', '#c2b45a'].map(v => new THREE.Color(v)),
    VEG = { 5: 0.07, 4: 0.28, 3: 0.5, 2: 0.62, d: 0.95, g: 0.05, y: 0.04, p: 0.12, k: 0.06 };
  function tint(c, x, z, q) {
    if (z > -40 && x > -25000) return false;
    const k = landAt(x, z);
    if (!k) return false;
    const f = lat(Math.floor(x / 60), Math.floor(z / 40));
    c.copy(
      z > 50000 && /[gy]/.test(k)
        ? PARK[Math.floor(f * 3)]
        : k === 'g'
          ? FIELD[Math.floor(f * 4)]
          : k === 'y'
            ? DRY[Math.floor(f * 3)]
            : TINT[k],
    );
    return true;
  }
  const veg = (x, z) => {
    if (z > -40 && x > -25000) return null;
    const k = landAt(x, z);
    return k ? VEG[k] : null;
  };
  let cG = null;
  const chunk = (i, j) => {
    if (!cG) {
      cG = {
        ...c8,
        R: { N: 2, len: 2, x: [0, 0], y: [GY, GY], z: [0, 2], h: [0, 0], cv: [0, 0] },
        RT: {
          ...c8.RT,
          K: { ...c8.RT.K, CTN: 1e9 },
          ground,
          tint,
          veg,
          places: [],
          inner: [],
          streets: [],
          over: null,
          rural: false,
          keep: null,
        },
      };
    }
    return within(cG, () => TN.chunk(i, j));
  };

  // ---------- Tìm mặt đường dưới bánh ----------
  const margin = l =>
    l.kind === 'M' ? 0 : l.kind === 'C' ? 0.25 : l.kind === 'R' ? 0.5 : /[fnb]/.test(l.kind) ? 1.6 : l.hw >= 3 ? 1.5 : 0.75;
  // f < 0: còn trong lòng đường; (nx, nz) hướng đẩy vào; y mặt đường; best: đường đang chạy. cy: cao độ xe, để phân biệt cầu với đường chui bên dưới
  const medShut = (li, i) => {
    const l = lines[li];
    l.mo ||= new Uint8Array(l.n);
    i = clamp(i, 0, l.n - 1);
    if (!l.mo[i])
      l.mo[i] =
        (l.sg && l.len > 5000 && (i * l.ds) % 1800 > 1772) ||
        l.nd.some(
          q =>
            Math.abs(q[0] - i) * l.ds < 60 &&
            Math.abs(q[0] - i) * l.ds <
              Math.max(
                -1,
                ...[...nodes[q[1]].ref]
                  .filter(
                    ([k]) =>
                      k !== li &&
                      !(
                        l.sg &&
                        ((lines[k].stub && !lines[k].name) ||
                          lines[k].kind === 'C' ||
                          M.LINKS.some(o => o.li === k && o.lj === li && o.par))
                      ),
                  )
                  .map(([k, j]) =>
                    Math.max(16, 9 + (lines[k].hw + 2.5) / Math.max(0.3, Math.abs(Math.sin(lines[k].h[j] - l.h[q[0]])))),
                  ),
              ),
        ) ||
        near(l.x[i], l.z[i], 14, li).some(q =>
          q.li < NM
            ? q.m < 11
            : q.e < q.l.hw + 1 && !(l.sg && (q.l.stub || /[CR]/.test(q.l.kind) || Math.abs(q.l.y[q.i] - l.y[i]) > 1.6)),
        ) ||
        ISL.some(o => Math.hypot(o.x - l.x[i], o.z - l.z[i]) < o.r + 32) ||
        discNear(l.x[i], l.z[i]).some(o => !lines[o.li].stub && Math.hypot(o.x - l.x[i], o.z - l.z[i]) < o.r)
          ? 1
          : 2;
    return l.mo[i] === 2;
  };
  function probe(x, z, cy) {
    let f = 99,
      nx = 0,
      nz = 0,
      y = null,
      best = null,
      bf = 99,
      g0 = 0,
      gx = 0,
      gz = 0;
    for (const q of near(x, z, 30)) {
      const l = q.l,
        i = q.i;
      if (cy != null && Math.abs(l.y[i] - cy) > 1.9) continue;
      let w = l.hw + margin(l);
      if (q.li < NM) {
        const c = ctx(q.li);
        w = within(c, () => {
          const s = i * DS + q.u,
            w = wallAt(s, Math.sign(q.d));
          return c.RT.lat ? c.RT.lat(s, w) : w;
        });
        if (q.off) w = Math.max(w - 2, 3);
      }
      const e = q.e - w,
        sg = Math.sign(q.d) || 1,
        h = l.h[i],
        a = Math.hypot(q.d, q.off) || 1,
        tx = (Math.cos(h) * q.d - Math.sin(h) * q.off) / a,
        tz = (-Math.sin(h) * q.d - Math.cos(h) * q.off) / a;
      if (e < f) {
        f = e;
        nx = tx;
        nz = tz;
      }
      const md = q.li === 2 ? c10.RT.med(i * DS) : l.med || 0;
      if (md > 0.4 && !q.off && q.e < md + 0.1 && (q.li === 2 ? c10.RT.medOn(i * DS) : medShut(q.li, i))) {
        g0 = md + 0.1 - q.e;
        gx = -tx;
        gz = -tz;
      }
      if (e < 0) {
        const j = clamp(i + (q.u >= 0 ? 1 : -1), 0, l.n - 1),
          t = Math.min(1, Math.abs(q.u) / l.ds),
          v = l.y[i] + (l.y[j] - l.y[i]) * t + (q.li === 1 ? 0.03 : 0);
        if (y == null || v > y) y = v;
      }
      const g =
        l.stub && i * l.ds < lines[l.stub.li].hw + 1
          ? 9
          : q.li < NM
            ? (q.li === 1 ? q.e / 4.4 : q.m / 9.5) - 0.25
            : q.e / (l.hw + 0.5);
      if (g < bf) {
        bf = g;
        best = q;
      }
    }
    for (const o of discNear(x, z)) {
      const dx = o.x - x,
        dz = o.z - z,
        d = Math.hypot(dx, dz) || 1,
        e = d - o.r;
      if (e < f) {
        f = e;
        nx = dx / d;
        nz = dz / d;
      }
    }
    if (cy != null && f === 99) return probe(x, z);
    if (g0 > 0) {
      f = g0;
      nx = gx;
      nz = gz;
    }
    for (const o of ISL) {
      const dx = x - o.x,
        dz = z - o.z,
        d = Math.hypot(dx, dz) || 1;
      if (d < o.r) {
        f = o.r - d;
        nx = dx / d;
        nz = dz / d;
      }
    }
    if (y == null && best) y = best.l.y[best.i];
    return { f, nx, nz, y: y ?? GY, best };
  }
  const limitOf = q =>
    !q
      ? 40
      : q.l.lims
        ? (s => {
            let v = q.l.lims[0][1];
            for (const [a, b] of q.l.lims) if (a <= s) v = b;
            return v;
          })(q.i * q.l.ds)
        : q.li < NM
          ? within(ctx(q.li), () => limitAt(q.i * DS))
          : q.l.lim
            ? q.l.lim
            : q.l.kind === 'b'
              ? 80
              : q.l.kind === 'h'
                ? 20
                : q.l.hw >= 3
                  ? 40
                  : 30;
  // ---------- Dẫn đường ----------
  function route(p, t, moto) {
    // p, t: {x, z}; trả về danh sách điểm và các chỗ rẽ
    const pick = (x, z, hd) => {
      const f = q => (q.li < NM ? q.m < 14 : q.e < q.l.hw + 3),
        A = near(x, z, 60);
      return (
        (hd != null &&
          A.filter(q => f(q) && (!q.l.ow || Math.cos(hd - q.l.h[q.i]) > 0))
            .sort((a, b) => Math.abs(Math.sin(hd - a.l.h[a.i])) - Math.abs(Math.sin(hd - b.l.h[b.i])) || a.e - b.e)
            .filter(q => p.y == null || Math.abs(q.l.y[q.i] - p.y) < 2)[0]) ||
        A.find(f) ||
        A[0] ||
        near(x, z, 260)[0]
      );
    };
    const a = pick(p.x, p.z, p.h),
      b = near(t.x, t.z, 400).find(q => q.l.nd.length && !(moto && q.l.kind === 'C'));
    if (!a || !b) return null;
    const dist = new Map(),
      prev = new Map(),
      Q = [],
      up = i => {
        while (i) {
          const j = (i - 1) >> 1;
          if (Q[j][0] <= Q[i][0]) break;
          [Q[i], Q[j]] = [Q[j], Q[i]];
          i = j;
        }
      },
      pop = () => {
        const r = Q[0],
          l = Q.pop();
        if (Q.length) {
          Q[0] = l;
          let i = 0;
          for (;;) {
            let m = i;
            for (const c of [2 * i + 1, 2 * i + 2]) if (c < Q.length && Q[c][0] < Q[m][0]) m = c;
            if (m === i) break;
            [Q[i], Q[m]] = [Q[m], Q[i]];
            i = m;
          }
        }
        return r;
      },
      push = (id, d, from) => {
        if (d < (dist.get(id) ?? 1e9)) {
          dist.set(id, d);
          prev.set(id, from);
          Q.push([d, id]);
          up(Q.length - 1);
        }
      },
      cost = l =>
        l.kind === 'C'
          ? moto
            ? 6
            : 0.56
          : l.kind === 'M'
            ? l.hw > 5
              ? 0.8
              : 0.92
            : l.kind === 'b'
              ? 0.8
              : l.kind === 'B'
                ? l.hw > 6
                  ? 0.82
                  : 0.9
                : l.hw >= 3
                  ? 0.92
                  : 1.15,
      wrong = (l, i, j) => l.ow && j < i;
    // rẽ gắt quá thì tính thêm quãng đường để chọn lối khác nếu có; nhánh rẽ, cao tốc thì không được quay ngược
    const bend = ([pl, pi, pj], li, i, dir) => {
      if (pi === pj) return 0;
      const A = lines[pl],
        B = lines[li],
        s = pj < pi ? -1 : 1,
        h0 = A.h[clamp(pj - s * 3, 0, A.n - 1)] + (s < 0 ? Math.PI : 0),
        h1 = B.h[clamp(i + dir * 3, 0, B.n - 1)] + (dir < 0 ? Math.PI : 0),
        t = Math.abs(wrapA(h1 - h0));
      return t > 2.1 ? (A.ow || B.ow ? 1e7 : A.sg && B === A ? 1e7 : 260) : t > 1 ? 14 : 0;
    };
    const direct = a.li === b.li && !wrong(a.l, a.i, b.i) ? Math.abs(a.i - b.i) * a.l.ds * cost(a.l) : 1e9;
    {
      const N = a.l.nd,
        fw = N.find(q => q[0] >= a.i),
        bw = [...N].reverse().find(q => q[0] <= a.i);
      for (const q of new Set([fw, bw]))
        if (q && !wrong(a.l, a.i, q[0])) push(q[1], Math.abs(q[0] - a.i) * a.l.ds * cost(a.l), [a.li, a.i, q[0], -1]);
    }
    const goal = new Map();
    {
      const N = b.l.nd,
        fw = N.find(q => q[0] >= b.i),
        bw = [...N].reverse().find(q => q[0] <= b.i);
      for (const q of new Set([fw, bw])) if (q && !wrong(b.l, q[0], b.i)) goal.set(q[1], q[0]);
    }
    let best = null;
    const done = new Set();
    while (Q.length) {
      const [d, id] = pop();
      if (done.has(id)) continue;
      done.add(id);
      if (best && d >= best.d) break;
      if (goal.has(id)) {
        const v =
          d +
          Math.abs(goal.get(id) - b.i) * b.l.ds * cost(b.l) +
          bend(prev.get(id), b.li, goal.get(id), Math.sign(b.i - goal.get(id)) || 1);
        if (!best || v < best.d) best = { d: v, id };
      }
      for (const [li, i] of nodes[id].ref) {
        const l = lines[li],
          N = l.nd;
        let k = -1,
          lo = 0,
          hi = N.length - 1;
        while (lo <= hi) {
          const m = (lo + hi) >> 1;
          if (N[m][0] < i) lo = m + 1;
          else if (N[m][0] > i) hi = m - 1;
          else {
            k = m;
            break;
          }
        }
        if (k < 0) k = N.findIndex(q => q[1] === id);
        while (k > 0 && N[k][1] !== id && N[k - 1][0] === i) k--;
        for (const e of [k - 1, k + 1])
          if (N[e] && !done.has(N[e][1]) && !wrong(l, i, N[e][0]))
            push(N[e][1], d + Math.abs(N[e][0] - i) * l.ds * cost(l) + bend(prev.get(id), li, i, e < k ? -1 : 1), [
              li,
              i,
              N[e][0],
              id,
            ]);
      }
    }
    if (direct < 1e9 && (!best || direct <= best.d)) return trace([[a.li, a.i, b.i]], t);
    if (!best) return null;
    const legs = [[b.li, goal.get(best.id), b.i]];
    let id = best.id;
    while (id !== -1) {
      const [li, i, j, from] = prev.get(id);
      legs.unshift([li, i, j]);
      id = from;
    }
    return trace(legs, t);
  }
  function trace(legs, t) {
    const MG = [];
    for (const [li, i, j] of legs) {
      const o = MG[MG.length - 1];
      o && o[0] === li && (Math.sign(o[2] - o[1]) === Math.sign(j - i) || o[1] === o[2]) && Math.abs(o[2] - i) < 5
        ? (o[2] = j)
        : MG.push([li, i, j]);
    }
    const P = [],
      T = [];
    let len = 0;
    MG.filter(
      (q, n) => q[1] !== q[2] && (MG.length < 3 || !n || n === MG.length - 1 || Math.abs(q[1] - q[2]) * lines[q[0]].ds > 7),
    )
      .reduce((A, q) => {
        const o = A[A.length - 1];
        o && o[0] === q[0] && Math.sign(o[2] - o[1]) === Math.sign(q[2] - q[1]) ? (o[2] = q[2]) : A.push([...q]);
        return A;
      }, [])
      .forEach(([li, i, j], n, A) => {
        const l = lines[li],
          s = Math.sign(j - i),
          h0 = l.h[i] + (s < 0 ? Math.PI : 0);
        if (n) {
          const [pl, pi, pj] = A[n - 1],
            L = lines[pl],
            h = L.h[pj] + (pj < pi ? Math.PI : 0),
            i4 = clamp(i + s * 4, 0, l.n - 1);
          T.push({ at: len, turn: wrapA(l.h[i4] + (s < 0 ? Math.PI : 0) - h), name: l.sg ? M.nameOf(l, i) : l.name });
        }
        for (let k = i; ; k += s) {
          P.push([l.x[k], l.z[k], len]);
          if (k === j) break;
          len += l.ds;
        }
      });
    return orbit({ P, T, len, to: t });
  }
  // Qua vòng xoay thì đi vòng bên phải đảo, ngược chiều kim đồng hồ
  function orbit(r) {
    for (const o of ISL) {
      const rad = o.r + 6.5,
        P = r.P,
        a = P.findIndex(p => Math.hypot(p[0] - o.x, p[1] - o.z) < rad);
      if (a < 0) continue;
      let b = a;
      while (b < P.length - 1 && Math.hypot(P[b + 1][0] - o.x, P[b + 1][1] - o.z) < rad) b++;
      const ang = p => Math.atan2(p[1] - o.z, -(p[0] - o.x)),
        f0 = ang(P[Math.max(0, a - 1)]),
        f1 = b < P.length - 1 ? ang(P[b + 1]) : f0 + 2;
      let d = f1 - f0;
      while (d < 0.35) d += Math.PI * 2;
      while (d > Math.PI * 2 + 0.35) d -= Math.PI * 2;
      const n = Math.max(2, Math.round((d * rad) / 2)),
        A = Array.from({ length: n + 1 }, (_, i) => {
          const f = f0 + (d * i) / n;
          return [o.x - Math.cos(f) * rad, o.z + Math.sin(f) * rad];
        }),
        old = P[b][2] - P[a][2],
        add = d * rad - old,
        at0 = P[a][2];
      r.P = [
        ...P.slice(0, a),
        ...A.map((p, i) => [...p, at0 + (d * rad * i) / n]),
        ...P.slice(b + 1).map(p => [p[0], p[1], p[2] + add]),
      ];
      for (const t of r.T) if (t.at > at0 + old + 1) t.at += add;
      r.len += add;
    }
    return r;
  }
  function rebase(G, x, z) {
    for (const o of G.children) {
      if (o.isMesh && !o.position.x && !o.position.z && o.geometry.boundingSphere !== undefined && !o.geometry.userData.shared)
        o.geometry.translate(-x, 0, -z);
      else {
        o.position.x -= x;
        o.position.z -= z;
      }
    }
    G.position.set(x, 0, z);
    return G;
  }
  const enter = () => {
    build();
    mats();
    for (const c of [c9, c10, c8]) {
      use(c);
      TN.prep();
    }
  }; // town.js giữ cột điện, biển báo của tuyến nạp sau cùng nên phải nạp lại mỗi lần vào
  return {
    build,
    enter,
    rebase,
    use,
    within,
    near,
    probe,
    route,
    limitOf,
    chunk,
    waterAt,
    shoreAt,
    get M() {
      return M;
    },
    medShut,
    denOf,
    get c8() {
      return c8;
    },
    get c9() {
      return c9;
    },
    get c10() {
      return c10;
    },
    ctx,
    NM,
    creekAt,
    landAt,
    get ISL() {
      return ISL;
    },
    get lines() {
      return lines;
    },
    get nodes() {
      return nodes;
    },
    get SEG() {
      return SEG;
    },
    get SHO() {
      return SHO;
    },
    get CRK() {
      return CRK;
    },
    get special() {
      return special;
    },
    get discs() {
      return discs;
    },
    get LOT() {
      return LOT;
    },
    leave() {
      CUR = null;
    },
    GY,
  };
})();
