'use strict';
// ---------- Nhà thật đo từ bản đồ vệ tinh ----------
// Dữ liệu nằm trong data/nha, mỗi ô 1 km một tệp, do tools/ban-do/xu-ly.py ghi ra. Chỗ nào có dữ liệu thì game dựng đúng nhà ngoài đời
// (vị trí, hướng, bề ngang, chiều sâu) và thôi tự rải nhà; chỗ chưa có dữ liệu hoặc tải lỗi thì vẫn dùng nhà tự sinh.
// NT.off = true tắt hết; NT.skip là danh sách ô không dùng, ví dụ NT.skip.add('3_0'); NT.choMoi = true dựng nhà thật ở chợ Trung An.
// Đổi một trong ba thứ này xong phải vào lại chế độ đi dạo để cảnh dựng lại.
const NT = (() => {
  const GOC = 1000, // cạnh ô dữ liệu
    LUOI = 16, // ô lưới để tìm nhà ở gần
    CHU = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',
    SO = new Uint8Array(128),
    O = new Map(), // 'i_j' -> { tt: 0 đang tải, 1 xong, 2 hỏng, nap, nha, luoi }
    hen = []; // những chỗ đang chờ tải xong
  [...CHU].forEach((c, i) => (SO[c.charCodeAt(0)] = i));
  const ten = (i, j) => i + '_' + j,
    co2 = id => id in NHA_O;
  const trongDa = (P, x, z) => {
    let k = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const [ax, az] = P[i],
        [bx, bz] = P[j];
      if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) k = !k;
    }
    return k;
  };
  let ganGiu;
  const GIU = Object.fromEntries(
      Object.entries(NHA_GIU).map(([n, P]) => {
        const X = P.map(p => p[0]),
          Z = P.map(p => p[1]),
          [x0, x1, z0, z1] = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)];
        if (n === 'giu') ganGiu = (x, z) => x > x0 - 220 && x < x1 + 220 && z > z0 - 220 && z < z1 + 220;
        return [n, (x, z) => x > x0 && x < x1 && z > z0 && z < z1 && trongDa(P, x, z)];
      }),
    ),
    giu = (x, z) => GIU.giu(x, z) || (!T.choMoi && GIU.cho(x, z));

  // ---------- Đọc và tải ----------
  function nhan(i, j, nap, s) {
    const o = O.get(ten(i, j));
    if (!o || o.tt === 2) return; // tệp về quá trễ: chỗ đó đã dựng nhà tự sinh rồi
    const bit = (k, n) => {
      let v = 0;
      for (let b = k; b < k + n; b++) v = v * 2 + ((SO[s.charCodeAt((b / 6) | 0)] >> (5 - (b % 6))) & 1);
      return v;
    };
    o.nap = new Uint8Array(400);
    for (let n = 0; n < 400; n++) o.nap[n] = (SO[nap.charCodeAt(66 - ((n / 6) | 0))] >> (n % 6)) & 1;
    o.nha = [];
    o.luoi = new Map();
    for (let n = 0; n < s.length / 12; n++) {
      const k = n * 72,
        co = bit(k + 68, 4),
        h = {
          x: i * GOC + (bit(k, 14) - 2000) / 10,
          z: j * GOC + (bit(k + 14, 14) - 2000) / 10,
          w: bit(k + 28, 11) / 10,
          d: bit(k + 39, 11) / 10,
          ry: (bit(k + 50, 10) / 1024) * Math.PI * 2,
          fl: bit(k + 60, 5),
          loai: bit(k + 65, 3),
          cho: co & 1,
          pho: (co >> 1) & 1,
          lui: co >> 2,
        };
      h.c = Math.cos(h.ry);
      h.s = Math.sin(h.ry);
      h.tx = h.x - (h.s * h.d) / 2; // tâm nền nhà
      h.tz = h.z - (h.c * h.d) / 2;
      o.nha.push(h);
      const r = Math.hypot(h.w, h.d) / 2 + 2;
      for (let a = Math.floor((h.tx - r) / LUOI); a <= (h.tx + r) / LUOI; a++)
        for (let b = Math.floor((h.tz - r) / LUOI); b <= (h.tz + r) / LUOI; b++) {
          const q = a * 65536 + b,
            g = o.luoi.get(q);
          g ? g.push(h) : o.luoi.set(q, [h]);
        }
    }
    o.tt = 1;
    bao();
  }
  const bao = () => {
    for (let k = hen.length - 1; k >= 0; k--) if (hen[k][0]()) hen.splice(k, 1)[0][1]();
  };
  function nap(id) {
    if (O.has(id) || !co2(id)) return;
    const o = { tt: 0 },
      s = document.createElement('script'),
      hong = () => {
        if (o.tt) return;
        o.tt = 2;
        bao();
      };
    O.set(id, o);
    s.src = 'data/nha/' + id + '.js';
    s.onerror = hong;
    s.onload = hong; // tệp về mà không có dữ liệu thì cũng coi như hỏng
    setTimeout(hong, 12000);
    document.head.append(s);
  }
  const quanh = function* (x, z, m) {
    for (let i = Math.floor((x - m) / GOC); i <= Math.floor((x + m) / GOC); i++)
      for (let j = Math.floor((z - m) / GOC); j <= Math.floor((z + m) / GOC); j++) yield ten(i, j);
  };
  const tai = (x, z, m = 1500) => {
      for (const id of quanh(x, z, m)) nap(id);
    },
    // mọi ô trong m mét đã tải xong (hoặc hỏng hẳn) thì mới dựng cảnh, để một chỗ không lẫn hai kiểu nhà
    san = (x, z, m = 320) => {
      let ok = true;
      for (const id of quanh(x, z, m))
        if (co2(id)) {
          if (!O.has(id)) nap(id);
          if (!O.get(id).tt) ok = false;
        }
      return ok;
    },
    cho = (x, z, m = 1000) =>
      new Promise(r => {
        const ok = () => san(x, z, m);
        ok() ? r() : hen.push([ok, r]);
      }),
    // tải trước cả tuyến khi chạy chuyến
    tuyen = () => {
      for (let i = 0; i < R.N; i += 200) tai(R.x[i], R.z[i], 400);
    };

  // ---------- Hỏi ----------
  const oTai = (x, z) => {
      if (T.off) return null;
      const id = ten(Math.floor(x / GOC), Math.floor(z / GOC)),
        o = O.get(id);
      return o && o.tt === 1 && !T.skip.has(id) ? o : null;
    },
    // chỗ này đã có dữ liệu thật nên game thôi tự rải nhà
    co = (x, z) => {
      const o = oTai(x, z);
      return (
        !!o &&
        !!o.nap[Math.floor((x / GOC - Math.floor(x / GOC)) * 20) * 20 + Math.floor((z / GOC - Math.floor(z / GOC)) * 20)] &&
        !giu(x, z)
      );
    },
    dungDuoc = h => !h.cho || T.choMoi;
  // nhà thật gần (x, z): f(nhà) trả về true là dừng
  function tim(x, z, f) {
    const q = Math.floor(x / LUOI) * 65536 + Math.floor(z / LUOI);
    for (const id of quanh(x, z, 210)) {
      const o = O.get(id);
      if (!o || o.tt !== 1 || T.off || T.skip.has(id)) continue;
      for (const h of o.luoi.get(q) || []) if (dungDuoc(h) && f(h)) return h;
    }
    return null;
  }
  // điểm này nằm trong nền một căn nhà thật, tính cả lề m mét
  const trong = (x, z, m = 0) =>
    !!tim(x, z, h => {
      const a = x - h.tx,
        b = z - h.tz;
      return Math.abs(a * h.c - b * h.s) < h.w / 2 + m && Math.abs(a * h.s + b * h.c) < h.d / 2 + m;
    });
  const gan = (x, z, r) => {
    for (let a = -r; a <= r; a += LUOI)
      for (let b = -r; b <= r; b += LUOI)
        if (a * a + b * b <= r * r && tim(x + a, z + b, h => Math.hypot(h.tx - x, h.tz - z) < r + Math.max(h.w, h.d) / 2))
          return true;
    return false;
  };
  // Ao (a, b) của town.js, trungan.js, roam.js nằm lẫn trong xóm nhà thật thì lấp. Gần vùng khóa thì để nguyên cho cây cối ở đó không đổi
  const ao = (a, b) => {
    const x = (a + 0.5) * 78,
      z = (b + 0.5) * 52;
    return !ganGiu(x, z) && gan(x, z, 44);
  };
  // Đánh dấu chỗ đang dựng dở; gọi hàm trả về thì mọi thứ dựng sau dấu đó bị bỏ. Nhờ vậy bỏ một căn mà dãy số ngẫu nhiên của các căn sau không đổi
  const moc = (bs, G) => {
    const L = bs.map(b => b && [b.p.length, b.t.length]),
      n = G ? G.children.length : 0;
    return () => {
      bs.forEach((b, i) => {
        if (!b) return;
        b.p.length = b.n.length = b.c.length = L[i][0];
        b.t.length = L[i][1];
      });
      if (G) while (G.children.length > n) G.remove(G.children[G.children.length - 1]);
    };
  };

  // ---------- Dựng ----------
  const MAI = ['#8a9aa3', '#a3abac', '#b4bcbc', '#6f8f84', '#4f7f95', '#7d4a3a', '#9c4a35', '#a4452f', '#5f8f78', '#8f989a'],
    CUA = ['#5a4630', '#46596a', '#3f5f4a', '#6a4a34', '#7c868a'];
  // nhà rộng nhiều gian: một gian mở tiệm, các gian kia là nhà ở
  const gian = (tiem, n, o) => Array.from({ length: n }, (_, i) => (i === tiem % n ? tiem : o));
  let Q = null;
  const chon = (A, q) => A[Math.floor(q() * A.length)];
  // Nhà trệt: tường, cửa, mái dốc, có hiên trước nếu là nhà mặt tiền
  function nhaTret(X, f, w, d, q, mt, san) {
    const { B, F } = X,
      h = w / 2 - 0.05,
      ton = q() < (mt ? 0.16 : 0.34),
      skin = ton ? 37 : q() < 0.9 ? 32 : 36,
      tint = ton ? chon(['#c3cbcd', '#aeb9bd', '#a9bfc6', '#b9c9a8', '#c9bfa8', '#9fb4bc'], q) : chon(Q.TINTS, q),
      mai = chon(MAI, q),
      H = 3 + q() * 0.6,
      cao = mt && d > 15 ? Math.max(9, d * (0.55 + q() * 0.15)) : d, // nhà sâu thì phía sau là gian bếp thấp hơn
      n = Math.max(1, Math.round(w / 5)),
      ngang = w > cao * 0.9,
      nghieng = ngang ? cao : w,
      cu = Math.min(2.6, 0.7 + nghieng * 0.14);
    Q.shell(F, f, -h, h, -cao, 0, -san, H, tint, null, ton, skin);
    if (!ton) Q.wall(F, f, -h, h, 0, H, 0, tint, mt && q() < 0.3 ? gian(Math.floor(q() * 24), n, 28) : 28, 0, 1, n);
    else
      for (let i = 0; i < n; i++) {
        const x = -h + ((i + 0.5) * 2 * h) / n;
        Q.bx(B, f, i % 2 ? 1 : 1.2, i % 2 ? 0.9 : 2.1, 0.06, chon(CUA, q), x, i % 2 ? 1.5 : 1.05, 0.03);
      }
    if (!ton && mai[1] > '8' && ngang && w < 15 && q() < 0.3)
      Q.hip(F, f, 0, -cao / 2, w + 0.9, cao + 0.9, H - 0.1, cu + 0.3, '#9c4a35');
    else Q.gable(F, f, -h, h, -cao, 0.1, H, cu, mai, 0.35, ngang);
    if (cao < d) {
      const w2 = w * (0.6 + q() * 0.4),
        k = (w - w2) / 2 - 0.05,
        g = Q.frameAt(...f.v(q() < 0.5 ? k : -k, 0, -cao), f.ry),
        l = d - cao;
      Q.shell(F, g, -w2 / 2, w2 / 2, -l, 0, -san, 2.5, chon(Q.TINTS, q), null, false, q() < 0.6 ? 37 : 32);
      F.quad(
        g.v(-w2 / 2 - 0.2, 2.45, 0),
        g.v(-w2 / 2 - 0.2, 2.35, -l - 0.3),
        g.v(w2 / 2 + 0.2, 2.35, -l - 0.3),
        g.v(w2 / 2 + 0.2, 2.45, 0),
        '#7d8588',
      );
      F.quad(
        g.v(-w2 / 2 - 0.2, 2.5, 0.05),
        g.v(w2 / 2 + 0.2, 2.5, 0.05),
        g.v(w2 / 2 + 0.2, 2.4, -l - 0.3),
        g.v(-w2 / 2 - 0.2, 2.4, -l - 0.3),
        chon(MAI, q),
        Q.mat(34, w2, l),
      );
    }
    return { H, h };
  }
  // Mái hiên trước nhà, cột và những thứ bày trước cửa; cho là khoảng trống tới lề đường
  function hien(X, f, w, q, cho) {
    const { B, F } = X,
      h = w / 2 - 0.05,
      o = Math.min(cho, 1.7 + q() * 1.2),
      n = Math.max(1, Math.round(w / 5));
    if (o > 1 && q() < 0.85) {
      const c = chon(MAI, q);
      F.quad(f.v(-h - 0.1, 2.5, o), f.v(h + 0.1, 2.5, o), f.v(h + 0.1, 2.95, 0), f.v(-h - 0.1, 2.95, 0), c, Q.mat(34, w, o));
      for (let i = 0; i <= n; i++) Q.bx(B, f, 0.1, 2.55, 0.1, '#d9dee0', -h + 0.06 + (i * (2 * h - 0.12)) / n, 1.25, o - 0.08);
    }
    const u = q();
    if (u < 0.34)
      for (let k = 0; k < 1 + q() * 2; k++)
        Q.moto(
          B,
          f,
          -h + 0.9 + k * 0.9,
          Math.min(cho, 1.5) * 0.7 + 0.3,
          q() * 0.5 - 0.25,
          chon(['#22272b', '#8f1f1b', '#1f3f6e', '#a4a9ad'], q),
        );
    else if (u < 0.42 && cho > 2.4) Q.tableSet(B, f, (q() - 0.5) * h, 1.9, q() < 0.5 ? '#2d6fa8' : '#c43c2f', q);
    if (q() < 0.22)
      for (const k of [0, 1]) {
        const p = f.v(h - 0.6 - k * 0.95, 0.45, 0.7);
        B.add(TREES.blob, k ? '#7a5a42' : '#8a6448', M4(p[0], p[1], p[2], 0, 0.42, 0.5, 0.42));
      } // lu nước
    if (q() < 0.12) {
      Q.bx(B, f, 0.05, 1.9, 0.05, '#d9dee0', -h + 0.3, 2.9, Math.min(o, 1.6));
      Q.bx(B, f, 0.95, 0.62, 0.03, '#d8241c', -h + 0.8, 3.5, Math.min(o, 1.6));
      const p = f.v(-h + 0.8, 3.5, Math.min(o, 1.6));
      B.box(0.24, 0.24, 0.05, '#f7d02c', p[0], p[1], p[2], f.ry);
    } // cờ
  }
  // Sân trước những căn lùi vào trong: sân xi măng, hàng rào, chậu cây, vài cây trồng
  function sanTruoc(X, f, w, q, sau) {
    const { B } = X,
      a = w / 2 - 0.1,
      u = q();
    if (sau < 2) return;
    if (u < 0.72) {
      const c = chon(['#c9c4b6', '#b9b4a2', '#c2bcab'], q);
      X.D.quad(f.v(-a, 0.06, sau), f.v(a, 0.06, sau), f.v(a, 0.06, 0), f.v(-a, 0.06, 0), c, [0, 0, w / 11, sau / 11]);
    }
    if (q() < 0.42 && sau > 3) {
      const cua = Math.min(3, w * 0.45),
        l = (w - cua) / 2,
        c = chon(['#e4dcc8', '#d8d2c2', '#cfd6d2', '#dcc9a4'], q),
        xanh = q() < 0.35;
      for (const k of [-1, 1]) {
        const m = k * (cua / 2 + l / 2);
        if (xanh) Q.bx(B, f, l, 1, 0.5, '#5b8638', m, 0.5, sau - 0.3);
        else {
          Q.bx(B, f, l, 0.7, 0.14, c, m, 0.35, sau - 0.1);
          Q.bx(B, f, l, 0.06, 0.05, '#4d6a70', m, 1.35, sau - 0.1);
          Q.bx(B, f, l, 0.06, 0.05, '#4d6a70', m, 1, sau - 0.1);
        }
        Q.bx(B, f, 0.32, 1.7, 0.32, c, k * (cua / 2), 0.85, sau - 0.1);
      }
    }
    for (let k = 0; k < (sau > 5 ? 3 : 2); k++)
      if (q() < 0.5) {
        const p = f.v((q() < 0.5 ? -1 : 1) * (a - 0.4 - q() * 0.8), 0, sau * (0.35 + q() * 0.5));
        Q.plant(B, chon(['areca', 'leaf', 'banana', 'palm', 'trumpet'], q), p[0], p[1] - 0.2, p[2], q);
      }
  }
  // Xưởng, kho, trại: khung thép vách tôn, rộng quá thì chia nhiều nhịp mái
  function xuong(X, f, w, d, q, san) {
    const { B, F } = X,
      H = Math.min(9, 4.2 + Math.min(w, d) * 0.1 + q() * 1.4),
      c = chon(['#3f78a0', '#8a9aa3', '#4f8f78', '#a3abac', '#5b86b0'], q),
      t = chon(['#e3e8ea', '#c9d2d4', '#d5dcd2', '#cfdbe0'], q),
      n = Math.max(1, Math.round(w / 24)),
      b = w / n;
    // sân xi măng quanh xưởng
    X.D.quad(
      f.v(-w / 2 - 2, 0.02, 5),
      f.v(w / 2 + 2, 0.02, 5),
      f.v(w / 2 + 2, 0.02, -d - 2),
      f.v(-w / 2 - 2, 0.02, -d - 2),
      '#b3aea1',
      [0, 0, w / 11, d / 11],
    );
    Q.shell(F, f, -w / 2, w / 2, -d, 0, -san, H, t, null, true, 37);
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + i * b;
      Q.gable(F, f, x, x + b, -d, 0, H, Math.min(3, b * 0.11), c, 0.3);
      Q.bx(B, f, Math.min(5, b * 0.4), Math.min(4.4, H - 0.8), 0.08, '#6f8b98', x + b / 2, Math.min(4.4, H - 0.8) / 2, 0.05);
    }
  }
  function can(X, h) {
    const q = rng((Math.imul(Math.round(h.x * 10), 73856093) ^ Math.imul(Math.round(h.z * 10), 19349663)) >>> 1),
      mt = h.loai === 0;
    // nền: nhà mặt tiền ngang mặt lề, nhà phía trong đặt theo cao độ đất, móng ăn xuống chỗ thấp nhất
    let y0 = 1e9,
      y1 = -1e9;
    for (const [a, b] of [
      [-h.w / 2, 0],
      [h.w / 2, 0],
      [-h.w / 2, -h.d],
      [h.w / 2, -h.d],
    ]) {
      const y = T.dat(h.x + a * h.c + b * h.s, h.z - a * h.s + b * h.c);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
    y0 = Math.max(y0, GY_ - 2.2); // mé nước: móng chỉ xuống tới đó
    const y = mt ? GY_ + 0.02 : Math.min(GY_ + 0.3, y1 + 0.14),
      mong = Math.max(0.4, y - y0 + 0.25),
      f = Q.frameAt(h.x, y, h.z, h.ry),
      { w, d } = h;
    if (mt) {
      const cho = [1.2, 2.6, 5, 7.5][h.lui];
      if (mong > 0.6) Q.bx(X.B, f, w - 0.1, mong, d - 0.1, '#a29c8e', 0, -mong / 2 - 0.02, -d / 2);
      if (h.pho) {
        // phố: nền rộng là một dãy nhà ống dính nhau
        const n = w > 9 && d < 30 ? Math.max(2, Math.round(w / 4.7)) : 1,
          b = w / n;
        for (let i = 0; i < n; i++) {
          const g = Q.frameAt(...f.v(-w / 2 + (i + 0.5) * b, 0, 0), h.ry),
            fl = Math.max(1, h.fl + (n > 1 ? [0, 0, 1, -1][Math.floor(q() * 4)] : 0));
          X.porch = Math.min(2.5, cho);
          if (fl < 2 && b < 9 && q() < 0.65) TN.quan(X, g, b, q, null, d);
          else Q.house(X, q, g, b, 'cho', 99, { fl, d, rep: Math.max(1, Math.round(b / 5.4)) });
        }
        delete X.porch;
      } else if (h.fl > 1) {
        X.porch = cho;
        Q.house(X, q, f, w, 'ribbon', 99, { fl: h.fl, d, rep: Math.max(1, Math.round(w / 5.4)) });
        delete X.porch;
        sanTruoc(X, f, w, q, cho);
      } else {
        nhaTret(X, f, w, d, q, true, 0.4);
        hien(X, f, w, q, cho);
        if (h.lui) sanTruoc(X, f, w, q, cho);
      }
      return;
    }
    if (h.loai === 2) return xuong(X, f, w, d, q, mong);
    if (h.loai === 3) {
      const H = h.fl * 3.5,
        t = chon(Q.TINTS, q);
      Q.shell(X.F, f, -w / 2, w / 2, -d, 0, -mong, H, t, '#a7a096', false);
      Q.wall(
        X.F,
        f,
        -w / 2,
        w / 2,
        0,
        Math.min(4, h.fl) * 3.5,
        0,
        t,
        29 + Math.floor(q() * 2),
        0,
        Math.min(4, h.fl),
        Math.max(1, Math.round(w / 8)),
      );
      for (let k = 4; k < h.fl; k += 3)
        Q.wall(
          X.F,
          f,
          -w / 2,
          w / 2,
          k * 3.5,
          Math.min(h.fl, k + 3) * 3.5,
          0,
          t,
          29,
          1,
          1 + Math.min(3, h.fl - k),
          Math.max(1, Math.round(w / 8)),
        );
      if (q() < 0.5) Q.gable(X.F, f, -w / 2, w / 2, -d, 0, H, Math.min(3, 1 + d * 0.06), chon(MAI, q), 0.3, w > d);
      return;
    }
    if (h.loai === 4) {
      // chái bếp, chòi, chuồng: vách tôn, mái tôn một dốc
      const H = 2.1 + q() * 0.6,
        c = chon(MAI, q);
      Q.shell(X.F, f, -w / 2, w / 2, -d, 0, -mong, H, chon(['#a9b2b4', '#b4a88c', '#9a7a56', '#b9c9a8'], q), null, true, 37);
      const P = [
        f.v(-w / 2 - 0.3, H + 0.35, 0.4),
        f.v(w / 2 + 0.3, H + 0.35, 0.4),
        f.v(w / 2 + 0.3, H - 0.02, -d - 0.3),
        f.v(-w / 2 - 0.3, H - 0.02, -d - 0.3),
      ];
      X.F.quad(...P, c, Q.mat(34, w, d));
      X.F.quad(P[3], P[2], P[1], P[0], '#6f7476');
      return;
    }
    if (h.fl < 2) {
      nhaTret(X, f, w, d, q, false, mong);
      if (q() < 0.4) hien(X, f, w, q, 1.6);
      return;
    }
    const H = h.fl * 3.35,
      t = chon(Q.TINTS, q),
      phang = q() < 0.45;
    Q.shell(X.F, f, -w / 2, w / 2, -d, 0, -mong, H, t, phang ? '#c9c4b8' : null, false);
    Q.wall(
      X.F,
      f,
      -w / 2,
      w / 2,
      0,
      Math.min(4, h.fl) * 3.35,
      0,
      t,
      24 + Math.floor(q() * 4),
      0,
      Math.min(4, h.fl),
      Math.max(1, Math.round(w / 5.4)),
    );
    if (!phang) Q.gable(X.F, f, -w / 2, w / 2, -d, 0, H, Math.min(2.6, 0.8 + Math.min(w, d) * 0.1), chon(MAI, q), 0.3, w > d);
    else if (q() < 0.5) {
      const p = f.v(w * 0.2, H + 1.2, -d * 0.7);
      X.B.add(TREES.trunk, '#cfd6da', M4(p[0], p[1], p[2], 0, 3.4, 1.6, 3.4));
    }
  }
  let GY_ = 0;
  // dựng một nhóm nhà vào X, X do one() của roam.js hoặc manh() dưới đây cấp
  function dung(X, L) {
    Q = TN.kit;
    GY_ = TN.GY;
    T.dang = true; // cây trong sân nhà không bị coi là mọc đè lên nhà
    try {
      for (const h of L) can(X, h);
    } finally {
      T.dang = false;
    }
  }
  // Chế độ đi dạo: mỗi ô 1 km chia 8 x 8 mảnh. Nhà mặt tiền thấy xa, nhà phía trong chỉ dựng khi lại gần
  const M8 = GOC / 8;
  function* seg() {
    for (const id of Object.keys(NHA_O)) {
      const [i, j] = id.split('_').map(Number);
      for (let a = 0; a < 8; a++)
        for (let b = 0; b < 8; b++) {
          const x = i * GOC + (a + 0.5) * M8,
            z = j * GOC + (b + 0.5) * M8;
          for (const mt of [1, 0])
            yield {
              id: 'y' + mt + id + ':' + a + ',' + b,
              x,
              z,
              r: mt ? 560 : 430,
              lay: () => {
                const o = oTai(x, z);
                return ((o && (o.chia ||= chia(o, i, j))[a * 16 + b * 2 + mt]) || []).filter(dungDuoc);
              },
            };
        }
    }
  }
  const chia = (o, i, j) => {
    const L = [];
    for (const h of o.nha) {
      const a = clamp(Math.floor((h.tx - i * GOC) / M8), 0, 7),
        b = clamp(Math.floor((h.tz - j * GOC) / M8), 0, 7);
      (L[a * 16 + b * 2 + (h.loai === 0 ? 1 : 0)] ||= []).push(h);
    }
    return L;
  };
  // Chế độ chạy chuyến: nhà gắn theo mảnh đường 100 m gần nhất
  let theoR = null,
    theoO = null,
    theoK = null;
  function theo(k) {
    if (theoR !== R) {
      theoR = R;
      theoO = new Set();
      theoK = new Map();
    }
    for (const [id, o] of O)
      if (o.tt === 1 && !theoO.has(id)) {
        theoO.add(id);
        for (const h of o.nha) {
          let e = 1e12,
            q = 0;
          for (let i = 0; i < R.N; i += 10) {
            const t = (h.tx - R.x[i]) ** 2 + (h.tz - R.z[i]) ** 2;
            if (t < e) {
              e = t;
              q = i;
            }
          }
          if (e > 260 * 260) continue;
          const n = Math.floor(q / 50);
          theoK.has(n) ? theoK.get(n).push(h) : theoK.set(n, [h]);
        }
      }
    const L = theoK.get(k) || [];
    return T.off ? [] : L.filter(h => dungDuoc(h) && oTai(h.tx, h.tz));
  }
  function kem(G, k) {
    const L = theo(k);
    if (!L.length) return;
    const X = { G, ...TN.kit.begin() };
    for (const n of ['B', 'F', 'L', 'W', 'V', 'K']) X[n] = new Batch();
    dung(X, L);
    TN.kit.end();
    for (const [b, m, bong] of [
      [X.S, MAT.pave, true],
      [X.D, MAT.dirt, true],
      [X.T, MAT.leaf, true],
      [X.B, MAT.solid, true],
      [X.F, MAT.house, true],
      [X.L, MAT.lamp, false],
      [X.W, MAT.glow, false],
    ]) {
      if (!b.p.length) continue;
      const q = new THREE.Mesh(b.geo(), m);
      q.castShadow = q.receiveShadow = bong;
      G.add(q);
    }
  }
  const T = {
    off: false,
    skip: new Set(),
    choMoi: false,
    dang: false, // đang dựng nhà thật
    dat: () => 0, // cao độ đất, roam.js và world.js gán lại theo chế độ đang chơi
    nhan,
    tai,
    san,
    cho,
    tuyen,
    co,
    giu,
    trong,
    ao,
    moc,
    gian,
    seg,
    dung,
    kem,
    get O() {
      return O;
    },
  };
  return T;
})();
