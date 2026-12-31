// Xe giường nằm hai tầng, chọn trong gara. Nạp sau vehicles.js, dùng lại khung xe và đèn của BusModel.
const BEDS = 8; // các màu từ số này trở đi là xe giường nằm
PAINTS.push(
  ['#0e6f7c', 'Giường nằm xanh két', true],
  ['#2f7d3b', 'Giường nằm xanh lá', true],
  ['#8a1f3f', 'Giường nằm đỏ mận', true],
  ['#27407f', 'Giường nằm xanh chàm', true],
);
// Cây thốt nốt (thân thẳng, tán tròn xòe) và con cò: hình riêng của nhà xe Cánh Cò
function sugarPalm(c, x, y, h, color) {
  c.save();
  c.translate(x, y);
  c.fillStyle = c.strokeStyle = color;
  c.beginPath();
  c.moveTo(-h * 0.035, 0);
  c.quadraticCurveTo(-h * 0.012, -h * 0.5, -h * 0.018, -h * 0.8);
  c.lineTo(h * 0.018, -h * 0.8);
  c.quadraticCurveTo(h * 0.02, -h * 0.5, h * 0.04, 0);
  c.fill();
  for (let i = 0; i < 15; i++) {
    const a = -Math.PI * 1.22 + (i * Math.PI * 1.44) / 14,
      l = h * (0.2 + 0.04 * (i % 2));
    c.save();
    c.translate(0, -h * 0.82);
    c.rotate(a);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(l * 0.6, -h * 0.012);
    for (let k = 0; k < 5; k++) {
      const q = -0.5 + k * 0.25;
      c.lineTo(l * 0.6 + Math.cos(q) * l * 0.5, Math.sin(q) * l * 0.5);
      c.lineTo(l * 0.6 + Math.cos(q + 0.12) * l * 0.34, Math.sin(q + 0.12) * l * 0.34);
    }
    c.closePath();
    c.fill();
    c.restore();
  }
  for (const [u, v] of [
    [-0.05, -0.76],
    [0.04, -0.75],
    [0, -0.72],
  ]) {
    c.beginPath();
    c.arc(u * h, v * h, h * 0.026, 0, 7);
    c.fill();
  }
  c.restore();
}
function heron(c, bx, by, f, k, color) {
  const q = (x, y) => [bx + x * f * k, by + y * k];
  c.fillStyle = color;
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
}
// Vẽ toàn bộ sơn xe lên một tấm: 2 thân bên, đầu và đuôi. Xe giường nằm hai tầng, dải kính liền
function sleeperTexture(ci, big) {
  const key = ci + (big ? 'b' : 's');
  if (busTex[key]) return busTex[key];
  const paint = PAINTS[ci][0],
    dark = '#' + col(paint).multiplyScalar(0.36).getHexString(),
    light = '#' + col(paint).lerp(col('#ffffff'), 0.45).getHexString(),
    K = big ? 1 : 0.5;
  return (busTex[key] = canvasTex(2048 * K, 2048 * K, c => {
    c.scale(K, K);
    c.fillStyle = '#f1f4f1';
    c.fillRect(0, 0, 2048, 2048);
    const glass = (x, y, w, h, r = 16) => {
      const g = c.createLinearGradient(x, y, x + w * 0.2, y + h);
      g.addColorStop(0, '#3c505c');
      g.addColorStop(0.35, '#141e25');
      g.addColorStop(0.7, '#1f2d36');
      g.addColorStop(1, '#0b1217');
      c.fillStyle = g;
      c.beginPath();
      c.roundRect(x, y, w, h, r);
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
        Y = y => oy + (1 - (y - 0.35) / 3.35) * H,
        rect = (z0, z1, y0, y1) => [Math.min(X(z0), X(z1)), Y(y1), Math.abs(X(z1) - X(z0)), Y(y0) - Y(y1)];
      c.save();
      c.beginPath();
      c.rect(0, oy, W, H);
      c.clip();
      const wave = (y0, amp, ph, fill, tail) => {
        c.beginPath();
        for (let z = -3; z <= 9.3; z += 0.15)
          c.lineTo(X(z), Y(y0 + amp * Math.sin(z * 0.72 + ph) + tail * smooth((1.4 - z) / 4.2)));
        c.lineTo(X(9.3), Y(0.2));
        c.lineTo(X(-3), Y(0.2));
        c.closePath();
        c.fillStyle = fill;
        c.fill();
      };
      wave(1.62, 0.06, 0.3, light, 2.6);
      wave(1.5, 0.09, 0, paint, 2.5);
      wave(0.98, 0.1, 1.7, dark, 0.35);
      c.save();
      c.globalAlpha = 0.95;
      c.fillStyle = '#f3cf57';
      c.beginPath();
      c.arc(X(-1.75), Y(2.62), 92, 0, 7);
      c.fill();
      c.restore();
      for (const [z, y, h] of [
        [-2.45, 1.05, 330],
        [-1.35, 1.0, 400],
        [-0.45, 0.95, 250],
      ])
        sugarPalm(c, X(z), Y(y), h, dark);
      glass(...rect(-0.1, left ? 8.8 : 7.1, 1.66, 3.36));
      c.fillStyle = '#0b1116';
      c.fillRect(...rect(-0.1, left ? 8.7 : 7.05, 2.47, 2.53));
      for (let z = 1.75; z < (left ? 8.5 : 6.9); z += 1.86) c.fillRect(...rect(z - 0.03, z + 0.03, 1.68, 3.34));
      for (let z = 0.15; z < (left ? 7 : 6.6); z += 1.86)
        for (const y of [1.72, 2.58]) {
          c.fillStyle = 'rgba(206,190,150,.22)';
          c.fillRect(...rect(z, z + 0.34, y, y + 0.7));
          c.fillStyle = 'rgba(255,255,255,.07)';
          c.fillRect(...rect(z + 0.9, z + 1.2, y, y + 0.7));
        }
      c.strokeStyle = 'rgba(0,0,0,.28)';
      c.lineWidth = 3;
      for (const z of [1.0, 2.55, 4.1]) {
        c.strokeRect(...rect(z, z + 1.5, 0.6, 1.36));
        c.fillStyle = 'rgba(0,0,0,.35)';
        c.fillRect(...rect(z + 0.65, z + 0.85, 0.66, 0.7));
      }
      c.fillStyle = 'rgba(0,0,0,.4)';
      for (let i = 0; i < 6; i++) c.fillRect(...rect(-2.5, -1.2, 0.75 + i * 0.09, 0.79 + i * 0.09));
      if (!left) {
        glass(...rect(7.25, 8.3, 0.5, 2.95));
        c.strokeStyle = '#9aa3a8';
        c.lineWidth = 7;
        c.strokeRect(...rect(7.25, 8.3, 0.5, 2.95));
      }
      for (const z of [0, 6.2]) {
        c.fillStyle = '#0c0d0e';
        c.beginPath();
        c.arc(X(z), Y(0.5), (0.68 * W) / 12, 0, 7);
        c.fill();
      }
      c.textAlign = 'center';
      c.fillStyle = '#ffffff';
      c.font = 'italic 800 112px "Barlow Condensed",Arial';
      c.fillText('CÁNH CÒ', X(3.05), Y(0.92));
      c.font = '600 34px "Barlow Condensed",Arial';
      c.fillText('Cần Thơ · Thốt Nốt · Long Xuyên', X(3.05), Y(0.67));
      c.font = '700 38px "Barlow Condensed",Arial';
      c.fillText('34 GIƯỜNG', X(5.05), Y(1.22));
      heron(c, X(0.95), Y(1.08), left ? -1 : 1, 0.5, '#ffffff');
      c.restore();
    }
    const face = (ox, front) => {
      // 700 x 740 cho 2.6 x 3.35 m
      const X = x => ox + (x / 2.6 + 0.5) * 700,
        Y = y => 1290 + (1 - (y - 0.35) / 3.35) * 740;
      c.save();
      c.beginPath();
      c.rect(ox, 1290, 700, 740);
      c.clip();
      c.fillStyle = paint;
      c.fillRect(ox, 1290, 700, 740);
      c.fillStyle = dark;
      c.beginPath();
      c.moveTo(ox, Y(0.95));
      c.quadraticCurveTo(X(0), Y(0.62), ox + 700, Y(0.95));
      c.lineTo(ox + 700, 2048);
      c.lineTo(ox, 2048);
      c.fill();
      c.textAlign = 'center';
      if (front) {
        c.fillStyle = '#0a1014';
        c.beginPath();
        c.roundRect(X(-1.26), Y(3.62), X(1.26) - X(-1.26), Y(1.32) - Y(3.62), 40);
        c.fill();
        glass(X(-1.2), Y(2.98), X(1.2) - X(-1.2), Y(1.42) - Y(2.98), 26);
        c.fillStyle = '#ffb52e';
        c.font = '700 46px "Barlow Condensed",Arial';
        c.fillText('XE GIƯỜNG NẰM', X(0), Y(3.04), 420);
        for (const s of [-1, 1]) {
          c.fillStyle = '#12181c';
          c.beginPath();
          c.moveTo(X(s * 1.24), Y(1.3));
          c.lineTo(X(s * 0.5), Y(1.08));
          c.lineTo(X(s * 0.58), Y(0.9));
          c.lineTo(X(s * 1.24), Y(0.94));
          c.fill();
          c.strokeStyle = '#eaf6ff';
          c.lineWidth = 9;
          c.beginPath();
          c.moveTo(X(s * 1.22), Y(1.27));
          c.lineTo(X(s * 0.54), Y(1.07));
          c.stroke();
        }
        heron(c, X(0) - 8, Y(1.14), 1, 0.42, '#ffffff');
        c.fillStyle = 'rgba(0,0,0,.5)';
        for (let i = 0; i < 3; i++) c.fillRect(X(-0.5), Y(0.84) + i * 13, X(0.5) - X(-0.5), 6);
      } else {
        c.fillStyle = '#f3cf57';
        c.beginPath();
        c.arc(X(0.35), Y(2.2), 105, 0, 7);
        c.fill();
        sugarPalm(c, X(0.55), Y(1.05), 420, dark);
        sugarPalm(c, X(-0.6), Y(1.05), 330, dark);
        glass(X(-1), Y(3.45), X(1) - X(-1), Y(2.82) - Y(3.45));
        c.fillStyle = 'rgba(0,0,0,.42)';
        for (let i = 0; i < 5; i++) c.fillRect(X(-0.75), Y(1.42) + i * 14, X(0.75) - X(-0.75), 7);
        c.fillStyle = '#fff';
        c.font = 'italic 800 84px "Barlow Condensed",Arial';
        c.fillText('CÁNH CÒ', X(0), Y(0.98));
      }
      c.fillStyle = '#fff';
      c.fillRect(X(-0.27), Y(0.64), X(0.27) - X(-0.27), 50);
      c.fillStyle = '#111';
      c.font = '700 40px "Barlow Condensed",Arial';
      c.fillText('65B-026.' + (10 + ci), X(0), Y(0.64) + 40);
      c.restore();
    };
    face(0, true);
    face(740, false);
    c.fillStyle = '#e6e9e4';
    c.fillRect(1500, 1290, 548, 758); // nóc
  }));
}
let sleeperGeo = null;
function sleeperGeometry() {
  if (sleeperGeo) return sleeperGeo;
  const prof = [
      [1.2, 0.35],
      [1.25, 0.6],
      [1.25, 1.6],
      [1.24, 2.7],
      [1.2, 3.2],
      [1.08, 3.47],
      [0.76, 3.62],
      [0, 3.68],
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
    const v = clamp((p[1] - 0.35) / 3.35, 0.003, 0.997),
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
  return (sleeperGeo = g);
}

{
  const paint = BusModel.prototype.paint;
  BusModel.prototype.paint = function (ci, big) {
    const bed = !!PAINTS[ci][2];
    this.shell.geometry = bed ? sleeperGeometry() : busGeometry();
    if (this.lux) this.lux.visible = bed;
    if (!bed) return paint.call(this, ci, big);
    this.shell.material.map = sleeperTexture(ci, big);
    this.shell.material.needsUpdate = true;
    if (!this.lux) {
      const B = new Batch();
      B.box(1.8, 0.26, 3.2, '#dfe3de', 0, 3.74, 1.6)
        .box(1.3, 0.08, 2.2, '#8b9194', 0, 3.9, 1.6)
        .box(1.5, 0.2, 1.5, '#dfe3de', 0, 3.72, 5.8);
      for (const s of [-1, 1])
        B.box(0.08, 0.1, 0.75, '#20262a', s * 1.2, 3.34, 8.8).box(0.1, 0.8, 0.1, '#20262a', s * 1.33, 3.0, 9.12);
      this.lux = new THREE.Mesh(B.geo(), MAT.solid);
      this.lux.castShadow = true;
      this.ext.add(this.lux);
    }
  };
  // Khoang trong: ba dãy giường hai tầng thay cho ghế ngồi
  Cabin.prototype.style = function (ci) {
    const bed = !!PAINTS[ci][2];
    this.seats.visible = !bed;
    if (bed && !this.beds) {
      const B = new Batch();
      for (let z = -1.9; z < 6; z += 1.86)
        for (const x of [-0.92, 0, 0.92])
          for (const y of [1.02, 2.12]) {
            if (z > 5 && x === 0.92) continue;
            B.box(0.52, 0.07, 1.78, '#8b9194', x, y, z)
              .box(0.48, 0.13, 1.7, '#0e6f7c', x, y + 0.1, z)
              .box(0.46, 0.12, 0.42, '#f3efe3', x, y + 0.24, z - 0.6)
              .box(0.5, 0.5, 0.06, '#0b4f5c', x, y + 0.3, z - 0.87)
              .box(0.44, 0.06, 0.9, '#c9d8c4', x, y + 0.19, z + 0.35);
            if (y > 2) for (const o of [-0.26, 0.26]) B.box(0.04, 2.3, 0.04, '#b9c0c4', x + o, 2.1, z + 0.9);
          }
      this.beds = new THREE.Mesh(B.geo(), MAT.solid);
      this.g.add(this.beds);
    }
    if (this.beds) this.beds.visible = bed;
  };
}
