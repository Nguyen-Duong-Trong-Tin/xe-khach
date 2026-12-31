// Tuyến Thốt Nốt, tỷ lệ 1:1 theo tọa độ thật. Nạp sau core.js. Mọi thứ của tuyến này nằm trong TN để không đụng các tuyến khác.
// town.js dựng cảnh, còn core.js, world.js và game.js chỉ rẽ sang TN khi RT.path có dữ liệu.
// Vị trí ghi "gps" lấy từ tọa độ công bố của chính địa điểm đó: trạm xe buýt CT-01-03, cầu, ngân hàng, bệnh viện, nhà thờ, trường học.
// Vị trí ghi "ước" suy ra từ thứ tự đường trong bảng giá đất, tên khu vực và số nhà. Muốn chỉnh chỗ nào thì sửa số ở đây:
// s là mét tính từ đầu tuyến (cầu Cần Thơ Bé), side: 1 là phía sông Hậu (bên phải khi đi Long Xuyên), -1 là phía đồng.
const TN = (() => {
  const GY = 3; // cao độ nền đất hai bên đường
  // Tim đường: trung bình tọa độ các trạm xe buýt ở hai chiều (wikiroutes.info) và các cây cầu (wikimapia.org)
  const PATH = [
    [10.2195, 105.55247],
    [10.2215, 105.55255],
    [10.22668, 105.55275],
    [10.2327, 105.55177],
    [10.23665, 105.55094],
    [10.24103, 105.54994],
    [10.24471, 105.54914],
    [10.24906, 105.54822],
    [10.25205, 105.54765],
    [10.25784, 105.54547],
    [10.26307, 105.54108],
    [10.26475, 105.53968],
    [10.26654, 105.53812],
    [10.26785, 105.53703],
    [10.26915, 105.53598],
    [10.26986, 105.53434],
    [10.27077, 105.53146],
    [10.2748, 105.52956],
    [10.27799, 105.52756],
    [10.28022, 105.52531],
    [10.28215, 105.52334],
    [10.28361, 105.5218],
    [10.28565, 105.51978],
    [10.2899, 105.51542],
    [10.29236, 105.51304],
    [10.29399, 105.51159],
    [10.29596, 105.50982],
    [10.2982, 105.50815],
    [10.30101, 105.50615],
    [10.30327, 105.50502],
    [10.30611, 105.50358],
    [10.30755, 105.5022],
    [10.3079, 105.5011],
    [10.3082, 105.49801],
    [10.31022, 105.49242],
    [10.31359, 105.48808],
    [10.32398, 105.48816],
    [10.3252, 105.4882],
  ];
  // Đổi tọa độ ra mét. Trục z chỉ hướng bắc, trục x chỉ hướng tây.
  const geo = (lat, lon) => ({ x: -(lon - 105.55247) * 109540, z: (lat - 10.2195) * 110600 });
  const ungeo = (x, z) => ({ lat: 10.2195 + z / 110600, lon: 105.55247 - x / 109540 });
  const riverAt = s => lerpKeys(RT.river, s);
  const brAt = (s, r = 0) => RT.bridges.find(q => Math.abs(q.s - s) < q.L + r);
  function load(k) {
    // k: số thứ tự tuyến, hoặc chính dữ liệu tuyến (chế độ đi dạo)
    RT = typeof k === 'object' ? k : ROUTES[k];
    setLinks();
    SCALE = RT.scale;
    // tim đường: nối các tọa độ, chia mỗi 2 m, bo tròn hướng đi rồi dựng lại
    const pts = RT.path.map(q => geo(...q)),
      h = [];
    let left = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i],
        b = pts[i + 1],
        l = Math.hypot(b.x - a.x, b.z - a.z),
        hd = Math.atan2(b.x - a.x, b.z - a.z);
      for (let u = left; u < l; u += DS) h.push(hd);
      left = left + Math.ceil((l - left) / DS) * DS - l;
    }
    const [b0, b1] = RT.hb || [34, 22],
      H = boxBlur(boxBlur(h, b0), b1),
      N = H.length,
      x = [pts[0].x],
      z = [pts[0].z];
    for (let i = 1; i < N; i++) {
      x.push(x[i - 1] + Math.sin(H[i - 1]) * DS);
      z.push(z[i - 1] + Math.cos(H[i - 1]) * DS);
    }
    R = { N, len: (N - 1) * DS, x, z, h: H, y: new Array(N).fill(GY), cv: H.map((v, i) => -((H[i + 1] ?? v) - v) / DS) };
    (RT.build || buildMap)();
    const rise = s => {
      let y = GY;
      for (const q of RT.bridges) {
        const r = q.r || q.h * 24;
        y = Math.max(y, GY + q.h * smooth((q.L + r - Math.abs(s - q.s)) / r));
      }
      return y;
    };
    R.y = boxBlur(
      R.y.map((_, i) => rise(i * DS)),
      RT.blur,
    );
    STOPS = RT.stops;
    RESTS = RT.rests;
    ZONES = [...STOPS.filter(q => q.side), ...RESTS];
    LIGHTS = RT.lights;
    CAMS = RT.cams;
    LIMITS = RT.limits;
    TOWNS = RT.towns;
  }

  function buildMap() {
    const at = (lat, lon) => {
      const p = geo(lat, lon);
      return locate(p.x, p.z).s;
    };
    const CTB = at(10.224, 105.5526),
      CN = at(10.2441, 105.5492),
      CTN = at(10.2698549, 105.5343354),
      MT = at(10.2759, 105.529) + 14,
      TU = at(10.28361, 105.52167),
      BL = at(10.29111, 105.51417),
      BO = at(10.298195, 105.5081463),
      TM = at(10.30812, 105.4995),
      CS = at(10.3239796, 105.4881557),
      END = R.len;
    const BV = at(10.264746, 105.539684),
      TT = at(10.27077, 105.53146),
      LL = at(10.2694145, 105.5332561) - 4,
      NTH = LL + 140,
      LT = CS - 210,
      KM0 = 50.889 - CS / 1000; // cầu Cái Sắn là Km 50+889
    RT.K = { CTB, CN, CTN, MT, TU, BL, BO, TM, CS, BV, TT, LL, NTH, LT, KM0 };
    RT.bridges = [
      // gps
      { name: 'Cầu Cần Thơ Bé', s: CTB, L: 30, h: 4, big: true },
      { name: 'Cầu Cái Ngãi', s: CN, L: 18, h: 2.4 },
      { name: 'Cầu Thốt Nốt', s: CTN, L: 28, h: 3, r: 58, big: true },
      { name: 'Cầu Trà Uối', s: TU, L: 18, h: 2.6 },
      { name: 'Cầu Bằng Lăng', s: BL, L: 20, h: 3 },
      { name: 'Cầu Bò Ót', s: BO, L: 24, h: 3.4 },
      { name: 'Cầu Trại Mai', s: TM, L: 18, h: 2.6 },
      { name: 'Cầu Cái Sắn', s: CS, L: 40, h: 4.8, big: true },
    ];
    // Đường ngang: w nửa bề rộng mặt đường, L chiều sâu dựng cảnh. Lê Lợi có tọa độ, các đường khác ước theo thứ tự
    RT.streets = [
      { n: 'Mai Văn Bộ', s: CTB + 62, side: -1, w: 2.8, L: 260 },
      { n: 'Nguyễn Trọng Quyền', s: 2230, side: -1, w: 2.8, L: 260 },
      { n: 'Tuyến tránh QL91', s: CN + 150, side: -1, w: 5.5, L: 330, plain: true },
      { n: 'Bến đò Trung Kiên', s: CN + 330, side: 1, w: 2.6, L: 300 },
      { n: 'Lộ Sân Banh', s: BV - 380, side: 1, w: 2.6, L: 260 },
      { n: 'Lộ Ông Ba', s: BV + 215, side: 1, w: 2.8, L: 300 },
      { n: 'Bạch Đằng', s: CTN + 62, side: 1, w: 3, L: 250 },
      { n: 'Lê Lợi', s: LL, side: 1, w: 4.4, L: 330, fence: true },
      { n: 'Lê Lợi (ĐT 921)', s: LL, side: -1, w: 4.4, L: 330 },
      { n: 'Nguyễn Thái Học', s: NTH, side: 1, w: 5, L: 300 },
      { n: 'Nguyễn Thái Học', s: NTH, side: -1, w: 4.6, L: 230 },
      { n: 'Nguyễn Trung Trực', s: TT + 52, side: 1, w: 3.6, L: 230 },
      { n: 'Trưng Nữ Vương', s: TT + 60, side: -1, w: 3.2, L: 230 },
      { n: 'Nguyễn Công Trứ', s: TT + 162, side: 1, w: 3.6, L: 200 },
      { n: 'Đường 30 Tháng 4', s: TT + 196, side: -1, w: 4, L: 230 },
      { n: 'Sư Vạn Hạnh', s: TT + 318, side: -1, w: 3.6, L: 280 },
      { n: 'Phan Đình Giót', s: TT + 396, side: 1, w: 3.4, L: 170 },
      { n: 'Lê Thị Tạo', s: MT + 26, side: 1, w: 4.6, L: 60 },
      { n: 'Nguyễn Hữu Cảnh', s: MT + 150, side: -1, w: 5, L: 330 },
      { n: 'Nguyễn Thị Lưu', s: TU + 150, side: -1, w: 2.8, L: 300 },
      { n: 'Tuyến tránh QL91', s: TU + 420, side: -1, w: 5.5, L: 330, plain: true },
      { n: 'Thới Thuận – Thạnh Lộc', s: BO - 210, side: -1, w: 3.6, L: 330 },
      { n: 'Vào KCN Thốt Nốt', s: at(10.3148454, 105.4920423) - 20, side: 1, w: 5.5, L: 330, plain: true },
      { n: 'Quốc lộ 80', s: LT, side: -1, w: 5.6, L: 330, plain: true },
    ];
    RT.ltt = [LL, MT + 10, 195]; // Lê Thị Tạo: qua trường THCS, nhà thờ, bưu điện (gps) rồi nhập vào quốc lộ ở Mũi Tàu
    RT.lttD = s => {
      const t = clamp((s - RT.ltt[0]) / (RT.ltt[1] - RT.ltt[0]), 0, 1);
      return 22 + (RT.ltt[2] - 22) * (1 - t ** 5.5);
    };
    RT.river = [
      [0, 2000],
      [2800, 1400],
      [4300, 900],
      [BV, 650],
      [CTN, 520],
      [NTH, 470],
      [TT + 300, 335],
      [MT, 250],
      [TU, 250],
      [BL, 260],
      [BO, 330],
      [BO + 1000, 620],
      [TM, 720],
      [TM + 750, 1100],
      [CS, 1600],
    ]; // sông Hậu cách tim đường bao nhiêu mét, ước
    RT.isle = [3600, TU + 200]; // cù lao Tân Lộc bên kia nhánh sông
    // Trạm đón khách: đúng chỗ trạm xe buýt thật (gps)
    const halt = (n, lat, lon) => ({ n, s: at(lat, lon) }),
      S = (name, short, s) => ({ name, short, s, curb: true });
    RT.stops = [
      S('Cầu Cần Thơ Bé', 'Cần Thơ Bé', at(10.22668, 105.55275)),
      S('Sân vận động', 'Sân vận động', at(10.25205, 105.54765)),
      S('Bệnh viện Thốt Nốt', 'Bệnh viện', BV),
      S('Co.opmart Thốt Nốt', 'Co.opmart', at(10.26915, 105.53598)),
      S('Trung tâm Thốt Nốt', 'Trung tâm', TT),
      S('THPT Thốt Nốt', 'THPT', at(10.28565, 105.51978)),
      S('Bò Ót', 'Bò Ót', at(10.30101, 105.50615)),
      S('Công ty Hải Sáng', 'Hải Sáng', at(10.30611, 105.50358)),
      { name: 'Bến xe Lộ Tẻ', short: 'Bến xe Lộ Tẻ', s: at(10.31359, 105.48808), side: 1 },
    ];
    // Các trạm xe buýt còn lại chỉ dựng biển
    RT.halts = [
      halt('MẦM NON TRUNG KIÊN', 10.2327, 105.55177),
      halt('CAFE MỸ DUYÊN', 10.23665, 105.55094),
      halt('NGHĨA TRANG LIỆT SĨ', 10.24103, 105.54994),
      halt('PCCC THỐT NỐT', 10.24906, 105.54822),
      halt('CỬA HÀNG TÂN TIẾN', 10.25784, 105.54547),
      halt('BAN CHQS THỐT NỐT', 10.26307, 105.54108),
      halt('NHÀ THIẾU NHI', 10.2748, 105.52956),
      halt('TÒA ÁN NHÂN DÂN', 10.27799, 105.52756),
      halt('TRUNG TÂM VĂN HÓA', 10.28022, 105.52531),
      halt('CÂY XĂNG ĐIỆN HIỀN 1', 10.2899, 105.51542),
      halt('CÔNG TY HIỆP THANH', 10.29399, 105.51159),
      halt('CÔNG TY NÔNG SẢN', 10.30327, 105.50502),
      halt('THACO THỐT NỐT', 10.31022, 105.49242),
    ];
    RT.lights = [NTH, MT + 26, LT];
    RT.police = [CN + 700, BL + 260];
    RT.cams = [1700, TU + 640];
    RT.boards = [1150, BV - 620, MT + 330, BO + 1180, TM + 420];
    RT.limits = [
      [0, 60],
      [920, 80],
      [1280, 60],
      [BV - 640, 50],
      [MT + 470, 60],
      [BL + 60, 80],
      [BO - 420, 50],
      [BO + 560, 60],
      [TM + 60, 80],
      [TM + 900, 60],
      [LT - 380, 50],
    ];
    RT.towns = [
      [0, 920, 'ribbon'],
      [1280, BV - 640, 'ribbon'],
      [BV - 640, MT + 470, 'town'],
      [MT + 470, BL + 60, 'ribbon'],
      [BL + 330, BO - 420, 'ribbon'],
      [BO - 420, BO + 560, 'town'],
      [BO + 560, TM - 30, 'ribbon'],
      [TM + 420, LT - 380, 'ribbon'],
      [LT - 380, END, 'town'],
    ];
    RT.park = [MT - 2000, MT + 10]; // công viên dọc quốc lộ, Mũi Tàu tới Trà Cui: 2 km, 111 trụ đèn trang trí, 315 cây
    // Cầu Vàm Cống (gps): đường dẫn chéo qua quốc lộ theo hướng tây nam
    {
      const V = geo(10.317033, 105.504122);
      let best = 9,
        s = TM;
      for (let q = TM - 300; q < TM + 1100; q += 4) {
        const p = road(q),
          e = Math.abs(wrapA(Math.atan2(V.x - p.x, V.z - p.z) + Math.PI / 4));
        if (e < best) {
          best = e;
          s = q;
        }
      }
      const C = road(s),
        D = Math.hypot(V.x - C.x, V.z - C.z);
      RT.over = { s, h: 9.6, x: C.x, z: C.z, ux: (V.x - C.x) / D, uz: (V.z - C.z) / D, D };
    }
    // Công trình mặt tiền: t loại, w bề ngang, n chữ trên bảng, m tên trên bản đồ
    const P = [
      { t: 'market', s: CTB + 118, side: -1, w: 44, n: 'CHỢ CẦN THƠ BÉ', m: 'Chợ Cần Thơ Bé' },
      { t: 'gas', s: 860, side: 1, w: 34, n: 'XĂNG DẦU', m: 'Cây xăng' }, // ước
      { t: 'school', s: at(10.23278, 105.55167), side: -1, w: 46, n: 'TRƯỜNG MẦM NON TRUNG KIÊN', m: 'Mầm non Trung Kiên' },
      { t: 'eat', s: at(10.23682, 105.551), side: 1, w: 12, n: 'CAFE MỸ DUYÊN', m: 'Cafe Mỹ Duyên' },
      { t: 'cemetery', s: at(10.24103, 105.54994), side: -1, w: 80, m: 'Nghĩa trang Liệt sĩ' }, // gps
      { t: 'school', s: CN + 235, side: -1, w: 56, n: 'TT GIÁO DỤC THƯỜNG XUYÊN', m: 'TT Giáo dục thường xuyên' }, // đầu tuyến tránh, cạnh cầu Cái Ngãi
      { t: 'fire', s: at(10.24906, 105.54829), side: 1, w: 42, n: 'CẢNH SÁT PCCC', m: 'PCCC Thốt Nốt' },
      { t: 'stadium', s: at(10.25205, 105.54765), side: 1, w: 118, n: 'SÂN VẬN ĐỘNG THỐT NỐT', m: 'Sân vận động' },
      { t: 'shop', s: at(10.25769, 105.54549), side: -1, w: 16, n: 'CỬA HÀNG TÂN TIẾN', m: 'Cửa hàng Tân Tiến' },
      { t: 'atm', s: at(10.26087, 105.542801), side: -1, w: 7, n: 'ATM BIDV', m: 'ATM BIDV' },
      { t: 'army', s: at(10.26305, 105.54118), side: 1, w: 58, n: 'BAN CHỈ HUY QUÂN SỰ', m: 'Ban Chỉ huy Quân sự' }, // gps
      { t: 'hospital', s: BV + 34, side: 1, w: 84, n: 'BỆNH VIỆN ĐA KHOA THỐT NỐT', m: 'Bệnh viện Thốt Nốt' },
      { t: 'pharm', s: BV + 14, side: -1, w: 9, n: 'NHÀ THUỐC' },
      { t: 'pharm', s: BV + 40, side: -1, w: 7, n: 'NHÀ THUỐC TÂY' },
      { t: 'eat', s: BV + 58, side: -1, w: 10, n: 'CƠM TẤM – GIẢI KHÁT' },
      { t: 'bank', s: at(10.267525, 105.537522), side: 1, w: 10, n: 'VIETINBANK', m: 'VietinBank' },
      { t: 'bank', s: at(10.267878, 105.537081), side: 1, w: 8, n: 'TPBANK', m: 'TPBank' },
      { t: 'bank', s: at(10.267944, 105.537056), side: 1, w: 9, n: 'VIETCOMBANK', m: 'Vietcombank' },
      { t: 'bank', s: at(10.268122, 105.536942), side: 1, w: 8, n: 'KIENLONGBANK', m: 'Kienlongbank' }, // gps
      { t: 'bank', s: at(10.26785, 105.53696), side: -1, w: 10, n: 'MB', m: 'MB' },
      { t: 'shop', s: at(10.26785, 105.53696) - 46, side: -1, w: 20, n: 'ĐIỆN MÁY XANH', m: 'Điện Máy Xanh' },
      { t: 'bank', s: at(10.268772, 105.536534), side: 1, w: 8, n: 'ACB', m: 'ACB' },
      { t: 'bank', s: at(10.2689, 105.536442), side: 1, w: 8, n: 'NAM A BANK', m: 'Nam A Bank' },
      { t: 'bank', s: at(10.269007, 105.536481), side: -1, w: 8, n: 'BVBANK', m: 'BVBank' },
      { t: 'bank', s: at(10.269007, 105.536481) - 44, side: -1, w: 8, n: 'HDBANK', m: 'HDBank' },
      { t: 'mart', s: at(10.26915, 105.53607) + 24, side: 1, w: 88, n: 'CO.OPMART THỐT NỐT', m: 'Co.opmart' }, // gps, 2 tầng, đất gần 14.000 m2
      { t: 'shop', s: LL + 60, side: 1, w: 13, n: 'THẾ GIỚI DI ĐỘNG', m: 'Thế Giới Di Động' },
      { t: 'bank', s: at(10.27027, 105.531799), side: -1, w: 13, n: 'BIDV', m: 'BIDV' },
      { t: 'bank', s: at(10.270704, 105.531756), side: 1, w: 10, n: 'VIETINBANK', m: 'VietinBank KCN' },
      { t: 'shop', s: at(10.270704, 105.531756) - 14, side: 1, w: 10, n: 'FPT SHOP', m: 'FPT Shop' },
      { t: 'gov', s: at(10.2711, 105.5317) + 14, side: 1, w: 46, n: 'UBND THỐT NỐT (CŨ)', m: 'UBND cũ, Kho bạc' },
      { t: 'bank', s: at(10.273655, 105.529648), side: -1, w: 10, n: 'VIETABANK', m: 'VietABank' },
      { t: 'eat', s: at(10.2745, 105.5298) - 26, side: 1, w: 9, n: 'BÚN BÒ HUẾ HỒNG VÂN', m: 'Bún bò Hồng Vân' }, // gps
      { t: 'police', s: TT + 418, side: 1, w: 26, n: 'CÔNG AN PHƯỜNG THỐT NỐT', m: 'Công an phường' },
      { t: 'culture', s: at(10.27491, 105.52963) + 12, side: 1, w: 40, n: 'NHÀ THIẾU NHI', m: 'Nhà thiếu nhi' },
      { t: 'pagoda', s: MT + 70, side: -1, w: 38, n: 'CHÙA GIÁC HÒA', m: 'Chùa Giác Hòa' },
      { t: 'gov', s: at(10.27815, 105.5275), side: 1, w: 50, n: 'TÒA ÁN NHÂN DÂN', m: 'Tòa án' },
      { t: 'shop', s: at(10.27783, 105.52763), side: -1, w: 22, n: 'NÔNG NGƯ CƠ THÀNH PHÁT 2', m: 'Cơ Thành Phát 2' },
      { t: 'gov', s: MT + 400, side: -1, w: 58, n: 'UBND PHƯỜNG THỐT NỐT', m: 'UBND phường' },
      { t: 'culture', s: at(10.28031, 105.5253), side: 1, w: 72, n: 'TRUNG TÂM VĂN HÓA – THỂ THAO', m: 'Trung tâm Văn hóa' },
      { t: 'school', s: at(10.28555, 105.51997), side: 1, w: 80, n: 'TRƯỜNG THPT THỐT NỐT', m: 'THPT Thốt Nốt' },
      { t: 'factory', s: at(10.28575, 105.51959) - 30, side: -1, w: 70, n: 'CÔNG TY ĐỨC TUẤN', m: 'Công ty Đức Tuấn' },
      { t: 'gas', s: at(10.29014, 105.51533), side: 1, w: 34, n: 'XĂNG DẦU', m: 'Cây xăng Điện Hiền 1' }, // gps
      { t: 'factory', s: at(10.2944, 105.51135), side: 1, w: 130, n: 'THỦY SẢN HIỆP THANH', m: 'Thủy sản Hiệp Thanh' },
      { t: 'market', s: BO + 130, side: -1, w: 52, n: 'CHỢ BÒ ÓT', m: 'Chợ Bò Ót' },
      { t: 'school', s: at(10.30085, 105.50614) + 20, side: -1, w: 56, n: 'TRƯỜNG THCS THỚI THUẬN', m: 'THCS Thới Thuận' },
      { t: 'factory', s: at(10.30307, 105.50521), side: 1, w: 90, n: 'CÔNG TY NÔNG SẢN', m: 'Công ty Nông Sản' },
      { t: 'factory', s: at(10.30308, 105.50521) + 170, side: 1, w: 90, n: 'CÔNG TY VẠN LỢI', m: 'Công ty Vạn Lợi' },
      { t: 'factory', s: at(10.30608, 105.50367) + 24, side: 1, w: 130, n: 'THỦY SẢN HẢI SÁNG', m: 'Thủy sản Hải Sáng' },
      { t: 'showroom', s: at(10.31022, 105.49242), side: -1, w: 46, n: 'THACO THỐT NỐT', m: 'Thaco Thốt Nốt' },
      { t: 'station', s: at(10.31359, 105.48808), side: 1, w: 92, m: 'Bến xe Lộ Tẻ' }, // gps
      { t: 'gas', s: LT - 300, side: 1, w: 34, n: 'XĂNG DẦU', m: 'Cây xăng' },
      { t: 'eat', s: LT - 60, side: -1, w: 14, n: 'QUÁN CƠM' },
      { t: 'eat', s: LT - 90, side: 1, w: 12, n: 'HỦ TIẾU – BÁNH CANH' }, // ước
    ];
    // Phía trong, không nằm sát quốc lộ: d là khoảng cách tới tim đường. Chợ, trường THCS, nhà thờ, bưu điện, chung cư có tọa độ
    const I = (t, lat, lon, w, n, m) => {
      const g = geo(lat, lon),
        l = locate(g.x, g.z);
      return { t, s: l.s, d: l.d, w, n, m };
    };
    RT.inner = [
      I('hall', 10.272682, 105.533368, 60, 'CHỢ THỐT NỐT', 'Chợ Thốt Nốt'),
      I('bigschool', 10.273988, 105.531797, 44, 'TRƯỜNG THCS THỐT NỐT', 'THCS Thốt Nốt'),
      I('church', 10.274491, 105.531702, 18, '', 'Nhà thờ Thốt Nốt'),
      I('post', 10.275344, 105.530194, 22, 'BƯU ĐIỆN THỐT NỐT', 'Bưu điện'),
      I('flats', 10.2766495, 105.5263531, 52, 'CHUNG CƯ HUỲNH CHÂU', 'Chung cư Huỳnh Châu'),
      { t: 'bigschool', s: TT + 124, d: 92, w: 42, n: 'TRƯỜNG TIỂU HỌC THỐT NỐT 1', m: 'TH Thốt Nốt 1' },
      { t: 'pagoda2', s: TT + 296, d: -190, w: 26, n: 'TỊNH XÁ NGỌC TRUNG TĂNG', m: 'Tịnh xá Ngọc Trung Tăng' },
    ];
    RT.inner[1].d += 14;
    RT.inner[2].d += 16; // hai nơi này nằm phía sông của đường Lê Thị Tạo
    // Dồn các công trình cùng phía cho khỏi chồng lên nhau
    for (const side of [-1, 1]) {
      const A = P.filter(p => p.side === side).sort((a, b) => a.s - b.s);
      for (let i = 1; i < A.length; i++) A[i].s = Math.max(A[i].s, A[i - 1].s + (A[i - 1].w + A[i].w) / 2 + 0.4);
    }
    RT.places = P;
    // Các khoảng mặt tiền đã có chủ, để nhà phố chừa ra
    RT.block = { 1: [], [-1]: [] };
    for (const p of P) RT.block[p.side].push([p.s - p.w / 2 - 0.2, p.s + p.w / 2 + 0.2]);
    for (const q of RT.streets) RT.block[q.side].push([q.s - q.w - 1.6, q.s + q.w + 1.6]);
    for (const q of RT.bridges) for (const k of [1, -1]) RT.block[k].push([q.s - q.L - 7, q.s + q.L + 7]);
    for (const k of [1, -1]) {
      RT.block[k].push([RT.over.s - 34, RT.over.s + 34], [END - 14, END]);
      RT.block[k].sort((a, b) => a[0] - b[0]);
    }
  }
  const route = {
    name: 'Thốt Nốt',
    note: 'Độ khó 2/5. Quốc lộ 91 từ cầu Cần Thơ Bé qua nội ô Thốt Nốt tới Lộ Tẻ, đúng chiều dài và khúc cua ngoài đời, nhiều xe máy.',
    scale: 1,
    delta: true,
    blur: 14,
    bikes: 0.5,
    busy: 1.8,
    burn: 1.3,
    fareKm: 6500,
    water: { y: 1.2, color: '#bdb193', from: 0 },
    rests: [],
    tolls: [],
    path: PATH,
    stops: Array.from({ length: 9 }, () => ({ name: '' })),
  };
  ROUTES.push(route);
  // Đang ở đoạn nào, gần chỗ nào
  function whereAt(s) {
    if (RT.where) return RT.where(s);
    const K = RT.K,
      area =
        s < 920
          ? 'Thuận Hưng'
          : s < K.CN + 1500
            ? 'Trung Kiên'
            : s < K.CTN
              ? 'Phụng Thạnh'
              : s < K.MT
                ? 'Nội ô Thốt Nốt'
                : s < K.TU - 300
                  ? 'Long Thạnh 2'
                  : s < K.BL
                    ? 'Thới An'
                    : s < K.BO
                      ? 'Thới Thạnh'
                      : s < K.LT - 380
                        ? 'Thới Thuận'
                        : 'Lộ Tẻ',
      q = brAt(s, 25);
    let best = null,
      bd = 95;
    for (const p of RT.places)
      if (p.m) {
        const d = Math.abs(p.s - s);
        if (d < bd) {
          bd = d;
          best = p;
        }
      }
    return area + (q ? ', ' + q.name : best ? ', ' + best.m : '');
  }
  const far = m =>
    m < 995
      ? Math.max(0, Math.round(m / 10) * 10) + ' m'
      : (m / 1000).toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' km';

  // ---------- Bản đồ lớn và GPS ----------
  // P(x, z) đổi ra điểm trên khung vẽ, k là tỷ lệ, zoom 0..4
  function drawMap(c, P, k, zoom) {
    if (RT.drawMap) return RT.drawMap(c, P, k, zoom);
    const e = R.N - 1,
      at = (s, d) => {
        const p = road(s, d);
        c.lineTo(...P(p.x, p.z));
      },
      lane = (pts, w, st) => {
        c.beginPath();
        for (const q of pts) at(...q);
        c.lineWidth = w;
        c.strokeStyle = st;
        c.stroke();
      };
    const O = RT.over,
      V = [O.x + O.ux * O.D, O.z + O.uz * O.D],
      i1 = Math.floor((RT.K.TM - 250) / DS),
      W = (u, w) => c.lineTo(...P(V[0] + O.ux * u - O.uz * w, V[1] + O.uz * u + O.ux * w)),
      up = O.ux > 0 === O.uz > 0 ? 1 : -1; // tới cầu Vàm Cống thì sông chạy vuông góc với cầu, lên tây bắc
    c.beginPath();
    for (let i = 1200; i <= i1; i += 20) at(i * DS, riverAt(i * DS));
    for (const w of [0, 900, 2600]) W(-360, w * up);
    for (const w of [2600, 900, 0]) W(430, w * up);
    for (let i = i1; i >= 1200; i -= 20) at(i * DS, riverAt(i * DS) + 560);
    c.closePath();
    c.fillStyle = '#a9cfd6';
    c.fill();
    for (const q of RT.bridges)
      lane(
        [
          [q.s, -330],
          [q.s, 0],
          [q.s, riverAt(q.s) + 8],
        ],
        Math.max(2, q.L * 1.5 * k),
        '#a9cfd6',
      );
    const ltt = [];
    for (let s = RT.ltt[0]; s <= RT.ltt[1] + 14; s += 20) ltt.push([s, RT.lttD(s)]);
    for (const [o, st] of [
      [2, '#8d9a8f'],
      [0, '#fff'],
    ]) {
      for (const q of RT.streets)
        lane(
          [
            [q.s, 0],
            [q.s, q.side * q.L],
          ],
          Math.max(zoom ? 3 : 1.5, q.w * 2 * k) + o,
          st,
        );
      lane(ltt, Math.max(zoom ? 3 : 1.5, 9 * k) + o, st);
    }
  }
  // Tên nào đè lên tên đã vẽ thì bỏ qua
  function mapNames(c, P, zoom, w, h) {
    if (zoom < 2) return;
    const box = [],
      name = (s, d, text, f) => {
        const p = road(s, d),
          t = P(p.x, p.z);
        if (t[0] < 0 || t[0] > w || t[1] < 0 || t[1] > h) return;
        c.font = '600 14px "Barlow Condensed",Arial';
        const v = c.measureText(text).width / 2 + 3;
        if (box.some(q => Math.abs(q[0] - t[0]) < q[2] + v && Math.abs(q[1] - t[1]) < 15)) return;
        box.push([t[0], t[1], v]);
        c.textAlign = 'center';
        c.lineWidth = 4;
        c.strokeStyle = 'rgba(255,255,255,.9)';
        c.strokeText(text, ...t);
        c.fillStyle = f;
        c.fillText(text, ...t);
      };
    const place = small => {
      for (const q of RT.places)
        if (q.m && q.t !== 'station' && (q.t === 'none') === small) name(q.s, q.side * (RT.rural ? 44 : 26), q.m, '#7a3a12');
    };
    if (zoom > 2) {
      for (const q of RT.bridges) name(q.s, 0, q.name, '#0b4f5c');
      place(false);
    }
    for (const q of RT.streets) name(q.s, q.side * (zoom > 2 ? 60 : 90), q.n, '#51605a');
    if (zoom < 3) return;
    for (const q of RT.inner) name(q.s, q.d + 10 * Math.sign(q.d), q.m, '#7a3a12');
    place(true);
  }
  function gps(c, X, Z, k, s) {
    RT.gps?.(c, X, Z, k, s);
    for (const [o, st] of [
      [4, '#9aa79b'],
      [0, '#fff'],
    ])
      for (const q of RT.streets)
        if (Math.abs(q.s - s) < 300) {
          const p = road(q.s),
            u = road(q.s, q.side * q.L);
          c.beginPath();
          c.moveTo(X(p.x), Z(p.z));
          c.lineTo(X(u.x), Z(u.z));
          c.lineWidth = q.w * 2 * k + o;
          c.strokeStyle = st;
          c.stroke();
        }
  }
  // Bản đồ dựng lại lần 2: người đang dở chuyến trên bản đồ cũ được tính tiền vé rồi về trạm gần nhất, tiền và nâng cấp giữ nguyên
  function migrate(S) {
    if (S.tn === 2) return '';
    S.tn = 2;
    const k = ROUTES.indexOf(route),
      m = [1, 2, 4, 4, 7, 6, 8, 8];
    if (S.ats?.[k] != null) S.ats = { ...S.ats, [k]: m[S.ats[k]] ?? 4 };
    if (S.route !== k) return '';
    S.at = m[S.at] ?? 4;
    if (!S.run) return '';
    S.money += S.run.trip?.earned || 0;
    S.run = null;
    return 'Bản đồ Thốt Nốt vừa dựng lại, chuyến đang chạy dở đã được tính tiền vé. ';
  }
  return {
    load,
    buildMap,
    route,
    migrate,
    geo,
    ungeo,
    GY,
    riverAt,
    brAt,
    whereAt,
    far,
    drawMap,
    mapNames,
    gps,
    atGas: b =>
      RT.places?.some(q => q.t === 'gas' && q.side === Math.sign(b.d) && Math.abs(q.s - b.s) < 18) &&
      Math.abs(b.d) > (RT.rural ? 2.4 : 6.2),
  };
})();
if (typeof module !== 'undefined') module.exports.TN = TN;
