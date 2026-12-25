/* Thú cưng tiến hóa: sói sấm sét, rồng lửa, sao la.
   Đứng ở lề phải bàn chơi (màn hình rộng) hoặc trong ô chừa sẵn .tc-o (điện thoại), KHÔNG đè lên bài, nút hay thông báo.
   Chơi xong ván thì được điểm, đủ cấp thì tiến hóa. Bản thử: lưu trên máy theo tài khoản, chưa ghi vào Firestore,
   không đụng xu, rank, nhiệm vụ. Gắn vào game: nạp file này rồi gọi ThuCung.gan({khung:'#bm'}). */
(function(){
if(window.ThuCung) return;
const GOC=((document.currentScript&&document.currentScript.src)||'core/').replace(/[^/]*$/,'').replace(/core\/$/,''), ANH=GOC+'assets/thu-cung/';
const css=document.createElement('style'); css.textContent=`
.tc-nut{position:fixed;z-index:12;border:0;padding:0;margin:0;background:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.tc-nut[hidden],.tc-bang[hidden]{display:none!important}
.tc-san{position:relative;width:100%;height:100%;pointer-events:none}
.tc-san canvas{position:absolute;inset:0;width:100%;height:100%}
.tc-nut .tc-san canvas{transform:scaleX(-1)}.tc-nut .tc-toi,.tc-nut .tc-loe{display:none}
.tc-toi,.tc-loe{position:absolute;inset:0;opacity:0;pointer-events:none;border-radius:inherit}.tc-toi{background:#1b1140}.tc-loe{background:#fff}
.tc-loi{position:absolute;right:0;bottom:100%;margin-bottom:2px;max-width:100%;background:#fff6e4;color:#2a1d3f;font:15px/1.25 "Times New Roman",serif;border-radius:12px;padding:5px 9px;opacity:0;transition:opacity .2s;pointer-events:none}.tc-loi.hien{opacity:1}
.tc-bang{position:fixed;inset:0;z-index:900;background:rgba(24,10,20,.62);display:flex;align-items:center;justify-content:center;padding:10px;font:15px/1.4 "Times New Roman",serif;color:#2a1d3f}
.tc-hop{background:#fff6e4;border:2px solid #e9b64a;border-radius:20px;width:min(760px,100%);max-height:calc(100dvh - 20px);overflow:auto;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;padding:14px;box-sizing:border-box}
.tc-hop *{box-sizing:border-box}
.tc-khung{position:sticky;top:0;border-radius:14px;overflow:hidden;min-height:230px;max-height:calc(100dvh - 54px);background:linear-gradient(#b9b0e6,#ecd0e3 55%,#ffe6c4)}
.tc-khung .tc-san{position:absolute;inset:0}
.tc-cot{display:flex;flex-direction:column;gap:9px;min-width:0}
.tc-dau{display:flex;align-items:center;gap:8px}.tc-dau h2{flex:1;margin:0;font-size:25px;line-height:1.1;color:#8d1f34;font-weight:bold}
.tc-cot h3{margin:0 0 4px;font-size:16px;font-weight:bold;color:#2a1d3f}.tc-cot p{margin:0}
.tc-cap{display:flex;justify-content:space-between}.tc-thanh{height:12px;border-radius:8px;background:#e5d6bd;overflow:hidden}.tc-xp{height:100%;background:#6b45d8;border-radius:8px}
.tc-hang{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
.tc-hop button{font:15px/1.2 "Times New Roman",serif;color:#2a1d3f;min-height:44px;border:2px solid #d9c199;background:#fff;border-radius:12px;padding:5px 6px;cursor:pointer;touch-action:manipulation}
.tc-hop button:active{transform:scale(.96)}.tc-hop button[aria-pressed=true]{border-color:#8d1f34;background:#f8dfd9}
.tc-hop button.tc-tien{border:0;background:#8d1f34;color:#fff;font-size:17px;min-height:48px}.tc-hop button.tc-tien:disabled{background:#d8c8ae;color:#5f4d3c;cursor:default;transform:none}
@media(max-width:640px) and (orientation:portrait){.tc-hop{grid-template-columns:minmax(0,1fr)}.tc-khung{position:relative;min-height:min(34dvh,260px)}}
`; document.head.appendChild(css);
const goi=document.createElement('div');
goi.innerHTML=`<button type="button" class="tc-nut" aria-label="Mở thú cưng" hidden><span class="tc-loi"></span></button>
<div class="tc-bang" role="dialog" aria-label="Thú cưng" hidden><div class="tc-hop"><div class="tc-khung"></div><div class="tc-cot">
<div class="tc-dau"><h2 data-i="ten"></h2><button type="button" data-i="dong">Đóng</button></div><p data-i="mota"></p>
<div><div class="tc-cap"><span data-i="lv"></span><span data-i="diem"></span></div><div class="tc-thanh"><div class="tc-xp" data-i="xp"></div></div></div>
<button type="button" class="tc-tien" data-i="tien"></button>
<div><h3>Chọn pet</h3><div class="tc-hang" data-i="loai"></div></div>
<div><h3>Trang phục</h3><div class="tc-hang" data-i="do"></div></div>
<button type="button" data-i="an"></button></div></div></div>`;
const nut=goi.querySelector('.tc-nut'), hop=goi.querySelector('.tc-bang'), kh=goi.querySelector('.tc-khung');
const san=document.createElement('div'); san.className='tc-san';
san.innerHTML='<div class="tc-toi" data-i="toi"></div><canvas data-i="bong"></canvas><canvas data-i="gl"></canvas><canvas data-i="fx"></canvas><div class="tc-loe" data-i="loe"></div>';
nut.appendChild(san);
const E={}; [goi,san].forEach(x=>x.querySelectorAll('[data-i]').forEach(q=>E[q.dataset.i]=q)); const $=i=>E[i];
const GIAM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const PET=[
{ten:'Sói sấm sét',mau:[.97,.94,1],hat:['#fff','#c9b2ff','#ffe08a','#8f6bff'],tich:'Sói đang tích điện...',gd:[
 {k:'s1',ten:'Tích Tắc',mota:'Sói con bông xù, hay giật mình vì tia điện ở chóp đuôi của chính nó.',khung:[-20,284,320,356],chan:630,giua:152,cao:270,tran:340,co:.56,rong:270,
  co_:[178,490],dau:[198,410],rd:120,duoi:[92,505],hd:[-.72,-.7],dd:75,bom:[190,500,60],vai:[480,575],khan:[508,575]},
 {k:'s2',ten:'Lôi Nha',mota:'Bờm mây bắt đầu nổi giông, mỗi bước chân đều kéo theo tia sét.',khung:[255,120,440,530],chan:636,giua:470,cao:455,tran:505,co:.74,rong:400,
  co_:[575,360],dau:[592,255],rd:120,duoi:[408,385],hd:[-.95,-.3],dd:115,bom:[500,290,85],vai:[355,500],khan:[360,440]},
 {k:'s3',ten:'Thiên Lôi Lang',mota:'Chúa tể mây giông. Bờm sấm cuộn quanh mình, vai mang giáp đồng cổ.',khung:[640,-50,650,710],chan:640,giua:965,cao:615,tran:680,co:.90,rong:590,
  co_:[1130,265],dau:[1150,130],rd:150,duoi:[870,350],hd:[-1,.15],dd:170,bom:[880,190,170],vai:[305,490],khan:[245,350]}]},
{ten:'Rồng lửa',mau:[1,.93,.68],hat:['#fff3b0','#ffb52e','#ff6a1f','#d8301c'],tich:'Rồng đang bùng cháy...',gd:[
 {k:'r1',ten:'Tí Than',mota:'Rồng con mũm mĩm, đốm than hồng trong ngực lúc nào cũng ấm.',khung:[8,370,290,290],chan:640,giua:150,cao:215,tran:268,co:.56,rong:245,
  co_:[190,556],dau:[205,500],rd:150,duoi:[95,585],hd:[-.55,-.83],dd:85,bom:[135,495,40],vai:[560,622],khan:[572,612]},
 {k:'r2',ten:'Hỏa Lân',mota:'Thân dài uốn lượn, bờm lửa cháy rực mỗi khi hăng hái.',khung:[262,184,460,476],chan:638,giua:490,cao:430,tran:440,co:.72,rong:440,
  co_:[560,400],dau:[595,320],rd:250,duoi:[400,480],hd:[-.5,-.86],dd:120,bom:[490,320,55],vai:[478,562],khan:[405,458]},
 {k:'r3',ten:'Xích Long Vương',mota:'Vua rồng đỏ, gạc vàng râu dài, lửa phủ dọc sống lưng.',khung:[674,-6,606,676],chan:645,giua:975,cao:610,tran:640,co:.90,rong:600,
  co_:[990,290],dau:[1080,160],rd:470,duoi:[860,370],hd:[-.6,-.8],dd:150,bom:[910,230,70],vai:[385,522],khan:[275,350]}]},
{ten:'Sao la',mau:[.9,1,.84],hat:['#f4ffb8','#9fd65c','#4f9a3c','#7ff0b8'],tich:'Sao la đang gọi rừng...',gd:[
 {k:'l1',ten:'Mầm',mota:'Sao la con, sừng gỗ vừa nhú hai chiếc lá non.',khung:[70,358,240,318],chan:657,giua:185,cao:255,tran:288,co:.55,rong:215,
  co_:[210,535],dau:[225,470],rd:150,duoi:[120,545],hd:[-.85,-.5],dd:45,bom:[115,520,24],vai:[535,592],khan:[545,584]},
 {k:'l2',ten:'Lâm Giác',mota:'Sừng quấn dây leo, cổ choàng dương xỉ, chạy êm như gió rừng.',khung:[332,100,366,578],chan:655,giua:505,cao:530,tran:545,co:.80,rong:345,
  co_:[590,370],dau:[605,280],rd:290,duoi:[415,380],hd:[-.9,.3],dd:55,bom:[545,385,40],vai:[385,462],khan:[355,402]},
 {k:'l3',ten:'Sơn Lâm Chúa',mota:'Chúa tể rừng già, sừng nở hoa, đom đóm bay theo từng bước.',khung:[672,-6,556,690],chan:662,giua:950,cao:640,tran:655,co:.92,rong:530,
  co_:[1090,280],dau:[1096,180],rd:900,duoi:[850,340],hd:[-.6,.8],dd:180,bom:[1010,300,75],vai:[345,450],khan:[270,332]}]}];
const DO=[['non','Nón lá'],['khan','Khăn len'],['ao','Áo choàng']];
const moiS=()=>({gd:0,cap:1,xp:0,mac:{non:0,khan:0,ao:0}}),gop=o=>o&&o.gd>=0&&o.gd<3?{...moiS(),...o,mac:{...moiS().mac,...o.mac}}:moiS();
let ST={pet:0,an:0,ds:PET.map(moiS)},S=ST.ds[0],GD=PET[0].gd,khoa='';
const CAN=[5,10], XPC=60;

// ---------- WebGL: luoi bien dang ----------
const cv=$('gl'), gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true});
/* máy không có card đồ họa (trình duyệt vẽ WebGL bằng CPU): thời gian vẽ thật không nằm trong số đo "cham" bên dưới nên phải nhận ra từ đầu, cho pet đứng yên để ván bài không giật */
const VEBANGCPU=!!gl&&(()=>{try{const x=gl.getExtension('WEBGL_debug_renderer_info');return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER)||'')}catch(e){return false}})();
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
const LOP=['soi','ao','khan','non','mi'];
/* chỉ tải ảnh của giai đoạn cần dùng (5 ảnh, khoảng 170 KB) */
const giai1=g=>IM[g.k]?Promise.resolve():Promise.all(LOP.map(async m=>{const q=new Image();q.src=ANH+g.k+'-'+m+'.webp';await q.decode();return[m,q]})).then(a=>{IM[g.k]=Object.fromEntries(a)});
const giai=(i,gd)=>giai1(PET[i].gd[gd]);
let dangDoi=false;
async function doiPet(i){if(th||dangDoi||i===ST.pet||!PET[i])return;dangDoi=true;try{await giai(i,ST.ds[i].gd);luu();ST.pet=i;S=ST.ds[i];GD=PET[i].gd;hat=[];set_=[];vong=[];nhay=0;napTX();co={v:.75,vt:4};luu();hien()}catch(e){}finally{dangDoi=false}}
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
function napTX(){if(!n)return;for(const k in TX)gl.deleteTexture(TX[k]);TX={};
 for(const{k}of GD)if(IM[k])for(const m in IM[k]){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,IM[k][m]);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);TX[k+m]=t}
}
const IM={};

// ---------- trang thai chuyen dong ----------
let W=1,H=1,D=1,t0=performance.now(),last=t0,chop=2.5,nhinD=0,nhin=0,ch={x:0,y:0},nhay=0,vui=0,th=null,co={v:1,vt:0},hat=[],set_=[],vong=[],rung=0,setKe=1.5;
const goc=true;let ngu=false,buon=0,yen=0,bang=false,cham=0,tinh=GIAM||VEBANGCPU,vong1=0,chay=false;
const fx=$('fx'),f=fx.getContext('2d'),bo=$('bong'),b=bo.getContext('2d');
new ResizeObserver(()=>{const r=san.getBoundingClientRect();if(r.width<2)return;D=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;for(const c of [cv,fx,bo]){c.width=W*D;c.height=H*D}f.setTransform(D,0,0,D,0,0);b.setTransform(D,0,0,D,0,0)}).observe(san);
// san go: tam dia theo khung svg (slice, can day)
const chanY=()=>goc?H-7:H-(800-722)*Math.max(W/1000,H/800);
const tile=g=>goc?Math.min((H-12)*[.80,.90,.97][GD.indexOf(g)]/g.tran,W*.98*[.86,.95,1][GD.indexOf(g)]/g.rong):Math.min(chanY()*.97*g.co/g.tran, W*.94*(.55+.45*g.co)/g.rong);
const man=(g,x,y)=>[W/2+(x-g.giua)*tile(g)*co.v,chanY()+(y-g.chan)*tile(g)*co.v];
function ve(g,t,o){ // o: loe,mau,ti,dx,dy,sqx,sqy
 const s=tile(g)*(o.ti??1)*D, G=(k,v)=>gl.uniform1f(U[k],v);
 gl.uniform4f(U.K,...g.khung);gl.uniform2f(U.M,cv.width,cv.height);gl.uniform3f(U.V,(W/2+(o.dx||0))*D,(chanY()+(o.dy||0))*D,s);
 G('t',t);G('loai',ST.pet);G('chan',g.chan);G('cao',g.cao);G('giua',g.giua);G('rd',g.rd);G('dd',g.dd);gl.uniform2f(U.nk,...g.co_);gl.uniform2f(U.dau,...g.dau);gl.uniform2f(U.dr,...g.duoi);gl.uniform2f(U.hd,...g.hd);gl.uniform3f(U.bom,...g.bom);
 G('nhin',nhin+.012*Math.sin(t*1.1)+.03*vui*Math.sin(t*9));G('thoP',Math.sin(t*2.1));G('duoiP',(.07+.17*vui)*Math.sin(t*(2.4+5*(vui>.1))));G('vay',1+vui*1.3);
 gl.uniform2f(U.sq,o.sx??1,o.sy??1);G('loe',o.loe||0);G('mo',1);G('sang',.35+.65*Math.sin(t*2.4)**2+vui*.5);gl.uniform3f(U.mau,...(o.mau||[1,1,1]));
 const L=(m,lop,v)=>{gl.bindTexture(gl.TEXTURE_2D,TX[g.k+m]);G('lop',lop);if(v)gl.uniform2f(U.vai,...v);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,0)};
 L('soi',0,[0,1]); if(o.nham)L('mi',0); if(S.mac.ao)L('ao',1,g.vai); if(S.mac.khan)L('khan',1.1,g.khan); if(S.mac.non)L('non',0);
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
 const dong=th||nhay>0||vui>0||hat.length||set_.length||vong.length||Math.abs(1-co.v)>.002;
 if(document.hidden||W<2||!TX[GD[S.gd].k+'soi']){last=now;return} if(now-last<(tinh&&!dong?900:ngu&&!dong?160:bang||dong?14:38))return; const _t=performance.now();
 const dt=Math.min((now-last)/1000,.17);last=now;const t=tinh?0:(now-t0)/1000,g=GD[S.gd];
 if(goc){buon=Math.max(0,buon-dt);yen+=dt;nhinD=ngu?.10:buon?.13:-.01;if(yen>45&&!bang)ngu=true}
 nhin+=(nhinD-nhin)*(1-Math.exp(-dt*6));vui=Math.max(0,vui-dt*.55);
 // lo xo co gian khi moi tien hoa
 co.vt+=((1-co.v)*170-co.vt*13)*dt;co.v+=co.vt*dt;
 chop-=dt;if(chop<-.13)chop=2+Math.random()*3.5;
 let o={sx:1,sy:1,ti:co.v,nham:ngu||!tinh&&chop<0||nhay>0&&nhay<.55&&vui>.6}, cao=0;
 if(nhay>0){nhay=Math.max(0,nhay-dt*1.5);const q=1-nhay,z=q<.18?0:q<.78?Math.sin((q-.18)/.6*Math.PI):0,e=q<.18?Math.sin(q/.18*Math.PI/2):q>.78?Math.sin((1-q)/.22*Math.PI):0;cao=z*H*.09;o.dy=-cao;o.sy=1-.09*e+.035*z;o.sx=1+.07*e-.02*z}
 let ve2=g,loe=0,toi=0,lo=0;
 if(th){ // canh tien hoa
  th.t+=dt;const T=th.t,moi=GD[th.den];
  if(T<1.5){const q=T/1.5;loe=q*q;toi=q*.72;o.dx=(Math.random()-.5)*7*q;o.ti=1-.05*q;if(Math.random()<.35+.4*q){const a=Math.random()*6.28,[cx,cy]=man(g,g.giua,g.chan-g.cao*.5),R=Math.max(W,H)*.42;hat.push({x:cx+Math.cos(a)*R,y:cy+Math.sin(a)*R,tx:cx,ty:cy,d:.7,m:.7,r:3,c:'#fff',hut:1})}}
  else if(T<3.3){const q=(T-1.5)/1.8,pha=Math.floor(3+22*q*q);loe=1;toi=.72;const l=pha%2;ve2=l?moi:g;const s1=tile(g)*g.cao,s2=tile(moi)*moi.cao,m=s1+(s2-s1)*Math.min(1,q*1.1);o.ti=m/(l?s2:s1);if(Math.random()<.25){const[x,y]=man(g,g.giua,g.chan-g.cao*.4);const a=Math.random()*6.28,R=Math.min(W,H)*.45;phong(x,y,x+Math.cos(a)*R,y+Math.sin(a)*R,3)}}
  else{ if(!th.doi){th.doi=1;S.gd=th.den;ve2=moi;co={v:.8,vt:5};luu();hien();const[x,y]=man(moi,moi.giua,moi.chan-moi.cao*.5);no(x,y,90,430,PET[ST.pet].hat,['','lua','la'][ST.pet]);for(let i=0;i<3;i++)vong.push({x,y,r:10,d:1+i*.18,m:1+i*.18});for(let i=0;i<9;i++){const a=i/9*6.28;phong(x,y,x+Math.cos(a)*W*.55,y+Math.sin(a)*W*.55,4,.5)}rung=1;vui=1.4;bao('Tiến hóa thành '+moi.ten+'!',3200)}
   const q=Math.min(1,(T-3.3)/1.1);loe=(1-q)**2;toi=.72*(1-q);lo=Math.max(0,1-(T-3.3)*3.2);if(q>=1){th=null;nhay=1;hien()} }
 }
 $('toi').style.opacity=toi;$('loe').style.opacity=lo;
 if(rung>0){rung=Math.max(0,rung-dt*2);o.dx=(o.dx||0)+(Math.random()-.5)*14*rung}
 // bong do
 b.clearRect(0,0,W,H);{const s=tile(ve2)*(o.ti??1),r=ve2.rong*.42*s*(1-cao/H*2),x=W/2,y=chanY()-ve2.cao*.02*s;b.save();b.translate(x,y);b.scale(1,.15);const q=b.createRadialGradient(0,0,0,0,0,r*1.15);q.addColorStop(0,'rgba(60,25,50,.55)');q.addColorStop(.6,'rgba(60,25,50,.32)');q.addColorStop(1,'rgba(60,25,50,0)');b.fillStyle=q;b.beginPath();b.arc(0,0,r*1.15,0,7);b.fill();b.restore()}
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
 /* máy vẽ chậm liên tục thì chuyển sang đứng yên */
 const _c=performance.now()-_t;cham=cham*.95+_c*.05;if(!tinh&&!bang&&cham>14)tinh=true;
}

/* ---------- lưu (theo tài khoản) ---------- */
function docLuu(uid){khoa='thu-cung:'+(uid||'khach');let o=null;try{o=JSON.parse(localStorage.getItem(khoa))}catch(e){}
 ST=o?{pet:PET[o.pet]?o.pet:0,an:o.an?1:0,gid:o.gid,ds:PET.map((_,i)=>gop(o.ds&&o.ds[i]))}:{pet:0,an:0,ds:PET.map(moiS)};S=ST.ds[ST.pet];GD=PET[ST.pet].gd;TX={};hien()}
function luu(){ST.ds[ST.pet]=S;try{localStorage.setItem(khoa,JSON.stringify(ST))}catch(e){}}
/* ---------- cấp và tiến hóa ---------- */
const duoc=()=>S.gd<2&&S.cap>=CAN[S.gd];
function thuc(){yen=0;ngu=false}
let hb=0;const loi=nut.querySelector('.tc-loi');
function bao(s,ms){ if(bang)return; if(document.body.classList.contains('tc-ria')){loi.textContent=s;loi.classList.add('hien');clearTimeout(hb);hb=setTimeout(()=>loi.classList.remove('hien'),ms||2600)}
 else{const P=window.PBG;if(!ST.an&&P&&P.toast)P.toast(s,ms||2600)} }
function them(x){S.xp+=x;let l=false;while(S.xp>=XPC){S.xp-=XPC;S.cap++;l=true}luu();hien();return l}
function mung(){vui=1;if(!tinh){nhay=nhay||1;const g=GD[S.gd],[x,y]=man(g,g.dau[0],g.dau[1]-g.cao*.12);no(x,y,18,W*.55,PET[ST.pet].hat,'')}}
/* ván vừa xong: thắng người thật 60 điểm (đúng 1 cấp), thắng máy 30, thua vẫn được 10 */
function hetVan(o){thuc();const d=o.win?(o.online?60:30):10,len=them(d);
 if(o.win)mung();else buon=4;
 const T=PET[ST.pet].gd[S.gd].ten;
 bao(duoc()?T+' tiến hóa được rồi! Chạm vào pet nhé.':len?T+' lên cấp '+S.cap+'!':o.win?T+' +'+d+' điểm':T+': Ván sau gỡ lại nhé! +'+d+' điểm',3400)}
async function tienHoa(){if(th||!duoc()||dangDoi)return;dangDoi=true;hien();try{await giai(ST.pet,S.gd+1);napTX();if(tinh){S.gd++;luu();hien()}else{th={t:0,den:S.gd+1};nhay=0;hien()}}catch(e){const P=window.PBG;P&&P.toast&&P.toast('Mạng yếu, chưa tải được hình. Thử lại nhé.',2600)}finally{dangDoi=false;hien()}}
function hien(){const g=GD[S.gd],d=duoc();$('ten').textContent=g.ten;$('mota').textContent=g.mota;$('lv').textContent='Cấp '+S.cap;$('diem').textContent=S.xp+' / '+XPC+' điểm';$('xp').style.width=S.xp/XPC*100+'%';
 $('tien').disabled=!d||!!th||dangDoi;$('tien').textContent=th?'Đang tiến hóa...':S.gd===2?'Đã tiến hóa hết':d?'Tiến hóa thành '+GD[S.gd+1].ten:'Cần cấp '+CAN[S.gd]+' để tiến hóa';
 $('an').textContent=ST.an?'Hiện pet trong ván':'Ẩn pet trong ván';
 $('loai').querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-pressed',i===ST.pet);b.disabled=!!th});$('do').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',!!S.mac[DO[i][0]]))}
$('loai').innerHTML=PET.map(p=>`<button type="button">${p.ten}</button>`).join('');$('do').innerHTML=DO.map(d=>`<button type="button">${d[1]}</button>`).join('');
$('loai').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>doiPet(i));
$('do').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{S.mac[DO[i][0]]^=1;if(!tinh)nhay=nhay||1;vui=Math.max(vui,.7);luu();hien()});
$('tien').onclick=tienHoa;
/* ---------- mở, đóng bảng: cùng một khung vẽ chuyển qua lại ---------- */
const mo=()=>{if(bang)return;bang=true;thuc();loi.classList.remove('hien');kh.appendChild(san);hop.hidden=false;nut.hidden=true;hien();khoiDong()};
const dong=()=>{if(!bang||th)return;bang=false;hop.hidden=true;nut.appendChild(san);$('toi').style.opacity=$('loe').style.opacity=0;hat=[];set_=[];vong=[];dat()};
nut.onclick=mo;$('dong').onclick=dong;hop.addEventListener('click',e=>{if(e.target===hop)dong()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&bang)dong()});
$('an').onclick=()=>{ST.an=ST.an?0:1;luu();hien();dong()};
/* ---------- chỗ đứng ---------- */
let KHUNG='',dangVan=false,cu='',rf=0;
function dat(){const kb=KHUNG&&document.querySelector(KHUNG),B=document.body.classList;if(!kb||!dangVan){if(!bang){nut.hidden=true;dung()}return}
 B.toggle('tc-an',!!ST.an);const r=kb.getBoundingClientRect(),le=innerWidth-r.right,ria=!ST.an&&le>=124&&innerHeight>=480;B.toggle('tc-ria',ria);
 if(bang)return;if(ST.an){nut.hidden=true;dung();return}
 let x,y,w,h;if(ria){w=h=Math.round(Math.min(150,le-14));x=r.right+(le-w)/2;y=innerHeight-h-12}
 else{const o=kb.querySelector('.tc-o');if(!o){nut.hidden=true;dung();return}const q=o.getBoundingClientRect();if(q.width<20||q.height<20){nut.hidden=true;dung();return}x=q.left;y=q.top;w=q.width;h=q.height}
 const k=[x,y,w,h].map(Math.round).join();if(k!==cu){cu=k;const s=nut.style;s.left=Math.round(x)+'px';s.top=Math.round(y)+'px';s.width=Math.round(w)+'px';s.height=Math.round(h)+'px'}
 nut.hidden=false;khoiDong()}
const datSau=()=>{if(rf)return;rf=requestAnimationFrame(()=>{rf=0;dat()})};
addEventListener('resize',datSau);if(window.visualViewport)visualViewport.addEventListener('resize',datSau);
/* ---------- khởi động muộn, dừng khi không thấy ---------- */
let dangNap=false,hong=0;
function dung(){chay=false;cancelAnimationFrame(vong1)}
async function khoiDong(){if(!gl||hong>2){if(!bang)nut.hidden=true;return}
 if(!TX[GD[S.gd].k+'soi']&&!dangNap){dangNap=true;try{await giai(ST.pet,S.gd);if(!n)dungGL();napTX()}catch(e){hong++}dangNap=false}
 if(!chay&&(bang||!nut.hidden)){chay=true;last=performance.now();cancelAnimationFrame(vong1);vong1=requestAnimationFrame(khung)}}
if(gl){cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>{TX={};n=0;dungGL();napTX()})}
/* ---------- nghe kết quả ván từ core/table.js qua PBG.onState ---------- */
let phaTruoc=null,luotTruoc='';
function nghe(o){try{const uid=(window.PBG.user&&window.PBG.user.uid)||'';if('thu-cung:'+(uid||'khach')!==khoa)docLuu(uid);
 const V=o.S;dangVan=!!V&&o.ME>=0;if(V&&o.ME>=0){const ME=o.ME,ph=V.over?'over':V.phase,ds=V.seats||[];
  if(ph==='over'&&phaTruoc&&phaTruoc!=='over'&&(V.gid==null||V.gid!==ST.gid)){ST.gid=V.gid;const win=V.winner===ME||(Array.isArray(V.winners)&&V.winners.includes(ME));hetVan({win,online:o.mode!=='local'&&!ds.every((p,i)=>i===ME||p.bot)})}
  phaTruoc=ph;const lk=ph+':'+V.cur;if(lk!==luotTruoc){luotTruoc=lk;if(V.cur===ME)thuc()}}
 else phaTruoc=null;datSau()}catch(e){console.warn('[thu cung]',e)}}
function noi(){const P=window.PBG;if(!P||!P.onState)return false;if(!P.onState._tc){const cu0=P.onState;P.onState=function(o){const kq=cu0.apply(this,arguments);nghe(o);return kq};P.onState._tc=1}return true}
window.ThuCung={gan(o){KHUNG=o&&o.khung||'';docLuu('');const len=()=>{document.body.append(nut,hop)};if(document.body)len();else addEventListener('DOMContentLoaded',len);
  if(!noi()){let i=0;const h=setInterval(()=>{if(noi()||++i>200)clearInterval(h)},150)}},mo,dong,_thu:()=>({ST,tinh,cham,ngu,chay,hong,th:!!th})};
})();
