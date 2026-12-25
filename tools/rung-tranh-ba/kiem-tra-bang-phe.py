"""Chạy với python3 và Playwright. Đặt CHROME_PATH nếu không dùng Chromium của Playwright.
Chỉ tải tệp cục bộ. Mọi tình huống thử đều nằm trong bộ nhớ của một trang tạm.
"""
import os
from pathlib import Path
from urllib.parse import urlparse, unquote

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
ORIGIN = "http://localhost:8790"
URL = ORIGIN + "/games/rung-tranh-ba/#kiem-tra"
SIZES = [(568, 320), (640, 360), (667, 375), (740, 360), (812, 375), (844, 390),
         (896, 414), (932, 430), (768, 432), (1024, 640), (1280, 500), (1280, 560),
         (1366, 600), (1366, 650), (1366, 700), (1366, 768), (1920, 1080)]


def serve(route):
    url = route.request.url
    if not url.startswith(ORIGIN + "/") or route.request.resource_type == 'media':
        return route.abort()
    path = (ROOT / unquote(urlparse(url).path).lstrip('/')).resolve()
    if path.is_dir():
        path = path / "index.html"
    if ROOT not in path.parents or not path.is_file():
        return route.fulfill(status=404, body="missing")
    return route.fulfill(path=path)


# Không sửa mã game. Dùng ván cục bộ có sẵn, cho bốn phe vào cùng một bàn.
INIT = """() => {
  const g = window.__game, s = g.S;
  g.stopParade(true);
  g.renderer.setAnimationLoop(null);
  document.body.classList.remove('inmenu', 'lbskin');
  document.body.classList.add('playing');
  document.querySelector('#menu').style.display = 'none';
  s.order = ['cat', 'bird', 'wood', 'vag'];
  s.ai = {cat:false, bird:true, wood:true, vag:true};
  s.turn = 'bird'; s.phase = 'day'; s.leader = 3; s.vp.bird = 1;
  s.decree.move = Array.from({length:12}, (_,i)=>({suit:i ? 'rabbit' : 'bird', viz:i===0, done:i<9}));
  s.decree.build = [{suit:'bird',viz:true}];
  s.decree.recruit = []; s.decree.attack = [];
  s.cur = {col:'move',i:9};
  s.vag.items = ['x','d','r'].map(st=>({k:'sword',st}));
  s.vag.qf[0] = {n:'Đuổi cướp',s:'fox',i:['sword','sword']};
  s.vag.qd.fox = 2;
  g.refresh();
}"""
# Kiểm tra vùng thật sự bị cắt, điểm chạm chính giữa và hai nút cạnh nhau.
LAYOUT = """() => {
  const errors = [], el = document.querySelector('#tinh .tb'), rect = t=>t.getBoundingClientRect();
  const check = (v, msg)=>{if(v>1.5)errors.push(msg+': '+Math.round(v))};
  for (const n of [document.documentElement,el,...el.querySelectorAll('.nd,.mot,.las,.slenh,.tnv button,.tui span')]){
    check(n.scrollHeight-n.clientHeight,'dọc '+n.className);
    check(n.scrollWidth-n.clientWidth,'ngang '+n.className);
  }
  const btns = [...el.querySelectorAll('button')].filter(t=>t.getClientRects().length);
  const label = t=>t.dataset.gt||t.dataset.t||t.className;
  btns.forEach((b,i)=>{
    const r=rect(b);
    if(!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))errors.push('bị che '+label(b));
    for(const a of btns.slice(0,i)){
      const q=rect(a);
      if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>3 && Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>3)
        errors.push('đè '+label(a)+' / '+label(b));
    }
  });
  return errors;
}"""


def run(page):
    ev = page.evaluate
    ev(INIT)
    q = page.locator
    q('#chip_bird .nut').tap()
    assert q('#tinh.on').count() == 1 and q('#fpn.on').count() == 0
    assert q('#tinh .ld.cu').get_attribute('data-gt') == 'sl:move:9'
    q('#tinh .nhieu').tap()
    assert q('#tinh .gn li').count() == 12
    page.keyboard.press('Escape')
    q('#tinh [data-gt=hl]').tap()
    assert 'mất 1 điểm' in q('#tinh .gn').inner_text()
    q('#tinh .gx').tap()
    for num in range(4):
        ev("n=>{__game.S.leader=n; __game.refresh()}",num)
        assert q('#tinh [data-t=bird] img').get_attribute('src').endswith(f'dau-{num}.webp')
        assert q('#tinh .tlg img').get_attribute('src') == q('#tinh [data-t=bird] img').get_attribute('src')
        assert q('#tinh [data-gt="tai:2"]').count() == (num != 0)
    q('#tinh [data-gt=tay]').tap()
    assert not q('#tinh .gn [data-lb]').count()
    q('#tinh .gx').tap()
    q('#tinh [data-t=wood]').tap()
    q('#tinh [data-gt=uh]').tap()
    assert not q('#tinh .gn .dsk').count()
    q('#tinh .gx').tap()
    q('#tinh [data-t=vag]').tap()
    q('#tinh [data-gt="nvm:0"]').tap()
    assert 'Đã dùng' in q('#tinh .gn').inner_text() and '+3 điểm' in q('#tinh .gn').inner_text()
    ev("()=>{__game.S.vag.items.shift(); __game.refresh()}")
    assert 'Bị hỏng' in q('#tinh .gn').inner_text()
    q('#tinh .gx').tap()
    q('#tinh [data-t=cat]').tap()
    q('#tinh .quan').tap()
    q('#tinh .xem').tap()
    q('#soiLai').tap()
    assert q('#tinh .gt.on').count()==1
    q('#tinh .gx').tap()
    box = q('#tinh [data-gt="tai:0"]').bounding_box()
    page.mouse.move(box['x']+10, box['y']+10)
    page.mouse.down()
    page.wait_for_timeout(460)
    page.mouse.up()
    assert q('#tinh .gt.on').count()==1
    page.keyboard.press('Escape')
    q('#tinh .hoi').tap()
    assert q('#tinh .hd').is_visible()
    page.keyboard.press('Escape')
    assert q('#tinh .mot').is_visible()
    page.keyboard.press('Escape')
    assert not q('#tinh').is_visible()
    ev("""()=>{const s=__game.S;s.turn='wood';s.phase='evening';s.off=3;s.actions=1;__fpn.open('wood')}""")
    assert q('#tinh .sq b').inner_text()=='1/3'
    ev("""()=>{const s=__game.S;s.turn='bird';s.phase='day';s.dom.vag={suit:'fox'};s.coal='cat';__fpn.open('vag')}""")
    q('#tinh [data-gt=diem]').tap()
    assert 'Đội Mèo' in q('#tinh .gn').inner_text()
    q('#tinh .gx').tap()
    ev("()=>{delete __game.S.dom.vag;__game.S.coal=null}")
    print('OK thao tác, thủ lĩnh, quyền xem, số liệu và vật phẩm',flush=True)
    # Bốn nền phải khác nhau. Tách vùng chỉ số, phần chính và tài năng ở mọi cỡ màn hình.
    fails=[]
    for w,h in SIZES:
        page.set_viewport_size({'width':w,'height':h})
        backgrounds=set()
        for f in ('cat','bird','wood','vag'):
            ev('f=>__fpn.open(f)',f)
            err=ev(LAYOUT)
            if err:fails.append([w,h,f,err])
            base, stats, section, gap = ev("""() => {
              const panel=document.querySelector('#tinh .tb'), body=panel.querySelector('.mot');
              const color=(el,pseudo)=>getComputedStyle(el,pseudo).backgroundColor;
              return [color(panel,'::after'), color(body.querySelector('.so')),
                      color(body.querySelector('.ba3,.tos,.tui')), parseFloat(getComputedStyle(body).rowGap)];
            }""")
            backgrounds.add(base)
            tones={base,stats,section}
            assert len(tones)==3 and not tones.intersection({'rgb(255, 255, 255)','rgba(0, 0, 0, 0)'}), (w,h,f,tones)
            assert gap and gap>0, (w,h,f,gap)
        assert len(backgrounds)==4, (w,h,backgrounds)
    page.set_viewport_size({'width':360,'height':640})
    assert q('#rot').is_visible()
    page.set_viewport_size({'width':844,'height':390})
    for n in (2,3,4):
        ev("n=>{__game.S.order=['cat','bird','wood','vag'].slice(0,n);__fpn.open('cat')}",n)
        assert q('#tinh nav button').count()==n
        assert not ev(LAYOUT)
    assert not fails, fails
    print('OK', len(SIZES)*4,'bảng ngang, xoay dọc và 2–4 phe')


if __name__ == '__main__':
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv('CHROME_PATH'),
            args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
        pg=browser.new_page(viewport={'width':844,'height':390},has_touch=True,
                            is_mobile=True,service_workers='block')
        pg.set_default_timeout(12000)
        errors=[]
        pg.on('pageerror',lambda e:errors.append(str(e)))
        pg.route('**/*',serve)
        pg.add_init_script("localStorage.setItem('pbg-skip','1');window.__seed=44")
        pg.goto(URL, wait_until='domcontentloaded')
        pg.wait_for_function('!!window.__fpn',timeout=30000)
        pg.evaluate('document.fonts.ready')
        run(pg)
        assert not errors, errors
        browser.close()
