// Independent settings for type, composition, ambient motion and transitions.
const looks={
  breeze:['风过窗台','天蓝与杏黄，手写便笺，适合温暖的个人回忆。'],
  print:['山海画报','米白纸张，朱红落日，适合旅行与人文故事。'],
  orbit:['星夜轨迹','靛蓝夜空，发光星轨，适合探索与技术成长。'],
  pop:['撞色剪贴','钴蓝、柠黄和桃红，适合创作与生活片段。']
};
function mountains(){
 rect(0,0,W,H,'#f7efd9');
 const y=idx===0?497:713;
 const R=rand(21);
 oval(306,y,idx===0?104:53,idx===0?104:53,'#d74326');
 for(let i=0;i<170;i++){
  const sy=y-105+R()*210;
  if(i%3===0)stroke(220,sy,388,sy+.5,'#fcf2c42a',.4+R());
 }
 for(let j=0;j<5;j++){
  const h=idx===0?1:.4;
  let d='M-3 770';
  for(let x=-3;x<=438;x+=2){
   const level=y+(16+54*j+33*sin(x*.012+j*4)+17*cos(.028*x-j)+3*sin(x*.08+j*17)+R()*6)*h;
   d+='L'+x+' '+level;
  }
  path(d+'V770Z',['#ddac78','#8f9e89','#496d6c','#254944','#0e3030'][j]);
 }
 if(!idx){
  for(let k=0;k<86;k++){
   const x=R()*W,v=R()*110;
   stroke(x,681+v,x+R()*40+1,681+v+R()*1.8,'#e8f1dc66',.8);
  }
  path('M220 680h43l-9 7h-26ZM242 639l-19 38h19ZM245 653v24h12Z','#f9e4be');
 }
 tooth(W,H,.44);
}
function space(){
 rect(0,0,W,H,gradient(H,['#080e28','#16204b','#472d71']));
 const R=rand(735);
 for(let i=0;i<645;i++)oval(W*R(),H*R(),R()*.95,.55,'#f6fcff73');
 const y=idx===0?526:820;
 const rad=idx===0?128:169;
 const ball=g.createRadialGradient(188,y-rad*.87,3,242,y,rad*1.2);
 ['#b0ffff','#538de1','#433790','#0c1635','#080e23'].forEach((c,i)=>ball.addColorStop(i*.25,c));
 oval(231,y,rad,rad,ball);
 const shine=g.createLinearGradient(0,y-60,430,y+40);
 shine.addColorStop(0,'#669dff');shine.addColorStop(.39,'#affcff');shine.addColorStop(1,'#ff8fda');
 for(let i=0;i<18;i++){
  g.beginPath();
  g.ellipse(231,y,210+i*2,35+i*.72,-.33,-.72,3.7);
  g.strokeStyle=i%5?'#c2aeff36':shine;g.lineWidth=i%5?.75:1.25;g.stroke()
 }
 if(!idx){
  oval(82,419,21,21,gradient(H,['#f3adff','#ed6392']));
  oval(359,348,8,8,'#78eee7');
 }
 tooth(W,H,.17)
}
function burst(x,y,r,k,color){
 let d='';
 for(let j=0;j<k*2;j++){
  const a=PI*j/k-.04, radius=r*(j%2?.7:1);
  d+=(j?'L':'M')+(x+cos(a)*radius)+' '+(y+sin(a)*radius);
 }
 path(d+'Z',color,'#18243f',2.7)
}
function paperCuts(){
 rect(0,0,W,H,'#ffdd4d');
 const R=rand(302);
 for(let i=0;i<240;i++){
  const x=R()*440,y=R()*780;
  stroke(x,y,x+1,y,'#c2810759',1);
 }
 group(214,idx===0?566:820,0,1,()=>{
  path('M-226 -25Q-166 -124 -79 -54C20 22 96 -140 242 -119V300H-241Z','#ff6e93','#102452',3);
  path('M-240 5Q-113 80 -9 -6T240 -49V330H-242Z','#2e47dc','#102452',3);
  for(let i=0;i<55;i++)stroke(-240,70+i*4,-130,128+i*4,'#fff8db',2);
  for(let i=0;i<7;i++)group(28,-23,i*tau/7,1,()=>oval(0,-76,38,69,'#fff7dc'));
  oval(28,-23,47,47,'#ffc92d');
  oval(12,-31,4,10,'#14234b');oval(40,-31,4,10,'#14234b');
  path('M8 -15Q29 9 48 -15',null,'#14234b',4);
  burst(-160,-109,48,9,'#ff592e');
  path('M105 115q42 30 82 0M112 130q38 33 76 0M122 149q36 26 69 0',null,'#ffee6b',4)
 });
 tooth(W,H,.34)
}
function backdrop(){
 scenery();
 if(theme==='breeze')return;
 g=world.getContext('2d');
 g.setTransform(dpr,0,0,dpr,0,0);
 ({print:mountains,orbit:space,pop:paperCuts})[theme]();
}
function motion(t){
 if(theme==='breeze'){animateAir(t);return}
 g=air.getContext('2d');
 g.setTransform(dpr,0,0,dpr,0,0);
 g.clearRect(0,0,W,H);
 if(theme==='print'){
  for(let i=0;i<4;i++){
   const p=(t/19+i*.069)%1;
   swift(490-p*580,(idx===0?458:713)-41*p+15*sin(4*p+i),.11,-.26-i*.04,t+i);
  }
 }else if(theme==='orbit'){
  const R=rand(83);
  for(let i=0;i<46;i++){
   const x=R()*432,y=R()*768;
   if(y>105&&y<(idx?660:390)&&x<380)continue;
   const s=1.8+1.5*sin(t*2+i);
   stroke(x-s,y,x+s,y,'#defefc',1);stroke(x,y-1.5*s,x,y+1.5*s,'#defefc',1);
  }
  const a=(t*.45)%tau;
  const z=idx===0?526:820;
  if(a<3.85||a>5.5)group(231,z,-.33,1,()=>oval(218*cos(a),39*sin(a),5,5,'#ffde91'));
 }else{
  group(393,(idx?140:168)+12*sin(t*1.4),t*.56,1,()=>burst(0,0,23,6,'#f9f7d6'));
  group(50,687+6*sin(t*2),t*.9,1,()=>burst(0,0,27,5,'#ffdf47'));
 }
}
