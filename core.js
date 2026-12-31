// Tuyến đường, vật lý xe khách, giao thông và lịch chuyến. Không phụ thuộc DOM nên test được bằng node.
// Quy ước: hướng h có fwd = (sin h, cos h); d là độ lệch ngang so với tim đường, + là bên phải khi đi từ TP.HCM lên Đà Lạt.
const DS = 2,
  HALF = 8.6,
  WB = 6.2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = t => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
function hash(a, b = 0) {
  let t = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x3c6ef372, 0xc2b2ae35);
  t = Math.imul(t ^ (t >>> 15), 0x2c1b3c6d);
  t = Math.imul(t ^ (t >>> 12), 0x297a2d39);
  return ((t ^ (t >>> 15)) >>> 0) / 4294967296;
}
function rng(seed) {
  let k = 0;
  return () => hash(seed, ++k);
}

// Mỗi tuyến tự mang dữ liệu riêng; setRoute() nạp tuyến đang chạy vào các biến dùng chung bên dưới.
// scale: 1 km trong game bằng bao nhiêu km trên biển báo. segs: [chiều dài, góc rẽ phải (độ)]
// chuỗi cua liên tiếp: bán kính, đoạn thẳng nối giữa hai cua, các góc rẽ
const bends = (r, gap, ...a) =>
  a.flatMap(x => [
    [Math.max(60, Math.round((((Math.abs(x) * Math.PI) / 180) * r) / 10) * 10), x],
    [gap, 0],
  ]);
const ROUTES = [
  {
    name: 'Sài Gòn – Đà Lạt',
    note: 'Độ khó 3/5. Tuyến dài, có đồng bằng, đèo Bảo Lộc và cao nguyên.',
    scale: 30,
    blur: 45,
    stops: [
      { name: 'TP. Hồ Chí Minh', short: 'TP.HCM', s: 250 },
      { name: 'Dầu Giây', short: 'Dầu Giây', s: 2700 },
      { name: 'Bảo Lộc', short: 'Bảo Lộc', s: 6500 },
      { name: 'Đà Lạt', short: 'Đà Lạt', s: 9650 },
    ],
    rests: [
      { name: 'Trạm dừng Đồi Tre', s: 4400, rest: true },
      { name: 'Trạm dừng Thông Reo', s: 8220, rest: true },
    ],
    tolls: [
      { name: 'Trạm thu phí Dầu Giây', s: 2080, fee: 70000 },
      { name: 'Trạm thu phí Định Quán', s: 4080, fee: 52000 },
      { name: 'Trạm thu phí Bảo Lộc', s: 7660, fee: 52000 },
    ],
    police: [3480, 7290],
    lights: [900, 2500, 6330, 9430],
    cams: [1950, 3650, 5700, 7200],
    boards: [1500, 3300, 5000, 7000, 8700],
    bridges: [],
    limits: [
      [0, 50],
      [1250, 90],
      [2400, 50],
      [3000, 90],
      [4730, 60],
      [6250, 50],
      [6820, 80],
      [8470, 60],
      [9300, 50],
    ],
    towns: [
      [0, 1200, 'city'],
      [2380, 3000, 'town'],
      [6250, 6820, 'town'],
      [9280, 9950, 'dalat'],
    ],
    segs: [
      [450, 0],
      [180, 25],
      [300, 0],
      [200, -40],
      [350, 0],
      [300, 30],
      [500, 0],
      [200, -35],
      [450, 0],
      [300, 45],
      [400, 0],
      [300, -50],
      [800, 0],
      [130, 60],
      [60, 0],
      [170, -110],
      [60, 0],
      [180, 115],
      [70, 0],
      [190, -120],
      [60, 0],
      [170, 100],
      [70, 0],
      [150, -70],
      [210, 20],
      [550, 0],
      [250, -35],
      [300, 0],
      [220, 60],
      [200, 0],
      [200, -50],
      [500, 0],
      [180, 70],
      [80, 0],
      [200, -90],
      [90, 0],
      [180, 60],
      [100, -15],
      [650, 0],
    ],
    elev: [
      [0, 4],
      [2900, 8],
      [3450, 18],
      [4000, 12],
      [4730, 22],
      [6250, 125],
      [6800, 128],
      [7300, 150],
      [7700, 138],
      [8000, 150],
      [8470, 152],
      [9300, 205],
      [9950, 208],
    ],
  },
  // Quốc lộ 91 dọc sông Hậu: đồng bằng, kênh rạch, sông nằm bên phải khi đi về Thốt Nốt
  {
    name: 'Ninh Kiều – Thốt Nốt',
    note: 'Độ khó 1/5. Đường bằng dọc sông Hậu, dễ lái, hợp để làm quen.',
    scale: 10,
    blur: 14,
    delta: true,
    stops: [
      { name: 'Ninh Kiều', short: 'Ninh Kiều', s: 250 },
      { name: 'Bình Thủy', short: 'Bình Thủy', s: 850 },
      { name: 'Ô Môn', short: 'Ô Môn', s: 2350 },
      { name: 'Thốt Nốt', short: 'Thốt Nốt', s: 4450 },
    ],
    rests: [{ name: 'Trạm dừng Vườn Cò', s: 2900, rest: true }],
    tolls: [{ name: 'Trạm thu phí Quốc lộ 91', s: 3480, fee: 35000 }],
    police: [1800],
    lights: [480, 1120, 2200, 4290],
    cams: [1700, 3350],
    boards: [1240, 1850, 3200, 4000],
    bridges: [
      { name: 'Cầu Trà Nóc', s: 1400 },
      { name: 'Cầu Ô Môn', s: 2010 },
      { name: 'Cầu Cần Thơ Bé', s: 3700 },
    ],
    limits: [
      [0, 50],
      [1230, 80],
      [2130, 50],
      [2640, 80],
      [4200, 50],
    ],
    towns: [
      [0, 660, 'mekong'],
      [660, 1230, 'town'],
      [2150, 2620, 'town'],
      [4210, 4750, 'town'],
    ],
    segs: [
      [380, 0],
      [160, 20],
      [130, 0],
      [80, -15],
      [280, 0],
      [220, -30],
      [250, 0],
      [220, 35],
      [220, 0],
      [200, -25],
      [380, 0],
      [240, 30],
      [300, 0],
      [260, -40],
      [280, 0],
      [240, 25],
      [250, 0],
      [160, -10],
      [500, 0],
    ],
    elev: [
      [0, 3],
      [1230, 3],
      [1355, 8],
      [1445, 8],
      [1570, 3],
      [1840, 3],
      [1965, 8],
      [2055, 8],
      [2160, 3],
      [3530, 3],
      [3655, 8],
      [3745, 8],
      [3870, 3],
      [4750, 3],
    ],
  },
  // Đèo Hải Vân: leo từ biển lên đỉnh rồi đổ xuống Lăng Cô, biển bên phải khi đi ra Huế
  {
    name: 'Đà Nẵng – Lăng Cô',
    note: 'Độ khó 4/5. Qua đèo Hải Vân: cua tay áo liên tục, một bên núi một bên biển.',
    scale: 8.5,
    pace: 32,
    blur: 30,
    theme: 'coast',
    poles: 1000,
    pass: [1080, 4130],
    drop: 330,
    water: { y: 1.2, color: '#4fa9bd', from: 0 },
    stops: [
      { name: 'Đà Nẵng', short: 'Đà Nẵng', s: 250 },
      { name: 'Nam Ô', short: 'Nam Ô', s: 920 },
      { name: 'Lăng Cô', short: 'Lăng Cô', s: 4520 },
    ],
    rests: [{ name: 'Trạm dừng Đỉnh Hải Vân', s: 2570, rest: true }],
    tolls: [{ name: 'Trạm thu phí Bắc Hải Vân', s: 4235, fee: 52000 }],
    police: [1045],
    lights: [470, 4380],
    cams: [1180],
    boards: [1110, 2760, 4100],
    bridges: [],
    steep: [
      [1140, 1],
      [2390, -1],
      [2745, 1],
      [4080, -1],
    ],
    limits: [
      [0, 50],
      [1080, 40],
      [4120, 60],
      [4330, 50],
    ],
    towns: [
      [0, 700, 'city'],
      [700, 1060, 'town'],
      [4330, 4780, 'town'],
    ],
    segs: [
      [460, 0],
      [160, -20],
      [120, 20],
      [340, 0],
      ...bends(60, 50, 50, -110, 130),
      ...bends(36, 80, -160, 165, -160, 160),
      [150, -90],
      [300, 0],
      [130, 70],
      [60, 0],
      ...bends(38, 75, -150, 155, -155, 150),
      [160, -100],
      [60, 0],
      [140, 50],
      [160, -15],
      [650, 0],
    ],
    elev: [
      [0, 4],
      [1080, 4],
      [2440, 98],
      [2700, 98],
      [4130, 5],
      [4780, 4],
    ],
    amp: [
      [0, 0],
      [1000, 3],
      [1200, 60],
      [4100, 60],
      [4330, 4],
      [4780, 4],
    ],
    side: [
      [0, 0.06],
      [1000, 0.1],
      [1200, 0.7],
      [4100, 0.7],
      [4330, 0.12],
      [4780, 0.12],
    ],
  },
  // Cao nguyên đá Đồng Văn, qua Mã Pí Lèng nhìn xuống sông Nho Quế
  {
    name: 'Hà Giang – Mèo Vạc',
    note: 'Độ khó 4/5. Cao nguyên đá và Mã Pí Lèng: dài, quanh co, vực sâu.',
    scale: 22,
    pace: 24,
    blur: 30,
    theme: 'karst',
    poles: 1000,
    pass: [480, 7540],
    drop: 260,
    water: { y: 12, color: '#3fae9b', from: 6500 },
    stops: [
      { name: 'Hà Giang', short: 'Hà Giang', s: 250 },
      { name: 'Yên Minh', short: 'Yên Minh', s: 4380 },
      { name: 'Đồng Văn', short: 'Đồng Văn', s: 6720 },
      { name: 'Mèo Vạc', short: 'Mèo Vạc', s: 7790 },
    ],
    rests: [
      { name: 'Trạm dừng Cổng Trời', s: 2380, rest: true },
      { name: 'Trạm dừng Đá Tai Mèo', s: 5590, rest: true },
    ],
    tolls: [],
    police: [2990, 7565],
    lights: [420],
    cams: [1000, 6150],
    boards: [560, 2700, 4700, 6000, 7400],
    bridges: [],
    steep: [
      [640, 1],
      [2210, -1],
      [2560, 1],
      [4650, 1],
      [5400, -1],
      [6950, 1],
    ],
    limits: [
      [0, 50],
      [480, 40],
      [4200, 50],
      [4570, 40],
      [6560, 50],
      [6900, 40],
      [7540, 50],
    ],
    towns: [
      [0, 470, 'town'],
      [4220, 4550, 'town'],
      [6570, 6880, 'town'],
      [7640, 8085, 'town'],
    ],
    segs: [
      [460, 0],
      ...bends(70, 50, 60, -110, 120, -130),
      ...bends(38, 80, 155, -160, 160, -160, 150),
      [140, -85],
      [280, 0],
      ...bends(60, 60, 70, -130, 120, -140, 150, -120),
      ...bends(40, 90, 145, -155, 100),
      [340, 0],
      ...bends(65, 50, -80, 130, -140, 130, -90),
      [280, 0],
      ...bends(50, 60, 80, -140, 150, -140, 100),
      [320, 0],
      ...bends(48, 45, 70, -120, 130, -110, 60),
      [560, 0],
    ],
    elev: [
      [0, 10],
      [460, 10],
      [2240, 130],
      [2520, 132],
      [4210, 60],
      [4550, 60],
      [5450, 125],
      [5730, 127],
      [6560, 118],
      [6880, 120],
      [7150, 138],
      [7525, 118],
      [8085, 118],
    ],
    amp: [
      [0, 8],
      [500, 40],
      [1200, 75],
      [4100, 60],
      [4400, 25],
      [4800, 75],
      [6500, 60],
      [6720, 20],
      [7000, 80],
      [7500, 60],
      [7790, 15],
    ],
    side: [
      [0, 0],
      [600, 0.3],
      [4200, 0.2],
      [4600, 0.4],
      [6560, 0.1],
      [6950, 0.95],
      [7480, 0.95],
      [7640, 0.1],
    ],
  },
  // Hai tuyến đường hẹp: narrow là các đoạn chỉ còn mỗi chiều một làn; mist là sương mù trên đỉnh
  {
    name: 'Sa Pa – Lai Châu',
    note: 'Độ khó 5/5. Đèo Ô Quy Hồ: đường hẹp mỗi chiều một làn, cua gắt sát vực, sương mù trên đỉnh.',
    scale: 13,
    pace: 21,
    fare: 1.4,
    busy: 0.6,
    blur: 30,
    theme: 'mount',
    poles: 0,
    pass: [480, 5190],
    drop: 230,
    narrow: [
      [480, 2330],
      [2560, 4150],
      [4440, 5190],
    ],
    mist: [
      [1300, 0],
      [2050, 1],
      [2900, 1],
      [3500, 0],
    ],
    stops: [
      { name: 'Sa Pa', short: 'Sa Pa', s: 250 },
      { name: 'Tam Đường', short: 'Tam Đường', s: 4290 },
      { name: 'Lai Châu', short: 'Lai Châu', s: 5440 },
    ],
    rests: [{ name: 'Trạm dừng Ô Quy Hồ', s: 2445, rest: true }],
    tolls: [],
    police: [5235],
    lights: [420],
    cams: [],
    boards: [530, 2640, 4500],
    bridges: [],
    steep: [
      [570, 1],
      [2240, -1],
      [2660, 1],
      [4060, -1],
    ],
    limits: [
      [0, 50],
      [480, 30],
      [2340, 40],
      [2560, 30],
      [4160, 50],
      [4430, 30],
      [5190, 50],
    ],
    towns: [
      [0, 470, 'dalat'],
      [4170, 4430, 'town'],
      [5200, 5720, 'town'],
    ],
    segs: [
      [460, 0],
      [150, -15],
      [90, 0],
      ...bends(34, 45, 70, -120, 130, -140),
      ...bends(24, 50, 160, -150, 165, -170, 160, -150, 155),
      ...bends(28, 45, -120, 130, -85),
      [300, 0],
      ...bends(26, 45, 95, -150, 165, -160, 170, -165, 150),
      ...bends(24, 55, -160, 155, -165, 160),
      ...bends(40, 50, -95, 60),
      [340, 0],
      ...bends(30, 45, -80, 140, -150, 160, -150, 90),
      [560, 0],
    ],
    elev: [
      [0, 60],
      [460, 60],
      [2295, 205],
      [2595, 208],
      [4120, 90],
      [4460, 88],
      [5160, 50],
      [5720, 50],
    ],
    amp: [
      [0, 20],
      [500, 50],
      [1000, 95],
      [4000, 95],
      [4290, 30],
      [4700, 70],
      [5440, 20],
    ],
    side: [
      [0, 0.1],
      [600, 0.5],
      [1200, 0.8],
      [4000, 0.8],
      [4290, 0.1],
      [4700, 0.5],
      [5200, 0.1],
    ],
  },
  {
    name: 'Bảo Lạc – Xuân Trường',
    note: 'Độ khó 5+. Dốc 15 tầng Mẻ Pia: cua tay áo xếp chồng, bán kính 20 m, đường hẹp nhất.',
    scale: 5,
    pace: 12,
    fare: 2.5,
    busy: 0.45,
    blur: 30,
    theme: 'karst',
    poles: 0,
    pass: [480, 4170],
    drop: 160,
    span: 30,
    narrow: [
      [480, 3215],
      [3470, 4170],
    ],
    stops: [
      { name: 'Bảo Lạc', short: 'Bảo Lạc', s: 250 },
      { name: 'Xuân Trường', short: 'Xuân Trường', s: 4430 },
    ],
    rests: [{ name: 'Trạm dừng Mẻ Pia', s: 3342, rest: true }],
    tolls: [],
    police: [],
    lights: [420],
    cams: [],
    boards: [530, 3560],
    bridges: [],
    steep: [
      [570, 1],
      [3170, -1],
      [3530, 1],
    ],
    limits: [
      [0, 50],
      [480, 30],
      [1110, 20],
      [3190, 30],
      [4170, 50],
    ],
    towns: [
      [0, 470, 'town'],
      [4190, 4712, 'town'],
    ],
    segs: [
      [460, 0],
      [140, 20],
      [80, 0],
      ...bends(26, 40, -70, 120, -140, 90),
      ...bends(20, 72, -105, 172, -172, 172, -172, 172, -172, 172, -172, 172, -172, 172, -172, 172, -172, 90),
      [300, 0],
      ...bends(24, 45, -90, 150, -160, 165, -160, 110),
      [560, 0],
    ],
    elev: [
      [0, 20],
      [460, 20],
      [1110, 58],
      [3192, 222],
      [3492, 224],
      [4152, 188],
      [4712, 188],
    ],
    amp: [
      [0, 15],
      [600, 45],
      [3300, 45],
      [4400, 15],
    ],
    side: [
      [0, 0],
      [600, 0.2],
      [1200, 0.35],
      [3200, 0.35],
      [3600, 0.5],
      [4200, 0.1],
    ],
  },
  // Đường ven biển một làn chung hai chiều, không lan can: single là các đoạn một làn, cứ ~185 m có một chỗ tránh xe
  {
    name: 'Vĩnh Hy – Bình Tiên',
    note: 'Độ khó 6/5. Đường ven biển chỉ một làn cho cả hai chiều, không lan can, lệch bánh là rớt vực.',
    scale: 6,
    pace: 16,
    fare: 2.5,
    busy: 0.4,
    blur: 30,
    theme: 'coast',
    poles: 0,
    pass: [1, 2],
    drop: 300,
    span: 18,
    water: { y: 1.2, color: '#3fa6c4', from: 0 },
    narrow: [
      [480, 2125],
      [2345, 3690],
    ],
    single: [
      [590, 2065],
      [2405, 3630],
    ],
    stops: [
      { name: 'Vĩnh Hy', short: 'Vĩnh Hy', s: 250 },
      { name: 'Bình Tiên', short: 'Bình Tiên', s: 3890 },
    ],
    rests: [{ name: 'Trạm dừng Ngắm Biển', s: 2235, rest: true }],
    tolls: [],
    police: [],
    lights: [420],
    cams: [],
    boards: [530, 2370],
    bridges: [],
    steep: [
      [560, 1],
      [2080, -1],
      [2390, 1],
    ],
    limits: [
      [0, 50],
      [480, 30],
      [2130, 40],
      [2340, 30],
      [3690, 50],
    ],
    towns: [
      [0, 470, 'town'],
      [3710, 4170, 'town'],
    ],
    segs: [
      [460, 0],
      [160, 20],
      [60, 0],
      ...bends(30, 40, -70, 95, -110, 120, -105, 80),
      ...bends(24, 45, -100, 125, -130, 120, -95, 100, -85),
      [70, 45],
      [300, 0],
      ...bends(26, 40, -60, 115, -125, 110, -120, 130, -110, 90),
      ...bends(32, 55, -95, 100, -80),
      [80, 40],
      [560, 0],
    ],
    elev: [
      [0, 5],
      [470, 5],
      [1200, 55],
      [1650, 40],
      [2085, 62],
      [2385, 62],
      [2900, 90],
      [3650, 28],
      [4170, 26],
    ],
    amp: [
      [0, 2],
      [600, 45],
      [2000, 50],
      [2235, 20],
      [2600, 55],
      [3600, 45],
      [3890, 6],
    ],
    side: [
      [0, 0.1],
      [560, 0.5],
      [700, 0.8],
      [2060, 0.8],
      [2235, 0.25],
      [2450, 0.9],
      [3600, 0.8],
      [3750, 0.15],
    ],
  },
  {
    name: 'Bãi Bụt – Đỉnh Bàn Cờ',
    note: 'Độ khó 7/5. Leo núi Sơn Trà nhìn xuống biển: một làn, không lan can, cua gắt và dốc nhất game.',
    scale: 4,
    pace: 10,
    fare: 4,
    busy: 0.3,
    blur: 30,
    theme: 'coast',
    poles: 0,
    pass: [1, 2],
    drop: 420,
    span: 24,
    water: { y: 1.2, color: '#3fa6c4', from: 0 },
    narrow: [[480, 3150]],
    single: [[570, 3090]],
    mist: [
      [2300, 0],
      [3000, 0.55],
      [3640, 0.55],
    ],
    stops: [
      { name: 'Bãi Bụt', short: 'Bãi Bụt', s: 250 },
      { name: 'Đỉnh Bàn Cờ', short: 'Bàn Cờ', s: 3370 },
    ],
    rests: [],
    tolls: [],
    police: [],
    lights: [420],
    cams: [],
    boards: [530],
    bridges: [],
    steep: [
      [560, 1],
      [3130, -1],
    ],
    limits: [
      [0, 50],
      [480, 20],
      [3150, 40],
    ],
    towns: [[0, 470, 'town']],
    segs: [
      [460, 0],
      [140, -15],
      [60, 0],
      ...bends(26, 38, 60, -115, 95, -130, 110, -120, 85),
      ...bends(22, 36, -120, 125, -140, 135, -125, 120, -135, 130, -120),
      ...bends(24, 40, 110, -105, 110, -100, 110, -100, 100, -90),
      [70, 20],
      [560, 0],
    ],
    elev: [
      [0, 5],
      [470, 5],
      [3080, 222],
      [3640, 224],
    ],
    amp: [
      [0, 2],
      [600, 40],
      [3000, 50],
      [3200, 18],
      [3640, 18],
    ],
    side: [
      [0, 0.1],
      [560, 0.5],
      [700, 0.85],
      [3050, 0.85],
      [3250, 0.3],
      [3640, 0.3],
    ],
  },
];
const bayOf = (z, dir) => (z.curb || (z.side && z.side !== dir) ? z.bay || 7.35 : BAY); // trạm sát lề, hoặc bến chỉ nằm một bên đường
const BAY = 22.4; // độ lệch ngang của ô đỗ
let NODES = [],
  LINKS = []; // chỗ tránh xe và các đoạn một làn nằm giữa chúng
let RT, SCALE, STOPS, RESTS, ZONES, LIGHTS, CAMS, LIMITS, TOWNS, R;
const lerpKeys = (K, s) => {
  let i = 0;
  while (i < K.length - 2 && K[i + 1][0] < s) i++;
  return K[i][1] + (K[i + 1][1] - K[i][1]) * clamp((s - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1);
};
const boxBlur = (a, r) => {
  const p = [0];
  for (const v of a) p.push(p[p.length - 1] + v);
  return a.map((_, i) => {
    const lo = Math.max(0, i - r),
      hi = Math.min(a.length - 1, i + r);
    return (p[hi + 1] - p[lo]) / (hi - lo + 1);
  });
};

function setRoute(k) {
  if (ROUTES[k].path) return TN.load(k); // tuyến dựng theo tọa độ thật, xem map.js
  RT = ROUTES[k];
  setLinks();
  SCALE = RT.scale;
  STOPS = RT.stops;
  RESTS = RT.rests;
  ZONES = [...STOPS, ...RESTS];
  LIGHTS = RT.lights;
  CAMS = RT.cams;
  LIMITS = RT.limits;
  TOWNS = RT.towns;
  let cv = [];
  for (const [l, deg] of RT.segs) for (let k = 0; k < l / DS; k++) cv.push((deg * Math.PI) / 180 / l);
  cv = boxBlur(cv, 11);
  const N = cv.length,
    x = [0],
    z = [0],
    h = [0];
  for (let i = 1; i < N; i++) {
    h.push(h[i - 1] - cv[i] * DS);
    x.push(x[i - 1] + Math.sin(h[i - 1]) * DS);
    z.push(z[i - 1] + Math.cos(h[i - 1]) * DS);
  }
  const y = boxBlur(
    cv.map((_, i) => lerpKeys(RT.elev, i * DS)),
    RT.blur,
  );
  R = { N, len: (N - 1) * DS, x, y, z, h, cv };
}
setRoute(0);

function road(s, d = 0) {
  const f = clamp(s / DS, 0, R.N - 1.001),
    i = Math.floor(f),
    u = f - i,
    m = a => a[i] + (a[i + 1] - a[i]) * u,
    h = m(R.h);
  if (d && RT.lat) d = RT.lat(s, d); // RT.lat: mặt cắt đường thay đổi theo đoạn (dải phân cách, đường hẹp)
  return { x: m(R.x) - Math.cos(h) * d, z: m(R.z) + Math.sin(h) * d, y: m(R.y), h };
}
const grade = s => {
  const i = clamp(Math.round(s / DS), 1, R.N - 2);
  return (R.y[i + 1] - R.y[i - 1]) / (2 * DS);
};
function locate(x, z, idx) {
  if (idx == null) {
    let b = 1e12;
    for (let i = 0; i < R.N; i += 6) {
      const q = (x - R.x[i]) ** 2 + (z - R.z[i]) ** 2;
      if (q < b) {
        b = q;
        idx = i;
      }
    }
  }
  let best = 1e12,
    bi = idx;
  for (let i = Math.max(0, idx - 9); i <= Math.min(R.N - 1, idx + 9); i++) {
    const q = (x - R.x[i]) ** 2 + (z - R.z[i]) ** 2;
    if (q < best) {
      best = q;
      bi = i;
    }
  }
  const dx = x - R.x[bi],
    dz = z - R.z[bi],
    sh = Math.sin(R.h[bi]),
    ch = Math.cos(R.h[bi]);
  return { idx: bi, s: bi * DS + dx * sh + dz * ch, d: -dx * ch + dz * sh };
}
const zoneAt = (s, r = 90) => ZONES.find(z => Math.abs(z.s - s) < r);
const bridgeAt = (s, r) => RT.bridges.find(q => Math.abs(q.s - s) < r);
const townAt = s => TOWNS.find(t => s >= t[0] && s < t[1])?.[2] || null;
const tollAt = (s, r) => RT.tolls.find(q => Math.abs(q.s - s) < r);
// gờ giảm tốc trước trạm thu phí và đầu khu dân cư, theo từng chiều
const rumbles = () =>
  [
    ...RT.tolls.flatMap(q =>
      [1, -1].flatMap(dir => [
        { s: q.s - dir * 80, dir },
        { s: q.s - dir * 62, dir },
      ]),
    ),
    ...TOWNS.filter(t => t[2] !== 'ribbon').flatMap(t => [
      { s: t[0] - 22, dir: 1 },
      { s: t[1] + 22, dir: -1 },
    ]),
  ].filter(q => q.s > 30 && q.s < R.len - 30);
const limitAt = s => {
  if (tollAt(s, 45)) return 30;
  let v = 50;
  for (const [a, l] of LIMITS) if (s >= a) v = l;
  return v;
};
// nAt: 0 = đường 4 làn, 1 = đường hẹp 2 làn. shrink: lề đường thụt vào bao nhiêu mét
function nAt(s) {
  let n = 0;
  if (RT.narrow) for (const [a, e] of RT.narrow) n = Math.max(n, smooth((s - a) / 55) * smooth((e - s) / 55));
  return n;
}
// gAt: 1 = một làn chung hai chiều (rộng 4,6 m), tụt về 0 ở chỗ tránh xe
function gAt(s) {
  let n = 0;
  if (RT.single) {
    for (const [a, e] of RT.single) n = Math.max(n, smooth((s - a) / 30) * smooth((e - s) / 30));
    if (n) for (const q of NODES) n *= smooth((Math.abs(q - s) - 15) / 10);
  }
  return n;
}
const cliffAt = s => {
  let n = 0;
  if (RT.single) for (const [a, e] of RT.single) n = Math.max(n, smooth((s - a) / 40) * smooth((e - s) / 40));
  return n;
};
// wideAt: 0..1, chỗ lề đường hẹp được mở rộng để đỗ đón khách hoặc ghé cây xăng (RT.bays)
function wideAt(s, side) {
  let n = 0;
  if (RT.bays)
    for (const q of RT.bays) if (!q.side || !side || q.side === side) n = Math.max(n, smooth((q.r - Math.abs(s - q.s)) / 12));
  return n;
}
const shrink = s => 5.4 * nAt(s) + 1.9 * gAt(s),
  halfAt = s => HALF - 4.6 * nAt(s) - 1.7 * gAt(s) + 3.2 * wideAt(s);
const laneD = (lane, s) => {
  const n = lane + ((lane > 7 ? 3.8 : 1.95) - lane) * nAt(s);
  return n + ((lane > 7 ? 2.35 : 0) - n) * gAt(s);
};
const linkAt = s => LINKS.find(l => s > l[0] && s < l[1]);
function setLinks() {
  NODES = [];
  LINKS = [];
  for (const [a, e] of RT.single || []) {
    const n = Math.round((e - a) / 185),
      p = [a - 8];
    for (let k = 1; k < n; k++) {
      const q = Math.round(a + ((e - a) * k) / n);
      NODES.push(q);
      p.push(q);
    }
    p.push(e + 8);
    for (let k = 0; k < p.length - 1; k++) LINKS.push([p[k] + 15, p[k + 1] - 15]);
  }
}
function wallAt(s, side) {
  let w = 10.2 - shrink(s) + 3.2 * wideAt(s, side);
  for (const z of ZONES) {
    if (z.side && side && z.side !== side) continue;
    const k = smooth((88 - Math.abs(s - z.s)) / 24);
    if (k > 0) w = Math.max(w, 10.2 + 15.8 * k);
  }
  return RT.rails?.some(q => q[2] === side && s > q[0] && s < q[1]) ? Math.min(w, 4.1) : w;
} // RT.rails: đoạn có hộ lan sát lề
function lightAt(k, ms) {
  const t = (ms / 1000 + k * 7) % 27;
  return t < 14 ? 'g' : t < 17 ? 'y' : 'r';
}

// ---------- Xe khách. (x, z) là tâm trục sau; thân xe dài từ -2.9 tới +9.1 m ----------
function newBus(s, dir, d) {
  const p = road(s, d),
    h = p.h + (dir < 0 ? Math.PI : 0),
    b = {
      x: p.x - Math.sin(h) * 3.1,
      z: p.z - Math.cos(h) * 3.1,
      h,
      v: 0,
      steer: 0,
      gas: 0,
      brk: 0,
      rev: false,
      idx: null,
      ax: 0,
      ay: 0,
      gear: 1,
      rpm: 700,
      fuel: 200,
      dmg: 0,
      power: 1,
      heat: 0,
      hit: 0,
      pg: 0,
      pb: 0,
    };
  track(b);
  return b;
}
function track(b) {
  const l = locate(b.x + Math.sin(b.h) * 3.1, b.z + Math.cos(b.h) * 3.1, b.idx);
  b.idx = l.idx;
  b.s = l.s;
  b.d = l.d;
  b.dir = Math.cos(b.h - R.h[l.idx]) >= 0 ? 1 : -1;
}
// Tốc độ (m/s) để không vượt biển báo: nhìn trước 440 m, sắp vào vùng thấp hơn thì giảm dần từ xa
const capFor = (b, add = 0) => {
  const at = s => Math.max(10, limitAt(s) + add) / 3.6;
  let c = at(b.s);
  for (let u = 5; u <= 440; u += u < 60 ? 5 : 10) {
    const l = at(b.s + b.dir * u);
    if (l < c) c = Math.min(c, Math.sqrt(l * l + 1.5 * Math.max(0, u - 6)));
  }
  return c - 0.35;
};
const GEARS = [0, 3.2, 6.6, 10.6, 15.2, 20.2, 28];
// Hộp số. NG: số lượng số của xe. Số tự động tự sang số; b.dn = 1 là đang trả một số, b.man là số bạn bấm giữ tạm, b.neu là đang thả số N.
// Số sàn: b.mg là số đang gài (0 là N), vòng tua đi theo tốc độ, chạm vòng tua tối đa thì máy không kéo nữa
const NG = GEARS.length - 1,
  REV = 2500,
  autoGear = av => {
    let g = 1;
    while (g < NG && av > GEARS[g]) g++;
    return g;
  };
const gearOf = (av, dn) => {
  const a = autoGear(av);
  return dn > 0 ? Math.max(1, a - 1) : dn < 0 ? Math.min(NG, a + 1) : a;
};
const rpmIn = (av, g) => (1850 * av) / GEARS[g],
  topOf = g => (GEARS[g] * REV) / 1850; // vòng tua khi gài số g; tốc độ lớn nhất của số g
const torque = r =>
  r < 1100
    ? 0.05 + 0.95 * smooth((r - 350) / 750)
    : r < 1950
      ? 1
      : r < 2300
        ? 1 - (0.15 * (r - 1950)) / 350
        : 0.85 * clamp((2540 - r) / 240, 0, 1);
const pullIn = (av, g, power) =>
  Math.min(g === 1 ? 2.3 : 3, ((32.4 * power) / GEARS[g]) * torque(Math.max(g === 1 ? 800 : g === 2 ? 600 : 0, rpmIn(av, g)))); // số 1, số 2 được rà côn nên đề pa được
// Gài số g (0 là N). manual: xe số sàn. Trả về 'khong' nếu xe không có số đó, 'nhanh' nếu xe đang quá nhanh cho số đó, 'lui' khi đang lùi
function setGear(b, g, manual) {
  const av = Math.abs(b.v);
  if (g > NG || g < 0) return 'khong';
  if (b.rev && av > 0.3) return 'lui';
  if (g && av > topOf(g) * 1.06) return 'nhanh';
  b.dn = 0;
  b.man = 0;
  if (manual) {
    if (b.mg !== g) b.shT = 0.3;
    b.mg = g;
  } else if (!g) b.neu = !b.neu;
  else {
    b.neu = false;
    if (g !== autoGear(av)) {
      b.man = g;
      b.dnT = 0;
      b.shT = 0.2;
    }
  }
  return 'ok';
}
// d = -1 trả số, +1 lên số. Trả về số mới, hoặc 0 nếu không trả hay lên thêm được
function shiftBus(b, d, manual) {
  if (manual) {
    const g = (b.mg || 0) + d;
    return g < 1 || setGear(b, g, true) !== 'ok' ? 0 : g;
  }
  if (b.man) {
    const g = b.man + d;
    return g < 1 || setGear(b, g, false) !== 'ok' ? 0 : g;
  }
  const av = Math.abs(b.v),
    a = autoGear(av),
    n = (b.dn || 0) - d;
  if (b.rev || b.neu || av < 1.5 || Math.abs(n) > 1 || (n > 0 && a === 1) || (n < 0 && a === NG)) return 0;
  b.dn = n;
  b.dnT = 0;
  return gearOf(av, n);
}
// Đổi kiểu hộp số giữa chừng: đang chạy thì gài luôn số hợp tốc độ, đang đứng thì về N
function gearbox(b, manual) {
  b.dn = b.man = 0;
  b.neu = false;
  b.mg = manual && Math.abs(b.v) > 1 && !b.rev ? autoGear(Math.abs(b.v)) : 0;
}
// inp: {gas, brake, steer (-1..1, + phải), hand, ret, lock, off (tắt máy), wet (0..1 đường ướt)}
function stepBus(b, inp, dt) {
  const gasKey = inp.gas ? 1 : 0,
    brkKey = inp.brake ? 1 : 0;
  if (Math.abs(b.v) < 0.25) {
    if (brkKey && !b.pb) b.rev = true;
    if (gasKey && !b.pg) b.rev = false;
  }
  b.pg = gasKey;
  b.pb = brkKey;
  let thr = b.rev ? brkKey : gasKey,
    br = b.rev ? gasKey : brkKey;
  // số đang chạy: ở hộp số tự động, số bấm tay tự nhả khi dừng xe hoặc đã chạy đều một lúc trên đường bằng; lúc vọt thì tự trả một số
  const v1 = Math.abs(b.v),
    auto = autoGear(v1),
    mt = !!inp.mt;
  if (!mt && (b.dn || b.man)) {
    b.dnT += dt;
    if (b.man && rpmIn(v1, b.man) > REV * 0.99 && gasKey) {
      b.man++;
      b.shT = 0.2;
    }
    if (
      b.man > NG ||
      b.man === auto ||
      v1 < 1.5 ||
      b.rev ||
      (b.dnT > 8 && Math.abs(b.ax) < 0.25 && grade(b.s) * Math.cos(b.h - R.h[b.idx]) > -0.02)
    )
      b.dn = b.man = 0;
  }
  const gear = mt ? b.mg || 0 : b.neu ? 0 : b.man || gearOf(v1, inp.kick && gasKey && !b.rev && v1 > 2.5 ? 1 : b.dn),
    hard = gear > 0 && !b.rev && (mt || !!b.man),
    drop = gear ? auto - gear : 0;
  if (!hard && drop > 0 && gear !== b.gear) b.shT = 0.18;
  const base = Math.min(2.3, (24 * b.power) / Math.max(3, v1)),
    force =
      (!gear ? 0 : b.rev ? base : hard ? pullIn(v1, gear, b.power) : Math.min(3, (1 + (drop > 0 ? 0.42 : 0.3) * drop) * base)) *
      (b.shT > 0 ? 0.4 : 1);
  if (b.shT > 0) b.shT -= dt;
  // giữ theo biển: vẫn đè ga nhưng máy tự nhả ga, dùng phanh hãm trước rồi mới tới phanh chân
  let hold = 0;
  if (inp.cap > 0 && gasKey && !brkKey && !b.rev) {
    const v = Math.abs(b.v),
      over = v - inp.cap,
      up = 9.8 * grade(b.s) * Math.cos(b.h - R.h[b.idx]);
    thr = clamp((0.07 + 0.0009 * v * v + up) / Math.max(0.05, force) - over * 0.7, 0, 1);
    hold = clamp(over * 1.6, 0, 1);
    br = clamp((over - 2) * 0.06, 0, 0.25);
  }
  if (inp.lock || inp.off || b.fuel <= 0) thr = 0;
  if (inp.lock) br = 1;
  b.gas += clamp(thr - b.gas, -dt * 4, dt * 1.6);
  b.brk += clamp(br - b.brk, -dt * 5, dt * 1.25);
  const av = Math.abs(b.v),
    wet = inp.wet || 0,
    lim = Math.min(0.66, Math.atan((4.2 * (1 - 0.28 * wet) * WB) / Math.max(1, av * av))),
    want = inp.steer * lim;
  const rate = (0.34 + 0.3 * Math.max(0, 1 - av / 14)) * (Math.sign(want - b.steer) !== Math.sign(b.steer) ? 1.7 : 1);
  b.steer += clamp(want - b.steer, -rate * dt, rate * dt);
  const slope = grade(b.s) * Math.cos(b.h - R.h[b.idx]),
    v0 = b.v;
  let a = (b.rev ? -1 : 1) * b.gas * force * (b.rev && av > 3 ? 0 : 1) * (1 - Math.min(0.35, b.dmg / 250));
  a -= 9.8 * slope;
  // phanh đạp sinh nhiệt, nóng quá thì mất lực; phanh hãm không làm nóng
  b.heat = clamp(b.heat + (b.brk * 5.6 * av * 0.0022 - b.heat / 70) * dt, 0, 1);
  const fade = 1 - 0.6 * smooth((b.heat - 0.65) / 0.35);
  const res =
    0.07 +
    0.0009 * av * av +
    b.brk * 5.6 * (1 - 0.25 * wet) * fade +
    (inp.hand ? 4 : 0) +
    (av > 2.5 ? 1.05 * (inp.ret ? 1 : inp.off ? 0 : hold) : 0) +
    (b.gas < 0.05 && gear
      ? hard
        ? (0.1 + (5 * Math.min(1.3, rpmIn(av, gear) / 2000)) / GEARS[gear]) * clamp(av / 3, 0, 1)
        : 0.12 + 0.42 * Math.max(0, drop)
      : 0);
  if (av < 0.05 && Math.abs(a) < res) b.v = 0;
  else {
    const nv = b.v + a * dt,
      k = res * dt;
    b.v = Math.abs(nv) <= k ? 0 : nv - Math.sign(nv) * k;
  }
  const yaw = (b.v * Math.tan(b.steer)) / WB;
  b.h -= yaw * dt;
  b.x += Math.sin(b.h) * b.v * dt;
  b.z += Math.cos(b.h) * b.v * dt;
  b.ax += ((b.v - v0) / dt - b.ax) * Math.min(1, dt * 8);
  b.ay += (b.v * yaw - b.ay) * Math.min(1, dt * 8);
  b.fuel = Math.max(
    0,
    b.fuel -
      ((Math.abs(b.v) * dt * (RT.burn || SCALE * 0.27)) / 1000) * (0.45 + b.gas) * (1 + 0.15 * Math.max(0, drop)) -
      dt * 0.002,
  );
  b.gear = gear;
  b.mt = mt;
  b.low = !mt && drop > 0;
  b.hint =
    !mt || !gear || b.rev ? 0 : rpmIn(av, gear) > 2150 && gear < NG ? 1 : gasKey && gear > 2 && rpmIn(av, gear) < 850 ? -1 : 0;
  if (inp.off) b.rpm -= b.rpm * Math.min(1, dt * 3);
  else
    b.rpm +=
      (!gear
        ? 700 + b.gas * 1700 - b.rpm
        : hard
          ? clamp(rpmIn(av, gear), 650 + (gear < 3 ? b.gas * 500 : 0), 2620) + b.gas * 40 - b.rpm
          : drop > 0
            ? 1700 + 800 * clamp((av - GEARS[gear]) / (GEARS[auto] - GEARS[gear]), 0, 1) + b.gas * 120 - b.rpm
            : Math.max(
                650,
                700 +
                  ((av - GEARS[b.gear - 1]) / (GEARS[b.gear] - GEARS[b.gear - 1])) * (b.gear === 1 ? 1100 : 900) +
                  (b.gear > 1 ? 250 : 0) +
                  b.gas * 180,
              ) - b.rpm) * Math.min(1, dt * 7);
  track(b);
  b.hit = 0;
  b.edge = -9;
  for (const o of [-2.6, 3, 8.8]) {
    // chạm rào ven đường
    const sh = Math.sin(b.h),
      ch = Math.cos(b.h),
      l = locate(b.x + sh * o, b.z + ch * o, b.idx),
      over = Math.abs(l.d) + 1.25 - wallAt(l.s, Math.sign(l.d)),
      i = l.idx;
    const end = l.s < 4 ? 4 - l.s : l.s > R.len - 4 ? R.len - 4 - l.s : 0;
    if (end) {
      b.x += Math.sin(R.h[i]) * end;
      b.z += Math.cos(R.h[i]) * end;
      b.v *= 0.9;
    }
    if (cliffAt(l.s) > 0.6 && l.d > 0) {
      // bên vực không có rào: đầu, đuôi xe được thò ra, trục xe ra khỏi lề là rớt
      if (o === 3) {
        const e = l.d + 1.05 - halfAt(l.s) - 0.5;
        b.edge = e;
        if (e > 1.15) b.fall = true;
        else if (e > 0) b.v *= 1 - dt * 0.8;
      }
      continue;
    }
    if (over > 0) {
      const sg = Math.sign(l.d),
        nx = -Math.cos(R.h[i]) * sg,
        nz = Math.sin(R.h[i]) * sg,
        vn = b.v * (sh * nx + ch * nz);
      b.x -= nx * over;
      b.z -= nz * over;
      if (o > 0) b.h += clamp(wrapA(R.h[i] + (b.dir < 0 ? Math.PI : 0) - b.h), -1, 1) * Math.min(0.03, over * 0.2);
      if (vn > 0.8) b.hit = Math.max(b.hit, vn);
      b.v *= 1 - Math.min(0.5, Math.abs(vn) * 0.02 + 0.002);
    }
  }
}

// ---------- Giao thông: mỗi máy tự mô phỏng quanh xe mình ----------
const KINDS = {
  car: { len: 4.4, r: 1.05, off: [-1.1, 1.1], f: 1 },
  van: { len: 5.4, r: 1.1, off: [-1.5, 0, 1.5], f: 0.95 },
  truck: { len: 8.6, r: 1.3, off: [-2.9, 0, 2.9], f: 0.88 },
  bike: { len: 2, r: 0.4, off: [0], f: 0.55 },
};
const KIND_ID = ['car', 'van', 'truck', 'bike'];
class Traffic {
  constructor() {
    this.list = [];
    this.id = 0;
  }
  spawn(s, want) {
    const dir = Math.random() < 0.5 ? 1 : -1,
      q0 = Math.random(),
      q = RT.narrow && q0 > 0.54 && q0 < 0.64 ? 0.2 : q0,
      kind =
        RT.delta && Math.random() < (RT.bikes || 0.3)
          ? 'bike'
          : q < 0.42
            ? 'car'
            : q < 0.54
              ? 'van'
              : q < 0.72
                ? 'truck'
                : 'bike';
    const lane = kind === 'bike' ? 7.95 : kind !== 'truck' && Math.random() < 0.35 ? 2 : 5.5,
      f = KINDS[kind].f * (0.82 + Math.random() * 0.22) * (lane === 2 ? 1.08 : 1);
    if (
      RT.single &&
      kind !== 'bike' &&
      this.list.filter(o => o.kind !== 'bike' && (o.dir === dir || Math.abs(o.s - s) < 200)).length >= 2
    )
      return; // đường một làn: ít ô tô, tránh kẹt cứng
    if (s < 20 || s > R.len - 20 || this.list.some(o => o.dir === dir && Math.abs(o.s - s) < 26)) return;
    this.list.push({
      id: ++this.id,
      s,
      d: dir * laneD(lane, s),
      lane,
      lc: 0,
      dir,
      kind,
      f,
      v: (limitAt(s) / 3.6) * f,
      c: Math.floor(Math.random() * 7),
      len: KINDS[kind].len,
      jam: 0,
    });
  }
  // buses: [{s, d, v (dọc theo +s), len}]
  step(dt, S, buses, count, ms) {
    if (this.list.length < count) {
      const far = this.list.length > count * 0.7 ? 480 + Math.random() * 170 : 60 + Math.random() * 590;
      this.spawn(S + (Math.random() < 0.5 ? -far : far));
    }
    for (const v of this.list) {
      let gap = 200,
        ov = v.v;
      const see = (s, d, vs, len, w) => {
        if (Math.abs(d - v.d) > w) return;
        const g = (s - v.s) * v.dir - len / 2 - v.len / 2;
        if (g > -v.len * 0.8 && (s - v.s) * v.dir > 0 && g < gap) {
          gap = Math.max(0.1, g);
          ov = vs;
        }
      };
      for (const o of this.list) if (o !== v && o.dir === v.dir) see(o.s, o.d, o.v, o.len, 1.4);
      for (const b of buses)
        see(
          b.s,
          b.d,
          b.v * v.dir,
          b.len,
          (v.kind === 'bike' ? 1.4 : 2.3) +
            (b.w || 0) +
            (v.kind === 'bike' ? 0 : 0.4 * nAt(b.s)) +
            (RT.rural && v.kind !== 'bike' && b.d * v.dir > 2.6 && Math.abs(b.v) > 0.3 ? 1.6 : 0),
        ); // đường hẹp: đợi xe khách ra vào trạm xong mới vượt
      LIGHTS.forEach((s, k) => {
        const line = s - v.dir * 9,
          g = (line - v.s) * v.dir - v.len / 2,
          st = lightAt(k, ms);
        if (st !== 'g' && g > 0 && g < 90 && g > (st === 'y' ? (v.v * v.v) / 5 : 0) && g < gap) {
          gap = g + 2;
          ov = 0;
        }
      });
      // đường hẹp: xe đối diện chờ ngoài cua tay áo khi có xe khách đang quét đuôi trong cua
      if (v.kind !== 'bike' && nAt(v.s) > 0.5 && gAt(v.s) < 0.1 && !RT.single && buses.length) {
        const tight = s => Math.abs(R.cv[clamp(Math.round(s / DS), 0, R.N - 1)]) > 0.022;
        if (!tight(v.s))
          for (let u = 4; u < 34; u += 3)
            if (tight(v.s + v.dir * u)) {
              const e = v.s + v.dir * u;
              if (
                buses.some(b => (b.s - e) * v.dir > -8 && (b.s - e) * v.dir < 62 && b.v * v.dir < 0.3 && Math.abs(b.d) < 8) &&
                u - 3 < gap
              ) {
                gap = Math.max(0.3, u - 3);
                ov = 0;
              }
              break;
            }
      }
      let back = false;
      if (LINKS.length && v.kind !== 'bike') {
        // một làn: chỉ vào đoạn trống, lỡ gặp xe khách thì lùi về chỗ tránh
        const foe = l =>
          buses.some(b => b.dir !== v.dir && b.s > l[0] - 3 && b.s < l[1] + 3 && Math.abs(b.d) < 9 && (b.s - v.s) * v.dir > 0) ||
          this.list.some(
            o => o !== v && o.kind !== 'bike' && o.dir !== v.dir && o.s > l[0] && o.s < l[1] && (o.s - v.s) * v.dir > 0,
          );
        const cur = linkAt(v.s);
        if (
          cur &&
          (buses.some(
            b => b.dir !== v.dir && b.s > cur[0] - 3 && b.s < cur[1] + 3 && Math.abs(b.d) < 9 && (b.s - v.s) * v.dir > 0,
          ) ||
            (v.dir < 0 && foe(cur)))
        )
          ((v.rt = v.dir > 0 ? cur[0] - 14 : cur[1] + 14), (v.rtT = 25));
        if (v.rt != null) {
          v.rtT -= dt;
          back = v.rtT > 0 && (v.s - v.rt) * v.dir > 0;
          if (!back) v.rt = null;
        } else if (!cur)
          for (const l of LINKS) {
            const g = ((v.dir > 0 ? l[0] : l[1]) - v.s) * v.dir;
            if (g > -1 && g < 75) {
              const w = g - 12 - v.len / 2;
              if (foe(l) && w < gap) {
                gap = Math.max(0.2, w);
                ov = 0;
              }
              break;
            }
          }
      }
      const lead = gap < 200 ? ov : null,
        near = nAt(v.s) > 0.02 || nAt(v.s + v.dir * 90) > 0.02 || tollAt(v.s, 75) || LIGHTS.some(q => Math.abs(q - v.s) < 60);
      v.lc -= dt;
      const bend = Math.abs(R.cv[clamp(Math.round((v.s + v.dir * 18) / DS), 0, R.N - 1)]),
        v0 = Math.min((limitAt(v.s + v.dir * 25) / 3.6) * v.f, Math.sqrt(2.6 / Math.max(0.002, bend))),
        ss = 3 + Math.max(0, v.v * 1.1 + (v.v * (v.v - ov)) / 4);
      v.a = clamp(1.7 * (1 - (v.v / v0) ** 4 - (ss / Math.max(0.5, gap)) ** 2), -7, 1.7);
      if (count && v.kind !== 'bike' && v.lc <= 0 && !near && v.v > 3) {
        // vượt xe chậm rồi về làn phải
        const to = v.lane === 2 ? 5.5 : 2,
          free = (a, z) =>
            ![...this.list, ...buses].some(
              o => o !== v && Math.abs(o.d - v.dir * to) < 2.3 && (o.s - v.s) * v.dir > -a && (o.s - v.s) * v.dir < z,
            );
        if (v.lane === 5.5 ? lead !== null && gap < 32 && lead < v0 * 0.8 && free(26, 34) : v.f < 1 && free(18, 60)) {
          v.lane = to;
          v.lc = 7;
        }
      }
      if (count && RT.path && v.kind === 'bike' && v.lc <= 0) {
        // xe máy lách qua xe đang đỗ sát lề
        if (
          v.lane > 5 &&
          lead !== null &&
          gap < 16 &&
          lead < 2 &&
          (!near || RT.rural) &&
          ![...this.list, ...buses].some(
            o => o !== v && Math.abs(o.d - v.dir * laneD(3.9, v.s)) < 1.7 && Math.abs(o.s - v.s) < 11,
          )
        ) {
          v.lane = 3.9;
          v.lc = 3;
        } else if (
          v.lane === 3.9 &&
          ![...this.list, ...buses].some(
            o => o !== v && Math.abs(o.d - v.dir * laneD(7.5, v.s)) < 2 && Math.abs(o.s - v.s) < 9 + (o.len || 0) / 2,
          )
        ) {
          v.lane = 7.95;
          v.lc = 1;
        }
      }
      v.back = back;
      v.v = back
        ? Math.max(-2.8, v.v - (v.v > 0 ? 5 : 1.6) * dt)
        : Math.max(v.v < 0 ? Math.min(0, v.v + 3 * dt) : 0, v.v + v.a * dt);
      v.s += v.v * v.dir * dt;
      v.d += clamp(v.dir * laneD(v.lane, v.s) - v.d, -dt * 1.3, dt * 1.3);
      v.jam = Math.abs(v.v) < 0.2 ? v.jam + dt : 0;
    }
    this.list = this.list.filter(
      v =>
        Math.abs(v.s - S) < 680 &&
        v.s > 10 &&
        v.s < R.len - 10 &&
        !(RT.single && v.kind !== 'bike' && v.jam > (Math.abs(v.s - S) > 70 ? 20 : 45)) &&
        !(v.jam > 40 && Math.abs(v.s - S) > 120),
    );
  }
  // Đi gần nhau thì một máy làm chủ dòng xe, máy khác chép theo để cả hai thấy cùng một đường
  pack(S) {
    return this.list
      .filter(v => Math.abs(v.s - S) < 640)
      .slice(0, 34)
      .map(v => [
        v.id,
        Math.round(v.s * 10) / 10,
        Math.round(v.d * 10) / 10,
        Math.round(v.v * 10) / 10,
        KIND_ID.indexOf(v.kind) + (v.dir > 0 ? 4 : 0) + v.c * 8,
        Math.round(v.f * 100),
        v.lane,
      ]);
  }
  adopt(rows, S, lag) {
    const old = new Map(this.list.map(v => [v.id, v])),
      next = [];
    for (const q of rows.slice(0, 40)) {
      if (!Array.isArray(q) || q.length !== 7 || !q.every(n => typeof n === 'number' && isFinite(n))) continue;
      const [id, s0, d, v, code, f, lane] = q,
        kind = KIND_ID[code & 3],
        dir = code & 4 ? 1 : -1,
        c = (code >> 3) % 7,
        s = s0 + v * dir * lag;
      if (!kind || c < 0 || Math.abs(s - S) > 670 || ![2, 3.9, 5.5, 7.95].includes(lane) || v < -3 || v > 50) continue;
      const o = old.get(id);
      if (o && o.kind === kind && o.dir === dir) {
        const e = s - o.s;
        o.s += Math.abs(e) > 15 ? e : e * 0.35;
        o.d += (d - o.d) * 0.35;
        o.v += (v - o.v) * 0.6;
        o.lane = lane;
        o.f = clamp(f / 100, 0.3, 1.3);
        next.push(o);
      } else
        next.push({ id, s, d, lane, lc: 0, dir, kind, f: clamp(f / 100, 0.3, 1.3), v, a: 0, c, len: KINDS[kind].len, jam: 0 });
    }
    this.list = next;
  }
  own() {
    for (const v of this.list) v.id = ++this.id;
  } // nhận lại quyền làm chủ
  collide(b) {
    // trả về độ mạnh cú va
    let hit = 0;
    const sh = Math.sin(b.h),
      ch = Math.cos(b.h);
    for (const v of this.list) {
      if (Math.abs(v.s - b.s) > 14 || Math.abs(v.d - b.d) > 9) continue;
      const K = KINDS[v.kind];
      let p = road(v.s, v.d);
      for (const o of K.off)
        for (const q of [-1.7, 0.7, 3.1, 5.5, 7.9]) {
          const vx = p.x + Math.sin(p.h) * o,
            vz = p.z + Math.cos(p.h) * o,
            dx = vx - b.x - sh * q,
            dz = vz - b.z - ch * q,
            l = Math.hypot(dx, dz),
            over = K.r + 1.25 - l;
          if (over <= 0) continue;
          const bv = b.v * Math.cos(b.h - p.h),
            rel = Math.abs(bv - v.v * v.dir),
            ds = Math.sign(v.s - b.s) || 1;
          const side =
            v.kind === 'bike' && nAt(v.s) > 0.5
              ? Math.abs(v.d - b.d) > 1 && (v.s - b.s) * b.dir < 6
              : Math.abs(v.d - b.d) > 2 && Math.abs(v.s - b.s) < 6;
          hit = Math.max(hit, (v.s - b.s) * b.dir < -6 || (side && v.kind === 'bike') ? 0.5 : rel, 0.5);
          if (side) v.d += Math.sign(v.d - b.d) * Math.min(over, 0.3);
          else {
            v.s += ds * over;
            if (Math.sign(bv) === ds) b.v *= 0.82;
          }
          v.v = Math.max(0, bv * v.dir);
          p = road(v.s, v.d);
        }
    }
    return hit;
  }
}

// ---------- Chuyến xe ----------
const kmBetween = (a, b) =>
  RT.path
    ? Math.max(0.1, Math.round(Math.abs(STOPS[a].s - STOPS[b].s) / 100) / 10)
    : Math.round((Math.abs(STOPS[a].s - STOPS[b].s) * SCALE) / 1000);
const ticket = (km, comfort) =>
  Math.round(((25000 + km * (RT.fareKm || 850)) * (RT.fare || 1) * (1 + comfort * 0.12)) / 5000) * 5000;
function makeTrips(at, seed, lux) {
  const r = rng(seed);
  return STOPS.map((_, i) => i)
    .filter(i => i !== at)
    .map(to => {
      const dir = to > at ? 1 : -1,
        km = kmBetween(at, to),
        stops = [{ i: at, on: 14 + Math.floor(r() * 12), off: 0 }];
      for (let i = at + dir; i !== to; i += dir)
        if (r() < 0.6) stops.push({ i, on: 3 + Math.floor(r() * 6), off: 2 + Math.floor(r() * 5) });
      const paid = stops.reduce((a, p) => a + p.on * ticket(kmBetween(p.i, to), lux), 0);
      stops.push({ i: to, on: 0, off: 0 });
      return {
        from: at,
        to,
        dir,
        km,
        stops,
        pay: paid,
        mins: RT.path
          ? Math.ceil((km / 32) * 60 + 3 + 1.3 * (stops.length - 1))
          : Math.round(((km / (RT.pace || 44)) * 60 + 25 + 22 * (stops.length - 2)) / 5) * 5,
      };
    });
}

// Giờ trong game chung cho mọi người: một ngày dài 40 phút, đêm chỉ chiếm 1/5
function clockAt(ms) {
  const p = (ms / 2400000) % 1;
  return p < 0.8 ? 5 + (p / 0.8) * 14 : (19 + ((p - 0.8) / 0.2) * 10) % 24;
}
function rainAt(ms) {
  const w = 240000,
    k = Math.floor(ms / w),
    u = (ms % w) / w;
  return hash(k, 77) < 0.25 ? smooth(u * 8) * smooth((1 - u) * 8) : 0;
}

if (typeof module !== 'undefined')
  module.exports = {
    capFor,
    shiftBus,
    setGear,
    gearbox,
    topOf,
    NG,
    ROUTES,
    setRoute,
    rumbles,
    nAt,
    laneD,
    gAt,
    halfAt,
    cliffAt,
    linkAt,
    get LINKS() {
      return LINKS;
    },
    get NODES() {
      return NODES;
    },
    get R() {
      return R;
    },
    get STOPS() {
      return STOPS;
    },
    get LIGHTS() {
      return LIGHTS;
    },
    BAY,
    road,
    locate,
    grade,
    newBus,
    stepBus,
    track,
    Traffic,
    makeTrips,
    wallAt,
    limitAt,
    lightAt,
    clamp,
    wrapA,
    WB,
    clockAt,
    rainAt,
  };
