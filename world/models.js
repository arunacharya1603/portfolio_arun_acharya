import * as T from 'three';
const {cos,sin,PI}=Math, TAU=2*PI;

// The seven models share the same enamel shader, metals and edge highlights
// as the pen-tool artboard and API processor.
export function serviceModels(kit){
 const {geo,plain,sub,solid,slab,disk,loop,rect,batch,azure,cyan,lilac,glow}=kit;
 // A wider light source on larger faces keeps the enamel readable at glancing angles.
 const enamel=(rgb,shine)=>kit.enamel(rgb,shine,1);
 const chrome=enamel(0x3b507a,.99),pearl=enamel(0xa9bdd8,.48),blue=enamel(0x18298d,.81);
 const ink=enamel(0x060e21,.27),glass=enamel(0x0f2051,.53);
 const gold=enamel(0xff9429,.55),coral=enamel(0xea412f,.51);
 const mint=plain(0x37eeb1),warm=plain(0xffac45),pink=plain(0xff5386),ivory=plain(0xffe6b4);
 const indigo=enamel(0x4624ac,.72),slate=plain(0x415073);
 const box=(g,w,h,d,m,x,y,z)=>geo(g,new T.BoxGeometry(w,h,d),m,x,y,z);
 function shape(points){
   const p=new T.Shape();p.moveTo(...points[0]);
   for(const a of points.slice(1))p.lineTo(...a);
   p.closePath();return p;
 }
 function badge(g,w,h,r,m,x,y,z){
   return geo(g,new T.ShapeGeometry(rect(w,h,r),5),m,x,y,z)
 }
 function sparkle(g,x,y,z,r,m){
   const tips=[];
   for(let i=0;i<8;i++){
     const f=i%2?r*.27:r;
     tips.push([f*cos(i*PI/4),f*sin(i*PI/4)])
   }
   return solid(g,shape(tips),.022,m,x,y,z,.004)
 }
 function frame(g,w,h,r=.19){
   slab(g,w,h,r,.156,chrome,0,0,-.058,.037);
   slab(g,w-.006,h-.006,r,.018,pearl,0,0,.057,.011);
   slab(g,w-.052,h-.052,r-.018,.047,ink,0,0,.077,.018);
 }
 function browser(g,w,h){
   frame(g,w,h);
   const top=h/2-.184;
   [pink,warm,mint].forEach((m,i)=>disk(g,.036,m,.211-w/2+i*.125,top,.135));
   badge(g,w*.375,.108,.05,glass,0,top,.127);
   badge(g,w*.18,.024,.01,slate,0,top,.138);
   for(const y of [-.037,.037])badge(g,.176,.025,.01,pearl,w/2-.239,top+y,.131)
 }
 function panelShader(body,uniforms={}){
   return new T.ShaderMaterial({uniforms,vertexShader:`
      varying vec2 xy;
      void main(){xy=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,fragmentShader:'varying vec2 xy;\n'+body})
 }
 function landing(g){
   // A physical cut-paper landscape breaks through the edge of the viewport.
   const page=sub(g,-.08,.055,0);
   browser(page,3.34,2.31);
   const sky=panelShader(`
    void main(){
      float t=clamp((xy.y+.84)*.62,0.,1.);
      vec3 haze=mix(vec3(1.,.25,.13),vec3(.41,.115,.65),smoothstep(.18,.68,t));
      haze=mix(haze,vec3(.063,.072,.33),smoothstep(.52,1.,t));
      haze+=vec3(.55,.17,.045)*exp(-2.5*length(xy-vec2(.78,.11)));
      gl_FragColor=vec4(mix(vec3(.021,.039,.134),haze,smoothstep(-1.32,1.1,xy.x)),1.);
    }`);
   badge(page,3.156,1.88,.118,sky,0,-.122,.126);
   const sun=sub(page,.755,.027,.188);
   disk(sun,.513,coral,0,0,0,.043);
   geo(sun,new T.CircleGeometry(.484,64),panelShader(`
     void main(){
       vec3 a=mix(vec3(1.,.23,.12),vec3(1.,.84,.42),smoothstep(-.43,.4,xy.y));
       gl_FragColor=vec4(a,1.);
     }`),0,0,.026);
   batch(sun);
   const ridges=[
     [[-.61,-.52],[.21,.124],[.423,-.019],[.70,.147],[1.03,-.049],[1.404,.29],[1.56,.18]],
     [[-.84,-.625],[-.21,-.426],[.08,-.541],[.46,-.217],[.756,-.361],[1.154,.053],[1.56,-.32]],
     [[-1.55,-.703],[-.963,-.57],[-.48,-.68],[.176,-.41],[.553,-.515],[1.56,-.326]]
   ];
   const cuts=ridges.map((pts,i)=>{
     const depth=.25+i*.083;
     const path=shape([...pts,[1.56,-.972],[1.49,-1.035],[pts[0][0]+.08,-1.035],[pts[0][0],-.968]]);
     const cut=sub(page,0,0,depth);
     solid(cut,path,.05,[indigo,blue,glass][i],0,0,0,.009);
     const l=pts[i===2?3:i===1?5:1];
     const [x,y]=l;
     solid(cut,shape([[x,y-.023],[x+.158,y-.159],[x+.02,y-.116],[x-.086,y-.148]]),.007,
       [pink,lilac,azure][i],0,0,.034,0);
     batch(cut);return cut
   });
   sparkle(page,1.319,.555,.18,.073,ivory);sparkle(page,.165,.391,.18,.043,glow);
   disk(page,.018,glow,1.12,.482,.17);
   // Heading, caption and primary action.
   badge(page,.942,.145,.03,glow,-.856,.277,.19);
   badge(page,.64,.137,.03,glow,-1.005,.065,.19);
   badge(page,.795,.05,.023,cyan,-.93,-.172,.19);
   badge(page,.52,.05,.023,slate,-1.066,-.28,.19);
   batch(page);
   const action=sub(g,.885,-.883,.58);
   slab(action,1.236,.503,.24,.098,ink,0,0,-.043,.024);
   slab(action,1.181,.447,.217,.063,blue,0,0,.045,.025);
   slab(action,1.135,.404,.194,.031,azure,0,0,.093,.011);
   const arrow=sub(action,0,0,.134);
   solid(arrow,shape([[-.275,.029],[.14,.029],[.041,.135],[.13,.135],[.271,0],[.13,-.135],[.041,-.135],[.14,-.029],[-.275,-.029]]),.03,glow,0,0,0,.005);
   batch(action);
   return t=>{
     sun.position.y=.047+.117*sin(t*.77);
     cuts.forEach((a,i)=>a.position.z=.25+.083*i+.023*cos(t*.86+i*.82));
     action.position.z=.61+.075*cos(t*1.29);
     arrow.position.x=.085*sin(t*2.08);
   }
 }
 function frontend(g){
   const lid=sub(g,0,-.57,-.29),editor=sub(lid,0,.99,0);
   frame(editor,3.035,1.97,.145);
   disk(editor,.025,azure,0,.897,.13);
   badge(editor,2.852,1.672,.063,glass,0,-.031,.128);
   const rail=plain(0x0b1031);
   badge(editor,.31,1.605,.05,rail,-1.249,-.03,.137);
   for(let i=0;i<5;i++)badge(editor,.126,.11,.027,i===1?cyan:slate,-1.245,.604-i*.28,.145);
   badge(editor,.78,.116,.047,blue,-.57,.636,.143);
   const code=[
     [0,.43,pink,.35,cyan,.24],[.123,.31,lilac,.519,mint,.27],
     [.202,.305,cyan,.182,ivory,.151],[.202,.164,azure,.428,pink,.35],
     [.123,.264,lilac,.256,mint,.19],[0,.206,pink,.122,pearl,.11]
   ];
   code.forEach(([x,a,m,b,n,c],i)=>{
     const y=.391-i*.168,base=-.95+x;
     let s=base;
     for(const [len,col] of [[a,m],[b,n],[c,chrome]]){
       badge(editor,len,.069,.019,col,s+len/2,y,.15);s+=len+.069
     }
   });
   batch(editor);
   const typing=sub(editor,-.955,-.648,.169);
   const cursor=box(typing,.039,.149,.018,glow,0,0,0);
   const text=box(typing,1,.068,.018,mint,0,0,0);
   const base=sub(g,0,-.982,.377);base.rotation.x=-1.02;
   frame(base,3.093,1.548,.105);
   badge(base,2.87,.825,.061,ink,0,.191,.125);
   for(let j=0;j<4;j++)for(let i=0;i<13;i++){
     const x=(i-6)*.204,y=.475-.18*j;
     const color=(j===3&&i===12)?azure:chrome;
     box(base,.176,.138,.062,color,x,y,.168);
     box(base,.139,.109,.014,glass,x,y,.202);
   }
   slab(base,.974,.372,.046,.005,chrome,0,-.466,.135,.01);
   badge(base,.923,.328,.045,glass,0,-.466,.153);
   badge(base,1.17,.025,.01,cyan,0,-.715,.14);
   batch(base);
   const tags=sub(editor,.806,-.084,.319);
   const mark=shape([[-.124,.398],[-.356,.398],[-.723,.035],[-.723,-.035],[-.356,-.398],[-.124,-.398],[-.124,-.344],[-.468,0],[-.124,.344]]);
   // Keep the triangular openings wide enough to read on a small screen.
   for(const d of [-1,1]){
     const bracket=sub(tags,.117*d,0,0);bracket.rotation.z=d===1?PI:0;
     solid(bracket,mark,.116,blue,0,0,0,.027);
     solid(bracket,mark,.026,glow,0,0,.084,.009);
     batch(bracket)
   }
   slab(tags,.127,1.079,.047,.111,indigo,0,0,.044,.032).rotation.z=-.301;
   slab(tags,.124,1.076,.046,.038,warm,0,0,.141,.014).rotation.z=-.301;
   batch(tags);
   return t=>{
     lid.rotation.x=-.125+.077*sin(t*.84);
     tags.position.z=.394+.062*cos(1.38*t);
     tags.rotation.y=.12*sin(t*.78);
     const length=.044+.79*Math.floor((.5+.5*sin(2.07*t))*12)/12;
     text.scale.x=length;text.position.x=length/2;
     cursor.position.x=length+.072;cursor.visible=sin(t*7.75)>-.53;
   }
 }
 function business(g){
   // A shop in a browser. The striped canopy projects above two window bays.
   const house=sub(g,-.085,.046,0);
   browser(house,3.117,2.308);
   slab(house,2.882,1.744,.073,.179,glass,0,-.135,.196,.032);
   slab(house,3.22,.177,.072,.447,chrome,0,-1.085,.262,.027);
   slab(house,3.08,.126,.033,.409,pearl,0,-.99,.248,.019);
   for(const x of [-1.297,1.297]){
     slab(house,.097,1.281,.032,.105,chrome,x,-.286,.332);
     box(house,.043,1.251,.025,azure,x,-.286,.397)
   }
   const pane=panelShader(`
     void main(){
       vec2 st=xy;
       float glow=exp(-2.15*length(vec2(st.x,st.y-.392)));
       float glint=smoothstep(.62,.97,cos((st.x-st.y*.51)*15.))*.046;
       gl_FragColor=vec4(vec3(.041,.072,.188)+vec3(1.,.48,.16)*glow+glint,1.);
     }`);
   slab(house,.743,1.39,.068,.089,chrome,-.689,-.247,.295);
   badge(house,.614,1.268,.043,pane,-.689,-.26,.371);
   slab(house,.312,.153,.024,.026,ink,-.715,-.023,.405,.007);
   badge(house,.188,.027,.01,ivory,-.715,-.023,.428);
   for(const sign of [-1,1])box(house,.014,.225,.014,ivory,-.715+sign*.067,.128,.398).rotation.z=sign*.63;
   slab(house,.054,.308,.024,.067,gold,-.497,-.346,.384,.009);
   slab(house,1.16,1.023,.057,.084,chrome,.484,-.156,.298);
   badge(house,1.044,.9,.044,pane,.484,-.151,.372);
   slab(house,1.266,.088,.021,.235,pearl,.484,-.703,.363);
   for(let j=0;j<3;j++){
     const x=.162+j*.313,h=[.34,.485,.273][j];
     slab(house,.207,h,.024,.085,[gold,coral,blue][j],x,-.577+h*.5,.404,.009);
     loop(house,.068,.017,ivory,x,-.579+h,.424);
   }
   for(let i=-4;i<=4;i++){
     const x=i*.333,cloth=i%2===0?coral:pearl,trim=i%2===0?warm:ivory;
     const side=new T.Shape();
     side.moveTo(.23,-.386);
     side.bezierCurveTo(.20,-.046,.14,.126,-.161,.406);
     side.lineTo(-.24,.406);side.bezierCurveTo(.035,.1,.16,-.13,.15,-.386);side.closePath();
     const rib=solid(house,side,.302,cloth,0,.433,.425,.015);
     rib.rotation.set(PI/2,PI/2,0,'ZXY');rib.position.set(x-.151,.433,.425);
     slab(house,.311,.272,.117,.069,cloth,x,.195,.834,.012);
     badge(house,.211,.023,.01,trim,x,.15,.884);
   }
   slab(house,3.018,.08,.039,.117,chrome,0,.706,.132);
   batch(house);
   // A floating location pin, with a cut-through center and a raised rim.
   const pin=sub(g,1.059,.729,.986);
   const outline=new T.Shape();
   outline.moveTo(0,-.626);outline.bezierCurveTo(-.112,-.492,-.448,-.13,-.448,.158);
   outline.absarc(0,.158,.448,PI,0,true);
   outline.bezierCurveTo(.448,-.13,.112,-.492,0,-.626);
   const hole=new T.Path();hole.absarc(0,.161,.174,0,TAU,false);outline.holes.push(hole);
   solid(pin,outline,.118,blue,0,0,0,.048);
   solid(pin,outline,.063,coral,0,0,.105,.024);
   loop(pin,.19,.026,ivory,0,.161,.154);
   batch(pin);
   return t=>{
     pin.position.y=.847+.119*sin(t*1.6);
     pin.rotation.y=-.29+.271*cos(t*1.29);
     pin.rotation.z=-.086+.083*sin(t*.94)
   }
 }
 function revamp(g){
   const monitor=sub(g,0,.05,0);
   frame(monitor,3.38,2.31,.177);
   const boundary={value:0};
   const compare=panelShader(`
    uniform float cut;
    float sdf(vec2 p,vec2 b,float r){
      vec2 a=abs(p)-b+r;
      return length(max(a,vec2(0)))+min(max(a.x,a.y),0.)-r;
    }
    float cover(float d){return 1.-smoothstep(-.008,.008,d);}
    void main(){
      vec2 p=xy;
      float a=step(cut,p.x);
      vec3 wire=vec3(.38,.5,.67);
      vec3 base=mix(vec3(.042,.069,.122),vec3(.036,.037,.185),a);
      vec3 col=base;
      // Reuse identical dimensions on both sides of the comparison.
      vec2 q=p-vec2(0.,.245);
      float hero=sdf(q,vec2(1.411,.493),.112);
      float card=cover(hero);
      float crossline=abs(abs(q.x*.325)-abs(q.y));
      float border=cover(abs(hero)-.012)+cover(crossline-.01)*card;
      col=mix(col,wire,border*(1.-a));
      float wave=.17*sin(q.x*2.5)+.058*sin(q.x*6.5);
      vec3 bg=mix(vec3(.167,.094,.87),vec3(1.,.183,.535),smoothstep(-.73,1.25,q.x+.38*q.y));
      float orb=length(q-vec2(.78,.012));
      bg+=vec3(.68,.45,.13)*(1.-smoothstep(.315,.33,orb));
      bg=mix(bg,vec3(.31,.103,.86),cover(q.y-wave+.084));
      bg=mix(bg,vec3(.122,.045,.474),cover(q.y+.264+.08*sin(q.x*4.)));
      col=mix(col,bg,card*a);
      for(int i=0;i<3;i++){
        float j=float(i);
        vec2 cell=p-vec2((j-1.)*.958,-.634);
        float tile=sdf(cell,vec2(.432,.254),.068);
        col=mix(col,wire,cover(abs(tile)-.011)*(1.-a));
        col=mix(col,vec3(.109,.136,.34),cover(tile)*a);
        vec3 key=j<1.?vec3(.15,.7,1.):j<2.?vec3(.62,.36,1.):vec3(1.,.36,.18);
        col=mix(col,mix(wire,key,a),cover(length(cell-vec2(-.236,.045))-.095));
        col=mix(col,mix(wire,vec3(.69,.76,.98),a),cover(sdf(cell-vec2(.124,.059),vec2(.192,.027),.017)));
        col=mix(col,mix(wire,vec3(.28,.49,.98),a),cover(sdf(cell-vec2(.067,-.062),vec2(.135,.021),.014)));
      }
      float head=cover(sdf(p-vec2(-1.153,.875),vec2(.241,.045),.035));
      for(int i=0;i<3;i++)head+=cover(sdf(p-vec2(.408+float(i)*.42,.875),vec2(.149,.024),.022));
      col=mix(col,mix(wire,vec3(.86,.92,1.),a),head);
      gl_FragColor=vec4(col,1.);
    }`,{cut:boundary});
   badge(monitor,3.184,2.115,.104,compare,0,0,.131);
   batch(monitor);
   const slider=sub(monitor);
   slab(slider,.055,2.426,.025,.055,glow,0,0,.184,.008);
   for(const d of [-1,1])slab(slider,.224,.094,.04,.097,pearl,0,d*1.168,.173);
   disk(slider,.364,chrome,0,0,.256,.166);
   disk(slider,.315,ink,0,0,.341,.069);
   loop(slider,.325,.018,cyan,0,0,.359);
   const arrow=shape([[-.078,0],[.042,.119],[.085,.078],[.01,0],[.085,-.078],[.042,-.119]]);
   for(const s of [-1,1])solid(slider,arrow,.042,glow,s*.131,0,.414,.009).rotation.z=s===1?PI:0;
   batch(slider);
   return t=>{boundary.value=slider.position.x=.736*sin(t*.956)}
 }
 function saas(g){
   const deck=sub(g,-.14,.08,-.145);
   frame(deck,3.205,2.38,.224);
   badge(deck,.438,2.112,.112,glass,-1.255,0,.131);
   disk(deck,.11,indigo,-1.26,.828,.153);
   disk(deck,.053,glow,-1.26,.828,.18);
   for(let i=0;i<4;i++){
     const y=.415-.321*i;
     if(i===0)badge(deck,.306,.274,.067,blue,-1.26,y,.156);
     for(const a of [-1,1])for(const b of [-1,1])
       badge(deck,.069,.065,.013,i?slate:glow,-1.26+.045*a,y+.045*b,.181)
   }
   badge(deck,1.08,.107,.041,glow,-.314,.902,.144);
   badge(deck,.52,.043,.02,slate,-.589,.744,.144);
   for(let j=0;j<3;j++){
      const y=.224-j*.383;
      badge(deck,1.84,.286,.071,glass,.033,y,.128);
      disk(deck,.075,[mint,cyan,lilac][j],-.675,y,.151);
      badge(deck,.61-j*.099,.053,.024,pearl,-.155-j*.0495,y,.156)
   }
   batch(deck);
   // Two independent raised panels with a live bar series and an exploded donut.
   const bars=sub(g,.693,.434,.316);
   frame(bars,2.092,1.437,.138);
   for(let i=0;i<3;i++)box(bars,1.73,.015,.005,slate,0,-.467+.313*i,.14);
   const cols=[];
   for(let i=0;i<7;i++){
     const x=-.758+.251*i;
     const bar=slab(bars,.155,.809,.06,.07,[indigo,blue,lilac,azure,lilac,azure,mint][i],x,0,.211,.008);
     cols.push(bar)
   }
   // Keep each changing bar outside the merged casing.
   const plot=sub(bars);
   for(const bar of cols)plot.add(bar);
   for(let i=0;i<3;i++)disk(bars,.038,[azure,cyan,mint][i],-.793+i*.142,.507,.159);
   batch(bars);
   const donut=sub(g,-.767,-.381,.38);
   disk(donut,.708,chrome,0,0,0,.158);disk(donut,.674,ink,0,0,.106,.085);
   const segments=sub(donut);
   let start=0;
   for(const [part,m] of [[.41,indigo],[.245,cyan],[.133,warm],[.212,mint]]){
     const stop=start+part*TAU-.103;
     const piece=new T.Shape();
     piece.absarc(0,0,.564,start,stop,false);
     piece.absarc(0,0,.301,stop,start,true);piece.closePath();
     solid(segments,piece,.111,m,0,0,.233,.008);
     start+=part*TAU
   }
   batch(segments);
   const tick=shape([[-.18,0],[-.127,.055],[-.041,-.03],[.127,.14],[.186,.083],[-.04,-.143]]);
   solid(donut,tick,.042,glow,0,0,.211,.007);batch(donut);
   return t=>{
      cols.forEach((o,i)=>{
         const h=.31+i*.092+.148*sin(1.57*t+i*1.64);
         o.scale.y=h/.809;o.position.y=-.471+h*.5
      });
      bars.position.z=.356+.066*sin(t*.92);bars.rotation.z=-.083+.023*cos(t*.91);
      donut.position.z=.447+.08*cos(t*.92);donut.rotation.y=.173*sin(t*.86);
      segments.rotation.z=.5+.359*sin(t*.84)
   }
 }
 function performance(g){
   // Machined stopwatch with a moving indicator and a stepped speed scale.
   const watch=sub(g,0,-.098,0);
   function face(r,h,z,m){
      geo(watch,new T.CylinderGeometry(r,r,h,80).rotateX(PI/2),m,0,0,z)
   }
   function bezel(r,d,z,m){
      geo(watch,new T.TorusGeometry(r,d,10,96),m,0,0,z)
   }
   face(1.371,.33,-.084,ink);
   face(1.392,.201,-.063,chrome);
   face(1.365,.066,.038,blue);
   face(1.335,.097,.106,chrome);
   face(1.241,.024,.156,ink);
   bezel(1.326,.071,.168,chrome);bezel(1.381,.015,.158,pearl);
   bezel(1.239,.016,.18,cyan);
   const crown=sub(watch,0,1.367,0);
   geo(crown,new T.CylinderGeometry(.154,.154,.209,24),chrome,0,.028,0);
   geo(crown,new T.CylinderGeometry(.275,.275,.213,36),chrome,0,.202,0);
   geo(crown,new T.CylinderGeometry(.243,.26,.062,36),azure,0,.322,0);
   for(let i=0;i<18;i++){
     const a=TAU*i/18;
     box(crown,.029,.167,.028,ink,.274*cos(a),.20,.274*sin(a)).rotation.y=-a
   }
   batch(crown);
   for(const d of [-1,1]){
     const a=d*.79;
     geo(watch,new T.CylinderGeometry(.157,.171,.213,24),chrome,sin(a)*1.405,cos(a)*1.405,0).rotation.z=-a;
     geo(watch,new T.CylinderGeometry(.138,.147,.048,24),d>0?warm:blue,sin(a)*1.539,cos(a)*1.539,0).rotation.z=-a
   }
   const angle=i=>PI*(1.217-1.434*i/48);
   for(let j=0;j<=48;j++){
     const a=angle(j),major=j%4===0,r=major?.921:.958;
     box(watch,major?.031:.014,major?.14:.065,.027,major?glow:slate,r*cos(a),r*sin(a),.196).rotation.z=a-PI/2;
   }
   for(let i=0;i<24;i++){
     const m=[indigo,lilac,azure,cyan,mint,warm,coral][Math.floor(i*7/24)];
     const r=new T.RingGeometry(1.058,1.174,8,1,angle((i+1)*2)+.012,PI*1.434/24-.024);
     geo(watch,r,m,0,0,.196);
   }
   bezel(.728,.009,.184,glass);
   const bolt=shape([[.039,.28],[-.202,-.038],[-.041,-.038],[-.092,-.259],[.182,.067],[.027,.067],[.146,.28]]);
   solid(watch,bolt,.045,warm,0,-.819,.224,.008);
   for(const sign of [-1,1])for(let i=0;i<3;i++)box(watch,.19-.037*i,.024,.018,slate,sign*(.484-.025*i),-.806-.081*i,.201);
   batch(watch);
   const dial=sub(watch);
   const pointer=shape([[-.076,-.321],[-.063,.11],[-.012,1.042],[.012,1.042],[.063,.11],[.076,-.321]]);
   solid(dial,pointer,.056,coral,0,0,.278,.014);
   solid(dial,pointer,.019,warm,0,0,.328,.005);
   batch(dial);
   disk(watch,.228,chrome,0,0,.34,.106);disk(watch,.162,ink,0,0,.41,.042);
   loop(watch,.16,.016,glow,0,0,.443);disk(watch,.083,azure,0,0,.452,.046);
   return t=>{
     const speed=.375+.487*(.5+.5*sin(1.35*t-.78))+.021*sin(t*4.05);
     dial.rotation.z=angle(48*speed)-PI/2
   }
 }
 function launch(g){
   const rocket=sub(g,0,.236,0);
   function shell(points,m){
      return geo(rocket,new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),48),m)
   }
   const alloy=enamel(0x91a5c6,.58),ceramic=enamel(0x182ea3,.67);
   shell([[.292,-.871],[.409,-.686],[.468,-.399],[.485,-.171],[.473,.219],[.432,.55],[.381,.767],[.349,.857]],alloy);
   shell([[.349,.854],[.304,.992],[.226,1.144],[.144,1.263],[.061,1.354],[.001,1.392]],ceramic);
   shell([[.359,.83],[.348,.875]],chrome);
   shell([[.373,.811],[.369,.836]],blue);
   shell([[.431,-.607],[.471,-.461],[.481,-.367]],ceramic);
   shell([[.478,-.339],[.482,-.317]],chrome);
   shell([[.426,-.649],[.44,-.604]],chrome);
   shell([[.298,-.905],[.39,-.756],[.422,-.671]],ink);
   shell([[.307,-1.035],[.25,-.938],[.254,-.834]],chrome);
   shell([[.315,-1.067],[.309,-1.013]],warm);
   // Swept, bevelled delta fins around the fuselage.
   const fin=new T.Shape();
   fin.moveTo(.334,-.811);fin.lineTo(.42,-.191);
   fin.bezierCurveTo(.746,-.29,.973,-.748,.939,-1.115);
   fin.quadraticCurveTo(.928,-1.223,.863,-1.135);
   fin.quadraticCurveTo(.586,-.813,.334,-.811);
   fin.closePath();
   for(const a of [0,PI,-PI/2,PI/2]){
      const vane=sub(rocket);vane.rotation.y=a;
      solid(vane,fin,.092,ceramic,0,0,0,.048);
      const stripe=shape([[.71,-.667],[.848,-.802],[.875,-.892],[.735,-.756]]);
      for(const z of [-.105,.105])solid(vane,stripe,.014,cyan,0,0,z,.002);
      batch(vane)
   }
   disk(rocket,.344,ink,0,.241,.417,.133);
   disk(rocket,.262,ink,0,.241,.478,.107);
   loop(rocket,.294,.03,pearl,0,.241,.503);
   loop(rocket,.229,.015,cyan,0,.241,.534);
   const lens=geo(rocket,new T.SphereGeometry(.219,42,24),enamel(0x081846,.82),0,.241,.511);lens.scale.z=.421;
   const glint=geo(rocket,new T.TorusGeometry(.153,.019,8,19,1.06),glow,0,.241,.588);
   glint.rotation.z=1.683;
   for(let i=0;i<9;i++){
     const a=i*TAU/9;
     disk(rocket,.014,ink,.294*cos(a),.241+.294*sin(a),.536)
   }
   batch(rocket);
   const flame=sub(rocket,0,-1.047,0);
   function jet(g,r,len,m,y,z){
      const p=[[0,-len],[r*.37,-len*.614],[r*.923,-len*.318],[r,-len*.131],[r*.797,0]];
      geo(g,new T.LatheGeometry(p.map(([x,h])=>new T.Vector2(x,h)),24),m,0,y,z)
   }
   jet(flame,.226,.967,coral,0,0);
   jet(flame,.152,.754,warm,-.012,.104);
   jet(flame,.077,.439,ivory,-.021,.201);
   batch(flame);
   const streaks=[];
   for(let j=0;j<6;j++){
      const s=j%2?1:-1,x=s*(.657+j*.133);
      const trail=slab(g,.023,.224+.106*(j%3),.011,.022,j%3===1?glow:azure,x,0,-.227,.005);
      streaks.push(trail)
   }
   const stars=[[-1.1,.87,.137],[.946,.274,.164],[-.849,-.104,.058],[.583,1.213,.079]]
    .map(([x,y,r],i)=>sparkle(g,x,y,-.18,r,i%2===0?ivory:cyan));
   return t=>{
      rocket.position.y=.254+.078*sin(1.61*t);
      rocket.rotation.y=.244*sin(.99*t);
      flame.scale.y=.86+.11*sin(11.04*t)+.043*sin(21*t);
      streaks.forEach((o,i)=>{
        const v=(i*.386+t*.594)%1;
        o.position.y=.638-v*2.375;o.scale.y=sin(PI*v)
      });
      stars.forEach((s,i)=>s.scale.setScalar(.85+.255*sin(2.48*t+i)))
   }
 }
 return {landing,frontend,business,revamp,saas,performance,launch}
}
