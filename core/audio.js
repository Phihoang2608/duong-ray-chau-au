/* BỘ KHUNG DÙNG CHUNG — core/audio.js: âm thanh và nhạc nền tổng hợp bằng Web Audio */
/* ===================== ÂM THANH (tổng hợp bằng Web Audio, không cần file) ===================== */
const SFX = {
  ctx:null, master:null, on:true,
  init(){
    if (this.ctx) { if (this.ctx.state==='suspended') this.ctx.resume().catch(()=>{}); return; }
    try { const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; this.ctx=new AC(); this.master=this.ctx.createGain(); this.master.gain.value=.55; this.master.connect(this.ctx.destination); } catch(e){ this.ctx=null; }
  },
  ok(){ return this.on && this.ctx && this.ctx.state==='running'; },
  /* kênh riêng cho HIỆU ỨNG (nhạc nền và giọng đọc đi thẳng vào master) — core/caidat.js chỉnh âm lượng kênh này */
  bus(){ return this.fx || this.master; },
  tone(f, dur, {type='sine', vol=.3, at=0, slide=null, attack=.005}={}){
    if(!this.ok()) return; const c=this.ctx, t=c.currentTime+at; const o=c.createOscillator(), g=c.createGain();
    o.type=type; o.frequency.setValueAtTime(f,t); if(slide) o.frequency.exponentialRampToValueAtTime(slide, t+dur);
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+attack); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g); g.connect(this.bus()); o.start(t); o.stop(t+dur+.05);
  },
  noise(dur, {vol=.3, at=0, freq=1200, q=1, type='bandpass', sweep=null}={}){
    if(!this.ok()) return; const c=this.ctx, t=c.currentTime+at;
    const len=Math.max(1,Math.floor(c.sampleRate*dur)); const buf=c.createBuffer(1,len,c.sampleRate); const d=buf.getChannelData(0); for(let i=0;i<len;i++) d[i]=Math.random()*2-1;
    const src=c.createBufferSource(); src.buffer=buf; const f=c.createBiquadFilter(); f.type=type; f.frequency.setValueAtTime(freq,t); f.Q.value=q; if(sweep) f.frequency.exponentialRampToValueAtTime(sweep,t+dur);
    const g=c.createGain(); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    src.connect(f); f.connect(g); g.connect(this.bus()); src.start(t); src.stop(t+dur+.02);
  },
  draw(){ this.noise(.16,{vol:.35,freq:900,sweep:4000,q:.8}); this.tone(1400,.05,{type:'triangle',vol:.12,at:.1}); },
  flip(){ this.noise(.07,{vol:.25,freq:3000,q:1.5}); },
  stone(at=0,v=1){ const p=.9+Math.random()*.25; this.noise(.025,{vol:.55*v,freq:3200*p,q:4,at}); this.tone(2350*p,.07,{vol:.22*v,at,attack:.001}); this.tone(3650*p,.045,{vol:.12*v,at,attack:.001}); this.tone(420*p,.05,{type:'triangle',vol:.18*v,at,attack:.001}); },
  clack(n){ for(let i=0;i<n;i++){ const at=i*.16; this.stone(at,1); this.stone(at+.055,.55); this.stone(at+.1,.25); } },
  whistle(){
    if(!this.ok()) return; const c=this.ctx, t=c.currentTime;
    [[523,.0],[659,.0],[784,.0]].forEach(([f])=>{ const o=c.createOscillator(), g=c.createGain(), bp=c.createBiquadFilter(), lfo=c.createOscillator(), lg=c.createGain();
      o.type='sawtooth'; o.frequency.value=f; bp.type='bandpass'; bp.frequency.value=f*2; bp.Q.value=3; lfo.frequency.value=6; lg.gain.value=f*.012; lfo.connect(lg); lg.connect(o.frequency);
      g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(.13,t+.08); g.gain.setValueAtTime(.13,t+.45); g.gain.exponentialRampToValueAtTime(.09,t+.5); g.gain.setValueAtTime(.12,t+.62); g.gain.exponentialRampToValueAtTime(0.0001,t+1.2);
      o.connect(bp); bp.connect(g); g.connect(this.bus()); o.start(t); lfo.start(t); o.stop(t+1.25); lfo.stop(t+1.25); });
    this.noise(1.1,{vol:.12,freq:5000,q:.5,type:'highpass'});
  },
  chime(){ [784,988,1175,1568].forEach((f,i)=>{ this.tone(f,.7,{vol:.22,at:i*.09}); this.tone(f*2,.4,{vol:.06,at:i*.09}); }); },
  ding(){ this.tone(1320,1.2,{vol:.28}); this.tone(2640,.8,{vol:.08}); this.tone(1980,.9,{vol:.06,at:.01}); },
  rumble(){ this.noise(1.2,{vol:.6,freq:140,q:.7,type:'lowpass'}); this.tone(55,1,{type:'sine',vol:.35,slide:38}); },
  turn(){ this.tone(659,.25,{type:'triangle',vol:.22}); this.tone(988,.45,{type:'triangle',vol:.22,at:.14}); },
  paper(){ this.noise(.25,{vol:.25,freq:2200,sweep:900,q:.6}); },
  horn(){ [196,247,294].forEach(f=>this.tone(f,.9,{type:'sawtooth',vol:.07})); this.tone(392,.9,{type:'square',vol:.04,at:.45}); },
  fanfare(){ const n=[[523,0,.18],[523,.18,.12],[523,.3,.12],[659,.42,.5],[784,.95,.25],[659,1.2,.2],[784,1.42,.8]];
    n.forEach(([f,at,d])=>{ this.tone(f,d+.1,{type:'triangle',vol:.25,at}); this.tone(f/2,d+.1,{type:'sine',vol:.15,at}); });
    [1047,1319,1568].forEach((f,i)=>this.tone(f,1,{vol:.08,at:1.42+i*.05})); },
  error(){ this.tone(220,.15,{type:'square',vol:.08}); this.tone(180,.2,{type:'square',vol:.08,at:.1}); },
  tick(hi, mine){ const v=mine?.09:.04; this.tone(hi?2100:1600,.035,{type:'square',vol:v}); this.noise(.025,{vol:v*1.5,freq:hi?5200:4200,q:6}); },
  chimeSoft(){ [880,1320].forEach((f,i)=>this.tone(f,.5,{vol:.15,at:i*.08})); },
  hiss(){ // tiếng xịt hơi tàu ngắn
    this.noise(.55,{vol:.55,freq:6000,sweep:1800,q:.6,type:'bandpass'});
    this.noise(.35,{vol:.25,freq:3500,q:.5,type:'highpass'});
    this.tone(880,.25,{type:'sine',vol:.06,at:.05});
  },
  reward(){ // âm thanh phần thưởng khi lên điểm
    [[988,0],[1319,.07],[1568,.14],[1976,.21]].forEach(([f,at])=>{ this.tone(f,.28,{type:'square',vol:.05,at}); this.tone(f,.4,{type:'sine',vol:.12,at}); });
    [2637,3136,3951].forEach((f,i)=>this.tone(f,.35,{vol:.05,at:.28+i*.05}));
  },
  chatPing(){ this.tone(1047,.12,{type:'sine',vol:.14}); this.tone(1568,.18,{type:'sine',vol:.12,at:.08}); },
  pop(){ this.tone(880,.08,{type:'sine',vol:.15,slide:1500}); }
};

/* ===== Nhạc nền du dương nho nhỏ (hộp nhạc, nhịp valse) ===== */
const MUSIC = {
  on:true, gain:null, timer:null, next:0, step:0, E:.36,
  CH:[[261.63,329.63,392.00],[220.00,261.63,329.63],[174.61,220.00,261.63],[196.00,246.94,293.66],
      [261.63,329.63,392.00],[174.61,220.00,261.63],[196.00,246.94,293.66],[261.63,329.63,392.00]],
  MEL:[[784,0],[659,3],[880,0],[784,3],[698,0],[659,3],[587,0],[784,3],[784,0],[880,3],[698,0],[587,3],[659,0],[587,2],[523,0],[0,0]],
  sync(want){ if (want && SFX.ok() && this.on) this.start(); else this.stop(); },
  start(){
    if (this.timer) return; const c=SFX.ctx;
    if (!this.gain){ this.gain=c.createGain(); this.gain.gain.value=0; this.gain.connect(SFX.master); }
    this.gain.gain.cancelScheduledValues(c.currentTime); this.gain.gain.setTargetAtTime(.55, c.currentTime, 1.2);
    this.next=c.currentTime+.15; this.timer=setInterval(()=>this.sched(), 150);
  },
  stop(){ if(!this.timer) return; clearInterval(this.timer); this.timer=null; if(this.gain&&SFX.ctx) this.gain.gain.setTargetAtTime(0, SFX.ctx.currentTime, .35); },
  note(f, t, dur, type, vol){
    const c=SFX.ctx, o=c.createOscillator(), g=c.createGain(); o.type=type; o.frequency.value=f;
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+.01); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g); g.connect(this.gain); o.start(t); o.stop(t+dur+.05);
  },
  sched(){
    const c=SFX.ctx; if(!c) return;
    while (this.next < c.currentTime+.8){
      const t=this.next, st=this.step, bar=Math.floor(st/6)%8, e=st%6, ch=this.CH[bar];
      if (e===0) this.note(ch[0]/2, t, this.E*6, 'triangle', .07);
      const pat=[0,1,2,1,2,1]; const f=ch[pat[e]]*(e===2||e===4?2:1);
      this.note(f*2, t, .9, 'sine', e===0?.05:.035);
      const m=this.MEL[(Math.floor(st/6)%16)]; if (m[0] && e===m[1]) { this.note(m[0], t, 1.4, 'sine', .055); this.note(m[0]*2, t, .6, 'triangle', .012); }
      this.next+=this.E; this.step++;
    }
  }
};

/* ===================== KHO ÂM THANH CỦA PHI (file thật, thay cho tiếng tổng hợp) =====================
   Mỗi game một bộ nhạc nền + bộ hiệu ứng riêng (chọn theo thư mục games/<id>/).
   Tiếng chung cho mọi game: thắng (win), thua (lose), phạt (pen), thưởng (rew), báo tin (ntf), tới lượt (turn).
   File nào tải lỗi thì tự dùng lại tiếng tổng hợp cũ ở trên. */
const LIB=(()=>{
  const gid=(location.pathname.match(/\/games\/([^\/]+)/)||[])[1]||'';
  const scr=document.currentScript&&document.currentScript.src;
  const base=scr?scr.replace(/core\/audio\.js.*$/,'assets/'):(gid?'../../assets/':'assets/');
  /* nhóm hiệu ứng theo tên file trong assets/sfx */
  const SET={
    win:['win1','win2','win3','win4'], lose:['lose1','lose2'], pen:['pen1','pen2'], rew:['rew1','rew2','rew3','rew4'],
    ntf:['ntf1','ntf2'], turn:['turn1','turn2'], wood:['wood1','wood2','wood3','wood4','wood5','wood6'],
    card:['card1','card2','card3','card4','card5','card6','card7','card8','deal-card','card-flip'], toon:['toon1','toon2','toon3','toon4','toon5','toon6','toon7'],
    hit:['hit1','hit2','hit3','hit4'], drop:['drop1','drop2','drop3'], swell:['swell1'],
    clk:['clk1','clk2','clk3','clk4','clk5','clk6'], mclk:['mclk1','mclk2']
  };
  /* hồ sơ từng game: m = nhạc nền, k = kiểu tiếng, s = số lệch để mỗi game chọn mẫu khác nhau */
  const P={
    'tlmb':{m:'jazz',k:'card',s:2},'sam-loc':{m:'jazz',k:'card',s:4},'bai-tan':{m:'elegant',k:'card',s:3},'mau-binh':{m:'elegant',k:'card',s:1},'lieng':{m:'jazz',k:'card',s:6},'xi-to':{m:'elegant',k:'card',s:4},'cat-te':{m:'jazz',k:'card',s:7},'o-an-quan':{m:'african',k:'wood',s:2},'ca-ngua':{m:'swing',k:'toon',s:3},'co-ganh':{m:'piano',k:'wood',s:4},'lo-to':{m:'swing',k:'toon',s:5},'xoc-dia':{m:'jazz',k:'toon',s:2},
    'chess':{m:'piano',k:'wood',s:0},'chess-3d':{m:'piano',k:'wood',s:3},'co-vay':{m:'piano',k:'wood',s:1},'co-tuong':{m:'piano',k:'wood',s:2},
    'da-quy':{m:'elegant',k:'strat',s:0},'van-dong-vien':{m:'swing',k:'toon',s:6},'gach-bong':{m:'piano',k:'wood',s:5},'va-chan':{m:'piano',k:'wood',s:6},'chan-meo':{m:'piano',k:'wood',s:7},'poker':{m:'elegant',k:'card',s:0},'xi-dach':{m:'elegant',k:'card',s:2},'the-gang':{m:'elegant',k:'dark',s:1},
    'ba-cay':{m:'jazz',k:'card',s:1},'tien-len':{m:'jazz',k:'card',s:3},'phom':{m:'jazz',k:'card',s:5},'bau-cua':{m:'jazz',k:'toon',s:0},
    'tiec-sushi':{m:'swing',k:'toon',s:0},'bon-mau':{m:'swing',k:'toon',s:3},'meo-no':{m:'swing',k:'toon',s:2},'den-long':{m:'foxtrot',k:'card',s:5},'lat-7':{m:'swing',k:'toon',s:4},'ganh-xiec':{m:'swing',k:'toon',s:1},
    'dao-khai-hoang':{m:'african',k:'strat',s:1},'duong-mon':{m:'african',k:'wood',s:4},'thung-lung':{m:'african',k:'toon',s:3},
    'duong-ray-chau-au':{m:'african',k:'strat',s:2},'duong-ray-bac-my':{m:'african',k:'strat',s:3},
    'avalon':{m:'spy',k:'dark',s:0},'nha-doc-tai':{m:'spy',k:'dark',s:2},'thuyen-truong':{m:'spy',k:'toon',s:5},
    'ma-soi':{m:'suspense',k:'dark',s:3},'dem-ninja':{m:'suspense',k:'dark',s:4},
    'rung-tranh-ba':{m:'tension',k:'dark',s:5},'side-effects':{m:'foxtrot',k:'card',s:4},'bien-muoi':{m:'foxtrot',k:'toon',s:6},'co-ty-phu':{m:'foxtrot',k:'strat',s:4}
  };
  if(['thung-lung','rung-tranh-ba'].includes(gid)) return {off:1,vol(){},state:()=>({})};  /* hai game này giữ âm thanh riêng */
  const prof=P[gid]||{m:null,k:'card',s:0};
  /* mỗi game chỉ lấy 3 mẫu trong mỗi nhóm (xoay theo s) để các game nghe khác nhau */
  const pick=(name,n)=>{ const a=SET[name]; if(a.length<=n) return a; const o=[]; for(let i=0;i<n;i++) o.push(a[(prof.s+i*2)%a.length]); return o; };
  const K=prof.k;
  const MAP={
    flip: K==='wood'?pick('card',2):K==='dark'?pick('card',2):pick('card',3),
    draw: pick('card',3), paper: pick('card',2),
    stone: K==='wood'?pick('wood',4):K==='toon'?pick('toon',3):pick('clk',3),
    pop: K==='toon'?pick('toon',3):K==='wood'?pick('clk',2):pick('mclk',2).concat(pick('clk',1)),
    tick: SET.mclk,
    turn: SET.turn, chime: SET.ntf, ding: SET.ntf, chimeSoft: SET.ntf, chatPing: SET.ntf,
    reward: SET.rew, fanfare: SET.win, whistle: SET.win, error: SET.pen,
    hiss: K==='dark'?pick('drop',2):pick('swell',1), rumble: pick('drop',2), horn: K==='dark'?pick('hit',3):pick('hit',2)
  };
  const buf={}, loading={}; let ready=false;
  function load(name){ if(buf[name]||loading[name]||!SFX.ctx) return; loading[name]=1;
    fetch(base+'sfx/'+name+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((ok,no)=>SFX.ctx.decodeAudioData(b,ok,no))).then(d=>{ buf[name]=d; }).catch(()=>{ loading[name]=0; }); }
  function play(list,{vol=1,at=0,rate=1,lp=0}={}){
    if(!SFX.ok()||!list||!list.length) return false;
    const have=list.filter(n=>buf[n]); if(!have.length) return false;
    const n=have[Math.floor(Math.random()*have.length)], c=SFX.ctx, s=c.createBufferSource(), g=c.createGain();
    s.buffer=buf[n]; s.playbackRate.value=rate*(.95+Math.random()*.1); g.gain.value=vol; if(lp){ const f=c.createBiquadFilter(); f.type='lowpass'; f.frequency.value=lp; s.connect(f); f.connect(g); } else s.connect(g); g.connect(SFX.bus?SFX.bus():SFX.master); s.start(c.currentTime+at); return true; }
  /* nhạc nền */
  let mus=null, mg=null, mname=null;
  function music(){
    if(!prof.m||mus||mname||!SFX.ctx) return; mname=prof.m;
    fetch(base+'music/'+prof.m+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((ok,no)=>SFX.ctx.decodeAudioData(b,ok,no))).then(d=>{
      const c=SFX.ctx; mg=c.createGain(); mg.gain.value=0; mg.connect(SFX.master);
      mus=c.createBufferSource(); mus.buffer=d; mus.loop=true; mus.connect(mg); mus.start(); LIB.vol(); }).catch(()=>{ mname=null; }); }
  function vol(){ if(!mg||!SFX.ctx) return; const t=SFX.ctx.currentTime,
        want=(SFX._on!==false && !SFX.nhacTat && !document.hidden) ? (SFX.nhacVol==null?.3:Math.max(0,Math.min(1,SFX.nhacVol))) : 0; mg.gain.cancelScheduledValues(t); mg.gain.setTargetAtTime(want,t,.6); }
  /* gắn vào SFX cũ: có file thì phát file, chưa có thì dùng tiếng tổng hợp */
  const SOFT={flip:3000,draw:3000,paper:3000};
  const V={flip:.22,draw:.17,paper:.17,stone:.45,pop:.5,tick:.35,turn:.8,chime:.7,ding:.7,chimeSoft:.55,chatPing:.55,reward:.85,fanfare:1,whistle:.9,error:.8,hiss:.6,rumble:.85,horn:.8};
  Object.keys(MAP).forEach(k=>{ const o=SFX[k]; if(typeof o!=='function') return;
    SFX[k]=function(...a){ if(this.ok() && play(MAP[k],{vol:V[k]||.8,lp:SOFT[k]||0})) return; return o.apply(this,a); }; });
  { const o=SFX.stone; SFX.stone=function(at=0,v=1){ if(this.ok() && play(MAP.stone,{vol:.45*v,at,lp:6000})) return; return o.call(this,at,v); }; }
  { const o=SFX.clack; SFX.clack=function(n){ if(this.ok() && MAP.stone.some(x=>buf[x])){ for(let i=0;i<n;i++) play(MAP.stone,{vol:.45,at:i*.16,lp:6000}); return; } return o.call(this,n); }; }
  /* tiếng theo tình huống: SFX.cue('bad') ... trả về true nếu đã phát bằng file */
  const CUE={ bad:()=>SET.pen, boom:()=>pick('hit',3).concat(pick('drop',2)), whoosh:()=>pick('card',5), slap:()=>pick('clk',3).concat(pick('card',2)),
    good:()=>SET.rew, ding:()=>SET.ntf, magic:()=>SET.swell.concat(SET.ntf), steal:()=>pick('toon',3), out:()=>SET.lose, tick:()=>SET.mclk,
    hide:()=>pick('toon',2), defuse:()=>SET.rew.concat(SET.ntf), shuffle:()=>pick('card',4), coin:()=>SET.rew, place:()=>K==='wood'?pick('wood',3):pick('clk',3) };
  const SOFTC={whoosh:3000,slap:4200,shuffle:3000,hide:4200};
  const CV={bad:.85,boom:1,whoosh:.18,slap:.4,good:.8,ding:.65,magic:.7,steal:.8,out:.9,tick:.3,hide:.7,defuse:.85,shuffle:.2,coin:.7,place:.85};
  SFX.cue=function(n,o){ const l=CUE[n]; if(!l||!this.ok()) return false; return play(l(),Object.assign({vol:CV[n]||.8,lp:SOFTC[n]||0},o||{})); };
  SFX.win=function(){ if(!play(SET.win,{vol:1})) this.fanfare(); };
  SFX.lose=function(){ if(Date.now()-(this._lt||0)<3000) return; this._lt=Date.now(); if(!play(SET.lose,{vol:.95})) this.error(); };
  SFX.penalty=function(){ if(!play(SET.pen,{vol:.9})) this.error(); };
  SFX._on=SFX.on; Object.defineProperty(SFX,'on',{get(){ return this._on; },set(v){ this._on=v; LIB.vol(); },configurable:true});
  const oi=SFX.init;
  SFX.init=function(){ const r=oi.apply(this,arguments); if(this.ctx&&!ready){ ready=true;
    const need=new Set(['win1','win2','win3','win4','lose1','lose2','pen1','pen2','rew1','rew2','rew3','rew4','ntf1','ntf2','turn1','turn2','mclk1','mclk2','swell1']);
    Object.values(MAP).forEach(a=>a.forEach(n=>need.add(n))); Object.keys(CUE).forEach(k=>CUE[k]().forEach(n=>need.add(n))); need.forEach(load); music(); }
    return r; };
  /* ĐÁNH THỨC ÂM THANH khi quay lại tab: trình duyệt (nhất là di động) hay TREO AudioContext khi rời trang/đổi app
     (thoát ra check tin nhắn rồi vào lại → mất tiếng). visibilitychange cũ chỉ chỉnh nhạc, KHÔNG resume context. */
  function wake(){ try{ const c=SFX.ctx; if(c&&c.state==='suspended'){ c.resume().then(vol).catch(vol); return; } }catch(e){} vol(); }
  document.addEventListener('visibilitychange',wake);
  window.addEventListener('focus',wake);
  window.addEventListener('pageshow',wake);
  /* mọi lần chạm/bấm sau khi quay lại cũng resume (một số trình duyệt chỉ cho resume khi có thao tác người dùng) — KHÔNG {once} để lần nào cũng chạy */
  document.addEventListener('pointerdown',()=>{ try{ const c=SFX.ctx; if(c&&c.state==='suspended') c.resume().catch(()=>{}); }catch(e){} },true);
  return {play,vol,MAP,prof,buf,SET,state:()=>({music:!!mus,gain:mg?mg.gain.value:null})};
})();
try{ window.PBGaudio=LIB; }catch(e){}

/* TIẾNG BÁO "ĐẾN LƯỢT BẠN" — dùng chung cho mọi game.
   Nước đi của người khác phát đúng tiếng như nước đi của mình; riêng lúc sắp tới lượt mình thì có một tiếng chuông khác hẳn,
   phát trễ một nhịp sau tiếng nước đi để không lẫn vào nhau. SFX.turn() và SFX.hiss() (tiếng báo lượt cũ) đều chuyển về đây. */
(function(){ if(typeof SFX==='undefined') return; const base=SFX.turn;
  /* giọng người thật "Đến lượt bạn!" (assets/sfx/voice/turn.mp3); chưa tải xong thì dùng tiếng chuông cũ */
  var scr=document.currentScript&&document.currentScript.src;
  var vbase=scr?scr.replace(/core\/audio\.js.*$/,'assets/sfx/voice/'):'../../assets/sfx/voice/';
  var tvb=null, tvtried=false;
  function loadTV(){ if(tvb||tvtried||!SFX.ctx) return; tvtried=true;
    fetch(vbase+'turn.mp3').then(function(r){return r.ok?r.arrayBuffer():Promise.reject();})
      .then(function(b){return new Promise(function(ok,no){SFX.ctx.decodeAudioData(b,ok,no);});})
      .then(function(d){tvb=d;}).catch(function(){tvtried=false;}); }
  function playTV(){ if(!tvb||!SFX.ctx) return false; var c=SFX.ctx,s=c.createBufferSource(),g=c.createGain(); s.buffer=tvb; g.gain.value=1; s.connect(g); g.connect(SFX.master); s.start(c.currentTime); return true; }
  document.addEventListener('pointerdown',function(){ if(SFX.init)SFX.init(); setTimeout(loadTV,80); },{once:true});
  SFX.myTurn=function(delay){ const now=Date.now(); if(now-(this._mt||0)<1800) return; this._mt=now;
    /* Cài đặt của người chơi (core/caidat.js): tắt tiếng báo lượt thì im hẳn; tắt giọng đọc thì chỉ còn tiếng chuông. */
    var cd=window.PBGcd, baoLuot=cd?cd.get('luot'):1, coGiong=cd?cd.get('giong'):1;
    if(!baoLuot) return;
    if(cd&&cd.rung) cd.rung();
    if(coGiong) loadTV();
    setTimeout(()=>{ if(!SFX.ok()) return; if(coGiong&&playTV()) return; try{ base.call(SFX); }catch(e){}
      SFX.tone(1568,.14,{type:'sine',vol:.16}); SFX.tone(2093,.14,{type:'sine',vol:.16,at:.12}); SFX.tone(2637,.5,{type:'sine',vol:.18,at:.24}); SFX.tone(5274,.35,{type:'sine',vol:.04,at:.24}); }, delay==null?650:delay); };
  SFX.turn=function(){ this.myTurn(); }; SFX.hiss=function(){ this.myTurn(); };
  /* tiếng "+điểm" dùng chung cho mọi game (assets/sfx/score-up.mp3) */
  var sub=scr?scr.replace(/core\/audio\.js.*$/,'assets/sfx/'):'../../assets/sfx/';
  var scb=null, sctried=false;
  function loadSC(){ if(scb||sctried||!SFX.ctx) return; sctried=true;
    fetch(sub+'score-up.mp3').then(function(r){return r.ok?r.arrayBuffer():Promise.reject();})
      .then(function(b){return new Promise(function(ok,no){SFX.ctx.decodeAudioData(b,ok,no);});})
      .then(function(d){scb=d;}).catch(function(){sctried=false;}); }
  document.addEventListener('pointerdown',function(){ if(SFX.init)SFX.init(); setTimeout(loadSC,80); },{once:true});
  SFX.score=function(o){ o=o||{}; if(!SFX.ok||!SFX.ok()) return false; loadSC(); if(!scb||!SFX.ctx) return false;
    var c=SFX.ctx,s=c.createBufferSource(),g=c.createGain(); s.buffer=scb; s.playbackRate.value=.98+Math.random()*.04; g.gain.value=o.vol!=null?o.vol:.8; s.connect(g); g.connect(SFX.bus?SFX.bus():SFX.master); s.start(c.currentTime); return true; };
})();

/* ===================== TIẾNG ĐẶC TRƯNG TỪNG GAME (file thật ElevenLabs) =====================
   Gắn tiếng riêng cho từng game vào đúng điểm phát tiếng có sẵn (không sửa luật game).
   - M: thay hàm SFX.<tên> cho game đó (đi quân, đặt toa, lắc bát...).
   - C: thay SFX.cue('<tên>') cho game đó (bom nổ, gỡ bom, đổ vàng...).
   - SFX.sig('ten-file'): phát một tiếng đặc trưng theo tên file (dùng cho chỗ cần gọi thẳng, vd đổ xúc xắc cá ngựa).
   File nào chưa tải xong thì tự dùng lại tiếng cũ. Hai game thung-lung và rung-tranh-ba giữ nguyên tiếng riêng. */
(function(){
  if(typeof SFX==='undefined') return;
  var gid=(location.pathname.match(/\/games\/([^\/]+)/)||[])[1]||'';
  if(!gid) return;
  /* thay hàm SFX.<tên> */
  var M={
    'duong-ray-chau-au':{whistle:['train-whistle'],clack:['train-place'],draw:['deal-card']},
    'duong-ray-bac-my':{whistle:['train-whistle'],clack:['train-place'],draw:['deal-card']},
    'co-vay':{stone:['go-stone']},
    'chess':{stone:['piece-move']},'chess-3d':{stone:['piece-move']},
    'co-tuong':{stone:['piece-move']},'co-ganh':{stone:['piece-move']},
    'bau-cua':{clack:['bowl-shake']},'xoc-dia':{clack:['bowl-shake']},
    'lo-to':{ding:['bell-ding']},
    'o-an-quan':{clack:['pebble-sow']},
    'duong-mon':{stone:['footstep-trail'],chime:['bird-chirp']},
    'poker':{clack:['chip-stack'],reward:['win-chips']},
    'xi-dach':{reward:['win-chips']},
    'ba-cay':{reward:['win-chips']},
    'the-gang':{clack:['chip-stack'],reward:['win-chips']},
    /* bài tây: tiếng đập lá thật; mỗi nhóm game một kiểu chia bài cho khỏi giống nhau */
    'tien-len':{flip:['card-slap'],draw:['card-riffle']},
    'tlmb':{flip:['card-slap'],draw:['card-riffle']},
    'sam-loc':{flip:['card-slap'],draw:['card-riffle']},
    'bai-tan':{flip:['card-slap'],draw:['deal-card']},
    'phom':{flip:['card-slap'],draw:['deal-card'],reward:['chip-stack']},
    'mau-binh':{flip:['card-slap'],draw:['deal-card'],reward:['chip-stack']},
    'cat-te':{flip:['card-slap'],draw:['deal-card'],reward:['win-chips']},
    'lieng':{flip:['card-slap'],clack:['chip-stack'],reward:['win-chips']},
    'xi-to':{flip:['card-slap'],clack:['chip-stack'],reward:['win-chips']},
    /* các game bài bộ riêng */
    'bon-mau':{flip:['card-slap'],draw:['deal-card'],chime:['bell-ding'],error:['bust-buzz']},
    'lat-7':{flip:['card-slap'],draw:['deal-card'],error:['bust-buzz'],fanfare:['circus-fanfare']},
    'ganh-xiec':{pop:['card-slap'],score:['circus-fanfare']},
    'da-quy':{stone:['gem'],clack:['gem'],reward:['coin-drop']}
  };
  /* thay SFX.cue('<tên>') */
  var C={
    'meo-no':{boom:['bomb'],defuse:['defuse'],out:['bomb'],shuffle:['shuffle-bridge']},
    'side-effects':{bad:['heartbeat'],boom:['reveal-sting'],magic:['pill-shake']},
    'thuyen-truong':{coin:['coin-drop']},
    'tiec-sushi':{place:['plate-tap']},
    'bien-muoi':{place:['paper-fold'],ding:['water-drop']},
    'ma-soi':{boom:['dagger']},
    'co-ty-phu':{shuffle:['dice-roll'],coin:['coin-drop']}
  };
  /* tiếng nạp sẵn để gọi thẳng bằng SFX.sig (lúc đổ xúc xắc cá ngựa...) */
  var PRE={'chan-meo':['piece-move','cat-meow','score-up','go-stone'],'va-chan':['piece-move','coin-drop','score-up'],'van-dong-vien':['dice-roll','piece-move','swell1','toon1','toon2','toon4','toon5','drop1','coin-drop','circus-fanfare','rew1','meo-chom'],'gach-bong':['go-stone','plate-tap','gavel','piece-move','score-up','trade-fail','pebble-sow'],'den-long':['dl-domdom','dl-cu','cat-meow','gavel','go-stone','toon3','card-riffle','bird-chirp','swell1','water-drop','reveal-sting','trade-fail','deal-card'],'bon-mau':['bm-uno','bm-cam','bm-dao','bm-cong2','bm-cong4','bm-mau','bm-bat','bm-thach','bai-thang'],'ca-ngua':['dice-cup','ngua-buoc','ngua-hi','ngua-da','ngua-chuong','ngua-thang'],'bang':['gunshot'],'meo-no':['cat-meow','nope','shuffle-bridge','meo-cao','meo-chom','meo-xin','meo-chuon','meo-cau','meo-thua','meo-ngoi','bai-thang'],'dao-khai-hoang':['dice-roll','trade','trade-fail','dao-robber','dao-laugh','dao-build','dao-road','dao-army','dao-devcard','dao-kiem','dao-chuc','dao-buon','dao-cuop'],'dem-ninja':['night-fall','gavel','dagger'],'nha-doc-tai':['night-fall','gavel','dagger'],'avalon':['night-fall','gavel','dagger']};
  var mo=M[gid]||{}, co=C[gid]||{}, pre=PRE[gid]||[];
  var files={}; var add=function(a){a.forEach(function(f){files[f]=1;});};
  Object.keys(mo).forEach(function(k){add(mo[k]);});
  Object.keys(co).forEach(function(k){add(co[k]);});
  add(pre);
  var names=Object.keys(files);
  var scr=document.currentScript&&document.currentScript.src;
  var base=scr?scr.replace(/core\/audio\.js.*$/,'assets/sfx/'):'../../assets/sfx/';
  var buf={}, tried={};
  function load(n){ if(buf[n]||tried[n]||!SFX.ctx) return; tried[n]=1;
    fetch(base+n+'.mp3').then(function(r){return r.ok?r.arrayBuffer():Promise.reject();})
      .then(function(b){return new Promise(function(ok,no){SFX.ctx.decodeAudioData(b,ok,no);});})
      .then(function(d){buf[n]=d;}).catch(function(){tried[n]=0;}); }
  function loadAll(){ names.forEach(load); }
  var V={whistle:.95,clack:.6,draw:.3,stone:.6,ding:.7,chime:.7,boom:1,defuse:.85,out:.9,coin:.75,place:.72,bad:.8,magic:.72,flip:.5,pop:.45,reward:.8,error:.7,score:.7};
  function play(list,gain){ if(!SFX.ok||!SFX.ok()||!list) return false;
    var have=list.filter(function(n){return buf[n];}); if(!have.length) return false;
    var n=have[Math.floor(Math.random()*have.length)], c=SFX.ctx, s=c.createBufferSource(), g=c.createGain();
    s.buffer=buf[n]; s.playbackRate.value=.97+Math.random()*.06; g.gain.value=gain||.8;
    s.connect(g); g.connect(SFX.bus?SFX.bus():SFX.master); s.start(c.currentTime); return true; }
  /* gọi thẳng một tiếng đặc trưng theo tên file */
  SFX.sig=function(n,o){ o=o||{}; load(n); if(play([n],o.vol!=null?o.vol:.8)) return true; return false; };
  /* bọc các hàm SFX cho game này */
  Object.keys(mo).forEach(function(k){ var orig=SFX[k]; if(typeof orig!=='function') return;
    SFX[k]=function(){ if(play(mo[k],V[k])) return; return orig.apply(this,arguments); }; });
  /* bọc SFX.cue cho game này */
  if(Object.keys(co).length){ var oc=SFX.cue;
    SFX.cue=function(n,o){ if(co[n]&&play(co[n],V[n]!=null?V[n]:.8)) return true; return oc?oc.call(this,n,o):false; }; }
  /* nạp file khi khởi tạo âm thanh */
  var oi=SFX.init; SFX.init=function(){ var r=oi.apply(this,arguments); loadAll(); return r; };
  document.addEventListener('pointerdown',function(){ if(SFX.init)SFX.init(); setTimeout(loadAll,60); },{once:true});
})();
