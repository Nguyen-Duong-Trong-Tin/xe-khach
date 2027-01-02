// Công cụ thử cho kế hoạch hình ảnh. Tự mở máy chủ nhỏ và Chrome ẩn, làm xong thì tự đóng. Mỗi lần chạy chỉ một lệnh.
//   node thu.js giong                                tắt hết hiệu ứng thì hình phải y như vẽ thẳng (3 giây)
//   node thu.js shader                               dựng mọi shader trong cảnh nhỏ, chụp 4 tấm (7 giây)
//   node thu.js chup tiền-tố "Chỗ" trua,uot          vào game thật, chụp từng cảnh (20 đến 30 giây)
//   node thu.js do "Chỗ" uot                         đo thời gian một khung hình ở cỡ hình của MacBook Air (30 giây), rồi bỏ thử từng
//                                                   hiệu ứng. Thêm W=480 H=270 NET=1 thì card gần như rảnh, số ra là phần của bộ xử lý
//   node thu.js menu tiền-tố                         menu, phím I, phím Y qua hết các lựa chọn trời, chạy thử một chuyến
// Tên chỗ là chữ trên nút ở mục "Bắt đầu ở chỗ khác", hoặc tọa độ "x,z,y,h", hoặc menu (chụp menu). Các cảnh xem bảng CANH.
// Biến môi trường: XE=moto|coach|car, GOC=0 trong xe|1 sau xe|2 mũi xe, QUAY=1 quay đầu, V=50 chạy 50 km/h, TAT=ao,vol tắt hiệu ứng,
// W, H, NET cỡ cửa sổ và độ nét màn hình (MacBook: W=1440 H=900 NET=2), SKY số thứ tự lựa chọn trời, TUYEN số thứ tự tuyến, ANH thư mục ảnh.
// Cần Chrome và gói puppeteer-core. Cài gói ở một thư mục tạm ngoài dự án rồi đặt NODE_PATH=<thư mục tạm>/node_modules
const http = require('http'),
  fs = require('fs'),
  os = require('os'),
  path = require('path'),
  pp = require('puppeteer-core');
const E = process.env,
  GAME = path.resolve(E.GAME || path.join(__dirname, '../..')),
  ANH = path.resolve(E.ANH || path.join(os.tmpdir(), 'xe-khach-anh')),
  PROFILE = path.join(os.tmpdir(), 'xe-khach-chrome-' + process.pid),
  CHROME = [
    E.CHROME,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].find(f => f && fs.existsSync(f));
// [giờ ngày 31/12/2026, mã thời tiết, độ ướt, mực nước đọng]
const CANH = {
  sang: ['07:00', 1, 0, 0],
  trua: ['10:30', 0, 0, 0],
  mua: ['14:00', 65, 1, 0.44],
  chieu: ['16:30', 0, 0, 0],
  uot: ['16:50', 1, 1, 0.44],
  hoanghon: ['17:20', 2, 0, 0],
  dem: ['19:30', 0, 0, 0],
  demuot: ['19:30', 0, 1, 0.44],
  demmua: ['19:30', 65, 1, 0.44],
};
const gio = h => `2026-12-31T${h}+07:00`,
  wait = ms => new Promise(r => setTimeout(r, ms)),
  log = [];

// Máy chủ nhỏ. Chỉ sửa trên đường truyền, không đụng tệp của game: mở biến RO ra ngoài, và tắt hiệu ứng theo TAT
const TYPE = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css',
  '.jpg': 'image/jpeg',
};
function serve() {
  const s = http.createServer((q, a) => {
    const u = decodeURIComponent(q.url.split('?')[0]),
      f = u === '/kiem.html' ? path.join(__dirname, 'kiem.html') : path.join(GAME, u === '/' ? 'index.html' : u);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) {
      a.writeHead(404);
      return a.end();
    }
    let b = fs.readFileSync(f);
    if (u === '/game.js') b = String(b).replace('const RO = new Cruise({', 'const RO = globalThis.__RO = new Cruise({');
    if (u === '/' && E.TAT)
      b = String(b).replace(
        '<script src="world.js">',
        `<script>for (const k of '${E.TAT}'.split(',')) DH.on[k] = 0</script><script src="world.js">`,
      );
    a.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
    a.end(b);
  });
  return new Promise(ok => s.listen(0, '127.0.0.1', () => ok(s)));
}

// Chạy trong trang, trước mọi tệp của game: đặt sẵn bản lưu, cho phép đứng hình và đi từng khung
function prepare(save) {
  localStorage.setItem('canhco.v1', JSON.stringify(save));
  const T = { left: null, held: null, done: null },
    raf = window.requestAnimationFrame.bind(window),
    resume = () => {
      const f = T.held;
      T.held = null;
      if (f) window.requestAnimationFrame(f);
    };
  window.__go = () => {
    T.left = null;
    resume();
  };
  window.__step = n =>
    new Promise(done => {
      Object.assign(T, { left: n, done });
      resume();
    });
  window.requestAnimationFrame = f =>
    raf(t => {
      if (f.name === 'frame' && T.left === 0) {
        T.held = f;
        return T.done();
      }
      if (f.name === 'frame' && T.left) T.left--;
      f(t);
    });
}
const SAVE = {
  nick: 'thu',
  money: 1e6,
  route: +(E.TUYEN || 0),
  at: 0,
  ats: {},
  fuel: 200,
  dmg: 0,
  up: { eng: 0, sus: 0, lux: 0 },
  paint: 0,
  trips: 0,
  km: 0,
  drove: 0,
  stars: 0,
  seed: 5,
  run: null,
  cap: 1,
  capAdd: 0,
  gb: 0,
  gift50: 1,
  sky: +(E.SKY || 4),
  look: 1, // luôn vẽ nét nhất, khỏi lẫn với việc tự co
  ride: E.XE || 'car',
};
for (const a of process.argv)
  if (/^-?\d+(\.\d+)?(,-?\d+(\.\d+)?){3}$/.test(a)) {
    const [x, z, y, h] = a.split(',').map(Number);
    SAVE.roam = { x, z, y, h };
  }
const step = (p, n) => p.evaluate(n => __step(n), n);
async function enter(p, name) {
  if (name === 'menu') return wait(1500);
  await p.evaluate(name => {
    const all = [...document.querySelectorAll('#spots button')],
      q = /^-?\d/.test(name) ? document.querySelector('#stroll') : all.find(b => b.textContent.trim() === name);
    if (!q) throw Error(`không có chỗ "${name}", chỉ có: ${all.map(b => b.textContent.trim()).join('; ')}`);
    q.click();
  }, name);
  await wait(4500);
  if (E.QUAY) {
    await p.evaluate(() => {
      const { x, y, z } = __RO.c;
      __RO.place({ x, y, z, dir: -1 });
    });
    await wait(1800);
  }
  if (E.GOC) await p.evaluate(k => (__RO.cam = k), +E.GOC);
  await step(p, 3);
}
const scene = (p, n) =>
  p.evaluate(
    (ms, code, wet, pud) => {
      REAL.fake = { ms: Date.parse(ms), code };
      if (typeof DH !== 'undefined') DH.fake = { wet, pud };
    },
    gio(CANH[n][0]),
    ...CANH[n].slice(1),
  );
const shot = (p, n) =>
  p
    .screenshot({ path: path.join(ANH, n + '.jpg'), type: 'jpeg', quality: 85 })
    .then(() => console.log('ảnh', path.join(ANH, n + '.jpg')));

const LENH = {
  async giong(p) {
    console.log((await p.evaluate(l => giong(l), small('trua,chieu,dem'))).join('\n'));
  },
  async shader(p) {
    await p.exposeFunction('chup', n => shot(p, 'shader-' + n));
    console.log('số chương trình shader:', await p.evaluate(l => shader(l), small('trua,uot,mua,dem')));
  },
  async chup(p, pre, name, list) {
    await scene(p, list.split(',')[0]);
    await enter(p, name);
    for (const n of list.split(',')) {
      await scene(p, n);
      if (E.V) await p.evaluate(v => Object.assign(__RO.c, { v: v / 3.6, thr: 0.6 }), +E.V);
      await step(p, E.V ? 26 : 8);
      await shot(p, `${pre}-${n}`);
    }
  },
  async do(p, name, n = 'trua') {
    await scene(p, n);
    await enter(p, name);
    await step(p, 60);
    const has = await p.evaluate(() => typeof DH !== 'undefined'), // trước bước 3 chưa có DH thì chỉ đo cả khung hình
      KIND = has ? ['', 'refl', 'ao,vol', 'blur,grade', 'nhẹ'] : [''],
      ms = KIND.map(() => []);
    // Vẽ liên tục, không chờ màn hình (xem cờ của Chrome ở dưới): chờ thì card tự hạ xung, nặng nhẹ gì cũng ra số gần nhau.
    // readPixels buộc card vẽ xong mới tính giờ. Đo xen kẽ nhiều vòng rồi lấy số giữa, vì máy lúc nhanh lúc chậm.
    for (let r = 0; r < 5; r++)
      for (const [i, off] of KIND.entries())
        ms[i].push(
          await p.evaluate(
            async (off, has) => {
              if (has) {
                DH.look = off === 'nhẹ' ? 2 : 1;
                const was = (window.__was ||= { ...DH.on });
                for (const k of ['refl', 'ao', 'vol', 'blur', 'grade']) DH.on[k] = off.split(',').includes(k) ? 0 : was[k];
              }
              const g = __RO.A.gl.getContext(),
                sync = () => g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4));
              await __step(4);
              sync();
              const t = performance.now();
              await __step(14);
              sync();
              return (performance.now() - t) / 14;
            },
            off,
            has,
          ),
        );
    const mid = a => a.sort((x, y) => x - y)[a.length >> 1].toFixed(1);
    console.log(
      await p.evaluate(() => {
        const g = __RO.A.gl.getContext(),
          d = g.getExtension('WEBGL_debug_renderer_info');
        return `${d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : '?'}, ${g.drawingBufferWidth}x${g.drawingBufferHeight}`;
      }),
    );
    console.log(
      `${name}, ${n}, ms một khung hình:`,
      KIND.map((k, i) => `${k ? (k === 'nhẹ' ? 'mức Nhẹ' : 'bỏ ' + k) : 'đủ'} ${mid(ms[i])}`).join(' | '),
    );
  },
  async menu(p, pre) {
    const key = code => p.evaluate(code => dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true })), code),
      see = () =>
        p.evaluate(() => {
          const q = s => document.querySelector(s)?.textContent,
            u = typeof DH === 'undefined' ? null : DH.U; // trước bước 3 chưa có DH
          return [
            document.querySelector('#toasts')?.lastChild?.textContent,
            q('#clock'),
            q('#fps'),
            u && `ướt ${u.uWet.value.toFixed(2)} đọng ${u.uPud.value.toFixed(2)}`,
          ]
            .filter(Boolean)
            .join(' | ');
        });
    await wait(1500);
    await p.evaluate(() => document.querySelector('#skies').scrollIntoView({ block: 'center' }));
    await step(p, 4);
    await shot(p, pre + '-menu');
    await p.evaluate(() => __go());
    await enter(p, 'THPT Trung An');
    await key('KeyI');
    for (let i = await p.evaluate(() => REAL.SKIES.length); i > 0; i--) {
      await key('KeyY');
      await step(p, 6);
      console.log(await see());
    }
    await p.evaluate(() => (__go(), document.querySelector('#quit').click()));
    await wait(1600);
    await p.evaluate(() => [...document.querySelectorAll('#trips button')].find(b => !b.disabled).click());
    await wait(3500);
    await step(p, 4);
    console.log('chuyến xe khách:', await see());
    await shot(p, pre + '-chuyen');
  },
};
const small = list =>
  list.split(',').map(n => [n, gio(CANH[n][0]), CANH[n][1] === 65 ? 0.95 : 0.1, CANH[n][1] === 65 ? 1 : 0, ...CANH[n].slice(2)]);

(async () => {
  const [name, ...arg] = process.argv.slice(2);
  if (!LENH[name]) return console.log('Lệnh: ' + Object.keys(LENH).join(', ') + '. Cách dùng xem đầu tệp.');
  fs.mkdirSync(ANH, { recursive: true });
  const dem = name === 'do',
    s = await serve(),
    b = await pp.launch({
      executablePath: CHROME,
      headless: 'new',
      userDataDir: PROFILE,
      args: ['--no-first-run', '--mute-audio', '--ignore-gpu-blocklist', '--force_high_performance_gpu'].concat(
        process.platform === 'win32' ? '--use-angle=d3d11' : [],
        dem ? ['--disable-gpu-vsync', '--disable-frame-rate-limit'] : [],
      ),
    }),
    stop = setTimeout(() => {
      console.log('QUÁ 90 GIÂY, dừng');
      process.exitCode = 1;
      b.process()?.kill();
    }, 90e3);
  try {
    const p = await b.newPage(),
      mini = name === 'giong' || name === 'shader',
      url = `http://127.0.0.1:${s.address().port}/`;
    await p.setViewport({
      width: +(E.W || (dem ? 1440 : 1600)),
      height: +(E.H || 900),
      deviceScaleFactor: +(E.NET || (dem ? 1.6 : 1)), // game không vẽ nét quá 1,6 lần cỡ cửa sổ
    });
    p.on('pageerror', e => log.push('LỖI ' + e.message));
    p.on('console', m => m.type() === 'error' && log.push(m.text()));
    if (!mini) await p.evaluateOnNewDocument(prepare, SAVE);
    await p.goto(url + (mini ? 'kiem.html' + (name === 'giong' ? '?tat' : '') : ''), { waitUntil: 'load', timeout: 40e3 });
    if (!mini) await p.waitForFunction(() => !document.querySelector('#menu').hidden, { timeout: 30e3 });
    await LENH[name](p, ...arg);
  } catch (e) {
    process.exitCode = 1;
    console.log('HỎNG', e.message);
  }
  // trang chạy ngoài claude.ai nên luôn có vài dòng 404 không đáng kể
  const bad = [...new Set(log)].filter(x => !/404/.test(x));
  console.log(bad.length ? bad.slice(0, 4).join('\n').slice(0, 3000) : 'không có lỗi trong trang');
  if (bad.length) process.exitCode = 1;
  clearTimeout(stop);
  await b.close().catch(() => {});
  s.close();
  await wait(400);
  fs.rmSync(PROFILE, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
})();
