# Hình Nỏ dễ nhận hơn ở cỡ nhỏ: lấy đúng cái nỏ của nút Bắn nỏ (img/nut-strike.webp) đặt lên nền ô đồ có sẵn, rồi thay vào hai lá Nỏ Chim, Nỏ Chuột
import os
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../games/rung-tranh-ba/img/')
T = np.array(Image.open(D + 'do-crossbow.webp').convert('RGB')).astype(float); y, x = np.mgrid[-1:1:96j, -1:1:96j]      # nền ô đồ: xóa cái nỏ cũ, lấp bằng màu nền trơn khớp với phần còn lại
trong = (abs(x) < .78) & (abs(y) < .78); ve_cu = trong & ((T.min(2) < 205) | (np.ptp(T, axis=2) > 14)); ve_cu = np.array(Image.fromarray((ve_cu * 255).astype('uint8')).filter(ImageFilter.MaxFilter(7))) > 0
A = np.stack([np.ones_like(x), x, y, x * y, x * x, y * y], 2); g = trong & ~ve_cu
for c in range(3): T[..., c][trong & ve_cu] = (A[trong & ve_cu] @ np.linalg.lstsq(A[g], T[..., c][g], rcond=None)[0])
NEN = Image.fromarray(T.clip(0, 255).astype('uint8'))
no = Image.open(D + 'nut-strike.webp').convert('RGBA'); no = no.crop(no.getbbox())
def ve(S, co):                                                              # nền ô đồ, nỏ nằm giữa
    n = NEN.resize((S, S), Image.LANCZOS).convert('RGBA'); k = S * co / max(no.size); a = no.resize((round(no.width * k), round(no.height * k)), Image.LANCZOS)
    L = Image.new('RGBA', (S, S)); L.paste(a, ((S - a.width) // 2, (S - a.height) // 2), a); return Image.alpha_composite(n, L).convert('RGB')
ve(96, .80).save(D + 'do-no.webp', quality=92)
CX, CY, R = 130.5, 435, 24.5                                                # ô tròn hình đồ trên lá bài 360x523
for t in ('chim', 'chuot'):
    b = Image.open(D + f'bai-no-{t}.webp').convert('RGB'); S = 4 * 60; m = Image.new('L', (S, S)); ImageDraw.Draw(m).ellipse([S / 2 - R * 4, S / 2 - R * 4, S / 2 + R * 4, S / 2 + R * 4], fill=255); m = m.resize((60, 60), Image.LANCZOS)
    b.paste(ve(240, .62).resize((60, 60), Image.LANCZOS), (round(CX - 30), round(CY - 30)), m); b.save(D + f'bai-no-{t}-2.webp', quality=92)
