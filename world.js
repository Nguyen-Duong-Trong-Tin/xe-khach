// Cảnh vật dọc tuyến: địa hình, mặt đường, nhà cửa, bến xe, cây, biển báo, trời, mưa. Chỉ dựng phần quanh xe.
const col = c => new THREE.Color(c);
const M4 = (x, y, z, ry = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)),
    new THREE.Vector3(sx, sy, sz),
  );
const PAINT = {};
const paintOf = c => (c.isColor ? c : (PAINT[c] ||= col(c)));

class Batch {
  constructor() {
    this.p = [];
    this.c = [];
    this.n = [];
    this.t = [];
  }
  add(geo, color, m) {
    const g = geo.nx || (geo.nx = geo.index ? geo.toNonIndexed() : geo),
      a = g.attributes.position,
      b = g.attributes.normal,
      v = new THREE.Vector3(),
      c = paintOf(color),
      nm = m && new THREE.Matrix3().getNormalMatrix(m);
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i);
      if (m) v.applyMatrix4(m);
      this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(b, i);
      if (m) v.applyMatrix3(nm).normalize();
      this.n.push(v.x, v.y, v.z);
      this.c.push(c.r, c.g, c.b);
      this.t.push(0.99, 0.01);
    }
    return this;
  }
  // a, b, c, d ngược chiều kim đồng hồ khi nhìn từ mặt trước; uv = [u0, v0, u1, v1]
  quad(a, b, c, d, color, uv) {
    const k = paintOf(color),
      ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2],
      vx = d[0] - a[0],
      vy = d[1] - a[1],
      vz = d[2] - a[2];
    let nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l;
    ny /= l;
    nz /= l;
    const [u0, v0, u1, v1] = uv || [0.99, 0.01, 0.99, 0.01],
      T = [
        [u0, v0],
        [u1, v0],
        [u1, v1],
        [u0, v1],
      ],
      Q = [a, b, c, d];
    for (const i of [0, 1, 2, 0, 2, 3]) {
      this.p.push(Q[i][0], Q[i][1], Q[i][2]);
      this.n.push(nx, ny, nz);
      this.c.push(k.r, k.g, k.b);
      this.t.push(T[i][0], T[i][1]);
    }
    return this;
  }
  box(w, h, d, color, x, y, z, ry = 0) {
    return this.add(BOX, color, M4(x, y, z, ry, w, h, d));
  }
  geo() {
    const g = new THREE.BufferGeometry(),
      f = (k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n));
    f('position', this.p, 3);
    f('normal', this.n, 3);
    f('color', this.c, 3);
    f('uv', this.t, 2);
    return g;
  }
}
const BOX = new THREE.BoxGeometry(1, 1, 1);
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function grain(c, w, h, base, amt, n) {
  c.fillStyle = base;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const v = Math.random() > 0.5 ? 255 : 0;
    c.fillStyle = `rgba(${v},${v},${v},${Math.random() * amt})`;
    const s = 1 + Math.random() * 3;
    c.fillRect(Math.random() * w, Math.random() * h, s, s);
  }
}

const night = { v: 0 }; // 0 ban ngày, 1 đêm
const TEX = {
  road: canvasTex(
    1024,
    1024,
    (c, w, h) => {
      const X = d => ((d + 10.2) / 20.4) * w,
        Y = m => (m / 20) * h;
      grain(c, w, h, '#57585a', 0.09, 60000);
      for (const l of [-5.5, -2, 2, 5.5])
        for (const o of [-0.85, 0.85]) {
          const g = c.createLinearGradient(X(l + o - 0.5), 0, X(l + o + 0.5), 0);
          g.addColorStop(0, 'rgba(20,20,22,0)');
          g.addColorStop(0.5, 'rgba(20,20,22,.22)');
          g.addColorStop(1, 'rgba(20,20,22,0)');
          c.fillStyle = g;
          c.fillRect(X(l + o - 0.5), 0, X(1) - X(0), h);
        }
      c.fillStyle = '#8c7a5f';
      c.fillRect(0, 0, X(-8.65), h);
      c.fillRect(X(8.65), 0, w, h);
      for (let i = 0; i < 9000; i++) {
        c.fillStyle = Math.random() > 0.5 ? 'rgba(50,40,25,.3)' : 'rgba(210,195,160,.3)';
        const l = Math.random() > 0.5;
        c.fillRect(l ? Math.random() * X(-8.5) : X(8.5) + Math.random() * (w - X(8.5)), Math.random() * h, 3, 3);
      }
      c.fillStyle = '#e8b93a';
      c.fillRect(X(-0.24), 0, X(0.14) - X(0), h);
      c.fillRect(X(0.1), 0, X(0.14) - X(0), h);
      c.fillStyle = '#e9e9e4';
      for (const d of [-3.75, 3.75]) for (const y of [0, 10]) c.fillRect(X(d - 0.08), Y(y), X(0.16) - X(0), Y(5));
      for (const d of [-7.25, 7.25]) c.fillRect(X(d - 0.08), 0, X(0.16) - X(0), h);
    },
    true,
  ),
  narrow: canvasTex(
    512,
    1024,
    (c, w, h) => {
      // đường đèo hẹp: nhựa cũ vá víu, một vạch giữa
      const X = d => ((d + 4.8) / 9.6) * w;
      grain(c, w, h, '#66655f', 0.11, 34000);
      for (let i = 0; i < 16; i++) {
        c.fillStyle = Math.random() > 0.5 ? 'rgba(40,40,42,.28)' : 'rgba(130,125,112,.22)';
        c.fillRect(X(-3.6 + Math.random() * 6), Math.random() * h, 30 + Math.random() * 80, 30 + Math.random() * 110);
      }
      c.strokeStyle = 'rgba(25,25,25,.5)';
      c.lineWidth = 1.6;
      for (let i = 0; i < 26; i++) {
        let x = X(-3.7 + Math.random() * 7.4),
          y = Math.random() * h;
        c.beginPath();
        c.moveTo(x, y);
        for (let k = 0; k < 6; k++) c.lineTo((x += Math.random() * 22 - 11), (y += Math.random() * 26));
        c.stroke();
      }
      c.fillStyle = '#87745a';
      c.fillRect(0, 0, X(-4), h);
      c.fillRect(X(4), 0, w, h);
      for (let i = 0; i < 5000; i++) {
        c.fillStyle = Math.random() > 0.5 ? 'rgba(50,40,25,.3)' : 'rgba(205,190,155,.3)';
        const l = Math.random() > 0.5;
        c.fillRect(l ? Math.random() * X(-3.85) : X(3.85) + Math.random() * (w - X(3.85)), Math.random() * h, 3, 3);
      }
      c.fillStyle = '#dfb23c';
      for (const y of [0, 0.25, 0.5, 0.75]) c.fillRect(X(-0.07), y * h, X(0.14) - X(0), h * 0.15);
      c.fillStyle = 'rgba(232,232,226,.85)';
      for (const d of [-3.8, 3.8]) c.fillRect(X(d - 0.06), 0, X(0.12) - X(0), h);
    },
    true,
  ),
  single: canvasTex(
    512,
    1024,
    (c, w, h) => {
      // một làn, không vạch kẻ, cỏ lấn mép đường
      const X = d => ((d + 2.9) / 5.8) * w;
      grain(c, w, h, '#6d6a62', 0.12, 20000);
      for (let i = 0; i < 14; i++) {
        c.fillStyle = Math.random() > 0.5 ? 'rgba(45,44,42,.28)' : 'rgba(150,140,120,.25)';
        c.fillRect(X(-2 + Math.random() * 3.2), Math.random() * h, 20 + Math.random() * 60, 30 + Math.random() * 110);
      }
      for (const t of [-0.95, 0.95]) {
        c.fillStyle = 'rgba(30,30,30,.13)';
        c.fillRect(X(t - 0.3), 0, X(0.6) - X(0), h);
      }
      for (let i = 0; i < 5200; i++) {
        const y = Math.random() * h,
          l = Math.random() > 0.5,
          k = Math.random() ** 1.7 * 0.85;
        c.fillStyle = ['#7f6f50', '#6f8a3c', '#8a7a58', '#5f7a35'][Math.floor(Math.random() * 4)];
        const x = l ? X(-2.9 + k) : X(2.9 - k);
        c.fillRect(x - 3, y, 3 + Math.random() * 5, 3 + Math.random() * 6);
      }
    },
    true,
  ),
  ground: canvasTex(
    512,
    512,
    (c, w, h) => {
      grain(c, w, h, '#d6d6d0', 0.2, 26000);
      for (let i = 0; i < 5000; i++) {
        c.strokeStyle = `rgba(${Math.random() > 0.5 ? '30,40,10' : '255,255,230'},.16)`;
        c.beginPath();
        const x = Math.random() * w,
          y = Math.random() * h;
        c.moveTo(x, y);
        c.lineTo(x + Math.random() * 6 - 3, y - 7);
        c.stroke();
      }
    },
    true,
  ),
  water: canvasTex(
    512,
    512,
    (c, w, h) => {
      c.fillStyle = '#c9d2c4';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        const x = Math.random() * w,
          y = Math.random() * h,
          l = 14 + Math.random() * 46;
        c.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(70,100,100,.12)';
        for (const o of [-w, 0, w]) {
          c.beginPath();
          c.ellipse(x + o, y, l, 1.6 + Math.random() * 1.6, 0, 0, 7);
          c.fill();
        }
      }
    },
    true,
  ),
  glow: canvasTex(128, 128, c => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, '#ffdca0');
    g.addColorStop(0.5, '#6b5024');
    g.addColorStop(1, '#000');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  }),
};
// Bảng mặt tiền: 4 cột x 2 hàng, mỗi ô là một căn nhà ống hoặc một mảng cao ốc
const SHOPS = [
  ['PHỞ BÒ', '#b3261e'],
  ['CÀ PHÊ', '#5a3a22'],
  ['TẠP HÓA', '#0c6b58'],
  ['SỬA XE', '#1d4e89'],
  ['BÁNH MÌ', '#c98a00'],
  ['NHÀ THUỐC', '#17803d'],
];
function drawFacades(lit) {
  return (c, w, h) => {
    const r = rng(4),
      cw = w / 4,
      ch = h / 2;
    c.fillStyle = lit ? '#000' : '#fff';
    c.fillRect(0, 0, w, h);
    const warm = () => ['#ffd48a', '#ffe9bd', '#cfe6ff'][Math.floor(r() * 3)];
    for (let k = 0; k < 8; k++) {
      const x0 = (k % 4) * cw,
        y0 = Math.floor(k / 4) * ch;
      if (k > 5) {
        // cao ốc
        c.fillStyle = lit ? '#000' : k === 6 ? '#dfe5e8' : '#e9e2d6';
        c.fillRect(x0, y0, cw, ch);
        for (let a = 0; a < 5; a++)
          for (let b = 0; b < 8; b++) {
            const on = r() > 0.5;
            c.fillStyle = lit ? (on ? warm() : '#000') : k === 6 ? '#6f8fa3' : '#77838a';
            c.fillRect(x0 + 8 + (a * (cw - 10)) / 5, y0 + 10 + (b * ch) / 8, (cw - 10) / 5 - (k === 6 ? 4 : 14), ch / 8 - 18);
          }
        continue;
      }
      if (!lit) {
        c.fillStyle = '#f4f1ea';
        c.fillRect(x0, y0, cw, ch);
        c.fillStyle = 'rgba(80,60,40,.10)';
        for (let i = 0; i < 8; i++) c.fillRect(x0 + r() * cw, y0, 3 + r() * 6, ch * r());
      }
      const fh = ch / 4;
      for (let f = 0; f < 3; f++) {
        const y = y0 + f * fh;
        if (!lit) {
          c.fillStyle = 'rgba(0,0,0,.16)';
          c.fillRect(x0, y + fh - 7, cw, 7);
        }
        for (const q of k % 2 ? [0.12, 0.56] : [0.2]) {
          const ww = k % 2 ? 0.32 : 0.6,
            on = r() > 0.45;
          c.fillStyle = lit ? (on ? warm() : '#000') : '#5d7480';
          c.fillRect(x0 + q * cw, y + 26, ww * cw, fh - 44);
          if (!lit) {
            c.strokeStyle = k % 3 ? '#ffffff' : '#7a5636';
            c.lineWidth = 6;
            c.strokeRect(x0 + q * cw, y + 26, ww * cw, fh - 44);
            c.beginPath();
            c.moveTo(x0 + (q + ww / 2) * cw, y + 26);
            c.lineTo(x0 + (q + ww / 2) * cw, y + fh - 18);
            c.stroke();
          }
        }
        if (!lit && f < 3 && k % 3 !== 1) {
          c.strokeStyle = '#4a4f52';
          c.lineWidth = 3;
          for (let q = 0; q <= 12; q++) {
            c.beginPath();
            c.moveTo(x0 + 14 + (q * (cw - 28)) / 12, y + fh - 40);
            c.lineTo(x0 + 14 + (q * (cw - 28)) / 12, y + fh - 6);
            c.stroke();
          }
          c.fillRect(x0 + 10, y + fh - 42, cw - 20, 4);
        }
      }
      const y = y0 + 3 * fh,
        [n, bg] = SHOPS[k];
      c.fillStyle = lit ? '#ffdf9e' : '#8d7f6c';
      c.fillRect(x0 + 12, y + 40, cw - 24, fh - 42);
      if (!lit) {
        c.fillStyle = '#6b5e4c';
        for (let q = 0; q < 5; q++) c.fillRect(x0 + 22 + q * 44, y + 62, 30, fh - 64);
      }
      c.globalAlpha = lit ? 0.8 : 1;
      c.fillStyle = bg;
      c.fillRect(x0 + 6, y, cw - 12, 38);
      c.globalAlpha = 1;
      c.fillStyle = '#fff';
      c.font = '700 29px "Barlow Condensed",Arial';
      c.textAlign = 'center';
      c.fillText(n, x0 + cw / 2, y + 29);
    }
    c.fillStyle = lit ? '#000' : '#fff';
    c.fillRect(w * 0.975, h * 0.975, w, h); // vùng trơn cho tường bên
  };
}
TEX.face = canvasTex(1024, 1024, drawFacades(false));
TEX.lit = canvasTex(1024, 1024, drawFacades(true));
const MAT = {
  road: new THREE.MeshLambertMaterial({ map: TEX.road }),
  narrow: new THREE.MeshLambertMaterial({ map: TEX.narrow }),
  single: new THREE.MeshLambertMaterial({ map: TEX.single }),
  ground: new THREE.MeshLambertMaterial({ map: TEX.ground, vertexColors: true }),
  solid: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }),
  face: new THREE.MeshLambertMaterial({
    map: TEX.face,
    vertexColors: true,
    emissiveMap: TEX.lit,
    emissive: '#fff',
    emissiveIntensity: 0,
    side: THREE.DoubleSide,
  }),
  glow: new THREE.MeshBasicMaterial({
    map: TEX.glow,
    blending: THREE.AdditiveBlending,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  }),
  lamp: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), // thứ tự phát sáng thì không qua bước nén sáng của Sky.real
  chev: new THREE.MeshLambertMaterial({
    side: THREE.DoubleSide,
    map: canvasTex(128, 108, (c, w, h) => {
      c.fillStyle = '#c8271c';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#fff';
      c.lineWidth = 19;
      for (const x of [22, 66]) {
        c.beginPath();
        c.moveTo(x, 14);
        c.lineTo(x + 36, 54);
        c.lineTo(x, 94);
        c.stroke();
      }
    }),
  }),
};
const LIGHT_MAT = LIGHTS.map(() => ({
  r: new THREE.MeshBasicMaterial({ toneMapped: false }),
  y: new THREE.MeshBasicMaterial({ toneMapped: false }),
  g: new THREE.MeshBasicMaterial({ toneMapped: false }),
}));

// ---------- Địa hình ----------
const AMP = [
  [0, 0],
  [1300, 0],
  [1800, 6],
  [2400, 3],
  [3000, 5],
  [3600, 16],
  [4730, 30],
  [5200, 90],
  [6100, 90],
  [6300, 18],
  [6900, 28],
  [8400, 45],
  [9200, 45],
  [9500, 30],
];
const SIDE = [
  [4730, 0],
  [5000, 0.55],
  [6100, 0.55],
  [6300, 0],
];
let FLAT, SIGNS;
function prepRoute() {
  if (RT.path) {
    WATER = 1.2;
    return TN.prep();
  }
  FLAT = boxBlur(
    Array.from({ length: R.N }, (_, i) => (zoneAt(i * DS, 110) ? 66 : townAt(i * DS) ? 60 : 21 - 7 * nAt(i * DS))),
    15,
  );
  SIGNS = makeSigns();
  WATER = RT.delta ? 1.2 : RT.water ? RT.water.y : -999;
}
let WATER = 1.2; // cao độ mặt nước của tuyến đang chạy
const lat = (a, b) => hash(a * 7349 + 13, b * 9151 + 7);
function noise(x, z) {
  const a = Math.floor(x),
    b = Math.floor(z),
    u = smooth(x - a),
    v = smooth(z - b);
  return (lat(a, b) * (1 - u) + lat(a + 1, b) * u) * (1 - v) + (lat(a, b + 1) * (1 - u) + lat(a + 1, b + 1) * u) * v;
}
function terrain(x, z, cand) {
  let best = 1e12,
    bi = 0;
  for (const i of cand) {
    const q = (x - R.x[i]) ** 2 + (z - R.z[i]) ** 2;
    if (q < best) {
      best = q;
      bi = i;
    }
  }
  const l = locate(x, z, bi),
    D = Math.hypot(x - R.x[l.idx], z - R.z[l.idx]),
    s = l.idx * DS,
    off = D - FLAT[l.idx];
  let y = R.y[l.idx] - 0.4;
  if (RT.delta) {
    // đồng bằng: nền thấp phẳng, kênh dưới cầu, sông lớn bên phải
    y += (2.6 + (noise(x / 40, z / 40) - 0.5) * 0.5 * smooth((D - 60) / 40) - y) * smooth((D - 13) / 24);
    const river = smooth((l.d - 92 - noise(s / 90, 3) * 50) / 30),
      c = bridgeAt(l.s, 34),
      canal = c ? smooth((34 - Math.abs(l.s - c.s)) / 11) : 0;
    y += (-3 - y) * Math.max(river, canal);
    return { y, D, s, d: l.d };
  }
  if (off > 0) {
    const t = smooth(off / 130);
    y +=
      t * lerpKeys(RT.amp || AMP, s) * ((noise(x / 95, z / 95) - 0.35) * 1.5 + noise(x / 31, z / 31) * 0.35) -
      Math.sign(l.d) * lerpKeys(RT.side || SIDE, s) * Math.min(off, RT.drop || 200) * smooth(off / 30);
  }
  const cl = cliffAt(s);
  if (cl > 0) y += l.d > 0 ? -cl * 18 * smooth((D - 1) / 9) : cl * 6.8 * smooth((D - 12) / 6);
  if (RT.water && s > RT.water.from - 700) y = Math.max(y, WATER - 5);
  return { y, D, s, d: l.d };
}
const CELL = 10,
  NC = 16,
  CH = CELL * NC;
const TREES = {
  trunk: new THREE.CylinderGeometry(0.13, 0.2, 1, 5),
  blob: new THREE.IcosahedronGeometry(1, 1),
  cone: new THREE.ConeGeometry(1, 1, 7),
};
{
  const p = TREES.blob.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const k = 0.86 + 0.26 * noise(p.getX(i) * 3 + 9, p.getY(i) * 3 + p.getZ(i) * 5);
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k);
  }
  TREES.blob.computeVertexNormals();
}
function tree(B, kind, x, y, z, r) {
  const k = 0.8 + r() * 0.5;
  if (kind === 'pine') {
    const h = 9 + r() * 7;
    B.add(TREES.trunk, '#6d5238', M4(x, y + h * 0.35, z, 0, 1.3, h * 0.75, 1.3));
    for (let i = 0; i < 4; i++)
      B.add(
        TREES.cone,
        i % 2 ? '#3c5f38' : '#335532',
        M4(x, y + h * (0.42 + i * 0.17), z, i, (2.5 - i * 0.5) * k, h * 0.26, (2.5 - i * 0.5) * k),
      );
  } else if (kind === 'palm') {
    const h = 6 + r() * 4,
      a = r() * 6;
    B.add(TREES.trunk, '#8a7355', M4(x, y + h / 2, z, 0, 1, h, 1));
    for (let i = 0; i < 8; i++) {
      const q = a + i * 0.785,
        p = (l, w, e) => [x + Math.cos(q) * l - Math.sin(q) * w, y + h + e, z + Math.sin(q) * l + Math.cos(q) * w];
      B.quad(p(0, 0, 0), p(1.6, -0.5, 0.5), p(3.3, 0, -1), p(1.6, 0.5, 0.5), i % 2 ? '#5c8436' : '#486f2c');
    }
  } else {
    const h = 3 + r() * 2.5,
      c = kind === 'rubber' ? '#577f38' : ['#4c7431', '#648a3a', '#3f682f'][Math.floor(r() * 3)];
    B.add(TREES.trunk, '#76604a', M4(x, y + h / 2, z, 0, 1.2, h, 1.2));
    B.add(TREES.blob, c, M4(x, y + h + 1.2 * k, z, r() * 6, 2.3 * k, 2.1 * k, 2.3 * k));
    if (kind !== 'rubber') B.add(TREES.blob, c, M4(x + 1.3 * k, y + h + 0.3, z + 0.8, r() * 6, 1.6 * k, 1.4 * k, 1.6 * k));
  }
}
function boat(B, x, z, r) {
  // ghe trên sông
  const ry = r() * 6.28,
    k = 0.8 + r() * 0.9,
    m = M4(x, WATER, z, ry, k),
    v = (a, b, c) => new THREE.Vector3(a, b, c).applyMatrix4(m).toArray(),
    hull = ['#7a4a2a', '#2f6b8a', '#8a3a2a', '#4f7a52'][Math.floor(r() * 4)];
  for (const s of [-1, 1]) {
    B.quad(v(s * 0.8, -0.4, -4), v(s * 0.9, -0.4, 2.5), v(s * 1.25, 0.8, 2.5), v(s * 1.2, 0.8, -4), hull);
    B.quad(v(s * 0.9, -0.4, 2.5), v(0, 0.2, 5.4), v(0, 1.4, 5.8), v(s * 1.25, 0.8, 2.5), hull);
    B.quad(v(s * 0.22, 1.2, 5), v(s * 0.5, 1, 4), v(s * 0.62, 0.8, 4), v(s * 0.3, 0.95, 5), '#d8362a');
  }
  B.quad(v(-1.2, 0.55, -4), v(1.2, 0.55, -4), v(1.2, 0.6, 2.6), v(-1.2, 0.6, 2.6), '#a9804f');
  B.quad(v(-1.2, 0.8, -4), v(1.2, 0.8, -4), v(0.8, -0.4, -4), v(-0.8, -0.4, -4), hull);
  const c = v(0, 1.35, -1.6),
    t = v(0, 2.2, -1.6);
  B.box(1.9 * k, 1.5 * k, 3.4 * k, '#d9c9a0', c[0], c[1], c[2], ry).box(
    2.3 * k,
    0.14 * k,
    4 * k,
    '#8b4a2c',
    t[0],
    t[1],
    t[2],
    ry,
  );
  if (r() < 0.5) {
    const p = v(0, 3, 3),
      q = v(0, 5.4, 3);
    B.box(0.08, 5 * k, 0.08, '#8a7355', p[0], p[1], p[2]);
    for (let i = 0; i < 3; i++) B.add(TREES.blob, ['#e0a100', '#6f9d3a', '#c8562a'][i], M4(q[0], q[1] - i * 0.5, q[2], 0, 0.22));
  } // cây bẹo treo hàng
}
const ROCK = new THREE.DodecahedronGeometry(1, 1);
{
  const p = ROCK.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const k = 0.78 + 0.42 * noise(p.getX(i) * 2.3 + 20, p.getZ(i) * 2.3 + p.getY(i) * 1.7 + 20);
    p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
  }
  ROCK.computeVertexNormals();
}
function buildChunk(ci, cj) {
  const x0 = ci * CH,
    z0 = cj * CH,
    mx = x0 + CH / 2,
    mz = z0 + CH / 2;
  let near = 1e12;
  const cand = [];
  for (let i = 0; i < R.N; i += 5) near = Math.min(near, (mx - R.x[i]) ** 2 + (mz - R.z[i]) ** 2);
  const lim = (Math.sqrt(near) + CH * 1.45) ** 2;
  for (let i = 0; i < R.N; i += 5) if ((mx - R.x[i]) ** 2 + (mz - R.z[i]) ** 2 < lim) cand.push(i);
  const n = NC + 3,
    H = [];
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) H.push(terrain(x0 + (a - 1) * CELL, z0 + (b - 1) * CELL, cand));
  const at = (a, b) => H[(a + 1) * n + b + 1],
    P = [],
    N = [],
    C = [],
    U = [],
    I = [],
    c = new THREE.Color(),
    v = new THREE.Vector3();
  const pal = {
    a: col('#7da03f'),
    b: col('#a3a84c'),
    pass: col('#4f7a35'),
    soil: col('#a0633d'),
    town: col('#8f8a78'),
    high: col('#6a8c40'),
    rock: col('#8f9189'),
  };
  for (let a = 0; a <= NC; a++)
    for (let b = 0; b <= NC; b++) {
      const q = at(a, b),
        x = x0 + a * CELL,
        z = z0 + b * CELL;
      P.push(x, q.y, z);
      U.push(x / 14, z / 14);
      v.set(at(a - 1, b).y - at(a + 1, b).y, 2 * CELL, at(a, b - 1).y - at(a, b + 1).y).normalize();
      N.push(v.x, v.y, v.z);
      const w = noise(x / 48 + 40, z / 48),
        hi = smooth((q.s - 4400) / 700);
      c.copy(pal.a)
        .lerp(pal.b, smooth(w * 2 - 0.5))
        .lerp(q.s > 6250 ? pal.high : pal.pass, hi);
      if (RT.theme) {
        c.copy(pal.pass).lerp(pal.high, smooth(w * 2 - 0.5));
        if (RT.theme === 'karst') c.lerp(pal.b, 0.25 * w).lerp(pal.rock, smooth((0.93 - v.y) * 6) * 0.9);
        if (q.y < WATER + 3) c.set(RT.theme === 'coast' ? '#dcc795' : '#8d8f88');
      } else if (RT.delta) {
        const f = lat(Math.floor(x / 60), Math.floor(z / 40));
        c.set(q.y < WATER + 0.5 ? '#7a6a48' : f < 0.35 ? '#8fb545' : f < 0.6 ? '#6f9d3a' : f < 0.82 ? '#c2b04c' : '#5c8a3c');
      } else if (q.s > 5900 && q.s < 7900) c.lerp(pal.soil, smooth(noise(x / 33, z / 33 + 60) * 3 - 1.4) * 0.8);
      if (v.y < 0.82 && RT.theme !== 'karst') c.lerp(pal.soil, 0.35);
      if (townAt(q.s) && q.D < 66) c.lerp(pal.town, 0.8);
      C.push(c.r, c.g, c.b);
      if (a < NC && b < NC) {
        const i = a * (NC + 1) + b;
        I.push(i, i + 1, i + NC + 1, i + 1, i + NC + 2, i + NC + 1);
      }
    }
  const g = new THREE.BufferGeometry();
  for (const [k, d, m] of [
    ['position', P, 3],
    ['normal', N, 3],
    ['color', C, 3],
    ['uv', U, 2],
  ])
    g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(d), m));
  g.setIndex(I);
  const G = new THREE.Group(),
    gm = new THREE.Mesh(g, MAT.ground);
  gm.receiveShadow = true;
  G.add(gm);
  const r = rng(ci * 991 + cj * 17 + 5),
    B = new Batch(),
    s0 = at(8, 8).s,
    delta = RT.delta,
    theme = RT.theme,
    old = !delta && !theme,
    count = delta ? 34 : theme === 'coast' ? 95 : theme ? 70 : s0 < 1200 ? 8 : s0 < 4500 ? 20 : s0 < 6200 ? 95 : 60;
  const hAt = (x, z) => {
    const fa = (x - x0) / CELL,
      fb = (z - z0) / CELL,
      a = Math.min(NC - 1, Math.floor(fa)),
      b = Math.min(NC - 1, Math.floor(fb)),
      u = fa - a,
      w = fb - b;
    return u + w < 1
      ? at(a, b).y + (at(a + 1, b).y - at(a, b).y) * u + (at(a, b + 1).y - at(a, b).y) * w
      : at(a + 1, b + 1).y + (at(a, b + 1).y - at(a + 1, b + 1).y) * (1 - u) + (at(a + 1, b).y - at(a + 1, b + 1).y) * (1 - w);
  };
  for (let k = 0; k < count; k++) {
    const x = x0 + r() * CH,
      z = z0 + r() * CH,
      q = terrain(x, z, cand),
      t = townAt(q.s);
    if (q.D < (t || zoneAt(q.s, 95) ? 70 : 17 - 4 * nAt(q.s)) || q.D > 330) continue;
    if (theme) {
      const y = hAt(x, z);
      if (y < WATER + 1) {
        if (theme === 'coast' && y < WATER - 2 && r() < 0.05) boat(B, x, z, r);
        continue;
      }
      if (theme === 'karst' && q.d > 0 && lerpKeys(RT.side, q.s) > 0.6 && q.D < 250 && r() < 0.85) continue; // vực Mã Pí Lèng để thoáng, nhìn thấy sông
      if (theme === 'karst' && q.D > 62 && r() < 0.2) {
        const w = 9 + r() * 15,
          h = w * (1.4 + r() * 1.7);
        B.add(ROCK, r() > 0.5 ? '#8a8d86' : '#777b75', M4(x, y + h * 0.25, z, r() * 6, w, h, w * (0.7 + r() * 0.5)));
        if (r() < 0.6) B.add(TREES.blob, '#4f7440', M4(x + w * 0.3, y + h * 0.95, z, 0, w * 0.45, w * 0.3, w * 0.45));
        continue;
      } // núi đá tai mèo
      tree(B, theme === 'coast' ? (y < WATER + 9 ? 'palm' : 'leaf') : r() < 0.4 ? 'pine' : 'leaf', x, y - 0.1, z, r);
      continue;
    }
    if (delta) {
      const y = hAt(x, z);
      if (y < WATER - 1.5 && r() < 0.3) boat(B, x, z, r);
      else if (y > WATER + 0.6) tree(B, r() < 0.62 ? 'palm' : 'leaf', x, y - 0.1, z, r);
      continue;
    }
    tree(
      B,
      q.s < 1500
        ? 'palm'
        : q.s < 4500
          ? r() < 0.25
            ? 'palm'
            : 'leaf'
          : q.s < 6300
            ? 'leaf'
            : q.s < 7300
              ? r() < 0.5
                ? 'leaf'
                : 'pine'
              : 'pine',
      x,
      hAt(x, z) - 0.1,
      z,
      r,
    );
  }
  if (old && s0 > 1300 && s0 < 4300 && noise(ci * 0.7, cj * 0.7) > 0.5)
    for (let a = 0; a < 7; a++)
      for (let b = 0; b < 12; b++) {
        const x = x0 + 12 + a * 21,
          z = z0 + 8 + b * 12.5,
          q = terrain(x, z, cand);
        if (q.D > 26 && q.D < 220 && !townAt(q.s) && !zoneAt(q.s, 110)) tree(B, 'rubber', x, hAt(x, z), z, r);
      } // lô cao su
  if (old && s0 > 6000 && s0 < 8300)
    for (let a = 0; a < 26; a++)
      for (let b = 0; b < 8; b++) {
        const x = x0 + 3 + a * 6,
          z = z0 + 10 + b * 20,
          q = terrain(x, z, cand);
        if (q.D < 27 || q.D > 130 || townAt(q.s) || zoneAt(q.s, 110) || noise(x / 60, z / 60) < 0.4) continue;
        const y1 = hAt(x, z - 9),
          y2 = hAt(x, z + 9),
          m = new THREE.Matrix4().makeRotationX(-Math.atan2(y2 - y1, 18)).setPosition(x, (y1 + y2) / 2 + 0.35, z);
        B.add(BOX, a % 2 ? '#4f8a35' : '#5b983b', m.multiply(new THREE.Matrix4().makeScale(2.2, 1, 19)));
      } // luống chè
  if (B.p.length) {
    const m = new THREE.Mesh(B.geo(), MAT.solid);
    m.castShadow = true;
    G.add(m);
  }
  return G;
}

// ---------- Đoạn đường 100 m ----------
function makeSigns() {
  const SIGNS = [];
  LIMITS.forEach(([s, v], i) => {
    if (i) {
      SIGNS.push({ s, dir: 1, limit: v });
      SIGNS.push({ s, dir: -1, limit: LIMITS[i - 1][1] });
    }
  });
  for (const c of CAMS)
    for (const dir of [1, -1]) SIGNS.push({ s: c - dir * 130, dir, text: ['CAMERA', 'ĐO TỐC ĐỘ'], bg: '#1f4fa3' });
  for (const z of ZONES)
    for (const dir of [1, -1])
      SIGNS.push({
        s: z.s - dir * 170,
        dir,
        text: z.rest ? ['TRẠM DỪNG NGHỈ', Math.round((170 * SCALE) / 1000) + ' km ▸'] : ['BẾN XE', z.name.toUpperCase()],
        bg: z.rest ? '#17603a' : '#1f4fa3',
      });
  for (const s of RT.boards)
    for (const dir of [1, -1]) {
      const next = STOPS.filter(q => (q.s - s) * dir > 0).slice(0, 9);
      if (dir < 0) next.reverse();
      SIGNS.push({
        s,
        dir,
        big: true,
        bg: '#17603a',
        text: next.slice(0, 2).map(q => q.name + '  ' + Math.round((Math.abs(q.s - s) * SCALE) / 1000)),
      });
    }
  for (const q of RT.tolls)
    for (const dir of [1, -1])
      SIGNS.push(
        { s: q.s - dir * 190, dir, big: true, bg: '#1f4fa3', text: ['TRẠM THU PHÍ 300 m', 'ETC làn trái, tiền mặt làn phải'] },
        { s: q.s - dir * 50, dir, limit: 30 },
      );
  for (const q of RT.bridges)
    for (const dir of [1, -1]) SIGNS.push({ s: q.s - dir * 70, dir, text: [q.name.toUpperCase()], bg: '#1f4fa3' });
  for (const [s, dir] of RT.steep ||
    (RT.delta
      ? []
      : [
          [4760, 1],
          [6200, -1],
        ]))
    SIGNS.push({ s, dir, text: ['ĐÈO DỐC', 'VỀ SỐ THẤP'], bg: '#d9a400', fg: '#1a1a1a' });
  return SIGNS;
}
function signMesh(q) {
  const w = q.limit ? 1.15 : q.big ? 5.4 : 3.4,
    h = q.limit ? 1.15 : q.big ? 2.3 : 1.7;
  const t = canvasTex(q.limit ? 128 : 512, q.limit ? 128 : 256, (c, W, H) => {
    if (q.limit) {
      c.clearRect(0, 0, W, H);
      c.fillStyle = '#cf1f1f';
      c.beginPath();
      c.arc(64, 64, 63, 0, 7);
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(64, 64, 49, 0, 7);
      c.fill();
      c.fillStyle = '#111';
      c.font = '700 62px "Barlow Condensed",Arial';
      c.textAlign = 'center';
      c.fillText(q.limit, 64, 86);
      return;
    }
    c.fillStyle = q.bg;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = q.fg || '#fff';
    c.lineWidth = 8;
    c.strokeRect(12, 12, W - 24, H - 24);
    c.fillStyle = q.fg || '#fff';
    c.font = '700 74px "Barlow Condensed",Arial';
    c.textAlign = 'center';
    q.text.forEach((l, i) => c.fillText(l, W / 2, 112 + i * 88, W - 50));
  });
  return new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshLambertMaterial({ map: t, transparent: !!q.limit, emissive: '#fff', emissiveMap: t, emissiveIntensity: 0.12 }),
  );
}
function textPanel(w, h, text, bg, fg = '#fff') {
  const t = canvasTex(1024, Math.round((1024 * h) / w), (c, W, H) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);
    c.fillStyle = fg;
    c.font = `800 ${H * 0.68}px "Barlow Condensed",Arial`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, W / 2, H * 0.54, W * 0.94);
  });
  return new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshLambertMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: 0.25 }),
  );
}

function buildSegment(k) {
  const G = new THREE.Group(),
    a = k * 50,
    e = Math.min(R.N - 1, a + 50),
    B = new Batch(),
    F = new Batch(),
    L = new Batch(),
    W = new Batch(),
    r = rng(k + 400);
  const pt = (i, d, y) => {
    const h = R.h[i];
    return [R.x[i] - Math.cos(h) * d, R.y[i] + y, R.z[i] + Math.sin(h) * d];
  };
  for (const slim of [0, 1, 2]) {
    // mỗi loại mặt đường một mesh
    const P = [],
      N = [],
      U = [];
    for (let i = a; i < e; i += 2) {
      const j = Math.min(e, i + 2);
      const q = (i + 1) * DS;
      if ((gAt(q) > 0.5 ? 2 : nAt(q) > 0.5 ? 1 : 0) !== slim) continue;
      const w0 = 10.2 - shrink(i * DS),
        w1 = 10.2 - shrink(j * DS);
      for (const [k, d, u] of [
        [i, -w0, 0],
        [i, 0, 0.5],
        [j, -w1, 0],
        [i, 0, 0.5],
        [j, 0, 0.5],
        [j, -w1, 0],
        [i, 0, 0.5],
        [i, w0, 1],
        [j, 0, 0.5],
        [i, w0, 1],
        [j, w1, 1],
        [j, 0, 0.5],
      ]) {
        P.push(...pt(k, d, 0));
        N.push(0, 1, 0);
        U.push(u, (k * DS) / 20);
      }
    }
    if (!P.length) continue;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    const m = new THREE.Mesh(g, [MAT.road, MAT.narrow, MAT.single][slim]);
    m.receiveShadow = true;
    G.add(m);
  }
  const flat = (i, j, side, d0, d1, y0, y1, c) => {
    const A = pt(i, side * d0, y0),
      D = pt(j, side * d0, y0),
      Q = pt(i, side * d1, y1),
      Z = pt(j, side * d1, y1);
    side > 0 ? B.quad(A, Q, Z, D, c) : B.quad(A, D, Z, Q, c);
  };
  for (const side of [-1, 1])
    for (let i = a; i < e; i += 2) {
      const s = i * DS,
        j = i + 2,
        w = wallAt(s + 2),
        town = townAt(s),
        zone = zoneAt(s, 90),
        cross = LIGHTS.some(q => Math.abs(q - s - 2) < 7);
      if (zone && w > 10.3) {
        flat(i, j, side, 8.6, 26.1, 0.015, 0.015, '#4b4d50');
        if (w > 25.5) flat(i, j, side, 26, 66, 0.2, 0.2, '#b9b3a6');
        else {
          flat(i, j, side, 26, 66, 0, 0, '#a59d8c');
        }
      } else if (cross && town) flat(i, j, side, 10, 66, 0.01, 0.01, '#55575a');
      else if (town) {
        flat(i, j, side, 8.75, 8.75, 0, 0.15, '#8d897f');
        flat(i, j, side, 8.75, 15, 0.15, 0.15, i % 4 ? '#b5aea0' : '#aaa394');
        flat(i, j, side, 15, 66, 0.1, 0.05, '#98917f');
      } else if (bridgeAt(s + 2, 36)) {
        flat(i, j, side, 10.1, 10.1, -0.9, 1, '#d8d5cb');
        flat(i, j, side, 10.1, 10.5, 1, 1, '#eceae2');
        flat(i, j, side, 10.5, 10.5, 1, -0.9, '#c4c0b4');
        flat(i, j, side, 0, 10.5, -0.9, -0.9, '#8e8b82');
      } else if (cliffAt(s + 2) > 0.02) {
        // vách núi bên trái, vực bên phải
        const c0 = cliffAt(s),
          c1 = cliffAt(s + 4),
          e0 = 10.15 - shrink(s),
          e1 = 10.15 - shrink(s + 4),
          P = (k, e, d, y) => pt(k, side * (e + d), y),
          q = (d0, d1, y0, y1, col) => {
            const A = P(i, e0, d0, y0(c0, i)),
              b = P(j, e1, d0, y0(c1, j)),
              C = P(j, e1, d1, y1(c1, j)),
              D = P(i, e0, d1, y1(c0, i));
            side > 0 ? B.quad(A, D, C, b, col) : B.quad(A, b, C, D, col);
          };
        const rock = ['#94836a', '#a08e72', '#887860'][(i % 6) >> 1];
        if (side > 0) {
          q(
            0,
            0.7,
            () => 0,
            c => -0.25 - c * 0.3,
            '#7f8a4c',
          );
          q(
            0.7,
            5.5,
            c => -0.25 - c * 0.3,
            c => -1.4 - 12 * c,
            rock,
          );
          q(
            5.5,
            17,
            c => -1.4 - 12 * c,
            c => -1.7 - 31 * c,
            '#6f7a45',
          );
        } else {
          const top = (c, k) => -0.4 + (3.2 + Math.sin(k * 0.21) * 0.5 + Math.sin(k * 0.47) * 0.25) * c;
          q(
            0,
            0.5,
            () => 0,
            () => -0.1,
            '#7f8a4c',
          );
          q(0.5, 1.7, () => -0.1, top, rock);
          q(1.7, 14, top, c => -1.7 + 7.6 * c, '#5f7d3a');
        }
      } else
        flat(i, j, side, 10.1 - shrink(s + 2), 24 - 1.4 * shrink(s + 2), 0, -1.7, s > 4600 || RT.theme ? '#5f7d3a' : '#82994a');
    }
  const near = (s, m) => zoneAt(s, m) || LIGHTS.some(q => Math.abs(q - s) < 14);
  for (let s = a * DS; s < e * DS; s += 5)
    for (const side of [-1, 1]) {
      const town = townAt(s),
        i = Math.round(s / DS);
      if (town || zoneAt(s, 92) || bridgeAt(s, 40) || cliffAt(s) > 0.05) continue;
      const rail =
        Math.abs(R.cv[i]) > 0.003 ||
        ((RT.pass ? s > RT.pass[0] && s < RT.pass[1] : !RT.delta && s > 4760 && s < 6230) && side > 0);
      if (rail) {
        const A = pt(i, side * (10.4 - shrink(s)), 0),
          Q = pt(Math.min(R.N - 1, i + 3), side * (10.4 - shrink(s + 6)), 0);
        B.quad(
          [A[0], A[1] + 0.45, A[2]],
          [Q[0], Q[1] + 0.45, Q[2]],
          [Q[0], Q[1] + 0.8, Q[2]],
          [A[0], A[1] + 0.8, A[2]],
          '#c9cdd0',
        );
        B.box(0.14, 0.8, 0.14, '#8f9396', A[0], A[1] + 0.4, A[2]);
        if (s % 10 === 0) L.box(0.1, 0.12, 0.05, '#ff7a1a', A[0], A[1] + 0.9, A[2]);
      } else if (s % 10 === 0) {
        const A = pt(i, side * (10.3 - shrink(s)), 0);
        B.box(0.18, 0.9, 0.18, '#f1efe8', A[0], A[1] + 0.45, A[2], R.h[i]).box(
          0.19,
          0.22,
          0.19,
          '#c8271c',
          A[0],
          A[1] + 0.8,
          A[2],
          R.h[i],
        );
      }
    }
  // Nhà phố
  for (const [t0, t1, kind] of TOWNS)
    for (const side of [-1, 1]) {
      const q = rng(Math.round(t0) + side * 7 + k * 3);
      let s = Math.max(t0, a * DS);
      while (s < Math.min(t1, e * DS)) {
        if (bridgeAt(s, 50)) {
          s += 5;
          continue;
        }
        const w = 4.4 + q() * 1.8 + (kind === 'dalat' ? 2.5 : 0),
          mid = s + w / 2;
        s += w + (q() < 0.12 ? 5 : 0.1);
        if (near(mid, 96) || mid > R.len - 6) continue;
        const fl = kind === 'city' || kind === 'mekong' ? 3 + Math.floor(q() * 3) : 2 + Math.floor(q() * 2.4),
          H = fl * 3.5,
          dep = 13,
          p = road(mid, side * (16 + q() * 1.2 + dep / 2)),
          ry = p.h + (side * Math.PI) / 2,
          cell = Math.floor(q() * 6),
          tint = ['#ffffff', '#ffe9b0', '#cfe3d4', '#f6c9b4', '#c9dcea', '#e9dcc4', '#f3e27f'][Math.floor(q() * 7)];
        const m = M4(p.x, p.y, p.z, ry),
          v = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(m).toArray(),
          u0 = (cell % 4) / 4,
          v1 = 1 - Math.floor(cell / 4) / 2,
          z = dep / 2;
        F.quad(v(-w / 2, 0, z), v(w / 2, 0, z), v(w / 2, H, z), v(-w / 2, H, z), tint, [
          u0,
          v1 - 0.5,
          u0 + 0.25,
          v1 - 0.5 + Math.min(1, fl / 4) * 0.5,
        ]);
        F.quad(v(w / 2, 0, z), v(w / 2, 0, -z), v(w / 2, H, -z), v(w / 2, H, z), tint);
        F.quad(v(-w / 2, 0, -z), v(-w / 2, 0, z), v(-w / 2, H, z), v(-w / 2, H, -z), tint);
        if (kind === 'dalat') {
          for (const o of [-1, 1])
            F.quad(
              v(-w / 2 - 0.4, H - 0.2, o * (z + 0.5)),
              v(w / 2 + 0.4, H - 0.2, o * (z + 0.5)),
              v(w / 2 + 0.4, H + 3, 0),
              v(-w / 2 - 0.4, H + 3, 0),
              '#a4452f',
            );
          F.quad(v(w / 2, H, z), v(w / 2, H, -z), v(w / 2, H + 2.8, 0), v(w / 2, H, z), tint);
          F.quad(v(-w / 2, H, -z), v(-w / 2, H, z), v(-w / 2, H + 2.8, 0), v(-w / 2, H, -z), tint);
        } else {
          F.quad(v(-w / 2, H, z), v(w / 2, H, z), v(w / 2, H, -z), v(-w / 2, H, -z), '#a7a096');
          if (q() < 0.6) {
            const t = v(0, H + 1, -2);
            B.add(TREES.trunk, '#c9d2d8', M4(t[0], t[1] + 0.4, t[2], 0, 4, 1.4, 4));
          }
        }
        if (q() < 0.5) {
          const t = ['#c43c2f', '#2d6fa8', '#2f8b5b'][Math.floor(q() * 3)];
          B.quad(v(-w / 2, 3, z + 2.2), v(w / 2, 3, z + 2.2), v(w / 2, 3.6, z), v(-w / 2, 3.6, z), t);
        }
        if ((kind === 'city' && q() < 0.22) || (kind === 'mekong' && q() < 0.05)) {
          // cao ốc phía sau
          const tw = 16 + q() * 10,
            th = 6 + Math.floor(q() * 14),
            p2 = road(mid, side * (48 + q() * 60)),
            m2 = M4(p2.x, p2.y - 0.4, p2.z, ry),
            c = 6 + (q() < 0.5 ? 0 : 1),
            tt = ['#ffffff', '#dfe9f2', '#f2e4cf'][Math.floor(q() * 3)];
          for (let f = 0; f < 4; f++) {
            const mm = m2.clone().multiply(new THREE.Matrix4().makeRotationY((f * Math.PI) / 2)),
              vv = (x, y) => new THREE.Vector3(x, y, tw / 2).applyMatrix4(mm).toArray();
            for (let y = 0; y < th; y += 4) {
              const hh = Math.min(4, th - y);
              F.quad(vv(-tw / 2, y * 4), vv(tw / 2, y * 4), vv(tw / 2, (y + hh) * 4), vv(-tw / 2, (y + hh) * 4), tt, [
                (c % 4) / 4 + 0.002,
                0.0,
                (c % 4) / 4 + (c === 7 ? 0.222 : 0.248),
                (0.5 * hh) / 4,
              ]);
            }
          }
          F.add(BOX, '#8f959a', M4(p2.x, p2.y + th * 4 + 0.5, p2.z, ry, tw, 1.4, tw));
        }
      }
    }
  // Đèn đường, cây xanh, cột điện
  for (let s = a * DS + 20; s < e * DS; s += 40)
    for (const side of [-1, 1]) {
      const town = townAt(s),
        p = road(s, side * 11);
      if (town || zoneAt(s, 80)) {
        if (zoneAt(s, 86)) {
          if (side) {
            const z = road(s, side * 27.4);
            B.box(0.18, 9, 0.18, '#6b7276', z.x, z.y + 4.5, z.z);
            const t = road(s, side * 25.6);
            L.box(1.2, 0.14, 0.5, '#ffe2b0', t.x, t.y + 9, t.z, p.h);
            decal(W, t, 9);
          }
          continue;
        }
        const t = road(s, side * 8.4),
          m = road(s, side * 9.7);
        B.box(0.18, 8.4, 0.18, '#6b7276', p.x, p.y + 4.2, p.z).box(2.8, 0.12, 0.12, '#6b7276', m.x, m.y + 8.4, m.z, p.h);
        L.box(1, 0.14, 0.45, '#ffe2b0', t.x, t.y + 8.3, t.z, p.h);
        decal(W, t, 9);
        if (!near(s + 20, 92)) {
          const q = road(s + 20, side * 12.6);
          tree(B, 'leaf', q.x, q.y + 0.1, q.z, r);
        }
      } else if (side > 0 && s < (RT.poles ?? 4700) && !bridgeAt(s + 20, 70)) {
        const q = road(s, -16);
        B.box(0.3, 9.5, 0.3, '#a8a49a', q.x, q.y + 4, q.z).box(2.2, 0.15, 0.15, '#6d6a62', q.x, q.y + 8.3, q.z, q.h);
        if (!townAt(s + 40)) {
          const n = road(s + 40, -16);
          for (const o of [-1, 0, 1]) {
            const A = road(s, -16 + o),
              C = road(s + 40, -16 + o);
            for (let u = 0; u < 4; u++) {
              const f = t => [A.x + (C.x - A.x) * t, A.y + 8.35 + (C.y - A.y) * t - 4 * 0.7 * t * (1 - t), A.z + (C.z - A.z) * t],
                x = f(u / 4),
                y = f((u + 1) / 4);
              B.quad(x, y, [y[0], y[1] + 0.035, y[2]], [x[0], x[1] + 0.035, x[2]], '#26282a');
            }
          }
        }
      }
    }
  if (!townAt(a * DS + 50) && !zoneAt(a * DS + 50, 100)) {
    const p = road(a * DS + 50, 10.9 - shrink(a * DS + 50));
    B.box(0.55, 0.7, 0.25, '#f4f2ec', p.x, p.y + 0.35, p.z, p.h).box(0.56, 0.28, 0.26, '#c8271c', p.x, p.y + 0.75, p.z, p.h);
  }
  for (const s of NODES)
    if (s >= a * DS && s < e * DS)
      for (const dir of [1, -1]) {
        const p = road(s - dir * 14, dir * 5.6 * (dir > 0 ? 0.88 : 1)),
          m = textPanel(1.5, 0.75, 'TRÁNH XE', '#1f4fa3');
        m.position.set(p.x, p.y + 2.1, p.z);
        m.rotation.y = p.h + (dir > 0 ? Math.PI : 0);
        G.add(m);
        B.box(0.08, 2.1, 0.08, '#8b9194', p.x, p.y + 1, p.z);
      }
  const V = new Batch(); // biển mũi tên ở lưng cua gắt
  for (let i = a - (a % 6); i < e; i += 6)
    if (
      i >= a &&
      Math.abs(R.cv[i]) > 0.012 &&
      !townAt(i * DS) &&
      !zoneAt(i * DS, 95) &&
      !(R.cv[i] > 0 && cliffAt(i * DS) > 0.1)
    ) {
      const o = -Math.sign(R.cv[i]),
        k = shrink(i * DS),
        A = pt(i, o * (12.3 - k), 1.1),
        Q = pt(i, o * (11 - k), 1.1);
      V.quad(A, Q, [Q[0], Q[1] + 1.1, Q[2]], [A[0], A[1] + 1.1, A[2]], '#ffffff', [0, 0, 1, 1]);
      const m = pt(i, o * (11.65 - k), 0.55);
      B.box(0.09, 1.2, 0.09, '#8b9194', m[0], m[1], m[2]);
    }
  if (V.p.length) G.add(new THREE.Mesh(V.geo(), MAT.chev));
  for (const q of RT.bridges)
    if (q.s >= a * DS && q.s < e * DS)
      for (const o of [-18, 0, 18])
        for (const d of [-7, 0, 7]) {
          const p = road(q.s + o, d);
          B.box(1.1, 12, 1.1, '#b9b5aa', p.x, p.y - 6.8, p.z, p.h);
        }
  // Biển báo và đèn tín hiệu
  for (const q of SIGNS)
    if (q.s >= a * DS && q.s < e * DS) {
      const o = (q.big ? 13.2 : 11.6) - shrink(q.s),
        p = road(q.s, q.dir * o),
        m = signMesh(q),
        ry = p.h + (q.dir > 0 ? Math.PI : 0),
        y = q.limit ? 2.6 : q.big ? 4.4 : 3.6;
      m.position.set(p.x, p.y + y, p.z);
      m.rotation.y = ry;
      G.add(m);
      for (const u of q.limit ? [0] : [-1.2, 1.2])
        B.box(
          0.1,
          y,
          0.1,
          '#8b9194',
          p.x + Math.cos(ry) * u - Math.sin(ry) * 0.08,
          p.y + y / 2,
          p.z - Math.sin(ry) * u - Math.cos(ry) * 0.08,
        );
    }
  for (const s of CAMS)
    if (s >= a * DS && s < e * DS)
      for (const side of [-1, 1]) {
        const p = road(s, side * 11),
          t = road(s, side * 8);
        B.box(0.2, 6, 0.2, '#e4e6e7', p.x, p.y + 3, p.z)
          .box(3.2, 0.14, 0.14, '#e4e6e7', (p.x + t.x) / 2, p.y + 6, (p.z + t.z) / 2, p.h)
          .box(0.35, 0.35, 0.7, '#f5c400', t.x, t.y + 5.8, t.z, p.h);
      }
  LIGHTS.forEach((s, n) => {
    if (s < a * DS || s >= e * DS) return;
    for (const dir of [1, -1]) {
      const p = road(s + dir * 9, dir * 10.6),
        t = road(s + dir * 9, dir * 4.4),
        ry = p.h + (dir > 0 ? Math.PI : 0);
      B.box(0.22, 6.4, 0.22, '#3f4548', p.x, p.y + 3.2, p.z).box(
        6.6,
        0.16,
        0.16,
        '#3f4548',
        (p.x + t.x) / 2,
        p.y + 6.3,
        (p.z + t.z) / 2,
        p.h,
      );
      for (const q of [
        { x: t.x, z: t.z, y: 5.8 },
        { x: p.x, z: p.z, y: 3.4 },
      ]) {
        B.box(0.5, 1.5, 0.28, '#1c1f21', q.x, p.y + q.y, q.z, ry);
        ['r', 'y', 'g'].forEach((c, i) => {
          const m = new THREE.Mesh(new THREE.CircleGeometry(0.19, 14), LIGHT_MAT[n][c]);
          m.position.set(q.x + Math.sin(ry) * 0.15, p.y + q.y + 0.46 - i * 0.46, q.z + Math.cos(ry) * 0.15);
          m.rotation.y = ry;
          G.add(m);
        });
      }
      const lp = (u, d) => {
        const q = road(s - dir * u, dir * d);
        return [q.x, q.y + 0.025, q.z];
      };
      dir > 0
        ? B.quad(lp(9, 0), lp(9, 8.6), lp(8.5, 8.6), lp(8.5, 0), '#eeeeea')
        : B.quad(lp(9, 0), lp(9, 8.6), lp(8.5, 8.6), lp(8.5, 0), '#eeeeea');
      for (let d = 0.5; d < 8.4; d += 1.1) B.quad(lp(7.6, d), lp(7.6, d + 0.55), lp(4.8, d + 0.55), lp(4.8, d), '#eeeeea');
    }
  });
  for (const q of rumbles())
    if (q.s >= a * DS && q.s < e * DS)
      for (let n = -2; n <= 2; n++) {
        const v = (o, d) => {
          const p = road(q.s + n * 1.1 + o, q.dir * d);
          return [p.x, p.y + 0.035, p.z];
        };
        q.dir > 0
          ? B.quad(v(-0.2, 0.4), v(-0.2, 8.5), v(0.2, 8.5), v(0.2, 0.4), '#f2c230')
          : B.quad(v(-0.2, 0.4), v(0.2, 0.4), v(0.2, 8.5), v(-0.2, 8.5), '#f2c230');
      }
  G.userData.gates = [];
  for (const q of RT.tolls) if (q.s >= a * DS && q.s < e * DS) buildToll(q, G, B, L);
  for (const z of ZONES) if (z.s >= a * DS && z.s < e * DS) buildZone(z, G, B, F, L);
  if (k === 0 || e >= R.N - 1) {
    const p = road(k === 0 ? 3 : R.len - 3),
      m = textPanel(9, 1.6, 'HẾT TUYẾN', '#c8271c');
    m.position.set(p.x, p.y + 1.5, p.z);
    m.rotation.y = p.h + (k === 0 ? 0 : Math.PI);
    G.add(m);
  }
  const put = (b, mat, sh) => {
    if (!b.p.length) return;
    const m = new THREE.Mesh(b.geo(), mat);
    m.castShadow = sh;
    m.receiveShadow = sh;
    G.add(m);
  };
  put(B, MAT.solid, true);
  put(F, MAT.face, true);
  put(L, MAT.lamp, false);
  put(W, MAT.glow, false);
  return G;
}
// Trạm thu phí: mỗi chiều có làn ETC (trong) và làn tiền mặt (ngoài)
function buildToll(q, G, B, L) {
  const p0 = road(q.s),
    h = p0.h,
    at = (o, d, y) => {
      const p = road(q.s + o, d);
      return [p.x, p.y + y, p.z];
    },
    box = (w, H, l, c, o, d, y) => {
      const p = at(o, d, y);
      B.box(w, H, l, c, p[0], p[1], p[2], h);
    };
  box(23.5, 0.7, 11, '#eef0ee', 0, 0, 7.75);
  box(23.8, 0.35, 11.3, '#1f4fa3', 0, 0, 7.4);
  for (const d of [-10.9, 0, 10.9]) for (const o of [-4, 4]) box(0.4, 7.4, 0.4, '#c9ced0', o, d, 3.7);
  for (const d of [-3.75, 3.75]) {
    box(0.3, 0.22, 10, '#e8b93a', 0, d, 0.11);
    for (const o of [-4.9, 4.9]) box(0.28, 0.9, 0.28, '#c8271c', o, d, 0.45);
  }
  for (const s of [-1, 1]) {
    box(1.15, 2.5, 2.4, '#e9ecec', 0, s * 10, 1.25);
    box(1.2, 0.9, 1.9, '#2b3d47', 0, s * 10, 1.75);
    L.box(0.8, 0.08, 7, '#fff3d6', ...at(0, s * 5.5, 7.17), h);
    L.box(0.8, 0.08, 7, '#fff3d6', ...at(0, s * 2, 7.17), h);
  }
  for (const dir of [1, -1]) {
    const ry = h + (dir > 0 ? Math.PI : 0),
      sign = (w, H, t, bg, d, y) => {
        const m = textPanel(w, H, t, bg),
          p = at(-dir * 5.75, dir * d, y);
        m.position.set(...p);
        m.rotation.y = ry;
        G.add(m);
      };
    sign(3.2, 0.85, 'ETC', '#17803d', 2, 6.75);
    sign(3.2, 0.85, 'TIỀN MẶT', '#c8271c', 5.6, 6.75);
    sign(18, 1.7, q.name.toUpperCase(), '#1f4fa3', 0, 9);
    for (const [lane, d, side] of [
      [2, 0.45, -1],
      [5.5, 7.2, 1],
    ]) {
      const p = at(dir * 4, dir * d, 0),
        g = new THREE.Group(),
        A = new Batch();
      for (let i = 0; i < 6; i++) A.box(0.5, 0.13, 0.06, i % 2 ? '#ffffff' : '#d8281c', side * (0.35 + i * 0.5), 0, 0);
      B.box(0.3, 1.1, 0.3, '#f2c230', p[0], p[1] + 0.55, p[2], h);
      g.add(new THREE.Mesh(A.geo(), MAT.solid));
      g.position.set(p[0], p[1] + 1.05, p[2]);
      g.rotation.y = h + (dir < 0 ? Math.PI : 0);
      G.add(g);
      G.userData.gates.push({ q, dir, lane, side, g, k: 0 });
    }
  }
}
function decal(W, p, r) {
  W.quad(
    [p.x - r, p.y + 0.22, p.z + r],
    [p.x + r, p.y + 0.22, p.z + r],
    [p.x + r, p.y + 0.22, p.z - r],
    [p.x - r, p.y + 0.22, p.z - r],
    '#ffffff',
    [0, 0, 1, 1],
  );
}
const PERSON = [
  ['#30343a', 0.16, 0.8, 0.16, 0.42],
  ['#ffffff', 0.2, 0.62, 0.15, 1.12],
];
function person(B, x, y, z, ry, c) {
  B.box(0.34, 0.8, 0.2, '#30343a', x, y + 0.4, z, ry).box(0.46, 0.62, 0.24, c, x, y + 1.1, z, ry);
  B.add(TREES.blob, '#d9a67c', M4(x, y + 1.58, z, 0, 0.15, 0.17, 0.15)).add(
    TREES.blob,
    '#1c1715',
    M4(x, y + 1.66, z, 0, 0.16, 0.12, 0.16),
  );
}
const CLOTHES = ['#d8483b', '#2f6fb0', '#e9b93a', '#4f9a63', '#f0ece2', '#8a5aa0', '#ec8fa5'];
function buildZone(z, G, B, F, L) {
  const r = rng(z.s);
  for (const side of [-1, 1]) {
    const at = (o, d, y) => {
        const p = road(z.s + o, side * d);
        return [p.x, p.y + y, p.z];
      },
      h = road(z.s).h,
      box = (w, H, l, c, o, d, y) => {
        const p = at(o, d, y);
        B.box(w, H, l, c, p[0], p[1], p[2], h);
      };
    // ô đỗ
    const line = (o0, o1, d0, d1) => {
      const A = at(o0, d0, 0.04),
        b = at(o1, d0, 0.04),
        c = at(o1, d1, 0.04),
        D = at(o0, d1, 0.04);
      side > 0 ? B.quad(A, D, c, b, '#f2c230') : B.quad(A, b, c, D, '#f2c230');
    };
    line(-7.2, 7.2, BAY - 1.85, BAY - 1.7);
    line(-7.2, 7.2, BAY + 1.7, BAY + 1.85);
    line(-7.2, -7, BAY - 1.7, BAY + 1.7);
    line(7, 7.2, BAY - 1.7, BAY + 1.7);
    for (let o = -40; o <= 40; o += 8) if (Math.abs(o) > 10) line(o, o + 3, 10.4, 10.6);
    const wood = z.rest;
    for (let o = -26; o <= 26; o += 10.4) box(0.35, 4.6, 0.35, wood ? '#7a4b2b' : '#d9dee0', o, 30, 2.5);
    box(9.5, 0.35, 58, wood ? '#8b3f25' : '#0e6f7c', 0, 30.2, 4.95);
    box(0.12, 0.7, 58, wood ? '#f0dcb8' : '#f5f3ea', 0, 25.45, 4.75);
    for (let o = -20; o <= 20; o += 8) {
      box(0.6, 0.08, 3.4, '#a9743f', o, 32.4, 0.72);
      box(0.1, 0.5, 3.2, '#4c5154', o, 32.4, 0.45);
      L.box(0.3, 0.08, 2, '#fff3d6', ...at(o, 29, 4.7), h);
    }
    const H = z.rest ? 6 : 10,
      m0 = at(0, 45, 0),
      ry = h + (side * Math.PI) / 2,
      m = M4(m0[0], m0[1], m0[2], ry),
      v = (x, y, q) => new THREE.Vector3(x, y, q).applyMatrix4(m).toArray();
    for (let x = -33; x < 33; x += 11)
      for (let y = 0; y < H - 1; y += 5)
        F.quad(
          v(x, y + 0.2, 8),
          v(x + 11, y + 0.2, 8),
          v(x + 11, y + 5.2, 8),
          v(x, y + 5.2, 8),
          wood ? '#e8c9a0' : '#f6f4ec',
          [0.502, 0.19, 0.748, 0.31],
        );
    B.box(
      16.1,
      H + 0.4,
      65.6,
      wood ? '#d9b688' : '#ece7da',
      m0[0] + Math.sin(ry) * -0.1,
      m0[1] + H / 2,
      m0[2] + Math.cos(ry) * -0.1,
      h,
    ).box(17.4, 0.6, 67.6, wood ? '#8b3f25' : '#0e6f7c', m0[0], m0[1] + H + 0.4, m0[2], h);
    const sg = textPanel(z.rest ? 26 : 34, 3.4, (z.rest ? '' : 'BẾN XE ') + z.name.toUpperCase(), z.rest ? '#17603a' : '#0b4f5c'),
      sp = v(0, H + 2.5, 8.2);
    sg.position.set(...sp);
    sg.rotation.y = ry;
    G.add(sg);
    if (z.rest) {
      const fs = textPanel(5, 1.6, 'XĂNG DẦU', '#c8271c'),
        p = at(-38, 27.4, 6.4);
      fs.position.set(...p);
      fs.rotation.y = h + (side > 0 ? Math.PI : 0);
      G.add(fs);
      box(0.3, 6, 0.3, '#e5e5e0', -38, 27.4, 3);
      for (const o of [-34, -31]) {
        box(0.9, 1.7, 0.6, '#d9d9d2', o, 28, 1);
        box(0.92, 0.4, 0.62, '#c8271c', o, 28, 1.6);
      }
    }
    for (let n = 0; n < 16; n++) {
      const p = at(-26 + r() * 52, 30.5 + r() * 5, 0.2);
      if (Math.abs(p[0] - m0[0]) < 0) continue;
      person(B, p[0], p[1], p[2], r() * 6, CLOTHES[Math.floor(r() * 7)]);
    }
  }
}

// ---------- Trời, nắng, mưa ----------
// Màu trời quang theo độ cao mặt trời, chỉ dùng cho giờ thật. Muốn đổi màu nắng thì sửa bảng này.
// [độ cao (độ), màu nắng, độ mạnh, màu trời hắt xuống, màu đất hắt lên, độ mạnh, đỉnh trời, chân trời, quầng sáng quanh mặt trời, độ phơi sáng]
const SUNKEYS = [
  [-7, '#9db2e6', 0.5, '#6f86bd', '#20263a', 0.8, '#050a1a', '#121a2e', 0.25, 1.2],
  [-4.5, '#9db2e6', 0, '#8088b8', '#2c3044', 1, '#1a3068', '#766f88', 0, 1.25],
  [-2, '#ff7a3c', 0, '#aaabcc', '#54505a', 1.3, '#2c4c8a', '#cf9680', 0.45, 1.3],
  [0, '#ff7a3a', 0.6, '#bcc0d8', '#75695e', 1.55, '#3f69a8', '#ecb790', 0.7, 1.3],
  [5, '#ffac68', 2.4, '#c6d3e8', '#93846c', 1.65, '#3d7cc2', '#f0d4b0', 0.75, 1.2],
  [15, '#ffd9a8', 3.8, '#c8dbf2', '#9c9076', 1.7, '#2f74c4', '#cfdfe6', 0.75, 1],
  [35, '#fff0d8', 4.8, '#c8def6', '#a49a80', 1.75, '#256bc0', '#c2dcea', 0.7, 0.9],
  [60, '#fff8ee', 5.3, '#cae0f8', '#a89e84', 1.8, '#1f62b8', '#bcd8e8', 0.6, 0.82],
].map(k => k.map(v => (typeof v === 'string' ? col(v) : v)));
// Nén sáng: chỗ nắng gắt dịu dần về trắng thay vì cháy bệt. Cùng đường cong với ACES có sẵn của three.js
// nhưng bỏ hai phép nhân ma trận ở mỗi điểm ảnh, vì trên card yếu bản đầy đủ làm mỗi khung hình chậm thêm 6%.
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
  'vec3 CustomToneMapping( vec3 color ) { return color; }',
  `vec3 CustomToneMapping(vec3 c){
    c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,.88)*toneMappingExposure*1.6667;
    return clamp((c*(c+.0246)-.00009)/(c*(.9837*c+.433)+.2381),0.,1.);
  }`,
);
const ORIGIN = new THREE.Vector3();
class Sky {
  constructor(scene, shadows, gl) {
    this.gl = gl;
    this.dir = new THREE.Vector3(0, 1, 0); // hướng về phía nguồn sáng
    this.want = new THREE.Vector3();
    this.turn = new THREE.Matrix4();
    this.axes = Array.from({ length: 4 }, () => new THREE.Vector3());
    this.fitted = null; // hướng nắng mà hộp bóng đang vừa
    this.mix = Array.from({ length: SUNKEYS[0].length }, () => new THREE.Color()); // màu đang dùng, lấy từ SUNKEYS
    this.u = {
      top: { value: col('#2f7fc6') },
      hor: { value: col('#c3dbe8') },
      sun: { value: new THREE.Vector3(0, 1, 0) },
      sunC: { value: col('#fff') },
      cloud: { value: 0.5 },
      t: { value: 0 },
      star: { value: 0 },
      real: { value: 0 }, // 1: vẽ trời kiểu giờ thật
      lit: { value: col('#fff') }, // mây chỗ sáng, chỗ tối
      dim: { value: col('#ccc') },
    };
    this.dome = new THREE.Mesh(
      new THREE.SphereGeometry(1800, 32, 20),
      new THREE.ShaderMaterial({
        uniforms: this.u,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        // xyww: nằm ở độ sâu xa nhất. Vẽ sau mọi vật đặc nên chỉ tô chỗ còn trống, đỡ tốn card đồ họa
        vertexShader:
          'varying vec3 d;void main(){d=position;gl_Position=(projectionMatrix*modelViewMatrix*vec4(position,1.)).xyww;}',
        fragmentShader: `varying vec3 d;uniform vec3 top,hor,sun,sunC,lit,dim;uniform float cloud,t,star,real;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float f(vec2 p){return .5*n(p)+.25*n(p*2.1)+.13*n(p*4.3)+.07*n(p*8.7);}
      vec3 day(vec3 q,float e,float s){
        vec3 c=mix(top,hor,exp(-e*5.));
        c+=sunC*(pow(s,700.)*1.1+pow(s,70.)*.24+pow(s,9.)*.14);
        float k=0.;
        if(e>.015){
          vec2 p=q.xz/(e+.12)*1.4+t*.006;
          float n=f(p)*1.35;
          k=smoothstep(1.-cloud,1.3-cloud,n)*smoothstep(.015,.16,e);
          c=mix(c,mix(lit,dim,smoothstep(1.1-cloud,1.75-cloud,n))+sunC*pow(s,8.)*.2,k*.92);
          vec2 g=floor(q.xz/(e+.3)*160.);
          c+=star*(1.-k)*step(.9972,h(g))*h(g+3.);
        }
        return c+sunC*3.*smoothstep(.99992,.99997,s)*smoothstep(-.004,.004,q.y)*(1.-k*.95);
      }
      void main(){vec3 q=normalize(d);float e=max(q.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.75,e),.6));float s=max(dot(q,sun),0.);
      if(real>.5){gl_FragColor=vec4(day(q,e,s),1.);
      #include <colorspace_fragment>
      return;}
      c+=sunC*(pow(s,900.)*3.+pow(s,24.)*.28+pow(s,5.)*.12);
      if(e>.02){vec2 p=q.xz/(e+.12)*1.4+t*.006;float k=smoothstep(1.-cloud,1.3-cloud,f(p)*1.35);c=mix(c,mix(hor,vec3(1.),.35*smoothstep(.1,.7,hor.g))*(.55+.45*length(hor)/1.5)+sunC*pow(s,8.)*.25,k*smoothstep(.02,.2,e)*.85);vec2 g=floor(q.xz/(e+.3)*160.);c+=star*(1.-k)*step(.9972,h(g))*h(g+3.);}
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`,
      }),
    );
    this.dome.renderOrder = 1;
    this.dome.frustumCulled = false;
    this.sun = new THREE.DirectionalLight('#fff', 3);
    this.hemi = new THREE.HemisphereLight('#fff', '#888', 1.5);
    this.scene = scene;
    scene.fog = new THREE.Fog('#c3dbe8', 120, 850);
    const s = this.sun;
    s.castShadow = shadows;
    s.shadow.mapSize.set(2048, 2048);
    s.shadow.bias = -0.0005;
    s.shadow.normalBias = 0.06;
    Object.assign(s.shadow.camera, { left: -65, right: 65, top: 65, bottom: -65, near: 1, far: 420 });
    scene.add(this.dome, s, s.target, this.hemi);
    const n = 1400,
      p = new Float32Array(n * 6);
    this.drops = Array.from({ length: n }, () => [Math.random() * 40, Math.random() * 18, Math.random() * 40]);
    this.rain = new THREE.LineSegments(
      new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(p, 3)),
      new THREE.LineBasicMaterial({ color: '#cfdde6', transparent: true, opacity: 0.45 }),
    );
    this.rain.frustumCulled = false;
    scene.add(this.rain);
  }
  // Bốn lựa chọn trời có sẵn: màu tính theo giờ
  plain(hour, rain, mist) {
    const e =
        Math.sin(((hour - 5.4) / 13.2) * Math.PI) * (hour > 5.4 && hour < 18.6 ? 1 : 0) - (hour > 5.4 && hour < 18.6 ? 0 : 0.3),
      day = smooth(e * 3.2 + 0.15),
      dusk = Math.exp(-((e / 0.2) ** 2)) * (e > -0.2 ? 1 : 0),
      U = this.u;
    night.v = 1 - smooth(e * 5 + 0.1);
    U.top.value
      .set('#050a1a')
      .lerp(col('#2b78c2'), day)
      .lerp(col('#7f8b95'), rain * 0.75 * day);
    U.hor.value
      .set('#121a2e')
      .lerp(col('#bcd8e8'), day)
      .lerp(col('#f0a468'), dusk * 0.75 * (1 - rain))
      .lerp(col('#a5adb3'), rain * 0.8 * day);
    const az = RT.path ? -Math.PI - (hour - 12) * 0.26 : (hour - 12) * 0.26 + 2.4,
      y = Math.max(0.06, e);
    U.sun.value.set(Math.sin(az), day > 0.02 ? y * 1.1 : 0.5, Math.cos(az)).normalize();
    U.sunC.value
      .set('#8fa0c8')
      .multiplyScalar(0.25)
      .lerp(col('#ffe2b8'), day)
      .multiplyScalar(1 - rain * 0.9);
    U.cloud.value = 0.5 + rain * 0.5;
    U.star.value = night.v * (1 - rain);
    this.scene.fog.color.copy(U.hor.value);
    this.scene.fog.near = 120 - rain * 90;
    this.scene.fog.far = (860 - rain * 420 - night.v * 120) * (1 - mist) + 105 * mist;
    this.scene.fog.near *= 1 - mist * 0.9;
    U.top.value.lerp(U.hor.value, mist * 0.9);
    U.cloud.value *= 1 - mist;
    this.sun.color
      .set('#9db2e6')
      .lerp(col('#ffb870'), Math.min(1, day * 3))
      .lerp(col('#fff3df'), smooth(e * 2));
    this.sun.intensity = (0.5 + day * 2.9) * (1 - rain * 0.75);
    this.hemi.color.set('#6f86bd').lerp(col('#dcebf8'), day);
    this.hemi.groundColor.set('#20263a').lerp(col('#8d8662'), day);
    this.hemi.intensity = 0.75 + day * 1.05;
    this.dir.copy(U.sun.value);
  }
  // Giờ thật: màu tính theo độ cao mặt trời và lượng mây
  real({ alt, dir, cloud }, rain, mist) {
    const U = this.u,
      m = this.mix;
    let i = 0;
    while (i < SUNKEYS.length - 2 && SUNKEYS[i + 1][0] < alt) i++;
    const A = SUNKEYS[i],
      B = SUNKEYS[i + 1],
      f = clamp((alt - A[0]) / (B[0] - A[0]), 0, 1),
      num = n => A[n] + (B[n] - A[n]) * f,
      hue = n => m[n].copy(A[n]).lerp(B[n], f),
      over = smooth((cloud - 0.3) / 0.7), // trời kín mây
      day = smooth((alt + 6) / 14),
      moon = alt < -4.5;
    night.v = 1 - smooth((alt + 6) / 8);
    // ban đêm ánh trăng chiếu từ phía đối diện mặt trời; lúc đổi bên thì đèn đang tắt nên bóng không nhảy
    U.sun.value.set(moon ? -dir.x : dir.x, moon ? 0.5 : dir.y, moon ? -dir.z : dir.z).normalize();
    // Hướng chiếu nhích từng nấc 0,1 độ để mép bóng đứng yên, và không thấp hơn 4 độ để bóng không dài vô tận
    const L = this.want.copy(U.sun.value);
    L.y = Math.max(L.y, 0.07);
    if (L.normalize().dot(this.dir) < 0.9999985) this.dir.copy(L);
    U.top.value.copy(hue(6)).lerp(col('#8b97a2').multiplyScalar(0.12 + 0.88 * day), over * 0.85 * (0.3 + 0.7 * day));
    U.hor.value.copy(hue(7)).lerp(col('#b9c0c4').multiplyScalar(0.12 + 0.88 * day), over * 0.8 * (0.3 + 0.7 * day));
    for (const c of [U.top.value, U.hor.value]) c.multiplyScalar(1 - rain * 0.3 * day);
    U.sunC.value.copy(hue(1)).multiplyScalar(num(8) * (1 - over * 0.85) * (1 - rain * 0.9) * (1 - mist * 0.9));
    U.lit.value
      .copy(U.hor.value)
      .lerp(m[1], (0.45 + 0.3 * smooth((alt - 6) / 20)) * day * (1 - over * 0.8))
      .multiplyScalar(0.9 + 0.1 * day);
    U.dim.value.copy(U.hor.value).lerp(U.top.value, 0.35).multiplyScalar(0.82);
    U.cloud.value = Math.max(0.05 + 0.95 * cloud, rain ? 0.5 + rain * 0.5 : 0) * (1 - mist);
    U.star.value = smooth((-5 - alt) / 7) * (1 - over);
    U.top.value.lerp(U.hor.value, mist * 0.9);
    const F = this.scene.fog;
    F.color.copy(U.hor.value);
    F.near = (260 - over * 120 - rain * 90) * (1 - mist * 0.9);
    F.far = (860 - rain * 420 - night.v * 120) * (1 - mist) + 105 * mist;
    this.sun.color.copy(m[1]);
    this.sun.intensity = num(2) * (1 - over * 0.85) * (1 - rain * 0.75) * (1 - mist * 0.8);
    this.hemi.color.copy(hue(3)).lerp(col('#dfe4e8'), over * day);
    this.hemi.groundColor.copy(hue(4)).lerp(col('#8b8a84'), over * day);
    this.hemi.intensity = num(5) * (1 + over * 0.35) * (1 - rain * 0.2);
    return num(9) * (1 + over * 0.4 * day); // trời âm u thì mắt mở to hơn
  }
  // Hộp bóng đổ vừa đủ cho 95 m quanh xe và nhà cao 40 m. Nắng càng xiên hộp càng dẹt, khỏi phải vẽ bóng của nhà ở xa.
  // Không có hướng nắng thì trả về cỡ cũ.
  fit(dir) {
    const c = this.sun.shadow.camera,
      s = dir ? dir.y : 1,
      k = dir ? Math.sqrt(1 - s * s) : 0;
    c.top = dir ? Math.min(65, 95 * s + 40 * k) : 65;
    c.bottom = dir ? -Math.min(65, 95 * s + 6) : -65;
    c.near = dir ? Math.max(1, 200 - 95 * k - 40 / s) : 1;
    c.far = dir ? 215 + 95 * k : 420;
    c.updateProjectionMatrix();
    this.fitted = dir ? this.axes[3].copy(dir) : null;
  }
  // Dời tâm vùng bóng theo đúng từng điểm ảnh của bản đồ bóng, nhờ vậy mép bóng không rung khi xe chạy
  snapTo(T) {
    if (!this.fitted?.equals(this.dir)) this.fit(this.dir);
    const { camera: c, mapSize } = this.sun.shadow,
      [X, Y, Z] = this.axes;
    this.turn.lookAt(this.dir, ORIGIN, this.sun.up).extractBasis(X, Y, Z);
    for (const [q, size] of [
      [X, c.right - c.left],
      [Y, c.top - c.bottom],
    ]) {
      const v = T.dot(q),
        px = size / mapSize.x;
      T.addScaledVector(q, Math.round(v / px) * px - v);
    }
  }
  update(hour, rain, cam, focus, vel, dt, t, mist = 0, real = null) {
    const U = this.u;
    let exposure = 1;
    if (real) exposure = this.real(real, rain, mist);
    else this.plain(hour, rain, mist);
    U.real.value = real ? 1 : 0;
    U.t.value = t % 5000;
    if (this.gl) {
      // nén sáng để chỗ nắng gắt không cháy trắng; trời và sương không qua bước này nên màu hai thứ vẫn khớp nhau
      this.gl.toneMapping = real ? THREE.CustomToneMapping : THREE.NoToneMapping;
      this.gl.toneMappingExposure = exposure;
    }
    const dark = Math.max(night.v, rain * 0.35);
    this.dome.position.copy(cam);
    const T = this.sun.target.position;
    if (real) this.snapTo(T.copy(focus));
    else {
      if (this.fitted) this.fit(null);
      T.set(Math.round(focus.x / 2) * 2, focus.y, Math.round(focus.z / 2) * 2);
    }
    this.sun.position.copy(this.dir).multiplyScalar(200).add(T);
    MAT.face.emissiveIntensity = dark * 0.95;
    MAT.haze.color.copy(U.hor.value).multiplyScalar(0.74);
    if (MAT.house) MAT.house.emissiveIntensity = dark * 0.95;
    MAT.glow.opacity = night.v * 0.5;
    MAT.lamp.color.setScalar(0.75 + night.v * 0.6);
    this.rain.visible = rain > 0.03;
    if (this.rain.visible) {
      const a = this.rain.geometry.attributes.position.array,
        k = Math.floor(this.drops.length * rain);
      this.drops.forEach((q, i) => {
        q[1] = (q[1] - dt * 13 + 18) % 18;
        const x = cam.x + mod40(q[0] - cam.x) - 20,
          z = cam.z + mod40(q[2] - cam.z) - 20,
          yy = i < k ? cam.y + q[1] - 8 : -999;
        a.set([x, yy, z, x - vel.x * 0.018, yy + 0.42, z - vel.z * 0.018], i * 6);
      });
      this.rain.geometry.attributes.position.needsUpdate = true;
    }
  }
}
const mod40 = v => ((v % 40) + 40) % 40;

class World {
  constructor(scene) {
    this.scene = scene;
    this.seg = new Map();
    this.chunk = new Map();
    prepRoute();
    this.nhaThat();
    this.water = new THREE.Mesh(
      new THREE.PlaneGeometry(2600, 2600),
      new THREE.MeshPhongMaterial({ color: '#a9bcb4', specular: '#a8bcc0', shininess: 70, map: TEX.water }),
    );
    this.water.material.map.repeat.set(90, 90);
    this.water.rotation.x = -Math.PI / 2;
    this.wet();
    scene.add(this.water);
  }
  setRoute(k) {
    for (const m of [this.seg, this.chunk]) {
      for (const g of m.values()) this.drop(g);
      m.clear();
    }
    setRoute(k);
    prepRoute();
    this.nhaThat();
    this.wet();
  }
  // tuyến theo bản đồ thật: tải trước nhà thật dọc đường
  nhaThat() {
    NT.dat = TN.dat;
    if (RT.path) NT.tuyen();
  }
  wet() {
    this.water.position.y = WATER;
    this.water.material.color.set(RT.water ? RT.water.color : '#a9bcb4');
    this.water.visible = !!RT.delta;
  }
  // Dựng dần theo thứ tự gần trước; full = dựng hết một lượt
  update(p, s, full) {
    if (RT.water) this.water.visible = s > RT.water.from - 1;
    const span = RT.span || (RT.theme ? 14 : 8); // đường gấp khúc nên phải dựng xa hơn theo chiều dài đường
    const wt = 2600 / 90;
    this.water.position.x = Math.round(p.x / wt) * wt;
    this.water.position.z = Math.round(p.z / wt) * wt;
    const want = [];
    const a = Math.floor(s / 100);
    for (let k = Math.max(0, a - span); k <= Math.min(Math.floor((R.N - 2) / 50), a + span); k++)
      if (!this.seg.has(k)) {
        const i = Math.min(R.N - 1, k * 50 + 25);
        if (!RT.path || NT.san(R.x[i], R.z[i])) want.push([Math.abs(k - a) * 80, 0, k]); // dữ liệu nhà thật về đủ mới dựng
      }
    const ci = Math.floor(p.x / CH),
      cj = Math.floor(p.z / CH);
    for (let i = ci - 5; i <= ci + 5; i++)
      for (let j = cj - 5; j <= cj + 5; j++) {
        const d = Math.hypot((i + 0.5) * CH - p.x, (j + 0.5) * CH - p.z);
        if (d < 850 && !this.chunk.has(i + ',' + j) && (!RT.path || NT.san((i + 0.5) * CH, (j + 0.5) * CH, CH)))
          want.push([d, 1, i, j]);
      }
    want.sort((x, y) => x[0] - y[0]);
    for (const w of full ? want : want.slice(0, 1)) {
      const g = w[1] ? (RT.path ? TN.chunk : buildChunk)(w[2], w[3]) : (RT.path ? TN.segment : buildSegment)(w[2]);
      if (!w[1] && RT.path) NT.kem(g, w[2]);
      (w[1] ? this.chunk : this.seg).set(w[1] ? w[2] + ',' + w[3] : w[2], g);
      g.position0 = 0;
      g.traverse(o => {
        o.matrixAutoUpdate = false;
        o.updateMatrix();
      });
      this.scene.add(g);
    }
    for (const [k, g] of this.seg)
      if (Math.abs(k - a) > span + 3) {
        this.drop(g);
        this.seg.delete(k);
      }
    for (const [k, g] of this.chunk) {
      const [i, j] = k.split(',').map(Number);
      if (Math.hypot((i + 0.5) * CH - p.x, (j + 0.5) * CH - p.z) > 1080) {
        this.drop(g);
        this.chunk.delete(k);
      }
    }
  }
  drop(g) {
    this.scene.remove(g);
    g.traverse(o => {
      o.geometry?.dispose();
      if (o.material?.map && !Object.values(MAT).includes(o.material)) {
        o.material.map.dispose();
        o.material.dispose();
      }
    });
  }
  // open(gate): thanh chắn này có nên mở không
  gates(open, dt) {
    for (const G of this.seg.values())
      for (const t of G.userData.gates) {
        const k = clamp(t.k + (open(t) ? dt : -dt) * 1.6, 0, 1);
        if (k === t.k) continue;
        t.k = k;
        t.g.rotation.z = t.side * smooth(k) * 1.45;
        t.g.updateMatrix();
      }
  }
  lights(ms) {
    LIGHTS.forEach((_, k) => {
      const s = lightAt(k, ms);
      for (const [c, on, off] of [
        ['r', '#ff2b1c', '#3a0e0a'],
        ['y', '#ffc21a', '#3a2c08'],
        ['g', '#2bff7a', '#08331a'],
      ])
        LIGHT_MAT[k][c].color.set(s === c ? on : off);
    });
  }
}
