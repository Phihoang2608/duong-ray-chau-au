#!/usr/bin/env python3
"""Dựng ảnh bìa game Nghệ Nhân Gạch Bông từ chính hình gạch trong game. Chạy: python3 tools/gach-bong/bia.py"""
import asyncio, base64, io, os
from PIL import Image
from playwright.async_api import async_playwright
D=os.path.dirname(os.path.abspath(__file__)); O=os.path.join(D,'../../games/gach-bong/assets/')
JS=r'''([W,H,ty])=>{ const st=`position:absolute;`, L=[]; const S=150, C=16, Rr=11, X=[];
 /* sàn: phần xa đã lát, vài ô còn trống lộ nền vữa */
 const hole=new Set(['7,8','8,8','7,9','10,9']);
 for(let r=0;r<Rr;r++) for(let c=0;c<C;c++) L.push(`<div style="${st}left:${c*S}px;top:${r*S}px;width:${S}px;height:${S}px;padding:2px;box-sizing:border-box">${hole.has(c+','+r)?'<div style="width:100%;height:100%;background:#1c120b;box-shadow:inset 10px 12px 14px rgba(0,0,0,.8)"></div>':GBART.tile((c-r+50)%5)}</div>`);
 const tray=(x,y,z,t)=>`<div style="${st}left:${x}px;top:${y}px;width:${z}px;height:${z}px"><div style="${st}inset:4% -4% -8% 2%;border-radius:50%;background:rgba(60,30,5,.45);filter:blur(18px)"></div><div style="${st}inset:0">${GBART.tray()}</div><div style="${st}inset:18.64%;display:grid;grid-template-columns:1fr 1fr;gap:3.4%">${t.map(i=>`<div style="filter:drop-shadow(6px 9px 5px rgba(60,30,5,.4))">${GBART.tile(i)}</div>`).join('')}</div></div>`;
 const loose=(x,y,z,a,i,b=12)=>`<div style="${st}left:${x}px;top:${y}px;width:${z}px;height:${z}px;transform:rotate(${a}deg);filter:drop-shadow(${b}px ${b*1.6}px ${b*.8}px rgba(60,30,5,.45))">${i==5?GBART.seal():GBART.tile(i)}</div>`;
 document.body.innerHTML=`<div style="position:relative;width:${W}px;height:${H}px;overflow:hidden;background:#120c08"><div style="${st}inset:0;perspective:1150px;perspective-origin:50% 0%"><div style="${st}left:50%;top:${ty}px;width:${C*S}px;height:${Rr*S}px;margin-left:${-C*S/2}px;transform-origin:50% 100%;transform:rotateX(46deg)">${L.join('')}${tray(520,1010,440,[0,3,3,1])}${tray(1530,960,440,[2,4,0,2])}${tray(1010,640,350,[1,1,4,3])}${loose(1015,1195,180,-16,2,20)}${loose(1235,1130,180,11,0,20)}${loose(1150,1405,170,4,5,16)}${loose(1400,1420,165,24,1,16)}${loose(880,1440,165,-28,3,16)}</div></div>
 <div style="${st}inset:0;background:linear-gradient(180deg,rgba(5,8,12,.7),transparent 42%),radial-gradient(ellipse at 50% 58%,transparent 48%,rgba(3,5,8,.68))"></div></div>`; }'''
LON=['data:image/webp;base64,'+base64.b64encode(open(f'{D}/lon/{i}.webp','rb').read()).decode() for i in range(5)]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for n,W,H,ty,w,h in (('cover',1200,630,-1010,1200,630),('thumb',1040,650,-985,640,400),('art',1240,564,-1075,626,285),('art-wide',1400,496,-1140,1172,415)):
            pg=await b.new_page(viewport={'width':W,'height':H},device_scale_factor=1.5); await pg.set_content('<body style="margin:0">'); await pg.add_script_tag(path=D+'/tiles.js'); await pg.evaluate('L=>{ GBART.tile=i=>`<img src="${L[i]}" style="display:block;width:100%;height:100%">`; }',LON); await pg.evaluate(JS,[W,H,ty]); await pg.wait_for_timeout(300)
            im=Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').resize((w,h),Image.LANCZOS); im.save(O+n+'.jpg',quality=88); await pg.close()
        await b.close()
asyncio.run(main())
