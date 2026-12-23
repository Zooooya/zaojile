// 桌面点菜簿复用试搭单的配方、撤销栈、出处和铺浆入口。
(()=>{
'use strict';
if(!window.teaDesktop)return;
const main=document.querySelector('main');
const menu=window.rollMenu,plate=window.plates;
const flower='<svg viewBox="0 0 76 56" aria-hidden="true"><use href="#sprig"/></svg>';
const arrow='<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="4.5" d="M27 16H5m10-10L5 16l10 10"/></svg>';
const tray=document.createElement('section');tray.id='desk';tray.setAttribute('aria-label','西关布拉肠菜单');
tray.innerHTML=`
<div class="head">
 <a href="西关早市.html" id="goMarket" aria-label="返回西关早市" title="返回西关早市">${arrow}</a>
 <div class="shopTitle"><i>${flower}</i><h1>西关布拉肠</h1><b>早<br>市</b></div>
 <div class="chefSeal"><canvas id="miniChef" height="208" width="200"></canvas>${window.chefName}掌勺</div>
 <button id="openBook" title="街坊食记 ⌘B"><svg viewBox="0 0 30 27" aria-hidden="true"><path d="M15 24q-6-4-13-3V3q7-1 13 3Q21 2 28 3v18q-7-1-13 3V6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>街坊食记 <span id="found"></span></button>
</div>
<div class="spread">
 <section id="flavors">
  <div class="tabs">
   <button id="recipeTab" aria-pressed="true">招牌口味</button>
   <button id="mixTab" aria-pressed="false">自由混搭</button>
   <span id="editRoll"></span>
  </div>
  <div id="shelf"><div data-slot="recipes"></div><div data-slot="trio"></div></div>
  <div id="mixPage" hidden><div data-slot="food"></div><div id="clearTools"><div data-slot="plain"></div><div data-slot="blank"></div></div></div>
  <div id="caption"><span aria-hidden="true">${flower}</span><div id="noteBody"></div><button id="origins">看出处</button></div>
  <div id="toolbar"><div data-slot="same"></div><div data-slot="undo"></div><div data-slot="reset"></div><div data-slot="copy"></div></div>
 </section>
 <aside id="docket">
  <div class="customer"><div><h2 id="guestLabel"></h2><button id="changeGuest">换位街坊 ⇄</button></div><button type="button" id="sampleDish" aria-label="查看这张点单纸"></button></div>
  <div class="instruction">点选要改的那一条</div>
  <div data-slot="rows"></div>
  <div class="seasonings">
   <div class="condiment"><label>豉油</label><div data-slot="soy"></div></div>
   <div class="condiment"><label>葱花</label><div data-slot="onion"></div></div>
  </div>
  <div data-slot="cook"></div>
 </aside>
</div>
<div class="toast" role="status" hidden></div>
<dialog id="book" class="paperDialog">
 <button data-dismiss aria-label="关闭食记">×</button>
 <h2>街坊食记</h2><p id="collection"></p>
 <div id="guests"></div><p class="fine">点一张单子，试试这位街坊喜欢的搭配</p>
</dialog>
<dialog id="info" class="paperDialog"><button data-dismiss aria-label="返回菜单">×</button>
 <h2 id="infoTitle">口味出处</h2><div id="infoContent"></div>
</dialog>`;
for(const slot of tray.querySelectorAll('[data-slot]'))slot.replaceWith($(slot.dataset.slot));
main.before(tray);main.hidden=true;document.body.classList.add('desktopMenu');
const smile=n=>window.chefPortrait($('miniChef'),window.chefID,n).catch(()=>{});
smile(5);
const dialog=$('book'),info=$('info'),notice=tray.querySelector('.toast');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
let timer=0;
const say=text=>{
 clearTimeout(timer);notice.textContent=text;notice.hidden=false;
 timer=setTimeout(()=>notice.hidden=true,1750);
};
function bounce(el){
 if(!reduced.matches)el.animate([{scale:'.91',translate:'0 3px'},{scale:'1.06',translate:'0 -3px'},{scale:'1',translate:'none'}],{duration:290,easing:'ease-out'});
}
let poseTimer;
function react(target,frame){
 if(reduced.matches)return;
 clearTimeout(poseTimer);smile(frame);bounce($('miniChef'));
 poseTimer=setTimeout(()=>smile(5),840);
 if(!target)return;
 for(const [x,y,t] of [[.17,.35,0],[.73,.26,48],[.64,.6,136]]){
    const light=document.createElement('i');light.setAttribute('aria-hidden','true');light.className='gleam';
    light.style.left=x*100+'%';light.style.top=y*100+'%';target.append(light);
    const a=light.animate([{opacity:0,transform:'translateY(0) scale(.3)'},{opacity:1,transform:'translateY(-.17em) scale(1)'},{opacity:0,transform:'translateY(-1.4em) scale(.15)'}],{duration:490,delay:t,fill:'both'});
    a.onfinish=a.oncancel=()=>light.remove();
 }
}
function updateBook(){
 const best=window.stallBest||[],n=best.filter(Boolean).length;
 $('found').textContent=n+'/6';
 $('collection').textContent=n===6?'六位老街坊，都尝过你的手艺啦！':'从铺浆做到上桌，集齐六枚街坊印章 · '+n+'/6';
 $('guests').replaceChildren();
 menu.customers.forEach(([name,recipes],i)=>{
    const b=document.createElement('button');
    const dish=[...new Set(recipes)].map(k=>menu.preset[k][0]).join('、');
    b.className='guestCard'+(best[i]?' won':'');
    b.innerHTML='<b>'+name+'</b><span>'+dish+'</span><em>'+menu.finish(menu.byGuest(i))+'</em><strong>'+(best[i]?'最佳 '+best[i]+' / 15':'去接单 〉')+'</strong>';
    b.prepend(plate.label(recipes[0]));
    b.onclick=()=>{set(()=>state=menu.byGuest(i));dialog.close();tab(false);bounce($('sampleDish'));};
    $('guests').append(b);
 });
}
function openBook(){
 if(info.open)info.close();
 updateBook();if(!dialog.open)dialog.showModal();
}
function route(){if(location.hash==='#book')openBook();else if(dialog.open)dialog.close()}
dialog.onclose=()=>{
 if(location.hash==='#book'){
   try{history.replaceState(null,'',menu.hash(state))}catch{location.hash=menu.hash(state)}
 }
 $('openBook').focus({preventScroll:true});
};
for(const b of tray.querySelectorAll('[data-dismiss]'))b.onclick=()=>b.closest('dialog').close();
for(const d of [info,dialog])d.addEventListener('click',e=>{
 const rect=d.getBoundingClientRect();
 if(e.target===d&&(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom))d.close();
});
$('openBook').onclick=openBook;
$('changeGuest').onclick=()=>{$('new').onclick();tab(false);bounce($('sampleDish'))};
$('reset').onclick=()=>{set(()=>state=menu.byGuest(state.guest));tab(false);say('已恢复'+menu.customers[state.guest][0]+'的原单')};
$('reset').textContent='恢复原单';$('same').textContent='三条同味';
$('cook').textContent='开灶铺浆  〉';
$('sampleDish').onclick=()=>{
 $('infoTitle').textContent='街坊点单纸';
 const note=document.createElement('div');note.className='slip';note.textContent=ticket();
 $('infoContent').replaceChildren(note);info.showModal();
};
$('origins').onclick=()=>{
 $('infoTitle').textContent='西关口味出处';
 const list=$('sources').cloneNode(true);list.removeAttribute('id');list.querySelector('ol')?.removeAttribute('id');list.querySelector('summary').remove();
 $('infoContent').replaceChildren(...list.children);info.showModal();
};
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(ticket());say('点单已复制')}
 catch{
  $('infoTitle').textContent='街坊点单纸';
  const note=document.createElement('textarea');note.value=ticket();note.readOnly=true;
  $('infoContent').replaceChildren(note);info.showModal();note.select();
  if(document.execCommand('copy')){info.close();say('点单已复制')}
 }
};
function tab(mix){
 $('shelf').hidden=mix;$('mixPage').hidden=!mix;
 $('recipeTab').setAttribute('aria-pressed',!mix);$('mixTab').setAttribute('aria-pressed',mix);
 redraw();
}
$('recipeTab').onclick=()=>tab(false);$('mixTab').onclick=()=>tab(true);
for(const [i,b] of Array.from($('recipes').children).entries()){
 b.classList.add('dishIcon');b.prepend(plate.label(i));
 b.addEventListener('click',()=>{bounce(b.firstElementChild);bounce($('sampleDish'));react(b,i%2?6:7);});
}
$('trio').innerHTML='<span>街坊三拼<small>点一下换三味</small></span>';
$('trio').prepend(plate.label(13));
$('trio').addEventListener('click',()=>{bounce($('sampleDish'));react($('trio'),8)});
for(const [i,el] of Array.from($('food').children).entries()){
 const name=el.querySelector('.name');
 name.prepend(plate.label(i,'raw'));name.title='加一份'+menu.names[el.dataset.food];
 el.querySelector('button:last-child').dataset.more='';
 el.addEventListener('click',e=>{bounce(name.firstElementChild);if(!e.target.closest('[data-less]'))react(el,6)});
}
$('plain').textContent='清空这条';$('plain').title='不放馅料，做一条斋肠';
for(const [i,t] of ['照常','少汁','多汁','另上','走汁'].entries()){
 const el=$('soy').children[i];el.textContent=t;el.title=menu.saySoy[i];el.setAttribute('aria-label',menu.saySoy[i]);
}
function redraw(){
 const i=state.index,r=state.rolls[i],m=menu.match(r),mix=!$('mixPage').hidden;
 $('blank').disabled=!state.rolls.some(row=>Object.keys(row).length>0);
 $('plain').disabled=!Object.keys(r).length;
 $('guestLabel').textContent=menu.customers[state.guest][0]+'点单';
 $('sampleDish').replaceChildren(plate.order(state));$('sampleDish').title='点开看整张单子 · '+speak();
 $('editRoll').textContent='第'+menu.seq[i]+'条 · '+(m===-1?'自选':menu.preset[m][0]);
 for(const [j,b] of Array.from($('rows').children).entries()){
    const row=state.rolls[j],k=menu.match(row);
    b.title='第'+menu.seq[j]+'条 · '+(menu.parts(row,true)||'斋肠');
    b.querySelector('em')?.remove();b.querySelector('canvas')?.remove();
    b.querySelector('.seq').textContent=menu.seq[j];
    const keys=Object.keys(row),thumb=k<0?plate.label(Object.keys(menu.names).indexOf(keys[0]),'raw'):plate.label(k);
    b.prepend(thumb);b.querySelector('b').textContent=k<0?'自由混搭':menu.preset[k][0];
    const sub=b.querySelector('small');b.querySelector('.orderHead').append(sub);
    sub.textContent=menu.parts(row,true)||'不放馅料';
    if(k>=0&&keys.length===1)sub.textContent='单味';
 }
 const note=$('noteBody');
 if(mix){note.textContent=(menu.parts(r,true)||'斋肠 · 不放馅料')+'　｜　点食材加一份，点「−」减少。';}
 else if(m<0){note.textContent='这条是你的搭配，切到「自由混搭」还可以改份量。'}
 else{note.textContent=menu.preset[m][3]}
 note.title=note.textContent;
 $('same').title='把第'+menu.seq[i]+'条的口味用到整碟';
}
window.refreshDesktopOrder=redraw;
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||info.open||dialog.open)return;
 if(['1','2','3'].includes(e.key)){e.preventDefault();$('rows').children[Number(e.key)-1].click()}
 if(e.key==='Escape'){e.preventDefault();if(!$('mixPage').hidden)tab(false);else $('goMarket').click()}
});
addEventListener('hashchange',route);addEventListener('stallbestchange',updateBook);
addEventListener('pageshow',()=>{updateBook();route()});
updateBook();render();route();
})();
