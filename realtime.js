// Giờ thật và thời tiết thật (S.sky === 4). Nạp sau core.js. Không đụng DOM lúc nạp nên thử được bằng node.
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

  // Giờ, mặt trời và thời tiết ở chỗ xe o đang đứng
  function now(ms, o, free) {
    if (api.fake?.ms) ms = api.fake.ms;
    const p = spot(o.x, o.z, o.s, free),
      q = sun(ms, p.lat, p.lon),
      rain = rainAt(ms);
    return {
      hour: hour(ms),
      dir: toGame(q, p.turn),
      alt: q.alt,
      rain,
      cloud: 0.3,
      mist: 0,
      text: rain > 0.15 ? 'mưa' : q.alt > 0 ? 'nắng' : 'trời quang',
    };
  }

  // fake: ép giờ để thử, gõ trong bảng điều khiển của trình duyệt, ví dụ REAL.fake = { ms: Date.parse('2026-12-31T17:15+07:00') }
  const api = { PLACES, hour, sun, spot, toGame, now, fake: null };
  return api;
})();
if (typeof module !== 'undefined') module.exports.REAL = REAL;
