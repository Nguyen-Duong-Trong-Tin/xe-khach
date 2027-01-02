// Tuyến chợ Trung An, đường tỉnh 921, tỷ lệ 1:1. Nạp sau town.js, dùng lại nhà cửa và cây cối của town.js qua TN.kit.
// Tim đường, tên trạm và phía đường lấy từ tọa độ các trạm xe buýt số 07 (CT-07) ở hai chiều, ghi "gps".
// Ghi "ước" là suy ra từ bảng giá đất, địa chỉ ấp và báo địa phương. Muốn chỉnh chỗ nào thì sửa số ở hàm build:
// s là mét tính từ đầu tuyến (xã Trung Hưng), side: 1 là phía rạch (bên phải khi đi về Thốt Nốt), -1 là phía đồng.
(() => {
  const GY = TN.GY,
    FL = 7.7,
    ASP = 3.1,
    hwAt = s => (RT.hw ? lerpKeys(RT.hw, s) : 16); // hwAt: nửa bề rộng rạch lớn; mặt tiền nhà cách tim đường, nửa bề rộng mặt nhựa
  const PATH = [
    // gps: trung bình hai chiều của từng trạm; từ chợ tới trường là tọa độ các tấm Street View 10/2025
    [10.1801, 105.47864],
    [10.1835, 105.48037],
    [10.18739, 105.48339],
    [10.19014, 105.4853],
    [10.19226, 105.48671],
    [10.19478, 105.48837],
    [10.19852, 105.49096],
    [10.20057, 105.49235],
    [10.2021, 105.49377],
    [10.20322, 105.4952],
    [10.20378, 105.4969],
    [10.20436, 105.50045],
    [10.20456, 105.50233],
    [10.20469, 105.50349],
    [10.205123, 105.5044942],
    [10.2058146, 105.5061037],
    [10.2062798, 105.5070972],
    [10.2064925, 105.5076085],
    [10.2067667, 105.5082861],
    [10.20698, 105.50893],
    [10.20748, 105.5103],
    [10.21018, 105.51644],
    [10.21229, 105.51792],
    [10.21796, 105.52198],
    [10.22102, 105.52381],
    [10.2229, 105.52495],
    [10.22352, 105.5264],
    [10.22324, 105.53072],
    [10.22272, 105.53326],
    [10.22299, 105.53551],
    [10.22418, 105.53735],
    [10.2256, 105.5377],
    [10.22879, 105.53757],
    [10.23238, 105.53793],
    [10.2347, 105.53818],
  ];
  const canalAt = s => lerpKeys(RT.canal, s),
    base = D => GY - 0.25 - 0.55 * smooth((D - 80) / 60);
  // rạch nhỏ uốn lượn khi vào trong đồng: q.b là dòng chảy đo trên bản đồ thật, không có thì uốn theo hình sin
  const bend = (q, d) => (d >= 0 ? 0 : q.b ? lerpKeys(q.b, -d) : Math.sin((-d - 45) / 95) * 26 * smooth((-d - 45) / 60) * q.k);
  TN.bend = bend;
  function build() {
    const at = (lat, lon) => {
        const p = TN.geo(lat, lon);
        return locate(p.x, p.z).s;
      },
      r4 = s => Math.round(s / 4) * 4,
      END = R.len;
    // A9 là chỗ đứng chụp tấm ảnh số 555 ĐT921, mọi căn trong LOTS đo từ đó. Cầu Trà Ếch, lộ ngang, cầu Xẻo Cách đo trên bản đồ nhỏ của Street View
    const CHO = at(10.20533, 105.50492),
      A9 = at(10.2062798, 105.5070972),
      Z0 = v => A9 + v - 4499.6,
      TE = r4(Z0(4377)),
      LC = Z0(4202.7),
      CC = CHO - 262,
      THPT = A9 + 194.4,
      XK = r4(A9 + 641),
      S14 = A9 + 445; // cầu Trà Ếch, lối vào chợ: đo từ 7 tấm Street View cầu – chợ
    // các cầu còn lại và tim rạch lớn: đo trên OpenStreetMap, nằm trong data/rach921.js
    const cau = n => r4(D921.cau.find(q => q.name === n).s),
      CH = cau('Cầu Cái He'),
      XL = cau('Cầu Xẻo Xây Lớn'),
      CG = at(10.19852, 105.49096),
      XN = cau('Cầu Xẻo Xây Nhỏ'),
      SC = cau('Cầu Sỹ Cuôn'),
      XC = cau('Cầu Xẻo Chàm'),
      VL = cau('Cầu Vạn Lịch'),
      OT = cau('Cầu Ông Tùng'),
      BD = at(10.22299, 105.53551) + 150;
    RT.K = { CHO, LC, TE, CC, CH, XL, CG, XN, SC, XC, XK, VL, OT, BD, THPT, A9 };
    RT.fronts = [
      [Z0(4340), TE - 12],
      [TE + 12, Z0(4445.6)],
    ];
    RT.rails = [
      [Z0(4342), TE - 12, -1],
      [TE + 12, Z0(4445.6), -1],
      [TE - 16, TE - 12, 1],
      [TE + 12, Z0(4408), 1],
      [TE - 12, TE + 12, 1],
      [TE - 12, TE + 12, -1],
    ];
    RT.front = [Z0(4340), Z0(4432)];
    RT.apron = [Z0(4150), Z0(4340)];
    RT.quan = [TE + 12, XK - 14];
    RT.far = [CC - 260, XK + 320]; // đường gom cạnh dốc cầu; dãy quán mái tôn; lộ bờ rạch bên kia
    RT.bridges = [
      // Trà Ếch, Xẻo Cách: đo trên bản đồ nhỏ của Street View, giữ nguyên vì nằm trong và sát vùng khóa
      ...D921.cau.filter(q => q.s < END - 30 && q.name !== 'Cầu Trà Bay').map(q => ({ ...q, s: r4(q.s) })),
      { name: 'Cầu Trà Ếch', s: TE, L: 12, h: 1.7, k: 0.1 },
      { name: 'Cầu Xẻo Cách', s: XK, L: 8, h: 1.2, k: -1 },
    ].sort((a, b) => a.s - b.s);
    for (const q of RT.bridges) q.r = 34;
    {
      // rạch lớn: từ khu chợ tới qua trường học đo bằng ảnh, ngoài đoạn đó lấy theo bản đồ thật
      const A = CHO - 90,
        B = TE + 500,
        giua = [
          [A, 40],
          [CHO, 36],
          [TE - 25, 34],
          [TE + 14, 36],
          [TE + 60, 44],
          [B, 52],
        ],
        that = D921.rach.filter(q => q[0] < END && (q[0] < A - 110 || q[0] > B + 60)),
        cuoi = [
          END,
          lerpKeys(D921.rach, END),
          lerpKeys(
            D921.rach.map(q => [q[0], q[2]]),
            END,
          ),
        ];
      const truoc = that.filter(q => q[0] < A),
        sau = [...that.filter(q => q[0] > B), cuoi];
      RT.canal = [...truoc, ...giua, ...sau].map(q => [q[0], q[1]]);
      RT.hw = [...truoc.map(q => [q[0], q[2]]), [A - 50, 16], [B, 16], ...sau.map(q => [q[0], q[2]])];
    }
    RT.streets = [
      // tên lấy trong bảng giá đất và lời người địa phương
      { n: 'Sĩ Cuông', s: 2808, side: -1, w: 2.2, L: 60 },
      { n: 'Đường số 14', s: S14, side: -1, w: 2.4, L: 186 },
      { n: '', s: LC, side: -1, w: 5.6, L: 27 },
      { n: '', s: Z0(4336.6), side: -1, w: 1.7, L: 300 },
      { n: '', s: Z0(4345.6), side: 1, w: 2.2, L: 78, over: true, truss: true },
      { n: '', s: XK - 38, side: -1, w: 1.6, L: 260 },
      { n: 'Lộ Vạn Lịch', s: 6901, side: -1, w: 1.9, L: 126 },
      { n: 'Cầu Bắc Đuông', s: BD + 40, side: 1, w: 2.3, L: 150 },
    ];
    // lộ nhỏ trên bản đồ thật, trừ khu chợ tới trường học đã đo bằng ảnh
    for (const [s, side, w, L] of D921.lo)
      if (
        s > 20 &&
        s < END - 30 &&
        (s < CHO - 240 || s > XK + 20) &&
        !RT.streets.some(q => q.side === side && Math.abs(q.s - s) < 20)
      )
        RT.streets.push({ n: '', s, side, w, L });
    const S = (name, short, lat, lon) => ({ name, short, s: at(lat, lon), curb: true, bay: 5.3 });
    RT.stops = [
      S('UBND xã Trung Hưng', 'Trung Hưng', 10.1835, 105.48037),
      S('Cổng chào Trung An', 'Cổng chào', 10.19812, 105.49069),
      S('Cửa hàng Minh Tiến', 'Minh Tiến', 10.20436, 105.50045),
      { name: 'Chợ Trung An', short: 'Chợ Trung An', s: Z0(4107), curb: true, bay: 5.3 },
      { name: 'THPT Trung An', short: 'THPT', s: A9 + 345, curb: true, bay: 5.3 },
      S('VLXD Bé Hai', 'Bé Hai', 10.2106, 105.51674),
      S('Nhà máy Thành Tâm', 'Thành Tâm', 10.21796, 105.52198),
      S('UBND Thạnh Hòa', 'Thạnh Hòa', 10.22272, 105.53326),
      S('Chùa Vi Phước', 'Vi Phước', 10.22444, 105.5376),
    ];
    RT.bays = [
      ...RT.stops.map(q => ({ s: q.s, r: 32 })),
      { s: at(10.190055, 105.485176), r: 30, side: -1 },
      { s: Z0(4545.2), r: 17.4, side: 1 },
    ]; // chỗ mở rộng lề: các trạm và cây xăng
    // Biển trạm xe buýt đúng tên và đúng phía từng chiều (gps)
    const H = (dir, n, lat, lon) => ({ dir, n, s: at(lat, lon) });
    RT.halts = [
      H(1, 'NGANG UBND XÃ TRUNG HƯNG', 10.183613, 105.480606),
      H(1, 'QUA CẦU CÁI HE', 10.187118, 105.483267),
      H(1, 'NGANG CÂY XĂNG HOÀNG PHÚC', 10.190232, 105.485417),
      H(1, 'NGANG CÔNG TY VẠN THÀNH', 10.192116, 105.48669),
      H(1, 'BÊN ĐÂY CẦU XẺO XÂY LỚN', 10.19527, 105.488804),
      H(1, 'CỔNG CHÀO TRUNG AN', 10.198381, 105.490935),
      H(1, 'BÊN ĐÂY CẦU SỸ CUÔN', 10.200617, 105.492423),
      H(1, 'QUA CẦU XẺO TRÀM', 10.203761, 105.496553),
      H(1, 'NGANG CỬA HÀNG MINH TIẾN', 10.204294, 105.500285),
      H(1, 'NGANG CHỢ TRUNG AN', 10.20533, 105.50492),
      H(1, 'VLXD THÁI HƯNG 2', 10.207253, 105.510103),
      H(1, 'VLXD BÉ HAI', 10.210263, 105.516609),
      H(1, 'SHOP BẢO NHI', 10.212124, 105.517886),
      H(1, 'NHÀ MÁY THÀNH TÂM', 10.218047, 105.5221),
      H(1, 'QUA CẦU VẠN LỊCH', 10.220872, 105.5238),
      H(1, 'NGANG NHÀ MÁY TRUNG THẠNH', 10.223221, 105.525667),
      H(1, 'NGANG TIỂU HỌC THẠNH HÒA', 10.223126, 105.530897),
      H(1, 'NGANG UBND THẠNH HÒA', 10.222661, 105.533382),
      H(1, 'KHO TRUNG AN', 10.222989, 105.535764),
      H(1, 'NGANG CHÙA VI PHƯỚC', 10.22444, 105.5376),
      H(1, 'QUA CẦU ÔNG TÙNG', 10.2288, 105.537607),
      H(1, 'BÊN ĐÂY CẦU THẦY TÀI', 10.232486, 105.538032),
      H(-1, 'BÊN ĐÂY CẦU THẦY TÀI', 10.232275, 105.537825),
      H(-1, 'BÊN ĐÂY CẦU ÔNG TÙNG', 10.228938, 105.537538),
      H(-1, 'CHÙA VI PHƯỚC', 10.224441, 105.53767),
      H(-1, 'NGANG CÔNG TY TRUNG AN', 10.222983, 105.535248),
      H(-1, 'UBND PHƯỜNG THẠNH HÒA', 10.222775, 105.533129),
      H(-1, 'TIỂU HỌC THẠNH HÒA', 10.223345, 105.53054),
      H(-1, 'NHÀ MÁY TRUNG THẠNH', 10.223646, 105.526132),
      H(-1, 'BÊN ĐÂY CẦU VẠN LỊCH', 10.221168, 105.523827),
      H(-1, 'NGANG NHÀ MÁY THÀNH TÂM', 10.217873, 105.521853),
      H(-1, 'ĐẠI LÝ GẠO ÚT TUẤN', 10.212451, 105.517945),
      H(-1, 'NHÔM SẮT BÌNH TUYẾN', 10.210093, 105.516278),
      H(-1, 'NGANG VLXD THÁI HƯNG', 10.207467, 105.510389),
      H(-1, 'NGANG CHỢ TRUNG AN', 10.205366, 105.504907),
      H(-1, 'CỬA HÀNG MINH TIẾN', 10.204424, 105.500615),
      H(-1, 'BÊN ĐÂY CẦU XẺO CHÀM', 10.203793, 105.49654),
      H(-1, 'QUA CẦU SỸ CUÔN', 10.200514, 105.492276),
      H(-1, 'CỔNG CHÀO XÃ TRUNG AN', 10.198656, 105.490987),
      H(-1, 'QUA CẦU XẺO XÂY LỚN', 10.194292, 105.487934),
      H(-1, 'NHÀ MÁY VẠN THÀNH', 10.192399, 105.486724),
      H(-1, 'CÂY XĂNG HOÀNG PHÚC', 10.190055, 105.485176),
      H(-1, 'BÊN ĐÂY CẦU CÁI HE', 10.187669, 105.483513),
      H(-1, 'UBND XÃ TRUNG HƯNG', 10.183384, 105.480131),
    ];
    RT.lights = [];
    RT.police = [];
    RT.cams = [];
    RT.boards = [];
    RT.limits = [
      [0, 50],
      [CH + 60, 60],
      [CC - 120, 40],
      [XK + 60, 60],
      [BD - 420, 50],
    ];
    // nhà cửa chạy suốt hai bên, không có chỗ nào trống cả hai phía. Chỗ trống một phía đo từ nhà thật, xem trongAt
    RT.towns = [
      [0, CC + 20, 'ribbon'],
      [CC + 20, XK - 14, 'town'],
      [XK - 14, END, 'ribbon'],
    ];
    const P = [
      // t loại, w bề ngang, o mặt tiền cách tim đường, n chữ trên bảng, m tên trên bản đồ
      { t: 'gov', s: at(10.183384, 105.480131) + 6, side: -1, w: 46, n: 'UBND XÃ TRUNG HƯNG', m: 'UBND xã Trung Hưng' },
      { t: 'gas', s: at(10.190055, 105.485176), side: -1, w: 30, o: 14, n: 'XĂNG DẦU', m: 'Cây xăng Hoàng Phúc' },
      { t: 'congty', s: at(10.192399, 105.486724), side: -1, w: 20, n: 'NHÀ MÁY VẠN THÀNH', m: 'Nhà máy Vạn Thành' }, // gps
      { t: 'cafe', s: XL + 96, side: -1, w: 16, n: 'CAFE VÕNG' },
      { t: 'shop', s: at(10.204424, 105.500615) + 12, side: -1, w: 13, o: 12, n: 'CỬA HÀNG MINH TIẾN', m: 'Cửa hàng Minh Tiến' }, // quán võng: ước; Minh Tiến: gps
      { t: 'cho', s: LC, side: -1, w: 52, o: 27.5, n: 'CHỢ TRUNG AN', m: 'Chợ Trung An' },
      { t: 'nhavanhoa', s: Z0(4321.1), side: -1, w: 24, o: 9, m: 'Nhà văn hóa Thạnh Lợi' },
      { t: 'dinh', s: Z0(4358.6), side: -1, w: 36, o: 8.2, m: 'Đình' },
      { t: 'vuon', s: Z0(4411), side: -1, w: 42, o: 8.4 },
      { t: 'mesong', s: Z0(4357), side: 1, w: 15.4, o: 7.6 }, // bên phải khi đi từ Thốt Nốt vào; đình dưới chân cầu: theo ảnh
      { t: 'gas', lm: 'phathuy', s: Z0(4545), side: 1, w: 17.8, o: 7.7, n: 'XĂNG DẦU PHÁT HUY', m: 'Xăng dầu Phát Huy' },
      { t: 'yen', s: Z0(4539.9), side: -1, w: 8.4, o: 7, n: 'NHI STORE', m: 'Nhi Store' }, // gps từ ảnh
      { t: 'vong', s: A9 + 296, side: 1, w: 11, n: 'CÀ PHÊ VÕNG NGỌC DUNG', m: 'Cà phê võng Ngọc Dung' },
      { t: 'rao', s: A9 + 300, side: -1, w: 22 },
      { t: 'mai', s: A9 + 238, side: 1, w: 17 }, // theo ảnh, chỗ đặt ước trong vòng vài chục mét
      { t: 'truong', s: Z0(4688.5), side: -1, w: 4.6, o: 7, n: 'TRƯỜNG TRUNG HỌC PHỔ THÔNG TRUNG AN', m: 'THPT Trung An' },
      { t: 'hoahao', s: XK + 34, side: -1, w: 32, n: 'CHÙA HÒA HẢO', m: 'Chùa Hòa Hảo' }, // sát đường; chùa ở cầu Xẻo Cách, bên nào của cầu thì ước
      { t: 'vlxd', s: at(10.207253, 105.510103) + 18, side: 1, w: 34, n: 'VLXD THÁI HƯNG 2', m: 'VLXD Thái Hưng 2' },
      {
        t: 'shop',
        s: at(10.210093, 105.516278) - 16,
        side: -1,
        w: 12,
        o: 11,
        n: 'NHÔM SẮT BÌNH TUYẾN',
        m: 'Nhôm sắt Bình Tuyến',
      },
      { t: 'vlxd', s: at(10.2106, 105.51674) + 46, side: 1, w: 32, n: 'VLXD BÉ HAI', m: 'VLXD Bé Hai' },
      { t: 'rice', s: at(10.212451, 105.517945), side: -1, w: 13, n: 'ĐẠI LÝ GẠO ÚT TUẤN', m: 'Đại lý gạo Út Tuấn' },
      { t: 'eat', s: at(10.212124, 105.517886) + 60, side: 1, w: 12, n: 'QUÁN CƠM – NƯỚC MÍA' }, // gps, trừ quán cơm
      { t: 'congty', s: at(10.218047, 105.5221), side: 1, w: 20, n: 'NHÀ MÁY THÀNH TÂM', m: 'Nhà máy Thành Tâm' },
      { t: 'congty', s: at(10.223646, 105.526132) + 10, side: -1, w: 20, n: 'NHÀ MÁY TRUNG THẠNH', m: 'Nhà máy Trung Thạnh' },
      { t: 'school', s: at(10.223345, 105.53054), side: -1, w: 62, n: 'TRƯỜNG TIỂU HỌC THẠNH HÒA', m: 'TH Thạnh Hòa' },
      { t: 'gov', s: at(10.222775, 105.533129), side: -1, w: 48, n: 'UBND PHƯỜNG THẠNH HÒA', m: 'UBND Thạnh Hòa' }, // gps
      { t: 'congty', s: at(10.222989, 105.535764) - 50, side: 1, w: 20, n: 'KHO TRUNG AN', m: 'Kho Trung An' },
      { t: 'cho2', s: BD + 14, side: -1, w: 40, n: 'CHỢ BẮC ĐUÔNG', m: 'Chợ Bắc Đuông' },
      { t: 'pagoda', s: at(10.22478, 105.53767) + 28, side: -1, w: 40, n: 'CHÙA VI PHƯỚC', m: 'Chùa Vi Phước' },
      { t: 'cafe', s: OT + 70, side: 1, w: 16, n: 'CAFE VÕNG' }, // chợ Bắc Đuông: ước
    ];
    for (const q of LOTS) if (q[3].m) P.push({ t: 'none', s: A9 + (q[1] + q[2]) / 2 - 4499.6, side: q[0], w: 1, m: q[3].m });
    const N = P.filter(p => p.t === 'none');
    for (const p of N) P.splice(P.indexOf(p), 1);
    for (const side of [-1, 1]) {
      const A = P.filter(p => p.side === side).sort((a, b) => a.s - b.s);
      for (let i = 1; i < A.length; i++) A[i].s = Math.max(A[i].s, A[i - 1].s + (A[i - 1].w + A[i].w) / 2 + 0.6);
    }
    P.push(...N);
    RT.places = P;
    RT.trong = NHA_TRONG['921'][1];
    RT.inner = [
      { t: 'bigschool', s: S14, d: -202, w: 46, n: 'TRƯỜNG TIỂU HỌC TRUNG AN 1', m: 'TH Trung An 1' },
      { t: 'bigschool', s: S14 - 42, d: -112, w: 44, n: 'TRƯỜNG THCS TRUNG AN', m: 'THCS Trung An' },
    ]; // cuối và giữa Đường số 14: ước
    RT.block = { 1: [], [-1]: [] };
    for (const p of P) if (p.t !== 'none') RT.block[p.side].push([p.s - p.w / 2 - 0.3, p.s + p.w / 2 + 0.3]);
    for (const q of LOTS) RT.block[q[0]].push([A9 + q[2] - 4499.6, A9 + q[1] - 4499.6]);
    for (const q of RT.streets) RT.block[q.side].push([q.s - q.w - 1.2, q.s + q.w + 1.2]);
    for (const q of RT.bridges) for (const k of [1, -1]) RT.block[k].push([q.s - q.L - 5, q.s + q.L + 5]);
    for (const k of [1, -1]) {
      RT.block[k].push([CG - 7, CG + 7], [END - 14, END]);
      if (k < 0) RT.block[k].push([RT.fronts[0][0] - 2, RT.fronts[0][1]]);
      RT.block[k].sort((a, b) => a[0] - b[0]);
    }
  }
  // Đất: phẳng, rạch lớn chạy dọc phía side 1, rạch nhỏ dưới mỗi cây cầu
  function ground(l, D, x, z) {
    const s = l.s,
      d = Math.sign(l.d) * D,
      c = canalAt(s),
      t = townAt(s),
      HW = hwAt(s);
    let y = base(D) + (noise(x / 40, z / 40) - 0.5) * 0.3 * smooth((D - 150) / 40),
      deep = smooth((HW + 11 - Math.abs(d - c)) / 9),
      pond = 0;
    for (const q of RT.bridges)
      if (Math.abs(s - q.s) < (q.b ? 260 : 70) && d < c)
        deep = Math.max(deep, smooth((q.L + 9 - Math.abs(s - q.s - bend(q, d))) / 8) * smooth(((q.far || 440) - D) / 20));
    if (d < -130 || d > c + 90) {
      const u = x / 78,
        v = z / 52,
        a = Math.floor(u),
        b = Math.floor(v);
      if (lat(a + 71, b + 13) < 0.16 && !NT.ao(a, b))
        pond = smooth((0.5 - Math.abs(u - a - 0.5) - 0.06) * 12) * smooth((0.5 - Math.abs(v - b - 0.5) - 0.08) * 9);
    }
    y -= pond * 2.6;
    y += (-3 - y) * deep;
    return { y, D, s, d, deep, isle: 0, pond, t };
  }
  function where(s) {
    const K = RT.K,
      area = s < K.XL ? 'Trung Hưng' : s < K.VL ? 'Trung An' : 'Thạnh Hòa',
      q = TN.brAt(s, 25);
    let best = null,
      bd = 80;
    for (const p of RT.places)
      if (p.m) {
        const d = Math.max(0, Math.abs(p.s - s) - p.w / 2);
        if (d < bd) {
          bd = d;
          best = p;
        }
      }
    return area + (q ? ', ' + q.name : best ? ', ' + best.m : '');
  }
  // Rạch và lộ nhỏ trên bản đồ lớn
  function drawMap(c, P, k, zoom) {
    const at = (s, d) => {
        const p = road(s, d);
        c.lineTo(...P(p.x, p.z));
      },
      lane = (pts, w, st) => {
        c.beginPath();
        for (const q of pts) at(...q);
        c.lineWidth = w;
        c.strokeStyle = st;
        c.stroke();
      },
      L = [],
      Z = [];
    c.lineJoin = c.lineCap = 'round';
    for (let s = 0; s < R.len; s += 20) L.push([s, canalAt(s)]);
    lane(L, Math.max(4, 32 * k), '#a9cfd6');
    for (let s = RT.far[0]; s < RT.far[1]; s += 20) Z.push([s, canalAt(s) + hwAt(s) + 9.5]);
    lane(Z, Math.max(zoom ? 3 : 1.2, 3 * k), '#fff');
    for (const q of RT.bridges) {
      const p = [];
      for (let d = -430; d <= canalAt(q.s); d += 12) p.push([q.s + bend(q, d), d]);
      lane(p, Math.max(2, q.L * 1.7 * k), '#a9cfd6');
    }
    for (const [o, st] of [
      [2, '#8d9a8f'],
      [0, '#fff'],
    ])
      for (const q of RT.streets)
        lane(
          [
            [q.s, 0],
            [q.s, q.side * q.L],
          ],
          Math.max(zoom ? 3 : 1.5, q.w * 2 * k) + o,
          st,
        );
  }
  function gps(c, X, Z, k, s) {
    const pt = (s, d) => {
      const p = road(s, d);
      return [X(p.x), Z(p.z)];
    };
    c.lineWidth = 32 * k;
    c.strokeStyle = '#a9cfd6';
    c.beginPath();
    for (let q = Math.max(0, s - 340); q < Math.min(R.len, s + 340); q += 20) c.lineTo(...pt(q, canalAt(q)));
    c.stroke();
    for (const q of RT.bridges)
      if (Math.abs(q.s - s) < 330) {
        c.lineWidth = q.L * 1.7 * k;
        c.beginPath();
        c.moveTo(...pt(q.s, -60));
        c.lineTo(...pt(q.s, canalAt(q.s)));
        c.stroke();
      }
  }
  ROUTES.push({
    name: 'Chợ Trung An',
    note: 'Độ khó 3/5. Đường tỉnh 921 từ Trung Hưng qua chợ Trung An tới Thạnh Hòa, theo chiều dài và khúc cua ngoài đời. Đường hẹp mỗi chiều một làn, 9 cây cầu nhỏ, nhà sát lề.',
    road: 'Đường tỉnh 921',
    rural: true,
    span: 7,
    scale: 1,
    delta: true,
    blur: 9,
    bikes: 0.62,
    busy: 1.15,
    burn: 1.3,
    fareKm: 7500,
    narrow: [[-400, 1e6]],
    water: { y: 1.2, color: '#a99b72', from: 0 },
    rests: [],
    tolls: [],
    ends: ['HẾT BẢN ĐỒ, ĐI TIẾP LÀ CỜ ĐỎ', 'HẾT BẢN ĐỒ, ĐI TIẾP LÀ THỐT NỐT'],
    path: PATH,
    stops: Array.from({ length: 9 }, () => ({ name: '' })),
    build,
    ground,
    where,
    drawMap,
    gps,
    segment,
    prep,
  });

  // ---------- Ảnh vật liệu mặt tiền: 32 ô vẽ tay, tô màu được bằng màu đỉnh ----------
  const SKIN = {
    fold: 0,
    mosaic: 1,
    tan: 2,
    snack: 3,
    rau: 4,
    aothun: 5,
    ca: 6,
    phukien: 7,
    net: 8,
    gach3d: 9,
    bo: 10,
    menu: 11,
    monan: 12,
    cong: 13,
    luoi: 14,
    taphoa: 15,
    quan: 16,
    kho: 17,
    xe: 18,
    vua: 19,
    bong: 20,
    nan: 21,
    ao: 22,
    consong: 23,
    hoa: 24,
    hoa2: 25,
    vaido: 26,
    vaixanh: 27,
    hoavan: 28,
    song: 29,
    gach: 30,
    apphich: 31,
    banhkem: 32,
    canhhoa: 33,
  };
  function skinTex() {
    return canvasTex(2048, 1280, (g, W, H) => {
      g.clearRect(0, 0, W, H);
      const S = 256,
        r = rng(4711),
        pick = a => a[Math.floor(r() * a.length)],
        dot = (x, y, a, b, c) => {
          g.fillStyle = c;
          g.beginPath();
          g.ellipse(x, y, a, b, 0, 0, 7);
          g.fill();
        },
        box = (x, y, w, h, c) => {
          g.fillStyle = c;
          g.fillRect(x, y, w, h);
        },
        line = (c, w, ...P) => {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
          g.stroke();
        },
        dim = (a, b) => {
          const q = g.createLinearGradient(0, 0, 0, S);
          q.addColorStop(0, a);
          q.addColorStop(1, b);
          g.fillStyle = q;
          g.fillRect(0, 0, S, S);
        };
      const PK = ['#d8483b', '#e8b83a', '#3f8fd0', '#4fae5a', '#e87a3a', '#c85aa0', '#f0e6c8', '#7a5ac0', '#f4f1ea', '#2f6fa8'],
        cell = (n, f) => {
          g.save();
          g.translate((n % 8) * S, Math.floor(n / 8) * S);
          g.beginPath();
          g.rect(0, 0, S, S);
          g.clip();
          f();
          g.restore();
        };
      cell(0, () => {
        dim('#4a463f', '#5d574c');
        for (let x = 0; x < S; x += 32) {
          line('#d8d4c8', 2.6, [x, 0], [x + 32, 64], [x, 128], [x + 32, 192], [x, 256]);
          line('#cfcabc', 2.6, [x + 32, 0], [x, 64], [x + 32, 128], [x, 192], [x + 32, 256]);
        }
        for (let x = 0; x <= S; x += 32) {
          box(x - 5, 0, 10, S, '#fffdf4');
          box(x + 2, 0, 3, S, '#b9b4a6');
        }
        for (const y of [2, 124, 244]) box(0, y, S, 9, '#f1ecdc');
      });
      cell(1, () => {
        box(0, 0, S, S, '#8d7a6c');
        for (let y = 0; y < S; y += 15)
          for (let x = ((y / 15) % 2) * 8 - 8; x < S; x += 17)
            dot(
              x + 8,
              y + 7,
              7.6,
              6.4,
              pick(['#c9b09a', '#b8957e', '#d8c4b0', '#a57f6c', '#c9a9a0', '#8f6f60', '#ded0c0', '#b3a08f']),
            );
      });
      cell(2, () => {
        box(0, 0, S, S, '#efe0cc');
        for (let y = 0; y < 8; y++)
          for (let x = -1; x < 4; x++)
            box(x * 74 + (y % 2) * 37 + 2, y * 32 + 2, 70, 28, pick(['#e0b595', '#d8a886', '#e6bfa2', '#dcae8e']));
      });
      const bag = (x, y, w, h, c) => {
          g.fillStyle = c;
          g.beginPath();
          g.moveTo(x, y);
          g.quadraticCurveTo(x + w / 2, y + 3, x + w, y);
          g.quadraticCurveTo(x + w - 2, y + h / 2, x + w, y + h);
          g.quadraticCurveTo(x + w / 2, y + h - 3, x, y + h);
          g.quadraticCurveTo(x + 2, y + h / 2, x, y);
          g.fill();
          g.fillStyle = 'rgba(255,255,255,.42)';
          g.fillRect(x + w * 0.22, y + h * 0.3, w * 0.56, h * 0.2);
          g.fillStyle = 'rgba(0,0,0,.25)';
          g.fillRect(x + w * 0.3, y + h * 0.62, w * 0.4, h * 0.1);
        },
        vig = (k, y = 128) => {
          const q = g.createRadialGradient(128, y, 24, 128, 128, 188);
          q.addColorStop(0, 'rgba(8,6,4,0)');
          q.addColorStop(1, `rgba(8,6,4,${k})`);
          g.fillStyle = q;
          g.fillRect(0, 0, S, S);
        };
      cell(3, () => {
        dim('#1d1916', '#2c2620');
        for (let k = 0; k < 6; k++) {
          const y = 26 + k * 38;
          for (let x = 2; x < S - 12; x += 17 + r() * 6) if (r() < 0.9) bag(x, y + r() * 4, 13 + r() * 5, 23 + r() * 6, pick(PK));
          box(0, y + 31, S, 2, '#6a5f50');
        }
        vig(0.5);
      });
      cell(15, () => {
        dim('#1a1613', '#2a231d');
        for (let k = 0; k < 4; k++) {
          const y = 62 + k * 34;
          for (let x = 0; x < S; x += 15 + r() * 7)
            if (r() < 0.85)
              bag(
                x,
                y + r() * 5,
                11 + r() * 6,
                20 + r() * 6,
                pick(['#a83a30', '#c8963a', '#3f6f9a', '#4f7f4a', '#b8b4a8', '#7a4a3a', '#8f9aa0', '#a85a7a']),
              );
          box(0, y + 28, S, 2, '#4a4036');
        }
        for (let x = 8; x < S; x += 19) {
          line('#8f887a', 1.2, [x, 0], [x, 20 + r() * 14]);
          bag(x - 6, 18 + r() * 10, 12, 22 + r() * 14, pick(PK));
        }
        for (let i = 0; i < 9; i++) {
          const x = r() * 220,
            y = 196 + r() * 26;
          box(x, y, 34, 26, pick(['#d9dde0', '#5f8fc0', '#c9b48a', '#d88fa0', '#7fae8a']));
          box(x, y + 11, 34, 3, 'rgba(0,0,0,.3)');
        }
        vig(0.62, 150);
      });
      cell(4, () => {
        box(0, 0, S, S, '#5a4636');
        box(0, 0, S, 58, '#3a3430');
        for (const x of [30, 118, 206]) box(x - 26, 16, 60, 5, '#fffbe8');
        for (let k = 0; k < 4; k++) {
          const y = 58 + k * 48;
          box(0, y, S, 48, '#2f3a30');
          for (let x = 0; x < S; x += 30) {
            const c = pick([
              ['#5f9a3a', '#7fb84a'],
              ['#e0702a', '#f0953a'],
              ['#c8302a', '#e0503a'],
              ['#e8c23a', '#f4d85a'],
              ['#3f7a34', '#5f9a4a'],
              ['#8a4a8a', '#a86aa8'],
            ]);
            for (let i = 0; i < 9; i++) dot(x + 4 + r() * 22, y + 12 + r() * 24, 6, 5.4, c[i % 2]);
          }
          box(0, y + 40, S, 8, '#e9ece8');
          for (let x = 6; x < S; x += 40) box(x, y + 40, 20, 8, '#f0d23a');
        }
      });
      cell(5, () => {
        box(0, 0, S, S, '#2f8fcf');
        box(0, 0, S, 34, '#f2e33a');
        box(18, 10, 220, 13, '#c8302a');
        for (let y = 0; y < 3; y++)
          for (let x = 0; x < 3; x++) {
            const a = 14 + x * 80,
              b = 44 + y * 70,
              c = pick(['#f4f4f0', '#e9ecee', '#2a3f7a', '#e8c23a', '#6fc0d8', '#d8483b']);
            box(a + 14, b + 6, 40, 48, c);
            box(a, b + 6, 16, 18, c);
            box(a + 52, b + 6, 16, 18, c);
            box(a + 6, b + 58, 56, 5, '#dff0fa');
          }
      });
      cell(6, () => {
        box(0, 0, S, S, '#1f3f7a');
        for (let k = 0; k < 4; k++) {
          const y = k * 64;
          box(4, y + 4, S - 8, 56, pick(['#0f5a8a', '#b5322c', '#e8a82a', '#1f7a6a', '#c8482f']));
          for (let i = 0; i < 4; i++) {
            const x = 30 + i * 62,
              c = pick(['#f0953a', '#f4d85a', '#e8e4da', '#e05a3a']);
            dot(x, y + 32 + (i % 2) * 8, 18, 9, c);
            g.fillStyle = c;
            g.beginPath();
            g.moveTo(x + 14, y + 32 + (i % 2) * 8);
            g.lineTo(x + 28, y + 22 + (i % 2) * 8);
            g.lineTo(x + 28, y + 42 + (i % 2) * 8);
            g.fill();
          }
        }
      });
      cell(7, () => {
        box(0, 0, S, S, '#d9d6cc');
        for (let y = 6; y < S; y += 42)
          for (let x = 5; x < S; x += 25) {
            box(x, y, 21, 36, pick(['#23262a', '#f4f4f0', '#c8d6e0', '#3f4a54', '#e8e0d0', '#d8483b', '#3f8fd0']));
            box(x + 4, y + 8, 13, 20, pick(['#8f9aa0', '#1d2022', '#e2b84a', '#dfe6ea']));
          }
      });
      cell(8, () => {
        box(0, 0, S, S, '#e4fff2');
        for (let i = 0; i < S; i += 7) {
          box(i, 0, 2, S, 'rgba(20,90,70,.35)');
          box(0, i, S, 2, 'rgba(20,90,70,.3)');
        }
      });
      cell(9, () => {
        box(0, 0, S, S, '#dcdcdc');
        for (let y = 0; y < 11; y++)
          for (let x = -1; x < 6; x++) {
            const a = x * 48 + (y % 2) * 24,
              b = y * 23.3;
            box(a, b, 47, 22, '#ffffff');
            box(a, b + 16, 47, 6, '#a8a8a8');
            box(a + 43, b, 4, 22, '#bcbcbc');
          }
      });
      cell(10, () => {
        dim('#b9d8ea', '#6f9a3a');
        box(0, 140, S, 116, '#6f9a38');
        for (let i = 0; i < 90; i++) box(r() * S, 140 + r() * 116, 2, 9, pick(['#8fb84a', '#557f2a']));
        const c = '#a8703a',
          d = '#8a5628';
        g.fillStyle = c;
        g.beginPath();
        g.ellipse(138, 128, 66, 34, 0, 0, 7);
        g.fill();
        box(84, 146, 14, 54, d);
        box(106, 150, 13, 52, c);
        box(166, 150, 13, 52, d);
        box(186, 144, 14, 56, c);
        dot(66, 104, 24, 17, c);
        dot(48, 112, 12, 9, '#d8b48a');
        line('#e8e0c8', 5, [60, 90], [50, 76]);
        line('#e8e0c8', 5, [76, 90], [86, 76]);
        dot(60, 100, 3, 3, '#1d1712');
        line(d, 5, [203, 118], [216, 170]);
      });
      cell(11, () => {
        box(0, 0, S, S, '#ffffff');
        box(26, 14, 204, 34, '#5a4a2a');
        for (let y = 66; y < 244; y += 17) {
          box(18, y, 90 + r() * 60, 8, '#6a5a3a');
          box(196, y, 40, 8, '#8a3a2a');
        }
      });
      cell(12, () => {
        box(0, 0, S, S, '#b5301f');
        for (let y = 0; y < 3; y++)
          for (let x = 0; x < 3; x++) {
            const a = 44 + x * 84,
              b = 44 + y * 84;
            dot(a, b, 36, 32, '#f4efe2');
            dot(a, b, 28, 24, pick(['#c8762a', '#a8482a', '#d8a63a', '#8a9a3a']));
            for (let i = 0; i < 8; i++)
              dot(a - 18 + r() * 36, b - 14 + r() * 28, 4, 3, pick(['#5f8f3a', '#e8c23a', '#d8483b', '#f0e2b8']));
            box(a - 30, b + 32, 60, 7, '#f4d23a');
          }
      });
      cell(13, () => {
        for (let x = 8; x < S; x += 25) line('#ffffff', 5, [x, 0], [x, S]);
        for (const y of [4, 96, 188, 250]) line('#ffffff', 7, [0, y], [S, y]);
        line('#e6e6e6', 4, [128, 22], [212, 92], [128, 164], [44, 92], [128, 22]);
        line('#e6e6e6', 4, [128, 50], [178, 92], [128, 136], [78, 92], [128, 50]);
      });
      cell(14, () => {
        for (let i = -S; i < S * 2; i += 26) {
          line('#ffffff', 2.6, [i, 0], [i + S, S]);
          line('#f0f0f0', 2.6, [i + S, 0], [i, S]);
        }
        box(0, 0, S, 7, '#ffffff');
        box(0, 249, S, 7, '#ffffff');
      });
      const room = (a, b) => {
        dim(a, b);
        box(0, 196, S, 60, '#3d332b');
        for (let i = 0; i < 6; i++) box(0, 200 + i * 10, S, 1.5, 'rgba(255,255,255,.05)');
      };
      cell(16, () => {
        room('#17130f', '#2c241d');
        box(24, 60, 208, 96, '#4a3c30');
        box(36, 72, 54, 60, '#6a7a80');
        box(150, 70, 66, 40, '#8a5a3a');
        for (const x of [52, 128, 204]) {
          line('#6a6258', 1.5, [x, 0], [x, 34]);
          dot(x, 38, 6, 6, '#ffedb8');
        }
        for (let i = 0; i < 6; i++) {
          const x = 14 + i * 40;
          box(x, 178, 30, 5, pick(['#b5402f', '#8f5a3a', '#c8504a']));
          box(x + 3, 183, 4, 34, '#6a2a20');
          box(x + 23, 183, 4, 34, '#6a2a20');
          box(x, 150, 5, 30, '#8f3a2a');
        }
      });
      cell(17, () => {
        room('#0f0d0b', '#231d18');
        const q = g.createRadialGradient(150, 84, 4, 150, 100, 130);
        q.addColorStop(0, 'rgba(255,228,170,.22)');
        q.addColorStop(1, 'rgba(255,228,170,0)');
        g.fillStyle = q;
        g.fillRect(0, 0, S, S);
        line('#4a443c', 1.4, [150, 0], [150, 40]);
        dot(150, 44, 5, 5, '#ffeebc');
        for (const [x, y, w, h, c] of [
          [10, 112, 60, 92, '#2f2822'],
          [16, 120, 48, 34, '#3b4448'],
          [84, 150, 50, 54, '#33291f'],
          [196, 92, 48, 112, '#2a2f31'],
          [202, 100, 36, 26, '#4a4038'],
          [202, 134, 36, 26, '#39424a'],
          [148, 170, 36, 34, '#46382a'],
          [94, 128, 28, 22, '#4f4335'],
          [30, 176, 30, 28, '#4a3a30'],
        ])
          box(x, y, w, h, c);
        for (let i = 0; i < 14; i++)
          box(
            r() * 236,
            168 + r() * 40,
            8 + r() * 16,
            8 + r() * 16,
            pick(['#4a4036', '#5a4a3a', '#39464a', '#5a3a30', '#4a5240', '#6a5c48']),
          );
        vig(0.55, 120);
      });
      cell(18, () => {
        room('#13110f', '#262019');
        for (let x = 20; x < S; x += 78) box(x, 0, 7, 200, '#4a4640');
        for (let i = 0; i < 5; i++) {
          const x = 26 + i * 50;
          dot(x, 214, 15, 15, '#0b0b0c');
          dot(x + 26, 214, 15, 15, '#0b0b0c');
          box(x - 6, 184, 40, 20, pick(['#6a2a26', '#2f3f5a', '#4a4e52', '#23262a', '#8f9296']));
          box(x - 2, 178, 24, 8, '#15161a');
          line('#8f9296', 3, [x - 4, 184], [x - 12, 166]);
        }
      });
      cell(19, () => {
        box(0, 0, S, S, '#e2ded4');
        for (let i = 0; i < 80; i++) {
          g.fillStyle = `rgba(${pick(['120,112,96', '90,84,72', '250,248,240', '150,130,100'])},${0.05 + r() * 0.12})`;
          g.beginPath();
          g.ellipse(r() * S, r() * S, 10 + r() * 50, 8 + r() * 30, r() * 3, 0, 7);
          g.fill();
        }
        for (let i = 0; i < 24; i++) box(r() * S, 0, 2 + r() * 5, 30 + r() * 150, 'rgba(80,74,60,.13)');
        box(0, 226, S, 30, 'rgba(90,80,60,.35)');
      });
      cell(20, () => {
        box(0, 0, S, S, '#f1eeea');
        for (let y = 0; y < S; y += 32)
          for (let x = ((y / 32) % 2) * 16; x < S; x += 32) {
            box(x, y, 16, 32, '#c0564a');
            box(x + 5, y + 8, 6, 16, '#7a3028');
          }
      });
      cell(21, () => {
        box(0, 0, S, S, '#4a4a4a');
        for (let x = 2; x < S; x += 21) {
          box(x, 0, 16, S, '#ffffff');
          box(x + 12, 0, 4, S, '#bdbdbd');
        }
        for (const y of [26, 128, 226]) box(0, y, S, 9, '#e6e6e6');
      });
      cell(22, () => {
        box(0, 0, S, S, '#1c1916');
        for (let k = 0; k < 2; k++) {
          line('#a9adb0', 4, [0, 14 + k * 122], [S, 14 + k * 122]);
          for (let i = 0; i < 6; i++) {
            const x = 6 + i * 42,
              y = 20 + k * 122,
              c = pick(['#f1f2f0', '#c43a34', '#23262a', '#3f6fa8', '#8fb2d8', '#e8e0c8', '#4a4f58']);
            box(x + 8, y + 4, 24, 82, c);
            box(x, y + 6, 10, 30, c);
            box(x + 30, y + 6, 10, 30, c);
            box(x + 18, y + 6, 3, 78, 'rgba(0,0,0,.22)');
          }
        }
      });
      cell(23, () => {
        box(0, 0, S, 46, '#ffffff');
        box(0, 210, S, 46, '#ffffff');
        box(0, 40, S, 6, '#c9c9c9');
        for (let x = 16; x < S; x += 32) {
          box(x - 6, 44, 12, 168, '#f1f1f1');
          dot(x, 150, 11, 34, '#ffffff');
          dot(x, 76, 9, 12, '#ffffff');
        }
      });
      const posy = (cs, n) => {
        for (let i = 0; i < n; i++) {
          const x = 42 + (i % 3) * 84 + r() * 14,
            y = 70 + Math.floor(i / 3) * 84,
            c = pick(cs);
          g.fillStyle = c[0];
          g.beginPath();
          g.moveTo(x, y + 78);
          g.lineTo(x - 42, y - 22);
          g.lineTo(x - 14, y - 40);
          g.lineTo(x + 16, y - 40);
          g.lineTo(x + 42, y - 20);
          g.fill();
          g.fillStyle = 'rgba(255,255,255,.35)';
          g.beginPath();
          g.moveTo(x, y + 78);
          g.lineTo(x - 42, y - 22);
          g.lineTo(x - 26, y - 34);
          g.fill();
          for (let k = 0; k < 13; k++) dot(x - 28 + r() * 56, y - 34 + r() * 34, 9, 8, c[1 + (k % 2)]);
          dot(x, y + 34, 9, 6, c[1]);
        }
      };
      cell(24, () =>
        posy(
          [
            ['#f4d8e2', '#d8486a', '#f4a0b8'],
            ['#e8e4f4', '#8a6ac0', '#c8a8e0'],
            ['#f4f1ea', '#c82a3a', '#f0c0c8'],
            ['#cfe2f4', '#4f8fd0', '#f4f4f8'],
            ['#f4c8d4', '#f0f0ea', '#e86a8a'],
          ],
          9,
        ),
      );
      cell(25, () =>
        posy(
          [
            ['#f2f2ee', '#c8283a', '#e84a5a'],
            ['#23262a', '#d83a4a', '#f4e8d8'],
            ['#f0d0d8', '#e8a83a', '#d8603a'],
            ['#e8dff0', '#a85aa0', '#f0c8e0'],
          ],
          9,
        ),
      );
      cell(26, () => {
        box(0, 0, S, S, '#b52a22');
        for (let i = 0; i < 26; i++) {
          const x = (i % 5) * 54 + 20 + (Math.floor(i / 5) % 2) * 20,
            y = Math.floor(i / 5) * 50 + 24;
          dot(x, y, 11, 11, '#e8a83a');
          dot(x, y, 5, 5, '#8f1f1b');
          for (let k = 0; k < 6; k++) dot(x + Math.cos(k * 1.05) * 16, y + Math.sin(k * 1.05) * 16, 4, 4, '#e0c23a');
        }
      });
      cell(27, () => {
        box(0, 0, S, S, '#3c4450');
        for (let i = 0; i < 120; i++) {
          const x = r() * S,
            y = r() * S;
          dot(x, y, 4 + r() * 5, 3 + r() * 4, pick(['#7f8a98', '#5f7a8f', '#a9b0b8', '#59626e', '#8fa89c']));
        }
      });
      cell(28, () => {
        for (const y of [4, 60, 250]) line('#ffffff', 8, [0, y], [S, y]);
        for (let x = 16; x < S; x += 32) line('#ffffff', 6, [x, 0], [x, S]);
        g.strokeStyle = '#ffffff';
        g.lineWidth = 6;
        for (const x of [64, 192]) {
          for (const k of [-1, 1]) {
            g.beginPath();
            g.arc(x + k * 26, 140, 24, 0, 6.3);
            g.stroke();
            g.beginPath();
            g.arc(x + k * 16, 196, 15, 0, 6.3);
            g.stroke();
          }
          g.beginPath();
          g.arc(x, 96, 18, 0, 6.3);
          g.stroke();
        }
      });
      cell(29, () => {
        for (let x = 0; x < S; x += 32) {
          const q = g.createLinearGradient(x, 0, x + 32, 0);
          q.addColorStop(0, '#ffffff');
          q.addColorStop(0.45, '#dcdcdc');
          q.addColorStop(0.62, '#8f8f8f');
          q.addColorStop(1, '#f4f4f4');
          g.fillStyle = q;
          g.fillRect(x, 0, 33, S);
        }
      });
      cell(30, () => {
        box(0, 0, S, S, '#b98a76');
        for (let y = 0; y < 16; y++)
          for (let x = -1; x < 6; x++)
            box(x * 52 + (y % 2) * 26 + 1, y * 16 + 1, 49, 13, pick(['#a8452c', '#b5523a', '#9a3c26', '#bf5f44', '#a34a34']));
      });
      cell(32, () => {
        box(0, 0, S, S, '#f2ece6');
        dot(128, 206, 104, 26, '#d8d2ca');
        box(48, 130, 160, 70, '#fbf6ee');
        dot(128, 200, 80, 20, '#f4ece0');
        dot(128, 130, 80, 20, '#6a3a26');
        for (let x = 54; x < 204; x += 15) box(x, 128, 9, 14 + r() * 26, '#5a2e1e');
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * 6.28;
          dot(128 + Math.cos(a) * 62, 124 + Math.sin(a) * 14, 10, 9, '#f8f2ea');
          dot(128 + Math.cos(a) * 62, 116 + Math.sin(a) * 14, 5, 5, '#d8303a');
        }
        box(92, 82, 72, 40, '#fbf0ea');
        dot(128, 82, 36, 10, '#e88aa0');
        dot(128, 72, 8, 8, '#d8303a');
      });
      cell(33, () => {
        for (let i = 0; i < 150; i++) {
          const a = r() * 6.28,
            q = Math.sqrt(r()) * 116;
          dot(
            128 + Math.cos(a) * q,
            128 + Math.sin(a) * q * 0.92,
            9 + r() * 8,
            6 + r() * 6,
            pick(['#4f7a34', '#6f9a44', '#3f6428', '#86ad58']),
          );
        }
        for (let i = 0; i < 74; i++) {
          const a = r() * 6.28,
            q = Math.sqrt(r()) * 112;
          dot(128 + Math.cos(a) * q, 128 + Math.sin(a) * q * 0.92, 7, 6, pick(['#ffffff', '#f0f0f0', '#dcdcdc']));
        }
      });
      cell(31, () => {
        box(0, 0, S, S, '#f4f2ea');
        box(8, 8, 240, 112, '#c8302a');
        box(22, 22, 150, 20, '#f4e03a');
        box(22, 52, 210, 12, '#ffffff');
        dot(196, 90, 26, 22, '#f0953a');
        box(8, 130, 240, 118, '#2f7fd0');
        box(22, 144, 200, 26, '#ffffff');
        box(22, 180, 120, 12, '#f4e03a');
        for (let i = 0; i < 5; i++) dot(40 + i * 44, 222, 16, 14, pick(PK));
      });
    });
  }
  // dán ô ảnh lên một mảng tường: x0..x1, y0..y1 ở độ sâu z; tw, th là cỡ một ô ngoài đời
  function skin(X, f, x0, x1, y0, y1, z, n, col = '#ffffff', tw = 0, th = 0, lean = 0) {
    const k = typeof n === 'string' ? SKIN[n] : n,
      a = tw ? Math.max(1, Math.round((x1 - x0) / tw)) : 1,
      b = th ? Math.max(1, Math.round((y1 - y0) / th)) : 1,
      u = (k % 8) / 8 + 0.0012,
      v = 1 - (Math.floor(k / 8) + 1) / 5 + 0.002,
      w = (x1 - x0) / a,
      h = (y1 - y0) / b,
      Z = y => z + (lean * (y1 - y)) / (y1 - y0);
    for (let i = 0; i < a; i++)
      for (let j = 0; j < b; j++) {
        const p = x0 + i * w,
          q = y0 + j * h;
        X.K.quad(f.v(p, q, Z(q)), f.v(p + w, q, Z(q)), f.v(p + w, q + h, Z(q + h)), f.v(p, q + h, Z(q + h)), col, [
          u,
          v,
          u + 0.1226,
          v + 0.196,
        ]);
      }
  }

  // ---------- Cảnh ----------
  function prep() {
    if (!MAT.skin)
      MAT.skin = new THREE.MeshLambertMaterial({ vertexColors: true, map: skinTex(), alphaTest: 0.45, side: THREE.DoubleSide });
    MAT.tag ||= {}; // bảng hiệu dùng chung ảnh chữ
    if (!MAT.lane)
      MAT.lane = new THREE.MeshLambertMaterial({
        map: canvasTex(
          512,
          1024,
          (c, w, h) => {
            // mặt nhựa rộng 6,2 m, một mảng dài 20 m
            grain(c, w, h, '#84827d', 0.12, 42000);
            const r = rng(21);
            for (const x of [0.17, 0.33, 0.67, 0.83]) {
              const g = c.createLinearGradient(w * (x - 0.07), 0, w * (x + 0.07), 0);
              g.addColorStop(0, 'rgba(48,48,48,0)');
              g.addColorStop(0.5, 'rgba(48,48,48,.16)');
              g.addColorStop(1, 'rgba(48,48,48,0)');
              c.fillStyle = g;
              c.fillRect(w * (x - 0.07), 0, w * 0.14, h);
            }
            for (let i = 0; i < 5; i++) {
              c.fillStyle = `rgba(${r() < 0.5 ? '60,60,60' : '150,144,130'},${0.1 + r() * 0.12})`;
              c.fillRect(r() * w * 0.8, r() * h * 0.9, 40 + r() * 120, 30 + r() * 110);
            }
            c.strokeStyle = 'rgba(40,40,40,.28)';
            c.lineWidth = 2;
            for (let i = 0; i < 5; i++) {
              let x = r() * w,
                y = r() * h;
              c.beginPath();
              c.moveTo(x, y);
              for (let n = 0; n < 7; n++) c.lineTo((x += r() * 40 - 20), (y += r() * 60 - 10));
              c.stroke();
            }
            for (const s of [0, 1]) {
              const g = c.createLinearGradient(s ? w : 0, 0, s ? w * 0.9 : w * 0.1, 0);
              g.addColorStop(0, 'rgba(176,162,132,.7)');
              g.addColorStop(1, 'rgba(176,162,132,0)');
              c.fillStyle = g;
              c.fillRect(s ? w * 0.9 : 0, 0, w * 0.1, h);
            }
            c.fillStyle = 'rgba(226,160,52,.92)';
            for (let y = 0; y < h; y += h / 5) c.fillRect(w / 2 - 6, y, 12, h * 0.075);
          },
          true,
        ),
      });
    if (!MAT.hoa)
      MAT.hoa = new THREE.MeshLambertMaterial({
        vertexColors: true,
        map: canvasTex(
          512,
          512,
          (c, w, h) => {
            // vỉa hè gạch hồng in vân lá, một mảng 2 m
            grain(c, w, h, '#cbab9e', 0.15, 17000);
            const r = rng(33),
              n = 4,
              s = w / n;
            for (let i = 0; i < n; i++)
              for (let j = 0; j < n; j++) {
                c.save();
                c.translate(i * s + s / 2, j * s + s / 2);
                c.rotate((i + j) % 2 ? Math.PI / 2 : 0);
                c.fillStyle = `rgba(${r() < 0.5 ? '132,84,72' : '230,206,194'},${0.05 + r() * 0.12})`;
                c.fillRect(-s / 2, -s / 2, s, s);
                c.strokeStyle = 'rgba(118,74,62,.4)';
                c.lineWidth = 2;
                for (const k of [-1, 1])
                  for (const q of [0.9, 0.62, 0.34]) {
                    c.beginPath();
                    c.arc((k * s) / 2, (k * s) / 2, s * q, k > 0 ? Math.PI : 0, k > 0 ? Math.PI * 1.5 : Math.PI / 2);
                    c.stroke();
                  }
                c.strokeStyle = 'rgba(98,62,52,.45)';
                c.lineWidth = 2.4;
                c.strokeRect(-s / 2, -s / 2, s, s);
                c.restore();
              }
            for (let i = 0; i < 16; i++) {
              c.fillStyle = `rgba(${r() < 0.6 ? '96,82,62' : '214,200,176'},${0.07 + r() * 0.14})`;
              c.beginPath();
              c.ellipse(r() * w, r() * h, 30 + r() * 80, 20 + r() * 50, r() * 3, 0, 7);
              c.fill();
            }
          },
          true,
        ),
      });
    const fix = s => s > RT.K.A9 - 372 && s < RT.K.A9 + 232,
      at9 = L => L.map(s => RT.K.A9 + s - 4499.6).filter(s => s > 0);
    RT.fix = fix;
    RT.lampAt = at9([
      4691.4, 4664.4, 4639.5, 4604.8, 4581.4, 4555, 4518.8, 4491.8, 4463.1, 4428.2, 4391, 4364, 4351, 4323.9, 4299, 4274.6,
      4242.2, 4192, 4157,
    ]);
    RT.lampR = at9([4321.6, 4283.7, 4240.6, 4209.8, 4166]);
    RT.poles3 = at9([
      4131, 4172, 4210.5, 4250, 4304, 4346, 4392, 4437, 4453.6, 4482.8, 4513.2, 4546.2, 4584.8, 4622, 4653.8, 4690.8,
    ]);
    for (let s = 34; s < R.len - 10; s += 44) {
      let p = s;
      const q = RT.streets.find(q => q.side < 0 && Math.abs(q.s - p) < q.w + 1.2);
      if (q) p = q.s + q.w + 1.6;
      if (!fix(p) && !TN.brAt(p, 2) && Math.abs(p - RT.K.CG) > 3) RT.poles3.push(p);
    }
    RT.poles3.sort((a, b) => a - b);
    RT.poles2 = at9([
      4140, 4182, 4213, 4240, 4276, 4312, 4343, 4363, 4395, 4437, 4453.4, 4468.4, 4482.6, 4497.6, 4511.6, 4545.3, 4564.3, 4584.5,
      4604, 4622.4, 4632, 4652.6, 4676.6, 4697.2,
    ]);
    for (let s = 20; s < R.len - 10; s += 36) {
      let p = s;
      const q = RT.streets.find(q => q.side < 0 && Math.abs(q.s - p) < q.w + 1.4);
      if (q) p = q.s - q.w - 1.8;
      if (!fix(p) && !TN.brAt(p, 2) && Math.abs(p - RT.K.CG) > 3) RT.poles2.push(p);
    }
    RT.poles2.sort((a, b) => a - b);
    const o9 = s => s - RT.K.A9 + 4499.6,
      near9 = (s, L) => L.some(v => Math.abs(o9(s) - v) < 0.6);
    RT.dense = s => o9(s) > 4443 && o9(s) < 4706;
    RT.noPole = s => near9(s, [4437, 4453.4, 4482.6, 4584.5, 4604, 4622.4]);
    RT.noArm = s => near9(s, [4437]) || (RT.dense(s) && !near9(s, [4453.4, 4468.4, 4482.6, 4497.6, 4545.3, 4564.3, 4697.2]));
    RT.bare = (s, side) => (side < 0 ? o9(s) > 4444 && o9(s) < 4462 : o9(s) > 4424 && o9(s) < 4452);
    RT.lean = s =>
      near9(s, [4545.3]) ? [0.9, 0.75] : near9(s, [4513.2]) ? [1.3, -0.2] : near9(s, [4511.6]) ? [-1.4, 0.3] : null;
  }
  // người đứng dọc đường: đầu ít mặt hơn cho nhẹ máy vì chợ rất đông
  const person = (B, x, y, z, ry, c) => {
    const N = TN.kit.NUT;
    B.box(0.34, 0.8, 0.2, '#30343a', x, y + 0.4, z, ry).box(0.46, 0.62, 0.24, c, x, y + 1.1, z, ry);
    B.add(N, '#d9a67c', M4(x, y + 1.58, z, 0, 0.16, 0.18, 0.16)).add(N, '#1c1715', M4(x, y + 1.67, z, 0, 0.17, 0.12, 0.17));
  };
  const once = (v, r) => {
    let n = 0;
    return () => (n++ ? r() : v);
  };
  function segment(k) {
    const Q = TN.kit,
      { T, S, D } = Q.begin(),
      { frame, frameAt, bx, plant } = Q,
      G = new THREE.Group(),
      a = k * 50,
      e = Math.min(R.N - 1, a + 50),
      s0 = a * DS,
      s1 = e * DS,
      B = new Batch(),
      F = new Batch(),
      L = new Batch(),
      W = new Batch(),
      r = rng(k + 921),
      V = new Batch(),
      K = new Batch(),
      X = { G, B, F, L, W, D, S, T, V, K },
      has = s => s >= s0 && s < s1,
      wet = WATER - 0.45;
    const pt = (i, d, y) => {
        const h = R.h[i];
        return [R.x[i] - Math.cos(h) * d, y, R.z[i] + Math.sin(h) * d];
      },
      near = (s, side) => TN.brAt(s, 0) || RT.streets.some(q => q.side === side && Math.abs(q.s - s) < q.w + 1);
    // mặt nhựa
    const P = [],
      N = [],
      U = [],
      I = [];
    for (let i = a, j = 0; i <= e; i += 2, j++) {
      for (const d of [-ASP, ASP]) {
        P.push(...pt(i, d, R.y[i] + 0.03));
        N.push(0, 1, 0);
        U.push(d > 0 ? 1 : 0, (i * DS) / 20);
      }
      if (j) {
        const q = j * 2;
        I.push(q - 2, q - 1, q, q - 1, q + 1, q);
      }
    }
    {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      g.setIndex(I);
      const m = new THREE.Mesh(g, MAT.lane);
      m.receiveShadow = true;
      G.add(m);
    }
    // một dải dọc đường: d0, d1 là [mép trong, mép ngoài] ở hai đầu, y0, y1 là cao độ thật
    const lay = (Z, i, j, side, A0, A1, B0, B1, ya, yb, c, m) => {
      const p = pt(i, side * A0, ya[0]),
        q = pt(j, side * A1, ya[1]),
        u = pt(j, side * B1, yb[1]),
        v = pt(i, side * B0, yb[0]),
        t = m ? [(i * DS) / m, B0 / m, (j * DS) / m, A0 / m] : null;
      side > 0 ? Z.quad(v, u, q, p, c, t) : Z.quad(p, q, u, v, c, t && [t[0], t[3], t[2], t[1]]);
    };
    const cem = (i, j, side, A, b, ya, yb, c) => {
      const p = pt(i, side * A, ya[0]),
        q = pt(j, side * A, ya[1]),
        u = pt(j, side * b, yb[1]),
        v = pt(i, side * b, yb[0]),
        k = shadeOf(c, 0.965 + hash(i, (b * 10) | 0) * 0.06);
      side > 0 ? B.quad(v, u, q, p, k) : B.quad(p, q, u, v, k);
    }; // mặt láng xi măng, mỗi ô 4 m đậm nhạt khác nhau chút
    const rail = (i, j, side, y, s) => {
      if (!RT.rails.some(q => q[2] === side && s >= q[0] && s < q[1])) return;
      const o = side * 4.1,
        A = pt(i, o, 0),
        Z = pt(j, o, 0),
        q = (P, V, a, b, c) =>
          B.quad([P[0], a + 0.42, P[2]], [P[0], a + 0.74, P[2]], [V[0], b + 0.74, V[2]], [V[0], b + 0.42, V[2]], c);
      q(A, Z, y[0], y[1], '#c3cacc');
      q(Z, A, y[1], y[0], '#b3bbbd');
      for (const u of [i, i + 1]) {
        const p = pt(u, o + side * 0.1, 0);
        B.box(0.14, 0.8, 0.14, '#a9b1b3', p[0], R.y[u] + 0.36, p[2], R.h[u]);
      }
    };
    for (const side of [-1, 1])
      for (let i = a; i < e; i += 2) {
        const s = i * DS,
          j = Math.min(e, i + 2),
          y = [R.y[i], R.y[j]],
          w = [wideAt(s, side) * 3.2, wideAt(j * DS, side) * 3.2],
          t = trongAt(s, side) ? null : townAt(s),
          at = v => [v, v],
          ad = (q, v) => [q[0] + v, q[1] + v],
          HW = hwAt(s),
          C = [canalAt(s) - HW, canalAt(j * DS) - HW];
        if (side > 0) {
          // bờ rạch lớn, hai bên
          const kd = (t === 'town' && s < RT.quan[0] + 60) || (RT.ke && s > RT.ke);
          if (RT.far && s >= RT.far[0] && s < RT.far[1])
            lay(
              D,
              i,
              j,
              1,
              C[0] + HW * 2 + 8,
              C[1] + HW * 2 + 8,
              C[0] + HW * 2 + 11,
              C[1] + HW * 2 + 11,
              at(GY + 0.02),
              at(GY + 0.02),
              '#bdb7a8',
              9,
            );
          if (!TN.brAt(s + 2, 0))
            kd
              ? lay(D, i, j, 1, C[0], C[1], C[0] + 0.12, C[1] + 0.12, at(GY - 0.04), at(wet - 0.6), '#a8a294', 6)
              : lay(D, i, j, 1, C[0], C[1], C[0] + 3, C[1] + 3, at(GY - 0.1), at(wet), '#77684a', 7);
          lay(
            D,
            i,
            j,
            1,
            C[0] + HW * 2 - 3,
            C[1] + HW * 2 - 3,
            C[0] + HW * 2,
            C[1] + HW * 2,
            at(wet),
            at(GY - 0.18),
            '#77684a',
            7,
          );
          const o = [C[0] + HW * 2 + 19, C[1] + HW * 2 + 19];
          lay(
            D,
            i,
            j,
            1,
            C[0] + HW * 2,
            C[1] + HW * 2,
            o[0],
            o[1],
            at(GY - 0.18),
            [base(o[0]) - 0.04, base(o[1]) - 0.04],
            '#7f8f4c',
            12,
          );
        }
        const br = TN.brAt(s + 2, 0);
        if (br && br.s === RT.K.TE) {
          truss(X, i, j, side, y, pt, lay, ad, cem);
          continue;
        }
        if (br) {
          // lan can và mặt dưới cầu
          const q = (d0, d1, h0, h1, c) => lay(B, i, j, side, d0, d0, d1, d1, ad(y, h0), ad(y, h1), c);
          q(ASP, 4.75, 0.03, 0.06, '#b9b5aa');
          lay(B, i, j, side, 4.75, 4.75, 4.74, 4.74, ad(y, 0.06), ad(y, 0.34), '#dedacf');
          q(4.75, 5.05, 0.34, 0.34, '#eceae2');
          q(5.05, 5.06, 0.34, -0.75, '#bdb9ad');
          lay(B, i, j, side, 5.05, 5.05, 0, 0, ad(y, -0.75), ad(y, -0.75), '#8e8b82');
          for (const h of [0.62, 0.95]) {
            const A = pt(i, side * 4.9, y[0] + h),
              Z = pt(j, side * 4.9, y[1] + h);
            for (const [p, v] of [
              [A, Z],
              [Z, A],
            ])
              B.quad(p, v, [v[0], v[1] + 0.08, v[2]], [p[0], p[1] + 0.08, p[2]], '#dfe3e4');
          }
          for (const u of [i, i + 1]) {
            const p = pt(u, side * 4.9, 0);
            B.box(0.16, 0.85, 0.16, u % 4 ? '#f4f2ec' : '#c8271c', p[0], R.y[u] + 0.7, p[2], R.h[u]);
          }
          continue;
        }
        if (side < 0 && RT.fronts.some(q => s >= q[0] && s < q[1])) {
          // dốc cầu có hộ lan, bên ngoài là đường gom sát chân đình
          lay(D, i, j, -1, ASP - 0.06, ASP - 0.06, 4.3, 4.3, ad(y, 0.02), y, '#a39b8b', 8);
          lay(D, i, j, -1, 4.3, 4.3, 4.34, 4.34, y, at(GY - 0.1), '#b9b3a6', 6);
          cem(i, j, -1, 4.3, 8, at(GY + 0.02), at(GY + 0.03), '#a3a098');
          lay(D, i, j, -1, 8, 8, 44, 44, at(GY + 0.02), at(GY - 0.32), '#a69f8e', 12);
          rail(i, j, -1, y, s);
          continue;
        }
        rail(i, j, side, y, s);
        if (side < 0 && s >= RT.apron[0] && s < RT.apron[1]) {
          // trước chợ lề đường tráng rộng tới tận dãy phố
          cem(i, j, -1, ASP - 0.06, 5, ad(y, 0.022), ad(y, 0.02), '#a29e95');
          cem(i, j, -1, 5, 7.4, ad(y, 0.02), at(GY + 0.04), '#aca89d');
          cem(i, j, -1, 7.4, 13.6, at(GY + 0.04), at(GY + 0.05), '#a6a297');
          lay(D, i, j, -1, 13.6, 13.6, 44, 44, at(GY + 0.05), at(GY - 0.32), '#a69f8e', 12);
          lay(B, i, j, -1, 4.95, 4.95, 5.15, 5.15, ad(y, 0.035), ad(y, 0.035), '#7d776b');
          continue;
        }
        const town = t === 'town',
          cut = RT.streets.some(q => q.side === side && Math.abs(q.s - s - 2) < q.w + 1.2),
          e0 = [ASP + w[0], ASP + w[1]],
          sh = town && !cut ? 0.55 : 1,
          c0 = [e0[0] + sh, e0[1] + sh],
          up = [Math.max(0, y[0] - GY), Math.max(0, y[1] - GY)],
          g0 = [c0[0] + up[0] * 1.7, c0[1] + up[1] * 1.7],
          f0 = Math.max(FL, g0[0] + 0.1),
          f1 = Math.max(FL, g0[1] + 0.1);
        if (w[0] + w[1] > 0.05)
          lay(D, i, j, side, ASP - 0.06, ASP - 0.06, e0[0], e0[1], ad(y, 0.024), ad(y, 0.02), '#8d8a84', 11);
        if (town && !cut && RT.dense(s) && w[0] + w[1] < 0.05) {
          cem(i, j, side, ASP - 0.06, ASP + 0.3, ad(y, 0.022), ad(y, 0.03), '#b0a893');
          cem(i, j, side, ASP + 0.3, ASP + 0.55, ad(y, 0.03), ad(y, 0.07), '#c3baa6');
        } else
          lay(
            D,
            i,
            j,
            side,
            e0[0] - 0.05,
            e0[1] - 0.05,
            c0[0],
            c0[1],
            ad(y, 0.02),
            town ? ad(y, 0.07) : y,
            cut ? '#8d8a83' : town ? '#cabfa9' : '#a89e87',
            8,
          );
        if (up[0] + up[1] > 0.05) lay(D, i, j, side, c0[0], c0[1], g0[0], g0[1], y, at(GY), town ? '#b3ac9d' : '#86905a', 8);
        if (town && !cut && RT.bare(s, side))
          side < 0 || s < RT.K.A9 - 57
            ? cem(i, j, side, g0[0], f0 + 1.6, at(GY + 0.05), at(GY + 0.06), '#a19c91')
            : lay(D, i, j, side, g0[0] - 0.1, g0[1] - 0.1, f0 + 0.3, f1 + 0.3, at(GY + 0.05), at(GY + 0.05), '#a8946e', 6);
        else if (town && !cut) {
          lay(V, i, j, side, g0[0], g0[1], f0, f1, at(GY + 0.05), at(GY + 0.06), RT.dense(s) ? '#dfb9ab' : '#f1ebe2', 2);
          lay(D, i, j, side, g0[0] + 0.5, g0[1] + 0.5, g0[0] + 1.1, g0[1] + 1.1, at(GY + 0.066), at(GY + 0.066), '#cbc0a9', 5); // nắp cống thoát nước chạy dọc vỉa hè
          if (f0 - g0[0] > 2.4)
            for (const u of [i, i + 1])
              for (const o of [0.68, 0.92]) {
                const p = pt(u, side * (g0[0] + o), GY + 0.072);
                B.quad(
                  [p[0] - 0.05, p[1], p[2] + 0.05],
                  [p[0] + 0.05, p[1], p[2] + 0.05],
                  [p[0] + 0.05, p[1], p[2] - 0.05],
                  [p[0] - 0.05, p[1], p[2] - 0.05],
                  '#4a443a',
                );
              }
        } else lay(D, i, j, side, g0[0], g0[1], f0, f1, at(GY), at(GY + 0.02), cut ? '#8d8a83' : t ? '#b8ae98' : '#86a04c', 9);
        side > 0
          ? lay(
              D,
              i,
              j,
              1,
              f0,
              f1,
              C[0],
              C[1],
              at(GY + 0.02),
              at(t === 'town' ? GY - 0.04 : GY - 0.1),
              t === 'town' ? '#a69f8e' : '#8b9660',
              12,
            )
          : lay(
              D,
              i,
              j,
              -1,
              f0,
              f1,
              44,
              44,
              at(GY + 0.02),
              at(GY - 0.32),
              t === 'town' ? '#a69f8e' : t ? '#8f9a64' : '#86a04c',
              12,
            );
      }
    for (const q of RT.bridges)
      if (has(q.s)) {
        // rạch nhỏ và trụ cầu
        const HW = hwAt(q.s),
          c = canalAt(q.s),
          Z = (o, d, y) => {
            const p = road(q.s + o + bend(q, d), d);
            return [p.x, y, p.z];
          },
          both = (A, b, u, v, c) =>
            (b[2] - A[2]) * (v[0] - A[0]) - (b[0] - A[0]) * (v[2] - A[2]) > 0 ? B.quad(A, b, u, v, c) : B.quad(v, u, b, A, c); // chọn mặt hướng lên trời
        for (const o of [-1, 1])
          for (const [d0, d1] of [
            [-(q.far || 440), -4],
            [4, c - HW + 2],
          ])
            for (let d = d0; d < d1; d += 14) {
              const n = Math.min(d1, d + 14),
                m = q.L - 2.6;
              both(Z(o * q.L, d, GY - 0.1), Z(o * q.L, n, GY - 0.1), Z(o * m, n, wet), Z(o * m, d, wet), '#7a6c4e');
              if (d < -30)
                both(
                  Z(o * q.L, d, GY - 0.1),
                  Z(o * q.L, n, GY - 0.1),
                  Z(o * (q.L + 15), n, base(-n) - 0.04),
                  Z(o * (q.L + 15), d, base(-d) - 0.04),
                  '#75894a',
                );
              for (let u = 0; u < 14 && Math.abs(d) > 9; u += 2.4)
                if (r() < 0.8) {
                  const p = Z(o * (q.L - 0.7 - r() * 0.9), d + u, 0);
                  Q.card(
                    p[0],
                    GY - 0.35,
                    p[2],
                    1.1,
                    0.55,
                    road(q.s).h + Math.PI / 2 + r() - 0.5,
                    0,
                    WEED[Math.floor(r() * 4)],
                    Q.CLUMP,
                  );
                }
              if (d < -50 && r() < 0.8) {
                const p = Z(o * (q.L + 2 + r() * 6), d + r() * 9, 0);
                plant(B, ['palm', 'banana', 'leaf', 'leaf'][Math.floor(r() * 4)], p[0], GY - 0.4, p[2], r);
              }
            }
        for (const o of q.L > 9 ? [-5, 5] : [-3.4, 3.4]) {
          for (const d of [-3.4, 0, 3.4]) {
            const p = road(q.s + o, d);
            B.box(0.5, 6, 0.5, '#b9b5aa', p.x, p.y - 3.9, p.z, p.h);
          }
          const p = road(q.s + o, 0);
          B.box(9.6, 0.5, 0.7, '#b0aca0', p.x, p.y - 1, p.z, p.h);
        }
        for (let n = 0; n < 9; n++) {
          const d = -12 - r() * 60,
            p = Z((r() < 0.5 ? -1 : 1) * (q.L - 3.6 - r() * 1.5), d, 0);
          lily(B, p[0], p[2], r);
        }
        if (q.name === 'Cầu Trà Ếch') {
          // cầu dân sinh dài 24 m, rộng 4,5 m bắc ngang rạch Trà Ếch, nối Thạnh Lợi và Thạnh Lộc 2; chỗ đặt: ước
          const d = -128,
            g = frameAt(...Z(0, d, GY), road(q.s, d).h);
          bx(B, g, 4.5, 0.4, 24, '#c9c4b8', 0, 0.55, 0);
          for (const x of [-2.2, 2.2]) {
            bx(B, g, 0.12, 0.1, 24, '#3f78a0', x, 1.6, 0);
            for (let z = -11.5; z <= 11.6; z += 2.3) bx(B, g, 0.12, 1.1, 0.12, '#f1efe8', x, 1.15, z);
          }
          for (const z of [-4, 4]) for (const x of [-1.7, 1.7]) bx(B, g, 0.4, 5, 0.4, '#b9b5aa', x, -2, z);
        }
      }
    houses(X, k, s0, s1);
    for (const q of LOTS) {
      const s = RT.K.A9 + (q[1] + q[2]) / 2 - 4499.6,
        p = road(s, q[0] * (FL + 4));
      if (has(s) && !NT.co(p.x, p.z)) lot(X, q); // co: chỉ khi bật NT.choMoi, khu chợ lấy nhà thật thay cho các căn đo tay
    }
    for (const p of RT.places) if (has(p.s)) (OWN[p.lm || p.t] || Q.LM[p.t])(X, frame(p.s, p.side, p.o || FL), p.w, p.n, p);
    for (const p of RT.inner) if (has(p.s)) Q.LM[p.t](X, frame(p.s, Math.sign(p.d), Math.abs(p.d)), p.w, p.n);
    for (const q of RT.streets) if (has(q.s)) street(X, q);
    if (has(RT.K.TE)) oldBridge(X);
    market(X, has);
    if (has(RT.K.CG)) gate(X, RT.K.CG);
    if (has(RT.K.CC)) culvert(X, RT.K.CC);
    schoolZone(X, has);
    lamps(X, s0, s1);
    green(X, k, s0, s1);
    // cột điện phía đồng, đèn đường treo trên cột
    RT.poles2.forEach((s, n) => {
      if (!has(s)) return;
      const lo = s =>
          Math.abs(s - RT.K.A9 + 46.2) < 1
            ? 7.95
            : RT.fronts.some(q => s > q[0] - 4 && s < q[1] + 4)
              ? 8.05
              : s > RT.apron[0] && s < RT.apron[1]
                ? 7.3
                : RT.fix(s)
                  ? 4.75
                  : 6.3 + 2.2 * wideAt(s, -1),
        o = lo(s),
        q = road(s, -o),
        le = RT.lean(s);
      if (le) {
        const p = road(s - le[0], -o + le[1]);
        stick(B, [q.x, GY - 0.1, q.z], [p.x, GY + 7.4, p.z], 0.27, '#6f6a62');
      } else if (!RT.noPole(s))
        RT.dense(s) ? B.box(0.19, 7, 0.19, '#57524b', q.x, GY + 3.4, q.z) : B.box(0.26, 7, 0.26, '#8f8a80', q.x, GY + 3.4, q.z);
      if (!RT.noPole(s)) {
        {
          const u = le ? road(s - le[0] * 0.32, -o + le[1] * 0.32) : q;
          B.box(0.42, 0.62, 0.2, '#d9dee0', u.x, GY + (RT.dense(s) ? 2.3 : 4.6), u.z, q.h);
        }
        if (RT.dense(s)) coil(B, road(s - 0.1, -o + 0.35), GY + 5.1, 0.42, q.h);
      }
      if (((townAt(s) && n % 2 === 0) || townAt(s) === 'town') && !RT.noArm(s)) {
        const ln = le || [0, 0],
          m = road(s - ln[0], -o + ln[1] + 1.1),
          t = road(s - ln[0], -o + ln[1] + 2.2);
        B.box(2.2, 0.08, 0.08, '#8b9194', m.x, GY + 7.2, m.z, q.h);
        L.box(0.8, 0.12, 0.34, '#ffe9c4', t.x, GY + 7.15, t.z, t.h);
        decal(W, { x: t.x, y: road(s).y, z: t.z }, 7.5);
      }
      const m = RT.poles2[n + 1];
      if (m == null || m - s > 100) return;
      const om = lo(m);
      for (const [x, y, sag, th] of RT.dense(s)
        ? [
            [-0.1, 6.5, 0.5, 0.025],
            [0.12, 6.25, 0.6, 0.03],
            [-0.2, 6.05, 0.6, 0.035],
            [0.15, 5.88, 0.7, 0.05],
            [0, 5.74, 0.75, 0.07],
            [-0.12, 5.63, 0.8, 0.06],
            [0.1, 5.52, 0.82, 0.08],
            [-0.05, 5.4, 0.86, 0.05],
            [0.2, 5.28, 0.95, 0.035],
            [-0.24, 5.66, 1.1, 0.025],
            [0.02, 5.12, 0.9, 0.025],
          ]
        : [
            [-0.1, 6.7, 0.6, 0.05],
            [0.12, 6.5, 0.8, 0.06],
            [-0.2, 6.2, 0.8, 0.09],
            [0.15, 5.95, 0.95, 0.12],
            [0, 5.75, 1.15, 0.07],
            [0.28, 6.05, 1.3, 0.05],
          ]) {
        const f = t => {
          const p = road(s + (m - s) * t, -(o + (om - o) * t) + x);
          return [p.x, GY + y - 4 * sag * t * (1 - t), p.z];
        };
        for (let u = 0; u < 5; u++) {
          const A = f(u / 5),
            C = f((u + 1) / 5);
          B.quad(A, C, [C[0], C[1] + th, C[2]], [A[0], A[1] + th, A[2]], '#1f2123');
        }
      }
    });
    signs(X, s0, s1);
    for (const z of STOPS) if (has(z.s)) for (const side of [-1, 1]) bay(X, z, side);
    for (const q of rumbles())
      if (has(q.s))
        for (let n = -2; n <= 2; n++) {
          const v = (o, d) => {
            const p = road(q.s + n * 1.1 + o, q.dir * d);
            return [p.x, p.y + 0.05, p.z];
          };
          q.dir > 0
            ? B.quad(v(-0.2, 0.2), v(-0.2, 3.3), v(0.2, 3.3), v(0.2, 0.2), '#f2c230')
            : B.quad(v(-0.2, 0.2), v(0.2, 0.2), v(0.2, 3.3), v(-0.2, 3.3), '#f2c230');
        }
    if (k === 0 || (e >= R.N - 1 && !RT.open)) {
      const p = road(k === 0 ? 2 : R.len - 2),
        m = textPanel(8, 1, RT.ends[k === 0 ? 0 : 1], '#c8271c');
      m.position.set(p.x, p.y + 1.4, p.z);
      m.rotation.y = p.h + (k === 0 ? 0 : Math.PI);
      G.add(m);
    }
    G.userData.gates = [];
    const put = (b, mat, sh) => {
      if (!b.p.length) return;
      const m = new THREE.Mesh(b.geo(), mat);
      m.castShadow = sh;
      m.receiveShadow = sh;
      G.add(m);
    };
    put(V, MAT.hoa, true);
    put(K, MAT.skin, true);
    put(S, MAT.pave, true);
    put(D, MAT.dirt, true);
    put(T, MAT.leaf, true);
    Q.end();
    put(B, MAT.solid, true);
    put(F, MAT.house, true);
    put(L, MAT.lamp, false);
    put(W, MAT.glow, false);
    return G;
  }
  // Khúc này một bên đường không có nhà (đo từ bản đồ vệ tinh, xem NHA_TRONG), trừ phố chợ và chỗ có công trình đặt tên
  const trongAt = (s, side) =>
    townAt(s) !== 'town' &&
    RT.trong[side].some(q => s >= q[0] && s < q[1]) &&
    !RT.places.some(p => p.side === side && p.t !== 'none' && Math.abs(p.s - s) < p.w / 2 + 4);
  // Khoảng trống giữa các căn nhà thật: vườn tạp, bụi cây, hàng rào xanh
  function vuon(X, k, s0, s1) {
    const Q = TN.kit,
      r = rng(k * 31 + 11),
      xa = (x, z) => [-7, 7].every(a => [-7, 7].every(b => NT.co(x + a, z + b))); // cách chỗ giữ bản cũ ít nhất 7 m
    for (let s = s0 + 2; s < s1; s += 5)
      for (const side of [-1, 1]) {
        const m = s + r() * 4,
          E = canalAt(m) - hwAt(m) - 2.5,
          d = FL + 1.2 + r() * 13,
          u = r(),
          n = Math.floor(r() * 5),
          p = road(m, side * d);
        if (
          (side > 0 && d > E) ||
          u > 0.62 ||
          !xa(p.x, p.z) ||
          NT.trong(p.x, p.z, u < 0.4 ? 2.6 : 1) ||
          TN.brAt(m, 7) ||
          RT.streets.some(q => q.side === side && Math.abs(q.s - m) < q.w + 2.5) ||
          RT.places.some(q => q.side === side && Math.abs(q.s - m) < q.w / 2 + 3)
        )
          continue;
        if (u < 0.4) {
          const big = d > FL + 4;
          Q.plant(
            X.B,
            (big ? ['palm', 'leaf', 'banana', 'leaf', 'areca'] : ['banana', 'areca', 'leaf', 'trumpet', 'banana'])[n],
            p.x,
            GY - 0.25,
            p.z,
            r,
          );
        } else
          for (let i = 0; i < 7; i++) {
            const q = road(m + r() * 3 - 1.5, side * (d + r() * 2.4 - 1.2));
            Q.card(q.x, GY + 0.1, q.z, 0.9, 0.45 + r() * 0.35, q.h + r() * 3, 0, WEED[(n + i) % 4], Q.CLUMP);
          }
      }
  }
  const WEED = ['#7f9f42', '#6f9239', '#94ab50', '#5f8433']; // cỏ dại, lác mọc mé nước
  const lily = (B, x, z, r) => {
    for (let i = 0; i < 4; i++)
      B.add(
        TN.kit.NUT,
        ['#5f8f3a', '#74a548', '#4f7f34'][i % 3],
        M4(x + r() * 2.4 - 1.2, WATER + 0.05, z + r() * 2.4 - 1.2, r() * 3, 0.7 + r() * 0.7, 0.16, 0.6 + r() * 0.6),
      );
    if (r() < 0.3) B.add(TN.kit.NUT, '#a78bd0', M4(x, WATER + 0.3, z, 0, 0.2));
  };
  // Dãy nhà hai bên đường. Phía rạch trong khu chợ có thêm gian nhà sàn chìa ra mặt nước
  function houses(X, k, s0, s1) {
    const Q = TN.kit,
      { B, F } = X,
      { frame, bx, shell, gable, plant, mat } = Q,
      // chỗ đã có nhà thật (nhathat.js) thì thôi, không rải nữa
      that = (s, side) => {
        const p = road(s, side * (FL + 4));
        return NT.co(p.x, p.z);
      };
    let bo = null;
    for (const [t0, t1, kind] of TOWNS)
      for (const side of [-1, 1]) {
        let het = true;
        for (let s = s0; s <= s1 && het; s += 10) het = that(s, side);
        if (het) continue;
        const q = rng(Math.round(t0) + side * 13 + k * 5);
        let s = Math.max(t0, s0);
        const lim = Math.min(t1, s1),
          town = kind === 'town';
        while (s < lim - 2.5) {
          // mảnh vừa có nhà thật vừa có chỗ giữ bản cũ: căn nào trùng chỗ nhà thật thì dựng rồi bỏ, các căn còn lại y nguyên
          bo?.();
          bo = null;
          const hit = RT.block[side].find(b => s + 0.4 > b[0] && s < b[1]);
          if (hit) {
            s = hit[1] + 0.01;
            continue;
          }
          const next = RT.block[side].find(b => b[0] > s),
            room = Math.min(lim, next ? next[0] : lim) - s;
          let w = town ? 4.1 + q() * (s > RT.quan[0] ? 4.4 : 1.6) : 5.4 + q() * 4.2;
          if (room < 3.4) {
            s += room + 0.02;
            continue;
          }
          if (room < w + 3) w = Math.min(room, 7.5);
          const mid = s + w / 2,
            o = FL + 2.1 * wideAt(mid, side);
          s += w + 0.02;
          if (that(mid, side)) bo = NT.moc([X.B, X.F, X.L, X.W, X.D, X.S, X.T, X.V, X.K], X.G);
          const u = q();
          if (!town && u < 0.3) {
            // khoảng trống: vườn, hàng rào cây, sân phơi
            const f = frame(mid, side, o);
            if (u < 0.05) {
              const a = w / 2 - 0.5;
              X.D.quad(f.v(-a, 0.06, 1.6), f.v(a, 0.06, 1.6), f.v(a, 0.06, -2.6), f.v(-a, 0.06, -2.6), '#dcb968', [0, 0, 1, 1]);
              bx(B, f, a * 2 + 0.3, 0.04, 4.6, '#3f78a0', 0, 0.03, -0.5);
              const p = f.v(w * 0.3, 0, -1);
              person(B, p[0], p[1], p[2], q() * 6, '#8a5a78');
            } else if (u < 0.2) {
              bx(B, f, w - 0.4, 0.9, 0.6, '#5b8638', 0, 0.45, 0.3);
              for (let n = 0; n < 7; n++) {
                const p = f.v(-w / 2 + 0.6 + q() * (w - 1.2), 0.85 + q() * 0.15, 0.3 + q() * 0.2);
                B.add(Q.NUT, ['#d8486a', '#e8b83a', '#f0f0e8'][n % 3], M4(p[0], p[1], p[2], 0, 0.1));
              }
            }
            for (let n = 0; n < 2; n++) {
              const p = f.v(q() * w - w / 2, 0, -2.5 - q() * 9);
              plant(B, ['palm', 'banana', 'leaf', 'areca', 'banana'][Math.floor(q() * 5)], p[0], GY - 0.2, p[2], q);
            }
            s += q() * 5;
            continue;
          }
          const f = frame(mid, side, o + 0.1);
          if (RT.keep && RT.lotBad(f, w, 12)) continue;
          if (!town && u < 0.46) {
            hut(X, f, w, q);
            continue;
          }
          const low = town && mid > RT.quan[0] && mid < RT.quan[1] && !(side > 0 && mid < RT.K.A9 - 20);
          low ? quan(X, f, w, q) : Q.house(X, q, f, w, town ? 'cho' : 'ribbon');
          if (town && !low && q() < 0.6) awning(X, f, w, q, 2.7);
          if (!town && q() < 0.5) {
            const h = w / 2 - 0.3;
            if (q() < 0.5) {
              for (const x of [-h, h]) {
                bx(B, f, 0.3, 1.5, 0.3, '#e4dcc8', x, 0.75, 2.2);
              }
              bx(B, f, w * 0.35, 0.75, 0.12, '#e4dcc8', -w * 0.3, 0.38, 2.2);
              bx(B, f, w * 0.35, 0.5, 0.05, '#4d6a70', -w * 0.3, 1, 2.2);
            } else {
              const p = f.v(h - 0.4, 0, 2);
              B.add(TREES.trunk, '#a5603a', M4(p[0], p[1] + 0.3, p[2], 0, 2, 0.6, 2));
              plant(B, 'areca', p[0], p[1] - 2.6, p[2], q);
            }
          }
          if (q() < 0.25) {
            for (const [n, x] of [
              [0, -0.5],
              [1, 0.5],
            ]) {
              const p = f.v(w / 2 - 1.2 + x * 0.9, 0.45, 1.1);
              B.add(TREES.blob, n ? '#7a5a42' : '#8a6448', M4(p[0], p[1], p[2], 0, 0.42, 0.5, 0.42));
            }
          } // lu nước
          if (town && side > 0 && !(RT.ke && mid > RT.ke)) {
            // phía sau giáp rạch
            const dep = canalAt(mid) - hwAt(mid) - o,
              c = Q.TIN[Math.floor(q() * 6)],
              h = w / 2 - 0.1;
            shell(F, f, -h, h, -dep - 3.4, -13, -0.1, 2.7, Q.TINTS[Math.floor(q() * 16)], null, true, q() < 0.6 ? 37 : 32);
            gable(F, f, -h, h, -dep - 3.4, -13, 2.7, 0.8, c, 0.15);
            for (const x of [-h + 0.2, h - 0.2])
              for (const z of [-dep - 3.2, -dep - 0.6]) bx(B, f, 0.18, 4.6, 0.18, '#a8a496', x, -2.3, z);
            bx(B, f, h * 2, 0.15, 3.6, '#8f8a7c', 0, -0.15, -dep - 1.7);
            if (q() < 0.4) {
              bx(B, f, 0.5, 0.1, 3, '#7d6a4a', h * 0.4, -1.3, -dep - 4.6);
            }
          }
        }
        bo?.();
        bo = null;
      }
  }
  // Mái hiên tôn chìa ra vỉa hè: thẳng hoặc uốn vòm, có khi buông thêm tấm bạt
  const TON = ['#a3abac', '#8f989a', '#b4bcbc', '#7d8a80', '#6f8f84', '#8a8f86'],
    BAT = ['#5d6a78', '#7fa9b0', '#4f7f6a', '#8a8f94', '#3f6fa0', '#a85a48'];
  function awning(X, f, w, q, y = 2.85) {
    const Q = TN.kit,
      { B, F } = X,
      h = w / 2 - 0.04,
      o = 1.7 + q() * 0.7,
      c = TON[Math.floor(q() * 6)],
      m = Q.mat(34, w, o);
    if (q() < 0.3) {
      const n = 5,
        P = i => {
          const u = i / n;
          return [y + 0.35 - (1 - Math.cos(u * 1.45)) * 0.95, Math.sin(u * 1.45) * o];
        };
      for (let i = 0; i < n; i++) {
        const [a, z0] = P(i),
          [b, z1] = P(i + 1);
        F.quad(f.v(-h, b, z1), f.v(h, b, z1), f.v(h, a, z0), f.v(-h, a, z0), c, m);
      }
    } else F.quad(f.v(-h, y - 0.5, o), f.v(h, y - 0.5, o), f.v(h, y + 0.1, 0), f.v(-h, y + 0.1, 0), c, m);
    for (const x of [-h + 0.08, h - 0.08]) Q.bx(B, f, 0.07, y - 0.5, 0.07, '#8b9194', x, (y - 0.5) / 2, o - 0.08);
    Q.bx(B, f, h * 2, 0.06, 0.06, '#8b9194', 0, y - 0.52, o - 0.08);
    if (q() < 0.28) {
      const b = BAT[Math.floor(q() * 6)],
        k = (q() - 0.5) * h,
        l = h * 0.8;
      B.quad(f.v(k - l, 1.95, o + 0.5), f.v(k + l, 2.05, o + 0.45), f.v(k + l, 2.62, 0.5), f.v(k - l, 2.7, 0.5), b);
      B.quad(f.v(k - l, 2.7, 0.5), f.v(k + l, 2.62, 0.5), f.v(k + l, 2.05, o + 0.45), f.v(k - l, 1.95, o + 0.5), b);
    }
  }
  // Quán, tiệm một tầng vách tôn mái tôn san sát, như dãy phố hai bên trường
  function quan(X, f, w, q, sign, sau) {
    const Q = TN.kit,
      { B, F, G } = X,
      { bx, mat } = Q,
      h = w / 2 - 0.05,
      H = 3.1 + q() * 0.9,
      dep0 = 11 + q() * 3,
      dep = sau || dep0, // nhà thật thì biết trước chiều sâu
      tin = q() < 0.6,
      c = tin ? ['#c3cbcd', '#aeb9bd', '#d3d8d6', '#9fb3ad', '#b7c4c9'][Math.floor(q() * 5)] : Q.TINTS[Math.floor(q() * 16)],
      cell = Math.floor(q() * 24),
      skin = tin ? 37 : 32,
      roof = TON[Math.floor(q() * 6)],
      top = q();
    Q.shell(F, f, -h, h, -dep, 0, -0.2, H, c, null, false, skin);
    if (top < 0.3) Q.gable(F, f, -h, h, -dep, 0.1, H, 0.6 + w * 0.1, q() < 0.25 ? '#9c4a35' : roof, 0.2);
    else
      F.quad(
        f.v(-h, H + 0.25, 0.1),
        f.v(h, H + 0.25, 0.1),
        f.v(h, H - 0.1, -dep - 0.3),
        f.v(-h, H - 0.1, -dep - 0.3),
        roof,
        mat(34, w, dep),
      );
    const hi = top < 0.3 ? H : H + (top > 0.62 ? 0.9 + q() * 0.8 : 0.3);
    F.quad(f.v(-h, 2.6, 0.02), f.v(h, 2.6, 0.02), f.v(h, hi, 0.02), f.v(-h, hi, 0.02), c, mat(skin, w, hi - 2.6));
    if (top >= 0.3)
      for (const [x, k] of [
        [-h, 1],
        [h, -1],
      ]) {
        const A = f.v(x, H - 0.1, 0),
          b = f.v(x, H - 0.1, -1.4),
          u = f.v(x, H + 0.2, -1.4),
          v = f.v(x, hi, 0);
        k > 0 ? F.quad(b, A, v, u, c) : F.quad(A, b, u, v, c);
      }
    const u = q();
    if (u < 0.62) Q.wall(F, f, -h, h, 0, 2.6, 0.03, '#ffffff', cell, 0, 0.68);
    else {
      F.quad(f.v(-h, 0, 0.03), f.v(h, 0, 0.03), f.v(h, 2.6, 0.03), f.v(-h, 2.6, 0.03), '#332e29');
      for (let x = -h + 0.15; x < h; x += 0.3) bx(B, f, 0.09, 1.75, 0.04, '#e9e8e2', x, 0.95, 0.1);
      for (const y of [0.35, 1.5]) bx(B, f, h * 2, 0.07, 0.05, '#e9e8e2', 0, y, 0.12);
    }
    if (sign) {
      bx(B, f, h * 2 - 0.1, 1.35, 0.1, sign.c, 0, 3.5, 0.2);
      Q.label(G, f, 0, 3.5, 0.27, h * 2 - 0.2, 1.2, sign.n, sign.c, sign.f || '#ffffff');
    } else if (q() < 0.72) {
      const l = h * (0.6 + q() * 0.38),
        y = 2.95 + q() * 0.25;
      Q.wall(F, f, -l, l, y, y + 0.95 + q() * 0.3, 0.2, '#ffffff', cell, 0.69, 1);
      bx(B, f, l * 2, 1.05, 0.08, '#8b9194', 0, y + 0.5, 0.13);
    }
    awning(X, f, w, q);
    deco(X, f, w, q);
  }
  TN.quan = quan;
  const cart = (X, f, x, z, q) => {
    const Q = TN.kit,
      { B } = X;
    Q.bx(B, f, 1.25, 0.8, 0.6, ['#dfe6e4', '#d8b84a', '#4f8f5a', '#c9d3d6'][Math.floor(q() * 4)], x, 0.62, z);
    Q.bx(B, f, 1.2, 0.55, 0.55, '#a9c6cc', x, 1.3, z);
    Q.bx(B, f, 1.35, 0.08, 0.75, '#c8503a', x, 1.62, z);
    for (const k of [-0.45, 0.45]) Q.bx(B, f, 0.08, 0.36, 0.36, '#1d1e20', x + k, 0.2, z + 0.3);
  }; // xe hàng rong tủ kính
  function deco(X, f, w, q) {
    // thùng, bao, ghế nhựa, dù, xe hàng rong trước quán
    const Q = TN.kit,
      { B } = X,
      { bx } = Q,
      h = w / 2 - 0.4,
      u = q(),
      x = (q() - 0.5) * h;
    if (u < 0.2) {
      cart(X, f, x, 2.3, q);
      const c = q() < 0.5 ? '#c26aa8' : UMB[Math.floor(q() * 4)];
      Q.umbrella(B, f, x + 0.7, 2.6, c);
      const p = f.v(x, 0, 1.5);
      person(B, p[0], p[1], p[2], f.ry, CLOTHES[Math.floor(q() * 7)]);
    } else if (u < 0.42) {
      const c = q() < 0.6 ? '#8fc83a' : '#c43c2f';
      Q.tableSet(B, f, x - 0.7, 1.7, c, q);
      if (w > 5) Q.tableSet(B, f, x + 1.3, 1.9, c, q);
      if (q() < 0.6) Q.umbrella(B, f, x + 0.2, 2.4, q() < 0.5 ? '#c26aa8' : '#2d6fa8');
    } else if (u < 0.66)
      for (let n = 0; n < 1 + q() * 3; n++)
        Q.moto(B, f, -h + 0.5 + n * 0.85, 1.6 + q() * 0.5, q() * 0.6 - 0.3, MOTO[Math.floor(q() * 4)]);
    else if (u < 0.84) {
      for (let n = 0; n < 5; n++)
        bx(
          B,
          f,
          0.62,
          0.34,
          0.45,
          ['#d8a62a', '#c43c2f', '#3f7fae', '#e2dccb'][Math.floor(q() * 4)],
          -h + 0.5 + (n % 2) * 0.68,
          0.22 + Math.floor(n / 2) * 0.35,
          0.6,
        );
      for (let n = 0; n < 3; n++) {
        const p = f.v(h - 0.5 - n * 0.6, 0.28, 0.7 + q() * 0.4);
        B.add(Q.NUT, '#e6e2d6', M4(p[0], p[1], p[2], q() * 3, 0.4, 0.34, 0.3));
      }
    } else {
      const c = UMB[Math.floor(q() * 4)];
      for (let n = 0; n < 7; n++)
        bx(
          B,
          f,
          0.34,
          0.7,
          0.06,
          ['#c8484a', '#e8e4da', '#3f6fa8', '#d8a63a', '#4a4f58', '#c77fa8'][(n + (w | 0)) % 6],
          -h + 0.4 + (n * (h * 2 - 0.6)) / 6,
          1.75,
          1.2,
        );
      bx(B, f, h * 2, 0.05, 0.05, '#8b9194', 0, 2.14, 1.2);
    }
    if (q() < 0.3) {
      const p = f.v((q() - 0.5) * w * 0.7, 0, 2);
      person(B, p[0], p[1], p[2], q() * 6, CLOTHES[Math.floor(q() * 7)]);
    }
  }
  // Vạch sang đường và gờ giảm tốc vàng trước cổng trường THPT
  function schoolZone(X, has) {
    const { B } = X;
    for (const [s, g] of [[RT.K.A9 + 264, 1]]) {
      if (!has(s)) continue;
      const q = (o0, o1, d0, d1, c) => {
        const P = (o, d) => {
          const p = road(s + o, d);
          return [p.x, p.y + 0.045, p.z];
        };
        B.quad(P(o0, d0), P(o0, d1), P(o1, d1), P(o1, d0), c);
      };
      for (let d = -2.95; d < 2.9; d += 0.92) q(-1.5, 1.5, d, d + 0.46, g ? '#ecebe4' : '#c9c7bf');
      if (g)
        for (const o of [-24, -18, -12, 11, 17, 23])
          for (let n = 0; n < 5; n++) q(o + n * 0.5, o + n * 0.5 + 0.17, -2.95, 2.95, '#cfaa5c');
    }
  }
  // Một tấm bạt căng xéo: x0..x1, z0 (trong) tới z1 (ngoài), mép ngoài thấp hơn, bốn cọc
  function tarp(X, f, x0, x1, z0, z1, y, c, r) {
    const { B } = X,
      n = Math.max(2, Math.round((x1 - x0) / 1.5)),
      w = (x1 - x0) / n,
      d = shadeOf(c, 0.72);
    for (let i = 0; i < n; i++) {
      const a = x0 + i * w,
        b = a + w,
        sg = i % 2 ? [0.05, -0.09] : [-0.09, 0.05],
        P = [
          f.v(a, y - 0.34 + sg[0], z1),
          f.v(b, y - 0.34 + sg[1], z1),
          f.v(b, y + 0.16 + sg[1] * 0.6, z0),
          f.v(a, y + 0.16 + sg[0] * 0.6, z0),
        ];
      B.quad(P[0], P[1], P[2], P[3], i % 2 ? c : shadeOf(c, 0.93));
      B.quad(P[3], P[2], P[1], P[0], d);
      B.quad(f.v(a, y - 0.56 + sg[0], z1 + 0.02), f.v(b, y - 0.56 + sg[1], z1 + 0.02), P[1], P[0], shadeOf(c, 0.85));
    }
    for (const x of [x0 + 0.05, x1 - 0.05]) for (const z of [z0, z1]) TN.kit.bx(B, f, 0.05, y, 0.05, '#8a8f8f', x, y / 2, z);
  }
  // Khoảng lề trước chợ: lều bạt, dù, sạp hàng, xe đẩy, băng rôn. Số là mốc đo trên ảnh
  const TARPS = [
    // mốc, bề ngang, [trong, ngoài] tính từ tim đường, cao, màu
    [4309.6, 4.2, 10.4, 6.2, 2.1, '#a39c8c'],
    [4305, 4.4, 10.6, 6, 2.15, '#8f8a7e'],
    [4300.4, 4.2, 10.8, 6.1, 2.2, '#b3ab98'],
    [4296, 4, 11.4, 6.4, 2.25, '#c9c0aa'],
    [4290.6, 4.6, 11.8, 6.6, 2.5, '#d5ccb4'],
    [4291, 4.2, 8, 5.4, 1.95, '#7d7a74'],
    [4285.6, 4.4, 11.8, 7, 2.6, '#d8c9a0'],
    [4281.2, 3.8, 11.6, 6.6, 2.3, '#4fa86a'],
    [4277, 4.2, 11.4, 6.4, 2.3, '#cfc4a2'],
    [4272.4, 4.4, 11.2, 6, 2.1, '#dfe2e0'],
    [4267.8, 4.2, 11, 6, 2.1, '#b9c9da'],
    [4263.2, 4.4, 11.2, 6.1, 2.2, '#e6e2d4'],
    [4258.6, 4.2, 11, 6, 2.1, '#8f959a'],
    [4254.2, 4, 10.6, 5.8, 2, '#6f706c'],
    [4249.6, 3.8, 9.6, 5.6, 2, '#77746c'],
    [4240.4, 4.6, 10.6, 6.2, 2.05, '#a9a596'],
    [4235.6, 4.4, 10.8, 6.2, 2.1, '#8f8c82'],
    [4231, 4.2, 10.8, 6, 2.1, '#a09c8e'],
    [4224.8, 4.6, 11, 6.2, 2.2, '#b9c4c0'],
    [4220, 4.4, 11, 6.2, 2.15, '#cfcaba'],
    [4215.4, 4.2, 10.8, 6, 2.1, '#9aa39c'],
    [4193, 4.4, 10.8, 6.8, 2.3, '#c3bca8'],
    [4188.4, 4.2, 10.6, 6.6, 2.2, '#d5cdb8'],
    [4183.6, 4.2, 10.8, 6.8, 2.2, '#bfb8a6'],
  ];
  function market(X, has) {
    const Q = TN.kit,
      { B, G } = X,
      { bx } = Q,
      z0 = v => RT.K.A9 + v - 4499.6,
      at = (v, o, side = -1) => Q.frame(z0(v), side, o),
      id = x => x,
      E = (k, v, o, ...a) => {
        if (has(z0(v))) EX[k](X, at(v, o), id, rng(Math.round(v * 10)), [0, 0, 0, ...a]);
      };
    TARPS.forEach(([v, w, a, b, y, c], i) => {
      if (!has(z0(v))) return;
      const r = rng(Math.round(v * 7)),
        f = at(v, b),
        d = a - b;
      tarp(X, f, -w / 2, w / 2, -d, 0, y, c);
      for (let z = -0.9; z > -d + 0.7; z -= 2.3)
        for (const x of w > 4 ? [-w / 4, w / 4] : [0]) if (r() < 0.86) stall(X, f, x, z, r, false);
      if (r() < 0.5) {
        const p = f.v((r() - 0.5) * w, 0.2, -0.2);
        for (let n = 0; n < 4; n++)
          B.add(Q.NUT, GOODS[Math.floor(r() * 7)], M4(p[0] + r() * 0.8 - 0.4, p[1], p[2] + r() * 0.8 - 0.4, 0, 0.3, 0.2, 0.3));
      }
      if (i % 4 === 1) L1(X, f, y - 0.3, -d / 2);
    });
    E('umb', 4287, 6.2, '#c9a878');
    E('umb', 4286, 9, '#e6e2d6');
    E('umb', 4209.4, 6, '#3f9a4a');
    E('umb', 4206.8, 6.6, '#c8605a');
    E('umb', 4244.4, 6.4, '#d8a63a');
    E('umb', 4172.6, 8.4, '#2d5fb8');
    E('umb', 4152.4, 8, '#2d5fb8');
    E('cart', 4247.4, 5.9, '#e6e8e4', '#3f86c0', 'SINH TỐ – TRÁI CÂY');
    E('cart', 4228.6, 5.9, '#dcd6c6', '#d8602a', 'THUỐC BẮC');
    E('cart', 4313, 6.6, '#c9c2b0', '#c9b48a', 'TRÁI CÂY');
    E('board', 4243, 6.2, 1.5, 1.5, '#dcdcd6', '#3a3f44', 'Y HỌC CỔ TRUYỀN VIỆT HOA');
    E('chair', 4250.8, 5.9, '#c8392f');
    E('chair', 4246, 6.6, '#c8392f');
    E('bin', 4181.4, 7.6);
    E('bin', 4315.4, 7.4);
    for (const [v, o, n, s] of [
      [4312.5, 6, 2, 0.7],
      [4298.6, 5.8, 2, 1],
      [4270.6, 5.7, 3, 0.8],
      [4252, 6.4, 2, 0.8],
      [4237.6, 5.9, 3, 0.8],
      [4218, 5.9, 3, 0.8],
      [4194, 9.8, 6, 0.75],
      [4188, 9.6, 6, 0.75],
      [4184, 6.2, 3, 0.8],
      [4164, 8.6, 4, 0.8],
      [4157, 7.4, 4, 0.8],
    ])
      if (has(z0(v))) {
        const r = rng(Math.round(v)),
          f = at(v, o);
        for (let i = 0; i < n; i++) Q.moto(B, f, i * s, 0, r() * 0.6 - 0.3, MOTO[Math.floor(r() * 4)]);
      }
    for (const [v, o] of [
      [4191, 7.6],
      [4187, 7.4],
      [4182, 7.8],
      [4166.4, 9.4],
    ])
      if (has(z0(v))) Q.tableSet(B, at(v, o), 0, 0, '#c43c2f', rng(Math.round(v)));
    for (let v = 4156; v < 4318; v += 3.7)
      if (has(z0(v))) {
        const r = rng(Math.round(v * 3)),
          p = at(v + r() * 2, 5.2 + r() * 0.5).v(0, 0, 0);
        if (r() < 0.62) {
          person(B, p[0], p[1], p[2], r() * 6, CLOTHES[Math.floor(r() * 7)]);
          if (r() < 0.45) B.add(TREES.cone, '#e2cf9a', M4(p[0], p[1] + 1.72, p[2], 0, 0.32, 0.2, 0.32));
        }
      }
    if (has(z0(4177.6))) {
      const f = at(4177.6, 7.9);
      for (const [x, y, s] of [
        [0, 1.2, 1.05],
        [-0.25, 2.6, 0.95],
        [-0.7, 3.9, 0.8],
      ]) {
        const p = f.v(x, y, 0);
        B.add(TREES.trunk, '#7d7060', M4(p[0], p[1], p[2], 0, s, 3, s));
      }
      for (const [x, y, z, R] of [
        [-3.2, 6, 0.8, 1.5],
        [-5.6, 6.7, 1.6, 1.4],
        [-1, 5.7, 1.6, 1.3],
        [-2.6, 5.6, -1.8, 1.3],
        [-8, 6.9, 0.6, 1.2],
        [-6.8, 6, -0.6, 1.2],
        [-4.4, 7.1, -0.4, 1.3],
        [1, 5.6, -0.4, 1.2],
      ]) {
        const v = f.v(x, y, z),
          A = f.v(-0.7, 4.6, 0);
        B.quad(A, v, [v[0], v[1] + 0.16, v[2]], [A[0], A[1] + 0.2, A[2]], '#8a7d6a');
        B.quad(v, A, [A[0], A[1] + 0.2, A[2]], [v[0], v[1] + 0.16, v[2]], '#8a7d6a');
        Q.crown(v[0], v[1], v[2], R, R * 0.3, 5, ['#6f9c3f', '#7fae48', '#8ab850'], rng((9 + x * 7) | 0));
      }
    }
    if (has(RT.K.LC)) {
      // băng rôn chợ văn minh giữa hai trụ xanh, hai bên lối vào có bảng hiệu vàng
      const f = at(4202.7, 12.4);
      for (const x of [-5.7, 5.7]) bx(B, f, 0.42, 5.6, 0.42, '#2a4a9a', x, 2.8, 0);
      bx(B, f, 11.4, 1.42, 0.06, '#2f4c96', 0, 4.95, 0.1);
      mark(X, f, 0, 4.95, 0.16, 11.2, 1.36, 'CHỢ VĂN MINH TRUNG AN', '#30509c', '#dfe4ee');
      const b = Q.frameAt(...f.v(0, 0, 0), f.ry + Math.PI);
      mark(X, b, 0, 4.95, 0.02, 11.2, 1.36, 'CHỢ VĂN MINH TRUNG AN', '#30509c', '#dfe4ee');
      for (const [k, o] of [
        [1, -5.75],
        [-1, 5.7],
      ]) {
        const g = Q.frameAt(...f.v(o, 0, 0), f.ry + (k * Math.PI) / 2),
          sg = (z, w, y, t, c, e) => {
            bx(B, g, w + 0.1, 0.9, 0.08, shadeOf(c, 0.7), k * z, y, 0.5);
            mark(X, g, k * z, y, 0.56, w, 0.82, t, c, e);
          };
        sg(3.4, 3.6, 3.3, 'ĐIỆN GIA DỤNG', '#d8a02a', '#8a2a1a');
        sg(8, 3.8, 3.4, 'NỒI – BẾP – QUẠT', '#e0ac38', '#7a2a1a');
        sg(12, 3, 3.3, 'GIA VỊ', '#d8902a', '#ffffff');
        const r = rng(k + 7);
        for (let z = 1.5; z < 14; z += 3.1) {
          tarp(X, g, k * z - 1.5, k * z + 1.5, 0, 1.9, 2.7, BAT[Math.floor(r() * 6)]);
          if (r() < 0.9) stall(X, g, k * z, 1, r, false);
        }
      }
    }
    if (has(z0(4246))) {
      const f = at(4246, 6.2),
        g = Q.frameAt(...f.v(0, 0, 0), RT.K && road(z0(4246)).h);
      bx(B, g, 0.08, 3, 0.08, '#a9b1b3', 0, 1.5, 0);
      bx(B, g, 0.8, 1.15, 0.05, '#2f7fc8', 0, 2.7, 0.05);
      bx(B, g, 0.56, 0.3, 0.03, '#dfeaf2', 0, 2.85, 0.1);
      mark(X, g, 0, 2.35, 0.1, 0.72, 0.24, 'CHỢ TRUNG AN', '#2f7fc8', '#ffffff');
    }
    if (has(z0(4410))) loadSign(X, z0(4410), -1);
    if (has(z0(4353))) loadSign(X, z0(4353), 1);
    if (has(z0(4323.9))) {
      const p = road(z0(4323.9), 4.5);
      B.box(0.34, 7.6, 0.34, '#b0aca3', p.x, GY + 3.8, p.z);
    }
    for (const v of [4323.9, 4299, 4274.6, 4242.2, 4192])
      if (has(z0(v))) {
        const p = road(z0(v), 4.5);
        B.box(0.46, 1.3, 0.46, '#3f86b8', p.x, GY + 0.66, p.z);
        for (const [y, o] of [
          [0.55, 0.24],
          [0.95, 0.24],
        ]) {
          const q = road(z0(v) + (y > 0.7 ? 0.1 : -0.1), 4.5 - o);
          B.add(Q.NUT, '#e2b43a', M4(q.x, GY + y, q.z, 0, 0.13));
        }
      } // chân cột vẽ hoa
  }
  const L1 = (X, f, y, z) => X.L.box(0.9, 0.05, 0.06, '#eef6ff', ...f.v(0, y, z), f.ry);
  // Biển hạn chế tải trọng 8 tấn và bảng tên cầu
  function loadSign(X, s, dir) {
    const Q = TN.kit,
      { B } = X,
      p = road(s, dir * 4.75),
      g = Q.frameAt(p.x, p.y, p.z, p.h + (dir > 0 ? Math.PI : 0)),
      id = x => x;
    bx8(B, g, Q);
    EX.disc(X, g, id, null, [0, 0, 2.75, 0.5, '#c8281f']);
    const k = Q.frameAt(...g.v(0, 0, 0.02), g.ry);
    EX.disc(X, k, id, null, [0, 0, 2.75, 0.38, '#f4f2ec']);
    mark(X, k, 0, 2.77, 0.39, 0.5, 0.42, '8t', '#f4f2ec', '#17181a');
    Q.bx(B, g, 1.02, 0.5, 0.04, '#1f4fb0', 0, 2.12, 0.36);
    mark(X, g, 0, 2.12, 0.4, 1, 0.46, 'CẦU TRÀ ẾCH KM 10+385 – ĐT921', '#2456b8', '#ffffff');
  }
  const bx8 = (B, g, Q) => {
    for (let i = 0; i < 9; i++) Q.bx(B, g, 0.09, 0.36, 0.09, i % 2 ? '#f1efe8' : '#9aa1a4', 0, 0.18 + i * 0.36, 0.28);
  };
  // Cột điện trung thế hai tầng xà phía chợ, đèn cần cong hai bên lề
  function lamps(X, s0, s1) {
    const Q = TN.kit,
      { B, L, W } = X,
      has = s => s >= s0 && s < s1,
      P = RT.poles3;
    const off = s =>
      Math.abs(s - RT.K.A9 - 191.2) < 1
        ? 5.9
        : Math.abs(s - RT.K.A9 + 46) < 1
          ? 8.1
          : RT.fronts.some(q => s > q[0] - 4 && s < q[1] + 4)
            ? 8.15
            : s > RT.apron[0] && s < RT.apron[1]
              ? 7.5
              : 4.9 + 3 * wideAt(s, -1);
    P.forEach((s, n) => {
      if (has(s)) {
        const q = road(s, -off(s)),
          le = RT.lean(s);
        if (le) {
          const p = road(s - le[0], -off(s) + le[1]);
          stick(B, [p.x, GY - 0.1, p.z], [q.x, GY + 12.2, q.z], 0.33, '#a9a9a4');
        } else B.box(0.32, 12.4, 0.32, '#a9a9a4', q.x, GY + 6, q.z);
        if (RT.dense(s))
          B.box(
            0.8,
            0.7,
            0.8,
            '#b5b1a6',
            le ? road(s - le[0], -off(s) + le[1]).x : q.x,
            GY + 0.3,
            le ? road(s - le[0], -off(s) + le[1]).z : q.z,
            q.h,
          );
        for (const y of [10.3, 11.9]) {
          B.box(2.3, 0.12, 0.12, '#7f8688', q.x, GY + y, q.z, q.h);
          for (const o of [-1.05, 0, 1.05]) {
            const p = road(s, -off(s) + o);
            B.box(0.09, 0.3, 0.09, '#6a5148', p.x, GY + y + 0.2, p.z);
          }
        }
        const m = P[n + 1];
        if (m != null && m - s < 90)
          for (const y of [10.65, 12.25])
            for (const o of [-1.05, 0, 1.05]) {
              const f = t => {
                const p = road(s + (m - s) * t, -(off(s) + (off(m) - off(s)) * t) + o);
                return [p.x, GY + y - 3.2 * t * (1 - t), p.z];
              };
              for (let u = 0; u < 4; u++) {
                const A = f(u / 4),
                  C = f((u + 1) / 4);
                B.quad(A, C, [C[0], C[1] + 0.035, C[2]], [A[0], A[1] + 0.035, A[2]], '#3a3f42');
              }
            }
      }
    });
    for (let s = Math.ceil(s0 / 46) * 46; s < s1; s += 46)
      if (
        !RT.fix(s) &&
        townAt(s) === 'town' &&
        !TN.brAt(s, 3) &&
        !RT.streets.some(q => q.side > 0 && Math.abs(q.s - s) < q.w + 1)
      )
        curved(X, s, 1, 4.5 + 3.1 * wideAt(s, 1));
    for (const s of RT.lampAt)
      if (has(s)) {
        curved(X, s, 1, 4.5 + 3.1 * wideAt(s, 1));
        if (Math.abs(s - RT.K.A9 - 105.2) < 1)
          for (const [o, y] of [
            [0.3, 5.6],
            [-0.3, 6.1],
          ]) {
            const p = road(s + o, 4.5);
            B.add(
              TREES.cone,
              '#b9c0c4',
              new THREE.Matrix4().compose(
                new THREE.Vector3(p.x, GY + y, p.z),
                new THREE.Quaternion().setFromEuler(new THREE.Euler(0, p.h, o > 0 ? 1.4 : -1.4)),
                new THREE.Vector3(0.3, 0.5, 0.3),
              ),
            );
          }
      }
    for (const s of RT.lampR) if (has(s)) curved(X, s, -1, 6.6);
    for (const v of [4350, 4400, 4444.6]) {
      const s = RT.K.A9 + v - 4499.6;
      if (has(s)) {
        const p = road(s, -4.45);
        B.box(0.14, 8, 0.14, '#a9b1b3', p.x, p.y + 3.6, p.z);
        for (const k of [-1, 1]) {
          const a = road(s, -4.45 + k * 1.1),
            t = road(s, -4.45 + k * 2.1);
          B.box(2.1, 0.08, 0.08, '#a9b1b3', a.x, p.y + 7.6, a.z, p.h);
          L.box(0.8, 0.1, 0.3, '#ffe9c4', t.x, p.y + 7.58, t.z, t.h);
        }
        decal(W, road(s, -2), 8);
      }
    }
  }
  // thanh nghiêng tiết diện vuông nối hai điểm, và cuộn dây cáp treo trên cột
  function stick(B, a, b, w, c) {
    const k = w / 2,
      P = (p, i) => [p[0] + [-k, k, k, -k][i], p[1], p[2] + [-k, -k, k, k][i]];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      B.quad(P(a, j), P(a, i), P(b, i), P(b, j), shadeOf(c, 0.88 + (i % 2) * 0.16));
    }
  }
  function coil(B, p, y, R, h) {
    const n = 12,
      c = Math.cos(h),
      s = Math.sin(h),
      P = (i, q) => [
        p.x + Math.cos((i / n) * 6.2832) * q * c,
        y + Math.sin((i / n) * 6.2832) * q * 1.15,
        p.z - Math.cos((i / n) * 6.2832) * q * s,
      ];
    for (let i = 0; i < n; i++) {
      B.quad(P(i, R), P(i + 1, R), P(i + 1, R - 0.1), P(i, R - 0.1), '#1b1c1e');
      B.quad(P(i, R - 0.1), P(i + 1, R - 0.1), P(i + 1, R), P(i, R), '#1b1c1e');
    }
  }
  function curved(X, s, side, d) {
    const { B, L, W } = X,
      p = road(s, side * d);
    B.box(0.22, 6.4, 0.22, '#b3afa5', p.x, GY + 3.2, p.z);
    let a = [d, 6.2];
    for (const [x, y] of [
      [d - 0.15, 7],
      [d - 0.7, 7.6],
      [d - 1.7, 7.95],
    ]) {
      const A = road(s, side * a[0]),
        C = road(s, side * x),
        v = [
          [A.x, GY + a[1], A.z],
          [C.x, GY + y, C.z],
        ];
      for (const [i, j] of [
        [0, 1],
        [1, 0],
      ])
        B.quad(v[i], v[j], [v[j][0], v[j][1] + 0.09, v[j][2]], [v[i][0], v[i][1] + 0.09, v[i][2]], '#8f979a');
      a = [x, y];
    }
    const t = road(s, side * (d - 2));
    L.box(0.75, 0.1, 0.28, '#ffe9c4', t.x, GY + 7.95, t.z, t.h);
    decal(W, { x: t.x, y: road(s).y, z: t.z }, 7.5);
  }
  // Nhà vách tôn, vách ván, mái tôn, hiên thấp có võng
  function hut(X, f, w, q) {
    const Q = TN.kit,
      { B, F } = X,
      { bx, shell, gable, wall } = Q,
      h = w / 2 - 0.4,
      dep = 8 + q() * 4,
      z = -1.5 - q() * 2,
      wood = q() < 0.4,
      tint = wood ? '#9a7a56' : ['#a9bfc6', '#b9c9a8', '#c9bfa8', '#9fb4bc'][Math.floor(q() * 4)],
      c = Q.TIN[Math.floor(q() * 6)];
    shell(F, f, -h, h, z - dep, z, -0.2, 2.8, tint, null, true, wood ? 32 : 37);
    gable(F, f, -h, h, z - dep, z + 0.2, 2.8, 1.2 + w * 0.08, c, 0.35, q() < 0.5);
    F.quad(
      f.v(-h - 0.2, 2.25, z + 2.6),
      f.v(h + 0.2, 2.25, z + 2.6),
      f.v(h + 0.2, 2.85, z),
      f.v(-h - 0.2, 2.85, z),
      c,
      Q.mat(34, w, 2.6),
    );
    for (const x of [-h, 0, h]) bx(B, f, 0.1, 2.3, 0.1, '#7d6a4a', x, 1.15, z + 2.4);
    bx(B, f, 1.1, 2.1, 0.06, '#5a4630', -h * 0.3, 1.05, z + 0.04);
    bx(B, f, 1, 0.9, 0.06, '#46596a', h * 0.45, 1.45, z + 0.04);
    net(B, f, 0, h, z + 1.5, ['#d8483b', '#2f6fb0', '#4f9a63'][Math.floor(q() * 3)]);
    if (q() < 0.5) Q.moto(B, f, -h + 0.8, z + 1.4, 0.2, '#22272b');
  }
  const net = (B, f, x0, x1, z, c) => {
    const n = 5,
      P = (t, w) => f.v(x0 + (x1 - x0) * t, 1.35 - Math.sin(t * Math.PI) * 0.75, z + w);
    for (let i = 0; i < n; i++) {
      const w = 0.1 + 0.3 * Math.sin(((i + 0.5) / n) * Math.PI);
      B.quad(P(i / n, w), P((i + 1) / n, w), P((i + 1) / n, -w), P(i / n, -w), c);
      B.quad(P(i / n, -w), P((i + 1) / n, -w), P((i + 1) / n, w), P(i / n, w), c);
    }
  }; // võng
  // Lộ nhỏ đi vào trong
  function street(X, q) {
    if (q.net) return;
    const Q = TN.kit,
      { B, G, L, W } = X,
      r = rng(Math.round(q.s) + 5),
      k = q.side,
      HW = hwAt(q.s),
      c = k > 0 ? canalAt(q.s) : 0,
      P = (o, d, y) => {
        const p = road(q.s + o, k * d);
        return [p.x, GY + y, p.z];
      },
      rise = Math.max(0, road(q.s).y - GY),
      up = d => Math.max(k > 0 ? 2 * smooth((HW + 20 - Math.abs(d - c)) / 20) : 0, q.d0 ? 0 : rise * smooth((13 - d) / 8)),
      st = q.d0 || 4.3;
    const strip = (o0, o1, d0, d1, y0, y1, col) => {
      const a = P(o0, d0, y0),
        b = P(o1, d0, y0),
        e = P(o1, d1, y1),
        g = P(o0, d1, y1);
      k > 0 ? B.quad(a, g, e, b, col) : B.quad(a, b, e, g, col);
    };
    for (let d = st; d < q.L; d += 6) {
      const n = Math.min(q.L, d + 6);
      strip(-q.w, q.w, d, n, up(d) + 0.07, up(n) + 0.07, k > 0 ? '#6d6c69' : '#a5a196');
      if (up(d) + up(n) > 0.1)
        for (const o of [-q.w, q.w]) {
          const A = P(o, d, up(d) + 0.9),
            b = P(o, n, up(n) + 0.9),
            u = P(o, n, up(n) + 0.98),
            v = P(o, d, up(d) + 0.98);
          B.quad(A, b, u, v, '#dfe3e4');
          B.quad(v, u, b, A, '#dfe3e4');
          const w = P(o, d, up(d) + 0.5);
          if (q.truss) {
            const T = '#a3abae',
              pr = (a, b, c) => {
                for (const [u, v] of [
                  [a, b],
                  [b, a],
                ])
                  B.quad(u, v, [v[0], v[1] + 0.1, v[2]], [u[0], u[1] + 0.1, u[2]], c);
              };
            pr(P(o, d, up(d) + 1.65), P(o, n, up(n) + 1.65), T);
            pr(P(o, d, up(d) + 0.2), P(o, n, up(n) + 0.2), T);
            for (let e = 0; e < 3; e++) {
              const a = d + ((n - d) * e) / 3,
                b = d + ((n - d) * (e + 1)) / 3,
                m = P(o, a, up(a) + 0.9);
              B.box(0.12, 1.6, 0.12, T, m[0], m[1], m[2]);
              pr(P(o, a, up(a) + (e % 2 ? 0.25 : 1.6)), P(o, b, up(b) + (e % 2 ? 1.6 : 0.25)), '#b4bbbe');
            }
          } else B.box(0.14, 0.95, 0.14, '#f1efe8', w[0], w[1], w[2]);
          const g = P(o, d, -0.1),
            h = P(o, n, -0.1),
            t = P(o, n, up(n) + 0.07),
            z = P(o, d, up(d) + 0.07);
          if (Math.abs(d + 3 - c) > HW) {
            B.quad(g, h, t, z, '#a59c86');
            B.quad(z, t, h, g, '#a59c86');
          }
        }
    }
    if (k > 0)
      for (const d of [c - 5, c + 5])
        for (const o of [-1.6, 1.6]) {
          const p = P(o, d, -1.6);
          B.box(0.45, 6, 0.45, '#b9b5aa', p[0], p[1], p[2]);
        }
    const h0 = road(q.s).h,
      p0 = road(q.s + q.w + 0.9, k * 6.6);
    if (q.n) {
      B.box(0.07, 2.8, 0.07, '#8b9194', p0.x, GY + 1.4, p0.z);
      for (const t of [0, Math.PI]) {
        const m = textPanel(1.9, 0.5, q.n.toUpperCase(), '#1f4fa3');
        m.rotation.y = h0 + t;
        m.position.set(p0.x + Math.sin(h0 + t) * 0.04, GY + 2.6, p0.z + Math.cos(h0 + t) * 0.04);
        G.add(m);
      }
    }
    if (q.cho)
      for (let d = 14; d < q.L - 20; d += 3.4)
        for (const o of [-1, 1])
          if (r() < 0.6) {
            const p = road(q.s + o * (q.w + 0.5), k * d);
            stall(X, TN.kit.frameAt(p.x, GY, p.z, p.h + (o > 0 ? Math.PI : 0)), 0, 0.4, r, r() < 0.7);
          } // đường vào chợ: hàng rau, cá hai bên
    for (const o of [-1, 1])
      for (let d = q.cho ? 26 : 30; d < q.L - 8;) {
        const w = 5 + r() * 3.4,
          m = d + w / 2;
        d += w + (q.cho ? 0.05 : r() * 9);
        if (r() < (q.cho ? 0 : 0.3) || (k > 0 && Math.abs(m - c) < HW + 24) || taken(q.s + o * (q.w + 9), k * m)) continue;
        const p = road(q.s + o * (q.w + 1.6), k * m),
          f = Q.frameAt(p.x, GY, p.z, p.h + (o > 0 ? Math.PI : 0));
        const e = f.v(0, 0, -5),
          bo = NT.co(e[0], e[2]) && NT.moc([X.B, X.F, X.L, X.W, X.D, X.S, X.T, X.V, X.K], X.G); // đã có nhà thật
        q.cho ? Q.house(X, r, f, w, 'cho') : r() < 0.3 ? hut(X, f, w, r) : Q.house(X, r, f, w, 'alley');
        if (bo) bo();
      }
    for (let d = 34; d < q.L; d += 38) {
      const p = road(q.s - q.w - 0.7, k * d);
      if (k > 0 && Math.abs(d - c) < HW + 8) continue;
      B.box(0.16, 6.4, 0.16, '#b0aca0', p.x, GY + 3.2, p.z);
      const t = road(q.s - q.w + 0.5, k * d);
      L.box(0.34, 0.1, 0.7, '#ffe9c4', t.x, GY + 6.2, t.z, h0);
      decal(W, { x: t.x, y: GY + 0.1, z: t.z }, 6);
    }
  }
  // Chỗ này đã có công trình lớn hoặc rạch chưa
  const taken = (s, d) => {
    const k = Math.sign(d),
      D = Math.abs(d),
      c = canalAt(s),
      HW = hwAt(s);
    return (
      RT.places.some(p => p.side === k && Math.abs(p.s - s) < p.w / 2 + 7 && D < 14 + (TN.kit.DEPTH[p.t] || 20)) ||
      RT.inner.some(
        p =>
          Math.abs(p.s - s) < p.w / 2 + 7 &&
          Math.abs(d) > Math.abs(p.d) - 14 &&
          Math.abs(d) < Math.abs(p.d) + 40 &&
          Math.sign(p.d) === k,
      ) ||
      RT.bridges.some(q => d < c && Math.abs(q.s - s) < q.L + 14 + Math.abs(bend(q, d)) * 1.2) ||
      Math.abs(d - c) < HW + 5
    );
  };
  // Vườn cây sau nhà, bờ rạch bên kia, ghe xuồng
  function green(X, k, s0, s1) {
    const Q = TN.kit,
      { B, F } = X,
      { frame, plant } = Q,
      r = rng(k * 7 + 3),
      onSt = (s, side) => RT.streets.some(q => q.side === side && Math.abs(q.s - s) < q.w + 5);
    for (let s = s0 + 4; s < s1; s += 8) {
      const m = s + r() * 5,
        HW = hwAt(m),
        c = canalAt(m),
        t = townAt(m),
        E = c - HW;
      if (t && r() < 0.72) {
        const d = -(33 + r() * 10);
        if (!taken(m, d) && !onSt(m, -1)) {
          const p = road(m, d);
          plant(B, ['palm', 'palm', 'leaf', 'banana'][Math.floor(r() * 4)], p.x, GY - 0.4, p.z, r);
        }
      }
      if (t !== 'town' && E > 40 && !TN.brAt(m, 5) && !onSt(m, 1))
        for (let n = 0; n < 2; n++)
          if (r() < (t ? 0.8 : 0.45)) {
            const d = 34 + r() * (E - 36);
            if (RT.places.some(p => p.side > 0 && Math.abs(p.s - m) < p.w / 2 + 3 && d < E - 5)) continue;
            const p = road(m, d);
            plant(B, ['palm', 'leaf', 'banana', 'leaf'][Math.floor(r() * 4)], p.x, GY - 0.3, p.z, r);
          }
      if (!onSt(m, 1)) {
        const u = r();
        if (u < 0.86) {
          const p = road(m, c + HW + 2 + r() * (RT.far && m > RT.far[0] && m < RT.far[1] ? 4 : 6));
          plant(B, ['palm', 'palm', 'leaf', 'banana'][Math.floor(r() * 4)], p.x, GY - 0.5, p.z, r);
        }
        if (u < 0.5) {
          const p = road(m + 3, c + HW + 26 + r() * 10);
          plant(B, r() < 0.5 ? 'palm' : 'leaf', p.x, GY - 0.5, p.z, r);
        }
      }
      if (r() < 0.5) {
        const side = r() < 0.5 ? -1 : 1,
          p = road(m, c + side * (HW - 3.6 - r() * 1.6));
        if (side > 0 || !t || t !== 'town') lily(B, p.x, p.z, r);
      }
    }
    for (let s = s0; s < s1; s += 2.6)
      for (const e of townAt(s) === 'town' ? [1] : [-1, 1]) {
        const c = canalAt(s),
          HW = hwAt(s);
        if (r() < 0.22 || (e < 0 && TN.brAt(s, 2)) || onSt(s, 1)) continue;
        const p = road(s + r(), c + e * (HW - 0.6 - r() * 1.3));
        Q.card(p.x, GY - 0.35, p.z, 1.2, 0.5 + r() * 0.35, p.h + r() - 0.5, 0, WEED[Math.floor(r() * 4)], Q.CLUMP);
      }
    vuon(X, k, s0, s1);
    // lúa ngoài đồng ở những chỗ trống; phía rạch chỉ trồng khi dải đất đủ rộng
    for (let s = s0; s < s1; s += 1.5)
      if (!TN.brAt(s, 14))
        for (const side of [-1, 1].filter(v => trongAt(s, v) && (v < 0 || canalAt(s) - hwAt(s) > 45)))
          for (const d of side < 0 ? [10.5, 12.5, 15, 18, 22, 27, 33, 40] : [10.5, 12.5, 15, 18, 22, 27]) {
            if (r() < 0.12) continue;
            const p = road(s + r() * 1.5, side * (d + r() * 1.6)),
              u = (r() - 0.5) * 0.5,
              c = ['#cfe070', '#bfd862', '#d8dc74', '#b2d058'][Math.floor(r() * 4)];
            if (NT.trong(p.x, p.z, 1)) continue;
            Q.card(p.x, GY + 0.24, p.z, 1.5, 0.34, p.h + u, 0, c, Q.CLUMP);
          }
    for (let s = s0 + 12; s < s1 - 6; s += 25) {
      const m = s + r() * 8,
        c = canalAt(m),
        HW = hwAt(m);
      if (onSt(m, 1) || onSt(m - 6, 1) || onSt(m + 6, 1)) continue;
      const far = RT.far && m > RT.far[0] && m < RT.far[1];
      if (r() < (far ? 0.85 : 0.5) && !(RT.ke && m > RT.ke)) {
        const p = road(m, c + HW + (far ? 14 : 8)),
          f = Q.frameAt(p.x, GY - 0.1, p.z, p.h - Math.PI / 2),
          bo = NT.co(p.x, p.z) && NT.moc([X.B, X.F, X.L, X.W, X.D, X.S, X.T, X.V, X.K], X.G);
        hut(X, f, 6 + r() * 3, r);
        if (bo) bo();
      } // nhà bên kia rạch, quay mặt ra nước
      if (r() < 0.75) {
        const h = road(m).h,
          near = r() < 0.6 && !TN.brAt(m, 6),
          p = road(m + 9, c + (near ? -1 : 1) * (HW - 5.4));
        boat(B, p.x, p.z, once(((((h + (r() < 0.5 ? Math.PI : 0) + (r() - 0.5) * 0.16) % 6.28) + 6.28) % 6.28) / 6.28, r));
      }
    }
  }
  // Cổng chào bắc ngang đường
  // Cầu Trà Ếch: mặt bê tông, hai bên là giàn thép cao ngang ngực; cạnh đó còn cây cầu cũ lan can đỏ trắng
  function truss(X, i, j, side, y, pt, lay, ad, cem) {
    const { B, D } = X,
      c = '#99a1a5',
      d = 4.22;
    cem(i, j, side, -0.01, 3.9, ad(y, 0.05), ad(y, 0.05), '#b1ada2');
    {
      const A = pt(i, 0, y[0] + 0.056),
        b = pt(i, side * 3.9, y[0] + 0.056),
        h = R.h[i],
        q = [Math.sin(h) * 0.05, 0, Math.cos(h) * 0.05],
        u = v => [v[0] + q[0], v[1], v[2] + q[2]];
      side > 0 ? B.quad(b, u(b), u(A), A, '#8f8b80') : B.quad(A, u(A), u(b), b, '#8f8b80');
    }
    lay(D, i, j, side, 3.86, 3.86, 4.5, 4.5, ad(y, 0.05), ad(y, 0.06), '#a79f8f', 5);
    lay(B, i, j, side, 4.5, 4.5, 4.51, 4.51, ad(y, 0.06), ad(y, -0.7), '#8a8f90');
    lay(B, i, j, side, 4.5, 4.5, 0, 0, ad(y, -0.7), ad(y, -0.7), '#6f7476');
    const bar = (a, b, h0, h1, th, o = d, col = c) => {
      const A = pt(a, side * o, 0),
        C = pt(b, side * o, 0),
        f = u => R.y[u] ?? y[1];
      for (const [P, Z, p, q] of [
        [A, C, f(a) + h0, f(b) + h1],
        [C, A, f(b) + h1, f(a) + h0],
      ])
        B.quad([P[0], p, P[2]], [Z[0], q, Z[2]], [Z[0], q + th, Z[2]], [P[0], p + th, P[2]], col);
    };
    for (const o of [d - 0.13, d + 0.13]) {
      bar(i, j, 1.02, 1.02, 0.13, o);
      bar(i, j, 0.08, 0.08, 0.12, o);
    }
    lay(B, i, j, side, d - 0.13, d - 0.13, d + 0.13, d + 0.13, ad(y, 1.15), ad(y, 1.15), '#b4bbbe');
    bar(i, j, 0.2, 0.2, 0.8, d + 0.02, '#747b7d');
    for (let u = i; u < j; u++) {
      const p = pt(u, side * d, 0);
      B.box(0.13, 1.1, 0.2, c, p[0], R.y[u] + 0.58, p[2], R.h[u]);
      const q = pt(u, side * (d + 0.06), 0);
      bar(u, u + 1, u % 2 ? 0.15 : 0.95, u % 2 ? 0.95 : 0.15, 0.1, d - 0.08, '#aab1b4');
      if (u === i) B.box(0.22, 0.1, 0.22, '#7d8588', q[0], R.y[u] + 1.2, q[2], R.h[u]);
    }
  }
  function oldBridge(X) {
    const Q = TN.kit,
      { B } = X,
      { bx } = Q,
      f = Q.frame(RT.K.TE, -1, 6.4),
      h = z => 1.15 * smooth((27 - Math.abs(z)) / 13),
      n = 18,
      L = 27; // x dọc đường
    for (let k = 0; k < n; k++) {
      const a = -L + (2 * L * k) / n,
        b = a + (2 * L) / n,
        p = h(a) + 0.06,
        q = h(b) + 0.06;
      B.quad(f.v(a, p, 1.6), f.v(b, q, 1.6), f.v(b, q, -1.6), f.v(a, p, -1.6), '#a6a196');
      for (const z of [1.6, -1.6]) {
        for (const [u, v, s, w] of [
          [a, b, p, q],
          [b, a, q, p],
        ]) {
          B.quad(f.v(u, Math.min(s, 0.02) - 0.5, z), f.v(v, Math.min(w, 0.02) - 0.5, z), f.v(v, w, z), f.v(u, s, z), '#a59c8a');
          if (Math.abs(a + b) / 2 < 22) {
            B.quad(f.v(u, s, z), f.v(v, w, z), f.v(v, w + 0.34, z), f.v(u, s + 0.34, z), k % 2 ? '#c8574c' : '#ece6dc');
            B.quad(f.v(u, s + 0.85, z), f.v(v, w + 0.85, z), f.v(v, w + 0.92, z), f.v(u, s + 0.92, z), '#c98a86');
          }
        }
        if (Math.abs(a + b) / 2 < 22) bx(B, f, 0.1, 0.9, 0.1, '#d8b0a8', a, p + 0.45, z);
      }
    }
    for (const a of [-5, 5]) for (const z of [-1.2, 1.2]) bx(B, f, 0.4, 5, 0.4, '#a59c8a', a, -1.6, z);
    B.quad(f.v(12, 0.5, 1.6), f.v(-12, 0.5, 1.6), f.v(-12, 0.5, -1.6), f.v(12, 0.5, -1.6), '#7d776b');
  }
  function gate(X, s) {
    const Q = TN.kit,
      { B, G } = X,
      f = Q.frameAt(road(s).x, GY, road(s).z, road(s).h),
      bx = Q.bx;
    for (const x of [-6.1, 6.1]) {
      bx(B, f, 1.1, 6.6, 1.1, '#d9c08a', x, 3.3, 0);
      bx(B, f, 1.5, 0.5, 1.5, '#8f2a1a', x, 0.25, 0);
      bx(B, f, 1.4, 0.3, 1.4, '#8f2a1a', x, 6.7, 0);
      bx(B, f, 0.5, 1.4, 0.06, '#c8271c', x, 7.6, 0);
    }
    bx(B, f, 13.6, 1.7, 0.5, '#1f5fa8', 0, 6.1, 0);
    bx(B, f, 14, 0.16, 0.8, '#d9c08a', 0, 7, 0);
    bx(B, f, 14, 0.16, 0.8, '#d9c08a', 0, 5.2, 0);
    Q.label(G, f, 0, 6.1, 0.28, 11, 1.35, 'XÃ TRUNG AN KÍNH CHÀO QUÝ KHÁCH', '#1f5fa8', '#ffe27a');
    const g = Q.frameAt(f.x, f.y, f.z, f.ry + Math.PI);
    Q.label(G, g, 0, 6.1, 0.28, 11, 1.35, 'TRUNG AN HẸN GẶP LẠI QUÝ KHÁCH', '#1f5fa8', '#ffe27a');
  }
  function culvert(X, s) {
    for (const side of [-1, 1]) {
      const f = TN.kit.frame(s, side, 5.4);
      TN.kit.bx(X.B, f, 5, 0.7, 0.3, '#e4e0d4', 0, 0.35, 0);
      for (const x of [-2.3, 0, 2.3]) TN.kit.bx(X.B, f, 0.32, 0.95, 0.36, x ? '#c8271c' : '#f1efe8', x, 0.47, 0);
      TN.kit.label(X.G, f, 0, 0.38, 0.17, 2.2, 0.4, 'CỐNG CHÙA', '#1f4fa3');
    }
  }
  function signs(X, s0, s1) {
    const { B, G } = X,
      has = s => s >= s0 && s < s1,
      clear = (s, dir) => {
        for (let n = 0; n < 8 && (TN.brAt(s, 3) || RT.streets.some(q => q.side === dir && Math.abs(q.s - s) < q.w + 2)); n++)
          s -= dir * 4;
        return s;
      };
    const pole = (s, dir, m, y, k, o = 5.7) => {
      const w = wideAt(s, dir),
        p = road(s, dir * (o + 3.2 * w)),
        ry = p.h + (dir > 0 ? Math.PI : 0);
      m.scale.setScalar(k);
      m.position.set(p.x, GY + y, p.z);
      m.rotation.y = ry;
      G.add(m);
      B.box(0.08, y + 0.5, 0.08, '#8b9194', p.x - Math.sin(ry) * 0.06, GY + y / 2, p.z - Math.cos(ry) * 0.06);
    };
    for (const h of RT.halts) {
      const s = clear(h.s, h.dir);
      if (has(s)) pole(s, h.dir, TN.kit.haltSign({ halt: h.n }), 2.35, 0.72);
    }
    LIMITS.forEach(([s, v], i) => {
      if (i) for (const dir of [1, -1]) if (has(s)) pole(s, dir, signMesh({ limit: dir > 0 ? v : LIMITS[i - 1][1] }), 2.5, 0.62);
    });
    for (const q of RT.bridges)
      if (q.s !== RT.K.TE)
        for (const dir of [1, -1]) {
          const s = clear(q.s - dir * (q.L + 18), dir);
          if (has(s)) {
            pole(s, dir, textPanel(2, 0.5, q.name.toUpperCase(), '#1f4fa3'), 2.1, 1);
          }
        }
    const K = RT.K,
      sg = (s, dir, text, o = 6.1) => {
        s = clear(s, dir);
        if (has(s)) pole(s, dir, signMesh({ text, bg: '#1f4fa3' }), 2.9, 0.62, o);
      };
    sg(K.CHO - 190, 1, ['CHỢ', 'TRUNG AN']);
    sg(K.A9 - 73, -1, ['CHỢ', 'TRUNG AN'], 5.8);
    sg(K.THPT - 90, 1, ['TRƯỜNG HỌC', 'ĐI CHẬM']);
    sg(K.THPT + 110, -1, ['TRƯỜNG HỌC', 'ĐI CHẬM']);
    sg(K.XL + 40, 1, ['TRUNG AN', 'P. TRUNG NHỨT']);
    sg(K.XL - 40, -1, ['XÃ', 'TRUNG HƯNG']);
    sg(K.VL + 34, 1, ['THẠNH HÒA', 'P. TRUNG NHỨT']);
    sg(180, 1, ['THỐT NỐT ĐT 921', 'TRUNG AN']);
    sg(R.len - 120, -1, ['CỜ ĐỎ ĐT 921', 'TRUNG AN']);
  }
  // Ô dừng sát lề: vạch vàng và người đợi, không có nhà chờ như ngoài đời
  function bay(X, z, side) {
    const { B } = X,
      at = (o, d) => {
        const p = road(z.s + o, side * d);
        return [p.x, p.y + 0.05, p.z];
      },
      line = (o0, o1, d0, d1) => {
        const A = at(o0, d0),
          b = at(o1, d0),
          q = at(o1, d1),
          D = at(o0, d1);
        side > 0 ? B.quad(A, D, q, b, '#f2c230') : B.quad(A, b, q, D, '#f2c230');
      },
      c = z.bay,
      w = 1.34;
    line(-7.2, 7.2, c - w - 0.12, c - w);
    line(-7.2, 7.2, c + w, c + w + 0.12);
    line(-7.2, -7.06, c - w, c + w);
    line(7.06, 7.2, c - w, c + w);
    const f = TN.kit.frame(z.s - side * 9.6, side, 8.4);
    TN.kit.bx(B, f, 1.8, 0.07, 0.4, '#a9743f', 0, 0.46, 0);
    for (const x of [-0.7, 0.7]) TN.kit.bx(B, f, 0.08, 0.46, 0.34, '#5a666b', x, 0.23, 0);
  }
  // ---------- Từng căn từ Bách Hóa Xanh tới chân cầu Trà Ếch ----------
  // Đo từ 9 tấm Street View 10/2025. Mỗi dòng: [phía, đầu phía Thốt Nốt, đầu phía cầu, chi tiết], số mét theo thước của ảnh (A9 = 4499.6).
  // H cao tường, c màu, sk vật liệu (32 hồ, 36 gạch, 37 tôn), rf mái, fr mặt trước, fa tấm ốp trên, aw mái hiên, sg bảng hiệu, bk khối phía sau, ex đồ đạc
  const LOTS = [
    // --- từ dốc cầu Trà Ếch qua chợ, bên phía rạch ---
    // Đo từ 7 tấm Street View tiếp theo. Vài căn đối diện chợ để nhà thường, không gắn bảng hiệu.
    [
      1,
      4424,
      4406.8,
      {
        H: 2.3,
        c: '#8f8c88',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [6.6, '#aaa7a3', 32, 0.1, 11, 'gable'],
        ex: [
          ['stripe', 4424, 4406.9, 2.5, 6.5, -0.06, '#bab7b2'],
          ['wins', 4412, 4407.4, [4.4], 0.02, 1.9, 1],
          ['blk', 4412, 4407.4, 5.7, 0.02, 0.1, '#dcdad4', 32, 3.2],
          ['wins', 4422, 4417, [4.4], 0.02, 1.9, 1],
          ['blk', 4416.6, 4412.6, 6.4, 0.04, 0.12, '#4a4038', 32, 2.3],
          ['quilt', 4416, 4413.4, 2.6, 5.4, 0.12, '#3f86b8', ['#8fc0d8', '#4f8f6a', '#dfe8ec']],
          ['stair', 4416.4, 4412.8, 2.3, '#8f4a3c'],
          ['picket', 4411.6, 4407, 2.6, '#a5523a'],
          ['bush', 4410.4, 1.5, 0.8],
          ['bush', 4408.6, 1.4, 0.7],
        ],
      },
    ],
    [
      1,
      4406.6,
      4391.4,
      {
        H: 3.2,
        c: '#6f767a',
        rf: 'low',
        fr: 'dark',
        aw: ['arc', 3.5, 2.3, '#8b9599'],
        bk: [6.2, '#b3bec2', 37, 3, 8, 'gable'],
        ex: [['picket', 4406.8, 4393, 2.6, '#a5523a']],
      },
    ],
    [
      1,
      4341.8,
      4334.2,
      {
        H: 3.3,
        c: '#a9aca8',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [7.4, '#c6c9c4', 32, 0.3, 10, 'flat'],
        aw: ['flat', 3.1, 1.9, '#59646a'],
        ex: [
          ['wins', 4341, 4335, [5.4], -0.26, 1.5, 3],
          ['balc', 4341.6, 4334.4, 3.45, 0.5, '#dfe2df'],
          ['umb', 4336, 2.6, '#2f6fd0'],
          ['crate', 4339, 1.8],
          ['goods', 4338.4, 4335, 1.6],
          ['person', 4340.4, 2.2],
        ],
      },
    ],
    [
      1,
      4334.1,
      4326.1,
      {
        H: 3.2,
        c: '#c9d6de',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [10.4, '#c3d2dc', 32, 1, 10, 'flat'],
        aw: ['arc', 3.3, 1.9, '#9aa3a8'],
        sg: [[4333.4, 4328.8, 4.2, 5.9, 'QUẦN ÁO MAY SẴN', '#d8702a', '#ffe27a']],
        ex: [
          ['wins', 4333, 4327, [4.6, 7.9], -0.96, 1.3, 3],
          ['rack', 4333.4, 4328, 1.7],
          ['moto', 4331, 4328, 2.6],
        ],
      },
    ],
    [
      1,
      4326,
      4317.2,
      {
        m: 'Sạp rau, bánh mì',
        H: 3,
        c: '#7a6a58',
        sk: 32,
        rf: 'rust',
        fr: 'dark',
        bk: [7, '#857a6b', 37, 0.4, 9, 'flat'],
        aw: ['flat', 3.1, 2.2, '#a5684a'],
        ex: [
          ['blk', 4323.4, 4318.6, 11, -4.5, 7, '#b3b1a8', 32],
          ['quilt', 4325.7, 4322.3, 3.4, 6.2, 0.75, '#2f7f5c', ['#3f86c8', '#8fc8e0', '#3f9a5c', '#2a5fa8']],
          ['balc', 4322.1, 4320.1, 3.2, 0.7, '#d5d8d6'],
          ['quilt', 4319.9, 4317.5, 3.3, 6.6, 0.75, '#5a3a6a', ['#b87aa8', '#c9a05a', '#8a5a9a', '#d8a0b8']],
          ['tarp', 4325.8, 4317.6, 2.1, 1.2, 3.1, '#8b8880'],
          ['cart', 4324.4, 2.5, '#d8d2c0', '#c9d3d6', 'BÁNH MÌ'],
          ['eggs', 4321.4, 2.6],
          ['goods', 4323, 4318, 1.5],
          ['person', 4322.6, 2.1],
          ['moto', 4319.6, 4318, 2.3],
        ],
      },
    ],
    [
      1,
      4317.1,
      4309.3,
      {
        m: 'Cửa hàng nhựa',
        H: 3.4,
        c: '#8f989c',
        rf: 'flat',
        fr: 'dark',
        aw: ['flat', 3.05, 1.9, '#a5684a'],
        bk: [7.4, '#6f767a', 37, 1, 8, 'flat'],
        sg: [[4315, 4309.5, 3.65, 5.2, 'CỬA HÀNG NHỰA', '#dfe3e2', '#6f7c84']],
        ex: [
          ['blk', 4316.4, 4304, 11.4, -4.4, 9, '#d3dae0', 32],
          ['wins', 4311, 4306, [8.4], -4.3, 1.6, 2],
          ['ybox', 4310.3, 4306.4, 1.4],
          ['moto', 4314.6, 4311, 1.7],
          ['goods', 4316.6, 4314.8, 1.3],
        ],
      },
    ],
    [
      1,
      4309.2,
      4305,
      {
        H: 3.3,
        c: '#5f666a',
        rf: 'flat',
        fr: 'dark',
        bk: [7.2, '#4f575c', 37, 0.7, 7, 'flat'],
        aw: ['flat', 3.2, 1.7, '#8f979a'],
        sg: [[4308.8, 4305.6, 3.6, 5, 'TIỆM MAY', '#e6e9e8', '#3a4f5c']],
        ex: [['balc', 4309.1, 4305.1, 5.3, 0.5, '#7d868b']],
      },
    ],
    [
      1,
      4304.9,
      4297.7,
      {
        H: 3.3,
        c: '#8a9196',
        rf: 'flat',
        fr: 'dark',
        fa: [6, 7.9, '#a9c8dc', 39, 0.2],
        bk: [7.8, '#7f898e', 37, 0.8, 7, 'flat'],
        aw: ['flat', 3.2, 1.8, '#c3c9cb'],
        sg: [[4303.7, 4297.9, 3.65, 5.35, 'MÙNG – MỀN – QUẠT GIẤY', '#f0dfd8', '#c8483f']],
        ex: [
          ['rolls', 4303, 4300.4, 1.5],
          ['goods', 4300, 4298, 1.5],
          ['umb', 4299, 2.6, '#e6e2d6'],
        ],
      },
    ],
    [
      1,
      4297.6,
      4290.9,
      {
        m: 'Tiệm nón',
        H: 3.2,
        c: '#9aa5aa',
        rf: 'flat',
        fr: 'dark',
        bk: [8.4, '#a9b4b9', 37, 0.3, 9, 'flat'],
        aw: ['flat', 3.2, 1.9, '#8f979a'],
        ex: [
          ['hats', 4297.2, 4291.4],
          ['cloth', 4297, 4291.4, 2.55, 3.05, 1.9, '#c9c2dc', '#8f9fd0'],
          ['rack', 4296.6, 4292.4, 1.2],
          ['moto', 4293.6, 4291.6, 2.2],
        ],
      },
    ],
    [
      1,
      4290.8,
      4285.7,
      {
        H: 3.4,
        c: '#d6d2c6',
        sk: 32,
        rf: 'flat',
        fr: 'pickw',
        bk: [8, '#d9d5c9', 32, 0.3, 9, 'flat'],
        aw: ['flat', 3.2, 1.8, '#9aa3a6'],
        ex: [
          ['wins', 4290.4, 4286.1, [4.9], -0.26, 1.5, 2],
          ['balc', 4290.6, 4285.9, 3.6, 0.6, '#e6e3da'],
          ['pot', 4289.8, 1.9],
          ['moto', 4288, 4286.4, 1.9],
        ],
      },
    ],
    [
      1,
      4285.6,
      4280.5,
      {
        H: 3.4,
        c: '#c5d2d0',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [7.6, '#c9d6d4', 32, 0.3, 9, 'flat'],
        aw: ['flat', 3.2, 1.8, '#a9b0b0'],
        ex: [
          ['wins', 4285.2, 4280.9, [4.8], -0.26, 1.4, 2],
          ['balc', 4285.4, 4280.7, 3.6, 0.6, '#eef0ee'],
          ['pot', 4284.4, 1.9],
          ['pot', 4281.4, 1.9],
        ],
      },
    ],
    [
      1,
      4280.4,
      4275.3,
      {
        H: 3.4,
        c: '#ddd6c4',
        sk: 32,
        rf: 'flat',
        fr: 'glassw',
        bk: [7.9, '#e0dac8', 32, 0.3, 9, 'flat'],
        aw: ['flat', 3.2, 1.8, '#8f999c'],
        ex: [
          ['wins', 4280, 4275.7, [4.9], -0.26, 1.5, 2],
          ['balc', 4280.2, 4275.5, 3.6, 0.6, '#d8d4c8'],
          ['moto', 4279, 4277, 1.9],
        ],
      },
    ],
    [
      1,
      4275.2,
      4270.1,
      {
        H: 3.4,
        c: '#cfd3d6',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [7.5, '#d3d8da', 32, 0.3, 9, 'flat'],
        aw: ['flat', 3.2, 1.8, '#b0b6b4'],
        ex: [
          ['wins', 4274.8, 4270.5, [4.8], -0.26, 1.4, 2],
          ['balc', 4275, 4270.3, 3.6, 0.6, '#eef0ee'],
          ['pot', 4271, 1.9],
        ],
      },
    ],
    [
      1,
      4270,
      4264.9,
      {
        H: 3.3,
        c: '#c9c4b4',
        sk: 32,
        rf: 'flat',
        fr: 'fold',
        bk: [6.6, '#c5c8c2', 32, 0.8, 8, 'flat'],
        aw: ['flat', 3.1, 1.8, '#9aa3a0'],
        ex: [
          ['balc', 4269.8, 4265.1, 3.4, 0.5, '#c9cdca'],
          ['moto', 4269, 4266, 1.9],
        ],
      },
    ],
    [
      1,
      4264.8,
      4260,
      {
        H: 3.2,
        c: '#a9aeac',
        rf: 'low',
        fr: 'pickw',
        bk: [6, '#a3adb0', 37, 1.5, 8, 'gable'],
        aw: ['flat', 3, 1.8, '#a3aaa8'],
        ex: [
          ['pot', 4263.8, 1.9],
          ['crate', 4261.4, 1.6],
        ],
      },
    ],
    [
      1,
      4259.9,
      4255,
      {
        H: 3.3,
        c: '#d0d4d2',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [6.8, '#b9c3c6', 37, 0.6, 8, 'flat'],
        aw: ['flat', 3.2, 1.8, '#aab2b4'],
        ex: [['moto', 4258.8, 4256.4, 1.9]],
      },
    ],
    [
      1,
      4254.9,
      4249.3,
      {
        m: 'Đồng hồ Quốc Vĩnh',
        H: 4.3,
        c: '#8f9698',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [6.4, '#dcd9ce', 32, 3.4, 8, 'flat'],
        sg: [
          [4254.7, 4249.6, 3.2, 3.95, 'QUỐC VĨNH', '#f0cf2a', '#c8271c', 0.7],
          [4254.7, 4249.6, 2.7, 3.18, 'SỬA VÀ BÁN CÁC LOẠI ĐỒNG HỒ', '#f0cf2a', '#2a3f8a', 0.7],
        ],
        ex: [
          ['umb', 4251.6, 2.5, '#2a55b8'],
          ['quilt', 4253.6, 4250, 0.1, 1.15, 2.92, '#3a5f8f', ['#4f8f6a', '#7fa8c8', '#2f4f7a']],
          ['blk', 4253.6, 4250, 1.1, 2, 0.85, '#7a8a80', 39],
          ['coco', 4249.9, 2.7],
          ['person', 4252.6, 1.5],
        ],
      },
    ],
    [
      1,
      4249.2,
      4242.7,
      {
        m: 'Shop Hoa Sen',
        H: 3.9,
        c: '#8a8580',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [6.8, '#d5d2c8', 32, 3, 8, 'tileg', 1.7],
        aw: ['arc', 3.85, 1.7, '#e6e8e5'],
        sg: [[4248.8, 4243.7, 4.2, 6.1, 'SHOP HOA SEN – PIJAMA, BÀ BA, ĐỒ ĐI CHÙA', '#41322f', '#d8dc3a']],
        ex: [
          ['wins', 4249, 4246.6, [5.6], -2.96, 1.8, 1],
          ['cloth', 4248.9, 4243, 2.7, 3.1, 2.1, '#3f9f7c', '#55b896'],
          ['rack', 4248.9, 4245.4, 1.6],
          ['rack', 4247.8, 4245.6, 2.4],
          ['chair', 4244, 1.3, '#2f4a9a'],
        ],
      },
    ],
    [
      1,
      4242.6,
      4235.3,
      {
        m: 'Tóc Tuấn Kiệt',
        H: 3.7,
        c: '#a39a90',
        sk: 32,
        rf: 'flat',
        fr: 'glass',
        bk: [8.3, '#a5583f', 36, 1.6, 8, 'flat'],
        aw: ['cloth', 3.4, 2, '#cfc8a8', '#cfc8a8'],
        sg: [[4242.3, 4235.5, 4.1, 6.1, 'TUẤN KIỆT HAIR SALON', '#85888b', '#f4f4f2']],
        ex: [
          ['pots', 4241.6, 4236.4, 8.3, -2.2],
          ['board', 4242.1, 1.4, 0.7, 2, '#e9d23a', '#3a3f44', 'UỐN DUỖI'],
          ['moto', 4241, 4238.6, 2],
        ],
      },
    ],
    [
      1,
      4235.2,
      4227,
      {
        m: 'Tiệm bạc',
        H: 3.6,
        c: '#8f999e',
        rf: 'flat',
        fr: 'dark',
        bk: [8, '#8f999e', 37, 0.9, 9, 'flat'],
        aw: ['arc', 3.6, 1.8, '#b9bfc0'],
        sg: [[4235, 4227.8, 2.55, 3.35, 'TIỆM BẠC', '#f0d42a', '#c8271c', 0.8]],
        ex: [
          ['balc', 4235, 4227.2, 4.2, 0.7, '#6f777b'],
          ['pots', 4234.4, 4228, 4.4, 0.3],
          ['board', 4234.6, 1.7, 1, 2.2, '#f0d42a', '#c8271c', 'TIỆM BẠC'],
          ['board', 4230.8, 2, 4.6, 0.7, '#d8e6ee', '#2a5a9a', 'NHẪN – DÂY CHUYỀN – LẮC TAY'],
          ['moto', 4233, 4231, 2.7],
        ],
      },
    ],
    [
      1,
      4226.9,
      4215,
      {
        H: 3.6,
        c: '#8a8f88',
        rf: 'flat',
        fr: 'dark',
        bk: [7.2, '#3f5f55', 37, 0.5, 10, 'flat'],
        aw: ['cloth', 3.5, 2.1, '#cfc2a0', '#cfc2a0'],
        sg: [[4225.6, 4222.6, 3.9, 5.2, 'MẮT KÍNH', '#dfe6ea', '#3a5f8c']],
        ex: [
          ['cloth', 4226, 4216, 7.3, 8.9, -0.6, '#5fc8a8', '#6fd0b0'],
          ['goods', 4224, 4219, 1.6],
          ['moto', 4218.6, 4216, 2.1],
          ['person', 4221, 2.4],
        ],
      },
    ],
    [
      1,
      4214.9,
      4207.9,
      {
        m: 'Nhà thuốc Minh Quân',
        H: 5,
        c: '#e6e2d4',
        sk: 32,
        rf: 'flat',
        fr: 'shop',
        cell: 0,
        bk: [7.4, '#d9d39a', 32, 3.4, 8, 'tileg', 1.7],
        aw: ['arc', 4.85, 1.7, '#eceeec'],
        sg: [
          [4214.3, 4208.1, 5.45, 7.3, 'NHÀ THUỐC GPP MINH QUÂN', '#e9eeec', '#1f7a4a'],
          [4214.3, 4208.1, 5.05, 5.4, 'XÃ TRUNG AN', '#2f9a4a', '#ffffff', 0.44],
        ],
        ex: [
          ['board', 4211.2, 1, 0.9, 2.6, '#d8402a', '#ffffff', 'NHÀ THUỐC MINH QUÂN'],
          ['board', 4209, 1.2, 1.3, 2.7, '#c98a3a', '#fff3d6', 'NHÀ THUỐC MINH QUÂN'],
          ['cover', 4211, 3.1],
          ['moto', 4208.6, 4207, 2.2],
        ],
      },
    ],
    [
      1,
      4207.8,
      4202.7,
      {
        m: 'Nha khoa Tâm Đức',
        H: 5.5,
        c: '#7a7f80',
        rf: 'low',
        fr: 'dark',
        sg: [
          [4207.7, 4202.9, 2.7, 5.35, 'NHA KHOA TÂM ĐỨC', '#f1f0ec', '#c8271c', 0.7],
          [4205.5, 4203.6, 0.7, 2.3, 'NIỀNG RĂNG – TRÁM RĂNG', '#e0c23a', '#2a3f6a', 0.2],
        ],
        ex: [
          ['aboard', 4203.4, 2.2, '#c8392f', '#ffffff', 'PHÒNG RĂNG'],
          ['moto', 4207, 4204.4, 2],
        ],
      },
    ],
    [
      1,
      4202.6,
      4196,
      {
        H: 4.2,
        c: '#9a9890',
        sk: 32,
        rf: 'flat',
        fr: 'green',
        bk: [6.6, '#cfc9b4', 32, 4, 7, 'tileg', 1.7],
        aw: ['arc', 4, 1.5, '#dfe2e0'],
        ex: [
          ['cart', 4200.6, 2, '#8f979a', '#d9dedc'],
          ['cart', 4197.6, 2.1, '#7f8f9a', '#c9d3d6'],
          ['wins', 4199.8, 4197, [5.6], -3.96, 1.4, 1],
        ],
      },
    ],
    [
      1,
      4195.9,
      4189.7,
      {
        H: 3.2,
        c: '#8a8f90',
        rf: 'flat',
        fr: 'dark',
        bk: [7, '#d5d8d8', 32, 4, 7, 'tileg', 1.5],
        sg: [[4195.7, 4189.9, 3.25, 4.9, 'UỐN TÓC – LÀM NAIL', '#b9bfc2', '#3a5f9a', 0.9]],
        ex: [
          ['blk', 4194, 4190.4, 1, 1.6, 0.8, '#c8703a', 39],
          ['blk', 4195, 4193.4, 2.1, 1.2, 0.6, '#c87a40', 39],
          ['moto', 4195.6, 4193, 2.5],
        ],
      },
    ],
    [
      1,
      4189.6,
      4181.4,
      {
        m: 'In thiệp cưới',
        H: 3.2,
        c: '#8a857a',
        rf: 'flat',
        fr: 'dark',
        bk: [9, '#cdbfa3', 32, 0.5, 11, 'flat'],
        aw: ['flat', 4.3, 1.9, '#5a5f62'],
        sg: [[4185, 4181.5, 2.9, 4, 'IN THIỆP CƯỚI – QUAY PHIM', '#f0a82a', '#b8271c', 1.95]],
        ex: [
          ['stripe', 4189.5, 4181.5, 4.6, 9, -0.46, '#d9cdb4'],
          ['wins', 4189, 4182.2, [5.6, 8], -0.42, 1.8, 3],
          ['post', 4189.4, 9.2, -0.4, '#a9c4e2'],
          ['post', 4181.7, 9.2, -0.4, '#a9c4e2'],
          ['cloth', 4189.3, 4185.4, 2.9, 4.4, 1.95, '#d9d0b0', '#d3c9a6'],
          ['rack', 4189, 4186, 1.5],
          ['goods', 4188.6, 4185, 2.1],
          ['pot', 4184.4, 1.4],
          ['moto', 4184, 4182, 2.2],
        ],
      },
    ],
    [
      1,
      4181.3,
      4172.8,
      {
        m: 'Cho thuê xe du lịch',
        H: 3.1,
        c: '#7a6a58',
        sk: 32,
        rf: 'tile',
        rise: 1.6,
        fr: 'dark',
        aw: ['flat', 3.2, 1.7, '#6a5a4a'],
        sg: [[4179.6, 4174.3, 2.75, 3.75, 'CHO THUÊ XE DU LỊCH 4 – 7 CHỖ', '#e6c42a', '#2f6a3a', 1.75]],
        ex: [
          ['cover', 4175.6, 2.6],
          ['moto', 4180.4, 4178.4, 2],
        ],
      },
    ],
    [
      1,
      4172.7,
      4164.2,
      {
        m: 'Đồ trang trí',
        H: 3,
        c: '#8f8a80',
        rf: 'rust',
        fr: 'foldy',
        bk: [6.4, '#97a2a2', 37, 3, 8, 'gable'],
        aw: ['flat', 3, 1.9, '#8f979a'],
        ex: [
          ['tinsel', 4171.8, 4165.6],
          ['person', 4166.6, 2.3],
          ['moto', 4173, 4171.4, 2.7],
        ],
      },
    ],
    [
      1,
      4164.1,
      4156.1,
      {
        m: 'Shop trẻ em',
        H: 3.1,
        c: '#c9ccd0',
        rf: 'low',
        fr: 'dark',
        fa: [5.2, 7.4, '#d9dfe2', 37, -0.4],
        bk: [8, '#a9b4b8', 37, 0.6, 9, 'gable'],
        aw: ['arc', 3.2, 1.9, '#d9dfe2'],
        sg: [[4163.6, 4157.6, 3.65, 5.05, 'QUẦN ÁO TRẺ EM', '#3f86c0', '#ffe27a']],
        ex: [
          ['rack', 4163.4, 4159, 1.6],
          ['umb', 4161, 2.6, '#2f5fc0'],
          ['goods', 4159, 4156.8, 1.7],
        ],
      },
    ],
    [
      1,
      4156,
      4150,
      {
        H: 3.1,
        c: '#8a7f72',
        sk: 32,
        rf: 'rust',
        fr: 'fold',
        bk: [6, '#8f8a80', 37, 1.4, 8, 'gable'],
        aw: ['flat', 3, 1.9, '#a9b0b0'],
        sg: [[4155.4, 4151, 3.4, 4.4, 'TẠP HÓA', '#c8a03a', '#7a2a1a']],
        ex: [
          ['crate', 4154, 1.7],
          ['moto', 4153, 4151, 2],
        ],
      },
    ],
    // --- phía chợ: sau khoảng lề rộng, mặt tiền cách tim đường khoảng 13 m ---
    [
      -1,
      4308.9,
      4302.7,
      { o: 13.4, H: 3.1, c: '#8f8f86', rf: 'rust', fr: 'fold', aw: ['flat', 3, 1.8, '#8f979a'], ex: [['crate', 4306, 1.6]] },
    ],
    [
      -1,
      4302.6,
      4297,
      {
        o: 13,
        H: 4.7,
        c: '#8fa9c0',
        rf: 'low',
        fr: 'dark',
        ex: [
          ['cloth', 4302.4, 4297.2, 2.1, 4.7, 0.3, '#7f9fc4', '#d5dde2'],
          ['goods', 4301, 4298, 1.4],
        ],
      },
    ],
    [
      -1,
      4296.9,
      4292.1,
      {
        o: 13,
        H: 5,
        c: '#8fb0cc',
        rf: 'low',
        fr: 'dark',
        sg: [[4296.5, 4292.4, 2.65, 4.5, 'NƯỚC GIẢI KHÁT', '#3f7fc0', '#ffffff']],
        ex: [['tbl', 4294.6, 1.9, '#c43c2f']],
      },
    ],
    [
      -1,
      4292,
      4288.6,
      {
        m: 'Chụp hình, quay phim',
        o: 13.2,
        dep: 15,
        H: 3.8,
        c: '#e6e9ea',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [14, '#ffffff', 32, 0.1, 14, 'flat'],
        sg: [[4291.8, 4288.8, 4.15, 5.4, 'CHỤP HÌNH – QUAY PHIM CƯỚI', '#3a4f9a', '#ffffff']],
        ex: [
          ['wins', 4291.6, 4289, [7.2, 10.6], -0.06, 2.2, 1],
          ['balc', 4292, 4288.6, 5.8, 0.9, '#eef0f0'],
          ['balc', 4292, 4288.6, 9.3, 0.9, '#eef0f0'],
        ],
      },
    ],
    [
      -1,
      4288.5,
      4284.8,
      {
        o: 13.2,
        H: 4,
        c: '#9fb9d0',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [8.6, '#a9c2d8', 32, 0.3, 11, 'flat'],
        aw: ['cloth', 3.9, 2.2, '#cfc8b4', '#cfc8b4'],
        ex: [
          ['stripe', 4288.3, 4285, 4.4, 8, -0.26, '#e9e2c8'],
          ['wins', 4287.4, 4285.6, [6.2], -0.2, 1.9, 1],
          ['balc', 4288.5, 4284.8, 8.6, 0.3, '#a9c4e0'],
          ['balc', 4288.5, 4284.8, 4.3, 0.5, '#b9cfe4'],
        ],
      },
    ],
    [
      -1,
      4284.7,
      4281,
      {
        o: 13.2,
        H: 4.2,
        c: '#6f7a86',
        rf: 'flat',
        fr: 'dark',
        bk: [8, '#39434f', 32, 1.4, 9, 'flat'],
        aw: ['cloth', 4, 2.4, '#d8c9a0', '#d8c9a0'],
        ex: [
          ['aw2', 4284.7, 4281, 8.1, 0.9, '#e3e6e4'],
          ['balc', 4284.7, 4281, 4.4, 0.9, '#a9c4dc'],
        ],
      },
    ],
    [
      -1,
      4280.9,
      4277.6,
      {
        m: 'Hủ tiếu',
        o: 13.2,
        H: 3.8,
        c: '#cfc0bc',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [7.6, '#cdbdb8', 32, 0.9, 9, 'flat'],
        sg: [[4280.7, 4277.8, 2.8, 3.6, 'HỦ TIẾU – BÚN', '#e0a82a', '#8f2a1a']],
        ex: [
          ['balc', 4280.9, 4277.6, 4, 0.8, '#e6dcd6'],
          ['wins', 4280.6, 4278, [5.7], -0.86, 1.7, 1],
          ['tbl', 4279, 1.8, '#c43c2f'],
        ],
      },
    ],
    [
      -1,
      4277.5,
      4273.5,
      {
        o: 13.2,
        H: 3.8,
        c: '#d0cdc2',
        sk: 32,
        rf: 'flat',
        fr: 'fold',
        bk: [7.6, '#c9c6bc', 32, 1, 9, 'flat'],
        ex: [
          ['cloth', 4277.2, 4274, 4.6, 7, -0.8, '#3f9a78', '#4aa886'],
          ['balc', 4277.5, 4273.5, 4, 0.8, '#dcd8cc'],
        ],
      },
    ],
    [
      -1,
      4273.4,
      4267.9,
      {
        o: 13.2,
        dep: 18,
        H: 4,
        c: '#cdcac2',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [10.4, '#d6d3c4', 37, 0.2, 17, 'gable'],
        aw: ['flat', 3.8, 2.1, '#5f8f7c'],
        ex: [
          ['wins', 4273, 4268.4, [6.3, 9.3], -0.16, 2, 2],
          ['balc', 4273.4, 4267.9, 4.3, 0.8, '#e6e3da'],
          ['balc', 4273.4, 4267.9, 7.6, 0.9, '#e6e3da'],
          ['pots', 4273, 4268.4, 7.8, 0.5],
        ],
      },
    ],
    [
      -1,
      4267.8,
      4264,
      {
        m: 'Tiệm vải',
        o: 13.2,
        H: 3.9,
        c: '#c9cfcc',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [8, '#c6ccc9', 32, 0.8, 9, 'flat'],
        sg: [[4267.6, 4264.2, 4.05, 5.1, 'TIỆM VẢI', '#dfe8e4', '#2f7a5a']],
        ex: [
          ['cloth', 4267.5, 4264.3, 5.5, 7.8, -0.6, '#4fb0b8', '#5fc0c4'],
          ['rolls', 4267, 4265, 1.4],
        ],
      },
    ],
    [
      -1,
      4263.9,
      4260,
      {
        o: 13.2,
        H: 3.8,
        c: '#e3e5e4',
        sk: 32,
        rf: 'flat',
        fr: 'fold',
        bk: [8.3, '#e3e6e8', 32, 0.4, 9, 'flat'],
        sg: [[4263.6, 4260.2, 4, 4.9, 'GIÀY DÉP', '#d9dde0', '#3a4f7a']],
        ex: [
          ['blk', 4263.6, 4262.2, 7.8, -0.34, 0.1, '#3f7fc4', 32],
          ['wins', 4262, 4260.4, [6.4], -0.34, 1.8, 1],
        ],
      },
    ],
    [
      -1,
      4259.9,
      4255.1,
      {
        o: 13.2,
        H: 3.8,
        c: '#e6e2da',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [8.7, '#e9e3da', 32, 0.6, 9, 'flat'],
        aw: ['flat', 3.7, 2, '#b9c0c0'],
        ex: [
          ['wins', 4259.5, 4255.5, [6.3], -0.56, 1.7, 2],
          ['balc', 4259.9, 4255.1, 8.7, 0.3, '#dfe2e2'],
          ['balc', 4259.9, 4255.1, 4.1, 0.6, '#eceae4'],
        ],
      },
    ],
    [
      -1,
      4255,
      4250,
      {
        o: 13.2,
        H: 3.8,
        c: '#dfe3e6',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [9.2, '#dde2e6', 32, 0.4, 9, 'flat'],
        aw: ['flat', 3.8, 2, '#8f999c'],
        ex: [
          ['wins', 4254.6, 4250.4, [6.3], -0.36, 1.8, 2],
          ['balc', 4255, 4250, 9.2, 0.2, '#e6eaec'],
          ['balc', 4255, 4250, 4.1, 0.7, '#eef0f0'],
          ['goods', 4254, 4251, 1.6],
        ],
      },
    ],
    [
      -1,
      4249.9,
      4245.8,
      {
        o: 13.2,
        H: 4,
        c: '#a9b9c4',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [9.3, '#b3c4cf', 32, 0.4, 10, 'flat'],
        aw: ['cloth', 4.2, 2.2, '#3f6fae', '#eef0ee'],
        ex: [
          ['cloth', 4249.4, 4246.2, 5.4, 8.1, -0.2, '#b9b5a4', '#a39f8e'],
          ['balc', 4249.9, 4245.8, 9.3, 0.4, '#b9d0dc'],
          ['balc', 4249.9, 4245.8, 4.6, 0.7, '#9fb4c0'],
          ['bush', 4246.4, 4, 1.1],
          ['bush', 4247.8, 4.3, 0.9],
        ],
      },
    ],
    [
      -1,
      4245.7,
      4242.3,
      {
        m: 'Đông y Việt Hoa',
        o: 13.2,
        H: 4.2,
        c: '#c9ccd0',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [10.2, '#dfe2e4', 32, 0.4, 10, 'flat'],
        aw: ['flat', 4, 2, '#d9d6cc'],
        sg: [
          [4245.6, 4242.4, 8.3, 9.4, 'VIỆT HOA', '#dfe6e4', '#2f8a5a', 0.2],
          [4245.6, 4242.4, 4.75, 5.6, 'VIỆT HOA', '#e9dcd8', '#c8271c', 0.6],
        ],
        ex: [
          ['quilt', 4245.4, 4242.5, 5.8, 7.6, 0.1, '#c9a0b4', ['#a8607a', '#e2c8d4', '#8a4a6a']],
          ['board', 4244, 2.6, 2.4, 0.8, '#dcdcd6', '#3a3f44', 'PHÒNG CHẨN TRỊ Y HỌC CỔ TRUYỀN'],
          ['bush', 4244.6, 4.2, 1.2],
          ['bush', 4242.8, 4, 1.1],
        ],
      },
    ],
    [
      -1,
      4242.2,
      4238.9,
      {
        o: 13.4,
        H: 3.2,
        c: '#7f8689',
        rf: 'low',
        fr: 'dark',
        aw: ['flat', 3, 2, '#6f777a'],
        ex: [
          ['bush', 4241, 3.8, 1.1],
          ['tbl', 4240, 1.7, '#c43c2f'],
        ],
      },
    ],
    [
      -1,
      4238.8,
      4229.4,
      {
        o: 13.2,
        dep: 16,
        H: 4,
        c: '#e9ebec',
        sk: 32,
        rf: 'flat',
        fr: 'glass',
        bk: [12.6, '#ffffff', 32, 0.3, 15, 'flat'],
        ex: [
          ['wins', 4238.4, 4229.8, [6.4, 9.8], -0.26, 2.1, 3],
          ['balc', 4238.8, 4229.4, 4.5, 1.2, '#eef0f0'],
          ['balc', 4238.8, 4229.4, 8, 1.3, '#dfe6e8'],
          ['balc', 4238.8, 4229.4, 12.6, 0.2, '#cfd6da'],
          ['pots', 4234.6, 4229.8, 8.1, 0.9],
          ['pots', 4238, 4235, 4.6, 0.8],
          ['bush', 4237, 3.4, 1],
          ['bush', 4231, 3.6, 0.9],
        ],
      },
    ],
    [
      -1,
      4229.3,
      4221.7,
      {
        m: 'Thuốc bắc',
        o: 13.2,
        H: 3.8,
        c: '#cfcabc',
        sk: 32,
        rf: 'low',
        fr: 'dark',
        fa: [3.8, 6.2, '#d5d0c0', 37, -0.2, 4227, 4221.9],
        aw: ['cloth', 3.8, 2.2, '#3f9f78', '#55b08a'],
        sg: [[4229, 4226.4, 4.3, 5.4, 'THUỐC BẮC', '#d5e6da', '#2f6a4a']],
        ex: [
          ['cart', 4227, 3, '#e6e2d6', '#d8602a', 'THUỐC BẮC'],
          ['goods', 4225, 4222, 1.7],
        ],
      },
    ],
    [
      -1,
      4221.6,
      4215.7,
      {
        o: 13.2,
        H: 3.8,
        c: '#a9a898',
        rf: 'low',
        fr: 'dark',
        fa: [3.9, 6.4, '#a9b03a', 39, 0.25],
        aw: ['flat', 3.8, 2.1, '#c3c9c6'],
        sg: [[4221.2, 4216, 4.2, 6.1, 'ĐIỆN NƯỚC – ĐỒ GIA DỤNG', '#b5bc3a', '#2a5a34', 0.4]],
        ex: [
          ['goods', 4220.6, 4216.6, 1.7],
          ['rolls', 4218, 4216.4, 2.4],
        ],
      },
    ],
    [
      -1,
      4215.6,
      4208.5,
      {
        o: 13.2,
        H: 3.9,
        c: '#cfd3cc',
        sk: 32,
        rf: 'flat',
        fr: 'shop',
        cell: 0,
        bk: [7.4, '#c3cfc6', 32, 0.6, 10, 'flat'],
        aw: ['cloth', 3.8, 2.3, '#2f7f8a', '#3f8f98'],
        ex: [
          ['wins', 4215, 4209, [5.8], -0.56, 1.6, 3],
          ['balc', 4215.6, 4208.5, 4.1, 0.6, '#e6eae6'],
          ['goods', 4214.6, 4210, 1.7],
        ],
      },
    ],
    [
      -1,
      4196.9,
      4192.5,
      {
        o: 13.2,
        dep: 24,
        H: 4.2,
        c: '#5fb8aa',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [8.4, '#63bcae', 32, 0.05, 23, 'flat'],
        ex: [
          ['blk', 4196.7, 4192.7, 7.9, -0.1, 0.1, '#c9d08a', 32],
          ['wins', 4196.2, 4193.2, [6.4], 0.02, 1.9, 1],
          ['balc', 4196.9, 4192.5, 4.6, 1, '#7fcabc'],
          ['eave', 4196.9, 4192.5, 8.4, 23, '#a4452f'],
          ['hong', 4196.95, 6.3, 23],
        ],
      },
    ],
    [
      -1,
      4192.4,
      4185,
      {
        m: 'Điện gia dụng',
        o: 13.2,
        H: 4.2,
        c: '#dfe2e2',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [8.6, '#e3e6e8', 32, 0.2, 11, 'flat'],
        sg: [[4192, 4185.2, 8.8, 11, 'ĐIỆN GIA DỤNG', '#d8604a', '#ffffff', 0.1]],
        ex: [
          ['wins', 4191.8, 4185.6, [6.4], -0.16, 2, 2],
          ['aw2', 4191.8, 4188.6, 7.7, 0.9, '#5fa890'],
          ['balc', 4192.4, 4185, 4.6, 0.8, '#eef0f0'],
        ],
      },
    ],
    [
      -1,
      4184.9,
      4180.2,
      {
        o: 13.2,
        H: 4.2,
        c: '#dfe0da',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [8.7, '#dfe2dc', 32, 1, 11, 'tileg', 2],
        ex: [
          ['wins', 4184.5, 4180.6, [6.5], -0.96, 1.9, 2],
          ['balc', 4184.9, 4180.2, 4.5, 1, '#e9ebe6'],
          ['balc', 4184.9, 4180.2, 8.7, 0.1, '#e9ebe6'],
        ],
      },
    ],
    [
      -1,
      4180.1,
      4176.4,
      {
        m: 'Thức ăn chăn nuôi',
        o: 13.2,
        H: 4,
        c: '#c9ccc6',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [8.6, '#d5d8d6', 32, 0.3, 11, 'flat'],
        sg: [[4180, 4176.6, 3.1, 4, 'THỨC ĂN CHĂN NUÔI', '#3a5f7a', '#f1efe6', 0.9]],
        ex: [
          ['wins', 4179.8, 4176.8, [6.6], -0.26, 2.2, 1],
          ['sacks', 4179.6, 4176.8, 1.7],
        ],
      },
    ],
    [
      -1,
      4176.3,
      4168.6,
      {
        m: 'Sửa xe Đại Tâm',
        o: 13.2,
        H: 4.2,
        c: '#cfd0b8',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [11.4, '#e3dfc0', 32, 1.2, 12, 'gable'],
        aw: ['flat', 4.1, 2.2, '#c3c9cb'],
        sg: [
          [4175.8, 4169.2, 4.5, 6.2, 'SỬA XE ĐẠI TÂM', '#2f9a5a', '#ffffff', 0.5],
          [4174.8, 4169.4, 2.75, 3.4, 'SỬA XE – THAY NHỚT – VÁ VỎ', '#3a8a5a', '#ffffff', 2.1],
        ],
        ex: [
          ['balc', 4176.3, 4168.6, 7.5, 1.4, '#c9d8c0'],
          ['blk', 4176.2, 4168.7, 11.2, 0.1, 1.3, '#dfe3cc', 32, 10.4],
          ['wins', 4175.8, 4169, [9], -1.16, 2.2, 3],
          ['tyres', 4174.6, 4170, 1],
          ['moto', 4176, 4169, 2.9],
          ['moto', 4175, 4170, 4.4],
        ],
      },
    ],
    [
      -1,
      4168.5,
      4163.3,
      {
        o: 13.2,
        H: 3.8,
        c: '#9fb8a8',
        sk: 32,
        rf: 'flat',
        fr: 'dark',
        bk: [7.6, '#c9d3cc', 32, 0.8, 10, 'flat'],
        aw: ['flat', 3.6, 2, '#8f9a94'],
        ex: [
          ['wins', 4168.1, 4163.7, [5.9], -0.76, 1.7, 2],
          ['balc', 4168.5, 4163.3, 4, 0.8, '#a9d0b8'],
          ['tbl', 4166, 2.6, '#2d6fa8'],
          ['tbl', 4164.4, 3.6, '#2d6fa8'],
        ],
      },
    ],
    [
      -1,
      4163.2,
      4156.6,
      {
        o: 13.2,
        H: 3.6,
        c: '#c2b8a0',
        sk: 32,
        rf: 'low',
        fr: 'dark',
        bk: [7.2, '#d5cdb8', 32, 0.8, 10, 'flat'],
        aw: ['cloth', 3.7, 2.3, '#4f9a7a', '#5aa886'],
        sg: [[4162.6, 4157.4, 4.1, 5.2, 'CÀ PHÊ – GIẢI KHÁT', '#dfe3e2', '#a8483a']],
        ex: [
          ['tarp', 4161.5, 4156.8, 3, 2.2, 4.6, '#e0983a'],
          ['moto', 4162.6, 4157, 4.6],
        ],
      },
    ],
    [
      -1,
      4156.5,
      4150.1,
      {
        o: 13.2,
        H: 3.6,
        c: '#e0ddd2',
        sk: 32,
        rf: 'flat',
        fr: 'fold',
        bk: [7.3, '#e6e2d8', 32, 0.6, 10, 'tile', 2.2],
        aw: ['flat', 3.5, 2, '#c3c9cb'],
        ex: [
          ['wins', 4156.1, 4150.5, [5.8], -0.56, 1.7, 2],
          ['balc', 4156.5, 4150.1, 3.9, 0.8, '#eef0ee'],
          ['moto', 4155.6, 4151, 3.4],
        ],
      },
    ],
    // --- bên phía rạch (trái khi đi về cầu): đo lại từng căn từ 20 tấm Street View cách nhau 10 m ---
    [
      1,
      4719.7,
      4694.8,
      {
        m: 'Bách Hóa Xanh',
        o: 8.4,
        H: 4,
        dep: 18,
        c: '#1f6a43',
        sk: 39,
        rf: 'flat',
        fr: 'none',
        ft: 3.2,
        fs: [
          [4719.5, 4696.2, 'rau', '#b9b2a6'],
          [4696.1, 4694.9, 'tin', '#b9bfc0'],
        ],
        fa: [4.05, 7, '#1b5a3c', 39],
        sg: [
          [4712.2, 4699, 4.75, 6.4, 'BÁCH HÓA XANH', '#1b5a3c', '#f0923a'],
          [4719.4, 4695.2, 3.25, 4, 'KHUYẾN MÃI – GIÁ TỐT MỖI NGÀY', '#f2dc3a', '#c8302a'],
        ],
        ex: [
          ['cols', 4719.4, 4696, 6, '#e08a3e'],
          ['disc', 4715.6, 5.6, 1.2, '#f0923a'],
          ['floods', 4719, 4696, 7],
          ['bang', 4695.2, 7.5, 9.5, 2.6, 'BÁCH HÓA XANH', '#1f6a43', '#f0923a', 2.2],
          ['san', 4719.7, 4696.4, 0.1, 3.6, '#ecdcb4'],
          ['sign', 4702.4, 4701, 1.5, 2.7, 'CÁ TƯƠI MỖI NGÀY', '#f2dc3a', '#c8302a', 0.5],
          ['moto', 4718, 4714, 2.2],
          ['moto', 4705.4, 4703, 2.2],
          ['moto', 4701, 4698.8, 1.7],
          ['moto', 4697.8, 4696.6, 2.4],
          ['umb', 4709, 2.4, '#e2c93a'],
          ['umb', 4698, 2.6, '#e2c93a'],
          ['goods', 4710.5, 4706.4, 0.9],
          ['bin', 4696.6, 3.7],
          ['bin', 4695.7, 3.7],
          ['person', 4709.4, 2.2],
          ['person', 4706.2, 2.6],
        ],
      },
    ],
    [
      1,
      4694.7,
      4691.1,
      {
        m: 'Shop quà tặng',
        o: 6.5,
        H: 3.1,
        c: '#e59ab0',
        sk: 32,
        rf: 'flat',
        fr: 'none',
        fs: [
          [4694.7, 4694, 'wall', '#e59ab0'],
          [4693.9, 4692.7, 'phukien'],
          [4692.6, 4692.2, 'wall', '#f4eef0'],
          [4692.1, 4691.2, 'ao', '#8f8f94'],
        ],
        fa: [3.1, 5.8, '#e48fab', 39, 0.9],
        sg: [
          [4694.6, 4691.3, 4.2, 5.5, 'QUÀ TẶNG', '#e796b2', '#3a2230', 0.96],
          [4694.6, 4691.3, 3.2, 3.9, 'PHỤ KIỆN – GẤU BÔNG', '#e796b2', '#5a2a44', 0.96],
        ],
        ex: [
          ['da', 4694.2, 4692.6, 0.15, 1.6, 1.1, 'phukien', '#ffffff'],
          ['cloth', 4692, 4691.2, 0.5, 1.5, 0.8, '#2f5fc0', '#3f7fd8'],
          ['board', 4691.9, 1.9, 0.75, 1.45, '#f4ecea', '#c43c5a', 'NGUYÊN SHOP PHỤ KIỆN QUÀ TẶNG'],
          ['pot', 4691.2, 1.9],
          ['tu', 4694, 1.5, '#e9a0b6', '#5a2a44', 'GÓI QUÀ', 1],
        ],
      },
    ],
    [
      1,
      4691,
      4686.2,
      {
        H: 3.5,
        o: 6.5,
        c: '#9aa3a8',
        fr: 'dark',
        rf: 'low',
        ex: [
          ['cloth', 4690.8, 4686.8, 0.08, 3.35, 0.9, '#4b5072'],
          ['cloth', 4686.8, 4686.3, 0.3, 3.3, 1, '#8b8f80'],
          ['pipe', 4690.9, 4686.3, 3.5, 1],
          ['nhan', 4690.9, 4686.3, 3.56, 3.7, 1, '#7fc0ae'],
          ['blk', 4690, 4688.4, 4.7, -1.8, 0.7, '#b9beb6', 32, 3.6],
          ['stripe', 4690, 4688.4, 3.7, 4.7, -1.78, '#8f9a94'],
          ['nhan', 4690.1, 4688.3, 4.68, 4.84, -1.7, '#6fb8a4'],
          ['husk', 4691.6, 4688.8, 1.6, 1],
          ['san', 4688.7, 4686.8, 1.6, 2.5, '#efe9d6', 0.11],
          ['husk', 4686.7, 4684.6, 1.6, 0.9],
          ['coco', 4691, 1.3],
          ['coco', 4687, 1.2],
        ],
      },
    ],
    [
      1,
      4686.1,
      4681.3,
      {
        m: 'Viettel Kim Ngân',
        o: 6.5,
        H: 3.1,
        c: '#a9cfe0',
        sk: 32,
        rf: 'tile',
        rise: 1.9,
        fr: 'none',
        fs: [[4686.1, 4681.3, 'kho']],
        aw: ['cloth', 2.3, 1.4, '#4a78c8', '#e6e9ee'],
        sg: [
          [4684.7, 4683.4, 2.85, 4.15, 'KIM NGÂN', '#f1efec', '#c8302a', 0.9],
          [4683.3, 4681.4, 2.85, 4.15, 'VIETTEL', '#c42a34', '#ffffff', 0.9],
        ],
        ex: [
          ['mai', 4686.1, 4681.3, 1.2, 2.6, 0, 2.95, '#aeb6ba'],
          ['nhan', 4681.8, 4681.35, 0, 1.75, 1, '#e0b595'],
          ['mai', 4687.6, 4680.4, -1.6, 4, -6, 6, '#b5573a', '#b9dcec'],
          [
            'prof',
            -1.7,
            6,
            '#b9dcec',
            32,
            '#a4452f',
            [
              [4687.5, 4],
              [4680.6, 4],
            ],
          ],
          ['goods', 4685.6, 4682.6, 0.7],
          ['coco', 4685.4, 1.1],
          ['coco', 4684.6, 1.2],
          ['b40', 4682.6, 4681.5, 0, 1.6, 1.3, '#3a3f42'],
        ],
      },
    ],
    [
      1,
      4681.2,
      4675,
      {
        m: 'VTNN Tấn Đạt',
        o: 6.4,
        H: 4,
        c: '#cbbfaa',
        sk: 32,
        rf: 'tile',
        rise: 1.5,
        fr: 'none',
        ft: 2.72,
        fs: [
          [4681.2, 4680.5, 'tan'],
          [4680.4, 4679.3, 'steel', '#8ca69a'],
          [4679.3, 4678.4, 'void'],
          [4678.4, 4675.8, 'steel', '#8ca69a'],
          [4675.7, 4675, 'tan'],
        ],
        aw: ['flat', 4.25, 0.9, '#8f9a90'],
        sg: [
          [4681.1, 4679.3, 2.8, 3.75, 'PHÂN BÓN CÀ MAU', '#e6c62e', '#1f5a34', 0.22],
          [4679.2, 4675.1, 2.8, 3.75, 'CỬA HÀNG VTNN TẤN ĐẠT', '#25432f', '#e9eed8', 0.22],
        ],
        ex: [['mai', 4681.4, 4674.8, 0.2, 4.35, -4.4, 5.9, '#b5573a', '#b9dcec']],
      },
    ],
    [
      1,
      4674.9,
      4664.1,
      {
        o: 6.4,
        H: 3.8,
        c: '#5f3230',
        sk: 32,
        rf: 'tile',
        rise: 1.7,
        fr: 'none',
        ft: 3.2,
        fs: [
          [4674.9, 4668.6, 'void'],
          [4668.5, 4664.1, 'go'],
        ],
        aw: ['arc', 4.05, 1, '#a39a94'],
        ex: [
          ['nhan', 4674.9, 4664.2, 3.5, 3.85, 0.95, '#6a262a'],
          ['cloth', 4674.4, 4671.6, 0.75, 3.6, 0.5, '#6f7177'],
          ['cloth', 4671.55, 4668.7, 0.75, 3.6, 0.55, '#75777d'],
          ['bohoa', 4673, 4670.2, 0.8, 1.8],
          ['bohoa', 4671.6, 4669.6, 1.4, 1.8, 1],
          ['moto', 4669.4, 4668.2, 1.1],
          ['pot', 4665, 0.7],
          ['mai', 4675, 4664, 0.6, 4.3, -3, 5.9, '#b04a34', '#c9c2b4'],
          [
            'prof',
            -5.4,
            8,
            '#eef0ee',
            32,
            '#8d959b',
            [
              [4666, 7.4],
              [4662.8, 9.6],
              [4659.6, 7.4],
            ],
          ],
          ['da', 4665.4, 4660.2, 7.2, 8.2, -5.3, 'bong', '#ffffff', 1.4],
          ['da', 4664, 4661.6, 8.2, 9.05, -5.3, 'bong', '#ffffff', 1.2],
        ],
      },
    ],
    [
      1,
      4664,
      4656.6,
      {
        m: 'Tiệm nail',
        o: 6.4,
        H: 3.8,
        c: '#cfc6ac',
        sk: 32,
        rf: 'low',
        fr: 'none',
        ft: 2.55,
        fs: [
          [4664, 4663, 'aothun', '#e9ecec'],
          [4662.9, 4661.5, 'fold', '#e6d8ae'],
          [4661.4, 4660.6, 'void'],
          [4660.5, 4657.9, 'fold', '#cbbfa2'],
          [4657.8, 4656.6, 'aothun', '#cfd6d8'],
        ],
        aw: ['arc', 4, 1.5, '#dfe5e8'],
        sg: [[4660.6, 4659, 2.62, 3.25, 'TIỆM NAILS', '#e4ded2', '#4a3a3a', 0.2]],
        ex: [
          ['mo', 4663.9, 4660.7, 2.62, 3.3, 0.1, '#d8bf7a'],
          ['cloth', 4664, 4656.7, 3.15, 3.72, 1.45, '#d9cda4'],
          ['cloth', 4659.4, 4654, 1.85, 3.15, 1.6, '#eceeee'],
          ['pot', 4657.6, 1.7],
          ['pot', 4657, 1.8],
          ['pot', 4656.2, 1.7],
          [
            'prof',
            -1.8,
            9,
            '#7fb6cf',
            37,
            '#8b949b',
            [
              [4665.2, 6.7],
              [4661.6, 8.2],
              [4658, 6.7],
            ],
          ],
          ['nhan', 4665.1, 4658.1, 6.55, 6.8, -1.7, '#d9dfe2'],
        ],
      },
    ],
    [
      1,
      4656.5,
      4651.2,
      {
        m: 'Quán 97',
        o: 6.5,
        H: 2.95,
        c: '#6f777c',
        rf: 'low',
        fr: 'none',
        fs: [[4656.5, 4651.2, 'xe']],
        aw: ['arc', 3, 1.4, '#dfe4e7'],
        ex: [
          ['deck', 4657.8, 4650.6, 4, 7.2],
          ['sign', 4653.2, 4650.8, 4.7, 6.7, 'QUÁN 97', '#23282c', '#e6e2d6', 1],
          ['moto', 4655.6, 4652, 1.5],
          ['da', 4652.4, 4651.4, 1.2, 1.9, 0.9, 'menu', '#e6eaec'],
        ],
      },
    ],
    [
      1,
      4651.1,
      4646.8,
      {
        o: 6.5,
        H: 3.1,
        c: '#c3c7c6',
        rf: 'low',
        fr: 'none',
        fs: [
          [4651.1, 4649.3, 'tin', '#c4c8c6'],
          [4649.2, 4646.9, 'congden', '#24282c'],
        ],
        fa: [3.1, 3.7, '#d3dadd', 37, 0.15],
        ex: [['bin', 4646.6, 2]],
      },
    ],
    [
      1,
      4646.7,
      4638.4,
      {
        m: 'Văn phòng phẩm',
        o: 6.5,
        H: 3.1,
        c: '#8f979b',
        rf: 'low',
        fr: 'none',
        fs: [
          [4646.7, 4645.9, 'tin', '#7a8288'],
          [4645.8, 4642.4, 'ao'],
          [4642.3, 4638.4, 'kho'],
        ],
        aw: ['cloth', 2.7, 1.6, '#e4d5a4', '#e4d5a4'],
        sg: [[4644.8, 4639.4, 1.85, 2.18, 'VĂN PHÒNG PHẨM', '#dfcf9c', '#a88a52', 1.66]],
        ex: [
          ['hien', 4646.6, 4639, 'arc', 3.3, 0.8, '#d3d9db'],
          ['da', 4645.7, 4644.3, 0.5, 1.75, 1.1, 'ao'],
          ['sign', 4646, 4644.7, 0.15, 0.95, 'CỔ TRANG – ĐỒNG PHỤC HỌC SINH', '#e9eef0', '#2f62b0', 1.6],
          ['moto', 4643.6, 4641, 1.3],
          ['moto', 4644.7, 4643.9, 1.4],
          ['bagac', 4639.6, 1.5],
          ['mai', 4644.9, 4633.6, -0.1, 3.15, -5, 5.3, '#aab0b1', '#8b9293'],
          ['cloth', 4640.6, 4639, 0.3, 1.7, 1.1, '#c43c36', '#4f9a7a'],
        ],
      },
    ],
    [
      1,
      4638.3,
      4632.7,
      {
        m: 'Quán ăn vặt',
        o: 6.5,
        H: 2.8,
        c: '#7a6a5c',
        rf: 'rust',
        fr: 'none',
        fs: [[4638.3, 4632.7, 'luoi', '#6fb0b8']],
        aw: ['cloth', 2.5, 1.6, '#2f8fe4', '#2f8fe4'],
        sg: [[4638.2, 4632.8, 1.62, 1.98, 'TÔ TƯỢNG – TRANH CÁT – LẠP XƯỞNG NƯỚNG ĐÁ', '#3f9ce8', '#123a70', 1.67]],
        ex: [
          [
            'prof',
            -1.8,
            17,
            '#59636b',
            37,
            '#6a747b',
            [
              [4636.4, 4.2],
              [4624.4, 8],
              [4621.2, 7.1],
            ],
          ],
          ['nhan', 4631.4, 4629.8, 4, 5.8, -1.74, '#8f8a78'],
          ['tu', 4632.3, 1.6, '#f0d23a', '#b5322c', 'BÁNH TRÁNG TRỘN'],
          ['chair', 4631, 1.9, '#2f4fc0'],
          ['chair', 4630.6, 1.4, '#2f4fc0'],
          ['b40', 4638.4, 4637, 0.1, 1.7, 1.7, '#7fb0b8'],
        ],
      },
    ],
    [
      1,
      4632.6,
      4619.9,
      {
        m: 'Bánh tráng, trà sữa',
        o: 6.5,
        H: 2.95,
        c: '#8f8a80',
        rf: 'rust',
        fr: 'none',
        fs: [
          [4632.6, 4629.4, 'kho'],
          [4629.3, 4624.4, 'snack'],
          [4624.3, 4622, 'quan'],
          [4621.9, 4619.9, 'vaixanh', '#e6e0c0'],
        ],
        fa: [2.9, 4.1, '#e3e9eb', 37, 0.15, 4629.2, 4626.7],
        aw: ['flat', 2.95, 1.1, '#a7a198'],
        ex: [
          ['pin', 4629.4, 4627, 4.25, -0.3],
          ['hien', 4629.8, 4627.4, 'cloth', 2.7, 1.6, '#3f78c8', '#e6ecf2'],
          ['cart', 4628.6, 1.4, '#2f8fd8', '#2f86d4', 'BÁNH TRÁNG TRỘN'],
          ['hu', 4628.6, 1.75],
          ['bat', 4627.2, 4620.2, 1.7, 3.9, 0.3, 1.65, '#5f88c4', '#eef1f4'],
          ['da', 4626.6, 4625.4, 0.1, 1.25, 1, 'monan', '#5f9ad8', 0.6],
          ['da', 4625.2, 4624, 0.1, 1.7, 1.05, 'monan', '#ffffff', 0.6, 0.6],
          ['da', 4623.8, 4622, 0.1, 1.1, 1, 'monan', '#8fb8e8', 0.6],
          ['da', 4621.8, 4620.6, 0.1, 1.1, 1, 'monan', '#6fa0e0', 0.6],
          ['person', 4625, 1.8],
          ['person', 4624.4, 1.6],
          ['person', 4623.6, 1.9],
          ['moto', 4627, 4625.4, 1.4],
          ['moto', 4623, 4622, 1.4],
        ],
      },
    ],
    [
      1,
      4619.8,
      4611.6,
      {
        m: 'Bò tơ Vĩnh San 88',
        o: 6.5,
        H: 3,
        c: '#5f5a52',
        rf: 'low',
        fr: 'none',
        fs: [
          [4619.8, 4617.6, 'kho'],
          [4617.5, 4611.6, 'quan'],
        ],
        sg: [
          [4617.7, 4611.9, 3, 5.1, ' ', '#e2ba34', '#e2ba34', 1],
          [4617.2, 4612, 4.62, 5.02, 'CHUYÊN CUNG CẤP SỈ & LẺ', '#e2ba34', '#f4f0d8', 1.05],
          [4616.9, 4612.3, 4.14, 4.6, 'BÒ TƠ – TRÂU TƠ – BÒ VIÊN', '#e2ba34', '#4f7a1e', 1.05],
          [4615.9, 4613.3, 3.68, 4.1, 'LẨU BÒ MANG VỀ', '#e2ba34', '#f6f2dc', 1.05],
          [4615.9, 4613.3, 3.06, 3.66, 'VĨNH SAN 88', '#e2ba34', '#3f6a1a', 1.05],
          [4619.7, 4617.8, 2.95, 3.5, 'GÀ RÁN', '#23262a', '#e9c23a', 0.6],
          [4615.2, 4611.8, 2.05, 2.55, 'BÒ TƠ – TRÂU TƠ – BÒ VIÊN', '#c9cbca', '#f6f6f2', 1.75],
        ],
        ex: [
          ['da', 4617.1, 4616.1, 3.2, 4.05, 1.07, 'bo'],
          ['da', 4613.1, 4612.1, 3.2, 4.05, 1.07, 'bo'],
          ['stallbox', 4616.7, 4614.6, 1.4],
          ['stallbox', 4614.4, 4611.8, 1.4],
          ['sign', 4616.6, 4611.9, 0.12, 0.7, 'BÒ TƠ – TRÂU TƠ – LẨU BÒ MANG VỀ', '#d8803a', '#f6f2dc', 1.84],
          ['aboard', 4618.2, 1.9, '#d87a2a', '#fbeedd', 'BÒ TƠ – BÒ VIÊN – LẨU BÒ'],
          ['umb', 4619.2, 0.9, '#dfeff0'],
          ['cloth', 4619.7, 4617.7, 0.1, 2.3, 0.5, '#e3ddc0'],
        ],
      },
    ],
    [
      1,
      4611.5,
      4604.9,
      {
        m: 'Cà phê ghế đá',
        o: 6.5,
        H: 2.9,
        c: '#66707a',
        rf: 'low',
        fr: 'none',
        fs: [[4611.5, 4604.9, 'quan', '#b9b4ac']],
        aw: ['arc', 3, 1.5, '#cfd6d9'],
        ex: [
          [
            'prof',
            -2.8,
            8,
            '#a9c4dc',
            37,
            '#c9cfd2',
            [
              [4606.4, 4.4],
              [4600.6, 4.4],
            ],
          ],
          ['nhan', 4606.4, 4600.6, 4.2, 4.45, -2.7, '#dfe0c0'],
          ['ac', 4604, 3.45, -2.6],
          ['ac', 4601.8, 3.45, -2.6],
          ['gheda', 4610.2, 1.1],
          ['gheda', 4607.6, 1.1],
          ['gheda', 4605.6, 1.2, '#d2cfc6'],
          ['redcols', 4611.2, 4605.1, 2],
        ],
      },
    ],
    [
      1,
      4604.8,
      4598,
      {
        m: 'Salon tóc Thân Nguyễn',
        o: 6.5,
        H: 2.9,
        c: '#7a8184',
        rf: 'low',
        fr: 'none',
        fs: [
          [4604.8, 4601.9, 'kho'],
          [4601.8, 4599.6, 'fold', '#a7adb0'],
          [4599.5, 4598, 'kho'],
        ],
        aw: ['arc', 3.1, 1.4, '#b9c0c2'],
        ex: [
          ['sign', 4603.8, 4599.6, 3.35, 4.7, 'THÂN NGUYỄN – TẠO MẪU TÓC NAM NỮ', '#323d45', '#e6ecef', 0.9],
          ['nhan', 4603, 4601.4, 2.3, 2.65, 1.2, '#2a5a4a'],
          ['aboard', 4603.4, 1.5, '#e2c42e', '#3a3228', 'THÂN NGUYỄN CẮT – UỐN – NHUỘM'],
          ['aboard', 4599, 1.9, '#e9cf30', '#c43a2a', 'SHOP MR.DET'],
          ['moto', 4602.4, 4599.8, 1.1],
          ['thung', 4604.4, 1.3, '#a8483a', 0.5],
        ],
      },
    ],
    [
      1,
      4597.9,
      4593.6,
      {
        m: 'Mr.Det',
        o: 6.5,
        H: 2.95,
        c: '#e6e8e8',
        sk: 32,
        rf: 'low',
        fr: 'none',
        ft: 2.3,
        fs: [
          [4597.9, 4594, 'ao'],
          [4593.9, 4593.6, 'wall', '#23262a'],
        ],
        sg: [
          [4597.9, 4593.7, 3, 4.15, ' ', '#eef0f1', '#eef0f1', 1.1],
          [4597.8, 4593.8, 3.3, 4.1, 'MR DET', '#eef0f1', '#17191b', 1.16],
          [4597.8, 4593.8, 3.03, 3.28, 'LUXURY', '#eef0f1', '#3a3f44', 1.16],
          [4597.8, 4596.5, 2.35, 2.9, 'MRDET', '#d9c9a0', '#2a2a2a', 1],
          [4596.4, 4594.1, 2.35, 2.9, 'GIẢM GIÁ', '#c8392c', '#ffd83a', 1],
        ],
        ex: [
          ['floods', 4597.2, 4594.4, 4.15],
          ['mnq', 4597.6, 4594, 0.85],
          ['co', 4598, 4593.4, 0.1, 2.3],
          ['board', 4593.8, 1.1, 0.42, 2.1, '#1d1f22', '#f4f4f2', 'T-SHIRT'],
          ['cols', 4597.8, 4593.9, 2, '#d9d4c6'],
        ],
      },
    ],
    [
      1,
      4593.5,
      4587.5,
      {
        m: 'Sửa quần áo',
        o: 6.5,
        H: 2.9,
        c: '#8a9194',
        rf: 'low',
        fr: 'none',
        fs: [
          [4593.5, 4588.6, 'kho'],
          [4588.5, 4587.6, 'vua', '#b9bcb8'],
        ],
        aw: ['flat', 3, 1.4, '#b9c0c3'],
        ex: [
          ['aboard', 4592.9, 1.7, '#ead23a', '#2f2a22', 'NHẬN SỬA ĐỒ'],
          ['tbl', 4592.4, 0.9, '#a9845a'],
          ['person', 4592.8, 0.8],
          ['person', 4590.6, 0.7],
          ['thung', 4591.9, 1.6, '#2f55a8', 1, 0.62],
          ['xop', 4590.4, 1.7, '#e09a2a', 2],
          ['xop', 4589.6, 1.8, '#e0932a', 1],
          ['moto', 4589.4, 4588.2, 1],
        ],
      },
    ],
    [
      1,
      4587.4,
      4582.7,
      {
        m: 'Kim Hoàng',
        o: 6.5,
        H: 3.3,
        c: '#59626a',
        rf: 'low',
        fr: 'none',
        fs: [
          [4587.4, 4584.1, 'kho'],
          [4584, 4583.3, 'steel', '#4f7a6a'],
          [4583.2, 4582.7, 'vua', '#b5b8b4'],
        ],
        fa: [2.75, 3.4, '#76828a', 37, 1.3],
        ex: [
          ['nhan', 4587.4, 4583, 2.38, 2.6, 1.3, '#9fc8d4'],
          ['pipe', 4587.4, 4583, 2.3, 1.25],
          ['san', 4587.4, 4583.4, 0, 1.6, '#dccfa8', 0.1],
          ['moto', 4586.6, 4585.8, 0.9],
          ['xop', 4585.2, 0.8, '#c8382a', 1],
          ['aboard', 4584.3, 1.2, '#23302a', '#d8dcd2', 'BẢNG GIÁ'],
          ['bench', 4582.8, 1.7, '#e2e0d8', 'KIM HOÀNG'],
        ],
      },
    ],
    [
      1,
      4582.6,
      4576.9,
      {
        m: 'Xe điện Phương Thảo 4',
        o: 6.5,
        H: 3.2,
        c: '#d8cfa8',
        sk: 32,
        rf: 'low',
        fr: 'none',
        fs: [[4582.6, 4577, 'xe']],
        aw: ['arc', 3.4, 1.4, '#e6ebee'],
        ex: [
          ['sign', 4581, 4579.3, 3.55, 4.95, 'BÁN TRẢ GÓP', '#57524a', '#f0d23a', 0.9],
          ['sign', 4579.2, 4576.7, 3.55, 4.95, 'THẾ GIỚI XE ĐIỆN PHƯƠNG THẢO 4', '#efd94e', '#c8362a', 0.9],
          ['board', 4582.3, 1.1, 0.5, 2.6, '#e6c62e', '#3a3a3a', 'XE ĐẠP ĐIỆN'],
          ['board', 4577.7, 1.1, 0.5, 2.6, '#e6c62e', '#3a3a3a', 'XE MÁY ĐIỆN'],
          ['aboard', 4580.6, 1.9, '#e9cf30', '#c43a2a', 'XE ĐIỆN PHƯƠNG THẢO 4'],
          ['moto', 4581.6, 4578.2, 0.9],
          ['hoavan', 4577.4, 4576.9, 1.25, '#e3d9b8', 0.3, 1.7],
        ],
      },
    ],
    [
      1,
      4576.8,
      4568,
      {
        o: 6.5,
        H: 3.2,
        c: '#9a6a5c',
        sk: 32,
        rf: 'low',
        fr: 'none',
        fs: [
          [4576.8, 4572.8, 'quan', '#d8a89a'],
          [4572.7, 4568, 'kho'],
        ],
        aw: ['arc', 3.6, 1.4, '#eef2f3'],
        ex: [
          ['hoavan', 4576.4, 4573.5, 1.25, '#e6dcb8', 0.35, 1.6],
          ['song', 4573.1, 4570.6, 1.2, 2.1, '#c9c8c0'],
          ['song', 4570.4, 4568.2, 1.2, 2.3, '#4a4642'],
          ['hoavan', 4570.4, 4568.2, 1.22, '#5a5550', 0.2, 2.2],
          ['bonco', 4576.6, 4570, 3.75, -0.4, '#d8a89a'],
          ['blk', 4576.8, 4569, 4.9, -1.6, 4, '#dccbb0', 32, 3.6],
          ['tank', 4571.4, 6.1, '#2a66bc'],
          ['bench', 4569.6, 1.6, '#dcdad2'],
          ['thung', 4571, 1.8, '#e6e6e2', 0.4, 0.4],
        ],
      },
    ],
    [
      1,
      4567.9,
      4565.1,
      {
        m: 'Cháo lòng',
        o: 6.6,
        H: 3.2,
        c: '#6a4a40',
        sk: 32,
        rf: 'tile',
        rise: 1.1,
        fr: 'none',
        fs: [[4567.9, 4565.1, 'quan']],
        aw: ['flat', 3.75, 1.1, '#7a6a5c'],
        sg: [
          [4567.8, 4565.8, 2.45, 3.05, 'CHÁO LÒNG – MÁ, MẮT, TỦY', '#1c6a3a', '#f6e03a', 1],
          [4567.8, 4565.2, 3.08, 3.42, 'QUÁN CÀ PHÊ LIÊN QUÂN', '#3a2620', '#d8a83a', 1],
        ],
        ex: [
          ['tu', 4565.8, 1.7, '#1f7a44', '#ffffff', 'BÚN RIÊU CHÁO LÒNG'],
          ['tbl', 4566.8, 0.5, '#59626a'],
          ['mai', 4568, 4565, -0.8, 3.7, -4, 5.4, '#a85540', '#cfc8b8'],
          ['thung', 4564.6, 1.9, '#e0a02a', 0.22, 0.7],
          ['thung', 4564.2, 1.8, '#c8302a', 0.3, 0.7],
        ],
      },
    ],
    [
      1,
      4565,
      4555.4,
      {
        o: 7.6,
        H: 3.5,
        c: '#e3ddcb',
        sk: 32,
        rf: 'flat',
        fr: 'none',
        ft: 2.8,
        fs: [
          [4565, 4563.1, 'wall', '#e9e5d8'],
          [4563, 4561.7, 'fold', '#c9c7be'],
          [4561.6, 4557.2, 'kho'],
          [4557.1, 4555.4, 'wall', '#ddd8c8'],
        ],
        aw: ['arc', 3.85, 1.5, '#e9edef'],
        ex: [
          ['nhan', 4557.1, 4555.4, 0.55, 0.85, 0.09, '#8b8f90'],
          ['nhan', 4565, 4563.1, 0.55, 0.85, 0.09, '#8b8f90'],
          ['bench', 4563.6, 1.8, '#dedcd4'],
          ['aboard', 4563.6, 2.7, '#1f6a3a', '#f6e03a', 'BÚN RIÊU – CHÁO – MÁ, MẮT, TỦY'],
          ['moto', 4561, 4559, 1.1],
          ['xop', 4560, 1.2, '#e0a02a', 3],
          ['person', 4558.8, 0.4],
          ['tu', 4555.6, 2.6, '#5fa8dc', '#ffffff', 'CHÂN GÀ SỐT THÁI', 1.6],
          ['blk', 4556.7, 4554.5, 2, 3.1, 1, '#a9744a', 32, 1.9],
        ],
      },
    ],
    [
      1,
      4536,
      4529,
      {
        m: 'Tạp hóa Cô Nhiên',
        o: 7.5,
        H: 3.3,
        c: '#ece8de',
        sk: 32,
        rf: 'flat',
        fr: 'none',
        ft: 2.85,
        fs: [
          [4536, 4535.3, 'apphich', '#ece8de'],
          [4535.2, 4532.7, 'fold', '#d9d0b2'],
          [4532.6, 4530.4, 'taphoa'],
          [4530.3, 4529, 'wall', '#ece8de'],
        ],
        aw: ['flat', 3.55, 1.1, '#a39c90'],
        bk: [6.1, '#b9c4b4', 37, 3, 9, 'gable'],
        ex: [
          ['sign', 4535.7, 4529.2, 3.6, 5, 'TẠP HÓA CÔ NHIÊN', '#b52a28', '#ffffff', 0.8],
          ['da', 4529.9, 4529.3, 0.5, 2, 0.12, 'apphich'],
          ['sign', 4535.9, 4535.5, 2.3, 2.5, '567', '#1f2f5a', '#ffffff', 0.14],
          ['bench', 4535.6, 0.9, '#c9cbc8'],
          ['moto', 4535, 4534.2, 1.5],
          ['ybox', 4532.5, 4531.6, 0.5],
          ['pot', 4529, 0.8],
          ['cloth', 4529.2, 4528, 1.4, 3, 1, '#b48ac0'],
        ],
      },
    ],
    [
      1,
      4528.9,
      4525.4,
      {
        m: 'Vật tư nông nghiệp',
        o: 7.2,
        H: 3.3,
        c: '#a9b8b0',
        rf: 'low',
        fr: 'none',
        fs: [
          [4528.9, 4527.8, 'vua', '#d9ddd6'],
          [4527.7, 4525.4, 'fold', '#c9cdc6'],
        ],
        sg: [[4528.7, 4525.5, 3.15, 4.4, 'VẬT TƯ NÔNG NGHIỆP', '#e6ecef', '#4f9fd0', 0.4]],
        ex: [
          ['hien', 4528.9, 4525.2, 'arc', 5.3, 1.6, '#b4ccb8'],
          ['b40', 4528.8, 4525.5, 0.08, 1.9, 1.2, '#5f9a86'],
          ['bush', 4528.4, 0.7, 0.5],
        ],
      },
    ],
    [
      1,
      4525.3,
      4518.9,
      {
        m: 'Cà phê',
        o: 7,
        H: 3.2,
        c: '#4f4a46',
        sk: 32,
        rf: 'flat',
        fr: 'none',
        fs: [
          [4525.3, 4521.6, 'quan'],
          [4521.5, 4518.9, 'vua', '#a39c90'],
        ],
        fa: [3.55, 4.25, '#d6e6b8', 32, 0.15],
        aw: ['flat', 3.35, 1.4, '#a9b1b4'],
        ex: [
          ['round', 4524.2, 3.55, 4.3, '#dbe9c0'],
          ['nhan', 4525.2, 4519, 4, 4.12, 0.2, '#eef4dc'],
          ['redcols', 4525.1, 4519, 2],
          ['tbl', 4522.6, 0.3, '#c43c2f'],
          ['moto', 4524.6, 4519.4, 1.5],
          ['bench', 4520, 0.8, '#cfcdc4'],
          [
            'prof',
            -5,
            12,
            '#c2bfb6',
            32,
            '#a9adac',
            [
              [4522.4, 5],
              [4513.4, 7.6],
            ],
          ],
        ],
      },
    ],
    [
      1,
      4518.8,
      4512.5,
      {
        m: 'Heo Mọi',
        o: 7,
        H: 3.2,
        c: '#7a2420',
        sk: 32,
        rf: 'low',
        fr: 'none',
        fs: [
          [4518.8, 4517.4, 'void', '#5a1f1c'],
          [4517.3, 4512.5, 'quan', '#f0b0a0'],
        ],
        ex: [
          ['nhan', 4517.6, 4512.4, 3.24, 4.96, 1.05, '#c9762f'],
          ['da', 4517.6, 4512.4, 3.26, 4.94, 1.1, 'song', '#f0a052', 2],
          ['mark', 4515.6, 4512.8, 4.05, 4.8, 1.16, 'HEO MỌI', '#e2944a', '#a81f2c'],
          ['mark', 4516.4, 4512.7, 3.42, 3.9, 1.16, 'TRÀ SỮA – MÌ CAY – LẨU – NƯỚNG', '#e2944a', '#4a1f10'],
          ['nhan', 4517.5, 4512.5, 3.05, 3.24, 1.12, '#d9d9d4'],
          ['redcols', 4518.6, 4512.8, 3],
          ['floods', 4517.2, 4512.8, 4.95],
          ['moto', 4518.4, 4512.8, 1.1],
          ['moto', 4517.8, 4513.6, 1.7],
          ['da', 4516.8, 4514.8, 0.1, 1.3, 0.3, 'kho', '#8f9aa0'],
        ],
      },
    ],
    [
      1,
      4512.4,
      4506.1,
      {
        m: 'Điện thoại Văn Bẹ',
        o: 7.1,
        H: 3.1,
        c: '#a9cdb8',
        sk: 32,
        rf: 'flat',
        fr: 'none',
        fs: [
          [4512.4, 4510.6, 'vua', '#b9d4c4'],
          [4510.5, 4508.9, 'fold', '#c9c4b0'],
          [4508.8, 4506.1, 'phukien', '#8f8f8c'],
        ],
        aw: ['arc', 2.95, 1.4, '#a9bfae'],
        bk: [6.4, '#a5d0ba', 32, 0.15, 9, 'flat'],
        ex: [
          ['wins', 4510.6, 4508.2, [4.85], -0.1, 1.25, 1],
          ['mo', 4511.8, 4506.8, 5.6, 5.95, -0.08, '#e6ebe6'],
          ['blk', 4512.4, 4506.1, 6.6, 0.75, 0.9, '#8f3f48', 32, 6.3],
          ['bonco', 4512.3, 4506.2, 3.15, 0.8, '#a9d8c2'],
          ['blk', 4512.4, 4506.1, 3.2, 0.85, 0.9, '#8fc0aa', 32, 3.02],
          ['pots', 4512.2, 4511.4, 3.3, 0.7],
          ['sign', 4508.8, 4506.3, 1.95, 2.45, 'VĂN BẸ', '#2f5fc0', '#ff5a4a', 1.4],
          ['board', 4508.7, 1, 0.5, 1.6, '#ead23a', '#c43a2a', 'MUA ĐIỆN THOẠI CŨ'],
          ['board', 4506.4, 1.1, 0.5, 1.6, '#ead23a', '#c43a2a', 'MUA LAPTOP CŨ'],
          ['bush', 4511, 1.5, 0.8],
          ['bush', 4510.2, 1.7, 0.7],
          ['moto', 4512.2, 4511.4, 2],
        ],
      },
    ],
    [
      1,
      4505.9,
      4495.3,
      {
        o: 7.8,
        H: 3.1,
        c: '#b59c86',
        sk: 32,
        rf: 'flat',
        fr: 'none',
        ft: 3.1,
        fs: [
          [4505.9, 4504.9, 'mosaic'],
          [4504.8, 4503.4, 'fold', '#e6d8b0'],
          [4503.3, 4499.4, 'kho'],
          [4499.3, 4498, 'wall', '#dccb94'],
          [4497.9, 4495.3, 'mosaic'],
        ],
        aw: ['arc', 4.05, 1.4, '#a34c48'],
        bk: [4.8, '#c3ab98', 32, 0.06, 11, 'flat'],
        ex: [
          ['da', 4505.9, 4495.4, 3.1, 4.8, 0.03, 'mosaic', '#ffffff', 1.4, 1.4],
          ['wins', 4490, 4489, [], 0],
          ['nhan', 4505.9, 4495.3, 4.75, 4.9, 0.08, '#9a8f86'],
          ['bench', 4504.6, 2.2, '#e6e6e2'],
          ['moto', 4503.2, 4501, 1.7],
          ['blk', 4499.8, 4497.6, 0.5, 1.3, 0.5, '#d2cfc6', 32, 0.05],
          ['blk', 4498, 4495.6, 1, 2.6, 0.8, '#eceeed', 32, 0.1],
          ['song', 4498, 4495.6, 2.2, 1.9, '#e6e8e8'],
          ['tru', 4505.5, 1.4, 3.9, '#e6e8e8'],
        ],
      },
    ],
    [
      1,
      4495.2,
      4487.4,
      {
        m: 'Quán Lộc Phát',
        o: 7.4,
        H: 3,
        c: '#7f8a84',
        sk: 32,
        rf: 'low',
        fr: 'none',
        fs: [
          [4495.2, 4494.8, 'steel', '#5f9a8a'],
          [4494.7, 4492.6, 'kho'],
          [4492.5, 4491.7, 'steel', '#5f9a8a'],
          [4491.6, 4490.6, 'wall', '#e6e6e0'],
          [4490.5, 4487.5, 'luoi', '#8fa8a0'],
        ],
        fa: [3.05, 3.65, '#7fc0a2', 32, -0.4],
        aw: ['flat', 3.15, 1.6, '#b9c0c4'],
        ex: [
          ['nhan', 4491.6, 4490.6, 0.1, 0.95, 0.09, '#23262a'],
          ['nhan', 4491.6, 4490.6, 0.7, 0.78, 0.1, '#e6e6e0'],
          [
            'prof',
            -4.5,
            9,
            '#d3d5d2',
            32,
            '#a9adac',
            [
              [4494.4, 5.9],
              [4488.4, 6.5],
            ],
          ],
          ['blk', 4495, 4492.8, 4.4, -1.4, 0.3, '#9a9c94', 32, 3.5],
          ['bench', 4490.2, 1.5, '#59655f', 'LỘC PHÁT'],
          ['pot', 4488.9, 1.9],
          ['bush', 4488.6, 2, 0.7],
          ['pot', 4488, 2.1],
          ['bush', 4487.8, 2.1, 0.6],
          ['pot', 4489.4, 2],
          ['tbl', 4493.8, 0.4, '#5f4a3c'],
        ],
      },
    ],
    [
      1,
      4487.3,
      4481.6,
      {
        m: 'Bánh Á Đông',
        o: 6.6,
        H: 3.1,
        c: '#8f3a30',
        sk: 32,
        rf: 'low',
        fr: 'none',
        fs: [
          [4487.3, 4486.7, 'apphich', '#c8302a'],
          [4486.6, 4482.4, 'kho', '#e0a898'],
          [4482.3, 4481.6, 'apphich', '#c8302a'],
        ],
        bk: [5.6, '#c9c2a4', 32, 3, 11, 'flat'],
        aw: ['flat', 3, 0.8, '#9a5a48'],
        ex: [
          ['wins', 4490, 4489, [], 0],
          ['bonco', 4487.2, 4481.7, 5.6, -3, '#d8d2b8'],
          ['sign', 4487, 4481.8, 4, 6, ' ', '#e8cf3a', '#e8cf3a', 1.1],
          ['mark', 4486.9, 4481.9, 4.06, 5.94, 1.14, ' ', '#c42430', '#c42430'],
          ['mark', 4485.6, 4482.8, 4.5, 5.25, 1.17, 'Á ĐÔNG', '#c42430', '#f2dc3a'],
          ['mark', 4485.6, 4482.2, 4.1, 4.45, 1.17, 'CHI NHÁNH 2 – SÀI GÒN BAKERY', '#c42430', '#f2dc3a'],
          ['banh', 4486.3, 4.95, 1.18, 1.1],
          ['da', 4485, 4484.4, 5.32, 5.8, 1.18, 'banhkem'],
          ['da', 4484.2, 4483.6, 5.32, 5.8, 1.18, 'banhkem', '#f4d8d0'],
          ['da', 4483.4, 4482.8, 5.32, 5.8, 1.18, 'banhkem', '#e8e0f0'],
          ['da', 4482.6, 4482.1, 5.32, 5.8, 1.18, 'banhkem'],
          ['bang', 4487.1, 4.05, 6.05, 1.5, 'TIỆM BÁNH Á ĐÔNG', '#c42430', '#f2dc3a', 0.4, '#8b9194'],
          ['sign', 4487.2, 4481.6, 3.02, 3.94, ' ', '#e8cf3a', '#e8cf3a', 1.45],
          ['mark', 4487.1, 4481.7, 3.07, 3.89, 1.49, ' ', '#d03038', '#d03038'],
          ['mark', 4485.3, 4482.4, 3.48, 3.86, 1.52, 'Á ĐÔNG – SÀI GÒN BAKERY', '#d03038', '#f4e04a'],
          ['mark', 4486.9, 4481.9, 3.1, 3.44, 1.52, 'NHẬN ĐẶT BÁNH THEO YÊU CẦU', '#d03038', '#f4e04a'],
          ['da', 4486.9, 4485.5, 3.5, 3.86, 1.52, 'monan', '#ffffff', 0.5],
          ['sign', 4482.6, 4481.6, 2.4, 2.95, 'Á ĐÔNG', '#c42430', '#f2dc3a', 0.6],
          ['floods', 4486.6, 4482.2, 6],
          ['umb', 4486.4, 1, '#e6cc2e'],
          ['umb', 4483.8, 1, '#e6cc2e'],
          ['tu', 4487, 1.4, '#d8402a', '#f8e04a', 'BÁNH MÌ THỊT – PATÊ – ỐP LA', 1.5],
          ['blk', 4485.6, 4482, 0.95, 1.75, 0.8, '#8a5a3a', 32, 0.1],
          ['cloth', 4485.7, 4481.9, 0.12, 1, 1.88, '#2648a8'],
          ['nhan', 4485.7, 4481.9, 0.94, 1, 1.4, '#2648a8'],
          ['thung', 4485, 1.4, '#23262a', 0.1, 0.5],
          ['thung', 4483, 1.4, '#23262a', 0.1, 0.5],
          ['blk', 4484.3, 4483.9, 1.7, 1.4, 0.3, '#d8502a', 32, 1],
        ],
      },
    ],
    [
      1,
      4481.5,
      4475.3,
      {
        o: 6.9,
        H: 3.2,
        c: '#6a6f6c',
        sk: 32,
        rf: 'low',
        fr: 'none',
        fs: [
          [4481.5, 4478, 'kho'],
          [4477.9, 4475.9, 'fold', '#a9adac'],
          [4475.8, 4475.3, 'wall', '#8f9290'],
        ],
        aw: ['flat', 3.5, 1.3, '#5f574f'],
        ex: [
          ['cloth', 4481.4, 4477.6, 1.75, 3.2, 1.1, '#75803a'],
          ['cloth', 4477.6, 4475.7, 2.1, 3.2, 1.1, '#6d7836'],
          ['blk', 4481.2, 4475.6, 4.7, -2, 0.5, '#dfe2e2', 32, 3.5],
          ['da', 4481.2, 4475.6, 3.5, 4.55, -1.92, 'gach3d', '#8f9cb0', 1.1, 0.7],
          ['wins', 4480.6, 4476.2, [4], -1.95, 0.55, 3],
          ['nhan', 4481.4, 4475.5, 4.55, 4.75, -1.85, '#f4f4f2'],
          ['bush', 4481, 0.9, 0.35],
        ],
      },
    ],
    [
      1,
      4475.2,
      4469.9,
      {
        m: 'Net Thanh Lịch',
        o: 7.4,
        H: 3.5,
        c: '#dfe3e4',
        sk: 32,
        rf: 'flat',
        fr: 'none',
        ft: 2.7,
        fs: [
          [4475.2, 4474.7, 'wall', '#8f959a'],
          [4474.6, 4472.2, 'kho'],
          [4472.1, 4470.6, 'fold', '#c9ccce'],
          [4470.5, 4469.9, 'wall', '#e6e2d6'],
        ],
        bk: [8.2, '#eef1f3', 32, 0.5, 14, 'flat'],
        ex: [
          ['wins', 4470, 4469, [], 0],
          ['suon', 4475.1, 1, 6.4, 7.1, 0.5, 14.4, 'gach3d', '#8aa0b8'],
          ['suon', 4475.1, 1, 4.6, 5.8, 5.2, 6.6, null, '#5a6a78'],
          ['nhan', 4474.9, 4473.3, 4.3, 7.7, -0.46, '#30353a'],
          ['nhan', 4474.2, 4473.4, 4.4, 6.9, -0.4, '#e9eef0'],
          ['wins', 4474.2, 4473.4, [6], -0.42, 1.3, 1],
          ['nhan', 4473.1, 4472.3, 4.9, 7.3, -0.44, '#4f7a6a'],
          ['wins', 4472.2, 4470.1, [6], -0.45, 2.1, 2],
          ['blk', 4475.2, 4469.9, 4.2, 1, 1.5, '#e9ecee', 32, 3.75],
          ['bonco', 4475.1, 4472.4, 4.2, 0.9, '#dfe6ec'],
          ['blk', 4475.2, 4469.9, 8.4, 0.9, 1.4, '#cfd8e0', 32, 8],
          ['blk', 4475.2, 4473, 9, 0.85, 0.2, '#b4c4d4', 32, 8.4],
          ['blk', 4472.9, 4469.9, 9.2, 0.85, 0.25, '#c3cfdb', 32, 8.3],
          ['tamgiac', 4472.3, 4470.3, 8.8, 1.02, '#3f9ad0'],
          ['blk', 4475, 4474.7, 8, 0.8, 0.3, '#c3cfda', 32, 4.2],
          ['sign', 4474.3, 4472, 3.5, 4.95, 'TRÀ XANH MÁT LẠNH', '#3f9a3a', '#f4f0c0', 1.2],
          ['sign', 4471.95, 4469.5, 3.5, 4.95, 'INTERNET – GAME ONLINE THANH LỊCH', '#d9e4d4', '#2f7a4a', 1.2],
          ['hien', 4475.4, 4469.6, 'arc', 3.4, 1.7, '#a9c08a'],
          ['sign', 4474.9, 4471.2, 2.15, 3, 'INTERNET – GAME ONLINE THANH LỊCH', '#e9e6de', '#c43440', 0.9],
          ['sign', 4475.3, 4474.7, 0.9, 2.6, 'RỬA XE BƠM HƠI VÁ ÉP', '#8f9ab0', '#2a3558', 1.7],
          ['tru', 4475, 1.62, 2.6, '#8b9194', 0.14],
          ['moto', 4474.6, 4469.8, 1.2],
          ['moto', 4473.8, 4471.2, 1.9],
        ],
      },
    ],
    [
      1,
      4469.8,
      4465.2,
      {
        m: 'Shop Tò Mò',
        o: 7.4,
        H: 3.6,
        c: '#efeade',
        sk: 32,
        rf: 'flat',
        fr: 'none',
        ft: 3,
        fs: [
          [4469.8, 4469.2, 'vua', '#f6f4ee'],
          [4469.1, 4466.4, 'cuon', '#cfc49a'],
          [4466.3, 4465.2, 'vua', '#f4f3ef'],
        ],
        bk: [8.4, '#f3efe4', 32, 0.4, 13, 'flat'],
        ex: [
          ['wins', 4469.2, 4465.8, [6.1], -0.36, 2.2, 3],
          ['blk', 4469.9, 4465.1, 4.6, 1.1, 1.6, '#f1ede2', 32, 4.15],
          ['da', 4469.7, 4465.3, 4.6, 5.5, 1.05, 'hoavan', '#23221f', 1.2],
          ['nhan', 4469.8, 4465.2, 5.48, 5.58, 1.06, '#6a5a2a'],
          ['blk', 4469.75, 4469.35, 8.2, 0.95, 0.4, '#f6f3ea', 32, 4.6],
          ['blk', 4467.7, 4467.35, 8.2, 0.95, 0.4, '#f6f3ea', 32, 4.6],
          ['blk', 4465.65, 4465.25, 8.2, 0.95, 0.4, '#f6f3ea', 32, 4.6],
          ['blk', 4470, 4465, 8.65, 1.35, 1.9, '#f4f0e6', 32, 8.2],
          ['blk', 4469.9, 4465.1, 8.95, 1.15, 1.6, '#e9e4d6', 32, 8.65],
          ['blk', 4469.7, 4465.3, 9.7, 0.8, 0.3, '#f3efe4', 32, 8.95],
          ['bonco', 4468.8, 4466.2, 9.6, 0.8, '#f6f3ea'],
          ['nhan', 4465.2, 4464.7, 6.3, 6.9, 1.1, '#e8782a'],
          ['hien', 4469.8, 4465.4, 'cloth', 3.75, 1.6, '#4a7fc8', '#e9eef2'],
          ['mark', 4469.7, 4465.5, 2.72, 3.3, 1.64, 'SHOP TÒ MÒ', '#e8a02a', '#c42a30'],
          ['nhan', 4465.9, 4465.6, 1.9, 2.1, 0.1, '#2a3f8a'],
          ['san', 4469.8, 4465.2, 0.1, 1.5, '#8f9aa0', 0.1],
          ['moto', 4469, 4467.8, 1.4],
        ],
      },
    ],
    [
      1,
      4465.1,
      4462,
      {
        m: 'Bida Minh Hùng',
        o: 7.1,
        H: 2.7,
        c: '#6a5648',
        rf: 'low',
        fr: 'none',
        fs: [
          [4465.1, 4463.4, 'congden', '#6a4a3a'],
          [4463.3, 4462, 'nan', '#7a6654'],
        ],
        ex: [
          ['mai', 4465.6, 4461.8, 0.7, 2.75, -3.6, 4.7, '#8a5a44', '#6a5548'],
          ['mai', 4465.6, 4463.4, 1.3, 2.5, -0.4, 3.3, '#b5907a'],
          ['sign', 4463.6, 4462.2, 2.15, 2.65, 'BIDA MINH HÙNG', '#e4ddd2', '#8f2a2a', 0.9],
          ['bush', 4464.4, 1.3, 0.9],
          ['bush', 4463.4, 1.5, 1.1],
          ['bush', 4462.5, 1.7, 0.9],
          ['pot', 4464.8, 1.6],
          ['pot', 4462, 2.1],
        ],
      },
    ],
    [
      1,
      4461.9,
      4455.6,
      {
        o: 7.1,
        H: 2.9,
        c: '#5f6468',
        rf: 'rust',
        fr: 'none',
        fs: [
          [4461.9, 4459.8, 'kho'],
          [4459.7, 4458, 'steel', '#4f7a6a'],
          [4457.9, 4455.6, 'tin', '#8f8a86'],
        ],
        fa: [3.1, 3.9, '#8f979c', 37, -0.2],
        ex: [
          ['mai', 4462.2, 4458.2, 1.7, 2.7, 0, 3.15, '#96604a'],
          ['mai', 4458.2, 4457, 1.7, 2.7, 0, 3.15, '#c3c9cb'],
          ['mai', 4457, 4455.2, 1.7, 2.7, 0, 3.15, '#8f5642'],
          ['pipe', 4462, 4455.4, 2.62, 1.62],
          ['blk', 4459.6, 4457.6, 0.85, 0.9, 0.7, '#7a7f80', 32, 0.1],
          ['thung', 4456.6, 0.9, '#4a6a86', 0.95, 0.55],
          ['moto', 4461, 4460, 0.8],
          ['tbl', 4460.8, 0.3, '#5a4a40'],
          ['mark', 4455.95, 4455.25, 1.75, 2.55, 1.66, 'RỬA XE BƠM HƠI', '#3f4e4c', '#d8605a'],
        ],
      },
    ],
    [
      1,
      4455.5,
      4450.9,
      {
        m: 'Nhà thuốc Anh Vũ',
        o: 6.7,
        H: 3,
        c: '#e6e8e6',
        sk: 32,
        rf: 'flat',
        fr: 'none',
        ft: 2.65,
        fs: [
          [4455.5, 4454.8, 'monan', '#a9cfe6'],
          [4454.7, 4452.3, 'kinh'],
          [4452.2, 4451.5, 'wall', '#eef2ee'],
          [4451.4, 4450.9, 'wall', '#6a6f6e'],
        ],
        ex: [
          ['wins', 4470, 4469, [], 0],
          ['bang', 4454.7, 3.1, 4.95, 2, 'NHÀ THUỐC ANH VŨ', '#eef3f1', '#2f8a4a', 0.1, '#8b9194'],
          ['sign', 4454.6, 4452.9, 3.05, 4.95, 'TƯ VẤN SỨC KHỎE', '#cfe2ea', '#2f6fa8', 0.95],
          ['sign', 4452.85, 4449.6, 3.05, 4.95, ' ', '#eef3f1', '#eef3f1', 0.95],
          ['mark', 4452.8, 4449.7, 3.55, 4.85, 1, 'NHÀ THUỐC ANH VŨ', '#eef3f1', '#2f8a4a'],
          ['mark', 4452.8, 4449.7, 3.15, 3.5, 1, 'CHUYÊN BÁN LẺ THUỐC THÀNH PHẨM', '#eef3f1', '#3a7a52'],
          ['floods', 4454, 4451, 4.95],
          ['hien', 4455.4, 4449.2, 'arc', 2.98, 1.6, '#c3cfae'],
          ['mark', 4452.1, 4451.6, 0.5, 2.5, 0.12, 'NHÀ THUỐC ANH VŨ', '#eef3f1', '#2f8a4a'],
          ['da', 4454.5, 4452.6, 0.15, 1.15, 0.4, 'monan', '#f0e4dc', 1],
          ['moto', 4455, 4453.4, 1.3],
          ['blk', 4451, 4450.3, 0.75, 1.4, 0.5, '#c3c9ca', 32, 0.65],
          [
            'prof',
            -1.6,
            16,
            '#f1f3f2',
            32,
            '#b9bdbc',
            [
              [4456, 7.2],
              [4451, 7.2],
            ],
          ],
          ['suon', 4456.05, 1, 6, 6.6, 1.7, 17.4, null, '#9fb4c8'],
          ['suon', 4456.06, 1, 4.2, 5.4, 5.6, 6.8, null, '#6a7478'],
          ['da', 4456, 4453, 5.9, 7.2, -1.5, 'tan', '#ecd9c0', 1.2, 0.6],
          ['da', 4456, 4455.4, 3.1, 5.9, -1.5, 'gach3d', '#b9b6b0', 0.8, 0.7],
          ['da', 4453.5, 4453, 3.1, 5.9, -1.5, 'gach3d', '#b9b6b0', 0.8, 0.7],
          ['wins', 4455.3, 4453.6, [5.1], -1.55, 1.4, 1],
          ['nhan', 4452.9, 4451.2, 4, 6, -1.5, '#3f9a94'],
          ['blk', 4453, 4450.6, 8.2, -0.3, 0.3, '#d2c2ac', 32, 6.5],
          ['da', 4453, 4450.6, 6.5, 8.2, -0.2, 'gach3d', '#dac8ae', 0.7, 0.5],
          ['nhan', 4452.4, 4452, 7.2, 7.8, -0.18, '#4a5a66'],
          ['nhan', 4451.6, 4451.2, 7.2, 7.8, -0.18, '#4a5a66'],
          ['song2', 4456, 4453, 7.3, 8.2, -1.5, '#3f464a'],
          ['suonlan', 4456, 7.3, 8.2, 1.6, 8, '#3f464a'],
        ],
      },
    ],
    [
      1,
      4450.8,
      4441.6,
      {
        o: 7.4,
        H: 0.1,
        open: true,
        fr: 'none',
        ex: [
          ['san', 4450.8, 4441.6, -14, 3.9, '#a4906a', 0.055],
          ['co2', 4450.4, 4442, -13, -0.4, 46],
          ['bon', 4445.4, 0.2, 0.72],
          ['cay', 4449.4, -0.3, 1.5],
          ['cay', 4447.8, -0.9, 1.7],
          ['cay', 4445.4, 0.2, 1.2],
          ['rac', 4448.6, 4446.2, -2.6, -0.6, '#d8502a'],
          ['rac', 4447.4, 4445.8, -0.9, 0.1, '#2f5f8a'],
          ['rac', 4446, 4444.6, -2, -0.8, '#c8482a'],
          ['dongbat', 4444.2, 1.5, 2.6, 1.5, '#a9d4c4'],
          ['bao', 4442.8, 1.7, '#2f7fc8'],
          ['bao', 4442.4, 2, '#e9ecee'],
          ['bao', 4448.2, 1.4, '#e6e9ea'],
          ['bao', 4445.6, 1.9, '#d8dde0'],
          ['b40', 4443.6, 4442.2, 0.1, 2.2, 0.6, '#8f9896'],
          ['tru', 4448.4, 0.8, 1.5, '#6a5238', 0.14],
          ['tru', 4443.9, 0.7, 2.2, '#5f4a36', 0.1],
        ],
      },
    ],
    [
      1,
      4441.5,
      4435.9,
      {
        o: 9.2,
        H: 4.1,
        c: '#e8dcc2',
        sk: 32,
        rf: 'flat',
        fr: 'none',
        ft: 3.2,
        fs: [
          [4441.5, 4441, 'wall', '#e8dcc2'],
          [4440.9, 4437.2, 'kho'],
          [4437.1, 4435.9, 'wall', '#d9d2c0'],
        ],
        ex: [
          [
            'prof',
            -0.1,
            17,
            '#a9b0b2',
            37,
            '#a3bfae',
            [
              [4441.6, 8.3],
              [4438.7, 9.1],
              [4435.9, 8.3],
            ],
          ],
          [
            'prof',
            -0.05,
            17,
            '#e8dcc2',
            32,
            '#cfc6b0',
            [
              [4441.65, 4.3],
              [4435.9, 4.3],
            ],
          ],
          ['suon', 4441.75, 1, 1.4, 3, 4, 5, null, '#59656c'],
          ['suon', 4441.75, 1, 1.4, 2.6, 13, 13.8, null, '#59656c'],
          ['nhan', 4441.5, 4435.95, 4.3, 7.7, -0.04, '#b9c3d2'],
          ['da', 4440.9, 4439.4, 4.5, 7, 0.02, 'fold', '#d8c48a', 1.3],
          ['nhan', 4439.4, 4438.6, 4.5, 7, 0.02, '#2a2622'],
          ['da', 4438.6, 4437.1, 4.5, 7, 0.02, 'fold', '#d8c48a', 1.3],
          ['hien', 4441.8, 4435.8, 'arc2', 7.9, 1.3, '#cfd5d6'],
          ['blk', 4441.6, 4435.9, 4.4, 1.3, 1.4, '#e4dcc8', 32, 4],
          ['nhan', 4440.6, 4437, 4.4, 5.1, 1.34, '#e9e2d0'],
          ['song2', 4441.6, 4435.9, 4.6, 5.45, 1.3, '#5f686c'],
          ['hien', 4441.4, 4435.8, 'flat', 4, 1.4, '#c3c9ca'],
          ['song', 4441.6, 4436.6, 2.3, 1.75, '#a9b0b4'],
          ['song', 4437.9, 4436.7, 2.45, 1.9, '#c3cace', 0.15],
          ['san', 4441.5, 4427.4, 0.1, 4.9, '#a8a196', 0.07],
          ['moto', 4439, 4438.2, 0.8],
        ],
      },
    ],
    [
      1,
      4435.8,
      4427.7,
      {
        o: 9.2,
        H: 4,
        c: '#e6e0d2',
        sk: 32,
        rf: 'flat',
        fr: 'none',
        ft: 3,
        fs: [
          [4435.8, 4431.6, 'kho'],
          [4431.5, 4427.7, 'fold', '#b9b6aa'],
        ],
        bk: [7.9, '#e4dfd2', 32, 0.5, 13, 'gable'],
        aw: ['arc', 3.9, 1.6, '#d9dee0'],
        ex: [
          ['blk', 4435.8, 4427.8, 4.35, 1, 1.5, '#dcd6c8', 32, 4.05],
          ['nhan', 4434.6, 4433.4, 4.5, 6.8, -0.44, '#7a5236'],
          ['nhan', 4430.4, 4429.4, 4.5, 6.8, -0.44, '#7a5236'],
          ['wins', 4433.2, 4430.6, [5.8], -0.46, 1.5, 1],
          ['da', 4435.6, 4428, 4.35, 5.3, 0.95, 'net', '#cfe4e2', 1.6],
          ['nhan', 4435.7, 4427.9, 5.28, 5.38, 0.96, '#dfe4e4'],
          ['blk', 4435.9, 4427.6, 8.1, 1.1, 1.7, '#e6e0d2', 32, 7.75],
          ['song', 4435.6, 4432.4, 2.3, 1.75, '#a9b0b4'],
          ['song', 4431, 4428, 2.3, 1.75, '#a9b0b4'],
          ['bench', 4434.4, 1.4, '#a8504a'],
          ['blk', 4431.6, 4429.8, 1.5, 2.9, 0.8, '#9a3f4a', 32, 0.1],
          ['tru', 4427.9, 3, 5.4, '#4a4640', 0.18],
        ],
      },
    ],
    [
      1,
      4427.6,
      4424.1,
      {
        o: 8.4,
        H: 4,
        c: '#9da2a3',
        sk: 33,
        rf: 'flat',
        fr: 'none',
        fs: [[4427.6, 4424.1, 'kho']],
        bk: [9.4, '#a9adae', 33, 0.3, 10, 'flat'],
        ex: [
          ['wins', 4427, 4424.6, [5.8, 8.2], -0.26, 1.4, 1],
          [
            'prof',
            -1.2,
            5,
            '#8f9698',
            33,
            '#8b9092',
            [
              [4427.5, 14],
              [4424.9, 14],
            ],
          ],
          ['nhan', 4427.2, 4425.2, 12.9, 13.3, -1.14, '#5a6062'],
          ['nhan', 4427.2, 4425.2, 11.2, 11.6, -1.14, '#5a6062'],
          ['balc', 4427.5, 4424.2, 4.2, 0.9, '#b9bfc0'],
          ['blk', 4427.6, 4424.1, 9.7, 0.8, 1.2, '#a3a8a9', 32, 9.3],
          ['balc', 4427.5, 4424.2, 7, 0.9, '#b9bfc0'],
        ],
      },
    ],
    // --- bên phía đồng (phải khi đi về cầu): đo lại từ 20 tấm Street View cách nhau 10 m ---
    [
      -1,
      4724,
      4712,
      {
        m: 'Cà phê gốc cây',
        H: 3,
        c: '#5a4a40',
        rf: 'low',
        fr: 'dark',
        o: 10.5,
        ex: [
          ['tree', 4714.5, 1.2, 5.2],
          ['tree', 4720.5, 0.6, 4.2],
          ['bush', 4713, 0.4, 1.2],
          ['planter', 4713, 1.6],
          ['moto', 4718, 4713, 3.2],
          ['tbl', 4717, 0.6, '#c43c2f'],
          ['tbl', 4714.6, 0.4, '#c43c2f'],
        ],
      },
    ],
    [
      -1,
      4711.9,
      4708,
      {
        H: 3.6,
        c: '#4a5054',
        rf: 'low',
        fr: 'gate',
        sg: [[4711.7, 4709.2, 3, 4.1, 'NHẬN ĐẶT TIỆC', '#a8482f', '#e8dcc0']],
        ex: [['bush', 4711.4, 1.2, 0.8]],
      },
    ],
    [
      -1,
      4707.9,
      4703.6,
      {
        m: 'Sửa máy lưu động',
        o: 7.1,
        H: 3,
        c: '#4a5054',
        rf: 'low',
        fr: 'none',
        fs: [[4707.9, 4703.6, 'kho']],
        fa: [2.95, 3.9, '#4f565a', 37, 0.2],
        sg: [[4707.4, 4704, 3.05, 3.75, 'TÙNG SỬA MÁY LƯU ĐỘNG', '#d6dad4', '#4a5a5a', 0.28]],
        ex: [
          ['umb', 4707, 1.7, '#dfe6d8'],
          ['cart', 4705.6, 1.6, '#c9cfc8', '#3f8f5a'],
          ['goods', 4707, 4704, 1],
        ],
      },
    ],
    [
      -1,
      4703.5,
      4690.9,
      {
        m: 'Cà phê Minh Phúc',
        o: 6.9,
        H: 3.3,
        c: '#4a4f52',
        rf: 'low',
        fr: 'none',
        fs: [
          [4703.5, 4701.6, 'kho'],
          [4701.5, 4699.9, 'vaixanh'],
          [4699.8, 4697.9, 'quan'],
          [4697.8, 4696.4, 'tin', '#5f676b'],
          [4696.3, 4692.4, 'quan'],
          [4692.3, 4690.9, 'nan', '#8f8a80'],
        ],
        aw: ['arc', 3.95, 1.4, '#dfe4e7'],
        ex: [
          ['sign', 4702.8, 4700.6, 4.15, 5.7, 'TRÀ XANH MÁT LẠNH', '#1f6a3f', '#dff0a8', 0.5],
          ['sign', 4700.5, 4698, 4.15, 5.7, 'CÀ PHÊ MINH PHÚC', '#e4e7e9', '#c8362c', 0.5],
          ['sign', 4697.9, 4696.2, 4.15, 5.7, 'NƯỚC MÁT', '#3f8fc0', '#f4e03a', 0.5],
          ['pipe', 4703.4, 4690.6, 3.62, 1.4],
          ['cloth', 4703.4, 4691.4, 2.45, 3.4, 1.5, '#eceeef'],
          ['bohoa', 4701.4, 4696.4, 1.1, 2.3],
          ['bohoa', 4696, 4692.6, 0.9, 2.2],
          ['chair', 4699.4, 1, '#a8322c'],
          ['tbl', 4695, 0.4, '#a8322c'],
          ['xop', 4697, 0.9, '#e2e6e6', 3],
          ['person', 4697.6, 1.6],
        ],
      },
    ],
    [
      -1,
      4686.2,
      4680.4,
      {
        o: 7,
        H: 3.3,
        c: '#c4beb0',
        sk: 32,
        rf: 'low',
        fr: 'none',
        fs: [
          [4686.2, 4685, 'vua', '#e6e0d0'],
          [4684.9, 4684.4, 'wall', '#dcdbd4'],
          [4684.3, 4682.4, 'kho'],
          [4682.3, 4681.7, 'wall', '#dcdbd4'],
          [4681.6, 4680.4, 'kho'],
        ],
        aw: ['cloth', 3.05, 1.5, '#e8deb2', '#d9d4a4'],
        fa: [3.15, 3.5, '#8b9394', 37, 0.4],
        ex: [
          ['cloth', 4686.1, 4685.4, 0.1, 0.6, 1, '#3f78b0'],
          ['chair', 4681.4, 1.2, '#c8302a'],
          ['chair', 4682.8, 0.8, '#a8322c'],
        ],
      },
    ],
    [
      -1,
      4680.3,
      4673,
      {
        o: 7,
        H: 3.3,
        c: '#c4beb0',
        sk: 32,
        rf: 'low',
        fr: 'none',
        fs: [
          [4680.3, 4678.1, 'fold', '#dcd8cc'],
          [4678, 4676.3, 'vua', '#e9e4d6'],
          [4676.2, 4674.6, 'fold', '#cbbfae'],
          [4674.5, 4673.8, 'phukien', '#e6ddc8'],
          [4673.7, 4673, 'kho'],
        ],
        aw: ['cloth', 3.05, 1.5, '#e8deb2', '#d9d4a4'],
        fa: [3.15, 3.5, '#8b9394', 37, 0.4],
        ex: [
          ['bench', 4678.5, 1.3, '#b98a4a'],
          ['bench', 4675.3, 1.3, '#a8705a'],
          ['pot', 4677.1, 1.4],
          ['pot', 4676.6, 1.3],
          ['bush', 4674.3, 1, 0.45],
          ['da', 4674.2, 4672.4, 0.12, 1.7, 1.7, 'vaixanh', '#a87a78', 1.8],
          ['hien', 4674.4, 4672.2, 'cloth', 2.75, 1.7, '#bfe4d0', '#bfe4d0'],
        ],
      },
    ],
    [
      -1,
      4672.8,
      4666.3,
      {
        m: 'Điện Máy Xanh',
        o: 8.7,
        H: 3.5,
        dep: 13,
        c: '#2f6fc4',
        sk: 39,
        rf: 'flat',
        fr: 'none',
        ft: 3.3,
        fs: [[4672.8, 4666.3, 'kinh']],
        fa: [3.45, 8, '#2f62c0', 39, 0.3],
        ex: [
          ['da', 4672.8, 4666.3, 5.8, 8, 0.33, 'gach3d', '#2f62d0', 1.5, 1.1],
          ['da', 4672.8, 4666.3, 4.35, 5.8, 0.34, 'gach3d', '#dcb23a', 1.5, 0.75],
          ['mark', 4672.4, 4668.4, 6.1, 7.7, 0.4, 'ĐIỆN MÁY XANH', '#2a5cc4', '#f29a3a'],
          ['disc', 4667.4, 6.9, 0.8, '#f0953a'],
          ['mark', 4672.6, 4666.5, 3.5, 4.3, 0.4, 'GIẢM GIÁ – TRẢ GÓP 0%', '#e6ecf2', '#2f62c0'],
          ['mark', 4672.3, 4666.8, 4.7, 5.4, 0.4, 'TIVI – TỦ LẠNH – MÁY GIẶT', '#d8ae36', '#7a3a1f'],
          ['cols', 4672.5, 4666.6, 2, '#e8862e'],
          ['cols', 4669.6, 4669.6, 2, '#e8862e'],
          ['sign', 4671.8, 4670.8, 0.9, 1.9, 'KHUYẾN MÃI', '#f0d82f', '#c8302a', 0.25],
          ['bang', 4672.6, 8, 9.9, 3, 'THẾ GIỚI DI ĐỘNG', '#33302f', '#f0a83a', 1.3],
          ['floods', 4672.4, 4666.8, 8],
          ['san', 4672.8, 4666.3, 0.1, 3.8, '#ecd49a'],
          ['moto', 4671.6, 4669.8, 2.4],
          ['moto', 4668.8, 4666.8, 1.8],
        ],
      },
    ],
    [
      -1,
      4666.2,
      4658.9,
      {
        m: 'Tạp hóa',
        o: 7,
        H: 3,
        c: '#cbc6ba',
        sk: 32,
        rf: 'low',
        fr: 'none',
        fs: [
          [4666.2, 4662.9, 'vua', '#e6e2d8'],
          [4662.8, 4660.2, 'snack'],
          [4660.1, 4658.9, 'fold', '#a9b8b2'],
        ],
        bk: [3.7, '#a08a7c', 37, 4, 14, 'tile', 2],
        ex: [
          ['hien', 4666.2, 4662.8, 'flat', 3.1, 1.1, '#8f9a92'],
          ['hien', 4662.8, 4657.4, 'arc', 2.95, 1.6, '#c9cfcf'],
          ['board', 4665.7, 0.3, 1.1, 1.9, '#f0cf3a', '#3a3a3a', 'NẠP THẺ – TRẢ GÓP'],
          ['board', 4664.2, 0.35, 1.5, 1.9, '#2f9a4a', '#ffffff', 'NẠP TIỀN RÚT TIỀN NHANH'],
          ['bench', 4662.2, 1.6, '#a8504a'],
          ['bush', 4659.2, 1, 0.5],
        ],
      },
    ],
    [
      -1,
      4658.8,
      4647.4,
      {
        m: 'Giữ xe',
        o: 7,
        H: 2.9,
        c: '#8a7a6a',
        rf: 'rust',
        fr: 'none',
        fs: [
          [4658.8, 4655.6, 'nan', '#8f8574'],
          [4655.5, 4647.4, 'xe'],
        ],
        aw: ['flat', 3.05, 1.1, '#b9b4aa'],
        ex: [
          ['picket', 4658.7, 4655.9, 1, '#eceae4'],
          ['picket', 4655.2, 4647.8, 1.25, '#eceae4'],
          ['bush', 4658.4, 1.5, 0.55],
          ['pot', 4657.4, 1.7],
          ['bush', 4656.8, 1.7, 0.75],
          ['bush', 4655.8, 1.6, 0.6],
          ['bush', 4654.2, 1.8, 0.7],
          ['bush', 4652.8, 1.8, 0.6],
          ['pot', 4651.4, 1.8],
          ['bush', 4650, 1.8, 0.6],
          ['sign', 4652.8, 4651.6, 1.65, 2.05, 'GIỮ XE', '#f1ede6', '#c43c2f', 1.3],
        ],
      },
    ],
    [
      -1,
      4647.3,
      4642.6,
      {
        m: 'Shop thể thao Mỹ',
        o: 6.8,
        H: 3.15,
        c: '#a9a79c',
        rf: 'low',
        fr: 'none',
        ft: 2.65,
        fs: [
          [4646.9, 4646.2, 'ca'],
          [4646.1, 4643.6, 'fold', '#c9c5b8'],
          [4643.5, 4642.7, 'ca'],
        ],
        sg: [
          [4647, 4644.9, 2.68, 3.15, 'SHOP THỂ THAO MỸ', '#2a3f8a', '#ecd43a', 0.16],
          [4644.8, 4642.7, 2.68, 3.15, 'PHỤ KIỆN THỂ THAO', '#e6dfc4', '#2a3f8a', 0.16],
        ],
        fa: [3.7, 5, '#dbe1e4', 37, 0.3],
        aw: ['arc', 3.55, 1.4, '#b9d0da'],
        ex: [
          ['mark', 4643.5, 4642.7, 1.95, 2.6, 0.14, 'BÁN CÁ CẢNH', '#c8302a', '#f4e03a'],
          ['bush', 4646.8, 1.5, 0.8],
          ['pot', 4646.8, 1.5],
          ['picket', 4647.6, 4647, 1.2, '#eceae4'],
        ],
      },
    ],
    [
      -1,
      4642.5,
      4631,
      {
        m: 'Cà phê lưới xanh',
        o: 6.8,
        H: 3.2,
        c: '#5d625f',
        rf: 'low',
        fr: 'none',
        fs: [[4642.5, 4631, 'xe']],
        fa: [3.65, 4.8, '#dfe4e7', 37, 0.1, 4642.5, 4631.2],
        ex: [
          ['hien', 4642.5, 4640, 'arc', 3.55, 1.4, '#b9d0da'],
          ['netg', 4640, 4627.6, 3.35],
          ['moto', 4641.6, 4633, 0.5],
          ['phu', 4635.4, 1.3, 'net'],
          ['aboard', 4632.9, 1.2, '#e6e4de', '#3f5fa0', 'WIFI'],
          ['cols', 4632.4, 4631.2, 2, '#6f6a60'],
        ],
      },
    ],
    [
      -1,
      4630.9,
      4626.5,
      {
        o: 6.8,
        H: 3,
        c: '#5d625f',
        rf: 'low',
        fr: 'none',
        fs: [[4630.9, 4626.5, 'kho', '#8a857c']],
        ex: [
          ['b40', 4630.8, 4629.2, 0.15, 2.2, 0.7, '#a39f92'],
          ['b40', 4629.1, 4626.7, 0.15, 2.2, 0.3, '#a39f92'],
          ['nhan', 4628.4, 4627.6, 0.6, 1.5, 0.4, '#8f8a78'],
        ],
      },
    ],
    [
      -1,
      4626.4,
      4616.7,
      {
        o: 6.8,
        H: 2.95,
        c: '#6f6a60',
        rf: 'low',
        fr: 'none',
        fs: [
          [4626.4, 4622.9, 'luoi', '#5f5f5a'],
          [4622.8, 4621.9, 'wall', '#d3c9ae'],
          [4621.8, 4620, 'nan', '#b5a67c'],
          [4619.9, 4619.2, 'wall', '#cdbf9c'],
          [4619.1, 4616.8, 'nan', '#c9b478'],
        ],
        aw: ['flat', 3.1, 0.9, '#8f979a'],
        ex: [
          ['da', 4619.1, 4616.8, 1.75, 2.85, 0.3, 'vaixanh', '#7f9ad0', 1.2],
          ['cloth', 4624.6, 4624, 1, 1.7, 0.4, '#3f78b8'],
          ['sign', 4623.7, 4623.1, 1.5, 1.95, 'GIỮ XE', '#e6e2d6', '#b5322c', 0.4],
          ['thung', 4622.4, 1.5, '#2f5fc0', 0.9, 0.75],
          ['moto', 4621.8, 4621, 0.9],
          ['gheda', 4618, 1.2],
          ['chair', 4616.9, 1.6, '#3f3f9a'],
          ['tower', 4630, 4618.6, 13.4, 13.6, 12],
          ['thung', 4623.2, 0.7, '#7a5a3a', 1.3, 0.4],
        ],
      },
    ],
    [
      -1,
      4616.6,
      4609.3,
      {
        m: 'Điện thoại Minh Thích',
        o: 7,
        H: 3.2,
        c: '#a89a6a',
        rf: 'low',
        fr: 'none',
        fs: [
          [4616.6, 4613, 'nan', '#c9b27a'],
          [4612.9, 4609.9, 'fold', '#e0c252'],
          [4609.8, 4609.3, 'apphich', '#e6c83a'],
        ],
        sg: [[4614.9, 4609.9, 2.66, 3.12, 'ĐIỆN THOẠI MINH THÍCH', '#e2bc3c', '#b5322c', 0.25]],
        ex: [
          ['hien', 4616.4, 4613.2, 'flat', 2.45, 1.7, '#8fb8a2'],
          ['sign', 4616.7, 4615.6, 2.15, 3.65, 'BÒ LỤI MIỀN TÂY', '#eae6d6', '#c8302a', 1.9],
          ['tu', 4616.1, 2, '#eceae2', '#c43a2a', 'BÒ LỤI – BÚN'],
          ['da', 4615.4, 4613.8, 0.1, 1.05, 1.7, 'vaido', '#ffffff', 1.6],
          ['nhan', 4615.4, 4613.8, 1.02, 1.08, 1.7, '#8f1f1b'],
          ['mark', 4616.4, 4615.2, 1.95, 2.35, 1.74, 'BÚN', '#8fb8a2', '#c8302a'],
          ['netg', 4612.8, 4603.4, 3.7],
          ['moto', 4611.4, 4610.6, 0.9],
        ],
      },
    ],
    [
      -1,
      4609.2,
      4603,
      {
        m: 'Cà phê Năm Thắng',
        o: 6.9,
        H: 2.95,
        c: '#77706a',
        rf: 'low',
        fr: 'none',
        fs: [[4609.2, 4603, 'quan', '#b9b4ac']],
        fa: [3.45, 4.6, '#8d9aa0', 37, 0.1],
        ex: [
          ['aboard', 4608.9, 2, '#23262a', '#e2c93a', 'DÁN CƯỜNG LỰC GIÁ RẺ'],
          ['tbl', 4607.8, 0.8, '#c43c2f'],
          ['tbl', 4604.6, 0.6, '#8f5a3a'],
          ['hien', 4606.8, 4604.2, 'cloth', 2.75, 1.5, '#c9bda4', '#c9bda4'],
          ['aboard', 4606.2, 2, '#e0b62c', '#2a241c', 'CÀ PHÊ NĂM THẮNG'],
          ['da', 4605.6, 4604.8, 0.15, 1.5, 1.9, 'menu', '#ecd24a'],
          ['chair', 4603.8, 1, '#a8322c'],
        ],
      },
    ],
    [
      -1,
      4602.9,
      4594.2,
      {
        o: 6.8,
        H: 3.3,
        c: '#6f7579',
        rf: 'low',
        fr: 'none',
        fs: [
          [4602.9, 4600.4, 'cong', '#6a6f70'],
          [4600.3, 4596.4, 'nan', '#8f9088'],
          [4596.3, 4594.3, 'cong', '#5a6062'],
        ],
        fa: [3.45, 4.7, '#8d9aa0', 37, 0.1],
        ex: [
          ['cloth', 4602.3, 4601.8, 0.4, 3.4, 1.4, '#8fd8c2', '#5fb89c'],
          ['cloth', 4600.8, 4600.4, 1.6, 3.4, 1.3, '#8fd8c2', '#5fb89c'],
          ['cloth', 4599.2, 4598.6, 2.2, 3.4, 1.2, '#c9d8d0'],
          ['cloth', 4597.8, 4597, 0.9, 3.2, 0.8, '#7a4a48'],
          ['pipe', 4602.9, 4594.4, 3.4, 1.3],
        ],
      },
    ],
    [
      -1,
      4594.1,
      4588.5,
      {
        m: 'Phụ kiện điện thoại',
        o: 6.9,
        H: 3.2,
        c: '#7a4a40',
        rf: 'low',
        fr: 'none',
        fs: [
          [4594.1, 4593.5, 'nan', '#8f3f34'],
          [4593.4, 4590.4, 'phukien', '#a39a90'],
          [4590.3, 4589.8, 'void', '#23262a'],
          [4589.7, 4588.5, 'kho'],
        ],
        ex: [
          ['sign', 4594.4, 4589.4, 3.55, 5.6, ' ', '#e2b82e', '#e2b82e', 0.85],
          ['mark', 4594.2, 4589.6, 4.6, 5.45, 0.92, 'PHỤ KIỆN CHÍNH HÃNG', '#33424f', '#eef1f2'],
          ['mark', 4591.8, 4589.6, 3.7, 4.55, 0.92, 'BẢO HÀNH 1 ĐỔI 1', '#e9ecee', '#c8302a'],
          ['mark', 4594.2, 4591.9, 3.7, 4.55, 0.92, 'ỐP LƯNG – BAO DA', '#33424f', '#ecc83a'],
          ['mark', 4593.4, 4588.3, 2.4, 3.2, 1.3, 'TAI NGHE – CÁP SẠC – MUA 1 TẶNG 1', '#ead23a', '#b5322c'],
          ['mark', 4594.4, 4593.5, 2.35, 3.1, 1.3, 'DÁN PPF', '#8f1f1b', '#f0c93a'],
          ['mark', 4590.3, 4589.8, 0.4, 2.3, 0.12, 'TAI NGHE CÁP SẠC', '#23262a', '#ecd43a'],
          ['co', 4594.1, 4588.4, 0.1, 2.4],
          ['chair', 4592.8, 0.7, '#2f55c8'],
          ['chair', 4592, 0.6, '#2f55c8'],
          ['chair', 4591.6, 0.9, '#2f55c8'],
          ['board', 4589.4, 2, 1.9, 1.3, '#1d2022', '#e9edf0', 'DÁN ĐIỆN THOẠI ỐP LƯNG BAO DA'],
          ['pot', 4588.7, 1.2],
        ],
      },
    ],
    [
      -1,
      4588.4,
      4584.4,
      {
        m: 'Quán nước',
        o: 6.9,
        H: 3.1,
        c: '#c9b48a',
        sk: 32,
        rf: 'low',
        fr: 'none',
        fs: [[4588.4, 4584.5, 'quan']],
        aw: ['cloth', 3.05, 1.5, '#dccfa4', '#dccfa4'],
        ex: [
          ['sign', 4588.2, 4585, 3.55, 4.8, 'GIẢI KHÁT', '#dfd62f', '#2f7a3a', 0.8],
          ['pot', 4585.6, 1.6],
          ['pot', 4584.9, 1.8],
          ['pot', 4584.3, 1.8],
          ['bush', 4584.6, 1.6, 0.5],
          ['redcols', 4584.8, 4584.8, 2],
        ],
      },
    ],
    [
      -1,
      4584.3,
      4573.6,
      {
        o: 6.8,
        H: 3.8,
        c: '#5f7a66',
        sk: 32,
        rf: 'low',
        fr: 'none',
        ft: 2.9,
        fs: [
          [4584.3, 4583.2, 'vua', '#c9b99a'],
          [4583.1, 4580.9, 'nan', '#6a5a50'],
          [4580.8, 4580.1, 'vua', '#c9b088'],
          [4580, 4577, 'nan', '#4f6e5c'],
          [4576.9, 4573.6, 'vua', '#7fa088'],
        ],
        aw: ['arc', 4.05, 1.3, '#a9c4b0'],
        ex: [
          ['cloth', 4583.6, 4583, 2.6, 3.5, 1.2, '#c8382a'],
          ['cloth', 4581.2, 4580.7, 2, 2.9, 0.4, '#c8382a'],
          ['pot', 4583.4, 1.4],
          ['bush', 4582.4, 1.2, 0.4],
          ['tu', 4578.4, 1.7, '#e6e8e6', '#8a8f90', ' ', 1.3],
          ['aboard', 4577, 1.6, '#23262a', '#e6e2d6', 'CAFE'],
          ['blk', 4574.6, 4574.2, 1.4, 0.15, 0.1, '#4a4a48', 32, 1.1],
        ],
      },
    ],
    [
      -1,
      4573.5,
      4567.3,
      {
        m: 'Hoài Barber',
        o: 6.8,
        H: 3,
        c: '#7a746c',
        rf: 'low',
        fr: 'none',
        fs: [
          [4573.5, 4572, 'nan', '#6f7a74'],
          [4571.9, 4567.4, 'kho', '#e0d8c8'],
        ],
        aw: ['arc', 3.1, 1.4, '#aab4ae'],
        ex: [
          ['sign', 4572.4, 4567.4, 3.25, 4.6, 'HOÀI BARBER', '#2a2622', '#e6b23a', 0.9],
          ['mai', 4573.5, 4567.3, -1.5, 3.3, -5, 4.3, '#a4583f', '#8a7a6a'],
          ['aboard', 4573, 1.9, '#1d1f21', '#d8c27a', 'CẮT TÓC NAM – BARBER'],
          ['bpole', 4570.6, 1.75, 1],
          ['moto', 4571.8, 4567.6, 1.2],
          ['da', 4571.6, 4570.8, 0.4, 1.9, 0.2, 'menu', '#8a8f90'],
        ],
      },
    ],
    [
      -1,
      4567.2,
      4563.5,
      {
        m: 'Cua biển',
        o: 6.8,
        H: 3.05,
        c: '#8a4a38',
        sk: 36,
        rf: 'low',
        fr: 'none',
        fs: [
          [4567.2, 4565.3, 'kho'],
          [4565.2, 4563.5, 'gach'],
        ],
        ex: [
          ['mai', 4568.4, 4563.6, -1, 3.4, -5.4, 5.7, '#a85540', '#d8d2c4'],
          ['hien', 4567.2, 4562.4, 'flat', 3.15, 1.1, '#5f564e'],
          ['sign', 4567.3, 4566.2, 0.4, 1.4, 'CUA BIỂN CÀ MAU', '#c83030', '#ffffff', 1.3],
          ['xop', 4565.8, 1.7],
          ['xop', 4565, 1.5, '#e9e6dc', 2],
          ['du', 4566, 1.1, '#4a2a5a'],
          ['moto', 4567, 4566.2, 1.6],
          ['thung', 4564.4, 0.9, '#e6e6e2', 0.5, 0.5],
        ],
      },
    ],
    [
      -1,
      4563.4,
      4559.7,
      {
        o: 6.8,
        H: 3,
        c: '#a3aaa6',
        rf: 'low',
        fr: 'none',
        fs: [
          [4563.4, 4562.3, 'nan', '#a9a698'],
          [4562.2, 4561, 'quan'],
          [4560.9, 4559.7, 'kho'],
        ],
        fa: [3.1, 3.8, '#dfe5e8', 37, 0.1],
        aw: ['cloth', 2.9, 1.6, '#d5ead8', '#d5ead8'],
        ex: [
          ['nhan', 4563.4, 4559.7, 1.98, 2.1, 1.64, '#3f9a5a'],
          ['nhan', 4563.4, 4559.7, 2.22, 2.34, 1.64, '#3f9a5a'],
          ['moto', 4563, 4560.4, 1],
        ],
      },
    ],
    [
      -1,
      4559.6,
      4555.9,
      {
        m: 'Tóc Hoàng Phố',
        o: 6.8,
        H: 3,
        c: '#9ab89a',
        sk: 32,
        rf: 'low',
        fr: 'none',
        fs: [
          [4559.6, 4556.9, 'kho', '#f0c8b8'],
          [4556.8, 4555.9, 'vua', '#b9dcc4'],
        ],
        aw: ['cloth', 2.75, 1.6, '#93a4a8', '#93a4a8'],
        ex: [
          ['sign', 4560.6, 4556.2, 3.05, 4, 'TIỆM TÓC HOÀNG PHỐ', '#2a7a78', '#f0dc3a', 0.9],
          ['mark', 4559.4, 4556, 1.88, 2.22, 1.66, 'HOÀNG PHỐ BARBER', '#8ba4a8', '#eef2ee'],
          ['board', 4560.2, 1.7, 1.5, 1.3, '#23281f', '#e0c23a', 'TIỆM TÓC HOÀNG PHỐ'],
          ['moto', 4558.6, 4556.6, 1.2],
        ],
      },
    ],
    [
      -1,
      4555.8,
      4548.4,
      {
        m: 'Rửa xe',
        o: 6.9,
        H: 3.4,
        c: '#dcc98a',
        sk: 32,
        rf: 'low',
        fr: 'none',
        ft: 2.75,
        fs: [
          [4555.8, 4555.2, 'wall', '#e6d38c'],
          [4555.1, 4551.8, 'xe', '#d8cfc0'],
          [4551.7, 4551.1, 'wall', '#e6d38c'],
          [4551, 4548.4, 'void', '#6a6a64'],
        ],
        fa: [3.55, 4.4, '#e3e8ea', 37, -0.3],
        aw: ['flat', 3.4, 1.1, '#b5bcbe'],
        ex: [
          ['mo', 4555.2, 4551.6, 2.8, 3.3, 0.1, '#cfc4a0'],
          ['sign', 4555.5, 4554.4, 2.4, 3.1, 'RỬA XE – THAY NHỚT', '#dbe6ee', '#2f5fb0', 0.7],
          ['sign', 4550.8, 4549.6, 2, 3, 'RỬA XE', '#dcd6c4', '#b5322c', 0.9],
          ['picket', 4551, 4548.4, 0.5, '#e6e6e0'],
          ['bench', 4554, 0.5, '#7a5040'],
          ['bench', 4552.6, 0.5, '#7a5040'],
        ],
      },
    ],
    [
      -1,
      4548.3,
      4544.2,
      {
        o: 6.9,
        H: 3,
        c: '#e9e9e2',
        sk: 32,
        rf: 'flat',
        fr: 'none',
        ft: 2.9,
        fs: [
          [4548.3, 4547.4, 'kho'],
          [4547.3, 4544.2, 'wall', '#f4f4ee'],
        ],
        ex: [
          ['hien', 4548.3, 4546.2, 'arc', 3, 1.3, '#cdbd96'],
          ['rack', 4548.2, 4547.2, 1],
          ['nhan', 4547.3, 4544.2, 2.85, 3.05, 0.1, '#dfe2e0'],
        ],
      },
    ],
    [
      -1,
      4535.5,
      4532.7,
      {
        m: 'Nguyên Beauty',
        o: 6.9,
        H: 3.4,
        c: '#8f8a80',
        rf: 'low',
        fr: 'none',
        fs: [
          [4535.5, 4533.8, 'xe'],
          [4533.7, 4532.7, 'phukien', '#cfcac0'],
        ],
        aw: ['cloth', 3.1, 1.6, '#dcbc74', '#dcbc74'],
        ex: [
          ['bien', 4535.4, 4532.8, 3.6, 5.1, 0.8],
          ['board', 4534.6, 1.3, 1.1, 1.6, '#a83428', '#f2c048', 'NGUYÊN BEAUTY'],
          ['nhan', 4535.5, 4534.9, 2.2, 2.7, 0.6, '#3f8fd0'],
          ['board', 4532.9, 1, 0.45, 2.2, '#3f8fd0', '#f4e6a8', 'CHUYÊN SỬA'],
          ['phu', 4533.4, 1.8, 'vaido'],
        ],
      },
    ],
    [
      -1,
      4532.6,
      4526.7,
      {
        m: 'Điện thoại Quốc Anh',
        o: 6.9,
        H: 3.4,
        c: '#8f8a80',
        rf: 'low',
        fr: 'none',
        fs: [
          [4532.6, 4527.9, 'kho'],
          [4527.8, 4526.7, 'tin', '#5a605f'],
        ],
        ex: [
          ['sign', 4532.5, 4529.1, 3.6, 5.1, 'ĐIỆN THOẠI QUỐC ANH', '#e3c832', '#b5322c', 0.8],
          ['sign', 4529, 4526.9, 3.6, 5.1, 'SIM THẺ NẠP TIỀN', '#c8303a', '#ffffff', 0.8],
          ['aboard', 4531.6, 1.7, '#e6c92e', '#b5322c', 'QUỐC ANH'],
          ['hien', 4532.6, 4526.7, 'flat', 3.45, 0.9, '#7a8082'],
          ['tbl', 4530, 0.3, '#8f5a3a'],
          ['cols', 4527.7, 4527.7, 2, '#a39f94'],
        ],
      },
    ],
    [
      -1,
      4526.6,
      4519,
      {
        m: 'Vietlott, tiệm than',
        o: 7.4,
        H: 3.7,
        c: '#d8d2c0',
        sk: 32,
        rf: 'flat',
        fr: 'none',
        ft: 2.9,
        fs: [
          [4526.6, 4525.2, 'kho', '#c9c4b8'],
          [4525.1, 4519.6, 'kinh'],
          [4519.5, 4519, 'tan', '#f4e8e4'],
        ],
        fa: [3.95, 5.6, '#eef1f2', 37, 1.3, 4525.3, 4517.4],
        ex: [
          ['sign', 4526.8, 4525.4, 3.75, 5.4, 'ĐIỂM BÁN VIETLOTT', '#e6e8e6', '#b5322c', 1.2],
          ['sign', 4526.6, 4525.5, 2.4, 3.6, 'TIỆM THAN', '#e9ebe8', '#3a3a3a', 1.1],
          ['mo', 4525.1, 4519.6, 2.95, 3.4, 0.1, '#e3dcc0'],
          ['song', 4525, 4519.8, 0.16, 2.85, '#f1f1ec', 0.74],
          ['check', 4519.6, 3.2],
          ['star', 4523.4, 2.2, 5.9],
          ['tru', 4525.4, 1.9, 3.8],
          ['blk', 4525.2, 4519.2, 0.28, 0.9, 0.9, '#a8a196', 32, 0.04],
        ],
      },
    ],
    [
      -1,
      4518.9,
      4511.7,
      {
        m: 'Tạp hóa',
        o: 6.9,
        H: 3.1,
        c: '#a8483a',
        rf: 'low',
        fr: 'none',
        fs: [[4518.9, 4511.7, 'taphoa']],
        fa: [3.2, 3.7, '#6a6f70', 37, 0.2],
        aw: ['cloth', 3.15, 1.6, '#8fa2c8', '#e6e9ee'],
        ex: [
          ['cloth', 4518.8, 4511.8, 2.05, 2.55, 1.64, '#ddd2ae'],
          ['thung', 4518.4, 1, '#c8302a', 1.4, 0.62],
          ['rack', 4517.8, 4516.4, 0.8],
          ['dong', 4516.2, 4512, 0.7, 2],
          ['blk', 4517.2, 4516, 0.55, 2.1, 0.8, '#b8443c', 32, 0.08],
          ['goods', 4517.6, 4512.4, 0.5],
        ],
      },
    ],
    [
      -1,
      4511.6,
      4505.5,
      {
        o: 7,
        H: 3.6,
        c: '#9cc0a8',
        rf: 'low',
        fr: 'none',
        ft: 3.2,
        fs: [
          [4511.6, 4509.9, 'song', '#8fb89c'],
          [4509.8, 4505.5, 'kho'],
        ],
        bk: [4.3, '#9cc0a8', 37, 2, 13, 'tileg', 2],
        ex: [
          ['cloth', 4509.8, 4506.4, 0.25, 3.35, 0.9, '#74876a'],
          ['hien', 4507.4, 4505.5, 'arc', 3.6, 1.4, '#8fc0a4'],
          ['moto', 4506.6, 4505.6, 1.4],
          ['pot', 4510.6, 1.2],
        ],
      },
    ],
    [
      -1,
      4505.4,
      4499.5,
      {
        m: 'Cơm sườn bì',
        o: 6.9,
        H: 3.4,
        c: '#59605c',
        rf: 'low',
        fr: 'none',
        fs: [
          [4505.4, 4503.2, 'fold', '#b8a884'],
          [4503.1, 4499.5, 'xe'],
        ],
        fa: [3.95, 4.7, '#7fbf9f', 37, 0.1],
        aw: ['arc', 3.8, 1.6, '#9cccb4'],
        ex: [
          ['blk', 4505.6, 4503.2, 0.72, 2.1, 0.7, '#eceeee', 32, 0.1],
          ['mark', 4505.6, 4503.2, 0.76, 1.6, 2.12, 'CƠM SƯỜN BÌ BÚN KHÔ – HỦ TIẾU HẤP', '#aeb9ba', '#c8302a'],
          ['nhan', 4505.7, 4503.1, 1.62, 1.68, 2.12, '#e6e9ea'],
          ['nhan', 4505.7, 4503.1, 1.9, 1.96, 2.12, '#e6e9ea'],
          ['tru', 4505.7, 2.12, 1.96, '#e6e9ea'],
          ['tru', 4503.1, 2.12, 1.96, '#e6e9ea'],
          ['sign', 4502.6, 4501.6, 2, 2.7, 'CÀ PHÊ', '#2f4a5a', '#c9d6dc', 0.6],
          ['moto', 4502.4, 4499.8, 1.4],
        ],
      },
    ],
    [
      -1,
      4499.4,
      4489.1,
      {
        m: 'Cà phê Bảo Mai',
        o: 7.1,
        H: 3,
        c: '#5a4f46',
        rf: 'low',
        fr: 'none',
        fs: [
          [4499.4, 4497.4, 'kho'],
          [4497.3, 4491.6, 'quan', '#a8a096'],
          [4491.5, 4489.1, 'wall', '#8f9290'],
        ],
        ex: [
          [
            'prof',
            -1.4,
            16,
            '#b3bdbd',
            37,
            '#a9b9ae',
            [
              [4495.4, 4],
              [4489.4, 7.5],
              [4484.4, 4],
            ],
          ],
          [
            'prof',
            -0.5,
            2,
            '#bcc5c6',
            37,
            '#a9b9ae',
            [
              [4492.6, 3.8],
              [4488.4, 6.3],
              [4484.2, 3.8],
            ],
          ],
          ['mai', 4497.6, 4491, 1.7, 2.35, -0.6, 3.5, '#a39a88'],
          ['mai', 4499.4, 4497.4, 1.5, 3, -0.4, 3.5, '#b3aa98'],
          ['nhan', 4497.6, 4491, 2.22, 2.36, 1.72, '#c9c2ac'],
          ['tru', 4497.4, 1.6, 2.3, '#8b9194', 0.08],
          ['tru', 4494.2, 1.6, 2.3, '#8b9194', 0.08],
          ['tru', 4491.2, 1.6, 2.3, '#8b9194', 0.08],
          ['bang', 4495.9, 2.95, 3.75, 1.3, 'COFFEE BẢO MAI', '#e6e8ea', '#a8323a', 1.45, '#8b9194'],
          ['tu', 4496.2, 1.2, '#e6e6e0', '#a8323a', 'CÀ PHÊ', 1.4],
          ['thung', 4494.4, 1.4, '#e6e6e0', 1.05, 0.5],
          ['blk', 4494.8, 4494, 1.15, 1.75, 0.7, '#efefea', 32, 1.05],
          ['tbl', 4492.4, 0.2, '#a8322c'],
          ['chair', 4491, 0.9, '#a8322c'],
          ['chair', 4490.2, 0.8, '#a8322c'],
          ['chair', 4489.6, 1.1, '#a8322c'],
          ['cloth', 4491.4, 4489.2, 2.6, 3.2, 0.3, '#c8382a'],
          ['bush', 4491.6, 1.8, 0.7],
          ['moto', 4499.2, 4498.4, 1.6],
        ],
      },
    ],
    [
      -1,
      4489,
      4479.9,
      {
        m: 'Quán Trường An',
        o: 6.9,
        H: 3.1,
        c: '#6f7370',
        rf: 'low',
        fr: 'none',
        fs: [
          [4489, 4486.2, 'quan', '#b9b0a8'],
          [4486.1, 4481.4, 'kho'],
          [4481.3, 4479.9, 'wall', '#7f8482'],
        ],
        aw: ['arc', 3.4, 1.7, '#e6eaec'],
        ex: [
          ['hien', 4488.6, 4480.8, 'arc', 3.85, 0.7, '#9cc0ae'],
          ['blk', 4486, 4481.2, 1.45, 0.5, 0.2, '#e9e9e4', 32, 0.05],
          ['blk', 4481.5, 4481, 1.65, 0.55, 0.35, '#f1f1ec', 32, 0.05],
          ['cloth', 4489, 4487.8, 1.4, 3, 1.5, '#e07a8a'],
          ['sign', 4488.8, 4486.6, 2.55, 3.05, 'TRƯỜNG AN', '#b9aea6', '#a8323a', 0.4],
          ['sign', 4485.8, 4483.6, 2.1, 2.55, 'TRƯỜNG AN', '#c9beb4', '#a8323a', 0.7],
          ['sign', 4483.3, 4482.3, 1.95, 2.65, 'BÁN MẬT ONG', '#e9ece6', '#c8382a', 0.9],
          ['tru', 4484.4, 0.8, 3, '#5a4a3a', 0.16],
          ['tbl', 4487.6, 0.8, '#a8322c'],
          ['blk', 4487, 4485.6, 0.75, 1.5, 0.8, '#b9bcbc', 32, 0.68],
          ['tru', 4486.3, 1.1, 0.7, '#8b9194'],
          ['moto', 4485.2, 4481.6, 1.5],
          ['nhan', 4482, 4480.2, 0.3, 0.9, 0.9, '#2f3436'],
          ['dudu', 4476.6, 7.5, 6.2],
        ],
      },
    ],
    [
      -1,
      4479.8,
      4473.2,
      {
        o: 7.1,
        H: 3.1,
        c: '#8f979a',
        rf: 'low',
        fr: 'none',
        fs: [
          [4479.8, 4477.4, 'tin', '#a3a49e'],
          [4477.3, 4473.2, 'tin', '#8f979b'],
        ],
        ex: [
          ['nhan', 4479.8, 4478.6, 2.4, 3.1, 0.12, '#5a3a34'],
          ['giay', 4479.2, 1.1, 1, '#d8b43a'],
          ['giay', 4478.2, 1.2, 1.2, '#d8562a'],
          ['giay', 4477.2, 1, 0.9, '#d8b43a'],
          ['giay', 4475.4, 1.4, 1.05, '#d8408a'],
          ['giay', 4474.2, 1.4, 1.15, '#e0509a'],
          ['giay', 4473.4, 1.4, 0.95, '#d8408a'],
          ['tru', 4476.4, 1.4, 1.5, '#a39f96', 0.22],
          ['tru', 4479, 0.9, 1.7, '#8f8a80', 0.16],
          ['bush', 4476.8, 1, 0.6],
        ],
      },
    ],
    [
      -1,
      4473.1,
      4467.6,
      {
        m: 'Quán nước',
        o: 7.1,
        H: 3.05,
        c: '#7a746c',
        rf: 'low',
        fr: 'none',
        fs: [
          [4473.1, 4470.8, 'fold', '#d8d2bc'],
          [4470.7, 4470.3, 'wall', '#9ab8a4'],
          [4470.2, 4467.6, 'quan', '#a89e94'],
        ],
        aw: ['flat', 3.2, 1.3, '#9aa1a0'],
        ex: [
          ['nhan', 4473.1, 4467.8, 2.5, 3, 0.3, '#6a4a3a'],
          ['sign', 4470.6, 4468.6, 2.15, 2.75, 'NƯỚC GIẢI KHÁT', '#e2dcc4', '#8f3a2a', 0.8],
          ['xien', 4469.6, 4467.4, 3.4, 4.7, 0.9, '#dfe3e4'],
          ['tru', 4467.8, 1.2, 3, '#8fb0a0', 0.16],
          ['tbl', 4469.4, 0.5, '#a8322c'],
          ['bench', 4468.6, 1.2, '#8f4a40'],
          ['bench', 4467, 1.2, '#8f4a40'],
        ],
      },
    ],
    [
      -1,
      4467.5,
      4460.7,
      {
        m: 'Rửa xe bơm hơi',
        o: 7,
        H: 3.4,
        c: '#5f6468',
        rf: 'low',
        fr: 'none',
        fs: [
          [4467.5, 4465.6, 'xe'],
          [4465.5, 4462.4, 'nan', '#6a5f56'],
          [4462.3, 4461.5, 'tan', '#d8a888'],
          [4461.4, 4460.7, 'vua', '#c9c6bc'],
        ],
        fa: [3.75, 4.4, '#a9bfb0', 37, 0.1],
        aw: ['arc', 3.7, 1.6, '#c9cfd1'],
        ex: [
          ['da', 4467.5, 4466.7, 2.5, 3.7, 1, 'song', '#b9c0c2', 0.8],
          ['sign', 4467.6, 4466.5, 1.95, 2.4, 'RỬA XE', '#e8d42e', '#c8506a', 1.6],
          ['sign', 4467.6, 4466.5, 1.6, 1.94, 'BƠM HƠI', '#2f3f9a', '#ffffff', 1.6],
          ['sign', 4467.6, 4467, 1, 1.55, 'NẤU BÁN RƯỢU GẠO', '#e9e6de', '#3a3f4a', 1.5],
          ['person', 4466.2, 1.3],
          ['moto', 4466.4, 4465.4, 1.9],
          ['moto', 4464.6, 4462.6, 1.1],
          ['bench', 4461.4, 1.5, '#e2e0d8'],
          ['tru', 4460.8, 1.4, 2.9, '#a9c9c0', 0.14],
        ],
      },
    ],
    [
      -1,
      4460.6,
      4454.6,
      {
        m: 'Tiệm bạc Nguyễn Thanh',
        o: 6.9,
        H: 2.7,
        c: '#4f7a6a',
        sk: 32,
        rf: 'low',
        fr: 'none',
        ft: 2.45,
        fs: [
          [4460.6, 4459.2, 'vua', '#cfc8b4'],
          [4459.1, 4457.2, 'phukien', '#7a8078'],
          [4457.1, 4456.4, 'wall', '#d8c42e'],
          [4456.3, 4454.6, 'kho', '#d8a898'],
        ],
        aw: ['flat', 2.8, 1.5, '#b9c0c0'],
        ex: [
          ['hien', 4461, 4459.4, 'cloth', 3.2, 1.6, '#e9ece8', '#e9ece8'],
          ['sign', 4460.3, 4459.1, 2.95, 4, 'XI MẠ', '#2f55b8', '#dfe9f4', 1.35],
          ['sign', 4459.05, 4455, 2.95, 4, ' ', '#e4e9ec', '#e4e9ec', 1.35],
          ['mark', 4458.9, 4456.1, 3.4, 3.95, 1.4, 'NGUYỄN THANH', '#e4e9ec', '#b5322c'],
          ['mark', 4458.9, 4455.9, 3, 3.38, 1.4, 'NHẬN XI MẠ 18K – 24K', '#e4e9ec', '#2f8a6a'],
          ['mark', 4456, 4455.1, 3.4, 3.9, 1.4, 'TIỆM BẠC', '#e4e9ec', '#4a5fa8'],
          ['mark', 4460, 4455, 2.35, 2.6, 1.3, 'XI MẠ 18K – XI BẠCH KIM', '#d8c02e', '#3a5a2a'],
          ['mark', 4457.1, 4456.4, 0.3, 2.3, 0.1, 'BẠC XI LỖ TAI', '#d8c42e', '#b5322c'],
          ['tu', 4461.2, 1.7, '#e0a02a', '#f4f0e0', ' ', 1.4],
          ['nhan', 4461.9, 4460.5, 1.85, 2, 1.7, '#c8b43a'],
          ['song', 4458.4, 4455, 1.7, 0.8, '#8b9194', 0.6],
          ['moto', 4459.4, 4458.6, 1.6],
        ],
      },
    ],
    [
      -1,
      4454.5,
      4448.1,
      {
        o: 7.4,
        H: 2.9,
        c: '#8f8a84',
        rf: 'low',
        fr: 'none',
        fs: [[4454.5, 4448.1, 'kho', '#d8b0a4']],
        ex: [['rap', 4455, 4449.4, 2.3]],
      },
    ],
    [
      -1,
      4448,
      4441.8,
      {
        o: 8.4,
        H: 3.1,
        c: '#d3d4ce',
        sk: 32,
        rf: 'low',
        fr: 'none',
        ft: 2.7,
        fs: [
          [4448, 4446, 'tin', '#5a5f60'],
          [4445.9, 4445.3, 'wall', '#eeeeea'],
          [4445.2, 4443.4, 'fold', '#8f9496'],
          [4443.3, 4442.7, 'wall', '#eeeeea'],
          [4442.6, 4441.8, 'kho'],
        ],
        aw: ['arc', 3.35, 1.6, '#dfe3e4'],
        fa: [3.3, 4, '#aeb5b8', 37, -0.8],
        ex: [
          ['nhan', 4445.9, 4442.7, 2.4, 2.75, 0.1, '#e6e6e0'],
          ['umb', 4443.8, 2.4, '#8f9496'],
          ['blk', 4443.6, 4442.2, 1.55, 2.6, 0.9, '#8a5a44', 32, 0.3],
          ['cloth', 4443.7, 4442.1, 0.35, 1.6, 2.64, '#7a4a3a'],
          ['da', 4444.6, 4443.8, 0.7, 1.4, 2.4, 'vaixanh', '#c9ccd0'],
          ['chair', 4444.8, 2.3, '#a8323a'],
          ['bench', 4441.4, 1.6, '#cfcdc4'],
        ],
      },
    ],
    [
      -1,
      4441.7,
      4434.8,
      {
        m: 'VTNN Nghĩa Thoa',
        o: 8.4,
        H: 3.3,
        c: '#a9aca6',
        rf: 'low',
        fr: 'none',
        ft: 2.8,
        fs: [
          [4441.7, 4437.6, 'taphoa'],
          [4437.5, 4434.8, 'kho'],
        ],
        aw: ['flat', 3.5, 1.2, '#a9afb0'],
        ex: [
          ['sign', 4442, 4438.2, 4.15, 5.6, ' ', '#5fb89a', '#5fb89a', 1.2],
          ['mark', 4441.8, 4438.4, 4.6, 5.3, 1.24, 'NGHĨA THOA', '#5fb89a', '#c8405a'],
          ['mark', 4441.8, 4438.4, 4.2, 4.5, 1.24, 'VẬT TƯ NÔNG NGHIỆP', '#5fb89a', '#e9f0c8'],
          ['sign', 4438.15, 4435, 4.15, 5.6, 'HIỆP NÔNG', '#e0dc3a', '#3f8a3a', 1.2],
          ['sign', 4441.4, 4435.2, 2.55, 3.45, 'NGHĨA THOA', '#e9e8dc', '#d88a2a', 1.7],
          ['sacks', 4440.8, 4438.6, 0.5],
          ['ybox', 4438, 4436.6, 0.6],
          ['bench', 4436, 1, '#8f9290'],
          ['bush', 4434.6, 0.6, 0.9],
          ['bush', 4433.8, 0.4, 0.8],
        ],
      },
    ],
  ];
  const mark = (X, f, x, y, z, w, h, text, bg, fg) => {
    const W = 384,
      m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        (MAT.tag[text + bg + fg + (w / h).toFixed(1)] ||= (() => {
          const H = Math.max(32, Math.min(512, Math.round((W * h) / w))),
            t = canvasTex(W, H, (c, w, h) => {
              c.fillStyle = bg;
              c.fillRect(0, 0, w, h);
              c.fillStyle = fg;
              c.textAlign = 'center';
              c.textBaseline = 'middle';
              const T = text.split(' ');
              let best = [0, [text]];
              for (let n = 1; n <= Math.min(4, T.length); n++) {
                const L = [];
                let k = 0;
                for (let i = 0; i < n; i++) {
                  const left = T.length - k,
                    take = Math.ceil(left / (n - i));
                  L.push(T.slice(k, k + take).join(' '));
                  k += take;
                }
                c.font = '800 100px "Barlow Condensed",Arial';
                const s = Math.min((h * 0.86) / n, (100 * w * 0.92) / Math.max(...L.map(q => c.measureText(q).width)));
                if (s > best[0]) best = [s, L];
              }
              c.font = `800 ${best[0] * 0.92}px "Barlow Condensed",Arial`;
              best[1].forEach((q, i) => c.fillText(q, w / 2, h / 2 + (i - (best[1].length - 1) / 2) * best[0]));
            });
          return new THREE.MeshLambertMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: 0.22 });
        })()),
      ),
      p = f.v(x, y, z);
    m.position.set(...p);
    m.rotation.y = f.ry;
    X.G.add(m);
  };
  const shadeOf = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
  function lot(X, [side, hi, lo, p]) {
    const Q = TN.kit,
      { B, F, L, D, T } = X,
      { bx, mat, shell, gable, wall, moto, plant, umbrella, tableSet } = Q,
      mid = (hi + lo) / 2,
      w = hi - lo,
      f = Q.frame(RT.K.A9 + mid - 4499.6, side, p.o || 7.6),
      h = w / 2 - 0.03,
      H = p.H || 3,
      c = p.c || '#aeb6b9',
      sk = p.sk ?? 37,
      dep = Math.min(p.dep || 12, side > 0 ? canalAt(RT.K.A9 + mid - 4499.6) - 24 : 99),
      at = s => (side > 0 ? mid - s : s - mid),
      span = (a, b) => [Math.min(at(a), at(b)), Math.max(at(a), at(b))],
      r = rng(Math.round(hi * 10)),
      both = (a, b, u, v, c, m, Z = F) => {
        Z.quad(a, b, u, v, c, m);
      };
    if (!p.open) shell(F, f, -h, h, -dep, 0, -0.2, H, c, null, false, sk);
    if (!p.open) F.quad(f.v(-h, 2.4, 0.02), f.v(h, 2.4, 0.02), f.v(h, H, 0.02), f.v(-h, H, 0.02), c, mat(sk, w, H - 2.4));
    const rf = p.open ? 'none' : p.rf;
    if (rf === 'none');
    else if (rf === 'tile') gable(F, f, -h, h, -dep, -0.1, H, p.rise || 1.6, '#a4452f', 0.25, true);
    else if (rf === 'flat') F.quad(f.v(-h, H, 0), f.v(h, H, 0), f.v(h, H, -dep), f.v(-h, H, -dep), '#a7a399', mat(33, w, dep));
    else
      F.quad(
        f.v(-h, H + 0.06, 0.15),
        f.v(h, H + 0.06, 0.15),
        f.v(h, H + 0.5, -dep - 0.3),
        f.v(-h, H + 0.5, -dep - 0.3),
        rf === 'rust' ? '#a8836a' : TON[Math.floor(r() * 6)],
        mat(34, w, dep),
      );
    // mặt trước
    const pane = (x0, x1, y0, y1, z, col, m) => F.quad(f.v(x0, y0, z), f.v(x1, y0, z), f.v(x1, y1, z), f.v(x0, y1, z), col, m),
      bars = (x0, x1, y0, y1, z, step, t, col) => {
        for (let x = x0 + step / 2; x < x1; x += step) bx(B, f, t, y1 - y0, 0.04, col, x, (y0 + y1) / 2, z);
      },
      top = Math.min(2.6, H - 0.2),
      fr = p.fr;
    const fold = (x0, x1, z, a, b) => {
      pane(x0, x1, 0, top, z, a, null);
      bars(x0, x1, 0, top, z + 0.04, 0.24, 0.07, b);
      for (const y of [0.08, top - 0.08]) bx(B, f, x1 - x0, 0.08, 0.08, b, (x0 + x1) / 2, y, z + 0.05);
    };
    if (fr === 'shop') wall(F, f, -h, h, 0, top, 0.04, '#ffffff', p.cell || 0, 0, 0.68, Math.max(1, Math.round(w / 6)));
    else if (fr === 'fold') {
      pane(-h, h, 0, top, 0.03, '#4a443e');
      const n = Math.max(1, Math.round(w / 3.6)),
        ww = (h * 2) / n;
      for (let i = 0; i < n; i++)
        if (i % 3 !== 2 || n < 3) fold(-h + i * ww + 0.12, -h + (i + 1) * ww - 0.12, 0.06, '#8f8b80', '#b9b6aa');
    } else if (fr === 'foldy') {
      pane(-h, h, 0, top, 0.03, '#4a443e');
      fold(-h + 0.3, h - 0.3, 0.06, '#a08a4a', '#d6c06a');
    } else if (fr === 'glass' || fr === 'glassw') {
      wall(F, f, -h, h, 0, H - 0.1, 0.04, '#ffffff', 31, 0, 1, Math.max(1, Math.round(w / 5)));
      if (fr === 'glassw') bars(-h, h, 0, H - 0.6, 0.12, 1, 0.1, '#f1f1ec');
    } else if (fr === 'green') {
      pane(-h, h, 0, top, 0.04, '#5f8a76', mat(37, w, top));
      for (let x = -h + 1.4; x < h; x += 2.8) bx(B, f, 0.1, top, 0.08, '#89ab9a', x, top / 2, 0.08);
    } else if (fr === 'gate') {
      pane(-h, h, 0, 2.3, 0.04, '#8f979b', mat(37, w, 2.3));
      bars(-h, h, 2.3, 2.6, 0.06, 0.2, 0.04, '#c3c9cb');
      for (const x of [-h + 0.12, 0, h - 0.12]) bx(B, f, 0.14, 2.6, 0.14, '#c3c9cb', x, 1.3, 0.1);
    } else if (fr === 'bhx') {
      wall(F, f, -h, h, 0, 3.1, 0.04, '#ffffff', 31, 0, 1, Math.round(w / 5));
      for (let x = -h + 0.3; x <= h; x += (h * 2 - 0.6) / 5) bx(B, f, 0.5, 3.1, 0.3, '#e08a3a', x, 1.55, 0.1);
      L.box(w - 1.5, 0.06, 0.1, '#f4fbff', ...f.v(0, 2.8, -0.6), f.ry);
    } else if (fr !== 'none') {
      pane(-h, h, 0, top, 0.03, fr === 'net' ? '#34383a' : '#2f2a26');
      if (fr === 'pickd' || fr === 'pickw') {
        const a = fr === 'pickw' ? 0 : -h,
          z = fr === 'pickw' ? 0.5 : 0.12;
        bars(-h, h, 0.1, 1.35, z, 0.28, 0.1, '#eceae4');
        for (const y of [0.35, 1.05]) bx(B, f, h * 2, 0.07, 0.05, '#eceae4', 0, y, z);
      } else if (fr === 'net') {
        bars(-h, h, 0, 2.2, 0.1, 0.5, 0.03, '#8b9194');
        for (let y = 0.2; y < 2.2; y += 0.3) bx(B, f, h * 2, 0.02, 0.02, '#8b9194', 0, y, 0.1);
      } else
        for (let i = 0; i < w * 1.3; i++) {
          const x = -h + 0.4 + r() * (w - 0.8),
            y = 0.22 + Math.floor(r() * 4) * 0.5;
          bx(
            B,
            f,
            0.22 + r() * 0.4,
            0.2 + r() * 0.18,
            0.16,
            ['#6a5a48', '#8a7658', '#56666e', '#93805e', '#8a5240', '#5a7560', '#a39a84', '#b08a4a'][Math.floor(r() * 8)],
            x,
            y,
            0.08,
          );
        }
      if (r() < 0.7) L.box(1.2, 0.05, 0.06, '#eef6ff', ...f.v((r() - 0.5) * w * 0.5, 2.3, 0.15), f.ry);
    }
    for (const [a, b, kind, col, tp] of p.fs || []) seg(X, f, ...span(a, b), kind, col, tp || p.ft || top);
    const slab = (a, b, z, y0, y1, col, cell) => {
      F.quad(f.v(a, y0, z), f.v(b, y0, z), f.v(b, y1, z), f.v(a, y1, z), col, mat(cell, b - a, y1 - y0));
      for (const [x, k] of [
        [a, 1],
        [b, -1],
      ]) {
        const P = f.v(x, y0, z),
          q = f.v(x, y0, z - 1.2),
          u = f.v(x, y1, z - 1.2),
          v = f.v(x, y1, z);
        k > 0 ? F.quad(q, P, v, u, shadeOf(col, 0.85)) : F.quad(P, q, u, v, shadeOf(col, 0.85));
      }
      F.quad(f.v(a, y1, z), f.v(b, y1, z), f.v(b, y1, z - 1.2), f.v(a, y1, z - 1.2), shadeOf(col, 0.9));
    };
    if (p.fa) {
      const [y0, y1, col, cell, z = 0.3, a, b] = p.fa,
        [x0, x1] = a ? span(a, b) : [-h, h];
      slab(x0, x1, z, y0, y1, col, cell);
    }
    if (p.aw) hien(X, f, -h, h, p.aw, r);
    if (p.bk) {
      const [y, col, cell, z, d, kind, rs] = p.bk,
        bh = kind === 'gable' || kind === 'flat' ? h - 0.2 : h + 1;
      shell(F, f, -bh, bh, -z - d, -z, 0, y, col, kind === 'flat' ? '#a7a399' : null, true, cell);
      if (kind === 'gable') gable(F, f, -bh, bh, -z - d, -z, y, 1.5, cell === 36 ? '#8a8f94' : '#6a737a', 0.3);
      else if (kind === 'tile') gable(F, f, -bh, bh, -z - d, -z, y, rs || 3, '#a4452f', 0.4);
      else if (kind === 'tileg') {
        gable(F, f, -bh, bh, -z - d, -z, y, rs || 2.8, '#93a59b', 0.4, true);
      } else if (kind === 'galong') gable(F, f, -bh, bh, -z - d, -z, y, 2.4, '#5f686f', 0.3, true);
      if ((kind === 'flat' || cell === 36) && !(p.ex || []).some(e => e[0] === 'wins'))
        for (let x = -bh + 1.5; x < bh - 1; x += 3) {
          bx(B, f, 1.3, 1.3, 0.06, '#4f6270', x, y - 1.2, -z + 0.04);
          bx(B, f, 1.45, 0.08, 0.1, '#e9e6dc', x, y - 1.9, -z + 0.06);
        }
    }
    for (const [a, b, y0, y1, text, bg, fg, z = 0.42] of p.sg || []) {
      const [x0, x1] = span(a, b);
      bx(B, f, x1 - x0 + 0.1, y1 - y0 + 0.1, 0.08, shadeOf(bg, 0.7), (x0 + x1) / 2, (y0 + y1) / 2, z - 0.05);
      mark(X, f, (x0 + x1) / 2, (y0 + y1) / 2, z, x1 - x0, y1 - y0, text, bg, fg);
    }
    for (const e of p.ex || [])
      (
        EX[e[0]] ||
        (() => {
          console.warn('thiếu', e[0]);
        })
      )(X, f, at, r, e, span);
  }
  // Một đoạn mặt tiền: cửa xếp, cửa sắt, tường, gian hàng nhìn vào trong…
  function seg(X, f, x0, x1, k, c, top) {
    const Q = TN.kit,
      { B, F } = X,
      w = x1 - x0,
      m = (x0 + x1) / 2,
      bx = Q.bx,
      pane = (y0, y1, z, col) => F.quad(f.v(x0, y0, z), f.v(x1, y0, z), f.v(x1, y1, z), f.v(x0, y1, z), col),
      S = (y0, y1, z, n, col, tw, th) => skin(X, f, x0, x1, y0, y1, z, n, col, tw, th);
    if (k === 'wall') pane(0, top, 0.05, c);
    else if (k === 'void') pane(0, top, 0.05, c || '#1b1713');
    else if (k === 'fold') {
      S(0, top, 0.07, 'fold', c || '#d8cfae', 1.3);
      for (const x of [x0 + 0.04, x1 - 0.04]) bx(B, f, 0.08, top, 0.12, shadeOf(c || '#d8cfae', 0.8), x, top / 2, 0.08);
    } else if (k === 'steel') {
      pane(0, top, 0.05, c);
      for (let x = x0; x <= x1 + 0.01; x += w / Math.max(1, Math.round(w / 0.85)))
        bx(B, f, 0.05, top, 0.04, shadeOf(c, 0.72), x, top / 2, 0.07);
      bx(B, f, w, 0.05, 0.04, shadeOf(c, 0.72), m, top - 0.04, 0.07);
    } else if (k === 'cuon') {
      pane(0, top, 0.05, c);
      for (let y = 0.12; y < top; y += 0.2) bx(B, f, w, 0.03, 0.03, shadeOf(c, 0.82), m, y, 0.07);
      bx(B, f, w, 0.3, 0.12, shadeOf(c, 0.9), m, top - 0.1, 0.1);
    } else if (k === 'tin') S(0, top, 0.06, 'song', c || '#c9cfd0', 1.6);
    else if (k === 'vua') S(0, top, 0.06, 'vua', c, 3.4);
    else if (k === 'tan') S(0, top, 0.1, 'tan', c, 1, 0.9);
    else if (k === 'gach') S(0, top, 0.1, 'gach', c, 1.3, 1.3);
    else if (k === 'mosaic') S(0, top, 0.1, 'mosaic', c, 1.4, 1.4);
    else if (k === 'nan') {
      pane(0, top, 0.04, '#1d1a17');
      S(0, top, 0.08, 'nan', c || '#b9ae96', 1.9);
    } else if (k === 'go') {
      pane(0, top, 0.05, '#33201e');
      S(0.1, 1, 0.09, 'nan', c || '#7a3a36', 1.4);
      S(1, top - 0.35, 0.09, 'cong', c || '#7a3a36', 1.1);
      bx(B, f, w, 0.34, 0.12, '#5a2426', m, top - 0.17, 0.1);
      for (let x = x0; x <= x1 + 0.01; x += w / Math.max(1, Math.round(w / 1.5)))
        bx(B, f, 0.13, top, 0.14, '#5f2a2a', x, top / 2, 0.1);
    } else if (k === 'congden') {
      S(0, top, 0.04, 'kho', '#9a958c', 3);
      S(0, top - 0.3, 0.16, 'cong', c, 1.2);
    } else if (k === 'cong') {
      S(0, top, 0.04, 'kho', '#9a958c', 3);
      S(0.62, top, 0.14, 'cong', c || '#5a6266', 1.5);
      F.quad(f.v(x0, 0.04, 0.16), f.v(x1, 0.04, 0.16), f.v(x1, 0.64, 0.16), f.v(x0, 0.64, 0.16), '#8fbfca');
      for (let x = x0 + 0.1; x < x1 - 0.3; x += 0.75)
        bx(B, f, 0.5, 0.34, 0.02, '#b9dbe2', Math.min(x + 0.28, x1 - 0.25), 0.34, 0.17);
      for (const x of [x0 + 0.05, x1 - 0.05]) bx(B, f, 0.1, top, 0.12, c || '#5a6266', x, top / 2, 0.15);
    } else if (k === 'luoi') {
      S(0, top, 0.04, 'kho', '#8a857c', 3);
      S(0.05, top, 0.2, 'luoi', c || '#9fc4c0', 1.2, 1.2);
    } else if (k === 'kinh') Q.wall(F, f, x0, x1, 0, top, 0.05, '#ffffff', 31, 0, 1, Math.max(1, Math.round(w / 5)));
    else if (k === 'aothun' || k === 'apphich' || k === 'ca') {
      pane(0, top, 0.05, c || '#d9d6cc');
      skin(X, f, x0 + 0.06, x1 - 0.06, 0.12, Math.min(top, 2), 0.1, k, '#ffffff', 0, k === 'ca' ? 1 : 0);
    } else S(0, top, 0.06, k, c, k === 'taphoa' || k === 'snack' ? 2.4 : 3.1);
  }
  // Mái hiên: arc vòm tôn, flat tôn thẳng, cloth bạt có diềm và có thể sọc hai màu
  function hien(X, f, x0, x1, [t, y, o, c, c2], r) {
    const Q = TN.kit,
      { B, F } = X,
      w = x1 - x0,
      m = Q.mat(34, w, o);
    o = Math.min(o, 2.4);
    const up = t === 'arc2';
    if (up) t = 'arc';
    if (t === 'arc') {
      const n = 6,
        P = i => {
          const u = (i / n) * 1.4;
          return [y + 0.3 - (1 - Math.cos(u)) * 0.62, (Math.sin(u) / Math.sin(1.4)) * o];
        };
      for (let i = 0; i < n; i++) {
        const [a, z0] = P(i),
          [b, z1] = P(i + 1);
        F.quad(f.v(x0, b, z1), f.v(x1, b, z1), f.v(x1, a, z0), f.v(x0, a, z0), c, m);
      }
      y -= 0.3;
    } else if (t === 'flat') {
      F.quad(f.v(x0, y - 0.35, o), f.v(x1, y - 0.35, o), f.v(x1, y + 0.12, 0), f.v(x0, y + 0.12, 0), c, m);
      y -= 0.35;
    } else {
      const n = c2 && c2 !== c ? Math.round(w / 0.45) : 1,
        ww = w / n;
      for (let i = 0; i < n; i++) {
        const a = x0 + i * ww,
          b = a + ww,
          k = i % 2 ? c2 : c;
        F.quad(f.v(a, y - 0.5, o), f.v(b, y - 0.5, o), f.v(b, y + 0.1, 0), f.v(a, y + 0.1, 0), k, Q.mat(39, 1, 1));
        F.quad(
          f.v(a, y - 0.92, o + 0.02),
          f.v(b, y - 0.92, o + 0.02),
          f.v(b, y - 0.5, o),
          f.v(a, y - 0.5, o),
          k,
          Q.mat(39, 1, 1),
        );
      }
      y -= 0.5;
    }
    const n = Math.max(1, Math.round(w / 4.5));
    if (!up) for (let i = 0; i <= n; i++) Q.bx(B, f, 0.07, y, 0.07, '#8b9194', x0 + 0.06 + ((w - 0.12) * i) / n, y / 2, o - 0.06);
    Q.bx(B, f, w, 0.06, 0.06, '#8b9194', (x0 + x1) / 2, y, o - 0.05);
  }
  const EX = {
    // mảng trên tường hông nhà ở đầu mốc s: y0..y1, sâu z0..z1 tính từ mặt tiền vào
    suon(X, f, at, r, [, s, k, y0, y1, z0, z1, n, c], span) {
      const g = TN.kit.frameAt(...f.v(at(s), 0, 0), f.ry + Math.PI / 2),
        P = (z, y) => {
          const q = g.v(z, y, 0);
          return q;
        };
      if (n) skin(X, g, z0, z1, y0, y1, 0.02, n, c, 1.2, 0.8);
      else {
        X.F.quad(P(z0, y0), P(z1, y0), P(z1, y1), P(z0, y1), c);
        X.F.quad(P(z1, y0), P(z0, y0), P(z0, y1), P(z1, y1), c);
      }
    },
    song2(X, f, at, r, [, a, b, y0, y1, z, c], span) {
      const [x0, x1] = span(a, b),
        bx = TN.kit.bx;
      for (let y = y0; y <= y1 + 0.01; y += (y1 - y0) / 4) bx(X.B, f, x1 - x0, 0.04, 0.04, c, (x0 + x1) / 2, y, z);
      for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / Math.max(1, Math.round((x1 - x0) / 1.2)))
        bx(X.B, f, 0.05, y1 - y0, 0.05, c, x, (y0 + y1) / 2, z);
    }, // lan can sắt thanh ngang
    suonlan(X, f, at, r, [, s, y0, y1, z0, z1, c]) {
      const g = TN.kit.frameAt(...f.v(at(s), 0, 0), f.ry + Math.PI / 2),
        bx = TN.kit.bx;
      for (let y = y0; y <= y1 + 0.01; y += (y1 - y0) / 4) bx(X.B, g, z1 - z0, 0.04, 0.04, c, (z0 + z1) / 2, y, 0);
      for (let z = z0; z <= z1; z += 1.5) bx(X.B, g, 0.05, y1 - y0, 0.05, c, z, (y0 + y1) / 2, 0);
    },
    tamgiac(X, f, at, r, [, a, b, y, z, c], span) {
      const [x0, x1] = span(a, b);
      for (let i = 0; i < 3; i++) {
        const x = x0 + ((x1 - x0) * (i + 0.5)) / 3;
        X.B.quad(f.v(x - 0.16, y - 0.28, z), f.v(x + 0.2, y, z), f.v(x + 0.2, y, z), f.v(x - 0.16, y + 0.28, z), c);
      }
    },
    banh(X, f, at, r, [, s, y, z, w]) {
      const x = at(s);
      skin(X, f, x - w / 2, x + w / 2, y - w * 0.45, y + w * 0.45, z, 'banhkem', '#f0c8b0');
    }, // hình bánh kem trên bảng
    giay(X, f, at, r, [, s, z, h, c]) {
      const p = f.v(at(s), 0, z);
      TN.kit.crown(p[0], p[1] + 0.25, p[2], 0.75 * h, 1.3 * h, 5, ['#4f7a34', '#6f9a44', '#5a8a3c'], r);
      for (let i = 0; i < 26; i++) {
        const a = r() * 6.28,
          q = 0.3 + r() * 0.5,
          y = 0.35 + r() * 1.35 * h;
        X.B.add(
          TN.kit.NUT,
          i % 3 ? c : '#f0a0c4',
          M4(p[0] + Math.cos(a) * q * h, p[1] + y, p[2] + Math.sin(a) * q * h, r() * 3, 0.07, 0.06, 0.07),
        );
      }
    }, // bụi bông giấy
    dudu(X, f, at, r, [, s, z, y]) {
      const v = f.v(at(s), y / 2, -z);
      X.B.add(TREES.trunk, '#6a5c48', M4(v[0], v[1], v[2], 0, 1.6, y + 1, 1.6));
      for (const [a, b, k] of [
        [0, 0, 1],
        [-1.5, -0.5, 0.8],
        [1.6, -0.4, 0.8],
        [0.5, 0.9, 0.75],
      ]) {
        const u = f.v(at(s) + a, y + 0.4 + b, -z);
        TN.kit.crown(u[0], u[1], u[2], 1.8 * k, 1.5 * k, 9, ['#4f7a34', '#5f8f3a', '#3f6a2c', '#7fa648'], r);
      }
    }, // cây lớn sau quán
    bon(X, f, at, r, [, s, z, R]) {
      const x = at(s),
        n = 12,
        P = (i, q, y) => f.v(x + Math.cos((i / n) * 6.2832) * q, y, z + Math.sin((i / n) * 6.2832) * q);
      for (let i = 0; i < n; i++) {
        X.K.quad(P(i + 1, R, 0.05), P(i, R, 0.05), P(i, R, 0.62), P(i + 1, R, 0.62), i % 2 ? '#e8d0c4' : '#d8bcae', [
          (SKIN.gach % 8) / 8 + 0.002,
          0.203,
          (SKIN.gach % 8) / 8 + 0.06,
          0.3,
        ]);
        X.B.quad(P(i, R, 0.62), P(i + 1, R, 0.62), P(i + 1, R - 0.2, 0.62), P(i, R - 0.2, 0.62), '#a8604a');
        X.B.quad(P(i, R - 0.2, 0.55), P(i + 1, R - 0.2, 0.55), f.v(x, 0.55, z), f.v(x, 0.55, z), '#5a4a38');
      }
    }, // bồn cây xây gạch tròn
    cay(X, f, at, r, [, s, z, h]) {
      const p = f.v(at(s), 0, z);
      X.B.add(TREES.trunk, '#6a5a44', M4(p[0], p[1] + h * 0.4, p[2], 0, 0.3, h * 0.8, 0.3));
      TN.kit.crown(p[0], p[1] + h * 0.5, p[2], 0.55, h * 0.6, 6, ['#4f7a34', '#6f9a44', '#7fa648'], r);
    },
    co2(X, f, at, r, [, a, b, z0, z1, n], span) {
      const [x0, x1] = span(a, b);
      for (let i = 0; i < n; i++) {
        const p = f.v(x0 + 0.5 + r() * (x1 - x0 - 1), 0, z0 + r() * (z1 - z0));
        TN.kit.crown(
          p[0],
          p[1] - 0.05,
          p[2],
          0.55 + r() * 0.4,
          0.35 + r() * 0.4,
          3,
          ['#6f8f3a', '#7f9f48', '#5a7a30', '#8fa858'],
          r,
        );
      }
    }, // cỏ dại
    rac(X, f, at, r, [, a, b, z0, z1, c], span) {
      const [x0, x1] = span(a, b);
      for (let i = 0; i < 4; i++) {
        const u = x0 + ((x1 - x0) * i) / 4,
          v = u + (x1 - x0) / 4,
          h = [0.12, 0.3, 0.2, 0.34, 0.14],
          P = [f.v(u, h[i], z1), f.v(v, h[i + 1], z1 - 0.1), f.v(v, h[i + 1] + 0.16, z0), f.v(u, h[i] + 0.2, z0 + 0.1)];
        X.B.quad(...P, shadeOf(c, 1 - (i % 2) * 0.12));
        X.B.quad(P[3], P[2], P[1], P[0], shadeOf(c, 0.7));
      }
    },
    dongbat(X, f, at, r, [, s, z, w, d, c]) {
      const x = at(s),
        n = 9,
        H = u => 0.1 + 0.5 * Math.sin(Math.PI * u) * (0.8 + 0.2 * Math.sin(u * 9));
      for (let i = 0; i < n; i++)
        for (const [k0, k1] of [
          [-1, 0],
          [0, 1],
        ]) {
          const u = i / n,
            v = (i + 1) / n,
            y = (q, k) => (k ? 0.07 : H(q)),
            P = (q, k) => f.v(x - w / 2 + q * w, y(q, k), z + (k * d) / 2);
          X.B.quad(P(u, k1), P(v, k1), P(v, k0), P(u, k0), i % 2 ? c : shadeOf(c, 0.82));
        }
    }, // đống vật liệu phủ bạt
    bao(X, f, at, r, [, s, z, c]) {
      for (let i = 0; i < 2; i++) {
        const p = f.v(at(s) + i * 0.4, 0.22, z + (r() - 0.5) * 0.3);
        X.B.add(TREES.blob, shadeOf(c, 1 - i * 0.1), M4(p[0], p[1], p[2], r() * 3, 0.28, 0.24, 0.26));
      }
    },
    xien(X, f, at, r, [, a, b, y0, y1, z, c], span) {
      const [x0, x1] = span(a, b);
      for (const [A, C, E, G, col] of [
        [x0, x1, 0, 0.25, c],
        [x1, x0, 0.25, 0, shadeOf(c, 0.82)],
      ])
        X.B.quad(f.v(A, y0 + E, z), f.v(C, y0 + G, z - 0.4), f.v(C + 0.25, y1 + G, z - 1), f.v(A + 0.25, y1 + E, z - 0.6), col);
      for (const x of [x0 + 0.2, x1 - 0.1]) TN.kit.bx(X.B, f, 0.06, 1.2, 0.06, '#8b9194', x, y0 + 0.3, z - 0.8);
    }, // tấm bảng cũ dựng nghiêng trên mái
    rap(X, f, at, r, [, a, b, zo], span) {
      const [x0, x1] = span(a, b),
        n = 8,
        zi = -0.4,
        zm = (zo + zi) / 2,
        hw = (zo - zi) / 2,
        { B } = X,
        bx = TN.kit.bx,
        P = (x, i, k = 1) => f.v(x, 2.35 + Math.sin((i / n) * Math.PI) * 1.25 * k, zm + Math.cos((i / n) * Math.PI) * hw),
        m = 4,
        W = (x1 - x0) / m;
      for (let j = 0; j < m; j++)
        for (let i = 0; i < n; i++) {
          const A = P(x0 + j * W, i),
            C = P(x0 + (j + 1) * W, i),
            E = P(x0 + (j + 1) * W, i + 1),
            H = P(x0 + j * W, i + 1),
            c = (i + j) % 2 ? '#dfe2e2' : '#d3d7d8';
          B.quad(A, C, E, H, c);
          B.quad(H, E, C, A, '#c9b48a');
        }
      for (const [x, s] of [
        [x0, 1],
        [x1, -1],
      ])
        for (let i = 0; i < n; i++) {
          const o = f.v(x, 2.35, zm),
            A = P(x, i),
            C = P(x, i + 1),
            c = i % 2 ? '#e8a83a' : '#f0bc5a';
          B.quad(o, A, C, C, c);
          B.quad(o, C, A, A, c);
        }
      for (const x of [x0, x1])
        for (const z of [zo, zi]) {
          bx(B, f, 0.07, 2.4, 0.07, '#a9b1b3', x, 1.2, z);
        }
      EX.cloth(
        X,
        f,
        x => x,
        r,
        [0, x0, x1, 1.95, 2.4, zo, '#c8242c'],
        (p, q) => [p, q],
      );
      for (const [x, w] of [
        [x0, 0.5],
        [x1 - 0.5, 0.5],
        [x0 + (x1 - x0) * 0.5 - 0.2, 0.4],
      ]) {
        EX.cloth(
          X,
          f,
          x => x,
          r,
          [0, x, x + w, 0.1, 2.2, zo + 0.02, '#c8242c'],
          (p, q) => [p, q],
        );
        EX.cloth(
          X,
          f,
          x => x,
          r,
          [0, x + w * 0.5, x + w * 0.9, 0.1, 2.2, zo + 0.05, '#e6dfe6'],
          (p, q) => [p, q],
        );
      }
      for (let i = 0; i < 46; i++) {
        const k = i % 2 ? x0 + 1.2 : x0 + 3.2,
          p = f.v(k + (r() - 0.5) * 0.9, 0.4 + r() * 1.7, zi + 0.5 + r() * 0.3);
        B.add(TN.kit.NUT, ['#d8242c', '#e8482a', '#f0b43a', '#c81f2a'][i % 4], M4(p[0], p[1], p[2], r() * 3, 0.15, 0.13, 0.15));
      }
      for (let i = 0; i < 4; i++) EX.chair(X, f, x => x, r, [0, x0 + 1 + i * 1.1, 0.9, '#c8303a']);
      X.B.quad(f.v(x0, 0.09, zo), f.v(x1, 0.09, zo), f.v(x1, 0.09, zi), f.v(x0, 0.09, zi), '#4f7f3a');
    }, // rạp cưới dựng trước nhà
    // khối nhà phía sau có mặt cắt tùy ý nhìn từ đường: các điểm [mốc, cao] từ đầu này sang đầu kia
    prof(X, f, at, r, [, z, d, c, cell, rc, P]) {
      const Q = TN.kit,
        { F } = X,
        q = P.map(([s, y]) => [at(s), y]).sort((a, b) => a[0] - b[0]),
        n = q.length - 1,
        m = (w, h) => Q.mat(cell, w, h);
      for (let i = 0; i < n; i++) {
        const [a, h] = q[i],
          [b, k] = q[i + 1];
        F.quad(f.v(a, 0, z), f.v(b, 0, z), f.v(b, k, z), f.v(a, h, z), c, m(b - a, Math.max(h, k)));
        F.quad(
          f.v(a - (i ? 0 : 0.3), h + 0.04, z + 0.3),
          f.v(b + (i < n - 1 ? 0 : 0.3), k + 0.04, z + 0.3),
          f.v(b + (i < n - 1 ? 0 : 0.3), k + 0.04, z - d),
          f.v(a - (i ? 0 : 0.3), h + 0.04, z - d),
          rc,
          Q.mat(34, b - a, d),
        );
      }
      const [a, h] = q[0],
        [b, k] = q[n];
      F.quad(f.v(a, 0, z - d), f.v(a, 0, z), f.v(a, h, z), f.v(a, h, z - d), shadeOf(c, 0.86), m(d, h));
      F.quad(f.v(b, 0, z), f.v(b, 0, z - d), f.v(b, k, z - d), f.v(b, k, z), shadeOf(c, 0.92), m(d, k));
    },
    bang(X, f, at, r, [, s, y0, y1, w, n, bg, fg, z = 1.2, wood = '#a9792f']) {
      const g = TN.kit.frameAt(...f.v(at(s), 0, z), f.ry + Math.PI / 2),
        bx = TN.kit.bx;
      bx(X.B, g, w, y1 - y0, 0.4, bg, 0, (y0 + y1) / 2, 0);
      for (const k of [-w * 0.3, w * 0.3]) bx(X.B, g, 0.15, y0, 0.15, wood, k, y0 / 2, 0);
      for (const k of [0, 1])
        mark(
          X,
          TN.kit.frameAt(...f.v(at(s), 0, z), f.ry + Math.PI / 2 + k * Math.PI),
          0,
          (y0 + y1) / 2,
          0.21,
          w - 0.16,
          y1 - y0 - 0.16,
          n,
          bg,
          fg,
        );
    }, // bảng đứng quay mặt dọc theo đường
    tru(X, f, at, r, [, s, z, h, c = '#a9aeb0', w = 0.07]) {
      TN.kit.bx(X.B, f, w, h, w, c, at(s), h / 2, z);
    },
    mai(X, f, at, r, [, a, b, z0, y0, z1, y1, c, e], span) {
      const [x0, x1] = span(a, b);
      if (e)
        for (const x of [x0 + 0.15, x1 - 0.15]) {
          const A = f.v(x, y0 - 0.1, z0 - 0.1),
            C = f.v(x, y0 - 0.1, z1),
            E = f.v(x, y1 - 0.12, z1);
          X.F.quad(A, C, E, E, e);
          X.F.quad(C, A, E, E, e);
        }
      X.F.quad(f.v(x0, y0, z0), f.v(x1, y0, z0), f.v(x1, y1, z1), f.v(x0, y1, z1), c, TN.kit.mat(34, x1 - x0, Math.abs(z1 - z0)));
    },
    da(X, f, at, r, [, a, b, y0, y1, z, n, c, tw, th], span) {
      skin(X, f, ...span(a, b), y0, y1, z, n, c, tw, th);
    },
    hien(X, f, at, r, [, a, b, t, y, o, c, c2], span) {
      hien(X, f, ...span(a, b), [t, y, o, c, c2], r);
    },
    san(X, f, at, r, [, a, b, z0, z1, c, y = 0.08], span) {
      const [x0, x1] = span(a, b);
      X.D.quad(f.v(x0, y, z1), f.v(x1, y, z1), f.v(x1, y, z0), f.v(x0, y, z0), c, [0, 0, (x1 - x0) / 6, (z1 - z0) / 6]);
    },
    co(X, f, at, r, [, a, b, z0, z1], span) {
      const [x0, x1] = span(a, b);
      X.B.quad(f.v(x0, 0.1, z1), f.v(x1, 0.1, z1), f.v(x1, 0.1, z0), f.v(x0, 0.1, z0), '#4f9a34');
      for (let i = 0; i < 26; i++) {
        const x = x0 + r() * (x1 - x0 - 0.5),
          z = z0 + r() * (z1 - z0 - 0.3);
        X.B.quad(
          f.v(x, 0.105, z + 0.3),
          f.v(x + 0.5, 0.105, z + 0.3),
          f.v(x + 0.5, 0.105, z),
          f.v(x, 0.105, z),
          i % 2 ? '#5aa83c' : '#458a2e',
        );
      }
    }, // thảm cỏ nhân tạo
    bohoa(X, f, at, r, [, a, b, z0, z1, box], span) {
      const [x0, x1] = span(a, b),
        n = Math.max(2, Math.round((x1 - x0) / 0.72)),
        rows = Math.max(1, Math.round((z1 - z0) / 0.55));
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < n; i++) {
          const x = x0 + ((x1 - x0) * (i + 0.5)) / n + r() * 0.16 - 0.08,
            z = z0 + ((z1 - z0) * (j + 0.5)) / rows,
            h = 0.5 + r() * 0.34 + (rows - j) * 0.08,
            k = r() < 0.5 ? 24 : 25,
            tint = ['#cfc8cc', '#b9b2b8', '#e2dcde'][Math.floor(r() * 3)];
          if (r() < 0.22) continue;
          const g = TN.kit.frameAt(...f.v(x, 0, z), f.ry + (r() - 0.5) * 1.1);
          skin(X, g, -0.36, 0.36, box ? 0.3 : 0.06, (box ? 0.3 : 0.06) + h, 0, k, tint, 0, 0, 0.2);
          if (j === rows - 1 || r() < 0.4) {
            const q = TN.kit.frameAt(...f.v(x, 0, z), g.ry + 1.3);
            skin(X, q, -0.34, 0.34, box ? 0.3 : 0.06, (box ? 0.3 : 0.06) + h, 0, k, tint);
          }
        }
      if (box) TN.kit.bx(X.B, f, x1 - x0, 0.42, 0.5, '#b98a58', (x0 + x1) / 2, 0.24, z1);
    }, // bó hoa bày bán trên lề
    mo(X, f, at, r, [, a, b, y0, y1, z, c], span) {
      const [x0, x1] = span(a, b),
        bx = TN.kit.bx;
      X.F.quad(f.v(x0, y0, z - 0.05), f.v(x1, y0, z - 0.05), f.v(x1, y1, z - 0.05), f.v(x0, y1, z - 0.05), '#2a241e');
      for (let y = y0; y <= y1 + 0.01; y += (y1 - y0) / 5) bx(X.B, f, x1 - x0, 0.04, 0.05, c, (x0 + x1) / 2, y, z);
      for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / Math.round((x1 - x0) / 0.6))
        bx(X.B, f, 0.04, y1 - y0, 0.05, c, x, (y0 + y1) / 2, z);
    },
    hoavan(X, f, at, r, [, a, b, z, c, y0, y1], span) {
      const [x0, x1] = span(a, b),
        bx = TN.kit.bx;
      bx(X.B, f, x1 - x0, y0, 0.16, '#e6e2d6', (x0 + x1) / 2, y0 / 2, z);
      skin(X, f, x0, x1, y0, y1, z, 'hoavan', c, 1.4);
      for (const x of [x0, x1]) {
        bx(X.B, f, 0.32, y1 + 0.2, 0.32, '#e9e8e4', x, (y1 + 0.2) / 2, z);
        bx(X.B, f, 0.4, 0.08, 0.4, '#f4f3ee', x, y1 + 0.24, z);
      }
    }, // hàng rào sắt uốn, trụ ốp gạch trắng
    song(X, f, at, r, [, a, b, z, h, c, st = 0.19], span) {
      const [x0, x1] = span(a, b),
        bx = TN.kit.bx;
      for (let x = x0; x <= x1 + 0.01; x += st) bx(X.B, f, st > 0.4 ? 0.1 : 0.06, h, 0.05, c, x, h / 2 + 0.08, z);
      for (const y of [0.25, h - 0.15]) bx(X.B, f, x1 - x0, 0.07, 0.06, c, (x0 + x1) / 2, y, z);
    },
    b40(X, f, at, r, [, a, b, y0, y1, z, c], span) {
      const [x0, x1] = span(a, b),
        bx = TN.kit.bx;
      skin(X, f, x0, x1, y0, y1, z, 'luoi', c, 1.2, 1.2);
      for (const y of [y0, y1]) bx(X.B, f, x1 - x0, 0.06, 0.06, shadeOf(c, 0.8), (x0 + x1) / 2, y, z);
      for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / Math.max(1, Math.round((x1 - x0) / 1.7)))
        bx(X.B, f, 0.07, y1, 0.07, shadeOf(c, 0.8), x, y1 / 2, z);
    },
    gheda(X, f, at, r, [, s, z, c = '#dedbd2']) {
      const x = at(s),
        { B } = X,
        bx = TN.kit.bx;
      bx(B, f, 1.25, 0.09, 0.62, c, x, 0.72, z);
      for (const k of [-0.42, 0.42]) bx(B, f, 0.16, 0.7, 0.4, shadeOf(c, 0.88), x + k, 0.36, z);
      for (const o of [-0.72, 0.72]) {
        bx(B, f, 1.3, 0.08, 0.36, c, x, 0.43, z + o);
        bx(B, f, 1.3, 0.42, 0.08, c, x, 0.72, z + o + Math.sign(o) * 0.17);
        for (const k of [-0.45, 0.45]) bx(B, f, 0.13, 0.42, 0.3, shadeOf(c, 0.85), x + k, 0.21, z + o);
      }
    }, // bộ bàn ghế đá
    mnq(X, f, at, r, [, a, b, z], span) {
      const [x0, x1] = span(a, b),
        { B } = X,
        n = Math.max(2, Math.round((x1 - x0) / 0.8));
      for (let i = 0; i < n; i++) {
        const x = x0 + ((x1 - x0) * (i + 0.5)) / n,
          c = ['#f1f2f0', '#c43a34', '#23262a', '#2f3640', '#f4f4f2'][i % 5],
          bx = TN.kit.bx;
        bx(B, f, 0.05, 1.1, 0.05, '#8b9194', x, 0.55, z);
        bx(B, f, 0.36, 0.62, 0.2, c, x, 1.42, z);
        for (const k of [-0.26, 0.26]) bx(B, f, 0.16, 0.26, 0.18, c, x + k, 1.58, z);
        bx(B, f, 0.1, 0.12, 0.1, '#d8c8b4', x, 1.8, z);
      }
    },
    thung(X, f, at, r, [, s, z, c, h = 0.9, w = 0.6]) {
      const p = f.v(at(s), h / 2 + 0.06, z);
      X.B.add(TREES.trunk, c, M4(p[0], p[1], p[2], 0, w * 4, h, w * 4));
      for (const k of [0.28, 0.66]) {
        const q = f.v(at(s), h * k + 0.06, z);
        X.B.add(TREES.trunk, shadeOf(c, 0.8), M4(q[0], q[1], q[2], 0, w * 4.2, 0.06, w * 4.2));
      }
    },
    xop(X, f, at, r, [, s, z, c = '#e9e6dc', n = 3]) {
      for (let i = 0; i < n; i++) {
        TN.kit.bx(X.B, f, 0.72, 0.34, 0.46, i % 2 ? c : shadeOf(c, 0.94), at(s) + (i % 2) * 0.05, 0.25 + i * 0.36, z);
        TN.kit.bx(X.B, f, 0.73, 0.06, 0.47, '#d8983a', at(s) + (i % 2) * 0.05, 0.25 + i * 0.36, z);
      }
    },
    tu(X, f, at, r, [, s, z, c, fg, n, w = 1.5]) {
      const x = at(s),
        { B } = X,
        bx = TN.kit.bx;
      bx(B, f, w, 0.75, 0.7, c, x, 0.55, z);
      for (const a of [-w / 2 + 0.03, w / 2 - 0.03])
        for (const k of [-0.33, 0.33]) bx(B, f, 0.05, 1.75, 0.05, '#d5dadb', x + a, 0.95, z + k);
      bx(B, f, w - 0.06, 0.7, 0.6, '#a9c0c2', x, 1.28, z);
      for (let i = 0; i < 5; i++)
        bx(
          B,
          f,
          0.22,
          0.16,
          0.3,
          ['#c8762a', '#e8d8b0', '#a8482a', '#7fa63a', '#f0e6d0'][i],
          x - w / 2 + 0.22 + (i * (w - 0.3)) / 5,
          1.02,
          z + 0.05,
        );
      bx(B, f, w + 0.06, 0.06, 0.76, '#dfe4e4', x, 1.8, z);
      for (const k of [-w / 2 + 0.2, w / 2 - 0.2]) bx(B, f, 0.07, 0.2, 0.2, '#1d1e20', x + k, 0.1, z + 0.2);
      mark(X, f, x, 0.58, z + 0.37, w - 0.1, 0.66, n, c, fg);
      for (const k of [-1, 1]) {
        const g = TN.kit.frameAt(...f.v(x + k * (w / 2 + 0.01), 0, z), f.ry + (k * Math.PI) / 2);
        mark(X, g, 0, 0.58, 0.01, 0.66, 0.6, n, c, fg);
      }
    }, // tủ kính bán đồ ăn
    hu(X, f, at, r, [, s, z, w = 1.5]) {
      const x = at(s);
      for (let i = 0; i < 6; i++) {
        const p = f.v(x - w / 2 + 0.15 + (i * w) / 6, 1.32, z);
        X.B.add(TREES.trunk, ['#c8401f', '#d8702a', '#b5301f', '#e0903a'][i % 4], M4(p[0], p[1], p[2], 0, 0.85, 0.26, 0.85));
        const q = f.v(x - w / 2 + 0.15 + (i * w) / 6, 1.48, z);
        X.B.add(TREES.trunk, ['#c43c2f', '#3fae7a'][i % 2], M4(q[0], q[1], q[2], 0, 0.9, 0.07, 0.9));
      }
    }, // hũ đồ chua
    pin(X, f, at, r, [, a, b, y, z], span) {
      const [x0, x1] = span(a, b),
        n = Math.max(1, Math.round((x1 - x0) / 1.1)),
        w = (x1 - x0) / n;
      for (let i = 0; i < n; i++)
        X.B.quad(
          f.v(x0 + i * w + 0.05, y, z),
          f.v(x0 + (i + 1) * w - 0.05, y, z),
          f.v(x0 + (i + 1) * w - 0.05, y + 0.7, z - 1.3),
          f.v(x0 + i * w + 0.05, y + 0.7, z - 1.3),
          '#28384a',
        );
    },
    bat(X, f, at, r, [, a, b, y0, y1, z0, z1, c1, c2], span) {
      const [x0, x1] = span(a, b),
        n = Math.round((x1 - x0) / 0.17),
        w = (x1 - x0) / n;
      for (let i = 0; i < n; i++) {
        const u = x0 + i * w,
          v = u + w,
          c = i % 2 ? c2 : c1,
          m = 0.5,
          yy = y0 + (y1 - y0) * m - 0.12,
          zz = z1 + (z0 - z1) * m,
          P = [f.v(u, y0, z1), f.v(v, y0, z1), f.v(v, yy, zz), f.v(u, yy, zz), f.v(v, y1, z0), f.v(u, y1, z0)];
        X.B.quad(P[0], P[1], P[2], P[3], c);
        X.B.quad(P[3], P[2], P[4], P[5], c);
        X.B.quad(P[1], P[0], P[3], P[2], shadeOf(c, 0.7));
        X.B.quad(P[2], P[3], P[5], P[4], shadeOf(c, 0.7));
      }
      TN.kit.bx(X.B, f, x1 - x0, 0.05, 0.05, '#c9ced0', (x0 + x1) / 2, y0, z1);
      for (const x of [x0 + 0.05, x1 - 0.05]) TN.kit.bx(X.B, f, 0.05, y0, 0.05, '#a9b1b3', x, y0 / 2, z1);
    }, // tấm bạt sọc xanh trắng kéo xéo
    bien(X, f, at, r, [, a, b, y0, y1, z], span) {
      const [x0, x1] = span(a, b),
        bx = TN.kit.bx,
        { B, F } = X;
      F.quad(f.v(x0, y0, z), f.v(x1, y0, z), f.v(x1, y1, z), f.v(x0, y1, z), '#c3cacd', TN.kit.mat(37, x1 - x0, y1 - y0));
      for (let y = y0; y <= y1 + 0.01; y += (y1 - y0) / 3) bx(B, f, x1 - x0, 0.07, 0.08, '#8b9498', (x0 + x1) / 2, y, z + 0.05);
      for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 4) bx(B, f, 0.07, y1 - y0, 0.08, '#8b9498', x, (y0 + y1) / 2, z + 0.05);
    }, // khung bảng hiệu bỏ trống
    phu(X, f, at, r, [, s, z, k = 'vaido']) {
      const x = at(s),
        g = TN.kit.frameAt(...f.v(x, 0, z), f.ry);
      TN.kit.moto(X.B, g, 0, 0, 0, '#23262a');
      for (const [q, o] of [
        [g, 0.42],
        [TN.kit.frameAt(...f.v(x, 0, z), f.ry + Math.PI), 0.42],
      ])
        skin(X, q, -0.95, 0.95, 0.35, 1.2, o, k, '#ffffff', 1, 0, 0.1);
      const A = g.v(-0.95, 1.2, 0.42),
        b = g.v(0.95, 1.2, 0.42),
        u = g.v(0.95, 1.2, -0.42),
        v = g.v(-0.95, 1.2, -0.42);
      X.B.quad(A, b, u, v, k === 'vaido' ? '#b52a22' : '#c3cacd');
    }, // xe máy phủ khăn
    du(X, f, at, r, [, s, z, c]) {
      const p = f.v(at(s), 1.75, z);
      X.B.add(TREES.cone, c, M4(p[0], p[1], p[2], 0, 0.3, 1.5, 0.3));
      TN.kit.bx(X.B, f, 0.05, 2.6, 0.05, '#c9ced0', at(s), 1.3, z);
    }, // dù xếp lại
    bpole(X, f, at, r, [, s, y, z]) {
      const x = at(s),
        bx = TN.kit.bx;
      for (let i = 0; i < 8; i++)
        bx(X.B, f, 0.2, 0.09, 0.2, ['#f4f4f2', '#c8302a', '#f4f4f2', '#2f5fc0'][i % 4], x, y + i * 0.09, z);
      for (const k of [-0.06, 0.76]) bx(X.B, f, 0.24, 0.07, 0.24, '#c3c9cb', x, y + k, z);
    },
    dong(X, f, at, r, [, a, b, z0, z1], span) {
      const [x0, x1] = span(a, b);
      for (let i = 0; i < 130; i++) {
        const u = r(),
          x = x0 + r() * (x1 - x0),
          z = z1 - u * (z1 - z0),
          h = 0.18 + u * 1.15 * r(),
          c = ['#2f55a0', '#4f8f3a', '#c9b83a', '#b5403a', '#c3c9d0', '#5f6f9a', '#7fa8c0', '#3a4478', '#8f96a4', '#4a5a8a'][
            Math.floor(r() * 10)
          ],
          p = f.v(x, h, z);
        i % 2
          ? X.B.add(TREES.blob, c, M4(p[0], p[1], p[2], r() * 3, 0.11 + r() * 0.13, 0.08 + r() * 0.09, 0.15))
          : TN.kit.bx(X.B, f, 0.16 + r() * 0.2, 0.12 + r() * 0.16, 0.22, c, x, h, z);
      }
      for (let i = 0; i < 9; i++) {
        const x = x0 + r() * (x1 - x0),
          z = z0 + 0.3 + r() * 0.5;
        TN.kit.bx(X.B, f, 0.035, 1.5, 0.035, ['#e8c23a', '#3f8fd0', '#d8483b', '#e9ecee'][i % 4], x, 0.95, z);
        TN.kit.bx(X.B, f, 0.34, 0.22, 0.08, ['#c9a45a', '#5fae3a', '#3f8fd0'][i % 3], x, 1.72, z);
      }
    }, // chổi, thau nhựa, đồ gia dụng chất đống
    bagac(X, f, at, r, [, s, z]) {
      const x = at(s),
        { B } = X,
        bx = TN.kit.bx;
      bx(B, f, 1.7, 0.1, 1, '#8a6a45', x, 0.62, z);
      for (const k of [-0.46, 0.46]) bx(B, f, 1.7, 0.26, 0.05, '#7a5a3a', x, 0.8, z + k);
      for (let i = 0; i < 4; i++)
        bx(B, f, 0.62, 0.26, 0.5, ['#d8c8a8', '#ece8dc', '#c9b48a'][i % 3], x - 0.45 + (i % 2) * 0.8, 0.82 + (i >> 1) * 0.27, z);
      for (const [a, b] of [
        [-0.5, 0.56],
        [-0.5, -0.56],
        [1.2, 0],
      ]) {
        const p = f.v(x + a, 0.32, z + b);
        B.add(TREES.blob, '#1c1d1f', M4(p[0], p[1], p[2], f.ry + Math.PI / 2, 0.07, 0.32, 0.32));
      }
      bx(B, f, 1, 0.05, 0.05, '#4a5a6a', x + 1.05, 0.7, z);
      bx(B, f, 0.05, 0.5, 0.05, '#4a5a6a', x + 1.3, 0.8, z);
    }, // xe ba gác chở bao
    bonco(X, f, at, r, [, a, b, y, z, c], span) {
      const [x0, x1] = span(a, b);
      skin(X, f, x0, x1, y, y + 0.8, z, 'consong', c, 1.7);
      TN.kit.bx(X.B, f, x1 - x0 + 0.1, 0.08, 0.22, shadeOf(c, 1.05), (x0 + x1) / 2, y + 0.83, z);
    }, // lan can con song
    mark(X, f, at, r, [, a, b, y0, y1, z, n, bg, fg], span) {
      const [x0, x1] = span(a, b);
      mark(X, f, (x0 + x1) / 2, (y0 + y1) / 2, z, x1 - x0, y1 - y0, n, bg, fg);
    },
    nhan(X, f, at, r, [, a, b, y0, y1, z, c]) {
      TN.kit.bx(X.B, f, Math.abs(at(a) - at(b)), y1 - y0, 0.06, c, (at(a) + at(b)) / 2, (y0 + y1) / 2, z);
    },
    // cửa sổ: [đầu, cuối, các cao độ tâm, z, cao, số ô mỗi tầng]
    wins(X, f, at, r, [, a, b, ys, z, hh = 1.5, n = 2], span) {
      const [x0, x1] = span(a, b),
        { B } = X,
        bx = TN.kit.bx,
        ww = (x1 - x0) / n;
      for (const y of ys)
        for (let i = 0; i < n; i++) {
          const x = x0 + ww * (i + 0.5),
            w = Math.min(1.7, ww * 0.66);
          bx(B, f, w + 0.16, hh + 0.16, 0.08, '#eceae4', x, y, z + 0.02);
          bx(B, f, w, hh, 0.06, ['#4f6472', '#5b7480', '#46586a'][(i + (y | 0)) % 3], x, y, z + 0.06);
          bx(B, f, 0.06, hh, 0.06, '#e3e1da', x, y, z + 0.1);
          bx(B, f, w, 0.05, 0.06, '#e3e1da', x, y + hh * 0.2, z + 0.1);
        }
    },
    balc(X, f, at, r, [, a, b, y, z, c], span) {
      const [x0, x1] = span(a, b),
        { B } = X,
        bx = TN.kit.bx,
        m = (x0 + x1) / 2,
        w = x1 - x0;
      bx(B, f, w, 0.16, z + 0.9, shadeOf(c, 0.86), m, y, z / 2 - 0.3);
      bx(B, f, w, 0.08, 0.1, c, m, y + 0.95, z);
      bx(B, f, w, 0.06, 0.08, c, m, y + 0.2, z);
      for (let x = x0 + 0.05; x <= x1; x += Math.max(0.16, w / 24)) bx(B, f, 0.05, 0.8, 0.05, c, x, y + 0.56, z);
      for (const x of [x0 + 0.08, x1 - 0.08]) bx(B, f, 0.16, 1.05, 0.16, c, x, y + 0.5, z);
    },
    blk(X, f, at, r, [, a, b, y, z, d, c, cell = 32, y0 = 0], span) {
      const [x0, x1] = span(a, b),
        Q = TN.kit;
      y0 || d < 0.3
        ? Q.bx(X.B, f, x1 - x0, y - y0, d, c, (x0 + x1) / 2, (y + y0) / 2, z - d / 2 + (d < 0.3 ? 0.06 : 0))
        : Q.shell(X.F, f, x0, x1, z - d, z, 0, y, c, '#a7a399', true, cell);
    },
    stair(X, f, at, r, [, a, b, y, c], span) {
      const [x0, x1] = span(a, b),
        n = 9;
      for (let i = 0; i < n; i++)
        TN.kit.bx(
          X.B,
          f,
          x1 - x0,
          (y * (n - i)) / n,
          0.3,
          i % 2 ? c : shadeOf(c, 1.12),
          (x0 + x1) / 2,
          (y * (n - i)) / n / 2,
          0.3 + i * 0.26,
        );
      for (const x of [x0 - 0.05, x1 + 0.05])
        for (let i = 0; i < n; i += 2) TN.kit.bx(X.B, f, 0.06, 0.9, 0.06, '#4a4f53', x, (y * (n - i)) / n + 0.45, 0.3 + i * 0.26);
    },
    picket(X, f, at, r, [, a, b, z, c], span) {
      const [x0, x1] = span(a, b);
      for (let x = x0; x < x1; x += 0.24) TN.kit.bx(X.B, f, 0.11, 1.35, 0.04, x % 1 < 0.3 ? shadeOf(c, 0.85) : c, x, 0.7, z);
      for (const y of [0.4, 1.1]) TN.kit.bx(X.B, f, x1 - x0, 0.07, 0.04, shadeOf(c, 0.8), (x0 + x1) / 2, y, z - 0.04);
    },
    tarp(X, f, at, r, [, a, b, y, z0, z1, c], span) {
      const [x0, x1] = span(a, b);
      tarp(X, f, x0, x1, z0, z1, y, c);
    },
    ybox(X, f, at, r, [, a, b, z], span) {
      const [x0, x1] = span(a, b),
        n = Math.max(1, Math.round((x1 - x0) / 1.3));
      for (let i = 0; i < n; i++)
        for (let y = 0; y < 4; y++)
          TN.kit.bx(
            X.B,
            f,
            (x1 - x0) / n - 0.06,
            0.36,
            0.9,
            y % 2 ? '#d8a02a' : '#e2ad38',
            x0 + ((x1 - x0) * (i + 0.5)) / n,
            0.2 + y * 0.38,
            z,
          );
    },
    rolls(X, f, at, r, [, a, b, z], span) {
      const [x0, x1] = span(a, b);
      for (let x = x0; x < x1; x += 0.3) {
        const h = 1.7 + r() * 0.7;
        TN.kit.bx(
          X.B,
          f,
          0.22,
          h,
          0.22,
          ['#b9c0c4', '#d5d9da', '#8fa9b8', '#c9b48a'][Math.floor(r() * 4)],
          x,
          h / 2,
          z + r() * 0.3,
        );
      }
    },
    eggs(X, f, at, r, [, s, z]) {
      TN.kit.bx(X.B, f, 1.2, 0.06, 0.8, '#8a6a45', at(s), 0.78, z);
      for (const k of [-0.5, 0.5]) TN.kit.bx(X.B, f, 0.06, 0.75, 0.6, '#6f5538', at(s) + k, 0.38, z);
      for (let i = 0; i < 18; i++) {
        const p = f.v(at(s) - 0.5 + (i % 6) * 0.2, 0.87, z - 0.22 + Math.floor(i / 6) * 0.2);
        X.B.add(TN.kit.NUT, i % 4 ? '#c98a62' : '#dba27a', M4(p[0], p[1], p[2], 0, 0.09, 0.08, 0.09));
      }
    },
    hats(X, f, at, r, [, a, b], span) {
      const [x0, x1] = span(a, b);
      for (let i = 0; i < 16; i++) {
        const p = f.v(x0 + r() * (x1 - x0), 1.75 + r() * 0.8, 0.9 + r() * 1.1);
        X.B.add(
          TREES.cone,
          ['#e6dcc0', '#d8c79a', '#f0ead6', '#d8b48a', '#cfc4a4'][i % 5],
          M4(p[0], p[1], p[2], 0, 0.2, 0.17, 0.2),
        );
      }
    },
    pots(X, f, at, r, [, a, b, y, z], span) {
      const [x0, x1] = span(a, b),
        n = Math.max(2, Math.round((x1 - x0) / 1.1));
      for (let i = 0; i <= n; i++) {
        const p = f.v(x0 + ((x1 - x0) * i) / n, y, z - 0.25);
        X.B.add(TREES.trunk, '#b9a08a', M4(p[0], p[1] + 0.22, p[2], 0, 1.1, 0.3, 1.1));
        TN.kit.crown(p[0], p[1] + 0.5, p[2], 0.42, 0.7, 3, ['#6f9c3f', '#8ab04a', '#5a8a3c'], r);
      }
    },
    quilt(X, f, at, r, [, a, b, y0, y1, z, c, k], span) {
      const [x0, x1] = span(a, b),
        { B } = X,
        P = (x, y, o) => f.v(x, y, z + o);
      X.F.quad(P(x0, y0, 0.06), P(x1, y0, -0.04), P(x1, y1, 0), P(x0, y1, 0), c, TN.kit.mat(39, 1, 1));
      for (let i = 0; i < (x1 - x0) * (y1 - y0) * 5; i++) {
        const x = x0 + 0.12 + r() * (x1 - x0 - 0.24),
          y = y0 + 0.12 + r() * (y1 - y0 - 0.24),
          s = 0.07 + r() * 0.1,
          o = 0.075;
        B.quad(P(x - s, y, o), P(x, y - s, o), P(x + s, y, o), P(x, y + s, o), k[i % k.length]);
      }
    }, // vải hoa phơi trên ban công
    hong(X, f, at, r, [, s, y, d]) {
      const x = at(s),
        { B } = X,
        bx = TN.kit.bx;
      for (let z = -2.5; z > -d + 1; z -= 3.4) {
        bx(B, f, 0.1, 1.7, 1.9, '#dfe8e2', x, y, z);
        bx(B, f, 0.14, 1.5, 1.7, '#46606a', x, y, z);
        bx(B, f, 0.18, 0.06, 1.7, '#dfe8e2', x, y + 0.2, z);
        for (let k = -0.6; k < 0.9; k += 0.5) bx(B, f, 0.12, 0.3, 0.28, '#3f7a70', x, y + 1.4, z + k);
      }
      bx(B, f, 0.5, 0.18, d, '#4fa090', x, 4.5, -d / 2);
    }, // cửa sổ hông nhà nhìn ra lối vào chợ
    post(X, f, at, r, [, s, y, z, c]) {
      TN.kit.bx(X.B, f, 0.5, y, 0.5, c, at(s), y / 2, z);
    },
    stripe(X, f, at, r, [, a, b, y0, y1, z, c], span) {
      const [x0, x1] = span(a, b);
      for (let y = y0 + 0.25; y < y1; y += 0.62) TN.kit.bx(X.B, f, x1 - x0, 0.28, 0.04, c, (x0 + x1) / 2, y, z + 0.03);
    },
    tinsel(X, f, at, r, [, a, b], span) {
      const [x0, x1] = span(a, b);
      for (let i = 0; i < 46; i++) {
        const p = f.v(x0 + r() * (x1 - x0), 0.5 + r() * 2, 1 + r() * 0.7);
        X.B.add(
          TN.kit.NUT,
          ['#d8483b', '#e2703a', '#8a4ac0', '#e2b43a', '#c83a7a', '#4a6fd0'][i % 6],
          M4(p[0], p[1], p[2], 0, 0.13, 0.24, 0.13),
        );
      }
    },
    tyres(X, f, at, r, [, a, b, z], span) {
      const [x0, x1] = span(a, b);
      for (let x = x0; x < x1; x += 0.34)
        for (const y of [0.36, 1.02]) {
          const p = f.v(x, y, z);
          X.B.add(TREES.blob, '#1c1d1f', M4(p[0], p[1], p[2], f.ry, 0.13, 0.34, 0.34));
        }
    },
    sacks(X, f, at, r, [, a, b, z], span) {
      const [x0, x1] = span(a, b);
      for (let x = x0 + 0.4; x < x1; x += 0.8)
        for (let y = 0; y < 4; y++)
          TN.kit.bx(
            X.B,
            f,
            0.74,
            0.22,
            0.5,
            ['#ece8dc', '#d8c8a8', '#dfe3d8', '#e2b43a'][Math.floor(r() * 4)],
            x + r() * 0.06,
            0.13 + y * 0.23,
            z + r() * 0.1,
          );
    },
    eave(X, f, at, r, [, a, b, y, d, c], span) {
      const [x0, x1] = span(a, b);
      TN.kit.hip(X.F, f, (x0 + x1) / 2, -d / 2, x1 - x0 + 1.4, d + 1.4, y, 1.7, c);
    },
    cover(X, f, at, r, [, s, z]) {
      const x = at(s),
        P = (u, y, v) => f.v(x + u, y, z + v),
        c = ['#6f7478', '#7d8286', '#62676b'],
        n = [
          [-2.2, 0.5],
          [-2, 0.95],
          [-1.1, 1.1],
          [-0.6, 1.62],
          [1, 1.62],
          [1.7, 1.05],
          [2.1, 0.9],
          [2.25, 0.4],
        ];
      for (let i = 0; i < n.length - 1; i++) {
        const [a, h] = n[i],
          [b, k] = n[i + 1];
        X.B.quad(P(a, h, 0.85), P(b, k, 0.85), P(b, k, -0.85), P(a, h, -0.85), c[i % 3]);
        X.B.quad(P(a, 0.06, 1), P(b, 0.06, 1), P(b, k, 0.85), P(a, h, 0.85), c[(i + 1) % 3]);
        X.B.quad(P(b, 0.06, -1), P(a, 0.06, -1), P(a, h, -0.85), P(b, k, -0.85), c[(i + 1) % 3]);
      }
      for (const [u, h, k] of [
        [-2.2, 0.5, -1],
        [2.25, 0.4, 1],
      ])
        k > 0
          ? X.B.quad(P(u, 0.06, 1), P(u, 0.06, -1), P(u, h, -0.85), P(u, h, 0.85), c[2])
          : X.B.quad(P(u, 0.06, -1), P(u, 0.06, 1), P(u, h, 0.85), P(u, h, -0.85), c[2]);
    }, // xe hơi phủ bạt
    moto(X, f, at, r, [, a, b, z]) {
      const n = Math.max(1, Math.round(Math.abs(a - b) / 0.8));
      for (let i = 0; i < n; i++)
        TN.kit.moto(X.B, f, at(a + ((b - a) * (i + 0.5)) / n), z, r() * 0.4 - 0.2, MOTO[Math.floor(r() * 4)]);
    },
    umb(X, f, at, r, [, s, z, c]) {
      TN.kit.umbrella(X.B, f, at(s), z, c);
    },
    tbl(X, f, at, r, [, s, z, c]) {
      TN.kit.tableSet(X.B, f, at(s), z, c, r);
    },
    person(X, f, at, r, [, s, z]) {
      const p = f.v(at(s), 0.06, z);
      person(X.B, p[0], p[1], p[2], r() * 6, CLOTHES[Math.floor(r() * 7)]);
    },
    chair(X, f, at, r, [, s, z, c]) {
      const x = at(s),
        { B } = X,
        bx = TN.kit.bx;
      bx(B, f, 0.5, 0.06, 0.5, c, x, 0.44, z);
      bx(B, f, 0.5, 0.5, 0.06, c, x, 0.7, z - 0.24);
      for (const [a, b] of [
        [-0.2, -0.2],
        [0.2, -0.2],
        [-0.2, 0.2],
        [0.2, 0.2],
      ])
        bx(B, f, 0.05, 0.44, 0.05, c, x + a, 0.22, z + b);
    },
    bench(X, f, at, r, [, s, z, c, n]) {
      const x = at(s),
        { B } = X,
        bx = TN.kit.bx;
      bx(B, f, 1.6, 0.1, 0.45, c, x, 0.46, z);
      bx(B, f, 1.6, 0.5, 0.09, c, x, 0.78, z - 0.22);
      for (const k of [-0.6, 0.6]) bx(B, f, 0.14, 0.46, 0.4, c, x + k, 0.23, z);
      if (n) mark(X, f, x, 0.8, z - 0.16, 1.4, 0.34, n, c, '#3a3f44');
    },
    pot(X, f, at, r, [, s, z]) {
      const p = f.v(at(s), 0, z);
      X.B.add(TREES.trunk, ['#b9b4a6', '#a5603a', '#e2dfd4'][Math.floor(r() * 3)], M4(p[0], p[1] + 0.25, p[2], 0, 1.7, 0.5, 1.7));
      TN.kit.crown(p[0], p[1] + 0.55, p[2], 0.42, 0.7, 3, ['#5f8f3a', '#7fa648', '#4d7a2e'], r);
    },
    bush(X, f, at, r, [, s, z, k]) {
      const p = f.v(at(s), 0, z);
      TN.kit.crown(p[0], p[1] + 0.3, p[2], 0.8 * k, 1.5 * k, 6, ['#5f8f3a', '#7fa648', '#4d7a2e'], r);
    },
    planter(X, f, at, r, [, s, z]) {
      const p = f.v(at(s), 0, z);
      X.B.add(TREES.trunk, '#a88a5a', M4(p[0], p[1] + 0.3, p[2], 0, 4.6, 0.6, 4.6));
      TN.kit.crown(p[0], p[1] + 0.7, p[2], 0.7, 1.4, 5, ['#6f9c3f', '#8ab04a'], r);
    },
    tree(X, f, at, r, [, s, z, R]) {
      const x = at(s);
      for (const [a, b, k] of [
        [0, 0, 2.6],
        [0.3, 0.2, 1.9],
        [-0.3, -0.15, 2],
        [0.08, -0.3, 1.8],
      ]) {
        const v = f.v(x + a, 2.2, z + b);
        X.B.add(TREES.trunk, '#6d5f4e', M4(v[0], v[1], v[2], 0, k, 5, k));
      }
      for (const [a, y, b, k] of [
        [0, 5.4, 0, 1],
        [-0.6, 4.7, 0.3, 0.72],
        [0.6, 5, -0.2, 0.75],
        [0.1, 5, 0.55, 0.6],
        [0, 8, 0, 0.8],
      ]) {
        const v = f.v(x + a * R, y, z + b * R);
        TN.kit.crown(v[0], v[1], v[2], R * k, R * k * 0.85, 13, ['#3f6a2c', '#4d7a34', '#5a8a3c', '#6f9c3f'], r);
      }
    },
    sbtree(X, f, at, r, [, s, z, R]) {
      const v = f.v(at(s), 0, -z);
      TN.kit.plant(X.B, 'leaf', v[0], v[1], v[2], r);
      const u = f.v(at(s), 5.5, -z);
      TN.kit.crown(u[0], u[1], u[2], R * 0.8, R * 0.6, 10, ['#5f8f3a', '#7fa648'], r);
    },
    crate(X, f, at, r, [, s, z]) {
      for (let n = 0; n < 4; n++)
        TN.kit.bx(
          X.B,
          f,
          0.62,
          0.34,
          0.45,
          ['#d8a62a', '#c43c2f', '#3f7fae', '#3f8f5a'][Math.floor(r() * 4)],
          at(s) + (n % 2) * 0.68 - 0.34,
          0.2 + (n >> 1) * 0.35,
          z,
        );
    },
    goods(X, f, at, r, [, a, b, z], span) {
      const [x0, x1] = span(a, b);
      for (let x = x0 + 0.3; x < x1; x += 0.62)
        for (let y = 0; y < 2 + Math.floor(r() * 2); y++)
          TN.kit.bx(X.B, f, 0.5, 0.3, 0.4, GOODS[Math.floor(r() * 7)], x, 0.22 + y * 0.33, z + (r() - 0.5) * 0.2);
    },
    rack(X, f, at, r, [, a, b, z], span) {
      const [x0, x1] = span(a, b),
        { B } = X,
        bx = TN.kit.bx;
      bx(B, f, x1 - x0, 0.05, 0.05, '#8b9194', (x0 + x1) / 2, 2.1, z);
      for (let x = x0 + 0.2; x < x1; x += 0.4)
        bx(
          B,
          f,
          0.34,
          0.75,
          0.07,
          ['#c8484a', '#e8e4da', '#3f6fa8', '#d8a63a', '#4a4f58', '#8fb2d8'][Math.floor(r() * 6)],
          x,
          1.68,
          z,
        );
    },
    cart(X, f, at, r, [, s, z, c1, c2, n]) {
      const x = at(s),
        { B } = X,
        bx = TN.kit.bx;
      bx(B, f, 1.7, 0.85, 0.7, c2, x, 0.66, z);
      bx(B, f, 1.6, 0.6, 0.6, '#a9c6cc', x, 1.4, z);
      bx(B, f, 1.85, 0.09, 1, c1, x, 1.8, z);
      for (const k of [-0.6, 0.6]) bx(B, f, 0.08, 0.4, 0.4, '#1d1e20', x + k, 0.2, z + 0.3);
      for (let i = 0; i < 4; i++) bx(B, f, 0.3, 0.2, 0.3, GOODS[Math.floor(r() * 7)], x - 0.55 + i * 0.37, 1.25, z);
      if (n) mark(X, f, x, 0.68, z + 0.37, 1.6, 0.7, n, c2, /d8|e2|e6|df/.test(c2.slice(1, 3)) ? '#b5322c' : '#ffffff');
    },
    board(X, f, at, r, [, s, z, w, h, bg, fg, n]) {
      TN.kit.bx(X.B, f, w, h, 0.06, bg, at(s), 0.15 + h / 2, z);
      mark(X, f, at(s), 0.15 + h / 2, z + 0.05, w - 0.04, h - 0.04, n, bg, fg);
    },
    aboard(X, f, at, r, [, s, z, bg, fg, n]) {
      TN.kit.bx(X.B, f, 1.05, 1.4, 0.07, bg, at(s), 0.82, z);
      for (const k of [-0.45, 0.45]) TN.kit.bx(X.B, f, 0.05, 0.3, 0.3, '#5a5f62', at(s) + k, 0.12, z - 0.05);
      mark(X, f, at(s), 0.82, z + 0.05, 1, 1.34, n, bg, fg);
    },
    sign(X, f, at, r, [, a, b, y0, y1, n, bg, fg, z = 0.4], span) {
      const [x0, x1] = span(a, b);
      TN.kit.bx(X.B, f, x1 - x0, y1 - y0, 0.08, shadeOf(bg, 0.75), (x0 + x1) / 2, (y0 + y1) / 2, z - 0.05);
      if (y0 > 3)
        for (const x of [x0 + 0.2, x1 - 0.2]) TN.kit.bx(X.B, f, 0.06, y0 - 2.6, 0.06, '#6a7276', x, (y0 + 2.6) / 2, z - 0.1);
      mark(X, f, (x0 + x1) / 2, (y0 + y1) / 2, z, x1 - x0, y1 - y0, n, bg, fg);
    },
    pylon(X, f, at, r, [, s, y0, y1, w, n, bg, fg, z = 1.2]) {
      const x = at(s);
      TN.kit.bx(X.B, f, w, y1 - y0, 0.5, bg, x, (y0 + y1) / 2, z);
      for (const k of [-w * 0.32, w * 0.32]) TN.kit.bx(X.B, f, 0.16, y0, 0.16, '#c08a4a', x + k, y0 / 2, z);
      mark(X, f, x, (y0 + y1) / 2, z + 0.27, w - 0.2, y1 - y0 - 0.2, n, bg, fg);
      const g = TN.kit.frameAt(...f.v(x, 0, z), f.ry);
      for (const k of [-1, 1]) {
        const q = TN.kit.frameAt(...f.v(x + k * (w / 2 + 0.02), 0, z), f.ry + (k * Math.PI) / 2);
        mark(X, q, 0, (y0 + y1) / 2, 0.01, 0.46, y1 - y0 - 0.2, n, bg, fg);
      }
    },
    disc(X, f, at, r, [, s, y, R, c]) {
      const n = 20,
        x = at(s),
        P = i => f.v(x + Math.cos((i / n) * 6.2832) * R, y + Math.sin((i / n) * 6.2832) * R, 0.36);
      for (let i = 0; i < n; i++) X.B.quad(f.v(x, y, 0.36), P(i), P(i + 1), P(i + 1), c);
    },
    floods(X, f, at, r, [, a, b, y], span) {
      const [x0, x1] = span(a, b),
        n = Math.max(2, Math.round((x1 - x0) / 2.6));
      for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n,
          A = f.v(x, y, 0.2),
          C = f.v(x, y + 0.75, 1.5);
        X.B.quad(A, C, [C[0], C[1] + 0.06, C[2]], [A[0], A[1] + 0.06, A[2]], '#8f979a');
        X.B.quad(C, A, [A[0], A[1] + 0.06, A[2]], [C[0], C[1] + 0.06, C[2]], '#8f979a');
        TN.kit.bx(X.B, f, 0.34, 0.12, 0.3, '#7d8488', x, y + 0.76, 1.55);
        X.L.box(0.28, 0.03, 0.24, '#fff3d6', ...f.v(x, y + 0.69, 1.55), f.ry);
      }
    },
    cloth(X, f, at, r, [, a, b, y0, y1, z, c1, c2], span) {
      const [x0, x1] = span(a, b),
        n = Math.max(2, Math.round((x1 - x0) / (c2 ? 0.42 : 0.8))),
        w = (x1 - x0) / n,
        d = z > 1.3 && y1 > 2 ? 0.35 : 0;
      for (let i = 0; i < n; i++) {
        const u = x0 + i * w,
          v = u + w,
          c = c2 && i % 2 ? c2 : shadeOf(c1, c2 ? 1 : i % 2 ? 0.9 : 1),
          o = c2 ? 0 : i % 2 ? 0.05 : -0.05,
          P = [f.v(u, y0, z - o), f.v(v, y0, z + o), f.v(v, y1, z - d + o), f.v(u, y1, z - d - o)];
        X.F.quad(...P, c, TN.kit.mat(39, 1, 1));
      }
    },
    pipe(X, f, at, r, [, a, b, y, z], span) {
      const [x0, x1] = span(a, b);
      TN.kit.bx(X.B, f, x1 - x0, 0.16, 0.16, '#d6d9d6', (x0 + x1) / 2, y, z);
      for (const x of [x0 + 0.1, x1 - 0.1]) TN.kit.bx(X.B, f, 0.12, y, 0.12, '#c3c7c4', x, y / 2, z);
    },
    husk(X, f, at, r, [, a, b, z = 2.4, d = 1.1], span) {
      const [x0, x1] = span(a, b);
      for (let i = 0; i < 60; i++) {
        const p = f.v(x0 + r() * (x1 - x0), 0.09, z + r() * d);
        X.B.box(0.26, 0.06, 0.12, ['#9a5a34', '#b0683c', '#7f4a2c', '#c88a54'][i % 4], p[0], p[1], p[2], r() * 3);
      }
    }, // vỏ dừa phơi trên lề
    coco(X, f, at, r, [, s, z]) {
      for (let i = 0; i < 6; i++) {
        const p = f.v(at(s) + (i % 3) * 0.3 - 0.3, 0.2 + (i > 2 ? 0.22 : 0), z + (i > 2 ? 0.1 : 0));
        X.B.add(TN.kit.NUT, i % 2 ? '#8fa04a' : '#7a9040', M4(p[0], p[1], p[2], r() * 3, 0.17, 0.2, 0.17));
      }
    },
    bin(X, f, at, r, [, s, z]) {
      TN.kit.bx(X.B, f, 0.6, 0.95, 0.6, '#3f6a5a', at(s), 0.5, z);
      TN.kit.bx(X.B, f, 0.66, 0.08, 0.68, '#355a4c', at(s), 1, z);
    },
    bal(X, f, at, r, [, s, z]) {
      for (let i = 0; i < 9; i++) {
        const p = f.v(at(s) + (r() - 0.5) * 0.9, 0.7 + r() * 0.9, z + (r() - 0.5) * 0.5);
        X.B.add(
          TN.kit.NUT,
          ['#e07aa0', '#f0c4d4', '#d8483b', '#5fb0d8', '#e2c23a', '#7fc05a'][i % 6],
          M4(p[0], p[1], p[2], 0, 0.2),
        );
      }
    },
    tank(X, f, at, r, [, s, y, c]) {
      const p = f.v(at(s), y - 0.5, -4);
      X.B.add(TREES.trunk, c, M4(p[0], p[1] + 0.4, p[2], 0, 2.6, 0.9, 2.6));
    },
    ac(X, f, at, r, [, s, y, z = -1]) {
      TN.kit.bx(X.B, f, 0.85, 0.6, 0.3, '#e9ebea', at(s), y + 0.3, z);
      const p = f.v(at(s) - 0.1, y + 0.3, z + 0.16);
      X.B.add(TREES.blob, '#8b9194', M4(p[0], p[1], p[2], f.ry, 0.22, 0.22, 0.03));
    },
    stallbox(X, f, at, r, [, a, b, z], span) {
      const [x0, x1] = span(a, b),
        { B } = X,
        bx = TN.kit.bx,
        m = (x0 + x1) / 2,
        w = x1 - x0;
      bx(B, f, w, 0.85, 0.8, '#b8623a', m, 0.45, z);
      for (const x of [x0 + 0.05, x1 - 0.05]) for (const k of [-0.36, 0.36]) bx(B, f, 0.05, 1.2, 0.05, '#a9b1b3', x, 1.45, z + k);
      bx(B, f, w + 0.1, 0.06, 0.95, '#d6d2c6', m, 2.06, z);
      for (let i = 0; i < w / 0.5; i++)
        bx(B, f, 0.22, 0.5, 0.16, ['#b03a30', '#c8604a', '#8a2a24'][i % 3], x0 + 0.3 + i * 0.5, 1.6, z);
      mark(X, f, m, 1.05, z + 0.43, w * 0.8, 0.3, '150K – 200K – 250K', '#2a2622', '#e2604a');
    },
    fence(X, f, at, r, [, a, b, z, c], span) {
      const [x0, x1] = span(a, b),
        bx = TN.kit.bx,
        { B } = X;
      for (const y of [0.12, 0.8, 1.5]) bx(B, f, x1 - x0, 0.06, 0.06, c, (x0 + x1) / 2, y, z);
      for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / Math.max(2, Math.round((x1 - x0) / 1.4)))
        bx(B, f, 0.08, 1.55, 0.08, c, x, 0.78, z);
      for (let x = x0; x < x1; x += 0.16) bx(B, f, 0.02, 1.4, 0.02, '#a9b1ae', x, 0.8, z);
    },
    fold(X, f, at, r, [, a, b], span) {
      const [x0, x1] = span(a, b);
      for (let x = x0; x < x1; x += 0.22) TN.kit.bx(X.B, f, 0.09, 2.5, 0.06, '#9fae9f', x, 1.25, 0.12);
    },
    cols(X, f, at, r, [, a, b, n, c = '#dcd6c6'], span) {
      const [x0, x1] = span(a, b);
      for (let i = 0; i < n; i++) TN.kit.bx(X.B, f, 0.32, 2.8, 0.32, c, x0 + ((x1 - x0) * i) / (n - 1), 1.4, 0.2);
    },
    redcols(X, f, at, r, [, a, b, n], span) {
      EX.cols(X, f, at, r, [0, a, b, n, '#b5402f'], span);
    },
    round(X, f, at, r, [, s, y0, y1, c]) {
      const p = f.v(at(s), (y0 + y1) / 2, 0.1);
      X.B.add(TREES.trunk, c, M4(p[0], p[1], p[2], 0, 6.4, y1 - y0, 6.4));
    },
    check(X, f, at, r, [, s, y]) {
      for (let i = 0; i < y / 0.3; i++)
        for (const k of [0, 1])
          TN.kit.bx(X.B, f, 0.22, 0.3, 0.06, (i + k) % 2 ? '#a83a34' : '#f1efe8', at(s) - 0.11 + k * 0.22, 0.15 + i * 0.3, 0.2);
    },
    star(X, f, at, r, [, s, z, y]) {
      const x = at(s);
      TN.kit.bx(X.B, f, 0.08, y, 0.08, '#7d8488', x, y / 2, z);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 6.2832,
          l = 1.4 + (i % 2) * 0.5,
          A = f.v(x, y, z),
          C = f.v(x + Math.cos(a) * l, y + Math.sin(a) * l, z);
        for (const [p, q] of [
          [A, C],
          [C, A],
        ])
          X.B.quad(p, q, [q[0], q[1] + 0.03, q[2]], [p[0], p[1] + 0.03, p[2]], '#a9aca8');
      }
    },
    deck(X, f, at, r, [, a, b, y0, y1], span) {
      const [x0, x1] = span(a, b),
        { B, F } = X,
        Q = TN.kit;
      Q.bx(B, f, x1 - x0, 0.16, 8, '#7d8488', (x0 + x1) / 2, y0, -4.2);
      for (const x of [x0 + 0.2, (x0 + x1) / 2, x1 - 0.2])
        for (const z of [-0.5, -7.8]) Q.bx(B, f, 0.14, y1 - y0, 0.14, '#59626a', x, (y0 + y1) / 2, z);
      Q.gable(F, f, x0, x1, -8.4, 0.3, y1, 1.9, '#6f787d', 0.4);
      for (let x = x0; x < x1; x += 0.9) Q.bx(B, f, 0.05, 0.9, 0.05, '#59626a', x, y0 + 0.5, -0.3);
      Q.bx(B, f, x1 - x0, 0.06, 0.06, '#59626a', (x0 + x1) / 2, y0 + 0.95, -0.3);
      for (let i = 0; x0 + 2 + i * 3 < x1; i++) {
        const p = f.v(x0 + 2 + i * 3, y1 - 0.3, -1.6);
        B.add(TREES.cone, '#3a3f42', M4(p[0], p[1], p[2], 0, 0.32, 0.3, 0.32));
      }
    }, // quán trên lầu mái tôn
    tower(X, f, at, r, [, a, b, y, z, dp = 12], span) {
      const [x0, x1] = span(a, b),
        Q = TN.kit,
        { B, F } = X,
        c = '#ece2c8';
      Q.shell(F, f, x0, x1, -z - dp, -z, 0, y - 3.4, c, '#cfc8b6', true, 32);
      for (let v = -z - 1; v > -z - dp; v -= (dp - 1) / 6) Q.bx(B, f, 0.4, 3.2, 0.4, c, x1 - 0.3, y - 1.8, v);
      for (let v = 1.6; v < y - 4; v += 3.4)
        for (let x = x0 + 1.6; x < x1 - 1; x += 3.2) {
          Q.bx(B, f, 1.6, 1.5, 0.06, '#5a6f7a', x, v, -z + 0.04);
        }
      for (let x = x0 + 0.3; x <= x1; x += (x1 - x0 - 0.6) / 6)
        for (const k of [-z - 0.3, -z - dp + 0.4]) Q.bx(B, f, 0.4, 3.2, 0.4, c, x, y - 1.8, k);
      for (const k of [-z - 0.3, -z - dp + 0.4]) Q.bx(B, f, x1 - x0 + 1, 0.45, 0.6, c, (x0 + x1) / 2, y - 0.1, k);
      for (const x of [x0, x1]) Q.bx(B, f, 0.6, 0.45, dp, c, x, y - 0.1, -z - dp / 2);
    }, // tòa nhà lầu trên có giàn cột trống
    netg(X, f, at, r, [, a, b, y], span) {
      const [x0, x1] = span(a, b),
        n = Math.max(3, Math.round((x1 - x0) / 1.9)),
        w = (x1 - x0) / n,
        Y = i => y + (i % 2 ? -0.28 : 0.12);
      for (let i = 0; i < n; i++) {
        const u = x0 + i * w,
          v = u + w;
        X.F.quad(
          f.v(u, Y(i) - 0.55, 2.2),
          f.v(v, Y(i + 1) - 0.55, 2.2),
          f.v(v, Y(i + 1) + 0.1, 0),
          f.v(u, Y(i) + 0.1, 0),
          i % 2 ? '#4fae8c' : '#5fbf9c',
          TN.kit.mat(39, 1, 1),
        );
      }
      for (let i = 0; i <= n; i += 2) TN.kit.bx(X.B, f, 0.07, Y(i) - 0.55, 0.07, '#8b9194', x0 + i * w, (Y(i) - 0.55) / 2, 2.15);
    }, // lưới che nắng xanh
    aw2(X, f, at, r, [, a, b, y, o, c], span) {
      const [x0, x1] = span(a, b);
      hien(X, f, x0, x1, ['flat', y + 0.4, o, c], r);
    },
    slab(X, f, at, r, [, a, b, z], span) {
      const [x0, x1] = span(a, b);
      X.D.quad(f.v(x0, 0.075, z), f.v(x1, 0.075, z), f.v(x1, 0.075, 0), f.v(x0, 0.075, 0), '#c9c4b8', [0, 0, 1, 0.5]);
    },
  };
  // ---------- Công trình riêng của tuyến ----------
  const MOTO = ['#22272b', '#8f1f1b', '#1f3f6e', '#a4a9ad'],
    GOODS = ['#7fa63a', '#d8b43a', '#c8503a', '#c9d6da', '#8a5aa0', '#e2894a', '#4f8f3a'],
    UMB = ['#c43c2f', '#2d6fa8', '#e2b84a', '#2f8b5b'];
  function hallRoof(X, f, x0, x1, z0, z1, y, c) {
    // nhà lồng: khung cột, mái hai tầng có khe thông gió
    const Q = TN.kit,
      { B, F } = X,
      m = (x0 + x1) / 2,
      h = (x1 - x0) / 2;
    for (const [k, a, b, yy] of [
      [1, x0, m - h * 0.3, y],
      [-1, m + h * 0.3, x1, y],
    ]) {
      const lo = k > 0 ? a - 0.9 : b + 0.9,
        hi = k > 0 ? b : a;
      F.quad(
        ...(k > 0
          ? [f.v(lo, yy - 0.3, z0), f.v(lo, yy - 0.3, z1), f.v(hi, yy + 1.5, z1), f.v(hi, yy + 1.5, z0)]
          : [f.v(lo, yy - 0.3, z1), f.v(lo, yy - 0.3, z0), f.v(hi, yy + 1.5, z0), f.v(hi, yy + 1.5, z1)]),
        c,
        Q.mat(34, z1 - z0, h),
      );
      F.quad(
        ...(k > 0
          ? [f.v(hi, yy + 1.45, z0), f.v(hi, yy + 1.45, z1), f.v(lo, yy - 0.35, z1), f.v(lo, yy - 0.35, z0)]
          : [f.v(hi, yy + 1.45, z1), f.v(hi, yy + 1.45, z0), f.v(lo, yy - 0.35, z0), f.v(lo, yy - 0.35, z1)]),
        '#8f9698',
        Q.mat(34, z1 - z0, h),
      );
    }
    Q.gable(F, f, m - h * 0.36, m + h * 0.36, z0, z1, y + 2.3, h * 0.16, c, 0.5);
    for (let z = z0 + 1; z <= z1 - 0.5; z += (z1 - z0 - 2) / Math.round((z1 - z0) / 6)) {
      for (const x of [x0 + 0.3, m - h * 0.33, m + h * 0.33, x1 - 0.3]) {
        const t = Math.abs(x - m) < h * 0.5 ? y + 2.3 : y;
        Q.bx(B, f, 0.24, t, 0.24, '#c9d0d2', x, t / 2, z);
      }
      Q.bx(B, f, x1 - x0, 0.16, 0.16, '#9aa3a8', m, y - 0.1, z);
    }
  }
  function stall(X, f, x, z, r, cover) {
    const Q = TN.kit,
      { B } = X,
      c = Math.floor(r() * 7);
    Q.bx(B, f, 1.7, 0.55, 1.1, ['#8a6a45', '#7f8f96', '#a9743f'][Math.floor(r() * 3)], x, 0.32, z);
    for (let i = 0; i < 6; i++)
      Q.bx(
        B,
        f,
        0.46,
        0.16 + r() * 0.12,
        0.42,
        GOODS[(c + i * (r() < 0.5 ? 1 : 0)) % 7],
        x - 0.56 + (i % 3) * 0.56,
        0.68,
        z - 0.26 + Math.floor(i / 3) * 0.52,
      );
    if (cover) Q.umbrella(B, f, x + 0.5, z - 0.5, UMB[Math.floor(r() * 4)]);
    if (r() < 0.75) {
      const p = f.v(x + (r() - 0.5), 0, z - 1);
      person(B, p[0], p[1] - (r() < 0.5 ? 0.35 : 0), p[2], f.ry, CLOTHES[Math.floor(r() * 7)]);
      if (r() < 0.6) B.add(TREES.cone, '#e2cf9a', M4(p[0], p[1] + 1.72, p[2], 0, 0.32, 0.2, 0.32));
    }
    if (r() < 0.35) {
      const p = f.v(x + (r() - 0.5), 0, z + 1.1);
      person(B, p[0], p[1], p[2], f.ry + 3, CLOTHES[Math.floor(r() * 7)]);
    }
  }
  const OWN = {
    // Chợ Trung An: nhà lồng ở giữa, hai lối đi hai bên, dãy phố chợ quay vào nhà lồng, sâu tới con mương cũ
    cho(X, f, w, n) {
      // nhà lồng nằm phía trong, sau dãy phố mặt tiền; lối vào có băng rôn
      const Q = TN.kit,
        { B, G, L } = X,
        { yard, label, house, frameAt, moto, plant, bx } = Q,
        r = rng(921),
        h = w / 2;
      yard(B, f, w, -98, 0.5, '#a9a294');
      hallRoof(X, f, -12.5, 12.5, -52, -10, 5, '#b04a38');
      bx(B, f, 25, 0.22, 42, '#c3bdaf', 0, 0.2, -31);
      L.box(18, 0.08, 0.3, '#fff3d6', ...f.v(0, 4.7, -11), f.ry);
      L.box(0.3, 0.08, 38, '#fff3d6', ...f.v(0, 4.6, -31), f.ry);
      bx(B, f, 13, 1.2, 0.2, '#f1ead6', 0, 5.7, -9.6);
      label(G, f, 0, 5.7, -9.45, 12, 1.05, n, '#8f1f1b', '#ffe27a');
      for (let z = -49; z < -12; z += 3.6)
        for (const x of [-9.6, -6, -2.4, 2.4, 6, 9.6]) if (r() < (z < -31 ? 0.5 : 0.8)) stall(X, f, x, z, r, false);
      hallRoof(X, f, -11, 11, -88, -58, 3.8, '#7f8f96');
      bx(B, f, 22, 0.2, 30, '#a9a59a', 0, 0.19, -73);
      for (let z = -85; z < -60; z += 4.6) for (const x of [-7.5, 0, 7.5]) if (r() < 0.6) stall(X, f, x, z, r, false);
      for (const k of [-1, 1]) {
        let z = -3;
        while (z > -92) {
          const ww = 4.2 + r() * 1.1,
            g = frameAt(...f.v(k * 18.6, 0, z - ww / 2), f.ry - (k * Math.PI) / 2);
          house(X, r, g, ww, r() < 0.75 ? 'cho' : 'alley');
          if (r() < 0.5) awning(X, g, ww, r, 2.7);
          z -= ww + 0.02;
        }
        for (let u = -8; u > -90; u -= 4.4) if (r() < (u < -46 ? 0.35 : 0.62)) stall(X, f, k * 14.3, u, r, true);
      }
      for (let i = 0; i < 14; i++) moto(B, f, -11 + i * 0.8, -7.4, 0, MOTO[(i * 3) % 4]);
      for (let i = 0; i < 12; i++) {
        const p = f.v(-5 + r() * 10, 0.17, 6 - r() * 14);
        person(B, p[0], p[1], p[2], r() * 6, CLOTHES[Math.floor(r() * 7)]);
        if (r() < 0.4) B.add(TREES.cone, '#e2cf9a', M4(p[0], p[1] + 1.72, p[2], 0, 0.32, 0.2, 0.32));
      }
      for (let x = -h; x < h; x += 6) {
        const p = f.v(x + r() * 3, 0, -102 - r() * 5);
        plant(B, r() < 0.6 ? 'palm' : 'banana', p[0], GY - 0.4, p[2], r);
      }
    },
    none() {},
    // Trường THPT: cổng hẹp giữa dãy phố, bảng xanh phía trên, sân và các dãy lớp ở phía trong
    truong(X, f, w, n) {
      const Q = TN.kit,
        { B, D, G } = X,
        { bx, campus, fence, shade, flag, plant } = Q,
        r = rng(921),
        con = (x0, x1, z0, z1, y, c) =>
          D.quad(f.v(x0, y, z1), f.v(x1, y, z1), f.v(x1, y, z0), f.v(x0, y, z0), c, [0, 0, (x1 - x0) / 11, (z1 - z0) / 11]);
      con(-1.9, 2.1, -30, 4, 0.08, '#8f8c86');
      con(-14, 64, -112, -30, 0.06, '#c2b598');
      for (const [x, hh] of [
        [-2, 3],
        [2.15, 2.6],
      ]) {
        bx(B, f, 0.55, hh, 0.55, '#e0cd96', x, hh / 2, 0);
        bx(B, f, 0.67, 0.14, 0.67, '#efe2b4', x, hh + 0.05, 0);
      }
      for (const [x, k] of [
        [-2.1, 1],
        [2.3, -1],
      ]) {
        const g = Q.frameAt(...f.v(x, 0, 0), f.ry + (k * Math.PI) / 2);
        skin(X, g, k > 0 ? 0 : -26, k > 0 ? 26 : 0, 0, 2.6, 0.02, 'vua', '#ece2c4', 3.4);
        bx(B, g, 26, 0.1, 0.3, '#c9bfa0', k * 13, 2.62, -0.05);
      }
      {
        const g = Q.frameAt(...f.v(-1.65, 0, -0.1), f.ry + 1.12);
        for (let x = 0.12; x < 2.3; x += 0.17) bx(B, g, 0.055, 2.1 - x * 0.16, 0.05, '#dbe6f4', x, 1.2 - x * 0.08, 0);
        for (const y of [0.25, 1.1]) bx(B, g, 2.3, 0.07, 0.07, '#c9d8ec', 1.15, y, 0);
      }
      bx(B, f, 6, 1.25, 0.12, '#1f2f7a', -0.9, 4.2, -0.3);
      mark(X, f, -0.9, 4.2, -0.23, 5.9, 1.15, n, '#2f3f98', '#ffffff');
      for (const x of [-3.7, 1.9]) bx(B, f, 0.1, 4.9, 0.1, '#8b9194', x, 2.45, -0.36);
      ['#3fae5a', '#3a4fa8', '#3f8fd8', '#d8483b', '#e8b83a'].forEach((c, i) => {
        const x = -3.4 + i * 1.15,
          y = 5.2 + (i % 2) * 0.4;
        bx(B, f, 0.04, 1.9, 0.04, '#d9dee0', x, y, -0.3);
        const A = f.v(x, y + 0.95, -0.3),
          C = f.v(x, y + 0.15, -0.3),
          E = f.v(x + 0.75, y + 0.2, -0.1),
          H = f.v(x + 0.7, y + 0.75, -0.1);
        B.quad(C, E, H, A, c);
        B.quad(A, H, E, C, c);
      });
      const main = Q.frameAt(...f.v(26, 0, -100), f.ry);
      campus(X, main, 66, 10, 3, 29, '#ffe08a', '#a4452f', 0);
      for (const [x, k] of [
        [-10, 1],
        [60, -1],
      ]) {
        const g = Q.frameAt(...f.v(x, 0, -66), f.ry + (k * Math.PI) / 2);
        campus(X, g, 42, 9, 2, 29, '#ffe08a', '#a4452f', 0);
      }
      mark(X, main, 0, 9.4, 0.4, 26, 1.7, 'TRƯỜNG THPT TRUNG AN', '#2a4fb0', '#ffffff');
      flag(B, f, 26, -84, 11);
      for (const x of [4, 16, 36, 48]) for (const z of [-44, -66]) shade(B, f, x, z, r, r() < 0.5 ? 'flame' : 'leaf');
      for (let i = 0; i < 12; i++) {
        const p = f.v(-1 + r() * 46, 0.1, -34 - r() * 44);
        person(B, p[0], p[1], p[2], r() * 6, '#f7f7f4');
      }
      for (let i = 0; i < 4; i++) {
        const p = f.v(-1.6 + r() * 3.2, 0.1, -2 - r() * 18);
        person(B, p[0], p[1], p[2], r() * 6, '#f7f7f4');
      }
      {
        Q.umbrella(B, f, 3.3, 1.5, '#2f9a5a');
        mark(X, f, 3.3, 2.2, 2.45, 1.1, 0.4, 'RAU MÁ', '#2f9a5a', '#ffffff');
        bx(B, f, 1.1, 0.8, 0.6, '#dfe6e0', 3.4, 0.5, 1.6);
      }
    },
    cho2(X, f, w, n) {
      const Q = TN.kit,
        { B, G } = X,
        r = rng(77);
      Q.yard(B, f, w, -44, 0, '#a9a294');
      hallRoof(X, f, -9, 9, -34, -9, 4, '#3f7f9a');
      Q.label(G, f, 0, 5.4, -8.4, 12, 1.4, n, '#8f1f1b', '#ffe27a');
      for (let z = -31; z < -10; z += 3.6) for (const x of [-6, -2, 2, 6]) if (r() < 0.8) stall(X, f, x, z, r, false);
      for (let x = -16; x < 17; x += 2.7) if (r() < 0.8) stall(X, f, x, -2.5 - r() * 2, r, r() < 0.7);
      for (let i = 0; i < 12; i++) Q.moto(B, f, -15 + i * 2.6, 0.7, r() - 0.5, MOTO[i % 4]);
    },
    // Nhà máy xay lúa gạo: kho mái tôn, tháp gàu, băng tải, cyclone trấu, xe tải và bao gạo
    // cổng nhà máy, kho: nhà xưởng bên trong lấy theo nền nhà thật (nhathat.js)
    congty(X, f, w, n) {
      const { bx, yard, fence, label } = TN.kit,
        { B, G } = X;
      yard(B, f, 14, -6, 0, '#a7a397');
      fence(B, f, w, 13, '#dfe4e6');
      bx(B, f, 14.5, 1.7, 0.6, '#e9ecec', 0, 5.6, 0);
      for (const x of [-6.9, 6.9]) bx(B, f, 0.7, 5.6, 0.7, '#e9ecec', x, 2.8, 0);
      label(G, f, 0, 5.6, 0.35, 14, 1.4, n, '#1d3f66');
      bx(B, f, 2.2, 2.6, 2.2, '#f4f1e6', -5, 1.3, -2.4);
      bx(B, f, 2.7, 0.2, 2.7, '#5f8fb0', -5, 2.7, -2.4);
      bx(B, f, 1.4, 0.9, 0.06, '#4d5a60', -5, 1.6, -1.28);
    },
    // Cửa hàng vật liệu xây dựng: cát, đá, gạch chất trong sân
    vlxd(X, f, w, n) {
      const Q = TN.kit,
        { B, F, G } = X,
        { bx, yard, shell, gable, label } = Q,
        h = w / 2,
        pile = (x, z, a, y, c) => {
          const p = f.v(x, 0.1, z);
          B.add(TREES.cone, c, M4(p[0], p[1] + y / 2, p[2], 0, a, y, a));
        };
      yard(B, f, w, -24, 1, '#b5a98c');
      shell(F, f, -h + 1, -2, -22, -8, -0.2, 4.6, '#dfe4e6', null, false, 37);
      gable(F, f, -h + 1, -2, -22, -3, 4.6, 1.7, '#5f8fb0', 0.3);
      for (const x of [-h + 1.2, -2.2]) bx(B, f, 0.2, 4.6, 0.2, '#8b9194', x, 2.3, -3.2);
      bx(B, f, h - 2, 1.5, 0.3, '#1f5f4a', -h / 2 - 0.5, 5.1, -2.6);
      label(G, f, -h / 2 - 0.5, 5.1, -2.4, h - 2.3, 1.3, n, '#1f5f4a');
      for (let i = 0; i < 6; i++) bx(B, f, 1.1, 1.1, 3, '#cfcac0', -h + 2.4 + (i % 3) * 1.5, 0.7 + Math.floor(i / 3) * 1.1, -14);
      pile(4, -9, 3.6, 2.3, '#cdb780');
      pile(10.5, -11, 3.2, 2, '#8f9296');
      pile(6, -17, 4, 2.6, '#c2a86c');
      for (let i = 0; i < 8; i++)
        bx(
          B,
          f,
          1.9,
          1.3,
          1.2,
          ['#a85f45', '#b8694c'][i % 2],
          h - 3 - (i % 2) * 2.1,
          0.75 + Math.floor(i / 4) * 1.3,
          -4 - (i % 4) * 1.4,
        );
      for (let i = 0; i < 5; i++) bx(B, f, 0.5, 0.3, 11, '#6b5a50', 1 + i * 0.1, 0.3 + i * 0.1, -17.5);
      {
        const g = Q.frameAt(...f.v(-4, 0, 0), f.ry + 1.4);
        bx(B, g, 2, 1, 3.6, '#2f6fb0', 0, 1.2, -1);
        bx(B, g, 1.9, 1.7, 1.6, '#e9e9e6', 0, 1.4, 1.8);
        bx(B, g, 1.8, 0.5, 5.4, '#26292b', 0, 0.55, 0.2);
      }
      Q.moto(B, f, -h + 3, -1.6, 0.2, '#8f1f1b');
    },
    // Xăng dầu Phát Huy: sân xăng mở ra đường, trụ bơm sát nhà, màn che kéo trên giàn sắt trắng
    phathuy(X, f, w, n) {
      const Q = TN.kit,
        { B, F, G, L, D } = X,
        { bx, shell, wall, label } = Q,
        h = w / 2,
        con = (x0, x1, z0, z1, y, c) =>
          D.quad(f.v(x0, y, z1), f.v(x1, y, z1), f.v(x1, y, z0), f.v(x0, y, z0), c, [0, 0, (x1 - x0) / 9, (z1 - z0) / 9]);
      con(-h, h, -8, 4.6, 0.085, '#b9ad97');
      con(-h + 1, h, -8, -0.6, 0.1, '#77756f');
      shell(F, f, -h, h - 1, -15.5, -7, -0.2, 6, '#e6e4d6', '#a7a096', false);
      F.quad(f.v(-h, 0, -7), f.v(h - 1, 0, -7), f.v(h - 1, 3.2, -7), f.v(-h, 3.2, -7), '#e8dfc4', Q.mat(32, w, 3));
      for (const [x, ww] of [
        [-7, 2.8],
        [-3, 2.4],
        [1.2, 2.8],
        [5.4, 2.4],
      ]) {
        bx(B, f, ww, 2.4, 0.1, '#7f9aa2', x, 1.25, -6.94);
        bx(B, f, 0.08, 2.4, 0.12, '#f4f4f0', x, 1.25, -6.92);
      }
      for (let x = -h + 0.4; x < h - 1; x += 5.1) {
        bx(B, f, 0.5, 3.2, 0.5, '#d8d49a', x, 1.6, -6.7);
        bx(B, f, 0.52, 0.9, 0.52, '#2f6a3c', x, 0.45, -6.7);
      }
      bx(B, f, w - 1, 1.75, 0.3, '#0f4a34', -0.5, 5.1, -6.7);
      label(G, f, -0.5, 5.2, -6.52, w - 1.6, 1.15, 'DOANH NGHIỆP TƯ NHÂN XĂNG DẦU PHÁT HUY', '#0f4a34', '#f1efe2');
      bx(B, f, w - 1, 0.3, 0.34, '#e2c93a', -0.5, 4.2, -6.7);
      bx(B, f, w - 1, 0.9, 0.2, '#d8c795', -0.5, 3.55, -6.65);
      label(G, f, -0.5, 3.55, -6.53, 13, 0.74, 'CỬA HÀNG XĂNG DẦU PHÁT HUY', '#d8c795', '#9a4a22');
      for (const x of [-5.8, -1.4, 3]) {
        bx(B, f, 1.5, 0.16, 0.9, '#c9c4b6', x, 0.16, -4.4);
        bx(B, f, 0.95, 1.1, 0.55, '#f1f2ee', x, 0.8, -4.4);
        bx(B, f, 0.97, 0.62, 0.57, '#1f2426', x, 1.62, -4.4);
        bx(B, f, 0.8, 0.2, 0.02, '#5fe07a', x, 1.72, -4.1);
        bx(B, f, 1, 0.16, 0.6, '#c8502a', x, 2, -4.4);
        bx(B, f, 0.5, 0.5, 0.02, '#1f7a4a', x, 0.8, -4.11);
      } // trụ bơm
      for (const x of [-h + 0.3, h - 0.7])
        for (const z of [-6.4, 0.9]) {
          for (const o of [-0.17, 0.17]) bx(B, f, 0.06, 5.6, 0.06, '#e3e8ea', x + o, 2.8, z);
          for (let y = 0.4; y < 5.4; y += 0.55) bx(B, f, 0.36, 0.04, 0.05, '#e3e8ea', x, y, z);
        }
      for (const y of [5.1, 5.65]) bx(B, f, w - 0.8, 0.07, 0.07, '#e3e8ea', -0.2, y, 0.9);
      for (let x = -h + 0.6; x < h - 1; x += 0.75) bx(B, f, 0.05, 0.55, 0.05, '#e3e8ea', x, 5.38, 0.9);
      const m = 9;
      for (let i = 0; i < m; i++) {
        const x0 = -h + 0.4 + (i * (w - 1.2)) / m,
          x1 = x0 + (w - 1.2) / m,
          xm = (x0 + x1) / 2;
        for (const [a, b, ya, yb] of [
          [x0, xm, 5.05, 4.72],
          [xm, x1, 4.72, 5.05],
        ]) {
          const A = f.v(a, ya, 0.8),
            C = f.v(b, yb, 0.8),
            E = f.v(b, yb, -6.4),
            H = f.v(a, ya, -6.4);
          B.quad(A, C, E, H, '#3b4045');
          B.quad(H, E, C, A, '#2f3438');
          bx(B, f, 0.5, 0.16, 0.04, '#2f62b0', (a + b) / 2, (ya + yb) / 2 - 0.06, 0.84);
        }
      }
      bx(B, f, 0.25, 5.6, 7.4, '#ece8d8', h - 0.6, 2.8, -3.2);
      {
        const g = Q.frameAt(...f.v(h - 0.74, 0, -3.1), f.ry - Math.PI / 2);
        label(G, g, 0, 3.05, 0.02, 7, 0.95, 'HÂN HẠNH PHỤC VỤ QUÝ KHÁCH', '#1f7a4a', '#ffffff');
        label(G, g, 1.7, 4.55, 0.02, 3.6, 1.7, 'KÍNH CHÀO QUÝ KHÁCH', '#3f9ac8', '#ffffff');
        label(G, g, -1.8, 1.6, 0.02, 0.9, 1.2, 'GIÁ', '#1f5a3a');
      }
      EX.pylon(X, f, x => x, null, [0, -h + 2.4, 2.9, 4.8, 2.1, 'XĂNG DẦU', '#eef1ee', '#1f7a4a', 1.7]);
      bx(B, f, 2.12, 0.3, 0.52, '#1f7a4a', -h + 2.4, 2.98, 1.7);
      {
        const e = Q.frameAt(...f.v(h - 0.1, 0, 1.1), f.ry - Math.PI / 2);
        bx(B, e, 1.9, 1.7, 0.4, '#eef1ee', 0, 4.9, 0);
        bx(B, e, 1.92, 0.3, 0.42, '#1f7a4a', 0, 4.2, 0);
        label(G, e, 0, 5, 0.22, 1.7, 0.9, 'XĂNG DẦU', '#eef1ee', '#1f7a4a');
        bx(B, f, 0.5, 5.8, 0.5, '#d8c9a4', h - 0.5, 2.9, 0.5);
      }
      for (let x = -h + 0.1; x < -h + 3.6; x += 0.3) bx(B, f, 0.1, 1.4, 0.05, '#eceae4', x, 0.8, 1.6);
      for (const y of [0.4, 1.1]) bx(B, f, 3.6, 0.07, 0.05, '#eceae4', -h + 1.8, y, 1.6);
      Q.moto(B, f, -3.4, -2.8, 1.4, '#8f1f1b');
      for (let x = h - 4; x < h - 1; x += 0.26) bx(B, f, 0.1, 1.5, 0.05, '#eceae4', x, 0.85, 0.9);
      for (const y of [0.4, 1.2]) bx(B, f, 3.2, 0.07, 0.05, '#eceae4', h - 2.5, y, 0.9);
      {
        const p = f.v(-2.4, 0.1, -3.4);
        person(B, p[0], p[1], p[2], f.ry, '#8a5a78');
        B.add(TREES.cone, '#e2cf9a', M4(p[0], p[1] + 1.72, p[2], 0, 0.32, 0.2, 0.32));
      }
      L.box(w - 6, 0.06, 0.2, '#fff3d6', ...f.v(0, 3, -6.3), f.ry);
      for (const x of [-5.6, 0, 5.6]) L.box(0.3, 0.3, 0.3, '#ffe9c4', ...f.v(x, 4.9, 1.1), f.ry);
    },
    tiem(X, f, w, n, p) {
      quan(X, f, w, rng(p.s | 0), { n, c: p.c });
    },
    // Tiệm yên xe, dán keo, quần áo đối diện cây xăng: mặt dựng tôn trắng cao
    yen(X, f, w, n) {
      const Q = TN.kit,
        { B, F, G, L } = X,
        { bx, label, shell } = Q,
        r = rng(571),
        h = w / 2 - 0.05;
      shell(F, f, -h, h, -13, 0, -0.2, 3.3, '#c9d0d2', '#9aa3a5', false, 37);
      skin(X, f, -h, h, 0, 3.2, -1.6, 'kho', '#ffffff', 3);
      F.quad(f.v(-h, 0, 0.05), f.v(-h + 2.2, 0, 0.05), f.v(-h + 2.2, 3.2, 0.05), f.v(-h, 3.2, 0.05), '#d8c9a4');
      F.quad(f.v(-h, 3.5, 0.7), f.v(h, 3.5, 0.7), f.v(h, 5.2, 0.55), f.v(-h, 5.2, 0.55), '#eef1f1', Q.mat(34, w, 1.8));
      for (const x of [-h, h]) {
        const A = f.v(x, 3.5, 0.7),
          b = f.v(x, 3.5, -1.8),
          u = f.v(x, 4.7, -1.8),
          v = f.v(x, 5.2, 0.55);
        x < 0 ? F.quad(b, A, v, u, '#d3d9da') : F.quad(A, b, u, v, '#dfe4e4');
      }
      label(G, f, 1.7, 4.45, 0.74, 4, 1.15, n, '#eef1f1', '#b98a1e');
      label(G, f, -2.6, 4.1, 0.74, 2.9, 0.7, 'DÁN KEO XE', '#eef1f1', '#c8392c');
      label(G, f, 0, 3.12, 0.96, w - 0.7, 0.66, 'BỌC YÊN XE – ÉP BIỂN SỐ – NHI STORE', '#7d8480', '#eef0c4');
      for (const x of [-h + 0.1, -1.2, 2, h - 0.1]) bx(B, f, 0.1, 3.4, 0.1, '#8b9194', x, 1.7, 0.5);
      for (let i = 0; i < 15; i++) {
        const q = f.v(-h + 0.5 + (i * (w - 1)) / 14, 2.45, 0.25 + (i % 2) * 0.2);
        B.add(Q.NUT, ['#1d1e20', '#4a2a24', '#2f343a', '#8f9296'][i % 4], M4(q[0], q[1], q[2], r() * 3, 0.24, 0.4, 0.13));
      }
      for (let i = 0; i < 6; i++) {
        const q = f.v(-0.6 + (i % 2) * 1.5, 0.45 + (i >> 1) * 0.62, 0.55);
        B.add(TREES.blob, '#17181a', M4(q[0], q[1], q[2], f.ry, 0.3, 0.3, 0.09));
      }
      for (const [x, y, ww, hh, a, b, c] of [
        [-3.3, 1, 1.4, 0.8, 'Ô TÔ – INOX', '#1b1e22', '#f0c93a'],
        [-3.3, 1.75, 1.4, 0.6, 'ÉP BIỂN SỐ', '#1b1e22', '#e2559a'],
        [-1.4, 1.35, 1.6, 1.5, 'DÁN KEO XE', '#1d2226', '#f0c93a'],
      ]) {
        bx(B, f, ww, hh, 0.08, b, x, y, 1.05);
        label(G, f, x, y, 1.11, ww - 0.12, hh * 0.8, a, b, c);
      }
      bx(B, f, 1.2, 0.9, 0.8, '#c8502a', -h + 0.8, 0.5, 0.9);
      for (let i = 0; i < 5; i++) {
        const x = 1.5 + i * 0.52,
          z = 0.95 + (i % 2) * 0.3,
          q = f.v(x, 0.1, z),
          c = ['#d8483b', '#8fb2d8', '#6a6f76', '#2a2c30', '#e8e2d4'][i];
        bx(B, f, 0.06, 1, 0.06, '#8b9194', x, 0.5, z);
        B.box(0.4, 0.6, 0.22, c, q[0], q[1] + 1.05, q[2], f.ry).box(
          0.42,
          0.46,
          0.28,
          i % 2 ? c : '#4a5060',
          q[0],
          q[1] + 0.55,
          q[2],
          f.ry,
        );
        B.add(TREES.cone, i % 2 ? '#efe6cf' : '#c9d6e2', M4(q[0], q[1] + 1.5, q[2], 0, 0.26, 0.14, 0.26));
      }
      bx(B, f, 0.5, 2, 0.06, '#d9d6cc', h - 1.1, 1.3, 0.6);
      skin(X, f, h - 1.34, h - 0.86, 0.4, 2.3, 0.65, 'phukien');
      L.box(w - 2, 0.06, 0.2, '#fff3d6', ...f.v(0, 2.9, -0.8), f.ry);
    },
    // Quán võng mái phi-brô ximăng, bảng quảng cáo dài phía trên
    vong(X, f, w, n) {
      const Q = TN.kit,
        { B, F, G } = X,
        { bx, label } = Q,
        r = rng(77),
        h = w / 2 - 0.05;
      Q.shell(F, f, -h, h, -13, -5, -0.2, 3, '#8a7a68', null, false, 37);
      F.quad(f.v(-h, 0, -5), f.v(h, 0, -5), f.v(h, 3, -5), f.v(-h, 3, -5), '#3a332c');
      Q.gable(F, f, -h, h, -13, -0.4, 3, 1.5, '#7f8586', 0.2, true);
      F.quad(f.v(-h, 2.3, 2.3), f.v(h, 2.3, 2.3), f.v(h, 3.05, -0.2), f.v(-h, 3.05, -0.2), '#77796f', Q.mat(34, w, 2.6));
      for (let x = -h + 0.1; x <= h; x += (h * 2 - 0.2) / 4)
        for (const z of [2.1, -1.6]) bx(B, f, 0.13, 2.5, 0.13, '#6d5a42', x, 1.25, z);
      bx(B, f, w - 0.1, 1.7, 0.1, '#e9efe6', 0, 3.95, -0.1);
      label(G, f, 0, 3.95, -0.03, w * 0.52, 1.5, 'NGỌC DUNG', '#f1f1ea', '#d2542a');
      label(G, f, -w * 0.38, 3.95, -0.03, w * 0.22, 1.5, 'CÀ PHÊ', '#3f9a4a');
      label(G, f, w * 0.38, 3.95, -0.03, w * 0.22, 1.5, 'VÕNG', '#e2c84a', '#3f6a2a');
      for (const z of [-0.2, -3.2])
        for (let i = 0; i < 4; i++) {
          const l = (h * 2 - 0.2) / 4,
            x = -h + 0.1 + i * l;
          if (r() < 0.9) net(B, f, x, x + l - 0.1, z, ['#d8483b', '#2f6fb0', '#4f9a63', '#e2b84a'][i]);
        }
      bx(B, f, 1, 1.5, 0.5, '#8b9194', -h + 0.8, 0.8, 1.4);
      for (let i = 0; i < 2; i++) Q.moto(B, f, 1 + i * 1.1, 2.7, 1.3, MOTO[i + 1]);
    },
    // Nhà tiền chế vách tôn, khung hiên sắt, bên cạnh là hàng rào lưới B40, bụi cây và cây dừa
    rao(X, f, w) {
      const Q = TN.kit,
        { B, F, G } = X,
        { bx, shell, label, plant } = Q,
        r = rng(5),
        h = w / 2;
      shell(F, f, -h, 1, -17, -1.6, -0.2, 5, '#cfd6d8', '#a3abac', true, 37);
      const m = 7;
      for (let i = 0; i <= m; i++) bx(B, f, 0.06, 0.06, 3.4, '#5f686b', -h + 0.4 + (i * (h + 0.2)) / m, 3.5, 0.1);
      for (const z of [1.7, -1.4]) bx(B, f, h + 0.6, 0.07, 0.07, '#5f686b', -h / 2 + 0.5, 3.5, z);
      for (const x of [-h + 0.3, -h / 2, 0.8]) bx(B, f, 0.09, 3.5, 0.09, '#5f686b', x, 1.75, 1.7);
      F.quad(
        f.v(-h, 2.9, 1.9),
        f.v(-h * 0.4, 2.9, 1.9),
        f.v(-h * 0.4, 3.55, 0.2),
        f.v(-h, 3.55, 0.2),
        '#e2e2da',
        Q.mat(34, 6, 2),
      );
      label(G, f, -3.4, 2.4, 1.8, 2, 1.1, 'MAY ĐỒ', '#d8527a');
      label(G, f, -1, 2.4, 1.8, 2, 1.1, 'NHẬN HỒ SƠ LÁI XE', '#f0d24a', '#b5322c');
      for (let i = 0; i < 6; i++) bx(B, f, 0.32, 0.9, 0.07, ['#e8e4da', '#8f9aa6', '#c9b8a0'][i % 3], -h + 1 + i * 0.5, 1.6, 1.2);
      for (let x = 1.4; x < h; x += 2.4) bx(B, f, 0.13, 1.9, 0.13, '#9a968a', x, 0.95, 0.2);
      for (let y = 0.35; y < 1.9; y += 0.3) bx(B, f, h - 1.4, 0.02, 0.02, '#9aa3a3', (h + 1.4) / 2, y, 0.2);
      for (let x = 1.6; x < h; x += 0.3) bx(B, f, 0.02, 1.5, 0.02, '#9aa3a3', x, 1.05, 0.2);
      bx(B, f, h - 1.2, 0.3, 0.3, '#a8a294', (h + 1.2) / 2, 0.12, 0.2);
      for (let i = 0; i < 9; i++) {
        const p = f.v(2 + r() * (h - 2.4), 0, -1 - r() * 3);
        X.T && Q.crown(p[0], p[1] + 0.3, p[2], 0.9, 1.2, 5, ['#5f8f3a', '#7fa648', '#4d7a2e'], r);
      }
      for (const [k, x, z] of [
        ['palm', 5, -5],
        ['areca', 8.6, -2.6],
        ['banana', 7, -9],
        ['palm', 9, -12],
      ]) {
        const p = f.v(x, 0, z);
        plant(B, k, p[0], p[1] - 0.1, p[2], r);
      }
    },
    // Quán mái tôn dài dưới gốc cây cổ thụ
    mai(X, f, w) {
      const Q = TN.kit,
        { B, F } = X,
        { bx } = Q,
        r = rng(66),
        h = w / 2;
      Q.shell(F, f, -h, h - 6, -13, -3.4, -0.2, 3.2, '#a9b4b8', null, true, 37);
      F.quad(
        f.v(-h, 2.75, 2.2),
        f.v(h - 5.6, 2.75, 2.2),
        f.v(h - 5.6, 3.9, -4),
        f.v(-h, 3.9, -4),
        '#c3cacc',
        Q.mat(34, w - 5, 6),
      );
      F.quad(
        f.v(-h, 3.9, -4),
        f.v(h - 5.6, 3.9, -4),
        f.v(h - 5.6, 3.2, -13.4),
        f.v(-h, 3.2, -13.4),
        '#b4bcbc',
        Q.mat(34, w - 5, 9),
      );
      for (let x = -h + 0.2; x < h - 5.5; x += 3.6) {
        bx(B, f, 0.12, 2.7, 0.12, '#7f8688', x, 1.35, 2);
        for (const [y, z] of [[2.55, -0.8]]) bx(B, f, 0.06, 0.06, 5.6, '#7f8688', x, y, z);
      }
      for (let i = 0; i < 3; i++) {
        const p = f.v(-h + 2 + i * 3, 2.4, 1.6);
        B.add(TREES.trunk, '#c43a3a', M4(p[0], p[1], p[2], 0, 2.2, 0.16, 2.2));
        B.add(Q.NUT, '#e2b84a', M4(p[0], p[1], p[2], 0, 0.22));
      } // lồng đèn
      for (let x = -h + 0.3; x < -h + 5; x += 0.3) bx(B, f, 0.1, 1.6, 0.05, '#e9e8e2', x, 0.85, 0.6);
      cart(X, f, -h + 6.6, 1.8, r);
      cart(X, f, -h + 8.4, 1.7, r);
      Q.umbrella(B, f, -h + 3.8, 2.5, '#c26aa8');
      Q.tableSet(B, f, -h + 3.2, 2.2, '#8fc83a', r);
      for (let i = 0; i < 4; i++)
        bx(B, f, 0.62, 0.34, 0.45, i % 2 ? '#d8a62a' : '#c43c2f', -h + 1.2 + (i % 2) * 0.7, 0.25 + (i >> 1) * 0.36, -0.4);
      const x = h - 2.6;
      for (const [a, b, s] of [
        [0, 0, 5.2],
        [0.5, 0.3, 3.6],
        [-0.45, -0.2, 3.8],
        [0.1, -0.5, 3.4],
      ]) {
        const v = f.v(x + a, 2.3, -0.4 + b);
        B.add(TREES.trunk, '#7a6a56', M4(v[0], v[1], v[2], 0, s, 5.4, s));
      }
      for (const [a, y, b, s] of [
        [0, 5.4, 0, 5.4],
        [-3.4, 4.8, 0.8, 4],
        [3, 5, -0.8, 4],
        [0.4, 5.2, 3, 3.6],
        [-0.6, 8.6, -0.2, 4.6],
      ]) {
        const v = f.v(x + a, y, -0.4 + b);
        Q.crown(v[0], v[1], v[2], s, s * 0.9, 15, ['#3f6a2c', '#4d7a34', '#5a8a3c', '#385f28'], r);
      }
    },
    // Đình dưới chân cầu Trà Ếch: mặt đình quay ra sân gạch phía cầu, hàng rào xanh lơ chạy dọc đường gom, cổng trụ gạch
    dinh(X, f, w) {
      const Q = TN.kit,
        { B, F, D } = X,
        { bx, shell, gable } = Q,
        r = rng(46),
        h = w / 2,
        BL = '#8fb2dc',
        W = '#eceade',
        x1 = -1.6;
      D.quad(f.v(-h, 0.05, 0), f.v(x1, 0.05, 0), f.v(x1, 0.05, -34), f.v(-h, 0.05, -34), '#a59d8c', [0, 0, 2, 3]);
      D.quad(f.v(x1, 0.07, -0.2), f.v(h, 0.07, -0.2), f.v(h, 0.07, -27), f.v(x1, 0.07, -27), '#bd8f76', [0, 0, 3, 4]);
      for (let x = x1 + 1; x < h; x += 1.6)
        B.quad(f.v(x, 0.075, -0.3), f.v(x + 0.05, 0.075, -0.3), f.v(x + 0.05, 0.075, -27), f.v(x, 0.075, -27), '#a87c66');
      const rao = (a, b) => {
        const n = Math.max(1, Math.round((b - a) / 3.6));
        bx(B, f, b - a, 0.55, 0.2, '#cfdcea', (a + b) / 2, 0.28, 0);
        bx(B, f, b - a, 0.08, 0.24, BL, (a + b) / 2, 0.58, 0);
        for (let i = 0; i <= n; i++) {
          const x = a + ((b - a) * i) / n;
          bx(B, f, 0.38, 1.95, 0.38, '#a5c2e6', x, 0.98, 0);
          bx(B, f, 0.56, 0.2, 0.56, BL, x, 2.02, 0);
          bx(B, f, 0.4, 0.12, 0.4, '#a5c2e6', x, 2.18, 0);
        }
        for (let x = a + 0.3; x < b; x += 0.2) bx(B, f, 0.035, 1.05, 0.035, W, x, 1.12, 0);
        for (const y of [0.8, 1.5]) bx(B, f, b - a, 0.05, 0.05, W, (a + b) / 2, y, 0);
      };
      rao(11.6, h);
      rao(-1.4, 5);
      {
        const m = 14.4;
        bx(B, f, 6.7, 1.05, 0.04, '#3f6fd8', m, 1.28, 0.16);
        mark(X, f, m, 1.28, 0.2, 6.6, 1, 'ĐÃ UỐNG RƯỢU BIA KHÔNG LÁI XE', '#3f6fd8', '#e0281f');
      }
      for (const x of [7.2, 10.9]) {
        shell(F, f, x - 0.28, x + 0.28, -0.28, 0.28, 0, 2.5, '#d0957c', null, true, 36);
        for (const y of [0.6, 1.2, 1.8]) bx(B, f, 0.62, 0.06, 0.62, '#d8cfc2', x, y, 0);
        bx(B, f, 0.84, 0.24, 0.84, BL, x, 2.6, 0);
        bx(B, f, 0.6, 0.18, 0.6, '#a5c2e6', x, 2.8, 0);
      }
      bx(B, f, 2.1, 1.5, 0.24, '#8a4a38', 5.9, 1.25, 0.5);
      for (let i = 0; i < 4; i++) bx(B, f, 1.5 - i * 0.2, 0.05, 0.02, '#c9b8a4', 5.9, 1.75 - i * 0.26, 0.64);
      bx(B, f, 2.7, 0.45, 0.9, '#b0604c', 5.9, 0.3, 0.75);
      bx(B, f, 2, 0.85, 0.05, '#f1efe8', 1.8, 1.25, 0.14);
      mark(X, f, 1.8, 1.25, 0.18, 1.9, 0.8, 'NỘI QUY – THÔNG BÁO', '#f1efe8', '#c8392f');
      bx(B, f, 1.9, 2.3, 0.08, '#e6ddb8', -2.9, 1.5, 0.3);
      for (const x of [-3.7, -2.1]) bx(B, f, 0.1, 2.8, 0.1, '#8a7a5a', x, 1.4, 0.24);
      const g = Q.frameAt(...f.v(x1, 0, -7.3), f.ry + Math.PI / 2),
        H = 3.7,
        k = 6.9,
        O = '#cf6a38',
        S = '#4f9a8c',
        SC = '#a9ccd2';
      shell(F, g, -k, k, -13, 0, 0, H, '#ede8d8', null, false, 32);
      F.quad(g.v(-k, 0, 0.02), g.v(k, 0, 0.02), g.v(k, H, 0.02), g.v(-k, H, 0.02), '#ede8d8', Q.mat(32, k * 2, H));
      for (const x of [-k + 0.15, -2.7, -0.4, 1.9, k - 0.15]) bx(B, g, 0.3, H, 0.14, O, x, H / 2, 0.1);
      bx(B, g, k * 2, 0.22, 0.16, '#d8a24a', 0, 2.72, 0.1);
      bx(B, g, k * 2 + 0.3, 0.16, 0.3, '#dfe6e0', 0, H + 0.02, 0.1);
      const van = (a, b, y0, y1) => {
        bx(B, g, b - a, 0.07, 0.04, S, (a + b) / 2, y0, 0.06);
        bx(B, g, b - a, 0.07, 0.04, S, (a + b) / 2, y1, 0.06);
        for (const x of [a, b]) bx(B, g, 0.07, y1 - y0, 0.04, S, x, (y0 + y1) / 2, 0.06);
        for (let x = a + 0.25, i = 0; x < b - 0.1; x += 0.42, i++) {
          bx(B, g, 0.26, 0.07, 0.04, S, x, y1 - 0.22, 0.06);
          bx(B, g, 0.07, 0.2, 0.04, S, x + (i % 2 ? 0.1 : -0.1), y1 - 0.14, 0.06);
          bx(B, g, 0.24, 0.07, 0.04, i % 2 ? '#8a4a3a' : S, x, y0 + 0.2, 0.06);
        }
      };
      for (const [a, b] of [
        [-6.5, -2.95],
        [2.15, 6.5],
      ]) {
        van(a, b, 0.25, 2.5);
        van(a, b, 2.9, 3.6);
        const m = (a + b) / 2;
        for (let i = 0; i < 9; i++) {
          const p = g.v(m - 1.1 + r() * 2.2, 0.8 + r() * 1.2, 0.06);
          B.add(Q.NUT, ['#c8604a', '#4f8fa8', '#7a9a4a', '#d8a24a'][i % 4], M4(p[0], p[1], p[2], g.ry, 0.22, 0.2, 0.05));
        }
      }
      for (const [a, b] of [
        [-2.5, -0.6],
        [-0.2, 1.7],
      ]) {
        bx(B, g, b - a, 2.5, 0.05, '#5a4030', (a + b) / 2, 1.28, 0.05);
        for (const x of [a + 0.1, b - 0.1]) bx(B, g, 0.1, 2.5, 0.06, '#e8d8a0', x, 1.28, 0.1);
        bx(B, g, b - a, 0.7, 0.06, '#e2b45a', (a + b) / 2, 0.4, 0.1);
        van(a + 0.1, b - 0.1, 2.85, 3.6);
      }
      for (let i = 0; i <= 16; i++) {
        const a = (Math.PI * i) / 16,
          p = g.v(0.1 - Math.cos(a) * 2.5, 4.1 + Math.sin(a) * 1.75, 0.12);
        B.add(Q.NUT, i % 2 ? SC : '#c3dde0', M4(p[0], p[1], p[2], g.ry, 0.3, 0.3, 0.12));
      }
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * i) / 12,
          b = (Math.PI * (i + 1)) / 12,
          P = (a, R) => g.v(0.1 - Math.cos(a) * R, 3.8 + Math.sin(a) * R * 0.8, 0.1);
        B.quad(g.v(0.1, 3.8, 0.1), P(b, 2.35), P(a, 2.35), P(a, 2.35), '#e8d2a0');
        B.quad(g.v(0.1, 3.8, 0.1), P(a, 2.35), P(b, 2.35), P(b, 2.35), '#e8d2a0');
      }
      bx(B, g, 2.6, 0.9, 0.08, '#d8804a', 0.1, 4.45, 0.16);
      bx(B, g, 2.1, 0.55, 0.1, '#c8573a', 0.1, 4.45, 0.18);
      {
        const p = g.v(0.1, 5.45, 0.2);
        B.add(Q.NUT, '#d8402a', M4(p[0], p[1], p[2], g.ry, 0.3, 0.3, 0.08));
        for (let i = 0; i < 8; i++) {
          const q = g.v(0.1 + Math.cos(i * 0.785) * 0.4, 5.45 + Math.sin(i * 0.785) * 0.4, 0.2);
          B.add(Q.NUT, '#e2a03a', M4(q[0], q[1], q[2], g.ry, 0.1, 0.1, 0.05));
        }
      }
      for (const s of [-1, 1]) {
        const c = s * 3.25 + 0.1;
        for (const [y, hh, ww, col] of [
          [4.35, 1.35, 1.9, '#ede0b4'],
          [4.35, 1, 1.5, '#e0903a'],
          [4.35, 0.6, 1.1, '#c8573a'],
        ])
          bx(B, g, ww, hh, 0.08, col, c, y, 0.12 + (1.9 - ww) * 0.05);
        bx(B, g, 0.16, 2, 0.16, '#c98f98', s * 4.3 + 0.1, 4.6, 0.1);
      }
      bx(B, g, 3.6, 0.85, 0.16, '#1b1d20', -2, 4.55, 0.55);
      bx(B, g, 3.7, 0.95, 0.08, '#5a5f64', -2, 4.55, 0.46);
      F.quad(
        g.v(-k - 0.4, 3.8, 0.1),
        g.v(k + 0.4, 3.8, 0.1),
        g.v(3.4, 5.9, -4.2),
        g.v(-3.4, 5.9, -4.2),
        '#96503f',
        Q.mat(34, k * 2, 5),
      );
      for (const s of [-1, 1]) {
        const P = [
          g.v(s * 3.4, 5.9, -4.2),
          g.v(s * (k + 0.4), 3.8, 0.1),
          g.v(s * (k + 0.4), 3.8, -13.4),
          g.v(s * 3.4, 5.9, -9.4),
        ];
        s > 0
          ? F.quad(P[1], P[2], P[3], P[0], '#8f4638', Q.mat(34, 13, 5))
          : F.quad(P[2], P[1], P[0], P[3], '#8f4638', Q.mat(34, 13, 5));
      }
      shell(F, g, -3.2, 3.2, -10, -4.4, 5.4, 7, '#e2d6b8', null, true, 32);
      F.quad(g.v(-4, 6.8, -3.6), g.v(4, 6.8, -3.6), g.v(3, 8.4, -5.8), g.v(-3, 8.4, -5.8), '#b9604c', Q.mat(34, 8, 3));
      F.quad(g.v(4, 6.8, -11), g.v(-4, 6.8, -11), g.v(-3, 8.4, -8.4), g.v(3, 8.4, -8.4), '#b9604c', Q.mat(34, 8, 3));
      for (const s of [-1, 1]) {
        const P = [g.v(s * 4, 6.8, -3.6), g.v(s * 4, 6.8, -11), g.v(s * 3, 8.4, -8.4), g.v(s * 3, 8.4, -5.8)];
        s > 0 ? F.quad(...P, '#a5523f', Q.mat(34, 7, 2)) : F.quad(P[1], P[0], P[3], P[2], '#a5523f', Q.mat(34, 7, 2));
      }
      bx(B, g, 5, 0.7, 2.6, '#8a5a48', 0, 8.6, -7.1);
      bx(B, g, 5.4, 0.2, 2.9, '#a5523f', 0, 9, -7.1);
      for (const s of [-1, 1])
        for (let i = 0; i < 10; i++) {
          const p = g.v(s * (0.5 + i * 0.24), 9.35 + Math.sin(i * 1.15) * 0.16 + (i > 7 ? 0.2 : 0), -6.4),
            q = i ? 0.15 - i * 0.005 : 0.24;
          B.add(Q.NUT, i % 2 ? '#4a4f48' : '#6a5a48', M4(p[0], p[1], p[2], i, q, q * 1.1, q));
        }
      {
        const p = g.v(0, 9.5, -6.4);
        B.add(Q.NUT, '#a5783a', M4(p[0], p[1], p[2], 0, 0.2));
      }
      shell(F, f, -h + 1, -15, -24, -5, 0, 3.6, '#d5cdb8', null, true, 32);
      gable(F, f, -h + 1, -15, -24, -5, 3.6, 1, '#7d868a', 0.4);
      shell(F, g, 7.6, 14, -9, -1, 0, 2.8, '#8f8a80', null, true, 37);
      gable(F, g, 7.6, 14, -9, -1, 2.8, 1.3, '#a9b0b2', 0.3); // nhà phụ bên hông
      for (const [a, b, z, y, d] of [
        [3, 9, -36, 6.2, 10],
        [-3, 3, -36, 9.4, 9],
      ])
        shell(F, f, a - 6, b - 6, z - d, z, 0, y, '#d5cfae', '#b9b39a', true, 32);
      {
        const p = f.v(-8.8, 0, -28);
        for (const [a, b] of [
          [-0.35, -0.3],
          [0.35, -0.3],
          [0, 0.4],
        ])
          B.box(0.08, 19, 0.08, '#8f979a', p[0] + a, GY + 9.5, p[2] + b);
        for (let y = 1; y < 19; y += 1.1) B.box(0.75, 0.05, 0.75, '#a3abae', p[0], GY + y, p[2], y);
        for (const y of [13.5, 16, 17.6])
          for (let i = 0; i < 3; i++)
            B.box(0.22, 1.3, 0.16, '#dfe3e4', p[0] + Math.cos(i * 2.1) * 0.55, GY + y, p[2] + Math.sin(i * 2.1) * 0.55, i * 2.1);
      }
      EX.tree(X, f, x => x, r, [0, -h + 1.6, -2.6, 2.3]);
      for (const [x, z] of [
        [h - 3, -20],
        [h - 9, -25],
      ])
        Q.shade(B, f, x, z, r);
      for (const [x, z] of [
        [13, -13],
        [6, -17],
      ])
        EX.planter(X, f, x => x, r, [0, x, z]);
    },
    // Nhà văn hóa khu vực: rào thấp, cổng hai trụ, bảng xanh cắm cờ phướn
    nhavanhoa(X, f, w) {
      const Q = TN.kit,
        { B, F, D } = X,
        { bx, shell } = Q,
        r = rng(4321),
        h = w / 2,
        C = '#e3dfcb';
      D.quad(f.v(-h, 0.06, 0), f.v(h, 0.06, 0), f.v(h, 0.06, -5), f.v(-h, 0.06, -5), '#b9b1a0', [0, 0, 3, 1]);
      shell(F, f, -7.6, h - 0.4, -16, -4, 0, 4.7, C, null, false, 32);
      F.quad(f.v(-7.6, 0, -3.98), f.v(h - 0.4, 0, -3.98), f.v(h - 0.4, 4.7, -3.98), f.v(-7.6, 4.7, -3.98), C, Q.mat(32, w, 4.7));
      bx(B, f, h + 8, 0.34, 1.8, '#cfcab4', h / 2 - 4, 3.5, -3.3);
      for (let x = -7; x < h - 1; x += 0.9) bx(B, f, 0.5, 0.3, 0.5, '#e9e5d2', x, 3.5, -2.3);
      bx(B, f, h - 0.4, 2.6, 0.4, C, h / 2 - 0.2, 6, -4.1);
      bx(B, f, h + 0.4, 0.3, 1.4, '#cfcab4', h / 2 - 0.2, 7.35, -3.8);
      mark(X, f, h / 2 - 0.2, 6, -3.88, h - 1.6, 2, 'TRUNG TÂM VĂN HÓA THỂ THAO XÃ TRUNG AN', '#e3dfcb', '#8a8578');
      for (const x of [-5.6, -2.8, 1.4, 4.2, 7, 9.8]) {
        const d = x > 1 && x < 5;
        bx(B, f, d ? 1.9 : 1.7, d ? 2.5 : 1.5, 0.08, '#f1f0ea', x, d ? 1.3 : 1.8, -3.92);
        for (const k of [-0.42, 0.42]) bx(B, f, 0.7, d ? 2.3 : 1.3, 0.06, '#4a5f78', x + k, d ? 1.3 : 1.8, -3.87);
        for (let y = 0.7; y < 2.4; y += 0.45) bx(B, f, 1.6, 0.04, 0.05, '#f1f0ea', x, y + (d ? 0 : 0.5), -3.83);
      }
      shell(F, f, -h + 0.6, -7.7, -12, -3, 0, 3.3, '#e6d58a', '#9aa3a6', true, 32);
      tarp(X, f, -h + 0.8, -5.8, -3, -0.8, 3.1, '#c9c2b0');
      bx(B, f, 2.6, 0.06, 1.6, '#e0962a', -8.8, 0.9, -1.6);
      bx(B, f, 2, 0.7, 1.1, '#d8a63a', -8.8, 0.5, -1.6);
      const rao = (a, b) => {
        bx(B, f, b - a, 0.45, 0.18, '#cfd0c8', (a + b) / 2, 0.23, 0);
        for (let x = a + 0.1; x < b; x += 0.19) bx(B, f, 0.035, 1.35, 0.035, '#c3cdd3', x, 1.1, 0);
        for (const y of [0.62, 1.55]) bx(B, f, b - a, 0.06, 0.06, '#c3cdd3', (a + b) / 2, y, 0);
      };
      rao(-h, -5.5);
      rao(-2.2, h);
      for (const x of [-h + 0.2, -8.8, 1.6, 5.4, 9, h - 0.2]) {
        bx(B, f, 0.36, 1.9, 0.36, '#d5d8d6', x, 0.95, 0);
        bx(B, f, 0.5, 0.14, 0.5, '#e6e8e4', x, 1.95, 0);
      }
      for (const x of [-5.3, -2.4]) {
        bx(B, f, 0.55, 2.75, 0.55, '#dfe1da', x, 1.38, 0);
        bx(B, f, 0.8, 0.2, 0.8, '#c9ccc4', x, 2.8, 0);
      }
      for (const k of [-1, 1]) {
        const m = -3.85 + k * 0.62;
        for (let i = -2; i <= 2; i++)
          bx(B, f, 0.04, 1.9 + (k * i > 0 ? -1 : 1) * Math.abs(i) * 0.09, 0.04, '#b9cad6', m + i * 0.24, 1.1, 0.05);
        for (const y of [0.35, 1.2]) bx(B, f, 1.2, 0.05, 0.05, '#b9cad6', m, y, 0.05);
        bx(B, f, 1.2, 0.5, 0.03, '#9fb4c6', m, 0.55, 0.04);
      }
      bx(B, f, 3.7, 0.85, 0.1, '#26337a', -3.85, 3.25, 0);
      mark(X, f, -3.85, 3.25, 0.07, 3.6, 0.78, 'NHÀ VĂN HÓA', '#2c3a86', '#f1efe8');
      ['#e07a86', '#e2b52a', '#2f4fa8', '#d8282a', '#e2c02a', '#3f9ac8', '#c8281f'].forEach((c, i) => {
        const x = -5.5 + i * 0.55,
          P = [f.v(x, 3.75, 0.02), f.v(x + 0.32, 3.95, 0.06), f.v(x + 0.26, 4.75, 0.02), f.v(x, 4.85, 0)];
        B.quad(...P, c);
        B.quad(P[3], P[2], P[1], P[0], c);
        bx(B, f, 0.03, 1.2, 0.03, '#d8d8d2', x, 4.25, 0);
      });
      for (const x of [-1, 0.9]) {
        bx(B, f, 1.7, 0.09, 0.42, '#b58a80', x, 0.45, 0.75);
        bx(B, f, 1.7, 0.4, 0.07, '#b58a80', x, 0.78, 0.56);
        for (const k of [-0.6, 0.6]) bx(B, f, 0.14, 0.45, 0.4, '#9a7268', x + k, 0.22, 0.72);
      }
      {
        bx(B, f, 0.07, 2.8, 0.07, '#a9b1b3', 1.9, 1.4, 1.6);
        EX.disc(X, Q.frameAt(...f.v(1.9, 0, 1.3), f.ry + 1.1), x => x, r, [0, 0, 2.6, 0.42, '#c8281f']);
        EX.disc(X, Q.frameAt(...f.v(1.93, 0, 1.33), f.ry + 1.1), x => x, r, [0, 0, 2.6, 0.32, '#2a3f9a']);
      }
    },
    // Vườn kiểng, căn nhà mái ngói xanh xám và nhà ngói cũ bên đường gom
    vuon(X, f, w) {
      const Q = TN.kit,
        { B, F, D } = X,
        { bx, shell, hip, plant } = Q,
        r = rng(4411),
        h = w / 2;
      D.quad(f.v(-h, 0.05, 0), f.v(h, 0.05, 0), f.v(h, 0.05, -26), f.v(-h, 0.05, -26), '#8f8a68', [0, 0, 3, 2]);
      shell(F, f, -13.4, 0.4, -13.4, -3.4, 2.6, 6.7, '#f1f5f7', null, true, 32);
      shell(F, f, -13, 0.2, -13, -3.7, 0, 2.7, '#a3a7a4', null, true, 37);
      hip(F, f, -6.5, -8.4, 15.4, 11.6, 6.6, 2.5, '#5f6b80');
      for (const x of [-7.6, -4.6, -1.6]) {
        bx(B, f, 1.3, 1.5, 0.1, '#eef1f1', x, 4.7, -3.36);
        bx(B, f, 1.1, 1.3, 0.1, '#6a5a50', x, 4.7, -3.31);
      }
      bx(B, f, 14, 0.16, 0.3, '#dfe6ea', -6.5, 2.75, -3.3);
      for (const x of [-6.1, -3.1, -0.2]) bx(B, f, 0.1, 4, 0.06, '#d9e0e4', x, 4.7, -3.36);
      bx(B, f, 4.2, 0.22, 1.7, '#e6eaea', -11.2, 2.7, -2.6);
      for (const x of [-13.1, -11.2, -9.3])
        bx(B, f, 0.34, x < -13 || x > -10 ? 6.2 : 3.6, 0.34, '#aebfcc', x, x < -13 || x > -10 ? 3.1 : 4.5, -2);
      for (let x = -13; x < -9.2; x += 0.26) bx(B, f, 0.05, 0.75, 0.05, '#eef1f1', x, 3.2, -1.9);
      bx(B, f, 4, 0.07, 0.08, '#eef1f1', -11.2, 3.62, -1.9);
      bx(B, f, 1.1, 2.3, 0.08, '#5a3f34', -11.6, 3.95, -3.3);
      hip(F, f, -11.2, -2.9, 5, 3.4, 6.2, 1.9, '#6a7589');
      shell(F, f, 1.4, 11, -9, -1.8, 0, 2.6, '#8a7a68', null, true, 32);
      Q.gable(F, f, 1.4, 11, -9, -1.8, 2.5, 2, '#9a5240', 0.7, true);
      for (let x = -13; x < 10; x += 0.5) {
        const p = f.v(x, 0.1, -0.4 - r() * 0.4);
        Q.crown(p[0], p[1], p[2], 0.34, 0.7, 2, x % 1.1 < 0.5 ? ['#8a2f42', '#a83f4a', '#6f2a3a'] : ['#5f8f3a', '#7fa648'], r);
      }
      for (let x = -11; x < 7; x += 1.4) bx(B, f, 0.06, 1, 0.06, '#8f8a80', x, 0.5, 0);
      for (const y of [0.35, 0.8]) bx(B, f, 18, 0.03, 0.03, '#9aa19c', -2, y, 0);
      for (const [x, z, k] of [
        [7.4, -1.2, 1.2],
        [4.6, -1.3, 1.1],
        [2, -1.2, 1.3],
        [-0.8, -1.5, 1.3],
        [-3.2, -1.3, 1.1],
        [-5.4, -1.6, 1],
        [-7.6, -1.3, 0.9],
      ]) {
        const p = f.v(x, 0, z);
        B.add(TREES.trunk, '#a88a6a', M4(p[0], p[1] + 0.28, p[2], 0, 3.4, 0.5, 3.4));
        B.add(TREES.trunk, '#6d5a44', M4(p[0], p[1] + 1, p[2], r() * 3, 0.7, 1.2, 0.7));
        for (const [a, y, s] of [
          [0, 1.7, 0.62],
          [0.5, 1.35, 0.42],
          [-0.5, 1.25, 0.45],
        ])
          Q.crown(p[0] + a * k, p[1] + y * k, p[2] + a * 0.3, s * k, 0.5 * k, 4, ['#3f7a34', '#4f8f3a', '#6fa648'], r);
      }
      for (let i = 0; i < 16; i++) {
        const p = f.v(-12 + r() * 20, 0.3, -0.9 - r() * 0.9);
        B.add(Q.NUT, ['#d8483b', '#e2703a', '#d85a7a', '#e2c23a'][i % 4], M4(p[0], p[1], p[2], 0, 0.14));
      }
      for (const x of [-14.4, -17.4]) {
        bx(B, f, 0.5, 2.1, 0.5, '#e3e6e4', x, 1.05, -0.2);
        bx(B, f, 0.7, 0.16, 0.7, '#cfd4d2', x, 2.16, -0.2);
      }
      for (let x = -14; x < -11.4; x += 0.26) bx(B, f, 0.12, 1.3, 0.05, '#d9d6cc', x, 0.7, -0.2);
      for (const [k, x, z] of [
        ['leaf', -14, -16],
        ['palm', -17, -12],
        ['palm', -19, -15],
        ['banana', -13, -9],
        ['leaf', 6, -16],
        ['banana', 5, -13],
      ]) {
        const p = f.v(x, 0, z);
        plant(B, k, p[0], p[1], p[2], r);
      }
    },
    // Bãi thấp cạnh dốc cầu phía rạch: cây còng tán rộng, cây lớn tán tròn, kè đá, cổng khung đỏ trắng dưới nước
    mesong(X, f, w) {
      const Q = TN.kit,
        { B, D } = X,
        { bx } = Q,
        r = rng(4357),
        h = w / 2,
        c = canalAt(RT.K.A9 - 142.6) - 23.6;
      D.quad(
        f.v(-h - 9, 0.05, -0.6),
        f.v(h, 0.05, -0.6),
        f.v(h, 0.05, -c + 0.2),
        f.v(-h - 9, 0.05, -c + 0.2),
        '#a08d78',
        [0, 0, 3, 1],
      );
      const tan = (x, z, R, y, cols, n) => {
        for (const [a, b, k] of [
          [0, 0, 3],
          [0.35, 0.2, 2.1],
          [-0.35, -0.1, 2.2],
        ]) {
          const v = f.v(x + a, y * 0.4, z + b);
          B.add(TREES.trunk, '#5f4a3a', M4(v[0], v[1], v[2], a * 3, k * 0.62, y * 0.82, k * 0.62));
        }
        for (let i = 0; i < n; i++) {
          const a = (i / n) * 6.283 + (i % 2) * 0.3,
            q = i % 2 ? 0.78 : 0.42,
            v = f.v(x + Math.cos(a) * R * q, y + (i % 3) * 0.28, z + Math.sin(a) * R * q * 0.85),
            A = f.v(x, y * 0.72, z);
          for (const [u, w] of [
            [A, v],
            [v, A],
          ])
            B.quad(u, w, [w[0], w[1] + 0.12, w[2]], [u[0], u[1] + 0.24, u[2]], '#5f4a3a');
          Q.crown(v[0], v[1], v[2], R * 0.3, R * 0.1, 6, cols, r);
        }
      };
      tan(-10.6, -7.6, 6.4, 4.3, ['#5f8a3a', '#6f9c44', '#86ad50', '#4f7a34'], 11);
      EX.tree(X, f, x => x, r, [0, -0.4, -2.2, 3.5]);
      for (let i = 0; i < 26; i++) {
        const p = f.v(h - r() * 7, r() * 0.35, -c + 0.3 - r() * 0.9);
        B.add(Q.NUT, ['#8f8d86', '#a5a298', '#77756e'][i % 3], M4(p[0], p[1], p[2], r() * 3, 0.3 + r() * 0.2, 0.22, 0.3));
      }
      for (let x = -h - 8; x < h; x += 2.4) {
        bx(B, f, 0.22, 1, 0.22, '#9a968a', x, 0.5, -c + 0.5);
      }
      for (const y of [0.45, 0.85]) bx(B, f, w + 8, 0.05, 0.05, '#7fae9a', -4, y, -c + 0.5);
      for (const x of [-1.8, 1.8])
        for (let i = 0; i < 7; i++) bx(B, f, 0.24, 0.5, 0.24, i % 2 ? '#f1efe8' : '#c8392f', x, -1.4 + i * 0.5, -c - 5);
      for (let i = 0; i < 8; i++) bx(B, f, 0.5, 0.24, 0.24, i % 2 ? '#f1efe8' : '#c8392f', -1.75 + i * 0.5, 1.85, -c - 5);
      bx(B, f, 0.07, 2.6, 0.07, '#a9b1b3', h - 1.6, 1.3, 1.6);
      {
        const g = Q.frameAt(...f.v(h - 1.6, 0, 1.6), f.ry - 1.4),
          P = [
            [-0.42, 2.7],
            [0.42, 2.7],
            [0, 2],
          ].map(([x, y]) => g.v(x, y, 0.06));
        B.quad(P[2], P[1], P[0], P[0], '#f1efe8');
        B.quad(P[2], P[0], P[1], P[1], '#c9ccca');
      }
    },
    // Chùa Hòa Hảo ở cầu Xẻo Cách: giản dị, tông nâu và vàng nhạt
    hoahao(X, f, w, n) {
      const Q = TN.kit,
        { B, F, G } = X,
        { bx, shell, hip, label } = Q,
        r = rng(18),
        h = w / 2,
        N = '#6b4226';
      Q.yard(B, f, w, -34, 0, '#b7a98d');
      Q.fence(B, f, w, 7, '#e3cfa2');
      bx(B, f, 9.6, 1.2, 0.5, N, 0, 4.4, 0);
      label(G, f, 0, 4.4, 0.28, 9, 1.05, n, N, '#f3dc9a');
      for (const x of [-4.2, 4.2]) bx(B, f, 0.7, 4, 0.8, '#e3cfa2', x, 2, 0);
      hip(F, f, 0, 0, 11, 2.4, 5, 1.1, '#a4452f');
      bx(B, f, 20, 0.7, 16, '#c9b78e', 0, 0.35, -18);
      shell(F, f, -8, 8, -24, -12, 0.7, 5, '#efe0b8', null);
      for (let x = -8; x <= 8; x += 4) bx(B, f, 0.45, 4.3, 0.45, N, x, 2.85, -10.6);
      for (const x of [-4.6, 0, 4.6]) bx(B, f, 2.3, 2.9, 0.1, N, x, 2.2, -11.9);
      hip(F, f, 0, -17.6, 21, 17, 5, 2.6, '#a4452f');
      shell(F, f, -4.5, 4.5, -21, -14, 7, 9, '#efe0b8', null);
      hip(F, f, 0, -17.5, 12.4, 10, 9, 2.4, '#a4452f');
      label(G, f, 0, 5.4, -8.8, 7, 0.9, 'PHẬT GIÁO HÒA HẢO', N, '#f3dc9a');
      bx(B, f, 0.1, 9, 0.1, '#d9dee0', -h + 3, 4.5, -4);
      bx(B, f, 1.8, 1.2, 0.04, '#7a4a26', -h + 3.95, 8.3, -4);
      for (const x of [-11, 11]) for (const z of [-5, -14]) Q.shade(B, f, x, z, r, z < -9 ? 'leaf' : 'areca');
    },
    // Quán cà phê võng ven đường
    cafe(X, f, w, n) {
      const Q = TN.kit,
        { B, F, G } = X,
        { bx, gable, label } = Q,
        r = rng(w * 3 + n.length),
        h = w / 2 - 0.4;
      Q.yard(B, f, w, -18, 0, '#b7a98d');
      gable(F, f, -h, h, -13, -1, 2.7, 1.5, '#9c7a4a', 0.5, true);
      for (let x = -h + 0.2; x <= h; x += (h * 2 - 0.4) / 5)
        for (const z of [-12.6, -9, -5.2, -1.4]) bx(B, f, 0.13, 2.8, 0.13, '#7d6a4a', x, 1.4, z);
      for (const z of [-11, -7.2, -3.4])
        for (let i = 0; i < 5; i++) {
          const x = -h + 0.3 + (i * (h * 2 - 0.4)) / 5;
          if (r() < 0.85)
            net(B, f, x, x + (h * 2 - 0.4) / 5 - 0.1, z, ['#d8483b', '#2f6fb0', '#4f9a63', '#e2b84a'][Math.floor(r() * 4)]);
        }
      label(G, f, 0, 3.1, 0.1, 6, 0.9, n, '#4a2f1c', '#ffe27a');
      bx(B, f, 2, 1, 0.8, '#a9743f', -h + 1.6, 0.6, -1.6);
      for (let i = 0; i < 4; i++) Q.moto(B, f, 1 + i * 0.9, 0.9, 0.1, MOTO[i]);
      for (const x of [-h - 0.2, h + 0.2]) Q.shade(B, f, x, -0.6, r, 'leaf');
    },
    rice(X, f, w, n) {
      const Q = TN.kit,
        { B, F, G } = X,
        { bx, shell, gable, label } = Q,
        h = w / 2 - 0.2;
      shell(F, f, -h, h, -18, -3, -0.2, 4.4, '#e9e2cf', null, false);
      gable(F, f, -h, h, -18, -0.4, 4.4, 1.6, '#8a9aa3', 0.3);
      for (const x of [-h, h]) bx(B, f, 0.2, 4.4, 0.2, '#8b9194', x, 2.2, -0.6);
      label(G, f, 0, 4.5, 0.06, w - 0.8, 1.1, n, '#8a5a10', '#fff');
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4 - (i >> 1); j++)
          bx(B, f, 1.6, 0.5, 0.9, i % 2 ? '#f0ead8' : '#e2d9c0', -h + 1.6 + j * 1.75, 0.4 + i * 0.5, -4.4);
      for (let i = 0; i < 4; i++) {
        bx(B, f, 1, 0.5, 0.8, '#8a6a45', 1.2 + i * 1.15, 0.45, -1.4);
        bx(B, f, 0.9, 0.12, 0.7, '#f4f1e4', 1.2 + i * 1.15, 0.75, -1.4);
      }
      Q.moto(B, f, -h + 1.4, 0.8, 0.3, '#1f3f6e');
      const p = f.v(0, 0, -2.4);
      person(B, p[0], p[1], p[2], f.ry, '#2f6fb0');
    },
    clinic(X, f, w, n) {
      const Q = TN.kit,
        { B, G } = X,
        r = rng(8);
      Q.yard(B, f, w, -30, 0, '#c2bcab');
      Q.fence(B, f, w, 6, '#dfe4e6');
      const H = Q.campus(X, f, w - 5, 10, 2, 30, '#fbf6e2', '#a4452f', -13);
      Q.label(G, f, 0, H - 0.1, -12.5, w - 8, 1.3, n, '#0f5e8c');
      const p = f.v(0, 4, -12.7);
      B.box(0.4, 1.3, 0.1, '#c8271c', p[0], p[1], p[2], f.ry).box(1.3, 0.4, 0.1, '#c8271c', p[0], p[1], p[2], f.ry);
      for (const x of [-w / 2 + 3, w / 2 - 3]) Q.shade(B, f, x, -5, r, 'areca');
      Q.flag(B, f, -5, -4, 7);
      for (let i = 0; i < 5; i++) Q.moto(B, f, 3 + i * 0.9, -4, 0, MOTO[i % 4]);
    },
  };
})();
