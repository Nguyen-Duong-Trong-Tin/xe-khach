// Kiểm tra vùng khóa: đường 921 từ cầu Trà Ếch đến THPT Trung An, sâu 80 m mỗi bên. Không thứ gì trong đó được đổi.
// Chạy trong trình duyệt, lúc đang đi dạo. Mở bảng điều khiển rồi gõ:
//   await import('/tools/ban-do/khoa.js');
//   await KHOA.so();     so với mã gốc trong khoa.json, in ra chỗ lệch nếu có
//   await KHOA.chup(0);        ảnh dựng lại ở chỗ đứng số 0 đến 4 (data URL), ánh sáng cố định, so bằng mắt với ảnh trong thư mục khoa
//   KHOA.tinh();         tính mã; chỉ chép đè khoa.json khi người dùng đồng ý đổi vùng khóa
// Mã gồm mọi tam giác có góc hoặc tâm nằm trong vùng: vị trí (1 mm), màu, pháp tuyến, tọa độ ảnh và tên vật liệu.
// Không tính xe cộ, người đi đường, và điểm ảnh của vật liệu: game rắc hạt ngẫu nhiên lên mặt đường, tường mỗi lần mở.
// Chữ và màu trên bảng hiệu vẫn được tính, vì chúng nằm trong tên vật liệu.
(() => {
  const V0 = 4360,
    V1 = 4730,
    DAI = 80, // thước của trungan.js (A9 = 4499,6) và chiều sâu mỗi bên
    sAt = v => RM.c9.RT.K.A9 + v - 4499.6;
  // ---------- Vùng ----------
  function vung() {
    const { R } = RM.c9,
      s0 = sAt(V0),
      s1 = sAt(V1),
      P = [];
    for (let i = Math.floor(s0 / DS) - 2; i <= Math.ceil(s1 / DS) + 2; i++) P.push([R.x[i], R.z[i], R.h[i], i * DS]);
    const X = P.map(p => p[0]),
      Z = P.map(p => p[1]),
      box = [Math.min(...X) - DAI, Math.max(...X) + DAI, Math.min(...Z) - DAI, Math.max(...Z) + DAI],
      m = P[P.length >> 1];
    return {
      x: m[0],
      z: m[1],
      r: (s1 - s0) / 2 + DAI + 20,
      co(x, z) {
        if (x < box[0] || x > box[1] || z < box[2] || z > box[3]) return false;
        let b = 1e9,
          q = null;
        for (const p of P) {
          const e = (p[0] - x) ** 2 + (p[1] - z) ** 2;
          if (e < b) {
            b = e;
            q = p;
          }
        }
        if (b > DAI * DAI) return false;
        const s = q[3] + (x - q[0]) * Math.sin(q[2]) + (z - q[1]) * Math.cos(q[2]);
        return s >= s0 && s <= s1;
      },
    };
  }
  // ---------- Dựng lại mọi mảnh chạm vùng, không lấy mảnh đang hiện trong game ----------
  function manh(U) {
    const L = [];
    for (const q of RM.SEG) if (Math.hypot(q.x - U.x, q.z - U.z) < U.r + 420) L.push([q.id, q.make]);
    const n = Math.ceil((U.r + CH) / CH),
      ci = Math.floor(U.x / CH),
      cj = Math.floor(U.z / CH);
    for (let i = ci - n; i <= ci + n; i++)
      for (let j = cj - n; j <= cj + n; j++) L.push(['dat ' + i + ',' + j, () => RM.chunk(i, j)]);
    return L;
  }
  const bo = g =>
      g.traverse(o => {
        o.geometry?.dispose();
      }),
    mix = (h, v) => Math.imul(h ^ v, 16777619) ^ (h >>> 13),
    fin = h => {
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return (h ^ (h >>> 16)) >>> 0;
    },
    hex = (a, b) => (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0'),
    chu = s => {
      let a = 2166136261,
        b = 84696351;
      for (const c of s) {
        a = mix(a, c.codePointAt(0));
        b = mix(b, c.codePointAt(0) + 977);
      }
      return hex(fin(a), fin(b));
    };
  function tenVatLieu() {
    const T = new Map();
    for (const [k, m] of Object.entries(MAT)) {
      if (m?.isMaterial) T.set(m, k);
      else if (m && typeof m === 'object') for (const [n, q] of Object.entries(m)) if (q?.isMaterial) T.set(q, k + ': ' + n);
    }
    return m => T.get(m) || 'riêng: ' + m.type + ' ' + (m.color ? '#' + m.color.getHexString() : '') + (m.map ? ' có ảnh' : '');
  }
  function tinh() {
    const U = vung(),
      ten = tenVatLieu(),
      M = new Map(),
      v = new THREE.Vector3(),
      n = new THREE.Vector3(),
      nm = new THREE.Matrix3(),
      I = new Int32Array(33);
    for (const [, make] of manh(U)) {
      const g = make();
      g.updateMatrixWorld(true);
      g.traverse(o => {
        if (!o.geometry?.attributes.position) return;
        const { position: p, normal: N, color: C, uv: T } = o.geometry.attributes,
          ix = o.geometry.index,
          len = ix ? ix.count : p.count,
          w = new Float64Array(p.count * 3),
          trong = new Uint8Array(p.count);
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
          w.set([v.x, v.y, v.z], i * 3);
          trong[i] = U.co(v.x, v.z) ? 1 : 0;
        }
        nm.getNormalMatrix(o.matrixWorld);
        let q = null;
        for (let t = 0; t + 2 < len; t += 3) {
          const K = [0, 1, 2].map(k => (ix ? ix.getX(t + k) : t + k));
          if (
            !K.some(k => trong[k]) &&
            !U.co((w[K[0] * 3] + w[K[1] * 3] + w[K[2] * 3]) / 3, (w[K[0] * 3 + 2] + w[K[1] * 3 + 2] + w[K[2] * 3 + 2]) / 3)
          )
            continue;
          if (!q) {
            const k = ten(o.material);
            q = M.get(k);
            if (!q) M.set(k, (q = { tam: 0, dinh: 0, a: 0, b: 0 }));
          }
          let j = 0;
          for (const k of K) {
            I[j++] = Math.round((w[k * 3] - U.x) * 1000);
            I[j++] = Math.round(w[k * 3 + 1] * 1000);
            I[j++] = Math.round((w[k * 3 + 2] - U.z) * 1000);
            if (N) n.fromBufferAttribute(N, k).applyMatrix3(nm).normalize();
            else n.set(0, 0, 0);
            I[j++] = Math.round(n.x * 100);
            I[j++] = Math.round(n.y * 100);
            I[j++] = Math.round(n.z * 100);
            I[j++] = C ? Math.round(C.getX(k) * 1000) : -1;
            I[j++] = C ? Math.round(C.getY(k) * 1000) : -1;
            I[j++] = C ? Math.round(C.getZ(k) * 1000) : -1;
            I[j++] = T ? Math.round(T.getX(k) * 1000) : -1;
            I[j++] = T ? Math.round(T.getY(k) * 1000) : -1;
            q.dinh += trong[k];
          }
          let a = 2166136261,
            b = 84696351;
          for (let i = 0; i < 33; i++) {
            a = mix(a, I[i]);
            b = mix(b, Math.imul(I[i], 31) + i);
          }
          // cộng dồn nên thứ tự dựng trước sau không ảnh hưởng
          q.a = (q.a + fin(a)) | 0;
          q.b = (q.b + fin(b)) | 0;
          q.tam++;
        }
      });
      bo(g);
    }
    const vatLieu = {};
    for (const k of [...M.keys()].sort()) {
      const q = M.get(k);
      vatLieu[k] = { dinh: q.dinh, tamGiac: q.tam, ma: hex(q.a, q.b) };
    }
    return { vung: [V0, V1, DAI], ma: chu(JSON.stringify(vatLieu)), vatLieu };
  }
  async function so() {
    const U = vung();
    await NT.cho(U.x, U.z); // nhà thật quanh vùng phải có mặt thì mới biết nó có lấn vào không
    const cu = await (await fetch('/tools/ban-do/khoa.json', { cache: 'no-store' })).json(),
      moi = tinh(),
      lech = [];
    for (const k of new Set([...Object.keys(cu.vatLieu), ...Object.keys(moi.vatLieu)])) {
      const a = cu.vatLieu[k],
        b = moi.vatLieu[k];
      if (a?.ma !== b?.ma) lech.push(`${k}: ${a ? a.dinh + ' đỉnh' : 'không có'} -> ${b ? b.dinh + ' đỉnh' : 'không có'}`);
    }
    const dung = cu.ma === moi.ma;
    console.log(dung ? 'VÙNG KHÓA CÒN NGUYÊN' : 'VÙNG KHÓA ĐÃ BỊ ĐỔI\n' + lech.join('\n'));
    return { dung, lech, ma: moi.ma };
  }
  // ---------- Ảnh ở 5 chỗ đứng cố định ----------
  // [thước, lệch ngang, cao hơn mặt đường, nhìn về: 1 là phía Thốt Nốt, -1 là phía chợ, xoay thêm]
  const CHO = [
    [4366, -1.5, 1.7, 1, 0.1],
    [4440, 1.5, 1.7, 1, 0.25],
    [4500, -1.5, 1.7, 1, -0.3],
    [4590, 1.5, 1.7, -1, 0.3],
    [4672, 1.5, 1.7, 1, 0.45],
  ];
  let D = null;
  function dung() {
    const U = vung(),
      scene = new THREE.Scene(),
      gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }),
      sun = new THREE.DirectionalLight('#fff3dc', 3),
      nuoc = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshLambertMaterial({ color: RM.c9.RT.water.color }));
    gl.setSize(1280, 720);
    scene.background = new THREE.Color('#bcd6e6');
    sun.position.set(60, 120, -50);
    nuoc.rotation.x = -Math.PI / 2;
    nuoc.position.y = RM.c9.RT.water.y;
    scene.add(sun, new THREE.HemisphereLight('#dcebf5', '#8f8a78', 1.6), nuoc);
    for (const [, make] of manh(U)) scene.add(RM.rebase(make(), U.x, U.z));
    for (const g of scene.children) if (g.isGroup) g.position.set(0, 0, 0);
    return (D = { U, scene, gl });
  }
  async function chup(i) {
    if (!D) await NT.cho(vung().x, vung().z);
    const { U, scene, gl } = D || dung(),
      [v, d, y, dir, xoay] = CHO[i],
      p = RM.within(RM.c9, () => road(sAt(v), d)),
      c = new THREE.PerspectiveCamera(62, 1280 / 720, 0.2, 900),
      h = p.h + (dir < 0 ? Math.PI : 0) + xoay;
    c.position.set(p.x - U.x, p.y + y, p.z - U.z);
    c.lookAt(c.position.x + Math.sin(h), c.position.y, c.position.z + Math.cos(h));
    gl.render(scene, c);
    return gl.domElement.toDataURL('image/png');
  }
  globalThis.KHOA = { tinh, so, chup, vung, CHO };
})();
