#!/usr/bin/env python3
"""Thử nhanh game Đường Ray (Ticket to Ride) trên máy local, không cần Firebase/MQTT thật.
Cách dùng (chạy server ở gốc repo trước: python3 -m http.server 8790):
  python3 tools/test/drtest.py duong-ray-bac-my 1440x900      # máy tính
  python3 tools/test/drtest.py duong-ray-chau-au 390x844      # điện thoại dọc
Kết quả: ảnh /tmp/dr_<game>_<WxH>_{menu,room,game}.png và in lỗi JS nếu có.
Trong ván có thể gọi trực tiếp biến toàn cục: G (trạng thái ván), ME, isMyTurn(), render(), renderMap()."""
import sys, os
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__))
g=sys.argv[1] if len(sys.argv)>1 else 'duong-ray-chau-au'
W,H=[int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '1440x900').split('x')]
tag=f'/tmp/dr_{g}_{W}x{H}'
with sync_playwright() as p:
  b=p.chromium.launch(); ctx=b.new_context(viewport={'width':W,'height':H})
  ctx.route('**/firebasejs/**',lambda r:r.fulfill(path=f'{HERE}/mockfb.js',content_type='text/javascript') if 'app-compat' in r.request.url else r.fulfill(body='',content_type='text/javascript'))
  ctx.route('**/mqtt.min.js',lambda r:r.fulfill(path=f'{HERE}/mockmqtt.js',content_type='text/javascript'))
  ctx.add_init_script("localStorage.setItem('pbg-ib',String(Date.now())); localStorage.setItem('__mu','test@x.com');")
  pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:200]))
  pg.goto(f'http://localhost:8790/games/{g}/index.html'); pg.wait_for_timeout(3000)
  pg.evaluate("(()=>{const b=document.querySelector('#pbg-login [data-g]'); if(b) b.click();})()"); pg.wait_for_timeout(2500)
  pg.evaluate("document.querySelectorAll('#pbg-gate,#pbg-login,#pj-ov').forEach(e=>{e.classList.remove('open');e.style.display='none'}); const r=document.getElementById('rotateOk'); if(r) r.click();")
  pg.screenshot(path=tag+'_menu.png')
  ov=pg.evaluate("!!document.getElementById('brr-ov')&&document.getElementById('brr-ov').classList.contains('open')")
  if not ov: pg.locator('#startBtn').click(); pg.wait_for_timeout(400)
  pg.screenshot(path=tag+'_room.png')
  pg.locator('#brr-ov [data-go]').click(); pg.wait_for_timeout(3000)
  pg.evaluate("(()=>{const v=[...document.querySelectorAll('.vticket')].filter(x=>x.offsetParent); v.slice(0,2).forEach(x=>x.click());})()"); pg.wait_for_timeout(400)
  pg.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/Giữ|Xác nhận/.test(b.textContent)&&!b.disabled); if(b) b.click();})()"); pg.wait_for_timeout(2500)
  pg.screenshot(path=tag+'_game.png')
  pg.screenshot(path=tag+'_game.png')
  pg.evaluate("document.getElementById('mnBtn').click()"); pg.wait_for_timeout(400); pg.screenshot(path=tag+'_more.png')
  pg.evaluate("document.body.click(); document.getElementById('mnBtn').click(); document.getElementById('nvHome').click()"); pg.wait_for_timeout(400); pg.screenshot(path=tag+'_home.png')
  print('phase', pg.evaluate("typeof G!=='undefined'&&G?G.phase:null"), 'players', pg.evaluate("typeof G!=='undefined'&&G?G.players.map(p=>p.name+(p.isBot?'('+p.lvl+')':'')):null"))
  print('errors', errs or 'không có')
  print('ảnh:', tag+'_menu.png', tag+'_room.png', tag+'_game.png')
