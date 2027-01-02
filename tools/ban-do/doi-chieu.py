"""So nhà lấy từ bản đồ vệ tinh với 400 m đã đo từng căn bằng ảnh ở Trung An (LOTS trong trungan.js). Chỉ để biết dữ liệu chính xác tới đâu, không ghi gì.
Chạy: python tools/ban-do/doi-chieu.py"""
import importlib.util, os, sys
import numpy as np
spec = importlib.util.spec_from_file_location('x', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'xu-ly.py'))
x = importlib.util.module_from_spec(spec)
spec.loader.exec_module(x)


def main():
    W = x.lam('921')
    dich = W['G']['A9'] - 4499.6
    M, lo = W['M'], W['G']['lo']
    L = []
    for q in W['XONG'] + [q for q in W['bo_ra'] if q['ly'] == 'vùng khóa']:
        g = x.khung(q['r'])
        P = np.array([(k[0] * M.ds, k[1]) for k in (M.chieu(*p) for p in list(g.exterior.coords)[:4])])
        L.append((P[:, 0].min(), P[:, 0].max(), P[:, 1], q))
    for side in (-1, 1):
        A = sorted((q['lo'] + dich, q['hi'] + dich) for q in lo if q['side'] == side and not q['open'])
        B = [(a, b) for a, b, d, q in L if np.sign(d.mean()) == side and abs(d).min() < 16 and b > A[0][0] and a < A[-1][1]]
        s = np.arange(A[0][0], A[-1][1], 0.25)
        phu = lambda I: np.any([(s >= a) & (s <= b) for a, b in I], 0)
        pa, pb = phu(A), phu(B)
        mep = np.array([v for ab in A for v in ab])
        e = np.array([abs(mep - v).min() for ab in B for v in ab if A[0][0] < v < A[-1][1]])
        print(f"phía {side:+d}: đo tay {len(A)} căn, bản đồ {len(B)} khối; cùng có nhà hoặc cùng trống {100 * (pa == pb).mean():.0f}% chiều dài; "
              f"đo tay có mà bản đồ trống {100 * (pa & ~pb).mean():.0f}%, ngược lại {100 * (pb & ~pa).mean():.0f}%; "
              f"mép nhà lệch trung vị {np.median(e):.1f} m, 80% dưới {np.quantile(e, 0.8):.1f} m; bề ngang trung vị {np.median([b - a for a, b in A]):.1f} so với {np.median([b - a for a, b in B]):.1f} m")


main()
