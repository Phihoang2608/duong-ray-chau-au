/* Luật Đêm Hội Đèn Lồng: từng lá, từng trường hợp đặc biệt, và máy tự chơi nhiều trận không kẹt. */
const { test } = require('@playwright/test'), DL=require('../games/den-long/game.js'),A=require('assert');
test.beforeEach(({}, info) => test.skip(info.project.name !== 'may-tinh', 'chạy bằng Node, một lần là đủ'));
const mk=(n,o)=>{const S=DL.newGame(Array.from({length:n},(_,i)=>({name:'P'+i,bot:i>0,lvl:'med'})),1);S.turn=0;S.step='play';S.safe.fill(false);Object.assign(S,o);return S};
let S;const T=(n,f)=>test('Đèn Lồng: '+n,()=>f());
T('chia bài 2 người: 1 úp + 3 ngửa',()=>{S=mk(2,{});A(S.up.length==3&&S.aside!=null&&S.deck.length==21-4-2-1)});
T('chia bài 6 người',()=>{S=mk(6,{});A(S.up.length==0&&S.deck.length==21-1-6-1)});
T('mốc thắng 6/5/4/3/3',()=>A.deepEqual([2,3,4,5,6].map(DL.GOAL),[6,5,4,3,3]));
T('Cú trúng / trật / cấm gọi Cú',()=>{S=mk(3,{hand:[[1,4],[7],[2]]});A(!DL.apply(S,0,{t:'play',c:1,to:1,g:1},2));A(DL.apply(S,0,{t:'play',c:1,to:1,g:7},2));A(S.out[1]);S=mk(3,{hand:[[1,4],[7],[2]]});DL.apply(S,0,{t:'play',c:1,to:1,g:8},2);A(!S.out[1])});
T('Trâu: thấp hơn thua, hòa không sao',()=>{S=mk(3,{hand:[[3,4],[7],[2]]});DL.apply(S,0,{t:'play',c:3,to:1},2);A(S.out[0]&&!S.out[1]);S=mk(3,{hand:[[3,4],[4],[2]]});DL.apply(S,0,{t:'play',c:3,to:1},2);A(!S.out[0]&&!S.out[1])});
T('Rùa che, hết khi tới lượt mình',()=>{S=mk(2,{hand:[[4,1],[2]],deck:[1,1,1,1,1]});DL.apply(S,0,{t:'play',c:4},2);A.deepEqual(DL.targets(S,1,1),[]);A(DL.apply(S,1,{t:'play',c:2},2));A(!S.safe[0])});
T('mọi người được che: Khỉ buộc chọn mình',()=>{S=mk(3,{hand:[[5,4],[7],[2]],safe:[false,true,true],deck:[1,1,1]});A.deepEqual(DL.targets(S,0,5),[0]);A(DL.apply(S,0,{t:'play',c:5,to:0},2));A(S.pl[0].length==2&&S.hand[0].length==1)});
T('Khỉ bắt bỏ Thỏ Ngọc = thua, không rút',()=>{S=mk(3,{hand:[[5,4],[9],[2]]});DL.apply(S,0,{t:'play',c:5,to:1},2);A(S.out[1]&&!S.hand[1].length)});
T('Khỉ khi hết chồng: rút lá để riêng',()=>{S=mk(3,{hand:[[5,4],[2],[2]],deck:[],aside:8});DL.apply(S,0,{t:'play',c:5,to:1},2);A(S.rs&&S.rs.win[0]===1&&S.rs.hand[1]===8)});
T('Cáo rút 2 trả 2 đúng đáy',()=>{S=mk(3,{hand:[[6,4],[2],[2]],deck:[1,1,9,8]});DL.apply(S,0,{t:'play',c:6},2);A(S.step=='keep'&&S.hand[0].length==3);A(!DL.apply(S,0,{t:'keep',c:9,b:[4]},2));A(DL.apply(S,0,{t:'keep',c:9,b:[8,4]},2));A(S.deck[0]===4&&S.deck[1]===8&&S.hand[0][0]===9)});
T('Cáo còn 1 lá / còn 0 lá',()=>{S=mk(3,{hand:[[6,4],[2],[2]],deck:[7]});DL.apply(S,0,{t:'play',c:6},2);A(S.hand[0].length==2);A(DL.apply(S,0,{t:'keep',c:7,b:[4]},2));A(S.turn==1);S=mk(3,{hand:[[6,4],[2],[2]],deck:[]});DL.apply(S,0,{t:'play',c:6},2);A(S.rs)});
T('Cáo rút ra Công + Khỉ không bị ép',()=>{S=mk(3,{hand:[[6,5],[2],[2]],deck:[1,1,1,8]});DL.apply(S,0,{t:'play',c:6},2);A(DL.apply(S,0,{t:'keep',c:8,b:[5,1]},2))});
T('Cò đổi lá',()=>{S=mk(3,{hand:[[7,4],[2],[0]]});DL.apply(S,0,{t:'play',c:7,to:1},2);A(S.hand[0][0]===2&&S.hand[1][0]===4)});
T('Công bắt buộc với 5 hoặc 7, không với 6/9',()=>{for(const [x,m] of [[5,1],[7,1],[6,0],[9,0]]){S=mk(3,{hand:[[8,x],[2],[0]]});A.equal(DL.canPlay(S,0,x),!m)}});
T('đánh Thỏ Ngọc thì thua',()=>{S=mk(3,{hand:[[9,4],[2],[0]]});DL.apply(S,0,{t:'play',c:9},2);A(S.out[0])});
T('hòa: cùng được đèn',()=>{S=mk(3,{hand:[[0,4],[4],[2]],deck:[]});DL.apply(S,0,{t:'play',c:0},2);A.deepEqual(S.rs.win,[0,1]);A.deepEqual(S.tok,[2,1,0])});
T('Đom Đóm: 2 người cùng ra thì không ai; người đã tắt không tính; cầm trên tay không tính',()=>{S=mk(3,{hand:[[0,4],[2],[0]],deck:[],pl:[[],[{c:0,h:'d'}],[]]});DL.apply(S,0,{t:'play',c:0},2);A(S.rs.bonus==-1);S=mk(3,{hand:[[0,4],[],[0]],deck:[],out:[false,true,false],pl:[[],[{c:0,h:'p'}],[]]});DL.apply(S,0,{t:'play',c:0},2);A(S.rs.bonus==0&&S.tok[0]==2)});
T('hai người cùng chạm mốc thì cùng thắng',()=>{S=mk(3,{hand:[[8,4],[4],[2]],deck:[],tok:[4,4,0]});DL.apply(S,0,{t:'play',c:8},2);A.deepEqual(S.winners,[0,1]);A(S.phase=='over')});
test('Đèn Lồng: 600 trận máy tự chơi, luôn đủ 21 lá, không kẹt',()=>{for(let k=0;k<600;k++){const n=2+k%5;const lv=['hard','easy','med'];S=DL.newGame(Array.from({length:n},(_,i)=>({name:'P'+i,bot:true,lvl:lv[(i+k)%3]})),1);let s=0;while(S.phase=='play'){const i=DL.whoActs(S)[0];A(DL.apply(S,i,DL.botAction(S,i),1));const tot=S.deck.length+S.up.length+(S.aside!=null)+S.hand.flat().length+S.pl.flat().length;A.equal(tot,21);A(s++<3000)}}});

/* ---- Bản gốc 2012: 16 lá ---- */
const goc=(n,o)=>{const S=DL.newGame(Array.from({length:n},(_,i)=>({name:'P'+i,bot:i>0,lvl:'med'})),1,'goc');S.turn=0;S.step='play';S.safe.fill(false);Object.assign(S,o);return S};
T('bản gốc: 16 lá, mốc 7/5/4, quá 4 người thì về bản mới',()=>{A.deepEqual([2,3,4].map(n=>goc(n,{}).goal),[7,5,4]);S=goc(2,{});A(S.up.length==3&&S.deck.length==16-1-3-2-1);S=goc(5,{});A(!S.goc&&S.deck.length==21-1-5-1)});
T('bản gốc: số trên lá là 6, 7, 8; không gọi được Đom Đóm, Cáo Đỏ',()=>{S=goc(3,{hand:[[1,4],[9],[2]]});A.deepEqual([5,7,8,9].map(c=>DL.val(S,c)),[5,6,7,8]);for(const g of [0,6,1]) A(!DL.apply(S,0,{t:'play',c:1,to:1,g},2));A(DL.apply(S,0,{t:'play',c:1,to:1,g:9},2)&&S.out[1])});
T('bản gốc: hòa thì so tổng lá đã ra, vẫn bằng thì cùng thắng',()=>{const p=(...a)=>a.map(c=>({c,h:'p'}));S=goc(3,{hand:[[4,4],[4],[2]],deck:[],pl:[p(1),p(9),p()]});DL.apply(S,0,{t:'play',c:4},2);A.deepEqual(S.rs.tie,[0,1]);A.deepEqual(S.rs.sum.slice(0,2),[5,8]);A.deepEqual(S.rs.win,[1]);S=goc(3,{hand:[[4,4],[4],[2]],deck:[],pl:[p(1),p(5),p()]});DL.apply(S,0,{t:'play',c:4},2);A.deepEqual(S.rs.win,[0,1]);A.equal(S.rs.bonus,-1)});
test('Đèn Lồng bản gốc: 600 trận máy tự chơi, luôn đủ 16 lá, không kẹt',()=>{for(let k=0;k<600;k++){const n=2+k%3,lv=['hard','easy','med'];S=DL.newGame(Array.from({length:n},(_,i)=>({name:'P'+i,bot:true,lvl:lv[(i+k)%3]})),1,'goc');let s=0;while(S.phase=='play'){const i=DL.whoActs(S)[0];A(DL.apply(S,i,DL.botAction(S,i),1));const c=[...S.deck,...S.up,...(S.aside!=null?[S.aside]:[]),...S.hand.flat(),...S.pl.flat().map(x=>x.c)];A(c.length===16&&!c.includes(0)&&!c.includes(6));A(s++<3000)}}});
