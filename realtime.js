// Giờ, mặt trời, thời tiết của mọi lựa chọn ở mục Trời; giờ thật và thời tiết thật là lựa chọn số 4. Nạp sau core.js. Không đụng DOM lúc nạp nên thử được bằng node.
// Trục của game: x tăng về phía tây, z tăng về phía bắc, y hướng lên.
const REAL = (() => {
  const D = Math.PI / 180;
  // Vĩ độ, kinh độ từng bến của các tuyến không dựng theo tọa độ thật, cùng thứ tự với ROUTES và stops trong core.js
  const PLACES = [
    [
      [10.78, 106.7], // TP. Hồ Chí Minh
      [10.94, 107.14], // Dầu Giây
      [11.55, 107.81], // Bảo Lộc
      [11.94, 108.44], // Đà Lạt
    ],
    [
      [10.03, 105.79], // Ninh Kiều
      [10.08, 105.74], // Bình Thủy
      [10.11, 105.62], // Ô Môn
      [10.27, 105.53], // Thốt Nốt
    ],
    [
      [16.06, 108.21], // Đà Nẵng
      [16.11, 108.13], // Nam Ô
      [16.24, 108.08], // Lăng Cô
    ],
    [
      [22.82, 104.98], // Hà Giang
      [23.12, 105.14], // Yên Minh
      [23.28, 105.36], // Đồng Văn
      [23.16, 105.41], // Mèo Vạc
    ],
    [
      [22.34, 103.84], // Sa Pa
      [22.32, 103.63], // Tam Đường
      [22.4, 103.46], // Lai Châu
    ],
    [
      [22.95, 105.68], // Bảo Lạc
      [22.88, 105.8], // Xuân Trường
    ],
    [
      [11.72, 109.2], // Vĩnh Hy
      [11.8, 109.18], // Bình Tiên
    ],
    [
      [16.1, 108.3], // Bãi Bụt
      [16.12, 108.27], // Đỉnh Bàn Cờ
    ],
  ];
  const known = new Map(); // tuyến -> bảng nội suy, chỉ tính một lần

  // Giờ Việt Nam, không phụ thuộc múi giờ của máy
  const hour = ms => (ms / 3600000 + 7) % 24;

  // Hướng mặt trời ở một nơi: up, east, north là vectơ đơn vị; alt là độ cao tính bằng độ. Sai số chừng 0,01 độ.
  function sun(ms, lat, lon) {
    const d = ms / 864e5 - 10957.5, // số ngày kể từ trưa 1/1/2000 (UTC)
      g = (357.529 + 0.98560028 * d) * D,
      L = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * D,
      e = (23.439 - 3.6e-7 * d) * D,
      ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)),
      dec = Math.asin(Math.sin(e) * Math.sin(L)),
      H = (280.46062 + 360.98564737 * d + lon) * D - ra,
      f = lat * D,
      up = Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(H);
    return {
      up,
      east: -Math.cos(dec) * Math.sin(H),
      north: Math.cos(f) * Math.sin(dec) - Math.sin(f) * Math.cos(dec) * Math.cos(H),
      alt: Math.asin(up) / D,
    };
  }

  // Xe đang ở đâu ngoài đời. free: đang đi dạo, bản đồ dựng theo tọa độ thật.
  // turn: góc xoay hướng mặt trời, vì trục của các tuyến còn lại không trùng hướng bắc thật
  function spot(x, z, s, free) {
    const L = free ? null : PLACES[ROUTES.indexOf(RT)];
    if (!L) return { ...TN.ungeo(x, z), turn: 0 };
    let q = known.get(RT);
    if (!q) {
      const a = L[0],
        b = L[L.length - 1],
        p = road(STOPS[0].s),
        r = road(STOPS[STOPS.length - 1].s);
      q = {
        lat: STOPS.map((o, i) => [o.s, L[i][0]]),
        lon: STOPS.map((o, i) => [o.s, L[i][1]]),
        turn: wrapA(Math.atan2(r.x - p.x, r.z - p.z) - Math.atan2((a[1] - b[1]) * Math.cos(a[0] * D), b[0] - a[0])),
      };
      known.set(RT, q);
    }
    return { lat: lerpKeys(q.lat, s), lon: lerpKeys(q.lon, s), turn: q.turn };
  }

  // Vectơ mặt trời theo trục của game
  function toGame(q, turn) {
    const c = Math.cos(turn),
      s = Math.sin(turn);
    return { x: -q.east * c + q.north * s, y: q.up, z: q.east * s + q.north * c };
  }

  // ---------- Thời tiết quan trắc: bản tin METAR của sân bay, lấy từ metar.vatsim.net ----------
  const MIN = 60000;
  // Tải về, chờ tối đa 8 nhịp 1 giây. Lúc dựng bản đồ máy có thể đứng hơn 8 giây, các nhịp bị dồn lại thành một
  // nên trả lời đã về vẫn kịp đọc; đếm bằng AbortSignal.timeout thì hết hạn oan.
  async function load(url, kind) {
    const stop = new AbortController();
    let n = 0;
    const tick = setInterval(() => ++n >= 8 && stop.abort(), 1000);
    try {
      const r = await fetch(url, { signal: stop.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r[kind]();
    } finally {
      clearInterval(tick);
    }
  }
  // Mã sân bay: [vĩ độ, kinh độ]
  const PORTS = {
    VVTS: [10.82, 106.66], // Tân Sơn Nhất
    VVCT: [10.08, 105.71], // Cần Thơ
    VVDN: [16.04, 108.2], // Đà Nẵng
    VVPB: [16.4, 107.7], // Phú Bài
    VVDL: [11.75, 108.37], // Liên Khương
    VVCR: [12.0, 109.22], // Cam Ranh
    VVNB: [21.22, 105.81], // Nội Bài
  };

  // Đọc một dòng METAR. t: giờ hiện tại (ms), để biết bản tin thuộc tháng nào. Không đọc được thì trả về null.
  function readMetar(line, t) {
    const m = /^(?:(?:METAR|SPECI|COR) )*(VV[A-Z]{2}) (\d\d)(\d\d)(\d\d)Z (.*)$/.exec(line.trim().replace(/=$/, ''));
    if (!m || / NIL\b/.test(line)) return null;
    const d = new Date(t);
    let at = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), +m[2], +m[3], +m[4]);
    if (at - t > 864e5) at = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, +m[2], +m[3], +m[4]);
    let rain = 0,
      cloud = 0,
      mist = 0,
      storm = false,
      vis = 9999;
    // phần sau NOSIG, BECMG, TEMPO là dự báo, không phải quan sát
    for (const q of m[5].split(/ (?:NOSIG|BECMG|TEMPO|RMK)\b/)[0].split(' ')) {
      let r;
      if ((r = /^(FEW|SCT|BKN|OVC)(?:\d{3}|\/{3})/.exec(q)))
        cloud = Math.max(cloud, { FEW: 0.15, SCT: 0.35, BKN: 0.75, OVC: 1 }[r[1]]);
      else if (/^VV(?:\d{3}|\/{3})$/.test(q)) cloud = 1;
      else if (/^\d{4}(?:NDV)?$/.test(q)) vis = Math.min(vis, +q.slice(0, 4));
      else if ((r = /^([-+]?)((?:TS|SH|DZ|RA|GR|GS)+)$/.exec(q))) {
        if (r[2].includes('TS')) storm = true;
        if (r[2].includes('RA')) rain = Math.max(rain, { '-': 0.4, '': 0.7, '+': 1 }[r[1]]);
        else if (r[2].includes('DZ')) rain = Math.max(rain, { '-': 0.15, '': 0.25, '+': 0.4 }[r[1]]);
      } else if (/^(?:BC|MI|PR|FZ)?FG$/.test(q)) mist = Math.max(mist, /^(?:BC|MI|PR)/.test(q) ? 0.25 : 0.6);
    }
    if (!rain && vis < 5000) mist = Math.max(mist, (1 - vis / 5000) * 0.6);
    if (rain) cloud = Math.max(cloud, 0.6);
    return { id: m[1], at, rain, cloud, mist, storm };
  }

  const mt = { list: new Map(), next: 0, busy: false, tried: false }; // mã sân bay -> bản tin mới nhất
  // Một lần hỏi lấy đủ các sân bay. 10 phút hỏi lại, lỗi thì 2 phút sau thử lại.
  async function askMetar(t) {
    if (mt.busy || t < mt.next) return;
    mt.busy = true;
    try {
      const L = (await load('https://metar.vatsim.net/' + Object.keys(PORTS).join(), 'text'))
        .split('\n')
        .map(q => readMetar(q, t))
        .filter(q => q && PORTS[q.id]);
      if (!L.length) throw new Error('thiếu dữ liệu');
      for (const q of L) if (!(mt.list.get(q.id)?.at > q.at)) mt.list.set(q.id, q);
      mt.next = t + 10 * MIN;
    } catch {
      mt.next = t + 2 * MIN;
    }
    mt.busy = false;
    mt.tried = true;
  }

  // ---------- Thời tiết, lấy từ open-meteo.com ----------
  // Mã thời tiết WMO: [các mã, chữ hiện ban ngày, chữ hiện ban đêm, mưa 0..1, sương mù 0..1]
  const CODES = [
    [[0, 1], 'nắng', 'trời quang', 0, 0],
    [[2], 'ít mây', 'ít mây', 0, 0],
    [[3], 'nhiều mây', 'nhiều mây', 0, 0],
    [[45, 48], 'sương mù', 'sương mù', 0, 0.6],
    [[51, 53, 55, 56, 57], 'mưa phùn', 'mưa phùn', 0.25, 0],
    [[61, 66, 80], 'mưa nhỏ', 'mưa nhỏ', 0.4, 0],
    [[63, 81], 'mưa vừa', 'mưa vừa', 0.7, 0],
    [[65, 67, 82], 'mưa to', 'mưa to', 1, 0],
    [[95, 96, 99], 'mưa dông', 'mưa dông', 1, 0],
  ];
  const kindOf = code => CODES.find(q => q[0].includes(code)) || CODES[1];
  const km = (p, lat, lon) => Math.hypot((p.lat - lat) * 110.6, (p.lon - lon) * 111.3 * Math.cos(p.lat * D));
  const wx = { val: null, at: 0, lat: 0, lon: 0, next: 0, busy: false, failed: false }; // val: { rain, cloud, mist }
  const cur = { t: 0, lat: 0, lon: 0, live: false, settle: true, rain: 0, cloud: 0.3, mist: 0 }; // giá trị đang hiện, đổi từ từ theo thời tiết mới
  const wxOk = (t, p) => !!wx.val && t - wx.at < 120 * MIN && km(p, wx.lat, wx.lon) < 20;

  // Mô hình dự báo hay báo mưa phùn và nhiều mây khi trời đang nắng, nên phải lọc lại. Các ngưỡng đã đối chiếu với
  // bản tin sân bay. H: phần hourly của Open-Meteo, t: giờ hiện tại (ms). Thiếu số liệu thì ném lỗi.
  const MODELS = ['ecmwf_ifs025', 'gfs_seamless', 'icon_seamless', 'jma_seamless'];
  function sift(H, t) {
    let i = 0;
    H.time.forEach((q, k) => {
      if (Math.abs(q * 1000 - t) < Math.abs(H.time[i] * 1000 - t)) i = k;
    });
    const get = n => H[n]?.[i] ?? null,
      mm = MODELS.map(m => get('precipitation_' + m)).filter(v => v != null),
      [low, mid, high] = ['low', 'mid', 'high'].map(n => get(`cloud_cover_${n}_best_match`)),
      vis = get('visibility_best_match');
    if (!(Math.abs(H.time[i] * 1000 - t) < 90 * MIN) || !mm.length || (low ?? mid ?? high) == null)
      throw new Error('thiếu dữ liệu');
    const wet = mm.filter(v => v >= 0.5), // ít nhất 2 mô hình cùng báo thì mới tin là mưa
      mean = wet.reduce((a, v) => a + v, 0) / wet.length,
      rain = wet.length < 2 ? 0 : mean < 1 ? 0.25 : mean < 2.5 ? 0.4 : mean < 7.5 ? 0.7 : 1;
    return {
      rain,
      cloud: clamp(Math.max(low / 100, (mid * 0.7) / 100, (high * 0.2) / 100, rain ? 0.6 : 0), 0, 1), // mây cao mỏng, nắng vẫn xuyên qua
      mist: !rain && vis != null && vis < 1000 ? 0.6 : 0,
    };
  }

  // Hỏi lại sau 15 phút hoặc khi xe đi xa hơn 10 km. Chỉ gửi tọa độ xe trong game, làm tròn 2 chữ số.
  async function ask(t, p) {
    if (wx.busy || t < wx.next) return;
    if (wx.val && t - wx.at < 15 * MIN && km(p, wx.lat, wx.lon) < 10) return;
    wx.busy = true;
    try {
      const o = await load(
        `https://api.open-meteo.com/v1/forecast?latitude=${p.lat.toFixed(2)}&longitude=${p.lon.toFixed(2)}` +
          '&hourly=precipitation,cloud_cover_low,cloud_cover_mid,cloud_cover_high,visibility' +
          `&models=best_match,${MODELS.join()}&past_hours=1&forecast_hours=3&timeformat=unixtime`,
        'json',
      );
      const val = sift(o.hourly, t);
      Object.assign(wx, { val, at: t, lat: p.lat, lon: p.lon, next: t + MIN / 3, failed: false });
    } catch {
      wx.next = t + 2 * MIN;
      wx.failed = true;
    }
    wx.busy = false;
  }

  // Chọn nguồn theo chỗ xe: cách sân bay tới 15 km thì theo METAR, từ 25 km thì theo Open-Meteo, ở giữa thì trộn dần.
  // Open-Meteo hỏng thì METAR dùng được tới 60 km. Không có nguồn nào thì trả về null.
  function pick(t, p) {
    let d = Infinity,
      near = null;
    for (const q of mt.list.values()) {
      const k = km(p, ...PORTS[q.id]);
      if (t - q.at <= 90 * MIN && k < d) {
        d = k;
        near = q;
      }
    }
    const M = wxOk(t, p) ? wx.val : null,
      w = !near ? 0 : M ? clamp((25 - d) / 10, 0, 1) : d < 60 ? 1 : 0;
    if (!w) return M && { ...M, storm: false, from: 'model' };
    const mix = n => (w < 1 ? M[n] + (near[n] - M[n]) * w : near[n]);
    return {
      rain: mix('rain'),
      cloud: mix('cloud'),
      mist: mix('mist'),
      storm: near.storm && w >= 0.5,
      from: w < 1 ? 'mix' : 'metar',
    };
  }

  // Chữ hiện ra, tính từ giá trị đang vẽ nên chữ và hình luôn khớp nhau
  function words({ rain, cloud, mist }, day, storm) {
    if (rain >= 0.1)
      return storm ? 'mưa dông' : rain < 0.3 ? 'mưa phùn' : rain < 0.55 ? 'mưa nhỏ' : rain < 0.85 ? 'mưa vừa' : 'mưa to';
    return mist >= 0.3 ? 'sương mù' : cloud >= 0.5 ? 'nhiều mây' : cloud >= 0.25 ? 'ít mây' : day ? 'nắng' : 'trời quang';
  }

  // Giờ, mặt trời và thời tiết ở chỗ xe o đang đứng.
  // live: đang có thời tiết thật; failed: không lấy được nên đang dùng mưa ngẫu nhiên của game;
  // from: nguồn đang dùng, 'metar', 'mix' (trộn hai nguồn), 'model' (Open-Meteo) hoặc 'game'
  function now(ms, o, free) {
    const F = api.fake,
      t = Date.now();
    if (F?.ms) ms = F.ms;
    const p = spot(o.x, o.z, o.s, free),
      q = sun(ms, p.lat, p.lon);
    if (F?.code == null) {
      askMetar(t);
      ask(t, p);
    }
    const k = F?.code != null && kindOf(F.code),
      W = k ? null : pick(t, p),
      live = !!(k || W),
      wild = live ? 0 : rainAt(ms),
      to = k
        ? { rain: k[3], mist: k[4], cloud: F.cloud ?? [0.05, 0.2, 0.5][F.code] ?? 0.95 }
        : W || { rain: wild, mist: 0, cloud: 0.3 + wild * 0.6 },
      gap = t - cur.t;
    // vừa bật hoặc vừa nhảy sang chỗ khác thì hiện ngay, cho tới khi hai nguồn trả lời xong
    if (gap > 5000 || km(p, cur.lat, cur.lon) > 5) cur.settle = true;
    const jump = k || cur.settle || (live && !cur.live);
    for (const n of ['rain', 'cloud', 'mist']) cur[n] = jump ? to[n] : cur[n] + clamp(to[n] - cur[n], -gap / 20000, gap / 20000);
    if (mt.tried && !mt.busy && !wx.busy && (wx.failed || wxOk(t, p))) cur.settle = false;
    Object.assign(cur, { t, live, lat: p.lat, lon: p.lon });
    return {
      hour: hour(ms),
      dir: toGame(q, p.turn),
      alt: q.alt,
      rain: cur.rain,
      cloud: cur.cloud,
      mist: cur.mist,
      text: k
        ? k[q.alt > 0 ? 1 : 2]
        : live
          ? words(cur, q.alt > 0, W.storm)
          : wild > 0.15
            ? 'mưa'
            : q.alt > 0
              ? 'nắng'
              : 'trời quang',
      live,
      failed: !live && mt.tried && wx.failed,
      from: W ? W.from : 'game',
    };
  }

  // Các lựa chọn ở mục Trời: [tên, giờ, mưa, mây, đường đã ướt sẵn]. Số 0 là giờ chung của game, số 4 là giờ và thời tiết thật.
  // Máy người chơi lưu số thứ tự, nên thêm lựa chọn mới thì để cuối danh sách.
  const SKIES = [
      ['Giờ chung'],
      ['Buổi sáng', 7.6, 0, 0.2, 0],
      ['Hoàng hôn', 17.25, 0, 0.35, 0],
      ['Buổi tối', 20.5, 0, 0.15, 0],
      ['Giờ và thời tiết thật'],
      ['Sau cơn mưa', 16.85, 0, 0.3, 1],
      ['Trời mưa', 14, 0.7, 0.95, 1],
    ],
    DAY0 = Date.UTC(2026, 11, 30, 17); // 0 giờ ngày 31/12/2026 ở Việt Nam, ngày cố định để mỗi lựa chọn lúc nào cũng ra một màu trời
  // Trời theo lựa chọn k. Các lựa chọn có giờ sẵn chỉ dùng khi đi dạo (free), chạy chuyến thì theo giờ chung.
  // soak: 1 là đường ướt và có vũng sẵn, 0 là khô hẳn, không có thì đường tự ướt dần khi mưa và khô dần khi tạnh
  function sky(k, ms, o, free) {
    if (k === 4) return now(ms, o, free);
    const q = free && SKIES[k]?.length > 1 ? SKIES[k] : null,
      h = q ? q[1] : clockAt(ms),
      rain = q ? q[2] : rainAt(ms),
      cloud = q ? q[3] : 0.2 + rain * 0.7,
      // ngày của giờ chung dài từ 5 giờ 24 đến 18 giờ 36, co lại cho khớp lúc mặt trời mọc và lặn ngoài đời
      real = q ? h : Math.abs(h - 12) < 6.6 ? 11.96 + (h - 12) * 0.87 : 23.96 + ((h < 12 ? h + 24 : h) - 24) * 1.16,
      p = spot(o.x, o.z, o.s, free),
      s = sun(DAY0 + real * 36e5, p.lat, p.lon);
    return {
      hour: h,
      dir: toGame(s, p.turn),
      alt: s.alt,
      rain,
      cloud,
      mist: 0,
      soak: q?.[4],
      text: words({ rain, cloud, mist: 0 }, s.alt > 0),
    };
  }

  // fake: ép giờ và thời tiết để thử, gõ trong bảng điều khiển của trình duyệt.
  // Ví dụ REAL.fake = { ms: Date.parse('2026-12-31T17:15+07:00'), code: 0 }, thêm cloud: 0..1 nếu muốn
  const api = { PLACES, SKIES, hour, sun, spot, toGame, readMetar, now, sky, fake: null };
  return api;
})();
if (typeof module !== 'undefined') module.exports.REAL = REAL;
