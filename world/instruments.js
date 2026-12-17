import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Coordinates are in the face plane of each instrument. Inset layers and cut edges
// stay separate in depth, so the highlights and parallax follow the camera.
const {sin,cos,PI}=Math;
const vertex=`
varying vec3 P,N,L;
void main(){
  L=position;
  vec4 p=modelViewMatrix*vec4(position,1.);
  P=p.xyz;N=normalMatrix*normal;
  gl_Position=projectionMatrix*p;
}`;
function enamel(rgb,shine=.65,softness=0){
 const body=new T.Color(rgb).convertLinearToSRGB();
 return new T.ShaderMaterial({
  uniforms:{body:{value:body},shine:{value:shine},softness:{value:softness}},
  vertexShader:vertex, fragmentShader:`
  varying vec3 P,N,L;
  uniform vec3 body;uniform float shine,softness;
  void main(){
    vec3 n=normalize(N),v=normalize(-P),r=reflect(-v,n);
    float edge=pow(1.-clamp(dot(n,v),0.,1.),2.4);
    float light=clamp(.55+.45*dot(n,normalize(vec3(-.65,.85,.34))),.0,1.);
    float stripe=r.y+.44*r.x+.08*r.z;
    float softbox=smoothstep(.4,.96,cos(6.*stripe))*.23;
    float glint=smoothstep(.90,.996,cos(11.*stripe+.32))*.44;
    float rim=pow(max(0.,dot(r,normalize(vec3(.68,.36,.50)))),12.);
    float side=1.-smoothstep(.76,.99,abs(normalize(N).z));
    vec3 lobe=mix(vec3(.52,.71,1.),vec3(.84,.75,1.),smoothstep(-.62,.56,r.x));
    float falloff=mix(1.,.11+.47*side,softness);
    vec3 col=body*(.49+.58*light)+shine*lobe*((softbox+glint)*(.11+.89*side)+.73*rim*falloff+.65*edge);
    gl_FragColor=vec4(col,1.);
  }`
 });
}
const vec=(x,y,z=0)=>new T.Vector3(x,y,z);
function sub(g,x=0,y=0,z=0){const c=new T.Group();g.add(c);c.position.set(x,y,z);return c}
function rect(w,h,r){
 const x=w*.5,y=h*.5,p=new T.Shape();r=Math.min(r,x,y);
 p.moveTo(-x+r,-y);p.lineTo(x-r,-y);p.quadraticCurveTo(x,-y,x,-y+r);
 p.lineTo(x,y-r);p.quadraticCurveTo(x,y,x-r,y);
 p.lineTo(-x+r,y);p.quadraticCurveTo(-x,y,-x,y-r);
 p.lineTo(-x,-y+r);p.quadraticCurveTo(-x,-y,-x+r,-y);
 return p
}
// Batch the immobile fittings. Each material only needs one draw per rigid group.
function batch(g){
 const bins=new Map();
 for(const o of g.children.slice()){
   if(!o.isMesh)continue;
   o.updateMatrix();
   const a=bins.get(o.material)||[];
   a.push((o.geometry.index?o.geometry.toNonIndexed():o.geometry).applyMatrix4(o.matrix));
   bins.set(o.material,a);g.remove(o)
 }
 for(const [m,parts] of bins)g.add(new T.Mesh(parts.length===1?parts[0]:mergeGeometries(parts),m))
}
export function instruments(geo,plain){
 const pearl=enamel(0xb8cee7),chrome=enamel(0x415a8a,1.2),ink=enamel(0x060e21,.29);
 const blue=enamel(0x293bb6,.92),glass=enamel(0x0f2051,.54);
 const cyan=plain(0x4bbdff),glow=plain(0xb5eaff),azure=plain(0x347dff),lilac=plain(0x9963fc);
 function solid(g,path,d,m,x,y,z,b=.015){
   const s=new T.ExtrudeGeometry(path,{curveSegments:6,depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:3});
   return geo(g,s,m,x,y,z-d/2)
 }
 const slab=(g,w,h,r,d,m,x,y,z,b=.014)=>solid(g,rect(w,h,r),d,m,x,y,z,b);
 const disk=(g,r,m,x,y,z,h=.018)=>geo(g,new T.CylinderGeometry(r,r,h,24).rotateX(PI/2),m,x,y,z);
 const loop=(g,r,d,m,x,y,z)=>geo(g,new T.TorusGeometry(r,d,7,32),m,x,y,z);
 function design(g){
   // Screen, milled frame and a second artboard floating behind it.
   const rear=sub(g,-.13,.08,-.25);rear.rotation.z=.125;
   slab(rear,3.12,2.25,.205,.092,blue,0,0,0,.035);
   slab(rear,3.105,2.24,.20,.018,lilac,0,0,.063,.008);
   slab(rear,3.05,2.185,.18,.022,glass,0,0,.084);
   batch(rear);
   const board=sub(g,0,.05,0);
   slab(board,3.16,2.30,.21,.145,chrome,0,0,-.03,.038);
   slab(board,3.16,2.30,.21,.01,pearl,0,0,.077,.009);
   slab(board,3.125,2.265,.197,.046,ink,0,0,.105,.017);
   const clock={value:0};
   // The control handle edits this exact cubic, not a separate overlay.
   const mat=new T.ShaderMaterial({uniforms:{height:clock},vertexShader:vertex,fragmentShader:`
   varying vec3 L;
   uniform float height;
   void main(){
     vec2 p=L.xy;
     float x=p.x,y=p.y, t=clamp(x/1.28+.5,0.,1.);
     float f=t*t*(3.-2.*t);
     float h=height*1.45;
     float wave=mix(-.32,.34,f)+h*3.*t*(1.-t);
     float a=wave-y;
     vec3 night=mix(vec3(.042,.067,.16),vec3(.15,.145,.41),smoothstep(-1.4,1.3,x+y));
     vec2 grid=abs(fract((p+.08)*6.25)-.5)*.16;
     float dots=(1.-smoothstep(.004,.014,length(grid)))*.18;
     vec3 col=night+dots*vec3(.51,.63,1.);
     float fine=max(fwidth(y),.007);
     float u=clamp((x+1.5)/3.,0.,1.);
     vec3 top=mix(vec3(.08,.59,.98),vec3(.43,.15,.97),smoothstep(.12,.61,u));
     top=mix(top,vec3(1.,.36,.53),smoothstep(.58,1.07,u));
     vec3 lower=mix(vec3(.015,.09,.58),vec3(.34,.036,.64),u);
     vec3 pigment=mix(top,lower,smoothstep(.0,.9,a));
     float second=a-.29-.19*sin(x*3.12+.48);
     pigment=mix(pigment,pigment*.41+vec3(.17,.015,.17),smoothstep(-fine,fine,second));
     pigment+=vec3(.17,.14,.24)*exp(-abs(second)*19.);
     col=mix(col,pigment,smoothstep(-fine,fine,a));
     col+=vec3(.58,.65,.84)*(1.-smoothstep(.008,.011+fine,abs(a)))*smoothstep(0.,.035,min(t,1.-t));
     col*=1.-.46*smoothstep(.60,1.,-y);
     gl_FragColor=vec4(col,1.);
   }`});
   geo(board,new T.ShapeGeometry(rect(3.005,1.84,.105)),mat,0,-.127,.152);
   for(let i=0;i<3;i++)disk(board,.037,[lilac,azure,cyan][i],-1.34+.134*i,.956,.162);
   slab(board,.41,.052,.024,.012,chrome,0,.956,.167,.004);
   for(let j=0;j<2;j++)slab(board,.09,.09,.016,.015,j?cyan:chrome,1.15+.16*j,.956,.164,.005);
   for(let side of [-1,1]){
     const x=side*.64,y=side*.34+(side<0?.02:0)-.127;
     slab(board,.137,.137,.014,.036,glow,x,y,.188,.006);
     slab(board,.083,.083,.009,.013,blue,x,y,.216,.004)
   }
   batch(board);
   const handles=[-1,1].map(side=>{
     const y=side*.34+(side<0?.02:0)-.077;
     const arm=sub(g,side*.64,y,.203);
     const bar=geo(arm,new T.BoxGeometry(1,.015,.014),glow);
     const knob=sub(arm);disk(knob,.068,ink,0,0,.012);loop(knob,.064,.012,glow,0,0,.024);disk(knob,.039,cyan,0,0,.028);
     batch(knob);
     return h=>{
       const x=-side*1.28/3;
       bar.position.set(x*.5,h*.5,0);bar.scale.x=Math.hypot(x,h);
       bar.rotation.z=Math.atan2(h,x);knob.position.set(x,h,0);
     }
   });
   const pointer=sub(g);
   const arrow=new T.Shape();
   arrow.moveTo(0,0);
   for(const [x,y] of [[.74,-.384],[.433,-.449],[.62,-.763],[.439,-.86],[.264,-.537],[.065,-.764]])arrow.lineTo(x,y);
   arrow.closePath();
   solid(pointer,arrow,.091,ink,0,0,0,.043);
   solid(pointer,arrow,.048,pearl,0,0,.096,.027);
   solid(pointer,arrow,.014,glow,0,0,.135,.005);
   batch(pointer);
   const palette=sub(g,-.50,-1.06,.36);
   slab(palette,1.84,.448,.209,.09,chrome,0,0,0,.021);
   slab(palette,1.817,.432,.202,.04,ink,0,0,.068);
   [0x42bcfa,0x4146ff,0x9b50fd,0xff5ca4,0xff9361].forEach((c,i)=>{
     const x=(i-2)*.335;
     disk(palette,.124,plain(c),x,0,.125,.05);
     if(i===2)loop(palette,.156,.012,glow,x,0,.16)
   });
   batch(palette);
   return t=>{
     const h=.18+.174*sin(t*1.42);
     clock.value=h;
     handles.forEach(fn=>fn(h*1.45));
     pointer.position.set(.247,.25+1.45*h,.328+.018*cos(t*1.42));
     pointer.rotation.z=-.07+.062*sin(t*1.42);
     palette.position.y=-1.07+.05*sin(t*1.33);palette.rotation.z=-.13+.024*cos(t);
     rear.position.z=-.315+.098*sin(t*.93)
   }
 }
 function api(g){
   // Connector pads, two-lane optical tracks and a floating logic package.
   const plate=sub(g),chip=sub(g),ports=sub(g),packets=[];
   const cut=(w,cut)=>{
     const r=w/2,s=new T.Shape();
     s.moveTo(-r+cut,-r);
     for(const [x,y] of [[r-cut,-r],[r,-r+cut],[r,r-cut],[r-cut,r],[-r+cut,r],[-r,r-cut],[-r,-r+cut]])s.lineTo(x,y);
     s.closePath();return s
   };
   function layer(p,w,bevel,depth,m,z,b=.018){solid(p,cut(w,bevel),depth,m,0,0,z,b)}
   layer(plate,1.97,.25,.206,ink,-.22,.046);
   layer(plate,1.98,.25,.012,cyan,-.10,.009);
   layer(plate,2.04,.27,.095,chrome,-.036,.032);
   layer(plate,1.97,.255,.064,glass,.032);
   layer(plate,1.71,.23,.114,azure,.117);
   layer(plate,1.61,.18,.18,ink,.213);
   layer(chip,1.80,.215,.028,cyan,-.122,.017);
   layer(chip,1.86,.247,.128,chrome,-.043,.035);
   layer(chip,1.82,.237,.022,ink,.047,.022);
   layer(chip,1.745,.216,.01,cyan,.081,.009);
   layer(chip,1.68,.199,.073,glass,.116,.022);
   layer(chip,1.59,.182,.01,ink,.168,.009);
   for(const x of [-1,1])for(const y of [-1,1]){
     disk(chip,.048,chrome,x*.63,y*.63,.189,.012);
     disk(chip,.022,cyan,x*.63,y*.63,.2,.01)
   }
   // Milled JSON braces.
   const brace=new T.Shape();
   brace.moveTo(-.177,.547);
   brace.bezierCurveTo(-.617,.56,-.284,.112,-.618,.055);
   brace.lineTo(-.618,-.055);
   brace.bezierCurveTo(-.284,-.112,-.617,-.56,-.177,-.547);
   brace.lineTo(-.177,-.417);
   brace.bezierCurveTo(-.43,-.413,-.153,-.096,-.436,0);
   brace.bezierCurveTo(-.153,.096,-.43,.413,-.177,.417);
   brace.closePath();
   for(let j=0;j<2;j++){
      solid(chip,brace,.065,blue,0,0,.222,.018).rotation.z=PI*j;
      solid(chip,brace,.029,glow,0,0,.284,.009).rotation.z=PI*j
   }
   const pulse=sub(chip,0,0,.29);
   const gem=geo(pulse,new T.OctahedronGeometry(.157),enamel(0xfe8d45,.88));
   loop(pulse,.193,.011,chrome,0,0,0);
   const amber=plain(0xffbe65);
   const pad=new T.CylinderGeometry(.132,.132,.13,6).rotateX(PI/2);
   for(let i=0;i<4;i++){
     const angle=i*PI/2,xaxis=cos(angle),yaxis=sin(angle);
     const at=(x,y,z)=>vec(x*xaxis-y*yaxis,y*xaxis+x*yaxis,z);
     for(let j=-3;j<=3;j++){
       const p=at(1.02,j*.173,-.03);
       slab(plate,.17,.07,.016,.074,j%3===0?cyan:chrome,p.x,p.y,p.z,.006).rotation.z=angle;
     }
     for(const j of [-1,0,1]){
       const len=j===0?2.08:1.69;
       const p=at(len,j*.869,-.019);
       geo(ports,pad.clone(),chrome,p.x,p.y,p.z).rotation.z=angle+PI/6;
       disk(ports,.102,ink,p.x,p.y,.055,.034);
       loop(ports,.084,.013,j===0?cyan:azure,p.x,p.y,.079);
       disk(ports,.046,glow,p.x,p.y,.079);
       const way=[at(1.075,j*.522,-.025),at(1.237,j*.522,-.025),at(len-.252,j*.869,-.025),p];
       const spline=new T.CatmullRomCurve3(way,false,'catmullrom',.30);
       geo(ports,new T.TubeGeometry(spline,24,.047,8,false),glass);
       const axis=new T.CatmullRomCurve3(way.map(v=>v.clone().add(vec(0,0,.042))),false,'catmullrom',.30);
       geo(ports,new T.TubeGeometry(axis,24,.017,6,false),j===0?cyan:azure);
       const dot=geo(g,new T.SphereGeometry(.051,10,8),(i+j)%2===0?glow:amber);
       packets.push({dot,axis,phase:(i*.25+j*.36+1)%1,reverse:(i+j)%2===0});
     }
   }
   batch(plate);batch(chip);batch(ports);
   return t=>{
     chip.position.z=.403+.071*cos(t*1.64);gem.rotation.y=t*1.3;
     pulse.scale.setScalar(.87+.11*sin(t*3.28));
     for(const {dot,axis,phase,reverse} of packets){
       const a=(phase+t*.57)%1;
       axis.getPointAt(reverse?1-a:a,dot.position);
       dot.scale.setScalar(.39+.83*sin(a*PI))
     }
   }
 }
 return {design,api,kit:{
   geo,plain,enamel,sub,solid,slab,disk,loop,rect,batch,vec,
   ink,glass,chrome,blue,pearl,azure,cyan,lilac,glow
 }}
}
