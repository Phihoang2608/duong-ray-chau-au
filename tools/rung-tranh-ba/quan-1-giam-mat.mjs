// B1: đọc mô hình gốc, hàn mép, giảm mặt -> đưa sang bước nướng màu
import {NodeIO} from '@gltf-transform/core'; import {ALL_EXTENSIONS} from '@gltf-transform/extensions'; import {MeshoptSimplifier as MS} from 'meshoptimizer'; import sharp from 'sharp'; import fs from 'fs';
await MS.ready; const [,,SRC,TMP,HI='7000',LO='2200',only='cat,bird,fox,tok,vag']=process.argv; const io=new NodeIO().registerExtensions(ALL_EXTENSIONS); const lin=v=>{ v/=255; return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4); };
await Promise.all(only.split(',').map(async k=>{ const D=TMP+k+'/'; fs.mkdirSync(D,{recursive:true});
  const doc=await io.readBinary(new Uint8Array(Buffer.from(fs.readFileSync(SRC+k+'.txt','utf8').trim(),'base64'))), root=doc.getRoot(), pr=root.listMeshes()[0].listPrimitives()[0];
  const pos=new Float32Array(pr.getAttribute('POSITION').getArray()), n=pos.length/3, idx=new Uint32Array(pr.getIndices().getArray()), uv=new Float32Array(pr.getAttribute('TEXCOORD_0').getArray()), nor=new Float32Array(n*3); for(let i=0;i<n;i++) nor.set(pr.getAttribute('NORMAL').getElement(i,[]),i*3);
  const tx=pr.getMaterial().getBaseColorTexture(), im=sharp(Buffer.from(tx.getImage())).removeAlpha(), md=await im.metadata(); fs.writeFileSync(D+'tex.raw',await im.raw().toBuffer());
  const sm=await sharp(Buffer.from(tx.getImage())).removeAlpha().resize(512,512,{fit:'fill'}).blur(1.4).raw().toBuffer();
  const key=new Map(), rm=new Uint32Array(n), rep=[], acc=[]; for(let i=0;i<n;i++){ const q=[0,1,2].map(c=>pos[i*3+c].toFixed(4)).join(); let r=key.get(q); if(r===undefined){ r=rep.length; key.set(q,r); rep.push(i); acc.push([0,0,0,0,0,0,0]); } rm[i]=r; const X=Math.min(511,Math.floor((uv[i*2]%1+1)%1*512)), Y=Math.min(511,Math.floor((uv[i*2+1]%1+1)%1*512)), o=(Y*512+X)*3, a=acc[r]; for(let c=0;c<3;c++){ a[c]+=lin(sm[o+c]); a[4+c]+=nor[i*3+c]; } a[3]++; }
  const m=rep.length, P=new Float32Array(m*3), at=new Float32Array(m*3), N=new Float32Array(m*3), C=new Float32Array(m*3); rep.forEach((v,r)=>{ const a=acc[r], l=Math.hypot(a[4],a[5],a[6])||1; for(let c=0;c<3;c++){ P[r*3+c]=pos[v*3+c]; C[r*3+c]=a[c]/a[3]; at[r*3+c]=Math.sqrt(C[r*3+c]); N[r*3+c]=a[4+c]/l; } });
  const I=[]; for(let t=0;t<idx.length;t+=3){ const a=rm[idx[t]],b=rm[idx[t+1]],c=rm[idx[t+2]]; if(a!==b&&b!==c&&a!==c) I.push(a,b,c); }
  const cut=(t,w,o)=>MS.simplifyWithAttributes(new Uint32Array(I),P,3,at,3,[w,w,w],null,t*3,1,o); const [h,he]=cut(+HI,.25,['Permissive']), [l,le]=cut(+LO,.3,['Permissive']);
  const w=(f,a)=>fs.writeFileSync(D+f,Buffer.from(a.buffer,a.byteOffset,a.byteLength)); w('opos',pos); w('ouv',uv); w('onor',nor); w('oidx',idx); w('P',P); w('N',N); w('C',C); w('rep',new Uint32Array(rep)); w('hi',new Uint32Array(h)); w('lo',new Uint32Array(l));
  fs.writeFileSync(D+'m.json',JSON.stringify({w:md.width,h:md.height})); console.log(k,idx.length/3,'->',h.length/3,he.toFixed(4),l.length/3,le.toFixed(4),md.width);
}));
