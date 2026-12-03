/* ===================== BĂNG CƯỚP — TRANH VẼ SVG (lá bài, chip, két sắt, mặt nạ, còi báo động) ===================== */
const TGArt=(()=>{
  const RL=['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
  /* màu chip theo vòng: Trắng, Vàng, Cam, Đỏ */
  const CH=[
    {n:'Trắng',a:'#fbfaf3',b:'#cfcab8',ink:'#2a2a33',ring:'#8d8a7c'},
    {n:'Vàng', a:'#fff27a',b:'#e6c200',ink:'#4a3000',ring:'#a8730a'},
    {n:'Cam',  a:'#ff8f3a',b:'#c94a00',ink:'#fff',   ring:'#9a3a05'},
    {n:'Đỏ',   a:'#ff5a6a',b:'#b0122a',ink:'#fff',   ring:'#7d1212'} ];
  const SUIT=['s0','s1','s2','s3'];
  let done=false;
  function defs(){
    if(done) return; done=true;
    const d=document.createElement('div'); d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
    d.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0"><defs>
      <symbol id="s0" viewBox="0 0 24 24"><path d="M12 1.5C12 1.5 3 8.4 3 14c0 3 2.4 4.8 4.8 4.8 1.8 0 3-.8 3.6-2-.2 2.2-1 4.2-3.4 5.7h8c-2.4-1.5-3.2-3.5-3.4-5.7.6 1.2 1.8 2 3.6 2 2.4 0 4.8-1.8 4.8-4.8C21 8.4 12 1.5 12 1.5z"/></symbol>
      <symbol id="s1" viewBox="0 0 24 24"><path d="M12 1.6a4.6 4.6 0 0 0-1.9 8.8A5 5 0 1 0 10.9 17c-.1 2.4-.9 4-3 5.4h8.2c-2.1-1.4-2.9-3-3-5.4a5 5 0 1 0 .8-6.6A4.6 4.6 0 0 0 12 1.6z"/></symbol>
      <symbol id="s2" viewBox="0 0 24 24"><path d="M12 1 21.5 12 12 23 2.5 12z"/></symbol>
      <symbol id="s3" viewBox="0 0 24 24"><path d="M12 21.5C5 15.8 2 11.8 2 8c0-3 2.3-5 5-5 2 0 3.9 1.2 5 3.1C13.100 4.200 15 3 17 3c2.700 0 5 2 5 5 0 3.800-3 7.800-10 13.500z"/></symbol>
      <linearGradient id="tgSteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9eef2"/><stop offset=".45" stop-color="#9fb0bd"/><stop offset="1" stop-color="#4a5a68"/></linearGradient>
      <linearGradient id="tgGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".5" stop-color="#e2ad2e"/><stop offset="1" stop-color="#8f600a"/></linearGradient>
      <pattern id="tgLat" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="#0e2742"/><path d="M0 7H14M7 0V14" stroke="#1d4a73" stroke-width="1.2"/><circle cx="7" cy="7" r="1.6" fill="#e2ad2e" opacity=".7"/></pattern>
    </defs></svg>`;
    document.body.appendChild(d);
  }
  const col=s=>s>=2?'#c8283a':'#1d2230';
  const PIP={ // toạ độ x,y trong khung 100x140
    2:[[50,32],[50,108]], 3:[[50,32],[50,70],[50,108]], 4:[[33,32],[67,32],[33,108],[67,108]],
    5:[[33,32],[67,32],[50,70],[33,108],[67,108]], 6:[[33,32],[67,32],[33,70],[67,70],[33,108],[67,108]],
    7:[[33,32],[67,32],[50,51],[33,70],[67,70],[33,108],[67,108]], 8:[[33,32],[67,32],[50,51],[33,70],[67,70],[50,89],[33,108],[67,108]],
    9:[[33,31],[67,31],[33,57],[67,57],[50,70],[33,83],[67,83],[33,109],[67,109]],
    10:[[33,31],[67,31],[50,44],[33,57],[67,57],[33,83],[67,83],[50,96],[33,109],[67,109]] };
  function pip(s,x,y,sz,flip){ const t=flip?` transform="rotate(180 ${x} ${y})"`:''; return `<use href="#${SUIT[s]}" x="${x-sz/2}" y="${y-sz/2}" width="${sz}" height="${sz}"${t}/>`; }
  function faceArt(r,s){ // J(9) Q(10) K(11)
    const c=col(s), acc=s>=2?'#b01e30':'#1f3a68';
    const icon = r===11 ? `<path d="M-17 12 -20-8 -9 2 0-12 9 2 20-8 17 12z" fill="url(#tgGold)" stroke="#6b4a08" stroke-width="1.2"/><rect x="-17" y="12" width="34" height="5" rx="1.500" fill="url(#tgGold)" stroke="#6b4a08" stroke-width="1"/><circle cx="0" cy="-12" r="2.500" fill="${acc}"/><circle cx="-20" cy="-8" r="2" fill="${acc}"/><circle cx="20" cy="-8" r="2" fill="${acc}"/>`
      : r===10 ? `<path d="M-18 14Q-18-10 0-12 18-10 18 14z" fill="url(#tgGold)" stroke="#6b4a08" stroke-width="1.200"/><circle cx="0" cy="-2" r="4.500" fill="${acc}" stroke="#fff3c0" stroke-width="1"/><circle cx="-10" cy="4" r="2.500" fill="#fff3c0"/><circle cx="10" cy="4" r="2.500" fill="#fff3c0"/><path d="M-3-14 0-20 3-14z" fill="url(#tgGold)"/>`
      : `<path d="M-20 14Q-16-6 6-10 18-12 22-20 14-4 4 4 14 6 20 14z" fill="${acc}" stroke="#101a2e" stroke-width="1"/><path d="M-18 14H20" stroke="url(#tgGold)" stroke-width="4"/><path d="M6-10Q22-30 30-24 20-12 10-4z" fill="#fff3c0" stroke="#b8860b" stroke-width=".8"/>`;
    const half=`<g transform="translate(50 44)">${icon}</g>`;
    return `<rect x="21" y="24" width="58" height="92" rx="5" fill="#fffaf0" stroke="${c}" stroke-width="1.600"/>
      <rect x="25" y="28" width="50" height="84" rx="3" fill="${s>=2?'#fde8ea':'#e4ecf8'}" stroke="url(#tgGold)" stroke-width="1.200"/>
      <path d="M25 70H75" stroke="${c}" stroke-width=".8" opacity=".5"/>
      ${half}<g transform="rotate(180 50 70)">${half}</g>
      <g transform="translate(50 70)"><circle r="12" fill="#fffaf0" stroke="url(#tgGold)" stroke-width="1.500"/><text y="6.500" text-anchor="middle" font-family="Times New Roman,serif" font-weight="bold" font-size="18" fill="${c}">${RL[r]}</text></g>
      ${pip(s,36,92,10)}${pip(s,64,48,10,true)}`;
  }
  function card(c,cls,extra){ defs(); const r=c>>2, s=c&3, k=col(s);
    let mid;
    if(r===12) mid=`<circle cx="50" cy="70" r="26" fill="none" stroke="url(#tgGold)" stroke-width="1.200" opacity=".7"/>${pip(s,50,70,40)}`;
    else if(r>=9) mid=faceArt(r,s);
    else mid=(PIP[r+2]||[]).map(p=>pip(s,p[0],p[1],p[1]>70?19:19,p[1]>70)).join('');
    const L=RL[r], fs=L==='10'?15:19;
    return `<svg class="tgc ${cls||''}" data-c="${c}" viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg" fill="${k}" ${extra||''}>
      <rect x="1.500" y="1.500" width="97" height="137" rx="9" fill="#fbf7ec" stroke="#cdbf9a" stroke-width="2"/>
      <rect x="5" y="5" width="90" height="130" rx="6.500" fill="none" stroke="#e3d8b8" stroke-width=".8"/>
      <text x="${L==='10'?9:12}" y="22" font-family="Times New Roman,serif" font-weight="bold" font-size="${fs}" fill="${k}" ${L==='10'?'letter-spacing="-1.500"':''}>${L}</text>${pip(s,L==='10'?16:17,33,12)}
      <g transform="rotate(180 50 70)"><text x="${L==='10'?9:12}" y="22" font-family="Times New Roman,serif" font-weight="bold" font-size="${fs}" fill="${k}" ${L==='10'?'letter-spacing="-1.500"':''}>${L}</text>${pip(s,L==='10'?16:17,33,12)}</g>
      ${mid}</svg>`; }
  function vaultDoor(sz){ // két sắt
    let bolts=''; for(let i=0;i<12;i++){ const a=i*Math.PI/6; bolts+=`<circle cx="${60+51*Math.cos(a)}" cy="${60+51*Math.sin(a)}" r="2.800" fill="#d8e0e6" stroke="#4a5a68" stroke-width=".8"/>`; }
    let sp=''; for(let i=0;i<6;i++){ const a=i*Math.PI/3; sp+=`<line x1="60" y1="60" x2="${60+27*Math.cos(a)}" y2="${60+27*Math.sin(a)}" stroke="url(#tgGold)" stroke-width="4.500" stroke-linecap="round"/><circle cx="${60+27*Math.cos(a)}" cy="${60+27*Math.sin(a)}" r="4.500" fill="url(#tgGold)" stroke="#6b4a08" stroke-width="1"/>`; }
    return `<svg class="tgvault" viewBox="0 0 120 120" width="${sz||120}" height="${sz||120}" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="58" fill="url(#tgSteel)" stroke="#2a3744" stroke-width="2"/><circle cx="60" cy="60" r="47" fill="#566676" stroke="#2a3744" stroke-width="1.500"/><circle cx="60" cy="60" r="43" fill="none" stroke="#d8e0e6" stroke-width="1" stroke-dasharray="2 3"/>${bolts}<circle cx="60" cy="60" r="33" fill="#2d3b48" stroke="#9fb0bd" stroke-width="2"/>${sp}<circle cx="60" cy="60" r="9" fill="url(#tgGold)" stroke="#6b4a08" stroke-width="1.200"/><circle cx="60" cy="60" r="3" fill="#2d3b48"/></svg>`; }
  function mask(sz){ return `<svg viewBox="0 0 100 52" width="${sz||60}" xmlns="http://www.w3.org/2000/svg"><path d="M3 12Q28-2 50 8 72-2 97 12 100 32 80 44 66 50 56 36 50 32 44 36 34 50 20 44 0 32 3 12z" fill="#15151c" stroke="url(#tgGold)" stroke-width="2.200"/><ellipse cx="28" cy="25" rx="11" ry="6.500" fill="#f4e7b8" transform="rotate(12 28 25)"/><ellipse cx="72" cy="25" rx="11" ry="6.500" fill="#f4e7b8" transform="rotate(-12 72 25)"/><circle cx="28" cy="25" r="3" fill="#15151c"/><circle cx="72" cy="25" r="3" fill="#15151c"/></svg>`; }
  function siren(sz){ return `<svg viewBox="0 0 80 80" width="${sz||60}" xmlns="http://www.w3.org/2000/svg"><rect x="14" y="58" width="52" height="12" rx="3" fill="#39424d" stroke="#1a2028" stroke-width="1.500"/><path d="M20 58Q20 18 40 18 60 18 60 58z" fill="#e5322d" stroke="#7d1212" stroke-width="2"/><path d="M28 54Q28 28 40 26" fill="none" stroke="#ffb3ae" stroke-width="3.500" stroke-linecap="round"/><g stroke="#ff6a5f" stroke-width="3.500" stroke-linecap="round"><path d="M40 6V12"/><path d="M10 16 15 21"/><path d="M70 16 65 21"/><path d="M4 38H11"/><path d="M76 38H69"/></g></svg>`; }
  function bag(sz){ return `<svg viewBox="0 0 80 90" width="${sz||50}" xmlns="http://www.w3.org/2000/svg"><path d="M26 18Q40 8 54 18 50 28 40 28 30 28 26 18z" fill="#8a6a2a" stroke="#4a3510" stroke-width="2"/><path d="M26 28Q4 50 10 74 14 84 40 84 66 84 70 74 76 50 54 28z" fill="#a97f34" stroke="#4a3510" stroke-width="2.500"/><path d="M30 29Q40 34 50 29" fill="none" stroke="#4a3510" stroke-width="3"/><text x="40" y="66" text-anchor="middle" font-family="Times New Roman,serif" font-weight="bold" font-size="30" fill="#fff0b8" stroke="#4a3510" stroke-width="1">$</text></svg>`; }
  /* chip màu đặc, 4 màu cách xa nhau: trắng – vàng chanh – cam đậm – đỏ rượu */
  const PAL=[
    {rim:['#ffffff','#aeb8c8'],bar:'#1b2433',face:['#ffffff','#c9d2e0'],num:['#26324a','#0e1626'],ring:'#7c889c',lab:'#6b778c'},
    {rim:['#fff59a','#d4b000'],bar:'#2a2200',face:['#fff27a','#e6c200'],num:['#4a3a00','#2a2000'],ring:'#8a7000',lab:'#7a6200'},
    {rim:['#ffb070','#c44400'],bar:'#2a0e00',face:['#ff8f3a','#c94a00'],num:['#ffffff','#ffe2cc'],ring:'#ffd2b0',lab:'#ffe2cc'},
    {rim:['#ff7a86','#7a0612'],bar:'#1e0004',face:['#d81e34','#6a0410'],num:['#ffffff','#ffd6da'],ring:'#ffb3bb',lab:'#ffc9cf'} ];
  function chip(r,num,cls){ defs(); const q=PAL[r]; let bars='',dots='';
    for(let i=0;i<12;i++) bars+=`<rect x="46.500" y="2.800" width="7" height="10" rx="2" fill="${q.bar}" opacity=".88" transform="rotate(${i*30} 50 50)"/><rect x="48" y="4.200" width="4" height="3" rx="1" fill="${q.ring}" opacity=".9" transform="rotate(${i*30} 50 50)"/>`;
    for(let i=0;i<4;i++) dots+=`<path d="M50 16.500l2.600 3-2.600 3-2.600-3z" fill="${q.ring}" transform="rotate(${i*90} 50 50)"/>`;
    const fs=num>9?30:38;
    return `<svg class="tgchip ${cls||''}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs>
      <linearGradient id="cr${r}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${q.rim[0]}"/><stop offset=".55" stop-color="${q.rim[1]}"/><stop offset="1" stop-color="${q.rim[0]}" stop-opacity=".85"/></linearGradient>
      <radialGradient id="cf${r}" cx=".4" cy=".3" r=".95"><stop offset="0" stop-color="${q.face[0]}"/><stop offset="1" stop-color="${q.face[1]}"/></radialGradient>
      <linearGradient id="cn${r}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${q.num[0]}"/><stop offset="1" stop-color="${q.num[1]}"/></linearGradient>
      <clipPath id="cc${r}"><circle cx="50" cy="50" r="48"/></clipPath></defs>
      <circle cx="50" cy="52" r="48" fill="rgba(0,0,0,.35)"/>
      <circle cx="50" cy="50" r="48.500" fill="url(#cr${r})" stroke="#0a0f1a" stroke-width="1.200"/>
      ${bars}
      <circle cx="50" cy="50" r="37" fill="url(#cr${r})" stroke="#0a0f1a" stroke-width=".8"/>
      <circle cx="50" cy="50" r="34.500" fill="url(#cf${r})" stroke="${q.ring}" stroke-width="1.600"/>
      <circle cx="50" cy="50" r="30.500" fill="none" stroke="${q.ring}" stroke-width=".7" stroke-dasharray="1 3.200" opacity=".85"/>
      ${dots}
      <text x="50" y="${num>9?60:62}" text-anchor="middle" font-family="Times New Roman,Georgia,serif" font-weight="bold" font-size="${fs}" fill="url(#cn${r})" stroke="${r<2?'rgba(255,255,255,.5)':'rgba(0,0,0,.55)'}" stroke-width=".8" paint-order="stroke">${num}</text>
      <text x="50" y="76.500" text-anchor="middle" font-family="Times New Roman,serif" font-size="6.200" letter-spacing="2.200" fill="${q.lab}" opacity=".9">GANG</text>
      <g clip-path="url(#cc${r})"><ellipse cx="34" cy="24" rx="30" ry="15" fill="#fff" opacity=".22" transform="rotate(-28 34 24)"/><path d="M8 62Q50 100 92 62 80 92 50 98 20 92 8 62z" fill="#000" opacity=".14"/></g></svg>`; }
  function back(cls){ defs(); return `<svg class="tgc back ${cls||''}" viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg"><rect x="1.500" y="1.500" width="97" height="137" rx="9" fill="#0e2742" stroke="#e2ad2e" stroke-width="2.500"/><rect x="7" y="7" width="86" height="126" rx="5" fill="url(#tgLat)" stroke="#e2ad2e" stroke-width="1.200"/><g transform="translate(50 70)"><circle r="22" fill="#0e2742" stroke="url(#tgGold)" stroke-width="2.500"/><circle r="15" fill="none" stroke="#e2ad2e" stroke-width="1" stroke-dasharray="2 3"/><g stroke="url(#tgGold)" stroke-width="2.500" stroke-linecap="round"><path d="M0-11V11M-11 0H11M-8-8 8 8M8-8-8 8"/></g><circle r="3.500" fill="url(#tgGold)"/></g></svg>`; }
  /* ---------- lá Thử thách (nền đen, tranh đỏ–vàng) và Chuyên gia (nền kem, chân dung đỏ) — hình vẽ mới ---------- */
  const G='#e2ad2e', R='#d8262c', W='#f4ecd8';
  const CHI={
    1:`<path d="M28 78 62 44M40 86 74 52" stroke="${R}" stroke-width="9" stroke-linecap="round"/><path d="M62 44 80 26 86 32 70 50M74 52 92 34 98 40 80 58" fill="${G}" stroke="#6b4a08" stroke-width="2"/><circle cx="66" cy="50" r="5" fill="${W}"/><path d="M8 20 112 20M8 40 112 40M8 60 112 60M8 80 112 80M20 8 20 100M44 8 44 100M68 8 68 100M92 8 92 100" stroke="#3a3f4a" stroke-width="1.2" opacity=".6"/>`,
    2:`<rect x="14" y="30" width="92" height="44" rx="6" fill="#2a2d35" stroke="${G}" stroke-width="2.5"/><path d="M30 44c-6 0-8 10-2 13 3 2 4 6 0 8" fill="none" stroke="${R}" stroke-width="3" stroke-linecap="round"/>${[0,1,2,3,4,5,6].map(i=>`<rect x="${46+i*8}" y="${60-i*3}" width="5" height="${8+i*3}" rx="1" fill="${i<2?R:i<5?'#f39c32':G}"/>`).join('')}<path d="M60 0V30M60 74V104M0 52H14M106 52H120" stroke="${G}" stroke-width="1.5"/>`,
    3:`<rect x="38" y="16" width="44" height="60" rx="10" fill="${W}" stroke="${G}" stroke-width="2.5"/><circle cx="60" cy="42" r="13" fill="${R}"/><circle cx="60" cy="42" r="5" fill="#2a0a0a"/><path d="M24 82q36 22 72 0M16 92q44 26 88 0" fill="none" stroke="${R}" stroke-width="2.5" opacity=".8"/><rect x="50" y="62" width="20" height="5" rx="2" fill="${G}"/>`,
    4:`<rect x="6" y="6" width="16" height="96" rx="4" fill="${R}"/><path d="M22 54 54 40M22 54 54 68" stroke="#5bc0de" stroke-width="1.5" stroke-dasharray="3 3"/><path d="M48 54Q76 26 106 54 76 82 48 54z" fill="${W}" stroke="${G}" stroke-width="2"/><circle cx="77" cy="54" r="14" fill="${G}"/><circle cx="77" cy="54" r="6" fill="#111"/>${[...Array(12)].map((_,i)=>`<path d="M77 54l${(12*Math.cos(i*.52)).toFixed(1)} ${(12*Math.sin(i*.52)).toFixed(1)}" stroke="#8f600a" stroke-width="1"/>`).join('')}`,
    5:`<path d="M4 66Q8 40 30 36 46 22 74 26 96 30 112 50L116 66z" fill="${R}" stroke="${G}" stroke-width="2"/><path d="M36 38 48 28 70 30 74 40z" fill="#111"/><path d="M8 58H112" stroke="${G}" stroke-width="3"/><circle cx="32" cy="70" r="12" fill="#111" stroke="${G}" stroke-width="2.5"/><circle cx="90" cy="70" r="12" fill="#111" stroke="${G}" stroke-width="2.5"/><circle cx="32" cy="70" r="4" fill="${G}"/><circle cx="90" cy="70" r="4" fill="${G}"/><path d="M0 88H40M10 96H60M70 90H118" stroke="${G}" stroke-width="1.5" opacity=".6"/>`,
    6:`<rect x="16" y="16" width="88" height="72" rx="4" fill="${W}"/><rect x="26" y="26" width="68" height="52" fill="#111"/>${[...Array(9)].map((_,i)=>`<rect x="26" y="${28+i*5.6}" width="68" height="3" fill="${G}"/>`).join('')}<circle cx="21" cy="21" r="2.5" fill="${R}"/><circle cx="99" cy="21" r="2.5" fill="${R}"/><circle cx="21" cy="83" r="2.5" fill="${R}"/><circle cx="99" cy="83" r="2.5" fill="${R}"/>`,
    7:`${[[0,20,120,64],[0,40,120,20],[10,0,90,104],[40,104,120,10],[0,90,110,30],[30,0,0,80]].map(l=>`<path d="M${l[0]} ${l[1]}L${l[2]} ${l[3]}" stroke="${R}" stroke-width="2.6" opacity=".9"/>`).join('')}<path d="M0 96H120" stroke="${G}" stroke-width="2"/><circle cx="98" cy="86" r="6" fill="none" stroke="${G}" stroke-width="2.5"/>`,
    8:`<path d="M60 0V30" stroke="${G}" stroke-width="3"/><rect x="54" y="28" width="12" height="8" fill="${G}"/><path d="M22 74Q22 36 60 36 98 36 98 74z" fill="#1e1e24" stroke="${G}" stroke-width="2"/><path d="M60 36Q52 50 50 74H70Q68 50 60 36z" fill="${W}"/><ellipse cx="60" cy="74" rx="38" ry="7" fill="#0a0a0d" stroke="${G}" stroke-width="1.5"/><circle cx="60" cy="80" r="9" fill="#2b2b2f" stroke="${G}" stroke-width="1"/>`,
    9:`<rect x="0" y="66" width="120" height="16" fill="${R}" opacity=".8"/>${[8,14,20,26,32].map((r,i)=>`<path d="M${60-r} 66A${r} ${r+4} 0 0 1 ${60+r} 66" fill="none" stroke="${G}" stroke-width="2.2"/>`).join('')}<path d="M60 30V66" stroke="${G}" stroke-width="2"/>${[...Array(7)].map((_,i)=>`<circle cx="${30+i*10}" cy="92" r="2.5" fill="${R}"/>`).join('')}`,
    10:`<path d="M30 18H90L86 30H34z" fill="${G}" stroke="#6b4a08" stroke-width="2"/><circle cx="60" cy="60" r="30" fill="${R}" stroke="${G}" stroke-width="3"/><circle cx="60" cy="62" r="18" fill="#111" stroke="${G}" stroke-width="3"/><circle cx="60" cy="62" r="7" fill="${R}"/>${[...Array(8)].map((_,i)=>`<circle cx="${(60+12*Math.cos(i*.785)).toFixed(1)}" cy="${(62+12*Math.sin(i*.785)).toFixed(1)}" r="1.6" fill="${G}"/>`).join('')}<path d="M40 44q6-8 14-9" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>` };
  /* biểu tượng nghề cho Chuyên gia */
  const SPI={
    1:`<path d="M48 34h24v4H48z" fill="${G}"/><path d="M52 50q8 6 16 0" stroke="#3a1a10" stroke-width="2" fill="none"/><path d="M76 40v14" stroke="#3a1a10" stroke-width="3" stroke-linecap="round"/>`,
    2:`<circle cx="92" cy="92" r="14" fill="none" stroke="${G}" stroke-width="4"/><path d="M78 92h28M92 78v28" stroke="${G}" stroke-width="3"/>`,
    3:`${[0,1,2].map(i=>`<ellipse cx="94" cy="${104-i*6}" rx="11" ry="4" fill="${G}" stroke="#6b4a08" stroke-width="1.2"/>`).join('')}`,
    4:`<path d="M86 108h18l-3-8h-12zM88 100q-4-14 7-20 11 6 7 20" fill="${G}" stroke="#6b4a08" stroke-width="1.5"/><circle cx="95" cy="76" r="5" fill="${G}"/>`,
    5:`<rect x="78" y="86" width="30" height="20" rx="2" fill="#222" stroke="${G}" stroke-width="2"/><path d="M74 108h38" stroke="${G}" stroke-width="3"/><path d="M84 92l4 3-4 3M92 98h8" stroke="#5f5" stroke-width="1.6" fill="none"/>`,
    6:`<path d="M80 96a14 14 0 1 1 26 0" fill="none" stroke="${G}" stroke-width="3.5"/><path d="M102 88l5 9-10 1z" fill="${G}"/><path d="M106 102a14 14 0 1 1-26 0" fill="none" stroke="${R}" stroke-width="3.5"/>`,
    7:`<rect x="80" y="78" width="26" height="34" rx="3" fill="${W}" stroke="${G}" stroke-width="2"/><text x="93" y="102" text-anchor="middle" font-family="Times New Roman,serif" font-weight="bold" font-size="20" fill="${R}">J</text>`,
    8:`<text x="94" y="106" text-anchor="middle" font-family="Times New Roman,serif" font-weight="bold" font-size="30" fill="${G}" stroke="#6b4a08" stroke-width=".8">Σ</text>`,
    9:`<path d="M78 92q8-10 16 0 8-10 16 0-2 12-16 12-14 0-16-12z" fill="${G}" stroke="#6b4a08" stroke-width="1.5"/><circle cx="87" cy="94" r="2.5" fill="#111"/><circle cx="101" cy="94" r="2.5" fill="#111"/>`,
    10:`<path d="M80 108V92q0-6 6-6h14q6 0 6 6v16z" fill="${G}" stroke="#6b4a08" stroke-width="1.5"/><path d="M86 86v8M93 86v8M100 86v8" stroke="#6b4a08" stroke-width="1.5"/>` };
  const HAIR=['#2b1a10','#5a2e14','#111','#7a4a1a','#c9a227','#3a2418','#111','#20140c','#d9b85a','#1a1a1a'];
  const SKIN=['#c98d5e','#e0ac80','#8a5a3a','#f0c49a','#d39a6a','#6e4428','#e8b48a','#a8724a','#f2cba4','#7b4a2c'];
  function spPortrait(id){ const h=HAIR[id-1], sk=SKIN[id-1];
    return `<rect width="120" height="120" fill="#f6ecd6"/>${[...Array(10)].map((_,i)=>`<path d="M${i*13} 0V120" stroke="#e8d6b0" stroke-width="5"/>`).join('')}
      <path d="M18 120Q20 76 60 72 100 76 102 120z" fill="${R}" stroke="#7d1212" stroke-width="2"/><path d="M50 74 60 100 70 74z" fill="${W}"/><path d="M57 80h6l-1 22h-4z" fill="#111"/>
      <path d="M30 86 40 120M90 86 80 120" stroke="${G}" stroke-width="3"/><rect x="52" y="58" width="16" height="16" fill="${sk}"/>
      <ellipse cx="60" cy="44" rx="17" ry="20" fill="${sk}" stroke="#4a2a14" stroke-width="1.2"/><path d="M42 40Q44 18 60 18 78 18 78 40 74 28 60 28 48 28 42 40z" fill="${h}"/>
      <circle cx="53" cy="44" r="1.8" fill="#111"/><circle cx="67" cy="44" r="1.8" fill="#111"/><path d="M56 54q4 3 8 0" stroke="#5a2a14" stroke-width="1.5" fill="none"/>${SPI[id]||''}`; }
  /* lá Thử thách/Chuyên gia đầy đủ: k='ch'|'sp' */
  function rule(k,id,name,cls){ defs(); const sp=k==='sp';
    const art=sp?spPortrait(id):`<rect width="120" height="104" fill="#121318"/>${[...Array(30)].map((_,i)=>`<circle cx="${(i*37)%120}" cy="${(i*53)%104}" r=".8" fill="#2a2c34"/>`).join('')}${CHI[id]||''}`;
    return `<svg class="tgrc ${sp?'sp':'ch'} ${cls||''}" viewBox="0 0 120 168" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="118" height="166" rx="10" fill="${sp?'#fbf4e4':'#f5f3ee'}" stroke="${sp?'#b8211f':'#1d1d22'}" stroke-width="2"/>
      <svg x="8" y="8" width="104" height="${sp?104:90}" viewBox="0 0 120 ${sp?120:104}" preserveAspectRatio="xMidYMid slice"><clipPath id="rc${k}${id}"><rect width="120" height="${sp?120:104}" rx="6"/></clipPath><g clip-path="url(#rc${k}${id})">${art}</g></svg>
      <path d="M90 8h22v18l-6 6H90z" fill="${sp?'#fbf4e4':'#f5f3ee'}"/><text x="102" y="24" text-anchor="middle" font-family="Times New Roman,serif" font-weight="bold" font-size="15" fill="${sp?'#b8211f':'#b8860b'}">${id}</text>
      <text x="60" y="${sp?132:118}" text-anchor="middle" font-family="Times New Roman,serif" font-weight="bold" font-size="${name.length>16?10.5:12.5}" fill="#1d1d22">${name}</text>
      <path d="M18 ${sp?138:124}H102" stroke="${G}" stroke-width="1.2"/><circle cx="18" cy="${sp?138:124}" r="2.2" fill="${G}"/><circle cx="102" cy="${sp?138:124}" r="2.2" fill="${G}"/>
      <text x="60" y="${sp?156:146}" text-anchor="middle" font-family="Times New Roman,serif" font-size="9" fill="${sp?'#b8211f':'#555'}" letter-spacing="1.5">${sp?'CHUYÊN GIA':'THỬ THÁCH'}</text></svg>`; }
  /* lá Jack đặc biệt (không có chất) */
  function jack(cls,extra){ defs(); return `<svg class="tgc jack ${cls||''}" data-c="52" viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg" ${extra||''}>
    <rect x="1.500" y="1.500" width="97" height="137" rx="9" fill="#fbf4e4" stroke="#b8211f" stroke-width="2.500"/><text x="12" y="24" font-family="Times New Roman,serif" font-weight="bold" font-size="20" fill="#b8211f">J</text>
    <g transform="rotate(180 50 70)"><text x="12" y="24" font-family="Times New Roman,serif" font-weight="bold" font-size="20" fill="#b8211f">J</text></g>
    <svg x="18" y="26" width="64" height="64" viewBox="0 0 120 120">${spPortrait(7)}</svg>
    <text x="50" y="108" text-anchor="middle" font-family="Times New Roman,serif" font-weight="bold" font-size="13" fill="#1d1d22">JACK</text><text x="50" y="121" text-anchor="middle" font-family="Times New Roman,serif" font-size="8" fill="#b8211f">không có chất</text></svg>`; }
  return { CH, defs, card:(c,cls,extra)=>c===52?jack(cls,extra):card(c,cls,extra), back, chip, vaultDoor, mask, siren, bag, RL, rule };
})();
