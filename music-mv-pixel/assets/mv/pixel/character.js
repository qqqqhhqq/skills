// Heads and clothing are designed in sprite units. A pose is anchored at the collar.
window.PixelCast=function(p){
 const {A,R,O,L,P,S,ring,px}=p;
 function ball(x,y,r=12,rot=-.38){
  A(x,y,r/15,()=>{
   O(0,0,15.5,15.5,0);O(0,0,14.6,14.6,22);O(-1,-1,13.6,13,23);O(-3,-4,11.5,10.1,24);
   S(25,1.6,-12,-6,-8,-11,-2,-13,4,-12);
   S(11,.94,-15,-2,-6,-3,3,-3,15,-1);S(11,1,1,-14,3,-5,3,5,1,14);
   S(11,1,-9,-12,-6,-7,-6,0,-9,6,-12,8);
   S(11,1,10,-10,8,-7,7,0,9,8,11,10)
  },rot)
 }
 function head(id,x,y,k=1,side=false,look='smile',tilt=0,age=0,back=false){
  const girl=id==='ball',kid=id==='kid',cap=id==='cap',ice=id==='ice',book=id==='books',adult=age===2;
  const happy=look==='laugh',call=look==='call',quiet=look==='quiet',open=call||happy||look==='wow';
  A(x,y,k,()=>{
   if(kid)for(const s of (side||age?[1]:[-1,1]))A(13*s,-6,1,()=>{
    P(0,-4,1,1,-4,6,-4,10,-2,11,4,16,9,10,9,11,12,5,10,2,6);
    if(age)P(0,4,-3,10,-1,13,4,13,19,17,24,21,26,14,27,7,24,4,19,4,8,-1,4);
    P(1,2,-2,7,-2,10,3,7,1,6,4);L(0,-1,2,3,23,2);R(1,0,2,2,25)
   },p.motion?.drift*.14||0,s);
   if(girl){P(0,-16,-7,14,-8,17,7,21,13,15,13,17,16,0,18,-18,15,-15,12,-20,13,-16,5);
    P(1,11,0,15,7,19,12,13,9,10,14,8,11)}
   if(!back){
    if(side){
     P(0,-13,-10,10,-9,11,6,4,11,-6,14,-12,13,-15,9,-16,4,-19,3,-16,0);
     P(27,-13,-10,8,-9,9,6,2,11,-7,13,-12,12,-15,7,-15,3,-18,3,-15,0);
     P(28,-14,-8,0,-7,1,3,-5,10,-11,12,-14,9,-15,3,-17,3,-15,0);
     P(7,-13,-6,-7,-5,-12,2,-16,2);O(-7,4,3.4,1.7,27);
     S(11,.75,-14,-3,-10,-4,-7,-3);
     if(look==='blink')L(-14,1,-8,1,0);
     else if(happy||call&&kid)S(0,.95,-14,1,-11,-1,-9,0,-8,1);
     else{R(-14,0,5,3,6);R(-13,-1,3,4,0);L(-14,-1,-8,-1,0);px(-12,0,6)}
     if(open){
      P(11,-16,5,-11,5,-8,4,-10,8,-13,10,-15,9);
      L(-15,5,-10,5,6);L(-14,9,-12,8,23);if(kid&&!age)px(-13,5,11)
     }else S(11,.8,-15,7,-12,7,-10,quiet?7:6);
     if(adult){S(9,.5,-6,4,-9,8,-12,9);for(let i=0;i<6;i++){L(-12+i*1.85,11.2-i*.25,-11.65+i*1.85,11.9-i*.25,10,.32)}}
    }else{
     for(const s of [-1,1]){O(14*s,2,2.8,4,0);O(14*s,2,2,3,27)}
     P(0,-14,-11,14,-11,14,5,10,11,3,15,-4,15,-11,11,-14,5);
     P(27,-13,-10,13,-10,13,5,8,11,3,14,-4,14,-10,10,-13,5);
     P(28,-12,-6,9,-7,11,4,5,11,0,13,-5,12,-12,6);
     for(let s of [-1,1]){
      let q=6*s;O(9*s,5,3,1.3,27);
      S(11,.85,q-3,-4,q,-5,q+3,-4);
      if(look==='blink')L(q-3,1,q+3,1,0);
      else if(happy)S(0,1,q-3,1,q-1,-1,q+1,-1,q+3,1);
      else{R(q-2,0,5,3,6);R(q-(look==='left'?2:look==='right'?0:1),0,2.6,3.6,0);
       L(q-3,-1,q+3,-1,0,1.2);px(q,0,6);if(kid||girl)px(q+3*s,-2,0)}
     }
     L(-.5,4,.5,5,9,.65);
     if(open){P(11,-5,7,5,7,3,11,0,12,-4,10);R(-4,7,8,1.4,6);R(-2,10,5,1,23);if(kid&&!age)R(-1,7,1.6,1.5,11)}
     else S(11,.8,-4,7,0,quiet?7:8,4,7)
    }
   }
   if(back)O(0,-1,15.5,14.8,0);
   P(0,-16,2,-17,-6,-15,-12,-11,-16,-4,-18,5,-18,12,-15,16,-10,17,-2,15,5,12,7,11,-1,6,-6,-2,-6,-10,-5,-13,1);
   if(side)P(0,-17,-6,-13,-13,13,-10,17,-3,15,6,14,10,12,9,10,13,7,11,4,14,2,10,-2,5,-4,-4,-7,-2,-8,-7,-13,-4,-13,-7);
   if(!girl&&!ice&&!kid&&!cap){
    P(0,-16,-7,-20,-10,-15,-10,-18,-16,-12,-14,-7,-18,-10,-22,-5,-21,-1,-18,5,-22,3,-18,9,-19,14,-15,18,-15,15,-11,19,-8,15,-7,17,-2,10,-4,11,0,6,-5,4,-3,3,-8,-5,-3,-3,-8,-11,-4,-9,-8);
    if(book)P(0,5,-14,12,-22,12,-18,19,-20,15,-14,20,-13,12,-7);
   }else if(!back){
    P(0,-16,-11,10,-12,9,-4,3,-5,2,-8,0,-4,-6,-4,-6,-7,-8,-5,-14,-5,-14,-8,-17,-6);
   }
   P(1,-15,-9,-10,-15,-3,-17,5,-16,12,-13,15,-8,9,-11,11,-8,4,-10,3,-12,1,-10,-4,-10,-3,-12,-11,-10,-9,-13);
   S(2,.7,-13,-12,-10,-14,-5,-15,1,-15);L(-8,-13,-6,-14,2,.8);
   if(girl){S(24,1.3,8,-9,13,-6);S(24,1.3,8,-6,13,-3);px(9,-8,7)}
   if(cap){
    P(0,-17,-8,-15,-16,-10,-21,-3,-23,6,-22,12,-19,16,-13,17,-6,24,-4,29,1,15,-2,4,-7);
    P(22,-16,-8,-14,-16,-9,-20,-2,-22,7,-21,14,-16,16,-5,21,-5,28,0,14,-3,2,-7);
    P(23,-16,-10,-13,-17,-6,-21,3,-22,10,-18,13,-8,6,-8,-3,-10);
    P(24,-16,-10,-13,-17,-6,-21,1,-21,-9,-16,-11,-11);
    S(25,.8,-15,-14,-12,-18,-7,-21,0,-22);S(22,.7,1,-21,5,-17,7,-9);
    if(!back){O(side?-9:0,-10,5.2,3.5,0);L(side?-16:-7,-10,side?-2:7,-9,24,2);for(let n=0;n<4;n++)px((side?-12:-3)+2*n,-10,22)}
    R(-3,-23,4,2,22)
   }
   if(side&&!back){
    O(2,2,3,3.5,0);O(2,2,2.5,2.6,27);S(10,.7,1,2,3,1,2,3);
    if(!cap){S(3,.55,-16,-10,-11,-15,-5,-17);S(1,1.35,6,6,10,2,13,-5,13,1,10,6)}
    S(7,.7,-15,4,-16,2,-15,1);L(-12,11,-9,12,7,.55)
   }
   if(book&&!back){
    if(side){ring(-11,1,4.5,5,0,1);L(-6,-1,2,-1,0);L(-14,-1,-12,-3,6)}
    else{for(let s of [-1,1]){ring(6*s,1,5.2,5.2,0,1.15);L(s*6-4,-1,s*6-2,-3,6,.9)}L(-1,0,1,0,0)}
   }
  },tilt)
 }
 function limb(x,y,u,v,w=4,shade=false){
  L(x,y,u,v,0,w+1.6);L(x,y,u,v,shade?9:27,w);if(!shade)L(x-1,y,u-1,v,28,w*.54)
 }
 function palm(kind,x,y,ang=0){
  A(x,y,1,()=>{
   O(0,0,3.7,4,0);O(0,0,3,3.5,27);
   if(kind==='rest'||kind==='grip'){
    P(27,-3,-1,2,-4,4,-1,3,5,-1,6,-3,4);
    S(28,2,-1,-2,-1,3,1,4);L(2,2,2,4,9,.65);L(0,3,0,5,9,.65);
   }
   if(kind==='one'){L(-2,0,-2,-11,0,3.6);L(-2,0,-2,-11,28,2);R(-3,-2,5,3,28);L(-1,0,2,0,9,.65)}
   if(kind==='peace'){
    for(const [color,w] of [[0,4],[28,2.2]]){
     L(-1.5,-1,-4.6,-10,color,w);L(.6,-1,4,-10.7,color,w);
    }
    O(-.6,-.5,2.9,2.7,28);
    S(9,.7,2.8,-2.1,.3,-.5,-2.4,-1.1);
    L(1,1.5,2.5,1.5,9,.8);L(-2,2,-3,.4,27,.9);
   }
   if(kind==='wave'||kind==='call'){
    for(let l=0;l<2;l++)for(let i=-2;i<=2;i++){
     const v=i===-2?4:10-Math.abs(i)*1.17;
     L(i,-1,i*(kind==='wave'?2.55:1.72),-v,l?28:0,l?1.7:3)
    }O(-.3,-2,3.15,3,28);
    for(let i=-1;i<=1;i++)L(i*1.76+.74,-7.8,i*1.25+.51,-4.2,9,.5);
    S(9,.55,-3,-3,-1,-2,0,-.8);L(-2,2,1,3,9,.5)
   }
  },ang)
 }
 function actor(id,x,y,s,o={}){
  if(p.motion)o=characterMotion(p.motion,id,o);
  const side=!!o.side,back=o.back,act=o.act||'stand',age=o.age||0,seat=!!o.seat,adult=age===2;
  const kid=id==='kid',cap=id==='cap',girl=id==='ball',ice=id==='ice',me=id==='me',book=id==='books';
  const run=act==='run'||act==='walk',reach=act==='reach',lean=o.lean??(run?-6:0);
  const w=side?10:ice?18:adult?16:13,h=age?43:39,wide=ice?1.09:1;
  const shirt=adult?5:cap?23:kid?26:book?5:6,dim=adult?3:cap?22:kid?25:book?30:4;
  const trim=me?12:girl?25:cap?7:kid?0:17,shorts=kid?12:girl?16:ice?17:1;
  A(x,y+(o.bob||0),s,()=>{
   function leg(q){
    const b=side?q*2:q*7,far=side&&q<0,shoe=cap?23:me?12:0;
    if(seat){
     const tx=side?-19+q*4:q*(9.5+(o.spread||0)),ty=h+9+q*1.5;
     const ax=tx+(o.swing||0)+(side?-2+q*5:q*(o.feet??.5)),ay=h+34+(o.kick||0)*q;
     const dark=age?(far?0:1):far?9:27;
     L(tx,ty,ax,ay,0,7.5);L(tx,ty,ax,ay,dark,6);
     L(tx-2,ty,ax-2,ay,age?2:28,1.5);
     L(b,h,tx,ty,0,12.8);L(b,h,tx,ty,far?0:shorts,11.5);
     O(tx,ty,6.2,5.7,far?0:shorts);O(tx,ty-1,5.5,4,age?2:shorts);
     L(tx-4,ty+3,tx+4,ty+2,0,1);L(tx-2,ty-2,tx+3,ty-3,age?3:2,1);
     if(!age)R(ax-3,ay-4,7,6,6);
     A(ax,ay,1,()=>{
      P(0,-4,-2,4,-2,5,5,-10,5,-10,2,-8,0);
      P(shoe,-3,-1,3,-1,3,3,-9,3,-6,0);R(-9,3,13,1,6);L(-6,1,-3,1,4,.8)
     },(o.kick||0)*.047,!side&&q>0?-1:1);
     return
    }
    const stride=o.stride??0;
    let kx=b+(run?(q>0?-26+stride*9:18-stride*12):side?q*4:q*4)+(o.step||0)*q;
    let ky=h+(run?(q>0?9+stride*10:18+stride*3):27);
    let ux=kx+(run?(q>0?3-stride*7:23):side?5:q*2),uy=ky+(run?(q>0?25-stride*3:o.stairs?-6:9-stride*15):26);
    let footAngle=run&&q<0?(o.stairs?-1.25:-.73):0;
    if(run&&o.leg){
     [kx,ky,ux,uy,footAngle]=o.leg(q,b);ky+=h;uy+=h;
    }else if(o.liftFoot&&q===1){ux-=5*o.liftFoot;uy-=18*o.liftFoot;kx-=9*o.liftFoot;ky-=9*o.liftFoot}
    const jeans=age?far?0:1:far?9:27;
    L(kx,ky,ux,uy,0,8);L(kx,ky,ux,uy,jeans,6.6);L(kx-1,ky,ux-1,uy,age?2:far?9:28,2.25);
    L(b,h,kx,ky,0,12);L(b,h,kx,ky,jeans,10);
    const bx=b+(kx-b)*.7,by=h+(ky-h)*.7;
    L(b,h,bx,by,shorts,14);L(b-4,h,bx-4,by,age?3:2,1);
    R(bx-7,by-1,14,1,2);
    if(!age&&!me&&!ice)R(ux-3,uy-4,7,6,6);
    if(o.bare&&q>0){O(ux-4,uy+2,7,2.4,11);O(ux-4,uy+1.4,6.5,2,27);return}
    A(ux,uy,1,()=>{
     P(0,-4,-2,4,-2,5,5,-11,5,-11,2,-7,0);
     P(shoe,-3,-2,3,-1,3,3,-10,3,-6,0);
     R(-10,3,14,1,age?4:6);
     if(!age&&me)R(-10,1,5,2,28);else L(-6,1,-3,1,6,.65)
    },footAngle,!side&&q>0?-1:1)
   }
   if(!o.bust){leg(-1);leg(1);R(-11,h-2,22,9,shorts)}
   function arm(q){
    const near=q===1,ax=lean+(side?q*2:q*(w-1)),ay=7;
    let ex=ax+q*6,ey=ay+19,hx=ex+q*.4,hy=ey+18,gesture='',angle=0;
    if(run){ex=ax+q*(18-(o.stride||0)*6);ey=ay+14;hx=ex-8;hy=ey+(near?15:-17);gesture='grip';angle=near?.38:2.48}
    if(run&&o.leg){
     const d=q*o.swingArm;
     ex=ax+(o.walk?9:17)*d;ey=ay+(o.walk?17:15)-5*d*d;
     hx=ex-(o.walk?4:14)+5*d;hy=ey+(o.walk?15:0)+d*(o.walk?5:16);
     angle=1.55-d*1.21;
    }
    if(seat){ex=ax+q*2;ey=26;hx=ex-q*6;hy=44;gesture='rest';angle=q*.22;
     if(side&&!near)return;
     if(o.brace&&q<0){ex=ax-4;ey=25;hx=-23;hy=44;angle=1.1}
    }
    if(act==='call'&&(near||(kid&&!age))){
     ex=lean+(side?(near?-8:-22):q*17);ey=16;hx=lean+(side?(near?-5:-21):q*11);
     hy=side?(age?-.2:-2):-.5;gesture='call';angle=side?-.59:-q*.22
    }
    if((act==='wave'||act==='one'||reach)&&near){
     ex=lean+(side?-17:22);ey=act==='one'?0:act==='wave'?-3:-8;
     hx=lean+(side?-21:act==='wave'?30:act==='one'?23:19);hy=reach?-31:act==='one'?-17:-22;
     gesture=reach?'wave':act;angle=o.point??(act==='wave'?.27:-.12)
    }
    if(act==='ice'&&near){const eat=o.eat||0;ex=lean+19;ey=25-10*eat;hx=lean+22-20*eat;hy=5-2*eat}
    if((act==='ball'||act==='book')&&!side){ex=lean+q*18;ey=27;hx=lean+q*9-4;hy=32}
    if(act==='cycle'){ex=lean-12;ey=21;hx=lean-29;hy=22}
    if(act==='ask'&&near){ex=lean-16;ey=22;hx=lean-31;hy=11;gesture='one';angle=-1.32}
    if(act==='bag'){ex=lean+q*19;ey=30;hx=q*5;hy=36}
    if(p.motion){
     const calling=act==='call'&&(near||kid&&!age);
     if(near&&act==='wave'){hx+=o.wind*20;angle+=o.wind*1.5}
     if(near&&act==='one'){angle+=o.wind*.28;hy-=(o.high||0)}
     if(calling)ey+=o.wind*7;
     if(near&&act==='ask'){hx-=3*o.wind;hy+=o.down||0;angle+=o.wind*.6-(o.down||0)*.035}
     if(near&&act==='ice'&&!o.eat){hy+=o.wind*9;hx+=o.wind*4}
     if((near||calling)&&o.raise!=null){
      const v=o.raise;
      ex=ex*v+(ax+q*4)*(1-v);ey=ey*v+(ay+18)*(1-v);
      hx=hx*v+(ax+q*6)*(1-v);hy=hy*v+(ay+35)*(1-v);
      angle=angle*v+q*2.8*(1-v);
      if(v<.44)gesture='rest';
     }
     if(o.tap!=null&&q<0){
      ex=ax-6;ey=22;hx=ax-17;hy=19+o.tap*21;gesture='rest';angle=.92;
     }
     const aim=near?o.right:o.left;
     if(aim){
      const [tx,ty,g='grip',a=0]=aim;
      hx=tx;hy=ty;ex=(ax+hx)*.5+q*6;ey=(ay+hy)*.5+8;gesture=g;angle=a;
     }
    }
    limb(ax,ay,ex,ey,5*wide,side&&!near);
    if(age||(!kid&&!me)){
     let u=ax+(ex-ax)*.55,v=ay+(ey-ay)*.55;
     L(ax,ay,u,v,0,10.6);L(ax,ay,u,v,shirt,9);
     L(u-4,v,u+4,v,trim,2)
    }
    limb(ex,ey,hx,hy,4.8,side&&!near);
    if(act==='ice'&&near){R(hx-1,hy-10,2,10,8);const bite=o.bite||0;R(hx-4,hy-18+bite,8,14-bite,11);R(hx-3,hy-17+bite,6,12-bite,24);R(hx-2,hy-16+bite,2,9-bite,26)}
    palm(gesture,hx,hy,angle)
   }
   if(side||back)arm(-1);
   P(0,lean-5,-1,lean-w,3,-w-1,h+2,w+2,h+2,lean+w,4,lean+5,-1);
   P(shirt,lean-5,0,lean-w+1,4,-w,h,w+1,h,lean+w-1,4,lean+6,0);
   if(ice)for(let yy=10;yy<39;yy+=7)R(lean-w+1,yy,2*w-1,3.25,17);
   P(dim,lean+w-3,5,w+1,h,-w*.4,h,w*.63,h-7,1,h-5,w*.6,h-14,w*.22,h-11);
   R(lean-5,-5,10,9,9);S(trim,2.3,lean-7,1,lean-4,5,lean+1,6,lean+6,2);
   if(book||adult||me&&age){
    P(4,lean-8,2,lean,7,lean-7,11);P(4,lean+8,2,lean,7,lean+6,11);
    if(!side&&!back){L(lean,7,0,h-1,3,.7);for(let v=11;v<38;v+=7)px(1,v,1)}
   }
   if(age&&me&&!adult){R(lean-w+3,12,w*2-5,2,12);R(lean-w+3,15,w*2-5,1,29)}
   if(!age&&kid)R(lean-w+2,31,w*2-2,1.7,6);
   if(!side&&!back&&act!=='ball'&&act!=='book'&&act!=='call')arm(-1);
   const face=o.turn??side;
   head(id,lean+(o.dx||0),-11+(o.neck||0),age?(adult?.8:.87):kid?1.03:.99,face,o.look||(act==='call'?'call':run?'laugh':'smile'),o.tilt??(act==='call'&&side?.39:run?-.11:0),age,back);
   if(act==='ball'&&!o.noBall)ball(lean-6,23,13);
   if(act==='book')A(lean,22,1,()=>{R(-12,-12,24,26,11);R(-11,-11,22,25,6);R(-12,-9,22,24,12);R(-11,-9,2,24,0)},-.17);
   if(act==='ball'||act==='book'||act==='call'&&!side)arm(-1);
   if(!back&&!o.noArm)arm(1)
  },o.angle||0,o.flip?-1:1)
 }
 return {actor,head,ball,palm,limb}
};

