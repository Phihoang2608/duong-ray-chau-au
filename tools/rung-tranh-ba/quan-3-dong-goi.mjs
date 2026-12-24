// B3: ghép lại thành .glb (bản gần + bản xa), giữ xương và chuyển động gốc
import {NodeIO} from '@gltf-transform/core'; import {ALL_EXTENSIONS,EXTTextureWebP} from '@gltf-transform/extensions'; import {quantize,resample,prune,dedup} from '@gltf-transform/functions'; import sharp from 'sharp'; import fs from 'fs';
const [,,SRC,TMP,OUT,only='cat,bird,fox,tok,vag']=process.argv; const io=new NodeIO().registerExtensions(ALL_EXTENSIONS); const SAT={cat:1.16,bird:1.08,fox:1.06};
await Promise.all(only.split(',').map(async k=>{ const D=TMP+k+'/', rd=(f,T)=>{ const b=fs.readFileSync(D+f); return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)); };
  const doc=await io.readBinary(new Uint8Array(Buffer.from(fs.readFileSync(SRC+k+'.txt','utf8').trim(),'base64'))), root=doc.getRoot(), mesh=root.listMeshes()[0], pr=mesh.listPrimitives()[0], buf=root.listBuffers()[0];
  const P=rd('P',Float32Array),N=rd('N',Float32Array),C=rd('C',Float32Array),rep=rd('rep',Uint32Array),lo=rd('lo',Uint32Array),hv=rd('hv',Uint32Array),hi=rd('hi2',Uint32Array),huv=rd('huv',Float32Array);
  const J=pr.getAttribute('JOINTS_0'),W=pr.getAttribute('WEIGHTS_0'), mk=(t,a,n)=>doc.createAccessor().setType(t).setArray(a).setNormalized(!!n).setBuffer(buf);
  const build=(vs,ix,mat,ex)=>{ const n=vs.length,p=new Float32Array(n*3),q=new Float32Array(n*3),j=new Uint8Array(n*4),w=new Float32Array(n*4); vs.forEach((v,i)=>{ for(let c=0;c<3;c++){ p[i*3+c]=P[v*3+c]; q[i*3+c]=N[v*3+c]; } j.set(J.getElement(rep[v],[]),i*4); w.set(W.getElement(rep[v],[]),i*4); });
    const r=doc.createPrimitive().setMaterial(mat).setIndices(mk('SCALAR',new Uint16Array(ix))).setAttribute('POSITION',mk('VEC3',p)).setAttribute('NORMAL',mk('VEC3',q)).setAttribute('JOINTS_0',mk('VEC4',j)).setAttribute('WEIGHTS_0',mk('VEC4',w)); ex(r); return r; };
  const h=build([...hv],hi,pr.getMaterial(),r=>r.setAttribute('TEXCOORD_0',mk('VEC2',huv)));
  const map=new Map(),ls=[]; const li=[...lo].map(v=>{ if(!map.has(v)){ map.set(v,ls.length); ls.push(v);} return map.get(v); });
  const l=build(ls,li,doc.createMaterial('xa').setRoughnessFactor(.75).setMetallicFactor(0),r=>r.setAttribute('COLOR_0',mk('VEC4',new Uint8Array(ls.flatMap(v=>{ let c=[C[v*3],C[v*3+1],C[v*3+2]]; const g=c[0]*.3+c[1]*.59+c[2]*.11,s=(SAT[k]||1)+.06; c=c.map(x=>Math.max(0,Math.min(1,g+(x-g)*s))); return [...c.map(x=>Math.round(x*255)),255]; })),true)));
  mesh.removePrimitive(pr); mesh.addPrimitive(h); const node=root.listNodes().find(x=>x.getMesh()===mesh), par=root.listNodes().find(x=>x.listChildren().includes(node));
  const ln=doc.createNode('CatLo').setMesh(doc.createMesh('CatLo').addPrimitive(l)).setSkin(node.getSkin()).setTranslation(node.getTranslation()).setRotation(node.getRotation()).setScale(node.getScale()); par.addChild(ln);
  const mat=h.getMaterial(), t=mat.getBaseColorTexture(); mat.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setEmissiveTexture(null); const b=await sharp(D+'bake.png').modulate({saturation:SAT[k]||1}).webp({quality:88}).toBuffer(); t.setImage(new Uint8Array(b)).setMimeType('image/webp');
  doc.createExtension(EXTTextureWebP).setRequired(true); await doc.transform(resample({tolerance:1e-4}),prune(),dedup(),quantize({quantizePosition:14,quantizeNormal:8,quantizeTexcoord:12,quantizeWeight:8}));
  const bin=await io.writeBinary(doc); fs.writeFileSync(OUT+k+'.glb',bin); console.log(k,'anh',b.length,'tong',bin.length,[mat.getRoughnessFactor(),mat.getMetallicFactor()].join());
}));
