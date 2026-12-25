/* Nạp luật từng game (game.js) trong Node với trang giả, để máy tự chơi thử và soát bản che bài cho người xem. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..');
const k2=undefined;
function fake(){ const f=function(){}; const p=new Proxy(f,{ get(t,k){ if(k===Symbol.toPrimitive) return ()=>''; if(k==='length') return 0; if(k===Symbol.iterator) return function*(){}; if(k==="then") return k2; return p; }, set(){return true;}, apply(){return p;}, construct(){return p;}, has(){return true;} }); return p; }
function nap(g){ const d=path.join(R,'games',g), h=fs.readFileSync(path.join(d,'index.html'),'utf8'); let CFG=null; const D=fake();
  const st={}; const ctx={ console:{log(){},warn(){},error(){},info(){}}, Math,Date,JSON,Object,Array,Set,Map,WeakMap,WeakSet,Promise,Symbol,RegExp,Error,TypeError,parseInt,parseFloat,isNaN,isFinite,String,Number,Boolean,Uint8Array,Uint8ClampedArray,Float32Array,Uint16Array,Uint32Array,Int32Array,Int8Array,Int16Array,ArrayBuffer,Intl,encodeURIComponent,decodeURIComponent,URL,URLSearchParams,structuredClone,Proxy,Reflect,BigInt,
    document:D, navigator:{userAgent:'x',maxTouchPoints:0,hardwareConcurrency:8}, location:{pathname:'/games/'+g+'/',hash:'',search:'',href:'http://x/games/'+g+'/',origin:'http://x'}, localStorage:{getItem:k=>k in st?st[k]:null,setItem(k,v){st[k]=String(v)},removeItem(k){delete st[k]}}, sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},
    setTimeout:()=>0,setInterval:()=>0,clearTimeout(){},clearInterval(){},requestAnimationFrame:()=>0,cancelAnimationFrame(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),addEventListener(){},removeEventListener(){},dispatchEvent(){},getComputedStyle:()=>D,innerWidth:1000,innerHeight:700,screen:{width:1000,height:700},performance:{now:()=>0},Image:D,Audio:D,Event:D,CustomEvent:D,MutationObserver:D,ResizeObserver:D,IntersectionObserver:D,fetch:()=>new Promise(()=>{}),SFX:D,FX:D,DOMParser:D,history:D,customElements:D,HTMLElement:class{},Worker:D,OffscreenCanvas:D,createImageBitmap:D,visualViewport:null,devicePixelRatio:1,THREE:D,Element:class{},HTMLImageElement:class{},SVGElement:class{},Node:class{},AutoSFX:D,ThuCung:D,Voice:D,PeerRoom:D,PBG:undefined,
    Table:{init:c=>{CFG=c;},opt:id=>{ const o=(CFG&&CFG.options||[]).find(x=>x.id===id); return o?(o.def||o.choices[0][0]):null; },API:D} };
  ctx.window=ctx; ctx.self=ctx; ctx.globalThis=ctx; ctx.top=ctx; ctx.parent=ctx; vm.createContext(ctx);
  const errs=[]; const re=/<script([^>]*)>([\s\S]*?)<\/script>/g; let m; while((m=re.exec(h))){ const s=/src="([^"]+)"/.exec(m[1]); if(/type="(module|importmap|application)/.test(m[1])) continue; let code=m[2],nm=g+'/inline'; if(s){ const u=s[1].split('?')[0]; if(/^https?:/.test(u)) continue; const f=path.join(d,u); if(/core\/(room|table|account|audio|effects|lobby-room|wsmqtt|ai|voice|turn|autosfx|themes|land|bots|oval|helper|xem)\.js/.test(f)&&!/oval/.test(f)) continue; if(/three|mqtt/.test(u)) continue; if(!fs.existsSync(f)) continue; code=fs.readFileSync(f,'utf8'); nm=u; }
    try{ vm.runInContext(code,ctx,{filename:nm}); }catch(e){ errs.push(nm+': '+e.message); } }
  return {CFG,ctx,errs}; }
/* chơi thử toàn máy tới bước n */
function choi(g,n,steps,seed,cb){ const {CFG,ctx,errs}=nap(g); if(!CFG) return {errs}; let s=seed>>>0; ctx.Math=Object.create(Math); const rnd=()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; const M={}; Object.getOwnPropertyNames(Math).forEach(k=>M[k]=Math[k]); M.random=rnd; vm.runInContext('(function(m){Math=m})',ctx)(M);
  let t=1766630000000; const seats=Array.from({length:n},(_,i)=>i?{name:'Máy '+i,bot:true,lvl:'med',color:'#123'}:{name:'Người Thật',pid:'pTHAT',uid:'uTHAT',peer:null,color:'#c00',host:true});
  let S=CFG.newGame(seats,t); S.v=1; let stuck=0; const it=x=>{ cb&&cb(S,x,t,CFG,ctx); }; it(0);
  for(let x=1;x<=steps;x++){ t+=1500; let ch=false; try{ if(CFG.tick&&CFG.tick(S,t)) ch=true; }catch(e){ errs.push('tick '+e.message); }
    let who=[]; try{ who=CFG.whoActs(S)||[]; }catch(e){ errs.push('who '+e.message); }
    for(const seat of who){ let a=null; try{ a=CFG.botAction(S,seat,t); }catch(e){ errs.push('bot '+e.message); } if(a&&CFG.apply(S,seat,a,t)){ ch=true; break; } if(CFG.timeoutAction){ a=CFG.timeoutAction(S,seat,t); if(a&&CFG.apply(S,seat,a,t)){ ch=true; break; } } }
    if(ch) stuck=0; else { stuck++; t+=8000; } S.v++; it(x); if(stuck>40) break; }
  return {S,errs:[...new Set(errs)],CFG,ctx}; }
module.exports={nap,choi,R,games:fs.readdirSync(path.join(R,'games')).filter(g=>fs.existsSync(path.join(R,'games',g,'game.js'))||g==='chess-3d')};
