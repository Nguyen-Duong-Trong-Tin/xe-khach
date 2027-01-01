"""Ảnh nhìn từ trên xuống cho từng km của một đoạn, để dò bằng mắt. Ghi vào .cache/anh/<đoạn>-<km>.png.
Xám: mặt đường trong game. Vàng: đường thật. Xanh dương: nước trong game. Xanh lá nhạt viền: nước thật.
Viền đỏ nhạt: nhà thật chưa dời. Cam: mặt tiền sau khi dời. Nâu: nhà phía trong. Đỏ đặc: bị bỏ. Tím: công trình có tên. Hồng: vùng giữ bản cũ."""
import os
import numpy as np, shapely
from PIL import Image, ImageDraw, ImageFont

RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.cache', 'anh')


def ve(ten, W, ti=1.7, km=1000):
    os.makedirs(RA, exist_ok=True)
    chu = ImageFont.truetype('arial.ttf', 17) if os.name == 'nt' else ImageFont.load_default()
    for li, a, b in W['cfg']['duong']:
        l = W['L'][li]
        b = min(b, (len(l.p) - 1) * l.ds)
        for s in range(int(a // km) * km, int(b), km):
            P = l.p[int(s / l.ds):int(min(b, s + km) / l.ds) + 1]
            x0, z0 = P.min(0) - 170
            x1, z1 = P.max(0) + 170
            # tây bên trái, bắc ở trên như bản đồ thường
            T = lambda Q: [((x1 - x) * ti, (z1 - z) * ti) for x, z in Q]
            im = Image.new('RGB', (int((x1 - x0) * ti), int((z1 - z0) * ti)), '#e9ecdf')
            d = ImageDraw.Draw(im, 'RGBA')
            khung = shapely.box(x0, z0, x1, z1)

            def da(g, fill=None, vien=None, w=1):
                for q in shapely.get_parts(g):
                    if q.geom_type == 'Polygon' and not q.is_empty and q.intersects(khung):
                        C = T(q.exterior.coords)
                        if fill:
                            d.polygon(C, fill=fill)
                        if vien:
                            d.line(C, fill=vien, width=w)
            da(W['nuoc'].intersection(khung), '#8fc3dc')
            for e in W['E']:
                t = e.get('tags', {})
                if 'geometry' in e and (t.get('natural') == 'water' or 'waterway' in t):
                    Q = [q for q in e['geometry'] if q]
                    if len(Q) > 1:
                        d.line(T([W['geo'](q['lat'], q['lon']) for q in Q]), fill='#2a9a6a', width=2)
            da(W['giu'], '#f5b8c860')
            da(W['cho'], '#f5d8b860')
            for m in W['gan']:
                da(m.hinh.buffer(m.hw, cap_style='flat'), '#8a8d90' if not m.own else '#b0b2b4')
            for g, loai, t, _ in W['D']:
                if g.intersects(khung):
                    d.line(T(g.coords), fill='#e0a400' if loai < 6 else '#d8c060', width=3 if loai < 6 else 1)
            for _, g in W['chiem']:
                da(g, '#a070d0a0')
            for q in W['XONG'] + W['bo_ra']:
                da(q['goc'], None, '#e0606070')
            for q in W['XONG']:
                da(q['g'], '#f08a30d0' if q['mat'] else '#9a7a5ad0', '#402010')
            for q in W['bo_ra']:
                if q['ly'] != 'vùng khóa':
                    da(W['khung'](q['r']), '#e01818')
            for m in range(0, len(P), max(1, int(100 / l.ds))):
                (x, z), = T([P[m]])
                d.text((x - 12, z - 9), str(int(s + m * l.ds)), fill='#101010', font=chu)
            f = os.path.join(RA, f'{ten}-{li}-{s // km:02d}.png')
            im.save(f)
    print('ảnh ở', RA)
