// Cảnh Thốt Nốt: địa hình, mặt đường, nhà phố, đường ngang, công trình có tên. Dùng dữ liệu trong map.js.
MAT.haze = new THREE.MeshBasicMaterial({ color: '#b8c8d0', fog: false, toneMapped: false }); // cầu Vàm Cống nhìn từ xa
Object.assign(
  TN,
  (() => {
    const { GY, riverAt, brAt } = TN;
    // Bảng mặt tiền: 8 cột x 4 hàng, mỗi ô cao 4 tầng, tầng trệt ở dưới cùng.
    // Hàng 5 là vật liệu: 32 tường xi măng sơn, 33 tường hồ xám, 34 tôn sóng, 35 ngói, 36 gạch trần, 37 tôn vách, 39 trơn
    // 0-23 nhà có cửa tiệm, 24-27 nhà ở cửa sắt, 28 nhà cấp 4, 29 trường học, 30 bệnh viện và nhà máy, 31 mặt kính
    const SHOPS = [
      ['TẠP HÓA', '#b3261e'],
      ['CÀ PHÊ', '#4a2f1c'],
      ['CƠM TẤM', '#8f1f1b'],
      ['HỦ TIẾU MÌ', '#7a5a10'],
      ['NHÀ THUỐC', '#17803d'],
      ['SỬA XE MÁY', '#1d4e89'],
      ['BÁNH MÌ', '#a87400'],
      ['TIỆM VÀNG', '#8a1c1c'],
      ['ĐIỆN NƯỚC', '#22557a'],
      ['HỚT TÓC', '#5a3a78'],
      ['TRÀ SỮA', '#a8486a'],
      ['QUẦN ÁO', '#2f3742'],
      ['VẬT LIỆU XÂY DỰNG', '#1f5f4a'],
      ['PHỞ BÒ', '#9a2a1a'],
      ['GIẶT ỦI', '#2a6f97'],
      ['NHA KHOA', '#1f7f86'],
      ['PHÂN BÓN', '#3f6f1f'],
      ['ĐIỆN THOẠI', '#303a8a'],
      ['TRÁI CÂY', '#5a7a1a'],
      ['QUÁN ỐC', '#0c5f6b'],
      ['GIÀY DÉP', '#6a3a1a'],
      ['PHOTOCOPY', '#3a4a5a'],
      ['CƠM CHAY', '#7a6a10'],
      ['RỬA XE', '#1a5a9a'],
    ];
    function drawFacades(lit) {
      return (c, w, h) => {
        const cw = w / 8,
          ch = h / 5,
          fh = ch / 4,
          K = cw / 256;
        c.fillStyle = lit ? '#000' : '#fff';
        c.fillRect(0, 0, w, h);
        const warm = v => ['#ffd48a', '#ffe9bd', '#cfe6ff', '#ffdca0'][Math.floor(v * 4)];
        for (let k = 0; k < 32; k++) {
          const x0 = (k % 8) * cw,
            y0 = Math.floor(k / 8) * ch,
            r = rng(k * 31 + 7),
            H = (a, b) => hash(k * 40 + a, b + 9);
          c.save();
          c.beginPath();
          c.rect(x0, y0, cw, ch);
          c.clip();
          c.translate(x0, y0);
          c.scale(K, K); // từ đây ô là 256 x 512
          const R = (col, x, y, ww, hh) => {
              c.fillStyle = col;
              c.fillRect(x, y, ww, hh);
            },
            win = (x, y, ww, hh, f, i, frame) => {
              const on = H(f, i) > 0.52;
              if (lit) return on && R(warm(H(i, f)), x, y, ww, hh);
              const g = c.createLinearGradient(x, y, x + ww, y + hh);
              g.addColorStop(0, '#7f97a3');
              g.addColorStop(0.5, '#46596a');
              g.addColorStop(1, '#5c7482');
              c.fillStyle = g;
              c.fillRect(x, y, ww, hh);
              c.strokeStyle = frame;
              c.lineWidth = 5;
              c.strokeRect(x, y, ww, hh);
              c.lineWidth = 3;
              c.beginPath();
              c.moveTo(x + ww / 2, y);
              c.lineTo(x + ww / 2, y + hh);
              c.moveTo(x, y + hh * 0.3);
              c.lineTo(x + ww, y + hh * 0.3);
              c.stroke();
            };
          if (!lit) {
            R(k === 31 ? '#c4ced2' : '#f6f3ec', 0, 0, 256, 512);
            if (k < 29)
              for (let i = 0; i < 16; i++) {
                c.fillStyle = `rgba(70,62,45,${0.03 + r() * 0.07})`;
                c.fillRect(r() * 256, r() * 400, 2 + r() * 7, 30 + r() * 120);
              }
          }
          if (k === 31) {
            for (let a = 0; a < 5; a++)
              for (let f = 0; f < 4; f++) {
                const y = f * 128 + (f === 3 ? 34 : 8),
                  hh = f === 3 ? 92 : 112;
                if (lit) {
                  if (H(a, f) > 0.3) R('#cfe6ff', a * 50 + 4, y, 45, hh);
                } else {
                  const g = c.createLinearGradient(0, y, 60, y + hh);
                  g.addColorStop(0, '#8fb2c4');
                  g.addColorStop(1, '#2f4b5c');
                  c.fillStyle = g;
                  c.fillRect(a * 50 + 4, y, 45, hh);
                }
              }
          } else if (k === 30 || k === 29)
            for (let f = 0; f < 4; f++) {
              const y = f * 128;
              if (k === 29) {
                if (!lit) {
                  R('rgba(60,45,20,.28)', 0, y + 10, 256, 78);
                  R('#fffdf4', 0, y + 88, 256, 34);
                  for (let q = 0; q < 16; q++) R('#d9c99a', q * 16 + 5, y + 92, 5, 26);
                  R('#fffdf4', 0, y, 14, 128);
                  R('#fffdf4', 242, y, 14, 128);
                  R('#5d4a2c', 104, y + 14, 44, 74);
                }
                win(26, y + 22, 66, 46, f, 0, '#eef3f0');
                win(164, y + 22, 66, 46, f, 1, '#eef3f0');
              } else {
                if (!lit) R('#dfe8ea', 0, y + 108, 256, 20);
                for (let q = 0; q < 3; q++) win(16 + q * 82, y + 24, 60, 66, f, q, '#ffffff');
              }
            }
          else {
            for (let f = 0; f < 3; f++) {
              const y = f * 128,
                two = k % 3 !== 0,
                fr = ['#ffffff', '#7a5636', '#3f4a50', '#d9dee0'][k % 4];
              if (!lit) {
                R('rgba(0,0,0,.18)', 0, y + 120, 256, 8);
                if (k % 5 === 1) {
                  c.fillStyle = 'rgba(120,70,40,.22)';
                  c.fillRect(0, y, 40, 120);
                  c.fillRect(216, y, 40, 120);
                }
                if (k % 7 === 2) for (let q = 0; q < 6; q++) R('rgba(0,0,0,.05)', 0, y + q * 20, 256, 2);
              }
              if (two) {
                win(28, y + 24, 82, 76, f, 0, fr);
                win(146, y + 24, 82, 76, f, 1, fr);
              } else win(46, y + 20, 164, 90, f, 0, fr);
              if (!lit) {
                if (H(f, 5) > 0.55) {
                  R('#e8ebea', 112, y + 78, 32, 20);
                  c.strokeStyle = '#8b9194';
                  c.lineWidth = 2;
                  c.beginPath();
                  c.arc(124, y + 88, 7, 0, 7);
                  c.stroke();
                }
                if (k % 4 !== 3) {
                  c.fillStyle = k % 2 ? '#8b9397' : '#5a5f58';
                  for (let q = 0; q <= 20; q++) c.fillRect(12 + q * 11.4, y + 88, 3, 32);
                  c.fillRect(10, y + 86, 236, 4);
                }
                if (H(f, 7) > 0.6)
                  for (let q = 0; q < 6; q++)
                    R(['#c8504a', '#f1efe8', '#4a78a8', '#e2b84a'][Math.floor(H(f, q + 11) * 4)], 40 + q * 27, y + 64, 18, 26);
                if (H(f, 8) > 0.5)
                  for (let q = 0; q < 5; q++) {
                    c.fillStyle = '#4f7a35';
                    c.beginPath();
                    c.arc(30 + q * 46, y + 90, 8 + H(q, f) * 6, 0, 7);
                    c.fill();
                  }
              }
            }
            const y = 384; // tầng trệt
            if (k < 24) {
              const [n, bg] = SHOPS[k];
              if (lit) {
                if (k % 5 !== 4) R('#ffdf9e', 12, y + 42, 232, 84);
              } else {
                R('#3a332b', 10, y + 40, 236, 88);
                if (k % 5 === 4) {
                  for (let q = 0; q < 14; q++) R(q % 2 ? '#a9b0b3' : '#bfc5c7', 12, y + 42 + q * 6, 232, 6);
                  R('#8b9194', 125, y + 42, 5, 84);
                } else if (k % 5 === 1) {
                  for (let q = 0; q < 4; q++) {
                    R('#6f8c9a', 14 + q * 58, y + 44, 54, 82);
                    R('rgba(255,255,255,.25)', 18 + q * 58, y + 46, 12, 76);
                  }
                } else if ([1, 2, 3, 7, 9, 10, 13, 14, 15, 19, 22].includes(k)) {
                  // quán mở: quầy, bàn ghế, người ngồi
                  R('#c9bda2', 10, y + 40, 236, 50);
                  R('#6b5a44', 10, y + 90, 236, 38);
                  R('#efe6cf', 16, y + 46, 60, 26);
                  for (let q = 0; q < 4; q++) R('#8a7a5e', 20, y + 50 + q * 5.5, 40 + H(q, 3) * 12, 2);
                  R(bg, 86, y + 76, 64, 34);
                  R('#dfe4e6', 90, y + 62, 56, 14);
                  for (let q = 0; q < 4; q++) {
                    const x = 160 + q * 23,
                      u = y + 88 + (q % 2) * 12;
                    R('#d9a67c', x + 3, u - 14, 8, 9);
                    R('#231c18', x + 2, u - 17, 10, 5);
                    R(['#d8483b', '#2f6fb0', '#f0ece2', '#4f9a63'][Math.floor(H(q, 31) * 4)], x, u - 5, 14, 18);
                  }
                  R('#2d6fa8', 156, y + 108, 84, 6);
                  R('#1d4e7a', 166, y + 114, 5, 14);
                  R('#1d4e7a', 224, y + 114, 5, 14);
                } else
                  for (let a = 0; a < 3; a++)
                    for (let q = 0; q < 17; q++)
                      R(
                        ['#d8c08a', '#b8453a', '#3f7a96', '#e9e2cf', '#6f9148', '#c98a2a'][Math.floor(H(a, q + 20) * 6)],
                        16 + q * 13.4,
                        y + 52 + a * 25,
                        10,
                        17,
                      );
                R('#8d8577', 0, y + 40, 10, 88);
                R('#8d8577', 246, y + 40, 10, 88);
              }
              if (!lit) {
                const g = c.createLinearGradient(0, y + 92, 0, y + 128);
                g.addColorStop(0, 'rgba(20,16,10,0)');
                g.addColorStop(1, 'rgba(20,16,10,.5)');
                c.fillStyle = g;
                c.fillRect(0, y + 92, 256, 36);
              }
              c.globalAlpha = lit ? 0.75 : 1;
              R(bg, 3, y - 2, 250, 40);
              c.globalAlpha = 1;
              if (!lit) {
                c.strokeStyle = 'rgba(255,255,255,.5)';
                c.lineWidth = 2;
                c.strokeRect(6, y + 1, 244, 34);
              }
              c.fillStyle = ['#fff', '#ffe27a'][k % 3 === 0 ? 1 : 0];
              c.font = '800 27px "Barlow Condensed",Arial';
              c.textAlign = 'center';
              c.fillText(n, 128, y + 21, 232);
              c.font = '600 11px "Barlow Condensed",Arial';
              c.fillStyle = '#fff';
              c.fillText(
                ['Uy tín · Chất lượng', 'Bán sỉ và lẻ', 'Phục vụ tận nơi', 'Mở cửa cả ngày', 'Kính chào quý khách'][k % 5],
                128,
                y + 33,
              );
            } else if (k === 28) {
              if (!lit) {
                R('#7a5636', 100, y + 30, 58, 98);
                R('#5d4028', 127, y + 30, 3, 98);
                R('#d9d2c0', 0, y + 118, 256, 10);
              }
              win(20, y + 44, 58, 48, 3, 0, '#7a5636');
              win(180, y + 44, 58, 48, 3, 1, '#7a5636');
            } else if (!lit) {
              R('#4d5a60', 22, y + 26, 212, 102);
              for (let q = 0; q < 20; q++) R(k % 2 ? '#93a0a5' : '#a08a5a', 26 + q * 10.5, y + 30, 5, 96);
              R('#2f383c', 126, y + 26, 5, 102);
            } else if (H(3, 3) > 0.4) R('#c9a765', 26, y + 30, 206, 50);
          }
          c.restore();
        }
        for (let k = 32; k < 40 && !lit; k++) {
          // vật liệu, cũng 256 x 512, ứng với 14 x 14 m
          const r = rng(k * 77),
            R = (col, x, y, ww, hh) => {
              c.fillStyle = col;
              c.fillRect(x, y, ww, hh);
            };
          c.save();
          c.beginPath();
          c.rect((k - 32) * cw, 4 * ch, cw, ch);
          c.clip();
          c.translate((k - 32) * cw, 4 * ch);
          c.scale(K, K);
          const blot = (n, cols, s, al) => {
            for (let i = 0; i < n; i++) {
              const x = r() * 256,
                y = r() * 512,
                q = s * (0.3 + r()),
                g = c.createRadialGradient(x, y, 0, x, y, q);
              g.addColorStop(0, `rgba(${cols[Math.floor(r() * cols.length)]},${al * r()})`);
              g.addColorStop(1, 'rgba(0,0,0,0)');
              c.fillStyle = g;
              c.fillRect(x - q, y - q, q * 2, q * 2);
            }
          };
          if (k === 32) {
            R('#f7f4ee', 0, 0, 256, 512);
            blot(50, ['110,100,80', '90,95,85'], 60, 0.22);
            for (let i = 0; i < 46; i++) R(`rgba(66,64,54,${0.04 + r() * 0.13})`, r() * 256, 0, 1 + r() * 5, 40 + r() * 260);
            R('rgba(60,58,46,.25)', 0, 484, 256, 28);
          } else if (k === 33) {
            R('#b9b5ab', 0, 0, 256, 512);
            blot(90, ['104,101,92', '150,146,136', '112,114,100'], 70, 0.32);
            for (let i = 0; i < 40; i++) R(`rgba(62,62,54,${0.05 + r() * 0.11})`, r() * 256, 0, 2 + r() * 7, 60 + r() * 330);
            for (let i = 0; i < 4; i++) R('rgba(90,88,80,.5)', 0, 126 * i + 118, 256, 4);
          } else if (k === 34 || k === 37) {
            for (let x = 0; x < 256; x += 8) {
              R('#f4f4f2', x, 0, 4, 512);
              R('#c9c9c6', x + 4, 0, 2, 512);
              R('#a3a3a0', x + 6, 0, 2, 512);
            }
            blot(26, ['120,70,40', '90,60,40'], 40, 0.45);
            for (let y = 0; y < 512; y += 128) R('rgba(60,50,40,.28)', 0, y, 256, 3);
          } else if (k === 35)
            for (let y = 0; y < 512; y += 11)
              for (let x = -8; x < 256; x += 12) {
                const v = 205 + Math.floor(r() * 50);
                R(`rgb(${v},${v - 6},${v - 10})`, x + ((y / 11) % 2) * 6, y, 11, 10);
                R('rgba(40,20,10,.35)', x + ((y / 11) % 2) * 6, y + 8, 11, 3);
              }
          else if (k === 36) {
            R('#c9beb0', 0, 0, 256, 512);
            for (let y = 0; y < 512; y += 7)
              for (let x = -14; x < 256; x += 15) {
                const v = r();
                R(v < 0.3 ? '#a85f45' : v < 0.6 ? '#b8694c' : v < 0.85 ? '#9a5540' : '#c27a5c', x + ((y / 7) % 2) * 7, y, 14, 6);
              }
            blot(20, ['60,50,40'], 60, 0.35);
          } else R('#ffffff', 0, 0, 256, 512);
          c.restore();
        }
        c.fillStyle = lit ? '#000' : '#fff';
        c.fillRect(w * 0.97, h * 0.97, w, h); // vùng trơn
      };
    }
    const NUT = new THREE.IcosahedronGeometry(1, 0); // khối tròn ít mặt cho vật nhỏ: trái dừa, bông, lục bình
    const FRONT = 15.4; // mặt tiền nhà cách tim đường
    let POLES;
    const streetAt = (s, side, a = 0) => RT.streets.find(q => q.side === side && Math.abs(q.s - s) < q.w + a);
    const inTown = s => townAt(s) === 'town';
    const CORE = s => !RT.rural && s > RT.K.CTN + 40 && s < RT.K.MT + 30; // khu nội ô dày nhà
    // Tán lá, gạch vỉa hè, đất cát ven đường
    function materials() {
      const leaf = canvasTex(1024, 512, (c, w, h) => {
        c.clearRect(0, 0, w, h);
        const r = rng(5);
        // trái: cụm lá rộng
        for (let i = 0; i < 1500; i++) {
          const a = r() * 6.283,
            q = Math.sqrt(r()) * 236,
            x = 256 + Math.cos(a) * q * (0.9 + 0.1 * Math.sin(a * 5)),
            y = 256 + Math.sin(a) * q * (0.88 + 0.12 * Math.cos(a * 4)),
            v = 120 + Math.floor(r() * 120 - (y - 256) * 0.18);
          c.save();
          c.translate(x, y);
          c.rotate(r() * 6.3);
          c.fillStyle = `rgb(${v},${v},${v})`;
          c.beginPath();
          c.ellipse(0, 0, 13 + r() * 9, 5 + r() * 4, 0, 0, 7);
          c.fill();
          c.restore();
        }
        // phải: tàu lá dừa, cuống nằm bên trái
        c.strokeStyle = '#b9b9a8';
        c.lineWidth = 9;
        c.beginPath();
        c.moveTo(520, 256);
        c.lineTo(1000, 256);
        c.stroke();
        for (let x = 540; x < 1010; x += 6) {
          const u = (x - 540) / 470,
            l = 200 * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.16)) * (0.8 + r() * 0.3);
          for (const s of [-1, 1]) {
            const v = 140 + Math.floor(r() * 100);
            c.strokeStyle = `rgb(${v},${v},${v})`;
            c.lineWidth = 6;
            c.beginPath();
            c.moveTo(x, 256);
            c.quadraticCurveTo(x + 26, 256 + s * l * 0.5, Math.min(1020, x + 62), 256 + s * l);
            c.stroke();
          }
        }
      });
      MAT.leaf = new THREE.MeshLambertMaterial({ map: leaf, vertexColors: true, alphaTest: 0.45, side: THREE.DoubleSide });
      MAT.leaf.onBeforeCompile = s => {
        s.fragmentShader = s.fragmentShader.replace(
          '#include <normal_fragment_begin>',
          'float faceDirection = 1.0; vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;',
        );
      }; // mặt sau lá không bị tối
      MAT.pave = new THREE.MeshLambertMaterial({
        vertexColors: true,
        map: canvasTex(
          512,
          512,
          (c, w, h) => {
            grain(c, w, h, '#dcd8ce', 0.16, 16000);
            const r = rng(8),
              n = 10,
              s = w / n;
            for (let i = 0; i < n; i++)
              for (let j = 0; j < n; j++) {
                const v = r();
                c.fillStyle =
                  (i + j) % 4 === 0 ? 'rgba(150,78,60,.15)' : v < 0.5 ? 'rgba(90,85,75,.10)' : 'rgba(255,255,255,.12)';
                c.fillRect(i * s, j * s, s, s);
                c.strokeStyle = 'rgba(70,64,54,.3)';
                c.lineWidth = 2;
                c.strokeRect(i * s, j * s, s, s);
              }
            for (let i = 0; i < 14; i++) {
              c.fillStyle = `rgba(50,46,38,${0.05 + r() * 0.1})`;
              c.beginPath();
              c.ellipse(r() * w, r() * h, 20 + r() * 50, 12 + r() * 30, r() * 3, 0, 7);
              c.fill();
            }
          },
          true,
        ),
      });
      MAT.dirt = new THREE.MeshLambertMaterial({
        vertexColors: true,
        map: canvasTex(
          512,
          512,
          (c, w, h) => {
            grain(c, w, h, '#d9d5ca', 0.24, 30000);
            const r = rng(9);
            for (let i = 0; i < 60; i++) {
              c.fillStyle = `rgba(${r() < 0.5 ? '70,60,42' : '236,230,214'},${0.05 + r() * 0.12})`;
              c.beginPath();
              c.ellipse(r() * w, r() * h, 10 + r() * 60, 8 + r() * 36, r() * 3, 0, 7);
              c.fill();
            }
            for (let i = 0; i < 900; i++) {
              c.fillStyle = `rgba(60,54,42,${r() * 0.4})`;
              c.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 2);
            }
          },
          true,
        ),
      });
    }
    let T = null,
      S = null,
      D = null; // lô lá cây, vỉa hè, đất của mảnh đang dựng
    const prepAll = () => {
      if (!MAT.leaf) materials();
    };
    function prep() {
      prepAll();
      if (!MAT.house) {
        const [a, b] = [canvasTex(2048, 2560, drawFacades(false)), canvasTex(1024, 1280, drawFacades(true))];
        MAT.house = new THREE.MeshLambertMaterial({
          map: a,
          vertexColors: true,
          emissiveMap: b,
          emissive: '#fff',
          emissiveIntensity: 0,
          side: THREE.DoubleSide,
        });
      }
      if (RT.rural) {
        SIGNS = [];
        POLES = [];
        return RT.prep();
      }
      SIGNS = RT._S = RT.signs ? RT.signs() : signs();
      POLES = RT._P = [];
      for (let s = 24; s < R.len - 10; s += 40) {
        let p = s;
        const q = streetAt(p, -1, 1.5);
        if (q) p = q.s - q.w - 2.2;
        if (brAt(p, 3) || (RT.over && Math.abs(p - RT.over.s) < 14) || (RT.lat && p > R.len - 32)) continue;
        POLES.push(p);
      }
    }

    // ---------- Địa hình ----------
    // Đất phẳng, có kênh dưới cầu, ao cá, ruộng, sông Hậu bên phải và cù lao Tân Lộc bên kia nhánh sông
    function ground(x, z, cand) {
      let best = 1e12,
        bi = 0;
      for (const i of cand) {
        const q = (x - R.x[i]) ** 2 + (z - R.z[i]) ** 2;
        if (q < best) {
          best = q;
          bi = i;
        }
      }
      const l = locate(x, z, bi),
        D = Math.hypot(x - R.x[l.idx], z - R.z[l.idx]);
      if (RT.ground) return RT.ground(l, D, x, z);
      const s = l.idx * DS,
        d = Math.sign(l.d) * D,
        t = townAt(s),
        rv = riverAt(s) + (noise(s / 90, 3) - 0.5) * 30;
      let y =
          GY -
          0.25 -
          (t === 'town' ? 0 : 0.55 * smooth((D - 80) / 60)) +
          (noise(x / 40, z / 40) - 0.5) * 0.3 * smooth((D - 90) / 40),
        pond = 0;
      if (t !== 'town' && D > 88 && !streetAt(s, Math.sign(d), 14)) {
        const u = x / 78,
          v = z / 52,
          a = Math.floor(u),
          b = Math.floor(v);
        if (lat(a + 71, b + 13) < 0.2 && !NT.ao(a, b))
          pond = smooth((0.5 - Math.abs(u - a - 0.5) - 0.06) * 12) * smooth((0.5 - Math.abs(v - b - 0.5) - 0.08) * 9);
      }
      y -= pond * 2.6;
      const isle = d > rv + 520 && s > RT.isle[0] && s < RT.isle[1] ? smooth((d - rv - 520) / 26) : 0,
        river = smooth((d - rv) / 22) * (1 - isle),
        c = brAt(l.s),
        canal = c ? smooth((c.L - Math.abs(l.s - c.s)) / Math.min(11, c.L * 0.6)) : 0,
        deep = Math.max(river, canal);
      y += (-3 - y) * deep;
      return { y, D, s, d, deep, isle, pond, t };
    }
    // Một mảng lá: tâm (x,y,z), nửa rộng w, nửa cao h, xoay ngang a, nghiêng t; pháp tuyến hướng lên để tán sáng đều
    function card(x, y, z, w, h, a, t, c, uv) {
      const k = paintOf(c),
        ca = Math.cos(a),
        sa = Math.sin(a),
        ct = Math.cos(t),
        st = Math.sin(t),
        R = [ca * w, 0, sa * w],
        V = [-sa * st * h, ct * h, ca * st * h],
        Q = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ],
        [u0, v0, u1, v1] = uv,
        U = [
          [u0, v0],
          [u1, v0],
          [u1, v1],
          [u0, v1],
        ],
        nx = -sa * 0.45,
        nz = ca * 0.45;
      for (const i of [0, 1, 2, 0, 2, 3]) {
        const [p, q] = Q[i];
        T.p.push(x + R[0] * p + V[0] * q, y + R[1] * p + V[1] * q, z + R[2] * p + V[2] * q);
        T.n.push(nx, 0.89, nz);
        T.c.push(k.r, k.g, k.b);
        T.t.push(...U[i]);
      }
    }
    const CLUMP = [0.004, 0.01, 0.496, 0.99],
      FROND = [0.504, 0.01, 0.996, 0.99];
    // Tàu lá: gốc ở (x,y,z), dài l, hướng a, vểnh lên e rồi rủ xuống
    function frond(x, y, z, l, w, a, e, drop, c) {
      const k = paintOf(c),
        ca = Math.cos(a),
        sa = Math.sin(a),
        P = u => [x + ca * l * u, y + e * Math.sin(u * 2.2) * l * 0.4 - drop * u * u * l, z + sa * l * u],
        n = 3;
      for (let i = 0; i < n; i++) {
        const A = P(i / n),
          B = P((i + 1) / n),
          W = (p, s) => [p[0] - sa * w * s, p[1] - Math.abs(s) * w * 0.22, p[2] + ca * w * s],
          q = [W(A, -1), W(B, -1), W(B, 1), W(A, 1)],
          u0 = 0.504 + (0.49 * i) / n,
          u1 = 0.504 + (0.49 * (i + 1)) / n,
          U = [
            [u0, 0.01],
            [u1, 0.01],
            [u1, 0.99],
            [u0, 0.99],
          ];
        for (const j of [0, 1, 2, 0, 2, 3]) {
          T.p.push(...q[j]);
          T.n.push(ca * 0.25, 0.95, sa * 0.25);
          T.c.push(k.r, k.g, k.b);
          T.t.push(...U[j]);
        }
      }
    }
    function crown(x, y, z, R, H, n, cols, r) {
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + r(),
          u = Math.sqrt((i + 0.5) / n),
          s = R * (0.62 + r() * 0.22);
        card(
          x + Math.cos(a) * R * 0.62 * u,
          y + (1 - u) * H * 0.75 + r() * H * 0.28,
          z + Math.sin(a) * R * 0.62 * u,
          s,
          s * 0.82,
          r() * 3.14,
          (r() - 0.5) * 1.5,
          cols[Math.floor(r() * cols.length)],
          CLUMP,
        );
      }
    }
    const GREEN = ['#5e8a35', '#6f9c3f', '#4d7a2e', '#7fa84a'];
    function plant(B, kind, x, y, z, r) {
      if (RT.keep && RT.keep(x, z, 1.5)) return; // chế độ đi dạo: không trồng cây lên mặt đường
      if (!NT.dang && NT.trong(x, z, 1.6)) {
        // chỗ này có nhà thật: trồng rồi nhổ đi, để dãy số ngẫu nhiên của các cây sau không đổi
        const bo = NT.moc([B, T]);
        NT.dang = true;
        plant(B, kind, x, y, z, r);
        NT.dang = false;
        bo();
        return;
      }
      const k = 0.8 + r() * 0.5;
      if (kind === 'palm') {
        // dừa: thân hơi nghiêng
        const h = 7 + r() * 5,
          a = r() * 6.3,
          q = 0.1 + r() * 0.16;
        let px = x,
          pz = z;
        for (let i = 0; i < 3; i++) {
          const nx = x + Math.cos(a) * h * q * ((i + 1) / 3) ** 2,
            nz = z + Math.sin(a) * h * q * ((i + 1) / 3) ** 2;
          const v = new THREE.Vector3(nx - px, h / 3, nz - pz),
            l = v.length(),
            m = new THREE.Matrix4()
              .makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()))
              .setPosition((px + nx) / 2, y + (h * (i + 0.5)) / 3, (pz + nz) / 2);
          B.add(TREES.trunk, '#8d7b62', m.multiply(new THREE.Matrix4().makeScale(1.05 - i * 0.16, l + 0.2, 1.05 - i * 0.16)));
          px = nx;
          pz = nz;
        }
        for (let i = 0; i < 12; i++)
          frond(
            px,
            y + h,
            pz,
            3.6 + r() * 0.9,
            0.85,
            i * 0.5236 + r() * 0.3,
            0.5 + (i % 3) * 0.5,
            0.32 + (i % 3) * 0.16,
            i % 2 ? '#86a84a' : '#6d9440',
          );
        for (let i = 0; i < 4; i++)
          B.add(NUT, '#8f9a3a', M4(px + Math.cos(i * 1.6) * 0.3, y + h - 0.25, pz + Math.sin(i * 1.6) * 0.3, 0, 0.17));
      } else if (kind === 'areca') {
        const h = 4 + r() * 1.8;
        B.add(TREES.trunk, '#a3a593', M4(x, y + h / 2, z, 0, 0.55, h, 0.55)).add(
          TREES.trunk,
          '#7da03f',
          M4(x, y + h + 0.35, z, 0, 0.5, 0.9, 0.5),
        );
        for (let i = 0; i < 8; i++)
          frond(x, y + h + 0.7, z, 1.9 + r() * 0.4, 0.42, i * 0.785 + k, 0.9, 0.5, i % 2 ? '#7fa648' : '#668f3a');
      } else if (kind === 'banana') {
        for (let i = 0; i < 3; i++) {
          const bxx = x + Math.cos(i * 2.1 + k) * 0.9,
            bz = z + Math.sin(i * 2.1 + k) * 0.9,
            h = 1.6 + r() * 1.2;
          B.add(TREES.trunk, '#8c9a5a', M4(bxx, y + h / 2, bz, 0, 0.85, h, 0.85));
          for (let j = 0; j < 7; j++) {
            const q = j * 0.9 + r(),
              l = 1.7 + r() * 0.9,
              p = (u, w, e) => [bxx + Math.cos(q) * u - Math.sin(q) * w, y + h + e, bz + Math.sin(q) * u + Math.cos(q) * w],
              c = ['#8ab04a', '#6f9c3f', '#9aba5a'][j % 3];
            B.quad(p(0, 0, 0), p(l * 0.5, -0.33, 0.75), p(l, 0, 0.25), p(l * 0.5, 0.33, 0.75), c);
          }
        }
      } else {
        const flower = kind === 'trumpet' || kind === 'cassia' || kind === 'flame',
          h = flower ? 2.5 + r() * 1.1 : 3 + r() * 2.6,
          C =
            {
              trumpet: ['#f0a8c4', '#f7c6d8', '#e88fb2', '#8aa45a'],
              cassia: ['#f0cc3a', '#e2b92c', '#7fa648'],
              flame: ['#6f9c3f', '#5e8a35', '#e0522e', '#86a84a'],
            }[kind] || GREEN,
          g = Math.floor(r() * 4),
          cols = flower ? C : [C[g], C[g], C[(g + 1) % 4]];
        B.add(TREES.trunk, '#786450', M4(x, y + h / 2, z, 0, flower ? 0.8 : 1.15, h + 0.6, flower ? 0.8 : 1.15));
        for (let i = 0; i < 2; i++) {
          const a = r() * 6.3;
          const m = new THREE.Matrix4()
            .makeRotationFromEuler(new THREE.Euler(Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7))
            .setPosition(x + Math.sin(a) * -0.6, y + h + 0.3, z + Math.cos(a) * 0.6);
          B.add(TREES.trunk, '#786450', m.multiply(new THREE.Matrix4().makeScale(0.55, 1.8, 0.55)));
        }
        crown(x, y + h + 0.5, z, (flower ? 1.9 : 2.9) * k, (flower ? 1.5 : 2.5) * k, flower ? 8 : 11, cols, r);
      }
    }
    function chunk(ci, cj) {
      const x0 = ci * CH,
        z0 = cj * CH,
        mx = x0 + CH / 2,
        mz = z0 + CH / 2;
      let near = 1e12;
      const cand = [];
      for (let i = 0; i < R.N; i += 5) near = Math.min(near, (mx - R.x[i]) ** 2 + (mz - R.z[i]) ** 2);
      const lim = (Math.sqrt(near) + CH * 1.45) ** 2;
      for (let i = 0; i < R.N; i += 5) if ((mx - R.x[i]) ** 2 + (mz - R.z[i]) ** 2 < lim) cand.push(i);
      const n = NC + 3,
        H = [];
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) H.push(ground(x0 + (a - 1) * CELL, z0 + (b - 1) * CELL, cand));
      const at = (a, b) => H[(a + 1) * n + b + 1],
        P = [],
        N = [],
        C = [],
        U = [],
        I = [],
        c = new THREE.Color(),
        v = new THREE.Vector3(),
        town = col('#9a9482'),
        garden = col('#6f8a45');
      for (let a = 0; a <= NC; a++)
        for (let b = 0; b <= NC; b++) {
          const q = at(a, b),
            x = x0 + a * CELL,
            z = z0 + b * CELL;
          P.push(x, q.y, z);
          U.push(x / 14, z / 14);
          v.set(at(a - 1, b).y - at(a + 1, b).y, 2 * CELL, at(a, b - 1).y - at(a, b + 1).y).normalize();
          N.push(v.x, v.y, v.z);
          const f = lat(Math.floor(x / 60), Math.floor(z / 40));
          c.set(q.y < WATER + 0.5 ? '#7a6a48' : f < 0.35 ? '#8fb545' : f < 0.62 ? '#6f9d3a' : f < 0.8 ? '#b9ad4c' : '#5c8a3c');
          if (RT.tint && q.y > WATER + 0.5 && RT.tint(c, x, z, q)) {
            C.push(c.r, c.g, c.b);
            if (a < NC && b < NC) {
              const i = a * (NC + 1) + b;
              I.push(i, i + 1, i + NC + 1, i + 1, i + NC + 2, i + NC + 1);
            }
            continue;
          }
          if (q.t && q.y > WATER + 0.5) c.lerp(garden, 0.8 * smooth((q.t === 'town' ? 260 - q.D : 110 - q.D) / 40));
          if (CORE(q.s) && q.d < riverAt(q.s) && q.d > -240 && q.y > WATER + 0.5) c.lerp(town, 0.8);
          C.push(c.r, c.g, c.b);
          if (a < NC && b < NC) {
            const i = a * (NC + 1) + b;
            I.push(i, i + 1, i + NC + 1, i + 1, i + NC + 2, i + NC + 1);
          }
        }
      const g = new THREE.BufferGeometry();
      for (const [k, d, m] of [
        ['position', P, 3],
        ['normal', N, 3],
        ['color', C, 3],
        ['uv', U, 2],
      ])
        g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(d), m));
      g.setIndex(I);
      const G = new THREE.Group(),
        gm = new THREE.Mesh(g, MAT.ground);
      gm.receiveShadow = true;
      G.add(gm);
      const r = rng(ci * 991 + cj * 17 + 5),
        B = new Batch();
      T = new Batch();
      const hAt = (x, z) => {
        const fa = (x - x0) / CELL,
          fb = (z - z0) / CELL,
          a = Math.min(NC - 1, Math.floor(fa)),
          b = Math.min(NC - 1, Math.floor(fb)),
          u = fa - a,
          w = fb - b;
        return u + w < 1
          ? at(a, b).y + (at(a + 1, b).y - at(a, b).y) * u + (at(a, b + 1).y - at(a, b).y) * w
          : at(a + 1, b + 1).y +
              (at(a, b + 1).y - at(a + 1, b + 1).y) * (1 - u) +
              (at(a + 1, b).y - at(a + 1, b + 1).y) * (1 - w);
      };
      for (let k = 0; k < 58; k++) {
        const x = x0 + r() * CH,
          z = z0 + r() * CH,
          q = ground(x, z, cand),
          y = hAt(x, z),
          side = Math.sign(q.d);
        if (q.D < (q.t ? 48 : 19) || q.D > 900) continue;
        if ((RT.rural || RT.tint) && q.deep > 0.02 && q.deep <= 0.8) continue;
        if (q.deep > 0.8) {
          if (y < WATER - 1.5 && r() < (RT.tint && z < -600 ? 0.1 : q.d > 0 && q.D > 200 ? 0.16 : 0.3)) boat(B, x, z, r);
          continue;
        }
        if (
          y < WATER + 0.6 ||
          q.pond > 0.05 ||
          (CORE(q.s) && q.d > -240 && r() < 0.75) ||
          streetAt(q.s, side, 3.5) ||
          RT.places.some(p => p.side === side && Math.abs(p.s - q.s) < p.w / 2 + 2 && q.D < 15 + (DEPTH[p.t] || 26)) ||
          RT.inner.some(p => Math.abs(p.s - q.s) < p.w / 2 + 5 && Math.abs(p.d - q.d) < 30) ||
          (RT.over && Math.abs(q.s - RT.over.s) < 16)
        )
          continue;
        const vg = RT.veg ? RT.veg(x, z) : null;
        if (vg != null ? r() > vg : !q.t && !q.isle && q.D < 330 && r() < 0.62) continue; // ruộng lúa để trống
        plant(B, r() < 0.5 ? 'palm' : r() < 0.35 ? 'banana' : 'leaf', x, y - 0.1, z, r);
      }
      if (B.p.length) {
        const m = new THREE.Mesh(B.geo(), MAT.solid);
        m.castShadow = true;
        G.add(m);
      }
      if (T.p.length) {
        const m = new THREE.Mesh(T.geo(), MAT.leaf);
        m.castShadow = true;
        G.add(m);
      }
      T = null;
      return G;
    }

    // ---------- Biển báo ----------
    function signs() {
      const S = [],
        K = RT.K,
        km = s => K.KM0 + s / 1000,
        both = f => {
          for (const dir of [1, -1]) f(dir);
        },
        blue = '#1f4fa3';
      LIMITS.forEach(([s, v], i) => {
        if (i) {
          S.push({ s, dir: 1, limit: v });
          S.push({ s, dir: -1, limit: LIMITS[i - 1][1] });
        }
      });
      for (const c of CAMS) both(dir => S.push({ s: c - dir * 130, dir, text: ['CAMERA', 'ĐO TỐC ĐỘ'], bg: blue }));
      for (const z of ZONES) both(dir => S.push({ s: z.s - dir * 200, dir, text: [z.name.toUpperCase(), '200 m'], bg: blue }));
      for (const s of RT.boards) {
        S.push(
          {
            s,
            dir: 1,
            big: true,
            bg: blue,
            text: ['LONG XUYÊN   ' + Math.round(62 - km(s)), 'CHÂU ĐỐC   ' + Math.round(117 - km(s))],
          },
          { s, dir: -1, big: true, bg: blue, text: ['Ô MÔN   ' + Math.round(km(s) - 21), 'CẦN THƠ   ' + Math.round(km(s))] },
        );
      }
      for (const q of RT.bridges) both(dir => S.push({ s: q.s - dir * (q.L + 26), dir, text: [q.name.toUpperCase()], bg: blue }));
      const st = n => RT.streets.filter(q => q.n === n).map(q => q.s),
        arrow = (s, dir, text, big) => S.push({ s, dir, text, bg: blue, big });
      arrow(K.CTN - 70, 1, ['PHÀ TÂN LỘC →', '← CỜ ĐỎ ĐT 921'], true);
      arrow(K.NTH + 60, -1, ['← PHÀ TÂN LỘC', 'CỜ ĐỎ ĐT 921 →'], true);
      const by = st('Tuyến tránh QL91');
      arrow(by[0] - 120, 1, ['← TUYẾN TRÁNH', '↑ THỐT NỐT'], true);
      arrow(by[1] + 120, -1, ['TUYẾN TRÁNH →', '↑ THỐT NỐT'], true);
      arrow(st('Vào KCN Thốt Nốt')[0] - 90, 1, ['KCN THỐT NỐT →']);
      arrow(K.LT - 190, 1, ['← RẠCH GIÁ QL80', '↑ LONG XUYÊN'], true);
      arrow(K.LT + 100, -1, ['↑ CẦN THƠ', 'RẠCH GIÁ QL80 →'], true);
      arrow(RT.over.s - 330, 1, ['CẦU VÀM CỐNG', 'CAO LÃNH'], true);
      arrow(st('Lê Lợi')[0] - 70, 1, ['LÊ LỢI RÀO CHẮN', 'VÀO CHỢ: NG. THÁI HỌC'], true);
      S.push(
        { s: K.CTN + 64, dir: 1, text: ['PHƯỜNG', 'THỐT NỐT'], bg: blue },
        { s: K.CTN - 66, dir: -1, text: ['PHƯỜNG', 'THUẬN HƯNG'], bg: blue },
        { s: K.CS + 62, dir: 1, text: ['TỈNH', 'AN GIANG'], bg: blue },
        { s: K.CS - 62, dir: -1, text: ['TP CẦN THƠ', 'P. THỐT NỐT'], bg: blue },
      );
      for (let n = Math.ceil(K.KM0 + 0.05); (n - K.KM0) * 1000 < R.len - 20; n++)
        both(dir => S.push({ s: (n - K.KM0) * 1000, dir, km: n }));
      for (const h of RT.halts) both(dir => S.push({ s: h.s, dir, halt: h.n }));
      for (const q of S) for (let n = 0; n < 6 && streetAt(q.s, q.dir, 2.5); n++) q.s -= q.dir * 5;
      return S;
    }
    const haltSign = q =>
      new THREE.Mesh(
        new THREE.PlaneGeometry(1.5, 1.1),
        new THREE.MeshLambertMaterial({
          map: canvasTex(256, 188, (c, W, H) => {
            c.fillStyle = '#1f4fa3';
            c.fillRect(0, 0, W, H);
            c.strokeStyle = '#fff';
            c.lineWidth = 5;
            c.strokeRect(6, 6, W - 12, H - 12);
            c.fillStyle = '#fff';
            c.textAlign = 'center';
            c.font = '800 46px "Barlow Condensed",Arial';
            c.fillText('XE BUÝT', W / 2, 66);
            c.fillRect(24, 84, W - 48, 3);
            c.font = '700 32px "Barlow Condensed",Arial';
            c.fillText(q.halt, W / 2, 136, W - 30);
          }),
        }),
      );
    const kmPost = q =>
      new THREE.Mesh(
        new THREE.PlaneGeometry(0.6, 0.85),
        new THREE.MeshLambertMaterial({
          map: canvasTex(128, 180, (c, W, H) => {
            c.fillStyle = '#f4f2ec';
            c.fillRect(0, 0, W, H);
            c.fillStyle = '#c8271c';
            c.fillRect(0, 0, W, 66);
            c.textAlign = 'center';
            c.fillStyle = '#fff';
            c.font = '700 46px "Barlow Condensed",Arial';
            c.fillText('QL91', W / 2, 49);
            c.fillStyle = '#111';
            c.fillText('KM ' + q.km, W / 2, 132);
          }),
        }),
      );
    const TINTS = [
        '#fbf8f0',
        '#f4ead0',
        '#efe3c2',
        '#e6dfcf',
        '#dbe4df',
        '#cfdbe0',
        '#eed9a4',
        '#e9c9ae',
        '#c7dacb',
        '#f5f1e6',
        '#e3d2b8',
        '#d9d4c8',
        '#bcd2d6',
        '#efdc8a',
        '#dccbd2',
        '#f8f4ea',
      ],
      TIN = ['#8a9aa3', '#9c4a35', '#4f7f95', '#b9bfc2', '#7d4a3a', '#5f8f78'];
    // Khung tọa độ của một công trình: trục z hướng ra đường, trục x sang phải khi nhìn vào mặt tiền
    function frameAt(x, y, z, ry) {
      const c = Math.cos(ry),
        n = Math.sin(ry);
      return { x, y, z, ry, v: (a, h, b) => [x + a * c + b * n, y + h, z - a * n + b * c] };
    }
    const frame = (s, side, d, y = GY) => {
      const p = road(s, side * d);
      return frameAt(p.x, y, p.z, p.h + (side * Math.PI) / 2);
    };
    const bx = (B, f, w, h, d, c, x, y, z) => {
      const p = f.v(x, y, z);
      B.box(w, h, d, c, p[0], p[1], p[2], f.ry);
    };
    // Mảng tường có hoa văn: cell là ô trong bảng mặt tiền, f0..f1 là tầng (0 là trệt), rep là số lần lặp ngang
    function wall(F, f, x0, x1, y0, y1, z, tint, cell, f0 = 0, f1 = 1, rep = 1) {
      // cell là một mảng thì mỗi gian một kiểu
      const w = (x1 - x0) / rep;
      for (let i = 0; i < rep; i++) {
        const o = cell.length ? cell[i] : cell,
          u0 = (o % 8) / 8 + 0.0008,
          v1 = 1 - Math.floor(o / 8) / 5,
          V = q => v1 - 0.2 + q * 0.05 + (q === 4 ? -0.0008 : 0.0004),
          uw = o === 31 ? 0.1075 : 0.1234;
        F.quad(f.v(x0 + i * w, y0, z), f.v(x0 + i * w + w, y0, z), f.v(x0 + i * w + w, y1, z), f.v(x0 + i * w, y1, z), tint, [
          u0,
          V(f0),
          u0 + uw,
          V(f1),
        ]);
      }
    }
    // uv của một mảng vật liệu rộng w, cao h mét
    const mat = (cell, w, h) => {
      const u = (cell % 8) / 8 + 0.001,
        v = 1 - Math.floor(cell / 8) / 5 - 0.199;
      return [u, v, u + 0.123 * Math.min(1, w / 14), v + 0.198 * Math.min(1, h / 14)];
    };
    function shell(F, f, x0, x1, z0, z1, y0, y1, tint, roof = '#a7a096', front = true, skin = 32) {
      // khối nhà: hai hông và lưng có vân tường, z1 là mặt trước
      const S = mat(skin, z1 - z0, y1 - y0),
        T = mat(skin, x1 - x0, y1 - y0),
        c = skin === 32 ? tint : '#ffffff';
      if (front) F.quad(f.v(x0, y0, z1), f.v(x1, y0, z1), f.v(x1, y1, z1), f.v(x0, y1, z1), tint, T);
      F.quad(f.v(x1, y0, z1), f.v(x1, y0, z0), f.v(x1, y1, z0), f.v(x1, y1, z1), c, S);
      F.quad(f.v(x0, y0, z0), f.v(x0, y0, z1), f.v(x0, y1, z1), f.v(x0, y1, z0), c, S);
      F.quad(f.v(x1, y0, z0), f.v(x0, y0, z0), f.v(x0, y1, z0), f.v(x1, y1, z0), c, T);
      if (roof) F.quad(f.v(x0, y1, z1), f.v(x1, y1, z1), f.v(x1, y1, z0), f.v(x0, y1, z0), roof, mat(33, x1 - x0, z1 - z0));
    }
    const tile = c => (c === '#a4452f' || c === '#9c4a35' || c === '#7d4a3a' ? 35 : 34); // mái đỏ là ngói, còn lại là tôn
    function gable(F, f, x0, x1, z0, z1, y, rise, c, over = 0.4, along = false) {
      // mái dốc hai bên; along: nóc chạy ngang song song với đường
      if (along) {
        const m = (z0 + z1) / 2,
          U = mat(tile(c), x1 - x0, (z1 - z0) / 2 + 2);
        F.quad(
          f.v(x0 - over, y - 0.1, z1 + over),
          f.v(x1 + over, y - 0.1, z1 + over),
          f.v(x1 + over, y + rise, m),
          f.v(x0 - over, y + rise, m),
          c,
          U,
        );
        F.quad(
          f.v(x1 + over, y - 0.1, z0 - over),
          f.v(x0 - over, y - 0.1, z0 - over),
          f.v(x0 - over, y + rise, m),
          f.v(x1 + over, y + rise, m),
          c,
          U,
        );
        for (const [x, k] of [
          [x0, 1],
          [x1, -1],
        ]) {
          const a = f.v(x, y, z0),
            b = f.v(x, y, z1),
            q = f.v(x, y + rise, m);
          k > 0 ? F.quad(a, b, q, q, '#e9e2d2') : F.quad(b, a, q, q, '#e9e2d2');
        }
        return;
      }
      const m = (x0 + x1) / 2,
        U = mat(tile(c), z1 - z0, (x1 - x0) / 2 + 1);
      F.quad(
        f.v(x0 - over, y - 0.1, z0 - over),
        f.v(x0 - over, y - 0.1, z1 + over),
        f.v(m, y + rise, z1 + over),
        f.v(m, y + rise, z0 - over),
        c,
        U,
      );
      F.quad(
        f.v(x1 + over, y - 0.1, z1 + over),
        f.v(x1 + over, y - 0.1, z0 - over),
        f.v(m, y + rise, z0 - over),
        f.v(m, y + rise, z1 + over),
        c,
        U,
      );
      for (const [z, k] of [
        [z1, 1],
        [z0, -1],
      ]) {
        const a = f.v(x0, y, z),
          b = f.v(x1, y, z),
          q = f.v(m, y + rise, z);
        k > 0 ? F.quad(a, b, q, q, '#e9e2d2') : F.quad(b, a, q, q, '#e9e2d2');
      }
    }
    const label = (G, f, x, y, z, w, h, text, bg, fg) => {
      const m = textPanel(w, h, text, bg, fg),
        p = f.v(x, y, z);
      m.position.set(...p);
      m.rotation.y = f.ry;
      G.add(m);
    };
    let XE = null; // xe máy đậu: dựng một lần, sau đó chỉ xoay và chép sang chỗ mới
    function moto(B, f, x, z, a, c) {
      if (!XE) {
        const T = new Batch(),
          K = new THREE.BoxGeometry(1, 1, 1),
          W = new THREE.CylinderGeometry(1, 1, 1, 9),
          son = [],
          add = (g, col, X, Y, Z, rx, w, h, l) => {
            const n = T.p.length / 3;
            T.add(
              g,
              col || '#ffffff',
              new THREE.Matrix4().compose(
                new THREE.Vector3(X, Y, Z),
                new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, 0)),
                new THREE.Vector3(w, h, l),
              ),
            );
            if (!col) son.push([n, T.p.length / 3]);
          };
        W.rotateZ(Math.PI / 2);
        for (const q of [0.62, -0.6]) {
          add(W, '#17181a', 0, 0.29, q, 0, 0.09, 0.29, 0.29);
          add(W, '#8f979a', 0, 0.29, q, 0, 0.1, 0.12, 0.12);
        }
        add(K, null, 0, 0.63, -0.3, 0.14, 0.2, 0.24, 0.7);
        add(K, '#17191b', 0, 0.8, -0.2, 0.05, 0.23, 0.09, 0.74);
        add(K, null, 0, 0.66, 0.36, -0.35, 0.3, 0.62, 0.07);
        add(K, '#33383c', 0, 0.44, 0.08, 0, 0.16, 0.12, 0.5);
        add(K, '#6a7074', 0, 0.33, -0.04, 0, 0.2, 0.2, 0.3);
        add(K, '#8f979a', 0, 0.62, 0.52, -0.36, 0.13, 0.66, 0.05);
        add(K, null, 0, 0.98, 0.35, -0.3, 0.22, 0.17, 0.16);
        add(K, '#26282a', 0, 1.04, 0.3, 0, 0.62, 0.04, 0.04);
        add(K, null, 0, 0.6, 0.64, 0.1, 0.12, 0.05, 0.42);
        add(K, '#a3aaad', 0.14, 0.31, -0.42, 0.08, 0.07, 0.08, 0.52);
        add(K, '#b3261c', 0, 0.73, -0.65, 0, 0.13, 0.07, 0.04);
        for (const s of [-0.25, 0.25]) add(K, '#1d1f21', s, 1.19, 0.28, 0, 0.11, 0.08, 0.02);
        const m = new Uint8Array(T.p.length / 3);
        for (const [u, v] of son) m.fill(1, u, v);
        XE = { p: T.p, n: T.n, c: T.c, m };
      }
      const q = f.v(x, 0, z),
        r = f.ry + a,
        C = Math.cos(r),
        S = Math.sin(r),
        k = paintOf(c),
        { p, n, m } = XE;
      for (let i = 0; i < m.length; i++) {
        const e = i * 3;
        B.p.push(q[0] + p[e] * C + p[e + 2] * S, q[1] + p[e + 1], q[2] - p[e] * S + p[e + 2] * C);
        B.n.push(n[e] * C + n[e + 2] * S, n[e + 1], -n[e] * S + n[e + 2] * C);
        m[i] ? B.c.push(k.r, k.g, k.b) : B.c.push(XE.c[e], XE.c[e + 1], XE.c[e + 2]);
        B.t.push(0.99, 0.01);
      }
    }
    function tableSet(B, f, x, z, c, r) {
      bx(B, f, 0.75, 0.05, 0.75, c, x, 0.56, z);
      bx(B, f, 0.1, 0.56, 0.1, '#8b9194', x, 0.28, z);
      for (const [a, b] of [
        [0.75, 0],
        [-0.75, 0],
        [0, 0.75],
      ]) {
        bx(B, f, 0.34, 0.3, 0.34, c, x + a, 0.2, z + b);
        if (r() < 0.4) {
          const p = f.v(x + a, 0, z + b);
          person(B, p[0], p[1] - 0.32, p[2], f.ry + r() * 6, CLOTHES[Math.floor(r() * 7)]);
        }
      }
    }
    function umbrella(B, f, x, z, c) {
      bx(B, f, 0.06, 2.3, 0.06, '#d9dee0', x, 1.15, z);
      const p = f.v(x, 2.35, z);
      B.add(TREES.cone, c, M4(p[0], p[1], p[2], 0, 1.35, 0.55, 1.35));
    }
    function car(B, f, x, z, a, c) {
      const g = frameAt(...f.v(x, 0, z), f.ry + a);
      bx(B, g, 1.8, 0.6, 4.3, c, 0, 0.62, 0);
      bx(B, g, 1.55, 0.55, 2.2, '#1d2930', 0, 1.15, -0.2);
      bx(B, g, 1.5, 0.06, 1.7, c, 0, 1.45, -0.25);
      for (const s of [-1, 1]) for (const q of [-1.35, 1.35]) bx(B, g, 0.2, 0.6, 0.6, '#17181a', s * 0.82, 0.3, q);
    }

    // ---------- Nhà dân ----------
    // kind: 'town' nhà ống san sát, 'cho' dãy phố chợ xã thấp tầng, 'ribbon' nhà ven quốc lộ, 'alley' nhà trong đường ngang
    // ep: nhà thật đo từ bản đồ thì biết trước số tầng, chiều sâu và số gian: { fl, d, rep }
    function house(X, q, f, w, kind, dmax = 99, ep = null) {
      if (RT.keep && RT.lotBad(f, w, Math.min(dmax, 13))) return;
      const { B, F, L } = X,
        bare = q(),
        skin =
          kind === 'cho' ? (bare < 0.8 ? 32 : bare < 0.92 ? 36 : 37) : bare < 0.5 ? 32 : bare < 0.78 ? 33 : bare < 0.93 ? 36 : 37,
        tint = TINTS[Math.floor(q() * TINTS.length)],
        h = w / 2 - 0.06,
        rep = ep ? ep.rep : 1,
        may = q() < (kind === 'city' ? 0.03 : kind === 'ribbon' ? 0.56 : kind === 'alley' ? 0.4 : kind === 'cho' ? 0.24 : 0.12),
        low = ep ? ep.fl < 2 : may;
      if (low) {
        // nhà cấp 4, mái tôn hoặc ngói, có hiên trước
        const back = kind === 'ribbon' && dmax > 90 ? 1 + q() * 4 : 0,
          dep = Math.min(10 + q() * 6, dmax - back),
          H = 3.1 + q() * 0.5,
          shop = q() < 0.45,
          c = TIN[Math.floor(q() * TIN.length)],
          cell = shop ? Math.floor(q() * 24) : 28;
        shell(F, f, -h, h, -back - dep, -back, -0.4, H, tint, null, false, skin);
        wall(F, f, -h, h, 0, H, -back, tint, cell);
        gable(F, f, -h, h, -back - dep, -back + 0.2, H, 1 + w * 0.13, c);
        const o = Math.min(1.8 + q() * 1.4, X.porch ?? 9);
        F.quad(
          f.v(-h - 0.1, 2.65, -back + o),
          f.v(h + 0.1, 2.65, -back + o),
          f.v(h + 0.1, H, -back),
          f.v(-h - 0.1, H, -back),
          c,
          mat(34, w, o),
        );
        for (const x of [-h + 0.1, h - 0.1]) bx(B, f, 0.1, 2.7, 0.1, '#d9dee0', x, 1.35, -back + o - 0.1);
        if (back > 3 && q() < 0.5) {
          bx(B, f, w - 1.6, 0.9, 0.1, '#d8d2c2', 0.7, 0.45, 0);
          if (q() < 0.6) {
            const p = f.v(-h + 1.2, 0, -1.6);
            plant(B, q() < 0.5 ? 'banana' : 'leaf', p[0], p[1] - 1, p[2], q);
          }
        }
      } else {
        let fl =
            kind === 'city'
              ? (u => (u < 0.22 ? 2 : u < 0.52 ? 3 : u < 0.78 ? 4 : u < 0.92 ? 5 : 6 + Math.floor((u - 0.92) * 50)))(q())
              : kind === 'town'
                ? 2 + Math.floor(q() * 2.7)
                : kind === 'cho'
                  ? 1 + Math.floor(0.5 + q() * 1.95)
                  : kind === 'alley'
                    ? 1 + Math.floor(q() * 2.6)
                    : 1 + Math.floor(q() * 2.3),
          dep = Math.min(12 + q() * 5, dmax);
        if (ep) [fl, dep] = [ep.fl, ep.d];
        const fh = 3.4,
          H = fl * fh,
          shop = q() < (kind === 'alley' ? 0.35 : 0.78),
          cell1 = shop ? Math.floor(q() * 24) : 24 + Math.floor(q() * 4),
          cell = rep > 1 ? NT.gian(cell1, rep, 24 + (cell1 % 4)) : cell1;
        shell(F, f, -h, h, -dep, 0, -0.4, H, tint, '#c9c4b8', false, skin);
        wall(F, f, -h, h, 0, Math.min(4, fl) * fh, 0, tint, cell, 0, Math.min(4, fl), rep);
        for (let k = 4; k < fl; k += 3)
          wall(F, f, -h, h, k * fh, Math.min(fl, k + 3) * fh, 0, tint, cell, 1, 1 + Math.min(3, fl - k), rep);
        for (let k = 1; k < fl; k++)
          if (q() < 0.75) {
            bx(B, f, w - 0.3, 0.16, 0.95, '#eeeae0', 0, k * fh + 0.02, 0.45);
            bx(B, f, w - 0.3, 0.08, 0.06, ['#d9dee0', '#5a5f58', '#e9e2cf'][k % 3], 0, k * fh + 0.98, 0.9);
            bx(B, f, 0.06, 0.9, 0.06, '#d9dee0', -h + 0.2, k * fh + 0.5, 0.9);
            bx(B, f, 0.06, 0.9, 0.06, '#d9dee0', h - 0.2, k * fh + 0.5, 0.9);
          }
        bx(B, f, w - 0.1, 0.8, 0.18, tint, 0, H + 0.4, -0.1);
        const top = q();
        if (top < 0.35) {
          shell(F, f, -h, h * 0.1, -dep * 0.7, -dep * 0.25, H, H + 2.6, tint, TIN[Math.floor(q() * 6)]);
        } else if (top < 0.6) {
          const y = H + 1.75;
          gable(F, f, -h, h, -dep, -1.4, y, 0.8, TIN[Math.floor(q() * 6)], 0.1);
          for (const x of [-h + 0.1, h - 0.1])
            for (const z of [-dep + 0.1, -dep * 0.55, -1.5]) bx(B, f, 0.1, 1.75, 0.1, '#8b9194', x, H + 0.88, z);
        }
        if (q() < 0.55) {
          const p = f.v(h * 0.4, H + 1.3, -dep * 0.82);
          B.add(TREES.trunk, '#cfd6da', M4(p[0], p[1], p[2], 0, 3.6, 1.7, 3.6));
        }
        if (shop && q() < 0.6) {
          const c = ['#c43c2f', '#2d6fa8', '#2f8b5b', '#d9a92a', '#8b9aa3'][Math.floor(q() * 5)],
            y = 2.55,
            z = Math.min(2.3, X.porch ?? 9);
          B.quad(f.v(-h, y, z), f.v(h, y, z), f.v(h, y + 0.55, 0.05), f.v(-h, y + 0.55, 0.05), c);
        }
        if (shop && fl > 1 && q() < 0.35) {
          const c = ['#c8271c', '#1f4fa3', '#17803d', '#7a3b8f'][Math.floor(q() * 4)];
          bx(B, f, 0.14, 2.3, 0.8, c, h - 0.25, 5, 0.85);
          L.box(0.16, 1.9, 0.5, '#fff3d6', ...f.v(h - 0.25, 5, 0.85), f.ry);
        }
      }
      if (q() < 0.16) {
        const y = low ? 2.9 : 5.4,
          z = low ? Math.min(1.7, X.porch ?? 9) : 0.3;
        bx(B, f, 0.05, 1.9, 0.05, '#d9dee0', -h + 0.35, y, z);
        bx(B, f, 0.95, 0.62, 0.03, '#d8241c', -h + 0.85, y + 0.62, z);
        const p = f.v(-h + 0.85, y + 0.62, z);
        B.box(0.24, 0.24, 0.05, '#f7d02c', p[0], p[1], p[2], f.ry);
      } // cờ
      if (kind !== 'alley') {
        // đồ đạc trước nhà
        const u = q();
        if (u < 0.3)
          for (let n = 0; n < 1 + q() * 3; n++)
            moto(
              B,
              f,
              -h + 0.8 + n * 0.85,
              1.3 + q() * 0.5,
              q() * 0.5 - 0.25,
              ['#22272b', '#8f1f1b', '#1f3f6e', '#a4a9ad'][Math.floor(q() * 4)],
            );
        else if (u < 0.44) {
          tableSet(B, f, -1, 2.3, q() < 0.5 ? '#2d6fa8' : '#c43c2f', q);
          if (w > 4.6) tableSet(B, f, 1.3, 2.5, '#2d6fa8', q);
          if (q() < 0.5) umbrella(B, f, 0.1, 3.1, ['#c43c2f', '#2d6fa8', '#e2b84a'][Math.floor(q() * 3)]);
        } else if (u < 0.52) {
          bx(B, f, 1.3, 0.95, 0.65, '#dfe4e6', 0, 0.75, 2.4);
          bx(B, f, 1.35, 0.7, 0.7, '#8fb2c4', 0, 1.55, 2.4);
          umbrella(B, f, 0.8, 2.7, '#e2b84a');
          const p = f.v(-0.9, 0, 2);
          person(B, p[0], p[1], p[2], f.ry, CLOTHES[Math.floor(q() * 7)]);
        } // xe bánh mì
        else if (u < 0.6) {
          const p = f.v(q() * 2 - 1, 0, 2.2);
          person(B, p[0], p[1], p[2], q() * 6, CLOTHES[Math.floor(q() * 7)]);
        }
      }
    }
    // ---------- Công trình có tên ----------
    const DEPTH = {
      mart: 126,
      cemetery: 96,
      fire: 44,
      stadium: 128,
      army: 70,
      culture: 58,
      hospital: 92,
      school: 72,
      gov: 66,
      police: 34,
      market: 52,
      pagoda: 62,
      factory: 150,
      gas: 34,
      showroom: 30,
      station: 60,
    };
    const flag = (B, f, x, z, h = 9) => {
      bx(B, f, 0.1, h, 0.1, '#d9dee0', x, h / 2, z);
      bx(B, f, 1.8, 1.2, 0.04, '#d8241c', x + 0.95, h - 0.7, z);
      const p = f.v(x + 0.95, h - 0.7, z + 0.04);
      B.box(0.42, 0.42, 0.04, '#f7d02c', p[0], p[1], p[2], f.ry);
    };
    function fence(B, f, w, gate, c = '#e9e2cf') {
      for (const k of [-1, 1]) {
        const l = (w - gate) / 2,
          m = k * (gate / 2 + l / 2);
        bx(B, f, l, 0.7, 0.25, c, m, 0.35, 0);
        bx(B, f, l, 0.08, 0.1, '#4d5a60', m, 1.9, 0);
        for (let x = -l / 2 + 0.4; x < l / 2; x += 0.8) bx(B, f, 0.06, 1.2, 0.06, '#4d5a60', m + x, 1.3, 0);
        bx(B, f, 0.9, 3, 0.9, c, k * (gate / 2 + 0.3), 1.5, 0);
      }
    }
    function yard(B, f, w, z0, z1, c = '#c9c4b6') {
      const g = /^#(b9ab90|c2bcab|b7a98d|b9b4a2)$/.test(c) ? S : D;
      g.quad(f.v(-w / 2, 0.17, z1), f.v(w / 2, 0.17, z1), f.v(w / 2, 0.17, z0), f.v(-w / 2, 0.17, z0), c, [
        0,
        0,
        w / (g === S ? 4 : 11),
        (z1 - z0) / (g === S ? 4 : 11),
      ]);
    }
    function campus(X, f, w, dep, fl, cell, tint, roof, z) {
      const { F } = X,
        H = fl * 3.6,
        h = w / 2;
      shell(F, f, -h, h, z - dep, z, -0.4, H, tint, roof ? null : '#a7a096', false);
      wall(F, f, -h, h, 0, H, z, tint, cell, 0, Math.min(4, fl), Math.max(1, Math.round(w / 8)));
      if (roof) gable(F, f, -h, h, z - dep, z, H, 2.6, roof, 0.7, true);
      return H;
    }
    function shade(B, f, x, z, r, kind = 'leaf') {
      const p = f.v(x, 0, z);
      plant(B, kind, p[0], p[1], p[2], r);
    }
    const LM = {
      bank(X, f, w, n) {
        const { B, F, L, G } = X,
          h = w / 2 - 0.06,
          fl = 3,
          H = 11;
        shell(F, f, -h, h, -15, 0, -0.4, H, '#e6eaec', '#a7a096', false);
        wall(F, f, -h, h, 0, H, 0, '#ffffff', 31, 0, fl, Math.max(1, Math.round(w / 6)));
        for (const x of [-h, h]) bx(B, f, 0.5, H + 0.8, 0.5, '#dfe5e8', x, H / 2 + 0.4, 0.1);
        bx(B, f, w, 0.3, 1.6, '#dfe5e8', 0, 3.25, 0.7);
        bx(B, f, w, 0.9, 0.3, '#dfe5e8', 0, H + 0.4, 0);
        label(G, f, 0, 4.25, 0.42, w - 0.5, 1.5, n, '#1d3f66');
        bx(B, f, w - 1, 0.16, 1.4, '#b9b4a6', 0, 0.22, 0.8);
        L.box(w - 1, 0.06, 0.3, '#fff3d6', ...f.v(0, 3.05, 0.8), f.ry);
        moto(B, f, -h + 1, 2.6, 0.1, '#22272b');
        moto(B, f, -h + 1.9, 2.6, 0, '#8f1f1b');
      },
      atm(X, f, w, n) {
        const { B, F, G, L } = X;
        shell(F, f, -2, 2, -3, 0, -0.4, 3, '#dfe5e8', '#8f959a', false);
        wall(F, f, -2, 2, 0, 3, 0, '#ffffff', 31, 0, 1);
        label(G, f, 0, 3.45, 0.1, 4, 0.9, n, '#1d3f66');
        L.box(3, 0.06, 0.2, '#fff3d6', ...f.v(0, 2.9, 0.3), f.ry);
      },
      shop(X, f, w, n) {
        const { B, F, L, G } = X,
          h = w / 2 - 0.06;
        shell(F, f, -h, h, -18, 0, -0.4, 7, '#e9ecec', '#a7a096', false);
        wall(F, f, -h, h, 0, 4, 0, '#ffffff', 31, 0, 1, Math.max(1, Math.round(w / 6)));
        wall(F, f, -h, h, 4, 7, 0, '#dfe5e8', 31, 1, 2, Math.max(1, Math.round(w / 6)));
        const bg = ['#7a2230', '#1c5c46', '#3a3f7a'][Math.floor(hash(n.length, w | 0) * 3)];
        label(G, f, 0, 5.4, 0.4, w - 0.3, 2.3, n, bg);
        bx(B, f, w - 0.2, 2.5, 0.3, '#f1efe8', 0, 5.4, 0.2);
        L.box(w - 1, 0.08, 0.3, '#fff7e6', ...f.v(0, 4.05, 0.7), f.ry);
        for (let i = 0; i < w / 1.3; i++) moto(B, f, -h + 1 + i * 1, 2.5, 0, ['#22272b', '#8f1f1b', '#1f3f6e', '#a4a9ad'][i % 4]);
      },
      pharm(X, f, w, n) {
        const { B, F, G } = X,
          h = w / 2 - 0.06;
        shell(F, f, -h, h, -13, 0, -0.4, 7, '#f2efe6', '#a7a096', false);
        wall(F, f, -h, h, 0, 7, 0, '#ffffff', 4, 0, 2);
        label(G, f, 0, 3.25, 0.3, w - 0.2, 0.95, n, '#17803d');
        moto(B, f, 0, 2.2, 0.2, '#1f3f6e');
      },
      eat(X, f, w, n) {
        const { B, F, G, L } = X,
          h = w / 2 - 0.1,
          r = rng((w * 7) | 0);
        shell(F, f, -h, h, -14, -7, -0.4, 3.2, '#ece4d2', null);
        gable(F, f, -h, h, -14, 1, 3.3, 1.2, '#9c4a35', 0.3, true);
        for (const x of [-h, 0, h]) bx(B, f, 0.14, 3.2, 0.14, '#8b9194', x, 1.6, 0.6);
        label(G, f, 0, 3.7, 1.5, w - 0.6, 1, n, '#8f1f1b', '#ffe27a');
        for (let x = -h + 1.3; x < h; x += 2.4) for (const z of [-1.4, -4.4]) tableSet(B, f, x, z, '#2d6fa8', r);
        L.box(w - 2, 0.06, 0.2, '#fff3d6', ...f.v(0, 3, -2), f.ry);
      },
      gas(X, f, w, n) {
        const { B, F, G, L } = X;
        yard(B, f, w, -26, 6.6, '#8b8a86');
        shell(F, f, -w / 2 + 2, w / 2 - 2, -24, -17, 0, 3.6, '#eef0ee', '#a7a096', false);
        wall(F, f, -w / 2 + 2, w / 2 - 2, 0, 3.6, -17, '#ffffff', 31, 0, 1, 4);
        bx(B, f, w - 8, 0.7, 11, '#f4f4f0', 0, 5.6, -6);
        bx(B, f, w - 7.8, 0.35, 11.2, '#1f4fa3', 0, 5.25, -6);
        for (const x of [-8, 8]) for (const z of [-9, -3]) bx(B, f, 0.4, 5.2, 0.4, '#dfe4e6', x, 2.6, z);
        for (const x of [-8, 0, 8]) {
          bx(B, f, 2.6, 0.2, 1.2, '#c9c4b6', x, 0.28, -6);
          bx(B, f, 0.9, 1.8, 0.6, '#f4f4f0', x, 1.2, -6);
          bx(B, f, 0.92, 0.5, 0.62, '#1f4fa3', x, 1.7, -6);
        }
        L.box(w - 12, 0.08, 3, '#fff7e6', ...f.v(0, 5.05, -6), f.ry);
        label(G, f, 0, 5.6, -0.38, 9, 0.62, n, '#1f4fa3');
        bx(B, f, 0.3, 6, 0.3, '#dfe4e6', w / 2 - 1.5, 3, 3);
        label(G, f, w / 2 - 1.5, 5.4, 3.2, 2.6, 1, n, '#c8271c');
        const p = f.v(3, 0.2, -4.4);
        person(B, p[0], p[1], p[2], f.ry, '#2f6fb0');
        moto(B, f, 1.4, -4.4, 1.5, '#8f1f1b');
      },
      hospital(X, f, w, n) {
        const { B, F, G, L } = X,
          r = rng(91);
        yard(B, f, w, -88, 0, '#aaa79c');
        fence(B, f, w, 12);
        bx(B, f, 15, 1.7, 0.9, '#f4f4f0', 0, 5.1, 0);
        for (const x of [-6.6, 6.6]) bx(B, f, 0.9, 5, 0.9, '#f4f4f0', x, 2.5, 0);
        label(G, f, 0, 5.1, 0.5, 14.6, 1.4, n, '#0f5e8c');
        const H = campus(X, f, 56, 17, 4, 30, '#fbf6e2', null, -34);
        campus(X, f, 14, 40, 4, 30, '#f3f0e6', null, -46.5 + 0);
        campus(X, f, 60, 14, 3, 30, '#fbf6e2', '#9c4a35', -70);
        label(G, f, 0, H + 1.4, -33.6, 34, 2.5, n, '#0f5e8c');
        bx(B, f, 34.6, 2.9, 0.4, '#e9ecec', 0, H + 1.4, -34);
        bx(B, f, 16, 0.5, 9, '#e9ecec', 0, 3.8, -30);
        for (const x of [-7, 7]) bx(B, f, 0.5, 3.6, 0.5, '#e9ecec', x, 1.8, -26.5);
        label(G, f, 0, 4.45, -25.4, 9, 0.9, 'CẤP CỨU', '#c8271c');
        const p = f.v(0, H - 1.8, -33.7);
        B.box(1, 3, 0.3, '#17803d', p[0], p[1], p[2], f.ry).box(3, 1, 0.3, '#17803d', p[0], p[1], p[2], f.ry);
        {
          const g = frameAt(...f.v(12, 0, -20), f.ry + 1.2);
          bx(B, g, 2, 1.7, 5.2, '#f7f7f4', 0, 1.25, 0);
          bx(B, g, 2.04, 0.3, 5.24, '#c8271c', 0, 1, 0);
          bx(B, g, 1.7, 0.6, 0.1, '#1d2930', 0, 1.6, 2.6);
          bx(B, g, 1.2, 0.2, 0.4, '#1f5fd8', 0, 2.2, 1);
        }
        for (const x of [-26, -18, 20, 30]) {
          shade(B, f, x, -9, r);
          car(B, f, x + 4, -16, 0.1, ['#e9e9e6', '#22272b', '#8f1f1b'][Math.floor(r() * 3)]);
        }
        for (let i = 0; i < 14; i++) moto(B, f, -30 + i, -4, 0, ['#22272b', '#8f1f1b', '#1f3f6e', '#a4a9ad'][i % 4]);
        for (let i = 0; i < 9; i++) {
          const q = f.v(-10 + r() * 20, 0.17, -3 - r() * 18);
          person(B, q[0], q[1], q[2], r() * 6, CLOTHES[Math.floor(r() * 7)]);
        }
        flag(B, f, -9, -24);
      },
      school(X, f, w, n) {
        const { B, G } = X,
          r = rng(w),
          tint = '#ffe08a';
        yard(B, f, w, -70, 0, '#b9ab90');
        fence(B, f, w, 8, '#e8c766');
        bx(B, f, 11.5, 1.4, 0.8, '#e8c766', 0, 4.4, 0);
        for (const x of [-5, 5]) bx(B, f, 0.9, 4.6, 0.9, '#e8c766', x, 2.3, 0);
        label(G, f, 0, 4.4, 0.45, 11.2, 1.15, n, '#1f4fa3');
        campus(X, f, w - 10, 9, 3, 29, tint, '#a4452f', -48);
        for (const k of [-1, 1]) {
          const g = frameAt(...f.v(k * (w / 2 - 6), 0, -29), f.ry - (k * Math.PI) / 2);
          campus(X, g, 28, 8, 2, 29, tint, '#a4452f', 4);
        }
        flag(B, f, 0, -38, 10);
        for (const x of [-w / 4, w / 4]) for (const z of [-12, -30]) shade(B, f, x, z, r, 'flame');
        for (let i = 0; i < 10; i++) {
          const q = f.v(-8 + r() * 16, 0.17, -4 - r() * 26);
          person(B, q[0], q[1], q[2], r() * 6, '#f7f7f4');
        }
      },
      bigschool(X, f, w, n) {
        const { B, G } = X;
        yard(B, f, w, -34, 6, '#b9ab90');
        const H = campus(X, f, w, 9, 3, 29, '#ffe08a', '#a4452f', -8);
        campus(X, f, w * 0.5, 9, 3, 29, '#ffe08a', '#a4452f', -26);
        label(G, f, 0, H - 0.2, -7.4, w * 0.6, 1.5, n, '#1f4fa3');
        flag(B, f, 0, 3, 10);
      },
      gov(X, f, w, n) {
        const { B, G } = X,
          r = rng(w * 3);
        yard(B, f, w, -62, 0, '#c2bcab');
        fence(B, f, w, 9, '#e9dfc4');
        label(G, f, -8.6, 1.9, 0.5, 6.4, 1.5, n, '#8f1f1b', '#ffe27a');
        bx(B, f, 6.8, 2.2, 0.7, '#e9dfc4', -8.6, 1.3, 0.1);
        const H = campus(X, f, w - 16, 14, 4, 30, '#fff0c4', null, -30);
        bx(B, f, 12, 0.8, 5, '#f4ead0', 0, 7.6, -28);
        for (const x of [-5, -1.8, 1.8, 5]) bx(B, f, 0.6, 7.2, 0.6, '#f4ead0', x, 3.6, -26);
        label(G, f, 0, H + 0.9, -29.6, w * 0.5, 1.7, n, '#8f1f1b', '#ffe27a');
        flag(B, f, 0, -14, 12);
        for (const x of [-18, -12, 12, 18]) shade(B, f, x, -12, r, 'areca');
        car(B, f, 14, -20, 1.5, '#22272b');
        car(B, f, 14, -23, 1.5, '#e9e9e6');
      },
      police(X, f, w, n) {
        const { B, G } = X;
        yard(B, f, w, -30, 0);
        fence(B, f, w, 6, '#e8c766');
        const H = campus(X, f, w - 5, 11, 3, 30, '#ffe08a', null, -9);
        label(G, f, 0, H + 0.8, -8.6, w - 6, 1.5, n, '#8f1f1b', '#ffe27a');
        flag(B, f, -7, -4);
        car(B, f, 7, -4.5, 1.57, '#f4f4f0');
        moto(B, f, 3, -5, 0, '#f4f4f0');
      },
      showroom(X, f, w, n) {
        const { B, F, G, L } = X,
          h = w / 2 - 1;
        yard(B, f, w, -26, 0, '#a7a6a0');
        shell(F, f, -h, h, -26, -7, -0.2, 8, '#eef0f0', '#8f959a', false);
        wall(F, f, -h, h, 0, 6, -7, '#ffffff', 31, 0, 2, 5);
        bx(B, f, w - 1, 2.1, 0.6, '#23282b', 0, 7, -6.9);
        label(G, f, 0, 7, -6.5, w - 6, 1.6, n, '#23282b');
        L.box(w - 6, 0.08, 0.4, '#fff7e6', ...f.v(0, 5.7, -6.2), f.ry);
        ['#8f1f1b', '#e9e9e6', '#1f3f6e', '#22272b', '#a4a9ad'].forEach((c, i) => car(B, f, -h + 5 + i * 6.6, -2.6, 0.5, c));
      },
      factory(X, f, w, n) {
        const { B, F, G, L } = X,
          r = rng(w + n.length);
        yard(B, f, w, -30, 0, '#a2a097');
        fence(B, f, w, 12, '#dfe4e6');
        bx(B, f, 16, 1.9, 1, '#e9ecec', 0, 6, 0);
        for (const x of [-7, 7]) bx(B, f, 0.8, 6, 0.8, '#e9ecec', x, 3, 0);
        label(G, f, 0, 6, 0.55, 15.6, 1.5, n, '#1d3f66');
        campus(X, f, 26, 12, 2, 30, '#eef2f4', null, -14);
        const c = ['#3f78a0', '#8a9aa3', '#4f8f78'][n.length % 3];
        for (let k = 0; k < 3; k++) {
          const z1 = -32 - k * 38,
            z0 = z1 - 34;
          shell(F, f, -w / 2 + 4, w / 2 - 4, z0, z1, -0.4, 9, '#e3e8ea', null);
          for (let j = 0; j < 3; j++) {
            const a = -w / 2 + 4 + (j * (w - 8)) / 3;
            gable(F, f, a, a + (w - 8) / 3, z0, z1, 9, 2.6, c, 0.3);
          }
        }
        for (const x of [-w / 3, w / 3]) {
          const p = f.v(x, 7, -26);
          B.add(TREES.trunk, '#d9dee0', M4(p[0], p[1], p[2], 0, 11, 14, 11));
        }
        for (let i = 0; i < 2; i++) {
          const g = frameAt(...f.v(18 + i * 5, 0, -18), f.ry);
          bx(B, g, 2.4, 2.5, 7, ['#c9d4c6', '#b9c4cc'][i], 0, 2.1, -1);
          bx(B, g, 2.3, 2, 2, '#1f5fa8', 0, 1.6, 3.8);
          bx(B, g, 2.2, 0.6, 8, '#26292b', 0, 0.7, 0);
        }
        for (let x = -w / 2 + 4; x < w / 2; x += 9) if (Math.abs(x) > 10) shade(B, f, x, -4, r, 'areca');
      },
      market(X, f, w, n) {
        const { B, F, G, L } = X,
          r = rng(w * 5),
          h = w / 2;
        yard(B, f, w, -50, 5.5, '#a59d8c');
        for (const x of [-h * 0.5, h * 0.5]) {
          gable(F, f, x - h * 0.47, x + h * 0.47, -46, -8, 6.2, 3, '#9c4a35', 0.8);
          for (let z = -44; z < -8; z += 8) for (const k of [-1, 1]) bx(B, f, 0.3, 6.2, 0.3, '#c9c4b6', x + k * h * 0.44, 3.1, z);
        }
        bx(B, f, w * 0.6, 1.9, 0.5, '#e9e2cf', 0, 7.4, -7.4);
        label(G, f, 0, 7.4, -7.1, w * 0.58, 1.6, n, '#8f1f1b', '#ffe27a');
        L.box(w - 8, 0.08, 0.3, '#fff3d6', ...f.v(0, 5.6, -12), f.ry);
        for (let x = -h + 2; x < h - 1; x += 2.9)
          for (const z of [-15, -10, -5, -0.5, 3]) {
            if (r() < 0.22) continue;
            const c = ['#7fa63a', '#d8b43a', '#c8503a', '#c9d6da', '#8a5aa0', '#e2894a'][Math.floor(r() * 6)];
            bx(B, f, 1.9, 0.6, 1.2, '#8a6a45', x, 0.47, z);
            for (let k = 0; k < 3; k++) bx(B, f, 0.5, 0.2, 0.9, k % 2 ? c : '#f1efe8', x - 0.6 + k * 0.6, 0.87, z);
            if (r() < 0.6 && z > -8)
              umbrella(B, f, x + 0.7, z - 0.7, ['#c43c2f', '#2d6fa8', '#e2b84a', '#2f8b5b'][Math.floor(r() * 4)]);
            if (r() < 0.75) {
              const p = f.v(x, 0.17, z - 1.1);
              person(B, p[0], p[1], p[2], f.ry, CLOTHES[Math.floor(r() * 7)]);
            }
            if (r() < 0.4) {
              const p = f.v(x + 1.2, 0.17, z + 1.3);
              person(B, p[0], p[1], p[2], f.ry + 3, CLOTHES[Math.floor(r() * 7)]);
            }
          }
        for (let i = 0; i < 12; i++) moto(B, f, -h + 2 + r() * (w - 4), 4.9, r() - 0.5, ['#22272b', '#8f1f1b', '#1f3f6e'][i % 3]);
      },
      hall(X, f, w, n) {
        const { B, F, G, L } = X,
          H = campus(X, f, w, 40, 2, 30, '#fff0c4', null, 0);
        gable(F, f, -w / 2, w / 2, -40, 0, H, 5, '#a4452f', 1.6, true);
        label(G, f, 0, H + 2.2, 1.9, w * 0.6, 3, n, '#8f1f1b', '#ffe27a');
        bx(B, f, w * 0.62, 3.4, 0.5, '#e9e2cf', 0, H + 2.2, 1.6);
        L.box(w - 6, 0.1, 0.5, '#fff3d6', ...f.v(0, 3.4, 0.8), f.ry);
      },
      post(X, f, w, n) {
        const { G } = X,
          H = campus(X, f, w, 12, 3, 30, '#fff7dc', null, 0);
        label(G, f, 0, H + 1, 0.3, w - 1, 1.8, n, '#1f4fa3', '#ffe27a');
      },
      pagoda(X, f, w, n) {
        const { B, F, G } = X,
          r = rng(w * 9),
          tile = '#a4452f';
        yard(B, f, w, -58, 0, '#b7a98d');
        fence(B, f, w, 11, '#e8c766');
        for (const [x, h, ww] of [
          [0, 5.4, 4.6],
          [-4.7, 4, 3],
          [4.7, 4, 3],
        ]) {
          bx(B, f, ww + 0.6, 0.5, 1.2, '#c9872f', x, h - 0.3, 0);
          hip(F, f, x, -0.2, ww + 1.8, 2.8, h, 1.5, tile);
        }
        for (const x of [-6.3, -2.6, 2.6, 6.3]) bx(B, f, 0.7, 4.2, 0.8, '#e8c766', x, 2.1, 0);
        if (n !== 'CHÙA') label(G, f, 0, 4.9, 0.65, 4.4, 0.75, n, '#8f1f1b', '#ffe27a');
        else label(G, f, 0, 4.9, 0.65, 2.6, 0.75, n, '#8f1f1b', '#ffe27a');
        hallOf(X, f, -32, 20, 14, tile);
        for (const x of [-w / 2 + 4, w / 2 - 4]) for (const z of [-8, -20]) shade(B, f, x, z, r);
      },
      pagoda2(X, f, w, n) {
        const { G } = X;
        hallOf(X, f, -8, 20, 14, '#a4452f');
        label(G, f, 0, 4.9, 1.4, 11, 1, n, '#8f1f1b', '#ffe27a');
      },
      mart(X, f, w, n) {
        const { B, F, L, G } = X,
          r = rng(31),
          h = 35;
        yard(B, f, w, -122, 0, '#a5a39c');
        fence(B, f, w, 40, '#dfe4e6'); // siêu thị 2 tầng, bãi xe rộng phía trước
        shell(F, f, -h, h, -98, -50, -0.4, 11, '#eef1f2', '#a7a096', false);
        wall(F, f, -h, h, 0, 5, -50, '#ffffff', 31, 0, 1, 9);
        wall(F, f, -h, h, 5, 11, -50, '#dfe5e8', 30, 1, 2, 8);
        bx(B, f, w - 12, 2.6, 0.8, '#1c5c46', 0, 9.6, -49.6);
        label(G, f, 0, 9.6, -49.1, 44, 2.3, n, '#1c5c46');
        bx(B, f, 26, 0.5, 8, '#dfe5e8', 0, 5.2, -46);
        for (const x of [-12, -4, 4, 12]) bx(B, f, 0.5, 5, 0.5, '#dfe5e8', x, 2.5, -42.5);
        L.box(24, 0.1, 0.6, '#fff7e6', ...f.v(0, 4.85, -44), f.ry);
        bx(B, f, 0.7, 11, 0.7, '#dfe4e6', -w / 2 + 5, 5.5, -4);
        label(G, f, -w / 2 + 5, 9.6, -3.5, 6, 3, 'CO.OPMART', '#1c5c46');
        gable(F, f, -h + 2, -6, -34, -16, 2.6, 0.9, '#8a9aa3', 0.3, true);
        for (let x = -h + 3; x < -6; x += 6) for (const z of [-33, -17]) bx(B, f, 0.12, 2.6, 0.12, '#8b9194', x, 1.3, z);
        for (let i = 0; i < 24; i++)
          moto(B, f, -h + 3 + i * 1.1, i % 2 ? -30 : -21, 0, ['#22272b', '#8f1f1b', '#1f3f6e', '#a4a9ad'][i % 4]);
        for (let i = 0; i < 7; i++)
          if (r() < 0.8) car(B, f, 6 + i * 4.2, -26, 0, ['#e9e9e6', '#22272b', '#a4a9ad', '#8f1f1b', '#1f3f6e'][i % 5]);
        for (const x of [-h, -14, 14, h]) shade(B, f, x, -6, r, 'areca');
        for (let i = 0; i < 9; i++) {
          const p = f.v(-12 + r() * 24, 0.17, -8 - r() * 32);
          person(B, p[0], p[1], p[2], r() * 6, CLOTHES[Math.floor(r() * 7)]);
        }
      },
      cemetery(X, f, w) {
        const { B, G } = X,
          r = rng(12);
        yard(B, f, w, -90, 0, '#b9b4a2');
        fence(B, f, w, 9, '#e9dfc4');
        bx(B, f, 13, 1.5, 0.9, '#e9dfc4', 0, 5, 0);
        for (const x of [-5.6, 5.6]) bx(B, f, 1.1, 5.2, 1.1, '#e9dfc4', x, 2.6, 0);
        label(G, f, 0, 5, 0.5, 12.6, 1.25, 'NGHĨA TRANG LIỆT SĨ', '#8f1f1b', '#ffe27a');
        bx(B, f, 12, 0.5, 12, '#d8d2c2', 0, 0.4, -46);
        bx(B, f, 7, 0.5, 7, '#e9e2cf', 0, 0.9, -46);
        bx(B, f, 2.2, 14, 2.2, '#e9e2cf', 0, 8, -46);
        bx(B, f, 1.4, 1.4, 0.3, '#d8241c', 0, 13, -44.8);
        label(G, f, 0, 7, -44.85, 1.7, 5.4, 'TỔ QUỐC GHI CÔNG', '#8f1f1b', '#ffe27a');
        for (let x = -w / 2 + 6; x < w / 2 - 4; x += 3.4)
          for (let z = -84; z < -10; z += 5.5) {
            if (Math.abs(x) < 9 && z > -62) continue;
            bx(B, f, 1.3, 0.55, 2.4, '#e4dfd2', x, 0.4, z);
            bx(B, f, 1, 0.9, 0.16, '#c9c2b0', x, 1, z - 1.1);
          }
        for (const x of [-7, 7]) for (let z = -36; z < -4; z += 8) shade(B, f, x, z, r, 'areca');
      },
      fire(X, f, w, n) {
        const { B, F, G } = X;
        yard(B, f, w, -40, 0, '#a5a39c');
        fence(B, f, w, 20, '#e8c766');
        const H = campus(X, f, w - 6, 13, 3, 30, '#ffe9b0', null, -18);
        for (let i = 0; i < 4; i++) bx(B, f, 5, 4, 0.2, '#c8271c', -13 + i * 6, 2.1, -17.8);
        label(G, f, 0, H + 0.9, -17.6, w * 0.6, 1.6, n, '#8f1f1b', '#ffe27a');
        flag(B, f, 13, -8);
        for (const x of [-10, -3]) {
          const g = frameAt(...f.v(x, 0, -10), f.ry);
          bx(B, g, 2.4, 1.5, 7, '#d0281c', 0, 1.5, -0.5);
          bx(B, g, 2.35, 1.9, 2, '#d0281c', 0, 1.8, 3.2);
          bx(B, g, 2.1, 0.8, 0.08, '#1d2930', 0, 2.2, 4.22);
          bx(B, g, 0.9, 0.16, 5.6, '#d9dee0', 0, 2.5, -0.8);
          bx(B, g, 1.4, 0.2, 0.4, '#1f5fd8', 0, 2.85, 3.2);
          bx(B, g, 2.2, 0.6, 7.6, '#26292b', 0, 0.6, 0);
        }
      },
      army(X, f, w, n) {
        const { B, G } = X,
          r = rng(44);
        yard(B, f, w, -66, 0, '#aeab98');
        fence(B, f, w, 9, '#d9cf9a');
        bx(B, f, 11.5, 1.3, 0.8, '#d9cf9a', 0, 4.4, 0);
        for (const x of [-5, 5]) bx(B, f, 0.9, 4.6, 0.9, '#d9cf9a', x, 2.3, 0);
        label(G, f, 0, 4.4, 0.45, 11.2, 1.05, n, '#8f1f1b', '#ffe27a');
        campus(X, f, w - 14, 11, 3, 30, '#f0e2a0', '#a4452f', -34);
        flag(B, f, 0, -16, 11);
        for (const x of [-20, -11, 11, 20]) shade(B, f, x, -9, r, x % 2 ? 'leaf' : 'areca');
      },
      stadium(X, f, w, n) {
        const { B, F, G } = X,
          h = w / 2;
        yard(B, f, w, -14, 0, '#b3ae9f');
        fence(B, f, w, 12, '#dfe4e6');
        bx(B, f, 16, 1.8, 1, '#dfe4e6', 0, 5.8, 0);
        for (const x of [-7, 7]) bx(B, f, 0.9, 6, 0.9, '#dfe4e6', x, 3, 0);
        label(G, f, 0, 5.8, 0.55, 15.6, 1.4, n, '#1f4fa3'); // sân cỏ, khán đài, đèn
        D.quad(
          f.v(-h + 5, 0.12, -16),
          f.v(h - 5, 0.12, -16),
          f.v(h - 5, 0.12, -122),
          f.v(-h + 5, 0.12, -122),
          '#6f9a3c',
          [0, 0, 9, 9],
        );
        const ln = (x0, x1, z0, z1) =>
          B.quad(f.v(x0, 0.18, z1), f.v(x1, 0.18, z1), f.v(x1, 0.18, z0), f.v(x0, 0.18, z0), '#f4f4ee');
        ln(-h + 12, h - 12, -40.2, -40);
        ln(-h + 12, h - 12, -112.2, -112);
        ln(-h + 12, -h + 12.2, -112, -40);
        ln(h - 12.2, h - 12, -112, -40);
        ln(-0.1, 0.1, -112, -40);
        for (const k of [-1, 1])
          for (const [x, y, ww, hh] of [
            [0, 2.4, 7.4, 0.14],
            [-3.6, 1.2, 0.14, 2.4],
            [3.6, 1.2, 0.14, 2.4],
          ])
            bx(B, frameAt(...f.v(k * (h - 12), 0, -76), f.ry + Math.PI / 2), ww, hh, 0.14, '#ffffff', x, y, 0);
        for (let i = 0; i < 6; i++) bx(B, f, 56, 0.6, 1.3, i % 2 ? '#c9c4b6' : '#d9d4c6', 0, 0.5 + i * 0.6, -22 - i * -0.95);
        gable(F, f, -29, 29, -23, -14.5, 7.4, 0.9, '#4f7f95', 0.4, true);
        for (let x = -28; x <= 28; x += 8) bx(B, f, 0.25, 7.4, 0.25, '#8b9194', x, 3.7, -15);
        for (const x of [-h + 8, h - 8])
          for (const z of [-30, -118]) {
            bx(B, f, 0.4, 18, 0.4, '#9aa3a8', x, 9, z);
            bx(B, f, 3.4, 1.6, 0.3, '#e9ecec', x, 18, z);
          }
      },
      culture(X, f, w, n) {
        const { B, F, G, L } = X,
          r = rng(w | 0),
          q = Math.min(w - 8, 46);
        yard(B, f, w, -52, 0, '#c2bcab');
        fence(B, f, w, 10, '#dfe4e6');
        const H = campus(X, f, q, 26, 2, 30, '#f6e6c8', null, -20);
        gable(F, f, -q / 2, q / 2, -46, -20, H + 0.2, 3, '#4f7f95', 0.8, true);
        bx(B, f, q * 0.7, 1, 5, '#e9ecec', 0, 6.6, -17.5);
        for (let x = -q * 0.3; x <= q * 0.31; x += q * 0.15) bx(B, f, 0.6, 6.2, 0.6, '#e9ecec', x, 3.1, -15.5);
        label(G, f, 0, H - 0.9, -19.4, q * 0.8, 1.5, n, '#1f4fa3');
        flag(B, f, -w / 2 + 5, -5);
        for (const x of [-w / 2 + 9, w / 2 - 6]) shade(B, f, x, -8, r, 'cassia');
        for (let i = 0; i < 8; i++) moto(B, f, w / 2 - 14 + i, -13, 0, ['#22272b', '#8f1f1b', '#1f3f6e'][i % 3]);
      },
      flats(X, f, w, n) {
        const { B, G } = X,
          H1 = campus(X, f, w, 15, 4, 30, '#f2ead6', null, 0);
        const g = frameAt(f.x, f.y + H1, f.z, f.ry);
        campus(X, g, w, 15, 2, 30, '#f2ead6', null, 0);
        label(G, g, 0, 8.3, 0.3, w * 0.6, 1.8, n, '#1d3f66');
        for (let x = -w / 2 + 3; x < w / 2; x += 6.5)
          for (let y = 3.4; y < 21; y += 3.6) bx(B, f, 4, 0.9, 1.1, '#dcd4c0', x, y + 0.4, 0.5);
      },
      church(X, f) {
        const { B, F } = X;
        shell(F, f, -7, 7, -34, 0, -0.4, 9, '#f6efdd', null);
        gable(F, f, -7, 7, -34, 0, 9, 6, '#a4452f');
        shell(F, f, -2.6, 2.6, -2.6, 2.6, -0.4, 21, '#f6efdd', null);
        hip(F, f, 0, 0, 6, 6, 21, 8, '#7d4a3a');
        bx(B, f, 0.3, 3, 0.3, '#e9e2cf', 0, 30, 0);
        bx(B, f, 1.7, 0.3, 0.3, '#e9e2cf', 0, 30.4, 0);
        for (const y of [8, 15]) bx(B, f, 1.4, 3, 0.1, '#46596a', 0, y, 2.65);
      },
    };
    // Mái bốn góc, đầu đao hơi cong lên
    function hip(F, f, x, z, w, d, y, rise, c) {
      const U = mat(35, w, rise + d / 2),
        a = w / 2,
        b = d / 2,
        k = Math.min(a, b) * 0.45,
        P = [
          [-a, b],
          [a, b],
          [a, -b],
          [-a, -b],
        ].map(([p, q]) => f.v(x + p, y + rise * 0.16, z + q)),
        M = [
          [-a + k, b - k],
          [a - k, b - k],
          [a - k, -b + k],
          [-a + k, -b + k],
        ].map(([p, q]) => f.v(x + p, y + rise * 0.42, z + q)),
        t1 = f.v(x - Math.max(0, a - b) * 0.8, y + rise, z),
        t2 = f.v(x + Math.max(0, a - b) * 0.8, y + rise, z);
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4,
          m = f.v(x + [0, a, 0, -a][i], y, z + [b, 0, -b, 0][i]);
        F.quad(P[i], m, M[j], M[i], c, U);
        F.quad(m, P[j], M[j], m, c, U);
      }
      F.quad(M[0], M[1], t2, t1, c, U);
      F.quad(M[1], M[2], t2, t2, c, U);
      F.quad(M[2], M[3], t1, t2, c, U);
      F.quad(M[3], M[0], t1, t1, c, U);
    }
    function hallOf(X, f, z, w, d, tile) {
      const { B, F } = X;
      bx(B, f, w + 4, 0.8, d + 4, '#c9b78e', 0, 0.4, z);
      shell(F, f, -w / 2, w / 2, z - d / 2, z + d / 2, 0.8, 5.4, '#f0c96a', null);
      for (let x = -w / 2; x <= w / 2; x += w / 5) bx(B, f, 0.5, 4.6, 0.5, '#8f3a1f', x, 3.1, z + d / 2 + 1.2);
      for (const x of [-w * 0.25, 0, w * 0.25]) bx(B, f, 2.4, 3, 0.1, '#5d2f18', x, 2.4, z + d / 2 + 0.06);
      hip(F, f, 0, z, w + 6, d + 6, 5.4, 3, tile);
      shell(F, f, -w * 0.28, w * 0.28, z - d * 0.24, z + d * 0.24, 7, 9.4, '#f0c96a', null);
      hip(F, f, 0, z, w * 0.56 + 4, d * 0.5 + 4, 9.4, 2.8, tile);
    }

    // ---------- Đường ngang và khu nhà phía trong ----------
    function buildStreet(X, q) {
      if (q.net) return; // đường này do roam.js dựng
      const { B, F, G, L, W } = X,
        k = q.side,
        r = rng(Math.round(q.s) * 3 + k),
        town = inTown(q.s),
        rv = riverAt(q.s),
        end = k > 0 ? Math.min(q.L, rv - 24) : q.L,
        P = (o, d, y) => {
          const p = road(q.s + o, k * d);
          return [p.x, GY + y, p.z];
        };
      const strip = (o0, o1, d0, d1, y, c) => {
        const a = P(o0, d0, y),
          b = P(o1, d0, y),
          e = P(o1, d1, y),
          g = P(o0, d1, y);
        k > 0 ? B.quad(a, g, e, b, c) : B.quad(a, b, e, g, c);
      };
      strip(-q.w, q.w, R.y[Math.round(q.s / DS)] - GY > 0.3 ? 10.7 : 8.7, end, 0.19, '#5b5c5e');
      for (const o of [-1, 1]) strip(o > 0 ? q.w : -q.w - 1.3, o > 0 ? q.w + 1.3 : -q.w, 16, end, 0.2, '#aaa394');
      if (q.w > 3.9) for (let d = 14; d < end - 6; d += 8) strip(-0.08, 0.08, d, d + 3.5, 0.21, '#e9e9e4');
      if (q.plain || !q.n) return RT.over ? undefined : sideHouses(X, q, r, town, rv, end);
      if (q.fence) {
        // hàng rào sắt cố định cao khoảng 1,5 m chắn ngang, xe không ra vào được
        const w = q.w + 0.9,
          f = frame(q.s, k, 10.9, GY + 0.1);
        for (let x = -w; x <= w; x += 0.32) bx(B, f, 0.05, 1.5, 0.05, '#c9ced0', x, 0.75, 0);
        for (const y of [0.25, 1.45]) bx(B, f, w * 2, 0.07, 0.07, '#c9ced0', 0, y, 0);
        for (let x = -w; x <= w + 0.1; x += w) bx(B, f, 0.16, 1.65, 0.16, '#d8281c', x, 0.82, 0);
        for (let i = 0; i < 6; i++)
          bx(B, f, w / 3 - 0.05, 0.26, 0.04, i % 2 ? '#ffffff' : '#d8281c', -w + w / 6 + (i * w) / 3, 0.95, 0.06);
        label(G, f, 0, 1.95, 0.05, 2.6, 0.55, 'ĐƯỜNG RÀO CHẮN', '#c8271c');
      }
      const h0 = road(q.s).h; // bảng tên đường ở góc
      {
        const p = road(q.s + q.w + 1.1, k * 10.9);
        B.box(0.08, 3, 0.08, '#8b9194', p.x, GY + 1.5, p.z);
        for (const t of [0, Math.PI]) {
          const m = textPanel(
            2.3,
            0.62,
            (/^(Đường|Lộ) /.test(q.n) ? '' : 'ĐƯỜNG ') + q.n.replace(/ \(.*/, '').toUpperCase(),
            '#1f4fa3',
          );
          m.rotation.y = h0 + t;
          m.position.set(p.x + Math.sin(h0 + t) * 0.04, GY + 2.85, p.z + Math.cos(h0 + t) * 0.04);
          G.add(m);
        }
      }
      sideHouses(X, q, r, town, rv, end);
    }
    function sideHouses(X, q, r, town, rv, end) {
      const { B, L, W } = X,
        k = q.side,
        h0 = road(q.s).h,
        off = RT.dens ? 2.1 : 1.5,
        pc = X.porch;
      if (RT.dens) X.porch = 1.2;
      for (const o of [-1, 1]) {
        let d = 33;
        while (d < end - 4) {
          const w = 4.3 + r() * 2.2,
            mid = d + w / 2;
          d += w + (r() < 0.1 ? 3 : 0.05);
          if (
            (RT.dens ? r() > RT.dens(q.s, k) : !town && r() < 0.45) ||
            (k > 0 && q.s > RT.ltt[0] - 20 && q.s < RT.ltt[1] && Math.abs(mid - RT.lttD(q.s)) < 11) ||
            blocked(q.s + o * (q.w + 8), k * mid, 4)
          )
            continue;
          const p = road(q.s + o * (q.w + off), k * mid);
          house(X, r, frameAt(p.x, GY, p.z, p.h + (o > 0 ? Math.PI : 0)), w, 'alley');
        }
      }
      X.porch = pc;
      for (let d = 30; d < end; d += 34) {
        const p = road(q.s - q.w - 0.8, k * d);
        B.box(0.16, 7, 0.16, '#a8a49a', p.x, GY + 3.5, p.z);
        const t = road(q.s - q.w + 0.6, k * d);
        L.box(0.4, 0.12, 0.9, '#ffe2b0', t.x, GY + 6.9, t.z, h0);
        decal(W, { x: t.x, y: GY + 0.1, z: t.z }, 7);
      }
    }
    // Chỗ này đã có công trình hoặc đường khác chưa
    const blocked = (s, d, a = 0) => {
      const k = Math.sign(d),
        D = Math.abs(d);
      return (
        RT.places.some(p => p.side === k && Math.abs(p.s - s) < p.w / 2 + 3 + a && D < FRONT + (DEPTH[p.t] || 17) + a) ||
        RT.inner.some(
          p =>
            Math.sign(p.d) === k &&
            Math.abs(p.s - s) < p.w / 2 + 6 + a &&
            D > Math.abs(p.d) - 12 - a &&
            D < Math.abs(p.d) + 40 + a,
        ) ||
        !!brAt(s, 5 + a) ||
        (!!RT.over && Math.abs(s - RT.over.s) < 15)
      );
    };
    function innerTown(X, s0, s1) {
      // Lê Thị Tạo, nhà phía sau dãy mặt tiền
      if (RT.net) return;
      const { B, F, L, W } = X,
        r = rng(s0 + 77),
        [a, b] = RT.ltt,
        P = (s, d, y) => {
          const p = road(s, d);
          return [p.x, GY + y, p.z];
        };
      for (let s = Math.max(a, s0); s < Math.min(b, s1); s += 4) {
        const d = RT.lttD(s),
          e = RT.lttD(s + 4);
        B.quad(P(s, d - 4.4, 0.23), P(s, d + 4.4, 0.23), P(s + 4, e + 4.4, 0.23), P(s + 4, e - 4.4, 0.23), '#58595b');
      }
      for (const o of [-1, 1])
        for (let s = Math.max(a + 6, s0); s < Math.min(b - 70, s1);) {
          const w = 4.4 + r() * 2,
            m = s + w / 2;
          s += w + 0.1;
          const d = RT.lttD(m) + o * 6.2;
          if (streetAt(m, 1, 2.5) || blocked(m, d + o * 5, 3) || (d < 40 && o < 0)) continue;
          const p = road(m, d);
          house(X, r, frameAt(p.x, GY, p.z, p.h + (o * Math.PI) / 2), w, 'alley');
        }
      if (s0 < b && s1 > a)
        for (let s = Math.max(a, s0) + 20; s < Math.min(b - 40, s1); s += 40) {
          const p = road(s, RT.lttD(s) + 5);
          B.box(0.18, 7.4, 0.18, '#6b7276', p.x, GY + 3.7, p.z);
          const t = road(s, RT.lttD(s) + 3);
          L.box(1, 0.14, 0.45, '#ffe2b0', t.x, GY + 7.3, t.z, t.h);
          decal(W, { x: t.x, y: GY + 0.15, z: t.z }, 8);
        }
      for (const k of [-1, 1])
        for (let s = s0 + 3; s < s1; s += 12)
          for (let d = 40; d < (CORE(s) ? (k > 0 ? Math.min(330, riverAt(s) - 45) : 225) : 78); d += 17) {
            const m = s + r() * 4,
              D = d + r() * 5,
              w = 6 + r() * 4,
              dep = 9 + r() * 6,
              H = r() < 0.5 ? 3.3 : 3.3 * (1 + Math.floor(r() * 3)),
              t = TINTS[Math.floor(r() * TINTS.length)],
              c = TIN[Math.floor(r() * 6)],
              go = r();
            if (
              !inTown(m) ||
              go < (CORE(m) ? 0.12 : 0.5) ||
              blocked(m, k * D, 5) ||
              (k > 0 && m > a - 12 && m < b && Math.abs(D - RT.lttD(m)) < 23) ||
              RT.streets.some(q => q.side === k && D < q.L + 6 && Math.abs(q.s - m) < q.w + 21)
            )
              continue;
            const f = frame(m, k, D);
            shell(F, f, -w / 2, w / 2, -dep, 0, -0.6, H, t, null, false);
            wall(F, f, -w / 2, w / 2, 0, H, 0, t, 24 + (Math.floor(go * 17) % 4), 0, Math.min(4, Math.round(H / 3.3)));
            gable(F, f, -w / 2, w / 2, -dep, 0, H, 1.3, c, 0.3);
          }
    }
    // Kè bờ rạch Thốt Nốt
    function quay(X, q) {
      const { B } = X;
      for (const e of [-1, 1])
        for (const [d0, d1] of [
          [11, 330],
          [-230, -11],
        ])
          for (let d = d0; d < d1; d += 22) {
            const D = Math.min(d1, d + 22),
              P = (o, d, y) => {
                const p = road(q.s + e * o, d);
                return [p.x, GY + y, p.z];
              },
              a = q.L - 7,
              w = (x, y, z, t, c) => {
                B.quad(x, y, z, t, c);
              };
            w(P(a, d, 0.22), P(a, D, 0.22), P(q.L + 9, D, 0.22), P(q.L + 9, d, 0.22), '#b5aea0');
            w(P(a, d, -4), P(a, D, -4), P(a, D, 0.22), P(a, d, 0.22), '#9c978a');
            w(P(a + 0.1, d, 1.15), P(a + 0.1, D, 1.15), P(a + 0.1, D, 1.25), P(a + 0.1, d, 1.25), '#d9dee0');
            w(P(a + 0.1, d, 0.7), P(a + 0.1, D, 0.7), P(a + 0.1, D, 0.77), P(a + 0.1, d, 0.77), '#d9dee0');
            for (let u = 0; u < 22; u += 5.5) {
              const p = P(a + 0.1, d + u, 0.7);
              B.box(0.14, 1.1, 0.14, '#d9dee0', p[0], p[1], p[2]);
            }
          }
    }

    // ---------- Đoạn đường 100 m ----------
    function segment(k) {
      if (RT.segment) return RT.segment(k);
      T = new Batch();
      S = new Batch();
      D = new Batch();
      const SIGNS = RT._S,
        POLES = RT._P; // biển và cột của đúng tuyến đang dựng
      const G = new THREE.Group(),
        a = Math.max(k * 50, RT.i0 || 0),
        e = Math.min(R.N - 1, a + 50),
        s0 = a * DS,
        s1 = e * DS,
        B = new Batch(),
        F = new Batch(),
        L = new Batch(),
        W = new Batch(),
        r = rng(k + 400),
        X = { G, B, F, L, W },
        has = s => s >= s0 && s < s1;
      const pt = (i, d, y) => {
          if (RT.lat) d = RT.lat(i * DS, d);
          const h = R.h[i];
          return [R.x[i] - Math.cos(h) * d, R.y[i] + y, R.z[i] + Math.sin(h) * d];
        },
        pg = (i, d, y) => {
          const p = pt(i, d, 0);
          p[1] = GY + y;
          return p;
        };
      const P = [],
        N = [],
        U = [],
        I = [],
        X6 = RT.lat ? [-10.2, -8.7, -1e-4, 1e-4, 8.7, 10.2] : [-10.2, 10.2];
      for (let i = a, j = 0; i <= e; i += 2, j++) {
        for (const d of X6) {
          P.push(...pt(i, d, 0));
          N.push(0, 1, 0);
          U.push((d + 10.2) / 20.4, (i * DS) / 20);
        }
        if (j)
          for (let v = 0; v < X6.length - 1; v++) {
            if (X6.length > 2 && v === 2) continue;
            const q = j * X6.length + v,
              p = q - X6.length;
            I.push(p, p + 1, q, p + 1, q + 1, q);
          }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      g.setIndex(I);
      const road1 = new THREE.Mesh(g, MAT.road);
      road1.receiveShadow = true;
      G.add(road1);
      const make = f => (i, j, side, d0, d1, y0, y1, c) => {
          const A = f(i, side * d0, y0),
            D = f(j, side * d0, y0),
            Q = f(i, side * d1, y1),
            Z = f(j, side * d1, y1);
          side > 0 ? B.quad(A, Q, Z, D, c) : B.quad(A, D, Z, Q, c);
        },
        flat = make(pt),
        gnd = make(pg);
      // dải có vân: vỉa hè lát gạch (S) hoặc đất cát (D), m là số mét một lần lặp
      const lay = (Q, i, j, side, d0, d1, y0, y1, c, m) => {
        const A = pt(i, side * d0, y0),
          b = pt(j, side * d0, y0),
          q = pt(j, side * d1, y1),
          Z = pt(i, side * d1, y1),
          u0 = (i * DS) / m,
          u1 = (j * DS) / m,
          v0 = d0 / m,
          v1 = d1 / m;
        side > 0 ? Q.quad(Z, q, b, A, c, [u0, v1, u1, v0]) : Q.quad(A, b, q, Z, c, [u0, v0, u1, v1]);
      };
      if (RT.med)
        for (let i = a; i < e; i += 2) {
          const j = Math.min(e, i + 2),
            m0 = RT.med(i * DS),
            m1 = RT.med(j * DS);
          if (m0 < 0.12 && m1 < 0.12) continue;
          const shut = RT.medOn(i * DS + 2),
            q = (i, o, y) => {
              const h = R.h[i];
              return [R.x[i] - Math.cos(h) * o, R.y[i] + y, R.z[i] + Math.sin(h) * o];
            },
            f = (Q, o0, o1, y0, y1, c, t) => Q.quad(q(j, o0[1], y0), q(i, o0[0], y0), q(i, o1[0], y1), q(j, o1[1], y1), c, t),
            e0 = [m0 - 0.12, m1 - 0.12],
            n0 = [-m0 + 0.12, -m1 + 0.12]; // hai mép dải
          f(
            B,
            n0.map(v => v - 0.2),
            e0.map(v => v + 0.2),
            0,
            0,
            '#5d5f61',
          );
          if (!shut || Math.min(m0, m1) < 0.4) continue;
          f(D, n0, e0, 0.2, 0.2, brAt(i * DS, 1) ? '#b5b1a6' : '#7f9a4a', [0, 0, 0.4, 0.4]);
          for (const [o, k] of [
            [e0, 1],
            [n0, -1],
          ]) {
            const A = q(i, o[0], 0),
              b = q(j, o[1], 0),
              C = q(j, o[1], 0.2),
              E = q(i, o[0], 0.2);
            k > 0
              ? B.quad(A, E, C, b, (i / 2) % 2 ? '#e9e6da' : '#c8453a')
              : B.quad(A, b, C, E, (i / 2) % 2 ? '#e9e6da' : '#c8453a');
          }
          if (brAt(i * DS, 1)) continue;
          if (RT.K.TOLL && Math.abs(i * DS - RT.K.TOLL) < 26) continue;
          if (i % 8 === 0) {
            const p = q(i, 0, 0.2);
            plantRaw(B, ['areca', 'cassia', 'trumpet'][((i / 8) % 3) | 0], p[0], p[1] - 0.05, p[2], r);
          }
          hedge(
            (x, y) => {
              const p = road(i * DS + x);
              return [p.x, p.y + y, p.z];
            },
            4,
            Math.min(1.5, m0 * 0.8),
            (i >> 2) % 4,
            R.h[i],
            r,
          );
        }
      for (const side of [-1, 1])
        for (let i = a; i < e; i += 2) {
          const s = i * DS,
            j = Math.min(e, i + 2),
            w = wallAt(s + 2, side),
            t = townAt(s),
            up = Math.max(R.y[i], R.y[j]) - GY;
          if (brAt(s + 2, 1)) {
            flat(i, j, side, 10.1, 10.1, -0.9, 0.55, '#d8d5cb');
            flat(i, j, side, 10.1, 10.5, 0.55, 0.55, '#eceae2');
            flat(i, j, side, 10.5, 10.5, 0.55, -0.9, '#c4c0b4');
            flat(i, j, side, 0, 10.5, -0.9, -0.9, '#8e8b82');
            for (const y of [0.8, 1.1]) {
              const A = pt(i, side * 10.3, y),
                Q = pt(j, side * 10.3, y);
              B.quad(A, Q, [Q[0], Q[1] + 0.09, Q[2]], [A[0], A[1] + 0.09, A[2]], '#3f78a0');
            }
            const p = pt(i, side * 10.3, 0.85);
            B.box(0.12, 0.7, 0.12, '#3f78a0', p[0], p[1], p[2]);
            continue;
          }
          const far = RT.thin && s > RT.thin[0] && s < RT.thin[1] ? 24 : 66;
          if (up > 0.3 && streetAt(s + 2, side, 0.4)?.net) {
            gnd(i, j, side, 15.4, far, 0.1, 0.02, '#98917f');
            continue;
          }
          if (up > 0.3) {
            flat(i, j, side, 10.15, 10.15, -0.1, 0.7, '#d8d5cb');
            flat(i, j, side, 10.15, 10.55, 0.7, 0.7, '#eceae2');
            const A = pt(i, side * 10.55, 0.7),
              D = pt(j, side * 10.55, 0.7),
              Q = pg(i, side * 10.55, -0.3),
              Z = pg(j, side * 10.55, -0.3);
            side > 0 ? B.quad(A, Q, Z, D, '#bdb8ab') : B.quad(A, D, Z, Q, '#bdb8ab');
            gnd(i, j, side, 10.55, 15.4, 0.04, 0.04, '#68696a');
            gnd(i, j, side, 15.4, far, 0.1, 0.02, t === 'town' ? '#98917f' : '#8b8f63');
            continue;
          }
          if (w > 10.3) {
            flat(i, j, side, 8.6, 26.1, 0.015, 0.015, '#4b4d50');
            w > 25.5 ? flat(i, j, side, 26, 62, 0.2, 0.2, '#b9b3a6') : flat(i, j, side, 26, 62, 0, 0, '#a59d8c');
          } else if (t === 'town') {
            const cut = streetAt(s + 2, side, 1.4);
            if (!cut) {
              flat(i, j, side, 8.75, 8.75, 0, 0.15, '#8d897f');
              lay(S, i, j, side, 8.75, 15.4, 0.15, 0.15, '#d3ccbe', 4);
            } else flat(i, j, side, 8.75, 15.4, 0.02, 0.1, '#6a6a68');
            lay(D, i, j, side, 15.4, far, 0.1, 0.02, '#a8a190', 12);
          } else if (t) {
            lay(D, i, j, side, 8.75, 15.6, 0.012, 0.03, '#b6ae9d', 9);
            lay(D, i, j, side, 15.6, 50, 0.03, -0.1, '#9aa06c', 14);
          } else flat(i, j, side, 10.1, 20, 0, -0.75, '#7f974a');
        }
      for (let s = s0; s < s1; s += 10)
        for (const side of [-1, 1]) {
          const i = Math.round(s / DS);
          if (townAt(s) || brAt(s, 40) || streetAt(s, side, 2)) continue;
          const A = pt(i, side * 10.3, 0);
          B.box(0.18, 0.9, 0.18, '#f1efe8', A[0], A[1] + 0.45, A[2], R.h[i]).box(
            0.19,
            0.22,
            0.19,
            '#c8271c',
            A[0],
            A[1] + 0.8,
            A[2],
            R.h[i],
          );
        }
      // Dãy nhà mặt tiền quốc lộ
      for (const [t0, t1, kind] of TOWNS)
        for (const side of [-1, 1]) {
          const q = rng(Math.round(t0) + side * 7 + k * 3);
          let s = Math.max(t0, s0);
          const lim = Math.min(t1, s1);
          while (s < lim - 2.5) {
            const hit = RT.block[side].find(b => s + 0.4 > b[0] && s < b[1]);
            if (hit) {
              s = hit[1] + 0.01;
              continue;
            }
            const next = RT.block[side].find(b => b[0] > s),
              room = Math.min(lim, next ? next[0] : lim) - s;
            let w = kind === 'town' ? 4.2 + q() * 2 : 5 + q() * 3.6;
            if (room < 3.4) {
              s += room + 0.02;
              continue;
            }
            if (room < w + 3) w = Math.min(room, 7.5);
            const mid = s + w / 2;
            s += w + 0.02;
            {
              const p = road(mid, side * (FRONT + 5));
              if (NT.co(p.x, p.z)) continue; // đã có nhà thật
            }
            if (kind === 'ribbon' && q() < 0.16) {
              const p = road(s + 1, side * 18);
              plant(B, q() < 0.5 ? 'palm' : 'leaf', p.x, GY - 0.2, p.z, q);
              s += 2 + q() * 6;
              continue;
            }
            if (kind === 'town' && !CORE(mid) && q() < 0.05) {
              s += 3;
              continue;
            }
            if (RT.dens && q() > RT.dens(mid, side)) {
              if (q() < 0.6) {
                const p = road(mid, side * (17 + q() * 6));
                plant(B, ['palm', 'leaf', 'leaf', 'banana'][Math.floor(q() * 4)], p.x, GY - 0.2, p.z, q);
              }
              s += q() * 3;
              continue;
            }
            house(X, q, frame(mid, side, FRONT + 0.1), w, CORE(mid) ? 'town' : kind === 'town' && q() < 0.6 ? 'town' : 'ribbon');
          }
        }
      for (const p of RT.places) if (has(p.s) && LM[p.t]) LM[p.t](X, frame(p.s, p.side, FRONT + (p.back || 0)), p.w, p.n);
      for (const p of RT.inner) if (has(p.s)) LM[p.t](X, frame(p.s, Math.sign(p.d), Math.abs(p.d)), p.w, p.n);
      for (const q of RT.streets) if (has(q.s)) buildStreet(X, q);
      innerTown(X, s0, s1);
      // Cột điện và dây dọc lề trái
      POLES.forEach((s, n) => {
        if (!has(s)) return;
        const o = Math.max(R.y[Math.round(s / DS)] - GY, 0) > 0.3 ? 12.6 : 10.9,
          q = road(s, -o);
        B.box(0.28, 9.6, 0.28, '#b5b1a6', q.x, GY + 4.8, q.z)
          .box(2, 0.14, 0.14, '#6d6a62', q.x, GY + 9, q.z, q.h)
          .box(1.1, 0.1, 0.1, '#6d6a62', q.x, GY + 6.6, q.z, q.h);
        if (inTown(s) && n % 5 === 2) B.box(0.9, 1.3, 0.8, '#8b9aa0', q.x, GY + 7.8, q.z, q.h);
        const m = POLES[n + 1];
        if (m == null || m - s > 140) return;
        const om = Math.max(R.y[Math.round(m / DS)] - GY, 0) > 0.3 ? 12.6 : 10.9;
        const wires = [
          [-0.9, 9.1, 0.9, 0.05],
          [0, 9.1, 0.9, 0.05],
          [0.9, 9.1, 0.9, 0.05],
        ];
        if (townAt(s)) wires.push([-0.4, 6.6, 0.8, 0.12], [0.1, 6.35, 1, 0.16], [0.4, 6.7, 0.7, 0.06]);
        for (const [x, y, sag, th] of wires) {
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
      // Đèn đường, cây xanh; công viên dọc quốc lộ từ bệnh viện tới Mũi Tàu
      for (let s = s0 + 20; s < s1; s += 40)
        for (const side of [-1, 1]) {
          if (
            !townAt(s) ||
            streetAt(s, side, 2) ||
            brAt(s, 2) ||
            (!inTown(s) && side < 0) ||
            (RT.lat && (s > R.len - 32 || Math.abs(s - RT.K.TOLL) < 14))
          )
            continue;
          const i = Math.round(s / DS),
            up = R.y[i] - GY > 0.3,
            p = road(s, side * (up ? 10.35 : 10.7)),
            t = road(s, side * 8.2),
            m = road(s, side * 9.4),
            z = zoneAt(s, 86) && zoneAt(s, 86).side === side;
          if (z) {
            const l = road(s, side * 27.4),
              u = road(s, side * 25.6);
            B.box(0.18, 9, 0.18, '#6b7276', l.x, l.y + 4.5, l.z);
            L.box(1.2, 0.14, 0.5, '#ffe2b0', u.x, u.y + 9, u.z, u.h);
            decal(W, u, 9);
            continue;
          }
          B.box(0.18, 8.4, 0.18, '#6b7276', p.x, p.y + 4.2, p.z).box(2.6, 0.12, 0.12, '#6b7276', m.x, m.y + 8.4, m.z, p.h);
          L.box(1, 0.14, 0.45, '#ffe2b0', t.x, t.y + 8.3, t.z, p.h);
          decal(W, t, 9);
        }
      const free = (s, side, m) =>
        !streetAt(s, side, m) &&
        !brAt(s, 6) &&
        R.y[Math.round(s / DS)] - GY < 0.3 &&
        !(zoneAt(s, 90)?.side === side) &&
        !STOPS.some(q => !q.side && Math.abs(q.s - s) < 9) &&
        !LIGHTS.some(q => Math.abs(q - s) < 13) &&
        !RT.places.some(p => p.side === side && p.w > 24 && Math.abs(p.s - s) < 8);
      for (let s = Math.ceil(s0 / 18) * 18; s < s1; s += 18)
        if (s > RT.park[0] && s < RT.park[1])
          for (const side of [-1, 1]) {
            if (side > 0 && free(s, 1, 1)) {
              const p = road(s, 13.6);
              B.box(0.14, 3.4, 0.14, '#2f4a3f', p.x, p.y + 1.7, p.z).box(0.9, 0.08, 0.08, '#2f4a3f', p.x, p.y + 3.2, p.z, p.h);
              for (const o of [-0.42, 0.42]) {
                const u = road(s, 13.6 + o);
                L.box(0.3, 0.32, 0.3, '#fff0cc', u.x, u.y + 3.5, u.z, u.h);
              }
            }
            for (const o of [6, 12])
              if (free(s + o, side, 2) && has(s + o)) {
                const p = road(s + o, side * (side > 0 ? 12.4 : 12.9)),
                  n = Math.round((s + o) / 6) % 5;
                B.box(1.5, 0.2, 1.5, '#8d897f', p.x, p.y + 0.2, p.z, p.h).box(
                  1.25,
                  0.22,
                  1.25,
                  '#5f7d3a',
                  p.x,
                  p.y + 0.22,
                  p.z,
                  p.h,
                );
                plant(
                  B,
                  side > 0
                    ? ['trumpet', 'areca', 'cassia', 'areca', 'trumpet'][n]
                    : ['leaf', 'areca', 'areca', 'cassia', 'areca'][n],
                  p.x,
                  p.y + 0.1,
                  p.z,
                  r,
                );
              }
          }
        else if (inTown(s))
          for (const side of [-1, 1])
            if (free(s + 8, side, 2) && has(s + 8) && r() < 0.6) {
              const p = road(s + 8, side * 12.7);
              plant(B, r() < 0.6 ? 'leaf' : 'cassia', p.x, p.y + 0.1, p.z, r);
            }
      for (const q of RT.bridges)
        if (has(q.s)) {
          for (let o = -q.L + 8; o <= q.L - 7; o += Math.max(9, (q.L * 2 - 16) / 4))
            for (const d of [-7, 0, 7]) {
              const p = road(q.s + o, d);
              B.box(1.1, 12, 1.1, '#b9b5aa', p.x, p.y - 6.8, p.z, p.h);
            }
          if (q.big) quay(X, q);
        }
      // Biển báo và đèn tín hiệu
      for (const q of SIGNS)
        if (has(q.s)) {
          const o = q.km ? 10.7 : q.big ? 13 : 11.5,
            p = road(q.s, q.dir * o),
            m = q.km ? kmPost(q) : q.halt ? haltSign(q) : signMesh(q),
            ry = p.h + (q.dir > 0 ? Math.PI : 0),
            y = q.km ? 0.55 : q.limit || q.halt ? 2.6 : q.big ? 5 : 3.6;
          m.position.set(p.x, p.y + y, p.z);
          m.rotation.y = ry;
          G.add(m);
          if (q.km) {
            B.box(0.6, 0.85, 0.22, '#f4f2ec', p.x - Math.sin(ry) * 0.13, p.y + 0.42, p.z - Math.cos(ry) * 0.13, p.h);
            continue;
          }
          for (const u of q.limit || q.halt ? [0] : [-1.2, 1.2])
            B.box(
              0.1,
              y + 0.6,
              0.1,
              '#8b9194',
              p.x + Math.cos(ry) * u - Math.sin(ry) * 0.08,
              p.y + y / 2,
              p.z - Math.sin(ry) * u - Math.cos(ry) * 0.08,
            );
        }
      for (const s of CAMS)
        if (has(s))
          for (const side of [-1, 1]) {
            const p = road(s, side * 11),
              t = road(s, side * 8);
            B.box(0.2, 6, 0.2, '#e4e6e7', p.x, p.y + 3, p.z)
              .box(3.2, 0.14, 0.14, '#e4e6e7', (p.x + t.x) / 2, p.y + 6, (p.z + t.z) / 2, p.h)
              .box(0.35, 0.35, 0.7, '#f5c400', t.x, t.y + 5.8, t.z, p.h);
          }
      LIGHTS.forEach((s, n) => {
        if (!has(s)) return;
        for (const dir of [1, -1]) {
          const p = road(s + dir * 11, dir * 10.6),
            t = road(s + dir * 11, dir * 4.4),
            ry = p.h + (dir > 0 ? Math.PI : 0);
          B.box(0.22, 6.4, 0.22, '#3f4548', p.x, p.y + 3.2, p.z).box(
            6.6,
            0.16,
            0.16,
            '#3f4548',
            (p.x + t.x) / 2,
            p.y + 6.3,
            (p.z + t.z) / 2,
            p.h,
          );
          for (const q of [
            { x: t.x, z: t.z, y: 5.8 },
            { x: p.x, z: p.z, y: 3.4 },
          ]) {
            B.box(0.5, 1.5, 0.28, '#1c1f21', q.x, p.y + q.y, q.z, ry);
            ['r', 'y', 'g'].forEach((c, i) => {
              const m = new THREE.Mesh(new THREE.CircleGeometry(0.19, 14), LIGHT_MAT[n][c]);
              m.position.set(q.x + Math.sin(ry) * 0.15, p.y + q.y + 0.46 - i * 0.46, q.z + Math.cos(ry) * 0.15);
              m.rotation.y = ry;
              G.add(m);
            });
          }
          const lp = (u, d) => {
            const q = road(s - dir * u, dir * d);
            return [q.x, q.y + 0.025, q.z];
          };
          dir > 0
            ? B.quad(lp(9, 0), lp(9, 8.6), lp(8.5, 8.6), lp(8.5, 0), '#eeeeea')
            : B.quad(lp(9, 0), lp(9, 8.6), lp(8.5, 8.6), lp(8.5, 0), '#eeeeea');
          for (let d = 0.5; d < 8.4; d += 1.1) B.quad(lp(7.9, d), lp(7.9, d + 0.55), lp(5.6, d + 0.55), lp(5.6, d), '#eeeeea');
        }
      });
      for (const q of rumbles())
        if (has(q.s))
          for (let n = -2; n <= 2; n++) {
            const v = (o, d) => {
              const p = road(q.s + n * 1.1 + o, q.dir * d);
              return [p.x, p.y + 0.035, p.z];
            };
            q.dir > 0
              ? B.quad(v(-0.2, 0.4), v(-0.2, 8.5), v(0.2, 8.5), v(0.2, 0.4), '#f2c230')
              : B.quad(v(-0.2, 0.4), v(0.2, 0.4), v(0.2, 8.5), v(-0.2, 8.5), '#f2c230');
          }
      G.userData.gates = [];
      for (const z of STOPS)
        if (has(z.s)) {
          for (const side of [-1, 1]) z.side === side ? station(X, z) : shelter(X, z, side);
        }
      if (RT.over && has(RT.over.s)) overpass(X);
      if (RT.props) for (const q of RT.props) if (has(q.s)) q.make(X, q);
      if (!RT.open && (k === 0 || e >= R.N - 1))
        for (const t of [0, 1]) {
          const p = road(k === 0 ? 2 : R.len - 2),
            m = textPanel(13, 1.5, k === 0 ? 'HẾT BẢN ĐỒ, ĐI TIẾP LÀ Ô MÔN' : 'HẾT BẢN ĐỒ, ĐI TIẾP LÀ LONG XUYÊN', '#c8271c');
          if (t) continue;
          m.position.set(p.x, p.y + 1.5, p.z);
          m.rotation.y = p.h + (k === 0 ? 0 : Math.PI);
          G.add(m);
        }
      const put = (b, mat, sh) => {
        if (!b.p.length) return;
        const m = new THREE.Mesh(b.geo(), mat);
        m.castShadow = sh;
        m.receiveShadow = sh;
        G.add(m);
      };
      put(S, MAT.pave, true);
      put(D, MAT.dirt, true);
      put(T, MAT.leaf, true);
      T = S = D = null;
      put(B, MAT.solid, true);
      put(F, MAT.house, true);
      put(L, MAT.lamp, false);
      put(W, MAT.glow, false);
      return G;
    }
    const bayLines = (B, z, side, c) => {
      const at = (o, d) => {
          const p = road(z.s + o, side * d);
          return [p.x, p.y + 0.04, p.z];
        },
        line = (o0, o1, d0, d1) => {
          const A = at(o0, d0),
            b = at(o1, d0),
            q = at(o1, d1),
            D = at(o0, d1);
          side > 0 ? B.quad(A, D, q, b, '#f2c230') : B.quad(A, b, q, D, '#f2c230');
        },
        w = 1.55;
      line(-7.2, 7.2, c - w - 0.15, c - w);
      line(-7.2, 7.2, c + w, c + w + 0.15);
      line(-7.2, -7, c - w, c + w);
      line(7, 7.2, c - w, c + w);
    };
    // Trạm dừng sát lề: mái che, ghế, biển tên
    function shelter(X, z, side) {
      const { B, G, L } = X,
        r = rng(z.s | 0),
        f = frame(z.s - side * 0, side, 12.6, road(z.s).y + 0.12);
      bayLines(B, z, side, bayOf(z, side));
      for (const x of [-3, 3]) {
        bx(B, f, 0.12, 2.6, 0.12, '#5a666b', x, 1.3, -0.6);
        bx(B, f, 0.12, 2.5, 0.12, '#5a666b', x, 1.25, 1);
      }
      bx(B, f, 7, 0.14, 2.5, '#0e6f7c', 0, 2.65, 0.2);
      bx(B, f, 5.8, 1.4, 0.05, '#a9c4cc', 0, 1.35, -0.6);
      bx(B, f, 4.6, 0.08, 0.45, '#a9743f', 0, 0.5, -0.25);
      for (const x of [-2, 2]) bx(B, f, 0.1, 0.5, 0.4, '#5a666b', x, 0.25, -0.25);
      label(G, f, 0, 2.98, 1.4, 6.4, 0.62, 'TRẠM ' + z.name.toUpperCase(), '#0b4f5c');
      L.box(4, 0.06, 0.2, '#fff3d6', ...f.v(0, 2.54, 0.3), f.ry);
      bx(B, f, 0.08, 2.8, 0.08, '#8b9194', 4.6, 1.4, 1.2);
      label(G, f, 4.6, 2.6, 1.26, 0.8, 0.8, 'XE', '#1f4fa3');
      if (r() < 0.7) {
        const p = f.v(-1.4, 0, 0.4);
        person(B, p[0], p[1], p[2], f.ry, CLOTHES[Math.floor(r() * 7)]);
      }
    }
    function station(X, z) {
      const { G, B, F, L } = X,
        r = rng(z.s | 0),
        side = z.side,
        f = frame(z.s, side, 30, road(z.s).y + 0.2);
      bayLines(B, z, side, BAY); // f: gốc ở mép sân chờ
      for (let x = -27; x <= 27; x += 9) bx(B, f, 0.32, 4.6, 0.32, '#d9dee0', x, 2.3, 0);
      bx(B, f, 60, 0.35, 9.5, '#0e6f7c', 0, 4.8, 0);
      bx(B, f, 60, 0.7, 0.12, '#f5f3ea', 0, 4.6, 4.8);
      for (let x = -24; x <= 24; x += 8) {
        bx(B, f, 3.4, 0.08, 0.6, '#a9743f', x, 0.5, -2.4);
        bx(B, f, 3.2, 0.4, 0.1, '#4c5154', x, 0.3, -2.4);
        L.box(2, 0.08, 0.3, '#fff3d6', ...f.v(x, 4.55, 1), f.ry);
      }
      const H = campus(X, frame(z.s, side, 37, GY + 0.15), 50, 13, 2, 30, '#fff7e4', null, 0),
        g = frame(z.s, side, 37, GY + 0.15);
      label(G, g, 0, H + 1.9, 0.2, 34, 3.2, z.name.toUpperCase(), '#0b4f5c');
      bx(B, g, 34.6, 3.5, 0.4, '#e9ecec', 0, H + 1.9, -0.1);
      for (const x of [-14, 0, 14])
        label(G, g, x, 3.6, 0.15, 9, 0.9, ['PHÒNG VÉ', 'PHÒNG CHỜ', 'GỬI HÀNG'][(x + 14) / 14], '#1f4fa3');
      for (const [x, c] of [
        [-29.5, 9],
        [30, 2],
      ]) {
        const m = new THREE.Mesh(
            c > 7 ? sleeperGeometry() : busGeometry(),
            new THREE.MeshPhongMaterial({ map: (c > 7 ? sleeperTexture : busTexture)(c, false), shininess: 60 }),
          ),
          p = f.v(x, -0.2, 9.5);
        m.position.set(...p);
        m.rotation.y = f.ry + (Math.PI / 2) * side + (side > 0 ? Math.PI : 0);
        m.castShadow = true;
        G.add(m);
      }
      for (let n = 0; n < 18; n++) {
        const p = f.v(-26 + r() * 52, 0, -3 + r() * 5);
        person(B, p[0], p[1], p[2], r() * 6, CLOTHES[Math.floor(r() * 7)]);
      }
      for (let n = 0; n < 12; n++) moto(B, g, -32 + n * 0.95, 2 + r(), 0.1, ['#22272b', '#8f1f1b', '#1f3f6e', '#a4a9ad'][n % 4]);
    }
    // Đường dẫn cầu Vàm Cống bắc ngang quốc lộ, phía sông thấy hai trụ tháp dây văng
    function overpass(X) {
      const { G, B } = X,
        O = RT.over,
        h0 = Math.atan2(O.ux, O.uz) - Math.PI / 2,
        yd = d => GY + O.h * smooth((d + 430) / 300) + 28 * smooth((d - 40) / (O.D - 340)) * (1 - smooth((d - O.D - 300) / 800)),
        Z = new Batch(),
        at = (o, d, y) => [O.x + O.ux * d - O.uz * o, y, O.z + O.uz * d + O.ux * o];
      for (let d = -430; d < O.D + 1300; d += 30) {
        const T = d > 330 ? Z : B,
          y0 = yd(d),
          y1 = yd(d + 30),
          q = (o0, o1, a0, a1, c) =>
            T.quad(at(o0, d, y0 + a0), at(o1, d, y0 + a1), at(o1, d + 30, y1 + a1), at(o0, d + 30, y1 + a0), c);
        q(-11, 11, -1.6, -1.6, '#a9a69c');
        q(11, -11, 0.1, 0.1, '#6a6a68');
        for (const o of [-11, 11]) {
          q(o, o, -1.6, 1, '#d8d5cb');
          q(o, o, 1, -1.6, '#d8d5cb');
        }
        if (y0 - GY > 3 && Math.abs(d - O.D) > 215)
          for (const o of [-7, 7]) {
            const p = at(o, d, 0),
              l = locate(p[0], p[2]);
            if (Math.abs(l.d) < 12.5) continue;
            T.box(1.8, y0 - 1.6 + 4, 2.2, '#c4c0b4', p[0], (y0 - 1.6 - 4) / 2, p[2], h0);
          }
      }
      for (const [o, e] of [
        [-11.2, -1],
        [11.2, 1],
      ]) {
        const m = textPanel(15, 1.7, 'ĐƯỜNG DẪN CẦU VÀM CỐNG', '#1f4fa3'),
          q = at(o, 0, yd(0) - 0.3);
        m.position.set(...q);
        m.rotation.y = Math.atan2(-O.uz * e, O.ux * e);
        G.add(m);
      }
      for (const c of [O.D - 225, O.D + 225]) {
        for (const o of [-14, 14])
          for (let u = 0; u < 5; u++) {
            const y = -4 + u * 29,
              p = at(o * (1 - u * 0.15), c, 0);
            Z.box(4, 30, 5, '#ffffff', p[0], y + 15, p[2], h0);
          }
        for (const y of [yd(c) - 3, 96, 136]) {
          const p = at(0, c, 0);
          Z.box(4, 4, 26 - y * 0.1, '#ffffff', p[0], y, p[2], h0);
        }
        for (const o of [-10, 10])
          for (let n = 1; n < 9; n++)
            for (const e of [-1, 1]) {
              const A = at(o * 0.6, c, 136 - n * 4.5),
                C = at(o, c + e * n * 25, yd(c + e * n * 25));
              Z.quad(A, C, [C[0], C[1] + 1, C[2]], [A[0], A[1] + 1, A[2]], '#ffffff');
              Z.quad(C, A, [A[0], A[1] + 1, A[2]], [C[0], C[1] + 1, C[2]], '#ffffff');
            }
      }
      G.add(new THREE.Mesh(Z.geo(), MAT.haze));
    }
    const redraw = () => {
      if (MAT.house)
        for (const [t, d] of [
          [MAT.house.map, drawFacades(false)],
          [MAT.house.emissiveMap, drawFacades(true)],
        ]) {
          d(t.image.getContext('2d'), t.image.width, t.image.height);
          t.needsUpdate = true;
        }
    };
    // Đồ nghề cho các tuyến khác dựng cảnh (trungan.js)
    // Bụi cây thấp trồng liền nhau trên dải phân cách: at(u, y) là điểm cách đầu đoạn u mét
    function hedge(at, len, w, k, h, r) {
      const C = k ? ['#5f8a38', '#4f7a30', '#6f9a42'] : ['#d8688c', '#e88fb2', '#5f8a38'];
      for (let u = 0.35; u < len; u += 0.7)
        for (const s of [-1, 1]) {
          const p = at(u + r() * 0.3, 0.42 + r() * 0.12),
            o = s * w * 0.42;
          card(
            p[0] - Math.cos(h) * o,
            p[1],
            p[2] + Math.sin(h) * o,
            0.62,
            0.42,
            h + Math.PI / 2 + (r() - 0.5),
            s * (0.5 + r() * 0.5),
            C[Math.floor(r() * 3)],
            CLUMP,
          );
        }
    }
    const plantRaw = (...a) => {
      const o = RT.keep;
      RT.keep = null;
      plant(...a);
      RT.keep = o;
    };
    const kit = {
      plantRaw,
      hedge,
      begin() {
        T = new Batch();
        S = new Batch();
        D = new Batch();
        return { T, S, D };
      },
      end() {
        T = S = D = null;
      },
      LM,
      DEPTH,
      house,
      frame,
      frameAt,
      bx,
      wall,
      mat,
      shell,
      gable,
      hip,
      person,
      label,
      moto,
      tableSet,
      umbrella,
      car,
      plant,
      fence,
      yard,
      campus,
      shade,
      flag,
      haltSign,
      card,
      crown,
      CLUMP,
      NUT,
      TINTS,
      TIN,
    };
    Object.assign(DEPTH, {
      cho: 104,
      nhavanhoa: 10,
      vuon: 18,
      mesong: 6,
      cho2: 50,
      phathuy: 18,
      tiem: 16,
      yen: 16,
      vong: 16,
      rao: 20,
      mai: 16,
      dinh: 38,
      hoahao: 38,
      truong: 122,
      none: 0,
      mill: 96,
      vlxd: 38,
      cafe: 22,
      rice: 22,
      clinic: 34,
    });
    // cao độ đất ở một điểm bất kỳ của tuyến đang dùng
    const dat = (x, z) => {
      let b = 1e12,
        k = 0;
      for (let i = 0; i < R.N; i += 10) {
        const q = (x - R.x[i]) ** 2 + (z - R.z[i]) ** 2;
        if (q < b) {
          b = q;
          k = i;
        }
      }
      return ground(x, z, [k]).y;
    };
    return { prep, chunk, segment, redraw, kit, dat };
  })(),
);
