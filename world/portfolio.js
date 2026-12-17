const $=q=>document.querySelector(q);
const id=n=>String(n).padStart(2,'0');
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const mod=(v,n)=>((v%n)+n)%n;
const arrow='<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true"><path d="M4 16 16 4M4 4H16V16"/></svg>';
const down='<svg width="16" height="10" viewBox="0 0 16 10" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m1 1 7 7 7-7"/></svg>';
const btn=(attr,label,cl='subtle')=>'<button '+attr+' class="'+cl+'">'+label+'</button>';
const open=(name,label,cl)=>btn('data-open="'+name+'"',label,cl);
const link=(target,label,cl='subtle')=>'<a target="_blank" rel="noopener noreferrer" class="'+cl+'" href="'+esc(target)+'">'+label+arrow+'</a>';
const go=(n,label,cl='subtle')=>btn('data-go="'+n+'"',label,cl);
const list=items=>'<ul>'+items.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul>';
const heading=(k,title)=>'<div class="small">'+esc(k)+'</div><h2 id="sheetTitle">'+esc(title)+'</h2>';
const row=(k,context,title,desc='',trailing='→')=>btn(k,context+'<span><b>'+esc(title)+'</b>'+(desc?'<em>'+esc(desc)+'</em>':'')+'</span><strong>'+esc(trailing)+'</strong>','row');
const toggle=(type,values,index)=>'<div class="'+type+'">'+values.map((v,i)=>btn('aria-pressed="'+(index===i)+'" data-'+type+'="'+i+'"',v,'')).join('')+'</div>';
const faq=items=>items.map(f=>'<details><summary>'+esc(f.question)+'</summary><p>'+esc(f.answer)+'</p></details>').join('');
const chapters=['Origin','Work','Services','Pricing','About','Contact'];
const titles=['Landing pages','Frontend development','Business websites','Frontend revamp','UI/UX design','API development','Web apps & SaaS','Performance tuning','Product MVPs'];
const blurb=[
 'Give one offer a clear story and a short path to a signup, enquiry or sale.',
 'Move from design files to responsive React and Next.js interfaces, including the states between screens.',
 'Show what you do, let visitors compare services and make it easy to request a quote.',
 'Keep the product running while I replace slow, inconsistent or hard-to-use screens.',
 'Find where people get stuck and redesign the flow, from the first screen to the final action.',
 'Connect your interface to reliable data, authentication and third-party services.',
 'Bring customer accounts, dashboards and business workflows into one working product.',
 'Find slow routes, heavy assets and layout shifts, then measure what the fixes change.',
 'Choose one workflow that tests your idea and put it in the hands of real users.'
];
const prevNext=(type,sign)=>btn('data-'+type+'="'+sign+'" aria-label="'+(sign===1?'Next':'Previous')+' '+type+'"','<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65"><path d="'+(sign===1?'M2 10H18M11 3l7 7-7 7':'M18 10H2M9 3l-7 7 7 7')+'"/></svg>','arrow '+(sign===1?'next':'prev'));
const small=s=>'<div class="small">'+esc(s)+'</div>';
export function portfolio(c,state,move,stopMotion,redraw){
 const {site,projects,services,faq:common,experience,articles,steps}=c;
 const modal=$('#drawer'),paper=$('#sheet'),block=$('#stop');
 let focus=null,stack=[],page='',at=-1,service=0,tier=0,currency=0,draft='',chosen=false;
 const plan=()=>services[service].packages[tier];
 const cost=s=>(s[(s.startingPriceUSD?'startingPrice':'price')+(currency?'INR':'USD')]||'Custom').replace('INR ','₹');
 const choice=()=>toggle('money',['USD','INR'],currency);
 const img=p=>'<img src="'+esc(p.image)+'" alt="'+esc(p.alt)+'">';
 const projRow=i=>row('data-select="'+i+'"',img(projects[i]),projects[i].title,projects[i].status+' · '+projects[i].role);
 const servicesList=target=>services.map((s,i)=>row('data-'+target+'="'+i+'"','<i>'+id(i+1)+'</i>',titles[i],s.typicalTimeline,'From '+cost(s))).join('');
 const reading=()=>articles.map((a,i)=>row('data-open="article'+i+'"','',a.title,a.readingTime)).join('');
 const booking=()=>link(site.bookingUrl,'Book a call','primary');
 function brief(){return 'Hi Arun,\n\n'+(chosen?'I’m interested in '+titles[service]+' ('+plan().name+', '+cost(plan())+', '+plan().timeline+').\n\n':'')+(draft.trim()||'I’d like to discuss a project.')+'\n\nCould we discuss scope, availability and next steps?'}
 function setTier(i){tier=i;state.level=i;chosen=true}
 function setService(i){service=i;state.svc=i;setTier(0)}
 const series=(k)=>[null,[mod(state.index,projects.length),projects.length,'project'],[service,services.length,'service'],[tier,3,'package']][k];
 function hint(k){
   const [i,n,label]=series(k);
   const verb=matchMedia('(pointer:coarse)').matches||innerWidth<660?'Swipe up':'Scroll down';
   return '<div class="sequence" aria-hidden="true"><span class="ticks">'+Array.from({length:n},(_,j)=>'<i class="'+(i===j?'on':'')+'"></i>').join('')+'</span><span>'+verb+' for '+(i<n-1?'next '+label:chapters[k+1])+'</span></div>'
 }
 function updateHint(){
   const old=block.querySelector('.sequence');
   if(old&&at>=1&&at<=3)old.outerHTML=hint(at);
 }
 function hasStep(k,d){const [i,n]=series(k);return d>0?i<n-1:i>0}
 function enter(k,i){if(k===1)state.index=i;else if(k===2)setService(i);else if(k===3)setTier(i);refresh();redraw()}
 function refresh(){
    const s=services[service],p=projects[mod(state.index,projects.length)],pkg=plan();
    const pos=mod(state.index,projects.length)+1;
    if(at<1){block.innerHTML='';return}
    block.setAttribute('aria-label',chapters[at]);
    const texts=[
     '',
     `<div class="workView">${prevNext('project',-1)}
       ${small(id(pos)+' / '+projects.length+'    ·    '+p.category)}
       <h2>${esc(p.title)}</h2>
       <div class="actions">${open('case','View project '+arrow,'primary')}${open('work','All work ('+projects.length+')')}</div>
       ${prevNext('project',1)}</div>`,
     `<div class="side"><div class="sub">${small('Services   '+id(service+1)+' / 09')}<div class="pair">${prevNext('service',-1)}${prevNext('service',1)}</div></div>
       <h2>${titles[service]}</h2><p>${blurb[service]}</p>
       <div class="meta">From <b>${esc(cost(s))}</b> &nbsp; · &nbsp; ${esc(s.typicalTimeline)}</div>
       <div class="actions">${open('detail','What’s included '+arrow,'primary')}${open('services','All services')}</div></div>`,
     `<div class="side prices"><div class="small">Choose a package</div>${open('select',titles[service]+' '+down,'priceTitle')}
       <div class="switch">${toggle('choices',['01','02','03'],tier)}${choice()}</div>
       <div class="priceName">${esc(pkg.name)}</div><h2 class="${cost(pkg).length>10?'long':''}">${esc(cost(pkg))}</h2>
       <p>${esc(pkg.timeline)} · ${pkg.priceUSD==='Custom'?'Quoted to scope':'Starting price'}</p>
       <div class="actions">${open('quote','Package details '+arrow,'primary')}${open('compare','Compare all three')}</div></div>`,
     `<div class="side"><div class="sub">${small('About the engineer')}</div><h2>Hi, I’m Arun.</h2>
       <p>I design and build websites and software. My work spans healthcare, music tools, SaaS dashboards and holographic experiences.</p>
       <div class="actions">${open('experience','My experience '+arrow,'primary')}${open('process','How I work')}</div>
       <div class="extra">${open('writing','Writing')}${link(site.github,'GitHub')}${link(site.linkedin,'LinkedIn')}</div></div>`,
     `<div class="finish"><h2>Let’s build together.</h2><p>Tell me what you have in mind, or book a 30-minute call.</p><div class="actions">${open('brief','Start a project '+arrow,'primary')}${link(site.bookingUrl,'Book a call')}</div></div>`
    ];
    block.innerHTML=(texts[at]||'')+(at>=1&&at<=3?hint(at):'');
 }
 const serviceNum=slug=>services.findIndex(s=>s.slug===slug);
 function content(key){
   const s=services[service],p=projects[mod(state.index,projects.length)],pkg=plan();
   switch(key){
     case 'index':return heading('Arun Acharya','Explore')+chapters.map((name,i)=>btn('data-go="'+i+'"','<i>'+id(i+1)+'</i><b>'+name+'</b><strong>↗</strong>','row index')).join('')+
      '<h3>More to explore</h3><div class="group">'+open('work','All projects')+open('services','All services')+open('experience','Experience')+open('process','Process')+open('writing','Writing')+open('faq','FAQs')+open('library','Resources')+link('/','Classic portfolio')+'</div><div class="actions">'+booking()+open('brief','Start a project')+'</div>';
     case 'work':return heading('Portfolio','All projects')+projects.map((p,i)=>projRow(i)).join('')+'<h3>Other explorations</h3>'+link(experience.find(e=>e.product==='Delphos').externalUrl,'Delphos · AI avatar presentation');
     case 'case':{
       const i=serviceNum(p.services[0]);
       return heading(p.status+'   /   '+p.role,p.title)+img(p).replace('<img','<img class="full"')+
       '<p>'+esc(p.contributionSummary)+'</p><div class="actions">'+link(p.href,'Full case study','primary')+(p.url?link(p.url,p.status.includes('Demo')?'Open demo':'Visit site'):'')+'</div>'+
       '<h3>The brief</h3><p>'+esc(p.problem)+'</p><h3>What I delivered</h3>'+list(p.outcomes)+'<h3>Tools</h3><p>'+esc(p.stack.join(' · '))+'</p>'+
       (p.evidenceNote?'<p class="hint">'+esc(p.evidenceNote)+'</p>':'')+
       '<h3>Planning something similar?</h3><div class="actions">'+btn('data-pricing="'+i+'"','Explore pricing for this service','primary')+open('work','Other projects')+'</div>';
     }
     case 'services':case 'select':return heading('From a single page to a full product',key==='services'?'All services':'Choose a service')+choice()+servicesList(key==='services'?'picksvc':'pricing')+'<div class="actions">'+link('/packages/seo-engineering','SEO engineering')+link('/services','Service guide')+'</div>';
     case 'detail':return heading('From '+cost(s)+'   ·   '+s.typicalTimeline,titles[service])+'<p>'+esc(s.heroDescription)+'</p><div class="actions">'+btn('data-pricing="'+service+'"','Explore pricing','primary')+link('/services/'+s.slug,'Full service')+'</div><h3>What’s included</h3>'+list(s.includes)+'<h3>Related work</h3>'+s.work.map(slug=>projRow(projects.findIndex(p=>p.slug===slug))).join('')+'<h3>Questions</h3>'+faq(s.faqs);
     case 'quote':return heading(titles[service],pkg.name)+choice()+'<p class="cost">'+esc(cost(pkg))+'</p><p>'+esc(pkg.timeline)+' · '+esc(pkg.summary)+'</p>'+list(pkg.features)+'<div class="actions">'+open('brief','Start a project','primary')+open('compare','Compare all three')+'</div><h3>Working together</h3>'+list(s.engagementNotes)+link('/services/'+s.slug,'View service details');
     case 'compare':return heading('Compare packages',titles[service])+choice()+s.packages.map((q,i)=>'<h3>'+esc(q.name)+' · '+esc(cost(q))+'</h3><p>'+esc(q.timeline)+' · '+esc(q.summary)+'</p>'+list(q.features)+btn('data-choose="'+i+'"','Choose '+esc(q.name),'primary')).join('')+'<div class="actions">'+open('select','Other services')+link('/tools/website-cost-planner','Cost planner')+'</div>';
     case 'experience':return heading('Roles & contributions','Experience')+'<p>'+esc(site.description)+'</p>'+experience.map(e=>'<details><summary>'+esc(e.product)+'<br><span class="hint">'+esc(e.role)+(e.period?' · '+esc(e.period):'')+'</span></summary><p>'+esc(e.company)+' · '+esc(e.context)+'</p><p>'+esc(e.summary)+'</p>'+list(e.highlights)+(e.workSlug?btn('data-select="'+projects.findIndex(p=>p.slug===e.workSlug)+'"','View project →'):link(e.externalUrl,'Visit exploration'))+'</details>').join('')+'<div class="actions">'+open('process','My process','primary')+link('/about','About me')+link('/experience','All experience')+'</div>';
     case 'process':return heading('Working together','My process')+steps.map(x=>'<h3>'+esc(x.step)+' / '+esc(x.title)+'</h3><p>'+esc(x.copy)+'</p>').join('')+'<div class="actions">'+open('brief','Discuss a project','primary')+link('/process','Process details')+'</div>';
     case 'writing':return heading('Articles & guides','Writing')+reading()+'<div class="actions">'+link('/blog','All writing')+link('/blog/author/arun-acharya','Author profile')+'</div>';
     case 'faq':return heading('Project questions','FAQs')+faq(common)+'<div class="actions">'+open('brief','Ask a question','primary')+link('/faq','FAQ page')+'</div>';
     case 'library':return heading('Portfolio index','Resources')+'<div class="group">'+[['Work','/work'],['Packages','/packages'],['SEO engineering','/packages/seo-engineering'],['Pricing','/pricing'],['Cost planner','/tools/website-cost-planner'],['Locations','/locations'],['Resource library','/resources'],['Contact','/contact'],['GitHub',site.github],['LinkedIn',site.linkedin],['Privacy','/privacy']].map(([name,path])=>link(path,name)).join('')+'</div><h3>Project guides</h3>'+reading();
     case 'brief':return heading('Direct to Arun','Start a project')+
       '<label for="briefService">Project type</label><select id="briefService"><option value="-1">I’m still deciding</option>'+services.map((s,i)=>'<option value="'+i+'" '+(chosen&&i===service?'selected':'')+'>'+titles[i]+'</option>').join('')+'</select>'+
       (chosen?'<label for="briefTier">Package and starting price</label><select id="briefTier">'+s.packages.map((q,i)=>'<option value="'+i+'" '+(tier===i?'selected':'')+'>'+esc(q.name+' · '+cost(q))+'</option>').join('')+'</select>':'')+
       '<label for="note">Your idea, timeline and budget</label><textarea id="note" maxlength="1400" placeholder="I’m building…">'+esc(draft)+'</textarea><div class="actions"><a id="send" class="primary" href="mailto:'+site.email+'?subject=Project%20enquiry&body='+encodeURIComponent(brief())+'">Open email '+arrow+'</a>'+btn('id="copy"','Copy brief')+'</div><p class="hint" id="feedback" role="status">Review the draft in your email app before sending. You can also reach me at '+site.email+'.</p><div class="actions">'+link(site.bookingUrl,'Book a 30-minute call')+link('/contact','Website form')+'</div>';
     default:if(key.startsWith('article')){const x=articles[Number(key.slice(7))];return heading(x.category+' · '+x.readingTime,x.title)+'<p>'+esc(x.summary)+'</p><div class="actions">'+link('/blog/'+x.slug,'Read article','primary')+open('writing','All articles')+'</div>'}
   }
 }

 function panel(key,save=true,keepScroll=false){
    stopMotion();
    if(!modal.open){focus=document.activeElement;stack=[]}
    else if(save&&page!==key)stack.push({page,scroll:modal.scrollTop,index:state.index,service,tier,chosen});
    page=key;
    let y=keepScroll?modal.scrollTop:0;
    if(key==='quote'||key==='compare')chosen=true;
    paper.innerHTML=content(key);$('#back').hidden=!stack.length;
    if(!modal.open)modal.showModal();
    modal.scrollTop=y;
    if(!keepScroll)$('#dismiss').focus({preventScroll:true});
 }
 function close(){if(modal.open)modal.close()}
 modal.onclose=()=>{stack=[];focus?.focus({preventScroll:true});redraw()};
 modal.addEventListener('click',e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)close()});
 $('#dismiss').onclick=close;
 $('#back').onclick=()=>{
   let item=stack.pop();if(!item)return close();
   state.index=item.index;setService(item.service);setTier(item.tier);chosen=item.chosen;
   panel(item.page,false);modal.scrollTop=item.scroll;refresh();redraw()
 };
 paper.addEventListener('input',e=>{
   if(e.target.id==='note'){draft=e.target.value;$('#send').href='mailto:'+site.email+'?subject=Project%20enquiry&body='+encodeURIComponent(brief())}
 });
 paper.addEventListener('change',e=>{
   if(e.target.id==='briefService'){if(e.target.value==='-1')chosen=false;else setService(+e.target.value)}
   else if(e.target.id==='briefTier')setTier(+e.target.value);else return;
   panel('brief',false,true);refresh();redraw()
 });
 function change(k,dir){
   if(k===1)state.index+=dir;
   if(k===2)setService(mod(service+dir,services.length));
   if(k===3)setTier(mod(tier+dir,3));
   refresh();redraw();
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const parts=block.querySelectorAll('h2,.side p,.side .meta,.priceName,.workView .small');
    parts.forEach((el,i)=>el.animate([
      {transform:'translate3d(0,'+dir*14+'px,0)',opacity:0},
      {transform:'translate3d(0,0,0)',opacity:1}
    ],{duration:760,delay:180+i*55,fill:'backwards',easing:'cubic-bezier(.16,.74,.24,1)'}))
   }
 }
 function pick(i){
   const n=projects.length;
   if(i===mod(state.index,n))panel('case');
   else change(1,mod(i-state.index+n/2,n)-n/2);
 }
 document.addEventListener('click',async e=>{
   const b=e.target.closest('button');if(!b)return;
   const d=b.dataset;
   if('go'in d){close();move(+d.go)}
   if(d.open)panel(d.open);
   if(d.project)change(1,+d.project);
   if(d.service)change(2,+d.service);
   if('choices'in d){setTier(+d.choices);refresh();redraw()}
   if('money'in d){currency=+d.money;refresh();if(modal.open)panel(page,false,true);redraw()}
   if('select'in d){close();state.index=+d.select;refresh();move(1)}
   if('picksvc'in d){setService(+d.picksvc);close();refresh();move(2)}
   if('pricing'in d){setService(+d.pricing);close();refresh();move(3)}
   if('choose'in d){setTier(+d.choose);panel('quote');refresh();redraw()}
   if(b.id==='copy'){
     try{await navigator.clipboard.writeText(brief());$('#feedback').textContent='Brief copied. Paste it into your message to '+site.email+'.'}
     catch{const ta=document.createElement('textarea');ta.readOnly=true;ta.value=brief();ta.setAttribute('aria-label','Brief to copy');$('#feedback').replaceChildren('Copy this draft to your clipboard.',ta);ta.select()}
   }
 });
 function present(k,visible,opacity){
   if(k!==at){at=k;refresh()}
   block.hidden=k<1;block.style.opacity=opacity;
   block.inert=!visible;block.classList.toggle('live',visible);
   $('#shade').style.opacity=(k>=2&&k<=4)?opacity:0;
 }
 return {present,panel,pick,change,modal,hasStep,enter,updateHint};
}
