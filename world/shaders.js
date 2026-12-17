import {light} from './palette.js';

export const common=`
uniform float uTime,uTravel,uPower;
uniform sampler2D uGrain,uChannel;
uniform vec2 uSize;
uniform vec3 uBeacon;
varying vec3 wp,wn,lp;
const float TAU=6.2831853;
float n2(vec2 p){return texture2D(uGrain,(p+.5)/512.).x;}
float fb(vec2 p){
    mat2 m=mat2(1.66,1.23,-1.23,1.66);
    float a=.52*n2(p);p=m*p;a+=.26*n2(p);p=m*p;a+=.13*n2(p);p=m*p;a+=.065*n2(p);p=m*p;a+=.032*n2(p);return a;
}
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float stream(vec3 p){
    float x=texture2D(uChannel,vec2((.5-p.z*10.)/1024.,.5)).r*16.-8.;
    return abs(x-p.x);
}
vec3 grade(vec3 c){return c/(1.+.18*max(0.,max(c.r,max(c.g,c.b))-.86));}
vec3 aerial(vec3 c,vec3 dir,float depth){
    float g=1.-exp(-.0175*max(depth-6.,0.));
    vec3 air=mix(${light.horizon}*.72,${light.mist},exp(-9.*max(.0,dir.y)));
    return mix(c,air,g*g*.91);
}
`
export const geom=`
void main(){
    lp=position;
    wp=(modelMatrix*vec4(position,1.)).xyz;
    wn=mat3(modelMatrix)*normal;
    gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`
export const sky=`
void main(){
    vec3 d=normalize(wp-cameraPosition);
    float h=max(0.,d.y);
    float haze=exp(-5.2*h);
    float twilight=pow(max(dot(d,normalize(vec3(.23,.045,-1.))),0.),5.);
    vec3 ink=${light.zenith};
    // Hold the same night sky across chapters. The direction of the lens
    // determines how much of the glacial horizon and aurora comes into view.
    vec3 horizon=mix(${light.horizon}*.65,${light.mist}*.94,twilight);
    vec3 col=mix(ink,horizon,haze);
    col+=${light.lagoon}*.17*twilight*exp(-16.*h);
    vec2 p=d.xz/(abs(d.y)+.086);
    float cloud=fb(p*vec2(1.2,3.8)+vec2(0.,uTime*.003));
    col+=${light.ridge}*.22*(cloud-.5)*(1.-smoothstep(.2,.6,h));
    vec2 st=d.xy*vec2(490.,490.)+d.z*231.;
    vec2 id=floor(st);float star=n2(id*1.3+17.7);
    vec2 dd=fract(st)-.5;
    col+=${light.frost}*exp(-dot(dd,dd)*26.)*smoothstep(.993,.9997,star)*smoothstep(.05,.36,h)*(.63+.24*sin(uTime*.52+id.x));
    float arc=d.y-.255-.099*sin(d.x*6.1+uTime*.056)-.082*(cloud-.5);
    float curtains=fb(vec2(29.*d.x+2.*d.y-.23*uTime,1.7*d.y));
    float veil=exp(-abs(arc)*(arc<0.?35.:10.))*(.15+curtains*curtains);
    col+=mix(${light.lagoon},${light.mint},smoothstep(.0,.12,-arc))*
      (.51*veil+.11*exp(-6.*abs(arc)))*smoothstep(.01,.17,h);
    // A cool moonrise echoes the opening horizon on the return to the emblem.
    vec3 moon=normalize(vec3(.77,.23,-1.));
    float r=length(moon-d);
    float last=smoothstep(2.57,2.895,uTravel);
    col+=last*(${light.mist}*.22*exp(-4.5*h)+${light.frost}*(.39*exp(-r*4.3)+.82*(1.-smoothstep(.073,.077,r))));
    gl_FragColor=vec4(col,1.);
}`
export const terrain=`
uniform float uLayer;
void main(){
    if(wp.y<-.025)discard;
    vec3 eye=cameraPosition-wp;
    float dist=length(eye);
    vec3 v=eye/dist;
    vec3 n=normalize(wn);
    vec2 p=vec2(wp.x*.73+wp.z-.29*wp.y,wp.y*1.14-wp.x*.57+wp.z*.21);
    if(wp.x<0.)p=vec2(wp.x*-.72+wp.z+.33*wp.y,wp.y*1.23-wp.x*.32-wp.z*.21);
    p=mix(p,wp.zy,0.74);
    float st=fb(p*vec2(2.,.79)+fb(p*.56)*3.);
    vec3 detail=(texture2D(uGrain,wp.zy*.034).xyz+texture2D(uGrain,wp.xz*.041).xyz)*.5-.5;
    vec3 face=normalize(cross(dFdx(wp),dFdy(wp)));
    vec3 N=normalize(mix(n,face,.29)+detail*.39*(1.-smoothstep(12.,72.,dist)));
    float fissures=fb(p*12.+vec2(st*5.));
    vec3 l=uBeacon-wp;
    vec3 L=normalize(l);
    float point=(.09+.9*max(dot(N,L),.0))*min(1.8,125./dot(l,l));
    float depth=exp(-.012*dot(l,l));
    float rough=.33+.53*st+.29*fissures;
    float lambert=sat(dot(N,normalize(vec3(.11,.7,-1.))));
    float rim=pow(1.-sat(dot(N,v)),4.);
    float w=exp(-1.35*wp.y);
    float patina=pow(sat(.36*st+.55*fissures+.24*detail.x+.14),2.8);
    float key=pow(sat(dot(normalize(L+v),N)),16.);
    vec3 c=${light.rock}*(.55+lambert);
    c+=${light.shale}*.52*(rim*.8+lambert*.85)*rough;
    c+=${light.current}*.29*(point*(.13+patina*1.3)+key*.8*depth)*uPower;
    c+=${light.lagoon}*.25*(w*.3+.18)*max(0.,N.y)*smoothstep(.26,.73,uTravel);
    c+=${light.ridge}*.47*pow(max(0.,dot(reflect(-v,N),normalize(vec3(.29,.38,-1.)))),18.)*(.2+fissures);
    c*=.37+.64*rough;
    c+=${light.lagoon}*.49*smoothstep(.33,.62,uTravel)*exp(-.23*stream(wp)-.53*wp.y)*(.21+patina);
    c+=${light.current}*.16*smoothstep(.45,.82,uTravel)*key;
    c=mix(c,${light.shale}*.69,uLayer*.108);
    c=aerial(c,-v,dist);
    c+=${light.lagoon}*.20*exp(-.68*max(0.,wp.y))*(1.-exp(-.03*dist))*(.39+fb(wp.xz*.13+vec2(.02*uTime,0.)));
    gl_FragColor=vec4(grade(c),1.);
}`
export const alloy=`
uniform vec3 pigment;
uniform float uPiece;
void main(){
    vec3 v=normalize(cameraPosition-wp);
    vec3 n=normalize(wn);
    vec3 r=reflect(-v,n);
    float face=abs(dot(n,v));
    float rim=pow(1.-face,3.);
    float phase=lp.y*.73-lp.x*.33+uTime*.24+uPiece*1.57;
    float top=smoothstep(-3.,3.,lp.y);
    vec2 uv=vec2(lp.x*.866+lp.y*.5,lp.y*.866-lp.x*.5);
    vec2 tex=vec2(uv.x*2.+lp.z*4.,uv.y*49.);
    float brush=n2(tex*2.5)-.5;
    float side=1.-smoothstep(.48,.53,abs(lp.z));
    float bevel=smoothstep(.481,.491,abs(lp.z))*(1.-smoothstep(.527,.529,abs(lp.z)));
    float lap=pow(.5+.5*cos(phase*1.4),4.);
    float lit=.5+.5*dot(n,normalize(vec3(-.65,.72,.08)));
    float sweep=pow(sat(.5+.5*sin(r.x*4.+r.y*1.8+phase*.55)),7.);
    float gloss=.22+.62*sweep+.065*sin(phase*3.6)+.085*brush;
    float panel=smoothstep(.7,.8,fb(uv*2.));
    vec3 c=pigment*(.38+.34*lit+.31*top+.29*gloss+.05*panel)*(1.-.69*side);
    // Graded steel, glossy source reflections and a narrow brushed highlight.
    float broad=pow(sat(.5+.5*cos(3.12*r.x+.43*lp.y+.16*uTime+1.8)),2.);
    float keyLine=lp.y*.36+lp.x*.37+r.y*.34+.22*uPiece-.48*sin(.51*uTime+1.);
    float shine=exp(-8.*abs(keyLine+.12))+.15*exp(-42.*abs(keyLine+.23));
    float coarse=n2(uv*vec2(105.,366.))*.048;
    c*=.63+.35*broad+.21*top+coarse;
    c+=vec3(.082,.175,.265)*lap*(.67+.33*top);
    c+=vec3(.065,.272,.34)*shine*(1.-side);
    // A fine etched grid visible only where the light passes it.
    vec2 cell=vec2(lp.x,lp.y*1.732)*8.3;
    vec2 margin=abs(fract(cell)-.5);
    float tile=(1.-smoothstep(.424,.48,max(margin.x,margin.y)))*n2(floor(cell));
    float field=pow(sat(.5+.5*sin(.21*length(cell)+uTime*1.37)),7.);
    c+=vec3(.06,.14,.21)*field*tile*(1.-side);
    c*=1.-.33*side;
    c+=vec3(.47,.78,1.)*(.22*pow(sat(r.y+.11),4.)+.15*rim);
    c+=vec3(.39,.75,1.)*(.46+.31*lit+.31*sweep)*bevel;
    // Machined side panels and two bands of cold light embedded along the casting.
    float rail=abs(abs(lp.z)-.385);
    float seam=1.-smoothstep(.003,.009+fwidth(lp.z),rail);
    float flutes=pow(abs(sin((lp.x+lp.y)*82.)),4.);
    c+=side*(vec3(.052,.142,.42)*(.19+.55*flutes)*(.55+gloss)+vec3(.44,.87,1.)*seam);
    c+=vec3(.014,.132,.29)*exp(-6.*rail)*side;
    c+=vec3(.12,.27,.52)*smoothstep(.75,1.,top)*(.3+.7*gloss);
    c+=vec3(.04,.16,.4)*pow(sat(1.-top),4.);
    c+=vec3(.0,.10,.22)*pow(sat(1.-abs(uv.x*.94+uv.y*.29+1.7-6.*uTravel)),14.);
    gl_FragColor=vec4(grade(c),1.);
}`
export const tide=`
uniform sampler2D uMirror;
float wave(vec2 q,float t){
    q*=vec2(.94,3.65);
    vec2 a=vec2(.46*t,.29*t);
    return .46*n2(q-a)+.245*n2(q*1.96+a*1.8)+.16*n2(q*4.3-a.yx*2.2)+.09*n2(q*9.2+a*3.9)+.045*n2(q*18.4-a*4.3);
}
void main(){
    vec3 delta=cameraPosition-wp;
    float D=length(delta);vec3 V=delta/D;
    vec2 st=gl_FragCoord.xy/uSize;
    vec2 p=wp.xz;
    float t=uTime*.43;
    vec2 q=p*1.14+vec2(.7*n2(p*.68+vec2(t*.23,t*.1)),sin(p.x*.49+t)*.16);
    float dh=.024+smoothstep(4.,44.,D)*.095;
    float w=wave(q,t);
    float dx=(wave(q+vec2(dh,0.),t)-w);
    float dy=(wave(q+vec2(0.,dh*.71),t)-w);
    vec2 shiver=vec2(dx,dy)+.035*(texture2D(uGrain,p*.066+t*.003).xy-.5);
    float amp=(.4+1.52*exp(-.06*D))*smoothstep(0.,.085,V.y);
    vec2 offset=amp*vec2(-shiver.x*.42,shiver.y*.62)+vec2(.003*sin(w*53.),.0075*cos(w*36.));
    vec2 ref=clamp(vec2(1.-st.x,st.y)+offset,.003,.997);
    vec3 mirror=texture2D(uMirror,ref).rgb*.62+texture2D(uMirror,ref-.17*offset).rgb*.38;
    vec3 n=normalize(vec3(shiver.x*1.24,1.,shiver.y*1.67));
    float fres=pow(1.-sat(dot(n,V)),3.);
    float glint=pow(sat(dot(n,normalize(V+normalize(vec3(.17,.22,-1.))))),144.);
    float wavelet=smoothstep(.48,.85,w);
    vec3 ink=${light.deep};
    vec3 c=ink+mirror*vec3(.66,.78,.84)*(.48+.52*fres)*(.68+.35*w);
    vec3 toLight=uBeacon-wp;
    float sheen=pow(sat(dot(n,normalize(V+normalize(toLight)))),38.)*uPower;
    c+=${light.current}*.67*sheen*(.45+.55*wavelet);
    c+=${light.frost}*.21*glint*(.1+.9*wavelet);
    c+=${light.current}*.14*exp(-.064*dot(toLight.xz,toLight.xz))*uPower;
    c+=${light.ridge}*.245*wavelet*(.13+.69*fres);
    float lane=stream(wp);
    float light=smoothstep(.32,.61,uTravel)*smoothstep(0.,6.,-wp.z);
    c+=light*(${light.current}*.17*exp(-lane*1.15)+${light.lagoon}*.18*exp(-.50*lane))*(.25+.84*w+.36*wavelet);
    c=mix(c,${light.mist}*.62,smoothstep(23.,81.,D)*.97);
    c+=${light.mint}*.21*smoothstep(2.58,2.9,uTravel)*(.1+.44*wavelet)*(.36+.64*pow(abs(V.z),4.));
    c*=1.-.23*exp(-15.*abs(st.y-.265))*(1.-smoothstep(.035,.1,uTravel));
    gl_FragColor=vec4(grade(c),1.);
}`
export const composite=`
uniform sampler2D world;
uniform float uTime,uTravel;
uniform vec2 uSize;
varying vec2 uv0;
vec3 halo(vec2 st,float level){
   vec3 c=texture2D(world,st,level).rgb;
   return c*c*(.6+.4*c);
}
void main(){
    vec2 p=uv0-.5;
    float m=dot(p,p);
    float blur=.0007+.003*smoothstep(.33,.605,uTravel)*(1.-smoothstep(.605,.84,uTravel));
    vec3 c=texture2D(world,uv0).rgb;
    c.r=texture2D(world,uv0+blur*p).r;
    c.b=texture2D(world,uv0-blur*p).b;
    vec3 bloom=halo(uv0,2.)*.13+halo(uv0,3.4)*.15+halo(uv0,4.6)*.21+halo(uv0,5.8)*.33+halo(uv0,7.3)*.41;
    c+=bloom*vec3(.54,.82,1.);
    c=c/(1.+.52*max(c-.72,vec3(0.)));
    c*=1.-smoothstep(.025,.56,m)*.62;
    c*=.69+.31*smoothstep(0.,.29,uv0.y);
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy+floor(uTime*24.)*.13,vec2(.06711056,.00583715))));
    c+=(grain-.5)*.019;
    gl_FragColor=vec4(c,1.);
}
`
