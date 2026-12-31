// Quốc lộ 91 từ cầu Cần Thơ Bé về vòng xoay Hùng Vương (Km 0): lý trình, cầu, lộ ngang, công trình, biển báo. Số đo lấy từ cantho.js.
// s tính từ cầu Cần Thơ Bé xuôi về Cần Thơ, side: 1 là bên phải (phía đồng), -1 là bên trái (phía sông Hậu).
const CTH = (() => {
  const GY = TN.GY,
    ST = (name, side) => {
      const q = CT.stops.find(q => q[2] === name && (!side || q[1] === side));
      if (!q) throw new Error('thiếu trạm ' + name);
      return q[0];
    };
  // Số đo trên dải ảnh tính từ cầu Cần Thơ Bé, còn s của tuyến bắt đầu sớm hơn 60 m; Z đổi số đo ra s
  const Z = s => s + 60 - ((35944 - R.len) * s) / 35884,
    KEY = s => (R.len - s) / 1000; // Km 0 ở vòng xoay Hùng Vương
  let TOLL = 18979; // trạm thu phí T1, Km16+905
  // Ba kiểu mặt đường: 4 làn cũ (Km14 trở lên), 4 làn có dải phân cách (Km7 tới Km14), đường hẹp trong nội ô (Km0 tới Km7, đang chờ mở rộng)
  const MED0 = () => [
      [0, 0],
      [TOLL - 75, 0],
      [TOLL - 40, 1.5],
      [TOLL + 40, 1.5],
      [TOLL + 75, 0],
      [21960, 0],
      [22030, 1.9],
      [28840, 1.9],
      [28920, 0],
      [40000, 0],
    ],
    KW0 = () => [
      [0, 1],
      [21960, 1],
      [22030, 1.1],
      [28840, 1.1],
      [28940, 0.8],
      [40000, 0.8],
    ],
    KS0 = () => [
      [0, 1],
      [21960, 1],
      [22030, 1.1],
      [28840, 1.1],
      [28940, 0.6],
      [40000, 0.6],
    ];
  function bridges() {
    const b = (name, s, L, h, r) => ({ name, s, L, h, r, cr: true });
    return [
      b('Cầu Thơm Rơm', 4133, 22, 2.6, 60),
      b('Cầu Ông Tành', 16410, 9, 1.3, 34),
      b('', 17200, 17, 2, 46),
      b('Cầu Ô Môn', 15196, 92, 5, 120),
      b('Cầu Sang Trắng 2', 23890, 15, 2.2, 50),
      b('Cầu Sang Trắng 1', 25058, 12, 2, 46),
      b('Cầu Trà Nóc', 27150, 44, 4.2, 100),
      b('Cầu Bình Thủy', 31765, 70, 4.4, 105),
    ]
      .map(q => ({ ...q, s: Z(q.s) }))
      .sort((a, b) => a.s - b.s);
  }
  // Dời cầu cho đúng ngay chỗ nước cắt ngang tim đường, L vừa đủ bắc qua
  function fit(water) {
    for (const q of RT.bridges) {
      let a = null,
        b = 0;
      for (let s = q.s - 260; s < q.s + 260; s += 2) {
        const p = road(s);
        if (water(p.x, p.z) < 0) {
          a ??= s;
          b = s;
        } else if (a != null && s - b > 30) break;
      }
      if (a != null) {
        q.s = (a + b) / 2;
        q.L = (b - a) / 2 + (b - a > 60 ? 14 : 8);
      }
    }
  }
  // Lộ ngang đọc trên ảnh: [s, bên, nửa rộng, dài, tên]. Tên trống là chưa rõ, để nguyên không cắm bảng
  const SIDE = [
    [172, -1, 2.2, 150],
    [374, -1, 3.4, 320, 'Ngã ba Thuận Hưng'],
    [680, 1, 2.2, 160],
    [1294, -1, 2.4, 220],
    [2150, -1, 2.4, 200],
    [2501, 1, 2.4, 240],
    [2588, 1, 2.4, 260],
    [2921, -1, 2, 100],
    [3074, -1, 2.4, 240],
    [3277, -1, 2.4, 240],
    [3622, 1, 2.2, 130],
    [3783, -1, 2.4, 220],
    [4074, -1, 3, 300, 'Lộ Thơm Rơm'],
    [4074, 1, 2.6, 300],
    [4203, -1, 2.6, 300],
    [4203, 1, 2.6, 300],
    [4560, 1, 2.4, 200],
    [4594, -1, 2.2, 160],
    [4801, -1, 2.4, 200],
    [4956, -1, 2.4, 200],
    [5324, 1, 2.2, 130],
    [5658, 1, 2.4, 220],
    [6325, 1, 2.2, 100],
    [6486, 1, 2.4, 220],
    [6699, -1, 2.4, 240],
    [6814, -1, 2.4, 240],
    [7044, 1, 2.4, 230],
    [7256, 1, 2.2, 110],
    [8314, 1, 3.6, 330, 'Trần Ngọc Hoằng'],
    [8947, -1, 3.4, 330, 'Lộ Bằng Tăng'],
    [9677, -1, 2.4, 240],
    [10325, 1, 2.4, 220],
    [10845, 1, 2.2, 100],
    [11011, -1, 2.8, 240],
    [11580, -1, 2.4, 220],
    [12052, 1, 2.6, 130],
    [12086, -1, 2.8, 260],
    [12667, -1, 2.6, 260],
    [12667, 1, 2.4, 130],
    [13691, 1, 2.2, 130],
    [14706, -1, 3.4, 320],
    [15042, -1, 2.6, 60],
    [15732, -1, 5, 330, 'Đường vào chợ Ô Môn'],
    [15700, 1, 2.4, 120],
    [15807, 1, 3.4, 240],
    [15933, 1, 3, 240],
    [16008, -1, 3, 220],
    [16203, 1, 2.4, 200],
    [16220, -1, 2.4, 200],
    [16353, 1, 2.4, 200],
    [16376, -1, 3, 240],
    [16543, 1, 2.2, 160],
    [17152, 1, 2.6, 240],
    [17296, 1, 2.8, 260],
    [17485, -1, 2.4, 160],
    [17710, 1, 3.4, 260],
    [17951, -1, 3.2, 280],
    [17997, 1, 2.4, 160],
    [18538, -1, 2.4, 200],
    [18653, 1, 2.4, 220],
    [18866, -1, 2.4, 200],
    [19297, -1, 3, 260],
    [19780, 1, 2.2, 110],
    [20165, -1, 2.4, 200],
    [20263, 1, 2.4, 220],
    [20378, 1, 2.4, 200],
    [20493, 1, 2.4, 200],
    [20780, 1, 2.4, 220],
    [20918, 1, 2.4, 220],
    [20947, -1, 2.4, 200],
    [21033, 1, 2.2, 120],
    [21252, -1, 2.4, 220],
    [21400, -1, 2.4, 220],
    [21867, -1, 2.6, 230],
    [22246, -1, 2.6, 240],
    [22453, -1, 3, 280],
    [22735, 1, 2.6, 240],
    [22954, 1, 2.6, 220],
    [23270, 1, 3, 240],
    [23506, -1, 2.6, 200],
    [23661, -1, 2.6, 220],
    [24299, 1, 2.6, 220],
    [24397, 1, 2.8, 260],
    [24426, -1, 2.6, 220],
    [24730, 1, 2.6, 220],
    [24788, 1, 2.4, 200],
    [24863, -1, 2.6, 220],
    [25208, -1, 3, 240],
    [25340, 1, 2.6, 220],
    [25426, -1, 3.4, 300],
    [25725, 1, 2.8, 220],
    [26062, 1, 2.6, 200],
    [26713, -1, 2.6, 200],
    [26902, 1, 2.6, 200],
    [26913, -1, 2.6, 200],
    [27002, -1, 2.6, 130],
    [27254, 1, 2.6, 200],
    [27354, -1, 3, 180],
    [27525, 1, 3, 220],
    [27604, -1, 2.4, 150],
    [27698, -1, 2.4, 150],
    [27798, -1, 2.4, 150],
    [27976, -1, 2.6, 160],
    [28018, 1, 2.8, 240],
    [28029, -1, 2.4, 150],
    [28286, -1, 2.6, 170],
    [28396, 1, 2.6, 200],
    [28412, -1, 2.6, 170],
    [28678, -1, 3, 180],
    [28678, 1, 3.4, 260],
    [28874, 1, 3.4, 300],
    [28921, -1, 2.4, 170],
    [28995, 1, 2.6, 200],
    [29000, -1, 2.6, 170],
    [29095, 1, 2.4, 200],
    [29168, 1, 3.6, 300],
    [29291, -1, 2.4, 160],
    [29324, 1, 2.4, 200],
    [29419, -1, 2.4, 170],
    [29513, -1, 2.4, 170],
    [29669, 1, 2.4, 200],
    [29687, -1, 2.4, 170],
    [29750, -1, 2.2, 160],
    [29786, 1, 2.4, 200],
    [29818, -1, 2.2, 160],
    [29891, -1, 2.4, 170],
    [29900, 1, 2.4, 200],
    [29965, -1, 2.2, 160],
    [30012, 1, 2.4, 200],
    [30070, -1, 2.4, 170],
    [30164, 1, 3.4, 300],
    [30164, -1, 2.8, 170],
    [30369, 1, 3.4, 300],
    [30369, -1, 2.8, 170],
    [30443, -1, 2.2, 160],
    [30506, -1, 2.2, 160],
    [30532, 1, 2.4, 200],
    [30595, 1, 2.4, 200],
    [30642, 1, 3.2, 280],
    [30684, -1, 2.4, 170],
    [30768, 1, 2.4, 200],
    [30784, -1, 2.4, 170],
    [30902, -1, 2.4, 170],
    [30965, 1, 2.4, 170],
    [31023, 1, 2.4, 170],
    [31044, -1, 2.2, 160],
    [31102, -1, 2.2, 160],
    [31154, 1, 3.4, 280, 'Nguyễn Truyền Thanh'],
    [31217, 1, 2.4, 170],
    [31196, -1, 2.6, 160],
    [31532, -1, 2.4, 150],
    [31648, -1, 2.6, 150],
    [32000, -1, 2.4, 160],
    [32183, 1, 2.6, 180],
    [32204, -1, 2.4, 160],
    [32351, -1, 2.6, 170],
    [32378, 1, 3.6, 300, 'Nguyễn Thông'],
    [32622, 1, 2.4, 170],
    [32648, -1, 2.4, 170],
    [32753, -1, 2.4, 170],
    [32864, -1, 2.6, 170],
    [32937, -1, 2.4, 170],
    [33037, 1, 2.6, 190],
    [33089, 1, 2.2, 150],
    [33200, 1, 2.4, 180],
    [33247, -1, 2.4, 170],
    [33530, 1, 2.4, 180],
    [33572, -1, 2.4, 170],
    [33614, 1, 2.4, 180],
    [33651, -1, 2.4, 170],
    [33683, 1, 2.4, 170],
    [33772, 1, 3, 240],
    [33835, -1, 2.4, 170],
    [33950, -1, 2.4, 170],
    [34019, -1, 2.4, 170],
    [34087, 1, 2.4, 170],
    [34092, -1, 2.4, 170],
    [34181, 1, 2.8, 200],
    [34390, -1, 2.4, 170],
    [34453, -1, 2.4, 170],
    [34584, 1, 3.2, 240],
    [34784, -1, 2.4, 170],
    [34978, -1, 2.4, 170],
    [35041, 1, 2.4, 170],
    [35078, -1, 2.4, 170],
    [35167, -1, 2.6, 170],
    [35267, -1, 2.4, 170],
    [35400, 1, 2.2, 150],
    [35534, 1, 3.4, 240],
    [35571, -1, 2.4, 170],
  ].map(([s, side, w, L, n]) => ({ s, side, w, L, n: n || '' }));
  function places() {
    const g = (t, s, side, w, n, m) => ({ t, s, side, w, n, m: m ?? n }),
      A = (t, stop, side, w, n, m, o = 0) => ({ t, s: ST(stop) + o, side, w, n, m: m ?? stop });
    return [
      // vị trí theo trạm xe buýt trước cửa; "đối diện", "ngang" trong tên trạm nghĩa là nằm bên kia đường
      A('gas', 'Trạm xăng dầu Thốt Nốt', -1, 34, 'XĂNG DẦU'),
      A('eat', 'Cafe Ngọc Sương', -1, 12, 'CAFE NGỌC SƯƠNG'),
      g('gas', ST('Cây xăng số 11', 1), -1, 34, 'XĂNG DẦU', 'Cây xăng'),
      A('post', 'Nhà nghỉ Bảo Ngân', -1, 12, 'NHÀ NGHỈ'),
      A('eat', 'Cafe Tường Vy', 1, 12, 'CAFE TƯỜNG VY'),
      A('gas', 'Cây xăng Cam Thủy 4', -1, 34, 'CÂY XĂNG SỐ 4', 'Cây xăng Cam Thủy 4'),
      A('gov', 'Trạm Y tế Tân Hưng', 1, 36, 'TRẠM Y TẾ TÂN HƯNG'),
      g('market', 3925, -1, 52, 'CHỢ THƠM RƠM', 'Chợ Thơm Rơm'),
      A('eat', 'Cafe Thùy Linh', 1, 12, 'CAFE THÙY LINH'),
      A('eat', 'Quán ăn Sơn Dương', -1, 14, 'QUÁN ĂN SƠN DƯƠNG'),
      A('pagoda', 'Tịnh xá Ngọc Đạt', -1, 34, 'TỊNH XÁ', 'Tịnh xá Ngọc Đạt'),
      A('gas', 'Cây xăng Ngọc Anh', 1, 34, 'XĂNG DẦU'),
      A('gov', 'Nông trường Sông Hậu', 1, 50, 'NÔNG TRƯỜNG SÔNG HẬU'),
      A('school', 'Trường Tiểu học Nguyễn Hiền', -1, 56, 'TRƯỜNG TIỂU HỌC NGUYỄN HIỀN', 'TH Nguyễn Hiền'),
      A('gas', 'Cây xăng Điện Hiền 3', 1, 34, 'XĂNG DẦU'),
      g('market', 8890, -1, 54, 'CHỢ BẰNG TĂNG', 'Chợ đầu lộ Bằng Tăng'),
      A('factory', 'Cá giống Tám Ninh', 1, 50, 'CÁ GIỐNG TÁM NINH'),
      A('factory', 'Công ty ADC', -1, 80, 'CÔNG TY ADC'),
      A('gas', 'Cây xăng Tấn Phát', 1, 34, 'XĂNG DẦU'),
      A('station91', 'Bến xe buýt Ô Môn mới', -1, 60, 'BẾN XE BUÝT Ô MÔN'),
      A('school', 'Trường THCS Thới Hòa', 1, 58, 'TRƯỜNG THCS THỚI HÒA', 'THCS Thới Hòa'),
      A('factory', 'Công ty Toàn Phát', -1, 60, 'CÔNG TY TOÀN PHÁT'),
      g('station91', 15585, 1, 64, 'BẾN XE KHÁCH Ô MÔN', 'Bến xe khách Ô Môn'),
      A('shop', 'Cửa hàng Thuận Phát', -1, 12, 'THUẬN PHÁT'),
      A('gov', 'Điện lực Ô Môn', 1, 40, 'ĐIỆN LỰC Ô MÔN'),
      A('shop', 'Điện Máy Xanh', 1, 24, 'ĐIỆN MÁY XANH'),
      A('eat', 'Quán ăn Hoa Tím', 1, 13, 'QUÁN ĂN HOA TÍM'),
      A('shop', 'Cửa hàng Đoàn Nghĩa', 1, 14, 'ĐOÀN NGHĨA'),
      A('eat', 'Cafe Bình Dân', 1, 12, 'CAFE BÌNH DÂN'),
      A('gas', 'Cây xăng Điện Hiền 6', 1, 34, 'XĂNG DẦU'),
      g('hoc91', 17860, 1, 70, 'TRƯỜNG HỌC', 'Trường học'),
      A('eat', 'Cafe Lan Thảo', -1, 12, 'CAFE LAN THẢO'),
      A('gas', 'Cây xăng Phước Thới', 1, 34, 'XĂNG DẦU'),
      A('school', 'Trường Lê Lợi', 1, 54, 'TRƯỜNG LÊ LỢI'),
      A('school', 'Trường Tiểu học Nguyễn Huệ', -1, 52, 'TRƯỜNG TIỂU HỌC NGUYỄN HUỆ', 'TH Nguyễn Huệ'),
      A('gas', 'Cây xăng Phú Xương', -1, 34, 'XĂNG DẦU'),
      g('hospital', 21180, 1, 84, 'BỆNH VIỆN PHỔI CẦN THƠ', 'Bệnh viện Phổi'),
      A('gas', 'Cây xăng 222', -1, 34, 'XĂNG DẦU'),
      A('shop', 'Đồ gỗ Sáu Mộc', 1, 16, 'ĐỒ GỖ SÁU MỘC'),
      A('post', 'Nhà nghỉ Lan Anh', 1, 12, 'NHÀ NGHỈ'),
      A('factory', 'Công ty In Cần Thơ II', 1, 70, 'IN TỔNG HỢP CẦN THƠ', 'Công ty In Cần Thơ II'),
      g('gas', ST('Cây xăng số 11', -1), -1, 34, 'XĂNG DẦU', 'Cây xăng số 11'),
      A('gas', 'Cây xăng số 9', -1, 34, 'XĂNG DẦU'),
      A('factory', 'Nước giải khát Sài Gòn', -1, 110, 'NƯỚC GIẢI KHÁT SÀI GÒN'),
      A('factory', 'Nhà máy Camemco', -1, 90, 'NHÀ MÁY CAMEMCO'),
      A('factory', 'Công ty Thành Đạt', -1, 90, 'CÔNG TY THÀNH ĐẠT'),
      A('bank', 'Sacombank Trà Nóc', -1, 10, 'SACOMBANK'),
      A('gov', 'Tổng công ty Phát điện 2', -1, 54, 'TỔNG CÔNG TY PHÁT ĐIỆN 2'),
      A('power', 'Nhà máy Nhiệt điện Cần Thơ', -1, 120, 'NHIỆT ĐIỆN CẦN THƠ'),
      A('school', 'Trường THCS Trà An', -1, 54, 'TRƯỜNG THCS TRÀ AN', 'THCS Trà An'),
      A('bigschool', 'CĐ Kinh tế Đối ngoại', -1, 60, 'CAO ĐẲNG KINH TẾ ĐỐI NGOẠI'),
      A('port', 'Cảng Hoàng Diệu', -1, 130, 'CẢNG HOÀNG DIỆU'),
      A('army', 'Doanh trại Quân đội', 1, 60, 'DOANH TRẠI QUÂN ĐỘI'),
      A('factory', 'Nhà máy X55', -1, 80, 'NHÀ MÁY X55'),
      A('factory', 'Công ty 720', 1, 60, 'CÔNG TY 720'),
      A('gov', 'Cơ quan ĐTHS QK9', 1, 46, 'CƠ QUAN QUÂN KHU 9', 'Cơ quan Quân khu 9'),
      A('factory', 'Vận tải Tàu thủy Cần Thơ', -1, 60, 'VẬN TẢI TÀU THỦY'),
      A('ferry91', 'Bến đò Cô Bắc', -1, 22, 'BẾN ĐÒ CÔ BẮC – CỒN SƠN', 'Bến đò Cô Bắc, qua cồn Sơn'),
      A('factory', 'Hải sản 404', -1, 80, 'HẢI SẢN 404'),
      A('pagoda', 'Chùa Kim Liên', -1, 32, 'CHÙA KIM LIÊN'),
      A('church', 'Nhà thờ Bình Thủy', -1, 20, '', 'Nhà thờ Bình Thủy'),
      A('eat', 'Bình Thủy Quán', 1, 14, 'BÌNH THỦY QUÁN'),
      A('bigschool', 'Cao đẳng Nghề Cần Thơ', 1, 60, 'CAO ĐẲNG NGHỀ CẦN THƠ'),
      A('school', 'THPT Bùi Hữu Nghĩa', 1, 60, 'TRƯỜNG THPT BÙI HỮU NGHĨA'),
      { ...A('market', 'Chợ An Thới', -1, 44, 'CHỢ AN THỚI'), back: 3.4 },
      A('hospital2', 'Bệnh viện Chỉnh Hình', 1, 42, 'BỆNH VIỆN CHỈNH HÌNH'),
      A('factory', 'Công ty Nhựa Cần Thơ', -1, 60, 'NHỰA CẦN THƠ'),
      A('school', 'THCS An Thới', 1, 50, 'TRƯỜNG THCS AN THỚI'),
      A('gov', 'Tổng kho dược', 1, 44, 'TỔNG KHO DƯỢC'),
      A('army', 'Cổng Bộ tư lệnh', -1, 70, 'BỘ TƯ LỆNH QUÂN KHU 9', 'Cổng Bộ tư lệnh Quân khu 9'),
      A('park91', 'Công viên Văn hóa Miền Tây', -1, 80, 'CÔNG VIÊN VĂN HÓA MIỀN TÂY'),
      A('gov', 'Sở Tài nguyên và Môi trường', 1, 46, 'SỞ TÀI NGUYÊN MÔI TRƯỜNG'),
      A('bigschool', 'CĐ Kinh tế - Kỹ thuật', 1, 60, 'CAO ĐẲNG KINH TẾ – KỸ THUẬT', 'CĐ Kinh tế – Kỹ thuật'),
      A('school', 'Trường Tiểu học Cái Khế 2', -1, 40, 'TRƯỜNG TIỂU HỌC CÁI KHẾ 2', 'TH Cái Khế 2'),
      A('hospital2', 'Bệnh viện Phụ sản', -1, 46, 'BỆNH VIỆN PHỤ SẢN CẦN THƠ', 'Bệnh viện Phụ sản'),
      A('showroom', 'Toyota Ninh Kiều', 1, 40, 'TOYOTA NINH KIỀU'),
      A('church', 'Nhà thờ An Hội', -1, 20, '', 'Nhà thờ An Hội'),
      g('mall', 35780, 1, 56, 'VINCOM PLAZA', 'Vincom Hùng Vương'),
    ];
  }
  // Dựng tuyến: P là tim đường đã làm trơn (mẫu 2 m) do roam.js đưa vào
  function route(i0) {
    TOLL = R.len - 16905;
    const MED = MED0(),
      KW = KW0(),
      KS = KS0(),
      N = R.N,
      len = R.len,
      n = N + 2,
      M = new Float32Array(n),
      K = new Float32Array(n),
      Q = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const s = i * DS;
      M[i] = lerpKeys(MED, s);
      K[i] = lerpKeys(KW, s);
      Q[i] = lerpKeys(KS, s);
    }
    const I = s => clamp(Math.round(s / DS), 0, n - 1);
    Object.assign(RT, {
      i0,
      K: { CTN: Z(31900), MT: 1e9, KM0: 0, BT: 31765, TOLL },
      inner: [],
      ltt: [-1e9, -1e9, 0],
      lttD: () => 0,
      over: null,
      isle: [-2, -1],
      park: [-2, -1],
      river: [
        [0, 4000],
        [len, 4000],
      ],
      halts: [],
      police: [],
      cams: [],
      boards: [],
      signs,
      stops: [],
      rests: [],
      tolls: [],
      bridges: bridges(),
      lat(s, d) {
        const i = I(s),
          a = Math.abs(d),
          v = M[i] + Math.min(a, 8.7) * K[i] + Math.max(0, Math.min(a, 15.4) - 8.7) * Q[i] + Math.max(0, a - 15.4);
        return d < 0 ? -v : v;
      },
      unlat(s, e) {
        const i = I(s),
          a = Math.abs(e),
          b = 8.7 * K[i],
          c = b + 6.7 * Q[i],
          p = a - M[i],
          v = p <= 0 ? 0 : p <= b ? p / K[i] : p <= c ? 8.7 + (p - b) / Q[i] : 15.4 + p - c;
        return e < 0 ? -v : v;
      },
      med: s => M[I(s)],
      medOn: s => !gaps.some(g => s > g[0] && s < g[1]),
    });
    RT.streets = SIDE.map(q => ({ ...q, s: Z(q.s) }));
    RT.places = places().map(p => ({ ...p, s: Z(p.s) }));
    const gaps = (RT.gaps = [
      ...[
        [21700, 21985],
        [28770, 28900],
        [26500, 26625],
        [28470, 28560],
        [22420, 22490],
        [23250, 23290],
        [24380, 24440],
        [25410, 25445],
        [25710, 25740],
        [27510, 27540],
        [28005, 28035],
        [28660, 28700],
        [24845, 24880],
      ].map(g => g.map(Z)),
      [TOLL - 90, TOLL - 62],
      [TOLL + 62, TOLL + 90],
    ]);
    // Đèn: Đèn Đỏ, vào Ô Môn, ngã ba QL91B, Trà Nóc, Âu Cơ, Nguyễn Truyền Thanh, Nguyễn Thông, Lê Phước Thọ, Nguyễn Văn Cừ
    RT.lights = [ST('Ngã ba Đèn Đỏ') + 24, 15738, 21834, 26562, 28514, 31156, 32380, 32918, 34890].map(Z);
    RT.limits = [
      [0, 60],
      [500, 80],
      [3500, 60],
      [4900, 80],
      [8200, 60],
      [9600, 80],
      [11000, 60],
      [14560, 50],
      [16960, 60],
      [18200, 80],
      [TOLL - 260, 40],
      [TOLL + 120, 80],
      [20900, 60],
      [28850, 50],
    ];
    RT.towns = [
      [0, 14600, 'ribbon'],
      [14600, 17050, 'town'],
      [17050, 21700, 'ribbon'],
      [21700, len, 'town'],
    ];
    const D = CT.md.map(t => Array.from(t, Number));
    RT.dens = (s, side) => {
      const v = D[side > 0 ? 0 : 1],
        u = Math.max(0, (s - 56) / 40 - 0.5),
        k = Math.min(v.length - 2, Math.floor(u));
      return Math.min(1, (v[k] + (v[k + 1] - v[k]) * (u - k)) / 7.2 + 0.04);
    }; // mật độ nhà đo từ ảnh
    RT.props = [
      { s: TOLL, make: toll },
      { s: Z(ST('Cổng chào Ô Môn') + 30), make: arch },
    ];
  }
  function signs() {
    const S = [],
      blue = '#1f4fa3',
      both = f => {
        for (const dir of [1, -1]) f(dir);
      },
      L = R.len;
    RT.limits.forEach(([s, v], i) => {
      if (i) {
        S.push({ s, dir: 1, limit: v });
        S.push({ s, dir: -1, limit: RT.limits[i - 1][1] });
      }
    });
    for (let i = 0; i < RT.limits.length; i++) {
      const [a, v] = RT.limits[i],
        b = RT.limits[i + 1]?.[0] ?? L;
      for (let s = a + 1500; s < b - 600; s += 1500) both(dir => S.push({ s, dir, limit: v }));
    }
    for (const q of RT.bridges)
      if (q.name) both(dir => S.push({ s: q.s - dir * (q.L + 30), dir, text: [q.name.toUpperCase()], bg: blue }));
    for (let n = 1; n <= 35; n++) both(dir => S.push({ s: L - n * 1000, dir, km: n }));
    for (const [s, side, n] of CT.stops)
      if (n && s > 90 && s < L - 60 && !/^Qua cầu/.test(n)) S.push({ s: Z(s), dir: side, halt: n.toUpperCase() });
    for (const s of [900, 5400, 9900, 13600, 17600, 20600, 24600, 27900, 30300]) {
      const k = Math.round(KEY(s));
      S.push(
        {
          s,
          dir: 1,
          big: true,
          bg: blue,
          text:
            s < 14600
              ? ['Ô MÔN   ' + Math.max(1, Math.round((15600 - s) / 1000)), 'CẦN THƠ   ' + k]
              : [
                  'TT CẦN THƠ   ' + k,
                  s < 25500 ? 'SÂN BAY   ' + Math.round((28512 + 2100 - s) / 1000) : 'BẾN NINH KIỀU   ' + (k + 2),
                ],
        },
        {
          s: s + 60,
          dir: -1,
          big: true,
          bg: blue,
          text: [
            s > 16500 ? 'Ô MÔN   ' + Math.round((s - 15600) / 1000) : 'THỐT NỐT   ' + Math.round((s + 6500) / 1000),
            'LONG XUYÊN   ' + Math.round(62 - KEY(s)),
          ],
        },
      );
    }
    const arrow = (s, dir, text, big = true) => S.push({ s, dir, text, bg: blue, big });
    arrow(15560 - 330, 1, ['ĐT 922 →', '↑ TT Ô MÔN']);
    arrow(21834 - 190, 1, ['QL91B, CÁI RĂNG →', '↑ TRÀ NÓC']);
    arrow(21834 + 170, -1, ['← QL91B, CÁI RĂNG', '↑ Ô MÔN']);
    arrow(21344 - 90, 1, ['ĐT 923 →', '↑ CẦN THƠ'], false);
    arrow(26562 - 190, 1, ['← KCN TRÀ NÓC', 'ĐT 917 →']);
    arrow(28514 - 190, 1, ['SÂN BAY CẦN THƠ →', '↑ TRUNG TÂM']);
    arrow(28514 + 170, -1, ['← SÂN BAY CẦN THƠ', '↑ TRÀ NÓC']);
    arrow(32918 - 150, 1, ['VÕ VĂN KIỆT →', '↑ TRUNG TÂM']);
    arrow(34890 - 160, 1, ['NGUYỄN VĂN CỪ →', '↑ BẾN NINH KIỀU']);
    arrow(8314 - 110, 1, ['TRẦN NGỌC HOẰNG →', '↑ Ô MÔN'], false);
    const area = (s, a, b) =>
      S.push({ s: s + 16, dir: 1, text: ['PHƯỜNG', b], bg: blue }, { s: s - 16, dir: -1, text: ['PHƯỜNG', a], bg: blue });
    area(4240, 'THUẬN HƯNG', 'THỚI LONG');
    area(11240, 'THỚI LONG', 'Ô MÔN');
    area(18060, 'Ô MÔN', 'PHƯỚC THỚI');
    area(25170, 'PHƯỚC THỚI', 'THỚI AN ĐÔNG');
    area(28960, 'THỚI AN ĐÔNG', 'BÌNH THỦY');
    area(33830, 'BÌNH THỦY', 'CÁI KHẾ');
    arrow(28840, 1, ['CÔNG TRƯỜNG MỞ RỘNG', 'QL91 KM7 – KM0'], false);
    arrow(35700, -1, ['CÔNG TRƯỜNG MỞ RỘNG', 'QL91 KM0 – KM7'], false);
    for (const q of S)
      for (let n = 0; n < 6 && RT.streets.some(o => o.side === q.dir && Math.abs(o.s - q.s) < o.w + 2.5); n++) q.s -= q.dir * 5;
    return S.filter(q => q.s > 70 && q.s < L - 30);
  }
  // ---------- Vật dựng ngang đường ----------
  function toll(X, q) {
    // mái che trạm thu phí, cabin trên đảo giữa và hai bên lề
    const K = TN.kit,
      { B, L, G } = X,
      p = road(q.s),
      f = K.frameAt(p.x, p.y, p.z, p.h),
      bx = K.bx,
      W = Math.abs(RT.lat(q.s, 10.2)) + 2.6;
    bx(B, f, W * 2, 0.9, 11, '#e9ecec', 0, 6.6, 0);
    bx(B, f, W * 2 + 0.2, 0.35, 11.2, '#1f4fa3', 0, 6.1, 0);
    for (const x of [-W + 0.8, 0, W - 0.8]) for (const z of [-4, 4]) bx(B, f, 0.5, 6, 0.5, '#d9dee0', x, 3, z);
    for (const [x, w] of [
      [0, 1.9],
      [-W + 0.7, 1.5],
      [W - 0.7, 1.5],
    ]) {
      bx(B, f, w, 2.5, 2.6, '#f4f4f0', x, 1.45, 0);
      bx(B, f, w + 0.04, 0.9, 2.64, '#1d2930', x, 1.75, 0);
      bx(B, f, w + 0.1, 0.5, 5.4, '#f2c230', x, 0.25, 0);
    }
    for (const x of [-7.4, -3.8, 3.8, 7.4]) L.box(1.6, 0.1, 6, '#fff7e6', ...f.v(x, 5.9, 0), f.ry);
    for (const [z, a] of [
      [-5.7, Math.PI],
      [5.7, 0],
    ]) {
      K.label(G, K.frameAt(...f.v(0, 0, z), f.ry + a), 0, 7.9, 0, 19, 1.7, 'TRẠM THU PHÍ T1 – QUỐC LỘ 91', '#1f4fa3');
      for (const x of [-7.4, -3.8, 3.8, 7.4])
        K.label(G, K.frameAt(...f.v(x, 0, z), f.ry + a), 0, 6.55, 0.02, 2, 0.6, 'ETC', '#17803d');
    }
  }
  function arch(X, q) {
    const K = TN.kit,
      { B, G } = X,
      p = road(q.s),
      f = K.frameAt(p.x, p.y, p.z, p.h),
      W = 11.6;
    for (const x of [-W, W]) {
      K.bx(B, f, 1.3, 7.4, 1.3, '#e8c766', x, 3.7, 0);
      K.bx(B, f, 1.7, 0.5, 1.7, '#a4452f', x, 7.5, 0);
    }
    K.bx(B, f, W * 2, 2.2, 0.9, '#a4272a', 0, 7.2, 0);
    K.bx(B, f, W * 2 + 1, 0.35, 1.4, '#a4452f', 0, 8.5, 0);
    for (const [z, a, t] of [
      [0.5, 0, 'TẠM BIỆT QUÝ KHÁCH'],
      [-0.5, Math.PI, 'Ô MÔN KÍNH CHÀO QUÝ KHÁCH'],
    ])
      K.label(G, K.frameAt(...f.v(0, 0, z), f.ry + a), 0, 7.2, 0.02, 19, 1.7, t, '#a4272a', '#ffe27a');
  }
  // ---------- Công trình riêng của đoạn này ----------
  const D9 = { station91: 40, hoc91: 66, power: 140, port: 110, ferry91: 40, park91: 70, mall: 62, hospital2: 32 };
  const LM = {
    station91(X, f, w, n) {
      const K = TN.kit,
        { B, G, L } = X,
        r = rng(w);
      K.yard(B, f, w, -38, 0, '#a5a39c');
      const H = K.campus(X, f, w * 0.6, 11, 2, 30, '#fff7e4', null, -26);
      K.label(G, f, 0, H + 1.3, -25.6, w * 0.5, 2, n, '#0b4f5c');
      for (let x = -w * 0.3; x <= w * 0.3; x += 7) K.bx(B, f, 0.3, 4.4, 0.3, '#d9dee0', x, 2.2, -17);
      K.bx(B, f, w * 0.66, 0.3, 9, '#0e6f7c', 0, 4.5, -20);
      for (const [x, c] of [
        [-w * 0.36, 2],
        [w * 0.36, 9],
      ]) {
        const m = new THREE.Mesh(
            c > 7 ? sleeperGeometry() : busGeometry(),
            new THREE.MeshPhongMaterial({ map: (c > 7 ? sleeperTexture : busTexture)(c, false), shininess: 60 }),
          ),
          p = f.v(x, 0.15, -13);
        m.position.set(...p);
        m.rotation.y = f.ry;
        m.castShadow = true;
        G.add(m);
      }
      for (let i = 0; i < 8; i++) {
        const p = f.v(-9 + r() * 18, 0.17, -16 - r() * 5);
        person(B, p[0], p[1], p[2], r() * 6, CLOTHES[Math.floor(r() * 7)]);
      }
      L.box(w * 0.5, 0.08, 0.4, '#fff3d6', ...f.v(0, 4.3, -20), f.ry);
    },
    hoc91(X, f, w, n) {
      TN.kit.LM.school(X, f, w, n);
    },
    power(X, f, w, n) {
      const K = TN.kit,
        { B, F, G } = X;
      K.yard(B, f, w, -132, 0, '#a2a097');
      K.fence(B, f, w, 12, '#dfe4e6');
      K.bx(B, f, 16, 1.9, 1, '#e9ecec', 0, 6, 0);
      for (const x of [-7, 7]) K.bx(B, f, 0.8, 6, 0.8, '#e9ecec', x, 3, 0);
      K.label(G, f, 0, 6, 0.55, 15.6, 1.5, n, '#1d3f66');
      K.shell(F, f, -40, 24, -86, -52, -0.4, 21, '#cfd6d8', '#8f959a', true, 37);
      K.shell(F, f, -30, 10, -110, -86, -0.4, 30, '#bcc6ca', '#8f959a', true, 37);
      for (const x of [32, 44]) {
        const p = f.v(x, 0, -92);
        for (let i = 0; i < 9; i++)
          B.add(
            TREES.trunk,
            i % 2 ? '#e9e6da' : '#c8453a',
            M4(p[0], p[1] + 4 + i * 8, p[2], 0, 13 - i * 0.8, 8.05, 13 - i * 0.8),
          );
      }
      for (const x of [-46, 40]) {
        const p = f.v(x, 6, -32);
        B.add(TREES.trunk, '#dfe4e6', M4(p[0], p[1], p[2], 0, 60, 12, 60));
      }
      K.campus(X, f, 30, 11, 3, 30, '#eef2f4', null, -16);
    },
    port(X, f, w, n) {
      const K = TN.kit,
        { B, G } = X,
        r = rng(55),
        C = ['#b3402f', '#2d6fa8', '#d0782a', '#3f8f63', '#8a9094', '#c9a63a'];
      K.yard(B, f, w, -108, 0, '#9d9b94');
      K.fence(B, f, w, 18, '#dfe4e6');
      K.bx(B, f, 22, 1.9, 1, '#1f4fa3', 0, 6.4, 0);
      for (const x of [-10, 10]) K.bx(B, f, 0.9, 6.4, 0.9, '#e9ecec', x, 3.2, 0);
      K.label(G, f, 0, 6.4, 0.55, 20, 1.6, n, '#1f4fa3');
      K.campus(X, f, 26, 11, 3, 30, '#eef2f4', null, -14);
      for (let x = -w / 2 + 8; x < w / 2 - 8; x += 8)
        for (let z = -92; z < -40; z += 13.5) {
          if (Math.abs(x) < 9) continue;
          const h = Math.floor(r() * 4.4);
          for (let i = 0; i < h; i++) K.bx(B, f, 2.45, 2.55, 12, C[Math.floor(r() * 6)], x, 1.45 + i * 2.6, z);
          for (let i = 0; i < Math.floor(r() * 4); i++)
            K.bx(B, f, 2.45, 2.55, 12, C[Math.floor(r() * 6)], x + 2.7, 1.45 + i * 2.6, z);
        }
      for (const x of [-28, 30]) {
        for (const [a, b] of [
          [-7, -5],
          [7, -5],
          [-7, 5],
          [7, 5],
        ])
          K.bx(B, f, 0.9, 26, 0.9, '#d0782a', x + a, 13, -102 + b);
        K.bx(B, f, 16, 1.6, 1.6, '#d0782a', x, 26, -102);
        K.bx(B, f, 1.8, 1.8, 44, '#d0782a', x, 27.5, -104);
      }
    },
    ferry91(X, f, w, n) {
      const K = TN.kit,
        { B, G } = X;
      K.yard(B, f, w, -40, 0, '#a7a6a0');
      for (const x of [-8, 8]) K.bx(B, f, 0.3, 5.6, 0.3, '#8b9194', x, 2.8, 0.4);
      K.label(G, f, 0, 5.2, 0.5, 15, 1.2, n, '#1f4fa3');
      K.bx(B, f, 9, 0.25, 14, '#8a9aa3', 0, 3.4, -26);
      for (const x of [-4, 4]) for (const z of [-20, -32]) K.bx(B, f, 0.2, 3.4, 0.2, '#d9dee0', x, 1.7, z);
      for (let i = 0; i < 9; i++) K.moto(B, f, -7 + i * 0.95, -12, 0, ['#22272b', '#8f1f1b', '#1f3f6e', '#a4a9ad'][i % 4]);
    },
    park91(X, f, w, n) {
      const K = TN.kit,
        { B, G } = X,
        r = rng(77);
      K.yard(B, f, w, -68, 0, '#b9b4a2');
      K.fence(B, f, w, 14, '#e8c766');
      K.bx(B, f, 20, 1.8, 1, '#c8453a', 0, 6.4, 0);
      for (const x of [-9, 9]) K.bx(B, f, 1, 6.6, 1, '#e8c766', x, 3.3, 0);
      K.label(G, f, 0, 6.4, 0.55, 18.6, 1.4, n, '#1f5f4a', '#ffe27a');
      for (let i = 0; i < 30; i++)
        K.shade(B, f, -w / 2 + 5 + r() * (w - 10), -8 - r() * 56, r, ['leaf', 'palm', 'flame', 'areca'][i % 4]);
    },
    mall(X, f, w, n) {
      const K = TN.kit,
        { B, F, G, L } = X,
        h = w / 2 - 0.5;
      K.yard(B, f, w, -6, 0, '#b9b4a2');
      K.shell(F, f, -h, h, -56, -5, -0.4, 25, '#eef0f0', '#8f959a', false);
      K.wall(F, f, -h, h, 0, 5.4, -5, '#ffffff', 31, 0, 1, 8);
      K.wall(F, f, -h, h * 0.1, 5.4, 25, -5, '#dfe5e8', 31, 0, 4, 4);
      K.bx(B, f, h * 0.9, 19.4, 0.6, '#e9ecec', h * 0.55, 15.2, -4.8);
      for (let i = 0; i < 6; i++) K.bx(B, f, h * 0.9, 0.35, 0.8, '#b7bfc3', h * 0.55, 7.4 + i * 3, -4.7);
      K.bx(B, f, w - 1, 0.5, 5, '#dfe5e8', 0, 5.6, -3);
      K.label(G, f, h * 0.55, 20.4, -4.4, h * 0.8, 2.7, n, '#e9ecec', '#23282b');
      K.label(G, f, -h * 0.45, 23, -4.6, h, 2.2, n, '#23282b');
      L.box(w - 4, 0.1, 0.5, '#fff7e6', ...f.v(0, 5.3, -2), f.ry);
      for (let i = 0; i < 16; i++) K.moto(B, f, -h + 3 + i * 1.1, -1.8, 0, ['#22272b', '#8f1f1b', '#1f3f6e', '#a4a9ad'][i % 4]);
    },
    hotel(X, f, w, n) {
      const K = TN.kit,
        { B, G, L } = X,
        H1 = K.campus(X, f, w, 18, 3, 31, '#eef0f0', null, 0);
      for (let i = 1; i < 4; i++)
        K.campus(X, K.frameAt(f.x, f.y + H1 * i, f.z, f.ry), w, 18, 3, 30, i % 2 ? '#f2ead6' : '#f6efdd', null, 0);
      K.bx(B, f, w + 0.6, 0.9, 18.6, '#c9b78e', 0, H1 * 4 + 0.3, -9);
      K.label(G, f, 0, H1 * 4 - 2, 0.3, w * 0.7, 2.6, n, '#7a2230');
      K.bx(B, f, w * 0.5, 0.4, 5, '#c9b78e', 0, 4.2, 2.4);
      L.box(w * 0.5, 0.1, 0.5, '#fff3d6', ...f.v(0, 4, 2), f.ry);
    },
    nhaco(X, f, w, n) {
      // nhà cổ kiểu Pháp: nền cao, cửa vòm, mái ngói, vườn cây
      const K = TN.kit,
        { B, F, G } = X,
        r = rng(1870);
      K.yard(B, f, w, -44, 0, '#b7a98d');
      K.fence(B, f, w, 6, '#e6dcc0');
      for (const x of [-3.6, 3.6]) K.bx(B, f, 0.9, 3.8, 0.9, '#efe3c2', x, 1.9, 0);
      K.bx(B, f, 8.2, 0.9, 0.8, '#efe3c2', 0, 4.1, 0);
      K.label(G, f, 0, 4.1, 0.45, 7, 0.8, n, '#4a2f1c', '#ffe27a');
      const z = -20;
      K.bx(B, f, 23, 1.3, 17, '#cfc4a8', 0, 0.65, z - 8);
      K.shell(F, f, -11, 11, z - 16, z, 1.3, 7.6, '#f3e2a6', null, true);
      for (let x = -8.8; x <= 8.9; x += 4.4) {
        K.bx(B, f, 1.9, 3.9, 0.2, '#5d7f8c', x, 3.3, z + 0.08);
        K.bx(B, f, 2.5, 0.35, 0.35, '#ffffff', x, 5.5, z + 0.12);
      }
      for (const x of [-11, -6.6, -2.2, 2.2, 6.6, 11]) K.bx(B, f, 0.5, 6.4, 0.5, '#fffaf0', x, 4.5, z + 0.15);
      K.bx(B, f, 23.4, 0.7, 0.6, '#fffaf0', 0, 7.7, z + 0.1);
      K.hip(F, f, 0, z - 8, 24.5, 18.5, 7.9, 4.4, '#a4452f');
      for (let i = 0; i < 5; i++) K.bx(B, f, 5 + i * 0.7, 0.27, 0.5, '#d9ceb2', 0, 1.15 - i * 0.25, z + 0.4 + i * 0.45);
      for (const [x, y] of [
        [-w / 2 + 4, -8],
        [w / 2 - 4, -8],
        [-w / 2 + 4, -34],
        [w / 2 - 4, -34],
        [-9, -11],
        [9, -11],
      ])
        K.shade(B, f, x, y, r, ['areca', 'leaf', 'palm'][Math.floor(r() * 3)]);
    },
    terminal(X, f, w, n) {
      // nhà ga sân bay: sảnh kính, mái cong, đài kiểm soát, bãi xe
      const K = TN.kit,
        { B, F, G, L } = X,
        h = w / 2;
      K.yard(B, f, w + 40, -54, 34, '#a7a6a0');
      K.shell(F, f, -h, h, -46, 0, -0.2, 13, '#e6eaec', null, false);
      K.wall(F, f, -h, h, 0, 13, 0, '#ffffff', 31, 0, 4, Math.round(w / 9));
      for (let i = 0; i < 8; i++) {
        const a = i / 8,
          b = (i + 1) / 8,
          y = u => 13 + Math.sin(u * Math.PI) * 6,
          z0 = 7 - a * 60,
          z1 = 7 - b * 60;
        F.quad(
          f.v(-h - 3, y(a), z0),
          f.v(h + 3, y(a), z0),
          f.v(h + 3, y(b), z1),
          f.v(-h - 3, y(b), z1),
          '#d9e0e3',
          [0.985, 0.01, 0.99, 0.015],
        );
      }
      for (let x = -h; x <= h; x += 12) K.bx(B, f, 0.5, 13.4, 0.5, '#ffffff', x, 6.7, 5.4);
      K.bx(B, f, w * 0.7, 0.5, 9, '#dfe5e8', 0, 5, 5);
      K.label(G, f, 0, 15.4, 7.2, 46, 3.2, n, '#1f4fa3');
      L.box(w * 0.7, 0.1, 0.6, '#fff7e6', ...f.v(0, 4.7, 5), f.ry);
      {
        const p = f.v(h + 14, 0, -30);
        B.add(TREES.trunk, '#eef0f0', M4(p[0], p[1] + 14, p[2], 0, 17, 28, 17));
        B.add(TREES.trunk, '#2f4b5c', M4(p[0], p[1] + 30, p[2], 0, 30, 4, 30));
        B.add(TREES.trunk, '#e9ecec', M4(p[0], p[1] + 32.4, p[2], 0, 33, 1, 33));
      }
      for (let i = 0; i < 16; i++)
        if (i % 5) K.car(B, f, -h + 6 + i * (w / 17), 26, 0, ['#e9e9e6', '#22272b', '#a4a9ad', '#8f1f1b', '#1f3f6e'][i % 5]);
      for (let x = -h; x <= h; x += 11) K.shade(B, f, x, 31, rng(x + 900), 'areca');
    },
    plane(X, f) {
      // máy bay đậu, sơn trắng trơn
      const K = TN.kit,
        { B } = X,
        b = K.bx;
      b(B, f, 3.7, 3.7, 30, '#f4f6f7', 0, 4.4, 0);
      b(B, f, 2.8, 2.8, 5, '#f4f6f7', 0, 4.2, 17);
      b(B, f, 2.4, 2.6, 7, '#f4f6f7', 0, 5, -18);
      b(B, f, 3.74, 0.5, 26, '#5d7f9c', 0, 5, 1);
      b(B, f, 33, 0.4, 4.6, '#dfe5e8', 0, 3.6, -1);
      b(B, f, 12, 0.3, 2.8, '#dfe5e8', 0, 6, -19);
      b(B, f, 0.4, 6.4, 4, '#2d6fa8', 0, 9, -19.5);
      for (const x of [-6, 6]) b(B, f, 2, 2, 4.6, '#c9d2d6', x, 2.5, 1.6);
      for (const [x, z] of [
        [0, 12],
        [-2.4, -2],
        [2.4, -2],
      ])
        b(B, f, 0.5, 2.6, 1.2, '#22262a', x, 1.3, z);
    },
    gate91(X, f, w, n) {
      const K = TN.kit,
        { B, G } = X;
      for (const x of [-w / 2, w / 2]) K.bx(B, f, 0.9, 5.6, 0.9, '#e8c766', x, 2.8, 0);
      K.bx(B, f, w, 1.8, 0.7, '#1f5f4a', 0, 5.4, 0);
      for (const [z, a] of [
        [0.4, 0],
        [-0.4, Math.PI],
      ])
        K.label(G, K.frameAt(...f.v(0, 0, z), f.ry + a), 0, 5.4, 0, w - 1.2, 1.3, n, '#1f5f4a', '#ffe27a');
    },
  };
  Object.assign(TN.kit.LM, LM);
  Object.assign(TN.kit.DEPTH, D9);
  // Vị trí công trình trong nội ô: [loại, mốc trong CT.pts, ngang, sâu, chữ, tên trên bản đồ]
  const CITY = [
    ['hospital2', 'hosp91', 60, 32, 'BỆNH VIỆN ĐA KHOA TRUNG ƯƠNG CẦN THƠ', 'BV Đa khoa Trung ương Cần Thơ'],
    ['mart2', 'lotte', 64, 42, 'LOTTE MART', 'LOTTE Mart Cần Thơ'],
    ['mall', 'vcxk', 54, 58, 'VINCOM PLAZA', 'Vincom Xuân Khánh'],
    ['bigschool', 'ctu', 70, 34, 'ĐẠI HỌC CẦN THƠ', 'Đại học Cần Thơ'],
    ['culture', 'museum', 52, 46, 'BẢO TÀNG CẦN THƠ', 'Bảo tàng Cần Thơ'],
    ['pagoda2', 'ong', 24, 20, 'CHÙA ÔNG', 'Chùa Ông'],
    ['hall2', 'cho', 30, 20, 'CHỢ CẦN THƠ', 'Nhà lồng chợ Cần Thơ'],
    ['hotel', 'ttc', 30, 20, 'KHÁCH SẠN NINH KIỀU', 'Khách sạn bến Ninh Kiều'],
    ['station91', 'bx', 64, 40, 'BẾN XE KHÁCH CẦN THƠ', 'Bến xe Cần Thơ (91B)'],
    ['hospital2', 'yduoc', 52, 32, 'BỆNH VIỆN ĐẠI HỌC Y DƯỢC', 'BV Đại học Y Dược'],
    ['nhaco', 'nhaco', 40, 46, 'NHÀ CỔ BÌNH THỦY', 'Nhà cổ Bình Thủy'],
    ['terminal', 'airport', 110, 56, 'SÂN BAY QUỐC TẾ CẦN THƠ', 'Sân bay Cần Thơ'],
  ];
  return {
    route,
    fit,
    Z,
    KEY,
    LM,
    D9,
    CITY,
    get TOLL() {
      return TOLL;
    },
  };
})();
