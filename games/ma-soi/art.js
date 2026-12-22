/* ===================== MA SÓI — hình vai trò, bàn chơi, cảnh làng ===================== */
const WWART=(()=>{
  /* Màu theo phe: Dân Làng xanh dương, Ma Sói đỏ thẫm, Kẻ Chán Đời (phe riêng) nâu xám */
  const TEAM={village:['#3f74c8','#13285e'],wolf:['#c43a3a','#4a0c10'],tanner:['#8a7a62','#3a3024'],lovers:['#d4588a','#5a1030'],gm:['#c9a23a','#4a3510']};
  const C={}; Object.keys(WW.RN).forEach(r=>C[r]=TEAM[WW.teamOf(r)]);
  const TN={village:'Phe Dân Làng',wolf:'Phe Ma Sói',tanner:'Phe riêng',lovers:'Phe Cặp Đôi',gm:'Người dẫn ván'};
  const icon=(r,cls='')=>`<img class="wwi ${cls}" src="assets/roles/${r==='gm'?'unk':r}.webp?v=5" alt="${WW.RN[r]||''}" draggable="false" decoding="async">`;
  const DESC={
    wolf:'Mỗi đêm, cả bầy cùng chọn một người để cắn. Ban ngày giả làm dân thường, đừng để bị lộ. Thắng khi số Sói bằng hoặc hơn số người còn lại.',
    wolfcub:'Bạn là Sói, cùng bầy cắn người mỗi đêm. Nếu bạn chết, đêm sau bầy Sói được cắn hai người.',
    wolfwitch:'Bạn thuộc phe Sói nhưng không đi cắn. Mỗi đêm soi một người để tìm ra Tiên Tri. Bầy Sói không biết bạn là ai.',
    minion:'Bạn thuộc phe Sói, biết bầy Sói là ai nhưng Sói không biết bạn. Hãy che chắn cho Sói. Tiên Tri soi bạn thấy là dân thường.',
    seer:'Mỗi đêm soi một người để biết họ có phải Ma Sói không. Hãy dẫn dắt dân làng nhưng cẩn thận kẻo bị Sói cắn trước.',
    apprentice:'Khi Tiên Tri chết, bạn lên thay: từ đêm sau, mỗi đêm bạn soi một người.',
    guard:'Mỗi đêm bảo vệ một người (kể cả mình), người đó không bị Sói cắn. Không được bảo vệ cùng một người hai đêm liên tiếp.',
    witch:'Có 1 bình cứu và 1 bình độc cho cả ván. Mỗi đêm được dùng tối đa một bình: cứu người bị Sói cắn hoặc đầu độc một người.',
    hunter:'Khi chết (bị cắn, bị treo cổ hay bị độc) bạn được bắn một người khác đi cùng.',
    cupid:'Đêm đầu tiên, bạn ghép đôi hai người. Nếu một người chết, người kia đau lòng chết theo. Nếu hai người khác phe thì họ thành phe Cặp Đôi, thắng khi chỉ còn hai người sống.',
    prince:'Lần đầu bị dân làng bỏ phiếu treo cổ, bạn lật bài và được tha.',
    idiot:'Bị treo cổ thì bạn lật bài và được tha, nhưng từ đó mất quyền bỏ phiếu.',
    mayor:'Lá phiếu của bạn được tính là hai phiếu.',
    lycan:'Bạn là dân làng, nhưng Tiên Tri soi bạn sẽ thấy là Sói.',
    cursed:'Bạn là dân làng. Nếu bị Sói cắn, bạn không chết mà hóa thành Ma Sói.',
    priest:'Có một bình nước thánh cho cả ván. Tạt vào ai là Ma Sói thì người đó chết.',
    oldwoman:'Mỗi đêm đuổi một người ra khỏi làng: hôm sau người đó không được nói, không được bỏ phiếu và cũng không bị ai bỏ phiếu.',
    siblings:'Hai anh em biết mặt nhau ngay từ đầu và cùng phe dân làng.',
    tough:'Bị Sói cắn bạn vẫn sống thêm một ngày, rồi gục khi đêm sau xuống.',
    tanner:'Bạn chán đời. Bạn thắng một mình nếu bị cả làng treo cổ.',
    gm:'Không nhận vai, không bỏ phiếu. Bạn thấy vai của mọi người, đọc lời dẫn cho cả làng nghe và bấm Tiếp để chuyển từng bước.',
    vill:'Không có năng lực đặc biệt. Dùng lý lẽ và lá phiếu để tìm ra Ma Sói.'
  };
  const card=(r,cls='')=>cls.includes('big')?`<div class="wwcd"><img src="assets/cards/${r}.webp?v=7" alt="${WW.RN[r]}" draggable="false" decoding="async"></div>`:`<div class="wwrc ${cls}" style="--c1:${C[r][0]};--c2:${C[r][1]}">${icon(r)}<b>${WW.RN[r]}</b><small>${TN[WW.teamOf(r)]}</small></div>`;
  const B='assets/board/', V='?v=1';
  const SKY={night:{k:'ms-n',h:'<img class="njbg" src="assets/bg-night-wide.webp'+V+'" alt="" loading="eager"><img class="njbg" src="assets/bg-night-tall.webp'+V+'" alt="" loading="eager" style="display:none" data-port>'},day:{k:'ms-d',h:'<img class="njbg" src="assets/bg-day-wide.webp'+V+'" alt="" loading="eager"><img class="njbg" src="assets/bg-day-tall.webp'+V+'" alt="" loading="eager" style="display:none" data-port>'}};
  const TBL='<div class="tbl ms-bd"></div><img class="ms-em" src="'+B+'emblem.webp'+V+'" alt="" draggable="false">';
  const TBLP=TBL;
  const UNK=B+'unknown.webp'+V;
  return {C,TEAM,TN,icon,card,DESC,SKY,TBL,TBLP,UNK};
})();
