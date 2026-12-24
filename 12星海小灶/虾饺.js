(()=>{
'use strict';
const {$,X,place,point,food,spark,fx,chef,toast,reduce,fillRoom}=ShopUI;
const panel=$('#action'),hint=$('#tip'),meter=$('#progress'),steps=$('#steps'),note=$('#note');
const token=new URLSearchParams(location.hash.slice(1)).get('shop');
const stored=X.read(),order=stored.active?.id===token&&stored.active.type==='shrimp'&&!stored.active.ready?stored.active:null;
const labels=['擀皮','包馅','捏褶','蒸制'],stages=['roll','fill','fold','steam','done'];
// 订单保留桌号和出餐提示，初代灶台只教当前动作。
const notes=!order?[
 '先学包一只虾饺<br>中间稍厚，边缘薄',
 '馅放正中，留一圈边<br>也可按空格放馅',
 '松手后从金点继续<br>空格也能捏一褶',
 '凑齐四只，一起蒸<br>空格也能开火、收火',
 '一笼四只，趁热上桌'
]:['澄面粉团，慢慢推开<br>中间稍厚，边缘薄','虾仁要留点颗粒<br>馅心放在正中间','从一侧依次捏紧<br>收成弯弯的梳子形','合盖，让蒸汽聚起来<br>指针对准金色收火','一笼四只，趁热上桌'];
const subject=order?(order.seat+1)+' 号桌 · '+X.menu[order.person].name:'水晶虾饺';
let level=0,score=[],busy=false,gesture=null,hit=0,errors=0,raf=0,running=false,prev=0,phase=0,distance=0,target=.64,radius=.113,action,progress,lastGood=false,heat=0;

if(!order)document.body.classList.add('teaching');
const home=()=>{stop();location.href=order||token?'星海小灶.html#hall':'开篇.html#atlas'};
$('#back').onclick=home;
if(order)fillRoom(stored);
labels.forEach((s,i)=>{const el=document.createElement('div');el.innerHTML='<b>'+s+'</b><span></span>';el.prepend(food([2,3,5,8][i]));steps.append(el)});
function bar(){
 [...steps.children].forEach((e,i)=>{
  e.classList.toggle('cur',level===i);const n=score[i]??(i===level?Math.min(3,Math.floor((progress||0)*3)):0);
  e.querySelector('span').textContent='★'.repeat(n)+'☆'.repeat(3-n)
 })
}
function set(n){progress=n;meter.firstElementChild.style.width=100*n+'%';bar()}
function add(n,x,y,w,cls='food'){
 const el=typeof n==='number'?food(n,cls):Object.assign(document.createElement(n),{className:cls});
 place(el,x,y,w);panel.append(el);return el;
}
function done(n=3){
 if(busy||level>3)return;
 busy=true;score[level]=n;set(1);chef($('#cook'),n===3?8:5);fx('reward');if(level===1||level===3)spark(50,68);hint.textContent=['皮擀好啦','馅心包好了','八道褶，收口稳稳的','开笼啦'][level];
 setTimeout(()=>show(level+1),level===2?1050:level===0?700:reduce?60:470)
}
function stop(){cancelAnimationFrame(raf);if(running){fx('-steam');running=false}}
function show(i){
 stop();gesture=null;level=i;busy=false;errors=hit=0;action=null;document.body.dataset.step=stages[i];panel.replaceChildren();
 meter.hidden=i>2;$('#retry').hidden=$('#finish').hidden=i!==4;
 if(i===0)score=[];
 set(0);chef($('#cook'),i===4?7:5);
 note.innerHTML='<b>'+subject+'</b>'+notes[i]+'<em></em>';
 add('div',50,69,36,'flour');[roll,fill,fold,steam,complete][i]();
}
function detail(t){note.querySelector('em').textContent=t}
function roll(){
 hint.textContent=order?'按住擀面杖，上下推开':'按住擀面杖，上下反复推';
 const ball=food(0),skin=food(1),body=add('canvas',50,69,23.7,'dough');
 body.width=skin.width;body.height=skin.height;
 const g=body.getContext('2d'),tool=add(2,50,71,32,'roller'),arrows=add('div',70,69,0,'guide');
 const pad=add('div',50,69,40,'dragpad');pad.title='也可交替按上下方向键';arrows.textContent='↕';
 detail(order?'从粉团中央开始':'也可交替按上下键');
 // 水晶点心图册上的两组横截面。每层只画一个外轮廓，沿这个轮廓铺上原有的粉面和澄皮质地。
 const lump=[161,161,137,207,117,239,105,256,94,268,84,278,76,290,70,298,64,307,58,312,51,320,45,325,40,330,35,334,31,337,28,340,26,342,24,343,22,345,21,345,21,346,20,346,20,346,20,346,20,346,21,346,21,345,23,343,23,341,25,337,28,332,33,326,38,321,46,318,52,314,57,307,66,297,82,280,98,265,141,236,172,192];
 const disc=[198,208,146,255,120,280,103,296,89,312,79,322,69,333,60,343,52,351,46,359,41,365,36,370,31,375,27,379,24,383,21,385,18,387,16,389,14,390,12,391,11,391,12,390,12,388,13,387,14,384,16,381,18,379,22,375,26,371,31,366,36,362,42,356,49,349,56,342,65,332,75,323,87,312,102,298,120,282,146,258,194,204];
 const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 const at=(a,j,i)=>{const k=Math.min(39,Math.floor(j));return mix(a[2*k+i],a[2*k+i+2],j-k)};
 // 各横截面累积自己被滚过的距离。杖下压低，面向两侧挤开，先推到的一头先延展。
 const work=new Float32Array(41);
 let last=0,startY=0,targetY=71,handle=71,grip=0,travel=0,lean=0,bias=0,tilt=0;
 let keyUntil=0,lastFrame=0,frame=0,ready=false,ended=0;
 distance=0;
 function draw(now){
  const p=travel/92,spread=1-Math.pow(1-p,1.48),thick=1-spread;
  const press=grip*thick*(1-.68*ease(p/.16));
  // 粉团的底缘落在案上。下压时最高处下沉，回弹幅度随厚度递减。
  const half=89.5+78.5*spread-6.6*press;
  const mid=177+2.1*thick+5.7*press+lean*thick*13;
  const center=mid+(handle-69)/13*half*.94;
  const pin=Math.min(81.25,(center-175.5)*23.7/401*1.5+69);
  const contact=grip*(1-.74*spread);
  const lift=ended?ease((now-ended)/220):0;
  tool.style.top=(pin-lift*3.4)+'%';
  tool.style.rotate=(tilt*(1-lift))+'deg';
  tool.style.setProperty('--drop',(0.72-.47*contact+lift*.6)+'cqw');
  g.clearRect(0,0,401,351);
  if(p>=.9999){g.drawImage(skin,0,0);return}
  // 前后缘的位移、横向展宽和表面亮度都来自同一组受力截面。
  const radius=43+14*thick;
  // 在同一截面混合材质，权重之和为一，避免半透明皮下多出一层面团。
  g.globalCompositeOperation='lighter';
  const speedScale=p/Math.max(.001,distance/92);
  const width=1+.074*press;
  for(let y=Math.max(0,Math.floor(mid-half-3));y<=Math.min(350,Math.ceil(mid+half+3));y++){
   const u=(y+.5-mid)/half,j=40*clamp(.5+.5*u);
   const left=at(lump,j,0),right=at(lump,j,1),a=at(disc,j,0),b=at(disc,j,1);
   const row=Math.min(39,Math.floor(j));
   const dose=mix(work[row],work[row+1],j-row)*speedScale;
   const z=(y+.5-center)/radius,load=contact*Math.exp(-z*z);
   const outward=thick*(7*(1-Math.exp(-dose/7))+5.2*load);
   const scale=.598*width,bulge=outward*Math.max(0,1-u*u);
   const x0=mix(200.5+(left-184)*scale,a,spread)-bulge;
   const x1=mix(200.5+(right-184)*scale,b,spread)+bulge;
   const w=Math.max(1,x1-x0);
   const thin=ease(p*1.43+.42*(1-Math.exp(-dose/10)));
   function surface(img,l,r,v,h){
    // 顶端和底端的截面很窄。保留整行原画的抗锯齿边缘，防止最后几像素被裁成尖角。
    const rest=mix(98*width,190,spread)/(img===ball?98/.598:190);
    const zoom=(w+36*rest)/(r-l+36);
    g.drawImage(img,0,v-h/2,img.width,h,(x0+x1-(l+r)*zoom)/2,y,img.width*zoom,1);
   }
   if(thin<1){
    g.globalAlpha=1-thin;
    surface(ball,left,right,177.5+149.5*u,149.5/half);
   }
   if(thin>0){
    g.globalAlpha=thin;
    surface(skin,a,b,177+168*u,168/half);
   }
  }
  // 弧形接触阴影压在面皮上。前沿轻微隆起，离开木杖后渐渐松回。
  g.globalCompositeOperation='source-atop';
  const light=g.createLinearGradient(0,center-87,0,center+87);
  light.addColorStop(0,'#fff8ed00');light.addColorStop(.16,'#fff5dd85');
  light.addColorStop(.39,'#8c471b32');light.addColorStop(.62,'#8137095e');
  light.addColorStop(.8,'#9c581e55');light.addColorStop(1,'#b4764000');
  g.globalAlpha=.18+.82*contact;g.fillStyle=light;g.fillRect(0,0,401,351);
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
 }
 function step(t){
  frame=0;
  if(!ready||!body.isConnected)return;
  const dt=lastFrame?Math.max(1,Math.min(45,t-lastFrame)):16;
  lastFrame=t;
  const held=!ended&&(gesture!==null||t<keyUntil);
  let again=!!(t<keyUntil&&!ended);
  function follow(a,b,tau,tolerance=.003){
   if(reduce||Math.abs(a-b)<tolerance)return b;
   again=true;return mix(a,b,1-Math.exp(-dt/tau));
  }
  handle=follow(handle,targetY,gesture!==null?23:45);
  grip=follow(grip,held?1:0,held?44:74);
  travel=follow(travel,distance,ended?26:41,.03);
  lean=follow(lean,bias,32);
  tilt=follow(tilt,(handle-69)*.105,53);
  if(ended&&t-ended<230&&!reduce)again=true;
  draw(t);
  if(again)frame=requestAnimationFrame(step);else lastFrame=0;
 }
 function animate(){if(ready&&!frame)frame=requestAnimationFrame(step)}
 function start(){
  if(!body.isConnected)return;
  ready=true;draw(performance.now());animate();
 }
 if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
 function advance(d,y){
  if(busy||!d)return;
  const s=Math.sign(d);
  if(last&&s!==last&&distance>1)fx('fill');
  last=s;
  const before=(targetY-69)/13,after=(y-69)/13,amount=Math.min(92-distance,Math.abs(d));
  // 沿实际滚动路径积累压力。即使鼠标事件稀疏，一整趟也能擀到中间。
  const pieces=Math.ceil(amount/1.5);
  for(let k=0;k<pieces;k++){
   const atY=mix(before,after,(k+.5)/pieces);
   for(let i=0;i<=40;i++){
    const d=(i/20-1-atY)/.46;
    work[i]+=Math.exp(-d*d)*amount/pieces;
   }
  }
  bias=mix(bias,s,1-Math.exp(-amount/11));
  targetY=y;distance+=amount;
  // 把小于一次有效移动的余量收齐，避免细推到尽头后还要补一下。
  if(92-distance<=.25)distance=92;
  set(distance/92);detail('薄度 '+(distance===92?100:Math.min(99,order?Math.round(100*progress):Math.floor(100*progress)))+'%');
  if(distance>=92){
   ended=performance.now();tool.style.opacity=0;arrows.remove();done();
  }
  animate();
 }
 const confine=y=>Math.max(57,Math.min(82,y));
 function release(e){
  if(e.pointerId!==gesture)return;
  gesture=null;animate();
 }
 pad.onpointerdown=e=>{
  if(gesture!==null||busy||e.button!==0||e.isPrimary===false)return;
  gesture=e.pointerId;pad.setPointerCapture(gesture);
  startY=confine(point(e)[1]);keyUntil=0;fx('fill');animate();
 };
 function rollTo(e){
  if(e.pointerId!==gesture||busy)return;
  const y=confine(point(e)[1]),d=y-startY;
  // 忽略落指时的轻微抖动，缓慢同向移动仍能累积。到边后空推不再算作擀薄。
  if(Math.abs(d)<.25)return;
  const next=confine(targetY+d);
  startY=y;advance(next-targetY,next);
 }
 pad.onpointermove=rollTo;
 pad.onpointerup=e=>{rollTo(e);release(e)};
 pad.onlostpointercapture=pad.onpointercancel=release;
 action=k=>{
  if(gesture!==null||!(k==='ArrowUp'||k==='ArrowDown'))return;
  const s=k==='ArrowUp'?-1:1;
  if(s!==last){keyUntil=performance.now()+245;advance(17*s,69+s*9)}
 };
}
function fill(){
 hint.textContent=order?'把虾馅拖进饺皮中央':'把虾馅拖到圆心再松手';
 detail(order?'留一圈边，方便收口':'圆圈亮了就松手');
 add(1,50,69,23.7,'');const zone=add('div',50,69,14,'dash');
 const arrow=add('div',62,68,0,'guide');arrow.textContent='←';
 const shrimp=add(3,71,70,12.4,'move food');let dx=0,dy=0;
 function placeFilling(){
  if(busy)return;gesture=null;zone.remove();arrow.remove();place(shrimp,50,69);fx('fill');
  add(4,50,69,23,'food');done(errors<2?3:2)
 }
 function reset(){gesture=null;place(shrimp,71,70);zone.style.filter='none'}
 shrimp.onpointerdown=e=>{if(gesture!==null||busy||e.button!==0)return;gesture=e.pointerId;shrimp.setPointerCapture(gesture);let [x,y]=point(e);dx=x-71;dy=y-70};
 shrimp.onpointermove=e=>{if(e.pointerId!==gesture)return;const [x,y]=point(e);place(shrimp,x-dx,y-dy);zone.style.filter=Math.hypot(x-dx-50,(y-dy-69)/1.5)<6?'brightness(1.4)':'none'};
 shrimp.onpointerup=e=>{if(e.pointerId!==gesture)return;const [x,y]=point(e);if(Math.hypot(x-dx-50,(y-dy-69)/1.5)<6)placeFilling();else{reset();errors++;detail(order?'再靠近圆心一点':'偏啦，往圆心再挪一点')}};
 shrimp.onlostpointercapture=shrimp.onpointercancel=e=>{if(e.pointerId===gesture)reset()};
 action=k=>{if(k==='Space'&&gesture===null)placeFilling()}
}
// 以饺皮原图的 415 × 277 坐标描述弯边。每个点同时控制落点、褶口宽度、方向和深度。
// 上沿沿切线收起，褶尾向馅心展开。保留同一张饺皮和每道已捏的褶，收口时不换图。
function fold(){
 const rim=[
  // x, y, 斜率角, 半宽, 褶尾 x, 褶尾 y, 侧弯
  [43,145,-64,25, 88,214, 8], [73,95,-49,28,112,204,11],
  [113,54,-42,27,137,195,13], [166,27,-17,30,160,203,18],
  [224,18,  0,30,197,205,18], [282,30, 23,29,244,206,15],
  [331,66, 45,28,293,209,10], [366,114,64,27,344,220, 6]
 ];
 const width=36, unit=width/415, cy=66.25;
 const coords=([x,y])=>[50+(x-207.5)*unit,cy+(y-138.5)*unit*1.5];
 const pts=rim.map(([x,y,degrees])=>{
   const a=degrees*Math.PI/180;
   return coords([x+Math.sin(a)*12,y-Math.cos(a)*12]);
 });
 hint.textContent='按住金点沿边滑，或逐个点';
 const pad=add('div',50,64,43,'pressArea');
 const dough=add(4,50,cy,width,'wrapper'), top=add('canvas',50,cy,480*unit,'pleats');
 top.width=960;top.height=672;top.setAttribute('aria-hidden','true');
 const c=top.getContext('2d');
 c.setTransform(2,0,0,2,65,59);
 const dots=pts.map(([x,y])=>add('div',x,y,0,'tick'));
 const pin=add('button',...pts[0],0,'');pin.id='pinch';pin.type='button';
 // 定型后的褶合在一层，滑到最后一褶时也只实时绘制还在动的部分。
 const fixed=document.createElement('canvas'),started=[];
 fixed.width=top.width;fixed.height=top.height;
 const settled=fixed.getContext('2d');
 settled.setTransform(2,0,0,2,65,59);
 let count=0;
 let tracking=null,lastSound=-Infinity,frame=0;
 const filling=food(3),veiled=document.createElement('canvas'),tile=document.createElement('canvas');
 veiled.width=138;veiled.height=92;tile.width=288;tile.height=484;
 const under=veiled.getContext('2d'),p=tile.getContext('2d');
 // 把虾肉放在薄皮下面。向边缘淡出，保留台面透过饺皮的暖色。
 function translucency(){
   if(!top.isConnected)return;
   under.clearRect(0,0,138,92);
   under.drawImage(filling,6,15,126,81);
   under.globalCompositeOperation='destination-in';
   const haze=under.createRadialGradient(70,56,9,70,56,52);
   haze.addColorStop(0,'#000');haze.addColorStop(.58,'#000b');haze.addColorStop(1,'#0000');
   under.fillStyle=haze;under.fillRect(0,0,138,92);
   under.globalCompositeOperation='source-over';
   if(!frame)paint(performance.now());
 }
 // 单练直接从捏褶开始时，图册有可能还在解码。
 if(document.readyState==='complete')translucency();
 else window.addEventListener('load',translucency,{once:true});
 function pleat(i,u,layer){
   const [x,y,degrees,w,tx,ty,bend]=rim[i],a=degrees*Math.PI/180;
   const s=Math.sin(a),k=Math.cos(a),lift=(11+i%3*1.5)*u,dx=tx-x,dy=ty-y;
   const edge=(t,q)=>[x+k*w*t-s*q,y+s*w*t+k*q];
   const root=edge(-.15,-lift),L=edge(-1,5),R=edge(1,7);
   // 褶口沿切线拢起，根部的弧度随所在位置改变。
   const fold=new Path2D();
   fold.moveTo(...L);
   fold.bezierCurveTo(...edge(-.8,-lift*.94),...edge(-.5,-lift*1.08),...root);
   fold.bezierCurveTo(...edge(.38,-lift*.91),...edge(.61,-lift*.6),...R);
   fold.bezierCurveTo(x+dx*.27+w*.75+bend,y+dy*.35,tx+w*.26-9,ty-dy*.45,tx,ty);
   fold.bezierCurveTo(tx-w*.52-13,ty-dy*.32,x+dx*.19-w*1.12+bend,y+dy*.32,...L);
   p.save();
   p.clearRect(0,0,tile.width,tile.height);
   p.setTransform(2,0,0,2,2*(72-x),2*(38-y));
   const ridge=p.createLinearGradient(...edge(-1,0),...edge(1,0));
   ridge.addColorStop(0,'#ad6755a0');ridge.addColorStop(.26,'#dfb6a3df');
   ridge.addColorStop(.58,'#f7dfd0e6');ridge.addColorStop(.83,'#fff6ecfa');ridge.addColorStop(1,'#c38e6aba');
   p.shadowColor='rgba(94,41,19,.46)';p.shadowBlur=10;p.shadowOffsetX=5;p.shadowOffsetY=4;
   p.fillStyle=ridge;p.fill(fold);p.shadowColor='transparent';
   p.save();p.clip(fold);p.globalAlpha=.48;
   p.drawImage(dough,x-207,y-122,415,277);p.globalAlpha=1;
   const depth=p.createLinearGradient(x,y,tx,ty);
   depth.addColorStop(0,'#fff8eca3');depth.addColorStop(.47,'#ffc39340');depth.addColorStop(1,'#ffc39300');
   p.fillStyle=depth;p.fill(fold);
   function line(v,offset,thick,color,blur){
     p.beginPath();p.moveTo(...edge(v,-lift*.85));
     p.bezierCurveTo(x+dx*.27+w*v+offset,y+dy*.36,tx+w*v*.25-10,ty-dy*.43,tx,ty);
     p.shadowColor=color;p.shadowBlur=blur;
     p.strokeStyle=color;p.lineCap='round';p.lineWidth=thick;p.stroke();
   }
   line(-.72,bend,7,'#97472530',8);
   line(.54,bend,8,'#fffefa49',5);
   line(.59,bend,2.5,'#fffefdae',3);
   p.shadowColor='transparent';p.restore();
   // 柔光只留在拢起的褶口。褶尾落回皮面，不勾出封闭的硬边。
   p.globalCompositeOperation='destination-in';
   const soften=p.createLinearGradient(x,y,tx,ty);
   soften.addColorStop(0,'#000');soften.addColorStop(.22,'#000d');soften.addColorStop(.54,'#0006');soften.addColorStop(.88,'#0000');
   p.fillStyle=soften;p.fillRect(x-72,y-38,144,242);
   p.restore();
   layer.save();layer.globalAlpha=Math.min(1,u*1.5);
   layer.drawImage(tile,x-72,y-38,144,242);layer.restore();
 }
 function paint(t){
   frame=0;
   if(!top.isConnected)return;
   c.clearRect(-32.5,-29.5,480,336);
   c.save();c.globalAlpha=.40;c.drawImage(veiled,0,0,415,277);c.restore();
   while(count<started.length&&(reduce||t-started[count]>=225))pleat(count++,1,settled);
   if(count)c.drawImage(fixed,-32.5,-29.5,480,336);
   for(let i=count;i<started.length;i++){
     const age=(t-started[i])/225;
     if(age>0)pleat(i,1-Math.pow(1-age,3)+.11*Math.sin(age*Math.PI*2),c);
   }
   if(count<started.length)frame=requestAnimationFrame(paint);
 }
 function refresh(){
   if(hit<8){
     place(pin,...pts[hit]);pin.textContent=hit+1;
     pin.setAttribute('aria-label','捏第'+(hit+1)+'道褶，共八道。可沿边滑动');
   }else pin.remove();
   detail('已捏 '+hit+' / 8 道褶');set(hit/8);
 }
 function pinch(){
   if(busy||hit>=8||level!==2)return;
   const now=performance.now();
   started.push(Math.max(now,(started.at(-1)??-Infinity)+44));
   dots[hit++].remove();
   if(now-lastSound>=75){fx('fill');lastSound=now}
   refresh();
   if(reduce)paint(now);else if(!frame)frame=requestAnimationFrame(paint);
   if(hit===8){release();done(errors<3?3:2)}
 }
 // 所有距离按灶台宽度计算。相邻褶不能靠按住不动、回划或重复点击叠加。
 const sample=e=>{const [x,y]=point(e);return [x,y/1.5]};
 const targets=pts.map(([x,y])=>[x,y/1.5]);
 const dist=([x,y],[a,b])=>Math.hypot(x-a,y-b);
 function begin(e){
   if(busy||tracking||e.button!==0||e.isPrimary===false)return;
   const p=sample(e);
   if(e.currentTarget!==pin&&dist(p,targets[hit])>3.05){
     if(!targets.slice(0,hit).some(q=>dist(p,q)<2.8)){
       errors++;detail('点数字 '+(hit+1)+'，顺着弯边捏');
     }
     return;
   }
   e.preventDefault();
   tracking={id:e.pointerId,previous:p,dragging:false};
   window.addEventListener('blur',release,{once:true});
   if(e.isTrusted)pad.setPointerCapture(e.pointerId);
   pinch();
 }
 function follow(e){
   if(!tracking||tracking.id!==e.pointerId||busy)return;
   const a=tracking.previous,b=sample(e);
   // 靠近下一点的边缘落指时，轻微抖动仍算单点。
   if(!tracking.dragging&&dist(a,b)<1.08)return;
   tracking.dragging=true;tracking.previous=b;
   const dx=b[0]-a[0],dy=b[1]-a[1],den=dx*dx+dy*dy;
   if(den<.00001)return;
   // 用相邻采样点间的线段检查下一道，快速划过也不漏。偏离时停在当前褶。
   let last=-1;
   while(hit<8){
     const q=targets[hit],prev=targets[hit-1];
     if(dx*(q[0]-prev[0])+dy*(q[1]-prev[1])<=0)break;
     const t=Math.max(0,Math.min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dy)/den));
     if(t<=last||dist(q,[a[0]+dx*t,a[1]+dy*t])>Math.min(2.6,dist(q,prev)*.46))break;
     last=t;pinch();
   }
 }
 function release(){tracking=null;window.removeEventListener('blur',release)}
 function end(e){if(tracking?.id===e.pointerId)release()}
 pad.onpointerdown=pin.onpointerdown=begin;
 pad.onpointermove=e=>{for(const p of e.getCoalescedEvents?.()||[])follow(p);follow(e)};
 pad.onpointerup=e=>{follow(e);end(e)};
 pad.onlostpointercapture=pad.onpointercancel=end;
 pin.onclick=e=>{if(e.detail===0&&!tracking)pinch()};
 action=k=>{if(k==='Space'&&!tracking)pinch()};
 refresh();
}
function vapor(){for(let i=0;i<6;i++){const puff=add('div',42+i*3.2,61,6,'steam');puff.style.animationDelay=-.33*i+'s'}}
function steam(){
 hint.textContent=order?'点「合盖」开始蒸制':'点「合盖开火」开始蒸';
 detail(order?'看准金色再收火':'白针进金区就收火');
 const basket=add(8,50,68,24);basket.classList.add('steamBasket');const lid=add(7,50,66.4,24,'');lid.classList.add('steamLid','away');lid.hidden=true;
 const gauge=add('div',50,70,31,'');gauge.id='heat';gauge.innerHTML='<b></b><i></i>';
 const fire=add('button',76,70,0,'jade');fire.id='fire';fire.textContent='合盖开火';
 const marker=gauge.querySelector('i');target=.42+Math.random()*.36;phase=0;heat=0;
 gauge.style.setProperty('--target',target);gauge.style.setProperty('--radius',radius);marker.style.setProperty('--value',0);
 function frame(t){
  if(!running)return;
  if(!document.hidden){phase+=Math.max(0,Math.min(48,t-prev))*.00082;
  heat=1-Math.abs(phase%2-1);marker.style.setProperty('--value',heat);lastGood=Math.abs(heat-target)<=radius;fire.dataset.good=lastGood?'yes':'no'}
  prev=t;raf=requestAnimationFrame(frame)
 }
 const turn=()=>{
  if(busy)return;
  if(!running){running=true;fx('in');fx('+steam');lid.hidden=false;lid.classList.remove('away');basket.classList.remove('pull');basket.classList.add('push');vapor();fire.textContent='收火';fire.className='rose';hint.textContent='指针到圆环黄区时，点「收火」';
   if(!order)detail('错过了，等它往回走');
   prev=performance.now();frame(prev);return}
  stop();fx('out');const n=lastGood?3:Math.abs(heat-target)<.26?2:1;
  detail(n===3?'火候正好！':n===2?'差一点就正好啦':'下次瞄准金色区域');
  lid.classList.add('away');basket.classList.remove('push');basket.classList.add('pull');setTimeout(()=>{lid.hidden=true},640);done(n)
 };
 fire.onclick=turn;action=k=>{if(k==='Space')turn()}
}
function complete(){
 const total=score.reduce((a,b)=>a+b,0);const basket=add(8,50,68,25);vapor();spark(50,66,15);fx('finish');
 const stamp=add('div',75,66,0,'paper prize');stamp.innerHTML='虾饺出笼<b>'+total+' / 12 星</b>';
 detail('端给陈伯尝尝');hint.textContent=total===12?'晶莹剔透，趁热叹！':'新鲜出笼，香气扑鼻';
 if(!order){
   // 出笼后保留一条能在下一笼试的建议，避开左右两颗按钮。
   const advice=score[3]<3?'白针进金区再收火':score[2]<3?'顺着饺边慢慢捏':score[1]<3?'馅对准圆心再松手':'';
   hint.textContent=advice?'下一笼，'+advice:'虾饺学会啦，趁热尝！';
 }
 $('#finish').textContent=order?'回店上菜 ›':'上菜 ›';
 $('#finish').onclick=()=>{
   if(order){
    if(!X.deliverShrimp(order.id,order.guest,total)){toast('订单状态已更新，回店查看');setTimeout(home,950);return}
    location.href='星海小灶.html#hall';return
   }
   window.serveLesson('水晶虾饺',basket,labels,score,()=>show(0))
 }
}
$('#retry').onclick=()=>{fx('button');show(0)};
addEventListener('keydown',e=>{
 if(e.key==='Escape'){home();return}
 if(e.key==='Enter'&&level===4&&!e.repeat&&!e.target.closest?.('button')){$('#finish').click();return}
 if(!['Space','ArrowUp','ArrowDown'].includes(e.code)||e.metaKey||e.altKey)return;
 e.preventDefault();if(!e.repeat&&!busy)action?.(e.code)
});
document.addEventListener('visibilitychange',()=>{if(running)fx(document.hidden?'-steam':'+steam')});
addEventListener('pagehide',()=>{if(running)fx('-steam')});
addEventListener('pageshow',e=>{if(e.persisted&&running)fx('+steam')});
if(token&&(!order||!X.canOpen()))location.replace('星海小灶.html#hall');else show(0);
})();
