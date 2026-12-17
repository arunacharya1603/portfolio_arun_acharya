import * as T from 'three';
import {readMeshes} from './meshes.js';
import {exhibits} from './exhibits.js';
import * as S from './shaders.js';
import {light} from './palette.js';
const v3=(...args)=>new T.Vector3(...args);
const {sin,cos,PI,max,min}=Math;
const clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp,smooth=T.MathUtils.smoothstep;
let seed=19302;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const U=value=>({value});
function target(w=2,h=2,mipmaps=false){
 return new T.WebGLRenderTarget(w,h,{generateMipmaps:mipmaps,minFilter:mipmaps?T.LinearMipmapLinearFilter:T.LinearFilter,depthBuffer:true});
}
function grain(){
 const bytes=new Uint8Array(512*512*4);
 for(let i=0;i<bytes.length;i++)bytes[i]=rand()*256;
 const map=new T.DataTexture(bytes,512,512);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
 return map;
}
function transparent(vertexShader,fragmentShader,uniforms){
 return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,depthWrite:false,transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true})
}
// A continuous set of ribbons following the same spline as the Blender terrain.
function current(scene,river,uniforms){
 const position=[],signal=[],indices=[],directions=[];
 for(let j=0;j<29;j++){
  const base=position.length/3;
  const lane=(j-14)/14;
  const width=j===14?.029:.004+rand()**3*.016;
  const phase=rand()*6.28;
  for(let k=0;k<river.length;k++){
   const [x,y,z]=river[k],s=-z;
   const a=river[max(0,k-1)],b=river[min(river.length-1,k+1)];
   const tangent=v3(b[0]-a[0],0,b[2]-a[2]).normalize();
   const normal=v3(-tangent.z,0,tangent.x);
   const spread=.86+.41*sin(s*.37+1)+.37*sin(s*.22)+.32*smooth(s,20,43);
   const d=lane*spread+.088*sin(phase+s*.63)+.21*sin(s*.65+lane*1.47);
   for(const f of [-1,1]){
    const p=v3(x,y+.035*sin(phase+s*.91)+.028*lane+.14*sin(s*.42+lane)**2,z).addScaledVector(normal,d);
    position.push(...p.toArray());directions.push(...tangent.toArray());
    signal.push(f,width,phase,s);
   }
   let i=base+k*2;
   if(k>0)indices.push(i-2,i-1,i,i,i-1,i+1);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(position,3));
 g.setAttribute('course',new T.Float32BufferAttribute(directions,3));g.setAttribute('signal',new T.Float32BufferAttribute(signal,4));g.setIndex(indices);
 const mat=transparent(`
 attribute vec4 signal;attribute vec3 course;uniform vec2 uSize;
 varying vec4 v;
 void main(){
    v=signal;
    vec4 p=modelViewMatrix*vec4(position,1.);
    vec3 q=mat3(modelViewMatrix)*course;
    vec2 tangent=normalize(q.xy-p.xy*q.z/p.z);
    float halfWidth=max(signal.y*5.,(-p.z)*4.25/(uSize.y*projectionMatrix[1][1]));
    p.xy+=vec2(-tangent.y,tangent.x)*signal.x*halfWidth;
    gl_Position=projectionMatrix*p;
 }`,`
 uniform float uTime,uTravel;
 varying vec4 v;
 void main(){
    float t=uTime*.9+uTravel*13.;
    float reveal=smoothstep(.31,.59,uTravel)*smoothstep(0.,5.,v.w)*(1.-smoothstep(42.,80.,v.w));
    float s=abs(v.x);
    float aa=clamp(fwidth(v.x)*.55,.02,.32);
    float core=(1.-smoothstep(.012,.31+aa,s))*.79+.24*exp(-s*4.);
    float surge=pow(max(.0,cos(.39*v.w-t*2.+v.z)),19.);
    float skin=(.365+.16*sin(v.z+v.w*.68-t)+surge*.72)*(.51+29.*v.y);
    vec3 color=mix(${light.current},${light.lagoon},.52+.47*sin(v.z));
    color+=surge*${light.mint}*.65;
    gl_FragColor=vec4(color*reveal*skin*core*1.48,1.);
 }`,uniforms);
 const o=new T.Mesh(g,mat);o.frustumCulled=false;scene.add(o);
}
function dust(scene,uniforms){
 const g=new T.BufferGeometry(),v=[],s=[];
 for(let i=0;i<2100;i++){
   const high=i>1640;
   v.push((rand()-.5)*(high?59:27),.18+(rand()**2)*(high?21:6.3),15-rand()*56);
   s.push(rand()*6.28,rand()**4,rand());
 }
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('spark',new T.Float32BufferAttribute(s,3));
 const mat=transparent(`
 uniform vec2 uSize;uniform float uTime,uTravel;
 attribute vec3 spark;varying float power;
 void main(){
   vec3 p=position;
   p.y+=.18*sin(spark.x+uTime*.38);
   p.xz+=vec2(cos(uTime*.13+spark.x),sin(uTime*.21+spark.x))*.68;
   vec4 q=modelViewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*q;
   float d=-q.z;
   power=(.20+.8*spark.y)*(.55+.42*sin(spark.z*7.+uTime))*(1.-smoothstep(8.,48.,d))*smoothstep(.5,3.,d);
   gl_PointSize=clamp((.049+.068*spark.y)*uSize.y/max(1.,d),1.8,34.);
 }`,`
 varying float power;void main(){vec2 p=gl_PointCoord-.5;float r=dot(p,p);gl_FragColor=vec4(${light.frost}*(exp(-r*178.)+.23*exp(-r*23.))*power,1.);}`,uniforms);
 scene.add(new T.Points(g,mat));
}
export async function create(canvas,content,request){
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
 renderer.debug.onShaderError=(gl,p,v,f)=>{throw new Error(gl.getProgramInfoLog(p)+' '+gl.getShaderInfoLog(v)+' '+gl.getShaderInfoLog(f))};
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.055,500),reflectionCam=cam.clone();
 const rt=target(2,2,true),mirror=target();

 const uniforms={uPower:U(1),uBeacon:U(v3(0,3.7,0)),uGrain:U(grain()),uChannel:U(null),uSize:U(new T.Vector2()),uTime:U(0),uTravel:U(0)};
 const material=(fs,extra={},opt={})=>new T.ShaderMaterial({uniforms:{...uniforms,...extra},vertexShader:S.common+S.geom,fragmentShader:S.common+fs,...opt});
 const sky=new T.Mesh(new T.SphereGeometry(330,48,24),material(S.sky,{},{side:T.BackSide,depthWrite:false}));sky.renderOrder=-2;scene.add(sky);
 const sea=new T.Mesh(new T.PlaneGeometry(320,320),material(S.tide,{uMirror:U(mirror.texture)}));sea.rotation.x=-PI/2;scene.add(sea);
 const [models,take]=await Promise.all([readMeshes(),fetch('/world/take.json').then(r=>r.json())]);
 const cast=[],pal=[[.047,.178,.50],[.036,.332,.96],[.109,.47,.974]];
 const fieldData=new Uint8Array(1024*4);
 for(let i=0;i<1024;i++){
   const q=Math.max(0,Math.min(take.river.length-1,(i*.1-1)/.15)),j=Math.floor(q);
   const x=mix(take.river[j][0],take.river[Math.min(j+1,take.river.length-1)][0],q-j);
   fieldData[i*4]=Math.round((x+8)/16*255);
 }
 const field=new T.DataTexture(fieldData,1024,1);
 field.magFilter=field.minFilter=T.LinearFilter;field.needsUpdate=true;
 uniforms.uChannel.value=field;
 let tris=0;
 models.scene.traverse(o=>{
   if(!o.isMesh)return;
   tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
   if(o.name.startsWith('Join_')){
     const i=Number(o.name.split('_')[1]);cast[i]=o;
     o.material=material(S.alloy,{pigment:U(v3(...pal[i])),uPiece:U(i)});
   }else{
     o.material=material(S.terrain,{uLayer:U(o.name==='Scree'?0:Number(o.name.split('_')[1]))},{side:T.DoubleSide});
   }
 });
 if(cast.filter(Boolean).length!==3)throw Error('Incomplete monument');
 scene.add(models.scene);dust(scene,uniforms);current(scene,take.river,uniforms);
 const post=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,2);
 post.add(new T.Mesh(new T.PlaneGeometry(2,2), new T.ShaderMaterial({
   uniforms:{...uniforms,world:U(rt.texture)},vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:S.composite,depthTest:false,depthWrite:false
 })));
 let aspect=1,fall=0,reflectAt=-10,previous=-1;
 const matY=new T.Matrix4().makeScale(1,-1,1),matX=new T.Matrix4().makeScale(-1,1,1);
 reflectionCam.matrixAutoUpdate=false;reflectionCam.matrixWorldAutoUpdate=false;
 const size=(width,height,scale=1,offline=false)=>{
   let density=offline?scale:min(scale,Math.sqrt((width<740?1170000:2110000)/(width*height)));
   let w=Math.round(width*density),h=Math.round(height*density);
   aspect=w/h;fall=(density<.98||width<740)?1:0;reflectAt=-10;
   rt.samples=renderer.capabilities.isWebGL2&&!fall&&w*h<1900000?Math.min(4,renderer.capabilities.maxSamples):0;renderer.setSize(w,h,false);rt.setSize(w,h);mirror.setSize(Math.ceil(w*(fall?.36:.48)),Math.ceil(h*(fall?.36:.48)));uniforms.uSize.value.set(w,h);
 };
 const displays=exhibits(scene,take.frames,content,cast,request);
 const frames=take.frames,eye=v3(),aim=v3(),fr=new Float32Array(frames[0].length);
 function draw(u,t,state){
    const j=Math.min(u*360,frames.length-1),a=Math.floor(j),b=min(a+1,frames.length-1);
    for(let i=0;i<fr.length;i++)fr[i]=mix(frames[a][i],frames[b][i],j-a);
    const intro=1-smooth(u,.04,.27);
    const tall=clamp((1.11-aspect)/.68,0,1);
    const narrow=clamp((.64-aspect)/.24,0,1);
    eye.fromArray(fr,0);aim.fromArray(fr,3);
    // Portrait lenses preserve room for the title while moving through the split.
    const yPad=intro*(tall*.43+narrow*.68);
    aim.y-=yPad;
    cam.fov=fr[7]+(tall*7+narrow*21)*(1-smooth(u,.35,.59))+tall*8.3*smooth(u,.65,1)*(1-smooth(u,1.,1.19));
    cam.aspect=aspect;
    aim.x-=tall*.57*smooth(u,.88,1)*(1-smooth(u,1.,1.19));cam.position.copy(eye);
    const at=k=>1-smooth(Math.abs(u-k),.03,.178);
    const work=at(1.28),services=at(1.68),tiers=at(2.08);
    const drift=(state.mx||0),rise=(state.my||0);
    const sway=x=>sin(PI*clamp(x,-1,1))*.68;
    const wave=work*sway(state.index-state.show)+services*sway(state.svc-state.service)+tiers*sway(state.level-state.tier);
    const slider=work*state.show*1.12+services*state.service*.81+tiers*state.tier*1.8;
    const effect=work+services+tiers;
    const offset=(.24*sin(slider)*effect+wave*.78+drift*.16);
    cam.position.x+=offset;
    cam.position.y+=.145*rise+effect*.14*cos(slider)+.19*Math.abs(wave);
    cam.position.z+=.48*Math.abs(wave);
    aim.x-=offset*.245;
    cam.up.set(0,1,0);cam.lookAt(aim);
    cam.rotateZ(fr[6]*PI/180+wave*.057);
    cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
    uniforms.uTime.value=t;uniforms.uTravel.value=u;uniforms.uPower.value=1-smooth(u,.47,.81);
    for(let i=0;i<3;i++){
       const o=cast[i],k=8+i*6;
       o.position.fromArray(fr,k);
       o.position.y+=.075*sin(t*.74)*intro;
       o.rotation.set(fr[k+3]+.028*sin(t*.59)*intro,fr[k+4]+.061*sin(t*.41)*intro,fr[k+5]+.015*sin(t*.47)*intro,'YZX');
    }
    displays.draw(u,t,aspect,state);
    reflectionCam.projectionMatrix.copy(cam.projectionMatrix);
    reflectionCam.matrixWorld.copy(matY).multiply(cam.matrixWorld).multiply(matX);
    reflectionCam.matrixWorldInverse.copy(reflectionCam.matrixWorld).invert();
    if(Math.abs(u-previous)>.00002||t-reflectAt>(fall?.076:.039)||t<reflectAt||Math.abs(wave)>.02){
      sea.visible=false;renderer.setRenderTarget(mirror);renderer.render(scene,reflectionCam);
      reflectAt=t;previous=u;
    }
    sea.visible=true;renderer.setRenderTarget(rt);renderer.render(scene,cam);
    renderer.setRenderTarget(null);renderer.render(post,lens);
 }
 return {draw,size,tris,renderer,cam,pick:(x,y)=>displays.pick(x,y,cam)};
}
