import { NodeIO } from '@gltf-transform/core';
import { prune, dedup, quantize, resample, weld } from '@gltf-transform/functions';
import fs from 'fs';
const io=new NodeIO(); const dst='/home/claude/duong-ray-chau-au/games/co-ty-phu/assets/chars/';
for(const n of ['meo','cho','tho','gau','cao','gautruc','hamster','canhcut']){
  const doc=await io.read('/tmp/cat/'+n+'.glb');
  for(const m of doc.getRoot().listMeshes()) for(const p of m.listPrimitives()) p.setAttribute('TEXCOORD_0',null);
  await doc.transform(dedup(),weld(),resample({tolerance:1e-3}),quantize(),prune({keepAttributes:false}));
  await io.write(dst+n+'.glb',doc); console.log(n,(fs.statSync(dst+n+'.glb').size/1024|0)+'KB', doc.getRoot().listAnimations().length,'anims');
}
