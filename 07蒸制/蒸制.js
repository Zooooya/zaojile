(()=>{
'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),zone=$('steamZone'),art=$('steamArt');
const bridge=window.trayOrder,c=art.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const {min,max,sin,cos,PI,abs}=Math,TAU=2*PI,clock=()=>performance.now()/1000;
const clamp=v=>max(0,min(1,v)),smooth=v=>(v=clamp(v),v*v*(3-2*v));
// Each sweep visits a different third of the dial. The hot zone never
// overlaps a previous zone, and retrying changes the first position.
const sweeps=[2.60,1.90,1.50], widths=[.25,.22,.20];
const chinese=['一','二','三'];
let targets=[],round=0,hits=[],GOLD=0,LATE=0,goAt=0,between=0,prior=-1;
const locked=t=>!!between||t<goAt;
function shuffleDial(){
  const lanes=[0,1,2];
  let a=prior<0?(Math.random()<.5?1:2):(prior+1+Math.floor(Math.random()*2))%3;
  prior=a;lanes.splice(a,1);
  if(Math.random()<.5)lanes.reverse();
  targets=[a,...lanes].map((j,i)=>{
    const mid=[.222,.5,.778][j]+(Math.random()-.5)*.032;
    return [mid-widths[i]/2,mid+widths[i]/2];
  });
  hits=[];round=0;between=goAt=0;[GOLD,LATE]=targets[0];
}
function startRound(index,t){
  round=index;[GOLD,LATE]=targets[index];
  heat=0;between=0;noticeEnd=0;goldPlayed=latePlayed=false;
  goAt=t+(index===0?.78:.46);
}
function recordHit(){
  if(hits.length!==round)return;
  hits.push(perfect());
  stars=hits.filter(Boolean).length;
}
function settleRound(t){
  if(round===2||locked(t)||phase!=='steam')return;
  recordHit();between=t+.41;
  if(perfect())window.zaoSound('finish')||bridge.tone([784,1047],.045);
  else if(!latePlayed)bridge.tone([494,392],.036);
}
const smallSounds=['trayIn','trayOut'].map(s=>new Audio('05铺浆/'+s+'.mp3'));
let phase='fill',p=0,heat=0,stars=0,warmAt=0,scoredAt=0,pausedAt=null;
let motion=null,grip=null,rail=null,frame=0,last=0,portrait=-1,goldPlayed=false,latePlayed=false,message='',noticeEnd=0;
const originalGuide=$('guide').textContent;
const returnButton=$('back').onclick,originalHelp=$('help').onclick;
const active=()=>phase!=='fill'&&!stage.classList.contains('scraping'),perfect=()=>heat>=GOLD&&heat<=LATE;
const steaming=()=>phase==='steam'||phase==='pull';
const burnt=()=>phase==='done'&&stars===0;
const showingChar=()=>burnt()||((phase==='pull'||motion?.next==='resume')&&round===2&&stars===0&&!perfect());
function say(str,duration=1.1){
  message=str;noticeEnd=clock()+duration;
}
function assign(id,t){if($(id).textContent!==t)$(id).textContent=t}
let simmering=false;
function simmer(want){
  if(simmering===want)return;
  simmering=want;
  for(const id of ['steam','timer'])window.zaoSound((want?'+':'-')+id);
}
function sound(i){
  if(window.zaoSound(i?'out':'in'))return;
  if(bridge.quiet||document.hidden)return;
  const a=smallSounds[i];a.volume=.38;a.currentTime=0;a.play().catch(()=>{});
}
const soundBase=window.setMarketQuiet;
window.setMarketQuiet=v=>{soundBase(v);if(v)for(const s of smallSounds)s.pause()};
function heatAt(t){
  return clamp((t-goAt)/sweeps[round]);
}
function freeze(){
  if(!active()||pausedAt!==null)return;
  pausedAt=clock();window.zaoSound('pause');cancelDrag();cancelAnimationFrame(frame);
  for(const s of smallSounds)s.pause();
}
function unfreeze(){
  if(!active()||!$('curtain').hidden||document.visibilityState==='hidden')return;
  if(pausedAt!==null){
    window.zaoSound('resume');
    const dt=clock()-pausedAt;
    warmAt+=dt;goAt+=dt;if(between)between+=dt;scoredAt+=dt;noticeEnd+=dt;if(motion)motion.start+=dt;pausedAt=null;
  }
  render();schedule();
}
function orders(){
  if(!active())return;
  freeze();bridge.openSheet();
}
new MutationObserver(()=>{
  if(!active())return;
  if($('curtain').hidden)unfreeze();else freeze();
}).observe($('curtain'),{attributes:true,attributeFilter:['hidden']});
document.addEventListener('visibilitychange',()=>document.hidden?freeze():unfreeze());
addEventListener('blur',freeze);addEventListener('focus',unfreeze);
addEventListener('pagehide',()=>{freeze();simmer(false)});addEventListener('pageshow',unfreeze);
function fit(){
  const s=window.counterView.scale*(devicePixelRatio||1);
  const w=max(3,min(3072,Math.round(512*s)*3));
  for(const layer of [art,$('steamTray')])if(layer.width!==w){layer.width=w;layer.height=w*2/3}
  if(active()&&targets.length)render();
}
addEventListener('resize',fit);
function labels(t){
  const push=phase==='push',done=phase==='done',full=heat>=1;
  const prefix='第'+chinese[round]+'轮 · ';
  const text=push?(p>.68?'轻轻松手，合上笼门':'向上推入笼，三轮看火候'):
    done?[window.fillingOrder.lesson?'焦咗！点「再蒸一次」':'哎呀，肠粉焦咗！','稳住一轮，再练练','两轮正好，差一点满星','三轮正好，出笼咯！'][stars]:
    phase==='pull'?'顺着竹轨，拉出布框':
    between?prefix+(perfect()?'正好！得一星':heat<GOLD?'早了点':'晚了点'):
    round===2?(full?'歇火啦，往下拉出笼':prefix+(perfect()?'快拉铜环！':heat>LATE?'往下拉出笼':'进黄区下拉铜环')):
    prefix+(perfect()?'现在点！':heat>LATE?'错过啦':'进黄区点一下');
  assign('steamHint',t<noticeEnd?message:text);
  if($('steamRetry').hidden===done)$('steamRetry').hidden=!done;
  if($('steamAction').hidden!==done)$('steamAction').hidden=done;
  const off=!!motion||(!push&&!!between);
  if($('steamAction').disabled!==off)$('steamAction').disabled=off;
  const tap=phase==='steam'&&round<2;
  zone.classList.toggle('tapping',tap);
  if(zone.dataset.round!==String(round)){
    zone.dataset.round=String(round);
    zone.setAttribute('aria-label',round===2?'第三轮，在黄色区向下拉出或按下方向键':'入笼后前两轮进入黄色区点一下或按空格');
  }
  $('steamAction').classList.toggle('hotTime',steaming()&&perfect());
  assign('steamAction',push?'推入蒸笼':tap?'稳火候':'拉出布框');
  $('steamOrders').hidden=done;
  $('toScrape').hidden=!done;
  $('scrapeStep').disabled=!done;
  $('scrapeStep').setAttribute('aria-label',done?'去刮粉':'出笼后刮粉');
}
function switchChef(t){
  const n=burnt()?(!reduce.matches&&t-scoredAt<.49?3:2):phase==='done'?(stars===3?(t-scoredAt<1?8:6):2):
    phase==='push'?(grip?4:5):heat>LATE?2:perfect()?8:heat>.3?3:4;
  const face=!reduce.matches&&t%4.13<.12?1:n;
  if(face!==portrait){
    portrait=face;$('face').dataset.steam='1';window.chefPortrait($('face'),window.chefID,face);
  }
  if(burnt()&&!reduce.matches){
    const u=clamp((t-scoredAt)/.69);
    $('avatar').style.transform='translateY('+(-13*sin(PI*u)+1.7*sin(t*2))+'px) rotate('+(-4*smooth(u)+3*sin(4*PI*u)*(1-u))+'deg)';
    return;
  }
  $('avatar').style.transform=reduce.matches?'none':'translateY('+(sin(t*2.4)*3-(phase==='done'?10*sin(PI*clamp((t-scoredAt)/.53)):0))+'px) rotate('+1.1*cos(t*2)+'deg)';
}
function move(to,next,sec){
  motion={from:p,to,next,start:clock(),length:reduce.matches?.01:max(.105,sec)};
  if(to===1&&next==='steam')sound(0);
  if(to===0&&next==='done'){simmer(false);sound(1)}
  schedule();
}
function advance(t){
  if(motion){
    const {from,to,next,start,length}=motion,k=clamp((t-start)/length);
    p=from+(to-from)*smooth(k);
    if(k>=1){
      p=to;motion=null;phase=next==='resume'?'steam':next;
      if(next==='steam'){warmAt=t;startRound(0,t)}
      if(next==='done'){
        recordHit();scoredAt=t;
        // 只在出笼结算时播放一次。单轮错过、焦皮预览和返回出笼都不重复播放。
        const cue=burnt()?'fail':stars===3?'reward':null;
        if(!cue||!window.zaoSound(cue))bridge.tone(stars===3?[523,659,784,1047,1319]:[523,622,587],.044);
      }
    }
  }
  if(phase==='steam'&&!motion){
    if(between){
      if(t<between)return;
      startRound(round+1,t);
    }
    heat=heatAt(t);simmer(round<2||heat<1);
    if(heat>=GOLD&&!goldPlayed){
      goldPlayed=true;
      if(heat<=LATE){
        if(round===2)window.zaoSound('finish')||bridge.tone([784,1047],.042);
        else bridge.tone([784],.022);
      }
    }
    if(heat>LATE&&!latePlayed){latePlayed=true;bridge.tone([587,493],.032)}
    if(heat>=1&&round<2)settleRound(t);
  }
}
function keyAction(dir){
  if(!active()||motion||grip||pausedAt!==null)return;
  noticeEnd=0;
  if(phase==='push'&&dir===1)move(1,'steam',.63);
  else if(phase==='steam'&&dir===-1){
    const t=clock();advance(t);
    if(locked(t))return;
    if(round<2){settleRound(t);render();return}
    phase='pull';move(0,'done',.61);
  }
}
function xy(e){
  const b=stage.getBoundingClientRect();
  return [(e.clientX-b.left)*1536/b.width,(e.clientY-b.top)*1024/b.height];
}
zone.onpointerdown=e=>{
  if(e.button!==0||grip||motion||!active()||pausedAt!==null||phase==='done')return;
  const [x,y]=xy(e),inward=phase==='push';
  if(!inward&&round<2){
    e.preventDefault();zone.focus({preventScroll:true});keyAction(-1);return
  }
  if(inward?(y<483||y>925||x<80||x>1456):(x<280||x>1256||y<240||y>880)){
    say(inward?'按住布框向上推':'按住铜环往下拉');return;
  }
  e.preventDefault();zone.focus({preventScroll:true});noticeEnd=0;
  if(e.isTrusted)zone.setPointerCapture(e.pointerId);
  grip={id:e.pointerId,y,inward};zone.classList.add('dragging');
};
function slide(e){
  if(!grip||grip.id!==e.pointerId)return;
  const delta=xy(e)[1]-grip.y;
  if(grip.inward)p=clamp(-delta/378);
  else{
    if(delta>7&&phase==='steam'&&!locked(clock())){
      advance(clock());phase='pull';simmer(false);bridge.tone([659],.028);
    }
    if(phase==='pull')p=1-clamp((delta-7)/364);
  }
}
zone.onpointermove=slide;
function release(cancel=false){
  if(!grip)return;
  const g=grip;grip=null;
  zone.classList.remove('dragging');
  if(zone.hasPointerCapture?.(g.id))zone.releasePointerCapture(g.id);
  if(g.inward){
    if(!cancel&&p>=.68)move(1,'steam',(1-p)*.48);
    else {move(0,'push',.24);if(!cancel)say('再往里推一点')}
  }else if(phase==='pull'){
    if(!cancel&&p<.47)move(0,'done',p*.52);
    else{
      // A short tug does not rewind or reset the cooking clock.
      phase='steam';motion={from:p,to:1,start:clock(),length:.21,next:'resume'};
      if(!cancel)say('向下拉到底，布框才会出来',.9);
    }
  }else if(!cancel)say('按住铜环，往下拉',.8);
}
function cancelDrag(){release(true)}
zone.onpointerup=e=>{if(grip?.id===e.pointerId){slide(e);release()}};
zone.onlostpointercapture=zone.onpointercancel=e=>{if(grip?.id===e.pointerId)cancelDrag()};
function reset(){
  if(burnt())window.zaoSound('-fail');
  simmer(false);window.zaoSound('resume');
  cancelDrag();motion=null;p=heat=stars=0;phase='push';goldPlayed=latePlayed=false;
  shuffleDial();noticeEnd=0;pausedAt=null;portrait=-1;
  zone.focus({preventScroll:true});render();schedule();
}
function enter(){
  if(active()||!bridge.done())return;
  if(!$('curtain').hidden)bridge.closeSheet();
  stage.classList.add('steaming');$('steamScene').hidden=false;
  phase='push';bridge.sync();
  $('back').onclick=$('help').onclick=backToFood;
  $('help').removeAttribute('aria-current');$('help').setAttribute('aria-label','回到下馅');
  $('steamStep').setAttribute('aria-current','step');$('steamStep').setAttribute('aria-label','蒸制，查看点单和玩法');
  $('avatar').onclick=orders;
  assign('guide',window.fillingOrder.lesson?
    '把布框往上推。前两轮，指针进黄区就点一下。第三轮，进黄区就往下拉铜环，拉到底再松手。黄区每轮都会换位置。键盘用 ↑ 入笼、空格稳火、↓ 出笼。':
    '上推入笼。前两轮指针进入黄区就点一下，第三轮在黄区下拉铜环。每轮一星，位置会变，指针越来越快。也可按 ↑ 入笼、空格稳火或 ↓ 出笼。');
  stage.setAttribute('aria-label','西关早市 · 布拉肠蒸制');
  rail=window.makeSteamRail(bridge);
  fit();reset();
}
function backToFood(){
  if(!active())return;
  if(burnt())window.zaoSound('-fail');
  if(!$('curtain').hidden)bridge.closeSheet();
  cancelDrag();cancelAnimationFrame(frame);
  simmer(false);window.zaoSound('resume');
  phase='fill';motion=null;rail=null;pausedAt=null;
  stage.classList.remove('steaming');$('steamScene').hidden=true;
  stage.setAttribute('aria-label','西关早市 · 布拉肠下馅');
  $('back').onclick=returnButton;$('help').onclick=$('avatar').onclick=originalHelp;
  $('help').setAttribute('aria-current','step');$('steamStep').removeAttribute('aria-current');
  $('scrapeStep').disabled=true;
  assign('guide',originalGuide);bridge.label();bridge.sync();
  $('toSteam').focus({preventScroll:true});
}
$('toSteam').onclick=enter;
$('steamStep').onclick=()=>active()?orders():enter();
$('steamRetry').onclick=reset;
$('steamOrders').onclick=()=>{if(phase==='done')location.href=window.fillingOrder.homeURL;else orders()};
// The dial and the button use the press time, not the later mouse-up.
let pressedButton=false;
$('steamAction').onpointerdown=e=>{
  pressedButton=e.button===0&&phase==='steam';
  if(pressedButton){e.preventDefault();keyAction(-1)}
};
$('steamAction').onpointercancel=()=>{pressedButton=false};
$('steamAction').onclick=e=>{
  if(e.detail&&pressedButton){pressedButton=false;return}
  keyAction(phase==='push'?1:-1);
};
window.addEventListener('keydown',e=>{
  if(!active()||!$('curtain').hidden||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
  if(e.key==='Escape'){e.preventDefault();orders();return}
  if(phase==='done'&&e.key.toLowerCase()==='r'){reset();return}
  if(e.key===' '&&phase==='steam'&&(!e.target.closest?.('button,a')||e.target===$('steamAction'))){
    e.preventDefault();keyAction(-1);return;
  }
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){
    e.preventDefault();keyAction(e.key==='ArrowUp'?1:-1);
  }else if((e.key===' '||e.key==='Enter')&&e.target===zone){
    e.preventDefault();if(phase==='done')reset();else keyAction(phase==='push'?1:-1);
  }
});
// 火候盘与柜门共享同一张可透明的道具图，指针与评分共用 heat。
const parts=$('parts');
function glow(x,y,r,color,opacity=1){
  c.save();c.globalAlpha*=opacity;
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
}
function star(x,y,r,lit=true){
  c.save();c.translate(x,y);
  c.beginPath();
  for(let i=0;i<10;i++){
    const a=PI*i/5-PI/2,rad=i%2?r*.49:r;
    c.lineTo(cos(a)*rad,sin(a)*rad);
  }
  c.closePath();c.lineJoin='round';
  const g=c.createLinearGradient(0,-r,0,r);
  g.addColorStop(0,'#fffce5');g.addColorStop(.35,'#ffec61');g.addColorStop(1,'#ed8a0f');
  c.fillStyle=lit?g:'#69331b';
  c.strokeStyle=lit?'#944612':'#d5a456';c.lineWidth=r*.16;
  c.stroke();c.fill();
  if(r>20&&lit){c.strokeStyle='#fff8b2';c.lineWidth=2;c.stroke()}
  c.restore();
}
function sparkle(x,y,r){
  glow(x,y,2*r,'#ffb417',.64);
  c.beginPath();c.moveTo(x,y-r);
  for(const [a,b,d,e] of [[.1,-.1,.73,0],[.1,.1,0,1],[-.1,.1,-.73,0],[-.1,-.1,0,-1]])
    c.quadraticCurveTo(x+a*r,y+b*r,x+d*r,y+e*r);
  c.fillStyle='#fffed8';c.fill();
}
function cue(y,dir,t){
  c.save();c.translate(768,y+sin(t*5)*7);c.scale(1,dir);
  glow(0,0,91,'#fbad1c',.62);
  c.lineCap='round';c.lineJoin='round';
  for(const k of [-14,10]){
    c.beginPath();c.moveTo(-26,k-8);c.lineTo(0,k+9);c.lineTo(26,k-8);
    for(const [color,w] of [['#99460f',15],['#ffbb18',11],['#fffbd6',6]]){
      c.strokeStyle=color;c.lineWidth=w;c.stroke();
    }
  }
  c.restore();
}
const puff=document.createElement('canvas');puff.width=puff.height=160;
{
  const pen=puff.getContext('2d'),fog=pen.createRadialGradient(80,80,0,80,80,80);
  fog.addColorStop(0,'#fffefe');fog.addColorStop(.52,'#fff3e198');fog.addColorStop(1,'#ffe7cf00');
  pen.fillStyle=fog;pen.fillRect(0,0,160,160);
}
function vapor(x,y,amount,height,t,offset){
  if(amount<.005)return;
  c.save();
  for(let i=0;i<14;i++){
    const a=(t*.45+i/14+offset)%1,w=(18+62*a)*(1+.18*sin(i*84));
    const dx=sin(8*a+offset*29+t*2)*w*.42+sin(i*38)*w*.27;
    c.globalAlpha=amount*.18*sin(PI*a);
    c.drawImage(puff,x+dx-w,y-a*height-w*1.42,2*w,2.84*w);
  }
  c.restore();
}
// 受热的折边飘出灰烟。位置用同一套布框投影取得，避免拉出中途烟和米皮分开。
const smoke=document.createElement('canvas');
smoke.width=smoke.height=144;
{
  const brush=smoke.getContext('2d'),v=brush.createRadialGradient(66,70,4,72,72,72);
  v.addColorStop(0,'#352624ef');v.addColorStop(.44,'#584c48c5');
  v.addColorStop(.69,'#8e817b62');v.addColorStop(1,'#987c6b00');
  brush.fillStyle=v;brush.fillRect(0,0,144,144);
}
function singed(x,y,height,t,seed,strength){
  c.save();
  for(let j=0;j<19;j++){
    const u=(t*.52+j/19+seed)%1;
    const w=(7+u*36)*(1+.13*cos(9*j+seed));
    const dx=sin(10*u-t*2.6+seed*4)*(6+u*19)+u*u*14;
    c.globalAlpha=strength*.26*Math.pow(sin(PI*u),.72)*(1-u*.43);
    c.drawImage(smoke,x+dx-w,y-height*u-1.35*w,w*2,w*2.7);
  }
  // A narrow wisp coming off the dark fold dissolves before it reaches the stars.
  const tint=c.createLinearGradient(x,y,x,y-height);
  tint.addColorStop(0,'#5f403020');tint.addColorStop(.25,'#3c302b99');
  tint.addColorStop(.62,'#69584c69');tint.addColorStop(1,'#d6c2b000');
  c.beginPath();
  for(let i=0;i<=34;i++){
    const u=i/34;
    const dx=sin(10*u-t*2.6+seed*4)*(6+u*19)+u*u*14;
    c.lineTo(x+dx,y-u*height);
  }
  c.globalAlpha=strength*.56;c.lineCap='round';c.strokeStyle=tint;
  c.lineWidth=6;c.stroke();
  c.globalAlpha*=.48;c.lineWidth=13;c.stroke();
  c.restore();
}
function charSmoke(t,now){
  const elapsed=phase==='done'?now-scoredAt:0;
  const power=(.84-.47*smooth(elapsed/4))*smooth((.61-p)/.4);
  for(const [x,y,h,seed] of [[414,509,175,.14],[756,485,151,.78],[1158,644,199,.48],[576,688,123,.38]]){
    const point=rail.point(x,y,p);
    singed(point.x,point.y,h*(1-.5*p),t,seed,power*(x===571?.55:1));
  }
}

function gauge(t,k){
  if(k<.003)return;
  c.save();c.globalAlpha=k;
  c.translate(764,690+(reduce.matches?0:72*(1-k)));
  c.save();c.scale(1,.08);glow(0,972,340,'#3c1706',.89);c.restore();
  // 旧木棉图自带半圆底板，会盖住三轮标识。这里改为独立绘制完整圆盘。
  c.save();c.shadowColor='#2d130a99';c.shadowBlur=24;
  c.beginPath();c.arc(0,0,232,0,TAU);c.fillStyle='#073d39';c.fill();
  c.shadowColor='transparent';c.lineWidth=8;c.strokeStyle='#f2bd48';c.stroke();
  c.beginPath();c.arc(0,0,204,0,TAU);c.lineWidth=5;c.strokeStyle='#fff0a0';c.stroke();
  c.beginPath();c.arc(0,0,165,0,TAU);c.fillStyle='#4d2819';c.fill();
  c.lineWidth=7;c.strokeStyle='#bf7a2c';c.stroke();
  c.restore();
  // 中央蒸笼用轻量实时绘制，避免依赖半圆贴图。
  c.save();c.translate(0,18);
  const basket=c.createLinearGradient(0,-70,0,85);basket.addColorStop(0,'#e7b768');basket.addColorStop(.52,'#a8652d');basket.addColorStop(1,'#6e3a1c');
  c.fillStyle=basket;c.beginPath();c.ellipse(0,14,126,86,0,0,TAU);c.fill();c.strokeStyle='#f2cf7a';c.lineWidth=5;c.stroke();
  c.fillStyle='#8e4e24';c.beginPath();c.ellipse(0,-28,128,42,0,0,TAU);c.fill();c.strokeStyle='#f4ce7a';c.lineWidth=5;c.stroke();
  for(const [x,y,s] of [[-48,-35,1],[48,-35,1],[-43,18,.92],[43,18,.92]]){
    c.save();c.translate(x,y);c.scale(s,s);
    const dum=c.createRadialGradient(-10,-10,2,0,0,31);dum.addColorStop(0,'#fff9e8');dum.addColorStop(.55,'#f4d6ca');dum.addColorStop(1,'#c97b69');
    c.fillStyle=dum;c.beginPath();c.ellipse(0,0,31,25,0,0,TAU);c.fill();c.strokeStyle='#fff3df';c.lineWidth=3;c.stroke();
    c.strokeStyle='#d89185';c.lineWidth=2;for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(i*9-4,-17);c.quadraticCurveTo(i*9,0,i*9+4,17);c.stroke()}
    c.restore();
  }
  c.restore();
  // 火候盘采用完整圆环。三轮目标同时可见，避免只剩底环而看不出黄区。
  const angle=f=>-PI/2+TAU*f;
  function arc(a,b,color,r,w){
    c.beginPath();c.arc(0,0,r,angle(a),angle(b));c.lineWidth=w;c.strokeStyle=color;c.stroke();
  }
  c.lineCap='round';
  arc(0,1,'#063e39',138,31);
  arc(0,1,'#176f62',138,20);
  const drawTarget=(target,index)=>{
    if(!target)return;
    const [a,b]=target,active=index===round;
    c.save();
    if(active){c.shadowBlur=19;c.shadowColor='#ffd52f';}
    arc(a,b,'#a6530f',204,47);
    arc(a,b,active?'#ffe244':'#ffd42b',204,37);
    arc(a,b,'#fff18a',204,11);
    c.restore();
    const mid=(a+b)/2, x=232*cos(angle(mid)), y=Math.min(232*sin(angle(mid)),160);
    c.save();c.fillStyle='#fff2bd';c.strokeStyle='#a6530f';c.lineWidth=3;
    c.shadowColor='#64230a66';c.shadowBlur=8;c.beginPath();c.arc(x,y,26,0,TAU);c.fill();c.stroke();
    c.shadowColor='transparent';c.fillStyle='#713515';c.font='700 27px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(String(index+1),x,y+1);c.restore();
  };
  targets.forEach((target,index)=>drawTarget(target,index));
  if(perfect()){
    c.save();c.shadowBlur=22;c.shadowColor='#fff15b';
    arc(GOLD,LATE,'#fff8a0',204,13);c.restore();
  }
  for(let i=0;i<=20;i++){
    const f=i/20,a=angle(f),r=i%5?208:195;
    c.beginPath();c.moveTo(r*cos(a),r*sin(a));c.lineTo(220*cos(a),220*sin(a));
    c.lineWidth=i%5?2:3;c.strokeStyle='#fff7dd';c.stroke();
  }
  // Target is indicated on the painted dial, text and ringing align with it.
  const center=angle((GOLD+LATE)*.5);
  c.save();c.rotate(center);
  c.beginPath();c.moveTo(194,0);c.lineTo(212,-9);c.lineTo(212,9);c.closePath();
  c.fillStyle='#ffc21a';c.fill();c.strokeStyle='#a6530f';c.lineWidth=2;c.stroke();c.restore();
  c.font='28px ink, serif';c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#713515';c.fillText('第'+chinese[round]+'轮',0,-89);
  for(let i=0;i<3;i++){
    const x=41*(i-1);
    if(i===round&&!between)glow(x,-49,27,'#ffb822',.55);
    star(x,-49,15,hits[i]===true);
    if(hits[i]===false){c.beginPath();c.moveTo(x-9,-40);c.lineTo(x+9,-58);
      c.strokeStyle='#d94e28';c.lineWidth=4;c.stroke()}
  }
  c.save();c.rotate(angle(heat));c.lineJoin='round';
  c.beginPath();c.moveTo(-20,0);c.lineTo(0,-8);c.lineTo(153,0);c.lineTo(0,8);c.closePath();
  c.shadowColor='#532705a6';c.shadowBlur=4;c.shadowOffsetY=4;
  c.strokeStyle='#723514';c.lineWidth=4;c.stroke();c.fillStyle='#c52a0f';c.fill();
  c.shadowColor='transparent';c.lineWidth=1.5;c.strokeStyle='#ffe090';c.stroke();
  c.restore();
  glow(0,0,22,'#4b1504');
  const g=c.createRadialGradient(-4,-6,1,0,0,14);
  g.addColorStop(0,'#fffde2');g.addColorStop(.54,'#ffbd36');g.addColorStop(1,'#813c09');
  c.fillStyle=g;c.beginPath();c.arc(0,0,14,0,TAU);c.fill();
  if(perfect())sparkle(252,-176,10+4*sin(t*6));
  c.restore();
}
function render(){
  if(!active()||!rail)return;
  const now=pausedAt??clock();advance(now);labels(now);switchChef(now);
  const t=reduce.matches?1:now;
  const cooking=steaming(),hot=phase==='pull'||phase==='done';
  const cover=cooking?smooth((p-.68)/.32)*(reduce.matches?1:smooth((now-warmAt)/.28)):0;
  const char=showingChar();
  rail(p,hot||motion?.next==='resume',cover,char);
  const s=art.width/1536;
  c.setTransform(s,0,0,s,0,0);c.clearRect(0,0,1536,1024);
  if(cover>.001){
    c.save();c.beginPath();c.rect(342,309,854,230);c.clip();
    c.drawImage(parts,30,76,1478,329,346,310-229*(1-cover),844,226);c.restore();
  }
  if(cooking){
    const power=(.27+.25*round+.25*smooth(heat/.6))*cover;
    for(const x of [373,1161])vapor(x,487,power,254,t,x/613);
    vapor(614,342,power*.47,168,t,6);
    vapor(941,342,power*.54,162,t,5.4);
    if(perfect()&&phase==='steam'&&!motion){
      glow(768,439,123,'#ffbc39',.29);
      if(round===2)cue(507,1,t);
      else {
        c.save();c.strokeStyle='#fff6bd';c.lineWidth=4;c.beginPath();
        c.arc(768,452,31+7*sin(t*15),0,TAU);c.stroke();
        sparkle(768,452,18);c.restore();
      }
      for(let i=0;i<6;i++)sparkle(768+(i%2?1:-1)*(115+18*i),399+55*cos(i*8),9+6*sin(t*6+i));
    }
    gauge(t,cover*(reduce.matches?1:smooth((now-warmAt-.17)/.32)));
  }else if(phase==='push'&&!motion&&p<.4){
    c.save();c.globalAlpha=1-smooth(p/.4);cue(425,-1,t);c.restore();
  }
  if(char&&p<.62)charSmoke(t,now);
  else if(hot&&p<.62){
    for(let i=0;i<7;i++)vapor(451+i*106,683+50*sin(i*17)-p*314,
      (1-p)*(.27+.23*sin(i*4))*(phase==='pull'?1:1-.46*smooth((now-scoredAt)/3)),195,t,i*.73);
  }
  if(cooking||phase==='done'){
    for(let i=0;i<stars;i++)star(750+31*i,138,14);
  }
  if(phase==='done'){
    for(let i=0;i<3;i++){
      const x=680+88*i,y=i===1?404:422;
      const a=reduce.matches?1:clamp((now-scoredAt-i*.115)/.36);
      if(!a)continue;
      if(i<stars){glow(x,y,71,'#ff9d11',a*.62)}
      star(x,y,38*(smooth(a)+.35*sin(PI*a)),i<stars);
    }
    if(!char)for(let i=0;i<8;i++)sparkle(768+173*sin(2.4*i+2),412+63*cos(i*2.4+2),6+4*sin(t*5+i));
  }
}
function loop(ms){
  if(!active()||pausedAt!==null)return;
  if(ms-last>(motion||grip||phase==='steam'?8:30)){last=ms;render()}
  frame=requestAnimationFrame(loop);
}
function schedule(){
  cancelAnimationFrame(frame);
  if(active()&&pausedAt===null)frame=requestAnimationFrame(loop);
}
const ready=bridge.ready.then(()=>{
  // 蒸制页使用完整的布框托盘原画。衣袖处理会把 #hands 替换成
  // 仅供铺浆使用的画布，导致蒸笼页拿到空资源，托盘因此消失。
  // 这里保留原始托盘图，铺浆页仍由自身流程处理衣袖。
  const sample=new URLSearchParams(location.search).get('dish');
  if(['steam','burnt','scrape','soy'].includes(sample)){
    bridge.prepareSample();enter();
    // 美术审稿快捷入口只设置一次示例场景。重试仍从推框和三轮实玩开始。
    if(sample==='scrape'||sample==='soy'){
      startRound(2,clock()-3);phase='done';hits=[true,true,true];stars=3;heat=(GOLD+LATE)*.5;
      scoredAt=clock()-2;render();
    }
    if(sample==='burnt'){
      startRound(2,clock()-3);phase='pull';p=heat=1;hits=[false,false];
      warmAt=clock()-6;move(0,'done',.84);render();
    }
  }
});
window.steaming={ready,paint:render,freeze,unfreeze,surface:()=>rail.surface(burnt()),get state(){return {phase,progress:p,heat,stars,burnt:burnt(),paused:pausedAt!==null,round:round+1,target:[GOLD,LATE],speed:1/sweeps[round],locked:locked(pausedAt??clock()),hits:[...hits]}}};
})();
