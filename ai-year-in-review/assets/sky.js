const C=(a,x=0,y=1)=>Math.min(y,Math.max(x,a));
const PI=Math.PI, tau=2*PI, sin=Math.sin,cos=Math.cos;
const mix=(a,b,p)=>a+(b-a)*p;
const by=id=>document.getElementById(id);
const paper=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const gCache=new Map();
let g;
function rand(seed){return ()=>((seed=seed*16807%2147483647)/2147483647)}
function group(x,y,r,s,fn){
 g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);fn();g.restore()
}
function alpha(a,fn){if(a<=0)return;g.save();g.globalAlpha*=C(a);fn();g.restore()}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function path(d,c,stroke=null,width=1){
 const p=d instanceof Path2D?d:new Path2D(d);
 if(c){g.fillStyle=c;g.fill(p)}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.lineJoin='round';g.lineCap='round';g.stroke(p)}
}
function stroke(x,y,X,Y,c,w=1){
 g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
}
function oval(x,y,a,b,color,r=0){
 g.fillStyle=color;g.beginPath();g.ellipse(x,y,a,b,r,0,tau);g.fill()
}
function gradient(height,colors){
 const f=g.createLinearGradient(0,0,0,height);
 colors.forEach((c,j)=>f.addColorStop(j/(colors.length-1),c));return f
}
function cached(key,w,h,fn){
 if(!gCache.has(key)){
  const can=paper(w,h),prev=g;g=can.getContext('2d');
  fn();g=prev;gCache.set(key,can)
 }
 return gCache.get(key)
}
function tooth(w,h,amount=.14){
 const p=cached('speckle',256,256,()=>{
  const im=g.createImageData(256,256),d=im.data,R=rand(77);
  for(let n=0;n<d.length;n+=4){
   const col=255*R();d[n]=d[n+1]=d[n+2]=col;d[n+3]=255
  }g.putImageData(im,0,0)
 });
 alpha(amount,()=>{g.globalCompositeOperation='soft-light';rect(0,0,w,h,g.createPattern(p,'repeat'))})
}
function petal(x,y,r,k,color,fold=1){
 group(x,y,r,k,()=>{
  g.scale(1,fold);
  path('M-24 4Q-10 -11 -3 -11Q10 -15 23 -6Q19 3 8 8Q-4 14 -24 4Z',color,'#992e4660',1.4);
  path('M-23 4Q0 8 21 -6Q1 4 -23 4','#ffe3a6');
  path('M-17 3Q-2 -10 13 -8Q-2 -6 -17 3','#fff8dc88');
  path('M-23 4Q-11 4 6 9Q-10 11 -23 4','#90355580')
 })
}
function swift(x,y,r,k,t){
 group(x,y,r,k,()=>{
  const tip=-34+33*sin(13*t+6*k);
  path('M-5 0 Q-16 -15 15 '+tip+' Q6 -13 4 3Z','#234779');
  path('M-29 -7L-14 -4Q-1 -4 6 -2 Q15 -7 19 -1L27 0 L19 2 Q11 8 -14 0L-32 5 L-20 -2Z','#142d4d');
  path('M-6 0Q-3 '+(tip*.56)+' -43 '+(tip*1.22)+'Q-16 -2 1 6Z','#142d4d');
  path('M0 3Q7 3 16 1 Q14 6 0 3','#fff6d4');
  oval(15,0,2.6,1.7,'#f0864d')
 })
}
function landscapeBackdrop(){
 return cached('paperSky',1600,960,()=>{
 rect(0,0,1600,960,gradient(960,['#9eddf0','#ccf1ef','#fff4d5','#ffdbb1']));
 const R=rand(614);
 for(let j=0;j<3300;j++){
  let x=R()*1850-250,y=R()*1180-70;
  const l=R()*152;
  stroke(x,y,x+l,y-l*(.18+R()*.07),R()>.42?'#fff9de0c':'#006c9906',R()*6)
 }
 for(let j=0;j<22;j++){
  let a=R()*1680-120,b=548+R()*320;
  for(let i=0;i<42;i++){
   let x=a+R()*301-130,L=R()*140,y=b-(x-a)*.11+R()*30;
   stroke(x,y,x+L,y-.12*L,R()<.84?'#ffffed40':'#ff8a6517',R()*6)
  }
 }
 for(let k=0;k<3;k++){
  for(let j=0;j<46;j++){
   const x=j*53-59,z=894+k*51-R()*95-Xhill(x),h=R()*8;
   function Xhill(q){return (53+40*cos(k*3))*Math.sin(q*.009+k)}
   const c=['#77a9bc77','#5186a3aa','#345b84'][k];
   rect(x,z,54,1100-z,c);rect(x+11,z-6-h,10,9+h,c);
   if(j%5===0){
    stroke(x+30,z,x+30,z-55,c,1.9);stroke(x+10,z-48,x+50,z-51,c,1.4)
   }
   for(let n=0;n<6;n++)if(R()>.48)rect(x+8+15*(n%3),z+11+17*Math.floor(n/3),6,8,'#ffd291cc')
  }
 }
 tooth(1600,960,.32)
 })
}
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const world=by('world'),air=by('air');
const W=432,H=768;
let dpr;
function scenery(){
 dpr=Math.min(2.5,Math.max(1,(devicePixelRatio||1)*zoom));
 for(let c of [world,air]){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr)}
 g=world.getContext('2d');g.scale(dpr,dpr);
 if(theme!=='breeze')return;
 const art=by('art');
 const base=landscapeBackdrop();g.drawImage(base,0,0,W,H);
 if(idx===0&&art.naturalWidth){
   const h=Math.min(H*.88,W*1.9),offY=H-h;
   rect(0,0,W,H,gradient(H,['#5ac1e8','#a9e8ef','#f9deb6']));
   g.drawImage(art,0,offY,W,h);
   const ve=g.createLinearGradient(0,offY,0,H*.63);
   ve.addColorStop(0,'#80d4eb');ve.addColorStop(.22,'#a6dfedec');ve.addColorStop(.57,'#fffae6ca');ve.addColorStop(1,'#ffffe500');rect(0,0,W,H,ve);
 }else{
  const tone=['','#20aac9','#ffc354','#fe8c61','#75ceb3','#fb8070','#88a8ec','#ffc36f'][idx]||'#20aac9';
  let glow=g.createRadialGradient(W*.78,H*.48,0,W*.78,H*.48,Math.max(W*.66,H*.69));glow.addColorStop(0,tone+(idx===5?'3e':'37'));glow.addColorStop(1,tone+'00');
  rect(0,0,W,H,glow);
 }
 if(idx!==0){
  const R=rand(841),sc=Math.min(W/1000,H/620);
  group(0,H,0,sc,()=>{
   for(let j=0;j<6;j++){
    let tx=-12+R()*110,ty=-43-R()*95,ax=-44+R()*100;
    const str='M'+ax+' 0Q10 -60 '+tx+' '+ty;
    path(str,null,'#284764',3-j*.22);
    for(let l=0;l<7;l++){
     let s=.32+R()*.7,y=ty*s,x=mix(ax,tx,s);
     petal(x,y,R()*5,.38+R()*.54,['#23766c','#78ab47','#e8bf37','#15967a'][l%4])
    }
    for(let m=0;m<4;m++){
     const a=m*1.57+j;
     petal(tx+8*cos(a),ty+8*sin(a),a,.42+R()*.29,['#e92966','#fb5379','#ff9b79','#f44166'][m])
    }
    oval(tx,ty,2.1,2.6,'#ffe94a')
   }
  });
 }
}
function animateAir(t){
 g=air.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  for(let j=0;j<5;j++){
   let w=(t/(8+j*1.1)+j*.278)%1;
   const px=w*(W+80)-40,py=(.98-.12*j-w*.51+.04*sin(8*w+j))*H;
   alpha(px>W*.08&&px<W*.92&&py<H*.56?.2:.87,()=>petal(px,py,t+.5*j+2*w,.4+j*.05,['#ef3a6b','#e88352','#e44562'][j%3],.45+.34*cos(3*t+j)))
  }
  for(let i=0;i<2;i++){
   const k=(t/16+.072*i)%1;swift(-60+(W+120)*k,(.105+.01*sin(k*4)+.012*i)*H,-.18,.28,t+i)
  }
}
function breeze(){
 by('turn').classList.remove('fly');void by('turn').offsetWidth;by('turn').classList.add('fly');
}
const inkLine='<svg aria-hidden="true" viewBox="0 0 360 44"><path d="M8 30 Q146 -3 333 14 Q377 21 319 24 L211 27" fill="none" stroke="#ec5360" stroke-width="6" stroke-linecap="round"/></svg>';

const drawing=(art,box='0 0 240 140')=>'<svg aria-hidden="true" viewBox="'+box+'" fill="none" stroke-linecap="round" stroke-linejoin="round">'+art+'</svg>';
const flower=drawing(
 '<path stroke="#155965" stroke-width="3" d="M174 161Q157 40 24 11M152 98Q152 64 185 14M120 61Q66 45 58 69M117 65Q94 80 102 97"/>'+
 '<path d="M46 25Q27 -9 11 3Q14 35 46 25M128 71Q121 15 89 17Q84 46 128 71M119 75Q113 121 146 124Q144 100 119 75M159 84Q214 49 215 69Q210 102 159 84" fill="#259070" stroke="#13545b" stroke-width="1.2"/>'+
 '<path d="M160 84L209 70M123 63L92 18M142 122L119 77" stroke="#dfe975" stroke-width="2"/>'+
 [[51,63,1.15],[92,100,.75],[183,22,1],[203,41,.65]].map(([x,y,k])=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+[0,120,240].map((a,i)=>'<path transform="rotate('+a+')" d="M0 0Q-16 -20 6 -25Q18 -9 0 0" fill="'+['#fa4566','#ed2656','#ff906a'][i]+'" stroke="#ac3040" stroke-width=".85"/>').join('')+'<circle r="4" fill="#ffdd54"/></g>').join(''));

const colorSwatch=drawing('<path d="M5 12L71 3 181 5 224 2 218 11 240 14 227 21 237 29 215 38 225 44 204 45 210 52 141 50 33 56 3 54 14 48 1 46 9 31 0 24 13 23Z" fill="currentColor"/><path d="M1 58L71 54M86 2L181 1M166 53L230 50M175 8L229 6M192 27L236 22" stroke="currentColor" stroke-width="1.45"/><path d="M4 19L82 12M128 48L216 42M161 21L224 15" stroke="#fff9e7" stroke-opacity=".35" stroke-width="1.15"/>','0 0 240 60');
function seasideCard(){
 const water=Array.from({length:34},(_,j)=>{
  const x=147+Math.sin(j*5.4)*(j+16),y=131+j*2.5;
  return '<path d="M'+x+' '+y+'h'+(7+j%5*5)+'" stroke-width="'+(1.5+j%3)+'" style="animation-delay:-'+j*.23+'s"/>';
 }).join('');
 return `<div class="postcard"><svg viewBox="0 0 480 224" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
 <defs>
  <linearGradient id="coastSky" x2="0" y2="1"><stop stop-color="#55bde5"/><stop offset=".3" stop-color="#a0dce6"/><stop offset=".58" stop-color="#ffe3a8"/><stop offset="1" stop-color="#ff9366"/></linearGradient>
  <linearGradient id="bay" x2=".2" y2="1"><stop stop-color="#579abf"/><stop offset=".52" stop-color="#1e91ae"/><stop offset="1" stop-color="#1d609a"/></linearGradient>
  <filter id="salt"><feTurbulence type="fractalNoise" baseFrequency=".48" numOctaves="3" stitchTiles="stitch"/></filter>
 </defs>
 <path fill="url(#coastSky)" d="M0 0h480v224H0Z"/>
 <circle cx="157" cy="99" r="37" fill="#fff8bc"/>
 <path d="M0 68Q61 54 94 62L147 68 51 69 0 74M218 47L297 34 363 37 416 45 275 44M0 95L42 89 142 93 71 97M270 86L321 80 450 86" fill="#fff7de" opacity=".68"/>
 <path d="M0 117L39 109 87 114 117 121 184 124 270 111 311 103 398 112 480 99V140H0Z" fill="#947593" opacity=".62"/>
 <path d="M0 113L39 119 75 119 109 128H236L300 118 325 117 388 121 480 97V139H0Z" fill="#535e91"/>
 <path fill="url(#bay)" d="M0 128L480 126V224H0Z"/>
 <path fill="#64c8ca" d="M0 160L169 139 286 138 229 149 371 145 281 160 75 177 180 161 0 185M17 224L104 198 210 185 114 209 339 171 174 222Z"/>
 <g stroke="#fff6bc" opacity=".89" class="seaGlints">${water}</g>
 <g fill="none" stroke="#e1ffff" stroke-width="2.5" opacity=".85"><path d="M13 143l55 -3m6 0l27 -2M24 155l29 -3M8 193l75 -9m-14 26l25 -6M225 158l34 -4m-48 18l68 -9m-37 36l42 -10m-90 29l25 -6"/></g>
 <g class="seabirds" stroke="#173556" stroke-width="3.6" fill="none"><path d="M46 44q13 -1 20 7q5 -11 20 -13M93 28q12 1 16 6q7 -8 18 -8M232 69q10 -3 14 5q6 -8 15 -8"/></g>
 <path d="M310 143L324 81 353 82 362 145" fill="#ffedc5" stroke="#283d61" stroke-width="2"/>
 <path d="M316 116L320 98 356 99 358 117M320 90L323 81 354 81 355 92" fill="#ea503c"/>
 <path d="M340 82L349 144 364 144 353 82" fill="#152959" opacity=".35"/>
 <path d="M324 80V59H351V80Z" fill="#ffe987" stroke="#1e3960" stroke-width="3"/>
 <path d="M316 58L338 45 360 59Z" fill="#d14340" stroke="#192d53" stroke-width="2"/>
 <path d="M338 46V36M334 61V76M344 61V76M316 71H360M318 71V82M358 71V82M328 124V136" stroke="#1d3558" stroke-width="3.2"/>
 <path d="M310 78H364L360 84 314 83Z" fill="#112f52"/>
 <path d="M245 192L272 175 281 156 326 135 372 142 409 116 449 122 480 94V224H255L232 208Z" fill="#1b5265"/>
 <path d="M280 162L291 146 325 132 368 139 413 109 437 116 480 95V131L436 129 403 142 353 144 319 141Z" fill="#56955b"/>
 <path fill="#183558" d="M220 224L239 205 288 186 310 164 323 171 379 155 394 131 411 140 421 161 480 125V224Z"/>
 <path fill="#ffb35e" d="M243 204L262 190 282 186 283 193M292 180L310 162 317 168M352 164L377 150 375 155M381 150L395 130 399 145"/>
 <g fill="#f4584e">${Array.from({length:21},(_,j)=>'<circle cx="'+(358+j*6)+'" cy="'+(209-j*2+Math.sin(j*4)*17)+'" r="'+(3+j%5)+'" fill="'+['#ff6e55','#f3bb4c','#ffebe0'][j%3]+'"/>').join('')}</g>
 <path d="M0 0H480V224H0Z" filter="url(#salt)" opacity=".16" style="mix-blend-mode:multiply"/>
 </svg></div>`;
}
