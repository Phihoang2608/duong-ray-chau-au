const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await b.newPage({viewport:{width:800,height:600}}); p.on('pageerror',e=>console.log('ERR',e.message)); p.on('console',m=>{ if(m.type()==='error') console.log('CE',m.text().slice(0,300)); });
  await p.route('**/fonts.g*/**',r=>r.abort());
  await p.goto('http://localhost:8801/render.html'+'?'+(process.env.ELEV?'elev='+process.env.ELEV+'&':'')+(process.env.YAW?'yaw='+process.env.YAW:'')); await p.waitForFunction('window.ready',{timeout:30000});
  const jobs=JSON.parse(process.argv[2]);
  for(const j of jobs){ const t=Date.now(); const d=await p.evaluate(j=>window[j.fn](j),j); fs.writeFileSync(j.out,Buffer.from(d.split(',')[1],'base64')); console.log(j.out,Date.now()-t,'ms'); }
  await b.close(); })();
