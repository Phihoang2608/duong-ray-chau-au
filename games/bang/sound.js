/* ===================== BẮN! — ÂM THANH & NHẠC MIỀN TÂY (tổng hợp bằng Web Audio) ===================== */
const BGS=(()=>{
  let C=null, OUT=null, REV=null, ECHO=null, MUS=null, musOn=true, musTimer=null, musNext=0, musStep=0;
  const ok=()=>typeof SFX!=='undefined'&&SFX.on!==false&&SFX.ctx&&SFX.ctx.state==='running';
  try{ const v=localStorage.getItem('bang-music'); if(v==='0') musOn=false; }catch(e){}
  function setup(){ if(typeof SFX==='undefined') return false; SFX.init(); if(!SFX.ctx) return false; if(C===SFX.ctx) return true; C=SFX.ctx;
    OUT=C.createGain(); OUT.gain.value=1; OUT.connect(SFX.master);
    // vang (phòng lớn / hẻm núi)
    REV=C.createConvolver(); const L=Math.floor(C.sampleRate*2.2), ir=C.createBuffer(2,L,C.sampleRate);
    for(let ch=0;ch<2;ch++){ const d=ir.getChannelData(ch); for(let i=0;i<L;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/L,3.2); }
    REV.buffer=ir; const rg=C.createGain(); rg.gain.value=.32; REV.connect(rg); rg.connect(OUT);
    // tiếng vọng hẻm núi
    ECHO=C.createDelay(1.5); ECHO.delayTime.value=.32; const fb=C.createGain(); fb.gain.value=.34; const ef=C.createBiquadFilter(); ef.type='lowpass'; ef.frequency.value=1600;
    ECHO.connect(ef); ef.connect(fb); fb.connect(ECHO); const eg=C.createGain(); eg.gain.value=.5; ef.connect(eg); eg.connect(OUT);
    noiseBuf();
    MUS=C.createGain(); MUS.gain.value=0; MUS.connect(SFX.master); const mr=C.createGain(); mr.gain.value=.25; MUS.connect(mr); mr.connect(REV);
    return true; }
  const T=(at)=>C.currentTime+(at||0);
/* tiếng ồn trắng: tạo sẵn MỘT đoạn 2 giây rồi cắt ra dùng. Trước đây mỗi phát súng lại tạo hàng trăm nghìn số ngẫu nhiên ngay lúc đạn bay */
  let NOISE=null; function noiseBuf(){ if(NOISE&&NOISE.sampleRate===C.sampleRate) return NOISE; const n=Math.floor(C.sampleRate*2), b=C.createBuffer(1,n,C.sampleRate), d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=Math.random()*2-1; return NOISE=b; }
  function env(g,t,a,peak,dec,hold){ g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(peak,t+a); if(hold) g.gain.setValueAtTime(peak,t+a+hold); g.gain.exponentialRampToValueAtTime(0.0001,t+a+(hold||0)+dec); }
  function route(node,{rev=.0,echo=.0,dry=1}={}){ const d=C.createGain(); d.gain.value=dry; node.connect(d); d.connect(OUT);
    if(rev){ const r=C.createGain(); r.gain.value=rev; node.connect(r); r.connect(REV); } if(echo){ const e=C.createGain(); e.gain.value=echo; node.connect(e); e.connect(ECHO); } }
  function nz(dur,{at=0,type='lowpass',f=1000,f2=null,q=.7,vol=.5,a=.002,rev=0,echo=0}={}){ const t=T(at), s=C.createBufferSource(); s.buffer=noiseBuf(); const fl=C.createBiquadFilter(); fl.type=type; fl.frequency.setValueAtTime(f,t); if(f2) fl.frequency.exponentialRampToValueAtTime(f2,t+dur); fl.Q.value=q;
    const g=C.createGain(); env(g,t,a,vol,dur); s.connect(fl); fl.connect(g); route(g,{rev,echo}); s.start(t,Math.random()*Math.max(0,1.9-dur)); s.stop(t+dur+.05); }
  function osc(f,dur,{at=0,type='sine',f2=null,vol=.3,a=.004,rev=0,echo=0,vib=0,vr=6}={}){ const t=T(at), o=C.createOscillator(); o.type=type; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+dur);
    if(vib){ const l=C.createOscillator(), lg=C.createGain(); l.frequency.value=vr; lg.gain.value=vib; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t+dur+.05); }
    const g=C.createGain(); env(g,t,a,vol,dur); o.connect(g); route(g,{rev,echo}); o.start(t); o.stop(t+dur+.05); return o; }

  /* ---------- tiếng súng ---------- */
  function gun(at=0,big=1){ if(!setup()||!ok()) return;
    nz(.05,{at,type:'highpass',f:2500,vol:.9*big,a:.001});                       // tiếng nổ chát
    nz(.35,{at,type:'lowpass',f:2200,f2:300,vol:.8*big,a:.001,rev:.6,echo:.55});  // thân
    osc(140,.32,{at,f2:38,vol:.75*big,a:.001,type:'sine'});                       // dội trầm
    nz(1.1,{at:at+.04,type:'bandpass',f:500,f2:180,q:.5,vol:.18*big,rev:.8,echo:.4}); }
  function ricochet(at=0){ if(!setup()||!ok()) return; osc(2600+Math.random()*900,.55,{at,f2:700,vol:.09,type:'sine',vib:40,vr:30,rev:.4}); }
  function cock(at=0){ if(!setup()||!ok()) return; nz(.03,{at,type:'highpass',f:3500,vol:.35}); nz(.04,{at:at+.09,type:'bandpass',f:2200,q:3,vol:.4}); }
  function gatling(){ for(let i=0;i<9;i++) gun(i*.09,.55); ricochet(.5); ricochet(.75); }
  /* ---------- ngựa ---------- */
  function clop(at,v){ nz(.06,{at,type:'bandpass',f:900+Math.random()*300,q:2.5,vol:.5*v}); osc(180,.06,{at,f2:90,vol:.25*v}); }
  function gallop(at=0,n=3){ if(!setup()||!ok()) return; for(let k=0;k<n;k++){ const b=at+k*.42; clop(b,1); clop(b+.09,.8); clop(b+.17,.9); } }
  function whinny(at=0){ if(!setup()||!ok()) return; const t=T(at), o=C.createOscillator(); o.type='sawtooth';
    const pts=[[0,520],[.1,900],[.35,1000],[.7,820],[1.0,620],[1.25,480]]; o.frequency.setValueAtTime(520,t); pts.forEach(([d,f])=>o.frequency.linearRampToValueAtTime(f,t+d));
    const l=C.createOscillator(), lg=C.createGain(); l.frequency.value=17; lg.gain.value=55; l.connect(lg); lg.connect(o.frequency);
    const f1=C.createBiquadFilter(); f1.type='bandpass'; f1.frequency.value=1300; f1.Q.value=4; const f2=C.createBiquadFilter(); f2.type='bandpass'; f2.frequency.value=2600; f2.Q.value=5;
    const g=C.createGain(); env(g,t,.05,.35,1.2,.1); o.connect(f1); o.connect(f2); f1.connect(g); f2.connect(g); route(g,{rev:.35});
    o.start(t); l.start(t); o.stop(t+1.4); l.stop(t+1.4); nz(.5,{at:at+1.2,type:'bandpass',f:700,q:.8,vol:.18}); }
  function horse(){ whinny(0); gallop(.9,3); }
  /* ---------- giọng hô (tổng hợp nguyên âm) ---------- */
  const VOW={i:[300,2300,3000],e:[480,1900,2600],a:[800,1250,2600],o:[500,850,2500],u:[330,900,2300]};
  function voice(segs,{at=0,pitch=180,vol=.32,rev=.3}={}){ if(!setup()||!ok()) return; let t=T(at); const o=C.createOscillator(); o.type='sawtooth'; o.frequency.setValueAtTime(pitch,t);
    const l=C.createOscillator(), lg=C.createGain(); l.frequency.value=5.5; lg.gain.value=pitch*.03; l.connect(lg); lg.connect(o.frequency);
    const fs=[0,1,2].map(i=>{ const f=C.createBiquadFilter(); f.type='bandpass'; f.Q.value=[6,9,10][i]; return f; }), g=C.createGain(), mix=[1,.6,.35].map(v=>{ const m=C.createGain(); m.gain.value=v; return m; });
    fs.forEach((f,i)=>{ o.connect(f); f.connect(mix[i]); mix[i].connect(g); }); g.gain.setValueAtTime(0.0001,t);
    let tt=t; segs.forEach(([v,dur,p2,amp])=>{ const F=VOW[v]; fs.forEach((f,i)=>f.frequency.setTargetAtTime(F[i],tt,.03)); if(p2) o.frequency.linearRampToValueAtTime(p2,tt+dur); g.gain.linearRampToValueAtTime((amp==null?1:amp)*vol,tt+.04); tt+=dur; });
    g.gain.exponentialRampToValueAtTime(0.0001,tt+.12); route(g,{rev}); o.start(t); l.start(t); o.stop(tt+.2); l.stop(tt+.2); }
  function yeehaw(at=0){ voice([['i',.32,420,1],['i',.06,300,.2],['a',.45,260,1],['o',.12,200,.7]],{at,pitch:260,vol:.3}); }
  function outlaw(at=0){ voice([['a',.18,230,1],['a',.2,300,1],['o',.25,180,.8]],{at,pitch:170,vol:.28}); voice([['e',.15,330,1],['a',.3,260,1]],{at:at+.18,pitch:240,vol:.18}); }
  function ouch(at=0,low){ voice([['a',.08,(low?160:240),1],['u',.22,(low?110:150),.9]],{at,pitch:low?190:300,vol:.24,rev:.15}); }
  /* ---------- hồi máu, bia, quán rượu ---------- */
  function heal(at=0){ if(!setup()||!ok()) return; [1047,1319,1568,2093].forEach((f,i)=>osc(f,.6,{at:at+i*.07,vol:.13,type:'triangle',rev:.5})); osc(4186,.3,{at:at+.3,vol:.04,rev:.6}); }
  function gulp(at=0){ if(!setup()||!ok()) return; for(let i=0;i<3;i++) osc(220,.11,{at:at+i*.16,f2:120,vol:.22,type:'sine'}); nz(.35,{at,type:'bandpass',f:1800,q:1.5,vol:.12}); heal(at+.5); }
  function piano(at=0){ if(!setup()||!ok()) return; [523,659,784,1047,784,659].forEach((f,i)=>{ osc(f,.5,{at:at+i*.11,vol:.12,type:'triangle',rev:.4}); osc(f*2.01,.25,{at:at+i*.11,vol:.03,rev:.3}); }); }
  /* ---------- bài ---------- */
  function swish(at=0){ if(!setup()||!ok()) return; nz(.16,{at,type:'bandpass',f:900,f2:4000,q:.9,vol:.28}); }
  function slap(at=0){ if(!setup()||!ok()) return; nz(.05,{at,type:'bandpass',f:2400,q:1.2,vol:.45}); osc(200,.05,{at,f2:120,vol:.12}); }
  function deal(at=0,n=1){ for(let i=0;i<n;i++){ swish(at+i*.12); slap(at+i*.12+.14); } }
  /* ---------- khác ---------- */
  function spurs(at=0){ if(!setup()||!ok()) return; [3520,4400,5280].forEach((f,i)=>{ osc(f,.35,{at:at+i*.04,vol:.05,rev:.3}); osc(f*1.37,.3,{at:at+i*.04+.01,vol:.03}); }); }
  function whoosh(at=0){ if(!setup()||!ok()) return; nz(.35,{at,type:'bandpass',f:400,f2:2600,q:1.2,vol:.28}); }
  function clang(at=0){ if(!setup()||!ok()) return; [420,1130,1870,2650].forEach((f,i)=>osc(f,1.1,{at,vol:.1/(i+1)+.04,type:'square',rev:.6})); nz(.08,{at,type:'highpass',f:2000,vol:.3}); }
  function boom(at=0){ if(!setup()||!ok()) return; nz(1.8,{at,type:'lowpass',f:900,f2:60,vol:1,a:.003,rev:.7,echo:.5}); osc(70,1.2,{at,f2:25,vol:.9}); nz(.2,{at,type:'highpass',f:1500,vol:.5}); for(let i=0;i<6;i++) nz(.08,{at:at+.4+Math.random()*1.2,type:'bandpass',f:2000+Math.random()*2000,q:2,vol:.1}); }
  function fuse(at=0){ if(!setup()||!ok()) return; nz(.7,{at,type:'highpass',f:3000,vol:.12}); }
  function arrows(){ if(!setup()||!ok()) return; for(let i=0;i<7;i++){ osc(1800+Math.random()*400,.22,{at:i*.08,f2:500,vol:.07,type:'sine'}); nz(.05,{at:i*.08+.22,type:'bandpass',f:1400,q:2,vol:.25}); } voice([['o',.12,400,1],['u',.12,450,1],['o',.12,400,1],['u',.12,450,1],['o',.2,380,1]],{at:.1,pitch:330,vol:.12}); }
  function bell(at=0){ if(!setup()||!ok()) return; [220,440*1.19,660*1.27,880*1.5].forEach((f,i)=>osc(f,2.6,{at,vol:.14/(i+1),type:'sine',rev:.8})); }
  function fanfare(){ if(!setup()||!ok()) return; [[392,0],[523,.18],[659,.36],[784,.54],[659,.8],[784,.98]].forEach(([f,t])=>{ osc(f,.5,{at:t,type:'square',vol:.07,rev:.4,vib:5}); osc(f/2,.5,{at:t,type:'triangle',vol:.08}); }); osc(1047,1.2,{at:1.2,type:'square',vol:.07,vib:8,rev:.6}); gun(1.25,.6); gun(1.55,.6); }
  function lose(){ if(!setup()||!ok()) return; [[392,0],[370,.4],[349,.8],[330,1.2]].forEach(([f,t])=>osc(f,.6,{at:t,type:'triangle',vol:.12,vib:6,rev:.5})); }
  function sheriff(){ spurs(0); voice([['e',.2,200,1],['a',.4,150,1]],{at:.15,pitch:150,vol:.2}); }

  /* ---------- NHẠC NỀN MIỀN TÂY: guitar gảy (Karplus–Strong) + huýt sáo + trống ---------- */
  const PL={};
  function pluckBuf(f){ const k=Math.round(f); if(PL[k]) return PL[k]; const sr=C.sampleRate, n=Math.floor(sr*1.6), b=C.createBuffer(1,n,sr), d=b.getChannelData(0), N=Math.max(2,Math.round(sr/f)); const line=new Float32Array(N); for(let i=0;i<N;i++) line[i]=Math.random()*2-1;
    let p=0; for(let i=0;i<n;i++){ const nx=(p+1)%N; const v=line[p]; d[i]=v; line[p]=.497*(v+line[nx]); p=nx; } return PL[k]=b; }
  function pluck(f,t,vol){ const s=C.createBufferSource(); s.buffer=pluckBuf(f); const g=C.createGain(); g.gain.value=vol; const lp=C.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=3200; s.connect(lp); lp.connect(g); g.connect(MUS); s.start(t); s.stop(t+1.6); }
  function mnote(f,t,dur,vol,type,vib){ const o=C.createOscillator(); o.type=type||'sine'; o.frequency.setValueAtTime(f,t); if(vib){ const l=C.createOscillator(), lg=C.createGain(); l.frequency.value=5.2; lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(f*.012,t+dur*.6); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t+dur+.1); }
    const g=C.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+.05); g.gain.setValueAtTime(vol,t+dur*.7); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); o.connect(g); g.connect(MUS); o.start(t); o.stop(t+dur+.05); }
  function mperc(t,kind){ const s=C.createBufferSource(); s.buffer=noiseBuf(); const f=C.createBiquadFilter(); f.type=kind==='k'?'lowpass':'highpass'; f.frequency.value=kind==='k'?180:6000; const g=C.createGain(); g.gain.setValueAtTime(kind==='k'?.5:.06,t); g.gain.exponentialRampToValueAtTime(0.0001,t+(kind==='k'?.12:.05)); s.connect(f); f.connect(g); g.connect(MUS); s.start(t,Math.random()*1.7); s.stop(t+.15);
    if(kind==='k'){ const o=C.createOscillator(); o.frequency.setValueAtTime(110,t); o.frequency.exponentialRampToValueAtTime(45,t+.14); const og=C.createGain(); og.gain.setValueAtTime(.35,t); og.gain.exponentialRampToValueAtTime(0.0001,t+.16); o.connect(og); og.connect(MUS); o.start(t); o.stop(t+.2); } }
  // Am | Am | G | G | F | F | E | E  — nhịp 6/8 "phi ngựa"
  const HZ=n=>440*Math.pow(2,(n-69)/12);
  const PROG=[[45,57,60,64],[45,57,60,64],[43,55,59,62],[43,55,59,62],[41,53,57,60],[41,53,57,60],[40,52,56,59],[40,52,56,59]];
  const MEL=[ [76,3],[0,0],[74,1],[72,1],[71,1], [69,6], [67,3],[69,1],[71,1],[72,1], [71,6],
              [72,3],[71,1],[69,1],[67,1], [65,6], [64,2],[68,2],[71,2], [76,6] ]; // [midi, số nhịp 8]
  let melIdx=0, melLeft=0;
  const STEP=.19;
  function musTick(){ if(!C||!MUS) return; while(musNext<C.currentTime+.6){ const t=musNext, bar=Math.floor(musStep/6)%8, s=musStep%6, ch=PROG[bar];
      if(s===0){ pluck(HZ(ch[0]),t,.55); mperc(t,'k'); } if(s===3){ pluck(HZ(ch[0]+7),t,.45); mperc(t,'k'); }
      if(s===1||s===4) pluck(HZ(ch[1]),t,.25); if(s===2||s===5){ pluck(HZ(ch[2]),t,.22); pluck(HZ(ch[3]),t+.012,.2); mperc(t,'h'); }
      const phrase=Math.floor(musStep/48)%2;
      if(phrase===1){ if(melLeft<=0){ const m=MEL[melIdx%MEL.length]; melIdx++; melLeft=m[1]; if(m[0]) mnote(HZ(m[0]+12)*1,t,m[1]*STEP*.95,.05,'sine',true); } melLeft--; }
      else { melIdx=0; melLeft=0; }
      musStep++; musNext+=STEP; } }
  function music(want){ if(want==null) want=musOn; if(!setup()) return; const on=want&&musOn&&ok();
    if(on&&!musTimer){ musNext=C.currentTime+.1; musTimer=setInterval(musTick,150); MUS.gain.cancelScheduledValues(C.currentTime); MUS.gain.setTargetAtTime(.16,C.currentTime,.8); }
    if(!on&&musTimer){ clearInterval(musTimer); musTimer=null; MUS.gain.setTargetAtTime(0,C.currentTime,.3); } }
  function toggleMusic(){ musOn=!musOn; try{ localStorage.setItem('bang-music',musOn?'1':'0'); }catch(e){} music(); return musOn; }
  // mở khoá âm thanh ở lần chạm đầu tiên
  const unlock=()=>{ try{ setup(); if(SFX.ctx&&SFX.ctx.state==='suspended') SFX.ctx.resume(); setTimeout(()=>music(),200); }catch(e){} };
  ['pointerdown','keydown','touchstart'].forEach(ev=>addEventListener(ev,unlock,{passive:true}));
  setInterval(()=>{ if(C&&musTimer&&!ok()) music(false); else if(C&&!musTimer&&musOn&&ok()&&document.body.classList.contains('ingame')) music(); },1000);
  return {gun,ricochet,cock,gatling,horse,whinny,gallop,yeehaw,outlaw,ouch,heal,gulp,piano,swish,slap,deal,spurs,whoosh,clang,boom,fuse,arrows,bell,fanfare,lose,sheriff,music,toggleMusic,get musicOn(){ return musOn; }};
})();
