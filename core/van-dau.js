/* BẢNG TỔNG KẾT VÁN — đọc kết quả cuối ván của từng game thành một bảng gọn để lưu vào hồ sơ người chơi (window.PBG_VAN).
   - Chỉ đọc, không đổi gì trong ván. Lỗi ở một game thì game đó chỉ còn bảng tên + điểm, không ảnh hưởng ván chơi.
   - Chỉ lấy thứ thuộc KẾT QUẢ: điểm, vai đã lật, số quân… KHÔNG lấy lá bài, mã phòng, mã người chơi.
   - Mỗi game trả về { d:[điểm], u:'đơn vị', w:[ghế thắng], x:[thứ hạng các ghế], r:[[tên dòng,[giá trị từng ghế]],…], g:'dòng tóm tắt' }. Thiếu mục nào thì bỏ mục đó.
   - Thêm game mới: thêm một dòng vào T, bài thử tests-game/unit/van-dau.test.mjs tự chạy trọn ván để kiểm. */
(function(){
  if(window.PBG_VAN) return;
  const co=x=>x!==undefined&&x!==null, dau=n=>n>0?'+'+n:String(n), dem=(L,f)=>L.filter(f).length;
  const ghe=S=>S.seats.map((_,i)=>i), moi=(S,f)=>ghe(S).map(f);
  const thang=S=>Array.isArray(S.winners)?S.winners.slice():(Number.isInteger(S.winner)&&S.winner>=0?[S.winner]:[]);
  const phe=(S,ten,cac)=>({w:thang(S),r:[['Vai',moi(S,i=>ten(S.role[i]))]].concat(cac||[]),g:''});
  const phinh=(S,k)=>({d:S[k].slice(),u:'phỉnh',w:[]});
  const bai=S=>({d:S.pay?S.pay.slice():null,u:'phỉnh',dau:1,w:thang(S),r:[['Lá còn lại',moi(S,i=>(S.hands[i]||[]).length)]]});
  const co2=(S,a,b,n)=>({w:thang(S),r:[['Quân',[a,b]]],g:[n?n+' nước':'',S.reason||''].filter(Boolean).join(' · ')});
  const nghin=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
  const T={
    'da-quy':S=>({d:S.P.map(p=>p.pts),w:thang(S),x:S.order,r:[['Thẻ đã mua',S.P.map(p=>p.cards.length)],['Quý tộc',S.P.map(p=>p.nobles.length)],['Thẻ giữ chỗ',S.P.map(p=>p.res.length)]],g:S.round?S.round+' vòng':''}),
    'dao-khai-hoang':S=>{ const n=(i,city)=>dem(S.vo,o=>o&&o.p===i&&!!o.city===city), X=i=>(S.sx&&S.sx[i])||{}, P=S.P; return {d:moi(S,i=>KH.vp(S,i,true)),w:thang(S),
      r:[['Nhà',moi(S,i=>n(i,false))],['Thành phố',moi(S,i=>n(i,true))],['Đường đã xây',moi(S,i=>dem(S.eo,x=>x===i))],['Đường dài nhất',moi(S,i=>P[i].lr+(S.longest===i?' ★':''))],['Hiệp sĩ đã dùng',moi(S,i=>P[i].knights+(S.largest===i?' ★':''))],
        ['Thẻ điểm thưởng',moi(S,i=>dem(P[i].dev.concat(P[i].newDev),d=>d==='vp'))],['Nhận từ xúc xắc',moi(S,i=>(X(i).prod||[]).reduce((a,b)=>a+b,0))],['Đổi với người chơi',moi(S,i=>X(i).trN||0)],['Cướp được',moi(S,i=>X(i).stole||0)],['Bị cướp',moi(S,i=>X(i).robbed||0)]],
      g:(S.round||1)+' vòng'}; },
    'co-ty-phu':S=>({d:moi(S,i=>S.bk[i]?0:TP.worth(S,i)),u:'Đ',w:thang(S),r:[['Tiền mặt',S.cash.map(nghin)],['Ô đất',moi(S,i=>dem(S.ow,o=>o===i))],['Nhà',moi(S,i=>S.hs.reduce((a,h,k)=>a+(S.ow[k]===i&&h<5?h:0),0))],['Khách sạn',moi(S,i=>S.hs.reduce((a,h,k)=>a+(S.ow[k]===i&&h===5?1:0),0))],['Kết quả',moi(S,i=>S.bk[i]?'Phá sản':'Còn trụ')]],g:S.turns?S.turns+' lượt':''}),
    'bang':S=>({w:BG.winners(S),r:[['Vai',S.P.map(p=>BG_ROLE[p.role].n)],['Nhân vật',S.P.map(p=>BG.CH[p.ch].n)],['Máu còn lại',S.P.map(p=>p.dead?'Hạ gục':p.life)],['Gây sát thương',S.stats.map(s=>s.dmg)],['Hạ gục',S.stats.map(s=>s.kills)]],g:({law:'Luật pháp thắng',out:'Thổ phỉ thắng',ren:'Kẻ phản bội thắng'})[S.winner]||''}),
    'thung-lung':S=>{ const s=S.P.map(p=>TL.score(p)); return {d:s.map(x=>x.total),w:thang(S),r:[['suoi','Suối'],['rung','Rừng'],['nui','Dãy núi'],['ruong','Ruộng bậc thang'],['nha','Nhà'],['vat','Thú'],['linh','Linh thú'],['mua','Thẻ mùa'],['suong','Giọt sương']].filter(([k])=>k!=='mua'||(S.opt&&S.opt.mua)).map(([k,t])=>[t,s.map(x=>x[k])])}; },
    'duong-mon':S=>{ const s=moi(S,i=>DM.score(S,i,true)); return {d:s.map(x=>x.total),w:thang(S),r:[['parks','Phong cảnh'],['photos','Ảnh'],['pbonus','Thưởng ảnh'],['pas','Đam mê'],['fall','Mùa thu'],['first','Đi đầu']].map(([k,t])=>[t,s.map(x=>x[k])])}; },
    'van-dong-vien':S=>({d:S.score.slice(),w:thang(S),r:[0,1,2,3].map(k=>['Chặng '+(k+1),moi(S,i=>S.hist[k]?S.hist[k].gain[i]:0)]).concat([['Lần về nhất',moi(S,i=>dem(S.hist,h=>h.w[0]&&h.w[0][1]===i))]]),g:'4 chặng'}),
    'gach-bong':S=>({d:S.res.map(r=>r.pts),w:thang(S),r:[['Điểm xếp gạch',S.res.map(r=>r.base)],['Hàng ngang đủ',S.res.map(r=>r.row)],['Cột đủ',S.res.map(r=>r.col)],['Bộ màu đủ',S.res.map(r=>r.set)]],g:S.round+' vòng'}),
    'va-chan':S=>({d:S.res.map(r=>r.pts),w:thang(S),r:[['Cúc còn lại',S.res.map(r=>r.b)],['Thưởng 7×7',S.res.map(r=>r.bonus)],['Ô trống',S.res.map(r=>r.hole)]]}),
    'chan-meo':S=>({d:S.res.map(r=>r.pts),w:thang(S),r:[['Mục tiêu',S.res.map(r=>r.goal)],['Mèo',S.res.map(r=>r.cat)],['Cúc',S.res.map(r=>r.btn)]]}),
    'thuyen-truong':S=>({d:S.final.map(f=>f.total),w:thang(S),r:[['Xu đang có',S.final.map(f=>f.base)],['Tính cuối ván',S.final.map(f=>dau(f.end))],['Pháo Thủ',S.final.map(f=>f.gun)]]}),
    'tiec-sushi':S=>({d:S.P.map(p=>p.pts),w:thang(S),r:(S.P[0].rd||[]).map((_,k)=>['Vòng '+(k+1),S.P.map(p=>p.rd[k])]).concat([['Bánh pudding',S.P.map(p=>p.pud)]])}),
    'bien-muoi':S=>({d:S.P.map(p=>p.pts),w:thang(S),g:S.mermaid?'Gom đủ 4 nàng tiên cá':S.round+' vòng'}),
    'ganh-xiec':S=>({d:S.scores.slice(),w:thang(S),g:S.round+' vòng'}),
    'lat-7':S=>({d:S.tot.slice(),w:thang(S),r:[['Điểm vòng cao nhất',moi(S,i=>(S.hist||[]).reduce((m,h)=>Math.max(m,h[i]||0),0))],['Vòng trắng tay',moi(S,i=>dem(S.hist||[],h=>!h[i]))]],g:S.round+' vòng'}),
    'den-long':S=>({d:S.tok.slice(),u:'đèn',w:thang(S),g:S.round+' vòng'}),
    'bon-mau':S=>({d:S.opt&&S.opt.target?S.total.slice():moi(S,i=>i===S.winner?S.pts:0),w:thang(S),r:[['Lá còn lại',S.hand.map(h=>h.length)]]}),
    'meo-no':S=>({w:thang(S),r:[['Kết quả',S.alive.map(a=>a?'Sống sót':'Nổ')],['Lá còn lại',S.hand.map(h=>h.length)]]}),
    'side-effects':S=>({w:thang(S),r:[['Bệnh đã chữa',S.psy.map(L=>dem(L,p=>p.tr)+'/'+L.length)],['Lá còn lại',S.hand.map(h=>h.length)]]}),
    'the-gang':S=>{ const ok=S.vault>=TG.NEED; return {w:ok?ghe(S):[],thua:!ok,g:'Cả băng '+(ok?'thắng':'thua')+' · mở '+S.vault+' két, '+S.alarm+' lần báo động'}; },
    'ma-soi':S=>Object.assign(phe(S,k=>WW.RN[k]||k,[['Cuối ván',S.alive.map(a=>a?'Còn sống':'Đã chết')]])),
    'avalon':S=>Object.assign(phe(S,k=>AV.RN[k]||k,[['Phe',S.role.map(k=>AV.isEvil(k)?'Mordred':'Chính Nghĩa')]]),{g:S.winTeam==='good'?'Phe Chính Nghĩa thắng':'Phe Mordred thắng'}),
    'nha-doc-tai':S=>Object.assign(phe(S,k=>SH.RN[k]||k,[['Cuối ván',S.alive.map(a=>a?'Còn sống':'Bị loại')]]),{g:S.why||''}),
    'dem-ninja':S=>({d:moi(S,i=>NJ.tot(S,i)),w:thang(S),g:S.round+' vòng'}),
    'mau-binh':S=>({d:S.res.pts.slice(),u:'chi',dau:1,w:thang(S),r:['Chi đầu','Chi giữa','Chi cuối'].map((t,k)=>[t,S.res.names.map((n,i)=>S.res.bad[i]?'Binh lủng':n[k])]).concat(S.pay?[['Phỉnh',S.pay.map(dau)]]:[])}),
    'phom':S=>({d:S.res.rows.map(r=>r.delta),u:'phỉnh',dau:1,w:S.res.rows.map((r,i)=>i).filter(i=>S.res.rows[i].place===1),x:Number.isInteger(S.res.u)?null:ghe(S).sort((a,b)=>S.res.rows[a].place-S.res.rows[b].place),r:[['Kết quả',S.res.rows.map(r=>r.label||'')],['Điểm bài lẻ',S.res.rows.map(r=>Number.isInteger(S.res.u)||r.mom?'—':r.dead)]]}),
    'tien-len':bai,'tlmb':bai,'sam-loc':bai,
    'bai-tan':S=>({d:S.pay?S.pay.slice():null,u:'phỉnh',dau:1,w:thang(S),x:S.order,r:[['Lá còn lại',S.hands.map(h=>h.length)]]}),
    'cat-te':S=>({d:S.pay?S.pay.slice():null,u:'phỉnh',dau:1,w:thang(S),r:[['Tụ thắng',S.won.slice()]]}),
    'ca-ngua':S=>({w:thang(S),r:[['Ngựa về đích',S.horses.map(H=>dem(H,p=>CN.step(p)>=3))]]}),
    'lo-to':S=>({w:thang(S),g:'Kinh sau '+S.drawn.length+' số'}),
    'chess':S=>co2(S,'Trắng','Đen',S.san&&S.san.length),'chess-3d':S=>co2(S,'Trắng','Đen',S.san&&S.san.length),'co-tuong':S=>co2(S,'Đỏ','Đen',S.san&&S.san.length),
    'co-vay':S=>{ const o=co2(S,'Đen','Trắng',S.moves&&S.moves.length); if(S.sc) o.d=[S.sc.b,S.sc.w]; if(S.caps) o.r.push(['Quân ăn được',S.caps.slice()]); return o; },
    'co-ganh':S=>{ const o=co2(S,'Xanh','Đỏ',S.n); o.r.push(['Quân còn lại',[0,1].map(i=>dem(S.g,x=>x===i))]); return o; },
    'o-an-quan':S=>({d:S.cap.slice(),u:'quân',w:thang(S)}),
    'poker':S=>phinh(S,'chips'),'xi-to':S=>phinh(S,'chips'),'lieng':S=>phinh(S,'chips'),'xi-dach':S=>phinh(S,'coins'),'ba-cay':S=>phinh(S,'coins'),'bau-cua':S=>phinh(S,'coins'),'xoc-dia':S=>phinh(S,'coins')
  };
  const chu=(v,n)=>String(co(v)?v:'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,n);
  const so=v=>typeof v==='number'?(Number.isFinite(v)?Math.round(v*10)/10:0):chu(v,24);
  /* đọc kết quả một game; trả về null nếu game chưa khai ở T hoặc đọc không được */
  function doc(id,S){ const f=T[id]; if(!f||!S||!Array.isArray(S.seats)) return null; try{ return f(S)||null; }catch(e){ try{ console.warn('[tong ket]',id,e&&e.message); }catch(x){} return null; } }
  /* ghế nào thắng, theo đúng cách game đó chia thắng thua (Miền Viễn Tây thắng theo phe, Băng Cướp thắng cả băng). null = không biết, dùng cách tính chung */
  function thangAi(id,S){ const o=doc(id,S); return o&&Array.isArray(o.w)?o.w:null; }
  /* ảnh đại diện: mã ảnh có sẵn, ảnh tài khoản (https) hoặc mã cung hoàng đạo của máy */
  function anh(p,toi){ const a=(toi&&toi.av)||(p&&p.av); if(p&&p.bot&&window.PBGbot&&PBGbot.id&&PBGbot.id(p.name)) return 'z:'+PBGbot.id(p.name);
    return typeof a==='string'&&(/^a:[\w-]{1,40}$/.test(a)||(/^https:\/\//.test(a)&&a.length<=200)||a.length<=8)?a:''; }
  /* gói một ván thành chuỗi để lưu. o: {id,S,ME,kq:1 thắng | 0 thua | 2 hòa, phut, toi:{name,av}, them:{…} ghi đè kết quả đọc được, truoc:[phỉnh lúc bắt đầu]} */
  function goi(o){ const S=o.S||{}, K=o.them||doc(o.id,S)||{}, seats=o.seats||S.seats||[], n=seats.length;
    const v={v:1,k:o.kq,m:Math.max(0,Math.round(o.phut||0)),i:o.ME,p:seats.map((p,i)=>[chu(i===o.ME&&o.toi&&o.toi.name||p.name,24),anh(p,i===o.ME?o.toi:null)])};
    const w=(K.w||[]).filter(i=>i>=0&&i<n); if(w.length) v.w=w;
    if(K.d&&K.d.length===n) v.d=K.d.map(so); else if(o.d&&o.d.length===n&&o.d.every(co)) v.d=o.d.map(so); if(v.d&&K.u) v.u=K.u; if(v.d&&K.dau) v.s=1;
    if(Array.isArray(K.x)&&K.x.length===n&&new Set(K.x).size===n) v.x=K.x.slice();
    let r=(K.r||[]).filter(x=>x&&Array.isArray(x[1])&&x[1].length===n).map(x=>[chu(x[0],30),x[1].map(so)]);
    if(o.truoc&&o.truoc.length===n&&v.d) r=[['Lúc đầu',o.truoc.map(so)]].concat(r);
    if(r.length) v.r=r.slice(0,14); const g=o.luot?o.luot+' lượt chia bài':K.g; if(g) v.g=chu(g,90);
    let b=JSON.stringify(v); while(b.length>3600&&v.r&&v.r.length){ v.r.pop(); b=JSON.stringify(v); }
    return b.length>3600?null:b; }
  /* mở chuỗi đã lưu; dữ liệu do máy người chơi ghi nên kiểm lại từng mục trước khi dùng */
  function moGoi(b){ let v; try{ v=JSON.parse(b); }catch(e){ return null; } if(!v||!Array.isArray(v.p)||!v.p.length||v.p.length>16) return null; const n=v.p.length, dung=a=>Array.isArray(a)&&a.length===n;
    return {k:[0,1,2].includes(v.k)?v.k:-1,m:+v.m||0,i:Number.isInteger(v.i)&&v.i>=0&&v.i<n?v.i:-1,p:v.p.map(x=>({name:chu(Array.isArray(x)?x[0]:'',24)||'?',av:chu(Array.isArray(x)?x[1]:'',200)})),
      w:(Array.isArray(v.w)?v.w:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<n),d:dung(v.d)?v.d.map(so):null,u:chu(v.u,12)||'điểm',s:v.s?1:0,x:dung(v.x)&&new Set(v.x).size===n&&v.x.every(i=>Number.isInteger(i)&&i>=0&&i<n)?v.x:null,
      r:(Array.isArray(v.r)?v.r:[]).slice(0,14).filter(x=>Array.isArray(x)&&dung(x[1])).map(x=>[chu(x[0],30),x[1].map(so)]),g:chu(v.g,90)}; }
  window.PBG_VAN={ co:id=>!!T[id], ds:()=>Object.keys(T), doc, thangAi, goi, mo:moGoi };
})();
