# Kế hoạch: thời tiết thật chính xác hơn

Lập ngày 01/01/2027. Chưa bước nào được làm.

## 1. Mục tiêu

Ở chế độ "Giờ và thời tiết thật" (`S.sky === 4`), trời trong game phải giống ngoài đời **tại chỗ xe đang chạy trong game**:

- Ngoài trời nắng thì game không báo mưa phùn hay nhiều mây như hiện nay.
- Cần Thơ mưa, Vĩnh Long nắng: chạy từ Cần Thơ tới Vĩnh Long thì mưa tạnh dần rồi nắng.

Giữ nguyên: giờ thật, vị trí mặt trời, màu trời trong `world.js`, bốn lựa chọn trời còn lại.

## 2. Vì sao hiện nay sai

Hàm `ask` trong `realtime.js` lấy `weather_code` và `cloud_cover` của Open-Meteo rồi dùng thẳng. Đó là kết quả mô hình dự báo, không phải quan sát:

- Mã mưa phùn (51 đến 57) hiện ra cả khi trời không mưa. Chỉ khoảng 15% số lần có mã này là sân bay thật sự có mưa.
- `cloud_cover` và mã 3 tính cả mây ti mỏng trên cao mà nắng vẫn xuyên qua.

## 3. Số liệu đã đo

So với bản tin quan trắc (METAR) của 6 sân bay Tân Sơn Nhất, Cần Thơ, Đà Nẵng, Phú Bài, Nội Bài, Cát Bi, ban ngày, từ 01/07 đến 30/12/2026, khoảng 11.700 giờ:

| Cách lấy thời tiết | Trời nắng, báo đúng | Trời nhiều mây, báo đúng | Trời mưa, báo đúng | Khi báo mưa thì mưa thật |
|---|---|---|---|---|
| Hiện nay | 38% | 30% | 85% | 21% |
| Open-Meteo lọc lại (mục 4.2) | 80% | 26% | 69% | 35% |
| Bản tin sân bay đã ra 30 phút | 92% | 77% | 73% | 75% |
| Bản tin sân bay đã ra 90 phút | 85% | 63% | 55% | 58% |

"Nắng" ở đây là sân bay không báo mưa và không báo mây BKN hoặc OVC.

Kết luận dùng cho thiết kế:

- Gần sân bay phải ưu tiên METAR. Bản tin quá 90 phút thì bỏ.
- Sân bay cách 66 km (Đà Nẵng và Phú Bài) đoán cho nhau chỉ ngang Open-Meteo lọc lại; từ 105 km thì đoán mưa kém hẳn. Vì vậy sân bay xa chỉ là nguồn dự phòng.
- Lọc lại đổi vài cơn mưa bị bỏ sót lấy việc bớt báo mưa sai. Điểm yếu còn lại: ở xa sân bay, trời nhiều mây hay bị báo thành nắng.

**Đã thử và loại:** số liệu nắng đo từ vệ tinh Himawari (`satellite-api.open-meteo.com`) đoán mưa tốt hơn, nhưng ở Việt Nam nguồn này không còn số liệu từ sau 19/11/2026. Đừng dùng. `aviationweather.gov` không cho trình duyệt gọi thẳng (không có CORS).

## 4. Thiết kế

### 4.1. Nguồn 1: METAR

`GET https://metar.vatsim.net/VVTS,VVCT,VVDN,VVPB,VVDL,VVCR,VVNB` trả về chữ thuần, mỗi dòng một sân bay. Miễn phí, không cần khóa, có CORS. Một lần gọi lấy đủ các sân bay, 10 phút hỏi lại một lần (máy chủ cũng lưu đệm 10 phút), lỗi thì 2 phút sau thử lại.

```js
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
```

Bộ đọc mẫu, đã chạy trên khoảng 51.000 bản tin thật:

```js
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
    if ((r = /^(FEW|SCT|BKN|OVC)(?:\d{3}|\/{3})/.exec(q))) cloud = Math.max(cloud, { FEW: 0.15, SCT: 0.35, BKN: 0.75, OVC: 1 }[r[1]]);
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
```

`VCTS`, `VCSH` (dông, mưa ở vùng lân cận) và `RERA` (vừa mới mưa) cố ý bỏ qua vì lúc đó sân bay không mưa.

### 4.2. Nguồn 2: Open-Meteo lọc lại

```
https://api.open-meteo.com/v1/forecast?latitude=..&longitude=..
  &hourly=precipitation,cloud_cover_low,cloud_cover_mid,cloud_cover_high,visibility
  &models=best_match,ecmwf_ifs025,gfs_seamless,icon_seamless,jma_seamless
  &past_hours=1&forecast_hours=3&timeformat=unixtime
```

Tên trường trả về có đuôi mô hình, ví dụ `hourly.precipitation_gfs_seamless`. `hourly.time` tính bằng giây. Một số giá trị có thể là `null`.

Dùng `hourly`, **không dùng `current`**: ngưỡng 0,5 mm bên dưới được đo theo lượng mưa của cả giờ, còn `current` cộng theo 15 phút.

Lấy mốc giờ gần giờ hiện tại nhất, rồi tính:

- **Mưa:** chỉ khi ít nhất 2 trong 4 mô hình (`ecmwf_ifs025`, `gfs_seamless`, `icon_seamless`, `jma_seamless`) báo từ 0,5 mm. Lấy trung bình của các mô hình báo mưa: dưới 1 mm là 0,25; dưới 2,5 mm là 0,4; dưới 7,5 mm là 0,7; còn lại là 1.
- **Mây:** `max(low, mid * 0.7, high * 0.2) / 100` của `best_match`. Có mưa thì ít nhất 0,6.
- **Sương mù:** `visibility_best_match` dưới 1000 m và không mưa thì 0,6. Ngưỡng này chưa được đối chiếu với quan trắc.

Gọi lại khi đã quá 15 phút hoặc xe cách chỗ hỏi lần trước hơn 10 km, tối thiểu 20 giây một lần, lỗi thì 2 phút sau thử lại, như hiện nay. Chỉ gửi tọa độ làm tròn 2 chữ số.

Kết quả chỉ được dùng khi xe còn trong vòng 20 km quanh chỗ đã hỏi và chưa quá 120 phút. Hiện nay code chỉ xét 120 phút, nên nhảy sang nơi khác mà lần hỏi mới bị lỗi thì vẫn hiện thời tiết của nơi cũ.

### 4.3. Chọn nguồn theo vị trí xe

`d` là khoảng cách từ xe tới sân bay gần nhất có bản tin chưa quá 90 phút.

| Trường hợp | Dùng |
|---|---|
| `d` tới 15 km | METAR |
| `d` từ 15 đến 25 km | Trộn `rain`, `cloud`, `mist` theo `w = (25 - d) / 10`; `w` là phần của METAR |
| `d` trên 25 km | Open-Meteo lọc lại |
| Open-Meteo không dùng được | METAR nếu `d` dưới 60 km |
| Không có METAR phù hợp | Open-Meteo lọc lại |
| Cả hai đều không được | Mưa nắng ngẫu nhiên `rainAt(ms)` và báo cho người chơi, như hiện nay |

Vĩnh Long cách sân bay Cần Thơ khoảng 33 km nên dùng Open-Meteo tại đúng tọa độ xe.

Chữ hiện ra tính từ giá trị **sau khi trộn**, để chữ và hình luôn khớp nhau. Xét lần lượt:

1. `rain` từ 0,1: có `storm` và `w` từ 0,5 là "mưa dông"; dưới 0,3 "mưa phùn"; dưới 0,55 "mưa nhỏ"; dưới 0,85 "mưa vừa"; còn lại "mưa to".
2. `mist` từ 0,3: "sương mù".
3. `cloud` từ 0,5: "nhiều mây"; từ 0,25: "ít mây".
4. Còn lại: ban ngày "nắng", ban đêm "trời quang".

Giữ cách đổi dần trong khoảng 20 giây. Hiện ngay không đổi dần khi: vừa bật chế độ, vừa có dữ liệu lần đầu, đang dùng `fake`, hoặc xe vừa nhảy xa hơn 5 km giữa hai khung hình.

`REAL.now` vẫn trả về đúng các trường `hour, dir, alt, rain, cloud, mist, text, live, failed`, vì `game.js`, `cruise.js` và `world.js` đang dùng. Khi đang chờ lần hỏi đầu tiên thì `failed` là `false`. Thêm trường `from`: `'metar'`, `'mix'`, `'model'` hoặc `'game'`, để kiểm tra.

## 5. Các bước

Mỗi bước xong thì chạy `npm run check`, commit và push một lần. Chỉ sửa các tệp được nêu. Script thử để ngoài dự án, không commit.

### Bước 1: đọc METAR

- Tệp: `realtime.js`. Thêm `PORTS`, `readMetar` và hàm hỏi METAR 10 phút một lần. Đưa `readMetar` vào `api` để thử bằng node. Chưa đổi thời tiết đang hiện.
- Kiểm tra bằng node (`realtime.js` cần các hàm toàn cục của `core.js` như `clamp`, `lerpKeys`, `rainAt`):

| Bản tin | Kết quả mong đợi |
|---|---|
| `VVTS 011430Z 11006KT 040V150 CAVOK 29/21 Q1014 NOSIG` | mưa 0, mây 0 |
| `METAR VVCT 011430Z 06004KT 9999 FEW015 28/25 Q1014 NOSIG` | mưa 0, mây 0,15 |
| `COR VVTS 041830Z VRB02KT 9999 -RA FEW019 BKN070 26/25 Q1010 NOSIG` | mưa 0,4, mây 0,75 |
| `VVTS 131300Z 24016KT 3000 +TSRA SCT014 FEW018CB BKN056 26/25 Q1007` | mưa 1, có dông |
| `VVTS 131300Z 24016KT 9999 VCSH SCT026 30/26 Q1007 TEMPO 3000 SHRA` | mưa 0 (mưa chỉ là dự báo) |
| `VVNB 010000Z 00000KT 0500 FG VV001 15/15 Q1020` | sương mù 0,6, mây 1 |
| Bản tin ngày 31 đọc lúc 00:10 UTC ngày 1 | thuộc tháng trước |
| Chuỗi rỗng, `VVTS 011430Z NIL` | `null` |

### Bước 2: lọc lại Open-Meteo

- Tệp: `realtime.js`. Thay lệnh gọi trong `ask` và cách tính theo mục 4.2. Thêm điều kiện 20 km.
- Thử bằng `fetch` giả: 1 mô hình báo 2 mm thì không mưa; 2 mô hình báo 0,6 mm thì mưa 0,25; mây cao 90%, mây thấp và giữa 0% thì mây 0,18 và chữ là "nắng"; một mô hình trả về `null` thì không lỗi; HTTP 500 thì giữ kết quả cũ nếu còn hợp lệ.

### Bước 3: chọn và trộn nguồn theo vị trí

- Tệp: `realtime.js`. Làm mục 4.3. `CODES` và `kindOf` chỉ còn dùng cho `REAL.fake = { code }`; giữ cách gõ này vì README có hướng dẫn.
- Thử bằng `fetch` giả với METAR Cần Thơ báo `+RA` và Open-Meteo báo quang:
  - Xe ở Ninh Kiều (10.03, 105.79): mưa to, `from` là `metar`.
  - Cách sân bay 20 km: mưa khoảng 0,5, `from` là `mix`.
  - Vĩnh Long (10.25, 105.96): "nắng", `from` là `model`.
  - Đi liên tục từ Cần Thơ tới Vĩnh Long: mưa giảm dần, không nhảy.
  - Đảo lại, Cần Thơ nắng và Vĩnh Long mưa: cũng đúng.
  - METAR lỗi, Open-Meteo lỗi, cả hai lỗi: đúng bảng ở mục 4.3.
  - Bản tin đã 100 phút: không dùng.

### Bước 4: thử với thời tiết thật

- Mở game bằng `npm start`, chọn "Giờ và thời tiết thật". Xem ít nhất bốn nơi: Cần Thơ, Vĩnh Long, TP.HCM, Đà Nẵng.
- Gần sân bay, so `REAL.now(...)` với dòng METAR vừa tải từ `metar.vatsim.net`. Mưa, mây, sương mù phải khớp.
- Xem hình cả ngày và đêm bằng `REAL.fake` với mã 0, 3, 45, 65. Bảng điều khiển không có lỗi, và thẻ Network cho thấy không gọi quá dày.
- Sửa lỗi tìm được. Nếu không phải sửa gì thì bước này không cần commit.

### Bước 5: ghi README và xóa kế hoạch

- `README.md`, mục "Giờ và thời tiết thật": ghi hai nguồn, khoảng cách 15 và 25 km, và việc thời tiết lấy theo chỗ xe trong game. Sửa dòng nói về `CODES` trong bảng "muốn sửa gì". Mục "Nguồn và quyền sử dụng": thêm VATSIM.
- `index.html`, dòng `skyNote`: đổi phần ghi nguồn thành "Thời tiết: METAR qua VATSIM và Open-Meteo."
- Xóa đúng tệp `docs/ke-hoach-thoi-tiet-chinh-xac.md`. Giữ lại các ảnh trong `docs`.

## 6. Giới hạn cần biết

- Mưa rào rất cục bộ. Sân bay có thể mưa trong khi một quận cách đó vài km vẫn nắng. Không nguồn nào ở trên biết được từng con đường.
- Xa sân bay, độ chính xác chỉ ở mức dòng "Open-Meteo lọc lại" trong mục 3. Số liệu đó đo tại sân bay ở đồng bằng và ven biển, vào ban ngày; vùng núi như Hà Giang, Sa Pa và ban đêm chưa được đo.
- Open-Meteo miễn phí chỉ cho mục đích phi thương mại, dưới 10.000 lượt gọi một ngày. Phải ghi nguồn theo CC BY 4.0.
- VATSIM là cộng đồng mô phỏng bay. Họ có trang tài liệu công khai cho API này (`vatsim.dev/api/metar-api`), nhưng chưa tìm thấy điều khoản riêng cho bên ngoài sử dụng. Nếu mở game cho nhiều người chơi thì nên hỏi họ trước. Nguồn này ngừng thì game tự chuyển sang Open-Meteo.
