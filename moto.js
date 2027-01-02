// Xe côn tay 150 cho chế độ đi dạo: dàn áo, máy, bánh và người lái. Kiểu dáng riêng của game, không theo mẫu xe hay thương hiệu nào.
// Gốc tọa độ là chỗ bánh sau chạm đất, z hướng ra trước, x dương là bên trái. Đơn vị mét.
const MOTO = {
  WB: 1.29,
  R: 0.295,
  RAKE: -0.37,
  HEAD: [0, 0.9, 1.045],
  PAINTS: [
    ['#a8121c', 'Đỏ', '#f1efe8'],
    ['#0f3a86', 'Xanh biển', '#e8b52a'],
    ['#16181b', 'Đen mờ', '#d8401f'],
    ['#e6e8e7', 'Trắng', '#c3161e'],
    ['#d4601a', 'Cam', '#17191c'],
    ['#5f6b70', 'Xám xi măng', '#dfe64a'],
  ],
};
{
  const BL = new THREE.SphereGeometry(1, 16, 12),
    V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  // Ống nối các mốc [x, y, z, nửa rộng, nửa dày]; e nhỏ hơn 1 thì tiết diện vuông vức hơn
  const loft = function (path, n = 16, e = 1, cap = true) {
    const P = [],
      I = [],
      pw = v => Math.sign(v) * Math.abs(v) ** e;
    path.forEach((p, i) => {
      const a = path[Math.max(0, i - 1)],
        b = path[Math.min(path.length - 1, i + 1)],
        T = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(),
        ref = Math.abs(T.x) > 0.85 ? V3(0, 0, 1) : V3(1, 0, 0),
        S = ref.sub(T.clone().multiplyScalar(ref.dot(T))).normalize(),
        N = T.clone().cross(S);
      for (let k = 0; k < n; k++) {
        const f = (k / n) * 6.2832,
          c = pw(Math.cos(f)) * p[3],
          s = pw(Math.sin(f)) * (p[4] ?? p[3]);
        P.push(p[0] + S.x * c + N.x * s, p[1] + S.y * c + N.y * s, p[2] + S.z * c + N.z * s);
      }
    });
    for (let i = 0; i < path.length - 1; i++)
      for (let k = 0; k < n; k++) {
        const a = i * n + k,
          b = i * n + ((k + 1) % n),
          c = a + n,
          d = b + n;
        I.push(a, b, c, b, d, c);
      }
    if (cap)
      for (const [i, s] of [
        [0, -1],
        [path.length - 1, 1],
      ]) {
        const o = P.length / 3;
        P.push(path[i][0], path[i][1], path[i][2]);
        for (let k = 0; k < n; k++) P.push(P[(i * n + k) * 3], P[(i * n + k) * 3 + 1], P[(i * n + k) * 3 + 2]);
        for (let k = 0; k < n; k++) {
          const a = o + 1 + k,
            b = o + 1 + ((k + 1) % n);
          s > 0 ? I.push(o, a, b) : I.push(o, b, a);
        }
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    return g;
  };
  const both = (B, c, a, b, d, e) => {
    for (const s of [1, -1]) {
      const m = p => [p[0] * s, p[1], p[2]],
        q = [m(a), m(b), m(d), m(e || d)];
      s > 0 ? B.quad(q[0], q[1], q[2], q[3], c) : B.quad(q[1], q[0], q[3] === q[2] ? q[2] : q[3], q[2], c);
    }
  }; // một mảng áo xe, hai bên đối xứng
  const cyl = (r0, r1, l, x, y, z, ax = 'x', n = 18) => {
      const g = new THREE.CylinderGeometry(r0, r1, l, n);
      if (ax === 'x') g.rotateZ(Math.PI / 2);
      else if (ax === 'z') g.rotateX(Math.PI / 2);
      g.translate(x, y, z);
      return g;
    },
    ring = (r, t, x, y, z, n = 40) => {
      const g = new THREE.TorusGeometry(r, t, 8, n);
      g.rotateY(Math.PI / 2);
      g.translate(x, y, z);
      return g;
    };
  const bar = (B, c, a, b, r, r1 = r, n = 10) =>
    B.add(
      loft(
        [
          [...a, r],
          [...b, r1],
        ],
        n,
      ),
      c,
    );

  const motoWheel = function (R, w, front) {
    // lốp, mâm đúc năm chấu chữ Y, đĩa phanh
    const T = new Batch(),
      M = new Batch(),
      D = new Batch(),
      t = w * 0.5,
      tyre = new THREE.TorusGeometry(R - t * 0.86, t, 14, 44);
    tyre.scale(1, 1, 1);
    tyre.rotateY(Math.PI / 2);
    T.add(tyre, '#17181a');
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * 6.2832;
      for (const s of [-1, 1])
        T.add(
          BOX,
          '#0d0e0f',
          new THREE.Matrix4()
            .makeRotationX(a)
            .multiply(new THREE.Matrix4().makeTranslation(s * w * 0.2, R - 0.001, 0))
            .multiply(new THREE.Matrix4().makeRotationY(s * 0.6))
            .multiply(new THREE.Matrix4().makeScale(w * 0.3, 0.004, 0.006)),
        );
    }
    const r = R - w * 0.82;
    M.add(ring(r, 0.011, w * 0.3, 0, 0), '#fff').add(ring(r, 0.011, -w * 0.3, 0, 0), '#fff');
    const rim = new THREE.CylinderGeometry(r + 0.006, r + 0.006, w * 0.62, 44, 1, true);
    rim.rotateZ(Math.PI / 2);
    M.add(rim, '#fff');
    M.add(cyl(0.034, 0.034, w * 0.9, 0, 0, 0), '#fff');
    const at = (a, y, z, sx, sy, sz, ry = 0) =>
      new THREE.Matrix4()
        .makeRotationX(a)
        .multiply(new THREE.Matrix4().makeTranslation(0, y, z))
        .multiply(new THREE.Matrix4().makeRotationX(ry))
        .multiply(new THREE.Matrix4().makeScale(sx, sy, sz));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.2832;
      M.add(BOX, '#fff', at(a, r * 0.36, 0, w * 0.34, r * 0.5, 0.024));
      for (const s of [-1, 1]) M.add(BOX, '#fff', at(a, r * 0.78, s * 0.024, w * 0.28, r * 0.46, 0.015, s * 0.2));
    }
    const side = front ? 1 : -1;
    for (const [x, q] of [[side * w * 0.62, front ? 0.135 : 0.105]]) {
      const d = new THREE.RingGeometry(q * 0.62, q, 40, 1);
      d.rotateY(Math.PI / 2);
      for (const o of [0.0025, -0.0025]) {
        const k = d.clone();
        k.translate(x + o, 0, 0);
        D.add(k, '#fff');
      }
      for (let i = 0; i < 6; i++)
        D.add(
          BOX,
          '#fff',
          new THREE.Matrix4().makeTranslation(x, 0, 0).multiply(at((i / 6) * 6.2832, q * 0.42, 0, 0.005, q * 0.5, 0.012)),
        );
    }
    if (!front) {
      D.add(cyl(0.082, 0.082, 0.006, w * 0.72, 0, 0, 'x', 34), '#fff');
    }
    return [T.geo(), M.geo(), D.geo()];
  };
  // Nhìn từ hai khớp A, B, tìm vị trí khớp giữa khi hai đoạn dài l1, l2, khuỷu hướng về phía pole
  const knee = function (A, B, l1, l2, pole) {
    const d = B.clone().sub(A),
      L = Math.min(d.length(), (l1 + l2) * 0.999),
      u = d.normalize(),
      a = (l1 * l1 - l2 * l2 + L * L) / (2 * L),
      h = Math.sqrt(Math.max(0, l1 * l1 - a * a)),
      p = pole
        .clone()
        .sub(u.clone().multiplyScalar(pole.dot(u)))
        .normalize();
    return A.clone().add(u.multiplyScalar(a)).add(p.multiplyScalar(h));
  };

  class MotoModel {
    constructor(gl, ci, fine) {
      const e = SCAR.env(gl),
        M = (o, C = THREE.MeshStandardMaterial) => DH.shine(new C({ envMap: e, side: THREE.DoubleSide, ...o }));
      this.m = {
        paint: fine
          ? M({ metalness: 0.3, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.06 }, THREE.MeshPhysicalMaterial)
          : M({ metalness: 0.4, roughness: 0.25 }),
        stripe: M({ metalness: 0.2, roughness: 0.3 }),
        gloss: M({ color: '#121417', metalness: 0.2, roughness: 0.3 }),
        metal: M({ metalness: 0.95, roughness: 0.28, vertexColors: true }),
        rim: M({ color: '#26292d', metalness: 0.7, roughness: 0.35, vertexColors: true }),
        visor: M({ color: '#0a0d10', metalness: 0.4, roughness: 0.05 }),
      };
      this.g = new THREE.Group();
      this.body = new THREE.Group();
      this.ext = new THREE.Group();
      this.g.add(this.body);
      this.body.add(this.ext);
      const mesh = (g, m, to = this.ext, sh = true) => {
        const q = new THREE.Mesh(g, m);
        q.castShadow = sh;
        to.add(q);
        return q;
      };
      const P = new Batch(),
        S = new Batch(),
        G = new Batch(),
        K = new Batch(),
        C = new Batch(),
        PL = '#1b1d20',
        MAT2 = '#24272a',
        ALU = '#c9ced1',
        STEEL = '#8f969b',
        W = '#fff';
      // ---- máy, khung, gắp sau, ống xả
      K.add(
        loft(
          [
            [0, 0.24, 0.4, 0.085, 0.05],
            [0, 0.25, 0.5, 0.125, 0.085],
            [0, 0.27, 0.64, 0.13, 0.095],
            [0, 0.3, 0.76, 0.105, 0.07],
          ],
          18,
          0.6,
        ),
        '#3a3f43',
      )
        .add(cyl(0.088, 0.094, 0.035, 0.135, 0.275, 0.53, 'x', 26), '#4a5054')
        .add(cyl(0.076, 0.082, 0.03, -0.14, 0.275, 0.57, 'x', 26), '#4a5054')
        .add(cyl(0.05, 0.05, 0.012, 0.156, 0.275, 0.53, 'x', 22), '#2b2f32')
        .add(cyl(0.045, 0.045, 0.012, -0.158, 0.275, 0.57, 'x', 22), '#2b2f32');
      {
        const a = [0, 0.33, 0.7],
          b = [0, 0.43, 0.9];
        for (let i = 0; i < 9; i++) {
          const t = i / 8,
            y = a[1] + (b[1] - a[1]) * t,
            z = a[2] + (b[2] - a[2]) * t,
            m = new THREE.Matrix4()
              .makeTranslation(0, y, z)
              .multiply(new THREE.Matrix4().makeRotationX(1.107))
              .multiply(new THREE.Matrix4().makeScale(i % 2 ? 0.15 : 0.17, 0.016, i % 2 ? 0.13 : 0.15));
          K.add(BOX, i % 2 ? '#2f3336' : '#565c60', m);
        }
      } // xy lanh ngả trước, có cánh tản nhiệt
      K.box(0.2, 0.17, 0.03, '#15171a', 0, 0.5, 0.955);
      for (let i = 0; i < 8; i++) K.box(0.19, 0.006, 0.034, '#3c4246', 0, 0.435 + i * 0.019, 0.957); // két nước
      for (const s of [-1, 1]) {
        const g = loft(
          [
            [s * 0.1, 0.36, 0.42, 0.016, 0.032],
            [s * 0.105, 0.345, 0.22, 0.016, 0.03],
            [s * 0.098, 0.3, 0.02, 0.018, 0.03],
          ],
          10,
          0.55,
        );
        K.add(g, '#2b2f33').add(cyl(0.02, 0.02, 0.03, s * 0.115, 0.295, 0, 'x', 12), STEEL);
      }
      K.box(0.2, 0.03, 0.05, '#2b2f33', 0, 0.37, 0.4);
      {
        const a = [0, 0.4, 0.3],
          b = [0, 0.66, 0.22];
        bar(K, '#1a1c1e', a, b, 0.014);
        for (let i = 0; i < 9; i++) {
          const t = i / 9,
            z = a[2] + (b[2] - a[2]) * t,
            y = a[1] + (b[1] - a[1]) * t;
          const r = new THREE.TorusGeometry(0.03, 0.0075, 6, 18);
          r.rotateX(1.27);
          r.translate(0, y + 0.012, z - 0.003);
          K.add(r, '#c22a22');
        }
      }
      {
        const g = new Batch();
        void g;
        for (let i = 0; i < 26; i++) {
          const t = i / 25;
          for (const [y0, y1] of [
            [0.372, 0.357],
            [0.225, 0.235],
          ])
            K.box(0.012, 0.012, 0.013, i % 2 ? '#8b7a4a' : '#5f5a4c', 0.088, y0 + (y1 - y0) * t, 0.04 + 0.42 * t);
        }
        K.add(
          loft(
            [
              [0.1, 0.4, 0.5, 0.012, 0.026],
              [0.102, 0.385, 0.26, 0.012, 0.022],
              [0.1, 0.37, 0.1, 0.01, 0.016],
            ],
            10,
            0.5,
          ),
          PL,
        );
      } // sên, chắn sên
      C.add(
        loft(
          [
            [-0.05, 0.41, 0.93, 0.017],
            [-0.09, 0.33, 0.96, 0.017],
            [-0.13, 0.2, 0.86, 0.018],
            [-0.14, 0.165, 0.68, 0.018],
            [-0.14, 0.17, 0.46, 0.019],
            [-0.15, 0.23, 0.26, 0.021],
            [-0.165, 0.3, 0.14, 0.026],
          ],
          12,
        ),
        '#a59a86',
      );
      C.add(
        loft(
          [
            [-0.168, 0.31, 0.12, 0.032, 0.032],
            [-0.176, 0.335, 0.06, 0.05, 0.052],
            [-0.185, 0.37, -0.06, 0.054, 0.058],
            [-0.192, 0.425, -0.24, 0.05, 0.054],
            [-0.193, 0.44, -0.29, 0.044, 0.048],
          ],
          18,
          0.72,
        ),
        '#70767a',
      );
      K.add(
        loft(
          [
            [-0.193, 0.44, -0.285, 0.034, 0.036],
            [-0.194, 0.447, -0.31, 0.03, 0.032],
          ],
          16,
          0.8,
        ),
        '#0c0d0e',
      ).add(
        loft(
          [
            [-0.235, 0.37, 0.03, 0.008, 0.04],
            [-0.244, 0.4, -0.08, 0.01, 0.045],
            [-0.244, 0.43, -0.2, 0.008, 0.036],
          ],
          10,
          0.6,
        ),
        PL,
      );
      bar(C, STEEL, [0.11, 0.3, 0.44], [0.19, 0.3, 0.43], 0.012);
      bar(C, STEEL, [-0.11, 0.3, 0.44], [-0.19, 0.3, 0.43], 0.012);
      for (const s of [-1, 1]) K.box(0.1, 0.022, 0.032, '#111', s * 0.235, 0.3, 0.425);
      bar(C, STEEL, [0.15, 0.27, 0.62], [0.19, 0.25, 0.66], 0.008);
      K.box(0.05, 0.016, 0.02, '#111', 0.215, 0.25, 0.665);
      bar(C, STEEL, [0.105, 0.225, 0.38], [0.125, 0.2, 0.08], 0.01); // gác chân, cần số, chân chống
      for (const s of [-1, 1])
        K.add(
          loft(
            [
              [s * 0.13, 0.46, 0.2, 0.011, 0.016],
              [s * 0.15, 0.42, 0.12, 0.011, 0.016],
              [s * 0.155, 0.41, 0.06, 0.011, 0.02],
            ],
            8,
            0.6,
          ),
          '#2b2f33',
        ).box(0.075, 0.018, 0.028, '#111', s * 0.19, 0.41, 0.055);
      // ---- dàn áo: các mảng phẳng gãy cạnh
      const nz = [0, 0.885, 1.335],
        n1 = [0.075, 0.93, 1.25],
        n2 = [0.135, 0.9, 1.13],
        n3 = [0.12, 0.8, 1.315],
        n4 = [0.185, 0.8, 1.165],
        n5 = [0.07, 0.705, 1.325],
        n6 = [0.155, 0.69, 1.2],
        c0 = [0, 0.705, 1.345],
        t0 = [0, 0.985, 1.2],
        t1 = [0.1, 0.975, 1.09];
      both(P, W, nz, n3, n1);
      both(P, W, t0, nz, n1);
      both(P, W, t0, n1, n2, t1);
      both(P, W, n1, n3, n4, n2);
      both(G, W, nz, c0, n5, n3);
      both(P, W, n3, n5, n6, n4);
      const s1 = [0.17, 0.93, 0.985],
        s2 = [0.225, 0.8, 1.02],
        s3 = [0.215, 0.655, 1.06],
        s4 = [0.205, 0.5, 0.985],
        s5 = [0.165, 0.38, 0.9],
        s6 = [0.12, 0.3, 0.8],
        r1 = [0.15, 0.9, 0.87],
        r2 = [0.205, 0.77, 0.83],
        r3 = [0.205, 0.6, 0.78],
        r4 = [0.185, 0.45, 0.72],
        r5 = [0.14, 0.32, 0.66];
      both(P, W, n2, n4, s2, s1);
      both(P, W, n4, n6, s3, s2);
      both(P, W, s1, s2, r2, r1);
      both(P, W, s2, s3, r3, r2);
      both(S, W, s3, s4, [0.21, 0.5, 0.86], [0.216, 0.64, 0.92]);
      both(P, W, [0.216, 0.64, 0.92], [0.21, 0.5, 0.86], r4, r3);
      both(P, W, s3, [0.216, 0.64, 0.92], r3);
      both(P, W, s4, s5, r5, r4);
      both(P, W, s5, s6, r5);
      both(P, W, [0.21, 0.5, 0.86], s4, r4);
      both(G, W, r1, r2, [0.1, 0.72, 0.8], [0.09, 0.88, 0.87]);
      both(G, W, r2, r3, [0.12, 0.56, 0.76], [0.1, 0.72, 0.8]);
      both(G, W, r3, r4, r5, [0.12, 0.56, 0.76]);
      both(G, W, t1, n2, s1, r1);
      both(G, W, t1, r1, [0.09, 0.88, 0.87], [0, 0.97, 0.95]);
      both(G, W, n6, s3, [0.09, 0.6, 1.0], [0.07, 0.67, 1.16]);
      both(K, PL, [0.09, 0.88, 0.87], [0.1, 0.72, 0.8], [0, 0.72, 0.82], [0, 0.9, 0.88]);
      P.add(
        loft(
          [
            [0, 0.845, 0.9, 0.085, 0.045],
            [0, 0.74, 0.78, 0.09, 0.055],
            [0, 0.672, 0.64, 0.098, 0.06],
            [0, 0.68, 0.52, 0.108, 0.062],
            [0, 0.715, 0.43, 0.115, 0.05],
          ],
          18,
          0.62,
        ),
        W,
      );
      S.add(
        loft(
          [
            [0, 0.888, 0.87, 0.02, 0.012],
            [0, 0.797, 0.765, 0.022, 0.012],
            [0, 0.732, 0.64, 0.026, 0.012],
            [0, 0.742, 0.53, 0.03, 0.01],
          ],
          10,
          0.6,
        ),
        W,
      );
      both(G, W, [0.1, 0.64, 0.74], [0.115, 0.63, 0.5], [0.13, 0.48, 0.46], [0.12, 0.5, 0.7]);
      const u1 = [0.118, 0.725, 0.5],
        u2 = [0.15, 0.735, 0.2],
        u3 = [0.142, 0.795, -0.1],
        u4 = [0.1, 0.86, -0.36],
        u5 = [0.03, 0.9, -0.53],
        l1 = [0.135, 0.52, 0.46],
        l2 = [0.17, 0.565, 0.2],
        l3 = [0.165, 0.66, -0.08],
        l4 = [0.115, 0.77, -0.33],
        l5 = [0.035, 0.835, -0.51],
        m1 = [0.15, 0.63, 0.44],
        m2 = [0.182, 0.655, 0.18],
        m3 = [0.172, 0.735, -0.1];
      both(P, W, u1, m1, m2, u2);
      both(S, W, m1, [0.146, 0.59, 0.45], [0.182, 0.625, 0.19], m2);
      both(P, W, [0.146, 0.59, 0.45], l1, l2, [0.182, 0.625, 0.19]);
      both(P, W, u2, m2, m3, u3);
      both(P, W, m2, [0.182, 0.625, 0.19], [0.174, 0.71, -0.09], m3);
      both(G, W, [0.182, 0.625, 0.19], l2, l3, [0.174, 0.71, -0.09]);
      both(P, W, u3, m3, l4, u4);
      both(G, W, m3, l3, l4);
      both(P, W, u4, l4, l5, u5);
      G.quad(u5, l5, [-l5[0], l5[1], l5[2]], [-u5[0], u5[1], u5[2]], W);
      K.add(
        loft(
          [
            [0, 0.75, 0.5, 0.1, 0.02],
            [0, 0.776, 0.42, 0.118, 0.034],
            [0, 0.782, 0.25, 0.142, 0.04],
            [0, 0.8, 0.08, 0.145, 0.046],
            [0, 0.838, -0.02, 0.125, 0.05],
          ],
          20,
          0.55,
        ),
        '#17191b',
      ).add(
        loft(
          [
            [0, 0.838, 0, 0.1, 0.03],
            [0, 0.878, -0.06, 0.125, 0.04],
            [0, 0.896, -0.2, 0.12, 0.04],
            [0, 0.912, -0.36, 0.085, 0.034],
            [0, 0.918, -0.42, 0.06, 0.02],
          ],
          20,
          0.55,
        ),
        '#1c1e21',
      );
      for (const s of [-1, 1]) {
        K.add(
          loft(
            [
              [s * 0.13, 0.83, -0.12, 0.011],
              [s * 0.165, 0.872, -0.22, 0.012],
              [s * 0.15, 0.905, -0.4, 0.012],
              [s * 0.08, 0.92, -0.52, 0.012],
            ],
            10,
          ),
          '#2a2e31',
        );
        K.box(0.03, 0.075, 0.1, '#1a1c1e', s * 0.115, 0.36, 0.33);
      }
      K.add(
        loft(
          [
            [0, 0.82, -0.36, 0.07, 0.02],
            [0, 0.73, -0.47, 0.06, 0.014],
            [0, 0.58, -0.56, 0.066, 0.01],
            [0, 0.47, -0.595, 0.064, 0.008],
          ],
          12,
          0.5,
        ),
        PL,
      );
      K.add(
        loft(
          [
            [0, 0.56, 0.34, 0.06, 0.008],
            [0, 0.64, 0.2, 0.068, 0.008],
            [0, 0.64, 0, 0.07, 0.008],
            [0, 0.58, -0.2, 0.066, 0.008],
          ],
          12,
          0.5,
        ),
        '#141517',
      ); // chắn bùn sau
      {
        const a = textPanel(0.19, 0.14, '', '#f4f4f0', '#111'),
          t = a.material.map,
          c = t.image.getContext('2d'),
          w = t.image.width,
          h = t.image.height;
        c.fillStyle = '#f4f4f0';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#14161a';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = `800 ${h * 0.4}px "Barlow Condensed",Arial`;
        c.fillText('65-B1', w / 2, h * 0.28, w * 0.9);
        c.font = `800 ${h * 0.5}px "Barlow Condensed",Arial`;
        c.fillText('921.50', w / 2, h * 0.73, w * 0.92);
        t.needsUpdate = true;
        a.position.set(0, 0.565, -0.592);
        a.rotation.set(-0.3, Math.PI, 0, 'YXZ');
        this.ext.add(a);
      }
      // chữ và con cò dán hai bên yếm
      const decal = (this.decal = canvasTex(512, 256, () => {}));
      this.decalM = new THREE.MeshBasicMaterial({
        map: decal,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      });
      for (const s of [1, -1]) {
        const a = V3(s * 0.227, 0.79, 1.012),
          b = V3(s * 0.2, 0.765, 0.84),
          c = V3(s * 0.204, 0.665, 0.8),
          d = V3(s * 0.216, 0.69, 1.04),
          g = new THREE.BufferGeometry();
        const o = V3(s * 0.003, 0, 0);
        g.setAttribute(
          'position',
          new THREE.Float32BufferAttribute(
            [a, b, c, d].flatMap(p => p.add(o).toArray()),
            3,
          ),
        );
        g.setAttribute('uv', new THREE.Float32BufferAttribute(s > 0 ? [0, 1, 1, 1, 1, 0, 0, 0] : [1, 1, 0, 1, 0, 0, 1, 0], 2));
        g.setIndex([0, 1, 2, 0, 2, 3]);
        this.ext.add(new THREE.Mesh(g, this.decalM));
      }
      // ---- tay lái, phuộc, bánh trước xoay quanh trục cổ
      const H = MOTO.HEAD,
        tilt = new THREE.Group(),
        turn = (this.turn = new THREE.Group()),
        un = new THREE.Group(),
        F = (this.fork = new THREE.Group());
      tilt.position.set(...H);
      tilt.rotation.x = MOTO.RAKE;
      un.rotation.x = -MOTO.RAKE;
      F.position.set(-H[0], -H[1], -H[2]);
      this.ext.add(tilt);
      tilt.add(turn);
      turn.add(un);
      un.add(F);
      const fk = new Batch(),
        fc = new Batch(),
        fp = new Batch(),
        fg = new Batch(),
        R1 = MOTO.R - 0.008,
        wb = MOTO.WB;
      for (const s of [-1, 1]) {
        bar(fk, '#2a2e32', [s * 0.082, 0.27, wb + 0.004], [s * 0.082, 0.56, wb - 0.108], 0.021, 0.023, 14);
        bar(fc, '#e2e6e8', [s * 0.082, 0.54, wb - 0.1], [s * 0.082, 0.84, wb - 0.216], 0.0145, 0.0145, 14);
      }
      fk.box(0.21, 0.035, 0.05, '#24272a', 0, 0.82, wb - 0.205).add(cyl(0.03, 0.034, 0.13, 0, 0.9, 1.045, 'y', 14), '#24272a');
      {
        const A = [],
          n = 16;
        for (let i = 0; i <= n; i++) {
          const a = -0.5 + (i / n) * 2.25;
          A.push(a);
        }
        const pt = (a, x, r) => [x, R1 + Math.cos(a) * r, wb + -Math.sin(a) * r + 0];
        for (let i = 0; i < n; i++) {
          const a = A[i],
            b = A[i + 1],
            k = u => 0.062 * Math.min(1, 0.55 + 3 * Math.sin(Math.max(0, Math.min(1, u / n)) * Math.PI) * 0.4),
            w0 = k(i),
            w1 = k(i + 1),
            r = R1 + 0.03;
          for (const s of [1, -1]) {
            const q = [
                pt(a, 0, r + 0.012),
                pt(b, 0, r + 0.012),
                pt(b, s * w1 * 0.62, r + 0.006),
                pt(a, s * w0 * 0.62, r + 0.006),
              ],
              z = [q[3], q[2], pt(b, s * w1, r - 0.035), pt(a, s * w0, r - 0.035)];
            fp.quad(...q, W);
            (i > 2 && i < 12 ? fp : fg).quad(...z, W);
          }
        }
      } // chắn bùn trước
      fc.add(
        loft(
          [
            [-0.33, 1.005, 0.865, 0.0125],
            [-0.2, 1.0, 0.93, 0.0125],
            [-0.1, 0.97, 0.985, 0.0125],
            [0.1, 0.97, 0.985, 0.0125],
            [0.2, 1.0, 0.93, 0.0125],
            [0.33, 1.005, 0.865, 0.0125],
          ],
          10,
        ),
        '#9aa1a5',
      );
      for (const s of [-1, 1]) {
        bar(fk, '#121314', [s * 0.27, 1.003, 0.895], [s * 0.385, 1.007, 0.84], 0.0185, 0.0185, 14);
        fk.add(cyl(0.021, 0.021, 0.02, s * 0.388, 1.007, 0.838, 'x', 14), '#8f969b').box(
          0.05,
          0.035,
          0.045,
          '#17191b',
          s * 0.235,
          1.0,
          0.915,
        );
        fc.add(
          loft(
            [
              [s * 0.235, 1.005, 0.94, 0.006, 0.009],
              [s * 0.29, 1.0, 0.945, 0.005, 0.009],
              [s * 0.385, 1.0, 0.905, 0.005, 0.009],
            ],
            8,
          ),
          '#c4c9cc',
        );
        bar(fk, '#17191b', [s * 0.225, 1.01, 0.93], [s * 0.285, 1.17, 0.93], 0.0065);
        fk.add(
          loft(
            [
              [s * 0.25, 1.185, 0.945, 0.012, 0.012],
              [s * 0.28, 1.193, 0.94, 0.02, 0.03],
              [s * 0.335, 1.196, 0.93, 0.02, 0.036],
              [s * 0.37, 1.19, 0.925, 0.012, 0.02],
            ],
            14,
          ),
          '#17191b',
        );
        fc.add(BOX, '#aab7c0', M4(s * 0.312, 1.193, 0.9135, s * 0.16, 0.078, 0.038, 0.004));
        fc.add(
          loft(
            [
              [s * 0.1, 0.6, wb - 0.13, 0.006],
              [s * 0.11, 0.75, wb - 0.16, 0.006],
              [s * 0.16, 0.93, 1.0, 0.006],
            ],
            8,
          ),
          '#1a1c1e',
        );
      }
      both(fp, W, [0, 1.04, 1.12], [0.075, 1.015, 1.1], [0.1, 1.04, 0.985], [0, 1.085, 1.0]);
      both(fg, W, [0.075, 1.015, 1.1], [0.09, 0.965, 1.05], [0.115, 0.985, 0.955], [0.1, 1.04, 0.985]);
      both(fg, W, [0, 1.085, 1.0], [0.1, 1.04, 0.985], [0.085, 1.03, 0.955], [0, 1.065, 0.955]);
      both(fg, W, [0, 1.065, 0.955], [0.085, 1.03, 0.955], [0.08, 0.97, 0.95], [0, 0.965, 0.95]);
      mesh(fk.geo(), MAT.solid, F);
      mesh(fc.geo(), this.m.metal, F);
      mesh(fp.geo(), this.m.paint, F);
      mesh(fg.geo(), this.m.gloss, F);
      this.cv = document.createElement('canvas');
      this.cv.width = 320;
      this.cv.height = 150;
      this.tex = new THREE.CanvasTexture(this.cv);
      this.tex.colorSpace = THREE.SRGBColorSpace;
      {
        const p = new THREE.Mesh(
          new THREE.PlaneGeometry(0.15, 0.07),
          new THREE.MeshBasicMaterial({ map: this.tex, side: THREE.DoubleSide, toneMapped: false }),
        );
        p.position.set(0, 1.06, 0.951);
        p.rotation.set(-0.62, Math.PI, 0, 'YXZ');
        F.add(p);
        fk;
        const b = new THREE.Mesh(BOX, this.m.gloss);
        b.scale.set(0.166, 0.086, 0.012);
        b.position.set(0, 1.055, 0.962);
        b.rotation.x = 0.62;
        F.add(b);
      }
      mesh(P.geo(), this.m.paint);
      mesh(S.geo(), this.m.stripe);
      mesh(G.geo(), this.m.gloss);
      mesh(K.geo(), MAT.solid);
      mesh(C.geo(), this.m.metal);
      void ALU;
      void MAT2;
      // bánh
      this.wheels = [
        [0, MOTO.R, 0, 0.12, 0],
        [0, R1, wb, 0.095, 1],
      ].map(([x, y, z, w, f]) => {
        const h = new THREE.Group(),
          [t, m, d] = motoWheel(y, w, f);
        h.position.set(x, y, z);
        const T = new THREE.Mesh(t, MAT.solid);
        T.castShadow = true;
        h.add(T, new THREE.Mesh(m, this.m.rim), new THREE.Mesh(d, this.m.metal));
        (f ? F : this.ext).add(h);
        return h;
      });
      this.spin = 0;
      {
        const cal = new Batch();
        cal.box(0.03, 0.075, 0.045, '#c9a53a', 0.075, 0.36, wb - 0.11);
        mesh(cal.geo(), MAT.solid, F);
      }
      // đèn
      const L = (on, off) => ({
        on: new THREE.MeshBasicMaterial({ color: on, fog: false, side: THREE.DoubleSide, toneMapped: false }),
        off: new THREE.MeshPhongMaterial({ color: off, shininess: 120, side: THREE.DoubleSide }),
      });
      this.L = {
        drl: L('#f4f9ff', '#dfe8ee'),
        head: L('#ffffff', '#aebcc4'),
        tail: L('#ff1f12', '#6c100c'),
        dim: L('#b3120b', '#6c100c'),
        ind: L('#ffa01a', '#8a6a34'),
      };
      this.lamps = {};
      const lamp = (k, g, to = this.ext) => {
          const q = new THREE.Mesh(g, this.L[k === 'L' || k === 'R' ? 'ind' : k].off);
          to.add(q);
          (this.lamps[k] ||= []).push(q);
        },
        face = (...p) => {
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(p.flat(), 3));
          g.setIndex([0, 1, 2, 0, 2, 3]);
          g.computeVertexNormals();
          return g;
        };
      for (const s of [1, -1]) {
        const k = s > 0 ? 'L' : 'R';
        lamp(
          'head',
          face([s * 0.014, 0.845, 1.348], [s * 0.1, 0.812, 1.334], [s * 0.078, 0.755, 1.338], [s * 0.014, 0.775, 1.351]),
        );
        lamp(
          'drl',
          face([s * 0.012, 0.873, 1.343], [s * 0.113, 0.832, 1.322], [s * 0.115, 0.82, 1.324], [s * 0.012, 0.86, 1.346]),
        );
        const ind = new THREE.SphereGeometry(1, 10, 8);
        ind.scale(0.032, 0.014, 0.018);
        const f = ind.clone();
        f.translate(s * 0.205, 0.885, 1.09);
        lamp(k, f);
        ind.translate(s * 0.115, 0.7, -0.52);
        lamp(k, ind);
        const st = new Batch();
        bar(st, '#17191b', [s * 0.03, 0.705, -0.5], [s * 0.1, 0.7, -0.52], 0.007);
        bar(st, '#17191b', [s * 0.15, 0.89, 1.1], [s * 0.19, 0.886, 1.09], 0.007);
        mesh(st.geo(), MAT.solid);
        lamp(
          'tail',
          face([s * 0.006, 0.894, -0.536], [s * 0.1, 0.853, -0.4], [s * 0.104, 0.834, -0.39], [s * 0.006, 0.868, -0.532]),
        );
      }
      lamp('tail', face([-0.028, 0.893, -0.538], [0.028, 0.893, -0.538], [0.03, 0.848, -0.523], [-0.03, 0.848, -0.523]));
      const bl = new THREE.Mesh(
        new THREE.PlaneGeometry(0.9, 2.3),
        new THREE.MeshBasicMaterial({
          transparent: true,
          depthWrite: false,
          opacity: 0.5,
          map: canvasTex(64, 128, (c, w, h) => {
            c.clearRect(0, 0, w, h);
            const g = c.createRadialGradient(32, 32, 2, 32, 32, 32);
            g.addColorStop(0, 'rgba(0,0,0,.9)');
            g.addColorStop(0.5, 'rgba(0,0,0,.45)');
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
      bl.position.set(0, 0.03, 0.64);
      this.g.add(bl);
      this.person();
      this.paint(ci);
      this.eye = V3(0, 1.5, 0.27);
      this.fd = 1;
      this.top = null;
      this.limbs(0, 1);
      this.screen({ v: 0, g: 'N', r: 0, lim: 50, time: '' });
    }
    paint(ci) {
      const [c, , s] = MOTO.PAINTS[ci] || MOTO.PAINTS[0];
      this.m.paint.color.set(c);
      this.m.stripe.color.set(s);
      if (ci === 2) {
        this.m.paint.roughness = 0.55;
        this.m.paint.clearcoat = 0.15;
      } else {
        this.m.paint.roughness = 0.34;
        this.m.paint.clearcoat = 1;
      }
      const g = this.decal.image.getContext('2d'),
        w = 512,
        h = 256;
      g.clearRect(0, 0, w, h);
      g.fillStyle = s;
      g.textAlign = 'center';
      g.font = 'italic 800 150px "Barlow Condensed",Arial';
      g.fillText('CÒ 150', w * 0.5, 176, 420);
      g.fillRect(70, 200, 330, 9);
      this.decal.needsUpdate = true;
      this.jacket?.color.set(ci === 0 ? '#ffffff' : '#ffffff');
    }
    person() {
      // người lái: áo khoác, quần jean, giày, găng, mũ bảo hiểm trùm đầu
      const R = (this.rider = new THREE.Group()),
        J = '#26323f',
        J2 = '#c9cfd2',
        Q = '#2c3a52',
        SK = '#c99770';
      this.body.add(R);
      this.trunk = new THREE.Group();
      R.add(this.trunk);
      const B = new Batch(),
        add = (g, m, to) => {
          const q = new THREE.Mesh(g, m);
          q.castShadow = true;
          to.add(q);
          return q;
        };
      B.add(
        loft(
          [
            [0, 0.83, 0.14, 0.13, 0.1],
            [0, 0.9, 0.17, 0.165, 0.125],
            [0, 1.0, 0.2, 0.155, 0.11],
            [0, 1.12, 0.25, 0.165, 0.112],
            [0, 1.25, 0.305, 0.19, 0.118],
            [0, 1.345, 0.345, 0.185, 0.105],
            [0, 1.4, 0.37, 0.12, 0.08],
            [0, 1.44, 0.39, 0.065, 0.062],
          ],
          22,
          0.85,
        ),
        J,
      )
        .add(
          loft(
            [
              [0, 0.8, 0.14, 0.12, 0.06],
              [0, 0.85, 0.16, 0.168, 0.13],
              [0, 0.91, 0.19, 0.158, 0.118],
            ],
            20,
            0.85,
          ),
          Q,
        )
        .add(
          loft(
            [
              [0, 1.43, 0.385, 0.055, 0.055],
              [0, 1.5, 0.415, 0.052, 0.056],
            ],
            14,
          ),
          SK,
        );
      B.add(
        loft(
          [
            [0, 1.262, 0.2, 0.15, 0.012],
            [0, 1.23, 0.188, 0.15, 0.012],
          ],
          14,
          0.6,
        ),
        J2,
      );
      for (const s of [-1, 1]) B.add(BL, J, M4(s * 0.195, 1.35, 0.345, 0, 0.068, 0.066, 0.074));
      add(B.geo(), MAT.solid, this.trunk);
      const h = new Batch(),
        sph = (sx, sy, sz, y, z, c, a0 = 0, a1 = Math.PI) => {
          const g = new THREE.SphereGeometry(1, 28, 20, 0, 6.2832, a0, a1 - a0);
          g.scale(sx, sy, sz);
          g.translate(0, y, z);
          h.add(g, c);
        };
      sph(0.128, 0.14, 0.15, 1.6, 0.425, '#f1efe8');
      h.add(
        loft(
          [
            [0, 1.5, 0.44, 0.1, 0.085],
            [0, 1.53, 0.47, 0.112, 0.095],
            [0, 1.575, 0.485, 0.112, 0.082],
          ],
          20,
          0.8,
        ),
        '#f1efe8',
      );
      {
        const g = new THREE.CylinderGeometry(0.131, 0.131, 0.02, 30, 1, true, -0.5, 1);
        void g;
      }
      for (const a of [Math.PI / 2, Math.PI * 1.5]) {
        const g = new THREE.SphereGeometry(1, 8, 14, a - 0.16, 0.32, 0, a < 3 ? 0.95 : 1.75);
        g.scale(0.1305, 0.1425, 0.1525);
        g.translate(0, 1.6, 0.425);
        h.add(g, '#c3161e');
      }
      const helm = add(
        h.geo(),
        new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 90, side: THREE.DoubleSide }),
        this.trunk,
      );
      this.helm = helm;
      {
        const v = new THREE.SphereGeometry(1, 26, 12, Math.PI / 2 - 1.08, 2.16, 1.08, 0.62);
        v.scale(0.1315, 0.1425, 0.157);
        v.translate(0, 1.6, 0.427);
        const q = new THREE.Mesh(v, this.m.visor);
        this.trunk.add(q);
      }
      const seg = (r0, r1, l, c, ex) => {
        const b = new Batch(),
          g = new THREE.CylinderGeometry(r1, r0, l, 14, 1);
        g.translate(0, l / 2, 0);
        b.add(g, c);
        for (const [y, r] of [
          [0, r0],
          [l, r1],
        ])
          b.add(BL, c, M4(0, y, 0, 0, r));
        ex?.(b);
        return add(b.geo(), MAT.solid, R);
      };
      this.lm = [-1, 1].map(s => ({
        s,
        a1: seg(0.06, 0.048, 0.33, J),
        a2: seg(0.047, 0.034, 0.3, J, b => {
          b.add(BL, '#15171a', M4(0, 0.345, 0.005, 0, 0.036, 0.055, 0.042));
        }),
        l1: seg(0.088, 0.064, 0.44, Q),
        l2: seg(0.062, 0.042, 0.44, Q),
        ft: seg(0.001, 0.001, 0.001, '#15171a', b => {
          b.add(
            loft(
              [
                [0, -0.035, -0.07, 0.036, 0.035],
                [0, -0.04, 0.02, 0.04, 0.034],
                [0, -0.052, 0.12, 0.043, 0.024],
                [0, -0.06, 0.19, 0.028, 0.014],
              ],
              14,
              0.7,
            ),
            '#1a1c1f',
          )
            .box(0.082, 0.016, 0.27, '#e9e7e0', 0, -0.078, 0.055)
            .add(
              loft(
                [
                  [0, -0.03, 0, 0.042, 0.046],
                  [0, 0.06, 0, 0.043, 0.046],
                ],
                12,
              ),
              '#1a1c1f',
            );
        }),
      }));
    }
    limbs(st, fd) {
      // tay theo ghi đông, dừng xe thì chống chân trái
      const Y = V3(0, 1, 0),
        put = (m, a, b) => {
          m.position.copy(a);
          m.quaternion.setFromUnitVectors(Y, b.clone().sub(a).normalize());
        },
        H = V3(...MOTO.HEAD),
        ax = V3(0, Math.cos(MOTO.RAKE), Math.sin(MOTO.RAKE));
      for (const q of this.lm) {
        const s = q.s,
          sh = V3(s * 0.2, 1.35, 0.35),
          hd = V3(s * 0.325, 1.02, 0.85)
            .sub(H)
            .applyAxisAngle(ax, -st)
            .add(H),
          el = knee(sh, hd, 0.33, 0.32, V3(s * 0.75, -0.75, -0.1));
        put(q.a1, sh, el);
        put(q.a2, el, hd);
        const hip = V3(s * 0.1, 0.87, 0.2),
          down = s > 0 ? fd : 0,
          foot = V3(s * 0.2, 0.385, 0.375).lerp(V3(s * 0.37, 0.09, 0.27), down),
          kn = knee(hip, foot, 0.44, 0.44, V3(s * 0.12 + s * 0.3 * down, 0.5, 1));
        put(q.l1, hip, kn);
        put(q.l2, kn, foot);
        q.ft.position.copy(foot);
        q.ft.rotation.set(down ? 0 : 0.12, s * -0.08 - s * 0.2 * down, 0);
      }
    }
    inside(v) {
      this.trunk.visible = !v;
      for (const q of this.lm) q.a1.visible = !v || true;
    }
    pose(x, y, z, h, pitch, v, steer, f, dt, blink, dark) {
      this.g.position.set(x, y, z);
      this.g.rotation.set(0, h, 0);
      this.g.rotateX(-pitch);
      this.spin += (v * dt) / MOTO.R;
      for (const w of this.wheels) w.rotation.x = this.spin;
      this.turn.rotation.y = -steer;
      const to = Math.abs(v) < 0.7 ? 1 : 0;
      this.fd += clamp(to - this.fd, -dt * 3.2, dt * 2.6);
      this.limbs(steer, smooth(this.fd));
      const set = (k, m) => {
          for (const q of this.lamps[k]) q.material = m;
        },
        L = this.L;
      set('drl', L.drl.on);
      set('head', f.light ? L.head.on : L.head.off);
      set('tail', f.brake ? L.tail.on : f.light ? L.dim.on : L.tail.off);
      set('L', f.left && blink ? L.ind.on : L.ind.off);
      set('R', f.right && blink ? L.ind.on : L.ind.off);
      const k = DH.on.sky ? 1 : 1 - dark * 0.86; // soi trời thật thì trời tối là vỏ xe tự tối theo
      for (const n of ['paint', 'stripe', 'gloss', 'metal', 'rim', 'visor']) this.m[n].envMapIntensity = k;
    }
    screen(o) {
      // đồng hồ: tốc độ, số, vòng tua
      const c = this.cv.getContext('2d');
      c.fillStyle = '#0a1210';
      c.fillRect(0, 0, 320, 150);
      const n = 22;
      for (let i = 0; i < n; i++) {
        c.fillStyle = i / n < o.r ? (i > n * 0.84 ? '#ff4a35' : '#dff2ea') : '#22302b';
        c.fillRect(10 + i * 13.7, 10 + Math.max(0, 14 - i * 1.3), 10, 24 - Math.max(0, 14 - i * 1.3));
      }
      c.fillStyle = '#eaf6f0';
      c.textAlign = 'right';
      c.font = '800 92px "Barlow Condensed",Arial';
      c.fillText(o.v, 190, 124);
      c.textAlign = 'left';
      c.font = '600 20px Barlow,Arial';
      c.fillText('km/h', 198, 124);
      c.font = '800 58px "Barlow Condensed",Arial';
      c.fillStyle = o.g === 'N' ? '#4fe08a' : '#ffd35a';
      c.textAlign = 'center';
      c.fillText(o.g, 284, 104);
      c.fillStyle = '#9db3aa';
      c.font = '600 18px Barlow,Arial';
      c.fillText(o.time, 40, 142);
      if (o.L) {
        c.fillStyle = '#4fe08a';
        c.fillText('◀', 16, 60);
      }
      if (o.R) {
        c.fillStyle = '#4fe08a';
        c.fillText('▶', 306, 60);
      }
      this.tex.needsUpdate = true;
    }
  }
  MOTO.Model = MotoModel;
}
