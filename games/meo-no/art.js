/* ===================== BOM LÔNG XÙ — TRANH VẼ SVG NGUYÊN BẢN =====================
   Phong cách: vector phẳng hoạt hình, nét viền đậm, màu tươi rực trên nền đơn sắc, một nhân vật ở giữa,
   chừa trống phía trên và phía dưới. Tranh KHÔNG có chữ, số, logo hay khung bài (tên lá bài là chữ HTML đè lên).
   Nếu sau này có ảnh thật, đặt vào games/meo-no/assets/cards/<mã lá>.jpg rồi thêm mã vào MN_IMG bên dưới. */
const MN_IMG=(()=>{ const V='?v=2', o={}; ['bomb','defuse','nope','attack','skip','favor','shuffle','future','cat1','cat2','cat3','cat4','cat5','back'].forEach(k=>o[k]='assets/cards/'+k+'.webp'+V); o.bomb='assets/cards/bomb.webp?v=3'; ['cat1','cat2','cat3','cat4','cat5'].forEach(k=>o[k]='assets/cards/'+k+'.webp?v=3'); return o; })();
const MNArt=(()=>{
  const OL='#2b1346';
  const S=(w=5)=>`stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const star=(cx,cy,R,r,n,fill,rot=0,w=4)=>{ let p=''; for(let i=0;i<n*2;i++){ const a=rot+i*Math.PI/n-Math.PI/2, q=i%2?r:R; p+=(i?'L':'M')+(cx+Math.cos(a)*q).toFixed(1)+' '+(cy+Math.sin(a)*q).toFixed(1); } return `<path d="${p}Z" fill="${fill}" ${w?S(w):''}/>`; };
  const rays=c=>star(100,140,240,36,14,c,0,0);
  const heart=(x,y,s,f)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 8 C-14 -4 -8 -16 0 -8 C8 -16 14 -4 0 8Z" fill="${f}" ${S(3)}/>`;
  const wire=(d,c)=>`<path d="${d}" fill="none" stroke="${OL}" stroke-width="12" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`;
  const sparkle=(x,y,s,f)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3Z" fill="${f}" ${S(2)}/>`;

  /* ----- phần chung: thân, đầu mèo, mắt, miệng ----- */
  const body=(f,t)=>`<path d="M140 220 Q186 220 178 176 Q174 158 160 166" fill="none" stroke="${OL}" stroke-width="22" stroke-linecap="round"/><path d="M140 220 Q186 220 178 176 Q174 158 160 166" fill="none" stroke="${f}" stroke-width="14" stroke-linecap="round"/><path d="M170 206 L182 202 M178 188 L188 184 M172 170 L180 176" stroke="${t||'#ff4fa3'}" stroke-width="5" stroke-linecap="round"/><ellipse cx="100" cy="212" rx="44" ry="30" fill="${f}" ${S()}/><ellipse cx="100" cy="220" rx="24" ry="16" fill="#fff" opacity=".55"/><circle cx="78" cy="232" r="2.500" fill="#ff8fa3"/><circle cx="124" cy="232" r="2.500" fill="#ff8fa3"/><ellipse cx="76" cy="232" rx="15" ry="9" fill="${f}" ${S(4)}/><ellipse cx="124" cy="232" rx="15" ry="9" fill="${f}" ${S(4)}/>`;
  const head=o=>{ const f=o.fur, e=o.ear||'#ffb3c7';
    return `<path d="M48 126 L52 74 L92 104Z" fill="${f}" ${S()}/><path d="M152 126 L148 74 L108 104Z" fill="${f}" ${S()}/>
      <path d="M57 112 L58 88 L80 103Z" fill="${e}"/><path d="M143 112 L142 88 L120 103Z" fill="${e}"/>
      <ellipse cx="100" cy="140" rx="58" ry="50" fill="${f}" ${S()}/>
      ${o.stripes?`<path d="M100 91 V110 M83 94 L87 110 M117 94 L113 110" stroke="${o.stripes}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M44 136 L56 140 M44 150 L56 148 M156 136 L144 140 M156 150 L144 148" stroke="${o.stripes}" stroke-width="5" stroke-linecap="round"/>`:''}
      <path d="M84 92 Q80 78 90 74 Q92 84 98 90 Q100 76 110 72 Q110 84 104 92Z" fill="${f}" ${S(3.500)}/>
      <ellipse cx="74" cy="112" rx="16" ry="8" fill="#fff" opacity=".4" transform="rotate(-28 74 112)"/>
      <circle cx="60" cy="150" r="1.800" fill="${OL}" opacity=".45"/><circle cx="66" cy="146" r="1.800" fill="${OL}" opacity=".45"/><circle cx="140" cy="150" r="1.800" fill="${OL}" opacity=".45"/><circle cx="134" cy="146" r="1.800" fill="${OL}" opacity=".45"/>
      ${o.cheek===false?'':`<ellipse cx="68" cy="156" rx="13" ry="8" fill="#ff5d8f" opacity=".7"/><ellipse cx="132" cy="156" rx="13" ry="8" fill="#ff5d8f" opacity=".7"/><circle cx="63" cy="153" r="2.500" fill="#fff" opacity=".8"/><circle cx="127" cy="153" r="2.500" fill="#fff" opacity=".8"/>`}
      <path d="M95 150 L105 150 L100 156Z" fill="#ff6b8b" ${S(3)}/>
      <path d="M40 148 L62 152 M40 160 L62 158 M160 148 L138 152 M160 160 L138 158" stroke="${OL}" stroke-width="3" stroke-linecap="round" fill="none"/>`; };
  const EY={
    wide:()=>[78,122].map(x=>`<circle cx="${x}" cy="136" r="12" fill="#fff" ${S(4)}/><circle cx="${x+1}" cy="137" r="5" fill="${OL}"/><circle cx="${x+3}" cy="134" r="1.8" fill="#fff"/>`).join(''),
    wild:()=>`<circle cx="78" cy="136" r="15" fill="#fff" ${S(4)}/><circle cx="83" cy="130" r="3" fill="${OL}"/><circle cx="122" cy="138" r="10" fill="#fff" ${S(4)}/><circle cx="118" cy="143" r="5" fill="${OL}"/>`,
    angry:()=>`<circle cx="78" cy="138" r="10" fill="#fff" ${S(4)}/><circle cx="80" cy="140" r="4.500" fill="${OL}"/><circle cx="122" cy="138" r="10" fill="#fff" ${S(4)}/><circle cx="120" cy="140" r="4.500" fill="${OL}"/><path d="M60 122 L92 136M140 122 L108 136" stroke="${OL}" stroke-width="7" stroke-linecap="round"/>`,
    happy:()=>`<path d="M64 140 Q78 122 92 140M108 140 Q122 122 136 140" fill="none" stroke="${OL}" stroke-width="6" stroke-linecap="round"/>`,
    sleep:()=>`<path d="M64 134 Q78 146 92 134M108 134 Q122 146 136 134" fill="none" stroke="${OL}" stroke-width="6" stroke-linecap="round"/>`,
    puppy:()=>[78,122].map(x=>`<circle cx="${x}" cy="138" r="15" fill="${OL}"/><circle cx="${x-4}" cy="132" r="5.500" fill="#fff"/><circle cx="${x+5}" cy="143" r="2.800" fill="#fff"/>`).join(''),
    star:()=>star(78,136,14,6,5,'#ffd60a',0,3.500)+star(122,136,14,6,5,'#ffd60a',0,3.500),
    spiral:()=>{ const sp=(cx,cy)=>{ let p=''; for(let t=0;t<Math.PI*5;t+=.3){ const r=1.5+t*1.15; p+=(p?'L':'M')+(cx+r*Math.cos(t)).toFixed(1)+' '+(cy+r*Math.sin(t)).toFixed(1); } return `<circle cx="${cx}" cy="${cy}" r="15" fill="#fff" ${S(4)}/><path d="${p}" fill="none" stroke="${OL}" stroke-width="3"/>`; }; return sp(78,136)+sp(122,136); },
    smug:o=>`${[78,122].map(x=>`<circle cx="${x}" cy="138" r="12" fill="#fff" ${S(4)}/><circle cx="${x+2}" cy="141" r="5" fill="${OL}"/>`).join('')}<path d="M64 138 A14 14 0 0 1 92 138Z" fill="${o.fur}" ${S(4)}/><path d="M108 138 A14 14 0 0 1 136 138Z" fill="${o.fur}" ${S(4)}/>`,
    slit:()=>`<path d="M62 138 Q78 126 94 138 Q78 146 62 138Z" fill="#fff" ${S(3)}/><circle cx="82" cy="137" r="3.500" fill="${OL}"/><path d="M106 138 Q122 126 138 138 Q122 146 106 138Z" fill="#fff" ${S(3)}/><circle cx="118" cy="137" r="3.500" fill="${OL}"/>`
  };
  const MO={
    smile:()=>`<path d="M87 162 Q93 171 100 162 Q107 171 113 162" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>`,
    open:()=>`<path d="M82 160 Q100 196 118 160Z" fill="#7a1230" ${S(4)}/><path d="M91 178 Q100 168 109 178 Q100 186 91 178Z" fill="#ff7a93"/>`,
    grit:()=>`<rect x="82" y="160" width="36" height="16" rx="5" fill="#fff" ${S(4)}/><path d="M91 160V176M100 160V176M109 160V176" stroke="${OL}" stroke-width="3"/>`,
    flat:()=>`<path d="M89 166 H111" stroke="${OL}" stroke-width="4.500" stroke-linecap="round"/>`,
    o:()=>`<ellipse cx="100" cy="166" rx="6" ry="7" fill="#7a1230" ${S(4)}/>`,
    tongue:()=>`<path d="M84 160 Q100 190 116 160Z" fill="#7a1230" ${S(4)}/><path d="M93 172 Q100 198 108 172Z" fill="#ff5d8f" ${S(3.500)}/><path d="M100 176 V186" stroke="#c9184a" stroke-width="2.500" stroke-linecap="round"/>`,
    fang:()=>`<path d="M84 160 Q100 172 116 160 Q100 190 84 160Z" fill="#7a1230" ${S(4)}/><path d="M88 163 L92 173 L96 165Z M104 165 L108 173 L112 163Z" fill="#fff" ${S(2)}/>`
  };
  const face=(o,eye,mouth)=>head(o)+EY[eye](o)+MO[mouth]();
  const G=(inner)=>`<g transform="translate(-5 -18) scale(1.05)">${inner}</g>`;

  /* ----- các lá bài: [màu nền, màu tia, cảnh] ----- */
  const CARDS={
    bomb:['#3b1470','#4d1f8c',()=>{ const fur='#ff7b54';
      return star(100,138,104,62,12,'#ffb703',.1,5)+star(100,138,84,50,10,'#fb8500',.3,4)+star(100,138,62,40,9,'#e63946',.5,4)
      +G(body(fur)+`<path d="M62 72 L68 52 L78 74 L90 48 L98 74 L112 50 L118 76 L132 56 L134 82Z" fill="${fur}" ${S(4)}/>`
      +face({fur,ear:'#ffd6e0',stripes:'#7b2cbf'},'wild','tongue')
      +`<path d="M56 118 Q70 104 86 112M122 104 Q136 102 146 114" fill="none" stroke="#2b1346" stroke-width="3" opacity=".35"/>`
      +`<circle cx="150" cy="198" r="27" fill="#1d1530" ${S()}/><ellipse cx="141" cy="188" rx="8" ry="5" fill="#fff" opacity=".55" transform="rotate(-30 141 188)"/><rect x="142" y="165" width="16" height="12" rx="3" fill="#8d6e63" ${S(4)}/><path d="M150 165 Q154 150 166 148" fill="none" ${S(4)}/>`
      +star(168,146,14,6,6,'#ffe66d',0,3)+sparkle(46,200,.9,'#fff')+sparkle(168,100,.7,'#fff')) }],
    defuse:['#ffd23f','#ffe27a',()=>{ const fur='#7ae582';
      return G(body(fur,'#ff4fa3')+face({fur,stripes:'#1b9e4b'},'happy','tongue')
      +`<path d="M44 106 Q100 70 156 106" fill="none" stroke="#3a3a55" stroke-width="9" stroke-linecap="round"/><circle cx="76" cy="96" r="17" fill="#2ec4b6" ${S(5)}/><circle cx="124" cy="96" r="17" fill="#2ec4b6" ${S(5)}/><path d="M68 92 Q72 86 80 88" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M116 92 Q120 86 128 88" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`
      +wire('M22 214 Q50 186 82 204','#e63946')+wire('M30 232 Q70 200 100 224 T178 206','#3a86ff')+wire('M178 190 Q150 176 126 196','#2ec4b6')
      +`<g transform="rotate(-24 100 200)"><path d="M96 212 L86 166 L100 202Z" fill="#dee2e6" ${S(4)}/><path d="M104 212 L114 166 L100 202Z" fill="#ced4da" ${S(4)}/><circle cx="90" cy="222" r="9" fill="none" stroke="#e63946" stroke-width="6"/><circle cx="110" cy="222" r="9" fill="none" stroke="#e63946" stroke-width="6"/></g>`
      +sparkle(40,150,1,'#2ec4b6')+sparkle(164,150,.8,'#fff')+sparkle(150,70,.9,'#2ec4b6')) }],
    nope:['#e63946','#ff5964',()=>{ const fur='#8fa8ff';
      return G(body(fur)+face({fur,ear:'#ff9aa8',stripes:'#3d5af1'},'smug','flat')
      +`<path d="M44 168 Q36 152 42 134M158 168 Q166 152 160 134" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>`
      +`<ellipse cx="100" cy="186" rx="48" ry="42" fill="${fur}" ${S()}/><ellipse cx="100" cy="196" rx="19" ry="15" fill="#ff8fa3" ${S(4)}/><ellipse cx="68" cy="170" rx="9" ry="11" fill="#ff8fa3" ${S(4)}/><ellipse cx="90" cy="156" rx="9" ry="11" fill="#ff8fa3" ${S(4)}/><ellipse cx="112" cy="156" rx="9" ry="11" fill="#ff8fa3" ${S(4)}/><ellipse cx="132" cy="170" rx="9" ry="11" fill="#ff8fa3" ${S(4)}/>`
      +star(36,100,9,4,4,'#fff',0,2)+star(168,96,11,5,4,'#fff',0,2)) }],
    attack:['#ff7a1a','#ff9a3c',()=>{ const fur='#a35bff';
      return `<path d="M14 74 Q60 112 98 62" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".9"/><path d="M34 62 Q74 96 110 52" fill="none" stroke="#ffe66d" stroke-width="7" stroke-linecap="round"/><path d="M58 54 Q92 84 126 44" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>`
      +G(body(fur)+face({fur,ear:'#e07a9a',stripes:'#5a189a'},'angry','fang')
      +`<circle cx="152" cy="168" r="25" fill="${fur}" ${S()}/><path d="M138 152 L132 126 L148 146Z M152 148 L152 118 L162 144Z M166 152 L174 128 L174 156Z" fill="#fff" ${S(3)}/>`
      +`<path d="M130 84 L146 100 L136 100 L150 118" fill="none" stroke="#ffe66d" stroke-width="6" stroke-linecap="round"/>`) }],
    skip:['#7b2cbf','#9d4edd',()=>{ const fur='#ffc2d6';
      return `<path d="M158 56 A26 26 0 1 0 176 98 A20 20 0 1 1 158 56Z" fill="#ffe66d" ${S(4)}/>`+sparkle(40,70,1,'#fff')+sparkle(60,50,.6,'#ffe66d')+sparkle(168,128,.7,'#fff')
      +G(`<rect x="52" y="182" width="96" height="34" rx="16" fill="#ff8fa3" ${S()}/><path d="M64 198 H136" stroke="#fff" stroke-width="4" opacity=".6" stroke-linecap="round"/>`
      +face({fur,stripes:'#ff6fa0'},'sleep','o')
      +`<path d="M52 98 Q60 52 128 62 Q150 84 148 106 Q100 84 52 98Z" fill="#e63946" ${S()}/><rect x="48" y="94" width="104" height="16" rx="8" fill="#fff" ${S(4)}/><circle cx="132" cy="60" r="11" fill="#fff" ${S(4)}/>`
      +`<circle cx="126" cy="152" r="9" fill="#bde0fe" ${S(3)}/><circle cx="123" cy="149" r="2.500" fill="#fff"/>`) }],
    favor:['#c9184a','#e5383b',()=>{ const fur='#ffb703';
      return heart(40,84,1.8,'#ff8fa3')+heart(164,70,1.4,'#fff')+heart(150,112,1,'#ffd6e0')+heart(52,128,.9,'#fff')
      +G(body(fur)+face({fur,stripes:'#e8590c'},'puppy','smile')
      +`<path d="M52 198 Q100 236 148 198Z" fill="#ffd166" ${S()}/><ellipse cx="100" cy="198" rx="48" ry="11" fill="#fff3bf" ${S()}/><ellipse cx="68" cy="196" rx="14" ry="10" fill="${fur}" ${S(4)}/><ellipse cx="132" cy="196" rx="14" ry="10" fill="${fur}" ${S(4)}/>`) }],
    shuffle:['#b5179e','#d63aba',()=>{ const fur='#5ef0e0'; const crd=(x,y,r,c)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-13" y="-18" width="26" height="36" rx="4" fill="#fff" ${S(3.500)}/><circle cx="0" cy="0" r="7" fill="${c}"/></g>`;
      return `<ellipse cx="100" cy="140" rx="86" ry="74" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="3 12" stroke-linecap="round" opacity=".7"/>`
      +G(body(fur)+face({fur,stripes:'#00b4a6'},'spiral','o'))+crd(34,100,-24,'#ffd60a')+crd(168,96,22,'#e63946')+crd(30,184,16,'#2ec4b6')+crd(172,176,-18,'#7b2cbf')+sparkle(100,58,1,'#ffe66d')+sparkle(54,60,.7,'#fff')+sparkle(152,60,.8,'#fff') }],
    future:['#3a0ca3','#4361ee',()=>{ const fur='#e0aaff';
      return G(body(fur)+face({fur,ear:'#ff9aa8',stripes:'#b185db'},'wide','smile')
      +`<path d="M44 108 Q100 72 156 108 L152 118 Q100 90 48 118Z" fill="#ffd60a" ${S(4)}/>`+star(100,92,9,4,5,'#e63946',0,2.500)
      +`<rect x="76" y="212" width="48" height="12" rx="5" fill="#ffd60a" ${S(4)}/><circle cx="100" cy="190" r="30" fill="#4cc9f0" ${S()}/><circle cx="100" cy="190" r="30" fill="#7209b7" opacity=".45"/><path d="M82 180 Q86 170 96 168" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`
      +star(104,196,10,4,4,'#ffe66d',0,2)) +sparkle(34,90,1,'#ffe66d')+sparkle(168,84,.9,'#fff')+sparkle(40,176,.7,'#fff')+sparkle(164,168,.8,'#ffe66d') }],
    cat1:['#ff9f1c','#ffbf47',()=>{ const fur='#fff1a8';
      return G(body(fur)+face({fur,stripes:'#e0b800'},'wide','smile')
      +`<circle cx="100" cy="136" r="72" fill="#a2d9ff" opacity=".42" ${S(6)}/><path d="M56 100 Q66 76 96 72" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/><ellipse cx="100" cy="196" rx="56" ry="13" fill="#adb5bd" ${S(5)}/><path d="M100 64 V46" stroke="${OL}" stroke-width="5"/><circle cx="100" cy="42" r="8" fill="#e63946" ${S(4)}/>`)
      +sparkle(34,72,1,'#fff')+sparkle(166,64,.8,'#fff')+sparkle(40,176,.7,'#ffe66d') }],
    cat2:['#ef476f','#ff7096',()=>{ const fur='#ff9f43';
      return G(body(fur)+face({fur,stripes:'#e8590c'},'happy','tongue')
      +`<circle cx="70" cy="68" r="19" fill="#fff" ${S(4)}/><circle cx="100" cy="58" r="23" fill="#fff" ${S(4)}/><circle cx="130" cy="68" r="19" fill="#fff" ${S(4)}/><rect x="66" y="78" width="68" height="26" rx="6" fill="#fff" ${S(4)}/><path d="M80 84 V98M100 84 V98M120 84 V98" stroke="#dee2e6" stroke-width="4" stroke-linecap="round"/>`
      +`<g transform="rotate(28 150 190)"><rect x="146" y="150" width="8" height="64" rx="4" fill="#a9744f" ${S(3.500)}/><ellipse cx="150" cy="148" rx="14" ry="19" fill="#c08457" ${S(4)}/></g>`) +sparkle(40,176,1,'#ffe66d')+sparkle(168,90,.8,'#fff') }],
    cat3:['#8338ec','#9d5cff',()=>{ const fur='#b7e34a';
      return G(body(fur)+face({fur,ear:'#e8a0b4',stripes:'#6a994e'},'wide','grit')
      +`<rect x="60" y="90" width="80" height="12" rx="5" fill="#ffd60a" ${S(3)}/>`+`<path d="M50 96 L74 58 Q100 40 126 58 L150 96Z" fill="#2b2d42" ${S()}/><path d="M50 96 L36 106 L64 112 L100 86 L136 112 L164 106 L150 96Z" fill="#2b2d42" ${S(4)}/><circle cx="100" cy="76" r="12" fill="#ffd60a" ${S(3.500)}/>`
      +`<path d="M52 114 L148 104" stroke="${OL}" stroke-width="4"/><ellipse cx="122" cy="136" rx="17" ry="14" fill="${OL}"/><circle cx="170" cy="148" r="7" fill="none" stroke="#ffd60a" stroke-width="5"/>`) }],
    cat4:['#ffd60a','#ffe566',()=>{ const fur='#ffffff';
      return G(body(fur)+`<path d="M62 168 Q56 220 100 232 Q144 220 138 168Z" fill="#f1f3f5" ${S(4)}/>`+face({fur,ear:'#ffb3c7',stripes:'#ced4da'},'happy','smile')
      +`<ellipse cx="100" cy="102" rx="64" ry="14" fill="#5a189a" ${S()}/><path d="M64 100 L104 14 L138 100Z" fill="#7b2cbf" ${S()}/><path d="M66 94 Q100 108 136 94" fill="none" stroke="#ffd60a" stroke-width="8" stroke-linecap="round"/>`+star(100,64,9,4,5,'#ffd60a',0,2)+star(118,86,7,3,5,'#ffd60a',0,2)
      +`<path d="M150 196 L176 128" stroke="#8d5524" stroke-width="7" stroke-linecap="round"/>`+star(178,122,15,6,5,'#ff595e',0,3.500)) +sparkle(30,120,.8,'#7b2cbf')+sparkle(168,70,.8,'#fff') }],
    cat5:['#ff006e','#ff4d94',()=>{ const fur='#5b4fff';
      return G(body(fur)+face({fur,ear:'#8f7bb0',cheek:false},'slit','flat')
      +`<path d="M44 140 Q100 168 156 140 L152 176 Q100 202 48 176Z" fill="#1d1b2e" ${S(4)}/>`+`<path d="M42 112 Q100 96 158 112 L158 128 Q100 112 42 128Z" fill="#f1faee" ${S(4)}/><path d="M158 118 L184 108 L176 128 L186 140 L160 130Z" fill="#f1faee" ${S(4)}/><circle cx="100" cy="118" r="9" fill="#e63946" ${S(3)}/>`
      +`<g transform="translate(152 214) rotate(18)">${star(0,0,26,8,4,'#ced4da',0,4)}<circle cx="0" cy="0" r="5" fill="#ff006e" ${S(3)}/></g>`) +`<path d="M168 178 Q184 190 176 206M178 172 Q196 188 188 210" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>` }],
    back:['#2b1346','#3a1b5c',()=>{ const paw=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="#6a3a9c"><ellipse cx="0" cy="6" rx="10" ry="8"/><ellipse cx="-12" cy="-6" rx="4.500" ry="6"/><ellipse cx="-4" cy="-12" rx="4.500" ry="6"/><ellipse cx="6" cy="-12" rx="4.500" ry="6"/><ellipse cx="14" cy="-6" rx="4.500" ry="6"/></g>`;
      let p=''; [[36,56],[104,40],[164,66],[30,200],[160,206],[100,248]].forEach(([x,y],i)=>p+=paw(x,y,i%2?.9:.7));
      return p+`<circle cx="100" cy="140" r="52" fill="#ffb703" ${S(6)}/><path d="M60 112 L62 70 L92 98Z M140 112 L138 70 L108 98Z" fill="#ffb703" ${S(6)}/><circle cx="82" cy="134" r="14" fill="#fff" ${S(4)}/><circle cx="86" cy="136" r="6" fill="${OL}"/><circle cx="120" cy="136" r="10" fill="#fff" ${S(4)}/><circle cx="118" cy="140" r="5" fill="${OL}"/><ellipse cx="68" cy="156" rx="9" ry="6" fill="#ff5d8f" opacity=".7"/><ellipse cx="132" cy="156" rx="9" ry="6" fill="#ff5d8f" opacity=".7"/><path d="M84 158 Q100 182 116 158Z" fill="#7a1230" ${S(4)}/><path d="M93 170 Q100 192 108 170Z" fill="#ff5d8f" ${S(3)}/><path d="M100 88 Q104 70 120 66" fill="none" stroke="#e8e0f5" stroke-width="5" stroke-linecap="round"/>`+star(122,64,12,5,6,'#ff6b35',0,3); }]
  };
  /* confetti, nét nguệch ngoạc vui nhộn rải quanh nhân vật */
  const confetti=(seed,dense)=>{ let x=seed*9301+49297; const R=()=>(x=(x*9301+49297)%233280)/233280; const C=['#fff','#ffe66d','#ff6bd6','#4cf2ff','#7dff6b','#ff9f1c','#ff4d6d'];
    let o=''; for(let i=0;i<(dense?10:26);i++){ const px=8+R()*184, py=8+R()*264, dx=(px-100)/66, dy=(py-148)/92; if(!dense&&(dx*dx+dy*dy<1||py>236)) continue;
      const c=C[Math.floor(R()*C.length)], r=R()*360, sc=.7+R()*.7, t=Math.floor(R()*6);
      const g=[`<circle r="5" fill="${c}" ${S(2.500)}/>`,`<path d="M-7 4 L0 -7 L7 4Z" fill="${c}" ${S(2.500)}/>`,`<path d="M-9 0 Q-4.500 -8 0 0 T9 0" fill="none" stroke="${OL}" stroke-width="7" stroke-linecap="round"/><path d="M-9 0 Q-4.500 -8 0 0 T9 0" fill="none" stroke="${c}" stroke-width="3.500" stroke-linecap="round"/>`,`<path d="M-7 0H7M0 -7V7" stroke="${OL}" stroke-width="7" stroke-linecap="round"/><path d="M-7 0H7M0 -7V7" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`,`<circle r="6" fill="none" stroke="${OL}" stroke-width="7"/><circle r="6" fill="none" stroke="${c}" stroke-width="3.500"/>`,`<rect x="-6" y="-4" width="12" height="8" rx="2" fill="${c}" ${S(2.500)}/>`][t];
      o+=`<g transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${r.toFixed(0)}) scale(${sc.toFixed(2)})">${g}</g>`; } return o; };
  /* ----- ký hiệu lớn ở phía trên mỗi lá (vẽ quanh gốc 0,0, cỡ ±24) ----- */
  const ICON={
    bomb:()=>`<g stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M-19 -17 L19 17 M19 -17 L-19 17"/></g><circle cx="-19" cy="-17" r="4" fill="#fff"/><circle cx="19" cy="-17" r="4" fill="#fff"/><circle cx="-19" cy="17" r="4" fill="#fff"/><circle cx="19" cy="17" r="4" fill="#fff"/><path d="M-13 -4 Q-13 -19 0 -19 Q13 -19 13 -4 Q13 4 8 7 L8 13 Q8 16 5 16 L-5 16 Q-8 16 -8 13 L-8 7 Q-13 4 -13 -4Z" fill="#fff" ${S(3)}/><circle cx="-5.5" cy="-4" r="4" fill="${OL}"/><circle cx="5.5" cy="-4" r="4" fill="${OL}"/><path d="M0 2 L-2.5 6 H2.5Z" fill="${OL}"/><path d="M-3 16 V11 M0 16 V11 M3 16 V11" stroke="${OL}" stroke-width="1.6"/>`,
    defuse:()=>`<path d="M-4 2 L-20 -20 M4 2 L20 -20" stroke="${OL}" stroke-width="9" stroke-linecap="round"/><path d="M-4 2 L-20 -20 M4 2 L20 -20" stroke="#e9ecef" stroke-width="4.500" stroke-linecap="round"/><circle cx="-10" cy="16" r="9" fill="none" stroke="${OL}" stroke-width="9"/><circle cx="10" cy="16" r="9" fill="none" stroke="${OL}" stroke-width="9"/><circle cx="-10" cy="16" r="9" fill="none" stroke="#2ec4b6" stroke-width="4.500"/><circle cx="10" cy="16" r="9" fill="none" stroke="#2ec4b6" stroke-width="4.500"/><path d="M-4 2 L-12 14 M4 2 L12 14" stroke="${OL}" stroke-width="3"/>`,
    nope:()=>`<circle cx="0" cy="0" r="22" fill="#fff" ${S(5)}/><circle cx="0" cy="0" r="22" fill="none" stroke="#e63946" stroke-width="7"/><path d="M-15 -15 L15 15" stroke="#e63946" stroke-width="8" stroke-linecap="round"/><path d="M-6 8 V-8 M0 8 V-12 M6 8 V-8" stroke="${OL}" stroke-width="3.500" stroke-linecap="round" opacity=".0"/>`,
    attack:()=>`<g transform="rotate(45)"><path d="M0 -26 L6 -20 V8 H-6 V-20Z" fill="#f1f3f5" ${S(3.500)}/><rect x="-14" y="8" width="28" height="7" rx="3" fill="#ffb703" ${S(3.500)}/><rect x="-3.500" y="15" width="7" height="12" rx="2" fill="#e63946" ${S(3.500)}/></g><g transform="rotate(-45)"><path d="M0 -26 L6 -20 V8 H-6 V-20Z" fill="#f1f3f5" ${S(3.500)}/><rect x="-14" y="8" width="28" height="7" rx="3" fill="#ffb703" ${S(3.500)}/><rect x="-3.500" y="15" width="7" height="12" rx="2" fill="#e63946" ${S(3.500)}/></g>`,
    skip:()=>`<path d="M-24 -18 L-4 0 L-24 18Z" fill="#fff" ${S(4)}/><path d="M-6 -18 L14 0 L-6 18Z" fill="#fff" ${S(4)}/><rect x="17" y="-19" width="9" height="38" rx="3" fill="#ffe66d" ${S(4)}/>`,
    favor:()=>`<rect x="-19" y="-4" width="38" height="26" rx="4" fill="#ff5d8f" ${S(4)}/><rect x="-23" y="-14" width="46" height="13" rx="4" fill="#ff8fb3" ${S(4)}/><rect x="-5" y="-14" width="10" height="36" fill="#ffe66d" ${S(3)}/><path d="M0 -14 Q-16 -34 -8 -26 Q0 -22 0 -14 Q0 -22 8 -26 Q16 -34 0 -14Z" fill="#ffe66d" ${S(3)}/>`,
    shuffle:()=>`<path d="M-22 -10 Q0 -30 22 -8" fill="none" stroke="${OL}" stroke-width="10" stroke-linecap="round"/><path d="M-22 -10 Q0 -30 22 -8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M14 -20 L24 -6 L8 -4Z" fill="#fff" ${S(3)}/><path d="M22 10 Q0 30 -22 8" fill="none" stroke="${OL}" stroke-width="10" stroke-linecap="round"/><path d="M22 10 Q0 30 -22 8" fill="none" stroke="#ffe66d" stroke-width="5" stroke-linecap="round"/><path d="M-14 20 L-24 6 L-8 4Z" fill="#ffe66d" ${S(3)}/>`,
    future:()=>`<path d="M-26 0 Q0 -26 26 0 Q0 26 -26 0Z" fill="#fff" ${S(4)}/><circle cx="0" cy="0" r="12" fill="#7209b7" ${S(4)}/><circle cx="0" cy="0" r="5" fill="${OL}"/><circle cx="-4" cy="-4" r="3" fill="#fff"/>${star(20,-22,7,3,4,'#ffe66d',0,2)}${star(-22,-20,6,2.500,4,'#fff',0,2)}`,
    cat1:()=>`<path d="M0 -26 Q14 -10 10 14 L-10 14 Q-14 -10 0 -26Z" fill="#fff" ${S(4)}/><circle cx="0" cy="-4" r="6" fill="#4cc9f0" ${S(3)}/><path d="M-10 6 L-20 20 L-10 14Z M10 6 L20 20 L10 14Z" fill="#e63946" ${S(3)}/><path d="M-5 14 Q0 28 5 14Z" fill="#ffb703" ${S(3)}/>`,
    cat2:()=>`<circle cx="-10" cy="-8" r="10" fill="#fff" ${S(4)}/><circle cx="0" cy="-14" r="12" fill="#fff" ${S(4)}/><circle cx="10" cy="-8" r="10" fill="#fff" ${S(4)}/><rect x="-14" y="-6" width="28" height="22" rx="4" fill="#fff" ${S(4)}/><path d="M-6 0 V10 M0 0 V10 M6 0 V10" stroke="#ced4da" stroke-width="3" stroke-linecap="round"/>`,
    cat3:()=>`<path d="M-16 -2 Q-18 -24 0 -24 Q18 -24 16 -2 L10 4 V14 H-10 V4Z" fill="#fff" ${S(4)}/><circle cx="-7" cy="-4" r="5" fill="${OL}"/><circle cx="7" cy="-4" r="5" fill="${OL}"/><path d="M0 4 L-3 9 H3Z" fill="${OL}"/><path d="M-22 22 L22 12 M-22 12 L22 22" stroke="${OL}" stroke-width="7" stroke-linecap="round"/><path d="M-22 22 L22 12 M-22 12 L22 22" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
    cat4:()=>`${star(0,0,25,10,5,'#ffd60a',0,4)}<path d="M-26 22 L-8 6" stroke="${OL}" stroke-width="7" stroke-linecap="round"/><path d="M-26 22 L-8 6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>${sparkle(18,-22,.8,'#fff')}`,
    cat5:()=>`${star(0,0,26,8,4,'#ced4da',0,4)}<circle cx="0" cy="0" r="5" fill="#ff006e" ${S(3)}/>`
  };
  const PAW=`<ellipse cx="0" cy="8" rx="13" ry="10" fill="#fff" ${S(3.500)}/><ellipse cx="-15" cy="-6" rx="5.500" ry="7" fill="#fff" ${S(3)}/><ellipse cx="-5" cy="-14" rx="5.500" ry="7" fill="#fff" ${S(3)}/><ellipse cx="6" cy="-14" rx="5.500" ry="7" fill="#fff" ${S(3)}/><ellipse cx="16" cy="-6" rx="5.500" ry="7" fill="#fff" ${S(3)}/>`;
  /* ----- huy hiệu loại lá — ĐÈ LÊN tranh (SVG hay ảnh thật đều hiện).
     Lá chức năng: tròn màu riêng + biểu tượng. Lá mèo thường: dấu chân nhỏ, đơn giản. ----- */
  const BCOL={bomb:'#1d1530',defuse:'#2ec4b6',nope:'#d90429',attack:'#ff8500',skip:'#9d4edd',favor:'#ff5d8f',shuffle:'#d63aba',future:'#4361ee'};
  const CATPAW=`<g fill="#c9972b"><ellipse cx="0" cy="7" rx="11" ry="8.5"/><ellipse cx="-13" cy="-5" rx="4.8" ry="6.2"/><ellipse cx="-4.5" cy="-11" rx="4.8" ry="6.2"/><ellipse cx="4.5" cy="-11" rx="4.8" ry="6.2"/><ellipse cx="13" cy="-5" rx="4.8" ry="6.2"/></g>`;
  const tyBadge=id=>{ if(id==='back') return '';
    if(/^cat/.test(id)) return `<svg class="tb cat" viewBox="0 0 64 64"><circle cx="30" cy="30" r="25" fill="#ffffff" stroke="#c9972b" stroke-width="3"/><g transform="translate(30 31) scale(.82)">${CATPAW}</g><circle cx="49" cy="50" r="13" fill="#ffffff" stroke="#c9972b" stroke-width="3"/><text x="49" y="56.5" text-anchor="middle" font-family="'Times New Roman',serif" font-size="19" font-weight="700" fill="#9c6513">x2</text></svg>`;
    const c=BCOL[id]||'#3a1b5c';
    let o=`<circle cx="30" cy="30" r="25" fill="${c}" stroke="#fff" stroke-width="3.5"/><g transform="translate(30 30) scale(.76)">${ICON[id]?ICON[id]():''}</g>`;
    if(id==='attack') o+=`<circle cx="49" cy="50" r="13" fill="#ffd60a" stroke="#fff" stroke-width="3"/><text x="49" y="56.5" text-anchor="middle" font-family="'Times New Roman',serif" font-size="18" font-weight="700" fill="#c1121f">x2</text>`;
    return `<svg class="tb" viewBox="0 0 64 64">${o}</svg>`; };
  const orn=(x,y)=>`<path transform="translate(${x} ${y})" d="M0 -7 L5 0 L0 7 L-5 0Z" fill="#e8c15a" stroke="${OL}" stroke-width="1.500"/>`;
  const frame=`<rect x="5" y="5" width="190" height="270" rx="12" fill="none" stroke="#f6e7b4" stroke-width="10"/><rect x="5" y="5" width="190" height="270" rx="12" fill="none" stroke="${OL}" stroke-width="2" transform="translate(0 0)" opacity=".0"/><rect x="11" y="11" width="178" height="258" rx="8" fill="none" stroke="#c9972b" stroke-width="2.500"/><rect x="0.5" y="0.5" width="199" height="279" rx="16" fill="none" stroke="${OL}" stroke-width="2"/>${orn(18,18)}${orn(182,18)}${orn(18,262)}${orn(182,262)}<path d="M11 246 H189 V262 Q189 269 182 269 H18 Q11 269 11 262Z" fill="#2b1346" opacity=".72"/><path d="M11 246 H189" stroke="#e8c15a" stroke-width="2"/>`;
  let done=false;
  function defs(){ if(done) return; done=true;
    let s='',k=0; for(const id in CARDS){ const [bg,ray,fn]=CARDS[id]; s+=`<symbol id="mnc-${id}" viewBox="0 0 200 280"><defs><radialGradient id="mg-${id}" cx="50%" cy="48%" r="75%"><stop offset="0" stop-color="${ray}"/><stop offset=".55" stop-color="${bg}"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient><pattern id="md-${id}" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><circle cx="6" cy="6" r="3.500" fill="#fff" opacity=".2"/><circle cx="17" cy="17" r="3.500" fill="#fff" opacity=".2"/></pattern></defs><rect width="200" height="280" fill="${bg}"/><rect width="200" height="280" fill="url(#mg-${id})"/>${rays(ray).replace('fill="'+ray+'"','fill="#fff" opacity=".13"')}<g transform="translate(30 56) scale(.7)">${id==='back'?'':''}${fn()}</g>${frame}</symbol>`; }
    const d=document.createElement('div'); d.style.cssText='position:absolute;width:0;height:0;overflow:hidden'; d.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0"><defs>${s}</defs></svg>`; document.body.appendChild(d); }
  /* Một lá bài: tranh + tên (chữ HTML nằm ở dải trống phía dưới) */
  function card(id,o){ o=o||{}; const nm=/^cat/.test(id)?'Mèo Thường':((typeof MN!=='undefined'&&MN.I[id])?MN.I[id].n:id);
    const art=MN_IMG[id]?`<img src="${MN_IMG[id]}" alt="" draggable="false">`:`<svg viewBox="0 0 200 280" preserveAspectRatio="xMidYMid slice"><use href="#mnc-${id}"/></svg>`;
    const cat=/^cat/.test(id), fn=!cat&&id!=='back';
    const gold=`<svg class="fr" viewBox="0 0 200 280"><rect x="4" y="4" width="192" height="272" rx="10" fill="none" stroke="#e8c15a" stroke-width="3"/><rect x="8.5" y="8.5" width="183" height="263" rx="7" fill="none" stroke="#c9972b" stroke-width="1.3"/>${[[14,14],[186,14],[14,266],[186,266]].map(([x,y])=>`<path d="M${x} ${y-7} L${x+5.5} ${y} L${x} ${y+7} L${x-5.5} ${y}Z" fill="#e8c15a" stroke="#8a6414" stroke-width="1.2"/>`).join('')}${[[100,6],[100,274]].map(([x,y])=>`<path d="M${x} ${y-4} L${x+4} ${y} L${x} ${y+4} L${x-4} ${y}Z" fill="#e8c15a" stroke="#8a6414" stroke-width="1"/>`).join('')}</svg>`;
    return `<div class="mc k-${id} ${cat?'tcat':fn?'tfn':''} ${o.cls||''}" data-id="${id}"${fn?` style="border-color:${BCOL[id]}"`:''}><div class="art">${art}</div>${gold}${tyBadge(id)}${id==='back'?'':`<div class="cn">${nm}</div>`}${o.badge?`<i class="bdg">${o.badge}</i>`:''}</div>`; }
  function back(cls){ return card('back',{cls:'back '+(cls||'')}); }
  /* Chữ viết tắt biểu tượng nhỏ (dùng ở danh sách chọn tên) */
  return { defs, card, back, CARDS, star, sparkle };
})();
