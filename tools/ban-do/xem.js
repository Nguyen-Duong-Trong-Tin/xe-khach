// Chụp cảnh ở một chỗ bất kỳ trên bản đồ đi dạo bằng ánh sáng cố định, không có xe cộ, để so trước và sau khi đổi dữ liệu.
// Chạy trong trình duyệt lúc đang đi dạo:
//   await import('/tools/ban-do/xem.js');
//   await XEM.chup({ duong: 1, s: 8600, d: 1.5, chieu: 1 })   ảnh (data URL) nhìn theo chiều tăng của s; chieu: -1 là nhìn ngược lại
//   await XEM.chup({ duong: 1, s: 8600, cao: 90, chuc: 0.6 })  nhìn từ trên cao xuống
// duong: số thứ tự trong RM.lines, 0 là quốc lộ 91 qua Thốt Nốt, 1 là đường 921, 2 là quốc lộ 91 về Cần Thơ.
(() => {
  let D = null;
  const san = () => {
    if (D) return D;
    const scene = new THREE.Scene(),
      gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }),
      sun = new THREE.DirectionalLight('#fff3dc', 3),
      nuoc = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshLambertMaterial({ color: '#a99b72' }));
    gl.setSize(1280, 720);
    scene.background = new THREE.Color('#bcd6e6');
    scene.fog = new THREE.Fog('#bcd6e6', 200, 900);
    sun.position.set(60, 120, -50);
    nuoc.rotation.x = -Math.PI / 2;
    scene.add(sun, new THREE.HemisphereLight('#dcebf5', '#8f8a78', 1.6), nuoc);
    return (D = { scene, gl, nuoc, M: new Map() });
  };
  // dựng mọi mảnh trong tầm nhìn quanh (x, z), như cruise.js làm khi lái
  async function dung(x, z, xa = 1) {
    const { scene, M, nuoc } = san(),
      can = new Map();
    if (typeof NT !== 'undefined') await NT.cho(x, z);
    for (const q of RM.SEG) if (Math.hypot(q.x - x, q.z - z) < q.r * xa) can.set(q.id, () => RM.rebase(q.make(), q.x, q.z));
    const ci = Math.floor(x / CH),
      cj = Math.floor(z / CH);
    for (let i = ci - 5; i <= ci + 5; i++)
      for (let j = cj - 5; j <= cj + 5; j++)
        if (Math.hypot((i + 0.5) * CH - x, (j + 0.5) * CH - z) < 830)
          can.set('dat' + i + ',' + j, () => RM.rebase(RM.chunk(i, j), (i + 0.5) * CH, (j + 0.5) * CH));
    for (const [k, g] of M)
      if (!can.has(k)) {
        scene.remove(g);
        g.traverse(o => {
          o.geometry?.dispose();
        });
        M.delete(k);
      }
    for (const [k, f] of can)
      if (!M.has(k)) {
        const g = f();
        M.set(k, g);
        scene.add(g);
      }
    nuoc.position.set(x, RM.c9.RT.water.y, z);
    return D;
  }
  function may({ duong = 1, s, d = 1.5, cao = 1.7, chieu = 1, xoay = 0, chuc = 0, goc = 62 }) {
    const l = RM.lines[duong],
      i = Math.min(l.n - 1, Math.round(s / l.ds)),
      c = new THREE.PerspectiveCamera(goc, 1280 / 720, 0.3, 1400),
      h = l.h[i] + (chieu < 0 ? Math.PI : 0) + xoay;
    c.position.set(l.x[i] - Math.cos(l.h[i]) * d, l.y[i] + cao, l.z[i] + Math.sin(l.h[i]) * d);
    c.lookAt(c.position.x + Math.sin(h), c.position.y - Math.tan(chuc), c.position.z + Math.cos(h));
    return c;
  }
  async function chup(o) {
    const c = may(o),
      { gl, scene } = await dung(c.position.x, c.position.z);
    gl.render(scene, c);
    return gl.domElement.toDataURL('image/jpeg', 0.86);
  }
  // Thời gian card đồ họa vẽ một khung hình (ms): trung vị của n lần đo
  async function doGPU(o, n = 60) {
    const c = may(o),
      { gl, scene } = await dung(c.position.x, c.position.z),
      g = gl.getContext(),
      X = g.getExtension('EXT_disjoint_timer_query_webgl2'),
      T = [];
    for (let k = 0; k < n + 8; k++) {
      const q = g.createQuery();
      g.beginQuery(X.TIME_ELAPSED_EXT, q);
      gl.render(scene, c);
      g.endQuery(X.TIME_ELAPSED_EXT);
      await new Promise(r => requestAnimationFrame(r));
      for (let t = 0; t < 50 && !g.getQueryParameter(q, g.QUERY_RESULT_AVAILABLE); t++) await new Promise(r => setTimeout(r, 1));
      if (k >= 8) T.push(g.getQueryParameter(q, g.QUERY_RESULT) / 1e6);
      g.deleteQuery(q);
    }
    T.sort((a, b) => a - b);
    return { ms: T[T.length >> 1], goi: gl.info.render.calls, tamGiac: gl.info.render.triangles };
  }
  globalThis.XEM = { chup, doGPU, dung, may };
})();
