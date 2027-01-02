// Xe sedan hạng sang cho chế độ đi dạo: vỏ, bánh, khoang lái. Kiểu dáng riêng của game, không theo mẫu xe hay thương hiệu nào.
// Gốc tọa độ là tâm trục sau, z hướng ra đầu xe, x dương là bên trái (bên tài). Đơn vị mét.
const SCAR = {
  WB: 3.1,
  R: 0.355,
  LEN: 5.1,
  W: 0.955,
  REAR: -1.08,
  FRONT: 4.02,
  PAINTS: [
    ['#07090c', 'Đen bóng'],
    ['#e6e8e6', 'Trắng ngọc'],
    ['#8f969b', 'Bạc'],
    ['#0f2140', 'Xanh đêm'],
    ['#4d0d1a', 'Đỏ mận'],
    ['#574536', 'Nâu đồng'],
  ],
};
{
  // đường cong trơn qua các mốc [z, giá trị]
  const curve = K => {
    const n = K.length,
      m = K.map((_, i) => {
        const a = K[Math.max(0, i - 1)],
          b = K[Math.min(n - 1, i + 1)];
        return (b[1] - a[1]) / (b[0] - a[0]);
      });
    return z => {
      if (z <= K[0][0]) return K[0][1];
      if (z >= K[n - 1][0]) return K[n - 1][1];
      let i = 0;
      while (K[i + 1][0] < z) i++;
      const h = K[i + 1][0] - K[i][0],
        t = (z - K[i][0]) / h,
        t2 = t * t,
        t3 = t2 * t;
      return (
        (2 * t3 - 3 * t2 + 1) * K[i][1] +
        (t3 - 2 * t2 + t) * h * m[i] +
        (3 * t2 - 2 * t3) * K[i + 1][1] +
        (t3 - t2) * h * m[i + 1]
      );
    };
  };
  const top = curve([
      [-1.08, 0.83],
      [-1, 0.97],
      [-0.86, 1.035],
      [-0.4, 1.045],
      [0.4, 1],
      [2, 0.975],
      [2.6, 0.955],
      [3.2, 0.885],
      [3.65, 0.79],
      [3.88, 0.69],
      [4, 0.56],
    ]),
    wide = curve([
      [-1.08, 0.7],
      [-1, 0.83],
      [-0.7, 0.925],
      [0, 0.95],
      [1.5, 0.955],
      [3.1, 0.945],
      [3.55, 0.9],
      [3.82, 0.79],
      [3.94, 0.67],
      [4, 0.56],
    ]),
    low = curve([
      [-1.08, 0.46],
      [-1, 0.33],
      [-0.75, 0.22],
      [3.5, 0.19],
      [3.85, 0.21],
      [4, 0.32],
    ]);
  const roof = curve([
    [-0.74, 1.03],
    [-0.4, 1.17],
    [0, 1.325],
    [0.4, 1.42],
    [0.9, 1.462],
    [1.35, 1.452],
    [1.72, 1.385],
    [2.14, 1.205],
    [2.64, 0.955],
  ]);
  const FX = [0, 0.6, 0.62, 0.86, 0.965, 1, 1, 0.99, 0.972, 0.93, 0.86, 0.6, 0.3, 0],
    FY = [0, 0, 0, 0, 0.07, 0.3, 0.5, 0.68, 0.8, 0.915, 0.985, 1.01, 1.025, 1.03],
    ARCH = 0.415;
  const arch = z => {
    let y = 0;
    for (const a of [0, SCAR.WB]) {
      const d = Math.abs(z - a);
      if (d < ARCH) y = Math.max(y, SCAR.R + Math.sqrt(ARCH * ARCH - d * d) * 0.98);
    }
    return y;
  };
  const ring = z => {
    const yb = low(z),
      yt = top(z),
      w = wide(z),
      ya = arch(z);
    return FX.map((f, j) => {
      let y = yb + (yt - yb) * FY[j];
      if (ya && j >= 2 && j <= 9) y = Math.max(y, ya + (j - 2) * 0.0015);
      return [f * w, y];
    });
  };
  // bề ngang thân xe ở (z, y), để dán tay nắm cửa, đường ráp cửa
  const sideX = (z, y) => {
    const q = ring(z);
    for (let j = 4; j < 10; j++)
      if (q[j + 1][1] >= y) {
        const t = (y - q[j][1]) / Math.max(1e-4, q[j + 1][1] - q[j][1]);
        return q[j][0] + (q[j + 1][0] - q[j][0]) * clamp(t, 0, 1);
      }
    return q[10][0];
  };
  const mesh = (P, I) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    return g;
  };
  function hull() {
    const Z = [];
    for (let z = -1.08; z < 4; z += 0.1) Z.push(z);
    for (const a of [0, SCAR.WB]) for (let u = -ARCH; u <= ARCH + 0.001; u += ARCH / 11) Z.push(a + u);
    Z.push(-1.04, -0.97, 3.9, 3.97, 4);
    Z.sort((a, b) => a - b);
    const zs = Z.filter((z, i) => !i || z - Z[i - 1] > 0.008),
      P = [],
      paint = [],
      dark = [],
      n = FX.length,
      m = n * 2 - 1;
    for (const z of zs) {
      const q = ring(z);
      for (let j = 0; j < m; j++) {
        const k = j < n ? j : m - 1 - j,
          s = j < n ? 1 : -1;
        P.push(q[k][0] * s, q[k][1], z);
      }
    } // j: 0 giữa gầm, sang trái, qua nắp, sang phải rồi về gầm
    for (let i = 0; i < zs.length - 1; i++)
      for (let j = 0; j < m - 1; j++) {
        const a = i * m + j,
          b = a + 1,
          c = a + m,
          d = c + 1,
          k = j < n - 1 ? j : m - 2 - j;
        if (k > 9 && zs[i] > -0.62 && zs[i + 1] < 2.5) continue;
        (k < 4 ? dark : paint).push(a, b, c, b, d, c);
      } // chừa trống khoang người ngồi

    const cap = (i, s) => {
      for (let j = 0; j < n - 1; j++) {
        const a = i * m + j,
          b = a + 1,
          c = i * m + (m - 1 - j),
          d = c - 1;
        s > 0 ? paint.push(a, b, c, b, d, c) : paint.push(a, c, b, b, c, d);
      }
    };
    cap(zs.length - 1, 1);
    cap(0, -1);
    return { P, paint, dark };
  }
  function cage() {
    // khoang kính và nóc
    const zs = [];
    for (let z = -0.74; z <= 2.641; z += 0.0845) zs.push(Math.min(2.64, z));
    const P = [],
      paint = [],
      glass = [],
      black = [],
      n = 9,
      m = n * 2 - 1;
    for (const z of zs) {
      const yb = top(z) - 0.035,
        yr = Math.max(roof(z), yb + 0.004),
        h = yr - yb,
        wb = wide(z) * 0.865,
        wt = wb - 0.2 * Math.min(1, h / 0.47),
        q = [
          [wb, yb],
          [wb - (wb - wt) * 0.22, yb + h * 0.3],
          [wb - (wb - wt) * 0.52, yb + h * 0.6],
          [wt + 0.012, yb + h * 0.87],
          [wt - 0.035, yb + h * 0.955],
          [wt * 0.82, yr - h * 0.012],
          [wt * 0.5, yr],
          [wt * 0.22, yr + 0.004],
          [0, yr + 0.005],
        ];
      for (let j = 0; j < m; j++) {
        const k = j < n ? j : m - 1 - j;
        P.push(q[k][0] * (j < n ? 1 : -1), q[k][1], z);
      }
    }
    for (let i = 0; i < zs.length - 1; i++)
      for (let j = 0; j < m - 1; j++) {
        const a = i * m + j,
          b = a + 1,
          c = a + m,
          d = c + 1,
          k = j < n - 1 ? j : m - 2 - j,
          z = (zs[i] + zs[i + 1]) / 2,
          side = k < 3;
        const T = side
          ? z > -0.2 && z < 2.42
            ? Math.abs(z - 0.94) < 0.045
              ? black
              : glass
            : paint
          : k < 5
            ? paint
            : z > 1.5 || (z < 0.08 && z > -0.66)
              ? glass
              : z > 0.3 && z < 1.38 && k > 4
                ? black
                : paint;
        T.push(a, b, c, b, d, c);
      }
    return { P, paint, glass, black };
  }
  let env = null;
  SCAR.env = gl => {
    // trời, đường chân trời và vệt sáng để nước sơn phản chiếu
    if (env) return env;
    const t = canvasTex(512, 256, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      for (const [a, b] of [
        [0, '#5d8fc4'],
        [0.3, '#a9c9e2'],
        [0.47, '#f4f6f4'],
        [0.5, '#cfd2c8'],
        [0.52, '#5e6156'],
        [0.7, '#3b3d3a'],
        [1, '#232423'],
      ])
        g.addColorStop(a, b);
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.95)';
      for (const x of [70, 300]) {
        c.beginPath();
        c.ellipse(x, 52, 62, 15, 0, 0, 7);
        c.fill();
      }
      const r = rng(3);
      for (let i = 0; i < 60; i++) {
        c.fillStyle = ['#7c8a7a', '#a39d8e', '#5c6b52', '#c9c4b6'][i % 4];
        const q = 5 + r() * 15;
        c.fillRect(r() * w, 128 - q, 8 + r() * 22, q);
      }
    });
    t.mapping = THREE.EquirectangularReflectionMapping;
    const p = new THREE.PMREMGenerator(gl);
    env = p.fromEquirectangular(t).texture;
    p.dispose();
    return env;
  };
  class SedanModel {
    constructor(gl, ci, fine) {
      const e = SCAR.env(gl),
        M = (o, C = THREE.MeshStandardMaterial) => DH.shine(new C({ envMap: e, ...o }));
      this.m = {
        paint: fine
          ? M({ metalness: 0.35, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.04 }, THREE.MeshPhysicalMaterial)
          : M({ metalness: 0.5, roughness: 0.2 }),
        glass: M({ color: '#0a1013', metalness: 0.2, roughness: 0.04, transparent: true, opacity: 0.8 }),
        chrome: M({ color: '#dfe3e6', metalness: 1, roughness: 0.14 }),
        rim: M({ color: '#b4babf', metalness: 0.9, roughness: 0.25, vertexColors: true }),
        dark: new THREE.MeshLambertMaterial({ color: '#0d0f11' }),
        gloss: M({ color: '#0a0b0d', metalness: 0.1, roughness: 0.12 }),
      };
      this.g = new THREE.Group();
      this.body = new THREE.Group();
      this.ext = new THREE.Group();
      this.g.add(this.body);
      this.body.add(this.ext);
      const add = (g, m, sh, to = this.ext) => {
          const q = new THREE.Mesh(g, m);
          q.castShadow = !!sh;
          to.add(q);
          return q;
        },
        H = hull(),
        K = cage(),
        part = (P, I) => mesh(P, I); // mỗi nhóm mặt một vật liệu, pháp tuyến tính chung nên mép vẫn liền
      const whole = mesh(H.P, [...H.paint, ...H.dark]),
        use = I => {
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', whole.attributes.position);
          g.setAttribute('normal', whole.attributes.normal);
          g.setIndex(I);
          return g;
        };
      add(use(H.paint), this.m.paint, true);
      add(use(H.dark), this.m.dark);
      this.top = new THREE.Group();
      this.ext.add(this.top);
      add(part(K.P, K.paint), this.m.paint, true, this.top);
      this.glass = add(part(K.P, K.glass), this.m.glass, false, this.top);
      add(part(K.P, K.black), this.m.gloss, true, this.top);
      // chi tiết mạ và nhựa đen
      const C = new Batch(),
        D = new Batch(),
        strip = (B, z0, z1, y, h, o, n = 14) => {
          for (const s of [-1, 1])
            for (let i = 0; i < n; i++) {
              const a = z0 + ((z1 - z0) * i) / n,
                b = z0 + ((z1 - z0) * (i + 1)) / n,
                Y = typeof y === 'function' ? y : () => y,
                p = [s * (sideX(a, Y(a)) + o), Y(a), a],
                q = [s * (sideX(b, Y(b)) + o), Y(b), b],
                u = v => [v[0], v[1] + h, v[2]];
              s > 0 ? B.quad(q, p, u(p), u(q), '#ffffff') : B.quad(p, q, u(q), u(p), '#ffffff');
            }
        };
      strip(C, 0.5, 2.6, 0.305, 0.02, 0.006);
      for (const s of [-1, 1])
        for (let i = 0; i < 20; i++) {
          const a = -0.2 + i * 0.131,
            b = a + 0.131,
            p = [s * (wide(a) * 0.865 + 0.005), top(a) - 0.012, a],
            q = [s * (wide(b) * 0.865 + 0.005), top(b) - 0.012, b],
            u = v => [v[0] - s * 0.004, v[1] + 0.016, v[2]];
          s > 0 ? C.quad(q, p, u(p), u(q), '#ffffff') : C.quad(p, q, u(q), u(p), '#ffffff');
        }
      for (const z of [2.2, 0.94, -0.06])
        for (const s of [-1, 1])
          for (let y = 0.34; y < 0.92; y += 0.06) {
            const a = [s * (sideX(z, y) + 0.007), y, z],
              b = [s * (sideX(z, y + 0.06) + 0.007), y + 0.06, z],
              o = 0.004;
            s > 0
              ? D.quad([a[0], a[1], a[2] + o], [a[0], a[1], a[2] - o], [b[0], b[1], b[2] - o], [b[0], b[1], b[2] + o], '#050607')
              : D.quad([a[0], a[1], a[2] - o], [a[0], a[1], a[2] + o], [b[0], b[1], b[2] + o], [b[0], b[1], b[2] - o], '#050607');
          }
      for (const s of [-1, 1]) {
        for (const z of [1.12, 0.13]) C.box(0.018, 0.02, 0.2, '#ffffff', s * (sideX(z, 0.79) + 0.008), 0.79, z);
      }
      // mặt ca lăng ngang thấp, nan mảnh; hốc gió dưới
      D.box(0.98, 0.17, 0.05, '#07080a', 0, 0.53, 3.975);
      for (let i = 0; i < 4; i++) C.box(0.95 - i * 0.02, 0.008, 0.03, '#ffffff', 0, 0.47 + i * 0.038, 3.996);
      C.box(1.0, 0.012, 0.05, '#ffffff', 0, 0.617, 3.978).box(1.0, 0.012, 0.05, '#ffffff', 0, 0.441, 3.98);
      D.box(1.1, 0.08, 0.06, '#07080a', 0, 0.3, 3.93);
      C.box(0.96, 0.01, 0.03, '#ffffff', 0, 0.262, 3.955);
      D.box(1.22, 0.12, 0.08, '#0b0c0e', 0, 0.41, -1.035);
      for (const s of [-1, 1]) C.box(0.18, 0.042, 0.06, '#ffffff', s * 0.47, 0.4, -1.06);
      C.box(1.24, 0.01, 0.03, '#ffffff', 0, 0.482, -1.07);
      {
        const f = new Batch();
        for (const s of [-1, 1]) {
          f.box(0.05, 0.035, 0.09, '#fff', s * 0.93, 0.98, 2.1);
          const g = new THREE.SphereGeometry(1, 14, 10);
          f.add(g, '#fff', M4(s * 1.03, 1.025, 2.08, s * 0.12, 0.11, 0.062, 0.085));
        }
        const m = new THREE.Mesh(f.geo(), this.m.paint);
        m.castShadow = true;
        this.ext.add(m);
      }
      add(C.geo(), this.m.chrome);
      add(D.geo(), this.m.gloss);
      const plate = s => {
        const m = textPanel(0.47, 0.11, '65A-921.91', '#f4f4f0', '#111');
        m.position.set(0, s > 0 ? 0.375 : 0.62, s > 0 ? 4.012 : -1.092);
        m.rotation.y = s > 0 ? 0 : Math.PI;
        this.ext.add(m);
      };
      plate(1);
      plate(-1);
      // đèn
      const L = (on, off, i = 0) => ({
        on: new THREE.MeshBasicMaterial({ color: on, fog: false, toneMapped: false }),
        off: new THREE.MeshPhongMaterial({ color: off, shininess: 120 }),
      });
      this.L = {
        drl: L('#f4f9ff', '#dfe8ee'),
        head: L('#ffffff', '#9fb0ba'),
        tail: L('#ff1f12', '#5c0d0a'),
        dim: L('#b3120b', '#5c0d0a'),
        ind: L('#ffa01a', '#6f5a34'),
        rev: L('#ffffff', '#b9bdc0'),
      };
      this.lamps = {};
      const lamp = (k, w, h, d, x, y, z, ry = 0, rx = 0) => {
        const q = new THREE.Mesh(BOX, this.L[k === 'L' || k === 'R' ? 'ind' : k].off);
        q.scale.set(w, h, d);
        q.position.set(x, y, z);
        q.rotation.set(rx, ry, 0, 'YXZ');
        this.ext.add(q);
        (this.lamps[k] ||= []).push(q);
      };
      for (const s of [-1, 1]) {
        const k = s > 0 ? 'L' : 'R';
        const ra = 0.74,
          at = (u, o) => [s * (0.7 + u * Math.cos(ra) + o * Math.sin(ra)), 3.872 - u * Math.sin(ra) + o * Math.cos(ra)],
          hl = (k, w, h, u, y, o) => {
            const p = at(u, o);
            lamp(k, w, h, 0.02, p[0], y, p[1], s * ra);
          };
        {
          const b = new THREE.Mesh(BOX, this.m.gloss),
            p = at(0, -0.02);
          b.scale.set(0.36, 0.095, 0.07);
          b.position.set(p[0], 0.59, p[1]);
          b.rotation.y = s * ra;
          this.ext.add(b);
        }
        hl('drl', 0.36, 0.012, 0, 0.632, 0.012);
        hl('head', 0.07, 0.045, -0.07, 0.588, 0.012);
        hl('head', 0.07, 0.045, 0.06, 0.588, 0.012);
        hl(k, 0.34, 0.01, 0, 0.548, 0.012);
        lamp('tail', 0.34, 0.05, 0.03, s * 0.6, 0.86, -1.075, -s * 0.22);
        lamp(k, 0.3, 0.02, 0.03, s * 0.6, 0.815, -1.08, -s * 0.22);
        lamp('rev', 0.1, 0.02, 0.03, s * 0.3, 0.815, -1.09);
      }
      lamp('tail', 1.2, 0.018, 0.03, 0, 0.875, -1.09);
      // bánh: lốp, mâm nhiều nan, đĩa phanh
      const T = new Batch(),
        Rm = new Batch(),
        ty = new THREE.CylinderGeometry(SCAR.R, SCAR.R, 0.245, 34),
        wl = new THREE.TorusGeometry(SCAR.R - 0.035, 0.036, 8, 34);
      ty.rotateZ(Math.PI / 2);
      wl.rotateY(Math.PI / 2);
      T.add(ty, '#141517')
        .add(wl, '#17181a', M4(0.105, 0, 0))
        .add(wl, '#17181a', M4(-0.105, 0, 0));
      const dk = new THREE.CylinderGeometry(0.262, 0.262, 0.252, 30);
      dk.rotateZ(Math.PI / 2);
      T.add(dk, '#25282b');
      const lip = new THREE.TorusGeometry(0.268, 0.012, 8, 34);
      lip.rotateY(Math.PI / 2);
      for (const x of [-0.128, 0.128]) Rm.add(lip, '#ffffff', M4(x, 0, 0));
      const hub = new THREE.CylinderGeometry(0.052, 0.06, 0.275, 18);
      hub.rotateZ(Math.PI / 2);
      Rm.add(hub, '#d9dde0');
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * 6.2832 + (i % 2 ? 0.07 : -0.07),
          q = new THREE.Matrix4()
            .makeRotationX(a)
            .multiply(new THREE.Matrix4().makeTranslation(0, 0.16, 0))
            .multiply(new THREE.Matrix4().makeScale(0.264, 0.215, 0.024));
        Rm.add(BOX, i % 2 ? '#ffffff' : '#e4e8ea', q);
      }
      const tg = T.geo(),
        rg = Rm.geo();
      this.wheels = [
        [0.83, 0],
        [-0.83, 0],
        [0.83, SCAR.WB],
        [-0.83, SCAR.WB],
      ].map(([x, z]) => {
        const h = new THREE.Group(),
          w = new THREE.Group(),
          a = new THREE.Mesh(tg, MAT.solid),
          b = new THREE.Mesh(rg, this.m.rim);
        a.castShadow = true;
        w.add(a, b);
        h.position.set(x, SCAR.R, z);
        h.add(w);
        this.g.add(h);
        return h;
      });
      this.spin = 0;
      const bl = new THREE.Mesh(
        new THREE.PlaneGeometry(2.5, 5.7),
        new THREE.MeshBasicMaterial({
          transparent: true,
          depthWrite: false,
          opacity: 0.55,
          map: canvasTex(64, 128, (c, w, h) => {
            c.clearRect(0, 0, w, h);
            const g = c.createRadialGradient(32, 32, 6, 32, 32, 32);
            g.addColorStop(0, 'rgba(0,0,0,.95)');
            g.addColorStop(0.6, 'rgba(0,0,0,.6)');
            g.addColorStop(1, 'rgba(0,0,0,0)');
            c.save();
            c.scale(1, 2);
            c.fillStyle = g;
            c.fillRect(0, 0, 64, 64);
            c.restore();
          }),
        }),
      );
      bl.rotation.x = -Math.PI / 2;
      bl.position.set(0, 0.03, 1.5);
      this.g.add(bl); // bóng tiếp đất
      this.paint(ci);
      this.cabin();
    }
    inside(v) {
      this.top.visible = !v;
      this.lid.visible = v;
    } // v: đang ngồi trong xe nhìn ra
    paint(ci) {
      this.m.paint.color.set(SCAR.PAINTS[ci][0]);
    }
    cabin() {
      const c = (this.in = new THREE.Group());
      this.body.add(c);
      const B = new Batch(),
        N = new Batch(),
        LE = '#1c1a19',
        LE2 = '#2a2624',
        TAN = '#8a6a4c',
        WOOD = '#4a2f1c';
      B.box(1.56, 0.1, 2.9, '#121212', 0, 0.3, 1.1)
        .box(1.5, 0.2, 0.5, LE, 0, 0.84, 2.36)
        .box(1.48, 0.035, 0.62, LE2, 0, 0.945, 2.3)
        .box(1.46, 0.05, 0.03, WOOD, 0, 0.865, 2.1)
        .box(1.46, 0.16, 0.05, LE, 0, 0.75, 2.12)
        .box(0.3, 0.34, 1.5, LE, 0, 0.52, 1.4)
        .box(0.27, 0.02, 0.75, WOOD, 0, 0.7, 1.72)
        .box(0.24, 0.06, 0.42, TAN, 0, 0.73, 1.12);
      for (const s of [-1, 1]) {
        B.box(0.06, 0.56, 2.6, LE, s * 0.8, 0.66, 1.1)
          .box(0.085, 0.05, 2.5, TAN, s * 0.775, 0.86, 1.1)
          .box(0.07, 0.04, 2.6, LE2, s * 0.79, 0.955, 1.1)
          .box(0.09, 0.06, 0.5, WOOD, s * 0.755, 0.72, 1.4); // cửa
        const a = [s * 0.715, 0.95, 2.52],
          b = [s * 0.57, 1.39, 1.62],
          m = new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2),
          d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
          l = d.length(),
          q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize());
        N.add(BOX, '#b9b1a4', new THREE.Matrix4().compose(m, q, new THREE.Vector3(0.06, 0.05, l))); // trụ A
        N.box(0.05, 0.46, 0.09, '#b9b1a4', s * 0.69, 1.18, 0.94);
        for (const [x, y, z, w, h, t, col] of [
          [0.37, 0.52, 0.92, 0.5, 0.16, 0.52, TAN],
          [0.37, 0.84, 0.6, 0.48, 0.56, 0.13, TAN],
          [0.37, 1.2, 0.56, 0.25, 0.17, 0.1, TAN],
          [0.3, 0.55, 0.3, 0.46, 0.16, 0.42, TAN],
          [0.36, 0.84, -0.28, 0.54, 0.5, 0.13, TAN],
        ])
          B.box(w, h, t, col, s * x, y, z);
      }
      N.box(1.14, 0.03, 1.5, '#cfc8ba', 0, 1.425, 0.84)
        .box(1.16, 0.05, 0.08, '#b9b1a4', 0, 1.405, 1.6)
        .box(0.2, 0.052, 0.025, '#101112', 0, 1.345, 1.78)
        .box(0.018, 0.05, 0.018, '#101112', 0, 1.385, 1.79);
      for (const s of [-1, 1]) N.box(0.42, 0.02, 0.16, '#c4bcae', s * 0.33, 1.4, 1.52);
      for (let i = 0; i < 4; i++) B.box(0.13, 0.05, 0.012, '#0c0d0e', -0.57 + i * 0.38, 0.905, 2.085);
      c.add(new THREE.Mesh(B.geo(), MAT.solid));
      this.lid = new THREE.Mesh(N.geo(), MAT.solid);
      c.add(this.lid);
      this.glow = new THREE.MeshBasicMaterial({ color: '#c98f3a', toneMapped: false });
      const A = new Batch();
      A.box(1.44, 0.006, 0.01, '#ffffff', 0, 0.895, 2.083);
      for (const s of [-1, 1]) A.box(0.008, 0.006, 2.3, '#ffffff', s * 0.757, 0.9, 1.1);
      c.add(new THREE.Mesh(A.geo(), this.glow));
      this.wheel = new THREE.Group();
      const w = new Batch(),
        rim = new THREE.TorusGeometry(0.185, 0.0165, 10, 44);
      w.add(rim, '#141414')
        .box(0.33, 0.03, 0.018, '#26282a', 0, 0.005, 0)
        .box(0.028, 0.16, 0.018, '#26282a', -0.03, -0.09, 0)
        .box(0.028, 0.16, 0.018, '#26282a', 0.03, -0.09, 0)
        .add(new THREE.CylinderGeometry(0.056, 0.062, 0.03, 22), '#1b1c1d', new THREE.Matrix4().makeRotationX(Math.PI / 2))
        .box(0.05, 0.012, 0.034, '#c9ced1', -0.11, 0.006, 0)
        .box(0.05, 0.012, 0.034, '#c9ced1', 0.11, 0.006, 0);
      this.wheel.add(new THREE.Mesh(w.geo(), MAT.solid));
      const col1 = new THREE.Group();
      col1.position.set(0.37, 0.868, 1.79);
      col1.rotation.set(-0.42, Math.PI, 0, 'YXZ');
      col1.add(this.wheel);
      c.add(col1);
      {
        const s = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.34, 12), MAT.solid.clone());
        s.material.vertexColors = false;
        s.material.color.set('#17181a');
        s.position.set(0.37, 0.86, 1.95);
        s.rotation.x = Math.PI / 2 - 0.42;
        c.add(s);
      }
      this.cv = document.createElement('canvas');
      this.cv.width = 1024;
      this.cv.height = 208;
      this.tex = new THREE.CanvasTexture(this.cv);
      this.tex.colorSpace = THREE.SRGBColorSpace;
      const p = new THREE.Mesh(
        new THREE.PlaneGeometry(0.92, 0.187),
        new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false }),
      );
      p.position.set(0.13, 1.066, 2.02);
      p.rotation.set(-0.14, Math.PI, 0, 'YXZ');
      c.add(p);
      const back = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: '#0b0c0d' }));
      back.scale.set(0.945, 0.205, 0.014);
      back.position.set(0.13, 1.065, 2.032);
      back.rotation.x = 0.14;
      c.add(back); // hai màn hình liền nhau
      this.eye = new THREE.Vector3(0.37, 1.215, 1.12);
    }
    // f: {light, brake, left, right, rev}
    pose(x, y, z, h, pitch, v, steer, f, dt, blink, dark) {
      this.g.position.set(x, y, z);
      this.g.rotation.set(0, h, 0);
      this.g.rotateX(-pitch);
      this.spin += (v * dt) / SCAR.R;
      this.wheels.forEach((w, i) => {
        w.rotation.y = i > 1 ? -steer : 0;
        w.children[0].rotation.x = this.spin;
      });
      const set = (k, m) => {
          for (const q of this.lamps[k]) q.material = m;
        },
        L = this.L;
      set('drl', L.drl.on);
      set('head', f.light ? L.head.on : L.head.off);
      set('tail', f.brake ? L.tail.on : f.light ? L.dim.on : L.tail.off);
      set('L', f.left && blink ? L.ind.on : L.ind.off);
      set('R', f.right && blink ? L.ind.on : L.ind.off);
      set('rev', f.rev ? L.rev.on : L.rev.off);
      const k = DH.on.sky ? 1 : 1 - dark * 0.86; // soi trời thật thì trời tối là vỏ xe tự tối theo
      for (const n of ['paint', 'glass', 'chrome', 'rim', 'gloss']) this.m[n].envMapIntensity = k;
      this.wheel.rotation.z = -steer * 8;
      this.glow.color.set('#c98f3a').multiplyScalar(0.45 + dark * 0.75);
    }
    // Màn hình trước mặt tài: tốc độ, số, đường đang chạy, bản đồ nhỏ do map(c, x, y, w, h) vẽ
    screen(o, map) {
      const c = this.cv.getContext('2d');
      c.fillStyle = '#07090b';
      c.fillRect(0, 0, 1024, 208);
      const g = c.createLinearGradient(0, 0, 420, 0);
      g.addColorStop(0, '#0f1c26');
      g.addColorStop(1, '#07090b');
      c.fillStyle = g;
      c.fillRect(0, 0, 500, 208);
      c.textAlign = 'center';
      c.fillStyle = '#f4f7f8';
      c.font = '700 112px "Barlow Condensed",Arial';
      c.fillText(o.v, 250, 124);
      c.font = '600 22px Barlow,Arial';
      c.fillStyle = '#93a7b0';
      c.fillText('km/h', 250, 154);
      c.lineWidth = 7;
      for (const [x, a, k, col] of [
        [96, 2.35, clamp(o.pow, 0, 1), '#e0a94a'],
        [404, 2.35, clamp(o.v / 200, 0, 1), '#5fb4d8'],
      ]) {
        c.strokeStyle = '#26333b';
        c.beginPath();
        c.arc(x, 100, 62, a, a + 4.7);
        c.stroke();
        c.strokeStyle = col;
        c.beginPath();
        c.arc(x, 100, 62, a, a + Math.max(0.02, 4.7 * k));
        c.stroke();
      }
      c.fillStyle = '#f4f7f8';
      c.font = '700 54px "Barlow Condensed",Arial';
      c.fillText(o.g, 96, 118);
      c.font = '700 40px "Barlow Condensed",Arial';
      c.fillText(o.lim, 404, 112);
      c.font = '600 16px Barlow,Arial';
      c.fillStyle = '#93a7b0';
      c.fillText('giới hạn', 404, 134);
      c.font = '600 20px Barlow,Arial';
      c.fillStyle = '#dbe4e8';
      c.fillText(o.road, 250, 190, 470);
      c.fillText(o.time, 250, 30);
      if (o.L) {
        c.fillStyle = '#37e07a';
        c.font = '700 30px Arial';
        c.fillText('◀', 180, 34);
      }
      if (o.R) {
        c.fillStyle = '#37e07a';
        c.font = '700 30px Arial';
        c.fillText('▶', 320, 34);
      }
      c.save();
      c.beginPath();
      c.rect(520, 0, 504, 208);
      c.clip();
      map(c, 520, 0, 504, 208);
      c.restore();
      c.fillStyle = '#000';
      c.fillRect(508, 0, 12, 208);
      this.tex.needsUpdate = true;
    }
  }
  SCAR.Model = SedanModel;
}
