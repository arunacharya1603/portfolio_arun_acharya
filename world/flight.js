// Positions in the Blender camera take. The close-up is at .42 and the
// Engineering vista sits just past the bend, before any gallery screens.
// Return short of the forward trigger so the camera can rest here indefinitely.
export const splitLogo=.42, gate=.46, vista=1.044;
export const approach=(base,amount)=>Math.max(0,Math.min(gate,base+amount));

// Use the same easing in both directions and finish at rest at either stop.
function crossing(start,end,speed){
 const direction=Math.sign(end-start),distance=Math.abs(end-start),rate=1/11.9;
 const initial=Math.max(0,Math.min(rate*1.75,direction*speed));
 const ramp=Math.min(.52,distance/(rate*3)),brake=Math.min(.86,distance/(rate*2));
 const seconds=distance/rate+.5*brake+.5*ramp*(1-initial/rate);
 let elapsed=0;
 return {
   direction,end,velocity:direction*initial,done:false,
   advance(dt){
     elapsed=Math.min(seconds,elapsed+dt);
     const up=Math.min(elapsed,ramp),down=Math.max(0,elapsed-(seconds-brake));
     this.done=elapsed>=seconds;
     this.velocity=direction*(initial+(rate-initial)*up/ramp-rate*down/brake);
     const path=rate*elapsed+(initial-rate)*up*(1-up/(2*ramp))-rate*down*down/(2*brake);
     return this.done?end:start+direction*path;
   }
 }
}

// The Blender take already eases at the logo, river reveal and Work.
export function flight(start,end,work,route=true,speed=0){
 if(start!==end&&(end===vista||end===splitLogo))return crossing(start,end,speed);
 const distance=Math.abs(end-start);
 const direction=Math.sign(end-start);
 const passage=route&&start<=work&&end<=work;
 const duration=passage?Math.max(.75,distance*11.9):route||distance<.47?Math.min(4.7,Math.max(1.1,10*distance)):Math.min(2.1,Math.max(.8,distance*2.65));
 const ramp=passage&&start>0&&start<work?Math.min(.54,duration*.35):0;
 const seconds=duration+ramp*.5;
 const rate=direction*distance/duration;
 // A small, bounded braking distance keeps a deliberate reversal continuous.
 const momentum=speed*direction<0?Math.sign(speed)*Math.min(Math.abs(speed),.24,distance/.32):0;
 let elapsed=0,previous=start;
 return {
    direction,end,velocity:speed,done:false,
    advance(dt){
       elapsed=Math.min(seconds,elapsed+dt);
       const t=elapsed/seconds;
       let next;
       if(passage){
         const travel=elapsed<ramp?elapsed*elapsed/(2*ramp):elapsed-ramp*.5;
         next=start+rate*travel;
       }else next=start+(end-start)*t*t*(3-2*t);
       const tail=Math.max(0,1-elapsed/Math.min(.65,seconds));
       next+=momentum*elapsed*tail*tail;
       this.done=elapsed>=seconds;
       if(this.done)next=end;
       this.velocity=dt>0?(next-previous)/dt:0;
       previous=next;
       return next;
    }
 }
}
// When releasing the filmstrip, snap only within a small window of a rest.
// Releasing anywhere else coasts to the next chapter in the drag direction.
export function landing(stops,x,direction){
 const close=stops.findIndex(k=>Math.abs(k-x)<.018);
 if(close>=0)return close;
 const next=stops.findIndex(k=>k>x);
 if(next<0)return stops.length-1;
 return Math.max(0,direction>0?next:next-1);
}
