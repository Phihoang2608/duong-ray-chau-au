#!/usr/bin/env python3
# Phát hiện CHỒNG LỚP (overlap) + TRÀN NGANG + CUỘN TOÀN TRANG cho web 1 Ván Board Game.
# Chỉ báo giao nhau giữa các phần tử KHÔNG phải cha-con (containment không tính là chồng lớp)
# và chỉ với phần giao đủ lớn (mặc định > 6px mỗi chiều).
#
# Dùng:  python3 check_overlap.py <game_id> [bots] [width] [height]
#   vd:  python3 check_overlap.py lat-7 4 360 640
# Cần: server `python3 -m http.server 8790` chạy ở gốc repo; Chrome ở /usr/bin/google-chrome.
#
# Thoát 0 nếu SẠCH (không overlap thật, không tràn ngang, không cuộn). Khác 0 nếu có lỗi.
import sys, asyncio
from playwright.async_api import async_playwright

GID   = sys.argv[1] if len(sys.argv) > 1 else 'lat-7'
BOTS  = sys.argv[2] if len(sys.argv) > 2 else '4'
VW    = int(sys.argv[3]) if len(sys.argv) > 3 else 360
VH    = int(sys.argv[4]) if len(sys.argv) > 4 else 640
URL   = f'http://localhost:8790/games/{GID}/'

# MQTT giả qua BroadcastChannel để chơi offline tự động
STUB = ("window.mqtt={connect:()=>{const bc=new BroadcastChannel('mq');const s={};"
        "const o={on(e,f){o['_'+e]=f;if(e==='connect')setTimeout(()=>f(),30);return o},"
        "subscribe(t,b,c){(Array.isArray(t)?t:[t]).forEach(x=>s[x]=1);c&&c();return o},"
        "unsubscribe(){return o},publish(t,m){bc.postMessage({t,m:String(m)})},end(){},"
        "once(e,f){o['_'+e]=f;return o}};bc.onmessage=e=>{if(o._message&&s[e.data.t])"
        "o._message(e.data.t,e.data.m)};return o}};")

# Quét mọi phần tử NHÌN THẤY ở nửa trên (header/thanh công cụ hay chồng nhau) + các phần tử tương tác.
# Bỏ qua cặp cha-con (một phần tử chứa phần tử kia) vì đó không phải chồng lớp.
DETECT = r"""(minPx)=>{
 // rect thực tế NHÌN THẤY: cắt theo mọi tổ tiên có overflow ẩn (clip), để không báo nhầm
 // khi chữ trong chip bị overflow:hidden cắt gọn nhưng rect gốc vẫn đo đủ.
 const clipped=e=>{let b=e.getBoundingClientRect();let p=e.parentElement;
   while(p&&p!==document.body){const cs=getComputedStyle(p);
     if(/hidden|clip|auto|scroll/.test(cs.overflow+cs.overflowX+cs.overflowY)){const c=p.getBoundingClientRect();
       b={left:Math.max(b.left,c.left),top:Math.max(b.top,c.top),
          right:Math.min(b.right,c.right),bottom:Math.min(b.bottom,c.bottom)};}
     p=p.parentElement;}
   return {left:b.left,top:b.top,right:b.right,bottom:b.bottom,
           width:Math.max(0,b.right-b.left),height:Math.max(0,b.bottom-b.top)};};
 const vis=e=>{const b=clipped(e);if(b.width<2||b.height<2)return null;
   const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.05)return null;
   if(cs.pointerEvents==='none'&&cs.position==='fixed'&&+cs.zIndex>60)return null; /* lớp hiệu ứng trang trí */
   return b;};
 // tập phần tử: thanh trên + nút + chip thứ tự + bong bóng + mọi nút/thẻ tương tác thấy được
 const sel=['.tb-top','.tb-top *','#nv-ord','.nv-o','#tb-home','#tb-menubtn','#msr-bub','#msr-peek',
   '.tb-chat','button','[role=status]','.pill','[class*=ord]','[class*=seq]','[class*=note]'];
 const set=new Set();sel.forEach(s=>document.querySelectorAll(s).forEach(e=>set.add(e)));
 const els=[];set.forEach(e=>{const b=vis(e);if(!b)return;
   els.push({e,x:b.left,y:b.top,r:b.right,btm:b.bottom,
     id:e.id,cls:(typeof e.className==='string'?e.className:'').trim().slice(0,30),
     txt:(e.innerText||'').replace(/\s+/g,' ').slice(0,24),tag:e.tagName});});
 const contains=(a,b)=>a.e!==b.e&&(a.e.contains(b.e)||b.e.contains(a.e));
 const name=o=>o.id?('#'+o.id):(o.cls?('.'+o.cls.split(' ')[0]):o.tag)+(o.txt?(' “'+o.txt+'”'):'');
 const ov=[];
 for(let i=0;i<els.length;i++)for(let j=i+1;j<els.length;j++){const a=els[i],b=els[j];
   if(contains(a,b))continue;                                   // cha-con: bỏ qua
   const ix=Math.min(a.r,b.r)-Math.max(a.x,b.x), iy=Math.min(a.btm,b.btm)-Math.max(a.y,b.y);
   if(ix>minPx&&iy>minPx) ov.push(name(a)+' ✖ '+name(b)+' ('+Math.round(ix)+'×'+Math.round(iy)+')');}
 const de=document.documentElement;
 return {ov:[...new Set(ov)], scroll:de.scrollHeight-de.clientHeight,
   overflowX:de.scrollWidth-de.clientWidth, vw:innerWidth, vh:innerHeight};
}"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        c = await b.new_context(viewport={'width':VW,'height':VH}, device_scale_factor=2,
                                has_touch=True, is_mobile=True)
        await c.add_init_script("try{localStorage.setItem('pbg-skip','1')}catch(e){}")
        pg = await c.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/firebasejs/**', lambda r: r.abort())
        await pg.route('**/mqtt*.js',  lambda r: r.fulfill(body=STUB, content_type='application/javascript'))
        await pg.route('**/mqtt@**',   lambda r: r.fulfill(body=STUB, content_type='application/javascript'))
        await pg.goto(URL, wait_until='domcontentloaded'); await pg.wait_for_timeout(2500)
        # chọn số máy rồi bắt đầu
        await pg.evaluate("(n)=>{const b=[...document.querySelectorAll('.br-cnt button,[data-bn]')]"
                          ".find(x=>x.textContent.trim()==String(n));b&&b.click()}", BOTS)
        await pg.wait_for_timeout(300)
        try:
            await pg.click('#br-go', timeout=2500); await pg.wait_for_timeout(3000)
        except Exception: pass
        d = await pg.evaluate(DETECT, 6)
        await pg.screenshot(path=f'/tmp/ovl-{GID}-{VW}x{VH}.png')
        bad = bool(d['ov']) or d['scroll']>2 or d['overflowX']>2 or errs
        print(f"[{GID} {VW}×{VH} bots={BOTS}]  cuộn:{d['scroll']}  tràn ngang:{d['overflowX']}  lỗi JS:{len(errs)}")
        print("  CHỒNG LỚP:", d['ov'] if d['ov'] else "KHÔNG")
        if errs: print("  JS:", errs[:2])
        print("  ảnh: /tmp/ovl-%s-%dx%d.png" % (GID, VW, VH))
        print("  =>", "LỖI" if bad else "SẠCH")
        await b.close()
        sys.exit(1 if bad else 0)

asyncio.run(main())
