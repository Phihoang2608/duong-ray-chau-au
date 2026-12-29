"""Ghép 12 góc quay của vương miện thành một tấm 4 x 3. Dùng: python 5-ghep-vuong-mien.py <thư mục ảnh của vuong-mien.py> <tấm ra .webp>
Chỉnh vàng tươi hơn cho hợp ngai trong hình của Phi, in ra hằng số VM để dán vào hon-loan.js."""
import sys, glob
import numpy as np
from PIL import Image
thu, ra = sys.argv[1:3]; F = [Image.open(f).convert('RGBA') for f in sorted(glob.glob(thu + '/g*.png'))]; assert len(F) == 12
def mau(f):
    a = np.asarray(f).astype(float); r, g, b = a[..., 0].copy(), a[..., 1].copy(), a[..., 2].copy(); nong = np.clip((r - b) / 90, 0, 1); lanh = np.clip((b - r) / 90, 0, 1)
    a[..., 0] = r * (1 + .10 * nong - .35 * lanh); a[..., 1] = g * (1 + .20 * nong + .08 * lanh); a[..., 2] = b * (1 - .12 * nong + .16 * lanh); return Image.fromarray(np.clip(a, 0, 255).astype('uint8'), 'RGBA')
CO = F[0].width; hop = [f.getchannel('A').point(lambda v: 255 * (v > 6)).getbbox() for f in F]; x0, y0, x1, y1 = min(h[0] for h in hop), min(h[1] for h in hop), max(h[2] for h in hop), max(h[3] for h in hop); x0 = min(x0, CO - x1); x1 = CO - x0
W = 300; z = W / (x1 - x0); H = round((y1 - y0) * z); T = Image.new('RGBA', (4 * W + 9, 3 * H + 6)); d = CO / 2.86 * z
for i, f in enumerate(F): T.paste(mau(f).crop((x0, y0, x1, y1)).resize((W, H), Image.LANCZOS), (i % 4 * (W + 3), i // 4 * (H + 3)))
T.save(ra, quality=82, alpha_quality=88, method=6)
print(f'VM = {{w: {W}, h: {H}, dai: {round((CO / 2 + 1.2 * .9877 * CO / 2.86 - y0) * z)}, rong: {round(2.2 * d)}}}', T.size)
