import records from './meshes.json';
import * as T from 'three';
import {gunzipSync} from 'three/examples/jsm/libs/fflate.module.js';
export async function readMeshes(){
 const response=await fetch('/world/valley.bin');
 if(!response.ok)throw Error('Unable to load the valley');
 const data=new Uint8Array(await response.arrayBuffer());
 const raw=gunzipSync(data),buffer=raw.buffer;
 let offset=raw.byteOffset;
 const scene=new T.Group();
 for(const {name,min,max,n,count} of records){
   const g=new T.BufferGeometry();
   const positions=new Uint16Array(buffer,offset,n*3);
   const pts=new Float32Array(n*3);
   for(let i=0;i<pts.length;i++)pts[i]=min[i%3]+(max[i%3]-min[i%3])*positions[i]/65535;
   g.setAttribute('position',new T.BufferAttribute(pts,3));offset+=n*6;
   g.setIndex(new T.BufferAttribute(new Uint16Array(buffer,offset,count),1));offset+=count*2;
   if(name==='Scree')g.computeVertexNormals();
   else{g.setAttribute('normal',new T.BufferAttribute(new Int8Array(buffer,offset,n*3),3,true));offset+=n*3+n%2}
   const m=new T.Mesh(g);m.name=name;scene.add(m)
 }
 return {scene}
}
