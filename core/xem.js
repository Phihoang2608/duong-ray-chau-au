/* core/xem.js — XEM VÁN ĐANG CHƠI (cả ván với máy lẫn phòng online).
   Người chơi: khi có người xem, máy của người chơi gửi bản ván ĐÃ CHE BÀI KÍN lên một kênh riêng. Không ai xem thì không gửi gì.
   Người xem: chỉ nghe kênh đó, không bao giờ vào kênh chính của phòng nên không nhận được bài kín, vai bí mật hay chồng bài úp.
   Dùng lại kết nối sẵn có của core/account.js (PBG.mq), không mở thêm kết nối ở máy người chơi. Mất mạng thì ván với máy vẫn chơi bình thường.
   Game nào chưa có cách che trong bảng M thì KHÔNG cho xem. */
(function(root){
'use strict';
const TP='phibg/v1/xem/', HUB='duongraychauau/v3hub/rooms/';
const isA=Array.isArray, fill=(a,v)=>isA(a)?a.map(()=>v):a;
const zero=(o,...ks)=>ks.forEach(k=>{ if(isA(o[k])) o[k]=o[k].map(()=>0); });
const hands0=(S,ok)=>{ if(isA(S.hands)) S.hands=S.hands.map((h,i)=>ok&&ok(i)?h:fill(h,0)); };
const over=S=>S.over===true||S.phase==='over'||S.step==='over'||S.stage==='over';

/* ---------- Bảng che bài: mỗi game một hàm, sửa thẳng trên bản sao của ván ---------- */
const none=()=>{};
const bai=S=>{ if(!over(S)) hands0(S); };
const toKhui=(S,la1)=>{ const r=S.result, mo=i=>S.phase==='result'&&r&&!r.byFold&&!(S.folded&&S.folded[i]);
  if(la1) S.hands=(S.hands||[]).map((h,i)=>mo(i)?h:h.map((c,k)=>k?c:0)); else hands0(S,mo);
  zero(S,'deck'); if(!(r&&!r.byFold)) delete S.showVals; else if(S.showVals) Object.keys(S.showVals).forEach(i=>{ if(!mo(+i)) delete S.showVals[i]; });
  if(r&&r.bestCards) Object.keys(r.bestCards).forEach(i=>{ if(!mo(+i)) delete r.bestCards[i]; });
  if(r&&r.desc) Object.keys(r.desc).forEach(i=>{ if(!mo(+i)) delete r.desc[i]; }); };
const xdKind=h=>{ const r=h.map(c=>c>>2); if(h.length===2){ const a=r.filter(x=>x===12).length; if(a===2||(a===1&&r.some(x=>x>=8&&x<=11))) return 'mo'; }
  const v=r.reduce((s,x)=>s+(x===12?1:x>=8?10:x+2),0); return v>21?'mo':''; };
const dqLv=id=>id>=70?70:id>=40?40:0;   /* lá đại diện cùng cấp: Đá Quý có 40 thẻ cấp 1, 30 thẻ cấp 2, 20 thẻ cấp 3 */
const ray=S=>{ if(S.ph==='end') return; (S.pl||[]).forEach(p=>{ const n=(p.h||[]).reduce((a,b)=>a+(+b||0),0); p.h=(p.h||[]).map((_,i)=>i?0:n); p.k=fill(p.k||[],0); });
  if(S.in) Object.keys(S.in).forEach(k=>{ S.in[k]=fill(S.in[k],0); }); if(S.pd) S.pd.t=fill(S.pd.t||[],0); };
const M={
  /* bàn cờ, xúc xắc: không có gì giấu */
  'co-tuong':none,'co-vay':none,'chess':none,'chess-3d':none,'gach-bong':none,'co-ganh':none,'o-an-quan':none,'ca-ngua':none,'bau-cua':none,'xoc-dia':none,
  'lo-to':S=>zero(S,'bag'),
  'co-ty-phu':S=>{ if(S.dk) zero(S.dk,...Object.keys(S.dk)); },
  'thung-lung':S=>{ S.bag=fill(S.bag,'b'); if(isA(S.deck)) S.deck=S.deck.map(c=>Object.assign({},c,{id:0})); if(isA(S.spile)) S.spile=S.spile.map(c=>c&&typeof c==='object'?Object.assign({},c,{id:0}):0); },
  'den-long':S=>{ zero(S,'deck'); S.priv={}; S.kn=fill(S.kn,null); if(S.phase==='over'||S.step==='roundend') return; if(S.aside!=null) S.aside=0; S.hand=(S.hand||[]).map(h=>fill(h,0)); },
  'lat-7':S=>{ if(isA(S.deck)) S.deck=S.deck.map(()=>({id:'x',k:'n',v:0})); },
  'thuyen-truong':S=>{ const up=t=>{ if(t&&isA(t.f)) t.f=[t.f[t.u],t.f[t.u]]; }; if(isA(S.bag)) S.bag=S.bag.map(()=>({f:['swab','swab'],u:0})); up(S.cur); if(!over(S)) (S.B||[]).forEach(b=>(b||[]).forEach(c=>(c||[]).forEach(up))); },
  /* bài tây */
  'ba-cay':S=>{ if(S.phase!=='show') hands0(S,i=>S.open&&S.open[i]); },
  'bai-tan':S=>{ if(!over(S)){ hands0(S); zero(S,'deck'); } },
  'cat-te':S=>{ bai(S); const dn=a=>(a||[]).forEach(p=>{ if(p&&p.down) p.c=0; }); dn(S.trick); if(S.lastTrick) dn(S.lastTrick.plays); if(S.final) dn(S.final.plays); },
  'lieng':S=>toKhui(S),'poker':S=>toKhui(S),'xi-to':S=>toKhui(S,true),
  'mau-binh':S=>{ if(S.phase!=='show'){ hands0(S); S.arr=fill(S.arr,null); } },
  'phom':S=>{ if(S.phase!=='result') hands0(S); zero(S,'deck'); if(S.lastEv&&S.lastEv.k==='draw') S.lastEv.c=0; },
  'sam-loc':bai,'tien-len':bai,'tlmb':bai,
  'xi-dach':S=>{ zero(S,'deck'); if(S.phase!=='result'&&S.phase!=='dealer') hands0(S,i=>xdKind(S.hands[i]||[])==='mo'); if(!S.reveal&&isA(S.dealer)&&S.dealer.length>1) S.dealer[1]=0; },
  /* bài bộ riêng */
  'ganh-xiec':S=>{ if(isA(S.hands)) S.hands=S.hands.map(h=>fill(h,null).map(()=>({v:[1,2],u:0}))); },
  'da-quy':S=>{ if(S.decks) Object.keys(S.decks).forEach(k=>zero(S.decks,k)); if(!over(S)) (S.P||[]).forEach(p=>{ p.res=(p.res||[]).map(dqLv); }); if(S.ev&&S.ev.k==='reserve'&&S.ev.deck) S.ev.id=null; },
  'dao-khai-hoang':S=>{ S.dev=fill(S.dev,'knight'); delete S.dk; if(S.phase==='over') return;
    (S.P||[]).forEach(p=>{ if(isA(p.res)) p.res=p.res.map((_,i)=>i?0:p.res.reduce((a,b)=>a+b,0)); p.dev=fill(p.dev,'knight'); p.newDev=fill(p.newDev,'knight'); });
    if(S.ev){ if(S.ev.k==='steal'&&S.ev.r!=null) S.ev.r=0; if(S.ev.k==='buydev') S.ev.d='knight'; } },
  'duong-mon':S=>{ zero(S,'pdeck','gdeck','cstack'); if(S.phase!=='over') (S.P||[]).forEach(p=>{ p.pas=null; p.popts=[]; }); },
  'tiec-sushi':S=>{ (S.P||[]).forEach(p=>{ p.hand=fill(p.hand,'tp'); if(isA(p.pick)) p.pick=p.pick.map(()=>0); }); },
  'bien-muoi':S=>{ zero(S,'deck'); if(S.phase==='over'||S.step==='roundover') return; (S.P||[]).forEach((p,i)=>{ if(!(S.rev&&S.rev[i])) p.hand=fill(p.hand,0); }); zero(S,'pend');
    const e=S.ev; if(e&&['draw2','keep','draw1','fish','steal'].includes(e.k)){ if(isA(e.ids)) e.ids=e.ids.map(()=>0); if(e.id!=null) e.id=0; } },
  'bon-mau':S=>{ S.deck=fill(S.deck,'bS'); if(S.phase!=='over') S.hand=(S.hand||[]).map(h=>fill(h,'bS')); S.drew=null; if(S.ch) S.ch.illegal=false; },
  'meo-no':S=>{ S.deck=fill(S.deck,'skip'); if(S.phase!=='over') S.hand=(S.hand||[]).map(h=>fill(h,'skip')); S.peek=null; (S.evs||[]).forEach(e=>{ if((e.k==='draw'||(e.k==='steal'&&e.kind!=='cat3'))&&e.card!=null) e.card=null; }); },
  'side-effects':S=>{ S.deck=fill(S.deck,'t'); if(S.phase!=='over') S.hand=(S.hand||[]).map(h=>fill(h,'t')); },
  'the-gang':S=>{ zero(S,'deck'); S.prevHands=null; if(S.peek&&S.peek.card!=null) S.peek.card=0; if(S.stk) zero(S.stk,...Object.keys(S.stk)); if(S.phase==='play') hands0(S); },
  'bang':S=>{ zero(S,'deck'); S.evHDeck=fill(S.evHDeck,0); S.evFDeck=fill(S.evFDeck,0); S.kit=null; const h=e=>{ if(e&&e.hand&&e.k!=='cat') e.got=null; }; h(S.ev); (S.evs||[]).forEach(h); if(over(S)) return;
    S.lean=fill(S.lean,0); (S.P||[]).forEach(p=>{ p.hand=fill(p.hand,0); if(p.role!=='sher'&&!p.shown&&!p.dead) p.role='out'; if(p.opts) p.opts=[]; }); },
  /* suy luận: vai bí mật */
  'avalon':S=>{ if(over(S)) return; S.role=fill(S.role,'servant'); if(S.stage==='vote'&&S.votes) Object.keys(S.votes).forEach(k=>{ S.votes[k]=true; }); if(S.plays) Object.keys(S.plays).forEach(k=>{ S.plays[k]=true; }); },
  'nha-doc-tai':S=>{ S.deck=fill(S.deck,'L'); if(over(S)) return; S.role=fill(S.role,'lib'); S.disc=fill(S.disc,'L'); S.hand=fill(S.hand,'L'); S.priv={}; S.peek=[]; if(S.stage==='vote'&&S.votes) Object.keys(S.votes).forEach(k=>{ S.votes[k]=true; }); },
  'dem-ninja':S=>{ zero(S,'bag'); if(over(S)) return; const b=a=>isA(a)?a.map(x=>isA(x)?x.map(()=>'bas1'):(x==null?x:'bas1')):a;
    const rv=S.rev||{}; S.house=(S.house||[]).map((h,i)=>rv[i]!=null?h:'R'); S.kn=(S.kn||[]).map((h,i)=>rv[i]!=null?h:'R');
    ['hand','d1','d2','keep','disc'].forEach(k=>{ S[k]=b(S[k]); }); if(S.dec) Object.keys(S.dec).forEach(k=>{ if(S.dec[k]!=null) S.dec[k]=isA(S.dec[k])?[]:1; });
    S.priv={}; if(S.cur) delete S.cur.d; if(S.react) S.react.opts=[]; S.tok=(S.tok||[]).map(x=>fill(x,0)); },
  'ma-soi':S=>{ if(over(S)) return; S.role=fill(S.role,'vill'); S.role0=fill(S.role0,'vill'); const n=S.nt||{}; S.nt=Object.assign({},n,{victim:-1,victims:[],guard:-1,healed:[],poison:-1,water:-1,exile:-1,plan:-1,plan2:-1,rage:false,wv:{},done:{}});
    ['seerLog','wwLog','lovers','notes'].forEach(k=>{ if(isA(S[k])) S[k]=[]; else if(S[k]&&typeof S[k]==='object') S[k]={}; }); S.heal=S.poi=S.water=true; S.lastGuard=-1; S.toughHit=-1; S.rage=false; },
  'duong-ray-chau-au':ray,'duong-ray-bac-my':ray
};
/* che(id, S): sửa thẳng trên S (phải là bản sao) rồi trả về; game chưa có cách che thì trả về null */
function che(id,S){ const f=Object.prototype.hasOwnProperty.call(M,id)?M[id]:null; if(!f||!S||typeof S!=='object') return null;
  try{ f(S); }catch(e){ return null; }
  delete S.undo; delete S.snap; delete S.snaps; delete S.ud; delete S.bin;
  (S.seats||[]).forEach(p=>{ delete p.pid; delete p.peer; }); (S.pl||[]).forEach(p=>{ delete p.pe; });
  return S; }
const coThe=id=>Object.prototype.hasOwnProperty.call(M,id);
if(typeof module!=='undefined'&&module.exports) module.exports={che,coThe,ids:Object.keys(M)};
if(typeof document==='undefined') return;

/* ---------- Công tắc "Cho người khác xem" (nhớ theo máy, mặc định bật) ---------- */
const ls={get:k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } },set:(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} }};
const bat=()=>ls.get('pbg-xem')!=='0';
const dat=v=>{ ls.set('pbg-xem',v?'1':'0'); nhip(); window.dispatchEvent(new Event('pbg-xem')); };
const rid=n=>{ const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s=''; for(let i=0;i<n;i++) s+=A[Math.floor(Math.random()*A.length)]; return s; };
const sach1=(s,n)=>String(s==null?'':s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f]/g,'').trim().slice(0,n||16);
const mqOf=()=>{ const q=window.PBG&&PBG.mq; return q&&q.connected?q:null; };

/* ---------- Phía người chơi ---------- */
/* H.get() trả về null khi không có gì để xem, hoặc {id,title,prefix,code,solo,ver,S(),lobby,xong,host,n,max,bots,chat} */
const H={get:null,cur:null,mq:null,topic:'',V:{},q:0,sid:rid(6),lastVer:null,lastPub:0,t:null,hubT:'',hubAt:0,mvAt:0,mvVer:null,xongAt:0,noteAt:0,onChat:null,onView:null};
const send=(t,o,r)=>{ const q=mqOf(); if(!q) return false; try{ q.publish(t,o?JSON.stringify(o):'',{retain:!!r,qos:0}); return true; }catch(e){ return false; } };
const soXem=()=>Object.keys(H.V).length;
function xoaHub(){ if(H.hubT){ send(H.hubT,null,true); H.hubT=''; H.hubAt=0; } }
function dong(het){ if(H.topic){ if(het&&soXem()) send(H.topic+'/s',{h:H.sid,q:++H.q,end:1}); try{ H.mq&&H.mq.unsubscribe(H.topic+'/v/+'); }catch(e){} }
  xoaHub(); H.topic=''; H.cur=null; H.mq=null; const c=soXem(); H.V={}; H.lastVer=null; if(c&&H.onView) H.onView(0); }
function onV(t,buf){ if(!H.topic||!t.startsWith(H.topic+'/v/')) return; const id=t.slice(H.topic.length+3); if(!/^[a-z0-9]{6,16}$/i.test(id)) return;
  let m; try{ m=JSON.parse(buf.toString()); }catch(e){ return; } if(!m||typeof m!=='object') return;
  if(m.a==='bye'){ if(H.V[id]){ delete H.V[id]; H.onView&&H.onView(soXem()); } return; }
  const cu=H.V[id]; if(!cu&&soXem()>=60) return; const v=H.V[id]={n:sach1(m.n)||'Khách',at:Date.now(),c:cu?cu.c:0,cAt:cu?cu.cAt:0};
  if(!cu){ if(H.onView){ const moi=Date.now()-H.noteAt>6000; if(moi) H.noteAt=Date.now(); H.onView(soXem(),moi?v.n:''); } gui(true); }
  else if(m.a==='ask') gui(true);
  if(m.a==='chat'&&H.cur&&H.onChat){ const x=sach1(m.x,80), now=Date.now(); if(x&&now-v.cAt>1200){ v.cAt=now; H.onChat({i:id+':'+(++v.c),n:v.n,x}); gui(true); } } }
/* gửi bản ván đã che cho người xem: chỉ khi có người xem, ván có thay đổi, cách nhau ít nhất nửa giây */
function gui(ngay){ const g=H.cur; if(!g||!H.topic||!soXem()) return; const now=Date.now(), d=now-H.lastPub;
  if(!ngay&&g.ver===H.lastVer&&d<10000) return;
  if(d<500){ if(!H.t) H.t=setTimeout(()=>{ H.t=null; gui(true); },520-d); return; }
  const o={h:H.sid,q:++H.q,n:soXem(),host:g.host,solo:g.solo?1:0};
  if(g.lobby) o.lb=1; else { let S=null; try{ S=che(g.id,JSON.parse(JSON.stringify(g.S()))); }catch(e){} if(!S) return; o.s=S; }
  if(g.chat) o.ch=g.chat();
  if(send(H.topic+'/s',o)){ H.lastPub=now; H.lastVer=g.ver; } }
function nhip(){ let g=null; try{ g=H.get&&H.get(); }catch(e){}
  if(g&&(!bat()||!coThe(g.id)||g.prv||!/^[A-Z0-9]{4,6}$/.test(g.code||''))) g=null;
  /* báo cho danh sách online: người này đang chơi ván xem được (hiện chữ Xem cạnh tên) */
  try{ if(window.PBG&&PBG.setXem) PBG.setXem(g&&!g.lobby&&!g.xong?g.code:null); }catch(e){}
  if(!g){ if(H.topic) dong(!bat()||H.cur.solo); return; }   /* phòng online: chủ phòng rời thì người khác lên thay, người xem cứ chờ */
  const mq=mqOf(), tp=TP+g.prefix+'-'+g.code.toLowerCase(); if(H.topic&&H.topic!==tp) dong(true);
  if(!mq) return;
  if(H.mq!==mq||!H.topic){ H.mq=mq; H.topic=tp; if(!mq._xem){ mq._xem=1; mq.on('message',(t,m)=>{ if(H.mq===mq) onV(t,m); }); } try{ mq.subscribe(tp+'/v/+'); }catch(e){} }
  H.cur=g; const now=Date.now(); let doi=false; Object.keys(H.V).forEach(k=>{ if(now-H.V[k].at>25000){ delete H.V[k]; doi=true; } }); if(doi&&H.onView) H.onView(soXem());
  gui(false);
  if(!g.solo) return;
  /* ván với máy: báo lên trang chủ. Bỏ đi hơn 10 phút hoặc ván xong hơn 30 giây thì thôi báo */
  if(g.ver!==H.mvVer){ H.mvVer=g.ver; H.mvAt=now; } if(g.xong){ if(!H.xongAt) H.xongAt=now; } else H.xongAt=0;
  if(now-H.mvAt>600000||(H.xongAt&&now-H.xongAt>30000)){ xoaHub(); return; }
  const ht=HUB+'x-'+PBG.myId+'-'+g.prefix; if(H.hubT!==ht){ xoaHub(); H.hubT=ht; H.hubAt=0; }
  if(now-H.hubAt>12000&&send(ht,{g:g.id,t:g.title,code:g.code,host:g.host,n:1,max:g.max,open:false,solo:1,bots:g.bots,names:[g.host],w:1,_ts:now},true)) H.hubAt=now; }
function host(get,o){ H.get=get; Object.assign(H,o||{}); if(!H.iv) H.iv=setInterval(nhip,1000); nhip(); }
let dgT=null; const doi=()=>{ if(!H.get||dgT) return; dgT=setTimeout(()=>{ dgT=null; nhip(); },60); };
window.addEventListener('pagehide',()=>{ if(H.topic) dong(H.cur&&H.cur.solo); });

/* ---------- Phía người xem ---------- */
/* Dữ liệu tới từ máy khác: bỏ thẻ lạ và dấu ngoặc kép trong chữ trước khi đưa vào giao diện */
function sach(v,d){ if(d>40) return null; if(typeof v==='string') return v.replace(/<(\/?(?:b|i|em|strong|small|u|br)\s*\/?)>|[<"]/g,(m,t)=>t?m:(m==='<'?'‹':'”'));
  if(isA(v)) return v.map(x=>sach(x,d+1)); if(v&&typeof v==='object'){ const o={}; for(const k in v){ if(k==='__proto__'||/[<>"'`]/.test(k)) continue; o[k]=sach(v[k],d+1); } return o; } return v; }
function sachS(S){ S=sach(S,0); (S.seats||[]).forEach(p=>{ p.name=sach1(p.name)||'Người chơi'; if(p.color!=null&&!/^[#\w(),.% -]{1,40}$/.test(p.color)) p.color='#888'; if(p.uid!=null&&!/^[\w-]{6,40}$/.test(p.uid)) delete p.uid; if(p.av!=null&&(typeof p.av!=='string'||p.av.length>300||/[\s'()\\]/.test(p.av))) delete p.av; });
  (S.pl||[]).forEach(p=>{ p.n=sach1(p.n)||'Người chơi'; }); return S; }
/* xem({prefix,code,name}, fn): fn nhận {s|lb, n, host, solo, ch} | {end:1} | {im:giây không thấy tin} */
function xem(o,fn){ css(); const tp=TP+o.prefix+'-'+String(o.code).toLowerCase(), id=rid(10).toLowerCase(), C=[]; let xong=false, sid='', q=0, last=Date.now(), co=false, noi0=0; const t0=last;
  const up=m=>C.forEach(c=>{ if(c.connected) try{ c.publish(tp+'/v/'+id,JSON.stringify(Object.assign({n:o.name},m)),{qos:0}); }catch(e){} });
  const BK=typeof BROKERS!=='undefined'?BROKERS:['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
  const noi=()=>{ if(xong) return; (window.pbgBrokers?pbgBrokers(BK):BK).forEach(u=>{ let c; try{ c=(window.pbgConnect||mqtt.connect.bind(mqtt))(u,{clientId:'x'+id+'_'+Math.random().toString(36).slice(2,6),clean:true,keepalive:30,reconnectPeriod:3000,connectTimeout:7000}); }catch(e){ return; } C.push(c);
    c.on('connect',()=>{ if(xong){ try{ c.end(true); }catch(e){} return; } c.subscribe(tp+'/s',{qos:0},()=>{ if(!noi0) noi0=Date.now(); up({a:'hi'}); }); });
    c.on('message',(t,b)=>{ if(xong||t!==tp+'/s') return; let m; try{ m=JSON.parse(b.toString()); }catch(e){ return; } if(!m||typeof m!=='object'||typeof m.h!=='string') return;
      if(m.h!==sid){ sid=m.h; q=0; } if(!(m.q>q)) return; q=m.q; last=Date.now(); co=true;
      if(m.end){ fn({end:1}); return; }
      fn({s:m.s&&typeof m.s==='object'?sachS(m.s):null, lb:!!m.lb, n:+m.n||1, solo:!!m.solo, host:sach1(m.host), ch:isA(m.ch)?m.ch.slice(-20).filter(x=>x&&typeof x==='object').map(x=>({n:sach1(x.n),x:sach1(x.x,80),t:+x.t||0,v:String(x.v||'')})):[] }); });
    c.on('error',()=>{}); }); };
  let k=0; const cho=setInterval(()=>{ if(typeof mqtt!=='undefined'||window.PBG_WS||++k>50){ clearInterval(cho); noi(); } },200);
  const iv=setInterval(()=>{ const now=Date.now(), g=x=>Math.floor((now-x)/1000), im=co?g(last):noi0?g(noi0):(g(t0)>=40?g(t0):0);   /* mạng chậm: chưa nối được thì chưa kết luận là không có ván */
    up({a:im>14||!co?'ask':'hi'}); fn({im,co,mang:!noi0}); },3000);
  /* máy người chơi bỏ tin gửi cách nhau dưới 1,2 giây (chống phá): xếp hàng để nhắn nhanh không bị mất tin */
  const hangTin=[]; let hangT=0; const guiTin=()=>{ if(xong||!hangTin.length){ hangT=0; return; } up({a:'chat',x:hangTin.shift()}); hangT=setTimeout(guiTin,1400); };
  const bye=()=>up({a:'bye'}); window.addEventListener('pagehide',bye);
  return {id, chat:x=>{ x=sach1(x,80); if(!x||hangTin.length>=5) return false; hangTin.push(x); if(!hangT) guiTin(); return true; }, stop(){ if(xong) return; xong=true; bye(); clearInterval(iv); clearInterval(cho); window.removeEventListener('pagehide',bye); setTimeout(()=>C.forEach(c=>{ try{ c.end(true); }catch(e){} }),200); } }; }

/* ---------- Giao diện nhỏ dùng chung: con mắt, công tắc ---------- */
const MAT='<svg class="ti" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.9"/></svg>';
function css(){ if(document.getElementById('pbg-xem-css')) return; const s=document.createElement('style'); s.id='pbg-xem-css';
  s.textContent=`.xem-row{display:flex;align-items:center;gap:10px;width:100%;min-height:40px;margin:0;padding:4px 4px 8px;border:0;background:none;color:inherit;font:inherit;font-size:15px;line-height:1.25;text-align:left;cursor:pointer;box-sizing:border-box;-webkit-tap-highlight-color:transparent}
.xem-row svg{flex:none}.xem-row span{flex:1;min-width:0}.xem-row i{flex:none;position:relative;width:42px;height:24px;border-radius:99px;background:rgba(140,130,120,.55);transition:background .15s}
.xem-row i::after{content:"";position:absolute;left:3px;top:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform .15s}.xem-row[aria-checked=true] i{background:#2f9e57}.xem-row[aria-checked=true] i::after{transform:translateX(18px)}
.xem-row:focus-visible{outline:2px solid #e6be73;outline-offset:2px;border-radius:8px}
@media (orientation:landscape) and (max-height:560px){.xem-row{padding:0 4px}}
body.xem :is(.bmhand,.mnhand,.sehand,.tshand){pointer-events:none!important}
body.xem .dd-dock{display:none!important}
@media (max-width:760px),(max-height:520px){body.xem .tb-top>h1::before{content:"Đang xem · "}}`; document.head.appendChild(s); }
/* hàng công tắc ở màn hình chuẩn bị chơi với máy */
const hang=()=>{ css(); return `<button type="button" class="xem-row" role="switch" aria-checked="${bat()}" data-xem>${MAT}<span>Cho người khác xem ván này</span><i></i></button>`; };
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-xem]'); if(!b) return; const v=!bat(); dat(v); document.querySelectorAll('[data-xem]').forEach(x=>x.setAttribute('aria-checked',v)); });

window.PBGxem={che,coThe,bat,dat,host,doi,xem,rid,hang,MAT,so:soXem,duoc:id=>bat()&&coThe(id)};
window.dispatchEvent(new Event('pbg-xem'));
})();
