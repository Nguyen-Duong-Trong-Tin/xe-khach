// Bước 1 của công cụ bản đồ: chạy thẳng mã của game (không cần trình duyệt) rồi ghi tim đường, nước, công trình có tên
// ra .cache/game.json cho các bước sau. Chạy: node tools/ban-do/lay-game.js
const fs = require('fs'),
  path = require('path'),
  vm = require('vm'),
  GOC = path.join(__dirname, '../..'),
  KHO = path.join(__dirname, '.cache'),
  THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.158.0/three.min.js';

// Trả về mọi thứ cần trong game: gọi được từ các công cụ khác để hỏi thêm (ví dụ waterAt)
async function moGame() {
  fs.mkdirSync(KHO, { recursive: true });
  const t = path.join(KHO, 'three.min.js');
  if (!fs.existsSync(t)) fs.writeFileSync(t, Buffer.from(await (await fetch(THREE_URL)).arrayBuffer()));
  // khung vẽ giả: lúc này chỉ cần số liệu, không cần ảnh vật liệu
  const nuot = new Proxy(function () {}, {
      get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : nuot),
      set: () => true,
      apply: () => nuot,
      construct: () => nuot,
    }),
    c = vm.createContext({
      console: { ...console, warn() {} },
      document: {
        createElement: () => ({ getContext: () => nuot, style: {}, width: 1, height: 1 }),
        createElementNS: () => ({ style: {} }),
      },
      performance,
      setTimeout,
      clearTimeout,
      setInterval: () => 0,
      clearInterval() {},
      AbortController,
      fetch: () => Promise.reject(new Error('không dùng mạng')),
    });
  c.self = c.window = c;
  const html = fs.readFileSync(path.join(GOC, 'index.html'), 'utf8'),
    tep = [...html.matchAll(/<script src="((?:data\/(?:nha\/)?)?[\w-]+\.js)"/g)]
      .map(m => m[1])
      .filter(f => !/^(audio|cruise|game)\.js$/.test(f));
  vm.runInContext(fs.readFileSync(t, 'utf8'), c);
  const ma = tep.map(f => {
    let s = fs.readFileSync(path.join(GOC, f), 'utf8');
    if (f === 'trungan.js') s = s.replace('  function lot(X, [side', '  globalThis.LOTS_ = LOTS;\n  function lot(X, [side');
    return s;
  });
  vm.runInContext(
    ma.join('\n') + '\n;RM.build();Object.assign(globalThis,{RM,TN,DS,WATER,lerpKeys,road,locate,wideAt,CT,NET})',
    c,
  );
  return c;
}

function xuat(c) {
  const { RM, TN, DS } = c,
    r1 = v => Math.round(v * 10) / 10,
    lines = RM.lines.map((l, li) => ({
      li,
      ten: l.name || '',
      hw: li < 3 ? [8.6, 3.1, 8.6][li] : l.hw,
      kind: l.kind,
      own: !!l.own,
      neu: !!l.neu,
      sg: !!l.sg,
      stub: !!l.stub,
      ds: l.ds,
      x: Array.from(l.x, v => r1(v)),
      z: Array.from(l.z, v => r1(v)),
      cao: Array.from(l.y, y => r1(y - TN.GY)),
    })),
    nuoc = [],
    k9 = RM.c9;
  for (const q of RM.CRK) nuoc.push({ ten: q.n || '', p: q.p.map(p => [r1(p.x), r1(p.z), r1(p.w)]) });
  RM.within(k9, () => {
    // rạch lớn cạnh 921 và các rạch nhỏ chui dưới cầu, uốn như hàm bend trong trungan.js
    const P = [],
      L = k9.R.len;
    for (let s = 0; s < L; s += 10) {
      const p = c.road(s, c.lerpKeys(k9.RT.canal, s));
      P.push([r1(p.x), r1(p.z), r1(c.lerpKeys(k9.RT.hw, s))]);
    }
    nuoc.push({ ten: 'Rạch dọc 921', p: P });
    for (const q of k9.RT.bridges) {
      const B = [],
        e = c.lerpKeys(k9.RT.canal, q.s);
      for (let d = -(q.far || 440); d <= e; d += 10) {
        const p = c.road(q.s + TN.bend(q, d), d);
        B.push([r1(p.x), r1(p.z), q.L]);
      }
      nuoc.push({ ten: q.name, cau: true, s: r1(q.s), L: q.L, h: q.h, p: B });
    }
  });
  const o9 = (s, side, o, w, d) => {
      const f = RM.within(k9, () => TN.kit.frame(s, side, o));
      return [r1(f.x), r1(f.z), f.ry, r1(w), r1(d)];
    },
    A9 = k9.RT.K.A9,
    D = TN.kit.DEPTH;
  const rong = { 1: [], [-1]: [] };
  RM.within(k9, () => {
    for (const k of [1, -1]) for (let s = 0; s < k9.R.len; s += 10) rong[k].push(Math.round(c.wideAt(s, k) * 100) / 100);
  });
  return {
    DS,
    A9,
    rong, // chỗ mở rộng lề đường 921 ở trạm xe, cây xăng, mỗi 10 m: 0 là không, 1 là rộng nhất
    pho: k9.RT.towns.filter(t => t[2] === 'town').map(t => [t[0], t[1]]),
    duongNgang: k9.RT.streets.map(q => ({ n: q.n || '', s: q.s, side: q.side, w: q.w, L: q.L, net: !!q.net })),
    rach: k9.RT.canal,
    K: k9.RT.K,
    lines,
    nuoc,
    bo: RM.SHO.map(p => [r1(p.x), r1(p.z)]),
    // hình chữ nhật đã có chủ: [x, z giữa mặt trước, hướng nhìn, rộng, sâu]
    chiem: [
      ...RM.special.map(q => ({ ten: q.m || q.n || q.t, r: [r1(q.x), r1(q.z), q.f.ry, r1(q.w), r1(q.d)] })),
      ...[RM.c8, RM.c10].flatMap(c8 =>
        c8.RT.places.map(p => {
          const f = RM.within(c8, () => TN.kit.frame(p.s, p.side, 15.4));
          return { ten: p.m || p.n || p.t, r: [r1(f.x), r1(f.z), f.ry, r1(p.w), D[p.t] || 30] };
        }),
      ),
      ...k9.RT.places
        .filter(p => p.t !== 'none')
        .map(p => ({
          ten: p.m || p.n || p.t,
          l9: true,
          cong: p.t === 'congty',
          r: o9(p.s, p.side, p.o || 7.7, p.w, p.t === 'congty' ? 6 : D[p.t] || 20),
        })),
      ...k9.RT.inner.map(p => ({ ten: p.m || p.n, l9: true, r: o9(p.s, Math.sign(p.d), Math.abs(p.d), p.w, 40) })),
    ],
    lo: c.LOTS_.map(([side, hi, lo, p]) => ({
      side,
      hi,
      lo,
      H: p.H || 3,
      dep: p.dep || 12,
      bk: p.bk || null,
      m: p.m || '',
      open: !!p.open,
      r: o9(A9 + (hi + lo) / 2 - 4499.6, side, p.o || 7.6, hi - lo, p.dep || 12),
    })),
  };
}

module.exports = { moGame, xuat, KHO, GOC };
if (require.main === module)
  moGame().then(c => {
    const g = xuat(c);
    fs.writeFileSync(path.join(KHO, 'game.json'), JSON.stringify(g));
    console.log(
      `${g.lines.length} đường, ${g.nuoc.length} sông rạch, ${g.chiem.length} công trình có tên, ${g.lo.length} căn đo tay`,
    );
  });
