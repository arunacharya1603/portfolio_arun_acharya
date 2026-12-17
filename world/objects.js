import * as T from 'three';
import {instruments} from './instruments.js';
import {serviceModels} from './models.js';
const {sin,cos}=Math;

// Each entry controls the resting camera angle and scale of a different model.
// The service index, scroll timing and service descriptions live in the navigator.
export function serviceObjects(parent,geo,plain){
 const {design,api,kit}=instruments(geo,plain);
 const {landing,frontend,business,revamp,saas,performance,launch}=serviceModels(kit);
 // Builder, pitch, yaw, roll, desktop size, portrait size, portrait height limit, lift
 const views=[
   [landing,    -.125, .25, .09,1.055,1.39,.663,.015],
   [frontend,   -.215,-.24,-.09,1.04,1.33,.655,.045],
   [business,   -.135, .26, .025,1.03,1.32,.619,-.055],
   [revamp,     -.135,-.25,-.083,1.05,1.37,.668,0],
   [design,     -.11,  .31, .105,1.085,1.42,.646,0],
   [api,        -.55,  .12,-.456,1.018,1.27,.646,0],
   [saas,       -.17,  .22, .092,1.015,1.28,.622,0],
   [performance,-.145,-.22, .01,1.065,1.34,.605,0],
   [launch,     -.07,  .115,-.63,1.045,1.315,.614,.02]
 ];
 // Build each sculpture once, on first approach. No service geometry or
 // per-frame updates are needed during the opening or outside the exhibition.
 const models=new Map();
 return (value,time,aspect)=>{
   const phone=aspect<.98;
   const angle=phone?0:Math.atan(.87*Math.min(.239*aspect,.52));
   for(let i=0;i<views.length;i++){
     const d=i-value,dist=Math.abs(d);
     if(dist>=.96){const prev=models.get(i);if(prev)prev.root.visible=false;continue}
     const [build,pitch,yaw,roll,size,portrait,cap,lift]=views[i];
     if(!models.has(i)){
       const root=kit.sub(parent);root.name=build.name;
       models.set(i,{root,animate:build(root)});
     }
     const {root,animate}=models.get(i);
     const w=1-T.MathUtils.smoothstep(dist,.035,.96);
     const zoom=phone?Math.min(portrait,cap/Math.min(.534,aspect)):size;
     root.visible=true;
     root.scale.setScalar(w*zoom);
     root.rotation.set(pitch+(i===5?.085:.058)*cos(time*(i===5?.67:.77)),
       -angle+.125*sin(time*.73)+d*1.28+yaw,roll+.044*sin(time*.49),'YXZ');
     const x=phone?(i===4||i===5?.115:0):-.075;
     root.position.set(d*1.31+x,lift+.065*cos(time*.9),-.02-.72*dist);
     animate(time);
   }
 }
}
