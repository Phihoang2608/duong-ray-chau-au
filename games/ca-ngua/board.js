/* ===================== SƠ ĐỒ BÀN CỜ CÁ NGỰA =====================
   Chỉ chứa TỌA ĐỘ HIỂN THỊ, không chứa luật. Luật ở game.js chỉ dùng chỉ số ô 0..55 và nấc 1..6.
   Lưới 15×15, mỗi phần tử là [cột, hàng]. Bàn Việt Nam: xanh dương trên trái, vàng dưới trái, xanh lá dưới phải, đỏ trên phải.
   Ngựa chạy NGƯỢC chiều kim đồng hồ. Ô xuất quân của góc q là ô q*14, cửa chuồng là ô ngay trước nó. */
const CN_BOARD=(()=>{
  const N=15, path=[], seg=(x,y,dx,dy,n)=>{ for(let k=0;k<n;k++) path.push([x+dx*k,y+dy*k]); };
  seg(6,0,0,1,7);  seg(5,6,-1,0,6); seg(0,7,0,1,1);      // xanh dương: 13 ô, rồi cửa chuồng vàng
  seg(0,8,1,0,7);  seg(6,9,0,1,6);  seg(7,14,1,0,1);     // vàng, rồi cửa chuồng xanh lá
  seg(8,14,0,-1,7);seg(9,8,1,0,6);  seg(14,7,0,-1,1);    // xanh lá, rồi cửa chuồng đỏ
  seg(14,6,-1,0,7);seg(8,5,0,-1,6); seg(7,0,-1,0,1);     // đỏ, rồi cửa chuồng xanh dương
  const home=[k=>[7,k],k=>[k,7],k=>[7,14-k],k=>[14-k,7]];                          // nấc k = 1..6, nấc 1 ngoài cùng, nấc 6 sát tâm
  const area=[[0,0],[0,9],[9,9],[9,0]];                                            // góc trên trái của khu xuất phát, mỗi khu 6×6 ô
  const mid=[[3,3.36],[3,11.64],[12,11.64],[12,3.36]];                             // tâm vòng tròn trong khu xuất phát (đơn vị ô, tính từ mép bàn)
  const spot=[[-.95,-.92],[.95,-.92],[-.95,.92],[.95,.92]];
  return { N, path, home, area, mid,
    stable(q,h){ return [mid[q][0]+spot[h][0]-.5, mid[q][1]+spot[h][1]-.5]; },
    dir(a){ const p=path[a], n=path[(a+1)%path.length]; return Math.atan2(n[1]-p[1],n[0]-p[0])*180/Math.PI; } };
})();
if (typeof module!=='undefined') module.exports=CN_BOARD;
