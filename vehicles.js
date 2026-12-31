// Xe khách (vỏ, khoang lái), xe cộ trên đường.
const PAINTS = [
  ['#0e6f7c', 'Xanh két'],
  ['#c8271c', 'Đỏ'],
  ['#1f4fa3', 'Xanh dương'],
  ['#2f7d3b', 'Xanh lá'],
  ['#e0a100', 'Vàng'],
  ['#7a3b8f', 'Tím'],
  ['#d85a86', 'Hồng'],
  ['#3a4046', 'Xám'],
];
const busTex = {};
// Vẽ toàn bộ sơn xe lên một tấm: 2 thân bên, đầu và đuôi
function busTexture(ci, big) {
  const key = ci + (big ? 'b' : 's');
  if (busTex[key]) return busTex[key];
  const paint = PAINTS[ci][0],
    dark = '#' + col(paint).multiplyScalar(0.45).getHexString(),
    K = big ? 1 : 0.5;
  return (busTex[key] = canvasTex(2048 * K, 2048 * K, c => {
    c.scale(K, K);
    c.fillStyle = '#f6f3ea';
    c.fillRect(0, 0, 2048, 2048);
    const glass = (x, y, w, h) => {
      const g = c.createLinearGradient(x, y, x + w * 0.3, y + h);
      g.addColorStop(0, '#56707e');
      g.addColorStop(0.45, '#1c2a33');
      g.addColorStop(1, '#0d151b');
      c.fillStyle = g;
      c.beginPath();
      c.roundRect(x, y, w, h, 16);
      c.fill();
    };
    for (const left of [true, false]) {
      const oy = left ? 0 : 640,
        H = 600,
        W = 2048,
        X = z => {
          const u = (z + 2.9) / 12;
          return (left ? 1 - u : u) * W;
        },
        Y = y => oy + (1 - (y - 0.35) / 3.25) * H,
        rect = (z0, z1, y0, y1) => [Math.min(X(z0), X(z1)), Y(y1), Math.abs(X(z1) - X(z0)), Y(y0) - Y(y1)];
      c.save();
      c.beginPath();
      c.rect(0, oy, W, H);
      c.clip();
      const path = pts => {
        c.beginPath();
        pts.forEach(p =>
          p.length === 2 ? c.lineTo(X(p[0]), Y(p[1])) : c.bezierCurveTo(X(p[0]), Y(p[1]), X(p[2]), Y(p[3]), X(p[4]), Y(p[5])),
        );
        c.closePath();
      };
      c.fillStyle = paint;
      path([
        [-3, 0.3],
        [-3, 3.7],
        [-1.6, 3.7],
        [0.4, 3.2, 1.6, 1.3, 9.2, 0.95],
        [9.2, 0.3],
      ]);
      c.fill();
      c.fillStyle = dark;
      path([
        [-3, 0.3],
        [-3, 1.5],
        [1, 1.35, 4, 0.75, 9.2, 0.68],
        [9.2, 0.3],
      ]);
      c.fill();
      glass(...rect(-2.5, left ? 8.75 : 7.05, 1.72, 2.98));
      c.fillStyle = '#0b1116';
      for (let z = -0.9; z < (left ? 8.5 : 6.9); z += 1.62) c.fillRect(...rect(z - 0.035, z + 0.035, 1.72, 2.98));
      c.strokeStyle = 'rgba(0,0,0,.25)';
      c.lineWidth = 3;
      for (const z of [1.1, 2.7, 4.3]) c.strokeRect(...rect(z, z + 1.5, 0.62, 1.42));
      c.strokeRect(...rect(-2.6, -0.9, 0.62, 1.42));
      c.fillStyle = 'rgba(0,0,0,.4)';
      for (let i = 0; i < 6; i++) c.fillRect(...rect(-2.4, -1.1, 0.75 + i * 0.1, 0.79 + i * 0.1));
      if (!left) {
        glass(...rect(7.25, 8.3, 0.5, 2.9));
        c.strokeStyle = '#9aa3a8';
        c.lineWidth = 7;
        c.strokeRect(...rect(7.25, 8.3, 0.5, 2.9));
        c.fillStyle = '#9aa3a8';
        c.fillRect(...rect(7.75, 7.8, 0.5, 2.9));
      }
      for (const z of [0, 6.2]) {
        c.fillStyle = '#0c0d0e';
        c.beginPath();
        c.arc(X(z), Y(0.5), (0.68 * W) / 12, 0, 7);
        c.fill();
      }
      c.fillStyle = '#fff';
      c.font = 'italic 800 104px "Barlow Condensed",Arial';
      c.textAlign = 'center';
      c.fillText('CÁNH CÒ', X(2.7), Y(0.74));
      c.font = '600 34px "Barlow Condensed",Arial';
      c.fillStyle = '#fff';
      c.fillText('Sài Gòn · Đà Lạt · Cần Thơ', X(4.1), Y(3.2) + 8);
      c.fillStyle = dark;
      c.fillText('Sài Gòn · Đà Lạt · Cần Thơ', X(4.1), Y(3.2) + 8);
      // con cò
      const bx = X(-1.2),
        by = Y(2.55),
        f = left ? -1 : 1,
        q = (x, y) => [bx + x * f, by + y];
      c.fillStyle = '#fff';
      c.globalAlpha = 0.95;
      c.beginPath();
      c.moveTo(...q(-110, 40));
      c.quadraticCurveTo(...q(-20, 30), ...q(30, -10));
      c.quadraticCurveTo(...q(80, -40), ...q(150, -34));
      c.lineTo(...q(82, -8));
      c.quadraticCurveTo(...q(50, 30), ...q(0, 44));
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(...q(20, 6));
      c.quadraticCurveTo(...q(-20, -90), ...q(-110, -120));
      c.quadraticCurveTo(...q(-90, -20), ...q(-30, 34));
      c.closePath();
      c.fill();
      c.globalAlpha = 1;
      c.restore();
    }
    const face = (ox, front) => {
      // 700 x 740 cho 2.5 x 3.25 m
      const X = x => ox + (x / 2.6 + 0.5) * 700,
        Y = y => 1290 + (1 - (y - 0.35) / 3.25) * 740;
      c.save();
      c.beginPath();
      c.rect(ox, 1290, 700, 740);
      c.clip();
      c.fillStyle = front ? '#f6f3ea' : paint;
      c.fillRect(ox, 1290, 700, 740);
      c.fillStyle = paint;
      c.fillRect(ox, Y(1.45), 700, 740);
      c.fillStyle = dark;
      c.fillRect(ox, Y(0.72), 700, 400);
      if (front) {
        c.fillStyle = '#0c1318';
        c.fillRect(ox, Y(3.2), 700, Y(1.5) - Y(3.2));
        glass(X(-1.2), Y(3.05), X(1.2) - X(-1.2), Y(1.58) - Y(3.05));
        c.fillStyle = '#101010';
        c.fillRect(X(-0.75), Y(3.4), X(0.75) - X(-0.75), 62);
        c.fillStyle = '#ffb52e';
        c.font = '700 54px "Barlow Condensed",Arial';
        c.textAlign = 'center';
        c.fillText('CÁNH CÒ', X(0), Y(3.4) + 50);
        c.fillStyle = '#20272b';
        for (const s of [-1, 1]) {
          c.beginPath();
          c.ellipse(X(s * 0.95), Y(1.02), 78, 34, s * -0.25, 0, 7);
          c.fill();
        }
        c.fillRect(X(-0.5), Y(1.1), X(0.5) - X(-0.5), 40);
      } else {
        glass(X(-1), Y(3), X(1) - X(-1), Y(2) - Y(3));
        c.fillStyle = 'rgba(0,0,0,.45)';
        for (let i = 0; i < 7; i++) c.fillRect(X(-0.8), Y(1.7) + i * 17, X(0.8) - X(-0.8), 8);
        c.fillStyle = '#fff';
        c.font = 'italic 800 80px "Barlow Condensed",Arial';
        c.textAlign = 'center';
        c.fillText('CÁNH CÒ', X(0), Y(1.02));
      }
      c.fillStyle = '#fff';
      c.fillRect(X(-0.27), Y(0.66), X(0.27) - X(-0.27), 52);
      c.fillStyle = '#111';
      c.font = '700 40px "Barlow Condensed",Arial';
      c.fillText('51B-026.' + (10 + ci), X(0), Y(0.66) + 40);
      c.restore();
    };
    face(0, true);
    face(740, false);
    c.fillStyle = '#e8e4d8';
    c.fillRect(1500, 1290, 548, 758); // nóc
  }));
}
let busGeo = null;
function busGeometry() {
  if (busGeo) return busGeo;
  const prof = [
      [1.2, 0.35],
      [1.25, 0.6],
      [1.25, 1.6],
      [1.22, 2.6],
      [1.17, 3.05],
      [1.02, 3.36],
      [0.7, 3.52],
      [0, 3.58],
    ],
    ring = [
      ...prof,
      ...prof
        .slice(0, -1)
        .reverse()
        .map(([x, y]) => [-x, y]),
    ];
  const zs = [
    [-2.9, 0.9, 0.94],
    [-2.72, 0.98, 0.985],
    [-2.4, 1, 1],
    [8, 1, 1],
    [8.55, 0.985, 1],
    [8.9, 0.93, 0.995],
    [9.02, 0.82, 0.98],
  ];
  const V = zs.map(([z, sx, sy], i) =>
      ring.map(([x, y]) => {
        const rake = i > 3 ? (0.62 * smooth((y - 1.35) / 2.1) ** 1.4 * (i - 3)) / 3 : 0;
        return [x * sx, 0.35 + (y - 0.35) * sy, z - rake];
      }),
    ),
    P = [],
    U = [],
    N = ring.length;
  const uv = (p, n) => {
    const v = (p[1] - 0.35) / 3.25,
      T = (x, y) => [x / 2048, 1 - y / 2048];
    if (Math.abs(n[2]) > 0.72) return T((n[2] > 0 ? 350 : 1090) + (p[0] / 2.6) * 700 * (n[2] > 0 ? 1 : -1), 1290 + (1 - v) * 740);
    if (n[1] > 0.75) return T(1700, 1600);
    const u = clamp((p[2] + 2.9) / 12, 0.002, 0.998);
    return n[0] > 0 ? T((1 - u) * 2048, (1 - v) * 600) : T(u * 2048, 640 + (1 - v) * 600);
  };
  const tri = (a, b, c) => {
    const u = b.map((q, i) => q - a[i]),
      w = c.map((q, i) => q - a[i]),
      n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
      l = Math.hypot(...n) || 1;
    for (let i = 0; i < 3; i++) n[i] /= l;
    for (const p of [a, b, c]) {
      P.push(...p);
      U.push(...uv(p, n));
    }
  };
  for (let i = 0; i < zs.length - 1; i++)
    for (let j = 0; j < N - 1; j++) {
      const a = V[i][j],
        b = V[i + 1][j],
        c = V[i + 1][j + 1],
        d = V[i][j + 1];
      tri(a, d, c);
      tri(a, c, b);
    }
  for (const [r, s] of [
    [V[0], -1],
    [V[zs.length - 1], 1],
  ])
    for (let j = 0; j < 7; j++) {
      const a = r[j],
        b = r[j + 1],
        c = r[N - 2 - j],
        d = r[N - 1 - j];
      if (s > 0) {
        tri(a, b, d);
        if (j < 6) tri(b, c, d);
      } else {
        tri(a, d, b);
        if (j < 6) tri(b, d, c);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.computeVertexNormals();
  return (busGeo = g);
}
const lampMat = (on, off) => ({
  on: new THREE.MeshBasicMaterial({ color: on, fog: false, toneMapped: false }),
  off: new THREE.MeshLambertMaterial({ color: off }),
});
const LAMP = {
  head: lampMat('#fffbe8', '#dfe6ea'),
  tail: lampMat('#ff2a1a', '#7a1712'),
  dim: { on: new THREE.MeshBasicMaterial({ color: '#b01a10', toneMapped: false }) },
  ind: lampMat('#ffa21a', '#a06a2a'),
  rev: lampMat('#ffffff', '#c9c9c9'),
};
let wheelGeo = null;
function wheel() {
  if (!wheelGeo) {
    const B = new Batch(),
      t = new THREE.CylinderGeometry(0.5, 0.5, 0.34, 22),
      h = new THREE.CylinderGeometry(0.29, 0.29, 0.36, 12),
      q = new THREE.CylinderGeometry(0.1, 0.1, 0.4, 8);
    for (const g of [t, h, q]) g.rotateZ(Math.PI / 2);
    B.add(t, '#17181a').add(h, '#b9c0c4').add(q, '#4b5054');
    for (let i = 0; i < 8; i++) B.box(0.37, 0.06, 0.06, '#33383b', 0, Math.sin(i * 0.785) * 0.2, Math.cos(i * 0.785) * 0.2);
    wheelGeo = B.geo();
  }
  return new THREE.Mesh(wheelGeo, MAT.solid);
}
class BusModel {
  constructor(ci, big) {
    this.g = new THREE.Group();
    this.body = new THREE.Group();
    this.ext = new THREE.Group();
    this.g.add(this.body);
    this.body.add(this.ext);
    this.shell = new THREE.Mesh(busGeometry(), new THREE.MeshPhongMaterial({ shininess: 60, specular: '#3a4248' }));
    this.shell.castShadow = true;
    this.shell.receiveShadow = true;
    this.ext.add(this.shell);
    this.paint(ci, big);
    const B = new Batch();
    B.box(2.3, 0.3, 11, '#1b1d1f', 0, 0.42, 3.1)
      .box(1.7, 0.22, 2.4, '#d5d2c8', 0, 3.62, 2)
      .box(1.5, 0.18, 1.6, '#d5d2c8', 0, 3.6, 6);
    for (const s of [-1, 1]) {
      B.box(0.07, 0.07, 0.55, '#20262a', s * 1.18, 3.0, 8.75)
        .box(0.24, 0.52, 0.1, '#20262a', s * 1.36, 2.62, 9.0)
        .box(0.2, 0.24, 0.1, '#20262a', s * 1.36, 2.2, 9.0);
    }
    const m = new THREE.Mesh(B.geo(), MAT.solid);
    m.castShadow = true;
    this.ext.add(m);
    this.lamps = { head: [], tail: [], L: [], R: [], rev: [] };
    const add = (k, w, h, x, y, z, kind) => {
      const q = new THREE.Mesh(BOX, LAMP[kind].off);
      q.scale.set(w, h, 0.06);
      q.position.set(x, y, z);
      this.ext.add(q);
      this.lamps[k].push(q);
    };
    for (const s of [-1, 1]) {
      add('head', 0.3, 0.16, s * 0.82, 1.02, 9.0, 'head');
      add('tail', 0.16, 0.5, s * 1.02, 1.5, -2.88, 'tail');
      add(s > 0 ? 'L' : 'R', 0.14, 0.12, s * 1.0, 1.24, 8.94, 'ind');
      add(s > 0 ? 'L' : 'R', 0.16, 0.2, s * 1.02, 1.1, -2.88, 'ind');
      add('rev', 0.16, 0.12, s * 1.02, 0.9, -2.88, 'rev');
    }
    this.wheels = [
      [1.06, 0],
      [-1.06, 0],
      [1.06, 6.2],
      [-1.06, 6.2],
    ].map(([x, z]) => {
      const h = new THREE.Group(),
        w = wheel();
      h.position.set(x, 0.5, z);
      h.add(w);
      this.g.add(h);
      return h;
    });
    this.door = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 2.35, 1.05),
      new THREE.MeshPhongMaterial({ color: '#22313a', shininess: 90 }),
    );
    this.door.position.set(-1.27, 1.72, 7.78);
    this.ext.add(this.door);
    this.hole = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 2.3, 1),
      new THREE.MeshBasicMaterial({ color: '#e9d6ac', toneMapped: false }),
    );
    this.hole.position.set(-1.245, 1.72, 7.78);
    this.ext.add(this.hole);
    this.do = 0;
    this.spin = 0;
  }
  paint(ci, big) {
    this.shell.material.map = busTexture(ci, big);
    this.shell.material.needsUpdate = true;
  }
  // f: {light, brake, left, right, rev, door}
  pose(x, y, z, h, pitch, v, steer, f, dt, blink) {
    this.g.position.set(x, y, z);
    this.g.rotation.set(0, h, 0);
    this.g.rotateX(-pitch);
    this.spin += (v * dt) / 0.5;
    this.wheels.forEach((w, i) => {
      w.rotation.y = i > 1 ? -steer : 0;
      w.children[0].rotation.x = this.spin;
    });
    this.do += clamp((f.door ? 1 : 0) - this.do, -dt * 1.1, dt * 1.1);
    this.door.position.x = -1.27 - Math.min(0.09, this.do * 0.5);
    this.door.position.z = 7.78 - smooth(this.do) * 1.08;
    const set = (k, m) => {
      for (const q of this.lamps[k]) q.material = m;
    };
    set('head', f.light ? LAMP.head.on : LAMP.head.off);
    set('tail', f.brake ? LAMP.tail.on : f.light ? LAMP.dim.on : LAMP.tail.off);
    set('L', f.left && blink ? LAMP.ind.on : LAMP.ind.off);
    set('R', f.right && blink ? LAMP.ind.on : LAMP.ind.off);
    set('rev', f.rev ? LAMP.rev.on : LAMP.rev.off);
  }
}

// Khoang lái nhìn từ ghế tài
const EYE = new THREE.Vector3(0.62, 2.06, 7.08);
class Cabin {
  constructor() {
    this.g = new THREE.Group();
    const B = new Batch(),
      D = '#23282b',
      D2 = '#33393d',
      T = '#cfc7b6';
    B.box(2.46, 0.5, 0.75, D, 0, 1.36, 8.62)
      .box(2.46, 0.06, 0.5, D2, 0, 1.62, 8.72)
      .box(0.86, 0.16, 0.34, D, 0.62, 1.7, 8.42)
      .box(0.55, 0.75, 0.5, D, -0.12, 1.15, 8.2)
      .box(0.5, 0.04, 0.42, D2, -0.12, 1.54, 8.2);
    for (const s of [-1, 1]) {
      B.box(0.12, 1.7, 0.16, D, s * 1.2, 2.4, 8.62)
        .box(0.06, 0.8, 11.4, T, s * 1.23, 1.3, 2.9)
        .box(0.1, 0.06, 11.4, D2, s * 1.2, 1.7, 2.9);
      for (let z = -1.6; z < 7; z += 1.95) if (z < 7) B.box(0.07, 1.4, 0.14, T, s * 1.21, 2.35, z);
    }
    B.box(2.5, 0.3, 0.6, D, 0, 3.2, 8.35)
      .box(2.4, 0.06, 11.4, '#e4ddcd', 0, 3.34, 2.9)
      .box(2.5, 0.06, 11.6, '#4a4f52', 0, 0.92, 2.9)
      .box(2.4, 2.4, 0.1, T, 0, 2.1, -2.7);
    const Q = new Batch();
    for (let z = -2; z < 6.4; z += 0.95)
      for (const x of [-0.95, -0.5, 0.5, 0.95])
        Q.box(0.42, 0.16, 0.44, '#0e5d69', x, 1.36, z)
          .box(0.42, 0.75, 0.13, '#0e6f7c', x, 1.75, z - 0.25)
          .box(0.36, 0.16, 0.14, '#f3efe3', x, 2.1, z - 0.25);
    for (let i = 0; i < 5; i++)
      B.box(0.055, 0.035, 0.02, ['#c8271c', '#e9e6dc', '#2f7d3b', '#e0a100', '#e9e6dc'][i], -0.3 + i * 0.09, 1.57, 8.08);
    B.box(0.07, 0.3, 0.07, D2, 0.06, 1.35, 7.75).box(0.09, 0.08, 0.09, '#111', 0.06, 1.52, 7.75);
    this.g.add(new THREE.Mesh(B.geo(), MAT.solid), (this.seats = new THREE.Mesh(Q.geo(), MAT.solid)));
    this.wheel = new THREE.Group();
    const w = new Batch(),
      rim = new THREE.TorusGeometry(0.235, 0.02, 10, 40);
    w.add(rim, '#17191b')
      .box(0.42, 0.045, 0.02, '#2c3134', 0, 0, 0)
      .box(0.045, 0.22, 0.02, '#2c3134', 0, -0.1, 0)
      .box(0.13, 0.1, 0.035, '#0e6f7c', 0, 0, 0);
    this.wheel.add(new THREE.Mesh(w.geo(), MAT.solid));
    const col1 = new THREE.Group();
    col1.position.set(0.62, 1.47, 7.96);
    col1.rotation.set(0.62, Math.PI, 0, 'YXZ');
    col1.rotation.x = -0.62;
    col1.add(this.wheel);
    this.g.add(col1);
    this.cv = document.createElement('canvas');
    this.cv.width = 512;
    this.cv.height = 160;
    this.tex = new THREE.CanvasTexture(this.cv);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    const p = new THREE.Mesh(
      new THREE.PlaneGeometry(0.72, 0.225),
      new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false }),
    );
    p.position.set(0.62, 1.735, 8.19);
    p.rotation.set(-0.25, Math.PI, 0, 'YXZ');
    this.g.add(p);
    // gạt mưa và nước trên kính
    this.wip = [-0.75, 0.35].map(x => {
      const h = new THREE.Group(),
        m = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: '#0b0c0d' }));
      m.scale.set(0.025, 0.85, 0.015);
      m.position.y = 0.42;
      h.add(m);
      h.position.set(x, 1.68, 8.86);
      h.rotation.x = -0.18;
      this.g.add(h);
      return h;
    });
    this.wt = 0;
    this.wc = document.createElement('canvas');
    this.wc.width = 768;
    this.wc.height = 384;
    this.wetTex = new THREE.CanvasTexture(this.wc);
    this.wet = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 1.5),
      new THREE.MeshBasicMaterial({ map: this.wetTex, transparent: true, depthWrite: false, fog: false }),
    );
    this.wet.position.set(0, 2.42, 8.72);
    this.wet.rotation.set(-0.18, Math.PI, 0, 'YXZ');
    this.g.add(this.wet);
    this.dirty = false;
    // con cò treo kính
    this.charm = new THREE.Group();
    const cb = new Batch();
    cb.box(0.006, 0.2, 0.006, '#c8271c', 0, -0.1, 0)
      .box(0.07, 0.07, 0.012, '#c8271c', 0, -0.23, 0, 0.3)
      .box(0.02, 0.13, 0.01, '#e0a100', 0, -0.33, 0);
    this.charm.add(new THREE.Mesh(cb.geo(), MAT.solid));
    this.charm.position.set(-0.1, 3.06, 8.5);
    this.g.add(this.charm);
  }
  update(b, f, dt, rain, wipers, blink, limit) {
    this.wheel.rotation.z = -b.steer * 7.5;
    this.charm.rotation.z += (clamp(b.ay * 0.1, -0.6, 0.6) - this.charm.rotation.z) * dt * 4;
    this.charm.rotation.x += (clamp(b.ax * 0.1, -0.6, 0.6) - this.charm.rotation.x) * dt * 4;
    const moving = wipers || this.wt % 1 > 0.03;
    if (moving) this.wt += dt * 0.8;
    const a = wipers || moving ? Math.sin((this.wt % 1) * Math.PI) * 1.75 : 0;
    this.wip.forEach(w => {
      w.rotation.z = 1.45 - a;
    });
    const c = this.wc.getContext('2d');
    if (rain > 0.03 || this.dirty) {
      const n = Math.random() < (rain * 60 * dt) % 1 ? Math.ceil(rain * 60 * dt) : Math.floor(rain * 60 * dt);
      this.dirty = true;
      for (let i = 0; i < n; i++) {
        const x = Math.random() * 768,
          y = Math.random() * 384,
          r = 1.5 + Math.random() * 3.5;
        c.fillStyle = 'rgba(215,230,238,.42)';
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
        c.fillStyle = 'rgba(20,30,36,.25)';
        c.beginPath();
        c.arc(x, y - r * 0.3, r * 0.6, 0, 7);
        c.fill();
      }
      c.globalCompositeOperation = 'destination-out';
      if (rain < 0.03) {
        c.fillStyle = `rgba(0,0,0,${dt * 0.5})`;
        c.fillRect(0, 0, 768, 384);
      }
      if (moving)
        for (const x of [-0.75, 0.35]) {
          c.save();
          c.translate((0.5 - x / 2.4) * 768, 390);
          c.rotate(-(Math.PI / 2 - (1.45 - a)) + Math.PI / 2);
          c.fillStyle = 'rgba(0,0,0,.9)';
          c.fillRect(-14, -225, 28, 225);
          c.restore();
        }
      c.globalCompositeOperation = 'source-over';
      this.wetTex.needsUpdate = true;
    }
    this.k = (this.k || 0) + 1;
    if (this.k % 3) return;
    this.off = !f.eng;
    const g = this.cv.getContext('2d'),
      lit = night.v > 0.3;
    g.fillStyle = '#0b0f11';
    g.fillRect(0, 0, 512, 160);
    const dial = (x, r, v, max, step, red) => {
      g.strokeStyle = '#dfe8ea';
      g.fillStyle = '#dfe8ea';
      g.lineWidth = 2;
      g.font = '600 15px Barlow,Arial';
      g.textAlign = 'center';
      for (let q = 0; q <= max; q += step) {
        const a = 2.35 + (q / max) * 4.7;
        g.strokeStyle = red && q >= red ? '#ff4a35' : '#dfe8ea';
        g.beginPath();
        g.moveTo(x + Math.cos(a) * r, 82 + Math.sin(a) * r);
        g.lineTo(x + Math.cos(a) * (r - 8), 82 + Math.sin(a) * (r - 8));
        g.stroke();
        g.fillText(q, x + Math.cos(a) * (r - 20), 87 + Math.sin(a) * (r - 20));
      }
      const a = 2.35 + clamp(v / max, 0, 1.02) * 4.7;
      g.strokeStyle = '#ff5a3a';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(x, 82);
      g.lineTo(x + Math.cos(a) * (r - 14), 82 + Math.sin(a) * (r - 14));
      g.stroke();
      g.fillStyle = '#3a4246';
      g.beginPath();
      g.arc(x, 82, 8, 0, 7);
      g.fill();
    };
    dial(92, 72, Math.abs(b.v) * 3.6, 120, 20);
    dial(420, 72, b.rpm / 100, 25, 5, 20);
    g.fillStyle = '#eaf6f2';
    g.font = '800 58px "Barlow Condensed",Arial';
    g.fillText(
      this.off
        ? 'TẮT'
        : b.rev
          ? 'R'
          : b.mt
            ? b.gear || 'N'
            : b.neu || Math.abs(b.v) < 0.1
              ? 'N'
              : (b.low || b.dn || b.man ? 'S' : 'D') + b.gear,
      256,
      72,
    );
    g.font = '600 19px Barlow,Arial';
    g.fillText(Math.round(Math.abs(b.v) * 3.6) + ' / ' + limit, 256, 100);
    g.fillStyle = '#2b3336';
    g.fillRect(196, 124, 120, 12);
    g.fillStyle = b.fuel < 40 ? '#ff4a35' : '#4fd3b2';
    g.fillRect(196, 124, 120 * clamp(b.fuel / (f.tank || 300), 0, 1), 12);
    g.font = '700 26px Arial';
    g.fillStyle = f.left && blink ? '#38ff7d' : '#1d2628';
    g.fillText('◀', 200, 34);
    g.fillStyle = f.right && blink ? '#38ff7d' : '#1d2628';
    g.fillText('▶', 312, 34);
    g.font = '700 15px Barlow,Arial';
    g.fillStyle = f.hand ? '#ff4a35' : '#1d2628';
    g.fillText('PHANH', 256, 22);
    g.fillStyle = f.light ? '#58a6ff' : '#1d2628';
    g.fillText('ĐÈN', 180, 104);
    g.fillStyle = b.heat > 0.6 ? '#ff4a35' : b.heat > 0.4 ? '#ffc21a' : '#1d2628';
    g.fillText('PHANH NÓNG', 256, 152);
    g.fillStyle = f.ret ? '#ffc21a' : '#1d2628';
    g.fillText('HÃM', 334, 104);
    this.tex.needsUpdate = true;
  }
}

// ---------- Xe trên đường ----------
const carGeo = {},
  CARC = ['#e9e9e6', '#22272b', '#a4a9ad', '#8f1f1b', '#1f3f6e', '#d9c9a4', '#4a5a4a'];
function trafficGeo(kind, ci) {
  const k = kind + ci;
  if (carGeo[k]) return carGeo[k];
  const B = new Batch(),
    L = new Batch(),
    c = CARC[ci],
    glass = '#1d2930';
  const shell = (pts, w, color) => {
    const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))),
      g = new THREE.ExtrudeGeometry(s, {
        depth: w - 0.2,
        bevelEnabled: true,
        bevelSize: 0.1,
        bevelThickness: 0.1,
        bevelSegments: 2,
      });
    g.translate(0, 0, -(w - 0.2) / 2);
    g.rotateY(-Math.PI / 2);
    B.add(g, color);
  };
  const wheels = (x, zs, r) => {
    for (const z of zs)
      for (const s of [-1, 1]) {
        const g = new THREE.CylinderGeometry(r, r, 0.24, 14);
        g.rotateZ(Math.PI / 2);
        B.add(g, '#17181a', M4(s * x, r, z));
        const h = new THREE.CylinderGeometry(r * 0.55, r * 0.55, 0.26, 10);
        h.rotateZ(Math.PI / 2);
        B.add(h, '#b5bbbf', M4(s * x, r, z));
      }
  };
  const lamps = (x, y, zf, zr) => {
    for (const s of [-1, 1]) {
      L.box(0.32, 0.13, 0.05, '#fff7df', s * x, y, zf);
      L.box(0.3, 0.14, 0.05, '#ff2a1a', s * x, y + 0.08, zr);
    }
  };
  if (kind === 'car') {
    shell(
      [
        [-2.1, 0.38],
        [2.1, 0.38],
        [2.15, 0.72],
        [1.3, 0.86],
        [-1.95, 0.92],
      ],
      1.75,
      c,
    );
    shell(
      [
        [-1.7, 0.92],
        [1.15, 0.86],
        [0.45, 1.34],
        [-1.05, 1.36],
      ],
      1.55,
      glass,
    );
    shell(
      [
        [-1, 1.4],
        [0.4, 1.38],
        [0.35, 1.42],
        [-0.95, 1.44],
      ],
      1.4,
      c,
    );
    wheels(0.8, [-1.35, 1.35], 0.33);
    lamps(0.65, 0.68, 2.27, -2.23);
  } else if (kind === 'van') {
    shell(
      [
        [-2.6, 0.42],
        [2.6, 0.42],
        [2.62, 1],
        [1.95, 1.25],
        [1.2, 2.15],
        [-2.5, 2.2],
      ],
      1.85,
      c,
    );
    for (const s of [-1, 1]) B.box(0.03, 0.55, 3.4, glass, s * 0.94, 1.65, -0.7);
    const p = (x, y, z) => [x, y, z];
    B.quad(p(0.8, 1.3, 2.05), p(-0.8, 1.3, 2.05), p(-0.75, 2.08, 1.36), p(0.75, 2.08, 1.36), glass);
    B.box(1.5, 0.6, 0.04, glass, 0, 1.7, -2.72);
    wheels(0.85, [-1.6, 1.65], 0.36);
    lamps(0.7, 0.85, 2.74, -2.73);
  } else if (kind === 'truck') {
    const cab = ['#1f5fa8', '#c8271c', '#e9e9e6', '#2f7d3b', '#e0a100', '#1f5fa8', '#c8271c'][ci];
    B.box(2.3, 0.3, 8.2, '#26292b', 0, 0.8, 0);
    shell(
      [
        [2.3, 0.7],
        [4.2, 0.7],
        [4.2, 1.7],
        [3.95, 2.75],
        [2.3, 2.8],
      ],
      2.3,
      cab,
    );
    B.box(2, 0.85, 0.06, glass, 0, 2.15, 4.24);
    B.box(2.45, 2.3, 6.2, ['#d9dcd9', '#8fa3ad', '#d8c9a2', '#c9d4c6', '#b9c4cc', '#e2e2dd', '#a9b7a2'][ci], 0, 2.15, -1.1);
    for (let z = -4; z < 2; z += 0.7) B.box(2.49, 2.2, 0.06, '#8b9194', 0, 2.15, z);
    wheels(1, [-3.1, -2, 3.1], 0.5);
    lamps(0.85, 1, 4.36, -4.26);
  } else {
    B.box(0.22, 0.35, 1.2, c, 0, 0.62, 0)
      .box(0.2, 0.1, 0.75, '#1a1a1a', 0, 0.85, -0.25)
      .box(0.62, 0.05, 0.05, '#333', 0, 1.02, 0.5)
      .box(0.16, 0.5, 0.12, c, 0, 0.75, 0.55);
    for (const z of [-0.62, 0.65]) {
      const g = new THREE.CylinderGeometry(0.3, 0.3, 0.1, 14);
      g.rotateZ(Math.PI / 2);
      B.add(g, '#17181a', M4(0, 0.3, z));
    }
    const s = CLOTHES[ci];
    B.box(0.42, 0.6, 0.26, s, 0, 1.22, -0.2).box(0.4, 0.18, 0.5, '#2f3742', 0, 0.92, 0);
    for (const q of [-1, 1]) B.box(0.1, 0.1, 0.6, s, q * 0.24, 1.25, 0.12);
    B.add(
      TREES.blob,
      ['#c8271c', '#f0f0ec', '#1f5fa8', '#e0a100', '#22272b', '#2f7d3b', '#d85a86'][ci],
      M4(0, 1.68, -0.16, 0, 0.19),
    );
    L.box(0.14, 0.12, 0.05, '#fff7df', 0, 0.92, 0.66);
    L.box(0.14, 0.08, 0.05, '#ff2a1a', 0, 0.75, -0.68);
  }
  return (carGeo[k] = [B.geo(), L.geo()]);
}
const STOPG = {};
function stopGeo(kind) {
  if (!STOPG[kind]) {
    const [x, y, z] = { car: [0.65, 0.78, -2.27], van: [0.7, 0.95, -2.77], truck: [0.85, 1.1, -4.3], bike: [0, 0.77, -0.72] }[
        kind
      ],
      B = new Batch();
    for (const s of x ? [-1, 1] : [1]) B.box(kind === 'bike' ? 0.18 : 0.38, 0.2, 0.05, '#fff', s * x, y, z);
    STOPG[kind] = B.geo();
  }
  return STOPG[kind];
}
// Cảnh sát giao thông đứng cạnh xe máy, tay cầm gậy
function copMesh() {
  const B = new Batch(),
    g = new THREE.Group(),
    T = '#c9a765';
  B.box(0.36, 0.82, 0.22, T, 0, 0.41, 0)
    .box(0.48, 0.64, 0.26, T, 0, 1.13, 0)
    .box(0.5, 0.07, 0.28, '#ffffff', 0, 0.86, 0)
    .add(TREES.blob, '#d9a67c', M4(0, 1.6, 0, 0, 0.15, 0.17, 0.15))
    .box(0.36, 0.08, 0.38, T, 0, 1.75, 0.02)
    .box(0.12, 0.12, 0.62, T, -0.3, 1.36, 0.3)
    .box(0.05, 0.05, 0.6, '#ffffff', -0.3, 1.4, 0.85)
    .box(0.055, 0.055, 0.2, '#c8271c', -0.3, 1.4, 0.95)
    .box(0.12, 0.55, 0.12, T, 0.3, 1.12, 0);
  B.box(0.3, 0.4, 1.5, '#f4f4f0', 1.5, 0.68, 0)
    .box(0.26, 0.12, 0.8, '#1a1a1a', 1.5, 0.94, -0.25)
    .box(0.5, 0.34, 0.3, '#f4f4f0', 1.5, 1, -0.75)
    .box(0.7, 0.06, 0.06, '#333', 1.5, 1.15, 0.5)
    .box(0.1, 0.1, 0.1, '#1f5fd8', 1.35, 1.3, -0.75);
  for (const z of [-0.7, 0.75]) {
    const w = new THREE.CylinderGeometry(0.32, 0.32, 0.12, 14);
    w.rotateZ(Math.PI / 2);
    B.add(w, '#17181a', M4(1.5, 0.32, z));
  }
  const m = new THREE.Mesh(B.geo(), MAT.solid);
  m.castShadow = true;
  g.add(m);
  return g;
}
function trafficMesh(v) {
  const [a, b] = trafficGeo(v.kind, v.c),
    g = new THREE.Group(),
    m = new THREE.Mesh(a, MAT.solid);
  m.castShadow = true;
  const st = new THREE.Mesh(stopGeo(v.kind), LAMP.tail.on);
  g.add(m, new THREE.Mesh(b, MAT.lamp), st);
  g.stop = st;
  return g;
}
