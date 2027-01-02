# Kế hoạch: làm cả bản đồ giống thực tế

Lập ngày 01/01/2027. Đang làm trên nhánh `ban-do-that`.

## 1. Mục tiêu

Nhà cửa, đường, cầu, sông rạch và cảnh quan trong game giống ngoài đời ở mức "khá giống": đúng chỗ, đúng cỡ, đúng độ dày thưa, đúng kiểu nhà của vùng đó. **Không** nhằm đúng từng mặt tiền, màu sơn hay bảng hiệu, vì dữ liệu bản đồ không có những thứ này.

Người dùng không phải chụp ảnh hay quay video. Việc của người dùng chỉ là chạy thử và nói chỗ nào sai.

### Phạm vi

- **Làm:** toàn bộ bản đồ đi dạo: Trung An, Thốt Nốt, Cần Thơ, Vĩnh Long, quốc lộ 1, cao tốc, TP.HCM.
- **Không đụng tới:** đoạn từ cầu Trà Ếch đến trường THPT Trung An (mục 2).
- **Không làm:** các tuyến chạy chuyến không dựng theo tọa độ thật (Đà Lạt, Hà Giang, Sa Pa, Đà Nẵng...).

## 2. Vùng khóa: cầu Trà Ếch đến THPT Trung An

Người dùng đã chụp rất kỹ đoạn này và đã ưng. Không được thêm, xóa, dời hay đổi màu bất cứ thứ gì trong đó.

- Theo thước trong `trungan.js` (`A9` = 4499,6): từ **4360** đến **4730**. Cầu Trà Ếch ở 4377 (10.20581, 105.50609), cổng trường ở 4694 (10.20692, 105.50875).
- Chiều sâu: 80 m mỗi bên tính từ tim đường.
- Đổi sang `s` của tuyến: `RT.K.A9 + v - 4499.6`.
- Mọi mảnh cảnh 100 m của đường 921 (`TN.segment(k)`) chạm vùng này phải chạy nguyên code cũ. Trong một mảnh, nhà, cây và đồ đạc dùng chung chuỗi số ngẫu nhiên, nên chỉ cần bỏ bớt một căn ở ngoài vùng khóa là cây trong vùng khóa cũng đổi theo.
- Nhà thật có bất kỳ góc nào nằm trong vùng khóa thì bỏ.

Khu chợ Trung An (4150 đến 4342) cũng dựng từng căn trong `LOTS` nhưng theo ít ảnh hơn, nên **không khóa**. Mặc định vẫn giữ, chỉ thay nếu người dùng xem ảnh so sánh và chọn bản mới.

## 3. Những gì đã đo

### 3.1. Dữ liệu nhà: đủ dùng cho cả bản đồ

Nguồn là [Overture Maps](https://overturemaps.org), bản 2026-12-16.0. Nguồn này gộp sẵn nhà từ OpenStreetMap, Google Open Buildings và Microsoft. Số nhà trong bán kính 700 m:

| Nơi | Chỉ OpenStreetMap | Overture |
|---|---|---|
| Trung An | 196 | 1.313 |
| Thốt Nốt | 6 | 2.793 |
| Vĩnh Long | 37 | 2.829 |
| Mỹ Thuận | 4 | 2.545 |
| Trung Lương | 0 | 1.068 |
| Bình Chánh | 19 | 2.173 |
| Quận 1 | 617 | 1.902 |

Quanh các đường trong game có 71.848 căn cách tim đường dưới 40 m, 142.419 căn dưới 80 m và 252.285 căn dưới 150 m.

### 3.2. Ba vấn đề phải xử lý

1. **Đường trong game lệch đường thật.** Đo ở vài đoạn mẫu, khoảng cách từ tim đường trong game tới đường gần nhất trên OpenStreetMap:

   | Đường | Trung vị | 90% dưới | Lớn nhất |
   |---|---|---|---|
   | Quốc lộ 91 | 4 m | 8 m | 10 m |
   | Cao tốc | 4 m | 9 m | 9 m |
   | Đường tỉnh 921 | 7 m | 46 m | 69 m |
   | Quốc lộ 1 | **18 m** | 37 m | 76 m |

   Một phần độ lệch là do OpenStreetMap vẽ riêng từng chiều của đường đôi. Nhưng nếu đặt nhà đúng tọa độ thật thì ở quốc lộ 1 nhiều nhà vẫn nằm giữa mặt đường. Cách xử lý ở mục 4.3.
2. **Gần như không có chiều cao nhà.** Trong 252.285 căn chỉ có 82 căn ghi chiều cao và 638 căn ghi số tầng. Cách xử lý ở mục 4.5.
3. **Nhà liền kề bị gộp thành một khối.** Diện tích trung vị là 110 đến 150 m², lớn hơn một căn nhà ống. Cách xử lý ở mục 4.4.

### 3.3. Sông rạch

Đếm thử số kênh rạch trên OpenStreetMap cắt qua quốc lộ 1 và cao tốc: khu Cái Bè – Cai Lậy có 11, game mới có 7; khu Vĩnh Long có 3, game có 2. Vậy còn thiếu một số rạch và cầu.

### 3.4. Nguồn không dùng

Không dùng Google Maps và Street View: [chính sách của Google](https://developers.google.com/maps/documentation/tile/policies) cấm đồ lại, trích xuất và dựng mô hình từ nội dung của họ. Google Open Buildings là bộ dữ liệu khác, có giấy phép mở nên dùng được.

## 4. Thiết kế

### 4.1. Hai phần tách biệt

- **Công cụ** trong `tools/ban-do/`: chạy trên máy người làm, tải dữ liệu, xử lý, ghi ra `data/nha/`. Game không gọi mạng để lấy bản đồ.
- **Phần game** trong tệp mới `nhathat.js`, nạp ngay trước `roam.js`: đọc `data/nha/` và dựng nhà.

Không sửa tay các tệp trong `data/nha/`. Muốn chỉnh một chỗ thì ghi vào `tools/ban-do/sua-tay.json` (xóa căn nào, thêm căn nào, số tầng) để lần sau chạy lại công cụ không bị mất.

### 4.2. Tải dữ liệu

- Khung: vĩ độ 9,99 đến 10,88, kinh độ 105,47 đến 106,80.
- Danh mục tệp: `https://stac.overturemaps.org/2026-12-16.0/buildings/building/collection.json`, 512 tệp, chỉ 4 tệp chạm khung này. Đọc danh mục cần thử lại khi hết giờ chờ. Overture có thể gỡ bản cũ, khi đó lấy bản mới nhất.
- Đọc bằng DuckDB (Python) qua `httpfs`, lọc theo cột `bbox`. Đã thử: 4 luồng song song, mỗi tệp khoảng 1 phút, tổng 5,1 triệu căn. Cài tiện ích của DuckDB **một lần trước** khi chạy song song, và đặt `extension_directory` vào thư mục đệm. Nhiều tiến trình cùng cài sẽ báo "Access is denied".
- Đường, cầu, sông rạch: Overpass API (OpenStreetMap), chia theo từng đoạn, lưu đệm, không gọi dồn.
- Dữ liệu thô để trong `tools/ban-do/.cache/`, thêm vào `.gitignore`. Chỉ commit kết quả đã xử lý.

### 4.3. Khớp nhà với đường trong game

Giữ nguyên tim đường trong game, dời nhà theo đường. Lý do: `mien.js`, `ctho.js` và `cruise.js` gắn nút giao, biển báo, điểm xuất phát theo số thứ tự và lý trình của đường; đổi tim đường dễ làm hỏng hàng loạt. Người lái không nhận ra cả dãy phố lệch 18 m, nhưng nhận ra ngay một căn nhà nằm giữa đường.

1. Với mỗi đường trong game, cứ 20 m tìm đường thật tương ứng: cùng hướng (lệch dưới 25 độ), cách dưới 90 m, ưu tiên trùng tên hoặc số hiệu. Đường đôi thì lấy đường giữa hai chiều.
2. Ghi độ lệch ngang tại từng điểm, bỏ giá trị nhảy vọt, làm mượt trên 200 m.
3. Mỗi căn nhà dời theo độ lệch của đường gần nó nhất. Gần hai đường thì lấy trung bình theo nghịch đảo khoảng cách, để nhà ở ngã tư không bị xé ra.
4. Xa đường trên 150 m thì giảm dần độ dời về 0.
5. Sau khi dời, căn nào còn lấn mặt đường, vỉa hè, nước hoặc công trình có tên: đẩy lùi tối đa 6 m. Vẫn vướng thì bỏ và ghi vào báo cáo.

Công cụ in báo cáo mỗi đoạn: số nhà vào, số nhà giữ, số bỏ theo từng lý do, và những chỗ đường lệch trên 40 m để xem riêng.

### 4.4. Hình dáng nhà

- Lấy hình chữ nhật nhỏ nhất bao quanh nền nhà, có góc xoay thật. Bỏ nền dưới 20 m².
- Nhà trong vòng 25 m tính từ mép đường thì quay mặt tiền ra đường đó. Nhà ở trong giữ hướng thật.
- Ở khu phố, khối có mặt tiền trên 9 m và sâu dưới 30 m được chia thành các căn ống rộng 4 đến 5,5 m, cao thấp và màu khác nhau. Ở quê thì không chia.
- Nền trên 600 m² thành nhà xưởng, kho hoặc tòa nhà lớn, tùy khu.

### 4.5. Số tầng và kiểu nhà

Lấy theo thứ tự, có cái nào dùng cái đó:

1. `sua-tay.json`.
2. Số tầng hoặc chiều cao trong dữ liệu.
3. Bộ [Open Buildings 2.5D Temporal](https://sites.research.google/gr/open-buildings/temporal) (giấy phép CC BY 4.0, có Việt Nam, sai số chiều cao trung bình 1,5 m, số liệu tới năm 2023). Tệp nằm ở kho công khai `gs://open-buildings-temporal-data/v1/geotiffs/`. Mới kiểm tra là kho mở được, **chưa kiểm tra** dung lượng và số liệu khu này.
4. Quy tắc theo khu: trung tâm TP.HCM, nội ô thành phố, thị trấn, ven quốc lộ, làng quê. Dùng lại tỉ lệ số tầng đang có trong `house` (`town.js`) và `fill` (`roam.js`).

Kiểu nhà dùng lại bộ dựng có sẵn: `TN.kit.house` cho nhà mặt tiền, `shell`, `gable`, `wall` cho nhà phía trong, `hut` và `quan` của `trungan.js` cho nhà quê và quán ven đường. Mỗi căn lấy số ngẫu nhiên từ tọa độ của chính nó, để lần nào vào game cũng giống nhau và sửa một căn không làm đổi căn khác.

### 4.6. Tệp dữ liệu

- Chia ô 1 km, mỗi ô một tệp `data/nha/<i>_<j>.js`, nạp bằng thẻ `script` khi xe cách dưới 1,5 km. Một tệp mục lục ghi những ô đã có dữ liệu.
- Mỗi căn gồm `x`, `z` (dm, tính từ góc ô), rộng, sâu, góc, số tầng, loại, nén thành chuỗi chữ. Ước tính 12 đến 16 byte một căn, khoảng 3 đến 4 MB cho toàn bản đồ.
- Giữ nhà trong 150 m quanh đường. Xa hơn vẫn dùng cách rải cũ (`fills`).
- Thêm `data` vào `.prettierignore`.

### 4.7. Thay nhà tự sinh

- Ô có dữ liệu thì tắt nhà ngẫu nhiên: dãy mặt tiền trong `town.js` và `trungan.js`, `lotLine` và `fill` trong `roam.js`. Ô có dữ liệu mà chỗ nào trống là ngoài đời trống thật, không tự lấp.
- Ô chưa có dữ liệu, tệp tải lỗi, hoặc mảnh chạm vùng khóa: chạy nguyên code cũ.
- Giữ mọi công trình có tên (`RT.places`, `special`, `places` trong `saigon.js`, `LM2`, cảnh riêng trong `mien.js`).
- Có công tắc theo ô để so sánh và quay lại: `NT.off = true` tắt tất cả, `NT.skip` là danh sách ô không dùng dữ liệu thật.

### 4.8. Sông rạch, cầu, cảnh quan

- Rạch còn thiếu: thêm vào `creeks` theo mẫu `[tên, x, z, nửa rộng, ...]`. Đường mới gặp nước thì `heights()` tự bắc cầu. Riêng đường 921 và quốc lộ 91 khai báo cầu trong `RT.bridges`.
- Rạch cũng phải dời theo đường như mục 4.3, để cầu nằm đúng chỗ so với nhà hai bên.
- Ruộng, vườn, ao, khu công nghiệp: đối chiếu `land` với lớp đất của OpenStreetMap. Chỉ sửa chỗ OpenStreetMap có dữ liệu rõ ràng, còn lại giữ bản cũ vì đã đọc từ ảnh vệ tinh.
- Số làn và bề rộng đường: so với thẻ `lanes`, `width` của OpenStreetMap. Sai từ 1 làn trở lên mới sửa.

## 5. Các bước

Mỗi bước xong thì chạy `npm run check`, mở game xem không có lỗi trong bảng điều khiển, rồi commit và push một lần. **Từ bước 2 trở đi, bước nào cũng phải chạy kiểm tra vùng khóa trước khi commit.**

### Bước 1: kiểm tra vùng khóa (xong)

- Tạo `tools/ban-do/khoa.js`, chạy trong trình duyệt. Công cụ dựng mọi mảnh cảnh chạm vùng khóa, lấy các đỉnh nằm trong vùng (vị trí, màu, tọa độ ảnh, vật liệu), sắp xếp rồi tính ra một mã.
- Lưu mã gốc vào `tools/ban-do/khoa.json`, cùng số đỉnh theo từng vật liệu để biết lệch ở đâu.
- Kiểm tra: tải lại game hai lần phải ra cùng một mã. Cố ý đổi màu một căn trong vùng thì mã phải khác; đổi một căn ở chợ thì mã không đổi.
- Chụp sẵn ảnh trong game ở 5 chỗ đứng cố định trong vùng khóa để so sau này.

### Bước 2: công cụ tải và xử lý, làm thử đường 921 (xong)

Kết quả: 5.292 nhà trong 150 m quanh 10,6 km đường, ghi được 5.363 khối (nền hình chữ L, chữ U cắt thành nhiều khối), 64 KB. Nhà mặt tiền mất vì vướng đường, nước, nhà khác: 105 trên 2.119 căn (4,96%). Không căn nào trên mặt đường, dưới nước hay trong vùng khóa. Khác với thiết kế ban đầu:

- Dời theo độ lệch ngang làm hỏng khúc cua, nên đổi sang giữ nguyên "đi được bao xa, bên nào, cách tim đường bao nhiêu" so với đường thật rồi đặt lại theo đường trong game.
- Tim đường trên OpenStreetMap và nền nhà vẽ từ hai ảnh vệ tinh, lệch nhau tới 5 m. Công cụ tự nhích tim đường cho đè lên ít nhà nhất.
- Phải sửa rạch và cầu (phần đầu của bước 5) trước, vì rạch trong game đè lên 323 căn nhà thật, còn rạch trên OpenStreetMap chỉ đè 1 căn. Số liệu nằm trong `data/rach921.js`, do `tools/ban-do/rach.py` ghi ra.

- Viết `tools/ban-do/` theo mục 4.2 đến 4.4. Xuất dữ liệu cho tuyến Trung An, khoảng 10 km, trừ vùng khóa.
- Xuất thêm một ảnh nhìn từ trên xuống cho từng km: đường trong game, đường thật, nhà trước và sau khi dời.
- Đạt khi: không căn nào nằm trên mặt đường, dưới nước hoặc trong vùng khóa; số nhà mặt tiền bị bỏ dưới 5%. Nếu cao hơn thì xem báo cáo và sửa phần khớp đường trước, không nới điều kiện.

### Bước 3: dựng nhà thật trong game, đường 921 (xong)

Kết quả:

- Nhà thật hiện ở cả chế độ đi dạo và chạy chuyến. Tệp dữ liệu tải lỗi thì ô đó dùng nhà tự sinh như cũ.
- Khu chợ Trung An (mét 4.110 đến 4.360 theo thước) vẫn giữ bản cũ. `NT.choMoi = true` dựng nhà thật ở đó.
- So với các căn đã đo bằng ảnh (`python tools/ban-do/doi-chieu.py`): mép nhà lệch trung vị 1,7 m phía đồng và 1,4 m phía rạch, 80% dưới 3,1 m. Bản đồ vệ tinh bỏ trống 13% chiều dài có nhà phía đồng và 31% phía rạch, thường là nhà sàn, mái che thấp sát mé nước. Nhiều căn liền vách bị gộp thành một khối.
- Thời gian vẽ một khung hình so với tắt nhà thật, đo xen kẽ trong cùng một trang: chợ Trung An 0%, nhìn ngược lại -4%, Vạn Lịch -5%, Bắc Đuông -6%. Tổng thời gian dựng cảnh dọc 2,8 km giảm từ 1.639 xuống 1.172 ms.
- Ở quê, nền trên 320 m² sát đường được dựng thành kho, xưởng; trên 190 m² thì là nhà trệt nhiều gian.

Việc đã định:

- Viết `nhathat.js`, nối vào các chỗ ở mục 4.7.
- Đối chiếu: so nhà thật trong vùng khóa (chỉ để đo, không dựng) với các căn đã đo bằng ảnh trong `LOTS`. Ghi lại độ lệch vị trí và bề ngang. Đây là thước đo độ chính xác tốt nhất đang có.
- Đo thời gian vẽ một khung hình ở chợ Trung An, Vạn Lịch và Bắc Đuông, trước và sau. Không được chậm hơn quá 10%.

### Bước 4: số tầng và kiểu nhà (xong)

Kết quả: **không dùng** bộ Open Buildings 2.5D Temporal cho vùng quê và thị trấn nhỏ.

- Kho chia theo ô rất lớn, khoảng 60 GB cho vùng bản đồ riêng năm 2023, nhưng đọc được từng khối 256 m qua mạng.
- Thử trên 105 căn đã đo bằng ảnh ở Trung An: máy đoán gần như căn nào cũng cao 5 đến 7 m. 60 căn cao dưới 4 m được đoán 6 m, 20 căn cao trên 8 m được đoán 6,5 m. Tương quan với chiều cao thật là -0,45, tức là không phân biệt được nhà trệt với nhà lầu.
- Thay vào đó, phố chợ xã lấy tỉ lệ số tầng đếm từ chính các căn đã đo: 62% một tầng, 19% hai tầng, 19% ba tầng. Ven đường quê giữ tỉ lệ cũ.
- Ở nội thành TP.HCM nhà cao thấp chênh nhau nhiều, bộ này có thể có ích. Thử lại một khu nhỏ khi làm tới nhóm TP.HCM.

Việc đã định:

- Tải thử bộ chiều cao cho riêng đường 921. So với `H` của các căn trong `LOTS`.
- Nếu đoán đúng số tầng tốt hơn quy tắc theo khu thì dùng cho cả bản đồ. Nếu không, hoặc tệp quá nặng, thì bỏ và ghi lý do vào đây.

### Bước 5: rạch, cầu và cảnh quan đường 921 (xong)

Kết quả:

- Rạch, cầu, lộ nhỏ đã sửa ở bước 2.
- Năm khúc "đồng trống" ước lượng trong `trungan.js` đều sai: suốt 10 km không có chỗ nào trống cả hai bên. Khúc trống một bên giờ đo từ nhà thật (`NHA_TRONG` trong `data/nha/muc-luc.js`), hầu hết ở phía rạch, dài nhất là mét 980 đến 2.068.
- Khoảng trống giữa các căn có vườn tạp, bụi cây. Xưởng có sân xi măng. Ao nằm lẫn trong xóm nhà thì lấp.
- OpenStreetMap không ghi số làn, bề rộng của đường 921 và chỉ có lớp đất cho khu công nghiệp, nên không có gì để đối chiếu thêm.

Việc đã định:

- Làm mục 4.8 cho đường 921. Các cầu đang ghi "ước" trong `trungan.js` thì đối chiếu lại vị trí.

### DỪNG: người dùng xem đường 921

Đưa cho người dùng ảnh trước và sau ở khoảng 10 chỗ, trong đó có khu chợ Trung An để chọn giữ bản cũ hay lấy bản mới. Chỉ làm tiếp khi người dùng đồng ý. Góp ý thì sửa vào công cụ hoặc quy tắc chung, để các đoạn sau cũng được hưởng.

### Bước 6 trở đi: làm từng đoạn

Mỗi đoạn là một lần commit và push:

1. Chạy công cụ cho đoạn đó, đọc báo cáo, xem riêng những chỗ đường lệch trên 40 m.
2. Bổ sung rạch, cầu và sửa cảnh quan của đoạn.
3. Lái thử hết đoạn theo cả hai chiều. Xem nhà, cầu, nút giao, xe cộ và đường dẫn.
4. Chạy kiểm tra vùng khóa và đo tốc độ.
5. Đánh dấu vào bảng dưới đây.

| Nhóm | Đoạn | Xong |
|---|---|---|
| A. Thốt Nốt | Nội ô Thốt Nốt và các đường trong `net.js` | |
| B. Quốc lộ 91 | Thốt Nốt – Ô Môn, khoảng 20 km, chia 2 đoạn | |
| | Ô Môn – Bình Thủy – Cần Thơ, khoảng 16 km, chia 2 đoạn | |
| C. Cần Thơ | Ninh Kiều | |
| | Bình Thủy, Cái Răng, cầu Cần Thơ | |
| D. Quốc lộ 1 | Bình Minh – Vĩnh Long, mỗi đoạn 10 km | |
| | Mỹ Thuận – Cái Bè – Cai Lậy, mỗi đoạn 10 km | |
| | Cai Lậy – Trung Lương – Bến Lức, mỗi đoạn 10 km | |
| | Bến Lức – Bình Chánh, mỗi đoạn 10 km | |
| E. Cao tốc | Cần Thơ – Mỹ Thuận – Trung Lương – TP.HCM, mỗi đoạn 40 km vì ít nhà | |
| F. TP.HCM | Bình Chánh, Bình Tân | |
| | Quận 5, 6, 8 và Võ Văn Kiệt | |
| | Quận 1, 3 | |
| | Nguyễn Văn Linh và phía nam | |
| | Bình Thạnh, Thủ Đức, quốc lộ 13 | |

Xong mỗi nhóm thì cho người dùng xem ảnh trước và sau rồi mới sang nhóm kế. Người dùng muốn đổi thứ tự thì đổi, các nhóm không phụ thuộc nhau.

### Bước cuối: ghi README và xóa kế hoạch

- `README.md`: thêm `nhathat.js`, `data/nha/` và `tools/ban-do/`; cách chạy lại công cụ; cách sửa tay một căn; cách tắt từng ô.
- Ghi nguồn trong README và trong menu game: "© OpenStreetMap contributors, Overture Maps, Microsoft, Google Open Buildings". Dữ liệu nhà và đường lấy từ đây theo giấy phép ODbL, nên `data/nha/` phải để cùng giấy phép đó nếu phát hành.
- Xóa đúng tệp `docs/ke-hoach-ban-do-that.md`. Giữ các ảnh trong `docs`.

## 6. Giới hạn cần biết

- Màu nhà, bảng hiệu, kiểu cửa vẫn do game tự chọn. Chỗ nào muốn giống từng căn như đoạn khóa thì làm riêng, mỗi lần 300 đến 500 m, sau khi xong phần này.
- Phần lớn nhà do máy nhận ra từ ảnh vệ tinh. Có thể sót nhà bị cây che, nhận nhầm mái che hoặc container, và thiếu nhà mới xây.
- Nhà được dời theo đường trong game, nên vị trí tuyệt đối có thể lệch vài chục mét ở quốc lộ 1. Vị trí so với đường và so với nhau vẫn đúng.
- Số tầng có thể sai nếu bộ chiều cao không dùng được.
