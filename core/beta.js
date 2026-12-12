/* Game đang thử nghiệm (BETA): chỉ người có link mã riêng hoặc tài khoản trong danh sách mới vào chơi được.
   Mở khóa trên một máy: mở bất kỳ trang nào của web kèm ?beta=MÃ (máy đó sẽ nhớ luôn).
   Thêm tài khoản được phép: thêm email vào danh sách emails. */
(function(){
  const B=window.PBG_BETA={
    games:['thung-lung','rung-tranh-ba','tlmb','sam-loc','bai-tan','mau-binh','lieng','xi-to','cat-te','o-an-quan','ca-ngua','co-ganh','lo-to','xoc-dia'],
    code:'phi1van',
    emails:['phituan2619@gmail.com'],
    is(id){ return B.games.includes(id); },
    ok(){ try{ if(localStorage.getItem('pbg-beta')===B.code) return true; }catch(e){}
      const u=window.PBG&&PBG.user; if(u&&u.email&&B.emails.includes(String(u.email).toLowerCase())){ try{ localStorage.setItem('pbg-beta',B.code); }catch(e){} return true; }
      return false; },
    /* chạy khi user đăng nhập xong (Firebase tải chậm) */
    watch(fn){ let n=0; const t=setInterval(()=>{ n++; if(B.ok()){ clearInterval(t); fn(); } else if(n>40) clearInterval(t); },700); },
    gate(id){ if(!B.is(id)||B.ok()) return;
      const css=document.createElement('style'); css.textContent='html.pbg-locked body>*:not(#pbg-beta){display:none!important}#pbg-beta{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;background:radial-gradient(circle at 50% 30%,#3a0c12,#12050a);font-family:"Times New Roman",serif;color:#f6ead0;text-align:center}#pbg-beta .b{max-width:440px;background:rgba(0,0,0,.35);border:2px solid #e2ad2e;border-radius:20px;padding:26px 22px}#pbg-beta i{display:inline-block;background:#e2ad2e;color:#3a0c12;font-style:normal;font-weight:bold;letter-spacing:.15em;padding:4px 14px;border-radius:999px;font-size:14px}#pbg-beta h1{font-size:26px;margin:14px 0 8px;color:#ffe08a}#pbg-beta p{font-size:16.5px;line-height:1.5;margin:0 0 18px}#pbg-beta a{display:inline-block;background:linear-gradient(#ffd56a,#e2ad2e);color:#3a0c12;font-weight:bold;text-decoration:none;padding:11px 22px;border-radius:12px;font-size:16px}';
      document.head.appendChild(css); document.documentElement.classList.add('pbg-locked');
      const show=()=>{ if(document.getElementById('pbg-beta')||!document.documentElement.classList.contains('pbg-locked')) return; const d=document.createElement('div'); d.id='pbg-beta';
        d.innerHTML='<div class="b"><i>BETA</i><h1>Game đang thử nghiệm</h1><p>Trò này đang được hoàn thiện và chỉ mở cho nhóm thử nghiệm. Mời bạn quay lại sau, hoặc chơi các game khác trên 1 Ván Board Game.</p><a href="'+(location.pathname.includes('/games/')?'../../':'./')+'">Về trang chủ</a></div>';
        document.body.appendChild(d); };
      if(document.body) show(); else document.addEventListener('DOMContentLoaded',show);
      B.watch(()=>{ document.documentElement.classList.remove('pbg-locked'); const d=document.getElementById('pbg-beta'); if(d) d.remove(); });
    }
  };
  try{ const q=new URLSearchParams(location.search).get('beta'); if(q===B.code) localStorage.setItem('pbg-beta',B.code); else if(q==='off') localStorage.removeItem('pbg-beta'); }catch(e){}
})();
