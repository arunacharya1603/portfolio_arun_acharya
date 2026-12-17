import {flight,landing,gate,vista,splitLogo,approach} from './flight.js';
import {stops} from './exhibits.js';
import {portfolio} from './portfolio.js';
import {create} from './scene.js';
const $=s=>document.querySelector(s),canvas=$('#scene');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=x=>Math.max(0,Math.min(1,x)),step=(x,a,b)=>{const y=clamp((x-a)/(b-a));return y*y*(3-2*y)};
const cue=$('#cue'),rail=$('#rail'),play=$('#play');
const paths=['M6 3.8 21 12 6 20.2Z','M5 4H10V20H5z M14 4H19V20H14z','M4 3v6h6V7H7.7A7 7 0 1 1 5 13H3a9 9 0 1 0 3-7V3Z'];
let active=false,u=0,goal=0,clock=0,mode=-1,grab=null,dirty=true;
const last=stops.length-1,end=stops[last];
const sections=['Origin','Work','Services','Pricing','About','Contact'];
const names=['origin','work','services','pricing','about','contact'];
const state={index:0,show:0,svc:0,service:0,level:0,tier:0};
let op,stage,flying=null,gestureUntil=0;
let held=null,settle=null,interrupted=false,drag=null,serviceSlugs=[];
const direction=()=>flying?.direction||held?.direction||settle?.direction||1;
// Hold the camera through the entire bank, including the settling frames.
const itemMs=[1550,1650,1500];
const hashId=()=>Math.max(0,names.indexOf(location.hash.slice(1).split('/')[0]));
function readRoute(){
 if(location.hash==='#engineering')return 'engineering';
 if(location.hash==='#split')return 'split';
 const k=hashId(),i=serviceSlugs.indexOf(location.hash.split('/')[1]);
 if(k===2&&i>=0){op.enter(2,i);state.service=i}
 return k
}
const nearest=x=>stops.reduce((i,v,k)=>Math.abs(v-x)<Math.abs(stops[i]-x)?k:i,0);
let itemUntil=0,idleAfter=0,roll=0,stamp=-1000,travelSign=0,horizontal=false,hoverX=0,hoverY=0,itemMotion=null;
const many=()=>matchMedia('(pointer:coarse)').matches||innerWidth<660;
let currentHash=-1,following=false,returning=false;
const atVista=()=>Math.abs(u-vista)<.0001;
const atSplit=()=>Math.abs(u-splitLogo)<.0001;
const returnCue=()=>returning&&!active&&!held&&(atVista()||(manual()&&u>.01));
const manual=()=>!active&&!held&&!settle&&!drag&&u<gate&&goal<=gate;
const destination=k=>k==='engineering'?vista:k==='split'?splitLogo:stops[k];
function target(k){
 const item=k===2?'/'+serviceSlugs[state.svc]:'';
 const path=typeof k==='string'?'#'+k:k?'#'+names[k]+item:location.pathname+location.search;
 try{history.replaceState(null,'',path)}catch{}
 currentHash=k
}

let ctx,synth,drone,on=false;
async function sound(){
 if(!ctx){
    ctx=new AudioContext();synth=ctx.createGain();synth.gain.value=0;synth.connect(ctx.destination);
    [55,82.41,110.1,164.81,220,277.18,329.63].forEach((f,i)=>{
       const n=ctx.createOscillator(),volume=ctx.createGain(),lfo=ctx.createOscillator(),depth=ctx.createGain();
       n.frequency.value=f;
       volume.gain.value=.105/(1+i*.58);depth.gain.value=.4*volume.gain.value;lfo.frequency.value=.043+i*.013;
       lfo.connect(depth).connect(volume.gain);n.connect(volume).connect(synth);lfo.start();n.start();
    });
    const buf=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate),data=buf.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*.62;
    const air=ctx.createBufferSource();air.buffer=buf;air.loop=true;
    drone=ctx.createBiquadFilter();drone.type='lowpass';drone.frequency.value=240;
    air.connect(drone).connect(synth);air.start();
 }
 await ctx.resume();on=!on;synth.gain.setTargetAtTime(on?.56:0,ctx.currentTime,.32);
 $('#sound').setAttribute('aria-pressed',String(on));$('#mute').textContent=on?'Sound on':'Sound off';
}

const repaint=()=>{dirty=true};
function pause(){
 held=flying;flying=null;goal=u;active=false;dirty=true
}
function freeze(){
 if(!op.modal.open){
   interrupted=active;
   if(active)pause()
 }
}
function resume(){
 if(!held)return;
 flying=held;held=null;goal=flying.end;active=true;dirty=true
}
function move(n,normal=false,explicit=false,speed=flying?.velocity||0){
 if(grab?.manual)grab.consumed=true;
 if(typeof n==='number')n=Math.max(0,Math.min(n,last));
 const dest=destination(n);
 returning=n==='split'||(n==='engineering'&&u>vista);
 following=false;roll=0;
 target(n);
 held=null;settle=null;interrupted=false;
 flying=null;active=false;dirty=true;goal=dest;
 itemUntil=0;gestureUntil=performance.now()+350;
 if(Math.abs(dest-u)<.001||(reduced&&!explicit)){u=dest;return}
 flying=flight(u,dest,stops[1],normal,speed);active=true
}
// Keep the two opening stops separate from the numbered gallery chapters.
function stepFor(dir){
 if(dir===1&&u<vista-.0001)return 'engineering';
 if(dir===1)return stops.findIndex(v=>v>u+.008);
 if(u<=stops[1]+.008){
   if(u>vista+.0001)return 'engineering';
   if(u>splitLogo+.0001)return 'split';
   return 0
 }
 for(let i=last;i>=0;i--)if(stops[i]<u-.008)return i;
 return 0
}
// Only input can move the approach target. Easing stops at that target,
// and the cinematic portion starts only once the camera reaches the gate.
function follow(next){
 if(next!==goal)returning=next<goal;
 following=true;goal=approach(next,0);dirty=true;
 if(reduced)u=goal;
 if(currentHash!==0)target(0)
}
function updateTravel(dt,ts){
 if(op.modal.open)return;
 if(flying){
   u=Math.max(0,Math.min(end,flying.advance(dt)));
   if(flying.done){
      u=goal;flying=null;active=false;roll=0;
      gestureUntil=ts+(atVista()||atSplit()?430:380);
      idleAfter=Math.max(idleAfter,ts+240);
   }
   return
 }
 const diff=goal-u;
 if(following){
   const advance=Math.min(Math.abs(diff)*(1-Math.exp(-dt*13)),dt*.42);
   u=Math.abs(diff)<.0001?goal:u+Math.sign(diff)*advance;
   if(goal>=gate-1e-8&&u>=gate-.007){
     move('engineering',true,false,dt?advance/dt:0)
   }else if(u===goal)following=false;
 }else{
   u=Math.abs(diff)<.0001?goal:u+Math.sign(diff)*Math.min(Math.abs(diff)*(1-Math.exp(-dt*8)),dt*.63);
 }
 if(settle&&Math.abs(goal-u)<.016)move(settle.k,true);
}
// Only Services steps backward vertically. Work and Pricing go back a chapter.
// Sideways gestures keep browsing within the current collection.
function progress(dir,sideways=false){
   const now=performance.now();
   if(op.modal.open||drag||now<gestureUntil)return;
   if(manual()){
      follow(approach(goal,dir*gate/10));return
   }
   if(active){
      if(!sideways&&dir!==flying.direction)move(stepFor(dir),true);
      return
   }
   if(held&&held.direction===dir){resume();return}
   if(settle||held){move(stepFor(dir),true);return}
   const k=nearest(u);
   const inCollection=k>=1&&k<=3&&Math.abs(u-stops[k])<.015;
   if(inCollection&&(sideways||dir>0||k===2)){
      if(now<itemUntil)return;
      if(sideways||op.hasStep(k,dir)){
         op.change(k,dir);itemUntil=now+(reduced?250:itemMs[k-1]);return
      }
   }
   const to=stepFor(dir);
   if(to<0||(to===0&&u<.008))return;
   if(to===1||(dir>0&&to===2)||(dir<0&&to===3))op.enter(to,0);
   move(to,true);
}
function toggle(){
 if(active){pause();return}
 if(held){resume();return}
 if(u>=end-.008)return move(0);
 move(stepFor(1),true,true)
}
const chaps=[...document.querySelectorAll('#links button')];
function ui(){
 const k=nearest(u),a=1-step(u,.02,.14),b=step(u,.865,.978)*(1-step(u,1.026,1.136));
 const d=Math.abs(stops[k]-u),opacity=1-step(d,.016,.092),visible=k!==0&&opacity>.69&&!active;
 $('#start').style.opacity=a;$('#start').style.transform='translateY('+(-24*(1-a))+'px)';
 $('#end').style.opacity=b;$('#end').style.transform='translateY('+(19*(1-b))+'px)';
 $('#end').setAttribute('aria-hidden',b<.5);$('#start').setAttribute('aria-hidden',a<.5);
 op.present(k,visible,opacity);
 $('#bar').style.width=(u/end*100)+'%';rail.setAttribute('aria-valuenow',Math.round(u/end*100));$('#chapter').textContent=String(k+1).padStart(2,'0');
 rail.setAttribute('aria-valuetext',(atVista()?'Engineering':atSplit()?'Split logo':sections[k])+' · '+Math.round(u/end*100)+'%');
 if(d<.002&&!active&&!drag&&!settle&&(currentHash!==k||(k===2&&location.hash.split('/')[1]!==serviceSlugs[state.svc])))target(k);
 chaps.forEach((n,i)=>n.setAttribute('aria-current',String(k===i+1&&d<.15)));
 const m=active?1:u>=end-.008?2:0;
 if(m!==mode){
    mode=m;play.setAttribute('aria-label',['Play flight','Pause flight','Return to the start'][mode]);$('#play path').setAttribute('d',paths[m]);
 }
 const gesture=many()?'Swipe up':'Scroll';
 const back=returnCue();
 const backHint=(many()?'Swipe down':'Scroll up')+(atVista()?' to split':' to start');
 const hint=held?'Resume flight':back?backHint:atVista()?gesture+' for Work':u<gate?gesture+(u<.08?' to explore':' to continue'):m===2?'Back to start':(visible?'Next · '+sections[k+1]:'Resume flight');
 const show=!active&&!settle&&!drag;
 if(cue.querySelector('span').textContent!==hint)cue.querySelector('span').textContent=hint;
 cue.setAttribute('aria-hidden',String(!show));cue.setAttribute('aria-label',hint);
 cue.style.opacity=show?1:0;cue.style.pointerEvents=show?'auto':'none';cue.tabIndex=show?0:-1;
 cue.querySelector('svg').style.rotate=m===2||back||direction()===-1?'180deg':'';
 if(on)drone.frequency.setTargetAtTime(190+1290*Math.exp(-Math.pow((u-.6)*10,2))+(u>1.2?620*step(d,0,.14):0),ctx.currentTime,.16);
}
function scrub(x){
 following=false;held=null;flying=null;settle=null;active=false;dirty=true;goal=Math.min(end,Math.max(0,x));if(reduced)u=goal
}
function release(dir){
 if(goal<gate){follow(goal);return}
 let k=landing(stops,goal,dir);
 if(Math.abs(goal-vista)<.016)k='engineering';
 else if(goal<vista)k=dir>0?'engineering':'split';
 else if(dir<0&&goal<stops[1]-.018)k='engineering';
 settle={k,direction:dir};
 dirty=true
}
function bind(){
 $('#sound').onclick=sound;play.onclick=toggle;
 cue.onclick=()=>returnCue()?move(atVista()?'split':0,true,true):toggle();
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){if(ctx)ctx.suspend()}
   else{if(on)ctx.resume();dirty=true}
 });
 window.addEventListener('hashchange',()=>{if(op.modal.open)op.modal.close();move(readRoute())});
 window.addEventListener('wheel',e=>{
    if(e.ctrlKey||op.modal.open)return;
    e.preventDefault();
    const now=performance.now(),sideways=Math.abs(e.deltaX)>1.35*Math.abs(e.deltaY);
    const axis=sideways?e.deltaX:e.deltaY;
    const v=axis*(e.deltaMode===1?25:e.deltaMode===2?600:1);
    if(!v)return;
    const dir=Math.sign(v),gap=now-stamp;
    stamp=now;
    if(manual()&&now>=gestureUntil&&now>=idleAfter){
      // Bound pending movement so a single large wheel event can't play the intro.
      const span=Math.max(980,Math.min(1450,innerHeight*1.48));
      const delta=gate*v/span,lead=.17;
      follow(Math.max(u-lead,Math.min(u+lead,goal+delta)));
      roll=0;return;
    }
    if((active&&dir===flying.direction)||now<gestureUntil||now<idleAfter||drag){
      roll=0;idleAfter=now+175;return;
    }
    if(gap>200||dir!==travelSign||horizontal!==sideways)roll=0;
    horizontal=sideways;travelSign=dir;roll+=Math.abs(v);
    if(roll<28)return;
    roll=0;idleAfter=now+175;
    progress(dir,sideways)
 },{passive:false});
 window.addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey||op.modal.open)return;
    if(e.key===' '&&e.target.closest('button,a'))return;
    if(e.repeat&&(active||atVista()||atSplit()||e.key===' '||e.key==='PageDown'||e.key==='PageUp')){e.preventDefault();return}
    const k=nearest(u),item=k>=1&&k<=3&&Math.abs(stops[k]-u)<.015&&e.target!==rail;
    switch(e.key){
      case 'Home':case 'Escape':move(0);break;
      case 'End':move(last);break;
      case 'ArrowLeft':case 'ArrowRight':{
        const d=e.key==='ArrowLeft'?-1:1;
        if(item&&!active)op.change(k,d);
        else if(e.target===rail){scrub(goal+d*.048);release(d)}
        else progress(d);
        break;
      }
      case 'ArrowUp':progress(-1);break;
      case 'PageUp':move(stepFor(-1),true);break;
      case 'ArrowDown':progress(1);break;
      case 'PageDown':if(u<end-.008)move(stepFor(1),true);break;
      case ' ':toggle();break;
      default:return;
    }
    e.preventDefault();
 });
 function seek(e){
   const box=rail.getBoundingClientRect(),x=clamp((e.clientX-box.left)/box.width)*end;
   if(Math.abs(x-drag.pos)>.008){drag.direction=Math.sign(x-drag.pos);drag.pos=x}
   scrub(x)
 }
 rail.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary)return;
   drag={pos:u,direction:direction()};rail.setPointerCapture(e.pointerId);seek(e)
 });
 rail.addEventListener('pointermove',e=>{if(drag&&rail.hasPointerCapture(e.pointerId))seek(e)});
 function finishSeek(){if(!drag)return;release(drag.direction);drag=null}
 rail.addEventListener('pointerup',finishSeek);
 rail.addEventListener('lostpointercapture',finishSeek);
 canvas.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary)return;
   canvas.setPointerCapture(e.pointerId);
   grab={x:e.clientX,y:e.clientY,id:e.pointerId,k:nearest(u),manual:manual(),start:goal,inFlight:active};
 });
 canvas.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'&&!reduced){
      hoverX=(e.clientX/innerWidth-.5)*2;hoverY=(e.clientY/innerHeight-.5)*2;
    }
    if(grab?.manual&&!grab.consumed&&grab.id===e.pointerId&&manual()){
      const dy=grab.y-e.clientY;
      if(Math.abs(dy)>4||grab.moved){
         grab.moved=true;
         follow(approach(grab.start,gate*dy/Math.max(520,innerHeight*1.10)));
      }
    }
    if(grab||active)return;
    if(!many()&&nearest(u)===1)canvas.style.cursor=stage.pick(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)!==null?'pointer':'grab';else canvas.style.cursor='grab';
 });
 canvas.addEventListener('pointerleave',()=>{hoverX=hoverY=0});
 canvas.addEventListener('pointerup',e=>{
    if(!grab||grab.id!==e.pointerId)return;
    const dy=grab.y-e.clientY,dx=grab.x-e.clientX,k=grab.k;
    // A swipe that started before arrival cannot also leave the vista.
    if(grab.manual||(grab.inFlight&&!active)){grab=null;return}
    if(!active&&Math.abs(dx)+Math.abs(dy)<10&&k===1){
       const i=stage.pick(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);
       if(i!==null)op.pick(i)
    }else if(Math.max(Math.abs(dx),Math.abs(dy))>30){
       const side=Math.abs(dx)>1.25*Math.abs(dy);
       progress(Math.sign(side?dx:dy),side);
    }
    grab=null
 });
 canvas.addEventListener('lostpointercapture',()=>{grab=null});
}
async function main(){
 const content=await fetch('/world/content.json').then(r=>r.json());
 serviceSlugs=content.services.map(s=>s.slug);
 op=portfolio(content,state,move,freeze,repaint);
 op.modal.addEventListener('close',()=>{if(interrupted&&!op.modal.open){interrupted=false;resume()}});
 stage=await create(canvas,content,repaint);
 const {draw,size}=stage;
 const gentle=innerWidth<741||navigator.hardwareConcurrency<=4;
 let quality=Math.min(devicePixelRatio,gentle?1.4:1.56),lastTick=0,slow=0,steady=0,lastUI=-1,lastMode=-1;
 function resize(){size(innerWidth,innerHeight,quality);op.updateHint();dirty=true}
 const initial=readRoute();u=goal=destination(initial);currentHash=initial;returning=initial==='split';window.addEventListener('resize',resize);resize();bind();
 function animate(ts){
    requestAnimationFrame(animate);
    if(document.hidden)return;
    const idle=!active&&!dirty&&!settle&&Math.abs(u-goal)<.0001;
    if(idle&&ts-lastTick<(gentle?39:31))return;
    let dt=Math.min(.09,(ts-lastTick)*.001);lastTick=ts;
    if((op.modal.open||reduced)&&idle)return;
    updateTravel(dt,ts);
    if(!reduced||active)clock+=dt;
    let again=false;
    const dest=[state.index,state.svc,state.level];
    if(!itemMotion||dest.some((v,i)=>itemMotion.dest[i]!==v)){
       const from=[state.show,state.service,state.tier];
       itemMotion={dest,from:from.map((v,i)=>Math.abs(v-dest[i])>1.15?dest[i]-Math.sign(dest[i]-v):v),start:ts}
    }
    for(const [i,key] of ['show','service','tier'].entries()){
       const f=reduced?1:step(ts-itemMotion.start,0,itemMs[i]);
       state[key]=itemMotion.from[i]+(dest[i]-itemMotion.from[i])*f;
       if(f<1&&itemMotion.from[i]!==dest[i])again=true;
    }
    if(!reduced){state.mx=(state.mx||0)+(hoverX-(state.mx||0))*(1-Math.exp(-dt*3));state.my=(state.my||0)+(hoverY-(state.my||0))*(1-Math.exp(-dt*3))}
    if(!idle){
       if(dt>.046){slow++;steady=0}else{steady++;if(steady>5)slow=0}
    }
    if(slow>18&&quality>.74){quality=Math.max(.73,quality*.8);resize();slow=0}
    draw(u,clock,state);if(u!==lastUI||lastMode!==active||dirty){ui();lastUI=u;lastMode=active}dirty=again;
 }
 draw(u,0,state);ui();$('#loader').classList.add('done');$('#loader').setAttribute('aria-hidden','true');requestAnimationFrame(animate);
}
main().catch(e=>{
 console.error(e);
 $('#status').textContent='The 3D portfolio could not load. Check your connection and WebGL support.';
});
