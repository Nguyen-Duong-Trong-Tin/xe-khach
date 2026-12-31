// Ba loại xe để đi dạo. WB: khoảng cách hai trục; tail, nose: từ trục sau ra đuôi, ra mũi; half: nửa bề ngang; pts: các điểm dò lề, điểm cuối là giữa xe
// lat: lực ngang khi đánh lái, curve: khi tự chậm lại trước khúc cua; law: tốc độ luật cho phép ngoài khu dân cư khi có, không có dải phân cách
const RIDES = {
  sedan: {
    n: 'Sedan',
    t: 'Sedan hạng sang: êm, tự sang số, vào được cao tốc.',
    key: 'car',
    WB: SCAR.WB,
    tail: -1.08,
    nose: 4.02,
    mid: 1.5,
    half: 0.97,
    side: 1.05,
    pts: [
      [0.86, 3.75],
      [-0.86, 3.75],
      [0.86, -0.85],
      [-0.86, -0.85],
      [0, 1.5],
    ],
    see: [-0.5, 1, 2.5, 3.5],
    wk: 0.055,
    thr: [3.2, 1.35],
    brk: [4, 1.7, 5.4],
    roll: [0.3, 0.012],
    drag: 0.00042,
    lat: 3.5,
    st: [4.6, 0.9],
    curve: 2.1,
    look: 5.5,
    cam: { r: 6.3, min: 3.7, y: 0.85, look: 1.05, at: 1.6, ahead: 1.6, e: 0.23, fov: 50 },
    hood: [1.16, 2.95],
    eye: [-0.075, 62],
    mir: [1.06, 1.06, 1.95, -0.045, 0.15],
    beam: [4.1, 0.75, 34],
    nar: 0,
    snd: 'sedan',
  },
  coach: {
    n: 'Xe khách',
    t: 'Xe khách Cánh Cò: dài 12 m nên ôm cua rộng, tự chọn số sàn hay số tự động.',
    key: 'paint',
    WB: 6.2,
    tail: -2.9,
    nose: 9.02,
    mid: 3.06,
    half: 1.27,
    side: 1.42,
    pts: [
      [1.2, 8.5],
      [-1.2, 8.5],
      [1.2, 3],
      [-1.2, 3],
      [1.2, -2.5],
      [-1.2, -2.5],
      [0, 3.06],
    ],
    see: [-2, 0, 2, 4, 6, 8.5],
    wk: 0.012,
    thr: [3, 1.2],
    brk: [4, 1.5, 5.2],
    roll: [0.1, 0.003],
    drag: 0.0003,
    lat: 2.8,
    st: [3.2, 0.42],
    curve: 1.6,
    look: 8,
    law: [80, 70],
    cam: { r: 14.5, min: 9, y: 2.5, look: 2.3, at: 3.2, ahead: 3, e: 0.23, fov: 54 },
    hood: [1.3, 9.25],
    eye: [-0.1, 60],
    mir: [1.62, 2.45, 8.6, -0.12, 0.16],
    beam: [9.2, 1.6, 40],
    nar: 0,
    snd: 'coach',
    gear: {
      top: [1, 2, 3, 4, 5, 6].map(topOf),
      a1: 3.7,
      cap: 1.75,
      idle: 650,
      red: REV,
      up: [0.56, 0.86],
      dn: [0.34, 0.6],
      kick: 0.95,
      wait: 0.8,
      sh: 0.32,
      eb: 0.3,
      rs: 5,
      rev: 3,
    },
  },
  moto: {
    n: 'Côn tay 150',
    t: 'Xe côn tay 150 sáu số: nhỏ gọn, dễ lách. Dẫn đường tự né cao tốc vì cao tốc cấm xe máy.',
    key: 'moto',
    WB: MOTO.WB,
    tail: -0.62,
    nose: 1.6,
    mid: 0.6,
    half: 0.38,
    side: 0.55,
    pts: [
      [0.33, 1.45],
      [-0.33, 1.45],
      [0.3, -0.35],
      [-0.3, -0.35],
      [0, 0.6],
    ],
    see: [0, 1.2],
    wk: 0.1,
    thr: [6, 3],
    brk: [6, 3, 7],
    roll: [0.12, 0.004],
    drag: 0.00135,
    lat: 5.2,
    st: [6.5, 1.7],
    curve: 3,
    look: 4,
    law: [70, 60],
    cam: { r: 4.1, min: 2.6, y: 0.78, look: 1.02, at: 0.7, ahead: 1.2, e: 0.2, fov: 52 },
    hood: [1.02, 1.5],
    eye: [-0.13, 68],
    mir: [0.42, 1.22, 0.9, -0.05, 0.1],
    beam: [1.5, 0.85, 30],
    nar: 0.55,
    snd: 'moto',
    gear: {
      top: [46, 70, 92, 110, 126, 140].map(v => v / 3.6),
      a1: 5,
      cap: 4.4,
      idle: 1500,
      red: 10500,
      up: [0.52, 0.9],
      dn: [0.34, 0.62],
      kick: 0.97,
      wait: 0.45,
      sh: 0.12,
      eb: 0.55,
      rs: 11,
      rev: 1.1,
    },
  },
};
// Xe khách trong chế độ đi dạo: mượn vỏ xe và khoang lái của chế độ chạy chuyến
class CoachRide {
  constructor({ model, cabin }) {
    this.m = model;
    this.cab = cabin;
    this.g = model.g;
    this.body = model.body;
    this.eye = EYE;
    this.f = {};
  }
  paint(i) {
    if (this.pi === i) return;
    this.pi = i;
    this.m.paint(i, true);
    this.cab.style(i);
  }
  inside(v) {
    this.m.ext.visible = !v;
    for (const w of this.m.wheels) w.visible = !v;
    this.cab.g.visible = v;
  }
  pose(x, y, z, h, pitch, v, steer, f, dt, blink) {
    this.g.visible = true;
    this.body.position.y = 0;
    this.m.pose(x, y, z, h, pitch, v, steer, f, dt, blink);
  }
  tick(c, f, dt, rain, blink, lim, S) {
    this.cab.update(
      {
        steer: c.steer,
        ay: c.ay,
        ax: c.a,
        v: c.v,
        rpm: c.rpm,
        rev: c.rev,
        mt: !!S.gb,
        gear: c.neu ? 0 : c.g,
        neu: c.neu,
        fuel: S.fuel ?? 200,
        heat: 0,
      },
      { ...f, eng: true, tank: 300 },
      dt,
      rain,
      rain > 0.15,
      blink,
      lim,
    );
  }
}
