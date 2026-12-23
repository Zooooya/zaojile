(() => {
'use strict';
const $=id=>document.getElementById(id), stage=$('stage'),zone=$('zone'),screen=$('paint');
let c=screen.getContext('2d');
const {min,max,sin,cos,PI,abs,floor}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)), TAU=2*PI;
const order=window.fillingOrder,seq=['一','二','三'],ys=[611,694,781];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const atlas={shrimp:0,beef:1,pork:2,egg:3,charsiu:4,mushroom:5,chicken:6,corn:7,chive:8,cilantro:9,liver:10,celery:11,lettuce:12,onion:13};
// Individual isolated sprites in the painted ingredient atlas, with an empty gutter.
const cuts=[[66,73,228,240],[330,70,285,245],[634,75,285,241],[940,66,286,243],
 [30,368,284,255],[322,355,290,255],[627,358,294,245],[956,360,251,243],
 [30,644,285,250],[322,640,270,273],[614,654,300,246],[940,645,284,248],
 [28,929,290,259],[330,947,278,214],[631,928,250,250],[986,967,172,185]];
const ingredientName=id=>id==='shrimp'?'虾仁':id==='egg'?'蛋液':id==='onion'?'葱花':window.rollMenu.names[id];
// Each strip has a different rhythm. The player follows a loose brushstroke,
// not a grid of targets. Artwork is anchored to the actual stroke at contact.
const trails=[
  [[.008,5],[.083,-10],[.222,13],[.373,4],[.426,-14],[.517,4],[.692,12],[.796,-12],[.862,9],[.984,-7]],
  [[.018,-9],[.155,8],[.229,-9],[.397,0],[.478,14],[.609,-10],[.76,6],[.834,-11],[.986,8]],
  [[.012,10],[.079,-9],[.204,3],[.317,-12],[.453,7],[.514,-10],[.656,0],[.805,11],[.859,-9],[.974,-3]]
];
const bits={beef:99,pork:92,shrimp:80,charsiu:95,liver:93,mushroom:71,chicken:88,
            corn:18,chive:62,celery:15,lettuce:30,cilantro:43,egg:101};
const onion=order.onion!=='走葱',greenCount=order.onion==='少葱'?1:order.onion==='多葱'?4:2;
const tasks=[];
const dishSeed=Math.floor(Math.random()*65000);
for(const [row,roll] of order.rows.entries()){
  const kinds=roll.items.length;
  if(!kinds)continue;
  const hw=[331,357,382][row];
  const groups=roll.items.map((a,type)=>({...a,row,kinds,type,points:[]}));
  const path=trails[row].map(p=>p.slice());
  // Keep the ribbon recognizable, but vary which gaps appear on the left.
  if(seed(dishSeed+29*row)>.5){
    path.reverse();
    for(const p of path)p[0]=1-p[0];
  }
  // For larger orders add morsels in the larger clearings. A mixed filling
  // shares one path, so its ingredients nestle together along a single roll.
  const extra=roll.items.reduce((k,a)=>k+min(3,a.count-1),0);
  const target=min(23,max(path.length,kinds===1?0:kinds<5?12:2*kinds)+extra*2);
  while(path.length<target){
    let m=1;
    for(let j=2;j<path.length;j++)if(path[j][0]-path[j-1][0]>path[m][0]-path[m-1][0])m=j;
    path.splice(m,0,[(path[m-1][0]+path[m][0])*.5,path[m-1][1]+path[m][1]>0?-15:15]);
  }
  // Relative portion weights, with at least one opportunity for each ingredient.
  const quota=groups.map(q=>min(3,q.count));
  for(let j=0;j<path.length;j++){
    let k=0;
    for(let l=1;l<kinds;l++)if(groups[l].points.length/quota[l]<groups[k].points.length/quota[k])k=l;
    const q=groups[k],key=dishSeed+row*1009+j*19;
    const [u,dy]=path[j],size=bits[q.id]*(1+row*.042)*(.86+.27*seed(key+1))*clamp((10/path.length)**.56,.61,1.03);
    q.points.push({x:767+hw*(2*u-1)+(seed(key)-.5)*11,y:ys[row]+dy+(seed(key+2)-.5)*8,
      size,key,slot:j,form:([3,1,0,2,1,3,1,0,2,3,2,0,1][j%13]+row*3)%4});
  }
  tasks.push(...groups);
}
if(onion)tasks.push({row:-1,id:'onion',name:'葱花',count:greenCount,
 points:[427,507,587,681,748,863,940,1024,1117].map((x,slot)=>({x,y:694+sin(slot*1.8)*9,slot,key:dishSeed+slot*91}))});

let index=0,mask=0,plainDone=false,grip=null,focus=0,keyboard=false,hover=null,notice='',until=0,errorAt=-10;
let drops=[],history=[],scores=[],end=-10,face=-1,prevFocus=null,loaded=false;
let quiet=false,audio=null,raf=0,last=0,expire=0;
const now=()=>performance.now()/1000;
const item=()=>tasks[index],done=()=>tasks.length?index===tasks.length:plainDone;
function stars(){
  if(done())return 3;
  if(!index)return 0;
  return item().row<0?2:min(2,item().row);
}
let fieldWidth=screen.width;
function fit(){
  const s=window.counterView.fit();
  const w=min(3072,Math.round(1536*s*(window.devicePixelRatio||1)/3)*3);
  // 只给筷子和手臂在右侧多留绘制空间。布框、命中和缓存仍用原来的 1536 单位。
  const extra=document.documentElement.dataset.phone==='landscape'?
    max(0,Math.ceil((innerWidth-1536*s)*.5*w/(1536*s))):0;
  if(w>0&&(w!==fieldWidth||screen.width!==w+extra)){
    fieldWidth=w;screen.width=w+extra;screen.height=w*2/3;
    screen.style.width=extra?1536*(1+extra/w)+'px':'';
  }
  paint();
}
function tone(notes,volume=.046,type='sine'){
  if(quiet||document.hidden)return;
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
    notes.forEach((f,n)=>{
      const at=audio.currentTime+.006+n*.082,osc=audio.createOscillator(),amp=audio.createGain();
      osc.type=type;osc.frequency.value=f;osc.frequency.exponentialRampToValueAtTime(f*1.036,at+.035);
      amp.gain.setValueAtTime(.0001,at);amp.gain.exponentialRampToValueAtTime(volume,at+.01);
      amp.gain.exponentialRampToValueAtTime(.0001,at+.34);
      osc.connect(amp);amp.connect(audio.destination);osc.start(at);osc.stop(at+.38);
    });
  }catch{}
}
window.setMarketQuiet=v=>{quiet=Boolean(v);$('sound').setAttribute('aria-pressed',String(!quiet));if(quiet)audio?.suspend().catch(()=>{})};
$('sound').onclick=()=>{setMarketQuiet(!quiet);window.webkit?.messageHandlers?.marketSound?.postMessage(quiet);window.zaoSound('button')||tone([784,988])};
function flash(s,wrong=false){
  notice=s;until=now()+1.32;if(wrong){errorAt=now();window.zaoSound('wrong')}
  clearTimeout(expire);
  expire=setTimeout(()=>{notice='';label();paint()},1340);
  label();paint();
}
const onionText=order.onion==='照常'?'落葱花':order.onion;
function text(id,value){if($(id).textContent!==value)$(id).textContent=value}
function label(){
  const cur=item(),ready=done();
  const kind=cur&&ingredientName(cur.id);
  const header=cur?.row>=0?order.rows[cur.row].title:ready?'下馅完成':cur?'撒葱花':'斋肠';
  text('dish',header);
  text('sub',cur?.row>=0?'第'+seq[cur.row]+'条 · '+kind+(cur.count===1?'':' × '+cur.count):order.soy+' · '+onionText);
  const normal=ready?'下好馅啦，等蒸咯！':!cur?'斋肠走葱，留住米香':cur.row<0?'横着轻扫，撒上葱花':mask?(grip?'轻轻拖动，顺势铺开':'在亮处补点'+kind):order.lesson&&cur.id==='shrimp'?'沿金线横拖，铺上虾仁':cur.id==='egg'?'沿金线淋上蛋液':'沿金线轻轻铺开'+kind;
  const waiting=grip&&grip.start.index!==index&&!ready;
  text('tip',waiting?(cur.row<0?'松手，准备撒葱花':cur.row===tasks[grip.start.index].row?'松手，再加'+kind:'松手，换下一排'):now()<until?notice:normal);
  $('undo').disabled=!history.length;
  $('retry').hidden=!ready;$('home').hidden=true;
  $('toSteam').hidden=!ready;
  $('steamStep').disabled=!ready;
  $('steamStep').setAttribute('aria-label',ready?'去蒸制':'完成下馅后蒸制');
  $('undo').hidden=ready;$('order').hidden=ready||!cur;$('plain').hidden=ready||!!cur;
  $('help').setAttribute('aria-label','下馅，已得'+stars()+'颗星，查看点单');
}
document.addEventListener('pointerdown',e=>{
  if(e.button===0 && e.target.closest?.('nav button:disabled'))window.zaoSound('wrong');
},true);
function doneStep(special){
  const before=stars();index++;mask=0;focus=0;hover=null;
  const after=stars();
  for(let i=before;i<after;i++)scores[i]=now()+.12*(i-before);
  if(done()){end=now();window.zaoSound('finish')||tone([523,659,784,1046],.056)}
  else if(after>before)tone([659,880],.038);
  else if(!special)window.zaoSound('fill')||tone([740],.038);
}
function place(i,y=null,dir=0){
  const cur=item();if(!cur||mask&(1<<i))return;
  const base=cur.points[i],p={...base},row=cur.row;
  if(row>=0&&y!=null)p.y=ys[row]+clamp((base.y-ys[row])*.97+(y-ys[row])*.64,-26,26);
  const prev=cur.id==='egg'?drops.findLast(d=>d.item===cur&&Math.abs(d.n-i)===1):null;
  const d={item:cur,n:i,p,dir,t:now(),prev};
  if(row<0)d.greens=pinch(p);
  mask|=1<<i;until=0;drops.push(d);
  const lastPoint=mask===(1<<cur.points.length)-1;
  const special=cur.id==='beef'||cur.id==='onion'||cur.id==='egg';
  if(cur.id==='egg'){
    if(!grip)window.zaoSound('eggTap');
    else {
      grip.eggHits=(grip.eggHits||0)+1;
      if(grip.eggHits===2){grip.pourAt=now();window.zaoSound('-eggTap');window.zaoSound('eggFlow')}
    }
  }else if(special)window.zaoSound(cur.id);
  if(!special&&!lastPoint&&!window.zaoSound('fill')&&i%2===0)tone([cur.row<0?850+i*31:[523,587,659,784,880,988][(i/2)%6]],.026);
  if(lastPoint)doneStep(special);
  else {focus=cur.points.findIndex((p,j)=>!(mask&(1<<j)))}
  label();
}
function snapshot(){return {index,mask,focus,n:drops.length,stars:stars()}}
function stop(cancel=false){
  if(!grip)return;
  const held=grip;grip=null;zone.classList.remove('grip');
  if(held.pointer!=null&&zone.hasPointerCapture?.(held.pointer))zone.releasePointerCapture(held.pointer);
  if(held.eggHits===1&&!cancel)window.zaoSound('eggTap');
  if(held.eggHits>1){
    window.zaoSound('-eggFlow');
    if(!cancel&&now()-held.pourAt<.26)window.zaoSound('eggTap');
  }
  if(held.start.n!==drops.length){
    if(cancel)restore(held.start);else history.push(held.start);
  }
  label();paint();
}
function restore(s){
  index=s.index;mask=s.mask;focus=s.focus;drops.length=s.n;scores.length=s.stars;
  end=-10;plainDone=false;until=0;hover=null;errorAt=-10;
}
$('undo').onclick=()=>{
  stop();if(!history.length)return;
  restore(history.pop());label();window.zaoSound('button')||tone([622,494]);paint();
};
$('retry').onclick=()=>{
  stop();history.length=0;restore({index:0,mask:0,n:0,stars:0,focus:0});label();window.zaoSound('button')||tone([392,523]);paint();
};
$('plain').onclick=()=>{
  if(tasks.length||plainDone)return;
  plainDone=true;end=now();scores=[end,end+.12,end+.24];label();window.zaoSound('finish')||tone([523,659,784,1046]);paint();
};
function xy(e){
  const b=stage.getBoundingClientRect();
  const x=(e.clientX-b.left)*1536/b.width,y=(e.clientY-b.top)*1024/b.height;
  // Only the requested row accepts food. Help the thumb track the gold line.
  const cur=item();
  if(e.pointerType==='touch'&&cur?.row>=0){
    const cy=ys[cur.row],dy=y-cy;
    if(abs(dy)<=min(68,max(43,19*1536/b.width)))return [x,cy+dy*.58];
  }
  return [x,y];
}
function inside(q,x,y){
  if(!q||y<559||y>842||abs(x-767)>422+(y-560)*.38)return false;
  return q.row<0||abs(y-ys[q.row])<=43;
}
function run(x,y){
  const q=item();
  if(!grip||!q||grip.start.index!==index)return;
  grip.x=x;grip.y=y;
  if(!inside(q,x,y)){grip.last=null;return}
  const prev=grip.last||{x,y},dx=x-prev.x;
  grip.last={x,y};
  const ids=q.points.map((p,i)=>i);
  if(dx<0)ids.reverse();
  for(const i of ids){
    if(item()!==q)break;
    const p=q.points[i];
    if(p.x<min(x,prev.x)-21||p.x>max(x,prev.x)+21)continue;
    const f=dx?clamp((p.x-prev.x)/dx):1;
    place(i,prev.y+(y-prev.y)*f,Math.sign(dx));
  }
}

function stroke(e){
  const samples=e.getCoalescedEvents?.()||[];
  for(const p of samples)run(...xy(p));run(...xy(e));if(reduce.matches)paint();
}
zone.onpointerdown=e=>{
  if(!loaded||grip||e.button!==0||!$('curtain').hidden||done())return;
  const [x,y]=xy(e),q=item();keyboard=false;hover=null;
  if(!q){flash('点「留白就好」，保留米香');return}
  if(y<560&&((x>1110&&y>310)||(q.row>=0&&x>=975&&y>470))){
    if(x>1325&&q.row>=0){window.zaoSound('wrong');flash(onion?'摆好三条，再撒葱花':'这碟走葱，先别放');return}
    if(e.isTrusted)zone.setPointerCapture(e.pointerId);
    grip={pointer:e.pointerId,start:snapshot(),x,y,last:null};
    zone.classList.add('grip');flash('拖到金线上，轻轻划过');tone([550]);return;
  }
  if(!inside(q,x,y)){
    if(y>530&&y<884)flash(q.row<0?'沿布面轻扫，撒上葱花':'先摆第'+seq[q.row]+'条，跟着金线走',true);
    return;
  }
  e.preventDefault();
  if(e.isTrusted)zone.setPointerCapture(e.pointerId);
  grip={pointer:e.pointerId,start:snapshot(),x,y,last:null};zone.classList.add('grip');
  if(q.points.every(p=>abs(p.x-x)>21)){
    const near=q.points.map((p,j)=>({j,dist:abs(p.x-x)})).filter(p=>!(mask&(1<<p.j))).sort((a,b)=>a.dist-b.dist)[0];
    if(near&&near.dist<48)place(near.j,y);
  }
  stroke(e);
};
zone.onpointermove=e=>{
  if(grip){if(e.pointerId===grip.pointer)stroke(e);return}
  keyboard=false;
  const [x,y]=xy(e);
  hover=inside(item(),x,y)?{x,y}:null;
  zone.style.cursor=hover?'crosshair':item()&&y<560&&((x>1110&&y>310)||(item().row>=0&&x>=975&&y>470))?'grab':'';
  if(reduce.matches)paint();
};
zone.onpointerleave=()=>{hover=null;zone.style.cursor='';if(reduce.matches)paint()};
zone.onpointerup=e=>{if(grip&&e.pointerId===grip.pointer){stroke(e);stop()}};
zone.onpointercancel=()=>stop(true);zone.onlostpointercapture=()=>stop();
window.addEventListener('blur',()=>{stop();hover=null});
function openSheet(){
  stop();prevFocus=document.activeElement;
  $('curtain').hidden=false;$('resume').focus({preventScroll:true});sync();
}
function closeSheet(){
  $('curtain').hidden=true;(prevFocus?.isConnected?prevFocus:zone).focus({preventScroll:true});sync();
}
$('guest').textContent=order.customer;
$('detail').textContent=order.customer+'　·　'+order.soy+'　·　'+onionText;
for(const [i,row] of order.rows.entries()){
  const li=document.createElement('li'),lead=document.createElement('strong'),body=document.createElement('span');
  lead.textContent='第'+seq[i]+'条';body.textContent=row.title+'　'+(row.items.map(a=>a.name+(a.count===1?'':' × '+a.count)).join('、')||'不放馅料');
  li.append(lead,body);$('rolls').append(li);
}
$('adjust').href=order.adjustURL;$('again').href=order.againURL;
if(order.shopID||order.lesson){
  $('heading').textContent=order.lesson?'布拉肠教学':'小灶点单纸';
  $('avatar').title=order.lesson?'看看教学点单纸':'看看小灶点单纸';
  $('ticket').querySelector('.stamp').innerHTML=order.lesson?'教<br>学':'小<br>灶';
  if(order.lesson)$('guide').textContent='按住金线的一头，横拖到另一头。松手换行，漏了就点亮处补上。三行虾仁铺好，再横扫一次撒葱花。';
  $('adjust').remove();
  const leave=$('curtain').querySelector('.choices a[href="西关早市.html"]');
  leave.parentElement.style.gridTemplateColumns='repeat(3,1fr)';
  for(const link of [leave,$('home')]){
    link.href=order.homeURL;link.textContent=order.homeText;
  }
}
for(const key of ['avatar','order','help','ticket'])$(key).onclick=openSheet;
$('previous').onclick=()=>{location.href=order.againURL};
$('back').onclick=()=>{if(history.length&&!done())openSheet();else location.href=order.homeURL};
$('close').onclick=$('resume').onclick=closeSheet;
$('curtain').onclick=e=>{if(e.target===$('curtain'))closeSheet()};
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(!$('curtain').hidden){
    if(e.key==='Escape'){e.stopImmediatePropagation();closeSheet()}
    if(e.key==='Tab'){
      const list=[...$('curtain').querySelectorAll('button,a')],at=list.indexOf(document.activeElement);
      e.preventDefault();list[(at+(e.shiftKey?-1:1)+list.length)%list.length].focus();
    }
    return;
  }
  if(stage.classList.contains('steaming'))return;
  if(e.key==='Escape'){openSheet();return}
  if(e.key==='Enter'&&done()&&!e.repeat&&!e.target.closest('button,a')){e.preventDefault();$('toSteam').click();return}
  if(e.key==='Backspace'){e.preventDefault();if(!done())$('undo').click();return}
  if(e.key==='r'||e.key==='R'){if(done())$('retry').click();return}
  if(grip||!loaded||!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return;
  if((e.key==='Enter'||e.key===' ')&&e.target.closest('button,a'))return;
  e.preventDefault();keyboard=true;hover=null;zone.focus({preventScroll:true});
  const q=item();
  if(!q){if(!done())$('plain').click();return}
  if(e.key.startsWith('Arrow')){
    const n=q.points.length;
    do{focus=(focus+n+(e.key==='ArrowLeft'?-1:1))%n}while(mask&(1<<focus));
  }else if(!e.repeat){history.push(snapshot());place(focus)}
  paint();
});


function ellipse(x,y,w,h,fill,stroke,line=1){
  c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=line;c.strokeStyle=stroke;c.stroke()}
}
function glow(x,y,s,base){
  const g=c.createRadialGradient(x,y,0,x,y,s);
  g.addColorStop(0,base);g.addColorStop(1,'#ffbb3000');c.fillStyle=g;c.fillRect(x-s,y-s,s*2,s*2);
}
function gleam(x,y,s,a=1){
  if(s<.1||a<.01)return;
  c.save();c.globalAlpha*=clamp(a);glow(x,y,s*2.6,'#ffcd53ef');
  c.translate(x,y);c.lineJoin='round';c.beginPath();c.moveTo(0,-s);
  for(let k=0;k<4;k++){c.quadraticCurveTo(s*.105,-s*.105,s,0);c.rotate(PI/2)}
  c.fillStyle='#fffde4';c.fill();c.strokeStyle='#ffa318';c.lineWidth=1.2;c.stroke();c.restore();
}
function star(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);glow(0,0,27,'#ffda20ee');c.beginPath();
  for(let j=0;j<10;j++){const r=j%2?9:15;c.lineTo(sin(j*PI/5)*r,-cos(j*PI/5)*r)}
  c.closePath();const g=c.createLinearGradient(0,-16,0,16);g.addColorStop(0,'#fff8a3');g.addColorStop(.58,'#ffe232');g.addColorStop(1,'#ff8c0f');
  c.fillStyle=g;c.fill();c.strokeStyle='#914105';c.lineWidth=2.2;c.lineJoin='round';c.stroke();c.restore();
}
const smoke=document.createElement('canvas');smoke.width=smoke.height=112;
const b=smoke.getContext('2d'),fog=b.createRadialGradient(56,56,0,56,56,54);
fog.addColorStop(0,'#fff9e0dd');fog.addColorStop(1,'#fff9ed00');b.fillStyle=fog;b.fillRect(0,0,112,112);
function atmosphere(t){
  c.save();
  for(let k=0;k<3;k++)for(let n=0;n<14;n++){
    const v=(t*(.3+.04*k)+n/14)%1;
    const x=[422,951,1089][k]+sin(1.8*t+1.7*k-v*6.2)*(12+v*20),y=[431,360,438][k]-v*235,r=27+56*v;
    c.globalAlpha=sin(PI*v)*.098;
    c.drawImage(smoke,x-r/2,y-r*.59,r,r*1.18);
  }
  c.globalAlpha=.7;
  for(let j=0;j<17;j++){
    const p=(.724*j+.14*t)%1;
    glow(35+(j*469)%1450+sin(t*.29+j)*20,540-p*310,3+6*sin(PI*p),'#fff8b9ee');
  }
  c.restore();
}
function sprite(num,x,y,w,rot=0,flatten=.87){
  const [a,b,u,v]=cuts[num],h=w*v/u*flatten;
  c.save();c.translate(x,y);c.rotate(rot);c.drawImage($('food'),a,b,u,v,-w/2,-h/2,w,h);c.restore();
}
function seed(v){const s=sin(340.18*v+21.7)*851.115;return s-floor(s)}
// The isolated art held in the chopsticks stays unchanged. As it lands, a
// different drawing unfurls. Flat slices, loose grains and liquids settle
// differently. Work in the perspective of the cloth, with the front edge lower.
const slivers=[
  [13,86,362,137],[410,44,351,197],[792,75,361,151],[1201,55,285,176],
  [68,272,244,225],[393,286,360,187],[840,273,242,222],[1179,279,325,207],
  [17,559,354,155],[423,539,304,186],[773,554,377,165],[1228,534,254,193],
  [37,790,306,197],[393,801,369,183],[781,795,362,171],[1224,779,261,212]
];
const singles={beef:[0,1,2,3],shrimp:[4,5,6,7],pork:[8,9],charsiu:[10,11],
 mushroom:[12],chicken:[13],liver:[14],cilantro:[15]};
const settledImages=new Map();
function wetArt(i){
  if(settledImages.has(i))return settledImages.get(i);
  const [x,y,w,h]=slivers[i],im=document.createElement('canvas');
  im.width=w;im.height=h;
  const ctx=im.getContext('2d');
  ctx.drawImage($('loose'),x,y,w,h,0,0,w,h);
  if(i>=4&&i<=7){
    ctx.drawImage($('loose'),x,y,w,h,0,0,w,h);
    ctx.save();ctx.globalCompositeOperation='source-atop';
    ctx.fillStyle='#ff822017';ctx.fillRect(0,0,w,h);ctx.restore();
    ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=.49;
    ctx.drawImage(im,0,0);ctx.restore();
  }
  const milk=ctx.createLinearGradient(0,h*.4,0,h);
  milk.addColorStop(0,'#fff8f000');milk.addColorStop(.55,'#fff3e42a');milk.addColorStop(.9,'#fff8ef88');milk.addColorStop(1,'#fffdf7db');
  ctx.globalCompositeOperation='source-atop';ctx.fillStyle=milk;ctx.fillRect(0,0,w,h);
  settledImages.set(i,im);return im;
}
function inHand(q,i,x,y){
  const num=q.id==='shrimp'&&i%2?14:atlas[q.id];
  c.save();c.shadowColor='#79361760';c.shadowBlur=13;c.shadowOffsetY=8;
  sprite(num,x,y,75,(seed(i+q.row*3)-.5)*.4,.95);c.restore();
}
function glint(x,y,w,r){
  c.save();c.translate(x,y);c.rotate(r);
  c.fillStyle='#fffef8e3';c.beginPath();c.moveTo(-w*.6,0);
  c.quadraticCurveTo(-w*.12,-2.3,w*.5,.2);
  c.quadraticCurveTo(0,.75,-w*.6,0);c.fill();
  ellipse(w*.68,.5,1.65,.88,'#fffdfa');c.restore();
}
const ribbons=[
  [25,89,336,110],[419,94,316,87],[792,68,331,131],[1177,109,322,50],
  [42,325,302,135],[429,305,296,150],[816,330,287,116],[1219,298,253,159],
  [112,572,167,156],[430,545,289,197],[844,545,235,196],[1232,569,220,141],
  [129,842,133,116],[492,830,171,140],[841,847,217,123],[1219,797,235,185]
];
function scatter(i,x,y,w,angle,aspect=1,flip=false){
  const [u,v,r,s]=ribbons[i],h=w*s/r;
  c.save();c.translate(x,y);c.scale(flip?-1:1,aspect);c.rotate(angle);
  c.drawImage($('herbs'),u,v,r,s,-w/2,-h/2,w,h);c.restore();
}
function looseBits(q,p,x,y,k){
  const long=q.id==='chive',num={corn:8,celery:10,lettuce:9}[q.id];
  const n=long?2:num===9?3:5;
  for(let j=0;j<n;j++){
    const r=p.key+j*21,sz=p.size*k*(.78+.52*seed(r+8));
    scatter(long?4+(p.form+j)%4:num,x+(seed(r)-.5)*70,y+(seed(r+1)-.5)*37,sz,
      (seed(r+5)-.5)*(long?1.4:3),.7+.2*seed(r+6),seed(r+7)>.5);
  }
}
// Beaten egg flows between the gestures. Lay the wider pools and their
// tapering ends over a narrow continuous stream, underneath the other fillings.
function eggPool(d,x,y,k){
  const {p,prev}=d,r=p.key,w=p.size*k;
  c.save();
  if(prev){
    const a=prev.p;
    const ax=x+(a.x-x)*k,ay=y+(a.y-y)*k;
    const lng=Math.hypot(ax-x,ay-y);
    scatter(seed(r)>.5?1:3,(ax+x)/2,(ay+y)/2,lng+22,Math.atan2(ay-y,ax-x),.68);
  }
  scatter(seed(r+1)<.4?0:2,x,y,w*(.94+seed(r+6)*.65),(seed(r+4)-.5)*.48,.64+.37*seed(r+2),seed(r+7)>.5);
  if(seed(r+5)>.5)scatter(1,x+12,y+13,w*.79,-.1,.66);
  c.restore();
}
function laidPiece(num,x,y,width,angle,flip,ratio,s){
  const im=wetArt(num),h=im.height/im.width*width;
  c.save();c.translate(x,y);c.scale(flip?-1:1,ratio);c.rotate(angle);
  // A narrow amber occlusion edge gives way to light where the milk laps up.
  c.globalAlpha=.16;
  c.drawImage(im,-width*.5+1.1,-h*.5+3,width,h);
  c.globalAlpha=1;
  c.drawImage(im,-width*.5,-h*.5,width,h);c.restore();
  const z=width*(.17+.19*seed(s+1));
  glint(x+width*(seed(s)-.5)*.42,y+h*ratio*.34,z,-.12+sin(angle)*.36);
}
function settle(d,t){
  const {item:q,p}=d,age=t-d.t;
  const v=reduce.matches?1:clamp(age/.31),fall=1-(1-v)**3;
  const x=p.x-(1-fall)*d.dir*11,y=p.y-(1-fall)*23;
  const k=.54+.46*fall+.055*sin(v*PI),r=p.key;
  if(v<1){
    ellipse(x,y+6,p.size*(.16+v*.64),5+v*15,null,'rgba(255,255,255,'+(.93*(1-v))+')',2.4);
    gleam(x-16+8*v,y-15-28*v,8*sin(PI*v));
  }
  if(q.id==='egg'){eggPool(d,x,y,k);return}
  if(!singles[q.id]){looseBits(q,p,x,y,k);return}
  const set=singles[q.id],num=set[p.form%set.length],shrimp=q.id==='shrimp';
  let w=p.size*k;
  if(q.id==='beef'&&[0,2].includes(num))w*=.81;
  if(num===7)w*=1.1;
  const tilt=(seed(r+4)-.5)*(shrimp?2.6:q.id==='cilantro'?4.3:1.13)+(1-fall)*d.dir*.4;
  // The long beef ribbons fold over in places, with small torn flakes near them.
  if((q.id==='beef'||q.id==='pork') && ([0,4,7].includes(p.slot)||q.count>1)){
    laidPiece(set[(p.form+1)%set.length],x+(seed(r+7)-.5)*w*.77,y+(seed(r+3)>.5?-1:1)*14,w*.54,-tilt-.21,true,.68,r+10);
  }

  if(q.id==='cilantro'&&seed(r+9)>.4){
    scatter(15,x,y,w*1.18,tilt,.86,seed(r)>.5);
  }else if(shrimp&&num===5){
    c.save();c.globalAlpha=.83;
    sprite(seed(r+6)>.5?14:0,x,y,w*.87,tilt*.9,.75);c.restore();
    glint(x+6,y+w*.244,w*.4,-.07);
  }else laidPiece(num,x,y,w,tilt,seed(r+6)>.5,(shrimp?.70:.74)+.09*seed(r+8),r);
}
function garnish(d,t){
  const p=reduce.matches?1:clamp((t-d.t)/.37);
  // Split one pinch across the three rolls, leaving some patches bare.
  for(const a of d.greens){
    const u=(1-p)**2,x=a.x+u*a.vx,y=a.y-u*a.h,w=a.w*(.55+.45*p);
    c.save();c.globalAlpha=.91;
    scatter(a.variant,x,y,w,a.turn-u*1.5,a.flat);
    c.restore();
  }
}
function pinch(p){
  const greens=[];
  for(let i=0;i<3;i++){
    const key=p.key+i*1101;
    if(seed(key+4)<.21&&greenCount<4)continue;
    const count=Math.ceil(greenCount*(.6+1.7*seed(key+2)));
    const cx=p.x+(seed(key+5)-.5)*83,cy=ys[i]+(seed(key+6)-.5)*46;
    for(let j=0;j<count;j++){
      const b=key+j*23,r=seed(b+9)<.23?77:42;
      const x=clamp(cx+(seed(b+11)-.5)*r*1.67,402-23*i,1132+23*i);
      const y=clamp(cy+(seed(b+10)-.5)*r,577,817);
      greens.push({x,y,vx:(seed(b+2)-.5)*80,h:31+seed(b+13)*61,w:10+seed(b+1)*12,variant:[11,12,13,13,14][floor(seed(b+14)*5)],turn:seed(b+7)*5,flat:.58+.46*seed(b+17)});
    }
  }
  return greens;
}

function bead(i,t){
  const x=[324,292,259][i],y=ys[i];
  const isEmpty=!order.rows[i].items.length,lit=item()?.row===i,pass=!tasks.slice(index).some(q=>q.row===i);
  c.save();c.translate(x,y);if(lit)glow(0,0,43,'#ffc12dce');
  c.shadowColor='#62311655';c.shadowBlur=6;c.shadowOffsetY=3;
  ellipse(0,0,24,24,lit?'#bc4218':pass?'#176d5c':'#fff3d7','#bb7024',2.6);c.shadowColor='transparent';
  ellipse(0,0,20.5,20.5,null,lit||pass?'#ffdc85':'#edbe72',1.6);
  c.fillStyle=lit||pass?'#fff3d3':'#9b5619';c.textAlign='center';c.textBaseline='middle';
  if(pass&&!isEmpty){
    c.lineWidth=3.5;c.lineCap='round';c.lineJoin='round';c.strokeStyle='#fff3ca';
    c.beginPath();c.moveTo(-9,0);c.lineTo(-3,7);c.lineTo(10,-7);c.stroke();
  }else {c.font='26px ink,serif';c.fillText(isEmpty?'斋':seq[i],0,1)}
  c.restore();
}
function guide(q,t){
  if(!q||grip&&grip.start.index!==index)return;
  const pts=q.points, row=q.row<0?1:q.row;
  const y=x=>ys[row]+6*sin((x-393)/105+row*2)+3*sin(x/47);
  c.save();c.lineCap='round';
  // Only the missing stretches remain lit. No repeated drop markers.
  for(let i=0;i<pts.length;i++){
    if(mask&(1<<i))continue;
    const a=i,before=pts[i-1];
    while(i+1<pts.length&&!(mask&(1<<(i+1))))i++;
    const next=pts[i+1],l=pts[a].x-(before?min(36,(pts[a].x-before.x)*.42):16);
    const r=pts[i].x+(next?min(36,(next.x-pts[i].x)*.42):16);
    const grad=c.createLinearGradient(l,0,r,0);
    grad.addColorStop(0,'#d3882000');grad.addColorStop(.15,'#df842ccb');
    grad.addColorStop(.76,'#ef9c18c0');grad.addColorStop(1,'#ffca4700');
    c.beginPath();c.moveTo(l,y(l));
    for(let px=l+4;px<r;px+=4)c.lineTo(px,y(px));
    c.lineWidth=6;c.strokeStyle='#fffce484';c.stroke();
    c.lineWidth=2.25;c.strokeStyle=grad;c.stroke();
    const x=l+(r-l)*(.1+.8*(1-cos(t*2.2))*.5);
    gleam(x,y(x),8+sin(t*4)*1.2);
    if(a===i||!mask)gleam(pts[a].x,y(pts[a].x),11+2*sin(t*3));
    if(!mask&&i>a)gleam(pts[i].x,y(pts[i].x),10+2*cos(t*3));
  }
  if(keyboard){
    const p=pts[focus];
    ellipse(p.x,p.y,23,13,'#ffdf8499','#157966',2);gleam(p.x,p.y,12);
  }
  c.restore();
}

// 原画的两条裁边都在白色暗花袖子上。沿金边方向取一段完整布纹，
// 在局部袖轴上接长，再与原手势绕筷尖一起转。静态纹理只在第一次横屏时生成。
let longStick;
function reachStick(){
  if(longStick)return longStick;
  const source=$('stick'),fabric=document.createElement('canvas');
  const x=1256,y=754,cut=131,angle=PI/4;
  fabric.width=56;fabric.height=400;
  const f=fabric.getContext('2d');
  f.translate(fabric.width-cut,144);f.rotate(-angle);
  f.drawImage(source,-x,-y);
  const arm=document.createElement('canvas');
  arm.width=2250;arm.height=1800;
  const a=arm.getContext('2d');
  a.translate(x,y);a.rotate(angle);
  a.save();a.beginPath();a.rect(-1550,-900,1550+cut,1800);a.clip();
  a.rotate(-angle);a.drawImage(source,-x,-y);a.restore();
  let from=cut-1;
  for(let i=0;i<6;i++){
    const length=128+i*18;
    a.save();a.translate(from,0);
    if(i%2===0){a.translate(length,0);a.scale(-1,1)}
    a.drawImage(fabric,0,-144,length,400);a.restore();
    from+=length-1;
  }
  return (longStick=arm);
}

function chopsticks(q,t){
  if(!q||grip&&grip.start.index!==index)return;
  if(q.row<0){
    if(grip||hover){
      const {x,y}=grip||hover;
      glow(x,y,28,'#ffc73392');
      for(let i=0;i<3;i++)sprite(15,x+cos(i*2.1+t)*11,y+sin(i*2.1+t)*9,16,i,1);
    }
    return;
  }
  const point=q.points[focus]||q.points[0];
  let x,y;
  const tracking=grip||hover;
  if(tracking){
    x=clamp(tracking.x,170,1490);y=clamp(tracking.y-17,x>1140?319:455,851);
  }else{
    // Rest clear of the gold path. The tips always lead, the wrist exits the frame.
    x=keyboard?point.x:1050;y=keyboard?point.y-36:526;
  }
  y+=reduce.matches?0:sin(t*3.5)*4;
  const side=clamp((x-1010)/125);
  const k=.49+.1*clamp((779-y)/264);
  const turn=tracking||keyboard?
      clamp((860-y)*.00195+.09,.27,.85)*(1-side*side*(3-2*side))-.045*side:-.045;
  // 伸手到右上角的虾碗时，绕筷尖微抬手背，避开音量键。
  const tilt=screen.width>fieldWidth ? .25*side*clamp((472-y)/151) : 0;
  c.save();c.translate(x+4,y-8);c.rotate(turn+tilt);c.scale(k,k);
  c.shadowColor='#69280950';c.shadowOffsetY=11;c.shadowBlur=13;
  c.drawImage(screen.width>fieldWidth?reachStick():$('stick'),-83,-568);c.restore();
  inHand(q,focus,x-8,y+5);
}
function exp(t,at){
  let n=5,dy=0,angle=0;
  if(done()){n=reduce.matches?5:t-end<.65?8:(t-end)%4>.35?5:7}
  else if(t-errorAt<1.1)n=2;
  else if(t-(scores.at(-1)??-30)<.8)n=8;
  else if(grip)n=4;
  else if(!reduce.matches&&at%3.87<.14)n=1;
  if(n!==face||$('face').dataset.steam){delete $('face').dataset.steam;face=n;window.chefPortrait($('face'),window.chefID,n)}
  if(!reduce.matches){
    dy=sin(at*2.8)*3-11*sin(PI*clamp((t-(scores.at(-1)??-5))/.6));
    angle=.9*cos(at*1.5)+(t-errorAt<.5?3*sin(t*21):0);
  }
  $('avatar').style.transform='translateY('+dy+'px) rotate('+angle+'deg)';
}
// Build static layers incrementally in depth order. The current pinch is the
// only part still moving. Undo and resize invalidate only the affected caches.
const layers=Array.from({length:3},()=>({im:document.createElement('canvas'),used:0,tail:null}));
function paintFood(t){
  const live=c, rows=[[],[],[]];
  for(const d of drops)rows[d.item.row<0?2:d.item.id==='egg'?0:1].push(d);
  for(let z=0;z<3;z++){
    const list=rows[z],cache=layers[z],im=cache.im,draw=z===2?garnish:settle;
    if(!list.length){cache.used=0;cache.tail=null;continue}
    if(!cache.used||im.width!==fieldWidth||cache.tail!==list[cache.used-1]){
      cache.used=0;cache.tail=null;
      if(im.width!==fieldWidth){
        im.width=fieldWidth;im.height=Math.round(360*fieldWidth/1536);
      }
      const ctx=im.getContext('2d');
      ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,im.width,im.height);
      ctx.setTransform(im.width/1536,0,0,im.height/360,0,-520*im.height/360);
    }
    try{
      c=im.getContext('2d');
      while(cache.used<list.length&&(reduce.matches||t-list[cache.used].t>.38)){
        const d=list[cache.used++];
        draw(d,t);cache.tail=d;
      }
    }finally{c=live}
    if(cache.used)c.drawImage(im,0,520,1536,360);
    for(let i=cache.used;i<list.length;i++)draw(list[i],t);
  }
}

function paint(){
  if(!loaded||stage.classList.contains('steaming'))return;
  const t=now(),time=reduce.matches?.63:t;
  c.setTransform(fieldWidth/1536,0,0,screen.height/1024,0,0);c.clearRect(0,0,1536*screen.width/fieldWidth,1024);
  atmosphere(time);
  for(let i=0;i<stars();i++){
    const p=reduce.matches?1:clamp((t-scores[i])/.35);
    if(p>0)star(574+i*31,138,1-(1-p)**3+.24*sin(PI*p));
  }
  for(let i=0;i<3;i++)bead(i,time);
  paintFood(t);
  guide(item(),time);chopsticks(item(),time);
  if(done()&&!reduce.matches&&t-end<1.8){
    for(let j=0;j<35;j++){
      const u=clamp((t-end-seed(j)*.5)/1.27);
      gleam(338+839*seed(j+3)+25*sin(j+u*4),662+seed(j+4)*140-330*u+180*u*u,5+10*seed(j+5),sin(PI*u));
    }
  }
  exp(t,time);

}
function loop(ms){
  if(ms-last>(grip?14:30)){paint();last=ms}
  raf=requestAnimationFrame(loop);
}
function sync(){
  cancelAnimationFrame(raf);
  if(!loaded||!$('curtain').hidden||stage.classList.contains('steaming'))return;
  paint();if(!document.hidden&&!reduce.matches)raf=requestAnimationFrame(loop);
}
addEventListener('resize',fit);addEventListener('pageshow',sync);
document.addEventListener('visibilitychange',sync);reduce.addEventListener('change',sync);
const ready=Promise.all([...document.images].map(im=>im.decode()).concat([document.fonts.load('30px ink'),window.chefPortrait($('face'),window.chefID,5)])).then(()=>{
  loaded=true;fit();label();sync();
});
// Keep the exact hand-placed morsels on the same cloth through the next
// scene. The shortcut pre-fills a fresh order once, never a player's tray.
function prepareSample(){
  if(done())return;
  for(const q of tasks)for(const [i,p] of q.points.entries()){
    const prev=q.id==='egg'&&i?drops.at(-1):null;
    const d={item:q,n:i,p:{...p},dir:1,t:now()-4,prev};
    if(q.row<0)d.greens=pinch(p);
    drops.push(d);
  }
  plainDone=!tasks.length;index=tasks.length;mask=0;
  end=now()-4;scores=[end,end,end];label();
}
function trayContents(cooked){
  const layer=document.createElement('canvas');
  layer.width=3072;layer.height=720;
  const live=c;
  try{
    c=layer.getContext('2d');c.setTransform(2,0,0,2,0,-1040);
    const sorted=drops.slice().sort((a,b)=>Number(b.item.id==='egg')-Number(a.item.id==='egg'));
    for(const d of sorted)if(d.item.row>=0){
      const p=d.p;
      if(cooked){
        c.save();c.translate(p.x,p.y);c.scale(.974,.952);c.translate(-p.x,-p.y);
      }
      settle(d,d.t+2);
      if(cooked)c.restore();
    }
    if(cooked){
      c.save();c.globalCompositeOperation='source-atop';
      for(const d of sorted){
        const {id}=d.item;
        if(d.item.row<0)continue;
        const {x,y,size}=d.p;
        const color=({beef:'#885133',pork:'#d49069',liver:'#824630',egg:'#ffe059',shrimp:'#ff915c',chicken:'#f1be6f'})[id];
        if(!color)continue;
        const sh=c.createRadialGradient(x,y,3,x,y,size*.79);
        sh.addColorStop(0,color+(id==='shrimp'?'38':'a6'));sh.addColorStop(.56,color+(id==='shrimp'?'26':'8c'));sh.addColorStop(1,color+'00');
        c.fillStyle=sh;c.fillRect(x-size,y-size,2*size,2*size);
      }
      c.restore();
    }
    for(const d of sorted)if(d.item.row<0)garnish(d,d.t+2);
  }finally{c=live}
  return layer;
}
window.trayOrder={ready,done,prepareSample,trayContents,openSheet,closeSheet,tone,sync,label,
  get quiet(){return quiet},
  get order(){return order},
  get marks(){return drops.map(d=>({x:d.p.x,y:d.p.y,id:d.item.id}))}
};
window.filling={ready,paint,get state(){return {index,total:tasks.length,stars:stars(),done:done(),id:item()?.id||'',row:item()?.row??-1,mask}}};
fit();label();
})();
