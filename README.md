# Xe Khách Thốt Nốt

Game lái xe 3D chạy trên trình duyệt. Bản đồ đi dạo là một dải liền từ Thốt Nốt, Trung An qua Cần Thơ lên TP.HCM, theo đúng khoảng cách ngoài đời. Có thêm các tuyến chạy xe khách theo giờ xuất bến.

![Menu chọn xe](docs/menu.jpg)
![Chạy xe côn tay trên quốc lộ 1](docs/quoc-lo-1.jpg)
![Chạy sedan trên cao tốc](docs/cao-toc.jpg)

## Chạy trên máy

Mở tệp `index.html` bằng Chrome hoặc Edge là chơi được. Cần có mạng để tải thư viện three.js và phông chữ.

Khi đang sửa mã thì nên chạy qua máy chủ nhỏ để trình duyệt luôn lấy bản mới. Máy cần cài [Node.js](https://nodejs.org):

```bash
npm start          # mở http://localhost:8000
npm run check      # dò lỗi cú pháp trong mọi tệp .js
npm run format     # trình bày lại mã cho đều
```

Game viết bằng JavaScript thuần, không có bước biên dịch. Sửa tệp, tải lại trang là thấy.

## Đẩy lên GitHub

Tạo một repository trống trên GitHub (không tích ô thêm README), rồi chạy trong thư mục này:

```bash
git init
git add .
git commit -m "Bản đầu tiên"
git branch -M main
git remote add origin https://github.com/TEN-CUA-BAN/xe-khach-thot-not.git
git push -u origin main
```

Muốn chơi qua link: vào **Settings → Pages**, chọn nhánh `main`, thư mục `/ (root)`. Với repository riêng tư, GitHub Pages cần gói trả phí.

## Phím

| Phím | Việc |
|---|---|
| W S A D hoặc mũi tên | Ga, phanh, đánh lái (dừng hẳn rồi giữ S để lùi) |
| C, M | Đổi góc nhìn, mở bản đồ để chọn chỗ tới |
| 1 đến 6, Z X, N, O | Vào số, trả và lên số, số N, đổi số sàn và số tự động |
| V (giữ) | Vọt nhanh |
| B, − + | Giữ tốc độ theo biển, chậm hoặc nhanh hơn 5 km/h |
| U | Đổi lượng xe trên đường |
| J, T, Y | Tự ôm theo đường, đưa xe về làn, đổi trời: giờ chung, sáng, hoàng hôn, tối, giờ thật, sau cơn mưa, mưa (khi đi dạo) |
| I | Hiện, ẩn số khung hình mỗi giây và độ nét đang vẽ |
| Q E, L, H | Xi nhan, đèn pha, còi |
| K, F, R, Space, P, G | Nổ máy, cửa, phanh hãm, phanh tay, gạt mưa, đổ dầu (khi chạy chuyến) |

## Giờ và thời tiết thật

Chọn "Giờ và thời tiết thật" ở mục Trời trong menu. Lựa chọn này dùng cho cả đi dạo và chạy chuyến, các lựa chọn còn lại chỉ dùng khi đi dạo.

- Giờ theo giờ Việt Nam. Mặt trời mọc, lặn và đứng đúng chỗ theo ngày, giờ và nơi xe đang chạy.
- Thời tiết lấy theo chỗ xe đang chạy trong game, không phải chỗ người chơi đang ngồi. Cần Thơ mưa mà Vĩnh Long nắng thì chạy sang Vĩnh Long mưa sẽ tạnh dần.
- Cách sân bay tới 15 km thì theo bản tin quan trắc METAR của sân bay đó, 10 phút hỏi lại một lần. Từ 25 km trở ra thì theo dự báo Open-Meteo đã lọc lại, 15 phút hoặc 10 km hỏi lại một lần. Ở giữa thì trộn dần hai nguồn.
- Một nguồn hỏng thì dùng nguồn kia nếu được. Cả hai đều không được thì dùng mưa nắng ngẫu nhiên của game. Game chỉ gửi tọa độ của xe trong game.
- Mưa rào rất cục bộ, nên vẫn có lúc trong game khác với đúng con đường ngoài đời, nhất là ở xa sân bay.
- Muốn xem thử giờ khác, mở bảng điều khiển của trình duyệt (F12) và gõ `REAL.fake = { ms: Date.parse('2026-12-31T17:15+07:00'), code: 0 }`. Số `code` là mã thời tiết, xem bảng `CODES` trong `realtime.js`. Gõ `REAL.fake = null` để về giờ thật.

## Hình ảnh

Mặt đường có đá dăm, vết nứt, ổ gà. Trời mưa thì đường ướt dần trong 40 giây, vũng nước đầy dần trong 2 phút và soi bóng nhà cửa. Tạnh mưa thì đường khô sau 15 phút, vũng cạn sau 40 phút. Những thứ này chỉ để nhìn, không làm xe khó lái hơn.

Mục **Hình ảnh** trong menu có ba mức:

- **Tự động**: đủ hiệu ứng. Máy không kịp 60 khung hình mỗi giây thì cảnh 3D được vẽ nhỏ lại rồi phóng lên, nhẹ bớt thì nét lại. Chữ và bảng số luôn nét.
- **Đẹp nhất**: đủ hiệu ứng, luôn vẽ nét nhất.
- **Nhẹ**: bỏ soi gương, bóng kẽ, tia nắng, nhòe chuyển động, màu phim.

Bấm `I` để xem máy đang chạy bao nhiêu khung hình mỗi giây và cảnh đang vẽ nét mấy phần trăm. Điện thoại và máy tính bảng luôn dùng hình đơn giản nên không có mục này.

Muốn biết hiệu ứng nào gây lỗi hay làm chậm, thêm `?tat=ao,vol` vào cuối địa chỉ trang rồi mở lại: lần đó game chạy không có bóng kẽ và tia nắng. Tên các hiệu ứng nằm ở `on` trong `dohoa.js`. Đang chạy mà muốn đổi thì mở bảng điều khiển của trình duyệt (F12), gõ `DH.on.ao = 0`. Gõ `DH.fake = { wet: 1, pud: 0.44 }` để ép đường ướt, `DH.fake = null` để về bình thường.

## Tệp nào làm gì

`index.html` nạp các tệp theo đúng thứ tự dưới đây. Các tệp dùng chung biến toàn cục nên **không đổi thứ tự** này.

| Tệp | Nội dung |
|---|---|
| `core.js` | Tuyến xe khách, vật lý xe khách, hộp số, giao thông, lịch chuyến |
| `realtime.js` | Giờ, vị trí mặt trời, thời tiết của mọi lựa chọn trời, gồm cả giờ thật và thời tiết thật |
| `map.js` | Tuyến Thốt Nốt theo tọa độ thật |
| `dohoa.js` | Hình ảnh: mặt đường, ướt khô, soi gương, bóng, tia nắng, mưa, nước văng, nhòe chuyển động, màu phim |
| `world.js` | Địa hình, mặt đường, nhà, cây, biển báo, trời |
| `town.js` | Cảnh Thốt Nốt và bộ dựng nhà phố dùng chung |
| `trungan.js` | Đường tỉnh 921 và chợ Trung An, dựng theo từng căn |
| `vehicles.js`, `sleeper.js` | Xe khách, khoang lái, xe giường nằm, xe cộ trên đường |
| `net.js` | Đường trong nội ô Thốt Nốt |
| `cantho.js` | **Dữ liệu** Thốt Nốt – Cần Thơ |
| `ctho.js` | Cầu, lộ ngang, công trình, biển báo trên quốc lộ 91 |
| `saigon.js` | **Dữ liệu** Cần Thơ – TP.HCM |
| `mien.js` | Cao tốc, nút giao, cầu dây văng, hầm, công trình ở TP.HCM |
| `sedan.js`, `moto.js` | Mô hình sedan và xe côn tay 150 |
| `rides.js` | Thông số lái của ba loại xe đi dạo |
| `roam.js` | Ghép mọi đường thành một bản đồ, dẫn đường, dựng cảnh theo xe |
| `audio.js` | Tiếng máy, còi, gió, mưa, âm thanh 3D. Tất cả tạo bằng mã, không có tệp âm thanh |
| `cruise.js` | Chế độ đi dạo: lái, máy quay, xe cộ, bản đồ |
| `game.js` | Menu, chạy chuyến, bàn phím, vòng khung hình |
| `style.css` | Giao diện |

## Muốn sửa thì sửa ở đâu

| Việc | Chỗ sửa |
|---|---|
| Tăng tốc, phanh, tỉ số truyền, độ bám của xe đi dạo | `RIDES` trong `rides.js` |
| Màu xe | `PAINTS` trong `vehicles.js`, `sedan.js`, `moto.js` |
| Màu nắng, màu trời, độ sáng | `SUNKEYS` trong `world.js`, mỗi độ cao mặt trời một dòng |
| Các lựa chọn ở mục Trời | `SKIES` trong `realtime.js`, thêm lựa chọn mới thì để cuối danh sách |
| Tắt, bật từng hiệu ứng hình ảnh | `on` trong `dohoa.js`. Nặng nhất là `refl`, rồi tới `ao` và `vol` (tắt cả hai mới nhẹ) |
| Ảnh soi gương thấy xa tới đâu, bỏ vật nhỏ cỡ nào | `FINE` trong `dohoa.js` |
| Ổ gà, độ nhám, chỗ đọng nước của từng loại đường | `ROAD` trong `dohoa.js` |
| Đường ướt và khô nhanh hay chậm | `soak` trong `dohoa.js` |
| Màu phim theo độ cao mặt trời | `LOOK` trong `dohoa.js` |
| Sân bay dùng để lấy thời tiết thật | `PORTS` trong `realtime.js` |
| Mức mưa, mây, sương mù của thời tiết thật | `readMetar` (sân bay) và `sift` (Open-Meteo) trong `realtime.js` |
| Khoảng cách chuyển giữa hai nguồn thời tiết | `pick` trong `realtime.js` |
| Mức mưa, sương mù khi xem thử bằng `REAL.fake` | `CODES` trong `realtime.js` |
| Lượng xe trên đường | `Cruise.FEW` trong `cruise.js` |
| Thêm chỗ xuất phát | `Cruise.SPOTS` trong `cruise.js` |
| Tốc độ cho phép, bề rộng đường Cần Thơ – TP.HCM | `lines` trong `saigon.js`, mỗi đường một dòng |
| Thêm công trình có tên Cần Thơ – TP.HCM | `places` trong `saigon.js`, mỗi công trình một dòng |
| Tên vùng hiện dưới tên đường Cần Thơ – TP.HCM | `areas` trong `saigon.js` |
| Tiền ban đầu | `money` và `gift50` trong `game.js` |

Một dòng trong `places` gồm: loại công trình, vị trí `x, z`, điểm trên đường mà công trình quay mặt ra `x, z`, bề ngang, chiều sâu, chữ trên bảng hiệu, tên trên bản đồ.

Tọa độ tính bằng mét: `x` tăng về phía tây, `z` tăng về phía bắc, `y` hướng lên. Mặt đất ở `y = 3`.

Thêm đường mới vào `lines` thì để **cuối danh sách**, vì `mien.js` và `cruise.js` gọi các đường theo số thứ tự.

## Khác gì so với bản trên claude.ai

- Chạy ngoài claude.ai thì không có phần chơi chung với người khác, màn hình ghi "Đang chạy một mình". Phần này dùng `window.claude.use('room')` trong `game.js`. Muốn chơi chung trên trang riêng thì cần tự làm máy chủ.
- Tiến độ lưu trong trình duyệt theo từng địa chỉ web (`localStorage`, khóa `canhco.v1`), nên qua địa chỉ mới là bắt đầu lại từ đầu.

## Nguồn và quyền sử dụng

- Game phát triển tiếp từ "Xe Khách Cánh Cò" của tác giả khác trên claude.ai.
- Đường, sông và mật độ nhà được đo từ ảnh chụp bản đồ Google Maps và Street View. Ảnh gốc không nằm trong thư mục này.
- [three.js](https://threejs.org) r158, giấy phép MIT.
- Bản tin METAR của sân bay lấy qua [VATSIM](https://vatsim.dev/api/metar-api), một cộng đồng mô phỏng bay. Chưa tìm thấy điều khoản riêng cho bên ngoài dùng, nên hỏi họ trước khi mở game cho nhiều người.
- Dự báo thời tiết từ [Open-Meteo](https://open-meteo.com), giấy phép CC BY 4.0 nên phải ghi nguồn. Gói miễn phí chỉ cho mục đích phi thương mại.

Vì hai điểm đầu, nên để repository ở chế độ **Private**. Trước khi mở công khai hoặc kiếm tiền từ game, cần hỏi lại tác giả gốc và xem điều khoản của Google Maps.
