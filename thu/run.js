/* ?g=game&w=390&h=844&z=1&u=AB&do=A.bots:3;wait:500;A.tab:chat   — chạy thật trang game trong khung đúng cỡ */
const q=new URLSearchParams(location.search), G=q.get('g')||'co-ty-phu', Z=+q.get('z')||1, UU=(q.get('u')||'A').split(''), out=document.getElementById('out'), fr=document.getElementById('fr');
const sizes=(q.get('sz')||((q.get('w')||390)+'x'+(q.get('h')||844))).split(',').map(x=>x.split('x').map(Number));
const SID=Math.random().toString(36).slice(2,7), CODE=q.get('code')||'T3ST', F={}, log=[], wait=ms=>new Promise(r=>setTimeout(r,ms));
const OWN={'rung-tranh-ba':1}, RAIL=/^duong-ray/.test(G);
if(q.get('out')==='0') out.style.display=document.getElementById('again').style.display='none';
function add(u,i){ const [w,h]=sizes[i%sizes.length]; const d=document.createElement('div'); d.className='f'; d.style.cssText=`width:${w*Z}px;height:${h*Z}px`; const f=document.createElement('iframe'); f.allow='fullscreen;clipboard-write'; f.style.cssText=`width:${w}px;height:${h}px;transform:scale(${Z})`; d.appendChild(f); fr.appendChild(d); F[u]=f; return f; }
const D=u=>F[u].contentDocument, W=u=>F[u].contentWindow, $=(u,s)=>D(u).querySelector(s);
async function until(fn,ms=15000){ const t=Date.now(); while(Date.now()-t<ms){ try{ const v=fn(); if(v) return v; }catch(e){} await wait(120); } return null; }
const vis=e=>{ if(!e) return false; const r=e.getBoundingClientRect(); return r.width>0&&r.height>0; };
async function open(u,host,code){ const f=add(u,UU.indexOf(u)); const base='../games/'+G+'/_t.html?u='+u+'&s='+SID+'&noserver=1'+(q.get('aip')&&host?'&aip=1':'')+(q.get('khach')&&q.get('khach').includes(u)?'&khach=1':'')+(q.get('noai')?'&noai=1':'');
  const LB='#tb-box .tb-lobby,#lroom .wr,#menu .wr,#lobby:not(.hidden) .lpeople,#menu .hp.rm';
  if(!OWN[G]){ f.src=base+(host?(q.get('hash')||'#mk-'+CODE):'#p-'+CODE); if(!host&&RAIL){ const t=await until(()=>[...D(u).querySelectorAll('#lobby button')].find(b=>vis(b)&&/^Vào phòng/.test(b.textContent.trim()))); await wait(300); t&&t.click(); } else if(!host){ const b=await until(()=>$(u,'#j-go')); await wait(700); $(u,'#j-go')&&$(u,'#j-go').click(); } if(q.get('hen')&&host){ const P=await until(()=>W(u).PBG&&W(u).PBG.sched&&W(u).PBG); if(P) P.sched.mineByCode=c=>({code:c,at:Date.now()+15*60000,pub:1}); } }
  else if(G==='rung-tranh-ba'){ f.src=base+(host?'#go-create':''); if(!host){ await until(()=>vis($(u,'#menu [data-m="home"]'))||vis($(u,'#rcode')),25000); await wait(400); const h=$(u,'#menu [data-m="home"]'); h&&h.click(); await until(()=>$(u,'#rcode')); $(u,'#rcode').value=code; $(u,'[data-m="n:jn"]').click(); } }
  else { f.src=base+(host?'':'#p-'+code); await until(()=>vis($(u,'#menu .mpanel'))||vis($(u,'#lobby'))); await wait(900); if(host) $(u,'#createBtn').click(); else { const t=await until(()=>[...D(u).querySelectorAll('button')].find(b=>vis(b)&&/^Vào phòng/.test(b.textContent.trim())),4000); if(t) t.click(); } }
  const ok=await until(()=>vis($(u,LB)),20000); if(!ok) log.push(u+': KHÔNG thấy phòng chờ'); await wait(400); }
const codeOf=u=>{ const e=$(u,'.wr-cd'); return e?e.textContent.replace(/Phòng/,'').trim():''; };
async function step(st){ const m=/^(?:([A-Z*])\.)?(\w+):?(.*)$/.exec(st.trim()); if(!m) return; const who=m[1]||'A', c=m[2], a=m[3]; const us=who==='*'?UU:[who];
  if(c==='wait') return wait(+a||500);
  for(const u of us){
    if(c==='bots'){ for(let i=0;i<+a;i++){ const b=$(u,'[data-wr="add"],[data-bm="+"]'); if(!b||b.disabled) break; b.click(); await wait(90); } }
    else if(c==='tab'){ const b=$(u,`[data-lt="${a}"]`); if(b) b.click(); else log.push('thiếu tab '+a); }
    else if(c==='click'){ const b=$(u,a); if(b) b.click(); else log.push('thiếu '+a); }
    else if(c==='say'){ const i=$(u,'#l-chatf input,.chatForm input,.wr-cf input'); if(i){ i.value=a; i.form.requestSubmit(); } else log.push('thiếu ô chat'); }
    else if(c==='focus'){ const i=$(u,a); i&&i.focus(); }
    else if(c==='size'){ const [w,h]=a.split('x').map(Number); F[u].style.width=w+'px'; F[u].style.height=h+'px'; F[u].parentNode.style.width=w*Z+'px'; F[u].parentNode.style.height=h*Z+'px'; }
    else if(c==='sel'){ const ix=a.lastIndexOf('='), s=a.slice(0,ix), v=a.slice(ix+1); const e=$(u,s); if(e){ e.value=v; e.dispatchEvent(new (W(u).Event)('change',{bubbles:true})); } else log.push('thiếu '+s); }
    else if(c==='text'){ const e=$(u,a); log.push(u+' '+a+' = '+(e?(e.innerText||e.value||'').replace(/\s+/g,' ').slice(0,300):'(không có)')); }
    else if(c==='count') log.push(u+' '+a+' × '+D(u).querySelectorAll(a).length);
    else if(c==='rect'){ const e=$(u,a), r=e&&e.getBoundingClientRect(); log.push(u+' '+a+' ▭ '+(r?[r.left,r.top,r.width,r.height].map(x=>Math.round(x*10)/10).join(','):'(không)')); }
    else if(c==='css'){ const [s,p]=a.split('|'); const e=$(u,s); log.push(u+' '+s+' '+p+' = '+(e?W(u).getComputedStyle(e)[p]:'(không)')); }
    else if(c==='mark'){ const e=$(u,a); if(e){ e.__mk=1; } }
    else if(c==='same'){ const e=$(u,a); log.push(u+' '+a+' giữ nguyên nút: '+!!(e&&e.__mk)); }
    else if(c==='ing'){ const b=D(u).body, on=/\b(ingame|mningame|playing)\b/.test(b.className)&&!b.classList.contains('wr-menu')&&(!$(u,'#lroom')), g=$(u,'#tb-game,#map,#cv,canvas'); log.push(u+(on?' VÀO VÁN':' !! CHƯA VÀO VÁN')+' lỗi='+(W(u).__err||[]).length+' SẠCH'.repeat(on&&!(W(u).__err||[]).length?1:0)); }
    else if(c==='measure') measure(u);
    else if(c==='hen'){ const P=W(u).PBG; if(P&&P.sched){ P.sched.mineByCode=code=>({code,at:Date.now()+(+a||15)*60000,pub:1}); } else log.push('chưa có PBG.sched'); }
    else if(c==='onl'){ const P=W(u).PBG, t=Date.now()+9e5, o=(id,name,av,uid,game)=>{ P.online[id]={id,name,av,uid,game,ts:t,t:t,guest:!uid}; }; const av=x=>((P.prof||{}).avatar||''); o('x1','Quốc Bảo',av(),'uid_test_B','Đảo Khai Hoang'); o('x2','Hà Linh Nguyễn Thị',av(),'uid_test_X',''); o('x3','Tuấn Kiệt',av(),'uid_test_Y','Ma Sói'); o('x4','Khách 128','',null,''); P.renderInvite($(u,'#l-inv')); }
    else if(c==='go'){ W(u).location.hash=a; }
    else if(c==='still'){ const D0=D(u), t0=performance.now(); let n=0; const wh={}; const mo=new (W(u).MutationObserver)(L=>{ L.forEach(x=>{ const t=x.target.nodeType===1?x.target:x.target.parentElement; if(t&&t.closest('#tb-box,#lobby,#menu,#lroom')){ n++; const k=(t.id?'#'+t.id:t.nodeName+'.'+String(t.className.baseVal||t.className))+'/'+x.type+'/'+(x.attributeName||''); wh[k]=(wh[k]||0)+1; } }); }); mo.observe(D0.body,{childList:true,subtree:true,characterData:true,attributes:true}); await wait(+a||5000); mo.disconnect(); log.push(u+' đứng yên '+a+'ms: '+n+' thay đổi '+(n?JSON.stringify(wh).slice(0,500):'')); }
  } }
/* chồng lớp + bị cắt + cuộn toàn trang */
function measure(u){ const d=D(u), w=W(u), de=d.documentElement, VW=w.innerWidth, VH=w.innerHeight; const R=[];
  const root=d.querySelector('.wr')||d.querySelector('.tb-lobby')||d.querySelector('#lobby .lbox')||d.querySelector('#menu .hp'); if(!root){ log.push(u+' đo: không có phòng'); return; }
  const clip=e=>{ let b=e.getBoundingClientRect(); b={l:b.left,t:b.top,r:b.right,b:b.bottom}; let p=e.parentElement; while(p&&p!==d.body){ const cs=w.getComputedStyle(p); if(/hidden|clip|auto|scroll/.test(cs.overflowX+cs.overflowY)){ const c=p.getBoundingClientRect(); b={l:Math.max(b.l,c.left),t:Math.max(b.t,c.top),r:Math.min(b.r,c.right),b:Math.min(b.b,c.bottom)}; } p=p.parentElement; } return b; };
  const els=[...d.querySelectorAll('.tb-top button,.tb-top h1,.wr button,.wr select,.wr input,.wr .wr-cd,.wr .wr-nm b,.wr .wr-ln,.wr .wr-cnt,.tb-lobby button,.tb-lobby select,.tb-lobby input,#lobby .lbox button,#menu .hp button,#msr-bub,#pbgv')].filter(e=>{ if(e.closest('.tb-dd')||e.closest('.wr-dd')||e.closest('.wr-own')) return false; const cs=w.getComputedStyle(e); return vis(e)&&cs.visibility!=='hidden'&&+cs.opacity>.05; }).map(e=>({e,b:clip(e)})).filter(o=>o.b.r-o.b.l>2&&o.b.b-o.b.t>2);
  const nm=e=>(e.id?'#'+e.id:'.'+String(e.className).split(' ')[0])+'“'+(e.textContent||'').trim().slice(0,14)+'”';
  for(let i=0;i<els.length;i++) for(let j=i+1;j<els.length;j++){ const a=els[i],b=els[j]; if(a.e.contains(b.e)||b.e.contains(a.e)) continue; const x=Math.min(a.b.r,b.b.r)-Math.max(a.b.l,b.b.l), y=Math.min(a.b.b,b.b.b)-Math.max(a.b.t,b.b.t); if(x>3&&y>3) R.push(nm(a.e)+' ✖ '+nm(b.e)); }
  els.forEach(o=>{ const b=o.e.getBoundingClientRect(); if((b.left<-1||b.right>VW+1)&&!o.e.closest('.stkr,.qk,.quick')) R.push('tràn ngang '+nm(o.e)); });
  d.querySelectorAll('.wr-cd,.wr button,.wr select,.wr-note,.wr-nm b i,.wr-ln').forEach(e=>{ if(vis(e)&&e.scrollWidth>e.clientWidth+1&&!e.closest('.wr-ownb')) R.push('chữ bị cắt '+nm(e)); });
  /* độ tương phản chữ */
  const rgb=c=>{ const m=String(c).match(/[\d.]+/g)||[0,0,0,0]; return [+m[0],+m[1],+m[2],m[3]===undefined?1:+m[3]]; }, lum=c=>{ const f=v=>{ v/=255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4); }; return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2]); };
  const bgOf=e=>{ let st=[]; for(let p=e;p;p=p.parentElement){ const c=w.getComputedStyle(p); const b=rgb(c.backgroundColor); if(b[3]>0) st.push(b); if(b[3]>=.99) break; if(/url|gradient/.test(c.backgroundImage)&&b[3]===0&&!/wr-sel/.test(p.className)) return null; } let o=[255,255,255]; st.reverse().forEach(b=>{ o=o.map((v,i)=>v*(1-b[3])+b[i]*b[3]); }); return o; };
  d.querySelectorAll('.wr *,.tb-top h1,.tb-top button').forEach(e=>{ if(!vis(e)||e.closest('svg,option,.av,.wr-dd,[disabled]')||![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1)) return; const cs=w.getComputedStyle(e); if(cs.visibility==='hidden') return; const b=bgOf(e); if(!b) return; const f=rgb(cs.webkitTextFillColor||cs.color); const c=f.slice(0,3).map((v,i)=>v*f[3]+b[i]*(1-f[3])); const l1=lum(c),l2=lum(b),r=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05); if(r<4) R.push('chữ mờ '+r.toFixed(1)+' '+nm(e)); });
  /* nút chính phải bấm được */
  ['#l-start,.wr-go','[data-lt="chat"]','#tb-home','#tb-menubtn'].forEach(s=>{ const e=d.querySelector(s); if(!e||!vis(e)) return; const b=e.getBoundingClientRect(), t=d.elementFromPoint(b.left+b.width/2,b.top+b.height/2); if(!(t&&(e.contains(t)||t.contains(e)))) R.push('bị che: '+s+' bởi '+(t?nm(t):'ngoài màn')); if(b.bottom>VH+1) R.push('dưới màn: '+s); });
  const L=d.querySelector('.wr-list'); log.push(`${u} ${VW}x${VH} cuộnTrang=${Math.max(de.scrollHeight,d.body.scrollHeight)-de.clientHeight}/${de.scrollWidth-de.clientWidth}`+(L?` ds=${L.clientHeight}/${L.scrollHeight}`:'')+` lỗiJS=${(w.__err||[]).length} ${R.length?'LỖI '+[...new Set(R)].join(' | '):'SẠCH'}`); }
const show=()=>{ out.textContent='KẾT-QUẢ-ĐO\n'+log.join('\n')+'\n'+UU.map(u=>u+' lỗi: '+JSON.stringify([...new Set((W(u)&&W(u).__err)||[])].slice(0,5))).join('\n'); document.title='XONG '+G; };
document.getElementById('again').onclick=()=>{ UU.forEach(measure); show(); };
(async()=>{ try{ await open(UU[0],true); const code=OWN[G]?codeOf(UU[0]):CODE; for(const u of UU.slice(1)) await open(u,false,code); await wait(700); for(const s of ((window.KB||{})[(q.get('do')||'').slice(1)]||q.get('do')||'').split(';')) if(s) { await step(s); await wait(150); } await wait(500); if(!/measure|\.ing|@f2/.test(q.get('do')||'')) UU.forEach(measure); }catch(e){ log.push('LỖI KHUNG '+e.message); } show(); })();
