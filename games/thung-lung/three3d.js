/* ===================================================================
   THUNG LŨNG HÒA SẮC — BÀN CHƠI 3D (Three.js)
   Sa bàn thiên nhiên thu nhỏ: mỗi ô lục giác là một vật thể 3D độc lập,
   mảnh đất xếp chồng đúng số tầng, cây/núi/nhà/nước/đồng có mô hình riêng.

   Nguyên tắc:
   - Logic trò chơi nằm ở game.js, file này CHỈ vẽ. Không đụng luật.
   - Chỉ dựng lại ô nào thực sự đổi (so chữ ký từng ô), không dựng lại cả cảnh.
   - Chỉ render khi có thay đổi hoặc đang chạy hoạt ảnh — cảnh đứng yên thì CPU nghỉ.
   - Mô hình trang trí luôn nằm gọn trong bán kính ô, không lấn ô bên cạnh.
=================================================================== */
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

/* ---------- hằng số hình học ---------- */
const R  = 1;      // bán kính ô lục giác
const TH = 0.19;   // độ dày một mảnh đất
const RT = R*0.93; // bán kính mảnh đất (chừa khe)

/* màu mảnh đất — giữ đúng màu nhận diện của bản 2D */
const COL = { b:0x3f8fd0, g:0x9a9aa3, n:0x8a5c35, v:0x56a63c, y:0xeab824, r:0xd0533e };
const COL_DARK = { b:0x2a6ba3, g:0x72727a, n:0x63401f, v:0x3a7d28, y:0xbd8c0f, r:0xa23624 };

/* ---------- kho hình & chất liệu dùng chung (tái sử dụng, không tạo lại) ---------- */
const GEO = {}, MAT = {};
function geo(key, make){ return GEO[key] || (GEO[key] = make()); }
function mat(key, make){ return MAT[key] || (MAT[key] = make()); }

function hexGeo(r, h){
  const g = new THREE.CylinderGeometry(r, r*0.985, h, 6, 1);
  g.rotateY(Math.PI/2);          // lục giác nằm ngang (đỉnh hướng +X) khớp lưới odd-q
  return g;
}
const std = (c, o={}) => new THREE.MeshStandardMaterial(Object.assign({color:c, roughness:.78, metalness:0}, o));

/* ---------- 26 con vật + 10 thì thầm: hình dáng và màu ---------- */
/* f = kiểu dáng dựng hình, c = màu chính, c2 = màu phụ */
const ANI = {
  ech:{f:'frog',c:0x62ad4b},            vit:{f:'bird',c:0xf2f0e6,c2:0xe8a01c},
  rua:{f:'turtle',c:0x4f8c57},          co:{f:'wader',c:0xfaf7ee,c2:0xd9a227},
  tho:{f:'bunny',c:0xe8ded0},           cuu:{f:'sheep',c:0xf5f1e6},
  nai:{f:'deer',c:0xb3794a},            cu:{f:'owl',c:0xa07a52},
  soc:{f:'squirrel',c:0xc2662d},        gau:{f:'bear',c:0x6b4a32},
  de:{f:'goat',c:0xd8cdbb},             bang:{f:'raptor',c:0x7a5a38,c2:0xf0e6d2},
  cao:{f:'fox',c:0xdd7a2a,c2:0xf5efe4}, meo:{f:'cat',c:0x8a8f99},
  raica:{f:'otter',c:0x8a5f3a},         boica:{f:'kingfisher',c:0x2f86c4,c2:0xe08a3a},
  haily:{f:'beaver',c:0x7a4f2e},        ong:{f:'bee',c:0xf0c419,c2:0x2b2b2b},
  nhim:{f:'hedgehog',c:0x7d6a55},     lon:{f:'boar',c:0x5e4636},
  goken:{f:'woodpecker',c:0x2f2f33,c2:0xd63b2a}, soi:{f:'wolf',c:0x8b9099},
  ngua:{f:'horse',c:0x9a6a3c},          chuot:{f:'mouse',c:0xa8a29a},
  doi:{f:'bat',c:0x4a4350},             bo:{f:'cow',c:0xf0ece2,c2:0x3a3330},
  domdom:{f:'bug',c:0xd9e06a},          buom:{f:'butterfly',c:0xe87fb0},
  ocsen:{f:'snail',c:0xc9a06a},         chuonchuon:{f:'dragonfly',c:0x59c9c4},
  borua:{f:'ladybug',c:0xd63b2a,c2:0x2b2b2b}, demen:{f:'bug',c:0x6a8f3a},
  sau:{f:'worm',c:0x8fc24a},            nhen:{f:'spider',c:0x4a4350},
  cua:{f:'crab',c:0xd4592f},            chimse:{f:'bird',c:0xa98a62}
};

/* ---------- dựng con vật low-poly theo kiểu dáng ----------
   Mỗi con cao khoảng 0.5 đơn vị, luôn nằm gọn trong ô. */
function animalModel(kind){
  const d = ANI[kind] || {f:'bunny', c:0xcccccc};
  const c = d.c, c2 = d.c2 != null ? d.c2 : d.c;
  const g = new THREE.Group();
  const M  = mat('a'+c,  () => std(c,  {roughness:.62}));
  const M2 = mat('a'+c2, () => std(c2, {roughness:.62}));
  const MD = mat('adark', () => std(0x2e2a28, {roughness:.5}));
  const sph = (r, s=8) => geo('s'+r+'_'+s, () => new THREE.SphereGeometry(r, s, Math.max(6,s-2)));
  const box = (w,h,dp) => geo('b'+w+'_'+h+'_'+dp, () => new THREE.BoxGeometry(w,h,dp));
  const cyl = (r1,r2,h,s=7) => geo('c'+r1+'_'+r2+'_'+h+'_'+s, () => new THREE.CylinderGeometry(r1,r2,h,s));
  const cone= (r,h,s=7) => geo('k'+r+'_'+h+'_'+s, () => new THREE.ConeGeometry(r,h,s));
  const add = (gm, m, x,y,z, sx,sy,sz, rx,ry,rz) => {
    const o = new THREE.Mesh(gm, m); o.position.set(x,y,z);
    if (sx!=null) o.scale.set(sx, sy==null?sx:sy, sz==null?sx:sz);
    if (rx) o.rotation.x = rx; if (ry) o.rotation.y = ry; if (rz) o.rotation.z = rz;
    o.castShadow = true; g.add(o); return o;
  };
  const legs = (y, dx, dz, h, r, m) => { [[-dx,-dz],[dx,-dz],[-dx,dz],[dx,dz]].forEach(([x,z]) => add(cyl(r,r,h,5), m||M, x, y, z)); };
  const eyes = (y, dx, z, r) => { [-dx,dx].forEach(x => add(sph(r,6), MD, x, y, z)); };

  switch (d.f){
    case 'bunny': case 'mouse': case 'squirrel': case 'cat': case 'fox': {
      add(sph(.17,8), M, 0,.19,0, 1.15,1,1.35);                 // thân
      add(sph(.115,8), M, 0,.3,.15);                             // đầu
      eyes(.33,.055,.245,.022);
      if (d.f==='bunny'){ [-.05,.05].forEach(x => add(cone(.035,.17,5), M, x,.44,.12, 1,1,1, .12)); }
      else if (d.f==='cat' || d.f==='fox'){ [-.07,.07].forEach(x => add(cone(.045,.075,4), d.f==='fox'?M:M, x,.39,.16)); }
      else { [-.075,.075].forEach(x => add(sph(.045,6), M, x,.37,.13)); }
      if (d.f==='squirrel') add(sph(.1,7), M, 0,.3,-.2, .7,1.5,.7);
      else if (d.f==='fox') add(cyl(.045,.02,.26,6), M2, 0,.2,-.24, 1,1,1, 1.15);
      else add(cyl(.028,.012,.2,5), M, 0,.22,-.22, 1,1,1, 1.0);
      legs(.07,.08,.08,.14,.032);
      break; }
    case 'bear': case 'boar': case 'wolf': case 'horse': case 'cow': case 'deer': case 'goat': case 'sheep': case 'otter': case 'beaver': {
      const big = (d.f==='bear'||d.f==='horse'||d.f==='cow');
      add(sph(big?.2:.175,8), M, 0,.22,0, 1.3,1,1.55);
      add(sph(big?.125:.105,8), M, 0,.32,.21, 1,1,1.15);
      eyes(.35,.06,.3,.022);
      if (d.f==='sheep'){ add(sph(.21,7), M, 0,.26,-.02, 1.15,1.05,1.3); add(sph(.1,7), mat('shf',()=>std(0x4a4238,{roughness:.7})), 0,.32,.22); }
      if (d.f==='deer'){ [-.06,.06].forEach(x => { add(cyl(.016,.01,.17,4), M2||M, x,.44,.19, 1,1,1, .2); add(cyl(.013,.008,.1,4), M, x*1.7,.5,.17, 1,1,1, .5, 0, x>0?-.5:.5); }); }
      if (d.f==='goat'){ [-.05,.05].forEach(x => add(cyl(.02,.008,.14,4), mat('horn',()=>std(0x9a8c70,{roughness:.6})), x,.42,.19, 1,1,1, -.5)); }
      if (d.f==='cow'){ [-.07,.07].forEach(x => add(cyl(.018,.008,.1,4), mat('horn2',()=>std(0xe8e0cf,{roughness:.6})), x,.4,.2, 1,1,1, 0,0, x>0?-.9:.9)); add(sph(.08,6), M2, .06,.24,.12, 1,.6,1); }
      if (d.f==='boar'){ [-.05,.05].forEach(x => add(cone(.02,.07,4), mat('tusk',()=>std(0xf0e8d8,{roughness:.5})), x,.29,.3, 1,1,1, -2.4)); }
      if (d.f==='horse'){ add(cyl(.05,.03,.16,6), M, 0,.36,.1, 1,1,1, .7); add(cyl(.03,.012,.22,5), M, 0,.26,-.24, 1,1,1, .9); }
      if (d.f==='wolf'){ [-.06,.06].forEach(x => add(cone(.04,.08,4), M, x,.4,.19)); add(cyl(.04,.018,.24,5), M, 0,.24,-.26, 1,1,1, 1.0); }
      if (d.f==='otter' || d.f==='beaver'){ add(box(.16,.04,.22), M, 0,.14,-.26); }
      if (d.f==='bear'){ [-.075,.075].forEach(x => add(sph(.05,6), M, x,.4,.17)); }
      legs(.08,.1,.11,.16,.038);
      break; }
    case 'bird': case 'kingfisher': case 'woodpecker': case 'wader': case 'raptor': case 'owl': {
      const tall = (d.f==='wader');
      add(sph(.16,8), M, 0,tall?.3:.22,0, 1,1.1,1.35);
      add(sph(d.f==='owl'?.13:.1,8), M, 0,tall?.48:.36,.1);
      add(cone(.035,.14,5), M2, 0,tall?.47:.35,.22, 1,1,1, 1.57);  // mỏ
      eyes(tall?.5:.38,.05,.17,d.f==='owl'?.035:.024);
      [-1,1].forEach(s => add(sph(.09,7), M, s*.14,.24,0, .45,1,1.25, 0,0, s*.25)); // cánh
      add(cone(.08,.16,5), M, 0,.2,-.2, 1,1,1, -1.2);
      if (tall) legs(.12,.045,.0,.24,.02); else legs(.06,.06,.03,.12,.022);
      if (d.f==='raptor') [-1,1].forEach(s => add(cone(.05,.1,4), M, s*.17,.33,.02, 1,1,1, 0,0, s*1.1));
      break; }
    case 'frog': {
      add(sph(.18,8), M, 0,.16,0, 1.2,.85,1.15);
      add(sph(.12,8), M, 0,.24,.14, 1.1,.85,1);
      [-.07,.07].forEach(x => { add(sph(.05,7), mat('fe',()=>std(0xf4e9b8,{roughness:.4})), x,.33,.12); add(sph(.026,6), MD, x,.35,.15); });
      [-1,1].forEach(s => add(sph(.07,6), M, s*.17,.1,-.08, 1,.7,1.5));
      break; }
    case 'turtle': {
      add(sph(.21,9), mat('shell',()=>std(0x4a7a3f,{roughness:.6})), 0,.13,0, 1,.62,1.05);
      add(sph(.2,8), mat('shellb',()=>std(0xc9b184,{roughness:.8})), 0,.1,0, .98,.3,1.02);
      add(sph(.075,7), M, 0,.14,.22);
      eyes(.17,.04,.27,.02);
      [[-.14,.14],[.14,.14],[-.14,-.14],[.14,-.14]].forEach(([x,z]) => add(sph(.05,6), M, x,.08,z, 1.2,.6,1));
      break; }
    case 'crab': {
      add(sph(.19,8), M, 0,.12,0, 1.25,.6,1);
      [-1,1].forEach(s => { add(sph(.07,6), M, s*.22,.13,.12, 1.1,.8,1); add(cyl(.02,.02,.1,5), M, s*.16,.12,.07, 1,1,1, 0,0, s*1.2); });
      [-.06,.06].forEach(x => { add(cyl(.016,.016,.07,5), M, x,.2,.06); add(sph(.028,6), MD, x,.25,.06); });
      [-1,1].forEach(s => [0,1,2].forEach(i => add(cyl(.014,.01,.09,4), M, s*.17,.07,-.02-i*.07, 1,1,1, 0,0, s*.9)));
      break; }
    case 'snail': {
      add(sph(.1,8), M, 0,.1,.06, 1.5,.7,1.3);
      const sh = add(cyl(.14,.14,.09,10), mat('snsh',()=>std(0xb07a3a,{roughness:.5})), 0,.16,-.06, 1,1,1, 0,0,1.57);
      add(cyl(.085,.085,.1,10), mat('snsh2',()=>std(0xd8a96a,{roughness:.5})), 0,.16,-.06, 1,1,1, 0,0,1.57);
      [-.035,.035].forEach(x => { add(cyl(.01,.008,.1,4), M, x,.2,.14); add(sph(.018,6), MD, x,.25,.15); });
      break; }
    case 'worm': {
      [0,1,2,3].forEach(i => add(sph(.075-i*.008,7), M, 0,.09+Math.sin(i*1.1)*.03,.11-i*.085));
      eyes(.13,.03,.17,.016);
      break; }
    case 'spider': {
      add(sph(.13,8), M, 0,.14,-.04, 1,.85,1.2);
      add(sph(.075,7), M, 0,.14,.12);
      [-1,1].forEach(s => [0,1,2,3].forEach(i => add(cyl(.012,.008,.17,4), M, s*.1,.13,.06-i*.06, 1,1,1, 0,0, s*1.05)));
      eyes(.17,.03,.17,.016);
      break; }
    case 'bee': case 'bug': case 'ladybug': case 'butterfly': case 'dragonfly': {
      const wing = mat('wing', () => new THREE.MeshStandardMaterial({color:0xffffff, roughness:.25, transparent:true, opacity:.5, side:THREE.DoubleSide}));
      if (d.f==='butterfly'){
        add(cyl(.028,.02,.2,6), MD, 0,.2,0, 1,1,1, 1.57);
        [-1,1].forEach(s => { add(sph(.1,7), M, s*.11,.23,.05, 1,.1,1.1); add(sph(.075,7), M, s*.1,.22,-.09, 1,.1,1); });
      } else if (d.f==='dragonfly'){
        add(cyl(.03,.014,.3,6), M, 0,.2,-.04, 1,1,1, 1.57);
        add(sph(.055,7), M, 0,.2,.14);
        [-1,1].forEach(s => [0,-.09].forEach(z => add(sph(.1,6), wing, s*.11,.23,.07+z, 1,.06,.45)));
      } else {
        add(sph(.115,8), M, 0,.18,-.02, 1,.9,1.3);
        if (d.f==='bee'){ [-.05,.05].forEach(z => add(cyl(.105,.105,.035,8), MD, 0,.18,z, 1,1,1, 1.57)); }
        if (d.f==='ladybug'){ add(sph(.115,8), M, 0,.19,-.02, 1.01,.92,1.31); [[-.05,.03],[.05,.03],[-.045,-.07],[.045,-.07]].forEach(([x,z]) => add(sph(.028,6), MD, x,.27,z, 1,.3,1)); }
        add(sph(.065,7), MD, 0,.18,.12);
        [-.03,.03].forEach(x => add(cyl(.008,.006,.08,4), MD, x,.24,.14, 1,1,1, -.4));
        [-1,1].forEach(s => add(sph(.1,6), wing, s*.09,.24,-.03, 1,.05,.5, 0,0, s*.2));
      }
      break; }
    case 'bat': {
      add(sph(.1,8), M, 0,.22,0, 1,1.2,1);
      add(sph(.07,7), M, 0,.34,.04);
      [-.05,.05].forEach(x => add(cone(.04,.09,4), M, x,.42,.02));
      eyes(.36,.035,.09,.018);
      [-1,1].forEach(s => { add(sph(.14,6), M, s*.17,.24,-.02, 1,.08,.7, 0,0, s*.3); add(sph(.09,6), M, s*.3,.26,-.04, 1,.07,.5, 0,0, s*.5); });
      break; }
    case 'hedgehog': {
      add(sph(.17,8), M, 0,.16,0, 1.15,.9,1.3);
      add(sph(.09,7), mat('hhf',()=>std(0xd9cbb4,{roughness:.7})), 0,.17,.17);
      eyes(.2,.04,.23,.02);
      for (let i=0;i<14;i++){ const a=i/14*Math.PI*2, rr=.13; add(cone(.022,.1,4), MD, Math.cos(a)*rr, .25+Math.sin(i)*.02, Math.sin(a)*rr*1.1-.03, 1,1,1, -.3+Math.sin(a)*.4, 0, Math.cos(a)*.5); }
      break; }
    default: {
      add(sph(.17,8), M, 0,.2,0, 1.2,1,1.3);
      add(sph(.1,8), M, 0,.3,.14);
      eyes(.33,.05,.22,.022);
      legs(.07,.085,.09,.14,.032);
    }
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

/* ---------- trang trí địa hình: luôn nằm trong bán kính ô ---------- */
/* rnd cố định theo khoá ô để mỗi ô có dáng riêng nhưng KHÔNG đổi giữa các lần vẽ */
function seeded(key){ let h=2166136261; for (let i=0;i<key.length;i++){ h^=key.charCodeAt(i); h=Math.imul(h,16777619); } return () => { h^=h<<13; h^=h>>>17; h^=h<<5; return ((h>>>0)%10000)/10000; }; }

function decoTree(trunks, key){
  /* cây: thân gỗ cao theo số mảnh nâu, tán lá hình nón nhiều tầng */
  const g = new THREE.Group(), rnd = seeded(key);
  const Mt = mat('trunk', () => std(0x6b4524, {roughness:.9}));
  const Ml = mat('leaf',  () => std(0x4f9a35, {roughness:.85}));
  const Ml2= mat('leaf2', () => std(0x3f8029, {roughness:.85}));
  const hT = .20 + trunks*.21;
  const tr = new THREE.Mesh(geo('tk'+trunks, () => new THREE.CylinderGeometry(.075,.10,hT,6)), Mt);
  tr.position.y = hT/2; tr.castShadow = true; g.add(tr);
  const lv = [[.40,.36,0],[.32,.31,.25],[.22,.26,.46]];
  lv.forEach((p,i) => {
    const c = new THREE.Mesh(geo('lf'+i, () => new THREE.ConeGeometry(p[0], p[1], 7)), i===1?Ml2:Ml);
    c.position.set((rnd()-.5)*.05, hT + p[2] + p[1]/2 - .03, (rnd()-.5)*.05);
    c.rotation.y = rnd()*2; c.castShadow = true; g.add(c);
  });
  /* cành nhỏ */
  if (trunks >= 2){ const b = new THREE.Mesh(geo('br', () => new THREE.CylinderGeometry(.022,.03,.17,5)), Mt);
    b.position.set(.08, hT*.62, .03); b.rotation.z = -.8; b.castShadow = true; g.add(b); }
  return g;
}

function decoRocks(n, key){
  /* núi: các khối đá tự nhiên, cao dần theo số tầng */
  const g = new THREE.Group(), rnd = seeded(key);
  const M = mat('rock', () => std(0x8f8f99, {roughness:.95, flatShading:true}));
  const M2= mat('rock2',() => std(0xaeaeb8, {roughness:.95, flatShading:true}));
  const cnt = 2 + n;
  for (let i=0;i<cnt;i++){
    const s = .21 + rnd()*.13 + n*.04;
    const r = new THREE.Mesh(geo('ico'+(i%3), () => new THREE.IcosahedronGeometry(1, 0)), i%2?M2:M);
    const a = i/cnt*Math.PI*2 + rnd();
    const dist = i===0 ? 0 : .22 + rnd()*.17;
    r.position.set(Math.cos(a)*dist, s*(i===0?.72:.5), Math.sin(a)*dist);
    r.scale.set(s*1.15, s*(i===0?1.35:.85), s*1.1);
    r.rotation.set(rnd()*.5, rnd()*3, rnd()*.4);
    r.castShadow = true; g.add(r);
  }
  /* chóp tuyết khi núi cao nhất */
  if (n >= 3){ const sn = new THREE.Mesh(geo('snow', () => new THREE.ConeGeometry(.17,.18,6)), mat('snowm', () => std(0xf3f6fa,{roughness:.6})));
    sn.position.y = (.21+n*.04)*1.35 + .06; sn.castShadow = true; g.add(sn); }
  return g;
}

function decoHouse(key){
  /* công trình: nhà nhỏ thân sáng, mái đỏ, có ống khói */
  const g = new THREE.Group(), rnd = seeded(key);
  const Mw = mat('wall', () => std(0xf2e4c9, {roughness:.85}));
  const Mr = mat('roof', () => std(0xc0412f, {roughness:.8}));
  const Md = mat('door', () => std(0x7a4f2a, {roughness:.8}));
  const b = new THREE.Mesh(geo('hb', () => new THREE.BoxGeometry(.48,.34,.44)), Mw);
  b.position.y = .17; b.castShadow = true; g.add(b);
  const r = new THREE.Mesh(geo('hr', () => new THREE.ConeGeometry(.42,.30,4)), Mr);
  r.position.y = .49; r.rotation.y = Math.PI/4; r.castShadow = true; g.add(r);
  const d = new THREE.Mesh(geo('hd', () => new THREE.BoxGeometry(.12,.17,.02)), Md);
  d.position.set(0,.085,.2); g.add(d);
  const ch = new THREE.Mesh(geo('hc', () => new THREE.BoxGeometry(.08,.17,.08)), Mr);
  ch.position.set(.13,.45,-.08); ch.castShadow = true; g.add(ch);
  g.rotation.y = (rnd()-.5)*.7;
  return g;
}

function decoField(key){
  /* đồng ruộng: búi cỏ và bông lúa nhỏ */
  const g = new THREE.Group(), rnd = seeded(key);
  const M = mat('grass', () => std(0xc9a52a, {roughness:.9}));
  const M2= mat('grass2',() => std(0x9fb03a, {roughness:.9}));
  for (let i=0;i<7;i++){
    const a = i/7*Math.PI*2 + rnd()*.6, dist = .18 + rnd()*.42;
    const h = .1 + rnd()*.11;
    const c = new THREE.Mesh(geo('gt', () => new THREE.ConeGeometry(.035,1,4)), i%3?M:M2);
    c.position.set(Math.cos(a)*dist, h/2, Math.sin(a)*dist);
    c.scale.y = h; c.rotation.z = (rnd()-.5)*.5; c.castShadow = true; g.add(c);
  }
  return g;
}

function decoWater(key){
  /* nước: mặt nước hơi lõm, gợn sóng nhẹ (chỉ động khi bật hiệu ứng) */
  const g = new THREE.Group();
  const m = mat('water', () => new THREE.MeshStandardMaterial({color:0x4fa3df, roughness:.18, metalness:.12, transparent:true, opacity:.92}));
  const s = new THREE.Mesh(hexGeo(RT*.9, .035), m);
  s.position.y = .012; s.receiveShadow = true; g.add(s);
  const ring = new THREE.Mesh(geo('wr', () => new THREE.TorusGeometry(.3,.015,4,14)), mat('wrm', () => new THREE.MeshStandardMaterial({color:0xcfeaff, roughness:.3, transparent:true, opacity:.5})));
  ring.rotation.x = Math.PI/2; ring.position.y = .035; g.add(ring);
  g.userData.ripple = ring;
  return g;
}

function decoShrine(key){
  /* đền thánh: cột đá nhỏ có đỉnh phát sáng dịu */
  const g = new THREE.Group();
  const M = mat('shr', () => std(0xd9c9a8, {roughness:.7}));
  const p = new THREE.Mesh(geo('shp', () => new THREE.CylinderGeometry(.11,.15,.34,6)), M);
  p.position.y = .17; p.castShadow = true; g.add(p);
  const t = new THREE.Mesh(geo('sht', () => new THREE.OctahedronGeometry(.11,0)), mat('shg', () => new THREE.MeshStandardMaterial({color:0xffe9a8, emissive:0xffcc55, emissiveIntensity:.55, roughness:.3})));
  t.position.y = .46; g.add(t);
  return g;
}

/* ---------- toạ độ ô: lưới odd-q (cột lệch nửa ô) ---------- */
function hexPos(key){
  const p = key.split(','), c = +p[0], r = +p[1];
  return [ 1.5*R*c, Math.sqrt(3)*R*(r + (c&1 ? .5 : 0)) ];
}

/* ===================================================================
   TẠO KHUNG NHÌN 3D
=================================================================== */
export function create(host, opt){
  opt = opt || {};
  const QL = { low:0, med:1, high:2 };
  let q = QL[opt.quality] != null ? QL[opt.quality] : 1;

  const scene = new THREE.Scene();
  scene.background = null;

  const renderer = new THREE.WebGLRenderer({ antialias: q > 0, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const cv = renderer.domElement;
  cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;outline:none';
  host.appendChild(cv);

  const camera = new THREE.PerspectiveCamera(38, 1, .5, 200);

  /* ---------- ánh sáng: trời + mặt trời, bóng đổ mềm ---------- */
  const hemi = new THREE.HemisphereLight(0xdcefff, 0x6d5b43, .95);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff3dc, 1.55);
  sun.position.set(6, 11, 5);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xbcd8ff, .32);
  fill.position.set(-7, 5, -5);
  scene.add(fill);

  /* ---------- nền sa bàn ---------- */
  const deck = new THREE.Group(); scene.add(deck);
  const tiles = new THREE.Group(); deck.add(tiles);

  /* ---------- điều khiển camera ---------- */
  const controls = new OrbitControls(camera, cv);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = .09;
  controls.rotateSpeed = .75;
  controls.zoomSpeed = .9;
  controls.minPolarAngle = .12;
  controls.maxPolarAngle = 1.32;     // không cho chui xuống dưới sa bàn
  controls.minDistance = 5;
  controls.maxDistance = 26;
  controls.addEventListener('change', () => { need = true; kick(); });

  /* ---------- vòng render theo yêu cầu ---------- */
  let need = true, running = false, raf = 0, disposed = false;
  const anims = new Set();                 // hoạt ảnh đang chạy
  let waterOn = q >= 2, lastT = 0;
  const clock = new THREE.Clock();

  function kick(){ if (!running && !disposed){ running = true; raf = requestAnimationFrame(loop); } }
  function loop(){
    if (disposed) return;
    const dt = Math.min(.05, clock.getDelta()); lastT += dt;
    let busy = false;
    anims.forEach(fn => { if (fn(dt, lastT) === false) anims.delete(fn); else busy = true; });
    if (waterOn && ripples.length){ ripples.forEach((rg,i) => { const s = 1 + Math.sin(lastT*1.6 + i)*.13; rg.scale.set(s,1,s); rg.material.opacity = .34 + Math.sin(lastT*1.6+i)*.14; }); busy = true; }
    const moving = controls.update();
    if (need || busy || moving){ renderer.render(scene, camera); need = false; }
    if (busy || moving) raf = requestAnimationFrame(loop);
    else running = false;                  // cảnh đứng yên → dừng hẳn, không tốn CPU
  }
  const invalidate = () => { need = true; kick(); };

  /* ---------- kích thước ---------- */
  function resize(){
    const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, q === 0 ? 1 : q === 1 ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    if (autoFit) frameCamera(false);
    invalidate();
  }
  const ro = (typeof ResizeObserver !== 'undefined') ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(host); else window.addEventListener('resize', resize);

  function applyQuality(){
    renderer.shadowMap.enabled = q > 0;
    if (q > 0){
      renderer.shadowMap.type = q >= 2 ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
      sun.castShadow = true;
      const S = q >= 2 ? 2048 : 1024;
      sun.shadow.mapSize.set(S, S);
      sun.shadow.camera.near = 1; sun.shadow.camera.far = 40;
      sun.shadow.camera.left = -9; sun.shadow.camera.right = 9;
      sun.shadow.camera.top = 9;  sun.shadow.camera.bottom = -9;
      sun.shadow.bias = -0.0012; sun.shadow.normalBias = .02;
      sun.shadow.camera.updateProjectionMatrix();
    } else sun.castShadow = false;
    waterOn = q >= 2;
    resize();
  }

  /* ---------- bàn chơi: dựng lưới ô một lần ---------- */
  const cells = {};          // key -> {g, pick, sig, stack:[], deco, animal, hl}
  const ripples = [];
  let keys = [], dryList = [], cx = 0, cz = 0;

  const MAT_SLOT = mat('slot', () => std(0x8d7a5e, {roughness:.95}));
  const MAT_SLOT_D = mat('slotd', () => std(0xb09a76, {roughness:.95}));
  const MAT_PICK = new THREE.MeshBasicMaterial({visible:false});
  const MAT_HL  = new THREE.MeshBasicMaterial({color:0x6ddc6a, transparent:true, opacity:.55, side:THREE.DoubleSide});
  const MAT_HL2 = new THREE.MeshBasicMaterial({color:0xffd86b, transparent:true, opacity:.6, side:THREE.DoubleSide});

  function setBoard(keyList, dry){
    keys = keyList.slice(); dryList = dry || [];
    for (const k in cells){ deep(cells[k].g); tiles.remove(cells[k].g); }
    for (const k in cells) delete cells[k];
    ripples.length = 0;
    let minx=1e9,maxx=-1e9,minz=1e9,maxz=-1e9;
    keys.forEach(k => { const [x,z] = hexPos(k); minx=Math.min(minx,x); maxx=Math.max(maxx,x); minz=Math.min(minz,z); maxz=Math.max(maxz,z); });
    cx = (minx+maxx)/2; cz = (minz+maxz)/2;
    bRad = Math.hypot((maxx-minx)/2 + R, (maxz-minz)/2 + R);
    const hx = (maxx-minx)/2 + R*1.08, hz = (maxz-minz)/2 + R*1.08, hy = 1.35;
    corners = [];
    for (const sx of [-1,1]) for (const sy of [-.25,1]) for (const sz of [-1,1]) corners.push(new THREE.Vector3(sx*hx, sy*hy, sz*hz));
    controls.minDistance = Math.max(3.2, bRad*0.6);
    controls.maxDistance = bRad*4.6;

    /* khay nền dưới sa bàn */
    const pad = new THREE.Mesh(
      geo('pad', () => new THREE.BoxGeometry(maxx-minx + R*2.6, .32, maxz-minz + R*2.6)),
      mat('padm', () => std(0x5f4a33, {roughness:.95})));
    pad.position.set(0, -.3, 0); pad.receiveShadow = true; deck.add(pad);

    keys.forEach(k => {
      const [x,z] = hexPos(k);
      const g = new THREE.Group(); g.position.set(x - cx, 0, z - cz); tiles.add(g);
      /* ô trống: đĩa đất nhạt */
      const slot = new THREE.Mesh(hexGeo(RT, .12), dryList.indexOf(k) >= 0 ? MAT_SLOT_D : MAT_SLOT);
      slot.position.y = -.06; slot.receiveShadow = true; g.add(slot);
      /* Khối bắt chạm: cao đúng bằng chồng đất + một chút.
         Nếu để cao cố định, nhìn chếch sẽ bắt nhầm ô ở gần camera hơn. */
      const pick = new THREE.Mesh(geo('pk', () => new THREE.CylinderGeometry(RT*.99, RT*.99, 1, 6)), MAT_PICK);
      pick.scale.y = .5; pick.position.y = .15; pick.userData.key = k; g.add(pick);
      /* vòng gợi ý */
      const hl = new THREE.Mesh(hexGeo(RT*1.0, .045), MAT_HL);
      hl.visible = false; g.add(hl);
      cells[k] = { g, pick, hl, sig:'', nodes:[], deco:null, animal:null };
    });
    frameCamera();
    invalidate();
  }

  function deep(o){
    o.traverse(x => {
      if (x.isMesh){
        if (x.geometry && x.geometry.userData && x.geometry.userData.own) x.geometry.dispose();
        if (x.material && x.material.userData && x.material.userData.own) x.material.dispose();
      }
    });
  }

  /* ---------- dựng lại nội dung một ô ---------- */
  function buildCell(k, c, animate){
    const cell = cells[k]; if (!cell) return;
    cell.nodes.forEach(n => { cell.g.remove(n); deep(n); });
    cell.nodes = [];
    const st = (c && c.st) || [];
    const topY = st.length * TH;

    /* các mảnh đất xếp chồng — đĩa màu, thấy rõ số tầng */
    st.forEach((t, i) => {
      const m = mat('tok'+t, () => std(COL[t] != null ? COL[t] : 0x999999, {roughness:.72}));
      const d = new THREE.Mesh(hexGeo(RT - i*0.012, TH), m);
      d.position.y = i*TH + TH/2;
      d.castShadow = true; d.receiveShadow = true;
      /* viền dưới đậm cho rõ tầng */
      const rim = new THREE.Mesh(hexGeo(RT - i*0.012 + .012, TH*.26), mat('rim'+t, () => std(COL_DARK[t] != null ? COL_DARK[t] : 0x777777, {roughness:.85})));
      rim.position.y = i*TH + TH*.13;
      cell.g.add(d); cell.g.add(rim); cell.nodes.push(d, rim);
    });

    /* trang trí theo loại địa hình trên cùng */
    if (st.length){
      const top = st[st.length-1];
      let deco = null;
      if (top === 'v'){ deco = decoTree(st.length - 1, k); }
      else if (top === 'g'){ deco = decoRocks(st.length, k); }
      else if (top === 'r'){ deco = decoHouse(k); }
      else if (top === 'y'){ deco = decoField(k); }
      else if (top === 'b'){ deco = decoWater(k); if (deco.userData.ripple) ripples.push(deco.userData.ripple); }
      else if (top === 'n'){ /* thân gỗ trơ: không tán lá (đúng luật, 0 điểm) */
        deco = new THREE.Group();
        const st2 = new THREE.Mesh(geo('stump', () => new THREE.CylinderGeometry(.14,.17,.13,7)), mat('trunk', () => std(0x6b4524,{roughness:.9})));
        st2.position.y = .065; st2.castShadow = true; deco.add(st2);
      }
      if (deco){ deco.position.y = topY; cell.g.add(deco); cell.nodes.push(deco); }
    }
    if (c && c.sanct != null){ const s = decoShrine(k); s.position.y = topY; cell.g.add(s); cell.nodes.push(s); }

    /* con vật / thì thầm đậu lên trên */
    const akey = (c && c.a != null) ? (opt.animalKey ? opt.animalKey(c.a) : null) : null;
    const wkey = (c && c.w != null) ? (opt.whisperKey ? opt.whisperKey(c.w) : null) : null;
    [[akey, 1], [wkey, .66]].forEach(([kk, sc], idx) => {
      if (!kk) return;
      const m = animalModel(kk);
      m.scale.setScalar(sc);
      m.position.set(idx ? .3 : 0, topY + (st.length ? 0 : .02), idx ? -.28 : 0);
      m.rotation.y = -0.5 + (idx ? 1.2 : 0);
      cell.g.add(m); cell.nodes.push(m);
      /* xuất hiện mềm mại + thở nhẹ */
      const born = lastT; let t0 = 0;
      const base = m.position.y;
      const fn = (dt) => {
        t0 += dt;
        if (animate && t0 < .45){ const p = t0/.45, e = 1 - Math.pow(1-p, 3); m.scale.setScalar(sc*(.25 + .75*e)); m.position.y = base + (1-e)*.5; return true; }
        m.scale.setScalar(sc); m.position.y = base + Math.sin((lastT - born)*1.9 + idx)*.012;
        m.rotation.y += Math.sin((lastT - born)*.5)*dt*.12;
        return q > 0;        // đồ hoạ thấp: đứng yên hẳn
      };
      anims.add(fn);
    });

    cell.hl.position.y = topY + .035;
    { const Hp = topY + .5; cell.pick.scale.y = Hp; cell.pick.position.y = Hp/2 - .1; }
    if (animate && st.length){
      /* mảnh đất vừa đặt rơi nhẹ xuống đúng chỗ */
      const topNodes = cell.nodes.slice(-2 - (cell.nodes.length > 2 ? 1 : 0));
      const drop = cell.nodes.filter(n => n.position && n.position.y >= (st.length-1)*TH - .01);
      const dy = .55; let t0 = 0;
      drop.forEach(n => { n.userData.baseY = n.position.y; n.position.y += dy; });
      anims.add((dt) => {
        t0 += dt; const p = Math.min(1, t0/.26), e = 1 - Math.pow(1-p, 3);
        drop.forEach(n => { n.position.y = n.userData.baseY + dy*(1-e); });
        return p < 1;
      });
    }
    kick(); invalidate();
  }

  /* ---------- đồng bộ trạng thái: chỉ dựng lại ô thực sự đổi ---------- */
  function sig(c){
    if (!c) return '-';
    return (c.st || []).join('') + '|' + (c.a != null ? c.a : '') + '|' + (c.w != null ? c.w : '') + '|' + (c.sanct != null ? c.sanct : '') + '|' + (c.sp != null ? c.sp : '');
  }
  let first = true;
  function sync(board, hl, prev){
    let changed = 0;
    keys.forEach(k => {
      const c = board[k], s = sig(c), cell = cells[k];
      if (!cell) return;
      if (cell.sig !== s){ const grow = !first && (c && c.st ? c.st.length : 0) >= (cell.lastLen || 0); buildCell(k, c, !first); cell.sig = s; cell.lastLen = c && c.st ? c.st.length : 0; changed++; }
      const on = !!(hl && hl[k]);
      if (cell.hl.visible !== on){ cell.hl.visible = on; changed++; }
      if (on) cell.hl.material = MAT_HL;
    });
    first = false;
    if (changed) invalidate();
    return changed;
  }

  /* ---------- xem trước mảnh đất đang chọn ---------- */
  let ghost = null, ghostKey = null;
  function preview(k, t){
    if (ghostKey === k && ghost && ghost.userData.t === t) return;
    if (ghost){ ghost.parent && ghost.parent.remove(ghost); deep(ghost); ghost = null; ghostKey = null; }
    if (!k || !cells[k] || !t) { invalidate(); return; }
    const cell = cells[k], lvl = (cell.lastLen || 0);
    const g = new THREE.Group();
    const m = new THREE.MeshStandardMaterial({ color: COL[t] != null ? COL[t] : 0x999999, roughness:.6, transparent:true, opacity:.62 });
    m.userData.own = true;
    const d = new THREE.Mesh(hexGeo(RT, TH), m);
    d.position.y = lvl*TH + TH/2; g.add(d);
    /* cột số tầng sau khi đặt */
    const ring = new THREE.Mesh(hexGeo(RT*1.03, .03), MAT_HL2);
    ring.position.y = (lvl+1)*TH + .02; g.add(ring);
    g.userData.t = t;
    cell.g.add(g); ghost = g; ghostKey = k;
    let t0 = 0;
    anims.add((dt) => { t0 += dt; if (ghost !== g) return false; m.opacity = .5 + Math.sin(t0*3.4)*.14; ring.material.opacity = .45 + Math.sin(t0*3.4)*.2; return true; });
    kick(); invalidate();
  }

  /* ---------- bắt chạm ô ---------- */
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2();
  let downAt = null, moved = 0;
  function hitKey(ev){
    const r = cv.getBoundingClientRect();
    const e = ev.changedTouches ? ev.changedTouches[0] : ev;
    pt.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pt.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera(pt, camera);
    const list = keys.map(k => cells[k] && cells[k].pick).filter(Boolean);
    const h = ray.intersectObjects(list, false);
    return h.length ? h[0].object.userData.key : null;
  }
  cv.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; moved = 0; });
  cv.addEventListener('pointermove', e => {
    if (downAt) moved = Math.max(moved, Math.abs(e.clientX - downAt[0]) + Math.abs(e.clientY - downAt[1]));
    else if (view.onHover && q > 0){ const k = hitKey(e); if (k !== hoverKey){ hoverKey = k; view.onHover(k); } }
  });
  cv.addEventListener('pointerup', e => {
    const was = downAt; downAt = null;
    if (!was || moved > 9) return;            // kéo xoay camera thì không tính là chạm ô
    const k = hitKey(e);
    if (k && view.onPick) view.onPick(k);
  });
  cv.addEventListener('pointerleave', () => { if (hoverKey && view.onHover){ hoverKey = null; view.onHover(null); } });
  let hoverKey = null;

  /* ---------- camera: góc mặc định & nhìn thẳng từ trên ---------- */
  /* canh khung: tính bán kính sa bàn rồi lùi camera vừa đủ, chừa lề.
     Tự canh lại khi đổi kích thước — cho tới khi người chơi tự xoay/zoom thì thôi. */
  let bRad = 5, autoFit = true, corners = [];
  const DIR = new THREE.Vector3(-0.42, 0.80, 0.63).normalize();
  const _c = new THREE.PerspectiveCamera(), _v = new THREE.Vector3(), _t = new THREE.Vector3(0,.35,0);
  /* Lùi camera vừa đủ: chiếu 8 góc hộp bao sa bàn rồi co giãn cho tới khi
     chúng chiếm đúng tỉ lệ khung mong muốn. Chính xác với mọi tỉ lệ màn hình. */
  function fitDist(fill){
    fill = fill || .9;
    if (!corners.length) return bRad*2.6;
    _c.fov = camera.fov; _c.aspect = camera.aspect; _c.near = camera.near; _c.far = camera.far;
    let d = bRad*2.4;
    for (let it=0; it<5; it++){
      _c.position.copy(DIR).multiplyScalar(d); _c.lookAt(_t);
      _c.updateMatrixWorld(true); _c.updateProjectionMatrix();
      let m = 0;
      for (const p of corners){ _v.copy(p).project(_c); m = Math.max(m, Math.abs(_v.x), Math.abs(_v.y)); }
      if (!isFinite(m) || m <= 0) break;
      d *= m / fill;
      if (Math.abs(m - fill) < .01) break;
    }
    return d;
  }
  function frameCamera(anim){
    const d = Math.min(controls.maxDistance, Math.max(controls.minDistance, fitDist(.9)));
    const to = DIR.clone().multiplyScalar(d), look = new THREE.Vector3(0,.35,0);
    if (anim) tweenCam(to, look);
    else { camera.position.copy(to); controls.target.copy(look); camera.updateProjectionMatrix(); controls.update(); invalidate(); }
  }
  controls.addEventListener('start', () => { autoFit = false; });
  function tweenCam(to, look){
    const from = camera.position.clone(), tf = controls.target.clone();
    let t0 = 0;
    anims.add((dt) => {
      t0 += dt; const p = Math.min(1, t0/.5), e = 1 - Math.pow(1-p, 3);
      camera.position.lerpVectors(from, to, e);
      controls.target.lerpVectors(tf, look, e);
      controls.update();
      return p < 1;
    });
    kick();
  }
  const resetCamera = () => { autoFit = true; frameCamera(true); };
  const topView     = () => { autoFit = false; const hz=Math.max(...corners.map(c=>Math.abs(c.z)))||5, hx2=Math.max(...corners.map(c=>Math.abs(c.x)))||5;
    const vf=camera.fov*Math.PI/180, hf=2*Math.atan(Math.tan(vf/2)*camera.aspect);
    const d=Math.max(hz/Math.tan(vf/2), hx2/Math.tan(hf/2))*1.1;
    tweenCam(new THREE.Vector3(0.01, d, 0.01), new THREE.Vector3(0,.25,0)); };

  applyQuality();

  const view = {
    el: cv,
    setBoard, sync, preview, resize, invalidate,
    resetCamera, topView,
    setQuality(name){ const n = QL[name]; if (n == null || n === q) return; q = n; applyQuality(); for (const k in cells) cells[k].sig = ''; first = true; },
    quality(){ return ['low','med','high'][q]; },
    onPick: null, onHover: null,
    /* toạ độ màn hình của một ô — dùng cho kiểm thử tự động và cho gợi ý sau này */
    screenOf(k){ const c=cells[k]; if(!c) return null; camera.updateMatrixWorld(true);
      const v=new THREE.Vector3(); c.g.getWorldPosition(v); v.y += (c.lastLen||0)*TH + .05; v.project(camera);
      const r=cv.getBoundingClientRect();
      return [r.left + (v.x*.5+.5)*r.width, r.top + (-v.y*.5+.5)*r.height]; },
    debug(){ let mx=0,my=0; camera.updateMatrixWorld(true); for(const p of corners){ const v=p.clone().project(camera); mx=Math.max(mx,Math.abs(v.x)); my=Math.max(my,Math.abs(v.y)); }
      const box=new THREE.Box3().setFromObject(tiles); const c=box.getCenter(new THREE.Vector3()), sz=box.getSize(new THREE.Vector3());
      const p=c.clone().project(camera);
      return {cam:camera.position.toArray().map(x=>+x.toFixed(2)), tgt:controls.target.toArray().map(x=>+x.toFixed(2)),
        asp:+camera.aspect.toFixed(2), bRad:+bRad.toFixed(2), autoFit, boxCenter:c.toArray().map(x=>+x.toFixed(2)),
        frames:renderer.info.render.frame, calls:renderer.info.render.calls, tris:renderer.info.render.triangles, dangChay:running,
        boxSize:sz.toArray().map(x=>+x.toFixed(2)), tamManHinh:[+p.x.toFixed(2),+p.y.toFixed(2)], host:[host.clientWidth,host.clientHeight], lapDay:[+mx.toFixed(2),+my.toFixed(2)], dist:+camera.position.length().toFixed(2)}; },
    dispose(){
      disposed = true; cancelAnimationFrame(raf); anims.clear();
      if (ro) ro.disconnect(); else window.removeEventListener('resize', resize);
      controls.dispose();
      scene.traverse(o => { if (o.isMesh){ if (o.geometry) o.geometry.dispose(); } });
      Object.keys(GEO).forEach(k => { GEO[k].dispose && GEO[k].dispose(); delete GEO[k]; });
      Object.keys(MAT).forEach(k => { MAT[k].dispose && MAT[k].dispose(); delete MAT[k]; });
      renderer.dispose();
      if (cv.parentNode) cv.parentNode.removeChild(cv);
    }
  };
  return view;
}

/* kiểm tra máy có chạy được WebGL không — không thì giao diện tự dùng bản 2D */
export function supported(){
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return false;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    return true;
  } catch(e){ return false; }
}
