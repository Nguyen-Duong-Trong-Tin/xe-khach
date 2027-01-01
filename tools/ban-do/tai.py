"""Bước 2 của công cụ bản đồ: tải nhà của Overture Maps về .cache/nha.parquet, chỉ lấy nhà cách đường trong game dưới khoảng 300 m.
Chạy sau lay-game.js: .cache/venv/Scripts/python tools/ban-do/tai.py   (cài thư viện: pip install -r tools/ban-do/requirements.txt)
Chạy một lần cho cả bản đồ. Muốn tải lại thì xóa .cache/nha.parquet."""
import json, os, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
import duckdb

KHO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.cache')
BAN = '2026-12-16.0'
DANH_MUC = f'https://stac.overturemaps.org/{BAN}/buildings/building/collection.json'
KHUNG = (105.47, 9.99, 106.80, 10.88)  # kinh, vĩ nhỏ nhất rồi lớn nhất
O = 0.0025  # ô lọc, khoảng 275 m


def doc(url, lan=6):
    for i in range(lan):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'ban-do-tool'}), timeout=40) as r:
                return json.load(r)
        except Exception as e:
            if i == lan - 1:
                raise
            time.sleep(2 + 3 * i)


def tep_cham_khung():
    """Danh mục có 512 tệp, mỗi tệp ghi sẵn khung tọa độ; tìm những tệp chạm khung của mình."""
    luu = os.path.join(KHO, f'tep-{BAN}.json')
    if os.path.exists(luu):
        return json.load(open(luu))
    from urllib.parse import urljoin
    muc = doc(DANH_MUC)
    link = [urljoin(DANH_MUC, q['href']) for q in muc['links'] if q['rel'] == 'item']

    def xem(u):
        d = doc(u)
        b = d['bbox']
        if b[0] < KHUNG[2] and b[2] > KHUNG[0] and b[1] < KHUNG[3] and b[3] > KHUNG[1]:
            a = d['assets']
            return next(q['href'] for q in a.values() if q['href'].startswith('http'))

    with ThreadPoolExecutor(16) as ex:
        ds = [u for u in ex.map(xem, link) if u]
    json.dump(ds, open(luu, 'w'))
    return ds


def o_can():
    """Các ô nằm gần đường trong game."""
    g = json.load(open(os.path.join(KHO, 'game.json'), encoding='utf8'))
    S = set()
    for l in g['lines']:
        b = max(1, int(40 / l['ds']))
        for x, z in zip(l['x'][::b], l['z'][::b]):
            i, j = int((105.55247 - x / 109540) / O), int((10.2195 + z / 110600) / O)
            S.update((i + a, j + c) for a in (-1, 0, 1) for c in (-1, 0, 1))
    return S


def noi(con):
    con.execute(f"set extension_directory='{KHO.replace(os.sep, '/')}/duckdb'")
    con.execute('load httpfs')
    con.execute("set s3_region='us-west-2'")
    return con


def main():
    dich = os.path.join(KHO, 'nha.parquet')
    if os.path.exists(dich):
        return print('đã có', dich)
    os.makedirs(os.path.join(KHO, 'duckdb'), exist_ok=True)
    c = duckdb.connect()
    c.execute(f"set extension_directory='{KHO.replace(os.sep, '/')}/duckdb'")
    c.execute('install httpfs')  # cài một lần trước, nhiều luồng cùng cài sẽ báo "Access is denied"
    ds = tep_cham_khung()
    print(len(ds), 'tệp', *ds, sep='\n  ', flush=True)
    S = o_can()
    print(len(S), 'ô cần lấy', flush=True)

    def mot(k):
        ra = os.path.join(KHO, f'nha-{k}.parquet')
        if os.path.exists(ra):
            return
        t = time.time()
        q = noi(duckdb.connect())
        q.execute('create table o(i int, j int)')
        L = sorted(S)
        q.execute('insert into o select unnest(?), unnest(?)', [[a for a, _ in L], [b for _, b in L]])
        q.execute(f"""copy (select b.id, b.geometry, b.height, b.num_floors, b.class, b.subtype, b.names.primary as ten, b.sources[1].dataset as nguon
            from read_parquet('{ds[k]}') b join o on o.i = floor((b.bbox.xmin + b.bbox.xmax) / 2 / {O})::int and o.j = floor((b.bbox.ymin + b.bbox.ymax) / 2 / {O})::int
            where b.bbox.xmin between {KHUNG[0]} and {KHUNG[2]} and b.bbox.ymin between {KHUNG[1]} and {KHUNG[3]}) to '{ra}.tam' (format parquet, compression zstd)""")
        os.replace(ra + '.tam', ra)
        print(f'tệp {k}: {time.time() - t:.0f} s', flush=True)

    with ThreadPoolExecutor(4) as ex:
        list(ex.map(mot, range(len(ds))))
    P = [os.path.join(KHO, f'nha-{k}.parquet') for k in range(len(ds))]
    c.execute(f"copy (select * from read_parquet({P})) to '{dich}' (format parquet, compression zstd)")
    for p in P:
        os.remove(p)
    print(c.execute(f"select count(*), count(height), count(num_floors) from '{dich}'").fetchone())
    print(c.execute(f"select nguon, count(*) from '{dich}' group by 1 order by 2 desc").fetchall())


main()
