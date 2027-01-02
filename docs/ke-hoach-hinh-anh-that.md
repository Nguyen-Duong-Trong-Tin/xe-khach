# Kế hoạch: hình ảnh giống thật

Lập ngày 02/01/2027. Chưa bước nào được làm.

## 1. Mục tiêu

Người dùng xem một clip làm game lái xe với 12 từ khóa về hình ảnh, và muốn game của mình **nhìn** giống thật như vậy: mặt đường, nước đọng, nắng, bóng râm, lá cây, màu phim. Kế hoạch này không nói chuyện nhà cửa có đúng vị trí ngoài đời hay không.

Người dùng đã chọn:

- Làm hiệu ứng trước. Mô hình nhà, cây, người, xe chi tiết hơn là đợt sau, không làm ở đây.
- Ưu tiên đẹp. Game được chơi trên MacBook Air M1 hoặc Mac mini M4, không chơi trên máy Windows đang lập trình. Push lên `main` là Vercel tự đưa bản mới lên mạng.
- Đoạn cầu Trà Ếch – THPT Trung An: giữ nguyên nhà, vị trí, bảng hiệu. Chỉ ánh sáng và bề mặt được đổi.
- Ổ gà, vũng nước chỉ để nhìn, không ảnh hưởng lái xe. Mưa thì đường ướt dần rồi đọng vũng, tạnh thì khô dần.

Không đổi chiều dài đường và luật chơi. Trên điện thoại, máy tính bảng thì 12 hiệu ứng tự tắt.

## 2. Đã làm thử xong, chỉ còn đưa vào

Toàn bộ hiệu ứng đã được viết và chạy thử trên một bản sao của game (từ commit `557258f`), rồi tách thành bản vá. Việc của mỗi bước là áp bản vá hoặc bật cờ, chạy phép kiểm, xem hình, commit. **Đừng viết lại từ đầu.** Cả 9 bước đã được tổng dượt trên một bản sao mới, đúng các lệnh ghi ở mục 7.

Hình trước và sau: `hinh-anh-that/truoc-sau.jpg`.

| Tệp trong `docs/hinh-anh-that/` | Là gì |
|---|---|
| `1-song.patch`, `2-troi.patch`, `3-khung-ve.patch`, `4-mat-duong.patch`, `9-readme.patch` | Bản vá của các bước 1, 2, 3, 4, 9. Bước 5 đến 8 chỉ bật cờ, không có bản vá |
| `.gitattributes` | Giữ xuống dòng kiểu LF cho bản vá. Đừng xóa, thiếu nó thì bản vá không áp được trên Windows |
| `thu.js`, `kiem.html` | Công cụ thử (mục 6) |
| `truoc-sau.jpg` | Năm cảnh, trước và sau khi làm hết |
| `cac-buoc.jpg` | Cùng một cảnh ướt sau từng bước 3 đến 8, để so khi làm |
| `song.jpg` | Sông dưới cầu Cần Thơ trước và sau bước 1, sau bước 7 |

## 3. Mười hai từ khóa nằm ở đâu

"Cờ" là tên trong bảng `on` của `dohoa.js`: 1 là bật, 0 là tắt.

| Từ khóa trong clip | Trong game thấy gì | Cờ | Bước |
|---|---|---|---|
| 1. Procedural noise | Mặt đường có đá dăm, vết loang, chỗ đậm chỗ nhạt, không còn mảng xám phẳng | `road` | 4 |
| 2. Normal maps | Ổ gà, mặt nhựa gồ ghề bắt nắng; tường nổi gờ | `road`, `wall` | 4, 7 |
| 3. Roughness map | Chỗ ướt bóng, chỗ khô không | `road` | 4 |
| 4. Ambient occlusion | Tối dần ở kẽ dưới mái hiên, chân tường, gầm xe | `ao` | 6 |
| 5. HDRI sky | Bầu trời hắt màu lên vỏ xe, mặt đường, mặt nước. Dùng trời game tự tính thay cho ảnh HDRI, vì giờ và thời tiết trong game thay đổi | `sky` | 4 |
| 6. Soft shadows | Bóng gần vật thì sắc, càng xa càng nhòe | `soft` | 6 |
| 7. Planar reflection | Vũng nước soi nhà cửa, xe, đèn như gương | `refl` | 5 |
| 8. Subsurface scattering | Lá cây sáng lên khi nắng chiếu từ phía sau | `leaf` | 7 |
| 9. Particles | Nước văng theo bánh xe | `spray` | 8 |
| 10. Volumetric light | Vệt nắng trong không khí | `vol` | 6 |
| 11. Color grade | Màu phim, đổi theo độ cao mặt trời | `grade` | 4 |
| 12. Motion blur | Chạy nhanh thì hai bên đường nhòe đi | `blur` | 8 |
| (thêm) | Sông có sóng, soi trời, màu phù sa | `river` | 7 |

Ngoài clip còn có vài thứ mới mà người dùng chưa yêu cầu, nhớ báo để người dùng bỏ nếu không thích: hai lựa chọn trời "Sau cơn mưa" và "Trời mưa", mục "Hình ảnh" trong menu, phím I.

## 4. Cách vẽ một khung hình

Tệp mới `dohoa.js` tạo biến chung `DH`, nạp sau `map.js` và trước `world.js`. Hai chỗ trong game gọi `gl.render(scene, cam)` cho cảnh chính nay gọi `DH.ve({...})`. Thứ tự trong `ve`:

1. Đường ướt thì vẽ ảnh soi gương qua mặt phẳng đường dưới xe, cỡ nửa màn hình, bỏ vật quá nhỏ hoặc quá xa.
2. Vẽ cảnh vào ảnh trung gian kèm độ sâu, khử răng cưa 4 mẫu.
3. Từ độ sâu tính bóng kẽ và tia nắng ở nửa cỡ, làm mịn, ghép vào cảnh.
4. Nhòe chuyển động, màu phim, rồi ra màn hình. Bảng số và bản đồ là HTML nên luôn nét.

Mục "Hình ảnh" có ba mức. "Tự động" (mặc định): máy không kịp 60 hình mỗi giây thì vẽ cảnh nhỏ lại từng nấc 100, 88, 75, 63, 50% rồi phóng lên, nhẹ bớt thì nét lại. "Đẹp nhất": luôn 100%. "Nhẹ": bỏ `refl`, `ao`, `vol`, `blur`, `grade`.

Chỗ chỉnh, đều trong `dohoa.js`:

| Muốn đổi | Sửa |
|---|---|
| Vũng nhiều hay ít | `soak`: `0.44` cho trời đặt sẵn, `0.3 + rain * 0.25` cho thời tiết thật |
| Ướt, khô nhanh hay chậm | `soak`: ướt 40 giây, khô 15 phút, vũng đầy 2 phút, cạn 40 phút |
| Ổ gà, độ nhám, vết loang, chỗ đọng nước của từng loại đường | `ROAD` |
| Tường nổi gờ nhiều ít, gặp mưa sẫm lại bao nhiêu | `WALL` |
| Màu phim lúc trưa, chiều, tối | `LOOK` |

## 5. Tốc độ đã đo

Đo trên máy này (card MX230), đơn vị là mili giây cho một khung hình; muốn 60 hình mỗi giây thì phải dưới 16,7. Card đo ở cỡ hình 2304×1440 như MacBook Air, tại THPT Trung An và chợ Trung An. Bộ xử lý đo bằng cửa sổ nhỏ, tại chợ Trung An và trung tâm Thốt Nốt.

| | Bản cũ | Khô | Ướt | Mưa | Mức "Nhẹ" |
|---|---|---|---|---|---|
| Card đồ họa | 16–19 | 28–31 | 35–38 | 37–39 | 21–25 |
| Bộ xử lý | 13–15 | 13–14 | 15–21 | 17–21 | 13–15 |

Ước lượng cho card của MacBook Air M1, **chưa đo thật**: khô 10–11, ướt 12–13, mưa khoảng 13. Mac mini M4 nhanh khoảng gấp đôi M1, nhưng gắn màn hình lớn thì phải vẽ nhiều điểm ảnh hơn.

Lúc đường ướt, tắt `refl` đỡ 16–22% cho card và 15–30% cho bộ xử lý. Tắt cả `ao` và `vol` đỡ 11–15% cho card. `blur` và `grade` gần như không đáng kể. Giảm từng số trong bảng `FINE` chỉ đỡ 0–3%, đừng mất công.

## 6. Công cụ thử

`thu.js` tự mở máy chủ nhỏ và một Chrome ẩn, chụp hoặc đo xong tự đóng. Đầu tệp có ghi đủ cách dùng. Dùng Git Bash, đứng ở thư mục gốc của dự án:

```bash
# một lần: cài gói điều khiển Chrome ra ngoài dự án
mkdir -p "$TEMP/thu-hinh" && npm install --prefix "$TEMP/thu-hinh" puppeteer-core

# đầu mỗi lần gọi shell, vì biến môi trường không giữ lại
export NODE_PATH="$TEMP/thu-hinh/node_modules" T=docs/hinh-anh-that/thu.js
bat() { for k in "$@"; do sed -i "s|^    $k: 0, //|    $k: 1, //|" dohoa.js; done; git diff --stat; }   # bật cờ
```

- Ảnh nằm ở `%TEMP%\xe-khach-anh`, tên là `<tiền tố>-<cảnh>.jpg`. Phải mở ảnh ra xem, lệnh chạy xong chưa có nghĩa là hình đúng.
- Lệnh nào cũng phải kết thúc bằng "không có lỗi trong trang". Có lỗi thì lệnh in lỗi ra và trả mã khác 0.
- Mỗi lúc chỉ chạy một lệnh. Chạy song song thì máy này quá tải và số đo sai.
- Cổng 8000 đang chạy thì đó là máy chủ của người dùng, đừng tắt. Công cụ tự chọn cổng khác.
- `QUAY=1` quay đầu xe, cần có khi so với `cac-buoc.jpg`. Xe cộ trên đường mỗi lần một khác, đừng so phần đó. `GOC=0` là nhìn từ trong xe, `XE=moto` là đi xe máy, `V=50` là chạy 50 km/h.
- Số khung hình mà lệnh `menu` in ra không phải tốc độ thật. Muốn đo thì dùng `node $T do "Chợ Trung An" uot`.

## 7. Các bước

| Bước | Việc | Trạng thái |
|---|---|---|
| 1 | Sông không còn biến mất khi đi dạo | Xong |
| 2 | Mọi lựa chọn trời dùng mặt trời thật | Chưa làm |
| 3 | Khung vẽ mới, chưa bật hiệu ứng nào | Chưa làm |
| 4 | Mặt đường, bầu trời, màu phim | Chưa làm |
| 5 | Soi gương, rồi nhờ người dùng xem trên Mac | Chưa làm |
| 6 | Bóng kẽ, tia nắng, bóng mềm | Chưa làm |
| 7 | Lá cây, tường, sông | Chưa làm |
| 8 | Nước văng, nhòe chuyển động, rồi nhờ người dùng đo trên Mac | Chưa làm |
| 9 | Chỉnh theo số đo, README, dọn | Chưa làm |

Bước nào cũng làm theo trình tự này:

1. Kho sạch (ở bước 1 thì chỉ có kế hoạch này là tệp mới), đang ở `main` mới nhất. Đọc qua bản vá của bước.
2. `git apply --index <bản vá>`. Nếu `main` đã khác `557258f` mà lệnh báo lỗi thì thêm `--3way`. Vẫn lỗi thì sửa tay theo nội dung bản vá.
3. `npm run check`, rồi chạy các lệnh kiểm của bước và xem ảnh. Không đạt thì tìm nguyên nhân, đừng commit.
4. Đổi trạng thái trong bảng trên. Commit tên "Hình ảnh giống thật, bước N: …", push lên `main`. Không đưa ảnh thử hay `node_modules` vào kho.
5. Nói cho người dùng biết vừa đổi gì và nên nhìn chỗ nào.

### Bước 1. Sông không còn biến mất

Lỗi có sẵn: menu đang chọn tuyến miền núi (mặc định là "Sài Gòn – Đà Lạt") thì lúc đi dạo mọi con sông thành đồng cỏ.

```bash
git add docs/ke-hoach-hinh-anh-that.md docs/hinh-anh-that   # đưa kế hoạch vào kho cùng bước này
git apply --index docs/hinh-anh-that/1-song.patch
node $T chup b1 "-28300.09,-20575.75,39.98,-1.2" trua       # đứng trên cầu Cần Thơ
```

Phải thấy sông và ghe như ô "Sau bước 1" của `song.jpg`.

### Bước 2. Mọi lựa chọn trời dùng mặt trời thật

Bốn lựa chọn "Giờ chung", "Buổi sáng", "Hoàng hôn", "Buổi tối" nay dùng chung cách tính trời với "Giờ và thời tiết thật", nên hướng nắng, bóng đổ và màu trời khớp nhau.

```bash
git apply --index docs/hinh-anh-that/2-troi.patch
node $T menu b2
SKY=2 node $T chup b2-hoanghon "THPT Trung An" trua
SKY=3 node $T chup b2-toi "THPT Trung An" dem
```

`menu` phải in đủ 5 lựa chọn (buổi sáng 07:35, hoàng hôn 17:15, buổi tối 20:30) và vào được một chuyến xe khách. Ban đêm tối hơn trước một chút, tới bước 4 thì vừa.

### Bước 3. Khung vẽ mới, chưa bật hiệu ứng nào

Thêm `dohoa.js` với mọi cờ bằng 0, nối vào các tệp khác, thêm mục "Hình ảnh", phím I (số khung hình, độ nét) và `?tat=` trên địa chỉ trang. Hình phải giống hệt bước 2, chỉ có mưa dày và rõ hơn.

```bash
git apply --index docs/hinh-anh-that/3-khung-ve.patch
git diff --cached trungan.js      # chỉ bọc vật liệu bằng DH.road, DH.wall, không đổi vị trí nào
node $T giong
node $T shader
node $T menu b3
QUAY=1 node $T chup b3 "THPT Trung An" uot
```

- `giong`: ba cảnh trưa, chiều, đêm đều phải "lệch trung bình 0.000, lớn nhất 0". Dòng đối chứng phải lệch, khoảng 5.7.
- `shader`: 12 chương trình.
- Ảnh `b3-uot` giống ô "Xong bước 3" của `cac-buoc.jpg`.

### Bước 4. Mặt đường, bầu trời, màu phim

Bật `road`, `sky`, `grade`, thêm hai lựa chọn trời "Sau cơn mưa" và "Trời mưa".

```bash
git apply --index docs/hinh-anh-that/4-mat-duong.patch
node $T shader                                    # 16 chương trình
node $T menu b4                                   # 7 lựa chọn trời
QUAY=1 node $T chup b4 "THPT Trung An" uot,trua   # so với cac-buoc.jpg
```

Trong kết quả của `menu`, hai lựa chọn mới phải ghi "ướt 1.00 đọng 0.44", các lựa chọn còn lại ghi 0.00 (riêng giờ thật thì theo thời tiết lúc đó).

### Bước 5. Soi gương

```bash
bat refl
node $T shader                                         # 16 chương trình
QUAY=1 node $T chup b5 "THPT Trung An" uot             # so với cac-buoc.jpg
node $T chup b5-den "Trung tâm Thốt Nốt" demuot        # đèn giao thông soi xuống đường
GOC=0 V=40 node $T chup b5-trong "Trung tâm Thốt Nốt" demmua
```

Push xong thì **dừng, nhờ người dùng xem trên Mac theo mục 8**. Đây là lần đầu phần vẽ nặng chạy trên Mac, có lỗi riêng của Safari thì sửa ngay lúc này dễ hơn. Người dùng bảo cứ làm tiếp thì làm tiếp.

### Bước 6. Bóng kẽ, tia nắng, bóng mềm

```bash
bat ao vol soft
node $T shader                                        # 19 chương trình
QUAY=1 node $T chup b6 "THPT Trung An" uot,trua,dem   # so với cac-buoc.jpg
```

Nhìn kỹ: tường xiên không có sọc, mép mái hiên không có đốm trắng.

### Bước 7. Lá cây, tường, sông

```bash
bat leaf wall river
node $T shader                                        # 19 chương trình
QUAY=1 node $T chup b7 "THPT Trung An" uot            # so với cac-buoc.jpg
node $T chup b7-song "-28300.09,-20575.75,39.98,-1.2" trua,hoanghon   # so với song.jpg
```

### Bước 8. Nước văng, nhòe chuyển động

```bash
bat spray blur
node $T shader                                             # 21 chương trình
XE=moto V=50 node $T chup b8 "Chợ Trung An" mua,demmua     # nước văng sau bánh, hai bên đường nhòe, xe mình vẫn nét
GOC=0 V=50 node $T chup b8-trong "Chợ Trung An" mua        # ngồi trong xe: không có giọt nước lọt vào khoang
node $T do "Chợ Trung An" uot                              # so cột đầu với mục 5, lệch vài mili giây là bình thường
```

Push xong thì nhờ người dùng đo trên Mac theo mục 8.

### Bước 9. Chỉnh theo số đo, README, dọn

1. Chỉnh theo bảng ở mục 8 nếu cần. Bỏ hẳn một hiệu ứng thì đặt cờ của nó về 0 trong `on`.
2. `git apply --index docs/hinh-anh-that/9-readme.patch`. Nếu đã bỏ bớt hiệu ứng thì sửa README cho khớp.
3. Chụp lại ba ảnh README, rồi chép từ `%TEMP%\xe-khach-anh` vào `docs`:

   ```bash
   W=1280 H=720 node $T chup menu menu trua                                    # menu-trua.jpg -> menu.jpg
   W=1280 H=720 XE=moto V=58 node $T chup ql1 "Cai Lậy" trua                   # ql1-trua.jpg -> quoc-lo-1.jpg
   W=1280 H=720 V=95 node $T chup cao-toc "-94703.1,42267.31,7.87,2.36" trua   # cao-toc-trua.jpg -> cao-toc.jpg
   ```

4. Xóa `docs/ke-hoach-hinh-anh-that.md` và `docs/hinh-anh-that/`. Giữ ba ảnh README trong `docs`.
5. Xóa hai thư mục tạm `%TEMP%\thu-hinh` và `%TEMP%\xe-khach-anh`.

## 8. Đo trên máy Mac

Chỉ người dùng làm được. Gửi người dùng đúng các việc này:

1. Mở game trên Vercel, tải lại trang.
2. Trong menu chọn Trời "Sau cơn mưa", Hình ảnh "Tự động", rồi bấm "Chợ Trung An" ở mục "Bắt đầu ở chỗ khác".
3. Bấm phím I. Chạy chừng 1 phút rồi chép lại dòng chữ ở góc phải, ví dụ "60 khung hình/giây, nét 100% (2304×1440)". Đây là số lúc đường ướt. Mức "Nhẹ" thì chỉ hiện số khung hình.
4. Bấm phím Y ba lần để sang "Buổi sáng", đường khô. Chạy thêm 1 phút rồi chép lại.
5. Chơi tiếp chừng 10 phút rồi chép lại lần nữa. MacBook Air không có quạt, nóng lên thì chậm đi.
6. Cho biết máy nào, trình duyệt nào. Chỗ nào hình sai thì chụp màn hình.

| Kết quả | Nghĩa là | Làm gì |
|---|---|---|
| Từ 55 hình mỗi giây, nét từ 88% | Đủ mạnh | Giữ nguyên |
| Nét dưới 88%, chỉ khi đường ướt | Soi gương nặng | Nhờ mở `?tat=refl` đo lại, rồi hỏi người dùng thích hình hơi mềm hay bỏ soi gương |
| Nét dưới 88% cả khi khô | Card không kịp | Nhờ mở `?tat=ao,vol` đo lại, rồi hỏi như trên |
| Dưới 55 mà nét vẫn 100%, hoặc chọn "Nhẹ" vẫn chậm | Không phải do card | Xem máy có đang bật Chế độ nguồn điện thấp không (Safari khi đó có thể chỉ vẽ 30 hình mỗi giây), thử Chrome. Chỉ chậm khi ướt thì là bộ xử lý, `?tat=refl` sẽ đỡ |
| Hình sai: đen, sọc, nhấp nháy | Một hiệu ứng lỗi trên máy đó | Mở lần lượt `?tat=refl`, `?tat=ao,vol`, `?tat=soft`, `?tat=blur,grade`, `?tat=road` để tìm, rồi sửa đúng hiệu ứng đó |

`?tat=` viết thêm vào cuối địa chỉ trang, ví dụ `https://…/?tat=ao,vol`. Nó chỉ có tác dụng cho lần mở đó.

## 9. Những chỗ dễ sai khi sửa `dohoa.js`

- three.js r158 chỉ nén sáng và đổi sRGB khi vẽ thẳng ra màn hình. Ảnh trung gian phải đặt `isXRRenderTarget = true` cùng `colorSpace`, `internalFormat` như hàm `screen`. Màu sương phải tự `convertLinearToSRGB()` trong lúc vẽ vào ảnh trung gian.
- Ảnh vừa khử răng cưa vừa có độ sâu phải dùng `DepthTexture` kiểu `UnsignedIntType`. Safari 15.4 trên M1 trả sai độ sâu, từ 15.5 đã sửa. `depthOK` tự thử một lần, sai thì tắt `ao`, `vol`, `blur`.
- Chỗ đọc ảnh trong nhánh `if` của shader phải ghi rõ mức thu nhỏ (`textureLod`), thiếu thì chậm hẳn.
- `smoothstep(a, b, x)` phải có a < b. Viết ngược thì máy Windows này vẫn chạy đúng nhưng chuẩn GLSL không bảo đảm, trên Mac có thể ra khác.
- Ảnh soi gương cắt phần dưới mặt đường bằng cách nghiêng mặt cắt gần, việc này làm lệch luôn mặt cắt xa. Vì vậy `camera.far` không bỏ bớt được vật, phải lọc bằng `worth`.
- `worth` giữ vật phát sáng (đèn) xa hơn 5 lần vật thường, và giữ lại khối không tính được khối bao. Đổi chỗ này thì chụp lại cảnh `demuot` ở Thốt Nốt xem đèn còn soi xuống đường không.
- Mọi loại đường phải dùng chung một chương trình shader, khác nhau bằng tham số `uKind`, `uEdge`. Tách bằng `#define` thì game đứng gần 1 giây mỗi khi gặp loại đường mới.
- Nền đất trong `envUp` phải giữ `side: THREE.BackSide`. Đổi kiểu khác thì shader bị biên dịch lại 2 giây một lần.
- Mưa và nước văng là dải mỏng quay về phía máy quay, không dùng đường kẻ: WebGL chỉ vẽ đường kẻ dày 1 điểm ảnh, trên màn hình nét cao gần như không thấy.
- Đo tốc độ thì dùng `do` ở cỡ hình lớn. Mở cửa sổ nhỏ, khóa 60 hình mỗi giây thì card tự hạ xung, số ra sai hẳn. Máy nóng cũng làm số tăng, nên đo lại vài lần.

## 10. Chưa kiểm được

- Chưa chạy trên máy Mac thật, Safari thật, và chưa biết MacBook Air nóng lên thì chậm bao nhiêu. Vì vậy mới có hai lần nhờ người dùng xem ở bước 5 và bước 8. Trên máy này đã thử bốn kiểu vẽ khác nhau của Chrome (card NVIDIA, card Intel, Vulkan, vẽ bằng bộ xử lý), hình ra như nhau.
- Hai tuyến xe khách "Vĩnh Hy – Bình Tiên" và "Bãi Bụt – Đỉnh Bàn Cờ" in cảnh báo `computeBoundingSphere(): Computed radius is NaN`. Bản cũ cũng vậy: một mảnh sườn đồi nhỏ có hai điểm trùng nhau, không thấy bằng mắt. Không phải lỗi của kế hoạch này.
- Làm xong, game vẫn chưa giống hẳn clip: clip còn thay cả mô hình xe, nhà, cây, người bằng mô hình chi tiết. Đó là đợt sau.

Nguồn: lỗi độ sâu trên Safari https://bugs.webkit.org/show_bug.cgi?id=238118 , kiểu độ sâu khi khử răng cưa https://discourse.threejs.org/t/multisamplerendertarget-not-working-with-depthtexture-in-firefox/19306 , so tốc độ card https://technical.city/en/video/Apple-M1-8-Core-GPU-vs-GeForce-MX230 và https://nanoreview.net/en/gpu-compare/apple-m4-gpu-10-core-vs-apple-m1-gpu-8-core .
