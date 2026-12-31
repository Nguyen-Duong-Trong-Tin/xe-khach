// Bộ âm thanh: tiếng máy tổng hợp theo từng nhịp nổ của xy lanh, xe xung quanh phát tiếng 3D đúng vị trí, có hiệu ứng Doppler khi xe lướt qua.
// Không dùng tệp thu âm nào. SND(ctx, out) chạy được cả với OfflineAudioContext để kiểm tra bằng máy.
const SND = (ctx, out, opt = {}) => {
  const SR = 24000,
    C = 343,
    rnd = (() => {
      let s = 20261;
      return () => (s = (s * 16807) % 2147483647) / 2147483647;
    })(),
    cl = (v, a, b) => (v < a ? a : v > b ? b : v),
    T = () => ctx.currentTime;
  const buf = (d, sr = SR) => {
      const b = ctx.createBuffer(1, d.length, sr);
      b.getChannelData(0).set(d);
      return b;
    },
    norm = (d, rms) => {
      let s = 0;
      for (const v of d) s += v * v;
      const k = rms / Math.sqrt(s / d.length || 1);
      for (let i = 0; i < d.length; i++) d[i] *= k;
      return d;
    };
  const gain = (v, to) => {
      const g = ctx.createGain();
      g.gain.value = v;
      if (to) g.connect(to);
      return g;
    },
    filt = (type, f, q, to) => {
      const k = ctx.createBiquadFilter();
      k.type = type;
      k.frequency.value = f;
      k.Q.value = q;
      if (to) k.connect(to);
      return k;
    };
  const loop = (b, to, rate = 1) => {
      const s = ctx.createBufferSource();
      s.buffer = b;
      s.loop = true;
      s.playbackRate.value = rate;
      s.connect(to);
      s.start(0, rnd() * b.duration * 0.9);
      return s;
    },
    set = (p, v, k = 0.05) => p.setTargetAtTime(v, T(), k);

  // ---------- Tổng hợp mẫu ----------
  // Máy nổ: mỗi lần một xy lanh nổ là một xung hơi xả làm rung ống xả (res: tần số, độ tắt, độ lớn) kèm tiếng gõ kim loại (knock). Cộng vòng tròn nên lặp không hở
  function engine({ rpm, cyl, res, knock = 0, kf = [900, 2600], kd = 0.004, vary = 0.08, jit = 0.004, sat = 1.2, air = 0 }) {
    const cyc = 120 / rpm,
      n = Math.max(2, Math.ceil(1.1 / cyc)),
      N = Math.round(SR * cyc * n),
      d = new Float32Array(N),
      L = Math.round(SR * 0.16),
      h = new Float32Array(L);
    for (const [f, dc, a] of res)
      for (let i = 0; i < L; i++) {
        const t = i / SR;
        h[i] += a * Math.exp(-t / dc) * Math.sin(6.2832 * f * t);
      }
    const amp = Array.from({ length: cyl }, () => 1 + (rnd() - 0.5) * 2 * vary),
      off = Array.from({ length: cyl }, () => (rnd() - 0.5) * jit * cyc),
      KL = Math.round(SR * kd * 6);
    for (let c = 0; c < n; c++)
      for (let k = 0; k < cyl; k++) {
        const t0 = Math.round(((c + k / cyl) * cyc + off[k] + (rnd() - 0.5) * jit * cyc * 0.4) * SR) + N,
          a = amp[k] * (1 + (rnd() - 0.5) * vary);
        for (let i = 0; i < L; i++) d[(t0 + i) % N] += a * h[i];
        if (knock) {
          const P = Array.from({ length: 4 }, () => [kf[0] + (kf[1] - kf[0]) * rnd(), rnd() * 6.28, 0.5 + rnd()]);
          for (let i = 0; i < KL; i++) {
            const t = i / SR,
              e = Math.exp(-t / kd);
            let v = 0;
            for (const [f, p, g] of P) v += g * Math.sin(6.2832 * f * t + p);
            d[(t0 + i) % N] += a * knock * e * v;
          }
        }
      }
    if (air) {
      let y = 0;
      for (let r = 0; r < 2; r++)
        for (let i = 0; i < N; i++) {
          y += 0.28 * (rnd() * 2 - 1 - y);
          if (r) d[i] += y * air;
        }
    }
    norm(d, 0.35);
    for (let i = 0; i < N; i++) d[i] = Math.tanh(d[i] * sat * 2);
    return buf(norm(d, 0.2));
  }
  // Tiếng ồn dải rộng qua hai bộ lọc một cực, chạy hai vòng để đầu cuối khớp nhau
  function noise(sec, lo, hi, mod, sr = SR) {
    const N = Math.round(sr * sec),
      w = Float32Array.from({ length: N }, () => rnd() * 2 - 1),
      d = new Float32Array(N),
      a = 1 - Math.exp((-6.2832 * hi) / sr),
      b = 1 - Math.exp((-6.2832 * lo) / sr);
    let y = 0,
      y2 = 0,
      z = 0;
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < N; i++) {
        y += a * (w[i] - y);
        y2 += a * (y - y2);
        z += b * (y2 - z);
        d[i] = y2 - z;
      }
    if (mod) for (let i = 0; i < N; i++) d[i] *= mod(i / N);
    return norm(d, 0.2);
  }
  // Còi: hai hay ba nốt giàu họa âm, sáng quanh fc như còi thật; tần số chẵn nên vòng nửa giây lặp kín
  function horn(notes, fc, bw, low) {
    const N = SR / 2,
      d = new Float32Array(N);
    for (const f0 of notes) {
      const f = Math.round(f0 / 2) * 2;
      for (let k = 1; k * f < SR * 0.46; k++) {
        const a = 1 / (1 + ((k * f - fc) / bw) ** 2) + low / k,
          p = rnd() * 6.28;
        for (let i = 0; i < N; i++) d[i] += a * Math.sin((6.2832 * k * f * i) / SR + p);
      }
    }
    norm(d, 0.3);
    for (let i = 0; i < N; i++) d[i] = Math.tanh(d[i] * 1.6);
    return buf(norm(d, 0.2));
  }
  const lazy = f => {
      let v;
      return () => (v ||= f());
    },
    big = [
      [56, 0.05, 1],
      [90, 0.036, 0.85],
      [160, 0.021, 0.6],
      [305, 0.012, 0.4],
      [560, 0.007, 0.22],
    ],
    small = [
      [85, 0.032, 1],
      [150, 0.02, 0.7],
      [290, 0.012, 0.42],
      [540, 0.006, 0.22],
    ];
  const B = {
    coach: lazy(() =>
      [600, 960, 1440, 2000].map((rpm, i) => [
        rpm,
        engine({ rpm, cyl: 6, res: big, knock: [0.42, 0.34, 0.26, 0.2][i], vary: 0.13 - i * 0.02, sat: 1.35, air: 0.05 }),
      ]),
    ),
    sedan: lazy(() =>
      [640, 1280, 2250, 3840].map((rpm, i) => [
        rpm,
        engine({
          rpm,
          cyl: 6,
          res: [
            [96, 0.035, 1],
            [172, 0.02, 0.62],
            [318, 0.011, 0.34],
            [610, 0.005, 0.13],
          ],
          knock: 0.025,
          vary: 0.045,
          sat: 0.9,
          air: 0.04,
        }),
      ]),
    ),
    car: lazy(() => engine({ rpm: 2200, cyl: 4, res: small, knock: 0.05, vary: 0.07, sat: 1, air: 0.1 })),
    van: lazy(() => engine({ rpm: 1900, cyl: 4, res: small, knock: 0.3, vary: 0.12, sat: 1.2, air: 0.08 })),
    truck: lazy(() => engine({ rpm: 1500, cyl: 6, res: big, knock: 0.32, vary: 0.16, sat: 1.5, air: 0.1 })),
    bike: lazy(() =>
      engine({
        rpm: 5200,
        cyl: 1,
        res: [
          [165, 0.013, 1],
          [335, 0.008, 0.8],
          [760, 0.004, 0.5],
          [1450, 0.0026, 0.32],
        ],
        knock: 0.1,
        kf: [1800, 4200],
        kd: 0.002,
        vary: 0.1,
        sat: 1.3,
        air: 0.12,
      }),
    ),
    moto: lazy(() =>
      [1500, 2900, 5200, 8800].map((rpm, i) => [
        rpm,
        engine({
          rpm,
          cyl: 1,
          res: [
            [118, 0.024, 1],
            [236, 0.014, 0.8],
            [470, 0.007, 0.5],
            [980, 0.0036, 0.3],
            [1750, 0.002, 0.16],
          ],
          knock: [0.12, 0.1, 0.08, 0.07][i],
          kf: [1700, 4600],
          kd: 0.002,
          vary: 0.11 - i * 0.02,
          jit: 0.006,
          sat: 1.35,
          air: 0.07,
        }),
      ]),
    ),
    boat: lazy(() =>
      engine({
        rpm: 1250,
        cyl: 1,
        res: [
          [74, 0.05, 1],
          [138, 0.03, 0.8],
          [410, 0.012, 0.55],
          [880, 0.006, 0.4],
        ],
        knock: 0.3,
        vary: 0.14,
        jit: 0.01,
        sat: 1.6,
      }),
    ),
    tyre: lazy(() => buf(noise(3.1, 260, 1500, u => 1 + 0.18 * Math.sin(u * 6.2832 * 7) + 0.1 * Math.sin(u * 6.2832 * 23)))),
    low: lazy(() => buf(noise(3.7, 35, 190))),
    wind: lazy(() => buf(noise(5.3, 120, 620, u => 1 + 0.3 * Math.sin(u * 6.2832 * 2) + 0.2 * Math.sin(u * 6.2832 * 5 + 1)))),
    hiss: lazy(() => buf(noise(2.3, 2200, 9000))),
    gravel: lazy(() => {
      const d = noise(2.7, 300, 3200);
      for (let i = 0; i < d.length; i++) d[i] *= 0.35;
      for (let k = 0; k < 420; k++) {
        const p = Math.floor(rnd() * d.length),
          a = 0.3 + rnd() * 0.9,
          f = 700 + rnd() * 2200;
        for (let i = 0; i < 260; i++) d[(p + i) % d.length] += a * Math.exp(-i / 60) * Math.sin((i * 6.2832 * f) / SR);
      }
      return buf(norm(d, 0.2));
    }),
    rain: lazy(() => {
      const d = noise(3.3, 1100, 7000);
      for (let i = 0; i < d.length; i++) d[i] *= 0.55;
      for (let k = 0; k < 900; k++) {
        const p = Math.floor(rnd() * d.length),
          a = rnd() ** 3 * 1.4,
          f = 500 + rnd() * 1700;
        for (let i = 0; i < 200; i++) d[(p + i) % d.length] += a * Math.exp(-i / 45) * Math.sin((i * 6.2832 * f) / SR);
      }
      return buf(norm(d, 0.2));
    }),
    night: lazy(() => {
      const N = SR * 4,
        d = new Float32Array(N);
      for (const [f, r, a, q] of [
        [4350, 15, 1, 1],
        [4720, 17.5, 0.6, 0.5],
        [3900, 12, 0.45, 2],
      ])
        for (let i = 0; i < N; i++) {
          const t = i / SR,
            u = (t * r) % 1,
            g = Math.max(0, Math.sin((6.2832 * t * q) / 2)) ** 0.5;
          d[i] += a * g * (u < 0.5 ? Math.sin(u * 6.2832) : 0) * Math.sin(6.2832 * f * t);
        }
      return buf(norm(d, 0.2));
    }),
    town: lazy(() => buf(noise(6.1, 90, 420, u => 1 + 0.35 * Math.sin(u * 6.2832 * 3) + 0.25 * Math.sin(u * 6.2832 * 7 + 2)))),
    hSedan: lazy(() => horn([416, 524], 2300, 900, 0.5)),
    hCoach: lazy(() => horn([234, 294, 352], 1250, 650, 0.9)),
    hCar: lazy(() => horn([420, 500], 2700, 900, 0.4)),
    hVan: lazy(() => horn([370, 440], 2400, 900, 0.5)),
    hTruck: lazy(() => horn([186, 234, 278], 1000, 600, 1)),
    hBike: lazy(() => horn([452], 3100, 1000, 0.25)),
  };

  // ---------- Đường tiếng ----------
  // ext: mọi thứ ngoài xe, qua lớp kính khi ngồi trong cabin; own: tiếng xe mình; ui: tiếng báo
  const extF = filt('lowpass', 18000, 0.5, out),
    ext = gain(1, extF),
    own = gain(1, out);
  const st = (g, to = own) => ({ g: gain(0, to), ...g }),
    W = {}; // các vòng nền của xe mình
  const bed = (key, b, to = own, rate) => {
    const g = gain(0, to);
    return (W[key] = { g, s: loop(b(), g, rate) });
  };
  let ego = null,
    egoType = null;
  const egoF = filt('lowpass', 900, 0.6, own),
    turboG = gain(0, own),
    turbo = ctx.createOscillator();
  turbo.type = 'sine';
  turbo.frequency.value = 2400;
  turbo.connect(turboG);
  turbo.start();
  // Các mẫu cùng xuất phát, cùng nhịp nổ nên trộn vào nhau không bị triệt tiếng
  function setEgo(type, r0) {
    if (egoType === type) return;
    ego?.forEach(l => {
      l.s.stop(T() + 0.3);
      set(l.g.gain, 0, 0.08);
    });
    egoType = type;
    const at = T() + 0.02;
    ego = type
      ? B[type]().map(([rpm, b]) => {
          const g = gain(0, egoF),
            s = ctx.createBufferSource();
          s.buffer = b;
          s.loop = true;
          s.playbackRate.value = r0 / rpm;
          s.connect(g);
          s.start(at);
          return { rpm, g, s };
        })
      : null;
    W.horn?.s.stop(T() + 0.2);
    if (type) bed('horn', type === 'coach' ? B.hCoach : type === 'moto' ? B.hBike : B.hSedan);
  }
  bed('low', B.low);
  bed('tyre', B.tyre);
  bed('wind', B.wind);
  bed('rain', B.rain);
  bed('gravel', B.gravel);
  bed('wet', B.hiss);
  bed('town', B.town, ext);
  bed('night', B.night, ext);
  W.ret = { g: gain(0, own) };
  W.ret.k = filt('bandpass', 240, 4, W.ret.g);
  loop(B.low(), W.ret.k);
  {
    const k = filt('bandpass', 480, 9, W.ret.g);
    loop(B.tyre(), k);
    W.ret.k2 = k;
  }

  // ---------- Nguồn 3D ----------
  const L = ctx.listener,
    place = (n, x, y, z, k = 0.02) => {
      if (n.positionX) {
        set(n.positionX, x, k);
        set(n.positionY, y, k);
        set(n.positionZ, z, k);
      } else n.setPosition(x, y, z);
    },
    jump = (n, x, y, z) => {
      if (n.positionX) {
        n.positionX.value = x;
        n.positionY.value = y;
        n.positionZ.value = z;
      } else n.setPosition(x, y, z);
    };
  const aim = (f, u) => {
    if (L.forwardX) {
      set(L.forwardX, f.x, 0.03);
      set(L.forwardY, f.y, 0.03);
      set(L.forwardZ, f.z, 0.03);
      set(L.upX, u.x, 0.03);
      set(L.upY, u.y, 0.03);
      set(L.upZ, u.z, 0.03);
    } else L.setOrientation(f.x, f.y, f.z, u.x, u.y, u.z);
  };
  const panner = (ref, roll = 1.1, to = ext) => {
    const p = ctx.createPanner();
    p.panningModel = opt.flat ? 'equalpower' : 'HRTF';
    p.distanceModel = 'inverse';
    p.refDistance = ref;
    p.rolloffFactor = roll;
    p.maxDistance = 600;
    p.connect(to);
    return p;
  };
  // eng, tyre: độ lớn; gears: tốc độ (m/s) sang số; idle, top: vòng tua; ref: vòng tua của mẫu; size: xe to đẩy gió mạnh
  const KIND = {
    car: {
      b: B.car,
      h: B.hCar,
      eng: 0.3,
      tyre: 0.62,
      ref: 2200,
      idle: 800,
      top: 2900,
      gears: [0, 5, 10, 15, 21, 40],
      near: 4,
      size: 0.5,
    },
    van: {
      b: B.van,
      h: B.hVan,
      eng: 0.5,
      tyre: 0.66,
      ref: 1900,
      idle: 750,
      top: 2600,
      gears: [0, 5, 9, 14, 20, 40],
      near: 4.5,
      size: 0.8,
    },
    truck: {
      b: B.truck,
      h: B.hTruck,
      eng: 0.95,
      tyre: 0.85,
      ref: 1500,
      idle: 600,
      top: 2000,
      gears: [0, 3, 6, 9.5, 14, 19, 40],
      near: 6,
      size: 1.5,
    },
    bus: {
      b: B.truck,
      h: B.hCoach,
      eng: 0.8,
      tyre: 0.8,
      ref: 1500,
      idle: 600,
      top: 2000,
      gears: [0, 3, 6, 9.5, 14, 19, 40],
      near: 6,
      size: 1.5,
    },
    bike: {
      b: B.bike,
      h: B.hBike,
      eng: 1.05,
      tyre: 0.14,
      ref: 5200,
      idle: 1500,
      top: 6400,
      gears: [0, 4.5, 8, 12, 40],
      near: 3.4,
      size: 0.12,
    },
  };
  const MAX = opt.voices || 10,
    V = new Map(),
    mem = new Map();
  let honkAt = 0,
    frameN = 0;
  function voice(kind) {
    const K = KIND[kind],
      pan = panner(K.near),
      lp = filt('lowpass', 9000, 0.4, pan),
      g = gain(0, lp),
      e = gain(0, g),
      t = gain(0, g),
      w = gain(0, g),
      hg = gain(0, g);
    return {
      K,
      kind,
      pan,
      lp,
      g,
      e,
      t,
      w,
      hg,
      se: loop(K.b(), e),
      st: loop(B.tyre(), t),
      sw: loop(B.hiss(), w),
      sh: null,
      rpm: K.idle,
      thr: 0,
      born: T(),
    };
  }
  function free(v) {
    set(v.g.gain, 0, 0.05);
    const t = T() + 0.35;
    for (const s of [v.se, v.st, v.sw, v.sh]) s?.stop(t);
    v.se.onended = () => {
      try {
        v.pan.disconnect();
      } catch {}
    };
  }
  function rpmOf(K, v, thr) {
    let g = 0;
    while (g < K.gears.length - 2 && v > K.gears[g + 1] * (0.92 + thr * 0.1)) g++;
    const lo = K.gears[g],
      hi = K.gears[g + 1],
      base = g ? K.idle + (K.top - K.idle) * 0.42 : K.idle;
    return Math.min(
      K.top * 1.08,
      g === K.gears.length - 2 ? K.top * (0.5 + (0.5 * v) / 25) : base + (K.top - base) * cl((v - lo) / (hi - lo), 0, 1),
    );
  }
  // Bóp còi: beats là [bắt đầu, kéo dài] tính bằng giây
  function honk(v, beats) {
    if (!v.sh) v.sh = loop(v.K.h(), v.hg);
    const g = v.hg.gain,
      t = T() + 0.02;
    g.cancelScheduledValues(t);
    for (const [a, d] of beats) {
      g.setTargetAtTime(
        v.kind === 'truck' || v.kind === 'bus' ? 1.5 : v.kind === 'bike' ? 0.8 : 1.1,
        t + a,
        v.kind === 'truck' ? 0.03 : 0.008,
      );
      g.setTargetAtTime(0, t + a + d, 0.02);
    }
  }
  const BEATS = {
    short: [[0, 0.1]],
    twice: [
      [0, 0.09],
      [0.17, 0.12],
    ],
    angry: [
      [0, 0.16],
      [0.25, 0.5],
    ],
    long: [[0, 0.55]],
  };
  // Tiếng ngắn: ồn qua lọc, có thể đặt trong không gian
  function burst({ b = B.low, f = 700, q = 0.7, type = 'lowpass', v = 0.3, d = 0.3, at = 0, a = 0.004, rate = 1, to = own, f1 }) {
    const s = ctx.createBufferSource(),
      k = filt(type, f, q),
      g = ctx.createGain(),
      t = T() + at;
    s.buffer = b();
    s.playbackRate.value = rate;
    s.connect(k).connect(g).connect(to);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.setTargetAtTime(0, t + a, d / 3);
    if (f1) {
      k.frequency.setValueAtTime(f, t);
      k.frequency.exponentialRampToValueAtTime(f1, t + d);
    }
    track(s, to);
    s.start(t, rnd() * Math.max(0.01, s.buffer.duration - d * 2.2));
    s.stop(t + d * 2 + 0.1);
  }
  function tone({ f = 440, f1, type = 'sine', v = 0.1, d = 0.2, at = 0, a = 0.005, to = own }) {
    const o = ctx.createOscillator(),
      g = ctx.createGain(),
      t = T() + at;
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.setTargetAtTime(0, t + a, d / 3.2);
    o.connect(g).connect(to);
    track(o, to);
    o.start(t);
    o.stop(t + d * 1.7 + 0.05);
  }
  function spatial(x, y, z, ref, roll) {
    const p = panner(ref, roll);
    jump(p, x, y, z);
    p.left = 0;
    return p;
  }
  const track = (src, to) => {
    if (to.left == null) return;
    to.left++;
    src.onended = () => {
      if (!--to.left)
        try {
          to.disconnect();
        } catch {}
    };
  }; // tiếng cuối cùng tắt thì gỡ bộ định vị

  // ---------- Mỗi khung hình ----------
  // s: { on, inside, eye, fwd, up (mắt nhìn), vx, vz, ego: {...}, list: [{id, kind, x, y, z, h, v, a}], rain, night, town, wild, boat }
  let brakeWas = false,
    boat = null,
    birdAt = 0,
    revAt = 0,
    stillFor = 0;
  const zero = { rpm: 700, thr: 0, v: 0 };
  function frame(s, dt) {
    const E = s.ego || zero,
      on = s.on ? 1 : 0,
      v = Math.abs(E.v),
      inn = s.inside ? 1 : 0,
      coach = E.type === 'coach',
      moto = E.type === 'moto',
      wet = cl((s.rain || 0) * 1.6, 0, 1);
    frameN++;
    aim(s.fwd, s.up);
    setEgo(on ? E.type : null, Math.max(420, E.rpm));
    set(ext.gain, on * (inn ? (coach ? 0.8 : 0.72) : 1), 0.08);
    set(extF.frequency, inn ? (coach ? 3200 : 2400) : 18000, 0.08);
    // máy xe mình: trộn hai mẫu gần vòng tua hiện tại, đạp ga thì tiếng mở và sáng hơn
    if (ego) {
      const r = Math.max(420, E.rpm),
        eng = E.eng === false ? 0 : 1,
        lv = moto
          ? (0.095 + E.thr * 0.2 + cl((r - 3000) / 60000, 0, 0.1)) * (E.helmet ? 0.72 : 1)
          : coach
            ? (0.2 + E.thr * 0.3) * (inn ? 0.62 : 1)
            : (0.05 + E.thr * 0.15 + cl((r - 1500) / 9000, 0, 0.1)) * (inn ? 0.5 : 1);
      ego.forEach((l, i) => {
        const a = ego[i - 1]?.rpm,
          c = ego[i + 1]?.rpm;
        let w =
          r < l.rpm
            ? a
              ? cl(1 - Math.log(l.rpm / r) / Math.log(l.rpm / a), 0, 1)
              : 1
            : c
              ? cl(1 - Math.log(r / l.rpm) / Math.log(c / l.rpm), 0, 1)
              : 1;
        set(l.g.gain, w * lv * eng, 0.05);
        set(l.s.playbackRate, r / l.rpm, 0.04);
      });
      set(
        egoF.frequency,
        moto
          ? (E.helmet ? 700 : 1100) + r * 0.28 + E.thr * 2200
          : coach
            ? (inn ? 520 : 1100) + r * 0.35 + E.thr * (inn ? 500 : 1500)
            : (inn ? 260 : 700) + r * 0.22 + E.thr * (inn ? 420 : 1700),
        0.07,
      );
      set(turboG.gain, coach ? eng * E.thr * cl((r - 900) / 1400, 0, 1) * 0.011 : 0, 0.25);
      set(turbo.frequency, 1500 + r * 1.9 + E.thr * 700, 0.3);
    }
    // gió, lốp, mưa của xe mình
    const k = v / 16.7;
    set(W.low.g.gain, on * Math.min(0.36, k * 0.17) * (coach ? 1 : 0.8) * (inn ? 1 : 0.7), 0.12);
    set(W.low.s.playbackRate, 0.8 + k * 0.25, 0.2);
    set(W.tyre.g.gain, on * Math.min(0.3, k ** 1.4 * (coach ? 0.09 : moto ? 0.028 : 0.06)) * (inn ? 0.45 : 1), 0.12);
    set(W.tyre.s.playbackRate, 0.7 + k * 0.28, 0.2);
    set(
      W.wind.g.gain,
      on * Math.min(0.45, k * k * (coach ? 0.1 : moto ? (E.helmet ? 0.13 : 0.06) : 0.058)) * (inn ? 0.6 : 1.2),
      0.2,
    );
    set(W.wind.s.playbackRate, 0.75 + k * 0.3, 0.3);
    set(W.rain.g.gain, on * (s.rain || 0) * (inn ? 0.2 : 0.13), 0.4);
    set(W.wet.g.gain, on * wet * Math.min(0.16, k * 0.085) * (inn ? 0.4 : 1), 0.2);
    set(W.gravel.g.gain, on * (E.rough || 0) * Math.min(0.5, 0.05 + v * 0.035), 0.08);
    set(W.gravel.s.playbackRate, cl(0.45 + v * 0.05, 0.45, 1.5), 0.1);
    set(W.ret.g.gain, on * (E.ret && v > 2.5 ? 0.9 : 0), 0.12);
    set(W.ret.k2.frequency, 260 + v * 22, 0.15);
    set(W.town.g.gain, on * (s.town || 0) * (s.night ? 0.035 : 0.06), 0.8);
    set(W.night.g.gain, on * (s.wild || 0) * cl((s.night || 0) * 1.4 - 0.35, 0, 1) * (1 - wet) * 0.05, 0.8);
    if (W.horn) {
      const h = on && E.horn;
      if (h !== W.horn.on) {
        W.horn.on = h;
        set(W.horn.g.gain, h ? (coach ? 0.5 : 0.34) * (inn ? 0.75 : 1) : 0, h ? (coach ? 0.03 : 0.008) : 0.025);
      }
    }
    // xe hơi, xe khách nhả phanh gió lúc dừng; lùi thì có chuông báo
    if (coach && on) {
      if (brakeWas && !E.brake && v < 2.5) air(0.22);
      if (E.rev && T() > revAt) {
        revAt = T() + 0.75;
        tone({ f: 1180, type: 'triangle', v: inn ? 0.035 : 0.07, d: 0.34, a: 0.01 });
      }
    }
    brakeWas = !!E.brake;
    around(s, dt, on, wet);
    scene(s, dt, on, wet);
  }
  function around(s, dt, on, wet) {
    const e = s.eye,
      near = [];
    if (on)
      for (const o of s.list) {
        const dx = o.x - e.x,
          dy = (o.y || 0) + 0.7 - e.y,
          dz = o.z - e.z,
          d = Math.hypot(dx, dy, dz);
        if (d < 170) near.push([d - (V.has(o.id) ? 9 : 0) - (o.kind === 'truck' || o.kind === 'bus' ? 12 : 0), o, dx, dy, dz, d]);
      }
    near.sort((a, b) => a[0] - b[0]);
    near.length = Math.min(near.length, MAX);
    const keep = new Set(near.map(q => q[1].id));
    for (const [id, v] of V)
      if (!keep.has(id)) {
        free(v);
        V.delete(id);
        mem.delete(id);
      }
    for (const [, o, dx, dy, dz, d] of near) {
      let v = V.get(o.id);
      const K = KIND[o.kind] || KIND.car;
      if (!v) {
        V.set(o.id, (v = voice(KIND[o.kind] ? o.kind : 'car')));
        jump(v.pan, dx, dy, dz);
      }
      const sh = Math.sin(o.h),
        ch = Math.cos(o.h),
        vx = sh * o.v,
        vz = ch * o.v,
        r = Math.max(0.5, d),
        ux = dx / r,
        uz = dz / r;
      // Doppler: u chỉ từ tai tới xe. Xe lại gần thì cao tiếng, đi xa thì trầm xuống
      const ear = s.vx * ux + s.vz * uz,
        src = vx * ux + vz * uz,
        dop = cl((C + ear) / (C + src), 0.7, 1.45),
        acc = o.a || 0;
      v.thr += (cl(0.18 + acc * 0.55, 0, 1) - v.thr) * Math.min(1, dt * 4);
      v.rpm += (rpmOf(K, Math.abs(o.v), v.thr) - v.rpm) * Math.min(1, dt * (acc > 0.1 ? 5 : 3));
      const q = Math.abs(o.v) / 16.7,
        a = -(sh * ux + ch * uz); // a = 1: xe đang hướng mặt về phía mình
      place(v.pan, dx, dy, dz);
      set(v.g.gain, 1.25, 0.12);
      set(v.e.gain, K.eng * (0.42 + v.thr * 0.75) * (1 - 0.28 * a), 0.06);
      set(v.se.playbackRate, cl(v.rpm / K.ref, 0.3, 1.7) * dop, 0.035);
      set(v.t.gain, K.tyre * Math.min(1.8, q ** 1.6) * (1 + 0.22 * a), 0.06);
      set(v.st.playbackRate, (0.72 + q * 0.3) * dop, 0.035);
      set(v.w.gain, wet * K.tyre * Math.min(1, q) * 0.6, 0.1);
      set(v.sw.playbackRate, 0.9 * dop, 0.05);
      if (v.sh) set(v.sh.playbackRate, dop, 0.035);
      set(v.lp.frequency, cl((15000 / (1 + d / 38)) * (1 + 0.2 * a), 900, 16000), 0.06);
      // lướt sát qua nhau: một luồng gió tạt, xe tải thì nặng và trầm
      const m = mem.get(o.id) || { d, near: 99 },
        rel = Math.hypot(vx - s.vx, vz - s.vz);
      if (m.d - d < 0 && m.app && d < 11 && rel > 9 && K.size > 0.3) {
        const p = spatial(dx, dy, dz, 4, 1),
          g = Math.min(1.1, ((rel / 28) ** 2 * K.size * 4.5) / Math.max(3, d));
        burst({ b: B.wind, f: 950 / K.size ** 0.5, v: g, d: 0.34 + K.size * 0.16, a: 0.07, rate: 0.9 + rel / 60, to: p });
        burst({ b: B.low, f: 260, v: g * 0.8, d: 0.3 + K.size * 0.2, a: 0.05, to: p });
      }
      m.app = m.d - d > 0;
      m.d = d;
      // còi xe khác: đứng chờ sau lưng mình lâu, hoặc sắp vượt lên từ phía sau
      const fx = Math.sin(s.ego?.h ?? 0),
        fz = Math.cos(s.ego?.h ?? 0),
        mx = o.x - (s.ego?.x ?? e.x),
        mz = o.z - (s.ego?.z ?? e.z),
        back = -(mx * fx + mz * fz),
        same = sh * fx + ch * fz,
        sideD = Math.abs(mx * fz - mz * fx),
        mv = Math.hypot(s.vx, s.vz);
      if (!s.calm && same > 0.7 && back > 2 && back < 22 && sideD < 2.4 && mv < 1.2 && Math.abs(o.v) < 1.5)
        m.wait = (m.wait || 0) + dt;
      else m.wait = 0;
      const now = T();
      if (now > honkAt) {
        if (m.wait > 3) {
          honk(v, BEATS[o.kind === 'bike' ? 'twice' : rnd() < 0.5 ? 'angry' : 'twice']);
          m.wait = -5;
          honkAt = now + 3 + rnd() * 4;
        } else if (!m.pass && same > 0.7 && back > 5 && back < 30 && o.v > mv + 2) {
          m.pass = true;
          if (rnd() < (o.kind === 'truck' ? 0.7 : o.kind === 'bike' ? 0.3 : 0.45)) {
            honk(v, BEATS[o.kind === 'truck' ? 'long' : rnd() < 0.6 ? 'twice' : 'short']);
            honkAt = now + 4 + rnd() * 5;
          }
        } else if (o.a < -2.2 && Math.abs(o.v) > 3 && rnd() < dt * 0.5) {
          honk(v, BEATS.short);
          honkAt = now + 5 + rnd() * 6;
        } else if (s.town > 0.3 && d < 90 && rnd() < dt * 0.035 * s.town) {
          honk(v, BEATS[rnd() < 0.6 ? 'short' : 'twice']);
          honkAt = now + 4 + rnd() * 9;
        }
      }
      mem.set(o.id, m);
    }
  }
  // Tiếng cảnh vật: ghe máy trên sông, chim ban ngày
  function scene(s, dt, on, wet) {
    const e = s.eye;
    if (on && s.boat) {
      if (!boat) {
        const pan = panner(9, 1),
          lp = filt('lowpass', 2200, 0.5, pan),
          g = gain(0, lp);
        boat = { pan, g, s: loop(B.boat(), g) };
        jump(pan, s.boat.x - e.x, 0, s.boat.z - e.z);
      }
      place(boat.pan, s.boat.x - e.x, -2, s.boat.z - e.z, 0.4);
      set(boat.g.gain, s.boat.on ? 0.5 : 0, 1.2);
      set(boat.s.playbackRate, 0.92 + 0.08 * Math.sin(T() * 0.21), 0.5);
    } else if (boat) set(boat.g.gain, 0, 1);
    if (on && (s.wild || 0) > 0.4 && !(s.night > 0.3) && wet < 0.2 && T() > birdAt) {
      birdAt = T() + 1.6 + rnd() * 6;
      const a = rnd() * 6.28,
        d = 14 + rnd() * 26,
        p = spatial(Math.cos(a) * d, 5, Math.sin(a) * d, 5, 1),
        f = 2600 + rnd() * 2200,
        n = 2 + Math.floor(rnd() * 5);
      for (let i = 0; i < n; i++)
        tone({
          f: f * (1 + rnd() * 0.12),
          f1: f * (0.72 + rnd() * 0.7),
          v: 0.5,
          d: 0.07 + rnd() * 0.06,
          at: i * (0.1 + rnd() * 0.05),
          a: 0.012,
          to: p,
        });
    }
  }
  // ---------- Tiếng ngắn của xe mình ----------
  const air = (v = 0.3) => {
    burst({ b: B.hiss, f: 1500, type: 'highpass', v, d: 0.55, a: 0.012 });
    burst({ b: B.hiss, f: 5200, f1: 1800, q: 0.8, type: 'bandpass', v: v * 0.8, d: 0.35 });
  };
  return {
    frame,
    air,
    honk: id => {
      const v = V.get(id);
      if (v) honk(v, BEATS.twice);
    },
    voices: V,
    crash(v) {
      burst({ f: 420, v: v * 1.1, d: 0.28 });
      burst({ b: B.gravel, f: 1900, q: 0.6, type: 'bandpass', v: v * 0.55, d: 0.2, rate: 1.2 });
      tone({ f: 96, f1: 48, v: v * 0.8, d: 0.22 });
      if (v > 0.45)
        for (const [f, a] of [
          [610, 0.12],
          [930, 0.09],
          [1470, 0.06],
        ])
          tone({ f, type: 'triangle', v: v * a, d: 0.35, at: 0.01 });
    },
    joint(v, gap) {
      for (const t of [0, gap]) {
        burst({ f: 240, v: v * 0.7, d: 0.09, at: t });
        tone({ f: 82, f1: 52, v: v * 0.5, d: 0.08, at: t });
      }
    }, // khe nối mặt cầu: bánh trước rồi bánh sau
    blink(up) {
      burst({ b: B.hiss, f: up ? 3400 : 2300, q: 3, type: 'bandpass', v: 0.16, d: 0.022, a: 0.001 });
      tone({ f: up ? 1250 : 880, type: 'triangle', v: 0.035, d: 0.025, a: 0.001 });
    },
    clack() {
      burst({ f: 900, v: 0.35, d: 0.05 });
      tone({ f: 150, f1: 90, v: 0.16, d: 0.07 });
    },
    starter() {
      const g = gain(0.0001, own),
        k = filt('bandpass', 900, 0.9, g),
        o = ctx.createOscillator(),
        m = ctx.createOscillator(),
        mg = gain(0.45),
        t = T();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(92, t);
      o.frequency.linearRampToValueAtTime(128, t + 0.3);
      m.type = 'sine';
      m.frequency.value = 9.5;
      const am = gain(0.6, k);
      m.connect(mg).connect(am.gain);
      o.connect(am);
      g.gain.linearRampToValueAtTime(0.5, t + 0.04);
      g.gain.setValueAtTime(0.5, t + 0.72);
      g.gain.linearRampToValueAtTime(0.0001, t + 0.82);
      o.start(t);
      m.start(t);
      o.stop(t + 0.9);
      m.stop(t + 0.9);
      burst({ f: 700, v: 0.3, d: 0.05 });
      burst({ f: 380, v: 0.5, d: 0.3, at: 0.74 });
    },
    tone,
    burst,
    warm() {
      const k = Object.keys(B),
        go = () => {
          const n = k.shift();
          if (!n) return;
          B[n]();
          setTimeout(go, 60);
        };
      go();
    }, // dựng sẵn từng mẫu một để lúc lái không bị khựng
  };
};
if (typeof module !== 'undefined') module.exports.SND = SND;
