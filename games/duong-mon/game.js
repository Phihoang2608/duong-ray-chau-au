/* THIÊN NHIÊN GỌI MỜI — luật chơi (games/duong-mon/game.js)
   Lối chơi theo sách luật Parks bản mới: 3 mùa, 9 điểm dừng (Trạm phong cảnh cố định ở giữa),
   thời tiết xen kẽ Nắng/Nước, Bọ rùa nhiếp ảnh, bình nước 3 hàng, thẻ Đam mê, Cuối đường 3 ô.
   Tên, vườn, đồ dùng, bình nước, đam mê, thẻ mùa là nội dung tự soạn (vườn quốc gia & danh thắng Việt Nam). */
const DM_TOK=['F','M','S','W','A'];                    // Rừng, Núi, Nắng, Nước, Động vật
const DM_TN={F:'Rừng',M:'Núi',S:'Nắng',W:'Nước',A:'Động vật'};
const DM_MAXTOK=12, DM_SEASONS=3;

/* ---------- 63 thẻ phong cảnh: mỗi tỉnh thành (63 tỉnh thành cũ) một danh lam thắng cảnh ---------- */
// [tên, tỉnh, chi phí, cảnh, điểm, hành động tức thì, có tranh]. Điểm, chi phí và hành động tức thì lấy đúng theo 63 thẻ của bộ Parks gốc.
// F rừng, M núi, S nắng, W nước, A động vật. Hành động tức thì: F/M/S/W/A nhận 1, 2S/2W nhận 2, C nhận 1 Bình nước, D tung xúc xắc, B lấy Bọ rùa
const DM_IA_OF=c=>!c?null:c==='C'?{can:1}:c==='D'?{die:1}:c==='B'?{bug:1}:c.length===2?{g:{[c[1]]:2}}:{g:{[c]:1}};
const DM_PARKS=[
 ["Vịnh Hạ Long", "Quảng Ninh", "MFFWWWW", "sea", 7, "", 1],["Cao nguyên đá Đồng Văn", "Hà Giang", "MMMMSS", "peak", 7, "", 1],["Đỉnh Fansipan", "Lào Cai", "MMMMF", "peak", 7, "", 1],
 ["Phong Nha – Kẻ Bàng", "Quảng Bình", "MMFFSW", "cave", 7, "", 1],["Ruộng bậc thang Mù Cang Chải", "Yên Bái", "MMFSSSS", "terrace", 7, "", 1],["Vườn quốc gia Cát Tiên", "Đồng Nai", "FFFFWW", "forest", 7, "", 1],
 ["Núi Langbiang – Đà Lạt", "Lâm Đồng", "MFFFF", "peak", 7, "", 1],["Quần thể Tràng An", "Ninh Bình", "MWWWA", "cave", 6, "", 1],["Đảo Phú Quốc", "Kiên Giang", "SSWWWA", "sea", 6, "", 1],
 ["Đèo Ô Quy Hồ", "Lai Châu", "MMMSSS", "peak", 6, "W", 1],["Tà Xùa – Sống lưng khủng long", "Sơn La", "MMMFS", "peak", 6, "", 1],["Cầu Vàng – Bà Nà", "Đà Nẵng", "MFSWA", "peak", 6, "", 1],
 ["Vịnh Nha Trang", "Khánh Hòa", "MFSSWW", "sea", 6, "", 1],["Kỳ Co – Eo Gió", "Bình Định", "MFSSWW", "sea", 6, "", 1],["Vườn quốc gia Yok Đôn", "Đắk Lắk", "FSSSA", "dry", 6, "", 1],
 ["Mũi Cà Mau", "Cà Mau", "FFFWWW", "wetland", 6, "S", 1],["Núi Mẫu Sơn", "Lạng Sơn", "MMMM", "peak", 5, "", 1],["Vườn quốc gia Pù Mát", "Nghệ An", "FFFF", "forest", 5, "", 1],
 ["Vườn quốc gia Vũ Quang", "Hà Tĩnh", "MFFFW", "forest", 5, "A", 1],["Tam Đảo", "Vĩnh Phúc", "MFFFS", "peak", 5, "2W", 1],["Núi Cấm – Thiên Cấm Sơn", "An Giang", "MMMFW", "peak", 5, "2S", 1],
 ["Kinh thành Huế – Sông Hương", "Thừa Thiên Huế", "MFSW", "lake", 5, "", 1],["Côn Đảo", "Bà Rịa – Vũng Tàu", "FSSWWW", "sea", 5, "C", 1],["Đảo Lý Sơn", "Quảng Ngãi", "MSSSWW", "sea", 5, "A", 1],
 ["Thác Bản Giốc", "Cao Bằng", "MMWW", "falls", 4, "", 1],["Hồ Ba Bể", "Bắc Kạn", "FFFW", "lake", 4, "B", 1],["Hồ Hòa Bình – Thung Nai", "Hòa Bình", "MMMW", "lake", 4, "D", 1],
 ["Đèo Pha Đin", "Điện Biên", "MMM", "peak", 4, "", 1],["Pù Luông", "Thanh Hóa", "MMMS", "terrace", 4, "D", 1],["Vườn quốc gia Xuân Sơn", "Phú Thọ", "MMSW", "forest", 4, "B", 1],
 ["Tháp Rùa – Hồ Gươm", "Hà Nội", "MMFS", "lake", 4, "2W", 1],["Hồ Núi Cốc", "Thái Nguyên", "MFFW", "lake", 4, "2S", 1],["Rừng thông Măng Đen", "Kon Tum", "FFF", "forest", 4, "", 1],
 ["Vườn quốc gia Bù Gia Mập", "Bình Phước", "FFFS", "forest", 4, "D", 1],["Núi lửa Chư Đăng Ya", "Gia Lai", "FFSS", "terrace", 4, "", 1],["Cù lao Thới Sơn", "Tiền Giang", "FFSW", "wetland", 4, "B", 1],
 ["Vườn quốc gia Tràm Chim", "Đồng Tháp", "FWA", "wetland", 4, "", 1],["Vườn quốc gia Núi Chúa", "Ninh Thuận", "MSA", "dry", 4, "", 1],["Vườn chim Bạc Liêu", "Bạc Liêu", "SSWA", "wetland", 4, "", 1],
 ["Đồi cát Mũi Né", "Bình Thuận", "SSSS", "dune", 3, "", 1],["Phố cổ Hội An", "Quảng Nam", "SSSW", "lake", 3, "", 1],["Chợ nổi Cái Răng", "Cần Thơ", "WWWW", "wetland", 3, "", 1],
 ["Quần đảo Cát Bà", "Hải Phòng", "MWWW", "sea", 3, "2S", 1],["Rừng Sác Cần Giờ", "TP Hồ Chí Minh", "SWWW", "wetland", 3, "", 1],["Hồ Tam Chúc", "Hà Nam", "MWW", "lake", 3, "", 1],
 ["Vườn quốc gia Xuân Thủy", "Nam Định", "WA", "wetland", 3, "", 1],["Xứ dừa Bến Tre", "Bến Tre", "FWW", "wetland", 3, "", 1],["Cù lao An Bình", "Vĩnh Long", "FFW", "wetland", 3, "C", 1],
 ["Rừng đặc dụng Na Hang", "Tuyên Quang", "FF", "forest", 3, "", 1],["Rừng nguyên sinh Khe Rỗ", "Bắc Giang", "FSS", "forest", 3, "", 1],["Biển Ba Động", "Trà Vinh", "FSSS", "sea", 3, "2W", 1],
 ["Rừng tràm Tân Lập", "Long An", "FSSW", "wetland", 3, "C", 1],["Núi Bà Đen", "Tây Ninh", "MFS", "peak", 3, "D", 1],["Hồ Tà Đùng", "Đắk Nông", "MFW", "lake", 3, "B", 1],
 ["Rừng thông Côn Sơn", "Hải Dương", "MM", "forest", 3, "", 1],["Gành Đá Đĩa", "Phú Yên", "MMS", "sea", 3, "A", 1],["Cù lao Dung", "Sóc Trăng", "SA", "wetland", 3, "", 1],
 ["Đảo Cồn Cỏ", "Quảng Trị", "MSWW", "sea", 3, "A", 1],["Núi Thiên Thai – Sông Cầu", "Bắc Ninh", "MSS", "forest", 3, "", 1],["Lung Ngọc Hoàng", "Hậu Giang", "WWW", "wetland", 2, "2S", 1],
 ["Biển Đồng Châu", "Thái Bình", "SSS", "sea", 2, "2W", 1],["Đầm Dạ Trạch", "Hưng Yên", "FW", "lake", 2, "C", 1],["Núi Châu Thới", "Bình Dương", "MS", "peak", 2, "A", 1]
].map((x,id)=>{ const c={F:0,M:0,S:0,W:0,A:0}; [...x[2]].forEach(k=>c[k]++);
  return {id,name:x[0],prov:x[1],c,scene:x[3],pts:x[4],ia:DM_IA_OF(x[5]),art:!!x[6]}; });
const DM_IA_TXT=ia=>!ia?'':ia.can?'Nhận 1 Bình nước':ia.die?'Tung xúc xắc':ia.bug?'Lấy huy hiệu Bọ rùa':'Nhận '+Object.entries(ia.g).map(([k,v])=>v+' '+DM_TN[k]).join(' + ');

/* ---------- 3 mùa: thẻ thưởng mùa ---------- */
// Xuân, Hạ: cuối mùa, ai có nhiều tài nguyên loại "need" nhất trong ba lô nhận thưởng b. Thu: cuối game, ai có nhiều biểu tượng "need" nhất trên thẻ phong cảnh đã mua được 3 điểm.
const DM_SEAS=[
 {s:0,need:'S',b:'gear'},{s:0,need:'W',b:'ph'},{s:0,need:'F',b:'A'},{s:0,need:'M',b:'can'},
 {s:1,need:'S',b:'A'},{s:1,need:'W',b:'gear'},{s:1,need:'F',b:'ph'},{s:1,need:'M',b:'gear'},
 {s:2,need:'F'},{s:2,need:'M'},{s:2,need:'S'},{s:2,need:'W'}].map((x,id)=>Object.assign(x,{id,name:['Mùa xuân','Mùa hạ','Mùa thu'][x.s]}));
const DM_SB_TXT={gear:'Nhận miễn phí lá trên cùng chồng Đồ dùng',ph:'Nhận 1 Ảnh',A:'Nhận 1 Động vật',can:'Nhận 1 Bình nước'};
const DM_SEA_TXT=se=>se.s<2?`Cuối mùa: ai có nhiều ${DM_TN[se.need]} nhất trong ba lô — ${DM_SB_TXT[se.b]}.`:`Cuối game: ai có nhiều biểu tượng ${DM_TN[se.need]} nhất trên thẻ phong cảnh đã mua được 3 điểm.`;

/* ---------- Đồ dùng (giá bằng Nắng). Mỗi đồ dùng chỉ có tác dụng 1 lần mỗi lượt ---------- */
// k: disc (thẻ phong cảnh bớt 1 x), sub (trả y thay cho x), site (dừng ở s nhận thêm x), photo (chụp ảnh xong nhận x), end (tới Cuối đường nhận x), inst (mua xong nhận ngay), resv (thẻ đã dự trữ bớt 1 tài nguyên bất kỳ)
const DM_GEAR=[
 {name:'Bản đồ rừng',cost:2,k:'disc',x:'F'},{name:'Bản đồ núi',cost:2,k:'disc',x:'M'},{name:'La bàn',cost:3,k:'disc',x:'W'},{name:'Kính râm',cost:3,k:'disc',x:'S'},
 {name:'Sổ tay thiên nhiên',cost:3,k:'disc',x:'A'},{name:'Nhật ký hành trình',cost:3,k:'resv'},
 {name:'Kem chống nắng',cost:1,k:'sub',x:'W',y:'S'},{name:'Áo mưa',cost:1,k:'sub',x:'S',y:'W'},{name:'Gậy leo núi',cost:2,k:'sub',x:'M',y:'F'},{name:'Rìu nhỏ',cost:2,k:'sub',x:'F',y:'M'},
 {name:'Giày leo núi',cost:1,k:'site',s:'nui',x:'S'},{name:'Võng',cost:1,k:'site',s:'rung',x:'S'},{name:'Kính bơi',cost:1,k:'site',s:'bien',x:'S'},{name:'Mũ rộng vành',cost:1,k:'site',s:'thunglung',x:'W'},
 {name:'Ống nhòm',cost:2,k:'site',s:'ngam',x:'A'},{name:'Bếp dã chiến',cost:2,k:'site',s:'dongvat',x:'S'},{name:'Bình giữ nhiệt',cost:2,k:'site',s:'xucxac',x:'W'},{name:'Túi đựng bản đồ',cost:2,k:'site',s:'cho',x:'F'},
 {name:'Chân máy ảnh',cost:2,k:'photo',x:'S'},{name:'Áo gió',cost:2,k:'photo',x:'W'},{name:'Đèn pin',cost:2,k:'end',x:'S'},{name:'Bản đồ địa hình',cost:2,k:'end',x:'F'},
 {name:'Túi ngủ',cost:1,k:'inst',g:{W:1,S:1}},{name:'Thức ăn khô',cost:2,k:'inst',g:{A:1}},{name:'Bộ sơ cứu',cost:1,k:'inst',g:{F:1,W:1}},{name:'Lều cắm trại',cost:3,k:'inst',g:{A:1,F:1}},
 {name:'Dây leo núi',cost:2,k:'inst',g:{M:2}},{name:'Ủng lội nước',cost:1,k:'site',s:'bien',x:'F'}
].map((g,id)=>Object.assign(g,{id}));
const DM_SITE_N={rung:'Rừng',nui:'Núi',thunglung:'Thung lũng',bien:'Biển',ngam:'Điểm ngắm cảnh',dongvat:'Động vật',xucxac:'Xúc xắc',cho:'Chợ đồ dùng',tram:'Trạm phong cảnh'};

/* ---------- Khu cắm trại: 8 thanh, mỗi thanh 4 ô cố định. Mỗi mùa dùng 1 thanh (3 thanh ngẫu nhiên mỗi ván) ---------- */
// p: trả đúng loại; payAny: trả n tài nguyên bất kỳ; payPh: trả n Ảnh; g: nhận; any: nhận n tài nguyên tùy chọn; dice: tung xúc xắc n lần;
// bug: lấy Bọ rùa; ph1: được trả 1 tài nguyên bất kỳ lấy 1 Ảnh; pick2: nhận (Núi hoặc Rừng) + (Nắng hoặc Nước); can: nhận 1 Bình nước; shop: được mua 1 Đồ dùng
const DM_CAMP_SPOTS=[5,7,9];
const DM_CAMP=[
 [{p:{A:1},g:{M:3}},{g:{F:1},ph1:1},{p:{S:1},dice:2},{payAny:2,g:{A:2}}],
 [{payPh:1,g:{A:2}},{p:{A:1},g:{F:3}},{g:{M:1},ph1:1},{payAny:2,g:{A:2}}],
 [{payPh:1,g:{A:2}},{pick2:1},{p:{F:1},g:{W:5}},{bug:1,ph1:1}],
 [{p:{A:1},g:{F:3}},{g:{M:1},ph1:1},{p:{W:1},any:2},{g:{S:2},shop:1}],
 [{g:{A:1}},{payPh:1,g:{M:1,F:1,S:1,W:1}},{g:{F:1},ph1:1},{g:{S:2},shop:1}],
 [{p:{F:1},g:{S:5}},{p:{W:1},dice:2},{p:{A:1},g:{M:3}},{bug:1,ph1:1}],
 [{payPh:1,g:{M:1,F:1,S:1,W:1}},{can:1,shop:1},{p:{M:1},g:{S:5}},{ph1:1}],
 [{pick2:1},{p:{M:1},g:{W:5}},{p:{S:1},any:2},{ph1:1}]];
const DM_CAMP_TXT=c=>{ const a=[], gs=g=>Object.entries(g).map(([k,v])=>v+' '+DM_TN[k]).join(' + ');
  const pay=c.p?gs(c.p):c.payAny?c.payAny+' tài nguyên bất kỳ':c.payPh?c.payPh+' Ảnh':'';
  const get=[]; if(c.g) get.push(gs(c.g)); if(c.any) get.push(c.any+' tài nguyên tùy chọn'); if(c.dice) get.push('tung xúc xắc '+c.dice+' lần'); if(c.bug) get.push('lấy huy hiệu Bọ rùa'); if(c.pick2) get.push('1 Núi hoặc Rừng + 1 Nắng hoặc Nước'); if(c.can) get.push('1 Bình nước');
  let s=pay?'Trả '+pay+' để nhận '+get.join(', '):(get.length?'Nhận '+get.join(', '):'');
  if(c.ph1) a.push('được đổi 1 tài nguyên bất kỳ lấy 1 Ảnh'); if(c.shop) a.push('được mua 1 Đồ dùng');
  return (s?s+(a.length?', rồi ':''):'')+(a.length?(s?a.join(', '):a.join(', ').replace(/^./,x=>x.toUpperCase())):'')+'.'; };
const DM_GEAR_TXT=g=>({disc:`Mua thẻ phong cảnh: bớt 1 ${DM_TN[g.x]}.`,sub:`Mua thẻ phong cảnh: được trả ${DM_TN[g.y]} thay cho ${DM_TN[g.x]}.`,site:`Mỗi lần dừng ở ${DM_SITE_N[g.s]}: nhận thêm 1 ${DM_TN[g.x]}.`,photo:`Mỗi lượt chụp ảnh: nhận thêm 1 ${DM_TN[g.x]}.`,
  end:`Mỗi lần tới Cuối đường: nhận 1 ${DM_TN[g.x]}.`,inst:'Mua xong nhận ngay: '+Object.entries(g.g||{}).map(([k,v])=>v+' '+DM_TN[k]).join(', ')+'.',resv:'Mua thẻ đã dự trữ: bớt 1 tài nguyên bất kỳ.'})[g.k];

/* ---------- Bình nước: 3 hàng, mỗi hàng 2 ô. Đổ Nước nhận trong lượt vào 1 hàng để nhận thưởng của mọi ô trong hàng (mỗi hàng 1 lần/mùa) ---------- */
const DM_CANS=[
 ...Array(5).fill({g:{F:1}}),...Array(5).fill({g:{M:1}}),...Array(5).fill({g:{S:2}}),...Array(4).fill({ph:1}),...Array(3).fill({x:'wild'}),...Array(2).fill({die:1})
].map((c,id)=>Object.assign({},c,{id}));
const DM_CAN_TXT=c=>c.x==='wild'?'Đổi 1 tài nguyên lấy 1 Động vật':c.ph?'Đổi 1 tài nguyên lấy 1 Ảnh':c.die?'Tung xúc xắc':'Nhận '+Object.entries(c.g).map(([k,v])=>v+' '+DM_TN[k]).join(' + ');

/* ---------- 10 thẻ Đam mê ---------- */
// req: park(x,n) thăm n thẻ có x trong chi phí; sym(x,n) có n biểu tượng x trên thẻ đã mua; gear(n); wph (dùng Động vật để chụp ảnh); ia(n)
const DM_PAS=[
 {name:'Ngắm chim',req:{k:'park',x:'S',n:2},gk:'disc',x:'S',ek:'park',ex:'S'},
 {name:'Chèo thuyền kayak',req:{k:'park',x:'W',n:2},gk:'disc',x:'W',ek:'park',ex:'W'},
 {name:'Lâm nghiệp',req:{k:'park',x:'F',n:3},gk:'disc',x:'F',ek:'park',ex:'F'},
 {name:'Leo núi',req:{k:'park',x:'M',n:3},gk:'disc',x:'M',ek:'park',ex:'M'},
 {name:'Thực vật học',req:{k:'sym',x:'F',n:3},gk:'swapA',x:'F',ek:'sym2',ex:'F'},
 {name:'Leo vách đá',req:{k:'sym',x:'M',n:3},gk:'swapA',x:'M',ek:'sym2',ex:'M'},
 {name:'Sưu tầm',req:{k:'gear',n:2},gk:'freegear',ek:'gear'},
 {name:'Nhiếp ảnh động vật',req:{k:'wph'},gk:'wph2',ek:'ph3'},
 {name:'Phiêu lưu',req:{k:'ia',n:2},gk:'iadie',ek:'ia'},
 {name:'Bơi lội',req:{k:'sym',x:'W',n:3},gk:'filldie',ek:'sym2',ex:'W'}].map((p,id)=>Object.assign(p,{id}));
/* 5 màu người chơi, mỗi màu 2 thẻ Đam mê */
const DM_PCOLS=[{n:'Vàng',ids:[0,7]},{n:'Xanh dương',ids:[1,9]},{n:'Xanh lá',ids:[2,4]},{n:'Đỏ',ids:[3,5]},{n:'Tím',ids:[6,8]}];
DM_PCOLS.forEach((c,ci)=>c.ids.forEach(id=>DM_PAS[id].col=ci));
const DM_PAS_REQ=p=>({park:`Mua ${p.req.n} thẻ phong cảnh có ít nhất 1 ${DM_TN[p.req.x]} trong chi phí`,sym:`Có ${p.req.n} biểu tượng ${DM_TN[p.req.x]} trên các thẻ phong cảnh đã mua`,gear:`Mua ${p.req.n} Đồ dùng`,wph:'Dùng 1 Động vật để chụp ảnh',ia:`Mua ${p.req.n} thẻ phong cảnh có hành động tức thì`})[p.req.k];
const DM_PAS_GEAR=p=>({disc:`Từ nay mọi thẻ phong cảnh bớt 1 ${DM_TN[p.x]}.`,swapA:`Mỗi lần nhận ${DM_TN[p.x]}, nhận Động vật thay thế.`,freegear:'Nhận ngay 1 Đồ dùng miễn phí (lá lật hoặc lá úp).',wph2:'Chụp ảnh bằng 1 Động vật được 2 Ảnh.',iadie:'Mua thẻ có hành động tức thì: tung thêm xúc xắc.',filldie:'Mỗi lần đổ Nước vào bình: tung thêm xúc xắc.'})[p.gk];
const DM_PAS_END=p=>({park:`Cuối game: +1 điểm cho mỗi thẻ phong cảnh có ${DM_TN[p.ex]}.`,sym2:`Cuối game: +1 điểm cho mỗi 2 biểu tượng ${DM_TN[p.ex]} trên thẻ đã mua.`,gear:'Cuối game: +1 điểm cho mỗi Đồ dùng.',ph3:'Cuối game: +1 điểm cho mỗi 3 Ảnh.',ia:'Cuối game: +1 điểm cho mỗi thẻ có hành động tức thì.'})[p.ek];

/* ---------- điểm dừng ---------- */
// 8 điểm xếp ngẫu nhiên mỗi mùa + Trạm phong cảnh cố định ở ô thứ 5
const DM_BASIC=['rung','nui','thunglung','bien','ngam','dongvat','xucxac','cho','tram'], DM_ADV=[];
/* 6 mặt xúc xắc và điểm dừng tương ứng (đặt Bọ rùa) */
const DM_DICE=[{g:{S:2},t:'2 Nắng',s:'thunglung'},{g:{W:2},t:'2 Nước',s:'bien'},{can:1,t:'1 Bình nước',s:'ngam'},{g:{A:1},t:'1 Động vật',s:'dongvat'},{g:{M:1},t:'1 Núi',s:'nui'},{g:{F:1},t:'1 Rừng',s:'rung'}];
const DM_SITE_TXT={rung:'Nhận 1 Rừng',nui:'Nhận 1 Núi',thunglung:'Nhận 2 Nắng',bien:'Nhận 2 Nước',ngam:'Đổi 1 tài nguyên lấy 1 Ảnh, hoặc nhận 1 Bình nước',dongvat:'Đổi 1 tài nguyên lấy 1 Động vật',
  xucxac:'Tung xúc xắc: 2 Nắng / 2 Nước / 1 Bình nước / 1 Động vật / 1 Núi / 1 Rừng',cho:'Mua 1 Đồ dùng bằng Nắng (hoặc 2 Nắng rút lá trên cùng)',tram:'Dự trữ 1 thẻ phong cảnh, hoặc mua 1 hay nhiều thẻ phong cảnh'};

const DM=(()=>{
  const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const nm=(S,i)=>S.seats[i].name;
  const tokN=P=>DM_TOK.reduce((s,k)=>s+P.t[k],0);
  const season=S=>DM_SEAS[S.stiles[S.sIdx]];
  const gearOf=P=>P.gear.map(i=>DM_GEAR[i]);
  const pasG=(P,k)=>P.pflip==='gear'&&DM_PAS[P.pas].gk===k?DM_PAS[P.pas]:null;
  const fx=(S,o)=>{ S.seq=(S.seq||0)+1; S.fx=Object.assign({n:S.seq,seat:S.turn},o); };
  const E_=S=>S.trail.length-1;

  /* ----- tạo ván ----- */
  function newGame(seats,t){ const n=seats.length;
    const cs=shuffle(DM_CANS.map(c=>c.id));
    const pick=s=>shuffle(DM_SEAS.filter(x=>x.s===s).map(x=>x.id))[0];
    const S={seats:seats.map(s=>({name:s.name,bot:!!s.bot,lvl:s.lvl||null,peer:s.peer||null,pid:s.pid||null,color:s.color})),
      P:seats.map((_,si)=>({col:null,t:{F:0,M:0,S:0,W:0,A:0},ph:0,parks:[],res:[],gear:[],cans:[[null,null],[null,null],[null,null]],rowUsed:[false,false,false],
        fire:true,pas:null,popts:[],pflip:null,wph:false,h:[0,0],gw:0,gu:{},bugUsed:false})),
      pdeck:shuffle(DM_PARKS.map(p=>p.id)), pvis:[], gdeck:shuffle(DM_GEAR.map(g=>g.id)), gvis:[], cstack:cs, cvis:[],
      stiles:[pick(0),pick(1),pick(2)], campBars:shuffle(DM_CAMP.map((_,i)=>i)).slice(0,3), trail:[], wx:{}, bugPos:-1, bug:-1, endFirst:{park:false,photo:false,gear:false},
      sIdx:0, first:0, phase:'color', cpool:DM_PCOLS.map((c,i)=>i), copts:[], turn:0, pend:null, log:[], turnAt:t, turns:0, winner:-1, fx:null, seq:0, n, sbLog:[]};
    S.P.forEach(P=>{ P.cans[0][0]=S.cstack.pop(); });
    for(let i=0;i<3;i++){ S.pvis.push(S.pdeck.pop()); S.gvis.push(S.gdeck.pop()); S.cvis.push(S.cstack.pop()); }
    S.first=Math.floor(Math.random()*n); S.turn=S.first;
    setupTrail(S); S.log.unshift('Lần lượt từng người chọn 1 trong 2 màu nhân vật được đưa ra, rồi chọn 1 trong 2 thẻ Đam mê cùng màu.');
    offerCol(S,t); return S; }
  /* người đang được chọn màu: người chưa có màu đầu tiên tính từ Người đi đầu (khung bàn có thể đổi S.first sau khi tung xúc xắc chọn lượt) */
  function colTurn(S){ for(let k=0;k<S.n;k++){ const j=(S.first+k)%S.n; if(S.P[j].col==null) return j; } return -1; }
  /* chọn màu nhân vật: lần lượt từ Người đi đầu, mỗi người được đưa 2 màu ngẫu nhiên trong số màu còn lại (5 → 4 → 3 → 2); người cuối cùng của bàn 5 người nhận màu còn lại */
  function offerCol(S,t){ S.copts=shuffle(S.cpool.slice()).slice(0,2); S.turnAt=t; if(S.copts.length===1) setCol(S,colTurn(S),S.copts[0],t); }
  function setCol(S,seat,c,t){ const P=S.P[seat]; P.col=c; P.popts=shuffle(DM_PCOLS[c].ids.slice()); S.cpool=S.cpool.filter(x=>x!==c); S.seq=(S.seq||0)+1; S.cpick={seat,c,n:S.seq};
    S.log.unshift(nm(S,seat)+' chọn màu '+DM_PCOLS[c].n+'.'); if(S.seats[seat].bot) P.pas=P.popts[0];
    if(colTurn(S)<0){ S.phase='passion'; S.copts=[]; S.turnAt=t; checkPasDone(S,t); } else offerCol(S,t); }
  function setupTrail(S){ const all=shuffle(DM_BASIC.filter(k=>k!=='tram')); all.splice(4,0,'tram'); /* Trạm phong cảnh luôn ở ô thứ 5 */
    S.trail=['dau'].concat(all,['cuoi']); S.wx={}; for(let i=2;i<S.trail.length-1;i++) S.wx[i]=(i%2===0)?'S':'W';
    const f=Math.floor(Math.random()*6); S.bugPos=S.trail.indexOf(DM_DICE[f].s);
    S.P.forEach(P=>{ P.h=[0,0]; P.es=[null,null]; }); S.endFirst={park:false,photo:false,gear:false};
    S.campTok={}; DM_CAMP_SPOTS.forEach(i=>S.campTok[i]=true); S.campUsed=[null,null,null,null];
    S.log.unshift(season(S).name+' (mùa '+(S.sIdx+1)+'/'+DM_SEASONS+'). '+DM_SEA_TXT(season(S))); }
  function checkPasDone(S,t){ if(S.phase==='passion'&&S.P.every(P=>P.pas!=null)){ S.phase='play'; S.turn=S.first; S.turnAt=t; S.log.unshift(nm(S,S.turn)+' giữ thẻ Người đi đầu, đi trước.'); } }

  /* ----- nhận tài nguyên ----- */
  function gain(S,seat,k,n){ const P=S.P[seat]; if(!n) return;
    if((k==='F'||k==='M')&&pasG(P,'swapA')&&DM_PAS[P.pas].x===k) k='A';
    P.t[k]+=n; if(k==='W') P.gw+=n;
    /* sự kiện nhận tài nguyên (cho hoạt ảnh), gộp theo từng lần áp dụng hành động */
    if(!S.gx||S.gx.b!==S.aid){ S.gseq=(S.gseq||0)+1; S.gx={b:S.aid,n:S.gseq,list:[]}; } S.gx.list.push({seat,k,n}); }
  function gainG(S,seat,g){ Object.entries(g||{}).forEach(([k,v])=>gain(S,seat,k,v)); }
  function takeCan(S,from){ let cid; S.undo=null;
    if(from!=null&&from>=0){ cid=S.cvis[from]; if(cid==null) return null; S.cvis.splice(from,1); if(S.cstack.length) S.cvis.push(S.cstack.pop()); }
    else { if(!S.cstack.length) return null; cid=S.cstack.pop(); } return cid; }
  /* ô trống đầu tiên theo hàng ngang (trái → phải), hết hàng mới xuống hàng dưới */
  const firstEmpty=P=>{ for(let r=0;r<P.cans.length;r++) for(let s=0;s<2;s++) if(P.cans[r][s]==null) return [r,s]; return null; };
  /* bot: ưu tiên hàng còn 1 ô trống chưa dùng mùa này */
  const botSlot=P=>{ const r=P.cans.findIndex((row,i)=>row[0]!=null&&row[1]==null&&!P.rowUsed[i]); return r>=0?[r,1]:firstEmpty(P); };
  function putCan(S,seat,cid,r,s){ const P=S.P[seat]; P.cans[r][s]=cid; S.log.unshift(nm(S,seat)+' đặt Bình nước vào hàng '+(r+1)+': '+DM_CAN_TXT(DM_CANS[cid])+'.'); }
  /* bình nước không giới hạn: hết ô trống thì mở thêm 1 hàng mới */
  const ensureRoom=P=>{ if(!firstEmpty(P)){ P.cans.push([null,null]); P.rowUsed.push(false); } return firstEmpty(P); };
  const emptyN=P=>P.cans.reduce((s,row)=>s+(row[0]==null)+(row[1]==null),0);
  /* bình nước nhận được (thẻ phong cảnh, xúc xắc, thưởng mùa) vào hàng chờ: người chơi tự chọn ô đặt */
  function gainCan(S,seat,from){ const P=S.P[seat]; P.canQ=P.canQ||[];
    const cid=takeCan(S,from); if(cid==null) return false; P.canQ.push(cid); S.log.unshift(nm(S,seat)+' nhận 1 Bình nước, chọn ô đặt.'); return true; }
  function rollDie(S,seat,why){ S.undo=null; S.diceUntil=Date.now()+5200; const f=Math.floor(Math.random()*6), d=DM_DICE[f]; let alt=false;
    if(d.can){ if(S.cvis.length||S.cstack.length) S.P[seat].pickQ=(S.P[seat].pickQ||0)+1; else { gain(S,seat,'W',1); alt=true; } } else gainG(S,seat,d.g);
    S.log.unshift(nm(S,seat)+' tung xúc xắc'+(why?' ('+why+')':'')+': '+d.t+(alt?' (bình nước đầy, nhận 1 Nước thay)':'')+'.');
    /* sự kiện xúc xắc riêng, công khai cho mọi người; nhiều lần tung trong 1 hành động được gộp */
    if(!S.dfx||S.dfx.b!==S.aid||S.dfx.seat!==seat){ S.dseq=(S.dseq||0)+1; S.dfx={b:S.aid,n:S.dseq,seat,why:why||'Điểm Xúc xắc',r:[]}; } S.dfx.r.push({f,alt});
    fx(S,{t:'dice',f:[f],seat}); return f; }
  function takeBug(S,seat){ if(S.bug!==seat){ S.bug=seat; S.log.unshift(nm(S,seat)+' lấy huy hiệu Bọ rùa.'); } }

  /* ----- chi phí thẻ phong cảnh ----- */
  function parkCost(S,P,pid,reserved){ const c=Object.assign({},DM_PARKS[pid].c);
    gearOf(P).forEach(g=>{ if(g.k==='disc'&&c[g.x]>0) c[g.x]--; });
    const pg=pasG(P,'disc'); if(pg&&c[pg.x]>0) c[pg.x]--;
    let any=reserved&&gearOf(P).some(g=>g.k==='resv')?1:0; return {c,any}; }
  // trả: đúng loại, đồ dùng đổi loại, rồi Động vật thay thế. Động vật in trên thẻ phải trả bằng Động vật
  function payPlan(S,P,pid,reserved,have0){ const {c,any}=parkCost(S,P,pid,reserved); const have=Object.assign({},have0||P.t), pay={F:0,M:0,S:0,W:0,A:0};
    const need={F:c.F,M:c.M,S:c.S,W:c.W}; if(have.A<c.A) return null; have.A-=c.A; pay.A+=c.A;
    ['F','M','S','W'].forEach(k=>{ const u=Math.min(have[k],need[k]); have[k]-=u; pay[k]+=u; need[k]-=u; });
    gearOf(P).filter(g=>g.k==='sub').forEach(g=>{ const u=Math.min(have[g.y],need[g.x]); have[g.y]-=u; pay[g.y]+=u; need[g.x]-=u; });
    let rest=Math.max(0,need.F+need.M+need.S+need.W-any); if(have.A<rest) return null; pay.A+=rest;
    if(any&&(need.F+need.M+need.S+need.W)===0){ for(const k of ['A','S','W','F','M']) if(pay[k]>0&&!(k==='A'&&pay.A<=c.A)){ pay[k]--; break; } }
    return pay; }
  const canVisit=(S,P,pid,res)=>!!payPlan(S,P,pid,res);
  const gearCost=(S,seat,gid)=>S.P[seat]&&S.P[seat].freeG?0:(gid==='deck'?2:DM_GEAR[gid].cost);
  const canBuyAny=(S,seat,extraS)=>{ const s=S.P[seat].t.S+(extraS||0)+S.P[seat].t.A; return S.gvis.some(g=>s>=gearCost(S,seat,g))||(S.gdeck.length&&s>=gearCost(S,seat,'deck')); };
  const photoCost=()=>1;

  /* ----- di chuyển ----- */
  const occupied=(S,pos)=>S.P.some(P=>P.h.includes(pos));
  const lastOnTrail=(S,seat)=>S.P.every((P,i)=>i===seat||(P.h[0]>=E_(S)&&P.h[1]>=E_(S)));
  function siteDoable(S,seat,pos){ return normalDoable(S,seat,pos)||campDoable(S,seat,pos); }
  function normalDoable(S,seat,pos){ const P=S.P[seat], s=S.trail[pos], w=S.wx[pos], tn=tokN(P)+(w?1:0);
    if(s==='dongvat') return tn-P.t.A>=1; /* phải có tài nguyên khác Động vật để đổi */
    if(s==='cho'){ const sun=P.t.S+P.t.A+(w==='S'?1:0)+(gearOf(P).some(g=>g.k==='site'&&g.s==='cho'&&g.x==='S')?1:0); return S.gvis.some(g=>sun>=gearCost(S,seat,g))||(S.gdeck.length>0&&sun>=gearCost(S,seat,'deck')); }
    if(s==='ngam') return tn>=1||(S.cstack.length+S.cvis.length>0);
    return true; }
  function legalMoves(S,seat){ const P=S.P[seat], E=E_(S), out=[];
    if(lastOnTrail(S,seat)){ P.h.forEach((x,h)=>{ if(x<E&&!(h===1&&P.h[0]===P.h[1]&&P.h[0]<E&&out.length)) out.push({h,to:E,fire:false}); }); return out; }
    P.h.forEach((x,h)=>{ if(x>=E) return; if(h===1&&P.h[0]===P.h[1]) return;
      for(let to=x+1;to<=E;to++){ if(to===E){ out.push({h,to,fire:false}); continue; } const occ=occupied(S,to); if(occ&&!P.fire) continue; if(!siteDoable(S,seat,to)) continue; out.push({h,to,fire:occ}); } });
    return out; }

  /* ----- hành động tại điểm dừng ----- */
  function siteGear(S,seat,s){ const P=S.P[seat]; gearOf(P).forEach(g=>{ if(g.k==='site'&&g.s===s&&!P.gu[g.id]){ P.gu[g.id]=1; gain(S,seat,g.x,1); } }); }
  function doSite(S,seat,pos){ const s=S.trail[pos];
    switch(s){
      case 'rung': gain(S,seat,'F',1); siteGear(S,seat,s); return null;
      case 'nui': gain(S,seat,'M',1); siteGear(S,seat,s); return null;
      case 'thunglung': gain(S,seat,'S',2); siteGear(S,seat,s); return null;
      case 'bien': gain(S,seat,'W',2); siteGear(S,seat,s); return null;
      case 'xucxac': rollDie(S,seat); siteGear(S,seat,s); return null;
      case 'dongvat': siteGear(S,seat,s); return {k:'pay',why:'wild'};
      case 'ngam': siteGear(S,seat,s); return {k:'vista'};
      case 'cho': siteGear(S,seat,s); return {k:'act',where:'shop'};
      case 'tram': siteGear(S,seat,s); return {k:'act',where:'park'}; }
    return null; }
  /* ----- cắm trại ----- */
  const campBar=S=>DM_CAMP[S.campBars[S.sIdx]];
  function cellOk(S,seat,i){ const P=S.P[seat], c=campBar(S)[i]; if(!c||S.campUsed[i]!=null) return false;
    if(c.p&&Object.entries(c.p).some(([k,v])=>P.t[k]<v)) return false; if(c.payAny&&tokN(P)<c.payAny) return false; if(c.payPh&&P.ph<c.payPh) return false;
    if(c.can&&!(S.cvis.length||S.cstack.length)&&!c.shop) return false; return true; }
  const campDoable=(S,seat,pos)=>!!(S.campTok&&S.campTok[pos])&&[0,1,2,3].some(i=>cellOk(S,seat,i));
  function campCell(S,seat,i,t){ const P=S.P[seat], c=campBar(S)[i]; S.campUsed[i]=seat;
    if(c.p) DM_TOK.forEach(k=>{ if(c.p[k]) P.t[k]-=c.p[k]; }); if(c.payPh) P.ph-=c.payPh;
    S.log.unshift(nm(S,seat)+' cắm trại ở ô '+(i+1)+': '+DM_CAMP_TXT(c)); fx(S,{t:'can'});
    const q=[]; if(c.payAny) q.push({t:'payAny',n:c.payAny}); if(c.g) q.push({t:'gain',g:c.g}); if(c.bug) q.push({t:'bug'}); if(c.dice) q.push({t:'dice',n:c.dice});
    if(c.any) q.push({t:'any',n:c.any}); if(c.pick2) q.push({t:'pick2'}); if(c.can) q.push({t:'can'}); if(c.ph1) q.push({t:'ph1'}); if(c.shop) q.push({t:'shop'});
    runQ(S,seat,q,t); }
  function runQ(S,seat,q,t){ const P=S.P[seat];
    while(q.length){ const st=q.shift();
      if(st.t==='gain'){ gainG(S,seat,st.g); continue; }
      if(st.t==='bug'){ takeBug(S,seat); continue; }
      if(st.t==='dice'){ for(let d=0;d<st.n;d++) rollDie(S,seat,'cắm trại'); continue; }
      if(st.t==='can'&&!(S.cvis.length||S.cstack.length)) continue;
      if(st.t==='ph1'&&tokN(P)<1) continue;
      if(st.t==='shop'){ if(!canBuyAny(S,seat)) continue; S.pend={k:'act',where:'shop',at:t}; return; }
      S.pend={k:'cstep',st,q,at:t}; return; }
    S.pend=null; afterAction(S,seat,t); }
  function campStep(S,seat,a,t){ const P=S.P[seat], pd=S.pend, st=pd.st;
    if(st.t==='payAny'){ if(a.t!=='cpay'||!payToks(P,a.toks||{},st.n)) return false; }
    else if(st.t==='any'){ const g=a.g||{}; let n=0; for(const k of DM_TOK){ const v=+g[k]||0; if(v<0) return false; n+=v; } if(a.t!=='cgain'||n!==st.n) return false; gainG(S,seat,g); }
    else if(st.t==='pick2'){ if(a.t!=='cpick2'||!['M','F'].includes(a.a)||!['S','W'].includes(a.b)) return false; gain(S,seat,a.a,1); gain(S,seat,a.b,1); }
    else if(st.t==='can'){ if(a.t!=='ccan') return false; ensureRoom(P); const cid=takeCan(S,a.i); if(cid==null) return false; S.pend={k:'place',cid,at:t,q:pd.q}; return true; }
    else if(st.t==='ph1'){ if(a.t==='skip'){} else if(a.t!=='cphoto'||!takePhoto(S,seat,a.toks||{})||DM_TOK.reduce((s,k)=>s+(+(a.toks||{})[k]||0),0)!==1) return false; }
    else return false;
    runQ(S,seat,pd.q,t); return true; }
  function autoStep(S,seat){ const P=S.P[seat], st=S.pend.st;
    if(st.t==='payAny'){ const toks={}, have=Object.assign({},P.t); for(let n=0;n<st.n;n++){ const k=['S','W','F','M','A'].sort((a,b)=>have[b]-have[a])[0]; have[k]--; toks[k]=(toks[k]||0)+1; } return {t:'cpay',toks}; }
    if(st.t==='any'){ const tg=targetNeed(S,seat); let k='W'; if(tg){ let m=-1; DM_TOK.forEach(x=>{ const d=tg.cost[x]-P.t[x]; if(x!=='A'&&d>m){ m=d; k=x; } }); } return {t:'cgain',g:{[k]:st.n}}; }
    if(st.t==='pick2') return {t:'cpick2',a:P.t.M<=P.t.F?'M':'F',b:P.t.S<=P.t.W?'S':'W'};
    if(st.t==='can') return {t:'ccan',i:S.cvis.length?0:-1};
    if(st.t==='ph1'){ const k=cheapKey(P,false); return k&&tokN(P)>4?{t:'cphoto',toks:{[k]:1}}:{t:'skip'}; }
    return {t:'skip'}; }
  function fillRow(S,seat,r){ const P=S.P[seat], row=P.cans[r]; if(P.rowUsed[r]||row[0]==null&&row[1]==null||P.t.W<1||P.gw<1) return false;
    P.t.W--; P.gw--; P.rowUsed[r]=true; const who=nm(S,seat);
    row.forEach(cid=>{ if(cid==null) return; const c=DM_CANS[cid];
      if(c.g) gainG(S,seat,c.g);
      else if(c.die) rollDie(S,seat,'bình nước');
      else if(c.x==='wild'||c.ph){ const k=cheapKey(P,c.ph?true:false); if(k){ P.t[k]--; if(c.ph){ P.ph++; } else P.t.A++; } } });
    S.log.unshift(who+' đổ Nước vào hàng bình '+(r+1)+'.'); fx(S,{t:'can'});
    if(pasG(P,'filldie')) rollDie(S,seat,'Bơi lội');
    return true; }
  function cheapKey(P,allowA){ const o=['S','W','F','M'].sort((a,b)=>P.t[b]-P.t[a]); for(const k of o) if(P.t[k]>0) return k; return allowA&&P.t.A>0?'A':null; }

  /* ----- thẻ phong cảnh, đồ dùng, ảnh ----- */
  function reservePark(S,seat,src,i){ const P=S.P[seat]; let pid;
    if(src==='deck'){ if(!S.pdeck.length) return false; pid=S.pdeck.pop(); S.undo=null; } else { pid=S.pvis[i]; if(pid==null) return false; S.pvis.splice(i,1); }
    P.res.push(pid); S.log.unshift(nm(S,seat)+' dự trữ '+DM_PARKS[pid].name+'.'); return true; }
  function visitPark(S,seat,src,i){ const P=S.P[seat]; const pid=src==='res'?P.res[i]:S.pvis[i]; if(pid==null) return false;
    const pay=payPlan(S,P,pid,src==='res'); if(!pay) return false; DM_TOK.forEach(k=>P.t[k]-=pay[k]);
    if(src==='res') P.res.splice(i,1); else S.pvis.splice(i,1);
    const p=DM_PARKS[pid]; P.parks.push(pid); S.log.unshift(nm(S,seat)+' mua thẻ '+p.name+' (+'+p.pts+' điểm)!'); fx(S,{t:'park',pid});
    if(p.ia){ const ia=p.ia; if(ia.g) gainG(S,seat,ia.g); else if(ia.can){ if(S.cvis.length||S.cstack.length) P.pickQ=(P.pickQ||0)+1; } else if(ia.die) rollDie(S,seat,p.name); else if(ia.bug) takeBug(S,seat);
      if(pasG(P,'iadie')) rollDie(S,seat,'Phiêu lưu'); }
    return true; }
  function buyGear(S,seat,i){ const P=S.P[seat]; const deck=i==='deck'; const gid=deck?S.gdeck[S.gdeck.length-1]:S.gvis[i]; if(gid==null) return false;
    const c=gearCost(S,seat,deck?'deck':gid); if(!payToks(P,sunPay(P,c),c)) return false;
    S.undo=null; if(deck) S.gdeck.pop(); else { S.gvis.splice(i,1); if(S.gdeck.length) S.gvis.unshift(S.gdeck.pop()); }
    const fr=!!P.freeG; P.freeG=false; P.gear.push(gid); const g=DM_GEAR[gid]; if(g.k==='inst') gainG(S,seat,g.g); S.log.unshift(nm(S,seat)+(fr?' nhận miễn phí ':' mua ')+g.name+(deck?' (rút lá trên cùng)':'')+'.'); fx(S,{t:'gear'}); return true; }
  function sunPay(P,c){ const s=Math.min(P.t.S,c); return {S:s,A:c-s}; }
  function takePhoto(S,seat,toks){ const P=S.P[seat], n=DM_TOK.reduce((s,k)=>s+(+(toks&&toks[k])||0),0);
    if(n<1||n>2) return false; if(n===2&&(S.bug!==seat||P.bugUsed)) return false;
    if(!payToks(P,toks,n)) return false; let got=n;
    if(+toks.A>0){ P.wph=true; if(pasG(P,'wph2')) got+= +toks.A; }
    if(n===2) P.bugUsed=true;
    P.ph+=got; gearOf(P).forEach(g=>{ if(g.k==='photo'&&!P.gu[g.id]){ P.gu[g.id]=1; gain(S,seat,g.x,1); } });
    S.log.unshift(nm(S,seat)+' chụp '+got+' Ảnh.'); fx(S,{t:'photo'}); return true; }
  function payToks(P,toks,n){ let s=0; for(const k of DM_TOK){ const v=+(toks&&toks[k])||0; if(v<0||v>P.t[k]) return false; s+=v; } if(s!==n) return false; DM_TOK.forEach(k=>P.t[k]-=(+(toks[k])||0)); return true; }

  /* ----- đam mê ----- */
  function pasDone(P){ if(P.pas==null) return false; const r=DM_PAS[P.pas].req, sy=syms(P);
    return {park:()=>P.parks.filter(id=>DM_PARKS[id].c[r.x]>0).length>=r.n, sym:()=>sy[r.x]>=r.n, gear:()=>P.gear.length>=r.n, wph:()=>P.wph, ia:()=>P.parks.filter(id=>DM_PARKS[id].ia).length>=r.n}[r.k](); }
  function pasPts(P){ if(P.pflip!=='end') return 0; const p=DM_PAS[P.pas], sy=syms(P);
    return {park:()=>P.parks.filter(id=>DM_PARKS[id].c[p.ex]>0).length, sym2:()=>Math.floor(sy[p.ex]/2), gear:()=>P.gear.length, ph3:()=>Math.floor(P.ph/3), ia:()=>P.parks.filter(id=>DM_PARKS[id].ia).length}[p.ek](); }

  /* ----- vòng lượt ----- */
  function afterAction(S,seat,t){ const P=S.P[seat];
    if(P.pickQ>0&&(S.cvis.length||S.cstack.length)){ S.pend={k:'pickcan',at:t}; return; } P.pickQ=0;
    if(P.canQ&&P.canQ.length){ ensureRoom(P); S.pend={k:'place',cid:P.canQ.shift(),at:t}; return; }
    if(P.pas!=null&&!P.pflip&&pasDone(P)){ S.pend={k:'passion'}; return; }
    if(canFillAny(P)){ S.pend={k:'can'}; return; }
    finishTurn(S,seat,t); }
  const canFillAny=P=>P.gw>0&&P.t.W>0&&P.cans.some((row,r)=>!P.rowUsed[r]&&(row[0]!=null||row[1]!=null));
  function finishTurn(S,seat,t){ const P=S.P[seat]; S.undo=null;
    const over=tokN(P)-DM_MAXTOK; if(over>0&&!(S.pend&&S.pend.k==='discard')){ S.pend={k:'discard',n:over,at:t}; S.log.unshift(nm(S,seat)+' có quá 12 tài nguyên, phải bỏ '+over+'.'); return; }
    S.pend=null; P.gw=0; P.gu={}; P.bugUsed=false;
    while(S.pvis.length<3&&S.pdeck.length) S.pvis.unshift(S.pdeck.pop());
    nextTurn(S,t); }
  function nextTurn(S,t){ const E=E_(S), n=S.n;
    if(S.P.every(P=>P.h[0]>=E&&P.h[1]>=E)){ endSeason(S,t); return; }
    let nx=S.turn; for(let k=0;k<n;k++){ nx=(nx+1)%n; const P=S.P[nx]; if(P.h[0]<E||P.h[1]<E) break; }
    S.turn=nx; S.turnAt=t; S.turns++; queuePlace(S,t); }
  function queuePlace(S,t){ const P=S.P[S.turn]; if(S.phase==='play'&&!S.pend&&P.canQ&&P.canQ.length&&ensureRoom(P)) S.pend={k:'place',cid:P.canQ.shift(),at:t,start:true}; }
  function mostOf(S,f){ const v=S.P.map(f), m=Math.max(...v); return m>0?v.map((x,i)=>x===m?i:-1).filter(i=>i>=0):[]; }
  function endSeason(S,t){ const se=season(S);
    if(se.s<2){ const ws=mostOf(S,P=>P.t[se.need]);
      ws.forEach(i=>{ if(se.b==='gear'){ if(S.gdeck.length){ const gid=S.gdeck.pop(); S.P[i].gear.push(gid); const g=DM_GEAR[gid]; if(g.k==='inst') gainG(S,i,g.g); S.log.unshift(nm(S,i)+' nhận thưởng mùa: '+g.name+'.'); } }
        else if(se.b==='ph'){ S.P[i].ph++; S.log.unshift(nm(S,i)+' nhận thưởng mùa: 1 Ảnh.'); }
        else if(se.b==='A'){ S.P[i].t.A++; S.log.unshift(nm(S,i)+' nhận thưởng mùa: 1 Động vật.'); }
        else if(se.b==='can'){ gainCan(S,i); } });
      S.sbLog.push({s:se.s,w:ws});
      if(!ws.length) S.log.unshift('Không ai đạt thưởng '+se.name+'.'); }
    S.P.forEach(P=>{ P.rowUsed=P.cans.map(()=>false); P.fire=true; P.gw=0; });
    if(S.sIdx>=DM_SEASONS-1){ finish(S); return; }
    if(S.gvis.length){ S.gvis.pop(); if(S.gdeck.length) S.gvis.unshift(S.gdeck.pop()); }
    S.sIdx++; setupTrail(S);
    S.phase='play'; S.pend=null; S.turn=S.first; S.turnAt=t; S.turns++; S.log.unshift(nm(S,S.first)+' (Người đi đầu) đi trước mùa mới.'); fx(S,{t:'season'}); queuePlace(S,t); }

  /* ----- điểm ----- */
  function syms(P){ const c={F:0,M:0,S:0,W:0,A:0}; P.parks.forEach(id=>DM_TOK.forEach(k=>c[k]+=DM_PARKS[id].c[k])); return c; }
  function photoBonus(S){ const ph=S.P.map(P=>P.ph), out=ph.map(()=>0); const m=Math.max(...ph); if(m<=0) return out;
    const top=ph.map((v,i)=>v===m?i:-1).filter(i=>i>=0);
    if(S.n<=3){ top.forEach(i=>out[i]=3); return out; }
    top.forEach(i=>out[i]=4); if(top.length===1){ const rest=ph.filter(v=>v<m), m2=rest.length?Math.max(...rest):0; if(m2>0) ph.forEach((v,i)=>{ if(v===m2) out[i]=2; }); }
    return out; }
  function score(S,i,reveal){ const P=S.P[i]; const pk=P.parks.reduce((s,id)=>s+DM_PARKS[id].pts,0); const fh=S.first===i?1:0;
    let fall=0; if(reveal){ const se=DM_SEAS[S.stiles[2]]; if(mostOf(S,q=>syms(q)[se.need]).includes(i)) fall=3; }
    const pb=reveal?photoBonus(S)[i]:0, pas=reveal?pasPts(P):0;
    return {parks:pk,photos:P.ph,pbonus:pb,pas,fall,first:fh,total:pk+P.ph+pb+pas+fall+fh}; }
  function finish(S){ S.phase='over'; S.pend=null; let w=0,b=-1,bp=-1; S.P.forEach((P,i)=>{ const s=score(S,i,true).total; if(s>b||(s===b&&P.parks.length>bp)){ b=s; w=i; bp=P.parks.length; } });
    S.winner=w; S.log.unshift(nm(S,w)+' thắng với '+b+' điểm!'); fx(S,{t:'over'}); }

  /* ----- áp dụng hành động ----- */
  function apply(S,seat,a,t){ if(!S||!a) return false; S.aid=(S.aid||0)+1; const P=S.P[seat]; if(!P) return false; const who=nm(S,seat);
    if(S.phase==='color'){ if(a.t!=='color'||seat!==colTurn(S)||S.copts.indexOf(+a.c)<0) return false; setCol(S,seat,+a.c,t); return true; }
    if(S.phase==='passion'){ if(a.t!=='pas'||P.pas!=null||P.popts.indexOf(a.p)<0) return false; P.pas=a.p; checkPasDone(S,t); return true; }
    if(S.phase!=='play'||seat!==S.turn) return false;
    /* hoàn tác nước đi: chỉ khi chưa lộ thông tin ngẫu nhiên (xúc xắc, rút lá úp) và còn trong lượt */
    if(a.t==='undo'){ const u=S.undo; if(!u||u.seat!==seat) return false; const snap=JSON.parse(u.snap); Object.keys(S).forEach(k=>delete S[k]); Object.assign(S,snap);
      S.turnAt=t; if(S.pend&&S.pend.at) S.pend.at=t; S.undo=null; S.log.unshift(who+' hoàn tác nước đi.'); fx(S,{t:'undo'}); return true; }
    const E=E_(S), pd=S.pend;
    if(!pd){ if(a.t!=='move') return false; const mv=legalMoves(S,seat).find(m=>m.h===a.h&&m.to===a.to); if(!mv) return false;
      const snap0=(()=>{ const u=S.undo; S.undo=null; const s=JSON.stringify(S); S.undo=u; return s; })();
      const from=P.h[a.h]; P.h[a.h]=a.to; P.gw=0; if(mv.fire){ P.fire=false; }
      if(S.wx[a.to]){ gain(S,seat,S.wx[a.to],1); delete S.wx[a.to]; }
      if(a.to===S.bugPos) takeBug(S,seat);
      fx(S,{t:'move',h:a.h,from,to:a.to}); S.undo={seat,snap:snap0};
      if(a.to===E){ gearOf(P).forEach(g=>{ if(g.k==='end'&&!P.gu[g.id]){ P.gu[g.id]=1; gain(S,seat,g.x,1); } });
        S.log.unshift(who+' tới Cuối đường.'); S.pend={k:'act',where:'end',h:a.h,at:t}; return true; }
      S.log.unshift(who+' dừng ở '+DM_SITE_N[S.trail[a.to]]+(mv.fire?' (dùng lửa trại)':'')+'.');
      if(campDoable(S,seat,a.to)){ S.pend={k:'campq',pos:a.to,nok:normalDoable(S,seat,a.to),at:t}; return true; }
      const p=doSite(S,seat,a.to); if(p){ p.at=t; S.pend=p; return true; } afterAction(S,seat,t); return true; }
    switch(pd.k){
      case 'campq': { const pos=pd.pos;
        if(a.t==='normal'){ if(!pd.nok) return false; const p=doSite(S,seat,pos); if(p){ p.at=t; S.pend=p; return true; } S.pend=null; afterAction(S,seat,t); return true; }
        if(a.t==='camp'){ S.campTok[pos]=false; S.log.unshift(who+' dùng điểm cắm trại ở '+DM_SITE_N[S.trail[pos]]+'.'); S.pend={k:'camp',at:t}; return true; }
        return false; }
      case 'camp': if(a.t!=='cell'||!cellOk(S,seat,+a.i)) return false; campCell(S,seat,+a.i,t); return true;
      case 'cstep': return campStep(S,seat,a,t);
      case 'vista': if(a.t==='can'){ ensureRoom(P); const cid=takeCan(S,a.i); if(cid==null) return false; S.pend={k:'place',cid,at:t}; S.log.unshift(who+' chọn nhận 1 Bình nước.'); return true; }
        if(a.t==='photo'){ if(!takePhoto(S,seat,a.toks||{})) return false; afterAction(S,seat,t); return true; }
        return false;
      case 'place': { if(a.t!=='place') return false; const r=+a.r, s=+a.s; if(!(r>=0&&r<P.cans.length&&(s===0||s===1))||P.cans[r][s]!=null) return false;
        putCan(S,seat,pd.cid,r,s); S.pend=null; fx(S,{t:'can'}); if(pd.start){ queuePlace(S,t); return true; } if(pd.q){ runQ(S,seat,pd.q,t); return true; } afterAction(S,seat,t); return true; }
      case 'pickcan': { if(a.t!=='pickcan') return false; const cid=takeCan(S,+a.i); if(cid==null) return false; P.pickQ=Math.max(0,(P.pickQ||0)-1); ensureRoom(P); S.log.unshift(who+' chọn 1 Bình nước.'); S.pend={k:'place',cid,at:t}; return true; }
      case 'discard': { if(a.t!=='discard'||!payToks(P,a.toks||{},pd.n)) return false; S.log.unshift(who+' bỏ '+pd.n+' tài nguyên để còn 12.'); S.pend=null; finishTurn(S,seat,t); return true; }
      case 'pay': if(a.t!=='pay'||!payToks(P,a.toks,1)||(+a.toks.A>0)) return false; gain(S,seat,'A',1); S.log.unshift(who+' đổi lấy 1 Động vật.'); afterAction(S,seat,t); return true;
      case 'act': { const w=pd.where, end=w==='end';
        if(a.t==='pass'){ afterAction(S,seat,t); return true; }
        if(pd.chain&&a.t!=='visit') return false;
        if(w==='shop'&&a.t!=='gear') return false;
        if(w==='park'&&!(a.t==='visit'||a.t==='reserve')) return false;
        if(end&&pd.h!=null){ P.es=P.es||[null,null]; P.es[pd.h]=a.t==='gear'?'gear':a.t==='photo'?'photo':(a.t==='reserve'||a.t==='visit')?'park':null; }
        const firstB=k=>{ if(!end||S.endFirst[k]) return; S.endFirst[k]=true;
          if(k==='park'){ S.first=seat; S.log.unshift(who+' nhận thẻ Người đi đầu.'); } else if(k==='photo'){ gain(S,seat,'A',1); S.log.unshift(who+' là người đầu tiên chụp ảnh ở Cuối đường: +1 Động vật.'); } else { gain(S,seat,'S',1); S.log.unshift(who+' là người đầu tiên mua đồ ở Cuối đường: +1 Nắng.'); } };
        if(a.t==='reserve'){ if(!reservePark(S,seat,a.src,a.i)) return false; firstB('park'); afterAction(S,seat,t); return true; }
        if(a.t==='visit'){ if(!visitPark(S,seat,a.src,a.i)) return false; if(!pd.chain) firstB('park');
          if(P.res.some(id=>canVisit(S,P,id,true))||S.pvis.some(id=>canVisit(S,P,id,false))){ S.pend={k:'act',where:w,chain:true}; return true; }
          afterAction(S,seat,t); return true; }
        if(a.t==='gear'){ if(!buyGear(S,seat,a.i)) return false; firstB('gear'); afterAction(S,seat,t); return true; }
        if(a.t==='photo'&&end){ if(!takePhoto(S,seat,a.toks||{})) return false; firstB('photo'); afterAction(S,seat,t); return true; }
        return false; }
      case 'passion': if(a.t!=='pflip'||(a.c!=='gear'&&a.c!=='end')) return false; P.pflip=a.c;
        S.log.unshift(who+' hoàn thành Đam mê '+DM_PAS[P.pas].name+', lật thẻ và chọn ưu đãi: '+(a.c==='gear'?DM_PAS_GEAR(DM_PAS[P.pas]):DM_PAS_END(DM_PAS[P.pas]))); fx(S,{t:'gear'});
        if(a.c==='gear'&&DM_PAS[P.pas].gk==='freegear'&&(S.gvis.length||S.gdeck.length)){ P.freeG=true; S.pend={k:'freeg',at:t}; return true; }
        afterAction(S,seat,t); return true;
      case 'freeg': if(a.t!=='gear'||!buyGear(S,seat,a.i)) return false; S.pend=null; afterAction(S,seat,t); return true;
      case 'can': if(a.t==='done'){ finishTurn(S,seat,t); return true; }
        if(a.t!=='fill'||!fillRow(S,seat,a.r)) return false;
        if(P.pas!=null&&!P.pflip&&pasDone(P)){ S.pend={k:'passion'}; return true; }
        if((P.canQ&&P.canQ.length)||P.pickQ>0||!canFillAny(P)) afterAction(S,seat,t); return true; }
    return false; }

  const whoActs=S=>S.phase==='color'?[colTurn(S)]:S.phase==='passion'?S.P.map((P,i)=>P.pas==null?i:-1).filter(i=>i>=0):S.phase==='play'?[S.turn]:[];

  /* ----- máy chơi ----- */
  function targetNeed(S,seat){ const P=S.P[seat]; const cands=P.res.map(id=>({id,res:true})).concat(S.pvis.map(id=>({id,res:false})));
    let best=null; cands.forEach(c=>{ const {c:cost}=parkCost(S,P,c.id,c.res); let miss=0; DM_TOK.forEach(k=>miss+=Math.max(0,cost[k]-P.t[k])); const v=DM_PARKS[c.id].pts*2-miss*1.6+(c.res?1:0); if(!best||v>best.v) best={v,c,cost,miss}; });
    return best; }
  function tokValue(S,seat,k,n,tg){ const P=S.P[seat]; let v=0; for(let i=0;i<n;i++){ const need=tg?Math.max(0,tg.cost[k]-P.t[k]-i):0; v+=need>0?2.2:(k==='A'?1.6:k==='S'?0.9:0.6); } return v; }
  const canAnyPark=(S,P)=>P.res.some(id=>canVisit(S,P,id,true))||S.pvis.some(id=>canVisit(S,P,id,false));
  function moveValue(S,seat,m,tg,lvl){ const P=S.P[seat], E=E_(S), s=S.trail[m.to], dist=m.to-P.h[m.h];
    let v=0; const w=S.wx[m.to]; if(w) v+=tokValue(S,seat,w,1,tg); if(m.to===S.bugPos&&S.bug!==seat) v+=0.8;
    if(m.to===E){ v+=canAnyPark(S,P)?6:(!S.endFirst.park?2.6:1.2); v-=dist*(lvl==='hard'?0.5:0.35); if(P.h[1-m.h]>=E) v+=1; return v; }
    v+=({rung:tokValue(S,seat,'F',1,tg),nui:tokValue(S,seat,'M',1,tg),thunglung:tokValue(S,seat,'S',2,tg),bien:tokValue(S,seat,'W',2,tg)+(canFillSoon(P)?1.4:0),
      ngam:(tokN(P)>3?2.2:1.4),dongvat:1.7,xucxac:1.8,cho:P.gear.length<5&&S.sIdx<2?2.4:0.6,tram:canAnyPark(S,P)?6.5:(P.res.length<2?1.6:0.3)})[s]||0;
    if(m.fire) v-=1.2; v-=Math.max(0,dist-1)*(lvl==='hard'?0.5:0.35); return v; }
  const canFillSoon=P=>P.cans.some((row,r)=>!P.rowUsed[r]&&(row[0]!=null||row[1]!=null));
  function photoToks(S,seat){ const P=S.P[seat]; const k1=cheapKey(P,true); if(!k1) return null; const t={[k1]:1};
    if(S.bug===seat&&!P.bugUsed&&tokN(P)>5){ const P2=Object.assign({},P.t); P2[k1]--; const k2=cheapKey({t:P2},true); if(k2&&k2!=='A') t[k2]=(t[k2]||0)+1; }
    if(t.A&&!pasG(P,'wph2')&&!(P.pas===7&&!P.pflip)) return null; return t; }
  function bestAct(S,seat,w,chain){ const P=S.P[seat]; const end=w==='end'; const opts=[];
    if(w!=='shop'){ P.res.forEach((id,i)=>{ if(canVisit(S,P,id,true)) opts.push({v:10+DM_PARKS[id].pts,a:{t:'visit',src:'res',i}}); });
      S.pvis.forEach((id,i)=>{ if(canVisit(S,P,id,false)) opts.push({v:10+DM_PARKS[id].pts,a:{t:'visit',src:'board',i}}); }); }
    if(!chain&&w!=='park'){ S.gvis.forEach((gid,i)=>{ const c=gearCost(S,seat,gid); if(P.t.S+P.t.A>=c&&P.gear.length<6) opts.push({v:3.2-c*0.4+(S.sIdx<2?1:0)+(end&&!S.endFirst.gear?0.8:0),a:{t:'gear',i}}); });
      if(S.gdeck.length&&P.t.S>=2&&P.gear.length<6) opts.push({v:1.6,a:{t:'gear',i:'deck'}}); }
    if(end&&!chain){ const pt=photoToks(S,seat); if(pt) opts.push({v:(tokN(P)>6?3.4:2.0)+(!S.endFirst.photo?0.8:0),a:{t:'photo',toks:pt}}); }
    const tg=targetNeed(S,seat); if(!chain&&w!=='shop'&&P.res.length<3&&(S.pvis.length||S.pdeck.length)){ const i=S.pvis.length?S.pvis.indexOf(S.pvis.slice().sort((a,b)=>DM_PARKS[b].pts-DM_PARKS[a].pts)[0]):-1;
      opts.push({v:(end&&!S.endFirst.park?3.4:2.2)+(tg&&tg.miss<=3?0.5:0),a:i>=0?{t:'reserve',src:'board',i}:{t:'reserve',src:'deck',i:0}}); }
    opts.push({v:0.1,a:{t:'pass'}}); opts.sort((a,b)=>b.v-a.v); return opts[0].a; }
  function botAction(S,seat,t){ const P=S.P[seat], lvl=S.seats[seat].lvl||'med';
    if(S.phase==='color') return colTurn(S)===seat?{t:'color',c:S.copts[Math.floor(Math.random()*S.copts.length)]}:null;
    if(S.phase==='passion') return P.pas==null?{t:'pas',p:P.popts[0]}:null;
    if(S.phase!=='play'||S.turn!==seat) return null; const pd=S.pend;
    if(!pd){ const ms=legalMoves(S,seat); if(!ms.length) return null; const tg=targetNeed(S,seat); const rnd=lvl==='easy'?3.2:lvl==='hard'?0:0.7;
      let best=null; ms.forEach(m=>{ const v=moveValue(S,seat,m,tg,lvl)+Math.random()*rnd; if(!best||v>best.v) best={v,m}; }); return {t:'move',h:best.m.h,to:best.m.to}; }
    switch(pd.k){
      case 'vista': { const pt=photoToks(S,seat); const full=P.cans.every(r=>r[0]!=null&&r[1]!=null); const haveCan=S.cvis.length||S.cstack.length;
        if(pt&&(tokN(P)>5||full||!haveCan)) return {t:'photo',toks:pt}; if(haveCan&&!full) return {t:'can',i:S.cvis.length?0:-1}; return pt?{t:'photo',toks:pt}:{t:'photo',toks:{[cheapKey(P,true)]:1}}; }
      case 'pay': { const k=cheapKey(P,false); return {t:'pay',toks:{[k]:1}}; }
      case 'act': return bestAct(S,seat,pd.where,pd.chain);
      case 'passion': return {t:'pflip',c:S.sIdx>=1||DM_PAS[P.pas].gk==='wph2'?'end':'gear'};
      case 'place': { const e=botSlot(P); return {t:'place',r:e[0],s:e[1]}; }
      case 'campq': return {t:pd.nok?'normal':'camp'};
      case 'freeg': { let bi=0,bc=-1; S.gvis.forEach((g,i)=>{ if(DM_GEAR[g].cost>bc){ bc=DM_GEAR[g].cost; bi=i; } }); return {t:'gear',i:S.gvis.length?bi:'deck'}; }
      case 'pickcan': return {t:'pickcan',i:S.cvis.length?0:-1};
      case 'discard': return {t:'discard',toks:autoDiscard(P,pd.n)};
      case 'camp': { const i=[0,1,2,3].find(i=>cellOk(S,seat,i)); return {t:'cell',i}; }
      case 'cstep': return autoStep(S,seat);
      case 'can': { const r=P.cans.findIndex((row,i)=>!P.rowUsed[i]&&(row[0]!=null||row[1]!=null)); return r>=0?{t:'fill',r}:{t:'done'}; } }
    return null; }
  /* hết 30 giây ở điểm ngắm cảnh: tự chọn Bình nước; hết 30 giây đặt bình: tự lấp theo hàng ngang */
  const PICK_MS=30000;
  function autoDiscard(P,n){ const left=Object.assign({},P.t), toks={}; for(let i=0;i<n;i++){ let ks=['F','M','S','W'].filter(k=>left[k]>0); if(!ks.length) ks=['A']; const k=ks.sort((a,b)=>left[b]-left[a])[0]; left[k]--; toks[k]=(toks[k]||0)+1; } return toks; }
  function tick(S,t){ const pd=S.pend; if(S.phase!=='play'||!pd||!pd.at||t-pd.at<PICK_MS) return false; S.aid=(S.aid||0)+1; /* chỉ đánh số khi thật sự có việc, nếu không máy chủ phòng và máy khách lệch nhau */ const seat=S.turn, P=S.P[seat];
    if(pd.k==='vista'){ if(firstEmpty(P)&&(S.cvis.length||S.cstack.length)&&apply(S,seat,{t:'can',i:S.cvis.length?0:-1},t)){ S.log.unshift(nm(S,seat)+' hết 30 giây: tự chọn Bình nước.'); return true; }
      const a=botAction(S,seat,t); if(a&&apply(S,seat,a,t)) return true; S.pend=null; afterAction(S,seat,t); return true; }
    if(pd.k==='pickcan'||pd.k==='discard'||pd.k==='pay'){ const a=botAction(S,seat,t); if(a&&apply(S,seat,a,t)){ S.log.unshift(nm(S,seat)+' hết 30 giây: tự chọn.'); return true; } return false; }
    if(pd.k==='freeg'){ const a=botAction(S,seat,t); if(a&&apply(S,seat,a,t)){ S.log.unshift(nm(S,seat)+' hết 30 giây: tự chọn.'); return true; } return false; }
    if(pd.k==='campq'||pd.k==='camp'||pd.k==='cstep'){ const a=botAction(S,seat,t); if(a&&apply(S,seat,a,t)){ S.log.unshift(nm(S,seat)+' hết 30 giây: tự chọn.'); return true; } S.pend=null; afterAction(S,seat,t); return true; }
    if(pd.k==='place'){ const e=firstEmpty(P); if(!e){ S.pend=null; if(!pd.start) afterAction(S,seat,t); return true; } S.log.unshift(nm(S,seat)+' hết 30 giây: bình nước tự vào ô trống đầu tiên.'); return apply(S,seat,{t:'place',r:e[0],s:e[1]},t); }
    return false; }
  function timeoutAction(S,seat,t){ return botAction(S,seat,t); }
  return {DICE:DM_DICE,colTurn,newGame,apply,whoActs,botAction,timeoutAction,legalMoves,score,syms,payPlan,canVisit,parkCost,gearCost,photoCost,tokN,season,gearOf,pasDone,pasPts,photoBonus,lastOnTrail,canFillAny,tick,cellOk,campBar};
})();
if(typeof module!=='undefined') module.exports={DM,DM_PARKS,DM_GEAR,DM_CANS,DM_PAS,DM_SEAS,DM_PCOLS,DM_CAMP,DM_CAMP_TXT};
