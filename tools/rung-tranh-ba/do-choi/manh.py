"""Cắt sẵn từng công trình thành mảnh vỡ theo đúng màu và nét của nó (tấm ván, viên đá, mảnh vải...).
Đọc nha-*.webp, ghi games/rung-tranh-ba/do-choi/manh.json: {món: [[màu trung bình, x, y, x, y, ...], ...]}, toạ độ 0..1000 trên ảnh, gốc ở góc trên trái.
Chạy: python3 tools/rung-tranh-ba/do-choi/manh.py  (vẽ lại hình nhà nào thì chạy lại)"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import ConvexHull
DO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../games/rung-tranh-ba/do-choi/')
MON = {'sawmill': (6, 40), 'workshop': (7, 38), 'recruiter': (5, 42), 'roost': (8, 48), 'base_fox': (5, 42), 'keep-t': (5, 60), 'keep-p': (5, 60), 'ruin': (5, 36), 'sym': (6, 13), 'go': (1, 13)}
def doc(ten, n): return np.asarray(Image.open(f'{DO}nha-{ten}-{n}.webp').convert('RGBA')).astype(float)
O = doc('o', 5)
def gon(P, n):                                                        # bớt đỉnh, giữ những góc lớn nhất
    P = list(map(tuple, P))
    while len(P) > n:
        S = [abs((P[i-1][0]-P[i][0])*(P[(i+1) % len(P)][1]-P[i][1])-(P[i-1][1]-P[i][1])*(P[(i+1) % len(P)][0]-P[i][0])) for i in range(len(P))]; P.pop(int(np.argmin(S)))
    return P
def cat(ten, n, K):
    A = doc(ten, n); h, w = A.shape[:2]; mat = (A[..., 3] > 236) & ~((A[..., :3].max(-1) < 26) & (A[..., 3] < 250)); tk = ten in ('sym', 'go')      # bỏ cả bóng đổ
    if ten not in ('sym', 'go') and not ten.startswith('keep'):       # bỏ khung đá của ô xây: khung đó ở lại trên bàn khi nhà đã mất
        mat &= ~((O[..., 3] > 150) & (np.abs(A[..., :3] - O[..., :3]).max(-1) < 34))
        mat = nd.binary_opening(mat, iterations=3)
    y, x = np.nonzero(mat); tr = slice(None, None, 3); y, x = y[tr], x[tr]; C = A[y, x, :3]
    dt = len(y) * 3; canh = (dt / K) ** .5; F = np.c_[x / canh, y / canh, C / (400. if tk else 62.)]
    rng = np.random.RandomState(7); T = F[[rng.randint(len(F))]]       # gieo tâm xa nhau rồi gom
    d = ((F - T[0]) ** 2).sum(1)
    for _ in range(K - 1): i = rng.choice(len(F), p=d / d.sum()); T = np.vstack([T, F[i]]); d = np.minimum(d, ((F - F[i]) ** 2).sum(1))
    for _ in range(14):
        L = np.argmin(((F[:, None, :] - T[None]) ** 2).sum(-1), 1)
        T = np.array([F[L == k].mean(0) if (L == k).any() else T[k] for k in range(len(T))])
    ra = []
    for k in range(len(T)):
        m = np.zeros((h, w), bool); q = L == k
        if q.sum() < 12: continue
        m[y[q], x[q]] = True; m = nd.binary_closing(m, iterations=3); lb, c = nd.label(m, np.ones((3, 3)))
        for j in range(1, c + 1):
            yy, xx = np.nonzero(lb == j)
            if len(yy) < dt / K * .10 or np.ptp(xx) < 5 or np.ptp(yy) < 5: continue
            P = np.c_[xx, yy]; P = P[ConvexHull(P).vertices]; t = P.mean(0); P = t + (P - t) * 1.05; P = gon(P, 7)
            c3 = np.median(A[yy, xx, :3], 0).astype(int); ra.append(['%02x%02x%02x' % tuple(c3)] + [int(round(v)) for p in P for v in (np.clip(p[0] / w, 0, 1) * 1000, np.clip(p[1] / h, 0, 1) * 1000)])
    return ra
if __name__ == '__main__':
    R = {t: cat(t, n, k) for t, (n, k) in MON.items()}
    open(DO + 'manh.json', 'w').write(json.dumps(R, separators=(',', ':')))
    print({t: len(v) for t, v in R.items()}, os.path.getsize(DO + 'manh.json'))
    if len(sys.argv) > 1:                                              # vẽ thử để soi
        from PIL import ImageDraw
        tam = Image.new('RGB', (1600, 900), '#7f9a5a')
        for i, (t, (n, k)) in enumerate(MON.items()):
            a = Image.open(f'{DO}nha-{t}-{n}.webp').convert('RGBA'); d = ImageDraw.Draw(a); W, H = a.size
            for s in R[t]: P = [(s[j] / 1000 * W, s[j+1] / 1000 * H) for j in range(1, len(s), 2)]; d.line(P + [P[0]], fill='#ff00ff', width=3)
            b = a.getbbox(); a.thumbnail((400, 440)); a = a.resize((int(a.width), int(a.height))); tam.paste(a, (i % 5 * 320 - 20, i // 5 * 450), a)
        tam.save(sys.argv[1])
