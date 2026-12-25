#!/usr/bin/env python3
"""Dựng BẢN PHỤ của web 1 Ván Board Game: y hệt bản chính, chạy ở một địa chỉ khác không dùng tên miền 1vanbgvn.com.
   python3 dung.py <thư mục mã nguồn> <thư mục ra> <địa chỉ bản phụ, có / ở cuối> [mã commit]
Chỉ đổi: ảnh/biểu tượng/ảnh xem trước đang trỏ thẳng về 1vanbgvn.com, bảo Google đừng ghi bản phụ, mã nhận dạng app.
Không đụng luật chơi, giao diện, tài khoản hay phòng chơi. Sai một điều kiện ở cuối là dừng, không phát hành."""
import json, os, re, shutil, sys, time

CHINH = 'https://1vanbgvn.com'
# Không cần cho người chơi: mã máy chủ, bài thử, công cụ, trang quản lý riêng của chủ web, tên miền riêng, bản đồ trang cho Google
BO = {'.git', '.github', '.claude', 'tests', 'server', 'push-server', 'tools', 'firebase', 'admin', 'quan-ly',
      'CNAME', 'CLAUDE.md', 'README.md', 'RANK-DESIGN.md', 'robots.txt', 'sitemap.xml'}
NOINDEX = '<meta name="robots" content="noindex">'


def sua_html(t, goc):
    t = re.sub(r'<link\b[^>]*\brel=["\']canonical["\'][^>]*>\s*', '', t, flags=re.I)
    t = re.sub(r'<meta\b[^>]*\bname=["\'](?:robots|googlebot)["\'][^>]*>\s*', '', t, flags=re.I)
    t = re.sub(r'<script\b[^>]*\btype=["\']application/ld\+json["\'][^>]*>.*?</script>\s*', '', t, flags=re.I | re.S)
    t = re.sub(re.escape(CHINH) + r'(?:/|(?=["\'#?<\s]))', lambda m: goc, t)
    n = re.search(r'<head(?:\s[^>]*)?>', t, re.I) or re.search(r'<html(?:\s[^>]*)?>', t, re.I) or re.search(r'<!doctype[^>]*>', t, re.I)
    i = n.end() if n else 0
    return t[:i] + '\n' + NOINDEX + t[i:]


def main():
    src, ra, goc = sys.argv[1:4]
    sha = sys.argv[4] if len(sys.argv) > 4 else ''
    if not re.fullmatch(r'https?://[^\s/]+/(?:[^\s/]+/)*', goc):
        sys.exit('địa chỉ bản phụ phải có / ở cuối: ' + goc)
    if os.path.exists(ra):
        sys.exit('thư mục ra đã có: ' + ra)
    shutil.copytree(src, ra, ignore=lambda d, ten: [x for x in ten if os.path.abspath(d) == os.path.abspath(src) and x in BO])

    html = 0
    for d, _, fs in os.walk(ra):
        for f in fs:
            if f.lower().endswith(('.html', '.htm')):
                p = os.path.join(d, f)
                with open(p, encoding='utf-8', newline='') as h:
                    t = h.read()
                with open(p, 'w', encoding='utf-8', newline='') as h:
                    h.write(sua_html(t, goc))
                html += 1

    # App cài từ bản phụ là một app riêng, không lẫn với app cũ cùng địa chỉ github.io
    duong = re.sub(r'^https?://[^/]+', '', goc)
    p = os.path.join(ra, 'manifest.json')
    with open(p, encoding='utf-8') as h:
        m = json.load(h)
    m['id'] = duong + 'index.html'
    with open(p, 'w', encoding='utf-8') as h:
        json.dump(m, h, ensure_ascii=False, indent=1)

    # Địa chỉ github.io dùng chung với các trang khác của Phi: chỉ dọn bộ nhớ đệm của chính web này
    p = os.path.join(ra, 'sw.js')
    with open(p, encoding='utf-8') as h:
        s = h.read()
    s2 = s.replace('ks.filter(k => k !== C && k !== A)', "ks.filter(k => k.startsWith('pbg-') && k !== C && k !== A)")
    if s2 == s:
        print('::warning::sw.js đã đổi cách dọn bộ nhớ đệm, xem lại dung.py')
    with open(p, 'w', encoding='utf-8') as h:
        h.write(s2)
    v = int(re.search(r'const V = (\d+)', s).group(1))

    # Bạn đang ở web chính mời chơi thì link mời là 1vanbgvn.com: ở bản phụ phải mở đúng phòng đó ngay tại địa chỉ phụ
    p = os.path.join(ra, 'core', 'account.js')
    with open(p, encoding='utf-8', newline='') as h:
        s = h.read()
    s2 = s.replace('P.go=u=>{ if(!u) return;', "P.go=u=>{ if(!u) return; u=String(u).replace(/^https?:\\/\\/(www\\.)?1vanbgvn\\.com\\//i,location.origin+'" + duong + "');", 1)
    if s2 == s:
        print('::warning::core/account.js đã đổi P.go, link mời từ web chính sẽ không tự đổi sang địa chỉ phụ')
    with open(p, 'w', encoding='utf-8', newline='') as h:
        h.write(s2)

    with open(os.path.join(ra, 'ban-phu.json'), 'w', encoding='utf-8') as h:
        json.dump({'v': v, 'ma': sha, 'luc': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}, h)

    # ---------- kiểm lại ----------
    loi = []
    for f in ('index.html', 'sw.js', 'manifest.json', 'v/index.html', 'core/account.js', 'core/room.js', 'core/table.js', 'core/fbconfig.js', 'games/da-quy/index.html'):
        if not os.path.isfile(os.path.join(ra, f)):
            loi.append('thiếu ' + f)
    for x in BO:
        if os.path.exists(os.path.join(ra, x)):
            loi.append('còn sót ' + x)
    nang = 0
    for d, _, fs in os.walk(ra):
        for f in fs:
            p = os.path.join(d, f)
            nang += os.path.getsize(p)
            if f.lower().endswith(('.html', '.htm', '.js', '.css', '.json')):
                with open(p, encoding='utf-8', errors='replace') as h:
                    t = h.read()
                ten = os.path.relpath(p, ra)
                if CHINH in t:
                    loi.append('còn trỏ thẳng về tên miền chính: ' + ten)
                if f.lower().endswith(('.html', '.htm')) and (t.count(NOINDEX) != 1 or 'rel="canonical"' in t):
                    loi.append('chưa chặn Google: ' + ten)
    if nang > 900 * 1024 * 1024:
        loi.append('nặng quá 900 MB, GitHub Pages chỉ nhận 1 GB')
    print(f'V={v} · {html} trang · {nang / 1048576:.0f} MB · {goc}')
    if loi:
        sys.exit('KHÔNG ĐẠT:\n' + '\n'.join(loi[:40]))


if __name__ == '__main__':
    main()
