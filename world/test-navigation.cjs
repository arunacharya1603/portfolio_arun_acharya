// Exercise the actual navigation functions with a deterministic clock and no GPU.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const esbuild=require('esbuild');
const fake={style:{},addEventListener(){},setAttribute(){},classList:{toggle(){}},querySelector(){return null},querySelectorAll(){return []}};
const doc={querySelector(){return fake},querySelectorAll(){return []},addEventListener(){}};
const content=require('../public/world/content.json');
const source=fs.readFileSync(path.join(__dirname,'main.js'),'utf8').split('async function main()')[0];
const checks=`
function verify(){
 serviceSlugs=content.services.map(s=>s.slug);
 op=portfolio(content,state,move,freeze,repaint);
 let count=0,clockMs=1000;
 performance.now=()=>clockMs;
 function tick(n=1){
   for(let j=0;j<n;j++){clockMs+=1000/60;updateTravel(1/60,clockMs)}
 }
 function at(k,i=0){
   held=flying=settle=null;goal=u=stops[k];active=false;gestureUntil=itemUntil=idleAfter=0;following=false;roll=0;
   op.present(k,true,1);
   if(k>=1&&k<=3)op.enter(k,i);
 }
 function land(n){
   assert.equal(goal,destination(n));
   if(reduced){assert.equal(u,goal);return}
   assert.ok(active);
   for(let i=0;i<1500&&!flying.done;i++)u=flying.advance(1/60);
   assert.ok(flying.done);assert.equal(u,destination(n));
 }
 for(let k=1;k<stops.length;k++){
   const n=[0,content.projects.length,content.services.length,3,1,1][k];
   const services=k===3?content.services.length:1;
   for(let j=0;j<services;j++){
     if(k===3)op.enter(2,j);
     for(let i=0;i<n;i++){
       at(k,i);progress(-1);
       if(k===2&&i>0){
         assert.equal(state.svc,i-1);assert.equal(active,false);assert.equal(goal,stops[2]);
       }else land(k===1?'engineering':k-1);
       count++;
       if(k<=3){
         at(k,i);progress(1);
         if(i<n-1){assert.equal(active,false);assert.equal([null,state.index,state.svc,state.level][k],i+1)}
         else land(k+1);
       }
     }
   }
 }
 // Bind the actual wheel handler, including momentum filtering.
 bind();
 const wheel=(deltaY)=>window.wheel({deltaY,deltaX:0,deltaMode:0,preventDefault(){}});
 // Exercise complete forward and reverse service runs with wheel momentum.
 at(2);
 for(const dir of [1,-1]){
   for(let j=1;j<content.services.length;j++){
     const expected=state.svc+dir;
     for(let i=0;i<12;i++){wheel(dir*96);tick(2)}
     tick(90);
     assert.equal(state.svc,expected);
     assert.equal(u,stops[2]);assert.equal(active,false);
   }
 }
 wheel(-120);land(1);
 at(2,content.services.length-1);wheel(120);land(3);
 at(0);wheel(2400);tick(120);assert.ok(u>0&&u<gate);assert.equal(active,false);
 const initial=u;tick(1200);assert.equal(u,initial);
 wheel(-80);tick(120);assert.ok(u<initial);assert.equal(active,false);
 at(0);
 for(let i=0;i<9;i++){progress(1);tick(90)}
 assert.ok(Math.abs(u-.414)<.0001);assert.equal(active,false);
 const split=u;tick(1200);assert.equal(u,split);
 wheel(200);tick(reduced?1:30);
 if(!reduced){
   assert.ok(active);assert.equal(goal,vista);
   const value=u;freeze();assert.ok(interrupted);tick(200);assert.equal(u,value);resume();
 }
 for(let i=0;i<590;i++){wheel(86);tick()}
 assert.equal(u,vista);assert.equal(active,false);assert.equal(goal,vista);
 tick(3600);assert.equal(u,vista);
 wheel(100);land(1);
 at(0);scrub(.42);release(1);tick(300);assert.equal(u,.42);assert.equal(active,false);
 scrub(.53);release(1);tick(600);assert.equal(u,vista);
 progress(-1);land('split');
 // A long wheel burst must never consume both return stops or start manual
 // movement on arrival. Only fresh input may advance beyond each one.
 at(1,6);
 for(const dest of [vista,splitLogo]){
    for(let i=0;i<600;i++){
       const prev=u;wheel(-120);tick();
       assert.ok(u<=prev&&u>=dest);
    }
    assert.equal(u,dest);assert.equal(goal,dest);assert.equal(active,false);
    tick(3600);assert.equal(u,dest);assert.equal(goal,dest)
 }
 assert.ok(manual());
 wheel(-90);tick(120);
 assert.ok(u>0&&u<splitLogo&&!active);
 const after=u;tick(3600);assert.equal(u,after);
 wheel(32);tick(120);assert.ok(u>after&&u<gate&&!active);
 for(let i=0;i<10;i++){wheel(-120);tick(75)}
 assert.equal(u,0);assert.ok(manual());
 at(1);scrub(1.2);release(-1);tick(400);assert.equal(u,vista);
 scrub(.75);release(-1);tick(600);assert.equal(u,splitLogo);
 progress(-1);tick(120);assert.ok(u<splitLogo&&u>0&&!active);
 progress(1);tick(120);assert.equal(u,splitLogo);assert.ok(!active);
 progress(1);tick(660);assert.equal(u,vista);
 if(!reduced){
    at(0);follow(gate);tick(180);
    assert.ok(u>gate&&u<vista);progress(-1);land('split')
 }
 console.log('Both crossings, momentum, 60-second holds, fresh scroll, manual return and re-entry passed.');
 console.log(count,'return navigation cases passed, including bidirectional Services. Reduced motion',reduced);
}
verify();`;
const result=esbuild.buildSync({stdin:{contents:source+checks,resolveDir:__dirname},bundle:true,platform:'browser',write:false});
const run=new Function('document','window','matchMedia','history','location','assert','content','innerWidth','innerHeight','performance',result.outputFiles[0].text);
for(const reduced of [false,true])run(doc,{addEventListener(name,handler){this[name]=handler}},()=>({matches:reduced}),{replaceState(){}},{hash:'',pathname:'/'},assert,content,1280,720,{});
