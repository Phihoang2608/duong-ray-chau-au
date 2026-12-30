# Khung riêng cho lá Thống trị (vàng đính đá đỏ) và lá Phục kích (thép có răng nhọn). Chỉ là khung: không phủ lên màu, chữ hay tranh của lá.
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
s = rect(2.55, 13, fill='none', stroke='#5a2f04', stroke_width=5.1) + rect(2.4, 13.1, fill='none', stroke='url(#v)', stroke_width=3.7)
for x, y, a, b in mep(2.4, 13.1, 7.2): s += '<circle cx="%s" cy="%s" r="1" fill="#b3201a" stroke="#6b3a05" stroke-width=".35"/>' % (f(x), f(y))
luu('khung-thong-tri-2.svg', s, V)
# ---------- PHỤC KÍCH
T = '<linearGradient id="t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2faff"/><stop offset=".3" stop-color="#8fa6b6"/><stop offset=".52" stop-color="#e0edf4"/><stop offset=".75" stop-color="#6b8292"/><stop offset="1" stop-color="#d3e3ec"/></linearGradient>'
s = ''
for x, y, a, b in mep(3.4, 12.2, 5): s += '<path d="%s" fill="#1b2a36"/>' % pt([(x-b*2.5, y+a*2.5), (x+a*2.7, y+b*2.7), (x+b*2.5, y-a*2.5)])      # răng nhọn quanh mép trong
s += rect(2.1, 13.4, fill='none', stroke='#1b2a36', stroke_width=4.2) + rect(1.9, 13.6, fill='none', stroke='url(#t)', stroke_width=2.3)
luu('khung-phuc-kich-2.svg', s, T)
