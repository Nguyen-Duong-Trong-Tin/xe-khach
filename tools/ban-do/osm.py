"""Tải đường, sông rạch, cầu và lớp đất của OpenStreetMap qua Overpass, từng khung một, lưu đệm trong .cache/osm/.
Dùng từ xu-ly.py; chạy riêng: python osm.py <vĩ nhỏ> <kinh nhỏ> <vĩ lớn> <kinh lớn>"""
import hashlib, json, os, sys, time, urllib.parse, urllib.request

KHO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.cache', 'osm')
MAY = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']


def tai(v0, k0, v1, k1):
    b = f'{v0:.4f},{k0:.4f},{v1:.4f},{k1:.4f}'
    f = os.path.join(KHO, hashlib.md5(b.encode()).hexdigest()[:12] + '.json')
    if os.path.exists(f):
        return json.load(open(f, encoding='utf8'))['elements']
    os.makedirs(KHO, exist_ok=True)
    q = f"""[out:json][timeout:90];(way[highway]({b});way[waterway]({b});way[natural=water]({b});relation[natural=water]({b});
way[landuse]({b});way[natural=wetland]({b}););out tags geom({b});"""
    for i in range(6):
        try:
            r = urllib.request.Request(MAY[i % 2], urllib.parse.urlencode({'data': q}).encode(), {'User-Agent': 'ban-do-tool'})
            with urllib.request.urlopen(r, timeout=120) as a:
                d = json.load(a)
            d['khung'] = b
            json.dump(d, open(f, 'w', encoding='utf8'), ensure_ascii=False)
            return d['elements']
        except Exception as e:
            print('  Overpass bận, thử lại:', e, flush=True)
            time.sleep(8 + 8 * i)
    raise SystemExit('Không tải được OpenStreetMap, chạy lại sau')


if __name__ == '__main__':
    import collections
    E = tai(*map(float, sys.argv[1:5]))
    C = collections.Counter()
    for e in E:
        t = e.get('tags', {})
        for k in ('highway', 'waterway', 'natural', 'landuse'):
            if k in t:
                C[k + '=' + t[k]] += 1
                break
    print(len(E), C.most_common(40))
    for e in E:
        t = e.get('tags', {})
        if t.get('bridge') or t.get('waterway'):
            print({k: v for k, v in t.items() if k in ('name', 'ref', 'bridge', 'waterway', 'highway', 'width')})
