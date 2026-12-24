// 同一份上碟米皮，不切换订单。壶的落点和盘子共用世界坐标。
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const {abs,sin,cos,PI,min,max}=Math;
const clamp=(v,lo=0,hi=1)=>max(lo,min(v,hi));
const ease=v=>(v=clamp(v),v*v*(3-2*v));
const now=()=>performance.now()*.001;
const txt=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v};
const sound=cue=>window.zaoSound(cue);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const digits=['一','二','三'];
const N=52;
const bowl=[272,625];
const ready=d=>d.amount>=.73&&d.amount<=1.43&&d.cover>=.69;
const fresh=()=>({amount:0,cover:0,depth:new Float32Array(N),offset:new Float32Array(N)});
// 壶嘴是整只壶的转轴。衣料在进场时一次绘好，向画面上沿弯回，长度与屏幕宽度无关。
const textileScale=.72, textileTop=720;
function ewerSprite(){
  const img=$('ewer'),red=window.chefID==='ni';
  const layer=document.createElement('canvas');layer.width=Math.ceil(3520*textileScale);layer.height=Math.ceil(1650*textileScale);
  const c=layer.getContext('2d');c.scale(textileScale,textileScale);c.translate(0,textileTop);
  c.save();
  c.beginPath();
  c.moveTo(1350,406);
  c.bezierCurveTo(1452,371,1490,379,1568,362);
  c.bezierCurveTo(2068,315,2760,-4,3060,-706);
  c.lineTo(3500,-354);
  c.bezierCurveTo(3073,442,2290,817,1750,856);
  c.bezierCurveTo(1674,865,1610,878,1516,844);
  c.lineTo(1382,739);c.closePath();c.clip();
  const shade=c.createLinearGradient(1850,289,2080,840);
  ['#174c45','#418679','#337569','#20574f','#123a34'].forEach((s,i)=>shade.addColorStop(i*.25,s));
  c.fillStyle=shade;c.fillRect(1310,-720,2210,1640);
  // 取原画的绣花织纹，藏在袖口后的几道褶里。
  for(const [x,y,r,w,h] of [[3118,-285,-.974,1391,863],[2839,91,-.759,598,773],[2541,312,-.543,561,724],[2241,461,-.39,424,679],[1932,548,-.208,437,604],[1619,611,-.06,324,539]]){
    c.save();c.translate(x,y);c.rotate(r);
    c.beginPath();c.moveTo(-w*.48,-h*.5);c.lineTo(w*.26,-h*.5);
    c.bezierCurveTo(w*.7,-h*.17,w*.36,h*.28,w*.48,h*.5);
    c.lineTo(-w*.5,h*.5);c.closePath();c.clip();
    c.drawImage(img,1348,370,184,393,-w*.5,-h*.5,w,h);
    const g=c.createLinearGradient(-w*.5,0,w*.5,0);
    g.addColorStop(0,'#071a16a3');g.addColorStop(.45,'#fffac200');g.addColorStop(.7,'#fbed9952');g.addColorStop(.95,'#12322692');
    c.fillStyle=g;c.fillRect(-w*.5,-h*.5,w,h);c.restore();
  }
  c.restore();
  c.save();c.beginPath();c.moveTo(0,0);c.lineTo(1536,0);c.lineTo(1536,841);
  c.lineTo(1486,825);c.lineTo(0,925);c.closePath();c.clip();
  c.drawImage(img,0,0);c.restore();
  if(!red)return layer;
  // 用绣面本身的明暗给小昵的橘红绸上色。文件模式也不需要读取像素。
  const tint=document.createElement('canvas');
  tint.width=layer.width;tint.height=layer.height;
  const k=tint.getContext('2d');k.drawImage(layer,0,0);
  k.save();k.scale(textileScale,textileScale);k.translate(0,textileTop);k.beginPath();
  k.moveTo(1331,324);k.bezierCurveTo(1208,446,1269,675,1393,794);
  k.lineTo(1540,902);k.lineTo(3520,902);k.lineTo(3520,-720);k.lineTo(1331,-720);k.closePath();
  k.fillStyle='#e6571d';k.globalCompositeOperation='color';k.fill();k.restore();
  k.globalCompositeOperation='destination-in';k.drawImage(layer,0,0);
  return tint;
}
function ewer(c,img,x,y,angle){
  c.save();
  // 步骤牌和音量键在厨娘手臂前方。
  c.beginPath();c.rect(0,0,c.canvas.width,c.canvas.height);c.moveTo(316,40);c.quadraticCurveTo(315,19,341,18);c.lineTo(1200,18);c.quadraticCurveTo(1222,19,1225,40);
  c.bezierCurveTo(1273,50,1274,133,1226,142);
  c.quadraticCurveTo(1221,162,1202,164);c.lineTo(332,164);
  c.quadraticCurveTo(314,163,308,142);
  c.bezierCurveTo(259,121,267,57,316,40);c.closePath();
  c.moveTo(915,18);c.lineTo(935,11);c.lineTo(948,11);c.lineTo(958,18);c.closePath();
  c.moveTo(744,18);c.quadraticCurveTo(766,6,781,18);c.closePath();
  c.moveTo(1116,18);c.lineTo(1124,9);c.lineTo(1142,9);c.lineTo(1147,18);c.closePath();
  if(!document.documentElement.dataset.phone){c.moveTo(1510,70);c.arc(1467,70,43,0,2*PI);}
  c.clip('evenodd');
  c.translate(x,y);c.rotate(-angle);c.scale(.366/textileScale,.366/textileScale);
  c.drawImage(img,-62*textileScale,-(430+textileTop)*textileScale);c.restore();
}
function syrup(c,x,y,r,h,t){
  if(r<1)return;
  c.save();c.translate(x,y);c.scale(r,h);
  const g=c.createRadialGradient(.06,0,.28,0,0,1);
  g.addColorStop(0,'#441409');g.addColorStop(.69,'#752108');g.addColorStop(.92,'#b8490b');g.addColorStop(1,'#d66f1d');
  c.fillStyle=g;c.beginPath();c.ellipse(0,0,1,1,0,0,2*PI);c.fill();
  c.lineCap='round';c.strokeStyle='#ffca77';c.lineWidth=.034;
  c.beginPath();c.ellipse(0,0,.946,.9,0,3.58,4.49);c.stroke();
  c.lineWidth=.023;c.strokeStyle='#ffd597b9';c.beginPath();c.ellipse(0,0,.79,.68,0,.52+.08*sin(t),1.07);c.stroke();c.restore();
}
// The sauce that runs off the folds collects along the bottom of the plate.
// Connect neighbouring wet sections; untouched portions stay pale.
function puddle(c,rows,portion){
  c.save();
  c.beginPath();c.ellipse(0,2,427,204,0,0,2*PI);c.clip();
  const w=rows.map(d=>clamp(d.amount*portion/1.25)*d.cover);
  const overall=w.reduce((v,k)=>v+k,0)/3;
  const spread=ease((overall-.24)/.39)*ease(min(...w)/.33);
  if(spread>0){
    c.save();c.globalAlpha=spread*.92;
    c.scale(.809+.16*overall,.9+.13*overall);
    c.beginPath();c.moveTo(-243,-78);
    c.bezierCurveTo(-256,-96,-104,-138,28,-125);
    c.bezierCurveTo(159,-113,278,-116,291,-40);
    c.bezierCurveTo(369,-4,228,114,196,123);
    c.bezierCurveTo(140,155,36,174,-122,158);
    c.bezierCurveTo(-250,167,-351,64,-297,13);
    c.bezierCurveTo(-343,-14,-273,-63,-243,-78);c.closePath();
    const g=c.createRadialGradient(28,4,126,6,0,322);
    g.addColorStop(0,'#62210a');g.addColorStop(.61,'#863007');g.addColorStop(.88,'#ad4810');g.addColorStop(1,'#ec8729');
    c.fillStyle=g;c.fill();c.lineWidth=2;c.strokeStyle='#df852ec0';c.stroke();
    c.clip();
    c.lineCap='round';
    for(const [x,y,r] of [[-261,-28,8],[274,7,8],[271,4,4],[-272,42,12],[248,-78,10],[234,-82,3],[-259,49,6],[-201,114,9],[133,142,14],[-93,155,12]]){
      c.beginPath();c.moveTo(x-r,y+1);c.quadraticCurveTo(x,y-2,x+r,y);
      c.lineWidth=2.4;c.strokeStyle='#ffdc8b';c.stroke();
      c.fillStyle='#fff6d98a';c.beginPath();c.ellipse(x+r*1.65,y-2,3,1.6,0,0,2*PI);c.fill();
    }
    c.restore();
  }
  c.globalAlpha=1-spread;
  for(let i=0;i<rows.length;i++){
    const d=rows[i];
    if(!d.cover||spread>=1)continue;
    const k=w[i];
    let start=0;
    while(start<N){
      if(d.depth[start]<.02){start++;continue}
      let end=start+1;
      while(end<N&&d.depth[end]>.02)end++;
      const x=[-22,11,-14][i]+((start+end)/N-1)*220;
      const y=[-72,16,121][i],r=23+(end-start)*4.15+k*[31,59,24][i];
      const h=16+k*[26,42,31][i];
      c.save();c.translate(x,y);c.scale(r,h);
      c.beginPath();c.moveTo(-.97,-.1);
      for(let n=0;n<=80;n++){
        const a=n*PI/40-PI,shape=1+sin(5*a+3*i)*.044+cos(9*a+2*i)*.029;
        c.lineTo(shape*cos(a),shape*sin(a));
      }
      c.closePath();
      const g=c.createRadialGradient(0,0,.42,0,0,1.05);
      g.addColorStop(0,'#6d2008cf');g.addColorStop(.68,'#94320bf0');g.addColorStop(1,'#d66717bd');
      c.fillStyle=g;c.fill();c.restore();
      if(k>.25){
        c.save();c.strokeStyle='#ffc267c4';c.lineWidth=2;c.lineCap='round';
        c.beginPath();c.ellipse(x,y,r*.95,h*.84,0,.18+i*.12,.35+i*.12);c.stroke();
        c.fillStyle='#fff2bba8';
        for(let j=0;j<4;j++){
          const a=3.4+j*1.029+i*.64;
          c.beginPath();c.ellipse(x+cos(a)*r*.94,y+sin(a)*h*.82,2+j*.44,1.4,.13,0,PI*2);c.fill();
        }
        c.restore();
      }
      start=end;
    }
  }
  c.restore();
}
// 汁色只贴在本条米皮上。用落点附近的液量决定薄层的宽度、颜色与散开时间，
// 起伏取自三张米皮各自的折口。保留原来的计量、覆盖、选条和判星。
const films=new WeakMap();
const troughs=[
  [.092,.215,.34,.55,.658,.818,.944],
  [.064,.264,.392,.51,.685,.78,.917],
  [.078,.188,.31,.448,.589,.737,.895]
];
function newFilm(i){
  const w=320,h=80,canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(w,h);
  const flow=new Float32Array(w*h),slope=new Float32Array(w*h);
  // The high points take only a sheen. Recesses hold a little more sauce.
  for(let x=0;x<w;x++)for(let y=0;y<h;y++){
    const u=x/w,v=y/h-.5,p=y*w+x;
    const a=u*29+i*7.1,b=u*53-i*2.4;
    const along=u+v*(.047+.058*sin(a*.58))+.004*sin(b+v*8);
    let depth=0;
    for(const t of troughs[i]){
      const q=(along-t)*51;
      depth+=1/(1+q*q);
    }
    flow[p]=clamp(.27+.59*depth+.13*sin(a+v*7)+.08*cos(b-v*12)+.05*sin(117*u+v*7),0,1);
    slope[p]=.047*sin(a+v*4)+.038*cos(.58*b+v*7)+.019*cos(u*89+v*9);
  }
  return {canvas,ctx,pixels,flow,slope,depth:new Float32Array(N),touch:new Float64Array(N),until:-1};
}
function glaze(c,d,i,width,skin,time,still){
  if(!d.amount)return;
  let film=films.get(d);
  if(!film){film=newFilm(i);films.set(d,film)}
  const {canvas,ctx,pixels,flow,slope,depth,touch}=film,{width:w,height:h}=canvas;
  let changed=false;
  for(let n=0;n<N;n++){
    if(d.depth[n]===depth[n])continue;
    depth[n]=d.depth[n];touch[n]=time;changed=true;
  }
  if(changed)film.until=time+.48;
  if(changed||film.until>=0||film.still!==still){
    film.still=still;
    const rgba=pixels.data;
    for(let x=0;x<w;x++){
      const j=((x+.5)/w-.045)*(N-1)/.91;
      let volume=0,moment=0,age=0,weight=0;
      for(let n=max(0,Math.floor(j)-3);n<=min(N-1,Math.ceil(j)+3);n++){
        const delta=(j-n)/3.5;
        const k=clamp(1-delta*delta)**2;
        const m=k*depth[n];
        volume+=m;weight+=k;moment+=d.offset[n]*m;
        age+=m*ease((time-touch[n])/.48);
      }
      if(volume<.00001)continue;
      const settle=still?1:age/volume;
      const centre=moment/volume*.47/(width*.247)+.055*settle;
      const dose=1-Math.exp(-1.21*volume/weight);
      const spread=.128+.128*settle+.072*dose;
      for(let y=0;y<h;y++){
        const p=y*w+x,k=p*4;
        const fold=flow[p],offset=(y+.5)/h-centre-.5+slope[p];
        const r=offset/(spread*(.82+.39*fold+(offset>0?.17:0)));
        const wash=clamp(1-r*r*.49);
        const amount=dose*wash*wash*(.55+.62*fold)*(1-.24*settle);
        rgba[k]=244-56*fold;rgba[k+1]=135-52*fold;rgba[k+2]=48-26*fold;
        rgba[k+3]=Math.round(255*amount*.71);
      }
    }
    ctx.putImageData(pixels,0,0);
    ctx.save();ctx.globalCompositeOperation='destination-in';ctx.drawImage(skin,0,0,w,h);ctx.restore();
    if(still||time>=film.until)film.until=-1;
  }
  c.save();
  // Warm translucent wash over the existing hand-painted folds and fillings.
  c.globalCompositeOperation='multiply';
  c.drawImage(canvas,-width/2,-width*.1235,width,width*.247);
  c.restore();
}
// Show the order's scallions on the finishing folds, including the no-onion option.
function springOnion(c,i,fraction){
  const amount=[11,5,19,0][window.rollMenu.initial.onion];
  if(!amount||fraction<=0)return;
  const sprites=[[1232,569,220,141],[129,842,133,116],[492,830,171,140],[841,847,217,123]];
  for(let j=0;j<amount;j++){
    const a=i*17+j*5.31,b=cos(a*2.19),t=12+3*cos(a);
    const x=sin(a)*52+sin(a*1.72)*(j%5===0?86:23)+[14,-43,27][i];
    const y=b*18-6;
    c.save();c.globalAlpha=fraction;
    c.translate(x,y-(1-fraction)*19);c.rotate(sin(a)*.61);c.shadowColor='#6d420783';c.shadowBlur=3;c.shadowOffsetY=2;
    const [l,u,w,h]=sprites[(j*3+i)%4];c.drawImage($('herbs'),l,u,w,h,-t*.65,-t*.46,t*1.34,t*.97);c.restore();
  }
}
function stream(c,x,y,sx,sy,t,flow){
  const bend=10*sin(11*t);
  c.save();c.globalAlpha=flow;c.lineCap='round';
  for(const [w,off,color] of [[12,0,'#bf651e'],[9,0,'#702304'],[5,1,'#4e1906'],[2,-3,'#ffe496']]){
    c.lineWidth=w;c.strokeStyle=color;
    c.beginPath();c.moveTo(sx+off,sy);
    c.bezierCurveTo(sx-34+off,sy+27,x+bend+off,y-93,x+off,y);c.stroke();
  }
  for(let i=0;i<4;i++){
    const a=i*1.57+t,p=(t*3+.27*i)%1;
    c.fillStyle='#a44710';c.beginPath();c.ellipse(x+cos(a)*31*p,y+sin(a)*14*p-17*sin(p*PI),3.4,4,0,0,PI*2);c.fill();
  }
  c.restore();
}
window.startSoy=({zone,point,render,schedule,direct})=>{
  const {soy}=window.rollMenu.initial;
  const side=soy===3,dry=soy===4;
  const recipe=window.fillingOrder,quantity=[1,.77,1.34,1,0][soy];
  const name=recipe.customer+' · '+recipe.soy;
  const sprite=dry?null:ewerSprite();
  const aim=$('sauceScale'),hud=$('sauceHud');
  let rows=[],grip=null,entered=now(),served=0,last=-1,lastAward=-1,face=-1,report='',until=-1;
  let cursor=0,artRows=[],target=[940,495],heldAt=0,soundAt=0;
  const count=()=>dry?(served?3:0):side?(ready(rows[0])?3:0):rows.filter(ready).length;
  const choose=()=>{const i=rows.findIndex(d=>!ready(d));return i<0?0:i};
  const amount=()=>rows[cursor].amount;
  const complete=()=>dry||rows.every(d=>d.cover>=.5&&d.amount>.32);
  const idle=()=>!grip&&!served;
  const refresh=()=>{render();schedule()};
  function info(s){report=s;until=now()+1.1}
  function stop(cancelled=false){
    if(!grip)return;
    const take=grip.id;grip=null;zone.classList.remove('dragging');
    if(take!=null&&zone.hasPointerCapture(take))zone.releasePointerCapture(take);
    sound('-soy');last=now();
    if(!cancelled&&ready(rows[cursor])){lastAward=last;sound('reward')}
    refresh();
  }
  // 前厅和灶台共用这一份成品。落汁、馅料和葱量都取自本局，另上的豉油单独装碟。
  let pending=false;
  function paintRoll(c,i,w,cache,shadow,time,still,show){
      shadow(c,0,w*.086,w*.575,w*.069,.38);
      c.save();c.shadowBlur=7;c.shadowColor='#75360c57';c.shadowOffsetX=-2;c.shadowOffsetY=4;
      const skin=cache[i].gather(1);
      c.drawImage(skin,-w/2,-w*.1235,w,w*.247);c.restore();
      if(!dry&&!side)glaze(c,rows[i],i,w,skin,time,still);
      springOnion(c,i,show);
  }
  function present(cache,platePos,shadow,heat,scraped,time){
    function layer(w,h){
      const el=document.createElement('canvas');el.width=w;el.height=h;
      const c=el.getContext('2d');c.translate(w/2,h/2);return c;
    }
    const food=layer(896,448);
    if(!side&&!dry)puddle(food,rows,quantity);
    platePos.forEach(([x,y,w],i)=>{
      food.save();food.translate(x-768,y-639);food.rotate(i===1?.017:-.017);
      paintRoll(food,i,w,cache,shadow,time,true,1);food.restore();
    });
    let dip=null;
    if(side){
      dip=layer(268,172);
      const k=Math.sqrt(clamp(amount()*.78));syrup(dip,0,0,111*k,65*k,0);
    }
    const detail={chef:window.chefID,food:food.canvas,sideSauce:dip?.canvas||null,soy,
      onion:window.rollMenu.initial.onion,customer:recipe.customer,stars:count(),heat,scraped,
      portions:rows.map(d=>({amount:d.amount,cover:d.cover}))};
    window.dispatchEvent(new CustomEvent('zao:served-food',{detail}));
  }
  function retry(){
    pending=false;window.teaTable?.close();
    stop();rows=Array.from({length:side?1:3},fresh);cursor=0;
    entered=direct?-2:now();served=0;last=lastAward=until=-10;face=-1;
    target=side?[bowl[0]+34,bowl[1]]:[936,495];
    zone.focus({preventScroll:true});refresh();
  }
  function submit(){
    if(served){if(!window.teaTable?.active)location.href=window.fillingOrder.homeURL;return}
    if(!complete()||grip)return;
    served=now();pending=true;sound(count()===3?'finish':'order');
    zone.focus({preventScroll:true});refresh();
  }
  function add(i,u,y,seconds){
    const d=rows[i];
    if(side){d.amount=min(2,d.amount+seconds/.99);d.cover=clamp(d.amount*1.25);return}
    const distance=abs(u-grip.u);
    const pour=(seconds*.52+distance*.73)/quantity;
    d.amount=min(2,d.amount+pour);
    // Integrate the segment even if a fast swipe produces only one move event.
    const samples=max(1,Math.ceil(distance*N*1.5));
    for(let k=1;k<=samples;k++){
      const x=(grip.u+(u-grip.u)*k/samples)*(N-1);
      for(let n=max(0,Math.floor(x)-3);n<min(N,Math.floor(x)+4);n++){
        const weight=clamp(1-abs(x-n)/3.2);
        const add=weight*pour*N*quantity/(samples*3.2);
        if(!add)continue;
        d.offset[n]=(d.offset[n]*d.depth[n]+y*add)/(d.depth[n]+add);
        d.depth[n]=min(5,d.depth[n]+add);
      }
    }
    d.cover=d.depth.filter(v=>v>.07).length/N;
    grip.u=u;
  }
  function flow(t,x=target[0],y=target[1]){
    if(!grip)return;
    const elapsed=clamp(t-grip.t,0,4);grip.t=t;
    if(side){
      const inside=((x-bowl[0])/167)**2+((y-bowl[1])/112)**2<=1;
      if(!inside){stop();return}
      target=[clamp(x,bowl[0]-60,bowl[0]+60),clamp(y,bowl[1]-24,bowl[1]+24)];
      add(0,0,0,elapsed);
    }else{
      const [cx,cy,w]=artRows[cursor];
      const offset=clamp(y-cy,-33,33),u=clamp((x-cx)/(w*.91)+.5);
      add(cursor,u,offset,elapsed);target=[cx+(u-.5)*w*.91,cy+offset*.47];
      grip.y=y;
    }
  }
  function begin(id,x,y){
    if(!idle()||dry||!$('curtain').hidden)return;
    if(side){
      if(((x-bowl[0])/167)**2+((y-bowl[1])/112)**2>1){info('另上，倒进左边的小碟');refresh();return}
    }else{
      const i=artRows.reduce((best,r,i)=>abs(r[1]-y)<abs(artRows[best][1]-y)?i:best,0);
      const [cx,cy,w]=artRows[i];
      if(abs(x-cx)>w*.5+67||abs(y-cy)>94){info('按住粉皮，沿长边拖动');refresh();return}
      cursor=i;
    }
    const [cx,cy,w]=artRows[cursor];
    heldAt=soundAt=now();until=0;
    grip={id,t:heldAt-.045,u:clamp(.5+(x-cx)/(w*.91)),y};
    zone.focus({preventScroll:true});zone.classList.add('dragging');
    flow(heldAt,x,y);sound('soy');refresh();
  }
  function down(e){
    if(e.button||grip)return;
    e.preventDefault();begin(e.pointerId,...point(e));
    if(grip&&e.isTrusted)zone.setPointerCapture(e.pointerId);
  }
  function move(e){
    if(!grip||grip.id!==e.pointerId)return;
    const [,y]=point(e);
    if(!side&&abs(y-artRows[cursor][1])>116){stop(true);info('移开时收壶，按住继续');refresh();return}
    flow(now(),...point(e));if(reduce.matches)refresh();
  }
  function up(e){if(grip&&grip.id===e.pointerId){move(e);stop()}}
  function key(e){
    if(e.target.closest?.('button,a')&&(e.key===' '||e.key==='Enter'))return;
    if(e.key==='Enter'){e.preventDefault();submit();return}
    if(e.key.toLowerCase()==='r'){retry();return}
    if(!idle()||dry)return;
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))return;
    e.preventDefault();
    if(side){
      begin(null,...bowl);add(0,0,0,.19);stop();return;
    }
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){cursor=(cursor+(e.key==='ArrowDown'?1:2))%3;refresh();return}
    const [cx,cy,w]=artRows[cursor],dir=e.key==='ArrowLeft'?-1:1;
    const d=rows[cursor];
    let i=dir>0?d.depth.findIndex(x=>x<.08):Array.from(d.depth).reverse().findIndex(x=>x<.08);
    if(i<0)i=12;
    const u=i/N;
    begin(null,cx+(u-.5)*w*.91*dir,cy);
    add(cursor,clamp(.5+(u+.19-.5)*dir),0,.12);stop();
    if(ready(d)&&count()<3)cursor=choose();refresh();
  }
  function ui(){
    const t=now(),done=!!served,n=count(),d=rows[cursor],ok=ready(d),over=d.amount>1.43;
    const level=over?'太多啦':ok?'正好':d.cover<.68?'淋匀些':'再添点';
    const row='第'+digits[cursor]+'条';
    const retryHint=grip?'淋多了，先松手收壶':'点「重新淋」可整碟重来';
    const tip=done?(n===3?(dry?'留住米香，谢谢！':side?'豉油另上，正好！':'豉油刚刚好，开动吧！'):'淋汁得了'+(digits[n-1]||'零')+'星'):
      recipe.lesson&&over?retryHint:t<until?report:dry?'走豉油，原味上桌':over?'豉油多了，可以再淋':n===3?'刚刚好，趁热上桌！':
      grip?(ok?'正好了，松手收壶':side?'到绿区松手':d.cover<.69?'沿粉皮横拖，淋匀一点':'再淋一点就好'):
      recipe.lesson&&ok&&rows[choose()].amount>1.43?'有一条淋多了，可点「重新淋」':
      recipe.lesson&&!ok&&d.amount>=.73?'沿着粉皮横拖，补匀再松手':
      side?'长按左边小碟，绿区松手':ok?'接着淋第'+digits[choose()]+'条':d.amount>0?'再淋一点，绿区收壶':'按住肠粉横拖，淋匀豉油';
    txt('scrapeHint',done&&n===0?'豉油分量没把握好':tip);
    txt('scrapeNext',done?window.fillingOrder.homeText:'上桌 〉');txt('scrapeRetry','重新淋');
    $('scrapeNext').hidden=false;$('scrapeNext').disabled=!complete()||!!grip;
    $('scrapeRetry').hidden=dry;
    zone.classList.toggle('finished',done||dry);
    txt('sauceOrder',name);
    aim.hidden=dry||done;
    txt('sauceLevel',done?'淋汁 '+n+' / 3 星':dry?'不加汁':(side?'小碟':row)+' · '+(d.amount?level:'待淋'));
    aim.lastElementChild.style.left=(clamp(d.amount*.5)*97)+'%';
    const f=done?(n===3?7:2):over?2:t-lastAward<.8?8:grip?4:!reduce.matches&&t%4.2<.13?1:5;
    if(f!==face){face=f;window.chefPortrait($('face'),window.chefID,f)}
    $('avatar').style.transform=reduce.matches?'none':'translateY('+ (3*sin(2.7*t)-10*sin(PI*clamp((t-lastAward)/.48))) +'px)';
  }
  function draw(c,{cache,platePos,star,sparkle,shadow,mist,steamStars,stars,still,right}){
    const time=now(),t=still?0:time;
    const u=still?1:ease((time-entered)/.46);
    const show=served?(still?1:ease((time-served)/.45)):0;
    const z=1+(side?-.062:.146)*u;
    const px=768+(side?143:0)*u,py=639-28*u;
    artRows=platePos.map(([x,y,w])=>[px+(x-768)*z,py+(y-639)*z,w*z]);
    if(grip){
      flow(time,target[0],grip.y);
      if(grip&&time-soundAt>2.12&&amount()<1.95){sound('soy');soundAt=time}
      if(amount()>=1.95&&grip){
        // Clamp only the amount, never award a star for holding indefinitely.
        const id=grip.id;grip=null;last=time;sound('-soy');zone.classList.remove('dragging');
        if(id!=null&&zone.hasPointerCapture(id))zone.releasePointerCapture(id);
      }
    }
    // Restore the unselected scraper label and light the porcelain ewer on the same paper strip.
    const stove=$('stove');
    c.drawImage(stove,869*stove.naturalWidth/1536,82*stove.naturalHeight/1024,
        173*stove.naturalWidth/1536,47*stove.naturalHeight/1024,869,82,173,47);
    c.save();c.translate(1134,104);
    c.beginPath();c.roundRect(-76,-23,152,46,24);
    let g=c.createLinearGradient(0,-23,0,23);g.addColorStop(0,'#e45530');g.addColorStop(1,'#b31f0c');
    c.fillStyle=g;c.fill();c.strokeStyle='#f2a543';c.lineWidth=3;c.stroke();
    c.font='38px ink,serif';c.fillStyle='#fff9d5';c.textAlign='center';c.textBaseline='middle';c.fillText('淋汁',0,0);c.restore();
    for(const [n,x] of [[steamStars,750],[stars,926],[count(),1103]])for(let i=0;i<n;i++)star(c,x+31*i,138,13);
    c.save();c.translate(px,py);c.scale(z,z);
    shadow(c,1,34,526,214,.52);c.drawImage($('bluePlate'),-525,-249,1050,498);
    if(!side&&!dry)puddle(c,rows,quantity);
    for(const [i,[x,y,w]] of platePos.entries()){
      c.save();c.translate(x-768,y-639);c.rotate(i===1?.017:-.017);
      paintRoll(c,i,w,cache,shadow,time,still,show);
      if(!still)mist(c,47,-38,t,i+6);
      if(!served&&!dry&&!side){
        if(ready(rows[i])){
          c.save();c.translate(w*.54,0);c.strokeStyle='#fff6ce';c.lineWidth=6;
          c.fillStyle='#197660';c.beginPath();c.arc(0,0,19,0,2*PI);c.fill();c.stroke();
          c.beginPath();c.moveTo(-9,0);c.lineTo(-3,7);c.lineTo(10,-8);c.stroke();c.restore();
        }else if(idle()&&i===(ready(rows[cursor])?choose():cursor)&&!(recipe.lesson&&rows[i].amount>1.43)){
          const x0=-w*.42+5*sin(t*4);
          sparkle(c,x0+4,-3,16);sparkle(c,w*.43,2,11);
          c.strokeStyle='#c5761e';c.lineWidth=4;c.lineCap='round';
          c.beginPath();c.moveTo(x0+19,-3);c.lineTo(x0+65,-3);c.moveTo(x0+52,-12);c.lineTo(x0+65,-3);c.lineTo(x0+52,6);c.stroke();
        }
      }
      c.restore();
    }
    c.restore();
    if(side){
      c.save();c.translate(bowl[0]-120*(1-u),bowl[1]);shadow(c,0,33,163,71,.59);
      c.drawImage($('bluePlate'),-134,-86,268,172);
      syrup(c,0,0,111*Math.sqrt(clamp(amount()*.78)),65*Math.sqrt(clamp(amount()*.78)),t);
      if(!served&&!grip&&!ready(rows[0]))sparkle(c,-15,-5,21+5*sin(3*t));
      c.restore();
    }
    if(!dry&&show<1){
      const on=grip?(still?1:ease((time-heldAt)/.109)):(still?0:1-ease((time-last)/.25));
      const aim=grip||time-last<.55;
      const follow=aim?1:still?0:1-ease((time-last-.55)/.38);
      const tx=target[0],ty=target[1];
      const restX=side?313:1010,restY=side?435:338;
      const reach=clamp((ty-480)/280);
      // 靠近第一条时放低壶身，让指节留在步骤栏下方。越靠近玩家，手腕抬得越高。
      const tilt=.398+.352*reach+.088*on+.035*clamp((922-tx)/410);
      const sx=restX+(tx+22-restX)*follow+((1-u)+show)*(right-580);
      const sy=restY+(ty-(79+118*reach)-restY)*follow+4*sin(2*t)*(1-on);
      if(grip&&on>.06)stream(c,tx,ty,sx,sy,t,on);
      const restTilt=side?.531:.218;
      ewer(c,sprite,sx,sy,restTilt+(tilt-restTilt)*follow);
    }
    if(served||time-lastAward<.56){
      for(let j=0;j<10;j++){
        const a=j*PI/5+.24;
        sparkle(c,px+z*432*cos(a),py+z*186*sin(a),10+5*sin(5*t+j));
      }
    }
    if(pending){
      pending=false;present(cache,platePos,shadow,steamStars,stars,time);
    }
  }
  function dispose(){pending=false;window.teaTable?.close();stop();hud.hidden=true;zone.classList.remove('dragging');sound('-soy')}
  hud.hidden=false;hud.classList.toggle('separate',side);
  aim.firstElementChild.style.left='36.5%';aim.firstElementChild.style.width='35%';
  const guide=dry?'客人说“不要豉油”，原味上桌就好。':side?'豉油另上，按住左边的小碟，指针进入绿区就松手。也能按空格分次倒入。':
    '按住一条肠粉，沿长边横拖，松手收壶。每条都淋匀、分量停在绿区，各得一星。可用上下键选条，左右键或空格分段淋。';
  const help=recipe.lesson?'从一头按住，沿肠粉横拖。淋匀一条，指针进绿区就松手。三条都淋好再上桌。点「重新淋」会重置整碟。上下键选条，左右键或空格分段淋。':guide;
  txt('guide',help);zone.setAttribute('aria-label',help);
  window.teaTable?.prepare(window.chefID,side);
  retry();
  return {ui,down,up,move,stop,key,retry,dispose,draw,submit,cancel(e){if(grip?.id===e.pointerId)stop(true)},
    get busy(){return !!grip||now()-last<1||now()-served<1||now()-entered<.6||now()<until},
    get state(){return {phase:served?'served':grip?'pouring':'ready',soy,stars:count(),rows:rows.map(({amount,cover})=>({amount,cover})),cursor,centers:artRows,complete:complete()}}
  };
};
})();
