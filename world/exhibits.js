import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {serviceObjects} from './objects.js';
const PI=Math.PI,{sin,cos}=Math;
const vec=(...p)=>new T.Vector3(...p), group=parent=>{const o=new T.Group();parent.add(o);return o};
const mod=(x,n)=>(x%n+n)%n;
const smooth=T.MathUtils.smoothstep;
const color=c=>new T.Color(c).convertLinearToSRGB();
const basic=(c,extra={})=>new T.MeshBasicMaterial({color:color(c),...extra});
const geom=(p,g,m,x=0,y=0,z=0)=>{
 const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;
};
const ring=(g,r,d,m)=>geom(g,new T.TorusGeometry(r,d,8,120),m);
const add=(c,o=1)=>basic(c,{transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false});
const plastic=(c,tint=0x327ffa)=>new T.ShaderMaterial({
 uniforms:{base:{value:color(c)},edge:{value:color(tint)}},
 vertexShader:`varying vec3 n,p;void main(){n=normalMatrix*normal;vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*q;}`,
 fragmentShader:`varying vec3 n,p;uniform vec3 base,edge;void main(){
    vec3 N=normalize(n),V=normalize(-p),R=reflect(-V,N);
    float a=pow(1.-clamp(dot(N,V),0.,1.),2.);
    float l=.5+.5*dot(N,normalize(vec3(-.34,.9,.48)));
    float k=pow(.5+.5*cos(6.3*R.x+R.y*4.),8.);
    float hot=pow(max(dot(R,normalize(vec3(-.5,.8,.42))),0.),7.);
    vec3 col=base*(.38+.64*l)+edge*(a*.66+.16*k+.5*hot)+vec3(.41,.55,.7)*(hot+.19*k);
    gl_FragColor=vec4(col,1.);
 }`
});
function shine(parent,c,size,power){
 const m=new T.ShaderMaterial({uniforms:{c:{value:color(c)},s:{value:power}},
    vertexShader:`varying vec2 q;void main(){q=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 q;uniform vec3 c;uniform float s;void main(){float r=length(q);gl_FragColor=vec4(c*(exp(-r*r*26.)*.45+exp(-r*12.))*s,1.);}`,
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
 return geom(parent,new T.PlaneGeometry(size,size),m);
}
function screen(g,item,i,request){
 const tray=group(g);
 geom(tray,new RoundedBoxGeometry(6.60,3.75,.13,3,.065),plastic(0x0f2552));
 const line=geom(tray,new RoundedBoxGeometry(6.55,3.7,.065,3,.032),basic(0x8dc7ff),0,0,.049);
 const photo=geom(tray,new T.PlaneGeometry(6.5,3.655),basic(0x0a1735),0,0,.085);
 const glow=shine(tray,0x2268ff,12,.72);glow.position.z=-.16;
 photo.userData.work=i;
 let loaded=false;
 const load=()=>{
  if(loaded)return;loaded=true;
  new T.TextureLoader().load(item.image,tex=>{
    tex.anisotropy=4;
    const aspect=tex.image.width/tex.image.height;
    if(aspect<1.777){tex.repeat.y=aspect/1.777;tex.offset.y=1-tex.repeat.y}
    else{tex.repeat.x=1.777/aspect;tex.offset.x=(1-tex.repeat.x)*.5}
    photo.material.map=tex;photo.material.color.setScalar(1);photo.material.needsUpdate=true;request();
  },undefined,()=>{loaded=false;});
 };
 return {tray,line,photo,load}
}
export const stops=[0,1.28,1.68,2.08,2.48,2.9];
export function exhibits(scene,frames,content,cast,request){
 const vr=[null],samples=stops.map(k=>frames[Math.round(k*360)]);
 for(let k=1;k<stops.length;k++){
    const a=samples[k],g=group(scene);
    g.position.fromArray(a);g.quaternion.setFromRotationMatrix(new T.Matrix4().lookAt(g.position,vec().fromArray(a,3),vec(0,1,0)));
    vr.push(group(g));
 }
 const shows=content.projects.map((p,i)=>screen(vr[1],p,i,request));
 const aqua=basic(0x87faff),light=basic(0xd2faff);
 const iris=vr[2],symbols=serviceObjects(iris,geom,basic);
 shine(iris,0x1fddeb,8,.04).position.z=-1.84;
 const stack=vr[3],slabs=[];
 for(let i=0;i<7;i++){
    const tier=group(stack);
    const w=3.04-i*.18;
    geom(tier,new RoundedBoxGeometry(w,.191,w,3,.086),plastic(i%2?0x182063:0x221870,0x9166ff));
    geom(tier,new RoundedBoxGeometry(w-.032,.021,w-.032,3,.01),basic(i===6?0x98c8ff:0x719eff),0,.082);
    const glass=geom(tier,new RoundedBoxGeometry(w-.19,.20,w-.19,2,.055),add(0x4280df,.124),0,.20);
    const ribs=[];
    for(let q=0;q<28;q++){
      const a=(q/28-.5)*(w-.32);
      for(let side of [1,-1]){
        ribs.push(new T.BoxGeometry(.016,.182,.016).translate(a,.19,side*(w/2-.128)));
        ribs.push(new T.BoxGeometry(.016,.182,.016).translate(side*(w/2-.128),.19,a));
      }
    }
    geom(tier,mergeGeometries(ribs),basic(0x4776d1));
    const cap=geom(tier,new RoundedBoxGeometry(w-.13,.056,w-.13,3,.023),plastic(0x10103e,0x5e60c5),0,.296,0);
    const circuit=geom(tier,new T.TorusGeometry(w*.305,.012,5,64),basic(0x78bcff),0,.331);
    circuit.rotation.x=PI*.5;
    const mark=geom(tier,new T.TorusGeometry(w*.19,.01,5,4),basic(0xaddfff),0,.334);
    mark.rotation.x=PI*.5;
    slabs.push(tier);
 }
 shine(stack,0x613dff,8,.38).position.y=.13;
 const globe=group(vr[4]);
 geom(globe,new T.SphereGeometry(1.47,48,36),plastic(0x092058,0x1955e5));
 const stars=[],arcs=[];
 for(let i=0;i<6000;i++){
    let y=(i+.5)/3000-1, a=i*2.399963, r=Math.sqrt(1-y*y);
    const x=cos(a)*r,z=sin(a)*r;
    if(sin(6*x+3*y)+cos(8*y-3*z)+sin(7*z-3*x)+sin(21*x+14*z)*.54<-.09)continue;
    stars.push(x*1.502,y*1.502,z*1.502);
 }
 const dots=new T.BufferGeometry();dots.setAttribute('position',new T.Float32BufferAttribute(stars,3));
 globe.add(new T.Points(dots,new T.PointsMaterial({size:.032,color:color(0xb1f3ff)})));
 for(let i=0;i<11;i++){
    const p=vec(sin(i*4),cos(i*5),cos(i*.9)).normalize().multiplyScalar(1.53);
    const q=vec(cos(i*3),sin(i*5.9),sin(i*7)).normalize().multiplyScalar(1.53);
    const pts=[];for(let k=0;k<=44;k++)pts.push(p.clone().lerp(q,k/44).normalize().multiplyScalar(1.53+.5*sin(k*PI/44)));
    const path=new T.CatmullRomCurve3(pts);
    geom(globe,new T.TubeGeometry(path,48,.004,4,false),add(0x6cebff,.68));
    const node=geom(globe,new T.SphereGeometry(.035,8,6),light);arcs.push({node,path});
 }
 const meridian=ring(vr[4],1.83,.006,aqua);meridian.rotation.x=.68;meridian.rotation.z=-.5;
 const halo=ring(vr[4],2.04,.003,add(0x56c7ff));
 shine(vr[4],0x2785ff,7,.83).position.z=-1;
 const join=group(vr[5]);const twins=cast.map((m,i)=>{let o=new T.Mesh(m.geometry,m.material);join.add(o);return o});
 shine(vr[5],0x5685ff,8,.8).position.z=-.5;
 const hit=new T.Raycaster();
 function pick(x,y,camera){
   if(!vr[1].visible)return null;
   hit.setFromCamera({x,y},camera);
   const list=shows.filter(x=>x.tray.visible).map(x=>x.photo);
   const h=hit.intersectObjects(list,false)[0];return h?h.object.userData.work:null
 }
 function draw(u,t,aspect,state){
   if(u>.61&&u<1.14)shows[0].load();
   let mobile=aspect<.98,scale=mobile?Math.min(1,aspect/.94):Math.min(1,aspect/1.18);
   for(let i=1;i<=5;i++){
     const g=vr[i],d=stops[i]-u,a=smooth(Math.abs(d),.01,i===1?.189:.19);
     g.visible=a<.995;
     if(!g.visible)continue;
     const distance=i===1?10:8.35;
     const h=2*distance*Math.tan(samples[i][7]*PI/360);
     const lateral=i>=2&&i<=4;
     const xp=lateral&&!mobile?Math.min(.239*aspect,.52):0;
     const yp=i===1?(mobile?.135:.111):i===5?.141:(mobile?.201:.008);
     g.position.set(h*xp+Math.sign(d)*a*(i===1?0:2.6),h*yp+sin(t*.84)*.044-a*(i===5?0:1.9),-distance-2*a);
     g.scale.setScalar((i===5?.382:i===1?.91:i===3?.78:.90)*(lateral?(mobile?Math.min(.534,aspect/1.00):scale):scale)*(1.-a));
     g.rotation.y=Math.sign(d)*a*(i===1?.49:1.45);
   }
   if(vr[1].visible){
     const n=shows.length;
     for(let i=0;i<n;i++){
       const {tray,photo,line,load}=shows[i];
       const d=mod(i-state.show+n/2,n)-n/2;
       if(Math.abs(d)<2.55)load();
       tray.visible=Math.abs(d)<2.08;
       if(!tray.visible)continue;
       const x=Math.abs(d),k=smooth(x,0,.98),v=smooth(x,1.27,2.06);
       const arc=sin(Math.min(x,1)*PI);
       tray.position.set(d*7.6,Math.cos(d*1.56+t*.4)*.041+.33*arc,-x*2.27-.63*arc);
       tray.rotation.y=-d*.54;tray.rotation.z=-d*.046*arc;
       tray.scale.setScalar(1-.072*k-.88*v);
       photo.material.color.setScalar(photo.material.map?.94-.62*k:.14);
       line.material.color.setScalar(.77-.57*k);
     }
   }
   if(iris.visible)symbols(state.service,t,aspect);
   if(!stack.visible&&!vr[4].visible&&!vr[5].visible)return;
   stack.rotation.set(.34+sin(t*.35)*.042,.64+.142*t+state.tier*.31,0,'XYZ');
   for(let i=0;i<slabs.length;i++){
      const v=smooth(2.95+state.tier*2-i,0,.95);
      const tier=slabs[i];tier.visible=v>.003;tier.scale.setScalar(v);
      tier.position.y=(i-1-state.tier)*(.465+.057*state.tier)+.04*cos(t+i);
      tier.rotation.y=.14*sin(t*.67+i*.65)+.08*i;
   }
   globe.rotation.set(.245,t*.14,-.28);
   meridian.rotation.y=t*.12;halo.rotation.x=t*.28;
   arcs.forEach(({node,path},i)=>node.position.copy(path.getPointAt((i*.25+t*.22)%1)));
   join.rotation.y=sin(t*.45)*.26;
   twins.forEach((m,i)=>{const split=1-smooth(u,2.714,2.883);
    m.position.set([-5,5,-1][i]*split,[3,1,-4][i]*split,0);m.rotation.y=split*(i-1)*1.6});
 }
 return {draw,pick}
}
