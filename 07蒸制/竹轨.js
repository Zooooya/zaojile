// 纵深投影。布面、框前沿、握住框的手和留在画外的袖口分段计算。
// 从已结算的下馅画面取同一份食材坐标，蒸后只改变表面与熟色。
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const clamp=v=>Math.max(0,Math.min(1,v));
const {sin,cos,max,min,PI}=Math, mix=(a,b,t)=>a+(b-a)*t;
// 单独绘制焦皮，不改原料、订单或原始布面。台面和两手继续沿用端框原图。
// 将长方形的米皮投到蒸布的梯形内。仅在第一次看到零星成品时烘成一张贴图。
function charredRice(c,bridge){
  const skin=$('scorch');
  const patch=document.createElement('canvas');
  patch.width=2048;patch.height=552;
  const a=patch.getContext('2d');
  a.imageSmoothingQuality='high';
  const fit=image=>{
    for(let j=0;j<544;j+=2){
      const v=(j+1)/544, x=246-225*v;
      a.drawImage(image,0,j*image.height/544,image.width,2*image.height/544,x,5+j,2048-x*2,2);
    }
  };
  fit(skin);
  c.save();c.shadowBlur=6;c.shadowOffsetY=5;c.shadowColor='rgba(69,29,11,.55)';
  c.drawImage(patch,253,445,1024,276);c.restore();
  const food=bridge.trayContents(true);
  const m=food.getContext('2d');
  m.save();m.setTransform(2,0,0,2,0,0);
  m.globalCompositeOperation='source-atop';
  // The darkest spots catch the exposed filling; keep folds and shrimp segments legible.
  m.fillStyle='#66230355';m.fillRect(0,0,1536,360);
  m.globalAlpha=.13;
  m.drawImage(patch,253,37,1024,276);
  m.globalAlpha=1;
  for(const [i,mark] of bridge.marks.entries()){
    if(mark.id==='onion')continue;
    const x=mark.x,y=mark.y-520;
    const r=(i%3===1?36:28);
    const ch=m.createRadialGradient(x-13,y+4,2,x-13,y+4,r);
    ch.addColorStop(0,'#2b12079d');ch.addColorStop(.5,'#55220875');ch.addColorStop(1,'#61321200');
    m.fillStyle=ch;m.fillRect(x-13-r,y+4-r,r*2,r*2);
  }
  // Keep fillings behind the curled outline without moving their centers.
  m.globalCompositeOperation='destination-in';
  m.drawImage(patch,253,37,1024,276);
  m.restore();
  c.save();c.globalAlpha=.96;
  c.drawImage(food,0,408,1536,360);
  c.globalAlpha=.63;c.globalCompositeOperation='multiply';
  c.drawImage(patch,253,445,1024,276);
  c.restore();
}

function texture(bridge,cooked,burnt=false){
  const art=document.createElement('canvas');
  art.width=3072;art.height=2048;
  const c=art.getContext('2d');c.scale(2,2);
  c.drawImage($('hands'),0,0,1536,1024);
  c.save();c.beginPath();c.moveTo(380,448);c.lineTo(1150,448);
  c.lineTo(1265,715);c.lineTo(265,715);c.closePath();c.clip();
  if(burnt){
    charredRice(c,bridge);c.restore();return art;
  }
  c.drawImage($('kitchen'),245,563,1048,262,263,446,1004,271);
  if(cooked){
    c.fillStyle='rgba(255,252,231,.45)';c.fillRect(260,444,1010,275);
  }
  c.drawImage(bridge.trayContents(cooked),0,520-112,1536,360);
  if(cooked){
    // Folds of glossy steamed rice sheet drape over high spots on the cloth.
    const r=n=>(1+sin(109*n+4.71))*0.5;
    const film=c.createLinearGradient(0,441,0,723);
    film.addColorStop(0,'#fffaf535');film.addColorStop(.4,'#fffff420');film.addColorStop(1,'#fffde338');
    c.fillStyle=film;c.fillRect(260,444,1010,275);
    for(let i=0;i<67;i++){
      const x=287+953*r(i), y=449+262*r(i*2.46+11);
      const w=8+29*r(i+31),h=3+w*.18;
      c.save();c.translate(x,y);c.scale(w,h);c.rotate(.11);
      const g=c.createRadialGradient(-.27,-.31,0,0,0,1);
      g.addColorStop(0,'#ffffffaa');g.addColorStop(.46,'#fffdfa35');
      g.addColorStop(.76,'#e8b79338');g.addColorStop(1,'#fffdea00');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    }
    for(const m of bridge.marks){
      if(m.id==='onion')continue;
      const x=m.x,y=m.y-112;c.beginPath();c.moveTo(x-38,y+12);
      c.bezierCurveTo(x-16,y+14,x,y+25,x+34,y+10);
      c.strokeStyle='#fffdf69c';c.lineWidth=2.3;c.stroke();
      c.beginPath();c.ellipse(x-12,y-7,7,1.6,-.12,0,2*PI);
      c.fillStyle='#ffffffae';c.fill();
    }
  }
  c.restore();return art;
}
function makeRail(bridge){
  const screen=$('steamTray'),ctx=screen.getContext('2d');
  const raw=texture(bridge,false),cooked=texture(bridge,true);
  let last='',charred=null,phone=false,cuffs;
  // 在原图边缘处补全两侧袖子下摆。只采样袖口内的织物，沿外缘收出
  // 斜向轮廓。手指、衣缘和花朵仍随原布框逐行投影。
  function cuffStrip(){
    if(cuffs)return cuffs;
    cuffs=document.createElement('canvas');
    cuffs.width=3328;cuffs.height=192;
    const c=cuffs.getContext('2d');c.scale(2,2);
    c.drawImage(raw,0,1856,3072,192,64,0,1536,96);
    for(const side of [0,1]){
      c.save();
      if(side){c.translate(1664,0);c.scale(-1,1)}
      const top=side?5:15;
      c.beginPath();c.moveTo(65,top);c.bezierCurveTo(42,top+35,33,65,23,96);
      c.lineTo(65,96);c.closePath();c.clip();
      if(side)c.drawImage(raw,2976,1856,96,192,16,0,48,96);
      else{
        c.translate(128,0);c.scale(-1,1);
        c.drawImage(raw,0,1856,96,192,64,0,48,96);
      }
      c.restore();
    }
    return cuffs;
  }
  function project(y,p){
    const v=clamp((y-411)/334),z=max(0,y-745);
    const depth=1+.565*p*(.785+.215*v);
    const xScale=1/depth;
    const top=(684+v*312)/depth-130-p*23-31*sin(PI*p);
    // Top of the front rail follows the cloth. The face keeps its thickness.
    let height=top+min(z,43)*xScale;
    let width=xScale;
    if(z>43){
      // The hand stays gripped until the drawer reaches its stops.
      const wrist=clamp((z-43)/236);
      // Hold embroidered cuffs close to original length, foreshorten
      // the forearm outside the viewport as the hands approach the door.
      const reach=max(0,1070-height-236),sleeve=clamp((wrist-.41)/.59);
      height+=wrist*min(236,1070-height)+reach*(.1*wrist+.90*sleeve*sleeve*(2-sleeve));
      // 横屏向外展示了原有案台的两侧，让袖子往画面下缘收，避免侧切。
      const elbow=phone ? .954-.057*p : 1.09;
      width=mix(width,elbow,wrist*wrist*(2-wrist));
    }
    return {y:height,w:width};
  }
  function draw(p,ready,cover,burnt=false){
    phone=document.documentElement.dataset.phone==='landscape';
    const stamp=[p.toFixed(4),ready,burnt,cover.toFixed(3),screen.width,phone].join(':');
    if(last===stamp)return;last=stamp;
    const s=screen.width/1536;
    ctx.setTransform(s,0,0,s,0,0);ctx.clearRect(0,0,1536,1024);
    if(cover>=.999)return;
    const front=project(788,p),rear=project(411,p),im=burnt?(charred??=texture(bridge,true,true)):ready?cooked:raw;
    ctx.save();ctx.globalAlpha=1-cover;
    ctx.save();ctx.translate(768,front.y+8);ctx.scale(590*front.w,54-23*p);
    const shade=ctx.createRadialGradient(0,0,0,0,0,1);
    shade.addColorStop(0,'#380e04a8');shade.addColorStop(.72,'#57210771');shade.addColorStop(1,'#4d1c0300');
    ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore();
    // Rasterize the horizontal wood plane in screen-space scan lines.
    // Use integral device-pixel boundaries so the frame never shows cracks.
    const row=(a,b,u,v)=>{
      const w=(u.w+v.w)*.5;
      const top=Math.round(u.y*s),bot=Math.round(v.y*s);
      if(bot<=top||top>=screen.height)return;
      if(phone&&a>=928){
        ctx.drawImage(cuffStrip(),0,(a-928)*2,3328,(b-a)*2,768-827*w,top/s,1664*w,(bot-top)/s);
      }else{
        ctx.drawImage(im,0,a*2,3072,(b-a)*2,768-763*w,top/s,1536*w,(bot-top)/s);
      }
    };
    if(!p){
      ctx.drawImage(im,0,822,3072,668,5,rear.y,1536,312);
    }else{
      for(let i=411;i<745;i+=2)row(i,i+2,project(i,p),project(i+2,p));
    }
    row(745,788,project(745,p),front);
    for(let i=788;i<1024;i+=2)row(i,i+2,project(i,p),project(i+2,p));
    if(p>.15){
      ctx.globalCompositeOperation='source-atop';
      const dark=ctx.createLinearGradient(0,326,0,562);
      dark.addColorStop(0,'#2a0a00af');dark.addColorStop(.7,'#74300a58');dark.addColorStop(1,'#55200900');
      ctx.fillStyle=dark;ctx.fillRect(0,310,1536,260);
    }
    ctx.restore();
  }
  draw.surface=burnt=>burnt?(charred??=texture(bridge,true,true)):cooked;
  draw.point=(x,y,p)=>{
    const a=project(y,p);
    return {x:768+(x-763)*a.w,y:a.y};
  };
  return draw;
}
window.makeSteamRail=makeRail;
})();
