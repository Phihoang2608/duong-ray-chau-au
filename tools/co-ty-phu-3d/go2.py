import sys
from playwright.sync_api import sync_playwright
ids=sys.argv[1:]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':512,'height':512}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    pg.goto('http://localhost:8801/render2.html'); pg.wait_for_function('window.ready',timeout=20000)
    for i in ids:
        try: pg.evaluate(f'window.render("{i}")'); pg.wait_for_timeout(250); pg.locator('canvas').screenshot(path=f'out/i_{i}.png',omit_background=True)
        except Exception as e: errs.append(f'{i}: {str(e)[:200]}')
    print('lỗi:',errs[:6]); b.close()
