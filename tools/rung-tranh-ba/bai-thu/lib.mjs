import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';
import fs from 'fs';
export async function launch(gl=true){
  const exe = await chromium.executablePath();
  return pw.launch({executablePath: exe, headless: true, args: ['--no-sandbox','--headless=new','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',...(gl?['--in-process-gpu']:[]),'--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
}
export async function page(br, o={}){
  const ctx = await br.newContext({viewport:{width:o.w||1366,height:o.h||768}, deviceScaleFactor:o.dpr||1, isMobile:!!o.mobile, hasTouch:!!o.mobile, ...(o.video?{recordVideo:{dir:o.video,size:{width:o.w,height:o.h}}}:{})});
  const base = o.base||'http://localhost:8790/';
  await ctx.route('**/*', r => { const u=r.request().url(); if (u.startsWith('http://localhost')||u.startsWith('data:')||u.startsWith('blob:')) return r.continue(); return r.abort(); });
  await ctx.addInitScript(l => { localStorage.setItem('pbg-skip','1'); localStorage.setItem('rtb_lite2', l); ['cat','bird','wood','vag'].forEach(f=>localStorage.setItem('rtb_tip_'+f,'1')); }, o.lite?'1':'0');
  if (o.init) await ctx.addInitScript(o.init);
  const p = await ctx.newPage(); p.errs=[];
  p.on('pageerror', e => p.errs.push('PE '+e.message)); p.on('console', m => { if (m.type()==='error' && !/ERR_FAILED|Failed to load/.test(m.text())) p.errs.push('CE '+m.text().slice(0,200)); });
  p.setDefaultTimeout(300000);
  return p;
}
export const URL0='http://localhost:8790/games/rung-tranh-ba/index.html';
