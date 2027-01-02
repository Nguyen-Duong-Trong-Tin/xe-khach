// Đi dạo: lái sedan, xe khách hay xe côn tay tự do trên bản đồ của roam.js. game.js chuyển sang đây khi mode === 'roam'.
class Cruise {
  constructor(A) {
    this.A = A;
    this.fl = new Map(); // dòng xe trên cao tốc, quốc lộ, đại lộ: đường -> Flow
    this.on = false;
    this.seg = new Map();
    this.chunk = new Map();
    this.queue = [];
    this.cam = 1;
    this.trs = new Map();
    this.meshes = new Map();
    this.bk = [];
    this.bkM = new Map();
    this.path = null;
    this.view = null;
    this.warm = false;
    const cv = A.$('mapView');
    let dn = null; // kéo để dời bản đồ, chạm để chọn nơi đến
    cv.addEventListener('pointerdown', e => {
      if (!this.on) return;
      dn = { x: e.clientX, y: e.clientY, m: 0 };
      try {
        cv.setPointerCapture(e.pointerId);
      } catch {}
    });
    cv.addEventListener('pointermove', e => {
      if (!this.on || !dn) return;
      const dx = e.clientX - dn.x,
        dy = e.clientY - dn.y;
      dn.m += Math.abs(dx) + Math.abs(dy);
      if (dn.m < 8) return;
      const v = this.mapView();
      v.cx += dx / v.k;
      v.cz += dy / v.k;
      v.free = true;
      dn.x = e.clientX;
      dn.y = e.clientY;
      this.drawMap();
    });
    cv.addEventListener('pointerup', e => {
      if (!this.on || !dn) return;
      const tap = dn.m < 8;
      dn = null;
      if (!tap) return;
      const r = cv.getBoundingClientRect(),
        v = this.mapView(),
        px = e.clientX - r.left - r.width / 2,
        py = e.clientY - r.top - r.height / 2;
      this.go(v.cx - px / v.k, v.cz - py / v.k);
    });
  }
  // ---------- Vào, ra ----------
  start(spot) {
    const { A } = this,
      W = A.world;
    for (const m of [W.seg, W.chunk]) {
      for (const g of m.values()) W.drop(g);
      m.clear();
    }
    RM.enter();
    RM.use(RM.c8);
    this.on = true;
    this.warm = true;
    this.pick(A.S.ride);
    A.scene.add(this.car.g);
    this.car.g.visible = true;
    W.wet();
    W.water.visible = true;
    this.trs = new Map();
    this.path = null;
    this.view = null;
    this.camInit = true;
    this.wasOn = null;
    this.F = { light: false, brake: false, left: false, right: false, rev: false };
    this.paths ||= this.makePaths();
    this.place(spot);
    document.body.classList.toggle('cab', this.cam === 0);
    return NT.cho(this.c.x, this.c.z).then(() => this.on && this.stream(true)); // chờ tải nhà thật quanh chỗ đứng rồi mới dựng cảnh
  }
  stop() {
    const { A } = this;
    this.on = false;
    for (const m of [this.seg, this.chunk]) {
      for (const g of m.values()) A.world.drop(g);
      m.clear();
    }
    this.queue = [];
    for (const M of [this.meshes, this.bkM]) {
      for (const m of M.values()) A.scene.remove(m);
      M.clear();
    }
    this.bk = [];
    if (this.kind === 'coach') {
      this.car.body.rotation.set(0, 0, 0);
      this.car.inside(false);
    } else A.scene.remove(this.car.g);
    document.body.classList.remove('geared');
    RM.leave();
  }
  // Chọn xe: dựng mô hình lần đầu dùng tới, lần sau lấy lại
  ride(k) {
    const { A } = this,
      n = k === 'moto' ? A.S.moto || 0 : k === 'coach' ? A.S.paint || 0 : A.S.car || 0,
      M = (this.cars ||= {});
    const m = (M[k] ||= k === 'coach' ? new CoachRide(A.bus) : new (k === 'moto' ? MOTO : SCAR).Model(A.gl, n, !A.touch));
    m.paint(n);
    return m;
  }
  pick(k) {
    this.kind = RIDES[k] ? k : 'sedan';
    this.V = RIDES[this.kind];
    this.car = this.ride(this.kind);
    document.body.classList.toggle('geared', !!this.V.gear);
  }
  // spot: {x, z, h} đặt đúng chỗ, hoặc {x, z, dir} đặt vào làn phải của đường gần nhất
  place(p) {
    const V = this.V,
      mo = this.kind === 'moto';
    if (p.h != null && !(p.sp && mo) && RM.probe(p.x, p.z).f < 0) this.c = this.fresh(p.x, p.z, p.h);
    else {
      const q =
        RM.near(p.x, p.z, 120).find(q => q.l.len > 30 && (p.y == null || Math.abs(q.l.y[q.i] - p.y) < 2.5)) ||
        RM.near(p.x, p.z, 400)[0];
      if (!q) return this.place(Cruise.SPOTS[0][1]());
      const l = q.l,
        dir = l.ow ? 1 : p.dir || (p.h != null && Math.cos(p.h - l.h[q.i]) < 0 ? -1 : 1),
        i = clamp(q.i, 4, l.n - 5),
        h = l.h[i] + (dir < 0 ? Math.PI : 0),
        d =
          q.li === 0
            ? mo
              ? 7.3
              : 5.4
            : q.li === 2
              ? RM.c10.RT.lat(i * DS, mo ? 7.3 : 5.4)
              : l.kind === 'C'
                ? l.hw * 0.4 - (l.hw > 5 ? 1.6 : 0)
                : l.kind === 'R'
                  ? 0
                  : l.hw > 6
                    ? mo
                      ? l.hw - 1.5
                      : (l.med || 0) + (l.hw - (l.med || 0)) * 0.5
                    : mo
                      ? Math.max(0, l.hw - 1)
                      : Math.min(1.6, Math.max(0, l.hw - 1.35));
      this.c = this.fresh(l.x[i] - Math.cos(h) * d - Math.sin(h) * V.mid, l.z[i] + Math.sin(h) * d - Math.cos(h) * V.mid, h);
    }
    if (p.y != null) this.c.y = p.y;
    this.camInit = true;
    this.sense(true);
  }
  fresh(x, z, h) {
    return {
      x,
      z,
      h: wrapA(h),
      v: 0,
      a: 0,
      steer: 0,
      thr: 0,
      brk: 0,
      rev: false,
      ay: 0,
      y: null,
      pitch: 0,
      roll: 0,
      rollV: 0,
      dive: 0,
      diveV: 0,
      rpm: 700,
      pg: 0,
      pb: 0,
      li: null,
      hold: null,
      bump: 0,
      g: 1,
      neu: false,
      man: 0,
      shT: 0,
      gT: 0,
      load: 0,
    };
  }
  sense(snap) {
    const c = this.c,
      sh = Math.sin(c.h),
      ch = Math.cos(c.h),
      cy = c.y,
      a = RM.probe(c.x, c.z, cy),
      WB = this.V.WB,
      b = RM.probe(c.x + sh * WB, c.z + ch * WB, cy);
    c.q = b.best || a.best;
    const y0 = a.y,
      y1 = b.y,
      k = snap || c.y == null ? 1 : Math.min(1, this.dt * 13);
    c.y = c.y == null ? y0 : c.y + (y0 - c.y) * k;
    c.yf = c.yf == null || snap ? y1 : c.yf + (y1 - c.yf) * k;
    c.pitch = Math.atan((c.yf - c.y) / WB);
  }
  // ---------- Dựng cảnh dần quanh xe ----------
  stream(full) {
    const c = this.c,
      A = this.A,
      fa = 60 + Math.max(0, c.v - 15) * 7,
      fx = c.x + Math.sin(c.h) * fa,
      fz = c.z + Math.cos(c.h) * fa,
      k = A.touch ? 0.8 : 1;
    if (full || (!this.queue.length && (this.tick = (this.tick || 0) + 1) % 6 === 0)) {
      NT.tai(c.x, c.z);
      const Q = [],
        G = (this.near ||= (() => {
          const m = new Map();
          let r = 0;
          for (const q of RM.SEG) {
            const k = Math.floor(q.x / 800) * 65536 + Math.floor(q.z / 800),
              g = m.get(k);
            g ? g.push(q) : m.set(k, [q]);
            r = Math.max(r, q.r);
          }
          m.R = Math.ceil(r / 800);
          return m;
        })()); // chia ô để khỏi dò hết bản đồ
      const gi = Math.floor(fx / 800),
        gj = Math.floor(fz / 800);
      for (let i = gi - G.R; i <= gi + G.R; i++)
        for (let j = gj - G.R; j <= gj + G.R; j++)
          for (const q of G.get(i * 65536 + j) || []) {
            const d = Math.hypot(q.x - fx, q.z - fz);
            if (d < q.r * k && !this.seg.has(q.id) && NT.san(q.x, q.z) && (!q.lay || q.lay().length)) Q.push([d - 60, q]); // dữ liệu nhà thật về đủ mới dựng
          }
      for (const [id, g] of this.seg) {
        const q = g.userData.q;
        if (Math.hypot(q.x - fx, q.z - fz) > q.r * k + 170) {
          A.world.drop(g);
          this.seg.delete(id);
        }
      }
      const ci = Math.floor(fx / CH),
        cj = Math.floor(fz / CH);
      for (let i = ci - 5; i <= ci + 5; i++)
        for (let j = cj - 5; j <= cj + 5; j++) {
          const d = Math.hypot((i + 0.5) * CH - fx, (j + 0.5) * CH - fz),
            id = i + ',' + j;
          if (d < 830 && !this.chunk.has(id) && NT.san((i + 0.5) * CH, (j + 0.5) * CH, CH)) Q.push([d - 90, null, i, j, id]);
        }
      for (const [id, g] of this.chunk) {
        const [i, j] = id.split(',').map(Number);
        if (Math.hypot((i + 0.5) * CH - fx, (j + 0.5) * CH - fz) > 1060) {
          A.world.drop(g);
          this.chunk.delete(id);
        }
      }
      this.queue = Q.sort((a, b) => a[0] - b[0]);
    }
    const t0 = performance.now();
    while (this.queue.length && (full ? this.queue[0][0] < 330 : performance.now() - t0 < 7)) {
      const [, q, i, j, id] = this.queue.shift(),
        g = q ? RM.rebase(q.make(), q.x, q.z) : RM.rebase(RM.chunk(i, j), (i + 0.5) * CH, (j + 0.5) * CH);
      g.traverse(o => {
        o.matrixAutoUpdate = false;
        o.updateMatrix();
      });
      if (q) g.userData.q = q;
      (q ? this.seg : this.chunk).set(q ? q.id : id, g);
      A.scene.add(g);
      if (!full) break;
    }
    const w = A.world.water,
      wt = 2600 / 90;
    w.position.x = Math.round(c.x / wt) * wt;
    w.position.z = Math.round(c.z / wt) * wt;
  }
  // ---------- Lái ----------
  step(dt, inp) {
    const c = this.c,
      S = this.A.S,
      V = this.V,
      G = V.gear,
      WB = V.WB,
      gk = inp.gas ? 1 : 0,
      bk = inp.brake ? 1 : 0;
    if (Math.abs(c.v) < 0.2) {
      if (bk && !c.pb) c.rev = true;
      if (gk && !c.pg) c.rev = false;
    }
    c.pg = gk;
    c.pb = bk;
    const thr = c.rev ? bk : gk,
      br = c.rev ? gk : bk,
      av = Math.abs(c.v);
    c.thr += clamp(thr - c.thr, -dt * V.thr[0], dt * V.thr[1]);
    c.brk += clamp(br - c.brk, -dt * V.brk[0], dt * V.brk[1]);
    const pull = G
      ? this.geared(dt, inp, av)
      : c.rev
        ? 1.7 * (av > 4 ? 0 : 1)
        : Math.min(inp.boost ? 5 : 3.3, (inp.boost ? 105 : 62) / Math.max(6, av));
    let a = c.thr * pull;
    if (S.cap && !inp.boost && !c.rev && thr) {
      const e = this.cap() - av;
      a = Math.min(a, clamp(e * 0.85, -1.5, 5));
    }
    c.load += ((thr && pull > 0.05 ? clamp((a + 0.25) / (pull + 0.25), 0, 1) : 0) - c.load) * Math.min(1, dt * 4);
    if (G && !thr && !c.neu && !c.rev)
      a -= G.eb * Math.min(1.2, av / G.top[c.g - 1]) * Math.sqrt(G.top[G.top.length - 1] / G.top[c.g - 1]); // giữ tốc độ theo biển, tới khúc cua tự chậm lại
    if (c.brk > 0.01) a -= c.brk * (c.rev ? 3 : V.brk[2]) * (0.35 + 0.65 * smooth(av / 1.6));
    if (!thr) a -= (V.roll[0] + V.roll[1] * av) * smooth(av / 0.6);
    a -= V.drag * av * av;
    const k = c.brk > 0.05 ? 7 : 3;
    c.a += (a - c.a) * (1 - Math.exp(-dt * k));
    let v = av + c.a * dt;
    if (v < 0 || (av < 0.06 && c.a < 0.05)) {
      v = 0;
      if (!thr) c.a = 0;
    }
    const s = c.rev ? -1 : 1;
    c.v = v * s;
    // vô lăng êm: đánh nhanh khi chạy chậm, nhẹ dần khi chạy nhanh; không bấm gì thì xe tự ôm theo đường
    const lim = Math.min(0.6, Math.atan((V.lat * WB) / Math.max(1, v * v)));
    let want = inp.steer * lim,
      rate = V.st[0] / (1 + v / 16);
    if (!inp.steer && S.asst !== 0 && !c.rev && v > 1.5) {
      const f = this.follow(v);
      if (f != null) {
        want = clamp(f, -lim, lim);
        rate = Math.max(5, V.st[0]);
      }
    }
    if (inp.steer) c.hold = null;
    const st = want - c.steer;
    c.steer += clamp(st * (1 - Math.exp(-dt * rate)), -dt * V.st[1], dt * V.st[1]);
    const yaw = (c.v * Math.tan(c.steer)) / WB;
    c.h = wrapA(c.h - yaw * dt);
    c.x += Math.sin(c.h) * c.v * dt;
    c.z += Math.cos(c.h) * c.v * dt;
    c.ay += (c.v * yaw - c.ay) * Math.min(1, dt * 6);
    this.walls(dt);
    // thân xe nghiêng, chúi nhẹ như treo mềm
    const spring = (p, vel, to, w, z) => {
      c[vel] += ((to - c[p]) * w * w - 2 * z * w * c[vel]) * dt;
      c[p] += c[vel] * dt;
    };
    if (this.kind === 'moto') {
      c.roll += (clamp(Math.atan(c.ay / 9.81) * 1.02, -0.72, 0.72) + (v < 0.4 ? -0.045 : 0) - c.roll) * Math.min(1, dt * 7);
      spring('dive', 'diveV', clamp(c.a * s * -0.004, -0.014, 0.022), 8, 0.7);
    } else {
      spring('roll', 'rollV', clamp(c.ay * -0.0085, -0.035, 0.035), 5.2, 0.75);
      spring('dive', 'diveV', clamp(c.a * s * -0.0062, -0.022, 0.03), 4.6, 0.7);
    }
    if (G) return;
    const g = Math.min(8, Math.floor(Math.pow(v / 3.4, 0.74))),
      lo = Math.pow(g, 1 / 0.74) * 3.4,
      hi = Math.pow(g + 1, 1 / 0.74) * 3.4,
      rp = v < 0.4 ? 680 + c.thr * 500 : 1080 + (900 * (v - lo)) / (hi - lo) + c.thr * 420;
    c.rpm += (rp - c.rpm) * Math.min(1, dt * 3.4);
    c.gear = c.rev ? 'R' : v < 0.1 && !thr ? 'P' : 'D';
    c.g = g + 1;
  }
  // Hộp số có cấp của xe khách và xe côn tay. c.g: số đang cài, c.neu: đang thả N; S.gb: 1 là tự tay sang số. Trả về gia tốc lớn nhất ở số đó
  geared(dt, inp, av) {
    const c = this.c,
      G = this.V.gear,
      N = G.top.length,
      mt = !!this.A.S.gb,
      r = g => av / G.top[g - 1];
    c.shT = Math.max(0, c.shT - dt);
    c.gT += dt;
    if (!mt && !c.neu && !c.rev) {
      if (c.man > 0) {
        c.man -= dt;
        if (av < 1 || r(c.g) > 0.985) c.man = 0;
      }
      if (!(c.man > 0) && c.gT > G.wait) {
        const up = inp.boost ? G.kick : G.up[0] + (G.up[1] - G.up[0]) * c.load,
          dn = inp.boost ? G.kick - 0.17 : G.dn[0] + (G.dn[1] - G.dn[0]) * c.load;
        if (c.g < N && r(c.g) > up) this.shift(c.g + 1);
        else if (c.g > 1 && r(c.g - 1) < dn) this.shift(c.g - 1);
      }
    }
    const g = c.rev ? 1 : c.neu ? 0 : c.g,
      x = g ? Math.max(r(g), g < 3 ? Math.min(0.4, c.thr * 0.5) : g === 3 ? c.thr * 0.11 : 0) : 0,
      rp = g ? Math.max(G.idle, x * G.red) : G.idle + c.thr * (G.red - G.idle) * 0.55;
    c.rpm += (Math.min(rp, G.red * 1.02) - c.rpm) * Math.min(1, dt * G.rs);
    c.gear = c.rev ? 'R' : c.neu ? 'N' : 'S';
    c.hint = !mt || !g || c.rev ? 0 : r(g) > 0.9 && g < N ? 1 : g > 2 && r(g) < 0.24 && c.thr > 0.3 ? -1 : 0;
    if (!g) return 0;
    if (c.rev) return av > G.rev ? 0 : 1.3;
    const q = (x > 1.02 ? 0 : x < 0.5 ? 0.78 + 0.44 * x : 1 - 0.6 * Math.max(0, x - 0.8)) * smooth(x / 0.16);
    return Math.min(G.cap, ((G.a1 * G.top[0]) / G.top[g - 1]) * q) * (inp.boost ? 1.15 : 1) * (c.shT > 0 ? 0.15 : 1);
  }
  shift(g) {
    const c = this.c;
    c.g = g;
    c.shT = this.V.gear.sh;
    c.gT = 0;
  }
  // Bấm số trên bàn phím hoặc nút: n là số muốn vào, 0 là N
  gearKey(n) {
    const { A } = this,
      c = this.c,
      G = this.V.gear,
      S = A.S,
      av = Math.abs(c.v);
    if (!G) return A.toast('Sedan tự sang số, bạn chỉ cần đạp ga', '', 'so', 2500);
    if (n > G.top.length) return A.toast('Xe này chỉ có ' + G.top.length + ' số', 'bad', 'so', 1200);
    if (n < 0) return;
    if (c.rev && av > 0.3) return A.toast('Dừng hẳn rồi mới vào số tới', 'bad', 'so', 1200);
    if (!n) {
      c.neu = !c.neu || !!S.gb;
      A.snd()?.clack();
      return A.toast(c.neu ? 'Số N, xe trôi tự do' : 'Vào lại số', '', 'so0', 500);
    }
    if (av > G.top[n - 1] * 1.03)
      return A.toast(
        'Xe đang nhanh quá, xuống dưới ' + Math.floor(G.top[n - 1] * 3.6) + ' km/h mới về số ' + n + ' được',
        'bad',
        'so',
        1200,
      );
    c.neu = false;
    c.man = 5;
    this.shift(n);
    A.snd()?.clack();
    A.toast('Số ' + n, '', 'so' + n, 500);
  }
  // Tốc độ được chạy: theo biển, xe khách lớn và xe máy ra ngoài khu dân cư thì luật cho thấp hơn ô tô con
  lim(q = this.c.q) {
    const v = RM.limitOf(q),
      k = this.V.law;
    if (!k || v <= 60 || !q || q.l.kind === 'C') return v;
    return Math.min(
      v,
      k[(q.li === 2 ? RM.c10.RT.med(q.i * DS) > 0.4 : q.li >= RM.NM && ((q.l.med || 0) > 0.1 || q.l.ow)) ? 0 : 1],
    );
  }
  cap() {
    const c = this.c,
      add = this.A.S.capAdd || 0,
      q = c.q;
    let v = Math.max(10, this.lim(q) + add) / 3.6;
    if (q) {
      const l = q.l,
        d = Math.cos(c.h - l.h[q.i]) >= 0 ? 1 : -1,
        gap = l.kind === 'C' ? 24 : 6;
      for (let u = 4, U = 46 + Math.max(0, c.v - 14) ** 2 * 0.42; u < U; u += u < 46 ? 4 : 8) {
        const i = q.i + d * Math.round(u / l.ds),
          a = clamp(i, 0, l.n - 1),
          b = clamp(i + d * Math.round(gap / l.ds), 0, l.n - 1);
        if (a === b) break;
        const cv = Math.abs(wrapA(l.h[b] - l.h[a])) / (Math.abs(b - a) * l.ds),
          m = Math.sqrt(this.V.curve / Math.max(l.kind === 'C' ? 0.0016 : 0.004, cv));
        v = Math.min(v, Math.sqrt(m * m + 2.6 * Math.max(0, u - 5) * (u > 46 ? 0.9 : 1)));
      }
    }
    return Math.max(3.2, v);
  }
  // Bám theo đường đang chạy, giữ nguyên khoảng cách tới tim đường lúc buông tay lái. Trả về góc lái, hoặc null nếu đang quay đầu, rẽ, hết đường
  follow(v) {
    const c = this.c,
      V = this.V,
      fx = c.x + Math.sin(c.h) * V.WB,
      fz = c.z + Math.cos(c.h) * V.WB,
      Q = RM.near(fx, fz, 12);
    let q = Q.find(q => q.li === c.li);
    const dirOf = q => (Math.cos(c.h - q.l.h[q.i]) >= 0 ? 1 : -1),
      bad = q => Math.abs(wrapA(c.h - q.l.h[q.i] - (dirOf(q) < 0 ? Math.PI : 0))),
      ahead = q => {
        const j = q.i + dirOf(q) * Math.round((6 + v * 0.75) / q.l.ds);
        return j >= 0 && j < q.l.n;
      },
      room = q => (q.li < RM.NM ? (q.li === 1 ? q.e < 4 : q.m < 9.6) : q.e < q.l.hw + 0.6) && Math.abs(q.l.y[q.i] - c.yf) < 1.9;
    if (!q || !room(q) || bad(q) > 0.7 || !ahead(q)) {
      q = Q.filter(q => room(q) && bad(q) < 0.42 && ahead(q)).sort((a, b) => bad(a) - bad(b) || b.l.hw - a.l.hw)[0];
      c.hold = null;
    }
    if (!q) {
      c.li = null;
      return null;
    }
    c.li = q.li;
    const dir = dirOf(q),
      l = q.l,
      w = Math.max(0, (q.li === 0 ? 8.2 : q.li === 1 ? 2.9 : q.li === 2 ? RM.c10.RT.lat(q.i * DS, 8.2) : l.hw) - V.side),
      off = q.d * dir;
    if (c.hold == null) c.hold = clamp(off, -w, w); // dương là bên phải theo chiều chạy
    const L = V.look + v * 0.75,
      j = q.i + dir * Math.round(L / l.ds);
    if (j < 0 || j > l.n - 1) return null;
    const h = l.h[j];
    let tx = l.x[j] - Math.cos(h) * c.hold * dir,
      tz = l.z[j] + Math.sin(h) * c.hold * dir;
    for (const o of RM.ISL)
      if (
        Math.hypot(tx - o.x, tz - o.z) < o.r + 6 ||
        (Math.hypot(c.x - o.x, c.z - o.z) < o.r + 8 && Math.sin(c.h) * (o.x - c.x) + Math.cos(c.h) * (o.z - c.z) > -2)
      ) {
        tx = o.x - Math.cos(c.h) * (o.r + 6) + Math.sin(c.h) * 3;
        tz = o.z + Math.sin(c.h) * (o.r + 6) + Math.cos(c.h) * 3;
      }
    const e = wrapA(Math.atan2(tx - c.x, tz - c.z) - c.h),
      D = Math.hypot(tx - c.x, tz - c.z);
    if (Math.abs(e) > 0.9) return null;
    return -Math.atan((2 * V.WB * Math.sin(e)) / D);
  }
  walls(dt) {
    // chạm lề thì trượt dọc theo, không va mạnh
    const c = this.c,
      V = this.V,
      mid = V.mid;
    let hit = 0;
    for (const [ox, oz] of V.pts) {
      const sh = Math.sin(c.h),
        ch = Math.cos(c.h),
        px = c.x + sh * oz + ch * ox,
        pz = c.z + ch * oz - sh * ox,
        q = RM.probe(px, pz, c.y);
      if (q.f <= 0 || q.f > 40) {
        if (q.f > 40) this.lost = true;
        continue;
      }
      const m = Math.min(q.f, 0.5),
        nx = q.nx,
        nz = q.nz;
      c.x += nx * m;
      c.z += nz * m;
      const rx = px - c.x - sh * mid,
        rz = pz - c.z - ch * mid,
        tq = rz * nx - rx * nz;
      if (ox) c.h = wrapA(c.h + clamp(tq * m * V.wk, -0.02, 0.02));
      const vn = -(sh * nx + ch * nz) * c.v;
      if (vn > 0) {
        hit = Math.max(hit, vn);
        c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), vn * Math.abs(sh * nx + ch * nz) * 0.9 + Math.abs(c.v) * dt * 0.7);
        c.a *= 0.8;
      }
    }
    if (hit > 1.6 && c.bump <= 0) {
      this.A.thud(Math.min(0.35, hit * 0.05));
      c.bump = 0.7;
    }
    c.bump -= dt;
  }
  // ---------- Xe cộ ----------
  others(dt, ms) {
    const c = this.c,
      A = this.A,
      sh = Math.sin(c.h),
      ch = Math.cos(c.h),
      V = this.V,
      mx = c.x + sh * V.mid,
      mz = c.z + ch * V.mid,
      few = Cruise.FEW[A.S.traf || 0],
      num = n => (few < 1 ? Math.max(few < 0.2 ? 1 : 2, Math.round(n * few)) : n);
    if ((this.mt = (this.mt || 0) + 1) % 12 === 1) {
      this.main = [];
      for (let li = 0; li < RM.NM; li++) {
        const R1 = RM.ctx(li).R,
          st = 15;
        let b = 700 * 700,
          bi = -1;
        for (let i = 0; i < R1.N; i += st) {
          const q = (R1.x[i] - mx) ** 2 + (R1.z[i] - mz) ** 2;
          if (q < b) {
            b = q;
            bi = i;
          }
        }
        if (bi >= 0) this.main.push({ li, i: bi, e: Math.sqrt(b) });
      }
      this.main.sort((a, b) => a.e - b.e);
      const n = this.main[0];
      this.main = this.main.filter((q, k) => (!k && q.e < 230) || (k && n.e < 230 && ((n.li !== 1 && q.li !== 1) || q.e < 60)));
    }
    const live = new Set(),
      T = this.trs,
      heard = (this.heard = []);
    for (const k of [...T.keys()]) if (!this.main.some(q => q.li === k)) T.delete(k); // gần trục chính nào thì có dòng xe trên trục đó
    // tới đầu đoạn thì chuyển xe sang đoạn quốc lộ kế tiếp cho liền dòng
    if (T.has(0) && T.has(2))
      for (const [p, q] of [
        [0, 2],
        [2, 0],
      ]) {
        const A1 = T.get(p),
          B1 = T.get(q);
        A1.list = A1.list.filter(v => {
          if (v.dir > 0 || v.s > 13) return true;
          const s = 60 - v.s;
          if (!B1.list.some(o => o.dir > 0 && Math.abs(o.s - s) < 5 && Math.abs(o.d + v.d) < 1.5))
            B1.list.push({ ...v, id: ++B1.id, s, d: -v.d, dir: 1 });
          return false;
        });
      }
    this.main.forEach(({ li, i }, k) => {
      let tr = T.get(li);
      if (!tr) T.set(li, (tr = new Traffic()));
      const C = RM.ctx(li);
      RM.within(C, () => {
        const l = locate(mx, mz, i),
          hv = Math.cos(c.h - R.h[l.idx]),
          d0 = RT.unlat ? RT.unlat(l.s, l.d) : l.d,
          me = {
            dir: hv >= 0 ? 1 : -1,
            s: l.s,
            d: d0,
            v: c.v * hv,
            len: V.nose - V.tail + 0.1,
            w: Math.abs(Math.sin(c.h - R.h[l.idx])) * (V.nose - V.tail) * 0.31 - V.nar * 1.3,
          };
        const onIt = Math.abs(d0) < (li === 1 ? 6 : 12) && l.s > 2;
        tr.step(Math.min(dt, 0.05), l.s, onIt ? [me] : [], num(k ? (A.touch ? 5 : 9) : A.touch ? 14 : li === 1 ? 18 : 30), ms);
        for (const v of tr.list) {
          const id = li + ':' + v.id;
          live.add(id);
          let m = this.meshes.get(id);
          if (!m) {
            m = trafficMesh(v);
            m.hl = KINDS[v.kind].len / 2;
            this.meshes.set(id, m);
            A.scene.add(m);
          }
          const p = road(v.s, v.d),
            g = grade(v.s) * v.dir;
          m.stop.visible = v.a < -1 || v.v < 0.1;
          m.position.set(p.x, p.y + 0.03, p.z);
          m.rotation.set(-Math.atan(g), p.h + (v.dir < 0 ? Math.PI : 0), 0, 'YXZ');
          heard.push({ id, kind: v.kind, x: p.x, y: p.y, z: p.z, h: p.h + (v.dir < 0 ? Math.PI : 0), v: v.v, a: v.a || 0 });
          if (this.touch(p.x, p.z, p.h, v.kind, v.v * v.dir * Math.cos(c.h - p.h), dt)) v.v *= 0.5;
        }
      });
    });
    // cao tốc, quốc lộ 1, đại lộ: mỗi đường một dòng xe riêng
    if (this.mt % 12 === 2) {
      const S = new Map();
      for (const [r, n] of [
        [0, 1],
        [70, 6],
        [150, 10],
        [230, 14],
      ])
        for (let k = 0; k < n; k++)
          for (const q of RM.near(mx + Math.cos((k * 6.2832) / n) * r, mz + Math.sin((k * 6.2832) / n) * r, r ? 40 : 60))
            if (q.l.fl && !q.off && (!S.has(q.li) || q.e + r < S.get(q.li).w)) S.set(q.li, { li: q.li, w: q.e + r });
      this.fls = [...S.values()].sort((a, b) => a.w - b.w).slice(0, A.touch ? 3 : 5);
    }
    for (const k of [...this.fl.keys()]) if (!this.fls?.some(q => q.li === k)) this.fl.delete(k);
    (this.fls || []).forEach(({ li }, k) => {
      let f = this.fl.get(li);
      if (!f) this.fl.set(li, (f = new Flow(RM.lines[li])));
      const l = f.l;
      f.step(
        Math.min(dt, 0.05),
        mx,
        mz,
        { x: c.x, z: c.z, h: c.h, v: c.v, y: c.y, mid: V.mid, len: V.nose - V.tail + 0.1, nar: V.nar },
        num(A.touch ? (k ? 5 : 13) : k ? (l.kind === 'C' ? 16 : 9) : l.kind === 'C' ? 20 : l.x[0] < -108000 ? 44 : 32),
        ms,
        this.fl,
      );
      for (const v of f.list) {
        const id = 'f' + li + ':' + v.id;
        live.add(id);
        let m = this.meshes.get(id);
        if (!m) {
          m = v.kind === 'bus' ? coachMesh(v.c) : trafficMesh(v);
          m.hl = v.len / 2;
          this.meshes.set(id, m);
          A.scene.add(m);
        }
        m.stop.visible = v.a < -1 || v.v < 0.1;
        m.position.set(v.x, v.y + 0.03, v.z);
        m.rotation.set(-Math.atan(v.g), v.h, 0, 'YXZ');
        if (Math.hypot(v.x - mx, v.z - mz) < 190)
          heard.push({ id, kind: v.kind, x: v.x, y: v.y, z: v.z, h: v.h, v: v.v, a: v.a });
        if (
          Math.abs(v.y - c.y) < 2.2 &&
          this.touch(v.x, v.z, v.h, v.kind === 'bus' ? 'truck' : v.kind, v.v * Math.cos(c.h - v.h), dt)
        )
          v.v *= 0.5;
      }
    });
    for (const [k, m] of this.meshes)
      if (!live.has(k)) {
        A.scene.remove(m);
        this.meshes.delete(k);
      }
    // xe máy trong phố
    const bigR = c.q && c.q.l.kind === 'B',
      n = num(A.touch ? (bigR ? 10 : 7) : bigR ? 22 : 14);
    if (this.bk.length < n && Math.random() < dt * 4) {
      const a = Math.random() * 6.28,
        d = this.bk.length < n / 2 ? 30 + Math.random() * 190 : 130 + Math.random() * 120,
        q = RM.near(c.x + Math.cos(a) * d, c.z + Math.sin(a) * d, 40).find(
          q =>
            q.li >= RM.NM && !q.l.own && !q.l.fl && /[tqQnhB]/.test(q.l.kind) && q.l.len > 50 && Math.abs(q.l.y[q.i] - c.y) < 4,
        );
      if (q) {
        const id = (this.bid = (this.bid || 0) + 1);
        this.bk.push({
          id,
          li: q.li,
          s: clamp(q.i * q.l.ds, 4, q.l.len - 4),
          dir: Math.random() < 0.5 ? 1 : -1,
          v: 5,
          ...(q.l.kind === 'B'
            ? (u => {
                const kind = u < 0.6 ? 'bike' : u < 0.86 ? 'car' : u < 0.93 ? 'van' : q.l.hw > 5 ? 'truck' : 'car';
                return {
                  kind,
                  f: (kind === 'bike' ? 8 + Math.random() * 3 : 10 + Math.random() * 4) * (q.l.lim > 55 ? 1.2 : 0.92),
                  ln: Math.random(),
                };
              })(Math.random())
            : { f: 5 + Math.random() * 3.5, kind: Math.random() < 0.86 ? 'bike' : 'car' }),
          c: Math.floor(Math.random() * 7),
        });
      }
    }
    const keep = new Set();
    for (const b of this.bk) {
      const l = RM.lines[b.li];
      if ((b.kind !== 'bike' && l.hw < 2.6) || ((b.kind === 'truck' || b.kind === 'van') && l.kind !== 'B')) {
        b.dead = true;
        continue;
      }
      const i = clamp(b.s / l.ds, 0, l.n - 1.001),
        k = Math.floor(i),
        t = i - k,
        h0 = l.h[k],
        h = h0 + (b.dir < 0 ? Math.PI : 0),
        md = l.med || 0,
        d =
          l.kind === 'B'
            ? b.kind === 'bike'
              ? l.hw - 1.3
              : l.hw > 7
                ? md + (l.hw - md - 2) * ((b.ln || 0) < 0.35 ? 0.27 : 0.72)
                : Math.max(1.5, l.hw * 0.42)
            : Math.min(b.kind === 'car' ? 1.45 : 1.9, l.hw * 0.55),
        x = l.x[k] + (l.x[k + 1] - l.x[k]) * t - Math.cos(h) * d,
        z = l.z[k] + (l.z[k + 1] - l.z[k]) * t + Math.sin(h) * d,
        y = l.y[k] + (l.y[k + 1] - l.y[k]) * t;
      b.hd = b.hd == null ? h : b.hd + wrapA(h - b.hd) * Math.min(1, dt * 5);
      b.x = b.x == null ? x : b.x + (x - b.x) * Math.min(1, dt * 9);
      b.z = b.z == null ? z : b.z + (z - b.z) * Math.min(1, dt * 9);
      let stop = false;
      const see = (ox, oz, w) => {
        const dx = ox - b.x,
          dz = oz - b.z,
          u = dx * Math.sin(h) + dz * Math.cos(h),
          e = Math.abs(-dx * Math.cos(h) + dz * Math.sin(h));
        if (u > 0 && u < (b.kind === 'truck' ? 8 : 5) + b.v * 1.1 && e < w) stop = true;
      };
      for (const o of V.see) see(c.x + sh * o, c.z + ch * o, V.half + 0.53);
      for (const o of this.bk) if (o !== b && o.x != null && Math.cos(o.hd - h) > 0.2) see(o.x, o.z, 0.8);
      b.v += clamp((stop ? 0 : b.f) - b.v, -6 * dt, 1.8 * dt);
      b.s += b.dir * b.v * dt;
      if (b.s < 1 || b.s > l.len - 1) {
        const e = b.s < 1 ? 0 : l.n - 1,
          nd = l.nd.find(q => Math.abs(q[0] - e) < 4),
          R0 =
            nd &&
            [...RM.nodes[nd[1]].ref].filter(([li]) => li >= RM.NM && li !== b.li && !RM.lines[li].own && RM.lines[li].len > 30);
        if (R0 && R0.length) {
          const [li, i] = R0[Math.floor(Math.random() * R0.length)],
            m = RM.lines[li];
          b.li = li;
          b.s = clamp(i * m.ds, 2, m.len - 2);
          b.dir = b.s < 12 ? 1 : b.s > m.len - 12 ? -1 : Math.random() < 0.5 ? 1 : -1;
        } else b.dead = true;
      }
      if (Math.hypot(b.x - c.x, b.z - c.z) > 300) b.dead = true;
      if (b.dead) continue;
      keep.add(b.id);
      let m = this.bkM.get(b.id);
      if (!m) {
        m = trafficMesh(b);
        m.hl = KINDS[b.kind].len / 2;
        this.bkM.set(b.id, m);
        A.scene.add(m);
      }
      m.stop.visible = stop;
      m.position.set(b.x, y, b.z);
      m.rotation.set(0, b.hd, 0);
      heard.push({ id: 'b' + b.id, kind: b.kind, x: b.x, y, z: b.z, h: b.hd, v: b.v, a: stop ? -2 : b.f - b.v > 0.4 ? 1 : 0 });
      if (this.touch(b.x, b.z, b.hd, b.kind, b.v * Math.cos(c.h - b.hd), dt)) b.v = 0;
    }
    this.bk = this.bk.filter(b => !b.dead);
    for (const [k, m] of this.bkM)
      if (!keep.has(k)) {
        A.scene.remove(m);
        this.bkM.delete(k);
      }
    {
      const e = A.cam.position;
      for (const M of [this.meshes, this.bkM])
        for (const m of M.values()) {
          const p = m.position,
            h = m.rotation.y,
            dx = e.x - p.x,
            dz = e.z - p.z;
          m.visible =
            this.cam !== 1 ||
            Math.abs(e.y - p.y - 1.8) > 3 ||
            Math.abs(dx * Math.sin(h) + dz * Math.cos(h)) > m.hl + 0.8 ||
            Math.abs(dx * Math.cos(h) - dz * Math.sin(h)) > 1.9;
        }
    } // xe nối đuôi trùm lên máy quay thì tạm ẩn
  }
  touch(x, z, h, kind, ov, dt) {
    // chạm xe khác: đẩy nhẹ ra, giảm theo tốc độ xe kia
    const c = this.c,
      V = this.V,
      sh = Math.sin(c.h),
      ch = Math.cos(c.h),
      dx = x - c.x - sh * V.mid,
      dz = z - c.z - ch * V.mid;
    if (Math.abs(dx) + Math.abs(dz) > 9 + (V.nose - V.tail) * 0.55) return false;
    const u = dx * sh + dz * ch,
      e = dx * ch - dz * sh,
      K = KINDS[kind],
      al = Math.abs(Math.cos(h - c.h)),
      hl = (V.nose - V.tail) / 2 + (K.len / 2) * al + K.r * (1 - al),
      hw = V.half + K.r * 0.85 * al + (K.len / 2) * (1 - al),
      ou = hl - Math.abs(u),
      oe = hw - Math.abs(e);
    if (ou <= 0 || oe <= 0) return false;
    const rel = c.v - ov;
    if (oe < ou * 0.6) {
      const m = Math.min(oe, dt * 2.5) * -Math.sign(e || 1);
      c.x += ch * m;
      c.z -= sh * m;
    } else {
      const m = Math.min(ou, dt * 4) * -Math.sign(u || 1);
      c.x += sh * m;
      c.z += ch * m;
      if (rel * Math.sign(u) > 0) {
        c.v = ov * 0.9;
        c.a = 0;
      }
    }
    if (Math.abs(rel) > 1.2 && c.bump <= 0) {
      this.A.thud(0.22);
      c.bump = 1;
    }
    return u < 0; // chỉ xe phía sau mới phải hãm, xe phía trước cứ đi tiếp
  }
  // ---------- Khung hình ----------
  frame(t, dt, ms, hour, rain, blink, real = null) {
    const { A } = this,
      c = this.c,
      K = A.keys,
      F = this.F;
    this.dt = dt;
    if (!real) {
      hour = [hour, 8.3, 17.55, 20.5][A.S.sky || 0];
      if (A.S.sky) rain = 0;
    }
    const inp = { gas: K.gas, brake: K.brake, boost: K.boost, steer: (K.right ? 1 : 0) - (K.left ? 1 : 0) };
    this.lost = false;
    if (A.playing()) for (let u = dt; u > 1e-5; u -= 1 / 120) this.step(Math.min(u, 1 / 120), inp);
    if (this.lost) this.place({ x: c.x, z: c.z, y: c.y });
    this.sense();
    this.others(dt, ms);
    this.stream(false);
    const dark = Math.max(night.v, rain * 0.4),
      on = night.v > 0.3 || rain > 0.4 || real?.mist > 0.45 || RM.M.inTun(c);
    if (this.wasOn !== on) {
      this.wasOn = on;
      F.light = on;
    }
    F.brake = (c.brk > 0.06 && !c.rev && Math.abs(c.v) > 0.02) || (inp.brake && !c.rev);
    F.rev = c.rev;
    if (F.left || F.right) {
      if (blink !== this.bl) {
        this.bl = blink;
        A.snd()?.blink(blink);
      }
      const s = F.left ? -1 : 1;
      if (inp.steer === s) this.turned = true;
      if (this.turned && !inp.steer && Math.abs(c.steer) < 0.03) {
        F.left = F.right = false;
        this.turned = false;
      }
    }
    const M = this.car,
      V = this.V;
    M.pose(c.x, c.y, c.z, c.h, c.pitch, c.v, c.steer, F, dt, blink, dark);
    M.body.rotation.set(c.dive, 0, c.roll);
    const inside = this.cam === 0;
    M.inside(inside);
    M.g.updateMatrixWorld(true);
    const sh = Math.sin(c.h),
      ch = Math.cos(c.h),
      B = A.beam,
      [bz, by, bf] = V.beam;
    B.position.set(c.x + sh * bz, c.y + by, c.z + ch * bz);
    B.target.position.set(c.x + sh * bf, c.y - 0.3 + Math.sin(c.pitch) * bf, c.z + ch * bf);
    B.intensity = F.light ? 230 * (0.2 + night.v) : 0;
    this.camera(t, dt);
    RM.M.lamps(ms);
    A.world.water.visible = !RM.M.inTun(c);
    RM.use(RM.c10);
    A.world.lights(ms);
    RM.use(RM.c8);
    A.sky.update(
      hour,
      rain,
      A.cam.position,
      { x: c.x + sh * 18, y: c.y, z: c.z + ch * 18 },
      { x: sh * c.v, z: ch * c.v },
      dt,
      t / 1000,
      real ? real.mist : 0,
      real,
    );
    if (inside) {
      this.fr = (this.fr || 0) + 1;
      M.tick?.(c, F, dt, rain, blink, this.lim(), A.S);
      if (this.fr % 4 === 0)
        M.screen?.(
          {
            r: V.gear ? c.rpm / V.gear.red : 0,
            v: Math.round(Math.abs(c.v) * 3.6),
            g: V.gear ? (c.rev ? 'R' : c.neu ? 'N' : c.g) : c.gear,
            lim: this.lim(),
            road: this.where(),
            time: this.clock(hour),
            pow: c.thr * 0.8 + Math.abs(c.v) / 70,
            L: F.left && blink,
            R: F.right && blink,
          },
          (g, x, y, w, h) => this.paint(g, { x, y, w, h, cx: c.x, cz: c.z, k: 0.62, a: c.h, sy: 0.66, mini: true }),
        );
      if (this.fr % 2 === 0) this.mirror(this.fr % 4 ? -1 : 1);
      M.inside(true);
    }
    A.sky.rain.visible = rain > 0.03;
    A.gl.render(A.scene, A.cam);
    this.sound(rain, dt, inside);
    if (t > (this.ui || 0)) {
      this.ui = t + 110;
      this.hud(hour, real);
    }
    if (t > (this.sv || 0)) {
      this.sv = t + 4000;
      A.S.roam = { x: +c.x.toFixed(2), z: +c.z.toFixed(2), y: +c.y.toFixed(2), h: +c.h.toFixed(3) };
      A.save();
    }
  }
  camera(t, dt) {
    const c = this.c,
      A = this.A,
      cam = A.cam,
      L = A.look,
      sh = Math.sin(c.h),
      ch = Math.cos(c.h),
      [W, H] = A.size();
    if (!L.drag && t - L.at > 1800 && Math.abs(c.v) > 1.5) {
      L.x *= 1 - dt * 3;
      L.y *= 1 - dt * 3;
    }
    cam.clearViewOffset();
    const M = this.car,
      V = this.V,
      C = V.cam,
      up = Math.abs(c.v) / 45;
    if (this.cam === 0 && this.kind === 'moto') {
      cam.position.copy(M.eye.clone().applyMatrix4(M.body.matrixWorld));
      cam.rotation.set(c.pitch + V.eye[0] + L.y, c.h + Math.PI + L.x + clamp(-c.steer * 0.5, -0.2, 0.2), c.roll * -0.55, 'YXZ');
      cam.fov = W < H ? 80 : V.eye[1];
    } else if (this.cam === 0) {
      cam.position.copy(M.eye.clone().applyMatrix4(M.body.matrixWorld));
      cam.quaternion
        .setFromRotationMatrix(M.body.matrixWorld)
        .multiply(
          new THREE.Quaternion().setFromEuler(
            new THREE.Euler(V.eye[0] + L.y, Math.PI + L.x + clamp(-c.steer * 0.55, -0.22, 0.22), 0, 'YXZ'),
          ),
        );
      cam.fov = W < H ? 78 : V.eye[1];
    } else if (this.cam === 1) {
      if (this.camInit) {
        this.ca = c.h;
        this.cy = c.y;
        this.cr = C.r;
        this.camInit = false;
      }
      this.ca += wrapA(c.h - this.ca) * (1 - Math.exp(-2.5 * dt));
      this.cy += (c.y - this.cy) * (1 - Math.exp(-4 * dt));
      const a = this.ca + L.x,
        bx = c.x + sh * C.at,
        bz = c.z + ch * C.at;
      let r = C.r + up * 1.4;
      for (; r > C.min; r -= 0.5) if (RM.probe(bx - Math.sin(a) * r, bz - Math.cos(a) * r, c.y).f < 1.4) break;
      this.cr += (r - this.cr) * (1 - Math.exp(-(r < this.cr ? 6 : 1.6) * dt));
      const e = clamp(C.e - L.y * 0.8, 0.04, 1.1);
      cam.position.set(
        bx - Math.sin(a) * this.cr * Math.cos(e),
        this.cy + C.y + this.cr * Math.sin(e),
        bz - Math.cos(a) * this.cr * Math.cos(e),
      );
      cam.lookAt(bx + sh * C.ahead, this.cy + C.look, bz + ch * C.ahead);
      cam.fov = (W < H ? C.fov + 12 : C.fov) + up * 9;
    } else {
      const [hy, hz] = V.hood;
      cam.position.set(c.x + sh * hz, c.y + hy + Math.sin(c.pitch) * hz, c.z + ch * hz);
      cam.rotation.set(
        c.pitch - 0.045 + L.y - c.dive * 0.5,
        c.h + Math.PI + L.x,
        this.kind === 'moto' ? c.roll * -0.8 : 0,
        'YXZ',
      );
      cam.fov = W < H ? 74 : 62;
    }
    cam.updateProjectionMatrix();
  }
  mirror(side) {
    // gương hai bên, dùng lại khung gương của xe khách
    const { A } = this,
      { gl, mcam, scene } = A,
      [W, H] = A.size(),
      M = this.car,
      [mx, my, mz, mp, mw] = this.V.mir;
    M.inside(false);
    if (M.in) M.in.visible = false;
    mcam.position.copy(new THREE.Vector3(side * mx, my, mz).applyMatrix4(M.body.matrixWorld));
    mcam.quaternion
      .setFromRotationMatrix(M.body.matrixWorld)
      .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(mp, side * -mw, 0, 'YXZ')));
    mcam.updateMatrixWorld();
    const pr = gl.getPixelRatio(),
      au = gl.shadowMap.autoUpdate,
      r = A.sky.rain.visible;
    A.sky.rain.visible = false;
    gl.shadowMap.autoUpdate = false;
    gl.setScissorTest(true);
    gl.setViewport(0, 0, 150, 230);
    gl.setScissor(0, 0, 150, 230);
    gl.render(scene, mcam);
    A.mctx[side].drawImage(gl.domElement, 0, gl.domElement.height - 230 * pr, 150 * pr, 230 * pr, 0, 0, 150, 230);
    gl.setScissorTest(false);
    gl.setViewport(0, 0, W, H);
    gl.shadowMap.autoUpdate = au;
    A.sky.rain.visible = r;
    if (M.in) M.in.visible = true;
  }
  sound(rain, dt, inside) {
    // gom vị trí, vận tốc, cảnh vật quanh xe rồi đưa cho audio.js
    const { A } = this,
      S = A.snd();
    if (!S) return;
    const c = this.c,
      q = c.q,
      on = A.playing(),
      v = Math.abs(c.v),
      sh = Math.sin(c.h),
      ch = Math.cos(c.h),
      now = performance.now(),
      E = (this.env ||= { town: 0, wild: 0, t: 0, a: 0, b: 0, boat: { x: 0, z: 0, on: false } });
    if (now > E.t) {
      // mỗi giây rưỡi nghe lại xem đang ở phố, ở đồng hay cạnh sông
      E.t = now + 1500;
      const k = RM.landAt(c.x, c.z),
        kind = q?.l.kind,
        city =
          q &&
          (/[tQq]/.test(kind) ||
            (q.li !== 1 && /[45]/.test(k || '')) ||
            (q.li === 0 && RM.within(RM.c8, () => townAt(q.i * DS) === 'town')));
      E.a = city ? 1 : k === '3' || kind === 'M' ? 0.4 : 0.1;
      E.b = city ? 0.15 : 1;
      E.calm =
        !!q &&
        q.li < RM.NM &&
        RM.within(RM.ctx(q.li), () => LIGHTS.some((s, k) => Math.abs(s - q.i * q.l.ds) < 40 && lightAt(k, Date.now()) !== 'g'));
      let best = null;
      for (const r of [45, 90, 140]) {
        for (let i = 0; i < 12 && !best; i++) {
          const x = c.x + Math.cos(i * 0.5236) * r,
            z = c.z + Math.sin(i * 0.5236) * r;
          if (RM.waterAt(x, z) < -7) best = [x, z];
        }
        if (best) break;
      }
      if (best) {
        const f = E.boat.on ? 0.35 : 1;
        E.boat.x += (best[0] - E.boat.x) * f;
        E.boat.z += (best[1] - E.boat.z) * f;
      }
      E.boat.on = !!best;
    }
    E.town += (E.a - E.town) * Math.min(1, dt * 0.6);
    E.wild += (E.b - E.wild) * Math.min(1, dt * 0.6);
    // bánh cán khe nối mặt cầu
    let key = null;
    if (q) {
      const s = q.i * q.l.ds + q.u;
      if (q.li < RM.NM)
        key = RM.within(RM.ctx(q.li), () => {
          const b = RT.bridges.find(b => Math.abs(b.s - s) < b.L);
          return b ? b.s * 100 + Math.floor((s - b.s + b.L) / Math.max(10, b.L / Math.ceil(b.L / 12.5))) : null;
        });
      else {
        const b = (q.l.br || []).find(b => Math.abs(b.i - q.i) * q.l.ds < b.L);
        if (b) key = b.i * 100 + Math.floor(((q.i - b.i) * q.l.ds + b.L) / 25);
      }
    }
    if (on && key !== this.slab && v > 2) S.joint(Math.min(0.3, 0.08 + v * 0.009) * (inside ? 0.8 : 1), this.V.WB / v);
    this.slab = key;
    const rough =
      !q || v < 0.3
        ? 0
        : q.l.kind === 'f'
          ? 0.8
          : q.li < RM.NM
            ? (q.li === 1 ? q.e > 3.4 : q.m > 8.9)
              ? 0.6
              : 0
            : q.e > q.l.hw + 0.15 && !/[tQh]/.test(q.l.kind)
              ? 0.5
              : 0;
    S.frame(
      {
        ...A.listen(),
        on,
        inside: inside && this.kind !== 'moto',
        vx: sh * c.v,
        vz: ch * c.v,
        ego: {
          type: this.V.snd,
          helmet: inside,
          x: c.x + sh * this.V.mid,
          z: c.z + ch * this.V.mid,
          h: c.h,
          v: c.v,
          rpm: c.rpm,
          thr: this.V.gear ? c.thr * (0.25 + 0.75 * c.load) : c.thr,
          horn: !!A.keys.horn,
          brake: c.brk > 0.05,
          rough,
        },
        list: this.heard || [],
        rain,
        night: night.v,
        town: E.town,
        wild: E.wild,
        boat: E.boat,
        calm: E.calm,
      },
      dt,
    );
  }
  // ---------- Phím ----------
  tap(k) {
    const A = this.A,
      S = A.S,
      F = this.F;
    if (k === 'cam') {
      this.cam = (this.cam + 1) % 3;
      this.camInit = true;
      document.body.classList.toggle('cab', this.cam === 0);
    } else if (k === 'left' || k === 'right') {
      F[k] = !F[k];
      F[k === 'left' ? 'right' : 'left'] = false;
      this.turned = false;
    } else if (k === 'light') F.light = !F.light;
    else if (k === 'map') A.bigMap();
    else if (k === 'tow') {
      this.place({
        x: this.c.x,
        z: this.c.z,
        y: this.c.y,
        dir: this.c.q && Math.cos(this.c.h - this.c.q.l.h[this.c.q.i]) < 0 ? -1 : 1,
      });
      A.toast('Đã đưa xe về giữa làn đường');
    } else if (/^g\d$/.test(k)) this.gearKey(+k[1]);
    else if (k === 'dn' || k === 'up') {
      const c = this.c;
      if (this.V.gear && c.neu && k === 'up') this.gearKey(1);
      else this.gearKey(this.V.gear ? Math.max(1, c.g + (k === 'dn' ? -1 : 1)) : 1);
    } else if (k === 'gbox') {
      if (!this.V.gear) A.toast('Sedan chỉ có số tự động');
      else {
        A.setBox(S.gb ? 0 : 1);
        this.c.neu = false;
        this.c.man = 0;
        A.toast(S.gb ? 'Số sàn: bấm 1 đến ' + this.V.gear.top.length + ' để vào số, N về số không' : 'Số tự động', 'good');
      }
    } else if (k === 'traf') {
      this.trs.clear();
      this.fl.clear();
      this.bk = [];
    } else if (k === 'cap') {
      S.cap = S.cap ? 0 : 1;
      A.save();
      A.toast(S.cap ? 'Bật giữ tốc độ theo biển' : 'Tắt giữ tốc độ, bạn tự canh ga', S.cap ? 'good' : '');
    } else if (k === 'capUp' || k === 'capDn') {
      S.cap = 1;
      S.capAdd = clamp((S.capAdd || 0) + (k === 'capUp' ? 5 : -5), -20, 60);
      A.save();
      A.toast(
        'Giữ tốc độ ' + (S.capAdd ? (S.capAdd > 0 ? 'hơn biển ' : 'dưới biển ') + Math.abs(S.capAdd) + ' km/h' : 'đúng biển báo'),
        'good',
      );
    } else if (k === 'capPad') {
      const L = [0, 10, 20, 40],
        i = L.indexOf(S.capAdd);
      if (S.cap && i === L.length - 1) {
        S.cap = 0;
        S.capAdd = 0;
        A.toast('Tắt giữ tốc độ');
      } else {
        S.capAdd = S.cap ? (L[i + 1] ?? 0) : 0;
        S.cap = 1;
        A.toast('Giữ tốc độ ' + (S.capAdd ? 'hơn biển ' + S.capAdd + ' km/h' : 'đúng biển báo'), 'good');
      }
      A.save();
    } else if (k === 'asst') {
      S.asst = S.asst === 0 ? 1 : 0;
      A.save();
      A.toast(S.asst ? 'Bật tự ôm theo đường' : 'Tắt tự ôm theo đường, bạn tự giữ lái', S.asst ? 'good' : '');
    } else if (k === 'sky') {
      S.sky = ((S.sky || 0) + 1) % 5;
      A.save();
      const q = S.sky === 4 && REAL.now(Date.now(), this.c, true);
      A.toast(
        q
          ? 'Giờ thật ' + this.clock(q.hour) + (q.live ? ', ' + q.text : '')
          : ['Trời theo giờ chung', 'Buổi sáng', 'Hoàng hôn', 'Buổi tối'][S.sky],
        'good',
      );
    }
  }
  // ---------- Bảng số, bản đồ ----------
  where() {
    const q = this.c.q;
    return !q
      ? ''
      : q.l.sg
        ? RM.M.nameOf(q.l, q.i) || (q.l.kind === 'x' ? 'Lộ nhỏ' : 'Đường nhánh')
        : q.l.name || (q.l.kind === 'h' ? 'Khuôn viên bệnh viện' : 'Đường nhỏ');
  }
  area() {
    const c = this.c,
      q = c.q;
    if (!q) return '';
    let best = null,
      bd = 85;
    for (const o of this.pois()) {
      const d = Math.hypot(o.x - c.x, o.z - c.z);
      if (d < bd) {
        bd = d;
        best = o;
      }
    }
    const z = q.l.sg
      ? this.zoneSG()
      : this.c.z < -300
        ? this.ward()
        : q.li === 1
          ? RM.within(RM.c9, () => {
              const s = q.i * DS,
                K = RT.K;
              return s > K.TB
                ? 'Thốt Nốt'
                : s > K.END0
                  ? 'Đường về Thốt Nốt'
                  : s < K.XL
                    ? 'Trung Hưng'
                    : s < K.VL
                      ? 'Trung An'
                      : 'Thạnh Hòa';
            })
          : 'Thốt Nốt';
    return z + (best ? ', ' + best.n : '');
  }
  zoneSG() {
    const c = this.c;
    if (performance.now() < (this.zgT || 0)) return this.zg;
    this.zgT = performance.now() + 900;
    let b = 1e12,
      n = '';
    for (const [x, z, t] of SG.areas) {
      const q = (x - c.x) ** 2 + (z - c.z) ** 2;
      if (q < b) {
        b = q;
        n = t;
      }
    }
    return (this.zg = n);
  }
  ward() {
    // phường theo lý trình quốc lộ gần nhất, riêng nội ô theo khung tọa độ
    const c = this.c;
    if (performance.now() < (this.wdT || 0)) return this.wd;
    this.wdT = performance.now() + 700;
    const C = RM.c10.R;
    let b = 1e12,
      bi = 0;
    for (let i = 0; i < C.N; i += 40) {
      const q = (C.x[i] - c.x) ** 2 + (C.z[i] - c.z) ** 2;
      if (q < b) {
        b = q;
        bi = i;
      }
    }
    const s = bi * DS,
      e = Math.sqrt(b),
      S = CT.pts.round[0],
      inN = c.x < -21800 && c.z < -19000 && !(s < 35600 && e < 260);
    return (this.wd = inN
      ? c.z < -21900 - (c.x + 24300) * 0.1 && c.x > -24900
        ? 'Tân An'
        : 'Ninh Kiều'
      : e > 1500
        ? s < 24000
          ? 'Phước Thới'
          : 'Long Tuyền'
        : s < 4240
          ? 'Thuận Hưng'
          : s < 11240
            ? 'Thới Long'
            : s < 18060
              ? 'Ô Môn'
              : s < 25170
                ? 'Phước Thới'
                : s < 28960
                  ? 'Trà Nóc'
                  : s < 33830
                    ? 'Bình Thủy'
                    : 'Cái Khế');
  }
  pois() {
    return (this.P ||= [
      ...RM.special.map(q => ({ x: q.x, z: q.z, n: q.m })),
      ...[RM.c8, RM.c9, RM.c10].flatMap(c =>
        RM.within(c, () => [
          ...RT.places
            .filter(p => p.m && p.t !== 'none')
            .map(p => {
              const q = road(p.s, p.side * 24);
              return { x: q.x, z: q.z, n: p.m };
            }),
          ...RT.bridges
            .filter(b => b.name)
            .map(b => {
              const q = road(b.s);
              return { x: q.x, z: q.z, n: b.name, br: true };
            }),
          ...(c === RM.c10 ? [{ ...road(CTH.TOLL), n: 'Trạm thu phí T1' }].map(q => ({ x: q.x, z: q.z, n: q.n })) : []),
          ...(c === RM.c9
            ? RT.inner.map(p => {
                const q = road(p.s, p.d);
                return { x: q.x, z: q.z, n: p.m };
              })
            : []),
        ]),
      ),
    ]);
  }
  clock(h) {
    return String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor((h % 1) * 60)).padStart(2, '0');
  }
  go(x, z) {
    const q = RM.near(x, z, 400)[0];
    if (!q) return this.A.toast('Chỗ đó chưa có đường', 'bad');
    const p = { x: q.l.x[q.i], z: q.l.z[q.i] },
      o = this.pois()
        .filter(o => Math.hypot(o.x - x, o.z - z) < 70)
        .sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
    this.dest = { ...p, n: o ? o.n : q.l.name || 'điểm đã chọn' };
    this.plan(true);
  }
  plan(say) {
    const c = this.c;
    if (!this.dest) return;
    const r = RM.route(
      { x: c.x + Math.sin(c.h) * this.V.mid, z: c.z + Math.cos(c.h) * this.V.mid, h: c.h, y: c.y },
      this.dest,
      this.kind === 'moto',
    );
    this.path = r && r.P.length > 1 ? r : null;
    this.pi = 0;
    if (say)
      this.A.toast(
        this.path ? 'Dẫn tới ' + this.dest.n + ', ' + TN.far(this.path.len) : 'Không tìm được đường tới đó',
        this.path ? 'good' : 'bad',
      );
    if (this.path) {
      this.path.d = new Path2D();
      this.path.P.forEach((p, i) => (i ? this.path.d.lineTo(p[0], p[1]) : this.path.d.moveTo(p[0], p[1])));
    }
  }
  guide() {
    // đang ở đâu trên đường chỉ dẫn, còn bao xa tới chỗ rẽ
    const r = this.path,
      c = this.c;
    if (!r) return null;
    let b = 1e9,
      bi = 0;
    for (let i = Math.max(0, this.pi - 25); i < Math.min(r.P.length, this.pi + 90); i++) {
      const q = (r.P[i][0] - c.x) ** 2 + (r.P[i][1] - c.z) ** 2;
      if (q < b) {
        b = q;
        bi = i;
      }
    }
    this.pi = bi;
    const left = r.len - r.P[bi][2];
    if (left < 18 && b < 900) {
      this.A.toast('Đã tới ' + this.dest.n, 'good');
      this.path = this.dest = null;
      return null;
    }
    if (b > 45 * 45) {
      if (performance.now() > (this.re || 0)) {
        this.re = performance.now() + 2500;
        this.plan();
      }
      return this.path && { left, turn: null };
    }
    return { left, turn: r.T.find(q => q.at > r.P[bi][2] - 4) || null, at: r.P[bi][2] };
  }
  hud(hour, real) {
    const { A } = this,
      { $, setT, S } = A,
      c = this.c,
      v = Math.round(Math.abs(c.v) * 3.6),
      lim = this.lim(),
      g = this.guide(),
      ban = this.kind === 'moto' && c.q?.l.kind === 'C',
      G = this.V.gear;
    if (A.mapOn()) this.drawMap();
    {
      const n = this.where();
      setT('nextStop', n);
      $('nextStop').style.fontSize = n.length > 22 ? (n.length > 27 ? '18px' : '20px') : '';
    }
    setT('nextInfo', this.area());
    const T = g && g.turn,
      dist = T ? Math.max(0, T.at - g.at) : 0;
    setT(
      'comfortText',
      g ? 'Còn ' + TN.far(g.left) + ' tới ' + this.dest.n : 'Mở bản đồ, chạm vào chỗ muốn tới để được dẫn đường',
    );
    if (ban && !this.banned) A.toast('Cao tốc cấm xe máy, ra ở lối gần nhất nhé', 'bad');
    this.banned = ban;
    setT(
      'prompt',
      ban && !(T && dist < 260)
        ? 'Cao tốc cấm xe máy'
        : G && c.neu && c.thr > 0.3
          ? 'Đang số N, ' +
            (S.gb ? (A.touch ? 'chạm Lên số' : 'bấm 1 để vào số') : A.touch ? 'chạm Lên số' : 'bấm N để vào lại số')
          : G && c.hint < 0 && Math.abs(c.v) < 6
            ? 'Số ' + c.g + ' cao quá nên xe không đi nổi, về số thấp để lấy đà'
            : T && dist < 260
              ? (dist < 12 ? '' : 'Còn ' + TN.far(dist) + ' ') +
                (w => (dist < 12 ? w[0].toUpperCase() + w.slice(1) : w))(
                  Math.abs(T.turn) < 0.5 ? 'đi thẳng' : Math.abs(T.turn) > 2.5 ? 'quay đầu' : T.turn > 0 ? 'rẽ trái' : 'rẽ phải',
                ) +
                (T.name ? ' vào ' + T.name : '')
              : c.rev && Math.abs(c.v) > 0.2
                ? 'Đang lùi'
                : '',
    );
    $('spd').firstChild.textContent = v;
    $('spd').classList.toggle('over', v > lim + 5);
    setT('lim', lim);
    $('lim').classList.toggle('auto', !!S.cap);
    $('lim').dataset.cap = A.keys.boost ? 'VỌT' : S.capAdd ? 'GIỮ ' + (S.capAdd > 0 ? '+' : '−') + Math.abs(S.capAdd) : 'GIỮ';
    setT(
      'gear',
      G
        ? c.rev
          ? 'Số R'
          : c.neu
            ? 'Số N'
            : 'Số ' + c.g + (c.hint < 0 ? ' ▼' : c.hint > 0 ? ' ▲' : '')
        : 'Số ' + (c.gear === 'D' && v ? 'D' + c.g : c.gear),
    );
    setT('fuel', S.asst === 0 ? 'Tự giữ lái' : 'Tự ôm đường');
    setT('clock', this.clock(hour) + (real ? ', ' + real.text : ''));
    $('here').hidden = true;
    const m = $('gps').getContext('2d');
    this.paint(m, { x: 0, y: 0, w: 360, h: 260, cx: c.x, cz: c.z, k: 0.85, a: c.h, sy: 0.68, mini: true });
  }
  makePaths() {
    const cut = l => {
      if (l.n < 900) return [l];
      const O = [];
      for (let a = 0; a < l.n - 1; a += 700) {
        const e = Math.min(l.n, a + 701);
        O.push({
          kind: l.kind,
          hw: l.hw,
          name: l.name,
          neu: l.neu,
          sg: l.sg,
          stub: l.stub,
          fl: l.fl,
          len: l.len,
          n: e - a,
          x: l.x.slice(a, e),
          z: l.z.slice(a, e),
        });
      }
      return O;
    };
    const P = RM.lines.flatMap(cut).map(l => {
        const p = new Path2D();
        for (let i = 0; i < l.n; i += 2) i ? p.lineTo(l.x[i], l.z[i]) : p.moveTo(l.x[i], l.z[i]);
        p.lineTo(l.x[l.n - 1], l.z[l.n - 1]);
        const xs = l.x,
          zs = l.z;
        let x0 = 1e9,
          x1 = -1e9,
          z0 = 1e9,
          z1 = -1e9;
        for (let i = 0; i < l.n; i += 3) {
          x0 = Math.min(x0, xs[i]);
          x1 = Math.max(x1, xs[i]);
          z0 = Math.min(z0, zs[i]);
          z1 = Math.max(z1, zs[i]);
        }
        return { p, l, x0, x1, z0, z1 };
      }),
      W = [],
      line = (Q, w) => {
        const p = new Path2D();
        Q.forEach((q, i) => (i ? p.lineTo(q.x, q.z) : p.moveTo(q.x, q.z)));
        W.push([p, w]);
      };
    const S = RM.SHO,
      N = S.map((_, i) => {
        const a = S[Math.max(0, i - 6)],
          b = S[Math.min(S.length - 1, i + 6)],
          l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
        return [-(b.z - a.z) / l, (b.x - a.x) / l];
      }),
      band = (a, b) => {
        const p = new Path2D();
        S.forEach((q, i) =>
          i ? p.lineTo(q.x + N[i][0] * a, q.z + N[i][1] * a) : p.moveTo(q.x + N[i][0] * a, q.z + N[i][1] * a),
        );
        for (let i = S.length - 1; i >= 0; i--) p.lineTo(S[i].x + N[i][0] * b, S[i].z + N[i][1] * b);
        p.closePath();
        return p;
      };
    const river = band(0, 2600),
      nT = S.findIndex(q => q.z > -2600),
      isle = (() => {
        const p = new Path2D(),
          Q = S.slice(nT),
          M = N.slice(nT);
        Q.forEach((q, i) =>
          i ? p.lineTo(q.x + M[i][0] * 372, q.z + M[i][1] * 372) : p.moveTo(q.x + M[i][0] * 372, q.z + M[i][1] * 372),
        );
        for (let i = Q.length - 1; i >= 0; i--) p.lineTo(Q[i].x + M[i][0] * 1500, Q[i].z + M[i][1] * 1500);
        p.closePath();
        for (const P of CT.isles) {
          P.forEach((q, i) => (i ? p.lineTo(...q) : p.moveTo(...q)));
          p.closePath();
        }
        return p;
      })(),
      east = (() => {
        const p = new Path2D(),
          L = SG.shoreL;
        for (let i = 0; i < L.length; i += 2) i ? p.lineTo(L[i], L[i + 1]) : p.moveTo(L[0], L[1]);
        p.lineTo(L[L.length - 2] - 30000, L[L.length - 1]);
        p.lineTo(L[0] - 30000, L[1] - 6000);
        p.lineTo(L[0], L[1] - 9000);
        p.closePath();
        return p;
      })();
    for (const c of RM.CRK)
      for (let i = 0; i < c.p.length - 1; i += 6) {
        const q = c.p.slice(i, i + 7);
        line(q, q[q.length >> 1].w * 2);
      }
    RM.within(RM.c9, () => {
      for (let a = 0; a < R.len; a += 600) {
        const Q = [];
        for (let s = a; s <= Math.min(R.len, a + 620); s += 20) Q.push(road(s, lerpKeys(RT.canal, s)));
        line(Q, lerpKeys(RT.hw, a + 300) * 2);
      }
      for (const q of RT.bridges) {
        const Q = [];
        for (let d = -(q.far || 430); d <= lerpKeys(RT.canal, q.s); d += 14)
          Q.push(road(q.s + (d < 0 ? Math.sin((-d - 45) / 95) * 26 * smooth((-d - 45) / 60) * q.k : 0), d));
        line(Q, q.L * 1.7);
      }
    });
    RM.within(RM.c8, () => {
      for (const q of RT.bridges)
        if (q.s !== RT.K.CTN) line([road(q.s, -230), road(q.s, 0), road(q.s, TN.riverAt(q.s) + 10)], q.L * 1.4);
    });
    return { P, W, river, isle, east };
  }
  // Vẽ bản đồ vào khung {x, y, w, h}: tâm (cx, cz), k điểm mỗi mét, a hướng quay lên trên, sy vị trí tâm theo chiều dọc
  paint(c, o) {
    const G = this.paths,
      sx = o.x + o.w / 2,
      sy = o.y + o.h * (o.sy || 0.5),
      s = Math.sin(o.a - Math.PI),
      q = Math.cos(o.a - Math.PI),
      k = o.k,
      base = c.getTransform(),
      rad = Math.hypot(o.w, o.h) / k;
    c.save();
    c.beginPath();
    c.rect(o.x, o.y, o.w, o.h);
    c.clip();
    c.fillStyle = '#e4eadb';
    c.fillRect(o.x, o.y, o.w, o.h);
    c.lineJoin = c.lineCap = 'round';
    c.save();
    c.translate(sx, sy);
    c.transform(q * k, s * k, -s * k, q * k, 0, 0);
    c.translate(-o.cx, -o.cz);
    c.fillStyle = '#a9cfd6';
    c.fill(G.river);
    c.fillStyle = '#e4eadb';
    c.fill(G.east);
    c.fillStyle = '#d5e0c4';
    c.fill(G.isle);
    c.strokeStyle = '#a9cfd6';
    for (const [p, w] of G.W) {
      c.lineWidth = Math.max(w, 1.6 / k);
      c.stroke(p);
    }
    const L = G.P.filter(
        p =>
          !(k < 0.06 && (p.l.stub || p.l.kind === 'x' || (p.l.kind === 'R' && k < 0.02))) &&
          p.x1 > o.cx - rad &&
          p.x0 < o.cx + rad &&
          p.z1 > o.cz - rad &&
          p.z0 < o.cz + rad,
      ),
      wd = (l, li) =>
        Math.max(
          l.kind === 'M' ? (l.hw > 5 ? 20 : 8.5) : l.hw * 2 + 1.4,
          ((l.kind === 'M' || l.kind === 'b'
            ? 5
            : l.kind === 'C'
              ? 3
              : l.sg && /^Quốc lộ 1/.test(l.name)
                ? 4.5
                : l.kind === 'B' && l.hw > 5
                  ? 4
                  : l.hw >= 3
                    ? 3
                    : 1.5) /
            k) *
            (k < 0.04 ? 0.75 : 1),
        );
    const col = l =>
      l.kind === 'C' || (l.kind === 'R' && l.sg)
        ? '#f2a93b'
        : l.kind === 'M' || /QL91B|91B|^Quốc lộ/.test(l.name)
          ? '#f4d27a'
          : '#ffffff';
    for (const p of L) {
      c.lineWidth = wd(p.l) + 2.4 / k;
      c.strokeStyle = p.l.kind === 'M' || p.l.kind === 'C' ? '#b08d3a' : '#a3ab9f';
      c.stroke(p.p);
    }
    for (const p of L.sort((a, b) => a.l.hw - b.l.hw)) {
      c.lineWidth = wd(p.l);
      c.strokeStyle = col(p.l);
      c.stroke(p.p);
    }
    if (this.path) {
      c.lineWidth = Math.max(5, 6 / k);
      c.strokeStyle = '#0e8fa0';
      c.stroke(this.path.d);
    }
    c.restore();
    const S = (x, z) => [sx + ((x - o.cx) * q - (z - o.cz) * s) * k, sy + ((x - o.cx) * s + (z - o.cz) * q) * k],
      me = this.c,
      dot = (x, z, r, f) => {
        const t = S(x, z);
        c.beginPath();
        c.arc(t[0], t[1], r, 0, 7);
        c.fillStyle = f;
        c.fill();
        c.lineWidth = 2;
        c.strokeStyle = '#fff';
        c.stroke();
      };
    if (this.dest) dot(this.dest.x, this.dest.z, 7, '#c8271c');
    if (!o.mini) {
      const box = [],
        name = (x, z, t, f, sz = 14) => {
          const p = S(x, z);
          if (p[0] < o.x + 4 || p[0] > o.x + o.w - 4 || p[1] < o.y + 12 || p[1] > o.y + o.h - 4) return;
          c.font = '600 ' + sz + 'px "Barlow Condensed",Arial';
          const v = c.measureText(t).width / 2 + 3;
          if (box.some(b => Math.abs(b[0] - p[0]) < b[2] + v && Math.abs(b[1] - p[1]) < sz)) return;
          box.push([p[0], p[1], v]);
          c.textAlign = 'center';
          c.lineWidth = 4;
          c.strokeStyle = 'rgba(255,255,255,.92)';
          c.strokeText(t, ...p);
          c.fillStyle = f;
          c.fillText(t, ...p);
        };
      const T = (li, f, t, sz) => {
        const l = RM.lines[li],
          i = Math.floor(l.n * f);
        name(l.x[i], l.z[i], t, '#6d4d08', sz);
      };
      for (const [x, z, t, a] of (this.towns ||= Cruise.TOWNS()))
        if (k < (a || 0.2)) name(x, z, t, '#6d2d08', k < 0.03 ? 17 : 21);
      if (k >= 0.2) T(1, 0.3, 'TRUNG AN', 21);
      for (const [li, f, t] of [
        [0, 0.15, 'QL91'],
        [0, 0.43, 'QL91'],
        [0, 0.8, 'QL91'],
        [1, 0.1, 'ĐT921'],
        [1, 0.8, 'ĐT921'],
        ...(k > 0.02 ? [0.06, 0.16, 0.27, 0.38, 0.5, 0.57, 0.66, 0.77, 0.86, 0.95] : [0.2, 0.6]).map(f => [2, f, 'QL91']),
      ])
        T(li, f, t, 15);
      if (k < 0.2) for (const [x, z, t, a] of (this.roadsSG ||= Cruise.ROADS())) if (k > (a || 0)) name(x, z, t, '#6d4d08', 14);
      for (const p of L)
        if ((k > 0.1 || (k > 0.035 && p.l.neu && p.l.hw > 5)) && p.l.name && !p.l.stub && p.l.kind !== 'M' && p.l.len * k > 46) {
          const i = p.l.n >> 1;
          name(p.l.x[i], p.l.z[i], p.l.name, '#3d4c46', 14);
        }
      if (k > 0.3)
        for (const u of this.pois())
          if (Math.abs(u.x - o.cx) < rad && Math.abs(u.z - o.cz) < rad) name(u.x, u.z, u.n, u.br ? '#0b4f5c' : '#7a3a12', 13);
    }
    {
      const p = S(me.x + Math.sin(me.h) * 1.5, me.z + Math.cos(me.h) * 1.5),
        z = o.mini ? 1 : 0.95;
      c.save();
      c.translate(p[0], p[1]);
      c.rotate(o.a - me.h);
      c.beginPath();
      c.moveTo(0, -15 * z);
      c.lineTo(11 * z, 13 * z);
      c.lineTo(0, 7 * z);
      c.lineTo(-11 * z, 13 * z);
      c.closePath();
      c.fillStyle = '#c8271c';
      c.fill();
      c.lineWidth = 2.5;
      c.strokeStyle = '#fff';
      c.stroke();
      c.restore();
    }
    c.restore();
  }
  mapView() {
    const cv = this.A.$('mapView');
    return (this.view ||= { cx: this.c.x, cz: this.c.z, k: 0.42, free: false });
  }
  zoomMap(d) {
    const v = this.mapView();
    v.k = clamp(v.k * (d > 0 ? 1.5 : 1 / 1.5), 0.0025, 3);
    this.drawMap();
  }
  mapAll() {
    const cv = this.A.$('mapView'),
      w = cv.clientWidth,
      h = cv.clientHeight;
    let x0 = 1e9,
      x1 = -1e9,
      z0 = 1e9,
      z1 = -1e9;
    for (const p of this.paths.P) {
      x0 = Math.min(x0, p.x0);
      x1 = Math.max(x1, p.x1);
      z0 = Math.min(z0, p.z0);
      z1 = Math.max(z1, p.z1);
    }
    this.view = { cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, k: Math.min((w - 40) / (x1 - x0), (h - 40) / (z1 - z0)), free: true };
    this.drawMap();
  }
  drawMap() {
    const cv = this.A.$('mapView'),
      pr = Math.min(2, devicePixelRatio),
      w = cv.clientWidth,
      h = cv.clientHeight;
    if (!w) return;
    if (cv.width !== Math.round(w * pr) || cv.height !== Math.round(h * pr)) {
      cv.width = Math.round(w * pr);
      cv.height = Math.round(h * pr);
    }
    const c = cv.getContext('2d'),
      v = this.mapView();
    if (!v.free) {
      v.cx = this.c.x;
      v.cz = this.c.z;
    }
    c.setTransform(pr, 0, 0, pr, 0, 0);
    this.paint(c, { x: 0, y: 0, w, h, cx: v.cx, cz: v.cz, k: v.k, a: 0 });
  }
}
// Dòng xe trên một đường: giữ khoảng cách, đổi làn vượt, dừng đèn đỏ. dir 1 là xuôi lý trình; đường một chiều chỉ có dir 1
class Flow {
  constructor(l) {
    this.l = l;
    this.list = [];
    this.id = 0;
    const w = l.hw - (l.med || 0);
    this.C = l.kind === 'C';
    this.lanes = this.C
      ? l.hw > 5
        ? [-3.35, 0.35]
        : [-1.75, 1.85]
      : l.hw < 8.4
        ? [l.med + (l.med ? 2.1 : 1.9)]
        : (n => Array.from({ length: n }, (_, k) => l.med + 0.5 + ((k + 0.5) * (w - 2.7)) / n))(w > 12 ? 3 : 2);
    this.bike = l.hw - 1.25;
  }
  spawn(s) {
    const l = this.l,
      dir = this.C || Math.random() < 0.5 ? 1 : -1,
      u = Math.random(),
      kind = this.C
        ? u < 0.56
          ? 'car'
          : u < 0.68
            ? 'van'
            : u < 0.84
              ? 'truck'
              : 'bus'
        : l.x[0] < -108000
          ? u < 0.2
            ? 'car'
            : u < 0.26
              ? 'van'
              : u < (l.hw > 13 ? 0.33 : 0.28)
                ? 'truck'
                : u < 0.36 && l.hw > 9
                  ? 'bus'
                  : 'bike'
          : u < 0.3
            ? 'car'
            : u < 0.38
              ? 'van'
              : u < 0.5
                ? 'truck'
                : u < 0.55 && l.hw > 9
                  ? 'bus'
                  : 'bike',
      K = KINDS[kind === 'bus' ? 'truck' : kind];
    if (s < 12 || s > l.len - 12) return;
    const n = this.lanes.length,
      ln = kind === 'bike' ? -1 : kind === 'truck' ? n - 1 : Math.floor(Math.random() * n),
      len = kind === 'bus' ? 11.6 : K.len;
    if (
      this.list.some(o => o.dir === dir && Math.abs(o.s - s) < (o.ln === ln ? 26 : 9)) ||
      (kind === 'bus' && this.list.filter(o => o.kind === 'bus').length > 2)
    )
      return;
    const f =
      kind === 'bike' ? 0.5 + Math.random() * 0.16 : { car: 0.92, van: 0.88, truck: 0.76, bus: 0.9 }[kind] + Math.random() * 0.14;
    this.list.push({
      id: ++this.id,
      s,
      dir,
      ln,
      kind,
      f,
      len,
      c: Math.floor(Math.random() * 7),
      d: dir * (ln < 0 ? this.bike : this.lanes[ln]),
      v: this.lim(s) * f,
      a: 0,
      lc: 3 + Math.random() * 6,
      jam: 0,
    });
  }
  lim(s) {
    return Math.min(this.C ? 40 : 21, RM.limitOf({ l: this.l, li: 9, i: s / this.l.ds }) / 3.6);
  }
  step(dt, x, z, me, n, ms, all) {
    const l = this.l,
      mid = me.mid ?? 1.5;
    let bi = this.bi ?? 0;
    if (this.bi == null) {
      let b = 1e12;
      for (let i = 0; i < l.n; i += 12) {
        const q = (l.x[i] - x) ** 2 + (l.z[i] - z) ** 2;
        if (q < b) {
          b = q;
          bi = i;
        }
      }
    }
    for (let r = 0; r < 60; r++) {
      const D = i => (l.x[i] - x) ** 2 + (l.z[i] - z) ** 2,
        a = Math.max(0, bi - 1),
        b = Math.min(l.n - 1, bi + 1);
      if (D(a) < D(bi)) bi = a;
      else if (D(b) < D(bi)) bi = b;
      else break;
    }
    this.bi = bi;
    const S = bi * l.ds,
      sh = Math.sin(l.h[bi]),
      ch = Math.cos(l.h[bi]),
      dx = me.x + Math.sin(me.h) * mid - l.x[bi],
      dz = me.z + Math.cos(me.h) * mid - l.z[bi],
      md = -dx * ch + dz * sh,
      on = Math.abs(md) < l.hw + 1.5 && Math.abs(l.y[bi] - me.y) < 2.4,
      ms0 = S + dx * sh + dz * ch,
      mv = me.v * Math.cos(me.h - l.h[bi]);
    if (this.list.length < n) {
      const far = this.list.length > n * 0.65 ? 470 + Math.random() * 200 : 70 + Math.random() * 600;
      this.spawn(S + (Math.random() < 0.5 ? -far : far));
    }
    for (const v of this.list) {
      let gap = 220,
        ov = v.v;
      const see = (s, d, vs, len, w) => {
        if (Math.abs(d - v.d) > w) return;
        const g = (s - v.s) * v.dir - len / 2 - v.len / 2;
        if ((s - v.s) * v.dir > 0 && g < gap) {
          gap = Math.max(0.1, g);
          ov = vs;
        }
      };
      for (const o of this.list) if (o !== v && o.dir === v.dir) see(o.s, o.d, o.v, o.len, v.ln < 0 || o.ln < 0 ? 1.1 : 1.6);
      if (on) see(ms0, md, mv * v.dir, me.len ?? 5.2, (v.ln < 0 ? 1.4 : 2) - (me.nar || 0));
      for (const q of l.lt || [])
        if (q.dir === v.dir) {
          const g = (q.s - v.s) * v.dir - v.len / 2,
            st = RM.M.sig(q.g, q.ph, ms);
          if (g > 0 && g < 95 && st !== 'g' && g > (st === 'y' ? (v.v * v.v) / 5 : 0) && g < gap) {
            gap = g + 2;
            ov = 0;
          }
        }
      const i = clamp(v.s / l.ds, 0, l.n - 1.001),
        k = Math.floor(i),
        t = i - k,
        j = clamp(k + v.dir * Math.round(22 / l.ds), 0, l.n - 1),
        cv = j === k ? 0 : Math.abs(wrapA(l.h[j] - l.h[k])) / (Math.abs(j - k) * l.ds),
        v0 = Math.max(2, Math.min(this.lim(v.s + v.dir * 20) * v.f, Math.sqrt(2.4 / Math.max(0.0015, cv)))),
        ss = 3 + Math.max(0, v.v * 1.15 + (v.v * (v.v - ov)) / 4);
      v.a = clamp(1.6 * (1 - (v.v / v0) ** 4 - (ss / Math.max(0.5, gap)) ** 2), -7, 1.6);
      v.v = Math.max(0, v.v + v.a * dt);
      v.s += v.v * v.dir * dt;
      v.lc -= dt;
      v.jam = v.v < 0.2 ? v.jam + dt : 0;
      if (v.ln >= 0 && v.lc <= 0 && this.lanes.length > 1 && v.v > 4) {
        const free = (ln, a, z) => {
          const d = v.dir * this.lanes[ln];
          return (
            !this.list.some(o => o !== v && Math.abs(o.d - d) < 2 && (o.s - v.s) * v.dir > -a && (o.s - v.s) * v.dir < z) &&
            !(on && Math.abs(md - d) < 2.4 && (ms0 - v.s) * v.dir > -a - 6 && (ms0 - v.s) * v.dir < z)
          );
        };
        v.lc = 1.2;
        if (gap < 20 + v.v * 1.6 && ov < v0 * 0.86 && v.ln > 0 && v.kind !== 'truck' && free(v.ln - 1, 14 + v.v * 0.9, 26)) {
          v.ln--;
          v.lc = 6;
        } else if (v.ln < this.lanes.length - 1 && gap > 60 && Math.random() < 0.4 && free(v.ln + 1, 12, 34 + v.v)) {
          v.ln++;
          v.lc = 6;
        }
      }
      const td = v.dir * (v.ln < 0 ? this.bike : this.lanes[v.ln]);
      v.d += clamp(td - v.d, -dt * 1.25, dt * 1.25);
      const h = l.h[k];
      v.x = l.x[k] + (l.x[k + 1] - l.x[k]) * t - Math.cos(h) * v.d;
      v.z = l.z[k] + (l.z[k + 1] - l.z[k]) * t + Math.sin(h) * v.d;
      v.y = l.y[k] + (l.y[k + 1] - l.y[k]) * t;
      v.g = ((l.y[k + 1] - l.y[k]) / l.ds) * v.dir;
      v.h =
        h + (v.dir < 0 ? Math.PI : 0) - clamp((td - v.d) * v.dir, -1, 1) * Math.min(0.06, 1.2 / Math.max(6, v.v)) * v.dir * v.dir;
      if (v.s < 4 || v.s > l.len - 4) {
        const e = v.s < 4 ? 0 : l.n - 1,
          nd = l.nd.find(q => Math.abs(q[0] - e) * l.ds < 9),
          hv = h + (v.dir < 0 ? Math.PI : 0);
        let ok = false;
        if (nd)
          for (const [li, i2] of RM.nodes[nd[1]].ref) {
            const m = RM.lines[li],
              F = all.get(li);
            if (m === l || !F) continue;
            for (const dr of m.ow ? [1] : [1, -1])
              if (!ok && Math.cos(m.h[i2] + (dr < 0 ? Math.PI : 0) - hv) > 0.85 && (dr > 0 ? i2 < m.n - 12 : i2 > 12)) {
                const ln = v.ln < 0 ? (F.C ? null : -1) : Math.min(v.ln, F.lanes.length - 1);
                if (ln == null) continue;
                F.list.push({
                  ...v,
                  id: ++F.id,
                  s: clamp(i2 * m.ds + dr * 5, 5, m.len - 5),
                  dir: dr,
                  ln,
                  d: dr * (ln < 0 ? F.bike : F.lanes[ln]),
                });
                ok = true;
              }
          }
        v.dead = true;
      }
      if (Math.abs(v.s - S) > 740 || (v.jam > 70 && Math.abs(v.s - S) > 90)) v.dead = true;
    }
    this.list = this.list.filter(v => !v.dead);
  }
}
let coachTex = null;
function coachMesh(c) {
  const g = new THREE.Group(),
    k = c % 3;
  coachTex ||= [];
  const m = (coachTex[k] ||= new THREE.MeshPhongMaterial({
      map: k ? busTexture([2, 5][k - 1], false) : sleeperTexture(9, false),
      shininess: 60,
    })),
    a = (coachTex.g ||= [sleeperGeometry(), busGeometry()])[k ? 1 : 0],
    b = new THREE.Mesh(a, m);
  b.castShadow = true;
  b.position.z = -3.1;
  const st = new THREE.Mesh(new THREE.BoxGeometry(2, 0.14, 0.08), LAMP.tail.on);
  st.position.set(0, 1, -6);
  st.visible = false;
  g.add(b, st);
  g.stop = st;
  return g;
}
// Tên vùng trên bản đồ: x, z, chữ, chỉ hiện khi thu nhỏ hơn mức này
Cruise.TOWNS = () => {
  const at = (s, d) =>
      RM.within(RM.c10, () => {
        const p = road(s, d);
        return [p.x, p.z];
      }),
    p = RM.lines[0],
    i = Math.floor(p.n * 0.44),
    q = RM.lines[1],
    j = Math.floor(q.n * 0.3);
  return [
    [p.x[i] + 900, p.z[i] - 300, 'THỐT NỐT'],
    [q.x[j], q.z[j], 'TRUNG AN'],
    [...at(4100, 900), 'THUẬN HƯNG', 0.1],
    [...at(9000, 1000), 'THỚI LONG', 0.1],
    [...at(15700, -900), 'Ô MÔN'],
    [...at(20500, 900), 'PHƯỚC THỚI', 0.1],
    [...at(26500, -500), 'TRÀ NÓC'],
    [...at(31500, 1100), 'BÌNH THỦY'],
    [CT.pts.round[0][0] + 700, CT.pts.round[0][1] - 1500, 'NINH KIỀU'],
    [...CT.pts.airport[0], 'SÂN BAY', 0.12],
    ...Cruise.CITIES(),
  ];
};
Cruise.CITIES = () => {
  const I = RM.M.ID,
    p = (k, s, n, a) => {
      const l = RM.lines[I[k]],
        i = clamp(Math.round(s / l.ds), 0, l.n - 1);
      return [l.x[i], l.z[i], n, a];
    };
  return [
    p(3, 200, 'BÌNH MINH'),
    p(3, 10000, 'SONG PHÚ', 0.08),
    p(19, 2700, 'VĨNH LONG'),
    p(6, 7600, 'AN HỮU', 0.1),
    p(6, 24000, 'CÁI BÈ'),
    p(6, 38200, 'CAI LẬY'),
    p(6, 63300, 'TRUNG LƯƠNG'),
    p(6, 70600, 'TÂN HIỆP', 0.1),
    p(11, 2700, 'TÂN AN'),
    p(8, 12300, 'BẾN LỨC'),
    p(8, 22600, 'BÌNH CHÁNH', 0.1),
    p(34, 1700, 'BẾN XE MIỀN TÂY', 0.12),
    p(56, 300, 'TP. HỒ CHÍ MINH'),
    p(50, 5200, 'THỦ ĐỨC', 0.1),
    p(51, 3000, 'AN SƯƠNG', 0.1),
  ];
};
Cruise.ROADS = () => {
  const I = RM.M.ID,
    p = (l, s, n, a) => {
      const i = clamp(Math.round(s / l.ds), 0, l.n - 1);
      return [l.x[i], l.z[i], n, a];
    },
    m = RM.M.mid,
    O = [];
  for (const s of [9000, 40000, 57000, 90000, 105000]) O.push(p(m, s, 'CAO TỐC', 0.004));
  for (const [k, S] of [
    [3, [6000, 16000]],
    [6, [14000, 28000, 48000, 57000, 68000, 76000]],
    [8, [6000, 17000]],
    [9, [6000, 13000]],
    [51, [11000]],
  ])
    for (const s of S) O.push(p(RM.lines[I[k]], s, 'QL1', 0.006));
  O.push(
    p(RM.lines[I[1]], 5450, 'Cầu Cần Thơ', 0.02),
    p(RM.lines[I[6]], 2700, 'Cầu Mỹ Thuận', 0.02),
    p(m, 24000, 'Mỹ Thuận 2', 0.05),
  );
  return O;
};
// Chỗ bắt đầu: tính sau khi đã dựng mạng đường
Cruise.SPOTS = [
  ['Trung tâm Thốt Nốt', () => ({ ...NET.px(1075, 788), dir: -1 })],
  ['Chợ Trung An', () => RM.within(RM.c9, () => ({ ...road(RT.K.LC - 60), dir: 1 }))],
  ['Quốc lộ 91, cầu Cần Thơ Bé', () => RM.within(RM.c10, () => road(200, 5.4))],
  ['Ô Môn', () => RM.within(RM.c10, () => road(14900, 5.4))],
  ['Khu công nghiệp Trà Nóc', () => RM.within(RM.c10, () => road(26000, 5.4))],
  ['Sân bay Cần Thơ', () => Cruise.on('Âu Cơ', 0.86, 1)],
  ['Nhà cổ Bình Thủy', () => Cruise.on('Bùi Hữu Nghĩa', 0.2, 1)],
  ['Bến Ninh Kiều', () => Cruise.on('Hai Bà Trưng', 0.12, 1)],
  ['Bến phà Thốt Nốt', () => ({ ...NET.px(1150, 615), dir: -1 })],
  ['Bờ kè Thốt Nốt', () => ({ ...NET.px(1130, 1150), dir: 1 })],
  ['Đường ven sông Hậu', () => ({ ...NET.px(1590, 884), dir: 1 })],
  ['THPT Trung An', () => RM.within(RM.c9, () => ({ ...road(RT.K.THPT - 40), dir: 1 }))],
  ['Cầu Cần Thơ', () => Cruise.sg(1, 3000, 1)],
  ['Đầu cao tốc, Bình Minh', () => Cruise.sg(1, 10420, 1)],
  ['Cầu Mỹ Thuận', () => Cruise.sg(6, 900, 1)],
  ['Cai Lậy', () => Cruise.sg(6, 37300, 1)],
  ['Trung Lương, Mỹ Tho', () => Cruise.sg(6, 62300, 1)],
  ['Tân An', () => Cruise.sg(11, 1500, 1)],
  ['Bến xe Miền Tây', () => Cruise.sg(34, 2600, -1)],
  ['Chợ Bến Thành', () => Cruise.sg(58, 300, -1)],
  ['Sân bay Tân Sơn Nhất', () => Cruise.sg(43, 900, 1)],
];
Cruise.sg = (k, s, dir) => {
  const l = RM.lines[RM.M.ID[k]],
    i = clamp(Math.round(s / l.ds), 5, l.n - 6),
    h = l.h[i] + (dir < 0 ? Math.PI : 0),
    d = l.hw > 6 ? l.med + (l.hw - l.med) * 0.5 : l.hw * 0.42;
  return { x: l.x[i] - Math.cos(h) * d, z: l.z[i] + Math.sin(h) * d, y: l.y[i], h, sp: 1 };
};
Cruise.FEW = [1, 0.34, 0.1]; // xe trên đường: bình thường, ít, cực ít
Cruise.on = (name, f, dir) => {
  const l = RM.lines.find(l => l.name === name && l.neu),
    i = Math.round((l.n - 1) * f),
    h = l.h[i] + (dir < 0 ? Math.PI : 0),
    d = l.hw > 6 ? l.med + (l.hw - l.med) * 0.5 : l.hw * 0.42;
  return { x: l.x[i] - Math.cos(h) * d, z: l.z[i] + Math.sin(h) * d, h };
};
