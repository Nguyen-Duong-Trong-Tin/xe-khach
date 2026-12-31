# Kế hoạch: chế độ "Giờ và thời tiết thật"

Viết ngày 31/12/2026. Làm lần lượt từng bước, xong bước nào thì đánh dấu bước đó. Xong hết thì xóa tệp này.

- [x] Bước 1. Tính giờ, vị trí mặt trời, tọa độ
- [x] Bước 2. Thêm lựa chọn vào menu, phím Y và hai chế độ chơi
- [x] Bước 3. Lấy thời tiết thật
- [x] Bước 4. Ánh sáng ban ngày giống thật
- [ ] Bước 5. Bóng đổ, chỉnh màu bằng ảnh chụp, đo tốc độ
- [ ] Bước 6. README và dọn dẹp

## Người chơi đã chốt

1. Bốn lựa chọn trời đang có (Giờ chung, Buổi sáng, Hoàng hôn, Buổi tối) **giữ nguyên**, kể cả màu sắc và ánh sáng.
2. Thêm lựa chọn thứ năm: giờ thật và thời tiết thật.
3. Lựa chọn mới có tác dụng cả khi đi dạo và khi chạy chuyến. Bốn lựa chọn cũ vẫn chỉ có tác dụng khi đi dạo.
4. Ánh sáng đẹp nhưng phải mượt trên máy của người chơi (NVIDIA MX230, màn hình 1920×1080). Không thêm lóa nắng, bóng góc khuất hay lớp xử lý ảnh sau khi vẽ.

Mặc định tự chọn, người chơi có thể đổi:

- Giờ tính theo giờ Việt Nam (UTC+7), không theo múi giờ của máy.
- Mất mạng thì dùng mưa ngẫu nhiên của game (`rainAt`), giờ và mặt trời vẫn là thật.
- Thời tiết lấy theo chỗ xe đang chạy, nên chạy từ Thốt Nốt lên TP.HCM có thể gặp trời khác.

## Hiện trạng

| Việc | Chỗ |
|---|---|
| Giờ chung (một ngày 40 phút), mưa ngẫu nhiên | `clockAt`, `rainAt` ở `core.js:1512` |
| Trời, nắng, đèn trời, sương, mưa | lớp `Sky` ở `world.js:1423`, hàm `update` ở `world.js:1477` |
| Vòng khung hình, tính `hour` và `rain` | `game.js:1475`, gọi `sky.update` ở `game.js:1605` |
| Đi dạo thay `hour` theo `S.sky` | `cruise.js:856`, gọi `sky.update` ở `cruise.js:905` |
| Phím Y đổi trời khi đi dạo | `game.js:710`, `cruise.js:1221` |
| Nút chọn trời ở menu | `#skies` ở `index.html:22`, `game.js:2120` và `game.js:2267`, `style.css:243` |
| Tọa độ thật sang mét | `TN.geo` ở `map.js:50` |

`S.sky` là 0 đến 3 và được lưu trong `localStorage`. Lựa chọn mới là `S.sky === 4`.

`night.v` (0 là ngày, 1 là đêm) điều khiển đèn xe, đèn đường, đèn nhà, tiếng dế, mật độ xe và lỗi không bật đèn. Chế độ mới chỉ cần đặt đúng `night.v` là các phần đó tự chạy theo.

Hạn giờ của chuyến (`trip.left`) đếm riêng, không dùng `clockAt`, nên đổi giờ không ảnh hưởng chuyến.

## Bước 1. Tính giờ, vị trí mặt trời, tọa độ

Tạo `realtime.js`, nạp ngay sau `core.js` trong `index.html`. Tệp có một biến toàn cục `REAL`, không đụng DOM khi nạp để thử được bằng node. Cuối tệp có `module.exports` giống `core.js`.

- `REAL.hour(ms)` trả về `(ms / 3600000 + 7) % 24`.
- `REAL.sun(ms, lat, lon)` trả về `{ up, east, north, alt }`, `alt` tính bằng độ. Công thức dưới đây đã chạy thử, dùng được luôn:

```js
const D = Math.PI / 180,
  d = ms / 864e5 - 10957.5,
  g = (357.529 + 0.98560028 * d) * D,
  L = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * D,
  e = (23.439 - 3.6e-7 * d) * D,
  ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)),
  dec = Math.asin(Math.sin(e) * Math.sin(L)),
  H = (280.46062 + 360.98564737 * d + lon) * D - ra,
  f = lat * D,
  up = Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(H),
  east = -Math.cos(dec) * Math.sin(H),
  north = Math.cos(f) * Math.sin(dec) - Math.sin(f) * Math.cos(dec) * Math.cos(H);
```

- Đổi sang trục của game: `x` tăng về tây, `z` tăng về bắc, nên hướng mặt trời là `(-east, up, north)`.
- `TN.ungeo(x, z)` trong `map.js`, ngược với `geo`: `lat = 10.2195 + z / 110600`, `lon = 105.55247 - x / 109540`. Dùng cho đi dạo và hai tuyến có `RT.path`.
- Tám tuyến còn lại không dựng theo tọa độ thật. Đặt bảng tọa độ từng bến trong `realtime.js` theo số thứ tự tuyến, rồi nội suy theo `b.s` giữa hai bến. Sai vài km không sao. Tra lại tọa độ các bến nhỏ trước khi ghi:

| Tuyến | Bến |
|---|---|
| 0 | TP.HCM 10.78, 106.70; Dầu Giây 10.94, 107.14; Bảo Lộc 11.55, 107.81; Đà Lạt 11.94, 108.44 |
| 1 | Ninh Kiều 10.03, 105.79; Bình Thủy 10.08, 105.74; Ô Môn 10.12, 105.63; Thốt Nốt 10.27, 105.53 |
| 2 | Đà Nẵng 16.06, 108.21; Nam Ô 16.12, 108.13; Lăng Cô 16.23, 108.08 |
| 3 | Hà Giang 22.82, 104.98; Yên Minh 23.12, 105.14; Đồng Văn 23.28, 105.36; Mèo Vạc 23.16, 105.41 |
| 4 | Sa Pa 22.34, 103.84; Tam Đường 22.34, 103.62; Lai Châu 22.39, 103.46 |
| 5 | Bảo Lạc 22.95, 105.68; Xuân Trường 22.88, 105.80 |
| 6 | Vĩnh Hy 11.72, 109.20; Bình Tiên 11.80, 109.19 |
| 7 | Bãi Bụt 16.10, 108.30; Đỉnh Bàn Cờ 16.12, 108.27 |

- Ở tám tuyến này trục game không trùng hướng bắc thật. Xoay hướng mặt trời quanh trục đứng một góc bằng hiệu giữa hướng bến đầu tới bến cuối trong game và ngoài đời.

**Kiểm tra:** viết đoạn thử tạm bằng node, không để lại trong dự án. Ở tọa độ 10.3, 105.5 ngày 31/12/2026 phải ra:

| Giờ | Độ cao mặt trời | Hướng, tính từ bắc theo chiều kim đồng hồ |
|---|---|---|
| 09:00 | 34,6° | 128° |
| 12:00 | 56,6° | 180° |
| 15:00 | 34,9° | 232° |
| 17:30 | 3,0° | 246° |

Mọc 6:15 và lặn 17:47 khi lấy mốc `alt = -0,833` (Open-Meteo công bố 6:14 và 17:46). Giữa trưa 21/6 mặt trời phải nằm phía bắc. `ungeo(geo(a, b))` phải trả lại `a, b`.

## Bước 2. Thêm lựa chọn vào menu, phím Y và hai chế độ chơi

- `REAL.now(ms, lat, lon, turn)` trả về `{ hour, dir, alt, rain, cloud, mist, text }`. Ở bước này `rain` tạm lấy `rainAt(ms)`, `cloud` là 0,3, `mist` là 0.
- `game.js:1475`: khi `S.sky === 4` thì lấy `hour` và `rain` từ `REAL.now`, ngược lại như cũ. Vị trí lấy theo xe đi dạo khi `mode === 'roam'`, còn lại theo `b`. Truyền kết quả xuống `RO.frame` và `sky.update` bằng một tham số thêm ở cuối, mặc định là `null`.
- `cruise.js:856`: mảng `[hour, 8.3, 17.55, 20.5]` không có phần tử số 4 nên sẽ ra `undefined`. Phải giữ `hour` khi `S.sky === 4`.
- `cruise.js:857`: `if (A.S.sky) rain = 0` sẽ xóa mất mưa thật. Chỉ áp dụng cho 1 đến 3.
- `cruise.js:1222`: đổi `% 4` thành `% 5` và thêm câu thông báo thứ năm, ví dụ "Giờ thật 14:32, trời nắng".
- Menu: thêm nút "Giờ và thời tiết thật" vào `#skies`, nằm riêng một hàng (`grid-column: 1 / -1`). Thêm một dòng ghi chú dưới các nút: lựa chọn này dùng cho cả chạy chuyến. Đổi `aria-label` của `#skies` thành "Trời".
- Đồng hồ trên màn hình thêm chữ thời tiết ở chế độ này, ví dụ `14:32, nắng`. Khi chạy chuyến, ô này còn chứa số tiền, nên kiểm tra trên màn hình hẹp để không tràn.

**Kiểm tra:** đồng hồ trong game trùng đồng hồ máy ở cả đi dạo và chạy chuyến. Bấm Y đủ một vòng năm lựa chọn. Tải lại trang vẫn nhớ. Bốn lựa chọn cũ chạy như trước.

## Bước 3. Lấy thời tiết thật

Dùng Open-Meteo, miễn phí cho mục đích phi thương mại, không cần khóa. Đã thử: máy chủ trả `access-control-allow-origin: *`, nên mở thẳng `index.html` cũng gọi được.

```
https://api.open-meteo.com/v1/forecast?latitude=10.27&longitude=105.53&current=weather_code,cloud_cover,precipitation
```

- Chỉ gửi tọa độ của xe trong game, làm tròn 2 chữ số. Không gửi vị trí thật hay thông tin người chơi.
- Chỉ gọi khi `S.sky === 4`. Gọi lại sau 15 phút, hoặc khi xe đã đi hơn 10 km từ lần gọi trước. Hết giờ chờ sau 8 giây. Lỗi thì 2 phút sau thử lại. Không bao giờ có hai lần gọi cùng lúc.
- Lỗi mạng không được làm dừng khung hình. Dữ liệu cũ dưới 2 giờ thì dùng tiếp, quá 2 giờ hoặc chưa có thì dùng `rainAt`.
- Khi thời tiết đổi, đưa `rain`, `cloud`, `mist` tới giá trị mới trong khoảng 20 giây.

| `weather_code` | Chữ hiện | `rain` | `mist` |
|---|---|---|---|
| 0, 1 | nắng (ban đêm: quang) | 0 | 0 |
| 2 | ít mây | 0 | 0 |
| 3 | nhiều mây | 0 | 0 |
| 45, 48 | sương mù | 0 | 0,6 |
| 51 đến 57 | mưa phùn | 0,25 | 0 |
| 61, 66, 80 | mưa nhỏ | 0,4 | 0 |
| 63, 81 | mưa vừa | 0,7 | 0 |
| 65, 67, 82 | mưa to | 1 | 0 |
| 95, 96, 99 | mưa dông | 1 | 0 |

`cloud` là `cloud_cover / 100`. Mã lạ thì coi như mã 2.

- Để thử, `REAL.fake = { ms, code, cloud }` gõ trong bảng điều khiển của trình duyệt sẽ ép giờ và thời tiết. Mặc định là `null`.
- Bản chạy trên claude.ai có thể chặn gọi ra ngoài, khi đó tự rơi về mưa ngẫu nhiên.

**Kiểm tra:** xem đúng một lần gọi trong thẻ Network khi đứng yên. Tắt mạng rồi tải lại, game vẫn chạy và không có lỗi lặp lại. Thử `REAL.fake` với các mã 0, 3, 45, 63, 95.

## Bước 4. Ánh sáng ban ngày giống thật

Tách `Sky.update` thành hai phần: phần tính màu (đường cũ và đường mới) và phần dùng chung (vị trí vòm trời, đèn, hạt mưa, đèn nhà). Trước khi sửa, ghi lại mọi giá trị đường cũ tính ra cho 24 giờ và `rain` 0, 0,5, 1 ở cả tuyến có và không có `RT.path`. Sau khi sửa phải khớp hoàn toàn.

**Xử lý sáng tối.** Chế độ mới bật `gl.toneMapping = THREE.ACESFilmicToneMapping` để chỗ nắng gắt không cháy trắng. Chế độ cũ giữ `THREE.NoToneMapping`. Đã xem mã three.js r158:

- Đổi `toneMapping` thì vật liệu tự dịch lại, không cần `needsUpdate`. Lần đổi đầu có thể khựng một nhịp, nên đổi trong lúc màn hình đang mờ nếu được.
- Sương được trộn sau bước này, và vòm trời không qua bước này, nên màu sương và màu chân trời vẫn khớp nhau.
- Đặt `toneMapped = false` cho thứ tự phát sáng: `MAT.lamp`, `MAT.glow`, `LIGHT_MAT`, đèn xe, màn hình và đồng hồ trên xe. Việc này không đổi gì ở chế độ cũ.
- Hàm `snap` trong `game.js:2178` chụp ảnh xe cho menu. Tắt `toneMapping` trong lúc chụp để ảnh không đổi màu.

**Màu theo độ cao mặt trời.** Nội suy bảng này theo `alt`. Đây là số khởi đầu, chốt ở bước 5.

| `alt` | Nắng, độ mạnh | Đèn trời, độ mạnh | Đỉnh trời | Chân trời |
|---|---|---|---|---|
| -6° | ánh trăng `#9db2e6`, 0,5 | `#6f86bd`, 0,75 | `#050a1a` | `#121a2e` |
| -3° | tắt, 0 | `#8a86b8`, 0,8 | `#1c2f5c` | `#c98a6a` |
| 0° | `#ff7a3c`, 0,5 | `#b9b4cc`, 0,9 | `#3a62a0` | `#f3ae78` |
| 5° | `#ffad6a`, 1,8 | `#c6d3e6`, 1,0 | `#3a78bf` | `#f0cfa0` |
| 15° | `#ffd9a8`, 3,4 | `#cfe0f2`, 1,1 | `#2f74c4` | `#cfdfe6` |
| 35° | `#fff0d8`, 4,6 | `#d6e6f6`, 1,2 | `#256bc0` | `#c2dcea` |
| từ 60° | `#fff8ee`, 5,2 | `#dcebf8`, 1,25 | `#1f62b8` | `#bcd8e8` |

- `gl.toneMappingExposure` khởi đầu 0,85.
- `night.v = 1 - smooth((alt + 6) / 8)`. Đèn sẽ tự bật quanh lúc mặt trời vừa lặn.
- Giữa -6° và -3°, đổi hướng đèn từ mặt trời sang mặt trăng đúng lúc độ mạnh bằng 0 để bóng không nhảy.
- Mây: từ 0,3 trở lên, giảm nắng dần tới còn 15% khi `cloud = 1`, tăng đèn trời tối đa 25%, trời ngả xám. Trời đầy mây gần như không có bóng đổ.
- Mưa giữ cách giảm nắng và tăng xám như đường cũ.

**Vòm trời.** Thêm biến `real` vào shader, bằng 0 thì hình y như cũ. Bằng 1 thì mặt trời là đĩa nhỏ rõ mép, có quầng sáng rộng và ấm hơn khi mặt trời thấp, mây sáng ở phía mặt trời. Không thêm lớp nhiễu mới để khỏi nặng máy.

**Sương.** Trời quang đẩy `fog.near` lên khoảng 260. `fog.far` không quá 860, vì cảnh chỉ dựng trong bán kính 850 m.

**Kiểm tra:** so lại số liệu đường cũ. Bật `REAL.fake` ở 6:30, 9:00, 12:00, 17:15, 18:00, 21:00 rồi chụp ảnh từng giờ.

## Bước 5. Bóng đổ, chỉnh màu bằng ảnh chụp, đo tốc độ

- Chỉ ở chế độ mới: làm tròn tâm vùng bóng theo từng điểm ảnh của bản đồ bóng, tính trong hệ trục của đèn, để mép bóng không rung khi xe chạy. Giữ kích thước 2048 và vùng ±65 m.
- Khi mặt trời thấp hơn 4° thì giữ hướng đèn ở 4° để bóng không kéo dài vô hạn. Đĩa mặt trời trên vòm trời vẫn đúng vị trí thật.
- Chụp ảnh ở ba chỗ: trung tâm Thốt Nốt, quốc lộ 91 đoạn Ô Môn, cao tốc Trung Lương. Mỗi chỗ chụp góc sau xe và trong khoang lái, lúc 9:00, 12:00 và 17:15, trời nắng.

Đạt khi:

1. Giữa trưa nhựa đường ra xám vừa, còn thấy vân. Tường trắng còn thấy chi tiết. Không quá 1% điểm ảnh cháy trắng, không kể đĩa mặt trời.
2. Chỗ râm tối hơn chỗ nắng rõ rệt nhưng vẫn nhìn được chi tiết, hơi ngả xanh.
3. Trong khoang lái đọc được đồng hồ và màn hình.
4. Lúc 17:15 nắng vàng cam, bóng dài đổ về phía đông.
5. Số khung hình mỗi giây giảm không quá 5% so với "Buổi sáng" ở cùng chỗ, cùng góc nhìn. Đo trên card MX230, vì máy còn có card Intel tích hợp. Ghi số đo trước và sau.

## Bước 6. README và dọn dẹp

- Thêm `realtime.js` vào bảng tệp trong `README.md`, đúng thứ tự nạp. Sửa mô tả phím Y nếu cần.
- Thêm một dòng ở "Muốn sửa thì sửa ở đâu": màu nắng theo độ cao mặt trời nằm ở bảng nào.
- Thêm Open-Meteo vào "Nguồn và quyền sử dụng": dữ liệu theo giấy phép CC BY 4.0, bắt buộc ghi nguồn, gói miễn phí chỉ cho mục đích phi thương mại. Ghi thêm "Thời tiết: Open-Meteo" ở dòng ghi chú trong menu.
- Chạy `npm run check` và `npm run format`. Xem lại những tệp bị `format` đổi, chỉ giữ thay đổi thuộc việc này.
- Chạy thử đủ năm lựa chọn khi đi dạo, và một chuyến xe khách ở lựa chọn mới.
- Xóa tệp kế hoạch này. Không xóa ảnh trong `docs`.
