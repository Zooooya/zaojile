// 营业用的是同一张案台。下排器具共用，三份小票各自记录工序和上笼的时间。
(()=>{
'use strict';
const {X,$,food,point,place,fx,spark,toast,stage,reduce}=ShopUI;
const boards=$('#boards'),tools=$('#tools');
const ware=new Image();ware.src='12星海小灶/案头九件.webp';
const crop=[[17,26,390,388],[437,64,377,347],[850,24,387,387],
 [9,526,397,239],[413,512,426,257],[861,440,360,376],
 [23,901,377,296],[441,889,367,319],[856,886,368,328]];
const atlas={rice:0,blade:1,soy:2,cloth:3,wood:4,flame:5,dish:6,onion:7,mix:8};
const pantry={dough:0,skin:1,pin:2,mince:3,fold:4,shaped:5,basket:6,cover:7,har:8};
const labels={dough:'粉团',pin:'擀面杖',mix:'虾馅',basket:'竹笼',rice:'米浆',onion:'葱花',cover:'蒸盖',blade:'刮板',soy:'豉油',...rollMenu.names};
const raw=Object.keys(rollMenu.names);
function porcelain(key){
 const node=document.createElement('span');node.className='porcelain';
 node.append(icon('dish'),plates.label(raw.indexOf(key),'raw'));return node
}
function icon(key){
 if(key in pantry)return food(pantry[key]);
 if(raw.includes(key))return porcelain(key);
 const [x,y,w,h]=crop[atlas[key]],c=document.createElement('canvas');
 c.width=w;c.height=h;
 const draw=()=>c.getContext('2d').drawImage(ware,x,y,w,h,0,0,w,h);
 if(ware.complete&&ware.naturalWidth)draw();else ware.addEventListener('load',draw,{once:true});
 return c
}
function dish(person,spoons=null){
 const m=X.menu[person];
 if(m.type==='shrimp')return food(8);
 const r=rollMenu.byGuest(m.guest);
 if(spoons!==null)r.soy=[4,1,0,2][spoons];
 return plates.order(r)
}
function recipe(a){
 if(a.type==='shrimp')return ['dough','pin','mix','basket','cover','steam'];
 const r=rollMenu.byGuest(a.guest);
 const fillings=[...new Set(r.rolls.flatMap(row=>Object.keys(row)))];
 // 用不同的勺数表达少、正常和多。走葱、走豉油无需经过该步。
 return ['rice',...fillings,...Array([2,1,3,0][r.onion]).fill('onion'),
 'cover','steam','blade',...Array([2,1,3,1,0][r.soy]).fill('soy')];
}
const secs=a=>a.type==='shrimp'?4.8:3.6;
const remain=a=>Math.max(0,secs(a)*1000-Math.max(0,Date.now()-(a.stepAt||0)));
const make=(cls,tag='div')=>{const e=document.createElement(tag);e.className=cls;return e};
const mark=(parent,node,cls)=>{node.classList.add(cls);parent.append(node);return node};
function onCloth(surface,a,done){
 mark(surface,icon('cloth'),'mat');
 if(!done.length)return;
 const batter=mark(surface,make('milk'),'silk');
 const r=rollMenu.byGuest(a.guest),scallions=done.filter(k=>k==='onion').length;
 r.rolls.forEach((row,j)=>{
  const items=Object.keys(row).filter(k=>done.includes(k));
  // 保留每条的配方，落料在一条粉皮内有成团和疏密的变化。
  const xs=[[12,28,54,65,85],[9,33,44,69,89],[15,40,57,80]][j];
  if(items.length)for(const [i,x] of xs.entries()){
   const piece=plates.label(raw.indexOf(items[i%items.length]),'raw');
   place(piece,x+2*Math.sin(i+j),18+32*j+7*Math.sin(4*i+j*2.3),18+4*Math.cos(5*i+2*j));
   piece.style.rotate=(78*Math.sin(i*4+7*j))+'deg';piece.style.scale=(i+j)%3===1?'-1 1':'1';
   batter.append(piece)
  }
  for(let i=0;i<scallions*3;i++){
   const piece=plates.label(15,'raw');place(piece,9+82*((i*47+j*9)%89)/89,16+33*j+9*Math.cos(i+j),6);batter.append(piece)
  }
 });
 if(done.includes('steam'))batter.classList.add('cooked')
}
function work(surface,a,steps){
 if(!a){
  mark(surface,icon('wood'),'mat');
  const seal=make('stamp','span');seal.textContent='✽';surface.append(seal);return
 }
 const done=steps.slice(0,a.step);
 if(a.ready){
  mark(surface,icon('wood'),'mat');
  const plate=mark(surface,dish(a.person),'plated');
  if(a.type==='roll')plate.classList.add('long');
  return
 }
 if(steps[a.step]==='steam'){
  mark(surface,icon('flame'),'firepit');mark(surface,icon('cover'),'steaming');
  for(let i=0;i<3;i++){const wisp=mark(surface,make('vapour'),'w'+i);wisp.style.animationDelay=(-i*.7)+'s'}
 }else if(a.type==='shrimp'){
  mark(surface,icon('wood'),'mat');
  if(a.step===1)mark(surface,icon('dough'),'dough');
  if(a.step===2||a.step===3)mark(surface,icon('skin'),'skin');
  if(a.step===3)mark(surface,icon('mince'),'mince');
  if(a.step===4)mark(surface,icon('har'),'pleated')
 }else if(done.includes('blade')){
  mark(surface,icon('wood'),'mat');
  const plate=mark(surface,dish(a.person,done.filter(k=>k==='soy').length),'plated');plate.classList.add('long')
 }else onCloth(surface,a,done)
}
const cells=Array.from({length:3},(_,i)=>{
 const b=make('zone','button');b.dataset.index=i;b.type='button';boards.append(b);return b
});
function paint(b,a){
 const steps=a?recipe(a):[],step=a?.ready?'ready':steps[a?.step];
 const signature=[a?.id,a?.step,step].join('/');
 if(b.dataset.render===signature)return;
 b.dataset.render=signature;b.replaceChildren();
 const state=!a?'vacant':a.ready?'ready':step==='steam'?'cooking':'making';
 b.className='zone '+state;
 b.dataset.need=step||'';b.dataset.order=a?.id||'';b.dataset.seat=a?.seat??'';
 const surface=make('surface');b.append(surface);work(surface,a,steps);
 if(!a){b.title='';b.tabIndex=-1;b.setAttribute('aria-label','空案板');return}
 b.tabIndex=0;
 const slip=make('slip');
 const name=X.menu[a.person].dish;
 const n=a.seat+1;
 const what=a.ready?'上菜':step==='steam'?'蒸制':labels[step];
 b.setAttribute('aria-label',n+'桌 '+name+' · '+what);
 slip.innerHTML='<strong>'+n+'桌</strong><span>'+name+'</span>';
 if(a.ready){
  const ready=make('pickup','b');ready.textContent='上菜 ↑';slip.append(ready);
 }else if(step==='steam'){
  const heat=make('heat');heat.style.setProperty('--elapsed',(remain(a)-secs(a)*1000)+'ms');heat.style.setProperty('--time',secs(a)+'s');
  heat.append(icon('flame'));slip.append(heat)
 }else if(step){
  const next=make('needed');next.append(icon(step));next.dataset.tool=step;
  const times=steps.slice(a.step).filter(s=>s===step).length;
  if(times>1){const qty=make('qty','b');qty.textContent='×'+times;next.append(qty)}
  slip.append(next);b.title=n+'桌 · '+what;
 }
 if(a.ready||step==='steam')b.title=b.getAttribute('aria-label');
 b.append(slip);
 if(!a.ready){const track=make('track');track.append(make('filled'));track.firstChild.style.width=100*a.step/steps.length+'%';surface.append(track)}
}
function supply(orders){
 const ingredients=new Set(orders.flatMap(recipe).filter(k=>raw.includes(k)));
 if(!ingredients.size)ingredients.add('shrimp');
 const dimsum=orders.length===3&&orders.every(o=>o.type==='roll')?[]:['dough','pin','mix','basket'];
 const keys=[...dimsum,'rice',...raw.filter(k=>ingredients.has(k)),'onion','cover','blade','soy'];
 const signature=keys.join(',');
 if(signature!==tools.dataset.render){
  tools.dataset.render=signature;tools.replaceChildren();
  for(const key of keys){
   const b=make('tool','button');b.type='button';b.dataset.key=key;b.setAttribute('aria-label',labels[key]);
   b.title=labels[key];
   const holder=make('utensil');holder.append(icon(key));const text=make('caption','span');text.textContent=labels[key];
   b.append(holder,text);tools.append(b)
  }
 }
 for(const b of tools.children)b.classList.toggle('neededNow',cells.some(z=>z.dataset.need===b.dataset.key))
}
const current=id=>X.read().orders.find(o=>o.id===id);
const slot=id=>cells.find(z=>z.dataset.order===id);
let raised=null,drag=null,tick=0,hot=false,callbacks;
function heatSound(on){
 if(hot!==on){hot=on;fx(on?'+steam':'-steam')}
}
function display(){
 clearTimeout(tick);tick=0;
 const d=X.read(),used=new Map(),orders=d.orders;
 for(const a of orders){const b=slot(a.id);if(b)used.set(b,a)}
 for(const a of orders)if(!slot(a.id))used.set(cells.find(z=>!used.has(z)),a);
 for(const b of cells)paint(b,used.get(b));
 syncBoard();
 supply(orders);
 const pending=orders.filter(a=>!a.ready&&recipe(a)[a.step]==='steam');
 heatSound(!!pending.length);
 if(pending.length)tick=setTimeout(boil,Math.max(16,Math.min(...pending.map(remain)))+8)
}
function boil(){
 if($('#inside').hidden)return;
 const ready=X.read().orders.filter(a=>!a.ready&&recipe(a)[a.step]==='steam'&&!remain(a));
 for(const a of ready)advance(a,'steam');
 display()
}
// 营业仍是一次点击。只展示这桌订单当前的米皮，点下一种料可立即结束演出。
function sweep(surface,batter){
 if(!batter||!surface||reduce||!surface.animate)return;
 const pass=make('quickScrape');pass.setAttribute('aria-hidden','true');
 const plate=surface.querySelector('.plated');
 if(!plate)return;
 pass.append(batter);surface.append(pass);
 const tool=()=>{const c=icon('blade');c.className='spatula';pass.append(c);return c};
 const near=tool(),far=tool();
 const duration=1450;
 const motion=(node,keys)=>node.animate(keys,{duration,fill:'both'});
 const pose=(offset,x,y,r,opacity=1)=>({offset,left:x+'%',top:y+'%',transform:'rotate('+r+'deg)',opacity});
 // 刀锋始终朝向米皮，绕边后两板在前后两侧合拢。
 motion(near,[pose(0,11,73,160),pose(.08,8,20,-110),pose(.23,88,19,-18),pose(.31,92,73,75),
  pose(.4,50,80,160),pose(.63,50,54,160),pose(.69,50,54,160),
  pose(.73,37,35,-110),pose(.77,37,43,-110),pose(.80,37,35,-110),
  pose(.84,63,35,-110),pose(.88,63,43,-110),pose(.95,65,36,-110,0)]);
 motion(far,[pose(0,50,10,-18,0),pose(.29,50,10,-18,0),pose(.41,50,16,-18),
  pose(.63,50,27,-18),pose(.69,50,27,-18),pose(.76,50,17,-18,0)]);
 motion(batter,[{offset:.38,scale:'1 1',top:'45%'},{offset:.64,scale:'1 .36',top:'41%'}]);
 for(const [index,x] of [37,63].entries()){
  const seam=make('cutEdge','span');seam.style.left=x+'%';pass.append(seam);
  motion(seam,[{opacity:0,offset:0},{opacity:0,offset:.75+.11*index},{opacity:1,offset:.78+.11*index}])
 }
 motion(plate,[{opacity:0,offset:0},{opacity:0,offset:.89},{opacity:1}]);
 const finish=motion(pass,[{opacity:1,offset:.88},{opacity:0}]);
 finish.onfinish=()=>pass.remove();
}
function advance(a,k){
 const seq=recipe(a);
 if(a.ready||seq[a.step]!==k)return;
 const sheet=k==='blade'&&slot(a.id)?.querySelector('.milk.cooked');
 if(a.step+1===seq.length){
   const fn=a.type==='shrimp'?X.deliverShrimp:X.deliverRoll;
   const max=a.type==='shrimp'?12:15;
   if(!fn(a.id,a.guest,Math.max(1,max-2*a.faults)))return;
   fx('reward');
 }else{
   if(!X.progress(a.id,a.step+1,a.faults))return;
   fx(({beef:'beef',egg:'eggTap',onion:'onion',rice:'pour',cover:'in',steam:'out',blade:'scrape',soy:'soy',basket:'pop'})[k]||'fill')
 }
 display();
 const b=slot(a.id);
 if(sheet)sweep(b?.querySelector('.surface'),sheet);
 if(b){const [x,y]=middle(b.firstChild);spark(x,y,k==='steam'||b.classList.contains('ready')?6:2)}
 callbacks.changed()
}
function middle(b){const r=b.getBoundingClientRect();return point({clientX:r.left+r.width/2,clientY:r.top+r.height/2})}
function wobble(b){
 if(!reduce)b.animate([{translate:'0'},{translate:'-.44cqw'},{translate:'.44cqw'},{translate:'0'}],{duration:230})
}
function apply(k,b){
 const a=current(b?.dataset.order);
 if(!a||a.ready||recipe(a)[a.step]==='steam'){if(b)wobble(b);return}
 if(recipe(a)[a.step]===k)advance(a,k);
 else{
  X.progress(a.id,a.step,Math.min(99,a.faults+1));fx('wrong');wobble(b);
  const need=tools.querySelector('[data-key="'+b.dataset.need+'"]');
  if(need&&!reduce)need.animate([{scale:1},{scale:1.17},{scale:1}],{duration:450})
 }
}
function highlight(b){
 if(b&&!reduce)b.animate([{filter:'brightness(1)'},{filter:'brightness(1.3)'},{filter:'brightness(1)'}],{duration:520})
}
let preferred='';
function syncBoard(){
 const active=cells.filter(b=>b.classList.contains('making'));
 if(!active.includes(slot(preferred)))preferred=active[0]?.dataset.order||'';
 for(const b of cells){
  const on=!!preferred&&b.dataset.order===preferred;
  b.classList.toggle('chosenBoard',on);
  if(b.classList.contains('making'))b.setAttribute('aria-pressed',String(on));
  else b.removeAttribute('aria-pressed')
 }
}
function select(id){
 if(slot(id)?.classList.contains('making'))preferred=id;
 syncBoard();highlight(slot(id))
}
function useTool(key){
 const active=cells.filter(b=>b.classList.contains('making'));
 if(!active.length){toast(cells.some(b=>b.classList.contains('cooking'))?'蒸制中，稍等一下':'先点桌牌接单',1000);return}
 const b=active.find(b=>b.dataset.order===preferred&&b.dataset.need===key)
   ||active.find(b=>b.dataset.need===key)||slot(preferred)||active[0];
 preferred=b.dataset.order;syncBoard();apply(key,b)
}
function cleanup(){
 const was=drag;drag=null;
 was?.ghost.remove();was?.source.classList.remove('lifted');
 document.querySelectorAll('.accepting,.onTop,.delivery').forEach(n=>n.classList.remove('accepting','onTop','delivery'));
 if(was&&stage.hasPointerCapture?.(was.pointer))stage.releasePointerCapture(was.pointer)
}
function begin(e){
 const source=e.target.closest('.zone.ready');if(!source||drag||e.button!==0||!e.isPrimary||!$('#overlay').hidden)return;
 e.preventDefault();clearKey();callbacks.hide();
 const id=source.dataset.order;
 const a=id?current(id):null;
 if(!a?.ready)return;
 const ghost=make('lift');
 TableDish.carry(ghost,a.seat,a.person);
 stage.append(ghost);
 ghost.classList.toggle('meal',!!a);
 const [x,y]=point(e);
 drag={pointer:e.pointerId,source,ghost,a,x,y,moved:false};
 source.classList.add('lifted');place(ghost,x,y);
 if(e.isTrusted)stage.setPointerCapture(e.pointerId);
 callbacks.target(a.seat,true)
}
function move(e){
 if(!drag||e.pointerId!==drag.pointer)return;
 const [x,y]=point(e),{ghost,a}=drag;
 if(Math.hypot(x-drag.x,y-drag.y)>.75)drag.moved=true;
 place(ghost,x,y);
 if(a){
  const [cx,cy]=TableDish.center(a.seat);
  const t=Math.min(1,Math.max(0,(81-y)/(81-cy)));
  // 近桌时让器皿的底沿对准桌面。只有实际松手命中才会上菜。
  const dist=Math.hypot(cx-x,(cy-y)*.67);
  const blend=Math.max(0,1-dist/(a.seat<2?6:3));
  place(ghost,x+(cx-x)*blend,y+(cy-y)*blend);
  ghost.tilt(t);
 }
}
function end(e){
 if(!drag||e.pointerId!==drag.pointer)return;
 move(e);
 const {a,moved,source}=drag;
 const el=document.elementFromPoint(e.clientX,e.clientY);
 const [x,y]=point(e);
 cleanup();
 if(!moved){callbacks.target(a.seat,false);return}
 const i=callbacks.locate(x,y,el);
 if(i===a.seat)callbacks.serve(a);
 else{wobble(source);toast('这份是 '+(a.seat+1)+' 桌的',1200)}
}
function clearKey(){raised=null;document.querySelectorAll('.keyed').forEach(n=>n.classList.remove('keyed'))}
function cancel(){cleanup();clearKey()}
function handoff(i){
 if(!raised?.id)return false;
 const a=current(raised.id);clearKey();
 if(a?.seat===i)callbacks.serve(a);else if(a)toast('这份是 '+(a.seat+1)+' 桌的');
 return true
}
function init(config){
 callbacks=config;
 $('#counter').addEventListener('pointerdown',begin);
 $('#counter').addEventListener('click',e=>{
  const b=e.target.closest('.tool,.zone');
  if(!b||drag||!$('#overlay').hidden)return;
  if(b.classList.contains('ready')){
   if(e.detail===0){clearKey();raised={id:b.dataset.order};b.classList.add('keyed');callbacks.target(Number(b.dataset.seat),false)}
   return
  }
  clearKey();callbacks.hide();
  if(b.classList.contains('tool'))useTool(b.dataset.key);
  else if(b.classList.contains('making'))select(b.dataset.order)
 });
 stage.addEventListener('pointermove',move);stage.addEventListener('pointerup',end);
 for(const name of ['pointercancel','lostpointercapture'])stage.addEventListener(name,e=>{if(drag?.pointer===e.pointerId)cleanup()});
 window.addEventListener('blur',cancel)
}
function reset(){
 preferred='';clearTimeout(tick);cancel();heatSound(false);
 for(const b of cells)b.dataset.order='';
}
window.Kitchen={init,display,reset,select,handoff,cancel,recipe};
})();
