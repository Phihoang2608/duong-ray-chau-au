/* 1 VÁN BOARD GAME — Trợ lý hỏi đáp luật chơi (chạy ngay trên trình duyệt, không cần máy chủ)
   Dùng: HELP.open('tien-len')  — gameId để ưu tiên câu trả lời của game đang chơi (bỏ trống = trang chủ) */
(function(){
  if(window.HELP) return;
  const me=document.currentScript&&document.currentScript.src||'';
  const ROOT=me?new URL('../',me).href:'../../';
  /* ===== CẤU HÌNH AI: dán API key Gemini vào AI_KEY (key đã giới hạn chỉ chạy trên tên miền web). Bỏ trống = chỉ tìm trong luật ===== */
  const AI_KEY=window.HELP_AI_KEY||'';
  const AI_PREF=['flash-lite','flash'];
  /* Mặc định: gọi Gemini qua Firebase AI Logic của project phiboardgames (không lộ key). */
  const USE_FB=true, FB_V='13.4.0', FB_MODELS=['gemini-3.5-flash-lite','gemini-flash-lite-latest'];
  const FB_CFG=window.PBG_FB||{apiKey:"AIzaSyCUTssxmITe0iQqiACOxRCuxv8HxljysgM",authDomain:"phiboardgames.firebaseapp.com",projectId:"phiboardgames",storageBucket:"phiboardgames.firebasestorage.app",messagingSenderId:"97323566165",appId:"1:97323566165:web:d25c3c87fd713eb40c80dc"};
  const RC_KEY='6LfW_jwuAAAAAFQkOwfNn1nler39CuewWd6pEf4Q'; /* khóa site reCAPTCHA (Fraud Defense) cho App Check — khóa công khai */
  let FBAI=null, FBI=0;
  let DATA=null, IDF=null, GAME='', box=null, busy=false, HIST=[], MODEL=null;
  const STOP=new Set('la va thi co khong the nao gi sao cua cho voi minh toi ban em anh oi a a nhe nhi duoc bi o tren duoi khi neu de ma cung nhu vay nay do roi chua vao ra mot cac nhung bao nhieu lam the nao duoc khong vay ha hả'.split(' '));
  const norm=s=>(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9 ]+/g,' ');
  const toks=s=>norm(s).split(/\s+/).filter(w=>w&&!STOP.has(w));
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  async function load(){
    if(DATA) return; const r=await fetch(ROOT+'core/help.json?v=16'); DATA=await r.json();
    const df={}; DATA.forEach(d=>{ d._h=toks(d.h); d._x=toks(d.x); d._t=toks(d.t); d._all=new Set([...d._h,...d._x,...d._t]); d._xs=' '+norm(d.h+' '+d.x)+' '; d._tf={}; d._x.forEach(w=>d._tf[w]=(d._tf[w]||0)+1); d._all.forEach(w=>df[w]=(df[w]||0)+1); });
    IDF={}; const N=DATA.length; for(const w in df) IDF[w]=Math.log(1+N/df[w]);
  }
  const ALIAS={'tlmb':["tien len mien bac", "tlmb", "mien bac"],'sam-loc':["sam loc", "sam", "bao sam"],'bai-tan':["bai tan", "durak", "tan"],'mau-binh':["mau binh", "xap xam", "binh xap xam", "binh"],'lieng':["lieng", "cao to"],'xi-to':["xi to", "xi phe", "bai 5 la"],'cat-te':["cat te", "catte", "sac te"],'o-an-quan':["o an quan", "an quan", "rai soi"],'ca-ngua':["ca ngua", "co ca ngua", "dua ngua", "ludo"],'co-ganh':["co ganh", "ganh", "chet"],'lo-to':["lo to", "loto", "kinh", "bingo"],'xoc-dia':["xoc dia", "chan le"],'tien-len':['tien len','tu lo kho','tlmn'],'phom':['phom','ta la'],'poker':['poker','texas','hold em','xi to'],'xi-dach':['xi dach','blackjack','xi zach'],'ba-cay':['ba cay','3 cay','bai cao'],'bau-cua':['bau cua'],
    'chess':['co vua','chess'],'chess-3d':['co vua 3d','chess 3d','3d'],'co-tuong':['co tuong','xiangqi','tuong'],'co-vay':['co vay','go','weiqi','baduk'],'da-quy':['da quy','splendor','thuong nhan'],'dao-khai-hoang':['dao khai hoang','catan','khai hoang'],'duong-ray-chau-au':['duong ray chau au','ticket to ride','chau au'],'duong-ray-bac-my':['duong ray bac my','bac my'],
    'duong-mon':['duong mon','parks','bon mua'],'thung-lung':['thung lung','hoa sac','xep dat nuoi thu'],'rung-tranh-ba':['rung tranh ba','root','chien tranh bat doi xung','woodland'],'tiec-sushi':['sushi','sushi go'],'bon-mau':['bon mau','uno','bai 4 mau'],'meo-no':['bom long xu','meo no','meo'],'the-gang':['the gang','bang cuop'],'bang':['bang mien vien tay','bang!','vien tay','bang'],
    'side-effects':['phong kham tam tri','side effect'],'ganh-xiec':['ganh xiec','xiec'],'van-dong-vien':['van dong vien phep thuat','van dong vien','magical athlete','dua xuc xac'],'gach-bong':['nghe nhan gach bong','gach bong','xep gach','lat gach','azul'],'va-chan':['tiem va chan','va chan','khau va','patchwork'],'chan-meo':['chan am meo ngoan','chan meo','meo xep hinh','calico'],'den-long':['dem hoi den long','den long'],'lat-7':['lieu hay dung','du bay','lat 7','lat bay'],'bien-muoi':['vinh gom so','bien muoi','thuyen giay'],'co-ty-phu':['co ty phu','monopoly','ty phu'],'thuyen-truong':['hai tac san vang','thuyen truong','lat the','hai tac'],'ma-soi':['ma soi','werewolf','soi'],'avalon':['avalon','hiep si ban tron','merlin'],'nha-doc-tai':['nha doc tai','secret hitler','hitler','doc tai'],'dem-ninja':['trang mau','dem cua nhung ninja','ninja']};
  function gameFromQuery(q){ const nq=' '+norm(q)+' '; let best=null, bl=0;
    for(const g in ALIAS) ALIAS[g].forEach(a=>{ a=norm(a).trim(); if(nq.includes(' '+a+' ')&&a.length>bl){ best=g; bl=a.length; } });
    const seen={}; DATA.forEach(d=>{ if(!d.g||seen[d.g]) return; seen[d.g]=1;
      const names=[d.t,...d.t.split(/[()]/)].map(x=>norm(x).trim()).filter(x=>x.length>2);
      names.forEach(n=>{ if(nq.includes(' '+n+' ')&&n.length>bl){ best=d.g; bl=n.length; } }); });
    return best; }
  /* Thung Lũng Hòa Sắc: nhận tên thú có dấu trong câu hỏi, vì bỏ dấu thì Cò, Khỉ, Voi, Chó, Sao la thành từ thường (có, khi, với, cho, sao là).
     Gõ không dấu thì chỉ nhận khi có "con" hoặc "thẻ" đứng trước, hoặc khi cả câu chỉ là tên thú. Các game khác không đi qua đây. */
  const TLG='thung-lung', TLRE=/^(?:Thú|Linh thú): (.*?);/; let TLN=null;
  function tlNames(q){
    if(!TLN) TLN=[...new Set(DATA.filter(d=>d.g===TLG).flatMap(d=>d.x.split('\n').map(l=>(l.match(TLRE)||[])[1]).filter(Boolean)))].sort((a,b)=>b.length-a.length);
    let c=' '+String(q||'').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' '; const plain=c===' '+norm(c).trim().replace(/\s+/g,' ')+' ', out=[];
    TLN.forEach(n=>{ const k=n.normalize('NFC').toLowerCase(), kn=norm(k), t=plain&&c.trim()!==kn?[' con '+kn+' ',' the '+kn+' ']:[plain?c:' '+k+' '];
      t.forEach(x=>{ if(c.includes(x)){ out.push(n); c=c.split(x).join(' '); } }); });
    return [...new Set(out)]; }
  function gameAsk(q){ let g=gameFromQuery(q); const inTL=g===TLG||GAME===TLG, ten=inTL?tlNames(q):[];
    if(g&&g!==TLG&&inTL){ /* "Mèo", "Đại bàng" hay "bốn mùa" là của chính game này; chỉ sang game khác khi câu hỏi có tên riêng của game đó, như "mèo nổ" */
      const nq=' '+norm(q)+' ', rieng=[...ten.map(norm),'bon mua'].map(k=>' '+k+' '), t=(DATA.find(d=>d.g===g)||{}).t;
      if(!nq.includes(' '+norm(t).trim()+' ')&&!(ALIAS[g]||[]).some(a=>{ a=' '+norm(a).trim()+' '; return nq.includes(a)&&!rieng.some(k=>k.includes(a)); })) g=null; }
    return {g,ten:(g||GAME)===TLG?ten:[]}; }
  function search(q){
    const {g:gq0,ten}=gameAsk(q), gq=gq0||GAME; let qn=norm(q);
    if(gq0) ALIAS[gq0].forEach(a=>{ qn=(' '+qn+' ').replace(' '+norm(a).trim()+' ',' '); });
    const qt=toks(qn).length?toks(qn):toks(q); if(!qt.length&&!ten.length) return [];
    const nq=norm(q);
    const bigr=[]; for(let i=0;i+1<qt.length;i++) bigr.push(qt[i]+' '+qt[i+1]);
    const res=DATA.map(d=>{ let s=0;
      qt.forEach(w=>{ const idf=IDF[w]||0; if(d._h.includes(w)) s+=idf*2.5; if(d._tf[w]) s+=idf*(1+Math.log(d._tf[w]))/(1+d._x.length/400); else if(w.length>3&&d._xs.includes(' '+w)) s+=idf*.5; if(d._t.includes(w)) s+=idf*.6; });
      bigr.forEach(b=>{ if(d._xs.includes(' '+b+' ')) s+=2.2; });
      if(gq){ if(d.g===gq) s*=1.8; else if(d.g) s*=.55; } else if(!d.g) s*=1.3;
      if(d.g===TLG&&gq!==TLG) s*=.55; /* game còn khóa thử nghiệm: không chen vào câu hỏi chung */
      if(d.h==='Tổng quan') s*=/(choi sao|cach choi|luat|la gi|gioi thieu|may nguoi|bao nhieu nguoi)/.test(nq)&&qt.length<=2?1.2:.7;
      if(ten.length&&d.g===TLG) ten.forEach(n=>{ if(d.x.includes('hú: '+n+';')) s+=40; });
      return {d,s}; }).filter(r=>r.s>1.2).sort((a,b)=>b.s-a.s);
    return res.slice(0,4);
  }
  function snippet(d,q){
    const qt=new Set(toks(q)); const lines=d.x.split('\n').map(l=>l.trim()).filter(Boolean);
    if(d.g===TLG){ const {ten}=gameAsk(q), hit=lines.filter(l=>ten.includes((l.match(TLRE)||[])[1])); if(hit.length) return hit; }
    if(lines.length<=4) return lines;
    const sc=lines.map((l,i)=>({l,i,s:toks(l).filter(w=>qt.has(w)).length}));
    const top=sc.filter(x=>x.s>0).sort((a,b)=>b.s-a.s).slice(0,4).sort((a,b)=>a.i-b.i);
    return (top.length?top:sc.slice(0,3)).map(x=>x.l);
  }

  async function pickModel(){
    if(MODEL) return MODEL; try{ const c=sessionStorage.getItem('hp-model'); if(c) return MODEL=c; }catch(e){}
    try{ const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100&key='+AI_KEY); const j=await r.json();
      const ms=(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>m.name.replace('models/',''))
        .filter(n=>/^gemini-[\d.]+-flash/.test(n)&&!/(image|tts|audio|live|thinking|exp)/.test(n));
      const ver=n=>parseFloat((n.match(/gemini-([\d.]+)/)||[])[1]||0), pv=n=>/preview/.test(n)?1:0;
      for(const pf of AI_PREF){ const c=ms.filter(n=>pf==='flash'?!/lite/.test(n):/lite/.test(n)).sort((a,b)=>pv(a)-pv(b)||ver(b)-ver(a)); if(c.length){ MODEL=c[0]; break; } }
    }catch(e){}
    MODEL=MODEL||'gemini-flash-lite-latest'; try{ sessionStorage.setItem('hp-model',MODEL); }catch(e){} return MODEL;
  }

  async function fbLoad(){ if(FBAI) return FBAI;
    const A=await import(`https://www.gstatic.com/firebasejs/${FB_V}/firebase-app.js`), I=await import(`https://www.gstatic.com/firebasejs/${FB_V}/firebase-ai.js`);
    let app=A.getApps().find(x=>x.name==='pbg-help');
    if(!app){ app=A.initializeApp(FB_CFG,'pbg-help');
      const C=await import(`https://www.gstatic.com/firebasejs/${FB_V}/firebase-app-check.js`);
      C.initializeAppCheck(app,{provider:new C.ReCaptchaEnterpriseProvider(RC_KEY),isTokenAutoRefreshEnabled:true}); }
    FBAI={I,ai:I.getAI(app,{backend:new I.GoogleAIBackend()})}; return FBAI; }
  async function fbAsk(sys,contents){ const {I,ai}=await fbLoad(); let err;
    for(let k=FBI;k<FB_MODELS.length;k++){
      try{ const m=I.getGenerativeModel(ai,{model:FB_MODELS[k],systemInstruction:sys,generationConfig:{temperature:.2,maxOutputTokens:500}});
        const r=await Promise.race([m.generateContent({contents}),new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),15000))]);
        const t=(r.response.text()||'').trim(); if(!t) throw new Error('empty'); FBI=k; return t;
      }catch(e){ err=e; if(!/not.?found|404|no longer available|unsupported/i.test(String(e&&e.message))) break; }
    }
    throw err||new Error('fb'); }
  function quota(){ try{ const d=new Date().toISOString().slice(0,10); const o=JSON.parse(localStorage.getItem('hp-q')||'{}'); if(o.d!==d){ o.d=d; o.n=0; } if(o.n>=40) return false; o.n++; localStorage.setItem('hp-q',JSON.stringify(o)); return true; }catch(e){ return true; } }
  async function askAI(q,hits){
    const ctx=hits.map((r,i)=>`[${i+1}] ${r.d.t} — ${r.d.h}\n${r.d.x.slice(0,1400)}`).join('\n\n');
    const gt=GAME&&(DATA.find(d=>d.g===GAME)||{}).t;
    const sys='Bạn là "Trợ lý luật chơi" của web 1 Ván Board Game. Trả lời bằng tiếng Việt, không chào hỏi, không in đậm, tối đa khoảng 100 chữ. Câu đầu tiên phải là một câu đầy đủ trả lời thẳng câu hỏi; chỉ dùng gạch đầu dòng "- " khi có từ 3 ý trở lên. Chỉ dựa vào TÀI LIỆU. Bảng trong tài liệu được viết mỗi dòng dạng "tiêu đề cột: giá trị; tiêu đề cột: giá trị", đọc đúng theo tiêu đề. Không bịa luật. Chỉ khi tài liệu không có câu trả lời thì nói chưa có thông tin và gợi ý nhắn Zalo 0868 660 116.'+(gt?' Người hỏi đang chơi '+gt+'.':'');
    const contents=[...HIST.slice(-4),{role:'user',parts:[{text:'TÀI LIỆU:\n'+ctx+'\n\nCÂU HỎI: '+q}]}];
    if(!AI_KEY&&USE_FB){ const t=await fbAsk(sys,contents); HIST.push({role:'user',parts:[{text:q}]},{role:'model',parts:[{text:t}]}); if(HIST.length>8) HIST=HIST.slice(-8); return t; }
    const m=await pickModel();
    const ctl=new AbortController(); const to=setTimeout(()=>ctl.abort(),15000);
    const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${AI_KEY}`,{method:'POST',signal:ctl.signal,headers:{'Content-Type':'application/json'},
      body:JSON.stringify({systemInstruction:{parts:[{text:sys}]},contents,generationConfig:{temperature:.3,maxOutputTokens:500}})});
    clearTimeout(to); if(!r.ok){ if(r.status===404){ try{ sessionStorage.removeItem('hp-model'); }catch(e){} MODEL=null; } throw new Error('ai '+r.status); }
    const j=await r.json(); const t=((j.candidates||[])[0]?.content?.parts||[]).map(p=>p.text||'').join('').trim();
    if(!t) throw new Error('empty');
    HIST.push({role:'user',parts:[{text:q}]},{role:'model',parts:[{text:t}]}); if(HIST.length>8) HIST=HIST.slice(-8);
    return t;
  }
  function fmt(t){ const L=t.replace(/\*\*/g,'').split('\n').map(x=>x.trim()).filter(Boolean); let h='', ul=false;
    L.forEach(l=>{ const b=l.match(/^[-*•]\s+(.*)/); if(b){ if(!ul){ h+='<ul>'; ul=true; } h+='<li>'+esc(b[1])+'</li>'; } else { if(ul){ h+='</ul>'; ul=false; } h+='<p style="margin:0 0 6px">'+esc(l)+'</p>'; } });
    return h+(ul?'</ul>':''); }
  const ICON='<svg viewBox="0 0 40 40" width="26" height="26"><path d="M6 8 Q6 4 10 4 H30 Q34 4 34 8 V24 Q34 28 30 28 H17 L9 35 V28 Q6 28 6 24 Z" fill="#fff"/><path d="M15.5 12.5 Q16 8.5 20.3 8.5 Q24.6 8.7 24.6 12.4 Q24.6 15 21.6 16.2 Q20.4 16.8 20.4 18.6" stroke="#f07c1a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="20.4" cy="23" r="1.9" fill="#f07c1a"/></svg>';
  const CSS=`.hp-w{position:fixed;right:18px;bottom:88px;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100vh - 120px));background:#fffaf2;border-radius:20px;box-shadow:0 18px 50px rgba(40,25,10,.35),0 0 0 1.5px #f3d9b8;display:none;flex-direction:column;overflow:hidden;z-index:2147483000;font-family:inherit;color:#3a2a1a}
.hp-w.show{display:flex;animation:hpIn .22s ease-out}@keyframes hpIn{from{opacity:0;transform:translateY(14px) scale(.97)}}
.hp-hd{display:flex;align-items:center;gap:10px;padding:12px 14px;background:linear-gradient(135deg,#ff9a3c,#f07c1a);color:#fff}
.hp-hd .ic{width:38px;height:38px;border-radius:12px;background:rgba(255,255,255,.22);display:grid;place-items:center}
.hp-hd b{font-size:15px;display:block}.hp-hd small{opacity:.9;font-size:11.5px}.hp-hd button{margin-left:auto;background:rgba(255,255,255,.25);border:0;color:#fff;border-radius:10px;padding:6px 10px;font:inherit;font-size:12px;cursor:pointer}
.hp-ls{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:10px}
.hp-m{max-width:88%;padding:9px 12px;border-radius:14px;font-size:13.5px;line-height:1.5;white-space:pre-line}
.hp-m.u{align-self:flex-end;background:#f07c1a;color:#fff;border-bottom-right-radius:4px}
.hp-m.b{align-self:flex-start;background:#fff;box-shadow:0 0 0 1px #f0dcc2;border-bottom-left-radius:4px}
.hp-m.b h5{margin:0 0 4px;font-size:12px;color:#c25a10}.hp-m.b a{color:#c25a10;font-weight:700;text-decoration:none;font-size:12.5px}
.hp-m.b ul{margin:4px 0 6px;padding-left:18px}.hp-m.b li{margin:2px 0}
.hp-ch{display:flex;flex-wrap:wrap;gap:6px}.hp-ch button{background:#fff;border:1.5px solid #f3c99a;color:#a24c0c;border-radius:999px;padding:5px 10px;font:inherit;font-size:12px;cursor:pointer}
.hp-ch button:hover{background:#fff1e0}
.hp-f{display:flex;gap:8px;padding:10px;border-top:1px solid #f0dcc2;background:#fff}
.hp-f input{flex:1;border:1.5px solid #efd5b5;border-radius:12px;padding:9px 12px;font:inherit;font-size:14px;outline:none;background:#fffaf2}
.hp-f input:focus{border-color:#f07c1a}.hp-f button{border:0;background:#f07c1a;color:#fff;border-radius:12px;padding:0 14px;font:inherit;font-weight:700;cursor:pointer}
.hp-dot{display:inline-flex;gap:4px}.hp-dot i{width:6px;height:6px;border-radius:50%;background:#e9a86a;animation:hpD 1s infinite}.hp-dot i:nth-child(2){animation-delay:.15s}.hp-dot i:nth-child(3){animation-delay:.3s}
@keyframes hpD{50%{opacity:.25;transform:translateY(-3px)}}
.hp-fab{position:fixed;left:16px;bottom:18px;width:52px;height:52px;border-radius:50%;border:0;background:linear-gradient(135deg,#ff9a3c,#f07c1a);box-shadow:0 8px 20px rgba(240,124,26,.45);display:grid;place-items:center;cursor:pointer;z-index:2147482990}
@media(max-width:620px){.hp-w{right:12px;left:12px;width:auto;bottom:76px;height:calc(100vh - 110px)}}`;
  function ui(){
    if(box) return;
    const st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
    box=document.createElement('div'); box.className='hp-w';
    box.innerHTML=`<div class="hp-hd"><span class="ic">${ICON}</span><div><b>Trợ lý luật chơi</b><small>Hỏi gì về cách chơi cũng được</small></div><button type="button" data-x>Đóng</button></div><div class="hp-ls"></div><form class="hp-f" autocomplete="off"><input maxlength="160" placeholder="Ví dụ: chặt heo thế nào?"><button>Hỏi</button></form>`;
    document.body.appendChild(box);
    box.querySelector('[data-x]').onclick=close;
    box.querySelector('form').onsubmit=e=>{ e.preventDefault(); const i=box.querySelector('input'); const q=i.value.trim(); if(q){ i.value=''; ask(q); } };
    box.addEventListener('click',e=>{ const c=e.target.closest('[data-q]'); if(c) ask(c.dataset.q); });
  }
  const ls=()=>box.querySelector('.hp-ls');
  function add(cls,html){ const d=document.createElement('div'); d.className='hp-m '+cls; d.innerHTML=html; ls().appendChild(d); ls().scrollTop=1e9; return d; }
  function chips(arr){ const d=document.createElement('div'); d.className='hp-ch'; d.innerHTML=arr.map(q=>`<button type="button" data-q="${esc(q)}">${esc(q)}</button>`).join(''); ls().appendChild(d); ls().scrollTop=1e9; }
  function sugg(){
    const G={ 'tien-len':['Chặt heo thế nào?','Đôi thông là gì?','Thứ tự lá bài'], 'phom':['Ù là gì?','Cách tính điểm','Ăn bài thế nào?'], 'da-quy':['Quý tộc ghé thăm khi nào?','Giữ thẻ dự trữ','Bao nhiêu điểm thì thắng?'],
      'duong-mon':['Cuối đường làm được gì?','Bình nước dùng thế nào?','Lửa trại để làm gì?'], 'bon-mau':['Khi nào phải hô Uno?','Đánh +4 lúc nào?','Đảo chiều là gì?'], 'meo-no':['Gỡ Bom dùng sao?','Bài Tấn Công','Từ Chối là gì?'] };
    return G[GAME]||['Cách chơi với bạn bè','Phòng giao lưu là gì?','Xu và rank để làm gì?','Luật Tiến Lên chặt heo'];
  }
  async function ask(q){
    if(busy) return; busy=true; add('u',esc(q));
    const w=add('b','<span class="hp-dot"><i></i><i></i><i></i></span>');
    try{ await load(); }catch(e){ w.innerHTML='Chưa tải được dữ liệu, bạn kiểm tra mạng rồi hỏi lại nhé.'; busy=false; return; }
    await new Promise(r=>setTimeout(r,350));
    const r=search(q);
    if((AI_KEY||USE_FB)&&quota()){
      const hits=r.length?r:DATA.filter(d=>!d.g).map(d=>({d,s:1}));
      try{ const t=await askAI(q,hits.slice(0,5)); const d=r[0]&&r[0].d;
        w.innerHTML=fmt(t)+(d&&d.u?`<a href="${ROOT+d.u}" target="_blank" rel="noopener">${d.g?'Xem luật '+esc(d.t):'Mở trang'} →</a>`:'');
        ls().scrollTop=1e9; busy=false; return; }catch(e){ /* lỗi mạng/hết lượt: quay về tìm trong luật */ }
    }
    if(!r.length){ w.innerHTML='Mình chưa tìm thấy câu trả lời cho câu này. Bạn thử hỏi ngắn hơn, có tên game và từ khóa, ví dụ "Tiến Lên chặt heo". Cần hỗ trợ thêm thì nhắn Zalo 0868 660 116.'; busy=false; return; }
    const d=r[0].d, lines=snippet(d,q);
    const link=d.u?`<a href="${ROOT+d.u}" target="_blank" rel="noopener">${d.g?'Xem luật đầy đủ':'Mở trang'} →</a>`:'';
    w.innerHTML=`<h5>${esc(d.t)} · ${esc(d.h)}</h5>${lines.length>1?'<ul>'+lines.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>':esc(lines[0]||'')}${link}`;
    const more=r.slice(1).filter(x=>x.s>r[0].s*.45).map(x=>(x.d.g&&x.d.g!==d.g?x.d.t+' — ':'')+x.d.h).slice(0,3);
    if(more.length){ add('b','<span style="font-size:12px;color:#8a6a4a">Có thể bạn muốn hỏi:</span>'); chips(more); }
    ls().scrollTop=1e9; busy=false;
  }
  function open(g){ if(typeof g==='string') GAME=g; ui();
    if(!box.classList.contains('show')){ box.classList.add('show');
      if(!ls().children.length){ add('b','Chào bạn! Mình trả lời nhanh các câu hỏi về luật chơi và cách dùng web. Gõ câu hỏi hoặc chọn một gợi ý bên dưới.'); chips(sugg()); load().catch(()=>{}); } }
    setTimeout(()=>{ const i=box.querySelector('input'); if(i&&innerWidth>620) i.focus(); },50); }
  function close(){ if(box) box.classList.remove('show'); }
  function toggle(g){ box&&box.classList.contains('show')?close():open(g); }
  function fab(g){ if(document.querySelector('.hp-fab')) return; GAME=g||GAME; const st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
    const b=document.createElement('button'); b.className='hp-fab'; b.title='Trợ lý luật chơi'; b.setAttribute('aria-label','Trợ lý luật chơi'); b.innerHTML=ICON; b.onclick=()=>toggle(); document.body.appendChild(b); }
  window.HELP={open,close,toggle,fab,search:async (q,g)=>{ await load(); const cu=GAME; if(typeof g==='string') GAME=g; const k=search(q).map(r=>[r.d.t,r.d.h,+r.s.toFixed(2),r.d.g,snippet(r.d,q)]); GAME=cu; return k; }};
})();
