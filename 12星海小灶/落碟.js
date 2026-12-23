// 茶楼.webp 1536 × 1024，锚在器皿底面中心。大桌让出右侧茶壶，小桌靠前沿。
(()=>{
'use strict';
const tables=[
 [370,516,86,.203],[897,516,86,.203],
 [183,445,43,.18],[650,445,43,.18]
];
const center=i=>[tables[i][0]/15.36,tables[i][1]/10.24];
const PI=Math.PI;
// 端起和放下共用一组器皿参数。倾角只改变笼口的远近轴、瓷盘的投影和馅心排布。
const bamboo=new Image();bamboo.src='12星海小灶/水晶点心.webp';
function oval(g,x,y,a,b,color){
 g.beginPath(); g.ellipse(x,y,a,b,0,0,2*PI); g.fillStyle=color;g.fill()
}
function gloss(g,w,stops){
 const gradient=g.createLinearGradient(-w,0,w,0);
 for(const [p,color] of stops)gradient.addColorStop(p,color);
 return gradient
}
function shadow(g,r,k){
 // 环境投影朝右，接触面保留一圈深暖色，不能靠整张图的投影撑起器皿。
 g.save();g.translate(8,5);g.scale(1,k);
 const fade=g.createRadialGradient(0,0,.52*r,0,0,1.28*r);
 fade.addColorStop(0,'#562006bf');fade.addColorStop(.69,'#70240372');fade.addColorStop(1,'#8e3f0800');
 oval(g,0,0,r*1.3,r*1.3,fade);g.restore();
}
function band(g,r,ry,top,depth,fill){
 g.beginPath();g.ellipse(0,top,r,ry,0,0,PI);
 g.ellipse(0,top+depth,r,ry,0,PI,0,true);
 g.closePath();g.fillStyle=fill;g.fill()
}
function basket(g,atlas,k){
 const r=192,ry=k*r,y=-85;
 shadow(g,r,k);
 // 正视的外壁和俯看的笼口分别投影，壁高独立于桌子的纵深。
 oval(g,0,y,r,ry,'#fbc16d');
 oval(g,0,y,r-11,ry-4,'#8b4219');
 oval(g,0,y+10,r-15,ry-8,'#ffce96');
 const light=gloss(g,r,[[0,'#fad693'],[.38,'#f6b45f'],[1,'#aa5517']]);
 band(g,r,ry,y,-y,light);
 // 按原画中竹箍的圆弧取外壁纹理，逐列投到正面，保留竹节与扎带。
 for(let x=-r;x<r;x++){
   const u=(x+.5)/r,s=Math.sqrt(1-u*u);
   g.drawImage(atlas,1033+u*199,981+158*s,1.6,78,x,y+ry*s,1.4,-y);
 }
 band(g,r,ry,y,-y,gloss(g,r,[[0,'#7b2b02a1'],[.17,'#fff2b333'],[.46,'#ffdd8000'],[.82,'#93310040'],[1,'#6a2501bb']]));
 band(g,r,ry,-8,6,'#7c3206bf');band(g,r,ry,-13,4,'#ffd49b96');
 // 后排略小，前排遮住后排底部，饺底藏在笼沿下。
 g.save();g.beginPath();g.ellipse(0,y,r-10,ry-3,0,0,PI);
 g.lineTo(-r+10,-260);g.lineTo(r-10,-260);g.clip();
 for(const [x,offset,w,turn] of [[-42,-3,131,-.12],[84,6,133,.16],[-91,47,140,.06],[44,49,142,-.1]]){
   g.save();g.translate(x,y+offset+(offset<20?-1:1)*Math.max(0,k-.203)*92);g.rotate(turn);
   g.shadowColor='#76351a9e';g.shadowBlur=8;g.shadowOffsetY=3;
   if(offset<20)g.scale(-1,1);
   else {g.shadowColor='#93401ee6';g.shadowBlur=9;g.shadowOffsetY=-3}
   g.drawImage(atlas,844,444,393,328,-w*.5,-w*.64,w,w*.64);g.restore();
 }
 const shade=g.createLinearGradient(0,y,0,y+ry);
 shade.addColorStop(0,'#bc570600');shade.addColorStop(1,'#894516a1');
 g.fillStyle=shade;g.fillRect(-r,y,2*r,ry);
 g.restore();
 band(g,r,ry,y,9,'#763208a1');band(g,r,ry,y-4,6,'#ffdf94');band(g,r,ry,y+12,3,'#ffe8abbe');
}
function porcelain(g,top,k){
 const r=192,ry=r*k*.89;
 shadow(g,r*.96,k);
 // 青花瓷有收底、蓝釉边和薄碟沿。上层复用这张订单的三条米卷、豉油及葱花。
 const bone=gloss(g,r,[[0,'#997968'],[.18,'#fff8dd'],[.52,'#e0d3ca'],[1,'#875037']]);
 for(let n=0;n<19;n++)oval(g,0,-n,125+67*Math.sqrt(n/18),ry,bone);
 band(g,r,ry,-19,5,'#506397');band(g,r,ry,-22,3,'#fff5d8');
 g.drawImage(top,6,74,412,198,-r,-22-ry,r*2,ry*2);
}
function mount(host,i,p){
 const m=window.Xinghai.menu[p],steamed=m.type==='shrimp';
 const [x,y]=center(i),[,,size,k]=tables[i];
 const root=document.createElement('div'),surface=document.createElement('canvas');
 root.className='served-dish';root.setAttribute('role','img');root.setAttribute('aria-label',m.dish);
 root.dataset.table=i;root.dataset.type=m.type;
 Object.assign(root.style,{left:x+'%',top:y+'%',width:size*(steamed?1:1.16)*100/1152+'%'});
 surface.width=512;surface.height=384;
 const g=surface.getContext('2d');g.translate(256,288);g.imageSmoothingQuality='high';
 root.append(surface);host.append(root);
 if(steamed){
   if(bamboo.complete&&bamboo.naturalWidth)basket(g,bamboo,k);
   else bamboo.addEventListener('load',()=>basket(g,bamboo,k),{once:true});
 }else{
   const top=window.plates.order(rollMenu.byGuest(m.guest));
   window.plates.ready.then(()=>porcelain(g,top,k)).catch(()=>root.remove());
 }
 return root;
}
function carry(root,i,p){
 const [,,size,k]=tables[i],m=Xinghai.menu[p],isBamboo=m.type==='shrimp';
 const finalWidth=size*(isBamboo?1:1.16)*100/1152;
 const top=isBamboo?null:plates.order(rollMenu.byGuest(m.guest));
 const c=document.createElement('canvas');c.width=512;c.height=384;root.append(c);
 const g=c.getContext('2d');g.translate(256,288);g.imageSmoothingQuality='high';
 let last=-1,amount=0,loaded=false;
 const draw=()=>{
  const key=Math.round(amount*24);
  if(last===key||!loaded)return;
  last=key;
  const tilt=k+(.54-k)*(1-key/24);
  g.clearRect(-256,-288,512,384);
  if(isBamboo)basket(g,bamboo,tilt);else porcelain(g,top,tilt);
 };
 root.tilt=t=>{
   amount=t;
   const near=isBamboo?14:18;
   root.style.width=(near+(finalWidth-near)*t)+'%';draw()
 };
 const start=()=>{loaded=true;draw()};
 if(isBamboo){if(bamboo.complete&&bamboo.naturalWidth)start();else bamboo.addEventListener('load',start,{once:true})}
 else plates.ready.then(start);
 root.tilt(0);
}
window.TableDish={center,mount,carry};
})();
