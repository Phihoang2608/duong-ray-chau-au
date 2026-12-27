# Tranh 4 lá Thống trị, ghép từ chính hình trong game: nền bản đồ nen-7, biển loài.
# Cáo, Thỏ, Chuột: 3 khu của loài đó. Chim: 2 góc đối diện của bản đồ.
# Chạy: python3 tranh_dom.py <thư mục chứa bien-fox.png, bien-rabbit.png, bien-mouse.png (LOAI[k].b trong index.html)> <thư mục ra>
import sys, os
from PIL import Image, ImageDraw, ImageFilter, ImageChops
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../games/rung-tranh-ba/'); BIEN, RA = sys.argv[1], sys.argv[2]
W, H, Q = 640, 500, 2; w, h = W * Q, H * Q
nen = Image.open(G + 'do-choi/nen-7.webp').convert('RGB'); K = nen.size[0] / 1600
TAM = {0: (437, 331), 1: (830, 303), 2: (1153, 326), 3: (626, 420), 4: (386, 498), 5: (595, 570), 6: (955, 491), 7: (1228, 510), 8: (875, 687), 9: (414, 706), 10: (651, 726), 11: (1145, 713)}
bien = {k: Image.open(f'{BIEN}/bien-{k}.png').convert('RGBA') for k in ['fox', 'rabbit', 'mouse']}; bien['bird'] = Image.open(G + 'img/nv-bird-3.webp').convert('RGBA')

def khu(anh, i, x, y, rong):                                  # một khu đất thật trên bản đồ, kèm vành cỏ quanh nó, mép tan vào nền
    cx, cy = TAM[i]; a, b = 118, 92; m = nen.crop((int((cx - a) * K), int((cy - b) * K), int((cx + a) * K), int((cy + b) * K))); s = rong / (145 * K); m = m.resize((int(m.width * s), int(m.height * s)), Image.LANCZOS)
    k = Image.new('L', m.size, 0); ImageDraw.Draw(k).ellipse((m.width * .15, m.height * .15, m.width * .85, m.height * .85), fill=255); k = k.filter(ImageFilter.GaussianBlur(m.width * .022)); anh.paste(m, (int(x - m.width / 2), int(y - m.height / 2)), k)
def dat(anh, im, x, y, rong, bong=.45):                       # đặt một hình có bóng đổ; y là chân hình
    im = im.resize((int(rong), int(im.height * rong / im.width)), Image.LANCZOS); a = im.getchannel('A'); b = Image.new('L', anh.size, 0); b.paste(a, (int(x - im.width / 2 + rong * .03), int(y - im.height + rong * .06))); b = b.filter(ImageFilter.GaussianBlur(rong * .035)).point(lambda v: int(v * bong)); anh.paste(Image.new('RGB', anh.size, (30, 22, 8)), (0, 0), b); anh.paste(im, (int(x - im.width / 2), int(y - im.height)), im)
def sac(anh, toi, giua, sang, k):                             # ngả về màu loài như tranh các lá khác
    g = anh.convert('L'); lut = []
    for ch in range(3): lut += [int(toi[ch] + (giua[ch] - toi[ch]) * v / 128) if v < 128 else int(giua[ch] + (sang[ch] - giua[ch]) * (v - 128) / 127) for v in range(256)]
    return Image.blend(anh, Image.merge('RGB', [g] * 3).point(lut), k)
def quang(anh, x, y, r, mau, k):                              # vùng sáng quanh khu cần giữ
    m = Image.new('L', anh.size, 0); ImageDraw.Draw(m).ellipse((x - r, y - r * .74, x + r, y + r * .74), fill=int(255 * k)); m = m.filter(ImageFilter.GaussianBlur(r * .28)); return ImageChops.screen(anh, Image.composite(Image.new('RGB', anh.size, mau), Image.new('RGB', anh.size, 0), m))
MAU = {'fox': ((58, 14, 10), (190, 84, 48), (255, 226, 178)), 'rabbit': ((60, 44, 6), (196, 156, 44), (255, 244, 196)), 'mouse': ((66, 28, 6), (214, 122, 44), (255, 234, 190)), 'bird': ((6, 34, 44), (46, 134, 128), (214, 248, 236))}
# nền là cả bản đồ thu nhỏ, nhuộm màu loài và mờ đi; các khu cần giữ nằm gần đúng chỗ thật, xa nhau, to và sáng lên
def viet(ten, khus):
    M = MAU[ten]; m = nen.crop((int(330 * K), int(222 * K), int(1262 * K), int(800 * K))).resize((w, h), Image.LANCZOS); a = sac(m, *M, .8).point(lambda c: int(c * (.72 if ten == 'bird' else .6))); r = (.375 if ten == 'bird' else .42) * w
    for i, x, y in khus: khu(a, i, x * w, y * h, r)
    a = sac(a, *M, .22)
    for i, x, y in khus: a = quang(a, x * w, y * h, r * .62, (255, 238, 190), .34)
    for i, x, y in khus: dat(a, bien[ten], x * w, y * h + r * .3, r * .6)
    a.resize((W, H), Image.LANCZOS).save(f'{RA}/tranh-dom2-{ten}.webp', quality=90, method=6)
viet('fox', [(0, .2, .225), (7, .8, .4), (10, .36, .775)]); viet('rabbit', [(1, .5, .225), (9, .2, .77), (11, .8, .77)])
viet('mouse', [(2, .8, .225), (4, .2, .4), (8, .64, .775)]); viet('bird', [(0, .185, .215), (11, .815, .775)])
