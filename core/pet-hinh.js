/* Bộ vẽ Pet tiến hóa (sói sấm sét, rồng lửa, sao la). CHỈ VẼ: không lưu, không tính EXP, không có nút.
   Mọi dữ liệu nằm ở core/pet.js. Một khung vẽ duy nhất, chuyển qua lại giữa các chỗ đứng.
   Dừng hẳn khi ẩn trang, khi không có chỗ đứng, hoặc ở chế độ nhẹ. */
(function(){
if(window.PETHINH) return;
const GOC=((document.currentScript&&document.currentScript.src)||'core/').replace(/[^/]*$/,'').replace(/core\/$/,''), ANH=GOC+'assets/thu-cung/';
const css=document.createElement('style'); css.textContent=`.tc-san{position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:inherit}.tc-san canvas{position:absolute;inset:0;width:100%;height:100%}.tc-san.lat canvas{transform:scaleX(-1)}
.tc-toi,.tc-loe{position:absolute;inset:0;opacity:0}.tc-toi{background:#1b1140}.tc-loe{background:#fff}`; document.head.appendChild(css);
const san=document.createElement('div'); san.className='tc-san'; san.setAttribute('aria-hidden','true');
san.innerHTML='<div class="tc-toi" data-i="toi"></div><canvas data-i="bong"></canvas><canvas data-i="gl"></canvas><canvas data-i="fx"></canvas><div class="tc-loe" data-i="loe"></div>';
const E={}; san.querySelectorAll('[data-i]').forEach(q=>E[q.dataset.i]=q);
const GIAM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const PET=[
{ten:'Sói sấm sét',mau:[.97,.94,1],hat:['#fff','#c9b2ff','#ffe08a','#8f6bff'],tich:'Sói đang tích điện...',gd:[
 {k:'s1',canh:[146,508,205],ten:'Tích Tắc',mota:'Sói con bông xù, hay giật mình vì tia điện ở chóp đuôi của chính nó.',khung:[-20,284,320,356],chan:630,giua:152,cao:270,tran:340,co:.56,rong:270,
  co_:[178,490],dau:[198,410],rd:120,duoi:[92,505],hd:[-.72,-.7],dd:75,bom:[190,500,60],vai:[480,575],khan:[508,575]},
 {k:'s2',canh:[545,385,300],ten:'Lôi Nha',mota:'Bờm mây bắt đầu nổi giông, mỗi bước chân đều kéo theo tia sét.',khung:[255,120,440,530],chan:636,giua:470,cao:455,tran:505,co:.74,rong:400,
  co_:[575,360],dau:[592,255],rd:120,duoi:[408,385],hd:[-.95,-.3],dd:115,bom:[500,290,85],vai:[355,500],khan:[360,440]},
 {k:'s3',canh:[1000,335,370],ten:'Thiên Lôi Lang',mota:'Chúa tể mây giông. Bờm sấm cuộn quanh mình, vai mang giáp đồng cổ.',khung:[640,-50,650,710],chan:640,giua:965,cao:615,tran:680,co:.90,rong:590,
  co_:[1130,265],dau:[1150,130],rd:150,duoi:[870,350],hd:[-1,.15],dd:170,bom:[880,190,170],vai:[305,490],khan:[245,350]}]},
{ten:'Rồng lửa',mau:[1,.93,.68],hat:['#fff3b0','#ffb52e','#ff6a1f','#d8301c'],tich:'Rồng đang bùng cháy...',gd:[
 {k:'r1',canh:[166,578,178],ten:'Tí Than',mota:'Rồng con mũm mĩm, đốm than hồng trong ngực lúc nào cũng ấm.',khung:[8,370,290,290],chan:640,giua:150,cao:215,tran:268,co:.56,rong:245,
  co_:[190,556],dau:[205,500],rd:150,duoi:[95,585],hd:[-.55,-.83],dd:85,bom:[135,495,40],vai:[560,622],khan:[572,612]},
 {k:'r2',canh:[556,485,285],ten:'Hỏa Lân',mota:'Thân dài uốn lượn, bờm lửa cháy rực mỗi khi hăng hái.',khung:[262,184,460,476],chan:638,giua:490,cao:430,tran:440,co:.72,rong:440,
  co_:[560,400],dau:[595,320],rd:250,duoi:[400,480],hd:[-.5,-.86],dd:120,bom:[490,320,55],vai:[478,562],khan:[405,458]},
 {k:'r3',canh:[1005,432,410],ten:'Xích Long Vương',mota:'Vua rồng đỏ, gạc vàng râu dài, lửa phủ dọc sống lưng.',khung:[674,-6,606,676],chan:645,giua:975,cao:610,tran:640,co:.90,rong:600,
  co_:[990,290],dau:[1080,160],rd:470,duoi:[860,370],hd:[-.6,-.8],dd:150,bom:[910,230,70],vai:[385,522],khan:[275,350]}]},
{ten:'Sao la',mau:[.9,1,.84],hat:['#f4ffb8','#9fd65c','#4f9a3c','#7ff0b8'],tich:'Sao la đang gọi rừng...',gd:[
 {k:'l1',canh:[176,572,165],ten:'Mầm',mota:'Sao la con, sừng gỗ vừa nhú hai chiếc lá non.',khung:[70,358,240,318],chan:657,giua:185,cao:255,tran:288,co:.55,rong:215,
  co_:[210,535],dau:[225,470],rd:150,duoi:[120,545],hd:[-.85,-.5],dd:45,bom:[115,520,24],vai:[535,592],khan:[545,584]},
 {k:'l2',canh:[556,388,280],ten:'Lâm Giác',mota:'Sừng quấn dây leo, cổ choàng dương xỉ, chạy êm như gió rừng.',khung:[332,100,366,578],chan:655,giua:505,cao:530,tran:545,co:.80,rong:345,
  co_:[590,370],dau:[605,280],rd:290,duoi:[415,380],hd:[-.9,.3],dd:55,bom:[545,385,40],vai:[385,462],khan:[355,402]},
 {k:'l3',canh:[1030,335,310],ten:'Sơn Lâm Chúa',mota:'Chúa tể rừng già, sừng nở hoa, đom đóm bay theo từng bước.',khung:[672,-6,556,690],chan:662,giua:950,cao:640,tran:655,co:.92,rong:530,
  co_:[1090,280],dau:[1096,180],rd:900,duoi:[850,340],hd:[-.6,.8],dd:180,bom:[1010,300,75],vai:[345,450],khan:[270,332]}]}];
const KHOA=['soi','rong','saola'];
let ST={pet:0},S={gd:0,mac:{}},GD=PET[0].gd,lenh=0,dangNap=false,hong=0;
// ---------- WebGL: luoi bien dang ----------
const cv=E.gl, gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true});
const VS=`#version 300 es
in vec2 a; out vec2 uv; uniform vec4 K; uniform vec2 M; uniform vec3 V; uniform float t,chan,cao,giua,rd,dd,lop,vay,nhin,thoP,duoiP;
uniform vec2 nk,dau,dr,hd,sq,vai; uniform vec3 bom;
vec2 xoay(vec2 p,vec2 c,float g){float s=sin(g),q=cos(g);p-=c;return c+vec2(p.x*q-p.y*s,p.x*s+p.y*q);}
void main(){ uv=a; vec2 p=K.xy+a*K.zw, o=p; float h=clamp((chan-o.y)/cao,0.,1.2), u=cao/270.;
 // duoi
 vec2 r=o-dr; float al=dot(r,hd), pe=abs(r.x*hd.y-r.y*hd.x); float wt=smoothstep(0.,dd,al)*smoothstep(dd*1.25,dd*.45,pe);
 p=mix(p,xoay(p,dr,duoiP+.05*sin(t*2.6-al*.025)),wt);
 // bom may cuon
 float wm=exp(-dot(o-bom.xy,o-bom.xy)/(bom.z*bom.z)); p+=wm*u*vec2(1.5*sin(t*1.3+o.y*.045),1.7*sin(t*1.7+o.x*.04));
 // tho
 p.y-=thoP*cao*.013*smoothstep(.12,.8,h); p.x+=(o.x-giua)*.010*thoP*smoothstep(.1,.45,h);
 // dau
 vec2 ax=dau-nk; float L=length(ax); ax/=L; float q=dot(o-nk,ax), e=abs((o-nk).x*ax.y-(o-nk).y*ax.x);
 float wh=smoothstep(-L*.25,L*.95,q)*smoothstep(rd*1.35,rd*.55,e); p=mix(p,xoay(p,nk,nhin),wh);
 // vai bay
 float wv=smoothstep(vai.x,vai.y,o.y)*lop; p.x+=wv*vay*u*3.2*sin(t*2.1+o.y*.03+o.x*.012); p.y-=wv*vay*u*1.2*(1.+sin(t*2.1+o.x*.03));
 // nhay, nen
 p.x=giua+(p.x-giua)*sq.x; p.y=chan-(chan-p.y)*sq.y;
 vec2 s=V.xy+(p-vec2(giua,chan))*V.z; gl_Position=vec4(s/M*2.-1.,0.,1.); gl_Position.y*=-1.; }`;
const FS=`#version 300 es
precision highp float; in vec2 uv; out vec4 c; uniform sampler2D T; uniform float loe,sang,mo,loai,t; uniform vec3 mau;
void main(){ vec4 x=texture(T,uv); if(loai==1.){vec3 z=x.a>.01?x.rgb/x.a:vec3(0);float fl=smoothstep(.75,.95,z.r)*smoothstep(.22,.45,z.r-z.b)*smoothstep(.28,.45,z.g);x=texture(T,uv+fl*vec2(.0045*sin(t*7.+uv.y*70.),.006*sin(t*9.+uv.x*55.)));} vec3 q=x.a>.01?x.rgb/x.a:vec3(0); float l=max(q.r,q.b), g; vec3 as=vec3(.30,.22,.42);
 if(loai==0.)g=smoothstep(.62,.95,l)*smoothstep(.10,.24,q.b-q.g)*smoothstep(-.02,.06,q.r-q.g);
 else if(loai==1.){g=smoothstep(.85,1.,q.r)*smoothstep(.4,.6,q.r-q.b)*smoothstep(.5,.75,q.g);as=vec3(.12,.13,.03);}
 else{g=smoothstep(.05,.18,q.g-q.r)*smoothstep(.4,.7,q.g)*smoothstep(-.02,.08,q.b-q.r);as=vec3(.16,.30,.22);}
 q+=g*sang*as; q=mix(q,mau,loe); c=vec4(q*x.a,x.a)*mo; }`;
let P,U={},n=0,TX={};
const N=56;
const NEN=['soi','mi'], MON=['suit','wing','hat','scarf'];   // MON: thứ tự vẽ, món sau đè lên món trước
/* đồ mới dùng khung rộng hơn thân (thêm 30% trái, 10% phải, 12% trên, 7% dưới) cho đủ chỗ mũ cao và cánh */
const RONG=m=>m!=='soi'&&m!=='mi'&&m.slice(0,2)!=='m-', KH=(g,m)=>{const[x,y,w,h]=g.khung;return RONG(m)?[x-.3*w,y-.12*h,1.4*w,1.19*h]:g.khung};
/* món có thêm lớp xóa (<món>-x): đội mũ này thì sừng hoặc tai vẽ lại theo mũ, phải giấu phần cũ bên dưới */
const XOA=new Set(['l1-non','l1-vh','l1-sn','l1-nl','l1-pt','l1-ht','l1-nam','l2-non','l2-vh','l2-sn','l2-pt','l2-ht','l2-nam','l3-non','l3-vh','l3-sn','l3-nl','l3-pt','l3-ht','l3-vm','l3-nam']);
const lops=(mac,k)=>NEN.concat(matK?['m-'+matK]:[],MON.flatMap(q=>{const m=mac&&mac[q];return !m?[]:XOA.has(k+'-'+m)?[m,m+'-x']:[m]}));
/* ---------- biểu cảm ----------
   m: kiểu mắt (ảnh <dạng>-m-<kiểu>.webp, vẽ từ chính hình Pet), nhin: gật hay ngẩng đầu, gat: gật liên tục khi ăn, ngu: thở chậm, nhay/vui: nhảy và vẫy đuôi.
   Chế độ nhẹ vẫn đổi mắt, chỉ bỏ phần chuyển động. Tải ảnh mắt hỏng thì Pet giữ mắt thường. */
const BC={vui:{m:'cuoi',nhay:1,vui:1},cuoi:{m:'cuoi'},nghieng:{nhin:.09},thich:{m:'nham',nhin:-.05,vui:.6},an:{m:'cuoi',gat:1,nhin:.05},doi:{m:'buon',nhin:.08},buonngu:{m:'lodo',nhin:.07},ngu:{m:'nham',nhin:.12,ngu:1},
 mung:{m:'sao',nhay:1,vui:1.2},buon:{m:'buon',nhin:.13},lencap:{m:'sao',nhay:1,vui:1.4},gian:{m:'gian',nhin:-.05},metit:{m:'tim',nhay:1,vui:1},giatminh:{nhay:1,nhin:-.07}};
/* miệng, mắt, đỉnh đầu theo phần của khung ảnh từng dạng: để đồ ăn bay đúng miệng, nước mắt đúng mắt */
const DIEM={s1:{mieng:[.86,.505],mat:[.74,.44],dinh:[.66,.2]},s2:{mieng:[.89,.345],mat:[.81,.28],dinh:[.73,.12]},s3:{mieng:[.89,.32],mat:[.80,.25],dinh:[.77,.1]},r1:{mieng:[.84,.56],mat:[.68,.48],dinh:[.6,.2]},r2:{mieng:[.85,.39],mat:[.75,.31],dinh:[.68,.06]},r3:{mieng:[.81,.325],mat:[.70,.26],dinh:[.55,.05]},l1:{mieng:[.88,.475],mat:[.68,.385],dinh:[.6,.14]},l2:{mieng:[.92,.40],mat:[.78,.32],dinh:[.6,.05]},l3:{mieng:[.94,.345],mat:[.82,.27],dinh:[.6,.05]}};
let nenB='',tamB='',tamT=0,matK='',lenhM=0;
const bc=()=>BC[tamB||nenB]||{};
async function doiMat(){const m=bc().m||'',l=++lenhM,g=GD[S.gd];if(!n){matK=m;return}if(m){const o=IM[g.k]=IM[g.k]||{};if(!o['m-'+m]){const q=new Image();q.src=ANH+g.k+'-m-'+m+'.webp';try{await q.decode();o['m-'+m]=q}catch(e){}}if(l!==lenhM)return}
 matK=m;napTX();mo()}
function datBC(){yen=0;ngu=!!bc().ngu;doiMat()}
/* chỉ tải ảnh của giai đoạn cần dùng và món đang mặc; món nào tải hỏng thì bỏ qua, Pet vẫn hiện */
const giai1=(g,mac)=>{const o=IM[g.k]=IM[g.k]||{};return Promise.all(lops(mac,g.k).filter(m=>!o[m]).map(async m=>{const q=new Image();q.src=ANH+g.k+'-'+m+'.webp';try{await q.decode();o[m]=q}catch(e){if(NEN.includes(m))throw e}}))};
const giai=(i,gd,mac)=>giai1(PET[i].gd[gd],mac);
function dungGL(){
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
 P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
 U=new Proxy({},{get:(o,k)=>k in o?o[k]:(o[k]=gl.getUniformLocation(P,k))});
 const v=[],id=[];for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)v.push(i/N,j/N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=j*(N+1)+i;id.push(q,q+1,q+N+1,q+1,q+N+2,q+N+1)}n=id.length;
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(id),gl.STATIC_DRAW);
 const l=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
}
function napTX(){if(!n)return;const can=new Set();for(const{k}of GD)if(IM[k]&&IM[k].soi)for(const m of lops(S.mac,k))if(IM[k][m])can.add(k+'|'+m);
 for(const k in TX)if(!can.has(k)){gl.deleteTexture(TX[k]);delete TX[k]}
 for(const q of can){if(TX[q])continue;const[k,m]=q.split('|'),t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,IM[k][m]);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);TX[q]=t}
}
const IM={};

// ---------- trang thai chuyen dong ----------
let W=1,H=1,D=1,t0=performance.now(),last=t0,chop=2.5,nhinD=0,nhin=0,ch={x:0,y:0},nhay=0,vui=0,th=null,co={v:1,vt:0},hat=[],set_=[],vong=[],rung=0,setKe=1.5;
const goc=true;
/* Cử động tự nhiên: thở hai nhịp, dồn trọng tâm, thỉnh thoảng ngó nghiêng và vẩy đuôi.
   nheNguoi: chế độ nhẹ do người chơi/máy đặt — khác với lúc tự hạ vì máy vẽ chậm (còn gỡ lại được). */
let chupCho=null,chupHD=0,chupD=0,nheNguoi=false,tuHa=0,hoiKe=0,thoDai=0,thoKe=6,ngoKe=4,ngoT=0,ngoH=0,veKe=0,veT=0,dayT=0,nhipChop=0;
let truocV=0,demV=0,nhipV=0,ngu=false,buon=0,yen=0,bang=false,cham=0,tinh=GIAM,vong1=0,chay=false;
const fx=E.fx,f=fx.getContext('2d'),bo=E.bong,b=bo.getContext('2d');
new ResizeObserver(()=>{const r=san.getBoundingClientRect();if(r.width<2)return;D=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;for(const c of [cv,fx,bo]){c.width=W*D;c.height=H*D}f.setTransform(D,0,0,D,0,0);b.setTransform(D,0,0,D,0,0);mo()}).observe(san);
// san go: tam dia theo khung svg (slice, can day)
const NANG=()=>ST.pet===2&&S.gd===0&&S.mac&&S.mac.suit?H*.055:0; // sao la con mặc áo: áo chùng qua móng, đứng cao lên cho khỏi cắt
const chanY=()=>goc?H-7-NANG():H-(800-722)*Math.max(W/1000,H/800);
const CX=()=>W*(S.mac&&S.mac.wing?(ST.pet===0&&S.gd===2?.51:.59):.5), THU=()=>S.mac&&S.mac.wing?.82:1; // đeo cánh thì lùi vào một chút cho cánh không chạm mép
const tile=g=>THU()*(goc?Math.min((H-12)*[.80,.90,.97][GD.indexOf(g)]/g.tran,W*.98*[.86,.95,1][GD.indexOf(g)]/g.rong):Math.min(chanY()*.97*g.co/g.tran, W*.94*(.55+.45*g.co)/g.rong));
const man=(g,x,y)=>[CX()+(x-g.giua)*tile(g)*co.v,chanY()+(y-g.chan)*tile(g)*co.v];
function ve(g,t,o){ // o: loe,mau,ti,dx,dy,sqx,sqy
 const s=tile(g)*(o.ti??1)*D, G=(k,v)=>gl.uniform1f(U[k],v);
 gl.uniform4f(U.K,...g.khung);gl.uniform2f(U.M,cv.width,cv.height);gl.uniform3f(U.V,(CX()+(o.dx||0))*D,(chanY()+(o.dy||0))*D,s);
 G('t',t);G('loai',ST.pet);G('chan',g.chan);G('cao',g.cao);G('giua',g.giua);G('rd',g.rd);G('dd',g.dd);gl.uniform2f(U.nk,...g.co_);gl.uniform2f(U.dau,...g.dau);gl.uniform2f(U.dr,...g.duoi);gl.uniform2f(U.hd,...g.hd);gl.uniform3f(U.bom,...g.bom);
 const gat=bc().gat&&!tinh?.055*Math.sin(t*10):0;
 /* nhịp thở trộn hai tần số cho khỏi đều tăm tắp, cộng thêm một hơi sâu khi thoDai>0 */
 const tho=Math.sin(t*2.1)*(1+.85*thoDai)+.2*Math.sin(t*.37)+.1*Math.sin(t*1.33);
 G('nhin',nhin+gat+ngoH+.012*Math.sin(t*1.1)+.008*Math.sin(t*.61)+.03*vui*Math.sin(t*9));
 G('thoP',tho);
 G('duoiP',(.07+.17*vui)*Math.sin(t*(2.4+5*(vui>.1)))+.035*Math.sin(t*.83)+veT*.5*Math.sin(veT*9));
 G('vay',1+vui*1.3);
 gl.uniform2f(U.sq,o.sx??1,o.sy??1);G('loe',o.loe||0);G('mo',1);G('sang',.35+.65*Math.sin(t*2.4)**2+vui*.5);gl.uniform3f(U.mau,...(o.mau||[1,1,1]));
 const duoi=(dr,hd,dd,p,nh)=>{gl.uniform2f(U.dr,...dr);gl.uniform2f(U.hd,...hd);G('dd',dd);G('duoiP',p);G('nhin',nh)}, dp=(.07+.17*vui)*Math.sin(t*(2.4+5*(vui>.1))), np=nhin+gat+.012*Math.sin(t*1.1)+.03*vui*Math.sin(t*9);
 const L=(m,lop,v)=>{const x=TX[g.k+'|'+m];if(!x)return;gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform4f(U.K,...KH(g,m));G('lop',lop);if(v)gl.uniform2f(U.vai,...v);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,0)};
 L('soi',0,[0,1]); const mk=!th&&matK&&(!ngu||matK==='nham')&&TX[g.k+'|m-'+matK];if(mk)L('m-'+matK,0);else if(o.nham)L('mi',0); const M=S.mac;
 gl.blendFunc(gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);for(const q of MON)if(M[q]&&TX[g.k+'|'+M[q]])L(M[q]+'-x',0);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 if(M.suit)L(M.suit,ST.pet===2&&S.gd===0?.25:.8,g.vai);
 if(M.wing){const[x,y,c]=g.canh;duoi([x,y],[-.7,-.714],c*1.1,(.05+.16*vui)*Math.sin(t*(1.9+6*(vui>.1)))-.02,0);L(M.wing,0);duoi(g.duoi,g.hd,g.dd,dp,np)} /* cánh vỗ quanh gốc cánh */
 if(M.hat)L(M.hat,0); if(M.scarf)L(M.scarf,0);
}
function tiaSet(x,y,x2,y2,day=2.4,doi=.22){const p=[[x,y]],k=9,dx=x2-x,dy=y2-y,l=Math.hypot(dx,dy);for(let i=1;i<k;i++){const j=(Math.random()-.5)*l*.22;p.push([x+dx*i/k-dy/l*j,y+dy*i/k+dx/l*j])}p.push([x2,y2]);set_.push({p,day,d:doi,m:doi})}
// tia nang luong: soi phong set, rong phun lua, sao la tung la
function phong(x,y,x2,y2,day,doi){if(!ST.pet)return tiaSet(x,y,x2,y2,day,doi);const dx=x2-x,dy=y2-y,c=PET[ST.pet].hat;for(let i=0;i<9;i++){const q=1.1+Math.random()*1.3;hat.push({x:x+dx*.12*Math.random(),y:y+dy*.12*Math.random(),vx:dx*q+(Math.random()-.5)*50,vy:dy*q+(Math.random()-.5)*50-30,d:.5+Math.random()*.7,m:1.1,r:(ST.pet==1?4:3.4)+Math.random()*3,c:c[i%4],kieu:ST.pet==1?'lua':i%3?'la':'dom'})}}
// hat bay quanh pet luc dung yen
function quanh(g,cao){const nh=goc?.55:1,[x,y]=man(g,g.giua+(Math.random()-.5)*g.rong*.9,g.chan-g.cao*(ST.pet==1?.25+Math.random()*.6:.15+Math.random()*.85));
 if(ST.pet==1)hat.push({x,y:y-cao,vx:(Math.random()-.5)*14,vy:-22-Math.random()*30*nh,d:1.3,m:1.3,r:(1.4+Math.random()*2)*nh*(1+S.gd*.25),c:PET[1].hat[1+Math.floor(Math.random()*2)],kieu:'lua'});
 else if(Math.random()<.62)hat.push({x,y:y-cao,vx:(Math.random()-.5)*20,vy:-4-Math.random()*9,d:2.6,m:2.6,r:(1.8+Math.random()*1.2)*nh,c:'#f6ff9a',kieu:'dom'});
 else hat.push({x,y:y-cao,vx:-8-Math.random()*16,vy:12*nh,d:2.2,m:2.2,r:(2.6+Math.random()*1.6)*nh,c:PET[2].hat[1+Math.floor(Math.random()*2)],kieu:'la'})}
function no(x,y,sl,v,mau,kieu){for(let i=0;i<sl;i++){const a=Math.random()*6.28,q=v*(.3+Math.random());hat.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-v*.3,d:.6+Math.random()*.7,m:1.3,r:2+Math.random()*3,c:mau[i%mau.length],kieu})}}
function khung(now){
 /* tiết kiệm pin: ẩn thì dừng hẳn; ngủ 6 hình/giây; đứng góc 25 hình/giây; máy yếu thì đứng yên */
 if(!chay)return; vong1=requestAnimationFrame(khung);
 if(truocV&&++demV>4){nhipV+=Math.min(500,now-truocV);if(demV===24){const tb=nhipV/20;demV=5;nhipV=0;if(tb>95&&!tinh&&!th){tinh=true;hoiLai();PETHINH.khiCham&&PETHINH.khiCham()}}}truocV=now;
 const dong=th||nhay>0||vui>0||hat.length||set_.length||vong.length||Math.abs(1-co.v)>.002;
 if(document.hidden||W<2||!TX[GD[S.gd].k+'|soi']){last=now;return} if(now-last<(tinh&&!dong?900:ngu&&!dong?160:bang||dong?14:20))return; const _t=performance.now();
 if(chupHD===1){ chupD=D; D=Math.min(4,Math.max(2,D*3)); for(const c of [cv,fx,bo]){c.width=W*D;c.height=H*D} f.setTransform(D,0,0,D,0,0); b.setTransform(D,0,0,D,0,0); chupHD=2; }
 const dt=Math.min((now-last)/1000,.17);last=now;const t=tinh?0:(now-t0)/1000,g=GD[S.gd];
 if(goc){buon=Math.max(0,buon-dt);yen+=dt;nhinD=bc().nhin??(ngu?.10:buon?.13:-.01);if(yen>45&&!bang)ngu=true}
 nhin+=(nhinD-nhin)*(1-Math.exp(-dt*6));vui=Math.max(0,vui-dt*.55);
 // lo xo co gian khi moi tien hoa
 co.vt+=((1-co.v)*170-co.vt*13)*dt;co.v+=co.vt*dt;
 chop-=dt;if(chop<-.13){ /* chớp mắt theo cụm như thú thật: thỉnh thoảng chớp liền hai cái */
   chop=(nhipChop>0?(nhipChop--,.22+Math.random()*.12):(nhipChop=Math.random()<.3?1:0,1.7+Math.random()*3.6)); }
 if(!tinh&&!ngu){
   /* thở: thỉnh thoảng một hơi sâu, xen giữa những nhịp đều */
   thoDai=Math.max(0,thoDai-dt*.5); if((thoKe-=dt)<0){thoKe=7+Math.random()*9;thoDai=1}
   /* ngó nghiêng: vài giây lại liếc sang một bên rồi về, lò xo sẵn có làm mượt */
   if(ngoT>0){ngoT-=dt;if(ngoT<=0)ngoH=0}else if((ngoKe-=dt)<0){ngoKe=4+Math.random()*7;ngoH=(Math.random()<.5?-1:1)*(.05+Math.random()*.06);ngoT=.7+Math.random()*1.1}
   /* vẩy đuôi: cú vẩy rời rạc, không phải sóng đều tăm tắp */
   veT=Math.max(0,veT-dt*2.2); if((veKe-=dt)<0){veKe=(vui>.1?1.1:3.4)+Math.random()*3.2;veT=1}
   dayT+=dt;
 }
 let o={sx:1,sy:1,ti:co.v,nham:ngu||!tinh&&chop<0||nhay>0&&nhay<.55&&vui>.6}, cao=0;
 /* dồn trọng tâm qua lại cho đỡ như tượng; biên độ rất nhỏ nên không xô bố cục */
 if(!tinh&&!ngu&&!th){const w=Math.sin(dayT*.52)+.4*Math.sin(dayT*.29);o.dx=(o.dx||0)+w*W*.006;o.sy*=1+.004*Math.sin(dayT*.52+1.6);o.sx*=1-.003*Math.sin(dayT*.52+1.6)}
 if(nhay>0){nhay=Math.max(0,nhay-dt*1.5);const q=1-nhay,z=q<.18?0:q<.78?Math.sin((q-.18)/.6*Math.PI):0,e=q<.18?Math.sin(q/.18*Math.PI/2):q>.78?Math.sin((1-q)/.22*Math.PI):0;cao=z*H*.09;o.dy=-cao;o.sy=1-.09*e+.035*z;o.sx=1+.07*e-.02*z}
 let ve2=g,loe=0,toi=0,lo=0;
 if(th){ // canh tien hoa
  th.t+=dt;const T=th.t,moi=GD[th.den];
  if(T<1.5){const q=T/1.5;loe=q*q;toi=q*.72;o.dx=(Math.random()-.5)*7*q;o.ti=1-.05*q;if(Math.random()<.35+.4*q){const a=Math.random()*6.28,[cx,cy]=man(g,g.giua,g.chan-g.cao*.5),R=Math.max(W,H)*.42;hat.push({x:cx+Math.cos(a)*R,y:cy+Math.sin(a)*R,tx:cx,ty:cy,d:.7,m:.7,r:3,c:'#fff',hut:1})}}
  else if(T<3.3){const q=(T-1.5)/1.8,pha=Math.floor(3+22*q*q);loe=1;toi=.72;const l=pha%2;ve2=l?moi:g;const s1=tile(g)*g.cao,s2=tile(moi)*moi.cao,m=s1+(s2-s1)*Math.min(1,q*1.1);o.ti=m/(l?s2:s1);if(Math.random()<.25){const[x,y]=man(g,g.giua,g.chan-g.cao*.4);const a=Math.random()*6.28,R=Math.min(W,H)*.45;phong(x,y,x+Math.cos(a)*R,y+Math.sin(a)*R,3)}}
  else{ if(!th.doi){th.doi=1;S.gd=th.den;ve2=moi;co={v:.8,vt:5};th.xong&&th.xong();th.xong=null;const[x,y]=man(moi,moi.giua,moi.chan-moi.cao*.5);no(x,y,90,430,PET[ST.pet].hat,['','lua','la'][ST.pet]);for(let i=0;i<3;i++)vong.push({x,y,r:10,d:1+i*.18,m:1+i*.18});for(let i=0;i<9;i++){const a=i/9*6.28;phong(x,y,x+Math.cos(a)*W*.55,y+Math.sin(a)*W*.55,4,.5)}rung=1;vui=1.4;}
   const q=Math.min(1,(T-3.3)/1.1);loe=(1-q)**2;toi=.72*(1-q);lo=Math.max(0,1-(T-3.3)*3.2);if(q>=1){th=null;nhay=1} }
 }
 E.toi.style.opacity=toi;E.loe.style.opacity=lo;
 if(rung>0){rung=Math.max(0,rung-dt*2);o.dx=(o.dx||0)+(Math.random()-.5)*14*rung}
 // bong do
 b.clearRect(0,0,W,H);{const s=tile(ve2)*(o.ti??1),r=ve2.rong*.42*s*(1-cao/H*2),x=CX(),y=chanY()-ve2.cao*.02*s;b.save();b.translate(x,y);b.scale(1,.15);const q=b.createRadialGradient(0,0,0,0,0,r*1.15);q.addColorStop(0,'rgba(60,25,50,.55)');q.addColorStop(.6,'rgba(60,25,50,.32)');q.addColorStop(1,'rgba(60,25,50,0)');b.fillStyle=q;b.beginPath();b.arc(0,0,r*1.15,0,7);b.fill();b.restore()}
 o.loe=loe;o.mau=PET[ST.pet].mau;
 if(gl&&n){gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);ve(ve2,t,o)}
 // set va hat
 if(ST.pet&&bang&&!tinh&&!th&&!ngu&&(setKe-=dt*(1+vui*3))<0){setKe=[0,.16,.42][ST.pet]*(1.5-.35*S.gd)*(goc?2:1);quanh(g,cao)}
 if(!ST.pet&&bang&&!tinh&&!th&&!ngu&&(setKe-=dt*(1+vui*3))<0){setKe=[1.9,1.1,.6][S.gd]*(.5+Math.random());
  const A=[[[40,470],[75,425]],[[330,385],[400,330],[345,600],[540,600]],[[760,200],[900,110],[760,400],[960,150],[1040,60]]][S.gd],p=A[Math.floor(Math.random()*A.length)],[x,y]=man(g,...p),a=-Math.random()*3.14,R=tile(g)*g.cao*(.13+.05*S.gd)*(.7+Math.random()*.6);tiaSet(x,y-cao,x+Math.cos(a)*R,y-cao+Math.sin(a)*R,1.6+S.gd*.5)}
 f.clearRect(0,0,W,H);f.lineJoin=f.lineCap='round';
 set_=set_.filter(s=>(s.d-=dt)>0);for(const s of set_){const a=s.d/s.m*(.6+.4*Math.random());f.beginPath();s.p.forEach((q,i)=>i?f.lineTo(...q):f.moveTo(...q));f.strokeStyle=`rgba(140,95,255,${a*.35})`;f.lineWidth=s.day*5;f.stroke();f.strokeStyle=`rgba(165,125,255,${a*.8})`;f.lineWidth=s.day*2.2;f.stroke();f.strokeStyle=`rgba(255,255,255,${a})`;f.lineWidth=s.day;f.stroke()}
 vong=vong.filter(v=>(v.d-=dt)>0);for(const v of vong){const q=1-v.d/v.m;f.beginPath();f.arc(v.x,v.y,q*Math.max(W,H)*.6,0,7);f.strokeStyle=`rgba(255,240,190,${(1-q)*.9})`;f.lineWidth=14*(1-q)+1;f.stroke()}
 hat=hat.filter(h=>(h.d-=dt)>0);for(const h of hat){const a=Math.min(1,h.d/h.m*1.6);if(h.hut){const q=1-h.d/h.m;h.X=h.x+(h.tx-h.x)*q*q;h.Y=h.y+(h.ty-h.y)*q*q}else{h.x+=h.vx*dt;h.y+=h.vy*dt;h.vx*=1-1.6*dt;h.vy+=({tim:-20,lua:-60,la:26,dom:-3}[h.kieu]??190)*dt;if(h.kieu=='la'||h.kieu=='dom')h.x+=Math.sin(h.d*4+h.r*9)*16*dt;h.X=h.x;h.Y=h.y}
  f.globalAlpha=a;f.fillStyle=h.c;if(h.kieu=='tim'){const r=h.r*2.6;f.beginPath();f.moveTo(h.X,h.Y+r);f.bezierCurveTo(h.X-r*1.7,h.Y-r*.2,h.X-r*.7,h.Y-r*1.3,h.X,h.Y-r*.4);f.bezierCurveTo(h.X+r*.7,h.Y-r*1.3,h.X+r*1.7,h.Y-r*.2,h.X,h.Y+r);f.fill()}else if(h.kieu=='la'){f.save();f.translate(h.X,h.Y);f.rotate(h.d*3+h.r*7);f.beginPath();f.moveTo(-h.r*2,0);f.quadraticCurveTo(0,-h.r*1.5,h.r*2,0);f.quadraticCurveTo(0,h.r*1.5,-h.r*2,0);f.fill();f.restore()}
  else if(h.kieu=='dom'){const z=a*(.55+.45*Math.sin(h.d*6+h.r*20));f.globalAlpha=z*.3;f.beginPath();f.arc(h.X,h.Y,h.r*3,0,7);f.fill();f.globalAlpha=z;f.beginPath();f.arc(h.X,h.Y,h.r,0,7);f.fill()}
  else if(h.kieu=='lua'){const q=h.r*(.3+.7*h.d/h.m);f.beginPath();f.moveTo(h.X,h.Y-q*2.4);f.quadraticCurveTo(h.X+q*1.5,h.Y,h.X,h.Y+q);f.quadraticCurveTo(h.X-q*1.5,h.Y,h.X,h.Y-q*2.4);f.fill()}
  else{f.beginPath();f.arc(h.X,h.Y,h.r,0,7);f.fill()}}f.globalAlpha=1;
 if(chupCho&&chupHD===2){ const f_=chupCho; chupCho=null; chupHD=0;
   try{ const k=document.createElement('canvas'); k.width=cv.width; k.height=cv.height; const x=k.getContext('2d');
     x.drawImage(bo,0,0); x.drawImage(cv,0,0); x.drawImage(fx,0,0); f_(k); }catch(e){ f_(null); }
   D=chupD||D; for(const c of [cv,fx,bo]){c.width=W*D;c.height=H*D} f.setTransform(D,0,0,D,0,0); b.setTransform(D,0,0,D,0,0); mo(); }
 /* máy vẽ chậm liên tục thì chuyển sang đứng yên */
 const _c=performance.now()-_t;cham=cham*.95+_c*.05;if(!tinh&&cham>(bang?30:18)){tinh=true;hoiLai()}
 if(tinh&&!th&&!nhay&&!vui&&!hat.length&&!vong.length&&!set_.length&&Math.abs(1-co.v)<.002){chay=false;cancelAnimationFrame(vong1)} /* đứng yên thì dừng hẳn vòng vẽ */
}

function mo(){ if(!gl||!san.isConnected||hong>2) return; if(!chay){chay=true;last=0;truocV=0;demV=0;nhipV=0;cancelAnimationFrame(vong1);vong1=requestAnimationFrame(khung)} }
function dung(){chay=false;cancelAnimationFrame(vong1)}
async function dat(o){ /* o:{sp,gd,mac:{hat,scarf,suit,wing}} mỗi giá trị là tên lớp ảnh */
 const i=KHOA.indexOf(o.sp); if(i<0||!gl) return false; const l=++lenh, mac=o.mac||{}, doi=i!==ST.pet||o.gd!==S.gd||!TX[PET[i].gd[o.gd].k+'|soi'];
 try{await giai(i,o.gd,mac)}catch(e){hong++;return false} if(l!==lenh||th) return false;
 if(!n)dungGL(); ST.pet=i;GD=PET[i].gd;S={gd:o.gd,mac}; if(doi){hat=[];set_=[];vong=[];nhay=0} napTX();mo();doiMat();return true}
if(gl){cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>{TX={};n=0;dungGL();napTX();mo()})}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&san.isConnected&&!tinh)mo()});
/* Máy chậm một lúc (đang tải ảnh, máy bận) không có nghĩa là chậm mãi: thử mượt lại tối đa 2 lần. */
function hoiLai(){ if(nheNguoi||GIAM||tuHa>=2) return; tuHa++; clearTimeout(hoiKe); hoiKe=setTimeout(()=>{ if(nheNguoi||GIAM) return; tinh=false; cham=0; truocV=0; demV=0; nhipV=0; mo(); }, 20000+tuHa*25000); }
window.PETHINH={dat,mo,dung,ok:()=>!!gl&&hong<3,
 /* Ảnh Pet lúc này: trả về canvas gồm bóng đổ + thân + hiệu ứng. Phải lấy ngay trong khung vẽ. */
 chup(){ return new Promise(ok=>{ if(!gl||W<2){ok(null);return} const h=setTimeout(()=>{chupCho=null;chupHD=0;ok(null)},3000); chupHD=1; chupCho=k=>{clearTimeout(h);ok(k)}; tinh&&(tinh=false); mo(); }); },
 gan(host,o){o=o||{};san.classList.toggle('lat',!!o.lat);bang=!!o.lon;if(san.parentNode!==host)host.appendChild(san);E.toi.style.opacity=E.loe.style.opacity=0;mo()},
 thao(){dung();san.remove();hat=[];set_=[];vong=[]},
 nhe(v){nheNguoi=!!v;tinh=GIAM||!!v;if(!tinh){cham=0;tuHa=0;clearTimeout(hoiKe)}mo()},
 thuc(){yen=0;ngu=false;mo()},
 /* nen(k): vẻ mặt giữ lâu; bieuCam(k,ms): vẻ mặt thoáng qua rồi về vẻ mặt giữ lâu */
 BC, nen(k){k=BC[k]?k:'';if(k===nenB)return;nenB=k;if(!tamB)datBC()},
 bieuCam(k,ms){const b=BC[k];if(!b)return;clearTimeout(tamT);tamB=k;datBC();tamT=setTimeout(()=>{tamB='';datBC()},ms||2600);if(tinh||th)return;if(b.vui)vui=b.vui;if(b.nhay){nhay=nhay||1;if(b.vui&&TX[GD[S.gd].k+'|soi']){const g=GD[S.gd],[x,y]=man(g,g.dau[0],g.dau[1]-g.cao*.12);no(x,y,k==='mung'||k==='lencap'?34:18,W*.55,PET[ST.pet].hat,'')}}mo()},
 dangBC:()=>tamB||nenB,
 /* vị trí miệng, mắt, đỉnh đầu, tính bằng px trong chỗ đứng */
 diem(q){const g=GD[S.gd],d=(DIEM[g.k]||{})[q];if(!d||W<2)return null;const[x,y,w,h]=g.khung,p=man(g,x+d[0]*w,y+d[1]*h);return{x:san.classList.contains('lat')?W-p[0]:p[0],y:p[1]}}, buon(){yen=0;ngu=false;buon=4;mo()},
 vui(){yen=0;ngu=false;vui=1;if(!tinh){nhay=nhay||1;const g=GD[S.gd],[x,y]=man(g,g.dau[0],g.dau[1]-g.cao*.12);no(x,y,18,W*.55,PET[ST.pet].hat,'')}else vui=0;mo()},
 /* diễn cảnh tiến hóa; xong() gọi đúng lúc đổi hình để nơi gọi ghi nhận */
 async tienHoa(den,xong){if(th)return false;await giai(ST.pet,den,S.mac);napTX();if(tinh){S.gd=den;xong&&xong();mo();return true}th={t:0,den,xong};nhay=0;mo();return true},
 dangTienHoa:()=>!!th, _thu:()=>({chay,tinh,mat:matK,coMat:!!TX[GD[S.gd].k+'|m-'+matK],bc:tamB||nenB,cham,ngu,hong,sp:KHOA[ST.pet],gd:S.gd,mac:S.mac,noi:san.parentNode&&(san.parentNode.id||san.parentNode.className)})};
})();
