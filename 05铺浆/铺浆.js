(() => {
'use strict';
const $=id=>document.getElementById(id),pad=$('pad'),scene=$('stage'),panel=$('sheet');
const math=Math,{min,max,abs,PI}=Math,clamp=x=>max(0,min(x,1)),smooth=x=>x*x*(3-2*x);
const profile=matchMedia('(prefers-reduced-motion: reduce)');
const menu=window.rollMenu;
$('note').textContent=menu.summary(menu.initial);
const order=window.fillingOrder;
$('adjust').href=order.adjustURL;
if(order.shopID||order.lesson){
  $('ticket').textContent=order.lesson?'布拉肠教学':'小灶点单纸';
  $('adjust').textContent=order.homeText;
  $('back').href=order.homeURL;
  $('back').title='返回星海小灶';$('back').setAttribute('aria-label',$('back').title);
}
if(order.lesson){
  $('instruction').textContent='按住布框，左右各倾一会儿。哪里露着布，就往哪边带。铺开到 92%、薄匀到 80%，等提示亮起，松手放平。点「看厚度」能找出积浆。';
}
const fillLink=$('toFill');
let quiet=false,audio,manual=false,clock=0,accumulator=0,oldFrame=null,held=false,grab=null,loaded=false;
const impact=['trayIn','trayOut','pour1'].map(name=>new Audio('05铺浆/'+name+'.mp3'));
impact.forEach((s,i)=>{s.volume=[.34,.31,.17][i];s.preload='auto'});
function sound(i){if(quiet||manual)return;const a=impact[i];a.currentTime=0;a.play().catch(()=>{})}
function chime(notes){
  if(quiet||manual)return;
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
    notes.forEach((f,i)=>{
      const when=audio.currentTime+.006+i*.097;
      for(const [partial,g] of [[1,.042],[2.005,.011]]){
        const o=audio.createOscillator(),v=audio.createGain();o.frequency.value=f*partial;
        v.gain.setValueAtTime(.0001,when);v.gain.exponentialRampToValueAtTime(g,when+.011);v.gain.exponentialRampToValueAtTime(.0001,when+.64);
        o.connect(v).connect(audio.destination);o.start(when);o.stop(when+.66)
      }
    })
  }catch{}
}
window.setMarketQuiet=flag=>{
  quiet=Boolean(flag);$('sound').setAttribute('aria-pressed',String(!quiet));
  if(quiet){impact.forEach(a=>a.pause());audio?.suspend().catch(()=>{})}
};
$('sound').onclick=()=>{
  setMarketQuiet(!quiet);window.webkit?.messageHandlers?.marketSound?.postMessage(quiet);
  if(!quiet)window.zaoSound('button')||chime([784,1046.5]);pad.focus({preventScroll:true});
};
const flow=window.cloth(),keys=new Set();
const positions=['左上','上边','右上','左边','中间','右边','左下','下边','右下'];
const angles=[-2.41,-1.57,-.74,PI,0,0,2.41,1.57,.74];
let art,stamp=0,heat=false,drawTray=true,scale=1,alertText='',alertUntil=-1,candidate=false;
function fresh(){
  return {liftAt:-1,finishAt:-1,starAt:-1,nearAt:-1,active:false,worry:false,ready:false,reduce:profile.matches,stars:0,
    earned:[],hintAngle:0,ax:0,ay:0,px:0,py:0,up:0,effort:0,lifts:0,lean:0,sign:0};
}
let r=fresh();
function layout(){
  scale=window.counterView.fit();
}
function begin(){
  if(!loaded||r.finishAt>=0||!panel.hidden)return false;
  if(!held){
    candidate=false;held=r.active=true;r.lifts++;r.up=max(.02,r.up);
    pad.classList.add('held');
    const first=r.liftAt<0;
    if(first)r.liftAt=clock;
    if(!manual){
      window.zaoSound('clothUp');
      if(first)window.zaoSound('pour')||sound(2);
    }
    alertUntil=-1;drawTray=true;
  }
  return true;
}
function tilt(x,y){
  const n=Math.hypot(x,y),amount=n>.055?min(1,(n-.055)/.945)/n:0;
  r.px=x*amount;r.py=y*amount;
}
function release(){
  const g=grab;grab=null;keys.clear();
  if(g&&pad.hasPointerCapture(g.id))pad.releasePointerCapture(g.id);
  if(!held)return;
  candidate=r.ready;held=r.active=false;tilt(0,0);
  pad.classList.remove('held');drawTray=true;
}
function down(e){
  if(e.button!==0||held||!e.isPrimary||!begin())return;
  e.preventDefault();if(e.isTrusted)pad.setPointerCapture(e.pointerId);
  grab={x:e.clientX,y:e.clientY,id:e.pointerId,radius:max(69,min(148,185*scale))};
  pad.focus({preventScroll:true});pad.classList.remove('keys')
}
pad.addEventListener('pointerdown',down);
pad.addEventListener('pointermove',e=>{
  if(e.pointerId===grab?.id)tilt((e.clientX-grab.x)/grab.radius,(e.clientY-grab.y)/grab.radius);
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(type,e=>{if(e.pointerId===grab?.id)release()});
pad.addEventListener('contextmenu',e=>e.preventDefault());
function keymove(e){
  if(grab||!panel.hidden||e.altKey||e.metaKey||e.ctrlKey)return;
  const k=e.code||e.key;
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))return;
  e.preventDefault();
  if(e.type==='keydown'){
    if(!begin())return;
    pad.classList.add('keys');keys.add(k);
  }else keys.delete(k);
  if(!keys.size){release();return}
  tilt(+keys.has('ArrowRight')-+keys.has('ArrowLeft'),+keys.has('ArrowDown')-+keys.has('ArrowUp'))
}
window.addEventListener('keydown',keymove);window.addEventListener('keyup',keymove);
function tick(){
  clock+=.01;
  if(r.finishAt>=0||(!held&&r.up<=0))return;
  r.up=held?min(1,r.up+.036):max(0,r.up-.025);
  const lift=min(1,1.65*r.up), response=held?.203:.155;
  r.ax+=(lift*r.px-r.ax)*response;r.ay+=(lift*r.py-r.ay)*response;
  if(!r.up)r.ax=r.ay=0;
  r.effort=Math.hypot(r.ax,r.ay);
  flow.step(r.ax,r.ay,held);
  const sign=abs(r.ax)>abs(r.ay)?Math.sign(r.ax):Math.sign(r.ay);
  if(sign!==r.sign||r.effort<.57)r.lean=0;
  r.sign=sign;r.lean+=.01;
  drawTray=true;
  if(!r.up){
    if(!manual&&!document.hidden&&document.hasFocus())window.zaoSound('clothDown')||sound(0);
    r.worry=false
  }
}
function advance(seconds){
  accumulator+=seconds;
  while(accumulator>=.0099999999){tick();accumulator-=.01}
}
function rate(s){
  const ok=s.covered>=.92&&s.even>=.8&&s.balanced;
  r.ready=ok||(!held&&candidate)||r.finishAt>=0;
  if(!held&&r.ready&&r.up===0&&r.finishAt<0){
    r.finishAt=clock;pad.classList.remove('keys');pad.classList.add('finished');if(!manual)window.zaoSound('finish')||chime([523.25,659.25,784,1046.5]);
    alertUntil=-1;
    fillLink.href=order.fillURL;
    $('fillStep').title='去下馅';
    $('result').hidden=false;heat=false;$('scale').hidden=true;drawTray=true;
    $('heat').setAttribute('aria-pressed','false');$('heat').textContent='看厚度';
  }
  const stars=r.finishAt>=0?3:s.balanced&&s.covered>=.74&&s.even>=.62?2:s.covered>=.5?1:0;
  while(r.stars<stars){
    r.earned.push(clock);r.stars++;r.starAt=clock;
    if(r.stars<3)chime([r.stars===1?659.25:784]);
  }
  const warn=held&&!r.ready&&r.lean>1.06;
  if(warn&&!r.worry)r.nearAt=clock;
  r.worry=warn;
  let hint=order.lesson?'按住布框，左右来回拖':'左右拖动，铺匀米浆';
  r.hintAngle=(!s.progress||r.ax<0)?0:PI;
  if(clock<alertUntil)hint=alertText;
  else if(r.finishAt>=0)hint='铺好啦，薄薄一层！';
  else if(r.ready)hint=held?'铺匀啦，松手放平':'轻轻放平布框';
  else if(warn){
    const angle=Math.atan2(-r.ay,-r.ax);r.hintAngle=angle;
    hint=abs(r.ax)>abs(r.ay)?(r.ax>0?'慢慢往左带一带':'慢慢往右带一带'):(r.ay>0?'往远处轻轻倾':'往近处轻轻倾');
  }else if(s.covered>.86&&!s.balanced)hint='回倾一下，带匀米浆';
  else if(s.covered>=.92&&s.even<.80){hint='轻轻回倾，摊薄积浆';r.hintAngle=angles[s.deepest]+PI}
  else if(s.covered>.69&&s.driest!==4){hint='再往'+positions[s.driest]+'补一点';r.hintAngle=angles[s.driest]}
  else if(s.progress>.46&&s.covered<.70)hint='左右来回，慢慢铺开';
  $('artPrompt').hidden=!order.lesson&&r.liftAt<0&&clock>=alertUntil;
  if($('tip').textContent!==hint)$('tip').textContent=hint;
  const pct=f=>Math.floor(f*1000)/10+'%';
  const set=(id,val)=>{const e=$(id);if(e.textContent!==String(val))e.textContent=val};
  set('badge',r.finishAt>=0?'已完成':held?r.effort>.06?'倾斜中':'已提框':r.up?'落台中':'已落台');
  set('read','倾角 '+(6.7*r.effort).toFixed(1)+'°');
  set('coverage',pct(s.covered));set('even',pct(s.even));set('lifts',r.lifts);set('mass',(s.sum*100/(flow.W*flow.H)).toFixed(3)+'%');
  $('help').setAttribute('aria-label','铺浆，获得'+r.stars+'颗星。查看提示与点单');
}
let previous=-1;
function draw(){
  if(!loaded)return;
  const s=flow.stats();rate(s);
  const elapsed=r.liftAt<0?0:clock-r.liftAt;
  const a=r.liftAt<0?0:r.reduce?1:smooth(clamp(elapsed/.18));
  $('pour').hidden=a>=1;
  if(a<1)$('pour').style.opacity=1-a;
  const change=drawTray||(!r.reduce&&clock-previous>.083);
  if(change)previous=clock;
  art(r.liftAt>=0,flow.level,r.ax,r.ay,r.up,clock,heat,change);
  drawTray=false;
  window.stagePaint(r,clock);
}
function pause(){
  if(manual)return;release();
  for(let j=0;j<46&&r.up>0;j++)tick();
  accumulator=0;oldFrame=null;draw();
}
addEventListener('resize',()=>{pause();layout()});layout();
addEventListener('blur',pause);addEventListener('pagehide',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else oldFrame=null});
profile.addEventListener('change',()=>{r.reduce=profile.matches;draw()});
function openSheet(){
  if(!loaded)return;
  pause();panel.hidden=false;$('resume').focus({preventScroll:true})
}
function closeSheet(){
  panel.hidden=true;oldFrame=null;pad.focus({preventScroll:true});
}
function reset(){
  release();flow.clear();heat=false;r=fresh();clock=accumulator=0;previous=-1;oldFrame=null;drawTray=true;candidate=false;
  $('scale').hidden=true;$('heat').textContent='看厚度';$('heat').setAttribute('aria-pressed','false');$('result').hidden=true;
  fillLink.removeAttribute('href');$('fillStep').title='铺匀米浆后去下馅';
  alertUntil=-1;pad.classList.remove('finished','held');closeSheet();draw();
}
$('avatar').onclick=$('help').onclick=openSheet;
$('resume').onclick=$('close').onclick=closeSheet;
$('sheet').onclick=e=>{if(e.target===panel)closeSheet()};
$('reset').onclick=$('again').onclick=reset;
$('heat').onclick=()=>{
  heat=!heat;$('heat').setAttribute('aria-pressed',String(heat));
  $('heat').textContent=heat?'看米浆':'看厚度';$('scale').hidden=!heat;
  if(heat&&r.liftAt<0)r.liftAt=clock;
  closeSheet();drawTray=true;draw()
};
$('fillStep').onclick=()=>{
  if(r.finishAt>=0){fillLink.click();return}
  alertUntil=clock+1.62;alertText=r.ready?'松手放平，再下馅':'先铺匀米浆，再下馅';window.zaoSound('wrong');draw();
};
for(const step of document.querySelectorAll('#steps button:not(#help):not(#fillStep)')){
  step.onclick=()=>{alertUntil=clock+1.62;alertText=step.getAttribute('aria-label')+'要等前面做好哦';window.zaoSound('wrong');draw()}
}
addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='Escape'){e.preventDefault();if(held)release();else panel.hidden?openSheet():closeSheet()}
  if(e.key==='Tab'&&!panel.hidden){
    const q=[...panel.querySelectorAll('button,a')],k=q.indexOf(document.activeElement);
    e.preventDefault();q[(k+(e.shiftKey?-1:1)+q.length)%q.length].focus()
  }
  if(e.code==='Space'&&document.activeElement===pad){e.preventDefault();openSheet()}
  if(e.code==='KeyR'&&panel.hidden)reset();
  if(e.key==='Enter'&&panel.hidden&&r.finishAt>=0&&(document.activeElement===pad||document.activeElement===document.body)){
    e.preventDefault();fillLink.click();
  }
});
function frame(ms){
  if(manual)return;
  if(!document.hidden&&panel.hidden){
    const dt=oldFrame===null?0:min(.10,max(0,(ms-oldFrame)/1000));oldFrame=ms;
    advance(dt);draw();
  }else oldFrame=null;
  requestAnimationFrame(frame)
}
const ready=Promise.all([...document.images].map(img=>img.decode()).concat([document.fonts.load('40px ink')])).then(()=>{
  window.prepareCostume();
  art=window.traySurface($('wood'),$('hands'),$('shadow'));loaded=true;draw();requestAnimationFrame(frame);
  return true;
});
// The review movie drives the same input, fluid solver, star checks, portrait and projection as play.
const route=[[0,0],[.45,1],[1,1],[1.8,-1],[2.3,-1],[3.1,1],[3.6,1],[4.4,-1],[4.9,-1],[5.7,1],[6.2,1],[7,-1],[7.4,-1],[8.1,.48],[8.45,0]];
window.trayScene={ready,get state(){return {time:clock,stars:r.stars,done:r.finishAt>=0,frame:Number($('avatar').dataset.frame),...flow.stats()}},
 seek(t){
   if(!manual){manual=true;reset()}
   while(clock+.005<t){
     const v=clock-1.74;
     if(v>=0&&v<8.45){
       if(!held)begin();
       let j=1;while(j+1<route.length&&route[j][0]<v)j++;
       const [t0,x0]=route[j-1],[t1,x1]=route[j];tilt(x0+(x1-x0)*smooth(clamp((v-t0)/(t1-t0))),0);
     }else if(held)release();
     tick()
   }
   draw();
 }};
})();
