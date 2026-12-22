const HC=['#EF8A32','#3478D4','#ED74AC','#32965D','#DA4545','#23AF9B','#EDB829','#8054CC'];
const only=process.argv[2]?process.argv[2].split(',').map(Number):[0,1,2,3,4,5,6,7];
const jobs=[];for(const c of only)for(let l=0;l<6;l++)jobs.push({fn:'renderHome',W:640,H:960,ax:320,ay:784,pr:1,k:360,level:l,col:HC[c],tk:c,out:`out/homes/c${c}_l${l}.png`});
console.log(JSON.stringify(jobs));
