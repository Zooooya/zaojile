(()=>{
'use strict';
const $=s=>document.querySelector(s),X=window.Xinghai,stage=$('#stage'),room=$('#room'),sound=$('#sound');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fx=name=>window.zaoSound?.(name);
window.setMarketQuiet=off=>{sound.setAttribute('aria-pressed',String(!off));sound.title=off?'打开声音':'关闭声音'};
sound.onclick=()=>{const off=sound.getAttribute('aria-pressed')==='true';window.setMarketQuiet(off);window.webkit?.messageHandlers?.marketSound?.postMessage(off);if(!off)fx('button')};
let timer=0;
function toast(s,ms=1650){const el=$('#toast');el.textContent=s;el.hidden=false;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,ms)}
function place(el,x,y,w){el.style.left=x+'%';el.style.top=y+'%';if(w)el.style.width=w+'%';return el}
function point(e){const r=stage.getBoundingClientRect();return [(e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height]}
function spark(x,y,n=9,heart=false){
 if(reduce)return;
 for(let i=0;i<n;i++){
  const a=place(document.createElement('span'),x,y),d=Math.PI*2*i/n,rad=4+Math.random()*5;
  a.className='spark';a.textContent=heart?'♥':'✦';if(heart)a.style.color='#ff6d54';
  stage.append(a);
  a.animate([{opacity:0,scale:.25},{opacity:1,scale:.85,offset:.3},{opacity:0,scale:.35,translate:Math.cos(d)*rad+'cqw '+(Math.sin(d)*rad-(heart?6:1))+'cqw'}],{duration:650+Math.random()*380,fill:'both'}).onfinish=()=>a.remove();
 }
}
const imgs=new Map();
function artwork(file){
 let im=imgs.get(file);
 if(!im){im=new Image();im.src='12星海小灶/'+file+'.webp';imgs.set(file,im)}
 return im
}
const portraits=p=>artwork(p<4?'街坊大头':p<8?'新客大头':'一家大头');
function sprite(file,rect,cls='',clip,leg){
 const im=artwork(file);
 const [x,y,w,h]=rect,c=document.createElement('canvas');c.className=cls;c.width=w;c.height=h+(leg?leg[2]:0);
 function draw(){
  const g=c.getContext('2d');
  if(clip){g.beginPath();clip.forEach(([a,b])=>g.lineTo(a-x,b-y));g.closePath();g.clip()}
  if(leg){
    // 坐姿图里各人膝下留白和小腿长度不同，保留上半身、鞋底和原来的臀部接触点。
    const [knee,ankle,extra]=leg;
    g.drawImage(im,x,y,w,knee,0,0,w,knee);
    g.drawImage(im,x,y+knee,w,ankle-knee,0,knee,w,ankle-knee+extra);
    g.drawImage(im,x,y+ankle,w,h-ankle,0,ankle+extra,w,h-ankle);
  }else g.drawImage(im,x,y,w,h,0,0,w,h)
 }
 if(im.complete&&im.naturalWidth)draw();else im.addEventListener('load',draw,{once:true});
 return c;
}
const foods=[[23,43,368,343],[418,43,401,351],[838,177,410,92],[6,446,389,324],[404,466,415,277],[844,444,393,328],[2,800,410,437],[414,805,411,423],[826,797,427,445]];
const food=(i,cls)=>sprite('水晶点心',foods[i],cls);
function head(p,full=false){
 if(p===8)return sprite('一家大头',[0,full?627:0,1254,627],'face family');
 const row=Math.floor((p%4)/2)+(full?2:0),col=p%2;
 const cuts=p<4?[0,442,879,1320,1774]:[0,442,889,1326,1774],t=cuts[row],b=cuts[row+1];
 const split=p>=4?[[450,t],[450,t+175],[472,t+335],[487,t+390],[450,b]]:[[444,t],[455,t+175],[439,t+300],[444,b]];
 const edge=col?887:0;
 return sprite(p<4?'街坊大头':'新客大头',[col?431:0,t,col?456:489,b-t],'face',[[edge,t],...split,[edge,b]]);
}
// 茶楼 1536×1024。侧座以坐垫的受力点定位，正座以桌子后方客人双脚的落点定位。
// 站立转坐姿时保留步行原画的脚底，不能用同一个画布下沿去对齐所有人。
const chairs=[
 [[263,588],[406,583],[545,588]],
 [[801,588],[902,583],[1075,588]],
 [[145,472],null,[274,472]],
 [[598,472],null,[744,472]]
];
const asStage=(x,y)=>[100*x/1536,100*y/1024];
const spots=chairs.map((row,i)=>row.map((xy,pos)=>xy&&asStage(xy[0],xy[1]+(pos===1?0:i<2?77:46))));
// 步姿图最后一排，各自的臀部着力点、鞋底高度和鞋中心。左座翻转时连同锚点一起翻转。
const poses=[
 [192,324,386,118],[187,325,386,114],[184,323,387,102],[170,318,387,102],
 [184,296,386,123],[175,295,387,102],[160,297,387,95],[164,295,386,83],
 [210,365,463,116],[181,366,463,112],[181,365,462,92]
];
// 每把椅子仅取临近镜头的一侧藤条。遮挡沿着原画描摹，靠背、远侧藤条、椅座留在身后。
// 路径在放大两倍、左上角 (78,260) 的座椅检查画面上标定，随游戏画布一起缩放。
const rails=[
 [
  [214,459,225,245,'M229 475 Q233 494 264 524 Q308 568 346 570 C392 573 417 591 427 618 C438 654 415 693 378 693 Q365 694 366 680 L380 677 C419 671 420 626 400 606 Q387 590 343 585 C306 580 260 551 234 508Z'],
  [870,454,219,247,'M1080 468 C1082 497 1049 528 1010 553 Q982 569 951 571 C909 576 882 596 878 624 C872 662 897 693 928 692 Q938 690 939 678 L922 675 C888 671 887 625 904 609 Q918 589 958 585 C1017 578 1058 544 1072 512Z']
 ],
 [
  [1300,455,222,251,'M1312 465 C1317 499 1358 539 1394 558 Q1411 569 1439 571 C1477 574 1509 591 1513 627 C1518 659 1493 695 1461 695 Q1448 694 1449 680 L1463 677 C1494 671 1506 632 1481 605 Q1467 590 1435 585 Q1357 576 1322 510Z'],
  [1938,449,191,254,'M2120 459 Q2114 504 2064 540 Q2034 565 2000 570 C1968 575 1946 599 1944 631 C1943 667 1961 689 1988 693 Q2001 694 2001 679 L1987 676 C1943 664 1955 598 2000 588 Q2084 571 2113 488Z']
 ],
 [
  [80,326,79,127,'M84 332 Q85 356 133 388 C147 398 153 399 151 437 L145 442 L141 436 C143 417 146 405 128 396 Q88 369 84 350Z'],
  [365,325,92,127,'M451 330 C453 351 424 378 389 395 Q372 404 379 438 L373 442 L369 436 C366 404 372 398 386 389 Q443 356 451 330Z']
 ],
 [
  [980,324,85,128,'M986 333 C988 355 1008 376 1037 390 Q1059 401 1056 438 L1048 440 C1049 412 1047 403 1031 396 C999 375 987 357 986 345Z'],
  [1310,322,87,126,'M1391 329 C1388 353 1364 376 1334 390 Q1315 399 1317 438 L1325 442 C1324 411 1326 404 1340 396 C1372 378 1390 359 1391 340Z']
 ]
];
const railImage=new Image();railImage.src='12星海小灶/茶楼.webp';
function foreground([x,y,w,h,path]){
 const c=document.createElement('canvas');
 c.width=w;c.height=h;c.className='nearRail';
 const render=()=>{
  const g=c.getContext('2d');g.translate(-x,-y);g.clip(new Path2D(path));
  g.drawImage(railImage,-156,-520,3072,2048);
 };
 if(railImage.complete&&railImage.naturalWidth)render();
 else railImage.addEventListener('load',render,{once:true});
 c.style.height=h/20.48+'%';
 return place(c,...asStage(78+x/2,260+y/2),w/30.72);
}
function positions(i,p,leaving=false){
 const visits=X.read().visits[i]-(leaving?1:0);
 const where=(p+visits+i*2)%3;
 return p===8?[0,1,2]:[i<2?where:(i===2?0:where===2?0:2)]
}
function actor(p,pos,frame,leg){
 if(frame===2&&pos===1){
  const col=p%3,row=Math.floor(p/3),cx=[242,625,1012][col],y=[0,421,838,1254];
  return sprite('圆桌正座',[cx-165,y[row],330,y[row+1]-y[row]],'person');
 }
 const ys=p===8?[0,483,970,1448]:[0,421,852,1254],w=p===8?362:313;
 const c=sprite(['街坊步姿','新客步姿','一家步姿'][Math.floor(p/4)],[(p===8?pos:p%4)*w,ys[frame],w,ys[frame+1]-ys[frame]],'person',null,leg);
 if(frame===2&&pos===0)c.style.scale='-1 1';
 return c
}
const cuffs=[[324,354,36],[325,352,35],[322,347,32],[321,357,29],[300,346,10],[299,345,10],[299,346,10],[299,348,10],[366,418,24],null,[365,426,24]];
function seat(i,p,full=false){
 const root=document.createElement('div');root.className='party';root.dataset.at=i;
 for(const pos of positions(i,p,full)){
  const [x,y]=chairs[i][pos],center=pos===1,rear=i>1;
  const kind=p===8?p+pos:p,leg=center?null:cuffs[kind];
  const holder=document.createElement('div'),el=actor(p,pos,2,leg);
  holder.dataset.side=pos;holder.className='seatLayer';
  holder.style.zIndex=center?2:rear?1:5;
  let h=center?p===8?214:230:rear?173:267;
  let cx=x,base=y;
  if(!center){
    const [hip,contact,sole,shoe]=poses[kind],dir=pos===0?1:-1;
    const k=h/(el.height-leg[2]);h=k*el.height;
    cx+=(hip-el.width/2)*k*dir;
    base+=(el.height-contact)*k;
    const footX=x+(hip-shoe)*dir*k,footY=y+(sole+leg[2]-contact)*k;
    const pad=place(document.createElement('span'),...asStage(x+dir*(rear?2:6),y),rear?3.6:6);
    pad.className='cushionShadow';
    const foot=place(document.createElement('span'),...asStage(footX,footY+1.8),rear?3.2:5);
    foot.className='soleShadow';
    el.style.transformOrigin='50% '+(100*contact/el.height)+'%';
    holder.append(pad,foot);
  }else el.style.transformOrigin='50% 69%';
  place(el,...asStage(cx,base));el.classList.add('sitter');
  el.style.height=h/10.24+'%';
  if(full)el.classList.add('pleased');
  el.style.animationDelay=full?'0s':-.6*i+'s';holder.append(el);
  if(window.DinerMood)holder.append(DinerMood.seated(portraits(p),kind,full,pos,i,cx,base,h,el.height));
  if(!center)holder.append(foreground(rails[i][pos===0?0:1]));
  root.append(holder)
 }
 return root
}
// 在 3:2 画幅上按通道实际长度分配时间。前排的人物更大，步幅略长。
function walkRoute(i,pos){
 const [x,y]=spots[i][pos],rear=i>1||pos===1;
 const speed=rear?16.2:18.4; // 每秒走过的画幅宽度百分比
 const stops=rear?
  [[96,47,.87],[92,48.5,.96],[80,49,1],[x+5,49.5,1],[x,y,1]]:
  [[96,47,.69],[92,49,.75],[81,64,.97],[77,66.5,1],[x+4,67,1],[x,y,1]];
 let ms=0;
 const frames=stops.map(([left,top,scale],k)=>{
  if(k){
   const [px,py]=stops[k-1];
   const distance=Math.hypot(left-px,(top-py)*2/3);
   ms+=distance*1000/speed;
  }
  return {left:left+'%',top:top+'%',transform:'scale('+scale+')',opacity:k?1:0,offset:ms};
 });
 const last=frames.at(-1);
 // 到椅子边先收步，侧身落座。反向离桌时同样自然起步。
 frames[0].easing='cubic-bezier(.32,.13,.66,.66)';
 frames.at(-2).easing='cubic-bezier(.29,.3,.68,1)';
 frames.push({...last,opacity:0,offset:ms+125});
 for(const frame of frames)frame.offset/=ms+125;
 return {frames,duration:Math.round(ms+125)}
}
function walk(i,p,leave=false){
 return positions(i,p,leave).map(pos=>{
  const rear=i>1||pos===1,child=p===8&&pos===1;
  const el=place(document.createElement('div'),94,47);
  const percent=rear?child?23:21:28;
  el.className='walker';el.style.height=percent+'%';el.style.zIndex=rear?1:7;
  el.style.scale=leave?'-1 1':'1 1';
  const step=child?405:480;
  el.style.setProperty('--step',step+'ms');
  el.append(actor(p,pos,0),actor(p,pos,1));
  if(window.DinerMood)el.append(DinerMood.walking(portraits(p),p===8?p+pos:p,leave,rear,percent));
  room.append(el);
  const {frames,duration}=walkRoute(i,pos);
  const delay=p===8?(leave?2-pos:pos)*470:0;
  const a=el.animate(frames,{duration,delay,direction:leave?'reverse':'normal',fill:'both'});
  a.onfinish=()=>el.remove();
  setTimeout(()=>el.remove(),duration+delay+55);
  return {pos,end:duration+delay}
 })
}
function fillRoom(d){room.replaceChildren();d.seats.forEach((p,i)=>{if(p!==null)room.append(seat(i,p))})}
function chef(el,n=5){el.width=el.height=390;window.chefPortrait(el,window.chefID,n)}
window.ShopUI={$,X,stage,room,place,point,head,food,seat,walk,spark,fx,chef,toast,reduce,fillRoom};
})();
