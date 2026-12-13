// The score is the clock. Subdivision follows the measured tempo between two onsets.
(() => {
 'use strict';
 const {sin,cos,PI,floor,max,min,sqrt}=Math, tau=2*PI;
 const clamp=v=>min(1,max(0,v)), ease=x=>x*x*(3-2*x);
 const seeds={me:0,cap:.12,books:.63,ice:.79,kid:.36,ball:.54};
 window.beatMotion=(t,{id='study',start=0,end=SONG.duration}={})=>{
  if(!(end>start))throw Error('Shot end must follow start');
  const b=MV.beat(t),pose=floor((t+1e-6)*15)/15,step=MV.beat(pose);
  const u=(a,z)=>clamp((t-a)/(z-a)),e=(a,z)=>ease(u(a,z));
  const arc=(a,z)=>{const x=u(a,z);return 4*x*(1-x)};
  const bump=(hit,lead=.24,tail=.43)=>e(hit-lead,hit)-e(hit,hit+tail);
  const hold=(a,z,len=.25)=>e(a-len,a)-e(z,z+len);
  const local=t-start,f=u(start,end);
  return {id,t,b,pose,step,local,start,end,u,e,arc,bump,hold,f,
   phase:b-floor(b),slip:sin(PI*b),pulse:MV.pulse(t,.15,SONG.beats),
   drift:sin(pose*2.4)+.44*sin(pose*5.1),bass:MV.env(t,'low')};
 };
 // A two-link leg is solved backwards from a planted ankle. During flight the
 // heel folds behind the runner and the opposite knee comes through first.
 function gait(cycle,walk,stairs,q,b,offset){
  const r=((cycle+(q<0?.5:0))%1+1)%1;
  const points=walk?
   [[0,-15,50],[.25,0,50],[.5,15,50],[.62,17,43],[.79,-4,42],[.94,-14,48],[1,-15,50]]:
   [[0,-19,41],[.095,-6,38],[.23,14,45],[.32,25,40],[.48,34,21],[.61,19,11],[.72,3,16],[.85,-21,22],[.94,-27,34],[1,-19,41]];
  const i=points.findIndex(v=>v[0]>r),a=points[i-1],z=points[i];
  const mix=(r-a[0])/(z[0]-a[0]);
  let x=a[1]+(z[1]-a[1])*mix,y=a[2]+(z[2]-a[2])*mix;
  if(stairs)y-=.28*x;
  if(r<(walk?.5:.23))y=(walk?50:41)-offset-(stairs?.25*x:0);
  const d=max(1,Math.hypot(x,y)),k=sqrt(max(0,(walk?26.6:25.8)**2-d*d*.25))/d;
  return [b+x*.5-y*k,x*k+y*.5,b+x,y,-max(0,sin((r-.22)*tau))*(walk?.38:1.08)];
 }
 window.characterMotion=(m,id,o)=>{
  const s=seeds[id]??0,phase=m.step+s*.43,act=o.act||'stand';
  const walk=act==='walk',run=act==='run'||walk,rest=o.age===2?.55:1;
  const cycle=o.cycle??(m.step*(walk?.5:1)+s);
  const bounce=cos(cycle*tau*2-.76),sit=!!o.seat;
  const breath=sin(phase*PI+.57)+.4*sin(phase*PI*.47);
  const energy=(.6+.4*m.bass)*rest;
  const rise=run?(walk?1.55:5.2)*bounce-1:0;
  const swing=cos((cycle-.065)*tau),amt=o.life??1;
  const tilt=(o.tilt??(act==='call'&&o.side?.39:run?-.11:0))+amt*(run?.062*bounce:.061*breath*energy);
  let look=o.look||(act==='call'?'call':run?'laugh':'smile');
  if((look==='laugh'||look==='call')&&sin(phase*tau*(look==='laugh'?1:.5))<-.42)look='smile';
  if((m.pose+5*s)%(3.16+s)<.115)look='blink';
  const kick=sit?sin((m.step+s*.47)*PI)*(id==='kid'?4.6:2.7)*rest:0;
  return {...o,tilt,look,cycle,run,walk,swingArm:swing,offset:rise,
   lean:(o.lean??(run?walk?-2:-6:0))+amt*(run?-bounce:breath*1.44*energy),
   bob:amt*(run?rise:!sit&&o.bust?2.04*breath*energy:0),
   neck:amt*(run?0:breath*1.12*energy),
   swing:(o.swing||0)+kick*.68*amt,kick:(o.kick||0)+kick*amt,
   wind:.21*sin(phase*tau)+.08*breath,
   leg:(q,b)=>gait(cycle,walk,o.stairs,q,b,rise)
  };
 };
})();
