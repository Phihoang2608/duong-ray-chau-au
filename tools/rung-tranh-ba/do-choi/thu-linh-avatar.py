# Avatar tròn của 4 thủ lĩnh Chim, ghép từ hình đầu thủ lĩnh có sẵn của chủ web (img/bang-cut-leader*.webp), chỉ thêm nền xanh và viền như avatar Chim.
# Thứ tự ra: 0 Người Kiến Tạo, 1 Nhà Hiệu Triệu, 2 Tổng Chỉ Huy, 3 Kẻ Độc Tài
import os
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../games/rung-tranh-ba/img/'); S = 512
NGUON = [(0, 446, -4, -52), (2, 492, 0, 6), (1, 456, 0, -62), (3, 490, -8, 6)]    # (hình, bề ngang, lệch ngang, lệch dọc); lệch lên thì vai được kéo dài xuống cho kín đáy
def nen():
    y, x = np.mgrid[0:S, 0:S]; t = np.clip(np.hypot(x - 256, y - 215) / 330, 0, 1) ** 1.4; a, b = np.array([169, 211, 245]), np.array([43, 98, 173])
    return Image.fromarray((a + (b - a) * t[..., None]).astype('uint8')).convert('RGBA')
for i, (k, w, dx, dy) in enumerate(NGUON):
    c = Image.open(D + f'bang-cut-leader{k}.webp').convert('RGBA'); p = np.array(c)
    if k == 1:                                                                  # bỏ mảnh nền xanh lá còn sót bên phải đầu cú
        r, g, b = (p[..., j].astype(int) for j in range(3)); xx = np.arange(p.shape[1])[None, :]; a = np.where((xx > 140) & (g > r - 12), 0, p[..., 3]).astype('uint8'); o = np.array(Image.fromarray(a).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(9))); p[..., 3] = np.where(xx > 145, np.minimum(a, o), a); c = Image.fromarray(p)
    h = round(c.height * w / c.width); c = c.resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(3, 60, 2))
    if dy < 0:                                                                  # kéo dài phần vai: lặp mấy hàng dưới cùng, làm mờ rồi hòa dần vào phần thật
        q = np.array(c)[:-6].astype(float); n = 6 - dy; q = np.vstack([q, q[-6:].mean(0, keepdims=True).repeat(n, 0)])
        m = np.array(Image.fromarray(q.astype('uint8'), 'RGBA').filter(ImageFilter.GaussianBlur(9))).astype(float); t = np.clip((np.arange(len(q)) - (len(q) - n - 26)) / 26, 0, 1)[:, None, None]
        q[..., :3] = (q[..., :3] * (1 - t) + m[..., :3] * t) * (1 - .22 * np.clip((np.arange(len(q)) - (len(q) - n - 26)) / (n + 26), 0, 1))[:, None, None]; c = Image.fromarray(q.astype('uint8'), 'RGBA')
    L = Image.new('RGBA', (S, S)); L.paste(c, ((S - w) // 2 + dx, S - 16 - h + dy), c)
    z = Image.new('RGBA', (S, S), (15, 20, 45, 0)); z.putalpha(L.getchannel('A').filter(ImageFilter.GaussianBlur(10)).point(lambda v: v * 95 // 255))
    n = Image.alpha_composite(Image.alpha_composite(nen(), z), L)
    m = Image.new('L', (S * 2, S * 2)); ImageDraw.Draw(m).ellipse([6, 6, S * 2 - 6, S * 2 - 6], fill=255); n.putalpha(m.resize((S, S), Image.LANCZOS))
    d = Image.new('RGBA', (S * 2, S * 2)); q = ImageDraw.Draw(d); q.ellipse([8, 8, S * 2 - 8, S * 2 - 8], outline='#ffffff', width=34); q.ellipse([4, 4, S * 2 - 4, S * 2 - 4], outline='#3a2412', width=10)
    Image.alpha_composite(n, d.resize((S, S), Image.LANCZOS)).resize((256, 256), Image.LANCZOS).save(D + f'thu-linh-dau-{i}-2.webp', quality=90)
