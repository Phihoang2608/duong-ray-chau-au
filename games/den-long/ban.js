/* ĐÊM HỘI ĐÈN LỒNG — chọn bản luật trước ván: Bản mới 2019 (21 lá, 2–6 người) hoặc Bản gốc 2012 (16 lá, 2–4 người).
   Chủ phòng chọn, máy nhớ lại cho lần sau; người trong phòng thấy bản đang chọn (Table: share/view). */
const DLBAN=(()=>{
  const KEY='dl-ban'; let cfg=null, tam='moi';
  const get=()=>{ try{ const v=localStorage.getItem(KEY); return v==='goc'||v==='moi'?v:tam; }catch(e){ return tam; } };
  const cap=b=>{ if(cfg) cfg.maxPlayers=b==='goc'?4:6; };
  const set=b=>{ tam=b; try{ localStorage.setItem(KEY,b); }catch(e){} };
  const online=()=>{ try{ return Table.API.mode()!=='local'; }catch(e){ return false; } };
  const L=[['moi','Bản mới 2019','21 lá · 2–6 người'],['goc','Bản gốc 2012','16 lá · 2–4 người']];
  const TX={moi:'Có thêm Đom Đóm (0) và Cáo Đỏ (6).',goc:'Không có Đom Đóm và Cáo Đỏ, lá lớn nhất là số 8.'};
  function html(n){ const b=get(); cap(online()?b:'moi'); return `<div class="dl-ban" data-n="${n}"><h3>Bản luật</h3><div class="bs" role="radiogroup" aria-label="Bản luật">${L.map(([k,t,s])=>`<button type="button" role="radio" aria-checked="${k===b}" class="${k===b?'on':''}" data-ban="${k}">${t}<small>${s}</small></button>`).join('')}</div><p>${TX[b]}</p></div>`; }
  function bind(box,n,redraw){ const nut=[...box.querySelectorAll('[data-bn]')], ba=nut.find(x=>x.dataset.bn==='3');
    /* phòng chơi với máy: bản gốc chỉ cho tối đa 3 máy, đang nhiều hơn thì tự bớt */
    if(ba&&get()==='goc'){ if(n>4) return ba.click(); nut.forEach(x=>{ if(+x.dataset.bn>3) x.style.display='none'; }); }
    box.querySelectorAll('[data-ban]').forEach(x=>x.onclick=()=>{ const b=x.dataset.ban; if(b===get()) return; try{ SFX.click&&SFX.click(); }catch(e){}
      if(b==='goc'&&n>4&&!ba){ try{ Table.API.toast('Bản gốc chỉ chơi 2–4 người. Bớt người hoặc bớt máy rồi chọn lại nhé'); }catch(e){} return; }
      set(b); redraw(); }); }
  const share=()=>({ban:get()}), view=v=>{ const b=v&&v.ban==='goc'?'goc':'moi', x=L.find(l=>l[0]===b); cap(b); return `<div class="dl-ban"><h3>Bản luật</h3><p class="one">${x[1]} · ${x[2]}</p><p>${TX[b]}</p></div>`; };
  const noi=c=>{ cfg=c; c.setup={html,bind,share,view}; c.newGame=(s,t)=>DL.newGame(s,t,get()); return c; };
  return {noi,get,set};
})();
