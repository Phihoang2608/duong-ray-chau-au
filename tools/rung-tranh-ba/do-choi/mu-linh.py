# Mũ lính theo màu phe cho bảng thông tin: đổi màu chùm lông xanh của img/bang-troop.webp, phần mũ sắt giữ nguyên
import os, colorsys
from PIL import Image
import numpy as np
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../games/rung-tranh-ba/')
a = np.array(Image.open(G + 'img/bang-troop.webp').convert('RGBA')).astype(float) / 255; r, g, b = a[..., 0], a[..., 1], a[..., 2]
lo = np.clip(((b - r) - .02) / .08, 0, 1)                                   # lông xanh: xanh dương hơn đỏ
do = np.clip((r - np.maximum(g, b) - .22) / .15, 0, 1)                      # túm lông đỏ ở gốc
v = a[..., :3].max(2); v = np.clip(v * 1.75, 0, 1)
for f, (dam, sang) in {'cat': ('#8f3606', '#ffa04a'), 'bird': ('#0e3f94', '#5aa9ff'), 'wood': ('#1c5a17', '#6fd35f')}.items():
    h = lambda c: np.array([int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]); m = h(dam) + (h(sang) - h(dam)) * np.clip((v[..., None] - .25) / .7, 0, 1); o = a.copy(); k = np.maximum(lo, do)[..., None]; o[..., :3] = o[..., :3] * (1 - k) + m * k * np.clip(v[..., None] * 1.6, .25, 1)
    Image.fromarray((o * 255).clip(0, 255).astype('uint8')).save(G + f'do-choi/mu-{f}.webp', quality=92)
