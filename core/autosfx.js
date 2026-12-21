/* ÂM THANH TỰ ĐỘNG — core/autosfx.js
   Dùng cho game chưa có (hoặc có ít) hiệu ứng âm thanh: nghe thay đổi của trạng thái ván rồi phát tiếng phù hợp.
   Cách dùng trong index.html của game:  render: AutoSFX.wrap(UI.render, {whoActs:G.whoActs})
   Bắt các sự kiện: đổi giai đoạn, tới lượt mình, dòng nhật ký mới (đoán loại tiếng theo từ khóa), hết ván thắng/thua, hiệu ứng S.fx. */
const AutoSFX=(()=>{
  const T=(f,d,o)=>{ try{ SFX.tone(f,d,o); }catch(e){} }, N=(d,o)=>{ try{ SFX.noise(d,o); }catch(e){} }, C=(n,...a)=>{ try{ if(SFX[n]) SFX[n](...a); }catch(e){} };
  const SND={
    stage(){ T(660,.18,{type:'triangle',vol:.14}); T(990,.3,{type:'triangle',vol:.12,at:.12}); },
    night(){ T(196,.9,{type:'sine',vol:.16,slide:147}); T(294,.9,{type:'sine',vol:.08,at:.1,slide:220}); N(.9,{vol:.05,freq:500,q:.6}); },
    vote(){ N(.09,{vol:.3,freq:2600,q:1.5}); N(.07,{vol:.22,freq:3400,q:1.5,at:.09}); T(520,.12,{type:'triangle',vol:.1,at:.16}); },
    good(){ [523,659,784].forEach((f,i)=>T(f,.3,{type:'triangle',vol:.16,at:i*.11})); },
    bad(){ T(220,.35,{type:'sawtooth',vol:.16,slide:140}); T(165,.5,{type:'sawtooth',vol:.14,at:.18,slide:98}); N(.2,{vol:.2,freq:300,type:'lowpass'}); },
    kill(){ N(.12,{vol:.7,freq:1800,sweep:6000,q:2}); T(110,.6,{type:'sawtooth',vol:.2,slide:55,at:.08}); N(.5,{vol:.25,freq:220,type:'lowpass',at:.08}); },
    card(){ C('flip'); }, place(){ C('clack',2); }, coin(){ T(1320,.08,{type:'square',vol:.1}); T(1760,.16,{type:'square',vol:.1,at:.07}); },
    build(){ N(.06,{vol:.5,freq:900,type:'lowpass'}); N(.06,{vol:.45,freq:800,type:'lowpass',at:.14}); T(180,.1,{type:'square',vol:.12,at:.14}); },
    fight(){ [0,.12,.26].forEach((a,k)=>{ N(.1,{vol:.55-k*.1,freq:2600,sweep:7000,q:2,at:a}); T(900-k*120,.06,{type:'square',vol:.1,at:a}); }); C('rumble'); },
    move(){ N(.12,{vol:.2,freq:700,sweep:1800,q:1}); T(300,.1,{type:'triangle',vol:.08,slide:420}); },
    reveal(){ C('paper'); T(784,.25,{type:'triangle',vol:.14,at:.1}); T(1175,.4,{type:'triangle',vol:.12,at:.25}); },
    pop(){ C('pop'); }
  };
  /* từ khóa (không dấu) → loại tiếng; xét từ trên xuống, khớp cái đầu tiên */
  const RULES=[[/am sat|bi giet|bi loai|chet|tieu diet|xu ban|ha guc|pha san|danh bai|tan cong|chien dau|giao tranh|tran danh/,'fight'],[/giet|ban chet|xu tu|hanh quyet/,'kill'],
    [/that bai|bi tu choi|tu choi|pha hoai|thua|mat diem|phat|bi bat|lo dien/,'bad'],[/thanh cong|thong qua|thang|ghi diem|duoc \+|hoan thanh|ve dich|\+\d+ diem/,'good'],
    [/bo phieu|bau|phieu|ja|nein|bieu quyet/,'vote'],[/dem|man dem|toi|ngu/,'night'],[/lat|mo bai|tiet lo|lo vai|cong bo|ket qua/,'reveal'],
    [/xay|dung|dat nha|dat lang|trong|nuoi/,'build'],[/di chuyen|hanh quan|tien quan|di toi|den o/,'move'],[/xu|tien|vang|mua|ban|tra/,'coin'],
    [/rut|boc|chia|danh la|bai|the/,'card'],[/dat|chon|de cu|chi dinh|lay/,'place']];
  const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d');
  const txt=x=>typeof x==='string'?x:(x&&(x.t||x.txt||x.m||x.text||x.msg))||'';
  function make(o){
    o=o||{}; let st={}, lastPlay=0, firstRun=true;
    const play=(k,gap)=>{ const now=Date.now(); if(now-lastPlay<(gap||140)) return; lastPlay=now; (SND[k]||SND.pop)(); };
    return function(S,ME){
      if(!S||typeof SFX==='undefined') return;
      const logs=['log','lg','pub','feed','news'].map(k=>Array.isArray(S[k])?S[k]:null).filter(Boolean);
      const head=logs.map(a=>txt(a[0])+'|'+a.length).join('¦');
      const stage=[S.phase,S.stage,S.sub,S.step].map(x=>x==null?'':x).join('/');
      let who=[]; try{ who=(o.whoActs?o.whoActs(S):[])||[]; }catch(e){}
      const mine=ME>=0&&who.includes(ME), over=!!S.over||S.phase==='over'||S.stage==='over', fxn=S.fx&&S.fx.n;
      if(firstRun){ firstRun=false; st={head,stage,mine,over,fxn}; return; }
      if(over&&!st.over){ const win=S.winner===ME||(Array.isArray(S.winners)&&S.winners.includes(ME)); setTimeout(()=>{ if(win){ C('fanfare'); } else C('chime'); },200); }
      else if(!over){
        if(fxn!=null&&fxn!==st.fxn){ const t=S.fx.t; play(t==='battle'?'fight':t==='vp'?'good':'stage',60); }
        else if(head!==st.head){ let line=''; logs.forEach(a=>{ const s=txt(a[0]); if(s&&!String(st.head).includes(s+'|')) line=line||s; }); const n=norm(line||txt((logs[0]||[])[0])); let k='pop';
          for(const [re,name] of RULES){ if(re.test(n)){ k=name; break; } } play(k); }
        else if(stage!==st.stage) play(/night|dem/.test(stage)?'night':/vote|vres/.test(stage)?'vote':/reveal|qres/.test(stage)?'reveal':'stage');
        if(mine&&!st.mine) setTimeout(()=>C('turn'),260);
      }
      st={head,stage,mine,over,fxn};
    };
  }
  function wrap(render,o){ const f=make(o); return function(S,ME,api){ const r=render(S,ME,api); try{ f(S,ME); }catch(e){} return r; }; }
  return { make, wrap, SND };
})();

/* Tiếng thật cho nhóm trinh thám (Ninja, Nhà Độc Tài, Hiệp Sĩ): màn đêm, gõ búa bỏ phiếu, vung dao ám sát. */
(function(){
  if(typeof SFX==='undefined'||typeof AutoSFX==='undefined') return;
  var gid=(location.pathname.match(/\/games\/([^\/]+)/)||[])[1]||'';
  if(!({'dem-ninja':1,'nha-doc-tai':1,'avalon':1})[gid]) return;
  var S=AutoSFX.SND;
  var wrap=function(key,file,v){ var o=S[key]; S[key]=function(){ if(SFX.sig&&SFX.sig(file,{vol:v})) return; return o&&o.apply(this,arguments); }; };
  wrap('night','night-fall',.8); wrap('vote','gavel',.8); wrap('kill','dagger',.9);
})();
