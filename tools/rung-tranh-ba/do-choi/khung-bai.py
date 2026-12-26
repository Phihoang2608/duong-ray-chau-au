# Khung riêng cho lá Thống trị (viền vàng, vòng nguyệt quế, vương miện) và lá Phục kích (viền thép, gai nhọn, hai dao găm).
# python3 khung-bai.py <thư mục do-choi>
import math, sys
D = sys.argv[1]
def rect(k, rx, **a): return '<rect x="%g" y="%g" width="%g" height="%g" rx="%g" %s/>' % (k, k, 100-2*k, 140-2*k, rx, ' '.join('%s="%s"' % (x.replace('_', '-'), y) for x, y in a.items()))
def luu(ten, s, defs): open(D + '/' + ten, 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140"><defs>%s</defs>%s</svg>' % (defs, s))
f = lambda v: ('%.2f' % v).rstrip('0').rstrip('.')
def pt(P, dong=True): return 'M' + 'L'.join(f(x) + ' ' + f(y) for x, y in P) + ('Z' if dong else '')
def mep(k, r, buoc):   # điểm và hướng vào trong, chạy quanh khung bo góc
    W, H = 100-2*k, 140-2*k; ds = [('l', k+r, k, 1, 0, W-2*r), ('c', 100-k-r, k+r, -90), ('l', 100-k, k+r, 0, 1, H-2*r), ('c', 100-k-r, 140-k-r, 0), ('l', 100-k-r, 140-k, -1, 0, W-2*r), ('c', k+r, 140-k-r, 90), ('l', k, 140-k-r, 0, -1, H-2*r), ('c', k+r, k+r, 180)]
    P = []
    for d in ds:
        if d[0] == 'l':
            n = max(1, round(d[5]/.5)); P += [(d[1]+d[3]*d[5]*i/n, d[2]+d[4]*d[5]*i/n, -d[4], d[3]) for i in range(n)]
        else:
            n = max(1, round(r*math.pi/2/.5)); P += [(d[1]+r*math.cos(math.radians(d[3]+90*i/n)), d[2]+r*math.sin(math.radians(d[3]+90*i/n)), -math.cos(math.radians(d[3]+90*i/n)), -math.sin(math.radians(d[3]+90*i/n))) for i in range(n)]
    n = round(len(P)*.5/buoc); return [P[int(i*len(P)/n)] for i in range(n)]
# ---------- THỐNG TRỊ
V = '<linearGradient id="v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".28" stop-color="#f2b632"/><stop offset=".5" stop-color="#ffe588"/><stop offset=".72" stop-color="#d48d12"/><stop offset="1" stop-color="#ffe9a0"/></linearGradient>'
s = rect(3.1, 12.6, fill='none', stroke='#5a2f04', stroke_width=6.2) + rect(2.9, 12.8, fill='none', stroke='url(#v)', stroke_width=4.6)
for x, y, a, b in mep(2.9, 12.8, 7.2): s += '<circle cx="%s" cy="%s" r="1.05" fill="#8c1d18" stroke="#6b3a05" stroke-width=".35"/>' % (f(x), f(y))
la = ''
for sx in (1, -1):   # hai nhánh nguyệt quế ôm phần chữ
    X = lambda x: 50 + sx*(x-50); th = [(19, 134.2), (12.5, 129.5), (9.3, 122), (8.8, 113.5)]
    la += '<path d="M%s %s C%s %s %s %s %s %s" fill="none" stroke="#7a4a06" stroke-width="1.5" stroke-linecap="round"/>' % tuple(f(v) for p in th for v in (X(p[0]), p[1]))
    for i in range(6):
        t = .06 + i*.17; q = [(1-t)**3, 3*t*(1-t)**2, 3*t*t*(1-t), t**3]; x, y = [sum(q[j]*th[j][k] for j in range(4)) for k in (0, 1)]; g = 200 + i*13
        for d in (-46, 40):
            a = math.radians(g+d); L = 5.6 - i*.25; w = 1.55; c, z = math.cos(a), math.sin(a)
            la += '<path d="M%s %sQ%s %s %s %sQ%s %s %s %sZ" fill="url(#v)" stroke="#6b3a05" stroke-width=".45"/>' % tuple(f(v) for v in (X(x), y, X(x+c*L*.5-z*w), y+z*L*.5+c*w, X(x+c*L), y+z*L, X(x+c*L*.5+z*w), y+z*L*.5-c*w, X(x), y))
s += la
s += '<g transform="translate(0 -6)">'   # vương miện nằm trên mép dưới của tranh, không chạm chữ
s += '<path d="%s" fill="url(#v)" stroke="#5a2f04" stroke-width="1.3" stroke-linejoin="round"/>' % pt([(37.5, 108.6), (35, 95.2), (42.6, 100.4), (50, 91.6), (57.4, 100.4), (65, 95.2), (62.5, 108.6)])
s += '<path d="M37.2 105.4H62.800" stroke="#8c1d18" stroke-width="1.7"/>' + ''.join('<circle cx="%s" cy="%s" r="1.9" fill="#d8342a" stroke="#5a2f04" stroke-width=".8"/>' % p for p in ((35, 94.6), (50, 91), (65, 94.6))) + '</g>'
luu('khung-thong-tri-1.svg', s, V)
# ---------- PHỤC KÍCH
T = '<linearGradient id="t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9f6ff"/><stop offset=".3" stop-color="#7f97a8"/><stop offset=".52" stop-color="#d5e6ef"/><stop offset=".75" stop-color="#5a7181"/><stop offset="1" stop-color="#c9dce6"/></linearGradient>'
s = ''; G = mep(4.8, 10.9, 6.1)
for i, (x, y, a, b) in enumerate(G):   # hàng gai chĩa vào trong
    if y < 26: continue       # chừa chỗ cho tên lá
    L = 5.2 if i % 2 else 3.4; w = 2.5; s += '<path d="%s" fill="#16242f" stroke="#a9c3d0" stroke-width=".5" stroke-linejoin="round"/>' % pt([(x-b*w, y+a*w), (x+a*L, y+b*L), (x+b*w, y-a*w)])
s += rect(3, 12.700, fill='none', stroke='#101b24', stroke_width=6) + rect(2.6, 13.1, fill='none', stroke='url(#t)', stroke_width=2.4) + rect(4.9, 10.9, fill='none', stroke='#33495a', stroke_width=1)
s += '<g transform="translate(5 -3.6) scale(.9)"><circle cx="50" cy="101" r="10.2" fill="#14212b" stroke="url(#t)" stroke-width="2"/>'
for g in (-45, 45):   # hai dao găm bắt chéo
    s += '<g transform="rotate(%d 50 101)"><path d="M50 88.500L52.6 93V103.500H47.4V93Z" fill="url(#t)" stroke="#0c151c" stroke-width=".7" stroke-linejoin="round"/><path d="M50 90V103" stroke="#4a6070" stroke-width=".7"/><path d="M45.200 104.300H54.8" stroke="#0c151c" stroke-width="3" stroke-linecap="round"/><path d="M45.200 104.300H54.8" stroke="#e0b04a" stroke-width="1.700" stroke-linecap="round"/><path d="M50 105.500V110" stroke="#0c151c" stroke-width="3.400" stroke-linecap="round"/><path d="M50 105.500V110" stroke="#9a4a2a" stroke-width="2.100" stroke-linecap="round"/></g>' % g
s += '</g>'
luu('khung-phuc-kich-1.svg', s, T)
