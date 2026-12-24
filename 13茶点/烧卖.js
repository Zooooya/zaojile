(()=>{
'use strict';
const {X,$,place,point,chef,fx,spark,reduce}=ShopUI;
if(!X.studied()[1]){location.replace('开篇.html#atlas');return}
document.title='干蒸烧卖 · 灶急了！';
document.body.classList.add('teaching','buns');
const panel=$('#action'),note=$('#note'),hint=$('#tip'),steps=$('#steps'),retry=$('#retry'),serve=$('#finish');
const img=new Image(),labels=['落馅','收腰','点籽','蒸制'];
img.src='13茶点/烧卖.webp';
const rects=[[32,40,360,355],[453,57,338,320],[848,34,390,362],[16,439,388,365],[456,449,326,340],[890,445,304,360],[65,935,301,213],[415,843,397,397],[832,839,412,404]];
let scores=[],scene=0,errors=0,busy=false,keyboard,run=0,heating=false,raf=0;
function sprite(i){
 const [x,y,w,h]=rects[i],c=document.createElement('canvas');c.width=w;c.height=h;
 c.getContext('2d').drawImage(img,x,y,w,h,0,0,w,h);return c
}
function add(el,x,y,w){place(el,x,y,w);panel.append(el);return el}
function pic(i,x,y,w){return add(sprite(i),x,y,w)}
function btn(t,x,y){const b=document.createElement('button');b.className='jade';b.textContent=t;return add(b,x,y,0)}
function bar(){
 [...steps.children].forEach((el,i)=>{
 const v=scores[i]||0;el.classList.toggle('cur',i===scene);el.querySelector('span').textContent='★'.repeat(v)+'☆'.repeat(3-v)
 })
}
function stop(){cancelAnimationFrame(raf);if(heating)fx('-steam');heating=false}
function advance(text,grade=Math.max(1,3-errors)){
 if(busy)return;busy=true;stop();scores.push(grade);bar();spark(50,63,12);fx('reward');
 hint.textContent=text;chef($('#cook'),7);let id=run;
 setTimeout(()=>{if(id===run)show(scene+1)},reduce?90:630)
}
function show(i){
 run++;stop();busy=false;errors=0;scene=i;keyboard=null;
 if(!i)scores=[];
 panel.replaceChildren();bar();chef($('#cook'),i===4?7:5);
 document.body.dataset.step=['fill','pinch','roe','steam','done'][i];
 retry.hidden=serve.hidden=i!==4;$('#progress').hidden=true;
 note.innerHTML='<b>干蒸烧卖</b>'+['鲜虾猪肉馅<br>放在黄皮正中','托稳底部，收拢四边<br>上面留个开口','橙红鱼籽点在正中<br>一只点一小撮','四只一笼<br>白针进金区就收火','一笼四只，趁热上桌'][i]+'<em></em>';
 [fill,pinch,roe,steam,finish][i]()
}
function fill(){
 hint.textContent='把虾肉馅拖到黄皮中央';note.lastChild.textContent='也可按空格';
 const skin=pic(0,47,67,24),meat=pic(1,73,66,14);
 meat.className='move';meat.id='meat';let hold=null;
 meat.onpointerdown=e=>{if(busy||hold!==null)return;hold=e.pointerId;meat.setPointerCapture(hold)};
 meat.onpointermove=e=>{if(hold===e.pointerId)place(meat,...point(e))};
 const reset=()=>{hold=null;place(meat,73,66)};
 meat.onpointercancel=reset;
 meat.onpointerup=e=>{if(e.pointerId!==hold)return;const [x,y]=point(e);reset();
 if(Math.hypot(x-47,(y-67)/1.5)>6){errors++;hint.textContent='靠中间一点，留出一圈皮';return}keyboard()};
 keyboard=()=>{if(busy)return;skin.remove();meat.remove();pic(2,47,67,24);advance('留好花边，准备收腰')}
}
function pinch(){
 let count=0;let bao=pic(2,50,67,23);
 const spots=[[39,67],[50,51],[61,67],[50,83]];
 const controls=spots.map(([x,y],i)=>{
  const b=btn('◆',x,y);b.className='pinchDot';b.setAttribute('aria-label','收拢第'+(i+1)+'边');
  b.onclick=()=>{
    if(busy||b.hidden)return;
    count++;b.hidden=true;fx('fill');spark(x,y,4);
    const next=sprite(count===4?4:3);place(next,50,67,23-count*1.55);bao.replaceWith(next);bao=next;
    if(!reduce)bao.animate([{scale:'.92 1.04'},{scale:'1'}],{duration:240});
    hint.textContent='收好 '+count+' 边，顶上留个口';
    if(count===4)advance('收腰留口，像朵小花')
  };return b
 });
 keyboard=()=>controls.find(b=>!b.hidden)?.click();
 hint.textContent='点四周的金点，轻轻收腰'
}
function roe(){
 const box=pic(7,50,67,28);box.style.height='21cqw';
 let n=0;const buns=[[45,59],[55,59],[45,72],[55,72]].map(([x,y],i)=>{
 const b=btn('',x,y);b.className='roeTarget';b.setAttribute('aria-label','给第'+(i+1)+'只点鱼籽');b.append(sprite(4));
 b.onclick=()=>{if(busy||b.disabled)return;if(i!==n){hint.textContent='先点第'+(n+1)+'只烧卖，按顺序添籽';return}b.disabled=true;b.replaceChildren(sprite(5));b.classList.add('done');fx('fill');spark(x,y,5);
 note.lastChild.textContent=(++n)+' / 4 只';if(n<4){hint.textContent='很好，再给第'+(n+1)+'只点鱼籽'}else advance('四朵小金花，入笼啦')};return b
 });
 pic(6,74,69,9);hint.textContent='点每只烧卖，添一撮鱼籽';keyboard=()=>buns.find(b=>!b.disabled)?.click()
}
function steam(){
 const basket=pic(8,50,66,23);basket.classList.add('steamBasket');const lid=add(ShopUI.food(7),50,65,24);lid.classList.add('steamLid','away');lid.hidden=true;
 const heat=add(document.createElement('div'),50,69,31);heat.id='heat';heat.innerHTML='<b></b><i></i>';
 const center=.38+Math.random()*.37;heat.style.setProperty('--target',center);heat.style.setProperty('--radius','.11');heat.lastChild.style.setProperty('--value',0);
 const fire=btn('合盖开火',75,67);fire.id='fire';hint.textContent='等白针进入金色，再收火';
 let t=0,prev=0,dist=1;
 const tick=now=>{if(!heating)return;if(!document.hidden)t+=Math.min(45,now-prev)/1120;prev=now;
 const v=1-Math.abs(t%2-1);dist=Math.abs(v-center);heat.lastChild.style.setProperty('--value',v);fire.dataset.good=dist<=.11?'yes':'no';raf=requestAnimationFrame(tick)};
 fire.onclick=()=>{if(busy)return;if(heating){lid.classList.add('away');basket.classList.remove('push');basket.classList.add('pull');setTimeout(()=>{lid.hidden=true},640);fx('out');advance(dist<=.11?'火候正好！':'开笼啦！',dist<=.11?3:dist<.26?2:1);return}
 lid.hidden=false;lid.classList.remove('away');basket.classList.remove('pull');basket.classList.add('push');fire.textContent='收火';heating=true;fx('in');fx('+steam');prev=performance.now();tick(prev)};
 keyboard=()=>fire.click()
}
function finish(){
 const basket=pic(8,50,67,25);const total=scores.reduce((a,b)=>a+b,0);
 const card=add(document.createElement('div'),75,65,0);card.className='paper prize';card.innerHTML='烧卖出笼<b>'+total+' / 12 星</b>';
 spark(50,65,15);fx('finish');hint.textContent='请陈伯尝尝这一笼';serve.textContent='上菜 ›';
 serve.onclick=()=>window.serveLesson('干蒸烧卖',basket,labels,scores,()=>show(0));keyboard=()=>serve.click()
}
retry.onclick=()=>show(0);$('#back').onclick=()=>{stop();location.href='开篇.html#atlas'};
addEventListener('keydown',e=>{
 if(window.teaTable?.active||e.defaultPrevented)return;
 if(e.key==='Escape')$('#back').click();
 if(e.code==='Space'||e.code==='Enter'&&!e.target.closest?.('button')){e.preventDefault();if(!busy&&!e.repeat)keyboard?.()}
});
document.addEventListener('visibilitychange',()=>{if(heating)fx(document.hidden?'-steam':'+steam')});
addEventListener('pagehide',()=>{if(heating)fx('-steam')});
img.decode().then(()=>{
 labels.forEach((name,i)=>{const n=document.createElement('div');n.innerHTML='<b>'+name+'</b><span></span>';n.prepend(sprite([1,4,6,8][i]));steps.append(n)});
 show(0)
}).catch(()=>{hint.textContent='点心图未加载，点左上角返回图册'})
})();
