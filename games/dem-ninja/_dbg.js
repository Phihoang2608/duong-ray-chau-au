/* CHỈ ĐỂ THỬ: dò chữ/lá bài đè nhau hoặc tràn màn hình, ghi kết quả vào #dbg */
(function(){
{const c=new URLSearchParams(location.search).get('css');if(c){const st=document.createElement('style');st.textContent=c;document.head.appendChild(st);}}
function R(e){const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height};}
function shrink(r,fx,fy){const dx=r.w*fx,dy=r.h*fy;return {l:r.l+dx,r:r.r-dx,t:r.t+dy,b:r.b-dy,w:r.w-2*dx,h:r.h-2*dy};}
function ov(a,b){const x=Math.min(a.r,b.r)-Math.max(a.l,b.l),y=Math.min(a.b,b.b)-Math.max(a.t,b.t);return x>1&&y>1?Math.round(x)+'x'+Math.round(y):'';}
function vis(e){const s=getComputedStyle(e);return s.display!=='none'&&s.visibility!=='hidden'&&+s.opacity>0.05&&e.getClientRects().length;}
function nm(e){const st=e.closest('.nj-st');if(st){const b=st.querySelector('.lab b');return (b?b.textContent:'seat')+'/'+(e.matches('.lab b')?'ten':e.matches('em.hc')?'so':e.matches('s')?'tich':e.matches('.nj-hf')?'chua':e.matches('i.tk')?'phitieu':e.className);} if(e.closest('.nj-pl'))return 'la'+[...document.querySelectorAll('.nj-pl')].indexOf(e.closest('.nj-pl')); return (e.className||e.tagName).toString().split(' ')[0];}
window.__njFL=location.search.includes('fl=1')?[]:null;
window.njCheck=function(){
 const vw=innerWidth,vh=innerHeight,out=[];
 const q=s=>[...document.querySelectorAll(s)].filter(vis);
 const labs=q('.nj-st .lab b'),tks=q('.nj-st .lab i.tk'),hcs=q('.nj-st em.hc,.nj-st>s'),hfs=q('.nj-st .nj-hf'),pls=q('.nj-pl'),pile=q('.nj-pile,.nj-pile small'),fixed=q('.dd-hd,.nj-bn,.nj-r .dd-pn,.nj-lgs>details>summary,.dd-modal .in,.dd-dock');
 [...labs,...tks,...hcs,...pls,...pile,...hfs,...fixed,...q('.nj-hand')].forEach(e=>{const r=R(e);if(r.l<-0.5||r.r>vw+0.5)out.push('TRAN '+nm(e)+' '+Math.round(r.l)+'..'+Math.round(r.r));});
 [...labs,...hcs,...pls,...pile].forEach(e=>{const r=R(e);let a=e.parentElement;while(a&&a!==document.body){const cs=getComputedStyle(a);if(cs.overflowX!=='visible'||cs.overflowY!=='visible'){const ar=R(a);if(r.l<ar.l-0.5||r.r>ar.r+0.5||r.t<ar.t-0.5||r.b>ar.b+0.5){out.push('BI_CAT '+nm(e)+' boi '+(a.className||a.tagName).toString().split(' ')[0]);break;}}a=a.parentElement;}});
 let rut=0;labs.forEach(e=>{const sp=e.querySelector('span')||e;if(sp.scrollWidth>sp.clientWidth+1||e.scrollWidth>e.clientWidth+1){if(e.textContent.replace(' (bạn)','').length<=14)out.push('CAT_CHU '+nm(e));else rut++;}});window.__rut=rut;
 const items=[...labs.map(e=>[e,R(e)]),...tks.map(e=>[e,shrink(R(e),.12,.12)]),...hcs.map(e=>[e,R(e)]),...pls.map(e=>[e,shrink(R(e),.04,.03)]),...pile.map(e=>[e,R(e)]),...hfs.map(e=>[e,shrink(R(e),.26,.12)])];
 for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){const [a,ra]=items[i],[b,rb]=items[j];
   if(a.closest('.nj-st')&&a.closest('.nj-st')===b.closest('.nj-st'))continue;
   if(a.closest('.nj-pl')&&b.closest('.nj-pl'))continue;
   if(a.closest('.nj-pile')&&b.closest('.nj-pile'))continue; /* lá chồng quạt là cố ý */
   const o=ov(ra,rb);if(o)out.push('DE '+nm(a)+' + '+nm(b)+' '+o);}
 const tb=document.querySelector('.nj-tb');const tr=tb?R(tb):null;
 fixed.forEach(e=>{if(!tr)return;const r=R(e);const o=ov(r,tr);if(o&&!e.matches('.dd-hd'))out.push('PANEL_DE_BAN '+nm(e)+' '+o);});
 if(tr){[...labs,...hfs].forEach(e=>{const r=R(e);fixed.forEach(f=>{const o=ov(r,R(f));if(o)out.push('DE '+nm(e)+' + '+nm(f)+' '+o);});});}
 const fx2=[...fixed,...q('.nj-hand')];for(let i=0;i<fx2.length;i++)for(let j=i+1;j<fx2.length;j++){if(fx2[i].contains(fx2[j])||fx2[j].contains(fx2[i]))continue;const o=ov(R(fx2[i]),R(fx2[j]));if(o)out.push('DE_KHUNG '+nm(fx2[i])+' + '+nm(fx2[j])+' '+o);}
 q('.nj-r .dd-pn').forEach(p=>{if(p.scrollHeight>p.clientHeight+2)out.push('PANEL_CUON '+p.scrollHeight+'>'+p.clientHeight);});
 if(document.documentElement.scrollWidth>vw+1)out.push('CUON_NGANG '+document.documentElement.scrollWidth);
 if(location.search.includes('geo')){const g=(s,i)=>{const e=document.querySelectorAll(s)[i||0];if(!e)return s+':-';const r=R(e);return s+':'+[r.l,r.t,r.r,r.b].map(Math.round).join(',');};out.push(g('.nj-l'),g('.nj-tb'),g('.nj-ring'),g('.nj-ring>img'));document.querySelectorAll('.nj-st').forEach((st,i)=>{const r=R(st),b=R(st.querySelector('.lab b')),h=R(st.querySelector('.nj-hf')),a=R(st.querySelector('.av'));out.push('seat'+i+' '+st.className.replace('nj-st ','')+' box '+[r.l,r.t,r.r,r.b].map(Math.round)+' hf '+[h.l,h.t,h.r,h.b].map(Math.round)+' av '+[a.l,a.t,a.r,a.b].map(Math.round)+' lab '+[b.l,b.t,b.r,b.b].map(Math.round));});document.querySelectorAll('.nj-pl').forEach((e,i)=>{const r=R(e);out.push('la'+i+' '+[r.l,r.t,r.r,r.b].map(Math.round));});const rg=document.querySelector('.nj-ring');if(rg)out.push('k='+getComputedStyle(rg).getPropertyValue('--k')+' ik='+getComputedStyle(rg).getPropertyValue('--ik'));}
 /* Đợt 7: vẽ lại 3 lần, chùa và ảnh bàn phải là CÙNG một phần tử (không bị dựng lại, không giật) */
 let giu='?'; try{ const pick=()=>[...document.querySelectorAll('.nj-hf,img.tbl,.nj-st')]; const b0=pick(); for(let z=0;z<3;z++) NJUI.render(window.__AS,0,api); const b1=pick(); giu=(b0.length===b1.length&&b0.every((e,i)=>e===b1[i]))?'1':'0'; if(giu==='0') out.push('GIAT dung_lai '+b0.length+'/'+b1.length); }catch(e){ giu='err '+e.message; }
 const rg=document.querySelector('.nj-ring'); const rr=rg?R(rg):null;
 let d=document.getElementById('dbg');if(!d){d=document.createElement('pre');d.id='dbg';d.style.cssText='position:fixed;left:0;top:0;z-index:99999;margin:0;max-width:100vw;white-space:pre-wrap;font:11px monospace;background:#000c;color:#0f0;pointer-events:none';document.body.appendChild(d);}
 if(window.__njFL)out.push(...window.__njFL.slice(0,40));d.textContent='CHECK '+vw+'x'+vh+' loi='+out.length+' giu='+giu+(rr?' ban='+Math.round(rr.w)+'x'+Math.round(rr.h)+' y'+Math.round(rr.t):'')+'\n'+out.join('\n'); if(location.search.includes('hide'))d.style.display='none'; if(location.search.includes('only'))[...document.body.children].forEach(c=>{if(c!==d&&c.tagName!=='SCRIPT')c.style.display='none';}); return out;};
setTimeout(window.njCheck,+(new URLSearchParams(location.search).get('dt')||1800));
})();
