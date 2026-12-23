(()=>{
'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),zone=$('scrapeZone');
const steam=window.steaming,bridge=window.trayOrder;
const footer=$('scrapeScene').querySelector('footer');
const now=()=>performance.now()/1000,clamp=v=>Math.max(0,Math.min(1,v));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const sound=id=>window.zaoSound(id);
const set=(id,text)=>{if($(id).textContent!==text)$(id).textContent=text};
const active=()=>phase!=='off',each=['一','二','三'];
let entered=-10,sauce=null;
const lesson=window.fillingOrder.lesson;
const whole=lesson||new URLSearchParams(location.search).get('dish')==='scrape';
let batch,cutTime=-10;
const how=whole?'沿金线绕一圈松边。下方刮板往上推，另一块接住。点两道金线切成三段。可以分次拖，也可以按空格。':'按住刮板，顺着米皮从右往左刮，到左边松手。每条稳稳刮完得一星。中途松手可接着刮，也可以按 ← 或空格分段刮。';
const originalLabel=zone.getAttribute('aria-label');
function showStep(){
  const plated=phase==='plated'||!!sauce;
  stage.classList.toggle('plated',plated&&!burnt);
  stage.classList.toggle('seasoning',!!sauce);
  $('soyStep').disabled=!plated||burnt;
  $('soyStep').setAttribute('aria-label',sauce?'淋汁，查看点单':plated&&!burnt?'去淋汁':'上碟后淋汁');
  $('toSoy').hidden=!!sauce||!plated||burnt;
  $('scrapeOrders').hidden=!!sauce||(plated&&!burnt);
  if(sauce){
    stage.setAttribute('aria-label','西关早市 · 淋汁上桌');
    $('scrapeStep').removeAttribute('aria-current');$('soyStep').setAttribute('aria-current','step');
    $('scrapeStep').setAttribute('aria-label','回到上碟');
    $('back').onclick=backToPlate;
  }else if(active()){
    stage.setAttribute('aria-label','西关早市 · 刮粉上碟');
    $('soyStep').removeAttribute('aria-current');$('scrapeStep').setAttribute('aria-current','step');
    $('scrapeStep').setAttribute('aria-label','刮粉，查看点单和玩法');
    $('back').onclick=leave;set('guide',how);zone.setAttribute('aria-label',whole?how:originalLabel);
    set('scrapeNext','向左刮');set('scrapeRetry','再刮一次');$('scrapeNext').disabled=false;
  }
}
function season(direct=false){
  if(phase!=='plated'||burnt||!$('curtain').hidden||(!reduce.matches&&!direct&&now()-last<(whole?2.68:.74)))return;
  phase='soy';sauce=window.startSoy({zone,point,render,schedule,direct:direct===true});
  showStep();render();schedule();
}
function backToPlate(){
  if(!sauce)return;
  sauce.dispose();sauce=null;phase='plated';portrait=-1;
  showStep();zone.focus({preventScroll:true});render();schedule();
}
let phase='off',count=0,stars=0,progress=0,burnt=false,art,grip,settling,frame,painted=0;
let drift=0,offLine=0,played=false,awarded=false,last=-10,portrait=-1,notice='',expires=0,prev;
function hint(text,sec=1.3){notice=text;expires=now()+sec}
function ui(t){
  if(sauce){sauce.ui();return}
  const done=count===3;
  if(done&&!burnt){
    const waiting=!reduce.matches&&t-last<(whole?2.68:.74);
    $('toSoy').disabled=waiting;$('soyStep').disabled=waiting;
  }
  let text=lesson&&burnt&&(done||(!count&&!grip&&!progress))?'焦咗，点上方「蒸制」重来':
    done?(burnt?'焦咗！回蒸笼再试下？':'卷好啦，去淋汁！'):
    settling?(offLine>83?'下一条，贴着粉皮刮':'卷得靓！'):
    t<expires?notice:
    grip&&progress>=.9?'松手，收卷！':
    grip?'顺着米皮，稳稳向左刮':
    progress>0?'从刮板处继续向左刮':
    '第'+each[count]+'条 · 向左刮起米皮';
  if(whole&&!done){
    if(!burnt||count||grip||progress){
      text=t<expires?notice:
        count===0?(grip?'沿着外圈刮 · '+Math.round(progress*100)+'%':progress?'沿剩下的金线松边':'顺着金线，刮松一圈'):
        count===1?(grip?'往上推，另一块板接住':'下方刮板向上推，收拢粉皮'):
        progress?'再切一刀，就能上碟':'点两道金线，切成三段';
    }
    set('scrapeNext',['松边','收拢','切一刀'][count]);
  }
  if(whole&&done&&!burnt)text=t-last<2.68&&!reduce.matches?'双板托起，送上碟':'切好啦，去淋汁！';
  set('scrapeHint',text);set('scrapeOrders',done?window.fillingOrder.homeText:'看点单');
  $('scrapeNext').hidden=done;$('scrapeRetry').hidden=!done;
  zone.classList.toggle('finished',done);
  const n=burnt?2:!reduce.matches&&t%4.2<.13?1:
    t-last<.69?(awarded?8:2):done?(stars===3?7:5):offLine>83?2:grip?4:5;
  if(n!==portrait){portrait=n;window.chefPortrait($('face'),window.chefID,n)}
  $('avatar').style.transform=reduce.matches?'none':'translateY('+ (2*Math.sin(2.5*t)-10*Math.sin(Math.PI*clamp((t-last)/.48))) +'px) rotate('+1.5*Math.sin(1.7*t)+'deg)';
}
function clearGrip(){
  const id=grip?.id;grip=null;zone.classList.remove('dragging');
  if(id!=null&&zone.hasPointerCapture(id))zone.releasePointerCapture(id);
  drift=0;
}
function reset(fromTray=false){
  entered=fromTray===true&&!reduce.matches?now():-10;
  clearGrip();settling=null;progress=stars=count=offLine=expires=0;played=awarded=false;
  if(whole){batch=window.wholeRice.create();cutTime=-10}
  last=-10;phase='scrape';portrait=-1;showStep();
  zone.focus({preventScroll:true});render();schedule();
}
function advance(t){
  if(!settling)return 0;
  const u=reduce.matches?1:clamp((t-settling.t)/.67);
  progress=settling.p+(1-settling.p)*(1-(1-clamp(u*3))**2);
  if(u<1){
    const v=clamp((u-.16)/.84);return v*v*(3-2*v);
  }
  awarded=offLine<=83;
  if(awarded)stars++;
  count++;progress=offLine=expires=0;played=false;settling=null;last=t;
  if(count===3){phase='plated';showStep();sound('finish')||bridge.tone([587,740,880],.033)}
  else if(awarded)sound('reward');
  else hint('下一条，刮板拿稳些');
  return 0;
}
function render(){
  if(window.teaTable?.visible||!active()||!$('curtain').hidden)return;
  const t=now(),settle=advance(t),age=t-last,still=reduce.matches;
  const v=still?1:clamp(whole?(age-.28)/2.40:(age-.19)/.58);
  const entry=still?2:t-entered;
  if(entry<1.15){
    const u=clamp(entry/.61),k=1-u*u*(3-2*u);
    $('avatar').style.translate=(-118*k)+'px '+(8*k)+'px';
    footer.style.opacity=clamp((entry-.17)/.38);
  }else{
    $('avatar').style.translate='';
    footer.style.opacity='';
  }
  art({state:batch,cutAge:t-cutTime,sauce,entry,count,stars,progress,settle,plating:count===3?(whole?v:v*v*(3-2*v)):0,age,t:still?0:t,drift,moving:!!grip,still});
  ui(t);painted=t;
}
function loop(){
  frame=null;
  if(!active()||!$('curtain').hidden||document.hidden)return;
  if(sauce?.busy||grip||settling||now()-entered<1.17||now()-last<(whole&&count===3?2.75:.91)||now()-painted>1/30)render();
  schedule();
}
function schedule(){
  if(window.teaTable?.visible)return;
  if(!frame&&active()&&!document.hidden&&$('curtain').hidden&&(!reduce.matches||sauce?.busy||now()<expires||settling||now()-last<.91))
    frame=requestAnimationFrame(loop);
}
function enter(fromTray=true){
  if(active()||steam.state.phase!=='done')return;
  if(!$('curtain').hidden)bridge.closeSheet();
  burnt=steam.state.burnt;art=window.makeRiceArt(steam,bridge,whole);
  prev={back:$('back').onclick,avatar:$('avatar').onclick,step:$('steamStep').onclick,
        help:$('help').onclick,guide:$('guide').textContent};
  steam.freeze();stage.classList.add('scraping');$('scrapeScene').hidden=false;
  stage.setAttribute('aria-label','西关早市 · 刮粉上碟');
  $('steamStep').removeAttribute('aria-current');$('steamStep').setAttribute('aria-label','回到出笼');
  $('scrapeStep').setAttribute('aria-current','step');$('scrapeStep').setAttribute('aria-label','刮粉，查看点单和玩法');
  $('back').onclick=$('steamStep').onclick=leave;
  $('help').onclick=()=>{leave();$('help').onclick()};
  $('avatar').onclick=orders;
  set('guide',how);
  sound('resume');reset(fromTray!==false);
}
function leave(){
  if(!active())return;
  if(sauce)backToPlate();
  clearGrip();cancelAnimationFrame(frame);frame=null;phase='off';art=null;showStep();
  if(!$('curtain').hidden)bridge.closeSheet();
  $('avatar').style.translate='';stage.classList.remove('scraping');$('scrapeScene').hidden=true;
  stage.setAttribute('aria-label','西关早市 · 布拉肠蒸制');
  $('steamStep').setAttribute('aria-current','step');$('steamStep').setAttribute('aria-label','蒸制，查看点单和玩法');
  $('scrapeStep').removeAttribute('aria-current');$('scrapeStep').setAttribute('aria-label','去刮粉');
  $('back').onclick=prev.back;$('avatar').onclick=prev.avatar;
  $('help').onclick=prev.help;$('steamStep').onclick=prev.step;set('guide',prev.guide);
  window.chefPortrait($('face'),window.chefID,burnt||steam.state.stars<3?2:6);
  steam.unfreeze();steam.paint();$(lesson&&burnt?'steamRetry':'toScrape').focus({preventScroll:true});
}
function orders(){if(!active())return;sauce?.stop();clearGrip();bridge.openSheet()}
function canPlay(){return phase==='scrape'&&!settling&&$('curtain').hidden}
function point(e){
  const b=stage.getBoundingClientRect();
  return [(e.clientX-b.left)*1536/b.width,(e.clientY-b.top)*1024/b.height];
}
function push(p){
  entered=-10;
  progress=Math.max(progress,clamp(p));
  if(!played&&progress>.028){played=true;sound('scrape')}
}
function syncWhole(){
  const p=batch.progress(count);
  if(count===2&&p>progress)cutTime=now();
  push(p);
  if(progress<1)return;
  clearGrip();count++;stars++;progress=expires=0;played=false;awarded=true;last=now();
  if(count===3){phase='plated';showStep();sound('finish')}
  else sound('reward');
}
function drag(e){
  if(e.pointerId!==grip?.id||!grip)return;
  const [x,y]=point(e);
  if(whole){
    const problem=batch.move(count,x,y);
    if(problem)hint(problem,.65);
    if(!problem&&batch.progress(count)>progress)expires=0;
    syncWhole();if(reduce.matches)render();return;
  }
  drift=Math.min(78,Math.max(-78,y-grip.y));
  if(Math.abs(y-grip.y)>83){
    if(offLine<=83)hint('刮板偏啦，顺着米皮向左');
    offLine=Math.max(offLine,Math.abs(y-grip.y));
  }
  push(grip.p+(grip.x-x)/grip.travel);
  if(reduce.matches)render();
}
function release(cancel=false){
  clearGrip();
  if(whole){render();schedule();return}
  if(!cancel&&progress>=.90)settling={t:now(),p:progress};
  else if(!cancel&&progress>0)hint('再往左一点，卷紧米皮');
  render();schedule();
}
zone.onpointerdown=e=>{
  if(sauce){sauce.down(e);return}
  if(!canPlay()||grip||e.button!==0)return;
  const [x,y]=point(e);
  if(whole){
    const problem=batch.down(count,x,y);
    if(problem){hint(problem,.9);render();schedule();return}
    entered=-10;e.preventDefault();zone.focus({preventScroll:true});
    grip={id:e.pointerId,x,y};
    if(e.isTrusted)zone.setPointerCapture(e.pointerId);
    zone.classList.add('dragging');expires=0;render();schedule();return;
  }
  const [start,line,w]=window.scrapeRows[count];
  const edge=start+w*(1-progress)+progress*376;
  const reach=e.pointerType==='touch'?Math.max(72,Math.min(96,24/window.counterView.scale)):72;
  if(Math.abs(y-line)>reach||x<Math.min(edge-235,start+w*.62)){
    hint('从第'+each[count]+'条右边开始刮');render();schedule();return;
  }
  entered=-10;e.preventDefault();zone.focus({preventScroll:true});
  grip={id:e.pointerId,x,y,p:progress,travel:Math.max(270,(x-start+12)/(1-progress||1))};
  if(e.isTrusted)zone.setPointerCapture(e.pointerId);
  zone.classList.add('dragging');expires=0;render();schedule();
};
zone.onpointermove=e=>sauce?sauce.move(e):drag(e);
zone.onpointerup=e=>{if(sauce){sauce.up(e);return}if(grip&&e.pointerId===grip.id){drag(e);if(whole&&grip){batch.up(count,...point(e));syncWhole()}release()}};
zone.onpointercancel=zone.onlostpointercapture=e=>{if(sauce){sauce.cancel(e);return}if(grip&&e.pointerId===grip.id)release(true)};
function step(){
  if(!canPlay()||grip)return;
  if(whole){expires=0;batch.step(count);syncWhole();render();schedule();return}
  expires=0;push(progress+.25);
  if(progress>=.9)release();else{render();schedule()}
}
$('toScrape').onclick=enter;
$('toSoy').onclick=()=>season();
$('soyStep').onclick=()=>sauce?orders():season();
$('scrapeStep').onclick=()=>sauce?backToPlate():active()?orders():enter();
$('scrapeNext').onclick=()=>sauce?sauce.submit():step();
$('scrapeOrders').onclick=()=>{if(count===3)location.href=window.fillingOrder.homeURL;else orders()};
$('scrapeRetry').onclick=()=>sauce?sauce.retry():reset();
addEventListener('keydown',e=>{
  if(!active()||window.teaTable?.visible||!$('curtain').hidden||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
  if(e.key==='Escape'){e.preventDefault();orders();return}
  if(sauce){sauce.key(e);return}
  if(e.key.toLowerCase()==='r'&&phase==='plated'){reset();return}
  if((whole&&e.key==='ArrowUp')||e.key==='ArrowLeft'||(e.key===' '&&!e.target.closest?.('button,a'))){e.preventDefault();step()}
});
function resume(){if(active()&&$('curtain').hidden){render();schedule()}}
new MutationObserver(resume).observe($('curtain'),{attributes:true,attributeFilter:['hidden']});
addEventListener('blur',()=>{sauce?.stop();if(grip)release(true)});
addEventListener('pageshow',resume);document.addEventListener('visibilitychange',resume);
reduce.addEventListener('change',resume);
addEventListener('pagehide',()=>sauce?.stop());
document.addEventListener('visibilitychange',()=>{if(document.hidden)sauce?.stop()});
const ready=steam.ready.then(()=>{
  const sample=new URLSearchParams(location.search).get('dish');
  if(sample==='scrape'||sample==='soy')enter(false);
  if(sample==='soy'){count=stars=3;phase='plated';showStep();season(true)}
});
window.seasoning={get state(){return sauce?.state||{phase:'off'}}};
window.scraping={ready,paint:render,get state(){return {phase,count,progress,burnt,stars,action:whole&&phase==='scrape'?['rim','fold','cut'][count]:phase}}};
})();
