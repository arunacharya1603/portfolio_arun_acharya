// Build the live Three.js meshes without a browser and check every transition.
const assert=require('node:assert/strict');
const esbuild=require('esbuild');
const result=esbuild.buildSync({stdin:{resolveDir:__dirname,contents:`
import * as T from 'three';
import {serviceObjects} from './objects.js';
const parent=new T.Group();
const geo=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const plain=color=>new T.MeshBasicMaterial({color});
const draw=serviceObjects(parent,geo,plain);
assert.equal(parent.children.length,0);
const seen=new Set(),mem={bytes:0};
for(let i=0;i<9;i++){
 const start=performance.now();draw(i,i,.462);
 const cost=performance.now()-start;parent.updateMatrixWorld(true);
 let count=0,N=0;
 parent.traverseVisible(o=>{
  if(!o.isMesh)return;
  count++;
  const g=o.geometry;
  if(!seen.has(g)){
    seen.add(g);for(const a of Object.values(g.attributes)){mem.bytes+=a.array.byteLength;assert.ok(a.array.every(Number.isFinite))}
    if(g.index)mem.bytes+=g.index.array.byteLength;
  }
  N+=(g.index?.count||g.attributes.position.count)/3;
 });
 assert.equal(parent.children.filter(c=>c.visible).length,1);
 assert.ok(count>0);
 console.log(i+1,count,'meshes',N,'triangles',cost.toFixed(1),'ms to construct');
}
for(const aspect of [.46,1.03,2.06]){
 for(let j=0;j<=160;j++){
  const v=j/20;
  draw(v,j/10,aspect);
  parent.updateMatrixWorld(true);
  const n=parent.children.filter(x=>x.visible).length;
  assert.ok(n>0&&n<=2);
  parent.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
 }
}
console.log((mem.bytes/1048576).toFixed(2),'MiB of geometry after visiting all nine services');
`},platform:'browser',write:false,bundle:true});
new Function('assert',result.outputFiles[0].text)(assert);
