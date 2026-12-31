'use strict';
const report=JSON.parse(by('annual-data').textContent);
const still=location.hash==='#capture';
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pages=[report.cover,...report.pages];
const starts=[0];
pages.forEach((p,i)=>starts.push(starts[i]+(p.seconds??(i?15:5))));
const duration=starts.at(-1);
const two=i=>String(i).padStart(2,'0');
const stage=by('stage'),story=by('story'),slider=by('scrub');
const source=document.documentElement.outerHTML;
let theme=report.theme,idx=-1,zoom=1,position=0,rate=1,running=false;
let mark=performance.now(),touch=null,keepGoing=false;
document.title=report.cover.title.join('')+' · '+report.year;
by('year').textContent=report.year;
by('brand').textContent=report.brand;
slider.max=duration;
const track=report.pages.map(()=>{
 const el=document.createElement('i');
 el.append(document.createElement('b'));
 by('ruler').append(el);return el;
});
function resize(){
 zoom=Math.min(innerWidth/432,innerHeight/768);
 by('frame').style.transform='translate(-50%,-50%) scale('+zoom+')';
 if(idx>=0){backdrop();motion(position)}
}
function lines(rows){
 return rows.map(([a,b],i)=>'<div class="row" style="--order:'+i+'"><b>'+esc(a)+'</b><span>'+esc(b)+'</span></div>').join('');
}
function illustration(p){
 const row=p.rows||[];
 switch(p.kind){
 case 'stat':return '<div class="big">'+esc(p.value)+' <i>'+esc(p.unit)+'</i></div>'+lines(row);
 case 'months':return '<div class="calendar">'+Array.from({length:4},(_,q)=>'<section><em>Q'+(q+1)+'</em>'+row.slice(q*3,q*3+3).map(([a,b])=>'<p><i>'+esc(a)+'</i>'+esc(b)+'</p>').join('')+'</section>').join('')+'</div>';
 case 'colors':return row.map(([a,b,c],i)=>'<div class="swatch" style="--order:'+i+'"><i style="color:'+esc(b)+'">'+colorSwatch+'</i><div><b>'+esc(a)+'</b> <em>'+esc(b)+'</em><p>'+esc(c)+'</p></div></div>').join('');
 case 'letter':return p.paragraphs.map((s,i)=>'<p style="--order:'+i+'">'+esc(s)+'</p>').join('')+'<strong>'+esc(p.signature)+'</strong>';
 case 'coast':return seasideCard()+'<strong>'+esc(p.caption)+'</strong>';
 case 'dialog':return row.map(([a,b],i)=>'<div class="bubble" style="--order:'+i+'"><b>'+esc(a)+'</b><p>'+esc(b)+'</p></div>').join('');
 default:return lines(row)
 }
}
function compose(p){
 const [first,second]=p.title.map(esc);
 const head='<h1>'+first+'<strong>'+(second||'')+(!idx&&theme==='breeze'?inkLine:'')+'</strong></h1>';
 const cue=idx?two(idx)+'　/　'+esc(p.label):esc(p.label);
 const intro='<div class="intro"><div class="cue">'+cue+'</div>'+head+'<p class="copy">'+esc(p.copy)+'</p></div>';
 if(!idx)return intro;
 const plant=theme==='breeze'&&['letter','list'].includes(p.kind)?flower:'';
 return intro+'<div class="area"><article class="'+p.kind+'"><small>'+esc(p.heading)+'</small>'+illustration(p)+plant+'</article></div><div class="note">'+esc(p.note)+'</div>';
}
function measure(){
 const bounds=story.getBoundingClientRect();
 const h=story.querySelector('h1');
 let pts=idx?31:56;
 h.style.fontSize=pts+'px';
 while(h.scrollWidth>h.clientWidth+1&&pts>(idx?24:36))h.style.fontSize=(--pts)+'px';
 const out=[];
 const head=document.querySelector('header');
 if(head.scrollWidth>head.clientWidth+1||head.scrollHeight>head.clientHeight+2)out.push('页眉过长');
 if(h.scrollWidth>h.clientWidth+1)out.push('标题过长');
 const inside=(target,box=story,decoration=false)=>{
  const r=target.getBoundingClientRect(),b=box.getBoundingClientRect();
  if(r.left<b.left-2*zoom||r.right>b.right+2*zoom||r.top<b.top-2*zoom||r.bottom>b.bottom+2*zoom)return false;
  return decoration||target.scrollWidth<=target.clientWidth+1||!target.clientWidth
 };
 if(!inside(story.querySelector('.intro')))out.push('标题或导语超出画面');
 if(!idx&&story.querySelector('.intro').getBoundingClientRect().bottom>bounds.top+300*zoom)out.push('封面导语过长');
 if(idx){
  const a=story.querySelector('article'),zone=a.parentNode;
  const small=()=>a.offsetHeight>zone.offsetHeight-18;
  for(let k=1;k<=2&&small();k++)a.dataset.density=k;
  if(small()||!inside(a,zone,true))out.push('卡片过满，请精简文字或拆页');
  const note=story.querySelector('.note');
  if(note.textContent&&!inside(note))out.push('尾注过长');
  if([...a.querySelectorAll('.big,.row,section,p,.bubble,.swatch,small,strong')].some(el=>el.scrollWidth>el.clientWidth+1))out.push('数据行过宽');
 }
 return out
}
function draw(seconds,force=false){
 position=C(seconds,0,duration);
 const next=Math.min(pages.length-1,starts.findLastIndex(n=>n<=position));
 const elapsed=position-starts[next];
 if(next!==idx||force){
  idx=next;
  document.body.dataset.look=theme;
  document.body.dataset.page=String(idx);
  story.innerHTML=compose(pages[idx]);
  backdrop();
  if(idx&&(!force||still))breeze();else by('turn').classList.remove('fly');
  // Calculate layout before any entrance movement.
  for(const a of document.getAnimations()){a.pause();a.currentTime=2800}
  window.layoutIssues=measure();
  by('counter').textContent=two(idx)+' / '+two(report.pages.length);
  by('previous').disabled=!idx;by('next').disabled=idx===pages.length-1;
  by('themes').querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choice===theme)));
 }
 const t=still||running?elapsed:Math.max(2.8,elapsed);
 for(const a of document.getAnimations()){
  if(a.playState!=='paused')a.pause();
  a.currentTime=(reduced.matches&&!still?2.8:t+(idx?0:.62))*1000
 }
 track.forEach((el,k)=>{el.firstChild.style.transform='scaleX('+C((position-starts[k+1])/(starts[k+2]-starts[k+1]))+')'});
 motion(reduced.matches&&!still?5:position+3.5);
 slider.value=position;
}
function go(to,play){
 running=play&&to<duration;
 position=C(to,0,duration);
 by('play').textContent=running?'暂停':position>=duration?'重播':position?'继续':'播放';
 mark=performance.now();draw(position);
}
function frame(now){
 if(running&&!document.hidden&&now-mark>28){
  const time=position+(now-mark)*rate*.001;mark=now;
  if(time>=duration)go(duration,false);else draw(time)
 }
 requestAnimationFrame(frame)
}
function swap(look){
 theme=look;
 draw(position,true);
}
function panel(visible){
 if(visible)go(position,false);
 by('themes').hidden=!visible;
 by('styles').setAttribute('aria-expanded',String(visible))
}
function saveTheme(){
 const json=JSON.stringify({...report,theme}).replaceAll('<','\\u003c');
 const doc='<!doctype html>'+source.replace(/(<script type="application\/json" id="annual-data">)[\s\S]*?(<\/script>)/,(_,a,b)=>a+json+b);
 const url=URL.createObjectURL(new Blob([doc],{type:'text/html;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='year-'+report.year+'-'+theme+'.html';a.click();
 setTimeout(()=>URL.revokeObjectURL(url),10000)
}
function events(){
 const toggle=()=>go(position>=duration?0:position,!running);
 const jump=n=>go(starts[C(idx+n,0,pages.length-1)],running);
 by('play').onclick=()=>{panel(false);toggle()};by('next').onclick=()=>{panel(false);jump(1)};by('previous').onclick=()=>{panel(false);jump(-1)};
 by('rate').onclick=()=>{rate=({1:1.25,1.25:1.5,1.5:2,2:.75,.75:1})[rate];by('rate').textContent=rate+'×'};
 slider.onpointerdown=()=>{keepGoing=running;go(position,false)};
 slider.oninput=()=>go(+slider.value,false);
 slider.onchange=()=>{go(+slider.value,keepGoing);keepGoing=false};
 by('styles').onclick=()=>panel(by('themes').hidden);
 story.onpointerdown=e=>{touch=[e.clientX,e.clientY]};
 story.onpointercancel=()=>touch=null;
 story.onpointerup=e=>{
  if(!touch)return;
  const x=e.clientX-touch[0],y=e.clientY-touch[1];touch=null;
  if(!by('themes').hidden){panel(false);return}
  if(Math.abs(x)>50&&Math.abs(y)<Math.abs(x))jump(x<0?1:-1);
  else if(Math.abs(x)<8&&Math.abs(y)<8)toggle()
 };
 document.onkeydown=e=>{
  if(e.key==='Escape')panel(false);
  if(e.ctrlKey||e.metaKey||e.altKey||e.target===slider)return;
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}
  if(e.key==='ArrowLeft')jump(-1);
  if(e.key==='ArrowRight')jump(1);
  if(e.key==='Home')go(0,false)
 };
 document.onvisibilitychange=()=>mark=performance.now();
 window.onresize=resize
}
by('themes').innerHTML=Object.entries(looks).map(([k,[name,blurb]],i)=>'<button data-choice="'+k+'" title="'+blurb+'"><i></i>'+two(i+1)+' '+name+'</button>').join('')+'<button id="keep">保存此风格的网页</button>';
by('themes').querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{swap(b.dataset.choice);panel(false)});
by('keep').onclick=saveTheme;panel(false);
document.body.classList.toggle('capture',still);
resize();
window.annualReady=Promise.all([by('art').decode(),document.fonts.ready]).then(()=>{
 draw(0,true);
 if(still){
  window.annual={draw,swap,starts,duration};
 }else{
  events();requestAnimationFrame(frame)
 }
 return true
});
