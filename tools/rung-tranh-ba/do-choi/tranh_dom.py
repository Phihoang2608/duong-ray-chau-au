# Tranh 4 lá Thống trị, ghép từ chính hình trong game: nền bản đồ nen-7, ô xây, biển loài.
# Cáo, Thỏ, Chuột: 3 khu của loài đó. Chim: 2 góc đối diện của bản đồ.
# Chạy: python3 tranh_dom.py <thư mục chứa bien-fox.png, bien-rabbit.png, bien-mouse.png (LOAI[k].b trong index.html)> <thư mục ra>
import sys, os, math, random
from PIL import Image, ImageDraw, ImageFilter, ImageChops
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../games/rung-tranh-ba/'); BIEN, RA = sys.argv[1], sys.argv[2]
W, H, Q = 640, 500, 2; w, h = W * Q, H * Q
nen = Image.open(G + 'do-choi/nen-7.webp').convert('RGB'); K = nen.size[0] / 1600
TAM = {0: (437, 331), 1: (830, 303), 2: (1153, 326), 3: (626, 420), 4: (386, 498), 5: (595, 570), 6: (955, 491), 7: (1228, 510), 8: (875, 687), 9: (414, 706), 10: (651, 726), 11: (1145, 713)}
o_xay = Image.open(G + 'do-choi/nha-o-5.webp').convert('RGBA'); o_xay = o_xay.crop(o_xay.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox())
bien = {k: Image.open(f'{BIEN}/bien-{k}.png').convert('RGBA') for k in ['fox', 'rabbit', 'mouse']}; bien['bird'] = Image.open(G + 'img/nv-bird-3.webp').convert('RGBA')

def nen_rung(seed, x0, y0):                                   # rừng và bãi cỏ lấy thẳng từ bản đồ
    c = nen.crop((int(x0 * K), int(y0 * K), int((x0 + 330) * K), int((y0 + 258) * K))).resize((w, h), Image.LANCZOS); return c
def khu(anh, i, x, y, rong):                                  # một khu đất thật trên bản đồ, kèm vành cỏ quanh nó, mép tan vào nền
    cx, cy = TAM[i]; a, b = 118, 92; m = nen.crop((int((cx - a) * K), int((cy - b) * K), int((cx + a) * K), int((cy + b) * K))); s = rong / (145 * K); m = m.resize((int(m.width * s), int(m.height * s)), Image.LANCZOS)
    k = Image.new('L', m.size, 0); ImageDraw.Draw(k).ellipse((m.width * .15, m.height * .15, m.width * .85, m.height * .85), fill=255); k = k.filter(ImageFilter.GaussianBlur(m.width * .022)); anh.paste(m, (int(x - m.width / 2), int(y - m.height / 2)), k)
def duong(anh, P, rong, seed=3):                              # đường đất nối các khu
    m = Image.new('L', anh.size, 0); d = ImageDraw.Draw(m); pts = []
    for (x0, y0), (x1, y1), cong in P:
        L = math.hypot(x1 - x0, y1 - y0); nx, ny = -(y1 - y0) / L, (x1 - x0) / L
        for t in range(0, 101):
            t /= 100; e = 4 * t * (1 - t) * cong; r = rong * (1 + .07 * math.sin(t * 23 + seed)); x, y = x0 + (x1 - x0) * t + nx * e, y0 + (y1 - y0) * t + ny * e; d.ellipse((x - r, y - r * .72, x + r, y + r * .72), fill=255)
    vien = m.filter(ImageFilter.GaussianBlur(5)); random.seed(seed); hat = Image.effect_noise(anh.size, 34).convert('L').filter(ImageFilter.GaussianBlur(2.2))
    dat = Image.merge('RGB', [hat.point(lambda v, c=c: max(0, min(255, int(c + (v - 128) * .9)))) for c in (176, 126, 78)]); toi = Image.new('RGB', anh.size, (104, 70, 38))
    anh.paste(toi, (0, 0), vien.point(lambda v: int(min(255, v * 1.5) * .7))); anh.paste(dat, (0, 0), m.filter(ImageFilter.ErosionFilter(9) if hasattr(ImageFilter, 'ErosionFilter') else ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(2)))
def dat(anh, im, x, y, rong, bong=.45):                       # đặt một hình có bóng đổ; y là chân hình
    im = im.resize((int(rong), int(im.height * rong / im.width)), Image.LANCZOS); a = im.getchannel('A'); b = Image.new('L', anh.size, 0); b.paste(a, (int(x - im.width / 2 + rong * .03), int(y - im.height + rong * .06))); b = b.filter(ImageFilter.GaussianBlur(rong * .035)).point(lambda v: int(v * bong)); anh.paste(Image.new('RGB', anh.size, (30, 22, 8)), (0, 0), b); anh.paste(im, (int(x - im.width / 2), int(y - im.height)), im)
def sac(anh, toi, giua, sang, k):                             # ngả về màu loài như tranh các lá khác
    g = anh.convert('L'); lut = []
    for ch in range(3): lut += [int(toi[ch] + (giua[ch] - toi[ch]) * v / 128) if v < 128 else int(giua[ch] + (sang[ch] - giua[ch]) * (v - 128) / 127) for v in range(256)]
    return Image.blend(anh, Image.merge('RGB', [g] * 3).point(lut), k)
def quang(anh, x, y, r, mau, k):                              # vùng sáng quanh khu cần giữ
    m = Image.new('L', anh.size, 0); ImageDraw.Draw(m).ellipse((x - r, y - r * .74, x + r, y + r * .74), fill=int(255 * k)); m = m.filter(ImageFilter.GaussianBlur(r * .28)); return ImageChops.screen(anh, Image.composite(Image.new('RGB', anh.size, mau), Image.new('RGB', anh.size, 0), m))
MAU = {'fox': ((58, 14, 10), (190, 84, 48), (255, 226, 178)), 'rabbit': ((60, 44, 6), (196, 156, 44), (255, 244, 196)), 'mouse': ((66, 28, 6), (214, 122, 44), (255, 234, 190)), 'bird': ((6, 34, 44), (46, 134, 128), (214, 248, 236))}
def viet(ten, khus, vt, rong, cho, goc):
    a = nen_rung(1, *goc); a = sac(a, *MAU[ten], .62)
    a2 = Image.new('RGB', a.size); a2.paste(a); X = [(x * w, y * h) for x, y in vt]
    if ten != 'bird': duong(a, [(X[0], X[1], -26), (X[1], X[2], 26), (X[2], X[0], 26)], 26)
    else: duong(a, [(X[0], X[1], 150)], 26)
    for i, (x, y) in zip(khus, X): khu(a, i, x, y, rong * w)
    a = sac(a, *MAU[ten], .3)
    for x, y in X: a = quang(a, x, y, rong * w * .5, (255, 238, 190), .22)
    for x, y in X:
        r = rong * w; dat(a, o_xay, x - r * .17, y - r * .11, r * .29, .3); dat(a, o_xay, x + r * .17, y - r * .11, r * .29, .3)
        dat(a, bien[ten], x, y + r * cho, r * (.54 if ten != 'bird' else .5))
    v = Image.new('L', a.size, 0); ImageDraw.Draw(v).ellipse((-w * .12, -h * .14, w * 1.12, h * 1.14), fill=255); a = Image.composite(a, sac(a, *MAU[ten], .5).point(lambda c: int(c * .62)), v.filter(ImageFilter.GaussianBlur(110)))
    a.resize((W, H), Image.LANCZOS).save(f'{RA}/tranh-dom2-{ten}.webp', quality=90, method=6)
BA = [(.235, .33), (.765, .33), (.5, .755)]
viet('fox', [0, 7, 10], BA, .425, .37, (20, 40)); viet('rabbit', [1, 3, 11], BA, .425, .37, (1130, 30)); viet('mouse', [2, 6, 8], BA, .425, .37, (300, 725)); viet('bird', [0, 11], [(.27, .31), (.73, .72)], .52, .37, (1000, 725))
