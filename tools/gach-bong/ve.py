#!/usr/bin/env python3
"""In hình gạch, khay, ấn của game Nghệ Nhân Gạch Bông ra games/gach-bong/assets/*.webp. Chạy: python3 tools/gach-bong/ve.py"""
import asyncio, io, os
from PIL import Image
from playwright.async_api import async_playwright
D=os.path.dirname(os.path.abspath(__file__)); O=os.path.join(D,'../../games/gach-bong/assets/')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); pg=await b.new_page(viewport={'width':420,'height':420})
        await pg.set_content('<body style="margin:0;background:transparent"><div id=x style="width:400px;height:400px"></div>'); await pg.add_script_tag(path=D+'/tiles.js')
        J=[(f'g{i}',f'GBART.tile({i})',176) for i in range(5)]+[(f'm{i}',f'GBART.tile({i},1)',128) for i in range(5)]+[('an','GBART.seal()',176),('khay','GBART.tray()',340)]
        for n,js,w in J:
            await pg.evaluate(f"document.getElementById('x').innerHTML={js}"); im=Image.open(io.BytesIO(await pg.locator('#x').screenshot(omit_background=True)))
            im.resize((w,w),Image.LANCZOS).save(O+n+'.webp',quality=90,method=6)
        await b.close()
asyncio.run(main())
