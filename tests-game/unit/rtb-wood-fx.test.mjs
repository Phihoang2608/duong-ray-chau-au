// Chạy hàm thật của game với DOM tối giản; không cần tải 3D.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../../games/rung-tranh-ba/index.html',import.meta.url),'utf8');
function block(a,b){const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,a);return html.slice(i,j);}
test('Liên Minh: thông báo công khai, gộp liên tiếp, thay đúng loại và tự dọn',()=>{
  const nodes=[];
  const mk=()=>({dataset:{},children:[],className:'',innerHTML:'',setAttribute(){},get firstElementChild(){return this.children[0]},append(el){this.children.push(el);el.remove=()=>{this.children=this.children.filter(x=>x!==el)}},replaceChildren(el){this.children=[el]},querySelector(sel){return this.children.find(x=>'.'+x.className===sel)}});
  const root=mk(),jobs=new Map();let id=0, support=1;
  const c=vm.createContext({GIO:{},REPLAY:false,NET:{},hetVan:()=>false,document:{hidden:false,createElement:mk},
    S:{off:0},suppTotal:()=>support,UH:{khung:()=>root,woodTimer:0},DKG:{train:'officer.webp',mobilize:'mobilize.webp'},
    avF:()=> 'avatar.webp',giamDong:true,setTimeout:fn=>{jobs.set(++id,fn);return id},clearTimeout:n=>jobs.delete(n)});
  vm.runInContext('Object.assign(UH,{'+block('  baoWood(kind){','  nhan(c, tu, idx)')+'})',c);
  const run=k=>vm.runInContext('UH.baoWood('+JSON.stringify(k)+')',c);
  const current=()=>root.children[0].firstElementChild;
  run('mobilize'); assert.match(current().innerHTML,/\+1 lá Ủng hộ/);
  support=2; run('mobilize'); assert.match(current().innerHTML,/\+2 lá Ủng hộ/);
  assert.match(current().innerHTML,/mobilize\.webp/);
  assert.doesNotMatch(current().innerHTML,/Cáo|Thỏ|Chuột|Chim/);
  c.S.off=1; run('train'); assert.match(current().innerHTML,/\+1 sĩ quan/);
  assert.match(current().innerHTML,/\+1 hành động ban đêm/);
  assert.match(current().innerHTML,/officer\.webp/);
  assert.equal(root.children.length,1);assert.equal(root.children[0].children.length,1);assert.equal(jobs.size,1);
  c.S.off=2;run('train');assert.match(current().innerHTML,/\+2 hành động ban đêm/);
  jobs.values().next().value(); assert.equal(root.children.length,0);
});
test('Huấn luyện chỉ báo khi hành động hợp lệ, tiêu hao một quân dự trữ',()=>{
  const notices=[],S={off:0,sup:{wood:{w:2}},actions:0};let why='',discarded=0;
  const c=vm.createContext({S,canTrain:()=>why,trainCards:()=>[{i:0}],discardAt:()=>{discarded++;return 'fox'},
    syncStock(){},UH:{baoWood:k=>notices.push(k)},SUITVN:{fox:'Cáo'},log(){},after(){}});
  vm.runInContext(block('function doTrain(i){','/* --- Lãng khách --- */'),c);
  const run=i=>vm.runInContext('doTrain('+i+')',c);
  why='Hết lính';assert.equal(run(0),false);assert.equal(notices.length,0);
  why='';assert.equal(run(1),false);assert.equal(run(0),true);
  assert.equal(S.off,1);assert.equal(S.sup.wood.w,1);assert.equal(S.actions,0);assert.equal(discarded,1);assert.deepEqual(notices,['train']);
});
