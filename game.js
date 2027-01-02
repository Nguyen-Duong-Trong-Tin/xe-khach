{
  const $ = id => document.getElementById(id);
  const el = (t, c, x) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  };
  const touch = matchMedia('(pointer:coarse)').matches,
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const vnd = n => Math.round(n).toLocaleString('vi-VN') + ' đ',
    now = () => performance.now();
  const hm = m => {
    m = Math.max(0, Math.round(m));
    const h = Math.floor(m / 60);
    return (h ? h + ' giờ ' : '') + (m % 60) + ' phút';
  };

  // ---------- Hồ sơ tài xế (lưu trên trình duyệt này) ----------
  const KEY = 'canhco.v1';
  let S = {
    nick: 'Tài xế ' + (10 + Math.floor(Math.random() * 90)),
    money: 3000000,
    route: 0,
    at: 0,
    ats: {},
    fuel: 200,
    dmg: 0,
    up: { eng: 0, sus: 0, lux: 0 },
    paint: 0,
    trips: 0,
    km: 0,
    drove: 0,
    stars: 0,
    seed: 1 + Math.floor(Math.random() * 1e6),
    run: null,
    cap: 1,
    capAdd: 0,
    gb: 0,
  }; // cap: giữ tốc độ theo biển báo
  try {
    const o = JSON.parse(localStorage.getItem(KEY));
    if (o && ROUTES[o.route || 0]?.stops[o.at] && o.up && PAINTS[o.paint]) S = { ...S, ...o };
  } catch {}
  if (!S.gift50) {
    S.gift50 = 1;
    S.money += 50000000;
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch {}
  } // tặng 50 triệu, chỉ một lần cho mỗi máy
  const news = TN.migrate(S);
  setRoute(S.route);
  const save = () => {
    if (mode === 'drive' && trip) S.run = { trip, x: b.x, z: b.z, h: b.h, d: b.d, s: b.s, dir: b.dir };
    else S.run = null;
    S.fuel = b.fuel;
    S.dmg = b.dmg;
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch {}
  };
  const UPS = {
    eng: ['Động cơ', 'Khỏe hơn khi leo đèo', [6e6, 12e6, 22e6]],
    sus: ['Giảm xóc', 'Khách ít say xe khi vào cua, phanh', [4e6, 9e6, 16e6]],
    lux: ['Nội thất', 'Bán vé giá cao hơn 12% mỗi cấp', [8e6, 16e6, 28e6]],
  };
  const TANK = 300,
    FUEL = 20000,
    FIX = 120000;

  // ---------- Cảnh ----------
  const gl = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = !touch;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(60, 1, 0.08, 2500),
    mcam = new THREE.PerspectiveCamera(34, 150 / 230, 0.1, 2500),
    sky = new Sky(scene, !touch, gl),
    world = new World(scene);
  let W = 1,
    H = 1;
  const resize = () => {
    W = innerWidth;
    H = innerHeight;
    gl.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.3 : 1.6));
    gl.setSize(W, H, false);
    cam.aspect = W / H;
  };
  addEventListener('resize', resize);
  const beam = new THREE.SpotLight('#fff1d0', 0, 110, 0.62, 0.7, 1.1);
  scene.add(beam, beam.target);
  const model = new BusModel(S.paint, true),
    cabin = new Cabin();
  model.body.add(cabin.g);
  cabin.style(S.paint);
  scene.add(model.g);
  const people = new THREE.InstancedMesh(
    (() => {
      const B = new Batch();
      B.box(0.34, 0.8, 0.2, '#30343a', 0, 0.4, 0)
        .box(0.46, 0.62, 0.24, '#ffffff', 0, 1.1, 0)
        .add(TREES.blob, '#d9a67c', M4(0, 1.58, 0, 0, 0.15, 0.17, 0.15))
        .add(TREES.blob, '#2a211d', M4(0, 1.66, -0.02, 0, 0.16, 0.12, 0.16));
      return B.geo();
    })(),
    new THREE.MeshLambertMaterial({ vertexColors: true }),
    40,
  );
  people.frustumCulled = false;
  people.castShadow = true;
  scene.add(people);
  for (let i = 0; i < 40; i++) people.setColorAt(i, col(CLOTHES[i % 7]));

  // ---------- Trạng thái ----------
  let mode = 'menu',
    b,
    trip = null,
    traffic = new Traffic(),
    cars = new Map(),
    trips = [],
    camMode = 0,
    look = { x: 0, y: 0, at: 0 };
  const F = {
    light: false,
    left: false,
    right: false,
    door: false,
    hand: false,
    ret: false,
    wip: false,
    eng: false,
    rumble: false,
    brake: false,
    rev: false,
    tank: TANK,
  };
  let served = false,
    boardT = 0,
    walkers = [],
    waiting = 0,
    rested = {},
    cool = {},
    wasNight = null,
    lastS = 0,
    autoWip = false;
  const tripStop = () => trip?.stops[trip.leg],
    tDir = () => trip?.dir || 1;
  function park(i, dir) {
    b = newBus(STOPS[i].s, dir, dir * bayOf(STOPS[i], dir));
    b.fuel = S.fuel;
    b.dmg = S.dmg;
    F.door = false;
    F.eng = false;
    F.hand = false;
    F.ret = F.left = F.right = false;
  }

  // ---------- Mạng: cùng chạy trên một tuyến ----------
  let room = null;
  const others = new Map();
  (async () => {
    let r = null;
    const t = setTimeout(() => {
      if (!room) $('net').textContent = 'Đang chạy một mình';
    }, 12000);
    try {
      r = await window.claude?.use('room');
    } catch {}
    clearTimeout(t);
    if (!r) {
      $('net').textContent = 'Đang chạy một mình';
      return;
    }
    room = r;
    r.presence({ n: S.nick, c: S.paint }).catch(() => {});
    r.onConnection(
      () => {},
      () => {
        room = null;
        for (const o of others.values()) scene.remove(o.m.g);
        others.clear();
        $('net').textContent = 'Mất kết nối, bạn vẫn lái tiếp được';
      },
    );
  })();
  let sendAt = 0,
    sentIdle = false;
  // Đo độ trễ mạng: gửi giờ máy mình, bên kia gửi trả lại kèm thời gian đã giữ, chia đôi vòng đi về
  const echoes = t => {
    const e = {};
    let n = 0;
    for (const [k, o] of others) if (o.sent != null && Math.abs(o.s - b.s) < 900 && n++ < 8) e[k] = [o.sent, Math.round(t - o.t)];
    return e;
  };
  let myPeer = null,
    lead = false,
    trAt = 0,
    trRows = null; // lead: true = mình làm chủ dòng xe, chuỗi = đang theo người đó, false = chạy riêng
  const trOut = t => {
    if (t > trAt) {
      trAt = t + 240;
      trRows = traffic.pack(b.s);
    }
    return trRows;
  };
  function trafficLead() {
    let who = false;
    if (room && mode === 'drive' && myPeer) {
      let best = myPeer,
        near = false;
      for (const [k, o] of others)
        if (o.s != null && Math.abs(o.s - b.s) < (lead ? 520 : 420) && now() - o.t < 1500) {
          near = true;
          if (k < best) best = k;
        }
      if (near) who = best === myPeer ? true : best;
    }
    if (typeof who === 'string' && !others.get(who).tr) who = typeof lead === 'string' ? false : lead; // người kia chưa phát dòng xe
    if (typeof lead === 'string' && who !== lead) traffic.own();
    lead = who;
    if (typeof lead === 'string') {
      const o = others.get(lead);
      if (o && o.tr !== o.trSeen) {
        o.trSeen = o.tr;
        traffic.adopt(o.tr, b.s, o.lag + Math.min(0.4, (now() - o.trT) / 1000));
      }
    }
  }
  function netStep(t, dt, blink) {
    if (!room) return;
    if (mode === 'drive' && !document.hidden) {
      if (t > sendAt) {
        sendAt = t + 80;
        sentIdle = false;
        const q = (v, k) => Math.round(v * k) / k;
        room
          .presence({
            n: S.nick,
            c: S.paint,
            r: S.route,
            p: [
              q(b.x, 50),
              q(b.z, 50),
              q(b.h, 1000),
              q(b.v, 50),
              q(b.steer, 100),
              (F.light ? 1 : 0) |
                (F.brake ? 2 : 0) |
                (F.left ? 4 : 0) |
                (F.right ? 8 : 0) |
                (F.rev ? 16 : 0) |
                (F.door ? 32 : 0) |
                (keys.horn ? 64 : 0),
            ],
            t: Math.round(t),
            e: echoes(t),
            tr: lead === true ? trOut(t) : null,
          })
          .catch(() => {});
      }
    } else if (!sentIdle) {
      sentIdle = true;
      room.presence({ n: S.nick, c: S.paint, p: null, tr: null, e: null }).catch(() => {});
    }
    const seen = new Set(),
      list = room.peers().filter(q => q.kind === 'viewer');
    myPeer = list.find(q => q.sameTab)?.peer || null;
    for (const q of list) {
      const p = q.presence.p;
      if (
        q.sameTab ||
        (q.presence.r || 0) !== S.route ||
        !Array.isArray(p) ||
        p.length !== 6 ||
        !p.every(v => typeof v === 'number' && isFinite(v))
      )
        continue;
      seen.add(q.peer);
      let o = others.get(q.peer);
      const name = typeof q.presence.n === 'string' ? q.presence.n.slice(0, 14) : 'Tài xế',
        c = PAINTS[q.presence.c] ? q.presence.c : 0;
      if (o && (o.name !== name || o.c !== c)) {
        scene.remove(o.m.g);
        others.delete(q.peer);
        o = null;
      }
      if (!o) {
        if (others.size > 23) continue;
        o = {
          name,
          c,
          m: new BusModel(c, false),
          x: p[0],
          z: p[1],
          h: p[2],
          raw: null,
          idx: null,
          lag: 0.1,
          rtt: [],
          ghost: true,
        };
        const tex = canvasTex(256, 56, (g, w, h) => {
          g.fillStyle = 'rgba(11,79,92,.9)';
          g.fillRect(0, 0, w, h);
          g.fillStyle = '#fff';
          g.font = '700 36px "Barlow Condensed",Arial';
          g.textAlign = 'center';
          g.fillText(name, w / 2, 41, 240);
        });
        o.tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false }));
        o.tag.position.set(0, 4.7, 3);
        o.tag.scale.set(4.6, 1, 1);
        o.m.g.add(o.tag);
        scene.add(o.m.g);
        others.set(q.peer, o);
      }
      if (o.raw !== p) {
        o.raw = p;
        o.t = t;
        o.sent = typeof q.presence.t === 'number' && isFinite(q.presence.t) ? q.presence.t : null;
        const e = q.presence.e?.[myPeer];
        if (Array.isArray(e) && Number.isFinite(e[0]) && Number.isFinite(e[1])) {
          const rt = t - e[0] - e[1];
          if (rt >= 0 && rt < 2000) {
            o.rtt.push(rt);
            if (o.rtt.length > 20) o.rtt.shift();
            o.lag = clamp([...o.rtt].sort((x, y) => x - y)[Math.floor(o.rtt.length / 2)] / 2000, 0.01, 0.5);
          }
        }
        const tr = Array.isArray(q.presence.tr) ? q.presence.tr : null;
        if (tr !== o.tr) {
          o.tr = tr;
          o.trT = t;
        }
        if (Math.hypot(p[0] - o.x, p[1] - o.z) > 40) {
          o.x = p[0];
          o.z = p[1];
          o.h = p[2];
          o.idx = null;
        }
      }
      const age = Math.min(0.8, (t - o.t) / 1000 + o.lag),
        v = t - o.t < 700 ? p[3] : 0,
        k = 1 - Math.exp(-8 * dt),
        yaw = (v * Math.tan(clamp(p[4], -0.7, 0.7))) / WB,
        th = p[2] - yaw * age;
      o.x += Math.sin(o.h) * v * dt;
      o.z += Math.cos(o.h) * v * dt;
      o.h += wrapA(th - o.h) * k;
      o.x += (p[0] + Math.sin(p[2]) * v * age - o.x) * k;
      o.z += (p[1] + Math.cos(p[2]) * v * age - o.z) * k;
      const l = locate(o.x + Math.sin(o.h) * 3, o.z + Math.cos(o.h) * 3, o.idx),
        dir = Math.cos(o.h - R.h[l.idx]);
      o.idx = l.idx;
      o.dir = dir >= 0 ? 1 : -1;
      o.s = l.s;
      o.d = l.d;
      o.v = v * dir;
      const g = grade(l.s) * dir;
      o.m.g.visible = Math.abs(l.s - b.s) < 900;
      o.m.pose(
        o.x,
        road(l.s).y - g * 3,
        o.z,
        o.h,
        Math.atan(g),
        v,
        p[4],
        { light: p[5] & 1, brake: p[5] & 2, left: p[5] & 4, right: p[5] & 8, rev: p[5] & 16, door: p[5] & 32 },
        dt,
        blink,
      );
      if (p[5] & 64 && Math.abs(l.s - b.s) < 250) {
        if (!o.horn) snd?.honk('p' + q.peer);
        o.horn = true;
      } else o.horn = false;
    }
    for (const [k, o] of others)
      if (!seen.has(k)) {
        scene.remove(o.m.g);
        o.tag.material.map.dispose();
        others.delete(k);
      }
    const text = others.size
      ? others.size + 1 + ' tài xế trên tuyến'
      : list.length > 1
        ? list.length + ' người đang ở bến'
        : 'Đã kết nối';
    if (room.connected() && $('net').textContent !== text) $('net').textContent = text;
  }

  // ---------- Âm thanh ----------
  let ac = null,
    master = null,
    snd = null,
    muted = false;
  try {
    muted = localStorage.getItem(KEY + '.mute') === '1';
  } catch {}
  function audioOn() {
    if (ac) {
      if (ac.state !== 'running' && !document.hidden) ac.resume?.().catch(() => {});
      return;
    }
    try {
      ac = new AudioContext({ latencyHint: 'interactive' });
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.ratio.value = 4;
      comp.attack.value = 0.004;
      comp.release.value = 0.18;
      comp.connect(ac.destination);
      master = ac.createGain();
      master.gain.value = muted ? 0 : 1.25;
      master.connect(comp);
      snd = SND(ac, master, { voices: touch ? 6 : 11 });
      snd.warm(); // tiếng máy, xe cộ, gió mưa nằm trong audio.js
    } catch {
      ac = snd = null;
    }
  }
  // Trình duyệt chỉ cho phát tiếng sau khi người chơi chạm hoặc nhấn phím; ẩn tab thì tắt hẳn
  for (const n of ['pointerdown', 'keydown', 'touchend']) addEventListener(n, audioOn, true);
  document.addEventListener('visibilitychange', () => {
    if (ac) document.hidden ? ac.suspend() : ac.resume().catch(() => {});
  });
  const thud = v => snd?.crash(v),
    blip = (f, d, v = 0.12, type = 'square') =>
      snd?.tone({ f, d: d * 1.1, v: v * 0.8, type: type === 'square' || type === 'sawtooth' ? 'triangle' : type }),
    hiss = () => snd?.air(0.3);
  const heard = []; // xe quanh mình trong khung hình này: { id, kind, x, y, z, h, v, a }
  const ear = { f: new THREE.Vector3(), u: new THREE.Vector3(), q: new THREE.Quaternion() },
    listen = () => {
      cam.getWorldQuaternion(ear.q);
      ear.f.set(0, 0, -1).applyQuaternion(ear.q);
      ear.u.set(0, 1, 0).applyQuaternion(ear.q);
      return { eye: cam.position, fwd: ear.f, up: ear.u };
    };
  let townV = 0,
    slab = null; // độ đông đúc quanh xe; ô mặt cầu đang chạy qua
  function audioStep(rain, dt) {
    if (!snd || ac.state !== 'running') return;
    const on = mode === 'drive',
      v = Math.abs(b.v),
      i = b.idx ?? 0,
      tw = townAt(b.s),
      q = RT.bridges.find(q => Math.abs(q.s - b.s) < (q.L || 20));
    townV += ((tw === 'town' || zoneAt(b.s) ? 1 : tw ? 0.45 : 0) - townV) * Math.min(1, dt * 0.6);
    const k = q ? Math.floor((b.s - q.s + (q.L || 20)) / Math.max(12, (q.L || 20) / 2)) : null;
    if (on && k !== slab && v > 2) snd.joint(Math.min(0.5, 0.16 + v * 0.012), 6 / v);
    slab = k; // bánh cán khe nối mặt cầu
    for (const [id, o] of others)
      if (o.m.g.visible)
        heard.push({
          id: 'p' + id,
          kind: 'bus',
          x: o.x + Math.sin(o.h) * 3,
          y: o.m.g.position.y,
          z: o.z + Math.cos(o.h) * 3,
          h: o.h,
          v: Math.abs(o.v),
          a: 0,
        });
    snd.frame(
      {
        ...listen(),
        on,
        inside: on && camMode === 0,
        vx: Math.sin(b.h) * b.v,
        vz: Math.cos(b.h) * b.v,
        ego: {
          type: 'coach',
          x: b.x,
          z: b.z,
          h: b.h,
          v: b.v,
          rpm: b.rpm,
          thr: b.gas,
          eng: F.eng,
          horn: !!keys.horn,
          ret: F.ret,
          brake: F.brake || F.hand,
          rev: b.rev && v > 0.1,
          rough: F.rumble ? 1 : v > 0.3 && Math.abs(b.d) + 1.05 > halfAt(b.s) && !zoneAt(b.s) ? 0.85 : 0,
        },
        list: heard,
        rain,
        night: night.v,
        town: townV,
        wild: 1 - townV,
        calm:
          !!tollAt(b.s, 40) ||
          LIGHTS.some((q, k) => Math.abs(q - b.s) < 40 && lightAt(k, Date.now()) !== 'g') ||
          Math.abs(b.d) > halfAt(b.s) - 1,
      },
      dt,
    );
  }

  // ---------- Nút bấm ----------
  const keys = {},
    HOLD = {
      KeyW: 'gas',
      ArrowUp: 'gas',
      KeyS: 'brake',
      ArrowDown: 'brake',
      KeyA: 'left',
      ArrowLeft: 'left',
      KeyD: 'right',
      ArrowRight: 'right',
      KeyH: 'horn',
      KeyV: 'boost',
    },
    TAP = {
      Space: 'hand',
      KeyR: 'ret',
      KeyF: 'door',
      KeyL: 'light',
      KeyQ: 'left',
      KeyE: 'right',
      KeyP: 'wip',
      KeyC: 'cam',
      KeyG: 'gasup',
      KeyT: 'tow',
      KeyM: 'map',
      KeyK: 'eng',
      KeyN: 'g0',
      KeyO: 'gbox',
      KeyB: 'cap',
      Minus: 'capDn',
      NumpadSubtract: 'capDn',
      Equal: 'capUp',
      NumpadAdd: 'capUp',
      KeyZ: 'dn',
      KeyX: 'up',
      KeyU: 'traf',
    };
  for (let i = 0; i < 10; i++) TAP['Digit' + i] = TAP['Numpad' + i] = 'g' + i;
  const GEARKEYS = [
      ['1 đến 6', 'Vào thẳng số đó'],
      ['Z X', 'Trả số, lên số'],
      ['N hoặc 0', 'Số N'],
      ['O', 'Đổi số sàn, số tự động'],
    ],
    ROAMKEYS = [
      ['W S, ↑ ↓', 'Ga, phanh (dừng hẳn rồi giữ S để lùi)'],
      ['A D, ← →', 'Đánh lái'],
      ['C', 'Đổi góc nhìn: sau xe, đầu xe, trong xe'],
      ['M', 'Mở bản đồ, chạm vào chỗ muốn tới để được dẫn đường'],
      ['V (giữ)', 'Vọt nhanh, bỏ giới hạn'],
      ['B', 'Bật, tắt giữ tốc độ theo biển'],
      ['− +', 'Giữ chậm hơn, nhanh hơn 5 km/h'],
      ['J', 'Bật, tắt xe tự ôm theo đường'],
      ['Y', 'Đổi trời: sáng, hoàng hôn, tối, giờ thật, sau cơn mưa, mưa'],
      ['I', 'Hiện, ẩn số khung hình mỗi giây và độ nét đang vẽ'],
      ['U', 'Đổi lượng xe trên đường: bình thường, ít, cực ít'],
      ['T', 'Đưa xe về giữa làn'],
      ['Q E', 'Xi nhan'],
      ['L', 'Đèn pha'],
      ['H', 'Còi'],
      ['Kéo chuột', 'Nhìn quanh'],
    ];
  const KEYLIST = [
    ['W S, ↑ ↓', 'Ga, phanh (dừng hẳn rồi giữ S để lùi)'],
    ['B', 'Bật, tắt giữ tốc độ khi đè ga'],
    ['− +', 'Giữ chậm hơn, nhanh hơn biển báo mỗi lần 5 km/h'],
    ['V (giữ)', 'Vọt để vượt xe: tự trả số, bỏ giới hạn, thả ra xe tự về tốc độ cũ'],
    ['Z X', 'Trả số, lên số'],
    ['A D, ← →', 'Đánh lái'],
    ['K', 'Nổ máy, tắt máy (đạp ga cũng tự nổ)'],
    ['1 đến ' + NG, 'Vào thẳng số đó'],
    ['N hoặc 0', 'Số N (số tự động: bấm lần nữa để vào lại số)'],
    ['O', 'Đổi số sàn, số tự động'],
    ['F', 'Mở, đóng cửa'],
    ['C', 'Đổi góc nhìn'],
    ['Kéo chuột', 'Nhìn quanh'],
    ['R', 'Phanh hãm khi đổ đèo'],
    ['Space', 'Phanh tay'],
    ['Q E', 'Xi nhan trái, phải'],
    ['L', 'Đèn pha'],
    ['P', 'Gạt mưa'],
    ['H', 'Còi'],
    ['M', 'Mở, đóng bản đồ lớn (hoặc bấm vào GPS)'],
    ['U', 'Đổi lượng xe trên đường: bình thường, ít, cực ít'],
    ['G', 'Đổ dầu, sửa xe ở trạm dừng'],
    ['I', 'Hiện, ẩn số khung hình mỗi giây và độ nét đang vẽ'],
    ['T', 'Gọi cứu hộ (500.000 đ)'],
  ];
  const keyHelp = () =>
    $('keyList').replaceChildren(
      ...(mode === 'roam'
        ? RO.V.gear
          ? [...ROAMKEYS.slice(0, 2), ...GEARKEYS, ...ROAMKEYS.slice(2)]
          : ROAMKEYS
        : KEYLIST
      ).flatMap(([k, v]) => [el('dt', '', k), el('dd', '', v)]),
    );
  $('keysBtn').onclick = () => {
    keyHelp();
    const o = $('keyList').hidden;
    $('keyList').hidden = !o;
    $('keysBtn').setAttribute('aria-expanded', o);
    $('keysBtn').blur();
  };
  const clack = () => snd?.clack(),
    tooFast = g => 'Xe đang nhanh quá, xuống dưới ' + Math.floor(topOf(g) * 3.6) + ' km/h mới về số ' + g + ' được';
  function pickGear(g) {
    // bấm thẳng số trên bàn phím
    if (!S.gb && g && Math.abs(b.v) < 1.5 && !b.neu) return toast('Đang số tự động, đạp ga là xe tự vào số', '', 'so', 1500);
    const q = setGear(b, g, S.gb);
    if (q === 'ok') {
      clack();
      toast(g ? (b.neu ? '' : 'Số ' + g) : S.gb || b.neu ? 'Số N, xe trôi tự do' : 'Vào lại số', '', 'so' + g, 500);
    } else
      toast(
        q === 'khong' ? 'Xe này chỉ có ' + NG + ' số' : q === 'lui' ? 'Dừng hẳn rồi mới vào số tới' : tooFast(g),
        'bad',
        'so',
        1200,
      );
  }
  function setBox(v) {
    S.gb = v;
    gearbox(b, !!v);
    document.body.classList.toggle('mt', !!v);
    for (const q of $('gbox').children) q.setAttribute('aria-checked', +q.dataset.g === v);
    save();
  }
  const capText = () => (S.capAdd ? (S.capAdd > 0 ? 'hơn biển ' : 'dưới biển ') + Math.abs(S.capAdd) + ' km/h' : 'đúng biển báo');
  function capSet(v) {
    S.cap = 1;
    S.capAdd = clamp(v, -20, 40);
    save();
    toast('Giữ tốc độ ' + capText() + (S.capAdd > 5 ? ', coi chừng camera và công an' : ''), S.capAdd > 5 ? 'bad' : 'good');
  }
  const FLOWS = [
    ['Bình thường', 'Đường đông như bình thường'],
    ['Ít xe', 'Đường vắng, chỉ còn khoảng một phần ba xe'],
    ['Cực ít', 'Đường gần như trống, lâu lâu mới gặp một xe'],
  ];
  function setFlow(v) {
    S.traf = v;
    save();
    if (mode === 'roam') RO.tap('traf');
    else if (mode === 'drive') traffic = new Traffic();
  }
  function tap(k) {
    if (k === 'traf') {
      if (mode !== 'roam' && mode !== 'drive') return;
      setFlow(((S.traf || 0) + 1) % 3);
      return toast(FLOWS[S.traf][1], 'good', 'flow' + S.traf, 300);
    }
    if (mode === 'roam') return RO.tap(k);
    if (mode !== 'drive') return;
    if (k === 'door') {
      if (!F.door && Math.abs(b.v) > 0.3) return toast('Dừng hẳn xe rồi mới mở cửa', 'bad');
      F.door = !F.door;
      hiss();
      if (!F.door && served) nextLeg();
    } else if (k === 'cam') camMode = (camMode + 1) % 3;
    else if (k === 'left' || k === 'right') {
      F[k] = !F[k];
      F[k === 'left' ? 'right' : 'left'] = false;
    } else if (k === 'cap') {
      S.cap = S.cap ? 0 : 1;
      save();
      toast(S.cap ? 'Bật giữ tốc độ: ' + capText() : 'Tắt giữ tốc độ, bạn tự canh ga', S.cap ? 'good' : '');
    } else if (k === 'dn' || k === 'up') {
      const g = shiftBus(b, k === 'dn' ? -1 : 1, S.gb);
      if (g) {
        clack();
        toast((k === 'dn' ? 'Trả về số ' : 'Lên số ') + g, '', 'so' + g, 700);
      } else
        toast(
          k === 'dn' ? (S.gb && b.mg > 1 ? tooFast(b.mg - 1) : 'Không trả thêm số được') : 'Chưa lên thêm số được',
          '',
          'so',
          1500,
        );
    } else if (/^g\d$/.test(k)) pickGear(+k[1]);
    else if (k === 'gbox') {
      setBox(S.gb ? 0 : 1);
      toast(S.gb ? 'Hộp số sàn: bấm 1 đến ' + NG + ' để vào số, N về số không' : 'Hộp số tự động', 'good');
    } else if (k === 'capUp' || k === 'capDn') capSet((S.cap ? S.capAdd : 0) + (S.cap ? (k === 'capUp' ? 5 : -5) : 0));
    else if (k === 'capPad') {
      const L = [0, 5, 10, 20],
        i = L.indexOf(S.capAdd);
      if (S.cap && i === L.length - 1) {
        S.cap = 0;
        S.capAdd = 0;
        save();
        toast('Tắt giữ tốc độ, bạn tự canh ga');
      } else capSet(S.cap ? L[i + 1] : 0);
    } else if (k === 'hand' || k === 'ret') {
      F[k] = !F[k];
      if (k === 'hand') hiss();
      if (k === 'ret') toast(F.ret ? 'Bật phanh hãm' : 'Tắt phanh hãm');
    } else if (k === 'eng') {
      if (!F.eng) crank();
      else if (Math.abs(b.v) < 0.3) {
        F.eng = false;
        toast('Đã tắt máy');
      }
    } else if (k === 'map') bigMap();
    else if (k === 'gasup') service();
    else if (k === 'tow') tow();
    else F[k] = !F[k];
  }
  addEventListener('keydown', e => {
    if ((mode !== 'drive' && mode !== 'roam') || e.ctrlKey || e.metaKey) return;
    if (e.code === 'KeyI') {
      if (e.repeat) return;
      S.fps = !S.fps;
      $('fps').hidden = !S.fps;
      return save();
    }
    if (mode === 'roam' && (e.code === 'KeyJ' || e.code === 'KeyY')) {
      e.preventDefault();
      if (!e.repeat) RO.tap(e.code === 'KeyJ' ? 'asst' : 'sky');
      return;
    }
    if (HOLD[e.code]) {
      keys[HOLD[e.code]] = true;
      e.preventDefault();
    } else if (TAP[e.code]) {
      e.preventDefault();
      if (!e.repeat) tap(TAP[e.code]);
    }
  });
  addEventListener('keyup', e => {
    if (HOLD[e.code]) keys[HOLD[e.code]] = false;
  });
  addEventListener('blur', () => {
    for (const k in keys) keys[k] = false;
  });
  for (const q of document.querySelectorAll('#pad button')) {
    if (q.dataset.t) {
      q.onclick = () => tap(q.dataset.t);
      continue;
    }
    const set = v => e => {
      e.preventDefault();
      keys[q.dataset.k] = v;
      q.classList.toggle('on', v);
    };
    q.addEventListener('pointerdown', set(true));
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) q.addEventListener(n, set(false));
    q.addEventListener('contextmenu', e => e.preventDefault());
  }
  $('view').addEventListener('pointerdown', e => {
    look.drag = [e.clientX, e.clientY];
    audioOn();
  });
  addEventListener('pointermove', e => {
    if (!look.drag) return;
    look.x += (look.drag[0] - e.clientX) * 0.005;
    look.y = clamp(look.y + (look.drag[1] - e.clientY) * 0.003, -0.5, 0.5);
    look.drag = [e.clientX, e.clientY];
    look.at = now();
  });
  addEventListener('pointerup', () => {
    look.drag = null;
  });
  $('mute').onclick = () => {
    muted = !muted;
    try {
      localStorage.setItem(KEY + '.mute', muted ? '1' : '0');
    } catch {}
    audioOn();
    if (master) master.gain.value = muted ? 0 : 1.25;
    $('mute').textContent = muted ? 'Bật tiếng' : 'Tắt tiếng';
    $('mute').blur();
  };
  $('mute').textContent = muted ? 'Bật tiếng' : 'Tắt tiếng';

  // ---------- Luật chơi ----------
  function toast(t, c, key, wait = 4000) {
    if (key) {
      if (cool[key] > now()) return false;
      cool[key] = now() + wait;
    }
    const p = el('p', c || '', t);
    $('toasts').append(p);
    while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
    setTimeout(() => p.remove(), 3800);
    if (c === 'bad') blip(180, 0.3);
    if (c === 'good') blip(880, 0.25, 0.08, 'sine');
    return true;
  }
  const hurt = n => {
    if (trip) trip.comfort = clamp(trip.comfort - n * (1 - S.up.sus * 0.15), 0, 100);
  };
  function fine(n, why) {
    S.money -= n;
    if (trip) trip.fines += n;
    toast(why + ': phạt ' + vnd(n), 'bad');
  }
  const inBay = (z, dir) =>
    Math.abs(b.s - z.s) < 5.5 && Math.abs(b.d - dir * bayOf(z, dir)) < 1.7 && Math.abs(b.v) < 0.3 && b.dir === dir;
  function start(t) {
    audioOn();
    fade(() => {
      trip = {
        ...t,
        leg: 0,
        left: t.mins,
        comfort: 100,
        on: 0,
        earned: 0,
        fines: 0,
        paid: {},
        toll: 0,
        cops: {},
        sped: 0,
        seed: Math.floor(Math.random() * 1e6),
        onLeft: t.stops[0].on,
        offLeft: 0,
        late: false,
      };
      S.seed = 1 + Math.floor(Math.random() * 1e6);
      park(t.from, t.dir);
      lastS = b.s;
      F.door = true;
      served = false;
      rested = {};
      mode = 'drive';
      traffic = new Traffic();
      hiss();
      look.x = look.y = 0;
      show();
      refit();
    });
  }
  function nextLeg() {
    served = false;
    if (!trip) return;
    if (trip.leg === trip.stops.length - 1) return finish();
    trip.leg++;
    const p = tripStop();
    trip.onLeft = p.on;
    trip.offLeft = trip.leg === trip.stops.length - 1 ? trip.on : Math.min(p.off, trip.on);
    toast('Điểm tới: ' + STOPS[p.i].name, 'good');
    save();
  }
  function finish() {
    const q = 0.5 + trip.comfort / 200,
      late = trip.left < 0 ? Math.min(0.4, -trip.left / 300) : 0,
      stars = Math.max(1, Math.round(((trip.comfort / 100) * 4 + (late ? 0 : 1)) * 2) / 2),
      base = trip.earned,
      tip = Math.round(base * (q - 1)),
      lt = -Math.round(base * late);
    S.money += base + tip + lt;
    S.trips++;
    S.km += trip.km;
    S.stars += stars;
    S.at = trip.to;
    S.drove = 0;
    $('resTitle').textContent = 'Đã tới ' + STOPS[trip.to].name;
    $('resNote').textContent =
      'Khách chấm ' + stars.toLocaleString('vi-VN') + ' trên 5 sao, độ êm ái ' + Math.round(trip.comfort) + '%';
    $('resList').replaceChildren(
      ...[
        ['Tiền vé', base],
        ['Khách trừ vì khó chịu', tip],
        ['Tới trễ', lt],
        ['Phí cầu đường', -trip.toll],
        ['Tiền phạt đã trả', -trip.fines],
        ['Thu nhập chuyến này', base + tip + lt - trip.fines - trip.toll],
      ]
        .filter((r, i) => i === 0 || i === 5 || r[1])
        .map(([k, v]) => {
          const d = el('div');
          d.append(el('span', '', k), el('span', '', vnd(v)));
          return d;
        }),
    );
    trip = null;
    mode = 'result';
    save();
    show();
  }
  function service() {
    const z = TN.atGas(b) || (zoneAt(b.s, 30) && Math.abs(b.d) >= 15);
    if (!z || Math.abs(b.v) > 0.3)
      return toast(
        RT.path
          ? 'Đỗ trong bến xe hoặc tấp sát lề trước cây xăng để đổ dầu, sửa xe'
          : 'Đỗ vào ô ở bến hoặc trạm dừng để đổ dầu, sửa xe',
        'bad',
      );
    const f = Math.min(TANK - b.fuel, Math.max(0, S.money) / FUEL),
      c = f * FUEL;
    S.money -= c;
    b.fuel += f;
    const r = Math.min(b.dmg, Math.max(0, S.money) / FIX);
    S.money -= r * FIX;
    b.dmg -= r;
    toast(
      c + r * FIX > 1000
        ? 'Đổ ' + Math.round(f) + ' lít' + (r > 0.5 ? ', sửa xe' : '') + ': ' + vnd(c + r * FIX)
        : 'Xe đầy dầu và không hỏng gì',
      'good',
    );
  }
  function tow() {
    const p = tripStop();
    if (!p) return;
    fade(() => {
      S.money -= 500000;
      trip.fines += 500000;
      const s = clamp(STOPS[p.i].s - tDir() * 150, 20, R.len - 20),
        f = b.fuel,
        d = b.dmg;
      b = newBus(s, tDir(), tDir() * laneD(5.5, s));
      b.fuel = Math.max(f, 40);
      b.dmg = d;
      lastS = s;
      F.door = false;
      traffic = new Traffic();
      refit();
      toast('Cứu hộ kéo xe về gần ' + STOPS[p.i].name);
    });
  }
  let RUM = [],
    cranking = false;
  function crank() {
    if (cranking || F.eng || b.fuel <= 0) return;
    cranking = true;
    snd?.starter();
    setTimeout(() => {
      cranking = false;
      if (mode === 'drive') {
        F.eng = true;
        b.rpm = 1100;
      }
    }, 800);
  }
  // Trạm thu phí: ETC chạy chậm dưới 40 km/h là tự trừ tiền, tiền mặt thì phải dừng
  const gateDist = (q, dir) => (q.s + dir * 4 - b.s) * dir - 6;
  let tollT = 0;
  function tolls(dt, v) {
    const dir = b.dir;
    if (b.d * dir <= 0) return;
    const q = RT.tolls.find(t => Math.abs(gateDist(t, dir)) < 60);
    if (!q) {
      tollT = 0;
      return;
    }
    const g = gateDist(q, dir),
      id = q.s,
      pay = how => {
        trip.paid[id] = 1;
        S.money -= q.fee;
        trip.toll += q.fee;
        blip(988, 0.12, 0.1, 'sine');
        setTimeout(() => blip(1319, 0.2, 0.1, 'sine'), 110);
        toast(how + ': ' + vnd(q.fee), 'good');
      };
    if (!trip.paid[id] && g > 0) {
      if (Math.abs(b.d) < 3.75) {
        if (g < 24 && v < 11.4) pay('ETC tự trừ phí');
      } else if (g < 9 && v < 0.3) {
        tollT += dt;
        if (tollT > 2.2) pay('Đã trả tiền mặt');
      } else tollT = 0;
    }
    if (!trip.paid[id] && g <= 0 && g > -8) {
      trip.paid[id] = 1;
      fine(2000000, 'Tông thanh chắn trạm thu phí');
      hurt(10);
      b.dmg = Math.min(100, b.dmg + 4);
      b.v *= 0.6;
      thud(0.8);
    }
    for (const o of [-2.6, 3, 8.8]) {
      const l = locate(b.x + Math.sin(b.h) * o, b.z + Math.cos(b.h) * o, b.idx),
        off = Math.abs(l.d) - 3.75;
      if (Math.abs(l.s - q.s) < 5.2 && Math.abs(off) < 1.36) {
        const m = (off < 0 ? -1 : 1) * Math.sign(l.d) * dt * 2.5;
        b.x -= Math.cos(R.h[b.idx]) * m;
        b.z += Math.sin(R.h[b.idx]) * m;
        b.v *= 1 - dt * 1.5;
        if (v > 1.2) return 2;
      }
    }
  }
  // Cảnh sát giao thông: có chuyến bị dừng kiểm tra, chuyến đã dính phạt thì chắc chắn
  const cop = copMesh();
  cop.visible = false;
  scene.add(cop);
  let copT = 0;
  const copNext = () =>
    trip &&
    RT.police.find(
      s =>
        !trip.cops[s] &&
        (b.s - s) * trip.dir > -260 &&
        (b.s - s) * trip.dir < 60 &&
        (trip.fines > 0 || hash(trip.seed, s) < 0.45),
    );
  function police(dt, v) {
    const s = copNext();
    cop.visible = !!s;
    if (!s) {
      copT = 0;
      return;
    }
    const dir = trip.dir,
      p = road(s, dir * 9.5),
      rel = (b.s - s) * dir;
    cop.position.set(p.x, p.y, p.z);
    cop.rotation.y = p.h + (dir > 0 ? Math.PI : 0);
    if (rel > -170 && toast('Cảnh sát giao thông ra hiệu dừng xe', 'bad', 'cop' + s, 600000)) {
      blip(2300, 0.5, 0.12, 'sine');
    }
    if (rel > 48) {
      trip.cops[s] = 1;
      fine(3000000, 'Không chấp hành hiệu lệnh dừng xe');
      return;
    }
    if (Math.abs(rel) < 30 && v < 0.3 && b.d * dir > 4.8) {
      copT += dt;
      if (copT > 4) {
        trip.cops[s] = 1;
        copT = 0;
        trip.left -= 5;
        const bad =
          trip.sped > 6
            ? [800000, 'Chạy quá tốc độ']
            : night.v > 0.4 && !F.light
              ? [600000, 'Không bật đèn ban đêm']
              : b.dmg > 40
                ? [500000, 'Xe không bảo đảm kỹ thuật']
                : S.drove > 240
                  ? [1000000, 'Lái quá 4 giờ liên tục']
                  : null;
        trip.sped = 0;
        bad ? fine(...bad) : toast('Giấy tờ đầy đủ, chúc thượng lộ bình an', 'good');
      }
    } else copT = 0;
  }
  // Hai xe khách chạm nhau: quẹt hông chỉ đẩy nhẹ sang bên, húc đuôi mới bị hãm. Vừa rời cùng một ô đỗ thì xuyên qua nhau tới khi tách ra
  function busContact(dt) {
    let hit = 0;
    const sh = Math.sin(b.h),
      ch = Math.cos(b.h);
    for (const o of others.values()) {
      if (o.s == null) continue;
      if (Math.abs(o.d) > 15 || Math.abs(b.d) > 15) {
        o.ghost = true;
        continue;
      }
      const mx = o.x + Math.sin(o.h) * 3.1 - b.x - sh * 3.1,
        mz = o.z + Math.cos(o.h) * 3.1 - b.z - ch * 3.1,
        fwd = mx * sh + mz * ch,
        lat = -mx * ch + mz * sh,
        gap = Math.abs(lat) - 2.45,
        along = Math.abs(fwd) - 11.9;
      if (gap > 0 || along > 0) {
        if (gap > 0.2 || along > 1) o.ghost = false;
        continue;
      }
      if (o.ghost) continue;
      if (gap > along) {
        const m = Math.min(-gap * 0.5, dt * 1.5) * Math.sign(lat || 1);
        b.x += ch * m;
        b.z -= sh * m;
        if (-gap > 0.35) hit = Math.max(hit, 1);
      } else if (fwd > 0) {
        const ov = o.v * Math.cos(b.h - R.h[b.idx]),
          rel = b.v - ov;
        if (rel > 0) {
          hit = Math.max(hit, rel);
          b.v = ov;
        }
        b.x -= sh * Math.min(-along, dt * 2);
        b.z -= ch * Math.min(-along, dt * 2);
      }
    }
    return hit;
  }
  // Rớt vực: xe lật nghiêng rơi xuống, màn hình tối lại rồi cứu hộ kéo về chỗ tránh xe gần nhất phía sau
  let falling = null;
  function startFall() {
    falling = { t: 0, y: 0, vy: 0, roll: 0, v: b.v, dir: b.dir, s: b.s };
    if (trip) hurt(100);
    thud(0.9);
    $('prompt').textContent = '';
    bigMap(false);
  }
  function fallStep(dt) {
    const f = falling,
      h = R.h[b.idx];
    f.t += dt;
    f.vy += 11 * dt;
    f.y -= f.vy * dt;
    f.roll = Math.min(2.6, f.roll + dt * (0.5 + f.t));
    b.x += (Math.sin(b.h) * f.v * 0.7 - Math.cos(h) * 4) * dt;
    b.z += (Math.cos(b.h) * f.v * 0.7 + Math.sin(h) * 4) * dt;
    b.v = 0;
    b.ax = b.ay = 0;
    if (f.t > 1.7 && !f.done) {
      f.done = true;
      thud(1);
      fade(() => {
        const at = [...NODES, ...RT.single.flat()].filter(s => (f.s - s) * f.dir > -4).sort((x, y) => (y - x) * f.dir)[0] ?? f.s,
          fuel = b.fuel,
          dmg = Math.min(100, b.dmg + 30);
        b = newBus(at, f.dir, f.dir * laneD(5.5, at));
        b.fuel = Math.max(fuel, 20);
        b.dmg = dmg;
        lastS = b.s;
        falling = null;
        F.eng = false;
        F.hand = true;
        F.ret = false;
        camInit = true;
        S.money -= 3000000;
        if (trip) {
          trip.fines += 3000000;
        }
        save();
        toast('Xe rớt khỏi đường, cứu hộ kéo lên: ' + vnd(3000000), 'bad');
      });
    }
  }
  function rules(dt, ms) {
    if (b.edge > -0.05) toast('Bánh xe sát mép vực, đánh lái vào trong!', 'bad', 'edge', 2500);
    const v = Math.abs(b.v),
      kmh = v * 3.6,
      lim = limitAt(b.s),
      sus = 1 + S.up.sus * 0.12;
    trip.left -= (dt * SCALE) / 60;
    if (trip.left < 0 && !trip.late) {
      trip.late = true;
      toast('Đã trễ giờ, tiền vé sẽ bị trừ dần', 'bad');
    }
    if (v > 1) {
      const d0 = S.drove;
      S.drove += (dt * SCALE) / 60;
      if (d0 < 225 && S.drove >= 225) toast('Sắp đủ 4 giờ lái liên tục, nên ghé trạm dừng nghỉ', 'bad');
      if (d0 < 270 && S.drove >= 270) fine(1000000, 'Lái quá 4 giờ liên tục');
    }
    if (nAt(b.s + b.dir * 90) > 0.3 && nAt(b.s) < 0.3)
      toast(
        RT.single
          ? 'Phía trước chỉ một làn chung hai chiều, không lan can, một bên là vực'
          : 'Đường hẹp phía trước, mỗi chiều một làn. Vào cua nhớ bấm còi',
        'bad',
        'slim',
        30000,
      );
    if (kmh > lim + 12) trip.sped += dt;
    const isl = tolls(dt, v);
    police(dt, v);
    F.rumble = v > 2 && RUM.some(q => Math.abs(q.s - b.s) < 5.5 && b.d * q.dir > 0);
    if (F.rumble && kmh > 65) {
      hurt(dt * 5);
      toast('Giảm tốc khi qua gờ', 'bad', 'rum', 6000);
    }
    if (b.heat > 0.68) toast('Phanh quá nóng, mất lực! Bật phanh hãm R và thả chân phanh', 'bad', 'heat', 9000);
    if (trip.on > 0) {
      if (Math.abs(b.ax) > 3.1 * sus) {
        hurt((Math.abs(b.ax) - 2.6) * dt * 4.5);
        toast('Phanh êm hơn, khách đang bị xô', 'bad', 'jerk');
      }
      if (Math.abs(b.ay) > 2.6 * sus) {
        hurt((Math.abs(b.ay) - 2.1) * dt * 5);
        toast('Vào cua nhanh quá, khách say xe', 'bad', 'turn');
      }
      if (kmh > lim + 12) {
        hurt(dt * 0.5);
        toast('Quá tốc độ cho phép ' + lim + ' km/h', 'bad', 'speed', 9000);
      }
      trip.comfort = Math.min(100, trip.comfort + dt * 0.06);
    }
    for (const c of CAMS)
      if ((lastS - c) * (b.s - c) < 0 && kmh > lim + 5)
        fine(kmh > lim + 20 ? 1500000 : 800000, 'Chạy ' + Math.round(kmh) + ' km/h trong vùng ' + lim);
    LIGHTS.forEach((s, k) => {
      const q = s - b.dir * 9,
        f0 = lastS + b.dir * 6,
        f1 = b.s + b.dir * 6;
      if ((f0 - q) * (f1 - q) < 0 && (f1 - f0) * b.dir > 0 && lightAt(k, ms) === 'r') {
        fine(1200000, 'Vượt đèn đỏ');
        hurt(4);
      }
    });
    lastS = b.s;
    const tc = traffic.collide(b);
    let hit = Math.max(b.hit, v > 0.5 ? tc : 0, isl || 0);
    hit = Math.max(hit, busContact(dt));
    if (hit > 0.8 && !(cool.hit > now())) {
      cool.hit = now() + 1200;
      b.dmg = Math.min(100, b.dmg + hit * 0.9);
      hurt(Math.min(25, 2 + hit * 2.2));
      toast(hit > 5 ? 'Va chạm mạnh!' : 'Quẹt xe rồi', 'bad');
      thud(hit > 5 ? 0.9 : 0.5);
    }
    const p = tripStop(),
      z = STOPS[p.i],
      end = trip.leg === trip.stops.length - 1;
    if (!served && F.door && inBay(z, trip.dir)) {
      boardT -= dt;
      if (boardT <= 0) {
        boardT = 0.3;
        if (trip.offLeft > 0) {
          trip.offLeft--;
          trip.on--;
          walk(false);
        } else if (trip.onLeft > 0) {
          trip.onLeft--;
          trip.on++;
          trip.earned += ticket(kmBetween(p.i, trip.to), S.up.lux);
          walk(true);
        } else {
          served = true;
          blip(660, 0.2, 0.08, 'sine');
        }
      }
    } else if (!served && !end && trip.leg > 0 && (b.s - z.s) * trip.dir > 130) {
      hurt(15);
      trip.leg++;
      const n = tripStop();
      trip.onLeft = n.on;
      trip.offLeft = trip.leg === trip.stops.length - 1 ? trip.on : Math.min(n.off, trip.on);
      toast('Bỏ qua bến ' + z.name + ', khách phàn nàn', 'bad');
    }
    const rs = RESTS.find(q => inBay(q, b.dir));
    if (rs && F.door && !rested[rs.name]) {
      rested[rs.name] = 1;
      S.drove = 0;
      trip.left -= 15;
      trip.comfort = Math.min(100, trip.comfort + 20);
      toast('Khách nghỉ 15 phút, dễ chịu hơn', 'good');
    }
    if (served && end && F.door) {
      served = false;
      nextLeg();
    }
  }
  function prompt() {
    if (!trip) return '';
    const p = tripStop(),
      z = STOPS[p.i],
      dist = (z.s - b.s) * trip.dir,
      k = touch ? { F: 'nút Cửa', G: 'G', T: 'nút Cứu hộ' } : { F: 'F', G: 'G', T: 'T' },
      end = trip.leg === trip.stops.length - 1;
    if (served) return 'Khách lên đủ. Nhấn ' + k.F + ' đóng cửa rồi xuất phát';
    if (inBay(z, trip.dir))
      return F.door
        ? trip.offLeft
          ? 'Khách đang xuống, còn ' + trip.offLeft
          : 'Khách đang lên, còn ' + trip.onLeft
        : 'Nhấn ' + k.F + ' mở cửa ' + (end ? 'trả khách' : 'đón khách');
    if (F.door) return 'Nhấn ' + k.F + ' đóng cửa để chạy';
    if (!F.eng && b.fuel > 0)
      return cranking
        ? 'Đang nổ máy…'
        : touch
          ? 'Nhấn Ga để nổ máy'
          : 'Nhấn K để nổ máy' + (F.hand ? ', rồi Space nhả phanh tay' : '');
    if (!b.rev && Math.abs(b.v) < 3) {
      if (S.gb && !b.mg) return 'Đang số N, ' + (touch ? 'nhấn Lên số' : 'bấm 1') + ' để vào số rồi đạp ga';
      if (S.gb && b.hint < 0) return 'Số ' + b.mg + ' cao quá nên xe không đi nổi, về số 1 hoặc 2 để lấy đà';
      if (!S.gb && b.neu) return 'Đang số N, bấm N lần nữa để vào lại số';
    }
    if (falling) return '';
    const lk = linkAt(b.s),
      foe = l =>
        traffic.list.some(
          v => v.kind !== 'bike' && v.dir !== b.dir && v.s > l[0] + 1 && v.s < l[1] - 1 && (v.s - b.s) * b.dir > 0,
        ) ||
        [...others.values()].some(o => o.s != null && o.dir !== b.dir && o.s > l[0] && o.s < l[1] && (o.s - b.s) * b.dir > 0);
    if (lk && foe(lk)) return 'Xe ngược chiều trong đoạn một làn, họ đang lùi về chỗ tránh. Chạy chậm lại';
    const nx =
      !lk &&
      LINKS.find(l => {
        const g = ((b.dir > 0 ? l[0] : l[1]) - b.s) * b.dir;
        return g > -6 && g < 45;
      });
    if (nx && foe(nx)) return 'Có xe ngược chiều, nép phải đợi ở chỗ tránh xe';
    const cs = copNext(),
      cr = cs && (b.s - cs) * trip.dir;
    if (cs && cr > -170)
      return copT > 0
        ? 'Đang kiểm tra giấy tờ…'
        : 'Cảnh sát ra hiệu: tấp sát lề phải và dừng ' + (cr < -30 ? 'sau ' + Math.round(-cr) + ' m' : 'ngay tại đây');
    const tq = RT.tolls.find(q => !trip.paid[q.s] && gateDist(q, b.dir) > 0 && gateDist(q, b.dir) < 170);
    if (tq)
      return Math.abs(b.d) < 3.75
        ? 'Trạm thu phí, làn ETC: chạy dưới 40 km/h để thanh chắn tự mở'
        : tollT > 0
          ? 'Đang trả tiền…'
          : gateDist(tq, b.dir) < 45
            ? 'Làn tiền mặt: dừng sát thanh chắn để trả ' + vnd(tq.fee)
            : 'Trạm thu phí: làn trái ETC không dừng, làn phải trả tiền mặt';
    if (b.fuel <= 0) return 'Hết dầu. Nhấn ' + k.T + ' gọi cứu hộ';
    if (b.dir !== trip.dir && Math.abs(b.v) < 1 && dist > 0) return 'Bạn đang quay ngược hướng tới ' + z.name;
    if (dist < -9 && end) return 'Đã qua ô đỗ, hãy lùi lại hoặc nhấn ' + k.T;
    if (dist < 230 && dist > -9)
      return bayOf(z, trip.dir) < 10
        ? Math.abs(b.d) < bayOf(z, trip.dir) - 1.55
          ? 'Trạm ' + z.name + ' bên phải, tấp sát lề vào ô vàng'
          : 'Dừng gọn trong ô vàng sát lề, còn ' + Math.max(0, Math.round(dist)) + ' m'
        : Math.abs(b.d) < 14
          ? (z.side ? '' : 'Bến ') + z.name + ' ở bên phải, giảm tốc và tấp vào ô vàng'
          : 'Dừng gọn trong ô vàng, còn ' + Math.max(0, Math.round(dist)) + ' m';
    const rs = RESTS.find(q => inBay(q, b.dir));
    if (rs && !rested[rs.name]) return 'Nhấn ' + k.F + ' cho khách nghỉ' + (touch ? '' : ', G để đổ dầu');
    if (F.hand && b.gas > 0.5) return 'Đang kéo phanh tay, nhấn Space để nhả';
    return '';
  }
  // Khách đi bộ giữa sân ga và cửa xe
  function doorPos() {
    const s = Math.sin(b.h),
      c = Math.cos(b.h);
    return [b.x + s * 7.8 - -1 * c * -1.5, b.z + c * 7.8 + 1.5 * s];
  }
  function spot(i) {
    const p = tripStop(),
      z = STOPS[p.i],
      q = road(
        z.s + trip.dir * (5 + (i % 6) * 1.1 - 6),
        trip.dir * ((bayOf(z, trip.dir) < 10 ? bayOf(z, trip.dir) + 2.4 : 27) + Math.floor(i / 6) * 0.9),
      );
    return [q.x, q.z, q.y + (bayOf(z, trip.dir) < 10 ? 0.13 : 0.2)];
  }
  function walk(on) {
    const i = on ? trip.onLeft : 6 + Math.floor(Math.random() * 18),
      a = spot(i),
      d = doorPos();
    walkers.push({ a: on ? a : [d[0], d[1], a[2]], b: on ? [d[0], d[1], a[2]] : a, t: 0, i });
  }
  const pm = new THREE.Matrix4();
  function peopleStep(dt) {
    let n = 0;
    const put = (x, y, z, h, i) => {
      if (n >= 40) return;
      pm.copy(M4(x, y, z, h));
      people.setMatrixAt(n++, pm);
    };
    if (trip && Math.abs(STOPS[tripStop().i].s - b.s) < 300) {
      const k = trip.onLeft,
        z = STOPS[tripStop().i],
        h = R.h[Math.round(z.s / DS)] - (trip.dir * Math.PI) / 2 + Math.PI;
      for (let i = 0; i < k; i++) {
        const p = spot(i);
        put(p[0], p[2], p[1], h + (i % 3) * 0.3, i);
      }
    }
    for (const w of walkers) {
      w.t += dt / 1.5;
      const t = Math.min(1, w.t);
      put(
        w.a[0] + (w.b[0] - w.a[0]) * t,
        w.a[2] + Math.abs(Math.sin(t * 14)) * 0.05,
        w.a[1] + (w.b[1] - w.a[1]) * t,
        Math.atan2(w.b[0] - w.a[0], w.b[1] - w.a[1]),
        w.i,
      );
    }
    walkers = walkers.filter(w => w.t < 1);
    people.count = n;
    people.instanceMatrix.needsUpdate = true;
  }

  // ---------- Đi dạo bằng xe riêng ----------
  const RO = new Cruise({
    $,
    S,
    F,
    scene,
    cam,
    mcam,
    gl,
    world,
    sky,
    keys,
    look,
    beam,
    bus: { model, cabin },
    setBox: v => setBox(v),
    save: () => save(),
    toast: (...a) => toast(...a),
    touch,
    calm,
    mctx: null,
    setT: (id, t) => setT(id, t),
    snd: () => (ac && ac.state === 'running' ? snd : null),
    listen,
    thud: v => thud(v),
    size: () => [W, H],
    playing: () => mode === 'roam' && !busy,
    mapOn: () => mapOn,
    bigMap: () => bigMap(),
  });
  function roam(spot) {
    // spot: {x, z, dir} hoặc hàm trả về chỗ bắt đầu
    if (busy) return;
    audioOn();
    document.body.classList.add('building');
    fade(() => {
      for (const m of cars.values()) scene.remove(m);
      cars.clear();
      traffic = new Traffic();
      for (const o of others.values()) scene.remove(o.m.g);
      others.clear();
      if (room) {
        sentIdle = true;
        room.presence({ n: S.nick, c: S.paint, p: null, tr: null, e: null }).catch(() => {});
      }
      model.g.visible = false;
      cabin.g.visible = false;
      people.count = 0;
      cop.visible = false;
      look.x = look.y = 0;
      mode = 'roam';
      RO.A.mctx = mctx;
      RM.build();
      RO.start(typeof spot === 'function' ? spot() : spot);
      show();
      setTimeout(() => document.body.classList.remove('building'), 700);
      toast(
        touch
          ? 'Giữ Ga để chạy, chạm Bản đồ để chọn chỗ tới'
          : 'Giữ W để chạy, A D để rẽ, ' + (RO.V.gear ? '1 đến 6 để sang số, ' : '') + 'C đổi góc nhìn, M mở bản đồ',
        'good',
      );
    });
  }
  function roamEnd() {
    fade(() => {
      RO.stop();
      model.g.visible = true;
      mode = 'menu';
      world.setRoute(S.route);
      world.water.visible = !!RT.delta;
      beam.intensity = 0;
      home();
      save();
      refit();
      show();
    });
  }

  // ---------- Vòng lặp ----------
  let last = now(),
    frameN = 0,
    uiAt = 0,
    fpsAt = 0,
    saveAt = 0,
    acc = 0,
    cy = 0,
    camH = 0,
    camP = new THREE.Vector3(),
    camInit = true,
    wxTold = false, // đã báo không lấy được thời tiết
    busy = false;
  function refit() {
    camInit = true;
    world.update(b, b.s, true);
  }
  function fade(f) {
    if (busy) return;
    busy = true;
    $('fade').classList.add('on');
    setTimeout(() => {
      f();
      setTimeout(() => {
        $('fade').classList.remove('on');
        busy = false;
      }, 120);
    }, 380);
  }
  function frame() {
    requestAnimationFrame(frame);
    const t = now(),
      dt = Math.min(0.1, (t - last) / 1000),
      ms = Date.now();
    last = t;
    frameN++;
    if (thumbs.length && mode === 'menu' && !busy) snap(thumbs.shift());
    const roaming = mode === 'roam',
      real = REAL.sky(S.sky || 0, ms, roaming ? RO.c : b, roaming), // giờ, mặt trời, thời tiết theo lựa chọn ở menu
      { hour, rain } = real,
      blink = t % 800 < 400;
    if (real.live) wxTold = false;
    if (real.failed && !wxTold && mode !== 'menu' && !busy) {
      wxTold = true;
      toast('Chưa lấy được thời tiết thật, tạm dùng mưa nắng của game', 'bad');
    }
    if (S.fps && t > fpsAt) {
      const q = DH.stat();
      fpsAt = t + 500;
      $('fps').textContent = `${q.fps} khung hình/giây${q.w ? `, nét ${Math.round(q.res * 100)}% (${q.w}×${q.h})` : ''}`;
    }
    if (roaming) return RO.frame(t, dt, ms, blink, real);
    if (mode === 'drive' && trip) {
      b.power = 1 + S.up.eng * 0.16;
      const inp = {
        gas: keys.gas,
        brake: keys.brake,
        steer: (keys.right ? 1 : 0) - (keys.left ? 1 : 0),
        hand: F.hand,
        ret: F.ret && F.eng,
        lock: F.door,
        off: !F.eng,
        wet: rain,
        cap: S.cap && !keys.boost ? capFor(b, S.capAdd) : 0,
        kick: keys.boost,
        mt: S.gb,
      };
      if (keys.gas && !F.eng && !F.door) crank();
      if (falling) {
        fallStep(dt);
        acc = 0;
      }
      acc += falling ? 0 : dt;
      while (acc > 1 / 120) {
        acc -= 1 / 120;
        stepBus(b, inp, 1 / 120);
        if (b.hit > 0.8) hitMax = Math.max(hitMax, b.hit);
      }
      b.hit = hitMax;
      hitMax = 0;
      F.brake = (b.brk > 0.05 && Math.abs(b.v) > 0.02) || (inp.brake && !b.rev) || F.door;
      F.rev = b.rev;
      if (b.fall && !falling) startFall();
      if (!falling) rules(dt, ms);
    } else {
      b.v = 0;
      F.brake = false;
      b.ax = b.ay = 0;
    }
    const buses =
      mode === 'drive'
        ? [{ dir: b.dir, s: b.s, d: b.d, v: b.v * b.dir, len: 12.4, w: Math.abs(Math.sin(b.h - R.h[b.idx])) * 5 }]
        : [];
    for (const o of others.values())
      if (o.s != null) buses.push({ dir: o.dir, s: o.s, d: o.d, v: o.v, len: 12.4, w: Math.abs(Math.sin(o.h - R.h[o.idx])) * 5 });
    trafficLead();
    traffic.step(
      Math.min(dt, 0.05),
      b.s,
      buses,
      typeof lead === 'string' ? 0 : Math.round((touch ? 18 : 30 - night.v * 12) * (RT.busy || 1) * Cruise.FEW[S.traf || 0]),
      ms,
    );
    heard.length = 0;
    const live = new Set();
    for (const v of traffic.list) {
      live.add(v.id);
      let m = cars.get(v.id);
      if (!m) {
        m = trafficMesh(v);
        cars.set(v.id, m);
        scene.add(m);
      }
      const p = road(v.s, v.d),
        g = grade(v.s) * v.dir;
      m.stop.visible = v.a < -1 || v.v < 0.1;
      m.position.set(p.x, p.y + 0.02, p.z);
      m.rotation.set(-Math.atan(g), p.h + (v.dir < 0 ? Math.PI : 0), 0, 'YXZ');
      heard.push({ id: v.id, kind: v.kind, x: p.x, y: p.y, z: p.z, h: p.h + (v.dir < 0 ? Math.PI : 0), v: v.v, a: v.a || 0 });
    }
    for (const [k, m] of cars)
      if (!live.has(k)) {
        scene.remove(m);
        cars.delete(k);
      }
    const mist = Math.max(RT.mist ? lerpKeys(RT.mist, b.s) : 0, real.mist),
      isDark = night.v > 0.35 || rain > 0.4 || mist > 0.45;
    if (wasNight !== isDark) {
      wasNight = isDark;
      F.light = isDark;
    }
    const wet = rain > 0.15;
    if (autoWip !== wet) {
      autoWip = wet;
      F.wip = wet;
    }
    netStep(t, dt, blink);
    if ((F.left || F.right) && mode === 'drive' && blink !== audioOn.b) {
      audioOn.b = blink;
      snd?.blink(blink);
    }
    const g = grade(b.s) * Math.cos(b.h - R.h[b.idx]),
      y = road(b.s).y - g * 3.1 + (falling ? falling.y : 0);
    model.pose(b.x, y, b.z, b.h, Math.atan(g), b.v, b.steer, F, dt, blink);
    model.body.rotation.x += (clamp(b.ax * 0.009, -0.04, 0.04) - model.body.rotation.x) * Math.min(1, dt * 5);
    model.body.rotation.z += (clamp(-b.ay * 0.012, -0.05, 0.05) - model.body.rotation.z) * Math.min(1, dt * 5);
    model.body.position.y = calm
      ? 0
      : Math.sin(t * 0.011) * Math.min(0.012, Math.abs(b.v) * 0.0006) +
        (F.rumble ? Math.sin(t * 0.09) * 0.022 : 0) +
        (F.eng && Math.abs(b.v) < 0.2 ? Math.sin(t * 0.07) * 0.0015 : 0);
    if (falling) model.g.rotateZ(falling.roll * falling.dir);
    peopleStep(dt);
    world.update(b, b.s);
    world.gates(
      g =>
        (mode === 'drive' &&
          trip?.paid[g.q.s] &&
          g.dir === b.dir &&
          gateDist(g.q, g.dir) < 26 &&
          gateDist(g.q, g.dir) > -18 &&
          Math.abs(Math.abs(b.d) - g.lane) < 1.9) ||
        [...traffic.list, ...buses.slice(mode === 'drive' ? 1 : 0)].some(o => {
          const e = (g.q.s + g.dir * 4 - o.s) * g.dir;
          return o.d * g.dir > 0 && Math.abs(Math.abs(o.d) - g.lane) < 1.6 && e < 15 && e > -8;
        }),
      dt,
    );
    world.lights(ms);
    model.g.updateMatrixWorld(true);
    const sh = Math.sin(b.h),
      ch = Math.cos(b.h);
    beam.position.set(b.x + sh * 9.2, y + 1.6, b.z + ch * 9.2);
    beam.target.position.set(b.x + sh * 40, y + 40 * g - 0.5, b.z + ch * 40);
    beam.intensity = F.light ? 260 * (0.25 + Math.max(night.v, mist * 0.4)) : 0;
    camera(t, dt, y);
    const inCab = mode === 'drive' && camMode === 0 && !falling;
    cabin.g.visible = inCab;
    sky.update(real, cam.position, { x: b.x + sh * 22, y, z: b.z + ch * 22 }, t / 1000, mist);
    if (inCab) cabin.update(b, F, dt, rain, F.wip, blink, limitAt(b.s));
    if (mode === 'drive' && frameN % 2 === 0) mirror(frameN % 4 === 0 ? 1 : -1);
    model.ext.visible = !inCab;
    model.wheels.forEach(w => {
      w.visible = !inCab;
    });
    DH.ve({
      gl,
      scene,
      cam,
      sky,
      t,
      dt,
      real,
      inside: inCab,
      ride: RIDES.coach,
      car: b,
      g: model.g,
      y,
      pitch: Math.atan(g),
    });
    audioStep(rain, dt);
    if (t > uiAt) {
      uiAt = t + 120;
      if (mode === 'drive') hud(hour, real);
    }
    if (t > saveAt) {
      saveAt = t + 5000;
      if (mode === 'drive') save();
    }
  }
  let hitMax = 0;
  function camera(t, dt, y) {
    if (!look.drag && t - look.at > 1800 && Math.abs(b.v) > 2) {
      look.x *= 1 - dt * 3;
      look.y *= 1 - dt * 3;
    }
    cam.clearViewOffset();
    const fwd = new THREE.Vector3(Math.sin(b.h), 0, Math.cos(b.h));
    if (mode !== 'drive') {
      const a = b.h + 0.62 + (calm ? 0 : Math.sin(t / 9000) * 0.35),
        r = 15.5,
        cx = b.x + fwd.x * 4.4,
        cz = b.z + fwd.z * 4.4;
      cam.position.set(cx + Math.sin(a) * r, y + 3.3, cz + Math.cos(a) * r);
      cam.lookAt(cx, y + 2.1, cz);
      cam.fov = 44;
      if (W > 860) cam.setViewOffset(W, H, -Math.min(270, W * 0.19), 0, W, H);
      cam.updateProjectionMatrix();
      return;
    }
    const turn = clamp(b.steer * -0.9, -0.35, 0.35) * (camMode === 0 ? 0.55 : 0);
    if (falling) {
      const p = road(falling.s + falling.dir * 12, -1);
      cam.position.set(p.x, p.y + 5, p.z);
      cam.lookAt(b.x, y + 1.5, b.z);
      cam.fov = 60;
      camInit = true;
    } else if (camMode === 0) {
      const p = EYE.clone().applyMatrix4(model.body.matrixWorld);
      cam.position.copy(p);
      cam.quaternion
        .setFromRotationMatrix(model.body.matrixWorld)
        .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.1 + look.y, Math.PI + look.x + turn, 0, 'YXZ')));
      cam.fov = W < H ? 72 : 60;
    } else if (camMode === 1) {
      if (camInit) {
        camH = b.h;
        cy = y;
        camInit = false;
      }
      camH += wrapA(b.h + (b.rev && b.v < -0.5 ? 0 : 0) - camH) * (1 - Math.exp(-2.6 * dt));
      cy += (y - cy) * (1 - Math.exp(-5 * dt));
      const a = camH + look.x,
        r = 17;
      cam.position.set(b.x + fwd.x * 3 - Math.sin(a) * r, cy + 6 - look.y * 9, b.z + fwd.z * 3 - Math.cos(a) * r);
      cam.lookAt(b.x + fwd.x * 6, cy + 2.4, b.z + fwd.z * 6);
      cam.fov = 56;
    } else {
      cam.position.set(b.x + fwd.x * 9.25, y + 1.25 + grade(b.s) * b.dir * 9, b.z + fwd.z * 9.25);
      cam.rotation.set(Math.atan(grade(b.s) * b.dir) - 0.03 + look.y, b.h + Math.PI + look.x, 0, 'YXZ');
      cam.fov = 66;
    }
    cam.updateProjectionMatrix();
  }
  // Gương: dựng cảnh phía sau vào góc canvas rồi chép sang gương (CSS lật ngang)
  const mctx = { 1: $('mirL').getContext('2d'), [-1]: $('mirR').getContext('2d') };
  function mirror(side) {
    model.ext.visible = true;
    model.wheels.forEach(w => {
      w.visible = true;
    });
    const cv = cabin.g.visible;
    cabin.g.visible = false;
    const r = sky.rain.visible;
    sky.rain.visible = false;
    mcam.position.copy(new THREE.Vector3(side * 1.62, 2.45, 8.6).applyMatrix4(model.body.matrixWorld));
    mcam.quaternion
      .setFromRotationMatrix(model.body.matrixWorld)
      .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.12, side * -0.16, 0, 'YXZ')));
    mcam.updateMatrixWorld();
    const pr = gl.getPixelRatio(),
      auto = gl.shadowMap.autoUpdate;
    gl.shadowMap.autoUpdate = false;
    gl.setScissorTest(true);
    gl.setViewport(0, 0, 150, 230);
    gl.setScissor(0, 0, 150, 230);
    gl.render(scene, mcam);
    mctx[side].drawImage(gl.domElement, 0, gl.domElement.height - 230 * pr, 150 * pr, 230 * pr, 0, 0, 150, 230);
    gl.setScissorTest(false);
    gl.setViewport(0, 0, W, H);
    gl.shadowMap.autoUpdate = auto;
    cabin.g.visible = cv;
    sky.rain.visible = r;
  }

  // ---------- Giao diện ----------
  const setT = (id, t) => {
    if ($(id).textContent !== String(t)) $(id).textContent = t;
  };
  // Bản đồ lớn: xem cả tuyến hoặc phóng gần quanh xe
  let mapOn = false,
    mapZoom = 0; // 0 = cả tuyến, 1..4 = quanh xe, gần dần
  function bigMap(v = !mapOn) {
    mapOn = v;
    if (v && mode === 'roam') {
      RO.view = null;
      $('mapOut').disabled = $('mapIn').disabled = false;
    }
    $('bigmap').hidden = !v;
    $('gpsBtn').setAttribute('aria-expanded', v);
    if (v) drawMap();
  }
  function drawMap() {
    if (mode === 'roam') return RO.drawMap();
    const cv = $('mapView'),
      pr = Math.min(2, devicePixelRatio),
      w = cv.clientWidth,
      h = cv.clientHeight;
    if (!w) return;
    if (cv.width !== Math.round(w * pr) || cv.height !== Math.round(h * pr)) {
      cv.width = Math.round(w * pr);
      cv.height = Math.round(h * pr);
    }
    const c = cv.getContext('2d');
    c.setTransform(pr, 0, 0, pr, 0, 0);
    c.fillStyle = '#dfe6d8';
    c.fillRect(0, 0, w, h);
    c.lineJoin = c.lineCap = 'round';
    let a,
      k,
      ox,
      oz,
      sx = w / 2,
      sy = h / 2;
    const e = R.N - 1;
    if (mapZoom) {
      a = b.h - Math.PI;
      k = [0.35, 0.7, 1.4, 2.6][mapZoom - 1];
      ox = b.x;
      oz = b.z;
      sy = h * 0.62;
    } else {
      // xoay cho tuyến nằm dọc theo cạnh dài của khung
      a = -Math.atan2(R.z[e] - R.z[0], R.x[e] - R.x[0]) - (h > w ? Math.PI / 2 : 0);
      let x0 = 1e9,
        x1 = -1e9,
        y0 = 1e9,
        y1 = -1e9;
      const s = Math.sin(a),
        q = Math.cos(a);
      for (let i = 0; i <= e; i += 10) {
        const x = R.x[i] * q - R.z[i] * s,
          y = R.x[i] * s + R.z[i] * q;
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
      k = Math.min((w - 110) / (x1 - x0), (h - 110) / (y1 - y0));
      const mx = (x0 + x1) / 2,
        my = (y0 + y1) / 2;
      ox = mx * q + my * s;
      oz = -mx * s + my * q;
    }
    const sn = Math.sin(a),
      cs = Math.cos(a),
      P = (x, z) => [sx + ((x - ox) * cs - (z - oz) * sn) * k, sy + ((x - ox) * sn + (z - oz) * cs) * k];
    const line = (i0, i1, wd, st, d = 0) => {
      c.beginPath();
      for (let i = i0; ; i = Math.min(i1, i + 8)) {
        const p = d ? road(i * DS, d) : { x: R.x[i], z: R.z[i] };
        c.lineTo(...P(p.x, p.z));
        if (i >= i1) break;
      }
      c.lineWidth = wd;
      c.strokeStyle = st;
      c.stroke();
    };
    if (RT.path) TN.drawMap(c, P, k, mapZoom);
    else if (RT.delta) line(0, e, 190 * k, '#a9cfd6', 215);
    const rw = mapZoom ? Math.max(6, 20 * k) : 7;
    line(0, e, rw + 4, '#8d9a8f');
    line(0, e, rw, '#fff');
    const p = tripStop(),
      z = STOPS[p.i],
      g = clamp(Math.round(z.s / DS), 0, e);
    if ((g - b.idx) * trip.dir > 0) line(Math.min(b.idx, g), Math.max(b.idx, g), rw * 0.6, '#0e8fa0');
    const dot = (s, d, r, f) => {
      const q = road(s, d),
        t = P(q.x, q.z);
      c.beginPath();
      c.arc(t[0], t[1], r, 0, 7);
      c.fillStyle = f;
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = '#fff';
      c.stroke();
      return t;
    };
    const tag = (t, text, f, up) => {
      c.font = '700 17px "Barlow Condensed",Arial';
      const l = c.measureText(text).width + 14,
        x = clamp(t[0] - l / 2, 4, w - l - 4),
        y = clamp(t[1] + (up ? -38 : 14), 4, h - 28);
      if (t[0] < -40 || t[0] > w + 40 || t[1] < -40 || t[1] > h + 40) return;
      c.fillStyle = f;
      c.beginPath();
      c.roundRect(x, y, l, 24, 5);
      c.fill();
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.fillText(text, x + l / 2, y + 18);
    };
    LIGHTS.forEach((s, n) => dot(s, 0, 5, { r: '#e0281b', y: '#e0a100', g: '#1f9a4c' }[lightAt(n, Date.now())]));
    for (const s of CAMS) dot(s, 0, 5, '#10201f');
    for (const q of RT.tolls) tag(dot(q.s, 0, 6, '#8a4b12'), 'Thu phí', '#8a4b12', !RT.delta);
    for (const v of mapZoom ? traffic.list : []) dot(v.s, v.d, Math.max(3, 1.6 * k), '#7b8783').length;
    if (RT.path) TN.mapNames(c, P, mapZoom, w, h);
    const zs = [...STOPS, ...RESTS].sort((x, y) => x.s - y.s);
    zs.forEach((q, i) => {
      const f = q === z ? '#c8271c' : q.rest ? '#17603a' : '#1f4fa3';
      q.t = dot(q.s, mapZoom ? b.dir * bayOf(q, b.dir) : 0, 8, f);
      tag(q.t, q.short || q.name, f, i % 2 === 0);
    });
    for (const o of others.values())
      if (o.s != null) {
        const t = P(o.x, o.z);
        c.beginPath();
        c.arc(t[0], t[1], 7, 0, 7);
        c.fillStyle = '#7a3b8f';
        c.fill();
        tag(t, o.name, '#7a3b8f', true);
      }
    const m = P(b.x, b.z);
    c.save();
    c.translate(m[0], m[1]);
    c.rotate(a - b.h + Math.PI);
    c.beginPath();
    c.moveTo(0, -15);
    c.lineTo(11, 13);
    c.lineTo(0, 7);
    c.lineTo(-11, 13);
    c.closePath();
    c.fillStyle = '#c8271c';
    c.fill();
    c.lineWidth = 2.5;
    c.strokeStyle = '#fff';
    c.stroke();
    c.restore();
  }
  $('gpsBtn').onclick = () => {
    bigMap();
    $('gpsBtn').blur();
  };
  $('mapClose').onclick = () => bigMap(false);
  const zoom = v => {
    if (mode === 'roam') {
      document.activeElement?.blur();
      return v === mapZoom ? null : RO.zoomMap(v > mapZoom ? 1 : -1);
    }
    mapZoom = clamp(v, 0, 4);
    $('mapOut').disabled = mapZoom === 0;
    $('mapIn').disabled = mapZoom === 4;
    $('mapAll').setAttribute('aria-pressed', mapZoom === 0);
    document.activeElement?.blur();
    drawMap();
  };
  $('mapIn').onclick = () => zoom(mapZoom + 1);
  $('mapOut').onclick = () => zoom(mapZoom - 1);
  $('mapAll').onclick = () => (mode === 'roam' ? RO.mapAll() : zoom(mapZoom ? 0 : 2));
  $('mapView').addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      if (now() > (zoom.t || 0)) {
        zoom.t = now() + 220;
        zoom(mapZoom + (e.deltaY < 0 ? 1 : -1));
      }
    },
    { passive: false },
  );
  addEventListener('keydown', e => {
    if (e.code === 'Escape' && mapOn) bigMap(false);
  });
  function hud(hour, real) {
    if (mapOn) drawMap();
    const p = tripStop();
    if (!p) return;
    const z = STOPS[p.i],
      km = Math.max(0, Math.round(((z.s - b.s) * trip.dir * SCALE) / 1000)),
      kmText = RT.path ? TN.far((z.s - b.s) * trip.dir) : km + ' km',
      v = Math.round(Math.abs(b.v) * 3.6),
      lim = limitAt(b.s);
    setT(
      'nextStop',
      (trip.leg === trip.stops.length - 1 ? 'Tới ' : trip.leg ? 'Ghé ' : 'Đón khách ') + (RT.path ? z.short : z.name),
    );
    setT(
      'nextInfo',
      'Còn ' + kmText + ', ' + trip.on + ' khách, ' + (trip.left >= 0 ? 'còn ' + hm(trip.left) : 'trễ ' + hm(-trip.left)),
    );
    $('comfort').style.transform = `scaleX(${trip.comfort / 100})`;
    setT('comfortText', 'Độ êm ái ' + Math.round(trip.comfort) + '%, lái liên tục ' + hm(S.drove));
    $('here').hidden = !RT.path;
    if (RT.path) setT('here', (RT.road || 'Quốc lộ 91') + ', ' + TN.whereAt(b.s));
    setT('prompt', prompt());
    $('spd').firstChild.textContent = v;
    $('spd').classList.toggle('over', v > lim + 5);
    setT('lim', lim);
    $('lim').classList.toggle('auto', !!S.cap);
    $('lim').dataset.cap = keys.boost ? 'VỌT' : S.capAdd ? 'GIỮ ' + (S.capAdd > 0 ? '+' : '−') + Math.abs(S.capAdd) : 'GIỮ';
    setT(
      'gear',
      b.rev
        ? 'Số R'
        : (S.gb ? b.mg : v >= 1 && b.gear)
          ? 'Số ' + (S.gb ? b.mg : b.gear) + (b.low || b.hint < 0 ? ' ▼' : b.hint > 0 ? ' ▲' : '')
          : 'Số N',
    );
    setT(
      'fuel',
      'Dầu ' +
        Math.round(b.fuel) +
        ' lít' +
        (b.dmg > 3 ? ', hỏng ' + Math.round(b.dmg) + '%' : '') +
        (b.heat > 0.5 ? ', phanh nóng' : ''),
    );
    setT(
      'clock',
      String(Math.floor(hour)).padStart(2, '0') +
        ':' +
        String(Math.floor((hour % 1) * 60)).padStart(2, '0') +
        ', ' +
        real.text +
        ', ' +
        vnd(S.money),
    );
    const c = $('gps').getContext('2d'),
      k = 1.15;
    c.fillStyle = '#dfe6d8';
    c.fillRect(0, 0, 360, 260);
    c.save();
    c.translate(180, 180);
    c.rotate(b.h - Math.PI);
    c.scale(1, 1);
    const X = q => (q - b.x) * k,
      Z = q => (q - b.z) * k,
      i0 = Math.max(0, b.idx - 160),
      i1 = Math.min(R.N - 1, b.idx + 160),
      line = (a, e, w, s) => {
        c.beginPath();
        for (let i = a; i <= e; i += 3) c.lineTo(X(R.x[i]), Z(R.z[i]));
        c.lineWidth = w;
        c.strokeStyle = s;
        c.stroke();
      };
    c.lineJoin = c.lineCap = 'round';
    if (RT.path) TN.gps(c, X, Z, k, b.s);
    line(i0, i1, 26, '#9aa79b');
    line(i0, i1, 20, '#ffffff');
    const e = clamp(Math.round(z.s / DS), i0, i1),
      a = b.idx;
    if ((e - a) * trip.dir > 0) line(Math.min(a, e), Math.max(a, e), 10, '#0e8fa0');
    for (const q of [...STOPS, ...RESTS])
      if (Math.abs(q.s - b.s) < 320) {
        const w = road(q.s, b.dir * (bayOf(q, b.dir) - 2.4));
        c.fillStyle = q === z ? '#c8271c' : q.rest ? '#17603a' : '#1f4fa3';
        c.beginPath();
        c.arc(X(w.x), Z(w.z), 13, 0, 7);
        c.fill();
      }
    c.fillStyle = '#7a3b8f';
    for (const o of others.values())
      if (o.s != null) {
        c.beginPath();
        c.arc(X(o.x), Z(o.z), 9, 0, 7);
        c.fill();
      }
    c.restore();
    c.fillStyle = '#c8271c';
    c.beginPath();
    c.moveTo(180, 160);
    c.lineTo(194, 196);
    c.lineTo(180, 188);
    c.lineTo(166, 196);
    c.closePath();
    c.fill();
    c.fillStyle = '#10201f';
    c.fillRect(0, 0, 360, 44);
    c.fillStyle = '#fff';
    c.font = '700 30px "Barlow Condensed",Arial';
    c.textAlign = 'left';
    c.fillText(z.short, 14, 32);
    c.textAlign = 'right';
    c.fillText(kmText, 346, 32);
  }
  function show() {
    $('menu').hidden = mode !== 'menu';
    $('hud').hidden = mode !== 'drive' && mode !== 'roam';
    document.body.classList.toggle('roam', mode === 'roam');
    bigMap(false);
    $('quit').textContent = mode === 'roam' ? 'Về menu' : 'Hủy chuyến';
    $('mapAll').textContent = mode === 'roam' ? 'Cả bản đồ' : 'Cả tuyến';
    document.querySelector('#pad [data-t=tow]').textContent = mode === 'roam' ? 'Về đường' : 'Cứu hộ';
    if (mode === 'roam') $('here').hidden = true;
    $('result').hidden = mode !== 'result';
    people.visible = mode === 'drive';
    if (mode !== 'drive') cop.visible = false;
    RUM = rumbles();
    if (mode === 'menu') menu();
    document.activeElement?.blur();
  }
  function menu() {
    const z = STOPS[S.at];
    $('where').textContent = (z.curb ? 'Đang ở trạm ' : z.side ? 'Đang ở ' : 'Đang ở bến xe ') + z.name;
    const st = [
      ['Ví', vnd(S.money)],
      ['Số chuyến', S.trips],
      ['Đánh giá', S.trips ? (S.stars / S.trips).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' sao' : 'Chưa có'],
    ];
    $('stats').replaceChildren(
      ...st.map(([k, v]) => {
        const d = el('div');
        d.append(el('dt', '', k), el('dd', '', v));
        return d;
      }),
    );
    trips = makeTrips(S.at, S.seed, S.up.lux);
    [...$('routes').children].forEach((q, i) => q.setAttribute('aria-pressed', i === S.route));
    $('routeNote').textContent = RT.note;
    $('trips').replaceChildren(
      ...trips.map(t => {
        const li = el('li'),
          via = t.stops.slice(1, -1).map(p => STOPS[p.i].name),
          n = t.stops.reduce((a, p) => a + p.on, 0),
          q = el('button', '', 'Chạy chuyến'),
          s = el('span');
        q.type = 'button';
        q.onclick = () => start(t);
        s.append(
          t.km.toLocaleString('vi-VN') +
            ' km, ' +
            hm(t.mins) +
            ', ' +
            n +
            ' khách' +
            (via.length ? ', ghé ' + via.join(', ') : '') +
            ' · ',
          el('span', 'pay', vnd(t.pay)),
        );
        li.append(el('b', '', STOPS[t.to].name), s, q);
        return li;
      }),
    );
    const f = TANK - b.fuel,
      fc = f * FUEL,
      dc = b.dmg * FIX,
      sb = (t, c, fn) => {
        const q = el('button', '', t);
        q.type = 'button';
        q.disabled = c < 1000 || S.money <= 0;
        q.onclick = fn;
        return q;
      };
    $('service').replaceChildren(
      sb(fc < 1000 ? 'Bình dầu đã đầy' : 'Đổ đầy dầu, ' + vnd(Math.min(fc, Math.max(0, S.money))), fc, () => {
        const c = Math.min(fc, S.money);
        S.money -= c;
        b.fuel += c / FUEL;
        save();
        menu();
      }),
      sb(dc < 1000 ? 'Xe không hỏng' : 'Sửa xe, ' + vnd(Math.min(dc, Math.max(0, S.money))), dc, () => {
        const c = Math.min(dc, S.money);
        S.money -= c;
        b.dmg -= c / FIX;
        save();
        menu();
      }),
    );
    $('ups').replaceChildren(
      ...Object.entries(UPS).map(([k, [n, d, c]]) => {
        const l = S.up[k],
          li = el('li'),
          q = el('button', '', l > 2 ? 'Tối đa' : vnd(c[l]));
        q.type = 'button';
        q.disabled = l > 2 || S.money < c[l];
        q.onclick = () => {
          S.money -= c[l];
          S.up[k]++;
          save();
          menu();
        };
        li.append(el('b', '', n + ' cấp ' + l + '/3'), el('span', '', d), q);
        return li;
      }),
    );
    $('stroll').textContent = S.roam ? 'Đi dạo tiếp chỗ đang đứng' : 'Lên xe đi dạo';
    rides();
    [...$('skies').children].forEach((q, i) => q.setAttribute('aria-checked', i === (S.sky || 0)));
    [...$('looks').children].forEach((q, i) => q.setAttribute('aria-checked', i === DH.look));
    $('lookNote').textContent = LOOKS[DH.look][1];
    [...$('paints').children].forEach((q, i) => q.setAttribute('aria-checked', i === S.paint));
  }
  const home = () => park(S.at, S.at === STOPS.length - 1 ? -1 : 1);
  ROUTES.forEach((t, i) => {
    const q = el('button', '', t.name);
    q.type = 'button';
    q.onclick = () => {
      if (i === S.route) return;
      fade(() => {
        S.fuel = b.fuel;
        S.dmg = b.dmg;
        S.ats = { ...S.ats, [S.route]: S.at };
        S.route = i;
        S.at = S.ats[i] || 0;
        world.setRoute(i);
        for (const o of others.values()) scene.remove(o.m.g);
        others.clear();
        traffic = new Traffic();
        home();
        save();
        refit();
        show();
      });
    };
    $('routes').append(q);
  });
  Cruise.SPOTS.forEach(([n, f]) => {
    const q = el('button', '', n);
    q.type = 'button';
    q.onclick = () => roam(f);
    $('spots').append(q);
  });
  // Chọn xe để đi dạo: ảnh nhỏ chụp thẳng từ mô hình trong game nên đổi màu là ảnh đổi theo
  const thumbs = [],
    cards = {},
    rideNow = () => (RIDES[S.ride] ? S.ride : 'sedan'),
    wantThumb = k => {
      if (!thumbs.includes(k)) thumbs.push(k);
    };
  for (const [k, r] of Object.entries(RIDES)) {
    const q = el('button'),
      c = el('canvas');
    q.type = 'button';
    q.setAttribute('role', 'radio');
    c.width = 300;
    c.height = 186;
    c.setAttribute('aria-hidden', 'true');
    q.append(c, el('span', '', r.n));
    q.onclick = () => {
      S.ride = k;
      save();
      menu();
    };
    cards[k] = { q, c };
    $('rides').append(q);
  }
  let photo = null;
  function snap(k) {
    // chụp trong vòng khung hình, cảnh menu vẽ đè lên ngay sau đó nên không bị chớp
    if (!photo) {
      const s = new THREE.Scene(),
        d = new THREE.DirectionalLight('#fff4e0', 3.2),
        h = new THREE.HemisphereLight('#e6f1ff', '#8d8474', 2.4);
      d.position.set(4, 7, 6);
      s.background = new THREE.Color('#d9d3c6');
      s.add(d, h);
      photo = { s, cam: new THREE.PerspectiveCamera(24, 300 / 186, 0.1, 90) };
    }
    const m = k === 'coach' ? null : RO.ride(k),
      o = m ? m.g : ((photo.bus ||= new BusModel(S.paint, true)), photo.bus.paint(S.paint, true), photo.bus.g),
      [r, x, y, z] = { sedan: [9.6, 0, 0.6, 1.5], coach: [23.5, 0, 1.75, 3.05], moto: [4.75, 0, 0.88, 0.52] }[k],
      a = 0.95;
    o.visible = true;
    o.position.set(0, 0, 0);
    o.rotation.set(0, 0, 0);
    if (m) {
      m.inside(false);
      m.body.rotation.set(0, 0, 0);
      m.pose(0, 0, 0, 0, 0, 0, 0, {}, 1, false, 0);
      if (m.in) m.in.visible = true;
    }
    photo.s.add(o);
    photo.cam.position.set(x + Math.sin(a) * r, y + r * 0.17, z + Math.cos(a) * r);
    photo.cam.lookAt(x, y, z);
    o.updateMatrixWorld(true);
    const pr = gl.getPixelRatio(),
      au = gl.shadowMap.autoUpdate,
      tm = gl.toneMapping;
    gl.shadowMap.autoUpdate = false;
    gl.toneMapping = THREE.NoToneMapping; // ảnh xe trong menu không đổi theo trời
    gl.setScissorTest(true);
    gl.setViewport(0, 0, 300, 186);
    gl.setScissor(0, 0, 300, 186);
    DH.still(SCAR.env(gl));
    gl.render(photo.s, photo.cam);
    DH.still();
    const g = cards[k].c.getContext('2d');
    g.drawImage(gl.domElement, 0, gl.domElement.height - 186 * pr, 300 * pr, 186 * pr, 0, 0, 300, 186);
    gl.setScissorTest(false);
    gl.setViewport(0, 0, W, H);
    gl.shadowMap.autoUpdate = au;
    gl.toneMapping = tm;
    photo.s.remove(o);
    cards[k].done = paintOf(k);
  }
  const paintOf = k => (k === 'moto' ? S.moto || 0 : k === 'coach' ? S.paint || 0 : S.car || 0);
  function rides() {
    const k = rideNow(),
      r = RIDES[k],
      L = k === 'moto' ? MOTO.PAINTS : k === 'coach' ? PAINTS : SCAR.PAINTS;
    for (const [n, o] of Object.entries(cards)) {
      o.q.setAttribute('aria-checked', n === k);
      if (o.done !== paintOf(n)) wantThumb(n);
    }
    $('rideNote').textContent = r.t;
    $('carPaints').replaceChildren(
      ...L.map(([c, n, bed], i) => {
        const q = el('button', '', k === 'coach' && bed ? 'Giường nằm' : '');
        q.type = 'button';
        if (k === 'coach' && bed) q.dataset.bed = '';
        q.style.setProperty('--c', c);
        q.setAttribute('role', 'radio');
        q.setAttribute('aria-label', n);
        q.setAttribute('aria-checked', i === paintOf(k));
        q.title = n;
        q.onclick = () => {
          if (k === 'coach') {
            S.paint = i;
            model.paint(i, true);
            cabin.style(i);
            sentIdle = false;
          } else S[k === 'moto' ? 'moto' : 'car'] = i;
          save();
          menu();
        };
        return q;
      }),
    );
    [...$('flows').children].forEach((q, i) => q.setAttribute('aria-checked', i === (S.traf || 0)));
    $('flowNote').textContent = FLOWS[S.traf || 0][1] + '.';
  }
  FLOWS.forEach(([n], i) => {
    const q = el('button', '', n);
    q.type = 'button';
    q.setAttribute('role', 'radio');
    q.onclick = () => {
      setFlow(i);
      menu();
    };
    $('flows').append(q);
  });
  REAL.SKIES.forEach(([n], i) => {
    const q = el('button', '', n);
    q.type = 'button';
    q.setAttribute('role', 'radio');
    q.onclick = () => {
      S.sky = i;
      save();
      menu();
    };
    $('skies').append(q);
  });
  // Mức hình ảnh: điện thoại, máy tính bảng luôn dùng bản nhẹ nên không có mục này
  const LOOKS = [
    ['Tự động', 'Đủ hiệu ứng. Máy không kịp thì tự giảm độ nét, chữ và bảng số vẫn nét.'],
    ['Đẹp nhất', 'Đủ hiệu ứng, lúc nào cũng vẽ nét nhất.'],
    ['Nhẹ', 'Bỏ soi gương, bóng kẽ, tia nắng, nhòe chuyển động, màu phim. Dành cho máy yếu.'],
  ];
  DH.look = LOOKS[S.look] ? S.look : 0;
  $('looksBox').hidden = touch;
  LOOKS.forEach(([n], i) => {
    const q = el('button', '', n);
    q.type = 'button';
    q.setAttribute('role', 'radio');
    q.onclick = () => {
      S.look = DH.look = i;
      save();
      menu();
    };
    $('looks').append(q);
  });
  $('fps').hidden = !S.fps;
  $('stroll').onclick = () => roam(() => (S.roam && isFinite(S.roam.x + S.roam.z + S.roam.h) ? S.roam : Cruise.SPOTS[0][1]()));
  PAINTS.forEach(([c, n, bed], i) => {
    const q = el('button');
    q.type = 'button';
    if (bed) q.dataset.bed = '';
    q.style.setProperty('--c', c);
    q.setAttribute('role', 'radio');
    q.setAttribute('aria-label', n);
    q.onclick = () => {
      S.paint = i;
      model.paint(i, true);
      cabin.style(i);
      save();
      sentIdle = false;
      menu();
    };
    $('paints').append(q);
  });
  for (const q of $('gbox').children)
    q.onclick = () => {
      setBox(+q.dataset.g);
      q.blur();
    };
  $('gbox').lastElementChild.textContent = 'Số sàn (' + NG + ' số)';
  document.body.classList.toggle('mt', !!S.gb);
  for (const q of $('gbox').children) q.setAttribute('aria-checked', +q.dataset.g === (S.gb || 0));
  $('nick').value = S.nick;
  $('nick').oninput = e => {
    S.nick = e.target.value.trim().slice(0, 14) || 'Tài xế';
    save();
  };
  $('nick').onchange = () => {
    sentIdle = false;
  };
  const toMenu = () =>
    fade(() => {
      trip = null;
      mode = 'menu';
      S.fuel = b.fuel;
      S.dmg = b.dmg;
      park(S.at, S.at === STOPS.length - 1 ? -1 : 1);
      save();
      refit();
      show();
    });
  let sure = 0;
  $('quit').onclick = () => {
    if (mode === 'roam') {
      $('quit').blur();
      return roamEnd();
    }
    if (now() > sure) {
      sure = now() + 4000;
      $('quit').textContent = 'Bấm lần nữa để hủy';
      setTimeout(() => {
        $('quit').textContent = 'Hủy chuyến';
      }, 4000);
      $('quit').blur();
      return;
    }
    sure = 0;
    toMenu();
  };
  $('resOk').onclick = () =>
    fade(() => {
      park(S.at, S.at === STOPS.length - 1 ? -1 : 1);
      mode = 'menu';
      refit();
      show();
    });

  (async () => {
    try {
      await Promise.race([
        Promise.all([
          document.fonts.load('700 40px "Barlow Condensed"', 'ĐÀ LẠT'),
          document.fonts.load('800 40px "Barlow Condensed"', 'BẾN XE'),
        ]),
        new Promise(r => setTimeout(r, 2500)),
      ]);
    } catch {}
    // vẽ lại các bảng đã tạo trước khi có phông chữ
    for (const [t, d] of [
      [TEX.face, drawFacades(false)],
      [TEX.lit, drawFacades(true)],
    ]) {
      const c = t.image;
      d(c.getContext('2d'), c.width, c.height);
      t.needsUpdate = true;
    }
    TN.redraw();
    for (const k in busTex) delete busTex[k];
    model.paint(S.paint, true);
    await new Promise(r => setTimeout(r, 30));
    resize();
    park(S.at, S.at === STOPS.length - 1 ? -1 : 1);
    const u = S.run;
    if (u && u.trip && u.trip.stops?.[u.trip.leg] && isFinite(u.x + u.z + u.h)) {
      trip = { paid: {}, toll: 0, cops: {}, sped: 0, seed: 1, ...u.trip };
      const f = b.fuel,
        d = b.dmg;
      b = newBus(clamp(u.s, 5, R.len - 5), u.dir, u.d);
      b.x = u.x;
      b.z = u.z;
      b.h = u.h;
      b.idx = null;
      track(b);
      b.fuel = f;
      b.dmg = d;
      lastS = b.s;
      F.hand = true;
      mode = 'drive';
      toast('Tiếp tục chuyến đang chạy. Nhấn K nổ máy, Space nhả phanh tay', 'good');
      if (touch) F.hand = false;
    }
    refit();
    show();
    if (news) $('where').textContent = news + $('where').textContent;
    $('load').remove();
    last = now();
    frame();
  })();
}
