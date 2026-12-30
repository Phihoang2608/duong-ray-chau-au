/* ===================== MÁY NGHĨ TRƯỚC (mức Khó) =====================
   Với mỗi nước có thể đi, đánh thử ngầm nhiều ván ngắn rồi chọn nước có kết quả trung bình cao nhất.
   - KHÔNG NHÌN TRỘM BÀI: giau(C,seat) xáo lại mọi lá mà ghế này không thấy trước mỗi lần thử.
   - Có trần số lần thử và trần thời gian (ms) nên máy yếu không bị khựng; hết giờ thì dùng kết quả đang có.
   - Lỗi bất kỳ hoặc thiếu file: trả về null, game tự dùng cách đánh cũ.
   o = { L luật, S ván, seat, t, cands nước đi, giau, xong(C,buoc), diem(C), lan, ms, toiDa } */
(function(g){
  const dong=()=>typeof performance!=='undefined'&&performance.now?performance.now():Date.now();
  function chon(o){
    try{
      const {L,S,seat,cands}=o; if(!cands.length) return null; if(cands.length===1) return cands[0];
      const goc=JSON.stringify(Object.assign({},S,{log:[],feed:[],evs:[]})), T0=dong(), tran=g.Nghi.ms||o.ms||70, lan=o.lan||40, toiDa=o.toiDa||160;
      let con=cands.map(a=>({a,v:0,n:0,hong:false}));
      const thu=x=>{
        const C=JSON.parse(goc); let t=o.t; C.seats.forEach(s=>{ s.bot=true; s.lvl='med'; }); o.giau(C,seat);
        if(!L.apply(C,seat,JSON.parse(JSON.stringify(x.a)),t)){ x.hong=true; return; }
        for(let b=0;b<toiDa&&!o.xong(C,b);b++){ t+=1200; if(L.tick) L.tick(C,t); if(o.xong(C,b)) break; let di=false;
          for(const s of L.whoActs(C)||[]){ const a=L.botAction(C,s,t); if(a&&L.apply(C,s,a,t)){ di=true; break; } } if(!di) break; }
        x.v+=o.diem(C); x.n++; };
      for(let k=0;k<lan;k++){
        for(const x of con){ if(!x.hong) thu(x); if(dong()-T0>tran&&k>=2) break; }
        if(dong()-T0>tran&&k>=2) break;
        /* nửa chừng bỏ bớt nước tệ để dồn sức cho nước đáng cân nhắc */
        if((k===9||k===19)&&con.length>3){ con=con.filter(x=>x.n).sort((p,q)=>q.v/q.n-p.v/p.n).slice(0,Math.max(3,con.length>>1)); }
      }
      con=con.filter(x=>x.n&&!x.hong).sort((p,q)=>q.v/q.n-p.v/p.n); return con.length?con[0].a:null;
    }catch(e){ return null; }
  }
  const xao=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  /* xáo chung chồng úp với bài trên tay người khác, chia lại đúng số lá */
  const xaoTay=(tay,seat,chong)=>{ const all=xao([].concat(chong,...tay.filter((_,i)=>i!==seat))); let k=0;
    tay.forEach((h,i)=>{ if(i!==seat) for(let j=0;j<h.length;j++) h[j]=all[k++]; }); for(let j=0;j<chong.length;j++) chong[j]=all[k++]; };
  g.Nghi={chon,xao,xaoTay};
})(typeof window!=='undefined'?window:globalThis);
