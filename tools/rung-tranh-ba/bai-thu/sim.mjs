import {launch,page,URL0} from './lib.mjs';
export {launch,URL0};
// mở game với đồng hồ ảo; render bị tắt trừ lúc chụp
export async function open(br, o={}){
  const p = await page(br, {...o, init: undefined});
  await p.clock.install({time: new Date('2026-12-24T10:00:00')});
  await p.addInitScript(()=>{ window.__q={get t(){return 1e15},set t(v){},f:0,lv:0,last:0}; });
  await p.goto(o.url||URL0);
  const t0=Date.now();
  while(!(await p.evaluate(()=>!!window.__game&&!document.getElementById('loading')))){ await p.clock.runFor(50); await new Promise(r=>setTimeout(r,60)); if(Date.now()-t0>200000) throw new Error('load timeout '+p.errs); }
  await p.evaluate(()=>{ const r=__game.renderer; window.__rr=r.render.bind(r); r.render=()=>{ window.__fr=(window.__fr||0)+1; }; });
  p.run = async ms => { await p.clock.runFor(ms); };
  p.shot = async f => { await p.evaluate(()=>{ const s=__game.scene,c=__game.camera; __game.renderer.info.reset&&0; __game.renderer.shadowMap.needsUpdate=true; if(window.__post) window.__post(); else __rr(s,c); }); 
     // giữ ảnh canvas: vẽ xong chụp ngay
     await p.screenshot({path:f}); };
  return p;
}
export async function start(p, fac='cat', corner=0, seed=12345, o={}){
  await p.run(900);
  await p.evaluate(({fac,seed})=>{ window.__seed=seed; const b=document.querySelector('[data-bf="'+fac+'"]'); if(b) b.click(); },{fac,seed});
  await p.run(50);
  await p.evaluate(()=>{ window.__seed=window.__seed; document.querySelector('[data-m="botgo"]').click(); });
  await p.run(50);
  if (fac==='cat') await p.evaluate(c=>document.querySelector('#askBox [data-c="'+c+'"]').click(), corner);
  if (fac==='cat' && !o.tuDat){ await p.run(400); await p.evaluate(()=>{ const b=[...document.querySelectorAll('#askBox button')].find(b=>/giúp mình/.test(b.textContent)); if(b) b.click(); }); }
  await p.run(6000);
}
export const info = p => p.evaluate(()=>{ const r=__game.renderer; r.info.autoReset=true; __rr(__game.scene,__game.camera); const i=r.info; let sk=0,vis=0; __game.scene.traverse(o=>{ if(o.isSkinnedMesh) sk++; if(o.isMesh&&o.visible) vis++; }); return {calls:i.render.calls, tris:i.render.triangles, geos:i.memory.geometries, tex:i.memory.textures, progs:i.programs.length, skinned:sk, meshes:vis, pr:r.getPixelRatio()}; });
// ván giữa trận: thêm quân + công trình
export const mid = async p => { await p.evaluate(()=>{ const G=__game,S=G.S; const add=(c,f,n)=>{ S.cl[c].w[f]+=n; for(let i=0;i<n;i++) G.vSpawnWarrior(c,f); }; const b=(c,f,t)=>{ const i=S.cl[c].slots.indexOf(null); if(i<0) return; S.cl[c].slots[i]={type:t,fac:f}; G.vBuild(c,i,t,f); };
  add(3,'bird',4); add(5,'cat',3); add(5,'bird',2); add(6,'cat',4); add(8,'bird',5); add(10,'wood',3); add(4,'cat',2); add(7,'cat',2); add(2,'wood',2); add(11,'cat',1); b(8,'bird','roost'); b(5,'cat','sawmill'); b(10,'wood','base_fox'); b(6,'cat','recruiter'); [1,2,10].forEach(c=>{S.cl[c].sym=true;G.vSym(c)}); S.wd[5]=2; S.res.cat=3; G.syncStock(); G.refresh(); }); await p.run(9000); };
