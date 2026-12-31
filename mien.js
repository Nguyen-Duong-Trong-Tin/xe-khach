// Cần Thơ – TP.HCM: cao tốc, quốc lộ 1, nút giao, cầu lớn và công trình. Số liệu ở saigon.js, dùng chung lưới đường, sông rạch của roam.js.
const MIEN = Z => {
  // Z: các hàm của roam.js mà phần này cần
  const GY = TN.GY,
    D2 = 4,
    CT0 = 2,
    SPLIT = 81200,
    HALF1 = 4.2,
    HALF2 = 5.7,
    OFF1 = 4.75,
    OFF2 = 6.3,
    HCM = 50000;
  let L0 = [],
    ID = [],
    LINKS = [],
    CA = [],
    CLEN = 0;
  // ---------- Đọc tim đường ----------
  // Lấy mẫu đều rồi làm tròn góc hai lượt, giữ nguyên hai đầu
  function fast(a, ds, r) {
    const m = a.length / 2,
      c = new Float64Array(m);
    for (let i = 1; i < m; i++) c[i] = c[i - 1] + Math.hypot(a[i * 2] - a[i * 2 - 2], a[i * 2 + 1] - a[i * 2 - 1]);
    const run = (n, len) => {
      const x = new Float64Array(n),
        z = new Float64Array(n);
      let j = 0;
      for (let k = 0; k < n; k++) {
        const s = (len * k) / (n - 1);
        while (j < m - 2 && c[j + 1] < s) j++;
        const t = clamp((s - c[j]) / Math.max(1e-6, c[j + 1] - c[j]), 0, 1);
        x[k] = a[j * 2] + (a[j * 2 + 2] - a[j * 2]) * t;
        z[k] = a[j * 2 + 1] + (a[j * 2 + 3] - a[j * 2 + 1]) * t;
      }
      return [x, z];
    };
    const len = c[m - 1],
      n = Math.max(3, Math.round(len / ds) + 1);
    let [x, z] = run(n, len);
    const w = Math.min(Math.round(r / ds), Math.floor((n - 1) / 2));
    if (w > 0)
      for (let t = 0; t < 2; t++)
        for (const q of [x, z]) {
          const g = i => (i < 0 ? 2 * q[0] - q[-i] : i >= n ? 2 * q[n - 1] - q[2 * n - 2 - i] : q[i]),
            o = new Float64Array(n);
          let s = 0;
          for (let k = -w; k <= w; k++) s += g(k);
          for (let i = 0; i < n; i++) {
            o[i] = s / (2 * w + 1);
            s += g(i + w + 1) - g(i - w);
          }
          q.set(o);
        }
    return { x, z, n };
  }
  function head(l) {
    const n = l.n,
      h = new Float64Array(n),
      k = l.ds > 3 ? 1 : 2;
    let len = 0;
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - k),
        b = Math.min(n - 1, i + k);
      h[i] = Math.atan2(l.x[b] - l.x[a], l.z[b] - l.z[a]);
      if (i) len += Math.hypot(l.x[i] - l.x[i - 1], l.z[i] - l.z[i - 1]);
    }
    l.h = h;
    l.len = len;
    l.ds = len / (n - 1);
    return l;
  }
  const push = l => {
    const li = Z.lines.push(l) - 1;
    l.id = li;
    l.nd = [];
    l.neu = l.sg = true;
    for (let i = 0; i < l.n; i++) Z.put(li, i, l.x[i], l.z[i]);
    return li;
  };
  // Tên từng đoạn cao tốc theo lý trình tính từ nút giao Chà Và
  const CNAME = [
    [0, 'Cao tốc Mỹ Thuận – Cần Thơ'],
    [23150, 'Cầu Mỹ Thuận 2'],
    [24850, 'Cao tốc Mỹ Thuận – Cần Thơ'],
    [29600, 'Cao tốc Trung Lương – Mỹ Thuận'],
    [79900, 'Cao tốc TP.HCM – Trung Lương'],
    [120900, 'Đường dẫn Bình Thuận – Chợ Đệm'],
  ];
  const CLIM = [
      [0, 80],
      [29600, 90],
      [78100, 60],
      [78650, 90],
      [79900, 100],
      [120400, 60],
    ],
    KM = s => 9.325 + (120900 - s) / 1000; // Km 9+325 ở nút giao Chợ Đệm
  // Đường tỉnh chui dưới cao tốc: [lý trình, độ xiên, tên]
  const UNDER = [
    [8420, 0, 'Đường tỉnh 908'],
    [23160, 0, ''],
    [45600, 0.1, 'Đường tỉnh 869'],
    [58500, 0, 'Đường tỉnh 868'],
    [66600, 0, 'Đường tỉnh 874'],
    [72480, 0.1, 'Đường tỉnh 867'],
    [85050, 0.1, 'Đường tỉnh 866B'],
    [88900, -0.9, 'Đường tỉnh 866'],
    [98350, 0.1, 'Đường tỉnh 833'],
    [101900, 0.3, 'Đường tỉnh 818'],
    [114150, -0.2, 'Nguyễn Hữu Trí'],
    [115350, 0.3, 'Mỹ Yên – Tân Bửu'],
  ].filter(q => q[2]);
  const UPS = {
    1: [
      [1500, 1760, 6.6],
      [5300, 5600, 37, 'big'],
      [8420, 8620, 6.6],
      [10800, 11000, 7.2],
    ],
    6: [
      [2600, 2800, 34, 'big'],
      [58940, 58960, 0],
    ],
    32: [[0, 230, 6.6]],
    33: [],
  };
  // ---------- Đưa đường vào lưới ----------
  function add() {
    L0 = SG.lines;
    ID = [];
    LINKS = [];
    CA = [];
    const water = Z.waterAt;
    L0.forEach(([name, hw, kind, med, lim, p, den], k) => {
      if (kind === 'CT') {
        const c = head({ ...fast(p, D2, 34), ds: D2 }),
          S = Math.round(SPLIT / c.ds);
        CLEN = c.len;
        ID[k] = c;
        const cut = (a, b, off, w, dir) => {
          const n = b - a + 1,
            x = new Float64Array(n),
            z = new Float64Array(n);
          for (let i = 0; i < n; i++) {
            const j = dir > 0 ? a + i : b - i;
            x[i] = c.x[j] - Math.cos(c.h[j]) * off * dir;
            z[i] = c.z[j] + Math.sin(c.h[j]) * off * dir;
          }
          const l = head({
            name: CNAME[0][1],
            kind: 'C',
            hw: w,
            med: 0,
            ow: 1,
            dir,
            s0: (dir > 0 ? a : b) * c.ds,
            x,
            z,
            n,
            ds: D2,
            fl: true,
          });
          l.k = c.ds / l.ds;
          const at = s => (dir > 0 ? s - l.s0 : l.s0 - s);
          l.lims = (dir > 0 ? CLIM.map(([s, v]) => [at(s), v]) : CLIM.map(([s, v], i) => [at(CLIM[i + 1]?.[0] ?? CLEN), v]))
            .sort((p, q) => p[0] - q[0])
            .filter(([s], i, A) => !(A[i + 1] && A[i + 1][0] <= 0) && s < l.len);
          CA.push(push(l));
        };
        cut(0, S, OFF1, HALF1, 1);
        cut(S, c.n - 1, OFF2, HALF2, 1);
        cut(S, c.n - 1, OFF2, HALF2, -1);
        cut(0, S, OFF1, HALF1, -1);
        return;
      }
      const K = kind === 'R2' ? 'r' : kind,
        l = head({
          ...fast(p, 2, K === 'B' ? (hw > 5 ? 18 : 10) : K === 't' ? 7 : 5),
          ds: 2,
          name,
          hw,
          kind: K,
          med,
          lim,
          den: den || 0,
          ow: K === 'R' ? 1 : 0,
          ups: UPS[k],
          key: k,
          dip: k === 94,
        });
      l.fl = K === 'B' && l.len > 1400 && hw >= 7;
      if (!l.den) l.den = 0;
      if (K === 'B' && k >= 3 && k <= 10 && l.den) {
        const D = l.den,
          W = 24,
          n = D[0].length;
        l.lims = [];
        for (let a = 0; a < n; a += W) {
          let t = 0,
            c = 0;
          for (let q = a; q < Math.min(n, a + W); q++) {
            t += (+D[0][q] + +D[1][q]) / 2;
            c++;
          }
          const v = k === 9 || k === 5 || t / c > 6.9 ? 60 : 80,
            o = l.lims[l.lims.length - 1];
          if (!o || o[1] !== v) l.lims.push([a * 40, v]);
        }
      }
      ID[k] = push(l);
    });
    // đường chui dưới cao tốc và lộ dọc kênh ở chỗ cao tốc bắc qua kênh
    const c = ID[CT0],
      cross = (s, an, name, hw, len, kind) => {
        const i = clamp(Math.round(s / c.ds), 2, c.n - 3),
          h = c.h[i] + Math.PI / 2 + an,
          a = [],
          x0 = c.x[i],
          z0 = c.z[i];
        let u0 = -len,
          u1 = len;
        const ok = u => {
          const x = x0 + Math.sin(h) * u,
            z = z0 + Math.cos(h) * u;
          return water(x, z) > (kind === 'x' ? 1.4 : -30) && !Z.near(x, z, 9).some(q => q.l.kind !== 'C' && Math.abs(u) > 14);
        };
        for (const sg of [-1, 1])
          for (let u = 0; u <= len; u += 6)
            if (!ok(u * sg)) {
              if (sg < 0) u0 = -u + 6;
              else u1 = u - 6;
              break;
            }
        if (u1 - u0 < 90) return;
        for (let u = u0; u <= u1; u += 10) a.push(x0 + Math.sin(h) * u, z0 + Math.cos(h) * u);
        if (a.length > 5)
          push(
            head({
              ...fast(a, 2, 0),
              ds: 2,
              name,
              hw,
              kind,
              med: 0,
              lim: kind === 'x' ? 30 : 50,
              den: kind === 'B' ? ['3', '3'].map(v => v.repeat(Math.ceil((u1 - u0) / 40) + 1)) : 0,
            }),
          );
      };
    for (const [s, an, n] of UNDER) cross(s, an, n, 3.4, 340, 'B');
    let odd = 0;
    for (let i = 3; i < c.n - 3; i++)
      if (water(c.x[i], c.z[i]) < 0) {
        let b = i;
        while (b < c.n - 3 && water(c.x[b + 1], c.z[b + 1]) < 0) b++;
        const W = (b - i) * c.ds;
        if (W > 13 && W < 70) {
          const m = (i + b) >> 1,
            d = dirOf(c.x[m], c.z[m]);
          if (d != null) {
            const s = odd++ % 2 ? i * c.ds - 9 : b * c.ds + 9;
            cross(s, wrapA(d - c.h[m] - Math.PI / 2), '', 2.1, 150, 'x');
          }
        }
        i = b;
      }
    for (const [k, a] of Object.entries(SG.sides)) stubs(+k, a);
    ties();
  }
  const dirOf = (x, z) => {
    let b = 1e9,
      h = null;
    for (const c of Z.CRK)
      if (c.sg)
        for (let i = 0; i < c.p.length - 1; i++) {
          const q = (c.p[i].x - x) ** 2 + (c.p[i].z - z) ** 2;
          if (q < b) {
            b = q;
            h = Math.atan2(c.p[i + 1].x - c.p[i].x, c.p[i + 1].z - c.p[i].z);
          }
        }
    if (h != null) while (h < 0) h += Math.PI;
    return h;
  };
  const SNAME = {
    3: [
      [9350, 1, 'Đường tỉnh 905'],
      [14300, -1, 'Đường tỉnh 908'],
      [14860, 1, 'Phú Lộc – Bàu Gốc'],
    ],
    6: [
      [3500, 1, 'Đường tỉnh 864'],
      [12000, -1, 'Đường tỉnh 861'],
      [23450, -1, 'Đường tỉnh 869'],
      [26900, 1, 'Đường tỉnh 875'],
      [34400, 1, 'Đường tỉnh 875B'],
      [38050, 1, 'Đường tỉnh 868'],
      [45250, 1, 'Đường tỉnh 874B'],
      [48450, 1, 'Dưỡng Điềm'],
      [52950, 1, 'Đường tỉnh 876'],
      [53400, -1, 'Đường tỉnh 867'],
      [58900, -1, 'Đường tỉnh 870'],
      [58900, 1, 'Đường tỉnh 870'],
      [71150, -1, 'Đường tỉnh 866'],
      [72900, 1, 'Đường tỉnh 878B'],
      [77300, -1, 'Vành đai Tân An'],
    ],
    8: [
      [2950, 1, 'Đường tỉnh 833C'],
      [6500, -1, 'Đường tỉnh 818'],
      [9950, 1, 'Đường tỉnh 832'],
      [17000, 1, 'Đường tỉnh 835'],
      [22200, 1, 'Đường tỉnh 826'],
    ],
  };
  function stubs(k, A) {
    // lộ ngang đọc từ ảnh: làm thật đoạn đầu cho xe rẽ vào được
    const p = Z.lines[ID[k]],
      pi = ID[k],
      r = rng(k * 71 + 5),
      N = SNAME[k] || [],
      list = A.map(([s, side]) => ({ s, side }));
    for (const [s, side, n] of N) {
      const o = list
        .filter(q => q.side === side && Math.abs(q.s - s) < 160)
        .sort((a, b) => Math.abs(a.s - s) - Math.abs(b.s - s))[0];
      if (o) o.n = n;
      else list.push({ s, side, n });
    }
    for (const q of list) {
      const i = clamp(Math.round(q.s / p.ds), 6, p.n - 7),
        hw = q.n ? 3.2 : 1.9 + r() * 0.8,
        L = q.n ? 260 : 80 + r() * 60,
        h = p.h[i] - ((q.side * Math.PI) / 2) * -1 + (r() - 0.5) * 0.16,
        hd = p.h[i] + (q.side > 0 ? -Math.PI / 2 : Math.PI / 2) + (r() - 0.5) * 0.16,
        a = [p.x[i], p.z[i]],
        bend = (r() - 0.5) * 0.004;
      void h;
      let e = 0;
      for (let u = 6; u <= L; u += 6) {
        const g = hd + bend * u,
          x = p.x[i] + Math.sin(g) * u,
          z = p.z[i] + Math.cos(g) * u;
        if (Z.waterAt(x, z) < hw + 2 || (u > p.hw + 4 && Z.near(x, z, 26).some(o => o.li !== pi && o.e < o.l.hw + hw + 4))) break;
        a.push(x, z);
        e = u;
      }
      if (e < p.hw + 24) continue;
      const l = head({
        ...fast(a, 2, 0),
        ds: 2,
        name: q.n || '',
        hw,
        kind: q.n ? 'B' : 'x',
        med: 0,
        lim: q.n ? 50 : 30,
        den: q.n ? ['6', '6'].map(v => v.repeat(9)) : 0,
        stub: { li: pi, i },
      });
      push(l);
    }
  }
  // Đầu nhánh rẽ: nhập song song vào làn phải, hoặc chạm vuông góc thì nối thẳng vào tim đường
  function ties() {
    Z.lines.forEach((l, li) => {
      if (!l.sg || (l.kind !== 'R' && l.kind !== 'r')) return;
      Z.unput(li);
      for (const e of [0, l.n - 1]) {
        const x = l.x[e],
          z = l.z[e],
          hd = l.h[e];
        let b = null;
        for (const q of Z.near(x, z, 60, li)) {
          if (
            !q.l.neu ||
            q.l.stub ||
            q.l.kind === 'R' ||
            q.l.kind === 'x' ||
            (q.l.kind === 'C' && Math.cos(hd - q.l.h[q.i]) < 0.3)
          )
            continue;
          const v = q.e - q.l.hw - (q.l.kind === 'r' ? 6 : 0);
          if (v < 37 && (!b || v < b.v)) b = { ...q, v };
        }
        if (!b) {
          if (l.kind === 'r') continue;
          MIEN.log.push('nhánh hở ' + li + ':' + e + ' ' + Math.round(x) + ',' + Math.round(z));
          continue;
        }
        const o = b.l,
          t = Math.cos(hd - o.h[b.i]);
        let j = b.i,
          tx,
          tz,
          par = false;
        if (o.kind === 'r' && (j < 6 || j > o.n - 7)) {
          j = j < 6 ? 0 : o.n - 1;
          tx = o.x[j];
          tz = o.z[j];
        } else if (l.kind === 'R' && Math.abs(t) > 0.8 && (o.kind === 'C' || o.hw > 6)) {
          par = true;
          const s = o.kind === 'C' ? 1 : Math.sign(t),
            d = s * (o.hw - (o.kind === 'C' && o.hw > 5 ? 3.6 : 1.9));
          tx = o.x[j] - Math.cos(o.h[j]) * d + Math.sin(o.h[j]) * b.u;
          tz = o.z[j] + Math.sin(o.h[j]) * d + Math.cos(o.h[j]) * b.u;
        } else {
          tx = o.x[j];
          tz = o.z[j];
        }
        const dx = tx - x,
          dz = tz - z,
          R0 = Math.min(Math.max(par ? 60 : 26, Math.hypot(dx, dz) * 3.4), l.len * 0.46),
          m = Math.round(R0 / l.ds);
        for (let k = 0; k <= m; k++) {
          const i = e ? e - k : k,
            w = 1 - smooth(k / m);
          l.x[i] += dx * w;
          l.z[i] += dz * w;
        }
        if (par) {
          // tim đường chính và tim nhánh lệch nhau vài mét do ảnh: ép nhánh chỉ tách dần ra ngoài, không cắt qua dải phân cách
          const s = o.kind === 'C' ? 1 : Math.sign(t);
          let run = o.hw - (o.kind === 'C' && o.hw > 5 ? 3.6 : 1.9),
            c = 0;
          for (let k = 0; k < l.n * 0.7; k++) {
            const i = e ? e - k : k,
              q = Z.near(l.x[i], l.z[i], 44, li).find(q => q.li === b.li);
            if (!q || Math.abs(Math.cos(l.h[i] - q.l.h[q.i])) < 0.45) break;
            const la = q.d * s;
            if (la > o.hw + l.hw + 2) break;
            if (la < run) {
              l.x[i] -= Math.cos(q.l.h[q.i]) * s * (run - la);
              l.z[i] += Math.sin(q.l.h[q.i]) * s * (run - la);
            } else run = la;
            c = k;
          }
          if (c > 6)
            for (let t = 0; t < 2; t++) {
              const X = boxBlur(Array.from(l.x), 6),
                Q = boxBlur(Array.from(l.z), 6);
              for (let k = 6; k < Math.min(c + 14, l.n - 7); k++) {
                const i = e ? e - k : k;
                l.x[i] = X[i];
                l.z[i] = Q[i];
              }
            }
        }
        LINKS.push({ li, e, lj: b.li, j, par });
      }
      head(l);
      for (let i = 0; i < l.n; i++) Z.put(li, i, l.x[i], l.z[i]);
    });
  }
  // ---------- Cao độ ----------
  function lift(l, li, base, Q, sl, r = 16) {
    const n = l.n,
      y = new Float64Array(n);
    for (let i = 0; i < n; i++) y[i] = base(i * l.ds, i);
    for (const [a, b, H] of Q)
      for (let i = Math.max(0, Math.round(a / l.ds)); i <= Math.min(n - 1, Math.round(b / l.ds)); i++) y[i] = Math.max(y[i], H);
    const st = sl * l.ds;
    for (let i = 1; i < n; i++) y[i] = Math.max(y[i], y[i - 1] - st);
    for (let i = n - 2; i >= 0; i--) y[i] = Math.max(y[i], y[i + 1] - st);
    const e0 = y[0],
      e1 = y[n - 1],
      B = boxBlur(boxBlur(Array.from(y), r), r),
      Y = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const w = smooth(Math.min(i, n - 1 - i) / (r * 2));
      Y[i] = GY + B[i] * w + (i < n / 2 ? e0 : e1) * (1 - w);
    }
    return Y;
  }
  function wets(l, Q, f) {
    const w = (l.w = new Float32Array(l.n));
    for (let i = 0; i < l.n; i++) w[i] = Z.waterAt(l.x[i], l.z[i]);
    for (let i = 0; i < l.n; i++)
      if (w[i] < 0.6) {
        let b = i;
        while (b < l.n - 1 && w[b + 1] < 0.6) b++;
        const BL = ((b - i) / 2) * l.ds,
          m = (i + b) / 2;
        if (BL > 1.5) {
          (l.br ||= []).push({ a: i, b, i: Math.round(m), L: BL + 5 });
          Q.push([Math.max(0, i * l.ds - 7), Math.min(l.len, b * l.ds + 7), f(BL)]);
        }
        i = b;
      }
  }
  const SKIPW = new Set([32, 33, 36, 18]); // đường men theo kênh: chỉ nhấc ở chỗ khai báo
  function heights() {
    const L = Z.lines,
      HB = BL => (BL < 8 ? 1.4 : BL < 14 ? 1.9 : BL < 40 ? 3 : BL < 85 ? 5.2 : 8);
    L.forEach((l, li) => {
      if (!l.sg || l.kind === 'C' || l.kind === 'R') return;
      const Q = [],
        b0 = l.kind === 'x' ? 0.13 : l.kind === 'r' ? 0.2 : 0.16 + l.hw * 0.004 + (li % 4) * 0.007;
      wets(l, Q, HB);
      if (l.key === 33) Q.length = 0;
      else
        for (const [a, b, H] of l.ups || [])
          if (H) {
            for (let k = Q.length; k--;) if (H > 20 && Math.abs((Q[k][0] + Q[k][1]) / 2 - (a + b) / 2) < 1300) Q.splice(k, 1);
            Q.push([a, b, H]);
          }
      l.y = Q.length
        ? lift(l, li, () => b0, Q, l.hw > 6 ? 0.036 : 0.045, l.ups?.some(q => q[3]) ? 34 : 12)
        : new Float64Array(l.n).fill(GY + b0);
      if (l.key === 33)
        for (let i = 0; i < l.n; i++) {
          const s = i * l.ds;
          l.y[i] = GY + b0 - 9 * smooth((s - 60) / 240) * smooth((1500 - s) / 260);
        }
      wetOf(l);
    });
    {
      const p = L[ID[1]],
        y1 = p.y[p.n - 1] - GY;
      for (const li of CA) {
        const l = L[li],
          Q = [],
          S = s => (l.dir > 0 ? s - l.s0 : l.s0 - s),
          put = (a, b, H) => {
            const u = S(a),
              v = S(b),
              p = Math.min(u, v),
              q = Math.max(u, v);
            if (q > 0 && p < l.len) Q.push([p, q, H]);
          };
        wets(l, Q, BL => (BL < 5 ? 2.8 : BL < 40 ? 5.4 : BL < 100 ? 12 : 13));
        if (l.dir > 0 === l.s0 < 1) {
          const a = l.dir > 0 ? 0 : l.len;
          Q.push([a, a, y1]);
        }
        put(23880, 24120, 35);
        put(108300, 120300, 6.8);
        put(79650, 80050, 6.8);
        put(78000, 78000, 1.5);
        for (let i = 0; i < l.n; i++)
          for (const q of Z.near(l.x[i], l.z[i], 3.2, li))
            if (q.l.sg && q.l.kind !== 'C' && q.l.kind !== 'R' && !q.off) {
              const s = i * l.ds,
                w = q.l.hw / Math.max(0.4, Math.abs(Math.sin(q.l.h[q.i] - l.h[i]))) + 5;
              if (q.li !== ID[8] && q.li !== ID[9] && q.li !== ID[31] && !(q.li === ID[1]))
                Q.push([Math.max(0, s - w), Math.min(l.len, s + w), q.l.y[q.i] - GY + 5.9]);
            }
        const end = l.dir > 0 ? l.s0 + l.len > CLEN - 9 : l.s0 > CLEN - 9;
        l.y = lift(l, li, s => 0.2 + 1.5 * (end ? smooth(((l.dir > 0 ? l.len - s : s) - 30) / 260) : 1), Q, 0.034, 13);
        wetOf(l);
      }
    }
    L.forEach((l, li) => {
      if (!l.sg || l.kind !== 'R') return;
      const n = l.n - 1,
        E = [0, n].map(e => {
          const k = LINKS.find(q => q.li === li && q.e === e),
            o = k && L[k.lj];
          if (!o || !o.y) return { m: 0, y: GY + 0.18 };
          if (!k.par) return { m: 0, y: o.y[k.j] - 0.01 };
          const F = [];
          for (let q = 0; q < n * 0.45; q++) {
            const i = e ? n - q : q,
              a = Z.near(l.x[i], l.z[i], o.hw + 3, li).find(p => p.li === k.lj);
            if (!a) break;
            F.push(o.y[a.i] - 0.035);
          }
          return { m: Math.max(0, F.length - 1), y: F[F.length - 1] ?? o.y[k.j] - 0.035, F };
        }); // phần còn chồng lên đường chính thì đi sát mặt đường đó
      l.y = new Float64Array(l.n);
      const [A, B] = E,
        a = A.m,
        b = n - B.m;
      for (let i = 0; i <= n; i++)
        if (i <= a && A.F) l.y[i] = A.F[i];
        else if (i >= b && B.F) l.y[i] = B.F[n - i];
        else {
          let t = (i - a) / Math.max(1, b - a);
          if (l.dip) t = Math.min(1, t / 0.5);
          l.y[i] = A.y + (B.y - A.y) * (l.dip ? smooth(t) : t);
        }
      for (let t = 0; t < 2; t++) {
        const Y = boxBlur(Array.from(l.y), 9);
        for (let i = Math.max(1, a - 6); i <= Math.min(n - 1, b + 6); i++) {
          const w = Math.min(1, Math.min(i, n - i) / 9);
          l.y[i] += (Y[i] - l.y[i]) * w;
        }
      }
      wetOf(l);
    });
  }
  const wetOf = l => {
    l.wet = new Uint8Array(l.n);
    for (let i = 0; i < l.n; i++) if ((l.w && l.w[i] < 1.5 && l.y[i] - GY > 0.8) || l.y[i] - GY > 3.3) l.wet[i] = 1;
  };
  // ---------- Nút giao trong lưới dẫn đường ----------
  function nodes(addN) {
    const L = Z.lines;
    for (const k of LINKS) {
      const l = L[k.li];
      addN(l.x[k.e], l.z[k.e], [
        [k.li, k.e],
        [k.lj, k.j],
      ]);
    }
    L.forEach((l, li) => {
      if (l.stub)
        addN(l.x[0], l.z[0], [
          [li, 0],
          [l.stub.li, l.stub.i],
        ]);
    });
    const A = CA,
      end = (li, e) => [li, e ? L[li].n - 1 : 0],
      q = L[ID[1]];
    addN(q.x[q.n - 1], q.z[q.n - 1], [[ID[1], q.n - 1], end(A[0], 0), end(A[3], 1)], 9);
    for (const [a, b] of [
      [A[0], A[1]],
      [A[2], A[3]],
    ])
      addN(L[b].x[0], L[b].z[0], [end(a, 1), end(b, 0)]);
    const p = L[ID[8]];
    addN(p.x[p.n - 1], p.z[p.n - 1], [[ID[8], p.n - 1], [ID[9], 0], [ID[31], 0], end(A[1], 1), end(A[2], 0)], 12);
  }
  const RB = () => {
    const e = (k, a) => {
      const l = Z.lines[ID[k]],
        i = a ? l.n - 1 : 0;
      return [l.x[i], l.z[i]];
    };
    return [
      [...e(0, 1), 50, 26],
      [...e(3, 1), 33, 15],
      [...e(4, 1), 33, 15],
      [...e(5, 1), 33, 15],
      [...e(6, 1), 32, 14],
      [...e(7, 1), 34, 16],
      [...e(22, 1), 24, 9],
      [...e(39, 1), 36, 14],
      [...e(40, 1), 33, 13],
      [...e(46, 1), 36, 14],
      [...e(44, 1), 40, 18],
      [...e(56, 0), 36, 14],
    ];
  };

  // ---------- Hình: cầu, lan can, trụ ----------
  const RAIL = '#b9c0c4',
    CON = '#cfcabc',
    K = TN.kit;
  function edge(X, l, i, k, hw, P) {
    // mép cầu: gờ bê tông, tay vịn, dầm biên
    const { B } = X,
      pr = (d, y) => [P(i, k * d, y), P(i + 1, k * d, y)],
      face = (a, b, c) => {
        const [p, q] = a,
          [r, t] = b;
        k > 0 ? B.quad(q, p, r, t, c) : B.quad(p, q, t, r, c);
      },
      a = pr(hw, 0),
      b = pr(hw + 0.06, 0.6),
      c = pr(hw + 0.34, 0.6),
      d = pr(hw + 0.4, -1.15);
    face(a, b, '#dedacd');
    face(b, c, '#e6e2d6');
    {
      const [p, q] = c,
        [r, t] = d;
      k > 0 ? B.quad(r, t, q, p, CON) : B.quad(t, r, p, q, CON);
    }
    const u = pr(hw + 0.2, 0.98),
      v = pr(hw + 0.2, 1.08);
    B.quad(u[0], u[1], v[1], v[0], RAIL);
    B.quad(u[1], u[0], v[0], v[1], RAIL);
    if (i % (l.ds > 3 ? 1 : 2) === 0) {
      const p = P(i, k * (hw + 0.2), 0.82);
      B.box(0.1, 0.5, 0.1, RAIL, ...p);
    }
  }
  function under(X, l, li, a, e, P) {
    // mặt dưới cầu và trụ
    const { B } = X,
      hw = l.hw,
      st = Math.max(1, Math.round(36 / l.ds));
    for (let i = a; i < e; i++) {
      if (!l.wet[i] || l.y[i] - GY < 0.9) continue;
      const w = hw + 0.4;
      B.quad(P(i, -w, -1.15), P(i, w, -1.15), P(i + 1, w, -1.15), P(i + 1, -w, -1.15), '#98948a');
      if (i % st !== st >> 1 || (l.y[i] - GY < 2 && !(l.w && l.w[i] < 0))) continue;
      if (l.free?.some(([p, q]) => i * l.ds > p && i * l.ds < q)) continue;
      const y = l.y[i] - 1.15,
        y0 = GY - 4.5,
        p = P(i, 0, 0);
      if (
        Z.near(p[0], p[2], 24, li).some(
          q => q.l.y[q.i] < l.y[i] - 2.5 && q.e < q.l.hw + (q.l.kind === 'C' ? 0 : 1.6) && !(q.l.kind === 'C' && l.kind === 'C'),
        )
      )
        continue;
      const cap = Math.min(1.5, (y - GY) * 0.3);
      B.box(hw * 1.7, cap, 1.7, '#b7b3a7', p[0], y - cap / 2, p[2], l.h[i]);
      for (const d of hw > 6 ? [-hw * 0.55, hw * 0.55] : [0]) {
        const q = P(i, d, 0),
          H = y - cap - y0;
        B.box(hw > 6 ? 1.7 : 2.1, H, 1.5, '#aeaa9e', q[0], y0 + H / 2, q[2], l.h[i]);
      }
    }
  }
  // ---------- Hình: cao tốc ----------
  const ASP = '#75767a',
    GRASS = '#7f9a4a';
  function cseg(X, li, a, e) {
    const l = Z.lines[li],
      { B, D, V, G, L, W } = X,
      hw = l.hw,
      A2 = hw > 5,
      sh = A2 ? 2.7 : 0.5,
      P = (i, d, y) => [l.x[i] - Math.cos(l.h[i]) * d, l.y[i] + y, l.z[i] + Math.sin(l.h[i]) * d],
      strip = (Q, i, d0, d1, y0, y1, c, m = 0) => {
        const s0 = i * l.ds,
          s1 = s0 + l.ds,
          t = m ? [s0 / m, d1 / m, s1 / m, d0 / m] : null;
        Q.quad(P(i, d1, y1), P(i + 1, d1, y1), P(i + 1, d0, y0), P(i, d0, y0), c, t);
      },
      both = (p, q, r, t, c) => B.quad(p, q, r, t, c).quad(q, p, t, r, c);
    const mid = (-hw + 0.5 + hw - sh) / 2,
      A = l.dir > 0,
      S = i => (A ? l.s0 + i * l.ds : l.s0 - i * l.ds);
    for (let i = a; i < e; i++) {
      strip(V, i, -hw, hw, 0, 0, ASP, 6);
      strip(B, i, -hw + 0.3, -hw + 0.42, 0.014, 0.014, '#e6c063');
      strip(B, i, hw - sh - 0.06, hw - sh + 0.07, 0.014, 0.014, '#efeee8');
      if (i % 3 === 0) strip(B, i, mid - 0.07, mid + 0.07, 0.014, 0.014, '#efeee8');
      if (A2 && i % 5 === 0) {
        const p = P(i, hw - 0.25, 0.03);
        B.box(0.12, 0.05, 0.12, '#e0a100', ...p);
      }
      const deck = l.wet[i] || l.wet[i + 1];
      strip(B, i, -hw - 0.62, -hw, -0.01, 0, '#a9a69c');
      if (A) {
        const g = -hw - (A2 ? 0.6 : 0.55);
        B.quad(P(i, g + 0.28, -0.01), P(i + 1, g + 0.28, -0.01), P(i + 1, g + 0.09, 0.86), P(i, g + 0.09, 0.86), '#d5d2c7')
          .quad(P(i + 1, g - 0.28, -0.01), P(i, g - 0.28, -0.01), P(i, g - 0.09, 0.86), P(i + 1, g - 0.09, 0.86), '#d5d2c7')
          .quad(P(i, g + 0.09, 0.86), P(i + 1, g + 0.09, 0.86), P(i + 1, g - 0.09, 0.86), P(i, g - 0.09, 0.86), '#e3e0d6');
        if (i % 3 === 0) {
          const p = P(i, g, 1.12);
          B.box(0.5, 0.5, 0.04, '#3f7f5a', p[0], p[1], p[2], l.h[i]);
        }
      }
      const o = P(i, hw + 0.9, 0),
        o2 = P(i + 1, hw + 0.9, 0),
        open = Z.near(o[0], o[2], 13, li).some(
          q => (q.l.kind === 'R' || q.l.kind === 'B') && Math.abs(q.l.y[q.i] - l.y[i]) < 1.2 && q.e < q.l.hw + 0.5,
        );
      void o2;
      if (open) continue;
      if (deck) {
        edge(X, l, i, 1, hw, P);
        continue;
      }
      const y0 = l.y[i] - GY,
        y1 = l.y[i + 1] - GY,
        w0 = y0 * 1.7 + 0.6,
        w1 = y1 * 1.7 + 0.6;
      strip(D, i, hw, hw + 1, -0.012, -0.04, '#a39c88', 9);
      D.quad(
        [...P(i, hw + 1 + w0, 0)].map((v, k) => (k === 1 ? GY - 0.16 : v)),
        [...P(i + 1, hw + 1 + w1, 0)].map((v, k) => (k === 1 ? GY - 0.16 : v)),
        P(i + 1, hw + 1, -0.04),
        P(i, hw + 1, -0.04),
        GRASS,
        [i * 0.4, 0, i * 0.4 + 0.4, 0.3],
      );
      {
        const u = P(i, hw + 0.42, 0.42),
          v = P(i + 1, hw + 0.42, 0.42),
          U = P(i, hw + 0.42, 0.74),
          T = P(i + 1, hw + 0.42, 0.74);
        both(u, v, T, U, RAIL);
        const p = P(i, hw + 0.5, 0.36);
        B.box(0.12, 0.78, 0.12, '#8b9194', ...p);
      }
    }
    under(X, l, li, a, e, P);
    if (A)
      for (let i = a; i < e; i++)
        if (l.wet[i]) B.quad(P(i, -hw - 1.1, -1.1), P(i, -hw, -1.1), P(i + 1, -hw, -1.1), P(i + 1, -hw - 1.1, -1.1), '#8f8b81');
    // cọc km, biển tốc độ
    const face = (m, i, d, y) => {
      const p = P(i, d, y),
        h = l.h[i] + Math.PI;
      m.position.set(p[0] + Math.sin(h) * 0.05, p[1], p[2] + Math.cos(h) * 0.05);
      m.rotation.y = h;
      G.add(m);
    };
    for (let i = a; i < e; i++) {
      const s0 = S(i),
        s1 = S(i + 1),
        k0 = Math.floor(KM(s0)),
        k1 = Math.floor(KM(s1));
      if (k0 !== k1 && KM(s0) < 131) {
        const n = Math.max(k0, k1);
        face(textPanel(1.5, 0.62, 'Km ' + n, '#1d6b3f'), i, hw + 1.1, 1.5);
        const p = P(i, hw + 1.1, 0.7);
        B.box(0.08, 1.5, 0.08, '#8b9194', ...p);
      }
    }
    for (const [u, v] of [...l.lims, ...Array.from({ length: Math.floor(l.len / 3000) }, (_, q) => [q * 3000 + 1500, null])]) {
      const i = Math.round(Math.max(20, u) / l.ds);
      if (i >= a && i < e) {
        const q = v ?? l.lims.reduce((r, [a0, w]) => (a0 <= u ? w : r), 80),
          p = P(i, hw + 1.25, 1.4);
        face(signMesh({ limit: q }), i, hw + 1.25, 3);
        B.box(0.1, 3.4, 0.1, '#8b9194', ...p);
      }
    }
    if (l.lit?.length)
      for (let i = Math.ceil(a / 10) * 10; i < e; i += 10)
        if (l.lit.some(([u, v]) => S(i) > u && S(i) < v)) {
          const p = P(i, hw + 0.75, 0),
            t = P(i, hw - 1.6, 0);
          B.box(0.2, 10, 0.2, '#8b9194', p[0], p[1] + 5, p[2]).box(
            2.6,
            0.1,
            0.1,
            '#8b9194',
            (p[0] + t[0]) / 2,
            p[1] + 9.9,
            (p[2] + t[2]) / 2,
            l.h[i],
          );
          L.box(1, 0.13, 0.4, '#ffe2b0', t[0], p[1] + 9.8, t[2], l.h[i]);
          W.quad(
            [t[0] - 9, p[1] + 0.1, t[2] + 9],
            [t[0] + 9, p[1] + 0.1, t[2] + 9],
            [t[0] + 9, p[1] + 0.1, t[2] - 9],
            [t[0] - 9, p[1] + 0.1, t[2] - 9],
            '#ffffff',
            [0, 0, 1, 1],
          );
        }
  }
  const SEGN = {
    47: [[2250, 'Xa lộ Hà Nội']],
    114: [
      [0, 'Hoàng Văn Thụ'],
      [650, 'Nguyễn Văn Trỗi'],
      [2560, 'Nam Kỳ Khởi Nghĩa'],
    ],
  };
  const nameOf = (l, i) => {
    if (SEGN[l.key]) {
      let n = l.name;
      for (const [a, t] of SEGN[l.key]) if (i * l.ds >= a) n = t;
      return n;
    }
    if (l.kind !== 'C') return l.name;
    const s = l.dir > 0 ? l.s0 + i * l.ds : l.s0 - i * l.ds;
    let n = CNAME[0][1];
    for (const [a, t] of CNAME) if (a <= s) n = t;
    return n;
  };
  // ---------- Cảnh riêng: cầu dây văng, biển chỉ dẫn, trạm thu phí, đèn, hầm ----------
  // Lối ra theo chiều về TP.HCM: [lý trình, chữ, tên]; chiều ngược lại dùng chung danh sách
  const EXITS = [
      [21, ['QL80', 'VĨNH LONG – SA ĐÉC']],
      [28850, ['QL30', 'AN HỮU – CAO LÃNH']],
      [48850, ['CÁI BÈ', 'QUỐC LỘ 1']],
      [63650, ['CAI LẬY', 'QUỐC LỘ 1']],
      [79400, ['TRUNG LƯƠNG', 'MỸ THO – BẾN TRE']],
      [93500, ['QL62', 'TÂN AN – MỘC HÓA']],
      [110150, ['ĐT830', 'BẾN LỨC – ĐỨC HÒA']],
      [120650, ['CHỢ ĐỆM', 'VÕ TRẦN CHÍ']],
    ],
    EXB = [
      [122100, ['CHỢ ĐỆM', 'VÕ TRẦN CHÍ']],
      [110650, ['ĐT830', 'BẾN LỨC – ĐỨC HÒA']],
      [94100, ['QL62', 'TÂN AN – MỘC HÓA']],
      [80700, ['TRUNG LƯƠNG', 'MỸ THO – BẾN TRE']],
      [64250, ['CAI LẬY', 'QUỐC LỘ 1']],
      [49300, ['CÁI BÈ', 'QUỐC LỘ 1']],
      [29750, ['QL30', 'AN HỮU – CAO LÃNH']],
      [350, ['QL1', 'VĨNH LONG – BÌNH MINH']],
    ];
  EXITS[0][0] = 22350;
  const FAR = [
    [-14000, 'CẦN THƠ'],
    [22900, 'VĨNH LONG'],
    [79900, 'TRUNG LƯƠNG'],
    [93800, 'TÂN AN'],
    [110300, 'BẾN LỨC'],
    [123900, 'TP.HCM'],
  ];
  function panel(G, x, y, z, h, w, H, rows, bg) {
    const t = canvasTex(1024, Math.round((1024 * H) / w), (c, W, Q) => {
        c.fillStyle = bg;
        c.fillRect(0, 0, W, Q);
        c.strokeStyle = '#fff';
        c.lineWidth = 12;
        c.strokeRect(14, 14, W - 28, Q - 28);
        c.fillStyle = '#fff';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const n = rows.length;
        rows.forEach((r, i) => {
          c.font = `800 ${(Q / n) * 0.62}px "Barlow Condensed",Arial`;
          c.fillText(r, W / 2, Q * 0.06 + (Q * 0.88 * (i + 0.54)) / n, W * 0.92);
        });
      }),
      m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), new THREE.MeshLambertMaterial({ map: t }));
    m.position.set(x, y, z);
    m.rotation.y = h;
    G.add(m);
  }
  const LT = Array.from({ length: 5 }, () =>
      [0, 1].map(() => ({
        r: new THREE.MeshBasicMaterial({ toneMapped: false }),
        y: new THREE.MeshBasicMaterial({ toneMapped: false }),
        g: new THREE.MeshBasicMaterial({ toneMapped: false }),
      })),
    ),
    sig = (g, ph, ms) => {
      const t = (ms / 1000 + g * 11 + ph * 30) % 60;
      return t < 27 ? 'g' : t < 30 ? 'y' : 'r';
    },
    lamps = ms =>
      LT.forEach((q, g) =>
        q.forEach((m, ph) => {
          const s = sig(g, ph, ms);
          m.r.color.set(s === 'r' ? '#ff2b1c' : '#3a0e0a');
          m.y.color.set(s === 'y' ? '#ffc21a' : '#3a2c08');
          m.g.color.set(s === 'g' ? '#2bff7a' : '#08331a');
        }),
      );
  let TUN = null;
  const inTun = c => TUN && c.q && c.q.li === TUN && c.y < GY - 0.9,
    trench = (x, z) => {
      if (!TUN || x > -118000) return null;
      const l = Z.lines[TUN];
      if (Math.abs(x - l.x[60]) > 2400) return null;
      for (const q of Z.near(x, z, 34)) if (q.li === TUN && !q.off && l.y[q.i] < GY) return l.y[q.i] - 0.7;
      return null;
    };
  function scenes(push) {
    const L0 = Z.lines,
      C = CA.map(i => L0[i]),
      at = (l, i, d, y) => [l.x[i] - Math.cos(l.h[i]) * d, l.y[i] + y, l.z[i] + Math.sin(l.h[i]) * d],
      idx = (l, s) => Math.round((l.dir > 0 ? s - l.s0 : l.s0 - s) / l.ds),
      onC = (dir, s) => C.find(l => l.dir === dir && idx(l, s) > 4 && idx(l, s) < l.n - 5);
    for (const l of C)
      l.lit = [
        [-10, 900],
        [22000, 25300],
        [28700, 30100],
        [48500, 49600],
        [63300, 64600],
        [78000, 81200],
        [93200, 95400],
        [109200, 111200],
        [120000, 124200],
      ];
    const gan = (dir, s, rows) => {
      const l = onC(dir, s);
      if (!l) return;
      const i = idx(l, s),
        p = at(l, i, 0, 0);
      push('gn' + dir + Math.round(s), p[0], p[2], 640, X => {
        const { B, G } = X,
          w = l.hw + 1.4,
          h = l.h[i],
          b = at(l, i, w, 0),
          t = at(l, i, -1.2, 0);
        B.box(0.5, 8.6, 0.5, '#8b9194', b[0], b[1] + 3.6, b[2], h);
        for (const y of [7.7, 6.6]) B.box(w + 1.2, 0.22, 0.22, '#8b9194', (b[0] + t[0]) / 2, b[1] + y, (b[2] + t[2]) / 2, h);
        const q = at(l, i, w / 2 - 0.6, 7),
          r = h + Math.PI;
        panel(G, q[0] + Math.sin(r) * 0.2, q[1], q[2] + Math.cos(r) * 0.2, r, 6.2, 2.9, rows, '#1d6b3f');
        B.box(6.3, 3, 0.1, '#8b9194', q[0], q[1], q[2], h);
      });
    };
    for (const [dir, E] of [
      [1, EXITS],
      [-1, EXB],
    ])
      for (const [s, [a, b]] of E) {
        for (const d of [2000, 1000, 500]) gan(dir, s - dir * d, [a, b, 'LỐI RA  ' + (d >= 1000 ? d / 1000 + ' km' : d + ' m')]);
        gan(dir, s - dir * 60, [a, b, 'LỐI RA  ↗']);
      }
    for (const [dir, A] of [
      [1, [1900, 12000, 25600, 40000, 52000, 71000, 83000, 97000, 113000]],
      [-1, [118600, 104000, 90000, 75500, 57500, 45000, 34500, 18000, 6000]],
    ])
      for (const s of A) {
        const F = dir > 0 ? FAR.filter(q => q[0] > s + 1500) : [...FAR].reverse().filter(q => q[0] < s - 1500),
          R = [F[0], F[1], F[F.length - 1]].filter((q, i, A2) => q && A2.indexOf(q) === i);
        gan(
          dir,
          s,
          R.map(q => q[1] + '   ' + Math.round(Math.abs(q[0] - s) / 1000) + ' km'),
        );
      }
    // trạm thu phí không dừng Thân Cửu Nghĩa, Km51
    for (const dir of [1, -1]) {
      const l = onC(dir, 78350),
        i = idx(l, 78350),
        p = at(l, i, 0, 0);
      push('tp' + dir, p[0], p[2], 700, X => {
        const { B, G, L } = X,
          f = K.frameAt(p[0], p[1], p[2], l.h[i] + Math.PI),
          w = l.hw + 2.6;
        K.bx(B, f, w * 2, 0.8, 10, '#e9ecec', 0, 6.4, 0);
        K.bx(B, f, w * 2 + 0.2, 0.35, 10.2, '#1d6b3f', 0, 5.9, 0);
        for (const z of [-4, 4]) K.bx(B, f, 0.5, 6.4, 0.5, '#d9dee0', -w + 0.5, 3, z);
        K.bx(B, f, 1.4, 2.4, 2.6, '#f4f4f0', -w + 0.8, 1.4, 0);
        K.label(G, f, 0, 7.8, 5.1, w * 1.9, 1.5, 'TRẠM THU PHÍ THÂN CỬU NGHĨA', '#1d6b3f');
        for (const x of [-2, 2]) {
          K.label(G, f, x, 6.35, 5.12, 2, 0.6, 'ETC', '#17803d');
          L.box(1.6, 0.1, 5, '#fff7e6', ...f.v(x, 5.8, 0), f.ry);
        }
      });
    }
    cables(push, C, at, idx);
    boards(push, at);
    lights(push, at);
    tunnel(push, at);
    ends(push, at);
  }
  // Ba cầu dây văng: tháp, dây, dầm chính. sp: nửa nhịp chính; top: cao độ đỉnh tháp so với mặt cầu
  function cables(push, C, at, idx) {
    const q1 = Z.lines[ID[1]],
      q6 = Z.lines[ID[6]],
      c = C[0];
    const mk = (id, l, s, sp, side, top, kind, off, w) => {
      const i0 = Math.round(s / l.ds),
        J = o => clamp(i0 + Math.round(o / l.ds), 1, l.n - 2),
        at2 = (o, d, y) => {
          const i = J(o);
          return at(l, i, off + d, y);
        };
      for (const m of l === c ? [C[0], C[3]] : [l]) {
        const k = m === l ? i0 : m.n - 1 - i0;
        (m.free ||= []).push([k * m.ds - sp - side, k * m.ds + sp + side]);
      }
      for (const e of [-1, 1])
        push(id + e, ...(p => [p[0], p[2]])(at2(e * sp, 0, 0)), 1000, X => {
          const { B, L } = X,
            o0 = e * sp,
            i = J(o0),
            y0 = l.y[i],
            h = l.h[i],
            W = w + 1.4,
            col = '#e4e2da',
            leg = (d0, y0, d1, y1, a0, a1) => {
              const n = 7;
              for (let k = 0; k < n; k++) {
                const t = (k + 0.5) / n,
                  q = at2(o0, d0 + (d1 - d0) * t, 0),
                  H = (y1 - y0) / n;
                B.box(a0 + (a1 - a0) * t, H + 0.1, (a0 + (a1 - a0) * t) * 1.35, col, q[0], y0 + H * (k + 0.5), q[2], h);
              }
            };
          if (kind === 'Y') {
            for (const k of [-1, 1]) {
              leg(k * (W + 1), GY - 6, k * (W + 3.5), y0 - 2, 5.5, 5);
              leg(k * (W + 3.5), y0 - 2, k * 1.7, y0 + top * 0.62, 4.6, 3.6);
            }
            leg(0, y0 + top * 0.6, 0, y0 + top, 6.4, 5.4);
          } else {
            for (const k of [-1, 1]) {
              leg(k * (W + 3), GY - 6, k * (W + 1.4), y0 + top, 5, 3.8);
            }
            for (const y of [y0 - 3, y0 + top * 0.52, y0 + top * 0.93]) {
              const q = at2(o0, 0, 0);
              B.box(W * 2 + 2.6, 4, 3.6, col, q[0], y, q[2], h);
            }
          }
          {
            const q = at2(o0, 0, 0);
            B.box(W * 2 + 12, 5, 16, '#b7b3a7', q[0], GY - 1.5, q[2], h);
          }
          const N = Math.round(sp / 12);
          for (const dr of [-1, 1])
            for (let n = 1; n < N; n++) {
              const u = o0 + dr * (10 + (n * (sp - 12)) / N),
                yt = y0 + top * (kind === 'Y' ? 0.64 + (0.33 * n) / N : 0.55 + (0.36 * n) / N);
              for (const k of [-1, 1]) {
                const a = at2(o0, k * (kind === 'Y' ? 1.2 : W + 1.1), 0),
                  b = at2(u, k * (w + 0.75), 0.7),
                  t = 0.085,
                  A = [a[0], yt, a[2]];
                B.quad(
                  [A[0], A[1] - t, A[2]],
                  [b[0], b[1] - t, b[2]],
                  [b[0], b[1] + t, b[2]],
                  [A[0], A[1] + t, A[2]],
                  '#f1efe6',
                ).quad([b[0], b[1] - t, b[2]], [A[0], A[1] - t, A[2]], [A[0], A[1] + t, A[2]], [b[0], b[1] + t, b[2]], '#f1efe6');
              }
            }
          L.box(1.2, 1, 1.2, '#ff5a3c', ...(q => [q[0], y0 + top + 1, q[2]])(at2(o0, 0, 0)));
        });
    };
    mk('cct', q1, 5450, 275, 230, 118, 'Y', 0, q1.hw);
    mk('cmt', q6, 2690, 175, 150, 84, 'H', 0, q6.hw);
    mk('cm2', c, 24000, 175, 150, 92, 'H', -OFF1, OFF1 + HALF1);
  }
  // Biển trên quốc lộ 1
  const CH = () => {
    let s = 0;
    const O = {};
    for (const k of [3, 4, 5, 6, 7, 8, 9]) {
      O[k] = s;
      s += Z.lines[ID[k]].len;
    }
    return O;
  };
  function boards(push, at) {
    const O = CH(),
      T = [
        [-13500, 'CẦN THƠ'],
        [O[4], 'VĨNH LONG'],
        [O[6] + 8200, 'AN HỮU'],
        [O[6] + 23600, 'CÁI BÈ'],
        [O[6] + 38100, 'CAI LẬY'],
        [O[6] + 63400, 'TRUNG LƯƠNG'],
        [O[7], 'TÂN AN'],
        [O[8] + 12400, 'BẾN LỨC'],
        [O[8] + 22600, 'BÌNH CHÁNH'],
        [O[9] + 3900, 'TP.HCM'],
      ],
      put = (l, i, dir, d, y, w, H, rows, id) => {
        const q = at(l, i, dir * d, 0);
        push(id, q[0], q[2], 420, X => {
          const h = l.h[i] + (dir > 0 ? Math.PI : 0);
          X.B.box(
            0.14,
            y + H / 2,
            0.14,
            '#8b9194',
            q[0] - Math.sin(h) * 0.1,
            q[1] + (y + H / 2) / 2,
            q[2] - Math.cos(h) * 0.1,
            h,
          );
          panel(X.G, q[0], q[1] + y, q[2], h, w, H, rows, '#1f4fa3');
        });
      };
    for (const k of [3, 4, 6, 8]) {
      const l = Z.lines[ID[k]];
      for (let s = 1200; s < l.len - 900; s += 5200)
        for (const dir of [1, -1]) {
          const c = O[k] + s,
            F = dir > 0 ? T.filter(q => q[0] > c + 1500) : [...T].reverse().filter(q => q[0] < c - 1500),
            R = [F[0], F[1], F[F.length - 1]].filter((q, i, A) => q && A.indexOf(q) === i);
          put(
            l,
            Math.round((s + dir * 60) / l.ds),
            dir,
            l.hw + 2.2,
            3.7,
            3.6,
            2,
            R.map(q => q[1] + '  ' + Math.round(Math.abs(q[0] - c) / 1000)),
            'bd' + k + ':' + s + dir,
          );
        }
    }
    const TO = [
      [1, 1080, 1, ['QL91B', 'NAM SÔNG HẬU ↗']],
      [1, 2300, -1, ['TT CẦN THƠ ↗', '↑ CÁI RĂNG']],
      [1, 3500, 1, ['CẦU CẦN THƠ', '2.750 m']],
      [1, 7100, -1, ['CẦU CẦN THƠ', '2.750 m']],
      [1, 8000, 1, ['QL54', 'BÌNH MINH ↗']],
      [1, 10250, 1, ['CAO TỐC TP.HCM ↑', 'QL1 VĨNH LONG ↗']],
      [3, 2700, -1, ['CAO TỐC TP.HCM ↗', '↑ BÌNH MINH']],
      [6, 1500, 1, ['CẦU MỸ THUẬN', '1.535 m']],
      [6, 3900, -1, ['CẦU MỸ THUẬN', '1.535 m']],
      [6, 7900, 1, ['← QL30, CAO TỐC', '↑ CÁI BÈ']],
      [6, 63100, 1, ['MỸ THO →', '← TÂN AN, TP.HCM']],
      [6, 66700, 1, ['← CAO TỐC TP.HCM', '↑ TÂN AN']],
      [6, 79700, 1, ['TRUNG TÂM TÂN AN ↗', '← TP.HCM']],
      [8, 12150, 1, ['← ĐT830, CAO TỐC', '↑ TP.HCM']],
      [9, 2500, 1, ['VÕ VĂN KIỆT, QUẬN 1 ↗', '↑ AN SƯƠNG']],
      [9, 3700, 1, ['BẾN XE MIỀN TÂY →', '↑ AN SƯƠNG']],
    ];
    TO.forEach(([k, s, dir, R], n) => {
      const l = Z.lines[ID[k]];
      put(l, Math.round(s / l.ds), dir, l.hw + 2.4, 4.2, 5, 2, R, 'to' + n);
    });
    for (const k of [1, 3, 4, 6, 7, 8, 9, 10, 11, 51]) {
      const l = Z.lines[ID[k]];
      for (let s = 700; s < l.len - 300; s += 2400)
        for (const dir of [1, -1]) {
          const i = Math.round((s + dir * 25) / l.ds),
            q = at(l, i, dir * (l.hw + 1.5), 0),
            v = l.lims ? l.lims.reduce((r, [a, w]) => (a <= s ? w : r), l.lim) : l.lim;
          push('lm' + k + ':' + s + dir, q[0], q[2], 300, X => {
            const m = signMesh({ limit: v }),
              h = l.h[i] + (dir > 0 ? Math.PI : 0);
            m.position.set(q[0], q[1] + 2.7, q[2]);
            m.rotation.y = h;
            X.G.add(m);
            X.B.box(0.09, 3.2, 0.09, '#8b9194', q[0] - Math.sin(h) * 0.08, q[1] + 1.6, q[2] - Math.cos(h) * 0.08);
          });
        }
    }
  }
  // Chỗ đường còn đi tiếp ngoài đời mà bản đồ chưa làm: rào chắn sọc và bảng báo
  function ends(push, at) {
    Z.lines.forEach((l, li) => {
      if (!l.sg || l.key == null || (l.kind !== 'B' && l.kind !== 't')) return;
      for (const e of [0, l.n - 1]) {
        if (l.nd.some(q => Math.abs(q[0] - e) * l.ds < 14 && Z.nodes[q[1]].ref.size > 1)) continue;
        const s = e ? -1 : 1,
          i = e + s * 2,
          p = at(l, i, 0, 0);
        push('ec' + li + ':' + e, p[0], p[2], 420, X => {
          const f = K.frameAt(p[0], p[1], p[2], l.h[i] + (s > 0 ? 0 : Math.PI)),
            { B, G } = X,
            w = l.hw * 2;
          for (const y of [0.5, 1])
            for (let x = -w / 2; x < w / 2 - 0.2; x += 1)
              K.bx(B, f, 1, 0.3, 0.12, Math.round(x + w / 2) % 2 ? '#ffffff' : '#d8281c', x + 0.5, y, 0);
          for (let x = -w / 2; x <= w / 2; x += 2.5) K.bx(B, f, 0.12, 1.2, 0.3, '#8b9194', x, 0.6, -0.1);
          K.label(G, f, 0, 1.9, 0.05, Math.min(6, w * 0.8), 0.9, 'HẾT ĐOẠN ĐƯỜNG ĐÃ LÀM', '#c8271c');
        });
      }
    });
  }
  // Đèn tín hiệu ở các ngã tư lớn
  function lights(push, at) {
    let g = 0;
    for (const nd of Z.nodes) {
      const R = [...nd.ref].filter(([li]) => {
        const l = Z.lines[li];
        return l.sg && l.kind !== 'C' && l.kind !== 'R' && l.kind !== 'r' && !l.stub && l.hw >= 6;
      });
      const arms = R.reduce((n, [li, i]) => n + (i > 8) + (i < Z.lines[li].n - 9), 0);
      if (
        R.length < 2 ||
        arms < 3 ||
        Z.ISL.some(o => Math.hypot(o.x - nd.x, o.z - nd.z) < 70) ||
        R.some(([li, i]) => Z.lines[li].y[i] - GY > 2 || Z.lines[li].y[i] < GY)
      )
        continue;
      if (nd.z < HCM && !R.some(([li]) => Z.lines[li].hw > 7)) continue;
      const G0 = g++ % 5,
        M0 = R.sort((a, b) => Z.lines[b[0]].hw - Z.lines[a[0]].hw)[0],
        h0 = Z.lines[M0[0]].h[M0[1]];
      for (const [li, i] of R) {
        const l = Z.lines[li],
          ph = Math.abs(Math.sin(l.h[i] - h0)) > 0.5 ? 1 : 0,
          wd = Math.max(...R.filter(q => q[0] !== li).map(q => Z.lines[q[0]].hw)) + 5;
        for (const dir of [1, -1]) {
          const j = i - dir * Math.round(wd / l.ds);
          if (j < 4 || j > l.n - 5) continue;
          (l.lt ||= []).push({ s: j * l.ds, dir, g: G0, ph });
          const q = at(l, j, dir * (l.hw + 0.9), 0);
          push('lt' + li + ':' + i + dir, q[0], q[2], 380, X => {
            const { B, G } = X,
              h = l.h[j] + (dir > 0 ? Math.PI : 0),
              t = at(l, j, dir * (l.hw - 3.2), 0);
            B.box(0.2, 6.4, 0.2, '#6b7276', q[0], q[1] + 3.2, q[2]);
            B.box(4.2, 0.14, 0.14, '#6b7276', (q[0] + t[0]) / 2, q[1] + 6.2, (q[2] + t[2]) / 2, h);
            for (const [p, y] of [
              [q, 3.4],
              [t, 5.7],
            ]) {
              B.box(0.42, 1.25, 0.3, '#22272b', p[0], q[1] + y, p[2], h);
              ['r', 'y', 'g'].forEach((c, k) => {
                const m = new THREE.Mesh(LAMPG, LT[G0][ph][c]);
                m.position.set(p[0] + Math.sin(h) * 0.17, q[1] + y + 0.39 - k * 0.39, p[2] + Math.cos(h) * 0.17);
                m.rotation.y = h;
                G.add(m);
              });
            }
            for (let u = -1; u <= 1; u++) void u;
            const a = at(l, j, dir * (l.med + 0.3), 0.016),
              b = at(l, j, dir * (l.hw - 0.4), 0.016),
              d = [Math.sin(l.h[j]) * 0.4, 0, Math.cos(l.h[j]) * 0.4];
            const w = [
              [a[0], a[1], a[2]],
              [b[0], b[1], b[2]],
              [b[0] + d[0], b[1], b[2] + d[2]],
              [a[0] + d[0], a[1], a[2] + d[2]],
            ];
            dir > 0 ? B.quad(w[1], w[0], w[3], w[2], '#efeee8') : B.quad(w[0], w[1], w[2], w[3], '#efeee8');
          });
        }
      }
    }
  }
  const LAMPG = new THREE.CircleGeometry(0.15, 12);
  LAMPG.userData.shared = true;
  // Hầm sông Sài Gòn: đường dẫn xuống, vỏ hầm kín, đèn trần
  function tunnel(push, at) {
    const l = Z.lines[ID[33]],
      hw = l.hw;
    TUN = ID[33];
    const c0 = 118,
      c1 = 1440,
      st = 40;
    for (let u = 0; u < 1560; u += st) {
      const a = Math.round(u / l.ds),
        e = Math.min(l.n - 1, Math.round((u + st) / l.ds)),
        m = (a + e) >> 1;
      push('hm' + u, l.x[m], l.z[m], 620, X => {
        const { B, L, D } = X,
          p = (i, d, y) => [l.x[i] - Math.cos(l.h[i]) * d, y, l.z[i] + Math.sin(l.h[i]) * d];
        for (let i = a; i < e; i++) {
          const s = i * l.ds,
            cov = s >= c0 && s < c1,
            y = l.y[i],
            y2 = l.y[i + 1],
            T = cov ? 5.6 : 0,
            H = cov ? y + T : GY + 0.9,
            H2 = cov ? y2 + T : GY + 0.9;
          if (y > GY + 0.1 && y2 > GY + 0.1) continue;
          for (const k of [-1, 1]) {
            const w = hw + 0.7,
              A = p(i, k * w, y - 0.2),
              b = p(i + 1, k * w, y2 - 0.2),
              C = p(i + 1, k * w, H2),
              E = p(i, k * w, H),
              c = i % 8 < 4 ? '#d8dcd9' : '#cfd4d1';
            k > 0 ? B.quad(b, A, E, C, c) : B.quad(A, b, C, E, c);
            if (!cov) {
              const q = [
                p(i, k * w, GY + 0.9),
                p(i + 1, k * w, GY + 0.9),
                p(i + 1, k * (w + 0.5), GY + 0.9),
                p(i, k * (w + 0.5), GY + 0.9),
              ];
              k > 0 ? B.quad(q[3], q[2], q[1], q[0], CON) : B.quad(...q, CON);
              const o = [
                p(i, k * (w + 0.5), GY + 0.9),
                p(i + 1, k * (w + 0.5), GY + 0.9),
                p(i + 1, k * (w + 0.5), GY - 0.2),
                p(i, k * (w + 0.5), GY - 0.2),
              ];
              k > 0 ? B.quad(o[3], o[2], o[1], o[0], CON) : B.quad(o[0], o[3], o[2], o[1], CON);
            }
            const g = [
              p(i, k * (w + 0.4), GY + 0.02),
              p(i + 1, k * (w + 0.4), GY + 0.02),
              p(i + 1, k * (w + 24), GY - 0.06),
              p(i, k * (w + 24), GY - 0.06),
            ];
            if (Z.waterAt(g[2][0], g[2][2]) > 2)
              k > 0 ? D.quad(g[3], g[2], g[1], g[0], '#a7a38f', [0, 0, 1, 1]) : D.quad(...g, '#a7a38f', [0, 0, 1, 1]);
          }
          if (cov) {
            const w = hw + 0.7;
            B.quad(p(i, -w, y + T), p(i, w, y + T), p(i + 1, w, y2 + T), p(i + 1, -w, y2 + T), '#8f9492');
            B.quad(p(i, w, y + T + 0.5), p(i, -w, y + T + 0.5), p(i + 1, -w, y2 + T + 0.5), p(i + 1, w, y2 + T + 0.5), '#9aa08c');
            if (i % 5 === 0)
              for (const d of [-hw * 0.5, hw * 0.5]) {
                const q = p(i, d, y + T - 0.15);
                L.box(0.5, 0.1, 2.4, '#fff3d6', q[0], q[1], q[2], l.h[i]);
              }
          }
        }
        for (const [s, r] of [
          [c0, 1],
          [c1, 0],
        ]) {
          const i = Math.round(s / l.ds);
          if (i >= a && i < e) {
            const f = K.frameAt(...p(i, 0, l.y[i]), l.h[i] + (r ? Math.PI : 0));
            K.bx(B, f, hw * 2 + 3, 2.6, 1.2, '#c9c4b6', 0, 6.9, 0);
            K.label(X.G, f, 0, 6.9, 0.65, 17, 1.7, 'HẦM SÔNG SÀI GÒN', '#1f4fa3');
          }
        }
      });
    }
  }
  // ---------- Công trình ----------
  const T8 = (B, f, x, y, z, r, h, c) => {
    const p = f.v(x, y + h / 2, z);
    B.add(TREES.trunk, c, M4(p[0], p[1], p[2], 0, r * 4, h, r * 4));
  };
  const LMS = {
    dinh(X, f, w) {
      const { B, F, G } = X;
      K.yard(B, f, w + 30, -78, 2, '#8aa552');
      K.bx(B, f, 14, 0.1, 44, '#a7a6a0', 0, 0.06, -20);
      {
        const p = f.v(0, 0.3, -24);
        for (let k = 0; k < 24; k++) {
          const a = k * 0.2618;
          B.box(3.2, 0.5, 0.5, '#d8d2c2', p[0] + Math.cos(a) * 12, p[1], p[2] + Math.sin(a) * 12, -a + Math.PI / 2);
        }
        B.add(TREES.trunk, '#6fa8b4', M4(p[0], p[1] - 0.1, p[2], 0, 46, 0.3, 46));
      }
      const H = 21;
      K.shell(F, f, -43, 43, -74, -50, -0.3, H, '#f3f1ea', '#c9c4b6', false);
      K.wall(F, f, -43, 43, 0, 5, -50, '#f3f1ea', 31, 0, 1, 14);
      for (let i = 0; i < 29; i++) K.bx(B, f, 1.3, 11, 0.5, i % 2 ? '#fbf9f2' : '#e6e2d6', -42 + i * 3, 10.8, -49.6);
      for (const y of [5, 16.8, 21]) K.bx(B, f, 88, 0.8, 3, '#fbf9f2', 0, y, -49.6);
      K.bx(B, f, 22, 6, 14, '#f3f1ea', 0, 24, -60);
      K.bx(B, f, 26, 0.7, 18, '#fbf9f2', 0, 27.2, -60);
      K.bx(B, f, 0.2, 12, 0.2, '#d9dee0', 0, 33, -58);
      K.bx(B, f, 3, 2, 0.06, '#c8271c', 1.6, 37.6, -58);
      K.bx(B, f, 24, 0.5, 8, '#fbf9f2', 0, 5.2, -45);
      for (const x of [-10, 10]) K.bx(B, f, 0.6, 5, 0.6, '#f3f1ea', x, 2.5, -42);
      K.fence(B, f, w + 26, 16, '#2f4a3f');
      const r = rng(8);
      for (let i = 0; i < 26; i++) K.shade(B, f, (i % 2 ? 1 : -1) * (24 + r() * 32), -6 - r() * 36, r, 'leaf');
    },
    benthanh(X, f, w, n) {
      const { B, F, G, L } = X,
        h = w / 2;
      K.yard(B, f, w + 10, -76, 6, '#b9b4a2');
      K.shell(F, f, -h, h, -74, -5, -0.3, 6.4, '#eadcae', null, false);
      K.wall(F, f, -h, h, 0, 4.4, -5, '#eadcae', 31, 0, 1, 12);
      for (let i = 0; i < 3; i++)
        K.gable(F, f, -h + (i * w) / 3, -h + ((i + 1) * w) / 3, -74, -5, 6.4, 4.6, '#a4452f', 0.5, true);
      K.bx(B, f, w, 0.8, 2.4, '#d8c890', 0, 4.8, -4.4);
      K.bx(B, f, 15, 9, 9, '#eadcae', 0, 4.5, -4);
      K.bx(B, f, 6.4, 7, 1, '#5b4a33', 0, 3.2, 0.3);
      K.bx(B, f, 9, 6, 7, '#eadcae', 0, 12, -4);
      {
        const p = f.v(0, 12.4, -0.4),
          h2 = f.ry;
        for (let k = 0; k < 1; k++) {
          const m = new THREE.Mesh(new THREE.CircleGeometry(1.7, 24), new THREE.MeshLambertMaterial({ color: '#fbf9f2' }));
          m.position.set(p[0] + Math.sin(h2) * 0.05, p[1], p[2] + Math.cos(h2) * 0.05);
          m.rotation.y = h2;
          G.add(m);
        }
        K.bx(B, f, 0.16, 1.2, 0.1, '#22272b', 0, 12.9, -0.3);
        K.bx(B, f, 0.9, 0.16, 0.1, '#22272b', 0.4, 12.4, -0.3);
      }
      const q = f.v(0, 17.4, -4);
      B.add(TREES.cone, '#a4452f', M4(q[0], q[1], q[2], f.ry + 0.785, 7, 5, 7));
      K.label(G, f, 0, 8.2, 0.56, 13, 1.7, n, '#8f1f1b', '#ffe27a');
    },
    ducba(X, f, w) {
      const { B, F, L } = X,
        br = '#a8573f';
      K.yard(B, f, w + 24, -74, 8, '#b9b4a2');
      K.shell(F, f, -9, 9, -70, -8, -0.3, 19, br, null, false);
      K.gable(F, f, -9, 9, -70, -8, 19, 8, '#8f4a36', 0.4, true);
      K.shell(F, f, -17, 17, -52, -38, -0.3, 15, br, null, false);
      for (const x of [-10.5, 10.5]) {
        K.bx(B, f, 8.4, 36, 8.4, br, x, 18, -5);
        for (const y of [12, 22, 31]) K.bx(B, f, 8.9, 0.6, 8.9, '#d8c7b0', x, y, -5);
        for (const y of [16.6, 26.6]) K.bx(B, f, 2.2, 6, 0.2, '#3a2c26', x, y, -0.75);
        const p = f.v(x, 47, -5);
        B.add(TREES.cone, '#cfd6d8', M4(p[0], p[1], p[2], f.ry + 0.785, 5.6, 22, 5.6));
        K.bx(B, f, 0.3, 3.4, 0.3, '#e9ecec', x, 59, -5);
        K.bx(B, f, 1.5, 0.3, 0.3, '#e9ecec', x, 59.4, -5);
      }
      K.bx(B, f, 12.8, 22, 6, br, 0, 11, -5);
      {
        const p = f.v(0, 14, -1.9),
          m = new THREE.Mesh(new THREE.CircleGeometry(3, 24), new THREE.MeshLambertMaterial({ color: '#4b3a52' }));
        m.position.set(...p);
        m.rotation.y = f.ry;
        X.G.add(m);
      }
      for (const x of [-10.5, 0, 10.5]) K.bx(B, f, 3, 5.6, 0.3, '#3a2c26', x, 2.8, -0.8);
      const q = f.v(0, 0.5, 14);
      B.box(3, 2.4, 3, '#c9c4b6', q[0], q[1] + 0.8, q[2]).box(1.2, 4, 1.2, '#f3f1ea', q[0], q[1] + 4, q[2]);
    },
    buudien(X, f, w, n) {
      const { B, F, G } = X,
        c = '#efcf86',
        h = w / 2;
      K.yard(B, f, w + 6, -36, 8, '#b9b4a2');
      K.shell(F, f, -h, h, -34, 0, -0.3, 12, c, null, false);
      K.gable(F, f, -h, h, -34, 0, 12, 4, '#8a5a44', 0.5, true);
      K.wall(F, f, -h, h, 0, 12, 0, c, 30, 0, 2, 13);
      K.bx(B, f, 17, 15.4, 3, c, 0, 7.7, 0.4);
      K.bx(B, f, 18.4, 1, 3.6, '#fbf4df', 0, 15.6, 0.4);
      K.bx(B, f, 7, 8.4, 0.4, '#4a5d48', 0, 4.6, 2);
      {
        const p = f.v(0, 12.6, 1.98),
          m = new THREE.Mesh(new THREE.CircleGeometry(1.4, 24), new THREE.MeshLambertMaterial({ color: '#fbf9f2' }));
        m.position.set(...p);
        m.rotation.y = f.ry;
        G.add(m);
        K.bx(B, f, 0.12, 1, 0.1, '#22272b', 0, 13, 2.02);
        K.bx(B, f, 0.7, 0.12, 0.1, '#22272b', 0.3, 12.6, 2.02);
      }
      K.label(G, f, 0, 10.2, 1.95, 11, 1, n, '#efcf86', '#5b3a1a');
      for (let x = -h + 4; x < h; x += 6.5) if (Math.abs(x) > 9) K.bx(B, f, 0.7, 12.4, 0.5, '#fbf4df', x, 6.2, 0.2);
    },
    nhahat(X, f, w, n) {
      const { B, F } = X,
        c = '#ead2b8';
      K.yard(B, f, w + 16, -48, 10, '#b9b4a2');
      K.shell(F, f, -w / 2, w / 2, -46, -3, -0.3, 14, c, null, false);
      K.gable(F, f, -w / 2, w / 2, -46, -3, 14, 5, '#8a5a44', 0.4, true);
      K.bx(B, f, w, 15.6, 3, c, 0, 7.8, -1.6);
      for (let k = 0; k < 9; k++) {
        const a = (Math.PI * (k + 0.5)) / 9;
        const p = f.v(Math.cos(a) * 8.6, 9.6 + Math.sin(a) * 8.6, 0);
        B.box(3.4, 1.8, 2.4, '#fbf4e8', p[0], p[1], p[2], f.ry);
      }
      K.bx(B, f, 15, 9.6, 0.4, '#5b4a3a', 0, 5.6, 0);
      for (const x of [-6, 6]) K.bx(B, f, 1.4, 9.6, 1.4, '#fbf4e8', x, 5.2, 0.6);
      for (let k = 0; k < 6; k++) K.bx(B, f, w - 4 - k, 0.3, 1, '#d8d2c2', 0, 0.2 + (5 - k) * 0.3, 1.4 + k * 0.8);
      void n;
    },
    ubnd(X, f, w) {
      const { B, F } = X,
        c = '#f0e3bd',
        h = w / 2;
      K.yard(B, f, w, -28, 8, '#b9b4a2');
      K.shell(F, f, -h, h, -24, 0, -0.3, 12, c, null, false);
      K.wall(F, f, -h, h, 0, 12, 0, c, 30, 0, 2, 14);
      K.gable(F, f, -h, h, -24, 0, 12, 4.6, '#a4452f', 0.6, true);
      for (const x of [-h + 5, 0, h - 5]) {
        K.bx(B, f, x ? 10 : 13, x ? 14 : 16, 3, c, x, x ? 7 : 8, 0.6);
        const p = f.v(x, x ? 17 : 19, 0.4);
        B.add(TREES.cone, '#a4452f', M4(p[0], p[1], p[2], f.ry + 0.785, x ? 7.4 : 5.6, 6, x ? 7.4 : 5.6));
      }
      K.bx(B, f, 5.4, 13, 5.4, c, 0, 22, -3);
      K.bx(B, f, 6.4, 0.8, 6.4, '#fbf4df', 0, 28.6, -3);
      const q = f.v(0, 32, -3);
      B.add(TREES.cone, '#8a5a44', M4(q[0], q[1], q[2], f.ry + 0.785, 3.8, 7, 3.8));
      K.bx(B, f, 0.16, 6, 0.16, '#d9dee0', 0, 38, -3);
      K.bx(B, f, 2.6, 1.7, 0.06, '#c8271c', 1.4, 40, -3);
      for (let i = 0; i < 9; i++) K.bx(B, f, 0.5, 4, 0.4, '#fbf4df', -h + 9 + i * 6.6, 9, 0.3);
    },
    tower(X, f, w, n) {
      const { B, F, L } = X,
        r = rng(w);
      K.yard(B, f, w + 20, -w - 8, 8, '#b9b4a2');
      const sh = (x0, x1, z0, z1, y0, y1, c) => {
        K.shell(F, f, x0, x1, z0, z1, y0, y1, c, '#c9d2d6', false);
        for (const [z] of [[z1]])
          K.wall(
            F,
            f,
            x0,
            x1,
            Math.max(0, y0),
            y1,
            z,
            c,
            31,
            0,
            Math.min(4, Math.round((y1 - y0) / 14)),
            Math.max(1, Math.round((x1 - x0) / 9)),
          );
      };
      if (n === 'bitexco') {
        let y = 0;
        for (let k = 0; k < 12; k++) {
          const u = 18 * (1 - k * 0.045),
            v = 16 * (1 - (k * 0.05) ** 1.4 * 0.7);
          sh(-u, u, -22 - v, -22 + v, y - 0.3, y + 21, k % 2 ? '#a9c3d3' : '#b7cfdc');
          y += 21;
        }
        K.bx(B, f, 24, 2, 20, '#dfe5e8', 8, 190, -6);
        K.bx(B, f, 3, 26, 3, '#dfe5e8', 0, y + 10, -22);
      } else {
        const A = [];
        for (let i = 0; i < 6; i++)
          for (let j = 0; j < 6; j++) {
            const e = Math.max(Math.abs(i - 2.5), Math.abs(j - 2.5)),
              q = r();
            A.push([i, j, e > 2 ? 130 + q * 150 : e > 1 ? 280 + q * 90 : 400 + q * 20]);
          }
        for (const [i, j, H] of A) {
          const s = 8.6,
            x = (i - 2.5) * s,
            z = -30 + (j - 2.5) * s;
          K.shell(
            F,
            f,
            x - s / 2,
            x + s / 2,
            z - s / 2,
            z + s / 2,
            -0.3,
            H,
            (i + j) % 2 ? '#b9c9d2' : '#a7bcc8',
            '#dfe5e8',
            false,
          );
          K.bx(B, f, 0.3, H, 0.3, '#e6edf0', x + s / 2, H / 2, z + s / 2);
        }
        K.bx(B, f, 5, 50, 5, '#dfe5e8', 0, 440, -30);
        L.box(2, 2, 2, '#ff5a3c', ...f.v(0, 466, -30));
      }
    },
    rest(X, f, w, n) {
      const { B, F, G, L } = X,
        r = rng(w + 3);
      K.yard(B, f, w, -48, 2, '#a5a39c');
      const H = K.campus(X, f, w * 0.72, 15, 1, 31, '#fff4d8', '#a4452f', -26);
      K.label(G, f, 0, H + 1.6, -25.4, w * 0.52, 2.2, n, '#8f1f1b', '#ffe27a');
      K.bx(B, f, w * 0.74, 0.3, 7, '#c8453a', 0, 4, -22);
      for (let x = -w * 0.34; x <= w * 0.34; x += 6) K.bx(B, f, 0.25, 4, 0.25, '#d9dee0', x, 2, -19);
      for (const [x, c] of [
        [-w * 0.3, 9],
        [-w * 0.14, 2],
        [w * 0.2, 10],
      ]) {
        const m = new THREE.Mesh(
            c > 7 ? sleeperGeometry() : busGeometry(),
            new THREE.MeshPhongMaterial({ map: (c > 7 ? sleeperTexture : busTexture)(Math.min(c, 9), false), shininess: 60 }),
          ),
          p = f.v(x, 0.15, -10);
        m.position.set(...p);
        m.rotation.y = f.ry + 0.5;
        m.castShadow = true;
        G.add(m);
      }
      for (let i = 0; i < 6; i++) K.car(B, f, w * 0.3 + i * 2.7 - 6, -6, 0, ['#e9e9e6', '#22272b', '#a4a9ad', '#8f1f1b'][i % 4]);
      for (let i = 0; i < 10; i++) {
        const p = f.v(-w * 0.3 + r() * w * 0.6, 0.15, -17 - r() * 5);
        person(B, p[0], p[1], p[2], r() * 6, CLOTHES[Math.floor(r() * 7)]);
      }
      for (const x of [-w * 0.46, w * 0.46]) for (const z of [-6, -20, -36]) K.shade(B, f, x, z, r, 'leaf');
      L.box(w * 0.7, 0.08, 0.4, '#fff3d6', ...f.v(0, 3.8, -20), f.ry);
    },
    monument(X, f, w, n) {
      const { B, G } = X,
        r = rng(5);
      K.yard(B, f, w, -38, 1, '#c3beb0');
      for (let k = 0; k < 4; k++) K.bx(B, f, 20 - k * 4, 0.5, 20 - k * 4, k % 2 ? '#e0dccf' : '#b7b3a7', 0, 0.3 + k * 0.5, -20);
      K.bx(B, f, 5, 5, 4, '#a89c86', 0, 4.6, -20);
      for (const [x, h] of [
        [-1.4, 5],
        [0, 7.4],
        [1.5, 5.6],
      ]) {
        K.bx(B, f, 1.1, h, 1, '#8c7f6a', x, 7 + h / 2, -20);
        const p = f.v(x, 7.5 + h, -20);
        B.add(TREES.blob, '#8c7f6a', M4(p[0], p[1], p[2], 0, 0.6, 0.7, 0.6));
      }
      K.label(G, f, 0, 4.8, -17.95, 4.6, 0.7, n, '#7a3a12', '#ffe27a');
      for (const x of [-w * 0.4, w * 0.4]) for (const z of [-6, -16, -28]) K.shade(B, f, x, z, r, 'areca');
    },
    gate(X, f, w, n) {
      const { B, G } = X;
      for (const [x, W, h] of [
        [0, 6.4, 7],
        [-6, 4, 5.2],
        [6, 4, 5.2],
      ]) {
        for (const k of [-1, 1]) K.bx(B, f, 0.8, h, 0.8, '#d8b45c', x + (k * W) / 2, h / 2, 0);
        K.bx(B, f, W + 1.8, 0.8, 1.4, '#c8453a', x, h + 0.2, 0);
        K.bx(B, f, W + 2.6, 0.4, 2.4, '#a4452f', x, h + 1, 0);
      }
      K.label(G, f, 0, 6.1, 0.5, 5.4, 1, n, '#8f1f1b', '#ffe27a');
    },
  };
  // Đặt công trình sát đường, né mặt đường, sông và công trình khác
  // Khoảng trống trước mặt công trình, chừa tới mép đường để đứng ngoài đường nhìn thấy; [xa nhất, có lát sân]
  const OPEN = {
    dinh: [150, 1],
    benthanh: [60, 1],
    ducba: [72, 1],
    buudien: [52, 1],
    nhahat: [50, 1],
    ubnd: [60, 1],
    tower: [120, 1],
    monument: [60, 1],
    terminal: [130, 0],
    station91: [40, 1],
    hospital: [40, 0],
    mall: [50, 1],
    park91: [30, 0],
  };
  function places(rect, rects, special, cover, log) {
    const FR = [];
    for (const [t, x, z, x1, z1, w, d, n, m] of SG.places) {
      const f0 = K.frameAt(x, GY, z, Math.atan2(x1 - x, z1 - z)),
        bad = f => {
          const r = rect(f, w, d);
          let k = 0;
          for (const [a, b] of cover(r, 9)) {
            if (Z.waterAt(a, b) < 3 || Z.near(a, b, 34).some(q => (q.li < 3 ? q.m < 15 : q.e < q.l.hw + (q.l.stub ? 1 : 4)))) k++;
            else if (
              rects.some(o => {
                const dx = a - o.x,
                  dz = b - o.z,
                  u = dx * o.c - dz * o.s,
                  v = dx * o.s + dz * o.c;
                return Math.abs(u) < o.w / 2 && v < 0 && v > -o.d;
              })
            )
              k++;
          }
          return k;
        };
      let b = null;
      for (const c of [0, 6, 14, 26, 40]) {
        for (let a = 0; a <= 140; a += 10)
          for (const s of a ? [-1, 1] : [1]) {
            const v = f0.v(a * s, 0, -c),
              f = K.frameAt(v[0], GY, v[2], f0.ry),
              k = bad(f) * 100 + a + c * 2;
            if (!b || k < b.k) b = { k, f };
            if (k < 100 && a + c * 2 <= k) {
              a = 999;
              break;
            }
          }
        if (b.k < 100) break;
      }
      if (b.k >= 100) {
        log.push('chật: ' + m);
        if (b.k > 900) continue;
      }
      const f = b.f;
      rects.push(rect(f, w, d));
      special.push({ t, f, w, d, n, m, x: f.x, z: f.z, sg: true });
      FR.push([special[special.length - 1], Math.hypot(x1 - f.x, z1 - f.z)]);
    }
    for (const [q, D0] of FR) {
      const [cap, pave] = OPEN[q.t] || [26, 0],
        W = q.w * 0.92;
      let D = 0;
      for (let u = 4; u <= Math.min(cap, D0); u += 3) {
        const p = q.f.v(0, 0, u);
        if (Z.near(p[0], p[2], 24).some(o => o.e < o.l.hw + 4.5) || Z.waterAt(p[0], p[2]) < 4) break;
        D = u;
      }
      if (D < 5) continue;
      rects.push(rect(K.frameAt(...q.f.v(0, 0, D), q.f.ry), W, D));
      q.fr = [D, W, pave];
    }
    const c = ID[CT0],
      i = Math.round(102150 / c.ds);
    for (const k of [-1, 1]) {
      const o = 46,
        f = K.frameAt(
          c.x[i] - Math.cos(c.h[i]) * k * o,
          GY,
          c.z[i] + Math.sin(c.h[i]) * k * o,
          c.h[i] + (k > 0 ? Math.PI / 2 : -Math.PI / 2),
        );
      rects.push(rect(f, 90, 50));
      special.push({
        t: 'rest',
        f,
        w: 90,
        d: 50,
        n: 'TRẠM DỪNG CHÂN CHÂU THÀNH',
        m: 'Trạm dừng chân Châu Thành',
        x: f.x,
        z: f.z,
        sg: true,
      });
    }
  }
  function square(X, q) {
    // sân, thảm cỏ và hàng cây trước công trình
    const [D, W, pave] = q.fr,
      { B } = X,
      f = q.f,
      r = rng(Math.round(D * 7 + W)),
      g = q.t === 'dinh' || (q.t === 'tower' && q.n !== 'bitexco');
    if (pave) K.yard(B, f, W, 2, D, g ? '#8aa552' : '#b9b4a2');
    if (g) K.yard(B, K.frameAt(f.x, f.y + 0.03, f.z, f.ry), 13, 2, D, '#a7a6a0');
    if (D < 14) return;
    for (const k of [-1, 1])
      for (let u = 9; u < D - 3; u += 9) {
        K.shade(B, f, k * (W / 2 - 3), u, r, 'leaf');
        if (g && W > 60) K.shade(B, f, k * (W / 2 - 14), u + 4, r, 'leaf');
      }
    if (q.t === 'ducba') {
      K.bx(B, f, 1.6, 3.4, 1.6, '#c9c4b6', 0, 1.7, D * 0.55);
      K.bx(B, f, 0.8, 3.6, 0.8, '#eeeae0', 0, 5.2, D * 0.55);
    }
  }
  Object.assign(TN.kit.LM, LMS);
  return {
    add,
    heights,
    nodes,
    RB,
    edge,
    under,
    cseg,
    scenes,
    places,
    square,
    nameOf,
    sig,
    lamps,
    inTun,
    trench,
    chain: CH,
    fast,
    head,
    get ID() {
      return ID;
    },
    get BT() {
      const l = Z.lines[ID[56]];
      return [l.x[0], l.z[0]];
    },
    get CA() {
      return CA;
    },
    get LINKS() {
      return LINKS;
    },
    get CLEN() {
      return CLEN;
    },
    CNAME,
    KM,
    HCM,
    D2,
    get mid() {
      return ID[CT0];
    },
  };
};
MIEN.log = [];
