# Bỏ nền vàng nướng sẵn trong hình các nút việc (img/nut-*-2.webp) để mặt nút lấy màu của phe đang đi; hình vẽ giữ nguyên
import os
from PIL import Image, ImageFilter
import numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../games/rung-tranh-ba/img/')
def loang(ok, goc):                                                    # vùng nối liền với điểm gốc
    r = np.zeros_like(ok); r[goc] = ok[goc]
    while True:
        n = r.copy(); n[1:] |= r[:-1]; n[:-1] |= r[1:]; n[:, 1:] |= r[:, :-1]; n[:, :-1] |= r[:, 1:]; n &= ok
        if (n == r).all(): return r
        r = n
for t in ['move-2', 'attack-2', 'recruit-2', 'build-2', 'overwork-2', 'extra-2', 'craft-2', 'spread-2', 'organize-2', 'revolt-2', 'train-2', 'adddecree']:
    a = np.array(Image.open(D + f'nut-{t}.webp').convert('RGBA')).astype(float); S = a.shape[0]; y, x = np.mgrid[:S, :S]; r = np.hypot(x - S / 2 + .5, y - S / 2 + .5) / (S / 2)
    nen = np.median(a[(r > .80) & (r < .85)][:, :3], axis=0); d = np.sqrt(((a[..., :3] - nen) ** 2).sum(2))
    trong = r < .885; gan = (d < 34) & trong; g = np.zeros_like(gan); g[(r > .8) & (r < .86)] = True; bo = loang(gan, g)
    kin = gan & ~bo & (d < 16)                                          # lỗ kín giữa hình (khe kiếm, tay búa): chỉ bỏ mảng đủ lớn, đúng màu nền
    if t in ('attack-2', 'recruit-2', 'craft-2', 'spread-2', 'organize-2', 'overwork-2', 'move-2'):
        while kin.any():
            i = tuple(np.argwhere(kin)[0]); m = np.zeros_like(kin); m[i] = True; v = loang(gan & ~bo, m); kin &= ~v
            if 25 < v.sum(): bo |= v
    con = trong & ~bo; giu = np.zeros_like(con)                          # bỏ các đốm vụn sót lại ở mép vòng tròn
    while con.any():
        i = tuple(np.argwhere(con)[0]); m = np.zeros_like(con); m[i] = True; v = loang(con, m); con &= ~v
        if v.sum() > 160: giu |= v
    al = np.where(giu, 255, 0).astype('uint8'); al = np.array(Image.fromarray(al).filter(ImageFilter.GaussianBlur(.7))).astype(float)
    vien = (al > 0) & (al < 255); a[..., :3] = np.where((vien & (d < 90))[..., None], a[..., :3] * .55, a[..., :3])          # mép còn dính màu nền thì cho tối theo nét viền
    a[..., 3] = al; im = Image.fromarray(a.clip(0, 255).astype('uint8')); im = im.crop(im.getbbox()); k = 124 / max(im.size); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    o = Image.new('RGBA', (128, 128)); o.paste(im, ((128 - im.width) // 2, (128 - im.height) // 2)); o.save(D + f"nut-{t.replace('-2', '')}-3.webp", quality=92)
