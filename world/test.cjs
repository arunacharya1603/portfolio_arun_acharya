// Unit checks for the UI and the locally exported catalog. Does not open any links.
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
process.chdir(path.join(__dirname,'..'));
const c=require('../public/world/content.json');
const esbuild=require('esbuild');
const result=esbuild.buildSync({entryPoints:['world/portfolio.js'],bundle:true,platform:'node',write:false});
const m={exports:{}};new Function('module','exports',result.outputFiles[0].text)(m,m.exports);
const events={},nodes=new Map();
global.matchMedia=()=>({matches:false});global.innerWidth=1280;global.window={};
global.document={querySelector:id=>{
 if(!nodes.has(id))nodes.set(id,{open:false,style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},close(){this.open=false;this.onclose?.()},showModal(){this.open=true},focus(){},querySelector:()=>null});
 return nodes.get(id);
},addEventListener:(name,fn)=>events[name]=fn};
const state={index:0,svc:0,level:0},op=m.exports.portfolio(c,state,()=>{},()=>{},()=>{});
const click=async dataset=>events.click({target:{closest:()=>({dataset})}});
const html=id=>document.querySelector('#'+id).innerHTML;
const has=(id,name)=>assert.ok(html(id).includes(name.replaceAll('&','&amp;')),name+' missing on '+id);
const check=key=>{
 op.panel(key);
 const text=html('sheet');
 assert.ok(text&&!text.includes('undefined')&&!text.includes('="-1" class="row"'),key);
 assert.ok(!/data-(select|pricing)="-1"/.test(text),key+' references unknown item');
 return text;
};
(async()=>{
 let total=0;
 for(const pg of ['index','work','services','select','experience','process','writing','faq','library','brief',...c.articles.map((_,i)=>'article'+i)])check(pg);
 op.modal.close();
 for(const [n,items] of [[1,c.projects],[2,c.services]]){
   op.present(n,true,1);
   for(const [i,v] of items.entries()){
     op.enter(n,i);
     assert.equal(op.hasStep(n,-1),i>0);assert.equal(op.hasStep(n,1),i+1<items.length);
     if(n===1){has('stop',v.title);check('case');has('sheet',v.title);has('sheet',v.href);assert.ok(fs.existsSync('public'+v.image))}
     else{check('detail');has('sheet',v.slug)}
     op.modal.close()
   }
 }
 op.present(3,true,1);
 for(const [i,s] of c.services.entries()){
   await click({pricing:String(i)});
   for(const [j,p] of s.packages.entries()){
     await click({choices:String(j)});
     assert.equal(op.hasStep(3,1),j<2);assert.equal(op.hasStep(3,-1),j>0);
     for(const [k,unit] of ['USD','INR'].entries()){
       await click({money:String(k)});
       const price=p['price'+unit].replace('INR ','₹');
       has('stop',p.name);has('stop',price);has('stop',p.timeline);
       for(const name of ['compare','quote','brief']){
         const sheet=check(name);
         has('sheet',p.name);has('sheet',price);
         if(name==='brief'){
           const msg=decodeURIComponent(sheet.match(/&body=([^"]+)/)[1]);
           assert.ok(msg.includes(p.name+', '+price+', '+p.timeline),msg);
         }
       }
       op.modal.close();total++;
     }
   }
 }
 assert.equal(total,54);
 console.log(total,'price/currency pairs verified in selection, comparison, details and draft.');
 console.log(c.projects.length,'projects,',c.services.length,'services,',c.articles.length,'articles and all index panels passed.');
})().catch(e=>{console.error(e);process.exitCode=1})
