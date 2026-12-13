// Native indexed image. All drawing, including transformed sprites, is scan-converted
// on the 640 x 360 grid. The only full HD operation is integer nearest-neighbor display.
(() => {
 'use strict';
 const W=640,H=360,PI=Math.PI;
 const palette=('172036 29354a 4b5e73 80939a b7cebf d1e8d7 fff8d9 ffe5a0 f8bd72 d78357 9f5142 613b43 '+
 '2559a0 2983c7 51b6df 9cdeed 143c43 1d5a4c 348251 75af42 b3d845 edef86 '+
 '9c3339 e44731 ff7e37 ffad1c ffda38 ffad72 ffda99 399495 89c3af 877579').split(' ').map(s=>parseInt(s,16));
 const dusk={12:0x594b86,13:0xa46386,14:0xf39265,15:0xffce85,5:0xffdb99,4:0xdb9270,6:0xfff1c4,16:0x242a3a,17:0x314439,18:0x586537,19:0x9e872e,20:0xe8ac42,21:0xffda68,29:0x6f6272,30:0xa57a77};
 const blue={12:0x0e1c38,13:0x203e68,14:0x34648a,15:0x7798ab,5:0x94b4b4,4:0x587891,16:0x101f32,17:0x19334a,18:0x204d57,19:0x397363,20:0x6b9d6e,21:0xb4c981,29:0x2a5970,30:0x508395,27:0xdf9264,28:0xffcc84};
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d'),img=ctx.createImageData(W,H),buf=new Uint8Array(W*H);
 const pattern=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
 function grid(seed,light=0){
  let m=[1,0,0,1,0,0],unit=1;
  const rand=MV.rng('millennium '+seed),ri=n=>Math.floor(rand()*n),j=n=>ri(2*n+1)-n,pick=a=>a[ri(a.length)];
  const pal=Object.assign(palette.slice(),light===1?dusk:light===2?blue:{});
  const rnd=Math.round,night=light===2,evening=light===1;
  buf.fill(15);
  function pt(x,y){return [m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]}
  function run(x,y,w,c){
   if(y<0||y>=H||x>=W||x+w<=0||w<1)return;
   buf.fill(c,y*W+Math.max(0,x),y*W+Math.min(W,x+w))
  }
  function stamp(x,y,c){if(x>=0&&y>=0&&x<W&&y<H)buf[y*W+x]=c}
  const px=(x,y,c)=>{const a=pt(x,y);stamp(rnd(a[0]),rnd(a[1]),c)};
  function A(x,y,s,fn,angle=0,mirror=1){
   const saved=m,old=unit,p=pt(x,y),u=s*Math.cos(angle),v=s*Math.sin(angle);
   m=[(m[0]*u+m[2]*v)*mirror,(m[1]*u+m[3]*v)*mirror,m[2]*u-m[0]*v,m[3]*u-m[1]*v,p[0],p[1]];
   unit*=s;try{fn()}finally{m=saved;unit=old}
  }
  function poly(c,...v){
   const pts=[];let ymin=H,ymax=0;
   for(let n=0;n<v.length;n+=2){let p=pt(v[n],v[n+1]);pts.push(p);ymin=Math.min(ymin,p[1]);ymax=Math.max(ymax,p[1])}
   const xs=[];
   for(let y=Math.max(0,Math.ceil(ymin));y<=Math.min(H-1,Math.floor(ymax));y++){
    xs.length=0;
    for(let i=0,k=pts.length-1;i<pts.length;k=i++){
     const a=pts[i],b=pts[k];
     if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))xs.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))
    }
    xs.sort((a,b)=>a-b);
    for(let k=0;k<xs.length-1;k+=2)run(rnd(xs[k]),y,rnd(xs[k+1])-rnd(xs[k])+1,c)
   }
  }
  function rect(x,y,w,h,c){
   if(m[1]||m[2])return poly(c,x,y,x+w,y,x+w,y+h,x,y+h);
   const a=pt(x,y),b=pt(x+w,y+h),left=rnd(Math.min(a[0],b[0]));
   const wide=Math.max(1,rnd(Math.max(a[0],b[0]))-left);
   for(let i=rnd(a[1]);i<Math.max(rnd(a[1])+1,rnd(b[1]));i++)run(left,i,wide,c)
  }
  function disk(x,y,w,h,c){
   let a=pt(x,y);x=rnd(a[0]);y=rnd(a[1]);w=Math.max(.42,w*unit);h=Math.max(.45,h*unit);
   for(let v=Math.max(-Math.floor(h),-y);v<=Math.min(Math.floor(h),H-y-1);v++){
    const dx=rnd(w*Math.sqrt(Math.max(0,1-v*v/((h+.1)*(h+.1)))));run(x-dx,y+v,dx*2+1,c)
   }
  }
  function line(x,y,u,v,c,w=1){
   const a=pt(x,y),b=pt(u,v),n=Math.max(1,Math.ceil(Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]))));
   const d=Math.max(1,rnd(w*unit)),k=Math.floor(d/2);
   for(let i=0;i<=n;i++){
    let xx=rnd(a[0]+(b[0]-a[0])*i/n),yy=rnd(a[1]+(b[1]-a[1])*i/n);
    if(d===1)stamp(xx,yy,c);else for(let f=0;f<d;f++)run(xx-k,yy+f-k,d,c)
   }
  }
  function path(c,w,...v){for(let k=0;k<v.length-2;k+=2)line(v[k],v[k+1],v[k+2],v[k+3],c,w)}
  function ring(x,y,w,h,c,t=.8){
   let n=Math.max(18,rnd((w+h)*unit*2.6)),u=x+w,v=y;
   for(let i=1;i<=n;i++){const q=i*2*PI/n,p=x+w*Math.cos(q),b=y+h*Math.sin(q);line(u,v,p,b,c,t);u=p;v=b}
  }
  function wash(y0,y1,cs){
   for(let y=y0;y<Math.min(H,y1);y++){
    let k=(y-y0)*(cs.length-1)/(y1-y0),a=Math.floor(k);
    for(let x=0;x<W;x++)stamp(x,y,cs[a+((k-a)*20>pattern[(y%4)*4+x%4]+2?1:0)])
   }
  }
  function present(g){
   const a=img.data;
   for(let i=0,k=0;i<buf.length;i++,k+=4){let rgb=pal[buf[i]];a[k]=rgb>>16;a[k+1]=rgb>>8&255;a[k+2]=rgb&255;a[k+3]=255}
   ctx.putImageData(img,0,0);g.imageSmoothingEnabled=false;g.drawImage(canvas,0,0,1920,1080)
  }
  return {buf,pal,A,px,R:rect,O:disk,L:line,P:poly,S:path,ring,ri,j,pick,wash,night,evening,present}
 }
 window.PixelGrid=grid
})();

