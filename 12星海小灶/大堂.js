(()=>{
'use strict';
const {$,X,place,head,seat,walk,room,stage,spark,fx,chef,toast,reduce}=ShopUI;
const outside=$('#outside'),inside=$('#inside'),tables=$('#tables'),book=$('#book'),overlay=$('#overlay'),pages=$('#pages');
const ticket=$('#ticket'),daily=$('#daily'),receipts=$('#receipts');
const timers=new Set(),held=new Set(),dining=new Set(),queue=[];
const after=(ms,fn)=>{const h=setTimeout(()=>{timers.delete(h);fn()},ms);timers.add(h);return h};
let chosen=null,tab=0,pending=-1,undo=false,storeBefore='',door=0,walkingIn=false,leavingUntil=0;
const dish=p=>X.menu[p].type==='roll'?plates.order(rollMenu.byGuest(X.menu[p].guest)):ShopUI.food(8);
function hideTicket(){chosen=null;undo=false;ticket.hidden=true;ticket.replaceChildren()}
function stop(){
 timers.forEach(clearTimeout);timers.clear();held.clear();dining.clear();queue.length=0;
 door=0;walkingIn=false;leavingUntil=0;
 Kitchen.reset();hideTicket();room.replaceChildren();tables.replaceChildren();receipts.replaceChildren()
}
const seats=[[26.4,56.15],[60.8,56.15],[13.1,21.7],[43.6,21.7]];
const tableButton=i=>tables.querySelector('.table[data-seat="'+i+'"]');
function target(i,keep){
 const t=tableButton(i);
 if(!t)return;
 if(keep)t.classList.add('delivery');
 else if(!reduce)t.animate([{scale:1},{scale:1.14},{scale:1}],{duration:450,iterations:2});
}
function locate(x,y,el){
 // 桌牌和桌面都能接菜。先判小桌避免遮挡区误送到前排。
 const guess=el?.closest('.table');
 if(guess)return Number(guess.dataset.seat);
 for(const i of [2,3,0,1]){
  const [cx,cy,w]=X.layout[i];
  if(Math.abs(x-cx)<=w*.56&&Math.abs(y-cy)<(i<2?5.2:3.2))return i
 }
 return -1
}
function chairs(d){
 book.querySelector('span').textContent=d.coins;
 d.seats.forEach((p,i)=>{
  let btn=tableButton(i);
  if(p===null||held.has(i)||dining.has(i)){btn?.remove();return}
  const [x,y]=seats[i],m=X.menu[p],a=d.orders.find(o=>o.seat===i),status=a?.ready?'上菜':a?'在做':'点单';
  const key=p+'-'+status;
  if(!btn||btn.dataset.key!==key){
   btn?.remove();
   btn=place(document.createElement('button'),x,y);
   btn.dataset.seat=i;btn.dataset.key=key;btn.className='table'+(i>1?' backrow':'')+(a?.ready?' target':'');
   btn.setAttribute('aria-label',(i+1)+'号桌 '+m.name+' '+m.dish+' '+status);
   const label=document.createElement('span');label.className='label '+(a?.ready?'rose':a?'ivory':'jade');
   label.append(dish(p),(i+1)+'桌·'+status);
   btn.append(label);
   btn.onclick=e=>{if(e.detail===0&&Kitchen.handoff(i))return;seeSeat(i)};tables.append(btn);
  }
  btn.classList.toggle('chosen',i===chosen)
 });
 const count=d.seats.filter(p=>p!==null).length-held.size;
 const ready=d.orders.filter(o=>o.ready).length;
 const status=ready?'待上菜 · '+ready+' 桌':d.orders.length?'制作中 · '+d.orders.length+' 单':count?'待点单 · '+count+' 桌':walkingIn?'欢迎光临':'开门候客';
 if(daily.dataset.status!==status){
   daily.dataset.status=status;daily.replaceChildren();
   const c=document.createElement('canvas');daily.append(c,status);chef(c,ready?8:d.orders.length?5:0)
 }
 daily.hidden=!ticket.hidden||!!receipts.children.length;
}
function seeSeat(i){
 const d=X.read(),a=d.orders.find(o=>o.seat===i);
 if(!overlay.hidden||held.has(i)||dining.has(i)||d.seats[i]===null)return;
 if(a?.ready){hideTicket();Kitchen.select(a.id);chairs(d);return}
 if(chosen===i){hideTicket();chairs(d);return}
 if(a)Kitchen.select(a.id);
 receipts.replaceChildren();fx('order');undo=false;chosen=i;render()
}
function render(){
 const d=X.read();
 Kitchen.display();
 if(chosen===null||d.seats[chosen]===null){hideTicket();chairs(d);return}
 const i=chosen,p=d.seats[i],m=X.menu[p],a=d.orders.find(o=>o.seat===i),q=X.quote(d,p);
 if(a?.ready){hideTicket();chairs(d);return}
 ticket.hidden=false;
 ticket.innerHTML='<button id="dismiss" class="medal" aria-label="收起点单纸">×</button><div class="patron">'+m.name+'</div><div class="wish"><h2>'+(i+1)+'桌 · '+m.dish+'</h2><p></p><small>售价 '+q.price+'　食材 '+q.cost+'　净收 '+q.value+' 起</small></div><div class="actions"></div>';
 ticket.querySelector('.patron').prepend(head(p));
 const wish=ticket.querySelector('p'),acts=ticket.querySelector('.actions');
 wish.textContent=m.note;
 acts.innerHTML='<button class="jade" id="accept">'+(a?'看案板':'接单')+' ›</button><button class="plain" id="cancel">'+(a?'退单':'再看看')+'</button>';
 $('#dismiss').onclick=()=>{hideTicket();chairs(X.read())};
 $('#accept').onclick=()=>{
  if(chosen!==i)return;
  const order=X.accept(i);hideTicket();render();
  if(order){fx('start');Kitchen.select(order.id)}
 };
 $('#cancel').onclick=()=>{
  if(a&&!undo){undo=true;$('#cancel').textContent='确认退单';wish.textContent='退单会放下手里的食材，客人留座。';return}
  if(a)X.drop(a.id);hideTicket();fx('button');render()
 };
 chairs(d)
}
function changed(){
 const d=X.read();
 if(d.orders.some(a=>a.seat===chosen&&a.ready))hideTicket();
 chairs(d)
}
function serve(a){
 const b=X.present(a.id,a.seat);if(!b)return;
 const i=b.seat;dining.add(i);hideTicket();$('#toast').hidden=true;fx('finish');
 const [x,y]=TableDish.center(i),old=room.querySelector('[data-at="'+i+'"]');
 const smile=seat(i,b.person,true);old?.replaceWith(smile);
 const plate=TableDish.mount(tables,i,b.person);
 const receipt=document.createElement('div');receipt.className='paid sign';
 receipt.innerHTML='<b>'+ (i+1)+'桌　'+'★'.repeat(b.stars)+'</b><img src="12星海小灶/木棉币.webp" alt="木棉币">＋'+b.value;
 const h=head(b.person,true);h.classList.add('happy');receipt.prepend(h);receipts.append(receipt);
 spark(x,y-9,7,true);render();
 if(!reduce)for(let j=0;j<4;j++){
  const c=place(document.createElement('img'),x,y,2.9);c.src='12星海小灶/木棉币.webp';c.className='coin';stage.append(c);
  c.animate([{opacity:0},{opacity:1,top:(y-10)+'%',left:(x+j*1.4)+'%',offset:.28},{opacity:1,top:'4%',left:'79%',scale:.48}],{duration:880,delay:j*95,fill:'both'}).onfinish=()=>c.remove()
 }
 after(2350,()=>{receipt.remove();plate.remove();chairs(X.read())});
 const leave=()=>{
  // 同行走完同一段过道才让下一桌起身，防止迎面重叠。
  if(walkingIn||Date.now()<leavingUntil){
   after(Math.max(250,leavingUntil-Date.now()+160),leave);return
  }
  smile.remove();
  if(!reduce){
   const trips=walk(i,b.person,true);
   leavingUntil=Math.max(leavingUntil,Date.now()+Math.max(...trips.map(t=>t.end)));
  }
  dining.delete(i);chairs(X.read());schedule(false)
 };
 after(2350,leave)
}
// 随机的是下一组推门的时刻。团客中途不会被拆开，进店本身保持自然步速。
function schedule(first){
 if(door||walkingIn||inside.hidden||(!queue.length&&X.read().seats.filter(p=>p!==null).length>=3))return;
 const wait=first?1200+Math.random()*1900:2600+Math.random()*4800;
 const admit=()=>{
  door=0;
  if(inside.hidden)return;
  if(dining.size||!overlay.hidden||document.hidden||Date.now()<leavingUntil){
   door=after(Math.max(420,leavingUntil-Date.now()+250),admit);return
  }
  const i=queue.length?queue.shift():X.arrive();
  if(i===null)return;
  arrive(i,X.read().seats[i])
 };
 door=after(wait,admit)
}
function arrive(i,p){
 walkingIn=true;held.add(i);chairs(X.read());
 const group=seat(i,p);
 const seated=()=>{
  walkingIn=false;held.delete(i);fx('pop');spark(X.layout[i][0],X.layout[i][1]-10,3);
  chairs(X.read());schedule(false)
 };
 if(reduce){room.append(group);seated();return}
 const walks=walk(i,p);
 for(const guest of group.children)guest.hidden=true;
 room.append(group);
 let pending=walks.length;
 for(const {pos,end} of walks){
  const guest=group.querySelector('[data-side="'+pos+'"]');
  after(end-62,()=>{
   guest.hidden=false;guest.classList.add('sitting');
   after(365,()=>{guest.classList.remove('sitting');if(!--pending)seated()})
  })
 }
}
Kitchen.init({changed,locate,serve,target,hide:()=>{if(!ticket.hidden){hideTicket();chairs(X.read())}}});
const studied=X.studied;
function goCourse(i){fx('button');location.href=i?'西关早市.html#shrimp':'端框铺浆.html'+rollMenu.hash(rollMenu.byGuest(0))+'&lesson=roll'}
function school(){
 const learned=studied();
 $('#school').hidden=false;outside.inert=true;
 [$('#rollLesson'),$('#shrimpLesson')].forEach((b,i)=>{
   if(!b.querySelector('canvas'))b.prepend(dish(i));
   const s=b.querySelector('span');s.textContent=learned[i]?'已学会 · 再练':'去学习 ›';
   s.className=learned[i]?'ivory':'jade';b.onclick=()=>goCourse(i);
 })
}
function later(){$('#school').hidden=true;outside.inert=false}
$('#later').onclick=later;
function enter(opening=false){
 if(!X.canOpen()){stop();outside.hidden=false;inside.hidden=true;school();return}
 later();stop();outside.hidden=true;inside.hidden=false;
 X.open();const d=X.read();
 d.seats.forEach((p,i)=>{
  if(p===null)return;
  if(opening&&!d.orders.length){held.add(i);queue.push(i)}
  else room.append(seat(i,p))
 });
 for(let k=queue.length-1;k>0;k--){
  const j=Math.floor(Math.random()*(k+1));[queue[j],queue[k]]=[queue[k],queue[j]]
 }
 render();schedule(true)
}
function back(){
 if(!$('#school').hidden){later();return}
 if(!overlay.hidden){close();return}
 if(!ticket.hidden){hideTicket();chairs(X.read());return}
 location.href='开篇.html#atlas'
}

function close(){overlay.hidden=true;inside.inert=false;pending=-1;book.focus({preventScroll:true})}
function ledger(t=0){
 tab=t;const d=X.read();overlay.hidden=false;inside.inert=true;$('#ledger strong').textContent=d.coins+' 木棉币';
 $('#ledger header div').textContent='共 '+d.served+' 桌　·　满星连单 '+d.chain+'　·　手艺 '+d.stars+' 星';
 document.querySelectorAll('#ledger nav button').forEach((e,i)=>{e.classList.toggle('current',t===i);e.onclick=()=>{pending=-1;ledger(i);fx('button')}});
 if(t===0){
  pages.innerHTML='<p>累计净收 '+d.earned+'　－　添置 '+d.spent+'　＝　结余 '+d.coins+'</p><div class="rows"></div><p class="rules">一至三星小费为 0 / 2 / 5 枚，连续满星从第二桌起每桌再奖 3 枚。</p><p class="rules">近 12 单　·　送对桌才结账，教学与重试免费。</p>';
  if(!d.log.length)$('.rows').innerHTML='<div class="empty">还没开单，等你端上第一笼。<br>点桌牌看单，做好送到原桌。<br>菜价扣去食材钱，再加小费和奖励。</div>';
  for(const b of [...d.log].reverse()){
   const m=X.menu[b.person],el=document.createElement('div');el.className='line';
   el.innerHTML='<span>第 '+b.no+' 单　'+m.name+' · '+m.dish+'</span><i>'+('★'.repeat(b.stars))+'</i>　售价 '+b.price+' − 成本 '+b.cost+' ＋ 赏 '+(b.tip+b.tea+b.bonus)+'　<b>净收 '+b.value+'</b>';
   $('.rows').append(el)
  }
 }else if(t===1){
  pages.innerHTML='<p class="rules">'+(d.active?'先完成手上的订单，再添置新物件。':'一次添置，往后每桌生效。点两次确认购买。')+'</p>';
  X.perks.forEach(([name,cost,effect],i)=>{
   const row=document.createElement('div'),owned=d.owned.includes(i);row.className='perks';
   const caption=owned?'已添置':pending===i?'确认花 '+cost+' 枚':d.coins<cost?cost+' 枚 · 差 '+(cost-d.coins):cost+' 枚';
   row.innerHTML='<b>'+name+'</b><span>'+effect+'</span><button class="'+(pending===i?'rose':'jade')+'">'+caption+'</button>';
   const buy=row.querySelector('button');buy.disabled=owned||!!d.active||cost>d.coins;
   buy.onclick=()=>{if(pending!==i){pending=i;fx('button')}else{if(X.buy(i)){fx('reward');book.querySelector('span').textContent=X.read().coins;render()}pending=-1}ledger(1)};
   pages.append(row)
  })
 }else{
  pages.innerHTML='<p class="rules">已招待 '+d.met.length+' / 9 组　·　点头像，看等菜和吃饱的表情</p><div class="roster"></div>';
  for(const m of X.menu){
   const b=document.createElement('button');let full=false;
   b.innerHTML=m.name+(d.met.includes(m.person)?' ✓':'')+'<small>'+m.job+'</small>';b.prepend(head(m.person));
   b.onclick=()=>{full=!full;const h=head(m.person,full);if(full)h.classList.add('happy');b.firstChild.replaceWith(h);fx('pop')};
   $('.roster').append(b)
  }
 }
}
function displayProgress(){
 const marks=studied().filter(Boolean).length;
 $('#open').textContent=marks===2?'开门迎客 ›':'开张前必学　'+marks+' / 2 ›';
}
displayProgress();addEventListener('stallbestchange',displayProgress);
$('#open').onclick=()=>{
 if(window.xhWelcome?.busy||outside.hidden)return;
 if(!X.canOpen()){fx('start');enter();return}
 if(!window.webkit?.messageHandlers?.kitchenAudio)fx('start');
 const arriveAfterCurtain=()=>enter(!X.read().seats.some(p=>p!==null));
 if(window.xhWelcome)window.xhWelcome(arriveAfterCurtain);
 else arriveAfterCurtain();
};
$('#outside .lesson').onclick=()=>{fx('button');location.href='西关早市.html#shrimp'};
$('#back').onclick=back;$('#close').onclick=close;
book.onclick=()=>{Kitchen.cancel();hideTicket();chairs(X.read());fx('button');ledger();$('#close').focus({preventScroll:true})};
overlay.onclick=e=>{if(e.target===overlay)close()};
addEventListener('keydown',e=>{
 if(e.key==='Escape'){back();return}
 if(!overlay.hidden||e.repeat||e.metaKey||e.altKey)return;
 if(outside.hidden&&/^[1-4]$/.test(e.key))seeSeat(+e.key-1)
});
addEventListener('pagehide',()=>{storeBefore=window.xhStore||'';stop()});
addEventListener('pageshow',e=>{if(e.persisted&&outside.hidden){overlay.hidden=true;inside.inert=false;enter()}});
addEventListener('xhstorechange',()=>{if(!outside.hidden||storeBefore===window.xhStore)return;if(!overlay.hidden)close();enter()});
// Reconcile ambience after initial routing, history restoration or a store reload.
function shopBed(){fx(outside.hidden?'xhInside':'xhOutside')}
addEventListener('pageshow',e=>{if(e.persisted)shopBed()});
let lastOutside=outside.hidden;
new MutationObserver(()=>{if(lastOutside===outside.hidden)return;lastOutside=outside.hidden;if(!window.xhWelcome?.busy)shopBed()}).observe(outside,{attributes:true,attributeFilter:['hidden']});
if(X.read().active||location.hash==='#hall'||location.hash==='#school')enter();
shopBed();
})();
