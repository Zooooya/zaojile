// 星海小灶 · 早茶开市。大堂.js 之后装入。只管门面，不接管订单、账本或餐桌。
(()=>{
'use strict';
const el=q=>document.querySelector(q), stage=el('#stage'), facade=el('#outside'), open=el('#open');
if(!stage || !facade || !open || !open.onclick || el('#xhVeil'))return;
let enter=null;
const row=el('#outside .openrow'),motion=matchMedia('(prefers-reduced-motion: reduce)');
const css=document.createElement('style');
css.textContent=`
#outside{animation:none}
#xhVeil{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}
#outside .openrow{z-index:1;gap:1.55cqw;bottom:5.25%;filter:drop-shadow(0 .34cqw .44cqw #4117004a)}
#outside #open{position:relative;isolation:isolate;overflow:hidden;animation:none;min-height:6.65cqw;font-size:2.9cqw;padding-inline:3.2cqw;letter-spacing:.16cqw;background:linear-gradient(#2e9b7b,#116653 45%,#074639 94%,#146957);border-color:#eeaa36;box-shadow:inset 0 0 0 .14cqw #fff5bb,inset 0 0 0 .34cqw #62370799,inset 0 .4cqw 1cqw #cfffa54d,0 .26cqw #85400f,0 .42cqw .95cqw #54200877}
#outside #open:before{content:"";position:absolute;inset:4%;border-radius:9cqw;background:linear-gradient(111deg,transparent 35%,#fff8ce63 48%,transparent 61%);transform:translateX(-110%);pointer-events:none;animation:xhGlaze 5.4s 1.1s infinite}
#outside .lesson{gap:.3cqw;min-height:5.45cqw;font-size:2.09cqw;padding:0 1.85cqw 0 .9cqw}
#outside .lesson canvas{width:4.25cqw;height:4.25cqw;object-fit:contain;filter:drop-shadow(0 .12cqw .08cqw #8b3a1466)}
@keyframes xhGlaze{0%{transform:translateX(-100%)}24%,100%{transform:translateX(100%)}}
@media(prefers-reduced-motion:reduce){#outside #open:before{display:none}}
`;
document.head.append(css);
const W=1536,H=1024,TAU=Math.PI*2,{sin,cos,pow}=Math;
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x),ramp=(t,a,b)=>ease(clamp((t-a)/(b-a))),mix=(a,b,x)=>a+(b-a)*x;
function make(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const film=make(W,H), g=film.getContext('2d');if(!g)return;
film.id='xhVeil';film.setAttribute('aria-hidden','true');
const brush=(c,x1,y1,x2,y2,...stops)=>{
 const gr=c.createLinearGradient(x1,y1,x2,y2);stops.forEach((s,i)=>gr.addColorStop(i/(stops.length-1),s));return gr
};
const circle=(c,x,y,r,fill,edge,w=1)=>{
 c.beginPath();c.arc(x,y,r,0,TAU);
 if(fill){c.fillStyle=fill;c.fill()}if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
};
const line=(c,path,color,width=1)=>{c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(path))};
function spot(c,x,y,rx,ry,col){
 c.save();c.translate(x,y);c.scale(rx,ry);
 const b=c.createRadialGradient(0,0,0,0,0,1);b.addColorStop(0,col);b.addColorStop(1,'rgba(255,194,71,0)');
 c.fillStyle=b;c.fillRect(-1,-1,2,2);c.restore()
}
let seed=20261221;
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
function weave(){
 // 竹篾的起伏、线结、漆画和斜照只绘制一次。帘面按实际卷入长度裁去。
 const mat=make(912,824),c=mat.getContext('2d');c.scale(2,2);
 c.fillStyle=brush(c,0,0,450,60,'#804216','#db9651','#f2c680','#d89a56','#eeb968','#87511c');c.fillRect(0,0,456,412);
 for(let y=0;y<412;y+=5){
  c.fillStyle=brush(c,0,y,0,y+5,'#3d180bc7','#ffeab579','#f4aa3211','#79350755','#4c210ecc');c.fillRect(0,y,456,5);
  c.fillStyle='rgba(109,43,0,'+rnd()*.21+')';c.fillRect(0,y,456,5);
  for(let j=0;j<85;j++){c.fillStyle=rnd()>.45?'#401e0a36':'#ffffc94f';c.fillRect(rnd()*456,y+.8+rnd()*3,1+rnd()*13,.4+rnd()*.5)}
 }
 for(let x of [5,16,38,64,132,228,324,392,418,440,451]){
  c.fillStyle='#3c1407a0';c.fillRect(x,0,2,412);
  for(let y=0;y<410;y+=5){c.fillStyle='#fff4a580';c.fillRect(x+.85,y+1,1,3)}
 }
 c.save();c.translate(228,185);
 const gold=brush(c,0,-119,10,117,'#fff3a1','#edab39','#ffe89a','#ffcb52','#ffd987');
 const scroll='M83 -4 H189 Q203 -5 200 -17 C198 -28 177 -24 183 -15 C186 -10 193 -15 190 -17 M174 -6 C150 -8 151 -35 169 -34 C183 -33 177 -17 169 -20 Q165 -21 167 -26 M158 -16 Q139 -39 114 -21 M93 7 H186 Q175 11 178 21 H130 C116 21 118 38 129 36 Q136 35 133 29';
 for(const k of [-1,1]){
  c.save();c.scale(k,1);line(c,scroll,'#8c2c0cc9',6);line(c,scroll,gold,2.5);c.restore();
 }
 // 手绘海棠花窗，香槟金包边。
 const border=new Path2D('M0 -113 C34 -113 48 -95 59 -85 Q81 -87 88 -62 C107 -53 116 -29 116 0 C116 30 105 51 88 62 Q81 87 59 85 C40 104 26 113 0 113 C-26 113 -40 104 -59 85 Q-81 87 -88 62 C-105 51 -116 30 -116 0 C-116 -29 -107 -53 -88 -62 Q-81 -87 -59 -85 C-48 -95 -34 -113 0 -113Z');
 c.shadowColor='#4112037d';c.shadowOffsetY=6;c.shadowBlur=8;c.fillStyle='#872915';c.fill(border);c.shadowColor='transparent';
 for(const [color,w] of [['#6d2911',10],[gold,6],['#a0270a',2]]){c.strokeStyle=color;c.lineWidth=w;c.stroke(border)}
 circle(c,0,0,101,brush(c,0,-94,0,98,'#92220d','#d63a13','#a21a09','#731506'),gold,2.5);
 circle(c,0,0,93,null,'#ffcf64bb',1);
 for(let i=0;i<48;i++){const a=i*TAU/48;circle(c,97*cos(a),97*sin(a),1.2,gold)}
 function blossom(y,r){c.save();c.translate(0,y);for(let j=0;j<5;j++){c.rotate(TAU/5);c.beginPath();c.ellipse(0,-r*.56,r*.33,r*.52,0,0,TAU);c.fillStyle=gold;c.fill()}circle(c,0,0,r*.21,'#a6280c');c.restore()}
 for(let k of [-1,1]){blossom(k*67,11);for(let j of [-1,1]){c.save();c.scale(j,k);line(c,'M18 67 C32 67 42 64 55 51 Q36 62 29 58 Q20 54 18 67Z',gold,2);c.restore()}}
 c.fillStyle=gold;c.textAlign='center';c.textBaseline='middle';c.font='82px ink, "Kaiti SC", serif';
 c.shadowColor='#6f1003';c.shadowBlur=2;c.shadowOffsetY=4;c.fillText('早茶',1,3,169);c.shadowColor='transparent';
 c.restore();
 for(let y=0;y<412;y+=5){c.fillStyle='#3b140d42';c.fillRect(0,y,456,.85);c.fillStyle='#ffffe825';c.fillRect(0,y+1,456,.7)}
 for(let x of [2,432]){
  c.fillStyle=brush(c,x,0,x+22,0,'#462005','#ebba53','#125040','#003629','#26624d','#f2c36d','#41220c');c.fillRect(x,0,22,412);
  for(let y=0;y<414;y+=25){c.save();c.translate(x+11,y);line(c,'M0 -8 L4 0 L0 8 L-4 0Z','#ffdd74a0',1);c.restore()}
 }
 c.fillStyle=brush(c,0,0,0,97,'#231207ba','#48260e59','#52270800');c.fillRect(0,0,456,97);
 for(let i=0;i<70;i++)spot(c,60+rnd()*390,25+rnd()*375,5+rnd()*52,2+rnd()*23,'#ffed9535');
 return mat
}
const shop=new Image(),hall=new Image();
shop.src='12星海小灶/星海小灶.webp';hall.src='12星海小灶/茶楼.webp';
let mat;
const brass=['#623008','#f8a831','#fff3a8','#ec9a23','#6b2e06'];
function tassel(c,x,y,a){
 c.save();c.translate(x,y);c.rotate(a);
 c.shadowColor='#3915007f';c.shadowOffsetY=3;c.shadowBlur=4;
 line(c,'M0 0V18','#a72509',5);
 for(const i of [-1,1]){
  c.save();c.scale(i,1);let knot='M0 15 Q19 8 14 21 C9 32 -6 12 1 11 C7 8 12 25 3 27 Q-2 27 0 21';
  line(c,knot,'#861507',5);line(c,knot,'#ef3815',3);line(c,knot,'#ff8845',1);c.restore()
 }
 c.shadowColor='transparent';circle(c,0,19,6,brush(c,-6,16,6,24,...brass));
 c.rotate(a*.62);c.translate(0,31);
 for(let i=-10;i<=10;i++){
  c.beginPath();c.moveTo(i*.54,0);c.quadraticCurveTo(i*.56,14,i*1.13-a*13,35+sin(i*49)*2);c.strokeStyle=['#9d1103','#f53509','#d51e06','#ff5c12','#951808'][Math.abs(i%5)];c.lineWidth=1.7;c.stroke()
 }
 c.fillStyle=brush(c,-7,0,7,0,...brass);c.fillRect(-7,-4,14,7);c.fillRect(-6.4,6,12.8,2);c.restore()
}
function blind(t,p){
 if(p>1.43)return;
 const u=ramp(p,.10,.98), kick=sin(3.142*ramp(p,0,.205)),overshoot=sin(Math.PI*ramp(p,.94,1.07));
 const y=748+9*kick-341*u-5*overshoot+1.4*sin(t*2.1),r=12+11*u;
 
 g.save();
 g.translate(541,399);
 g.beginPath();g.rect(-55,0,566,458);g.clip();
 const h=y-399;
 g.shadowColor='#240900b5';g.shadowBlur=21;g.shadowOffsetY=14;
 g.fillStyle='#391700';g.fillRect(0,0,454,h);g.shadowColor='transparent';
 g.drawImage(mat,0,0,912,h*2,0,0,456,h);
 g.fillStyle=brush(g,0,h-r-16,0,h,'#18060000','#2408009c');g.fillRect(0,h-r-16,456,r+16);
 g.translate(0,h);
 // 圆轴正面以弧长重采样，侧缘收窄。两端黄铜轴帽与线坠独立受力。
 g.fillStyle=brush(g,0,-r,0,r,'#592712','#ab5522','#f5ab47','#7a3509','#2a150b');g.fillRect(-4,-r,464,r*2);
 for(let i=-Math.floor(r)+1;i<r;i++){
  const arc=Math.asin(i/r),v=399-u*341-arc*r;
  g.drawImage(mat,0,Math.max(0,v*2-12),912,3,0,i,456,1.1)
 }
 g.fillStyle=brush(g,0,-r,0,r,'#2b1009ab','#ffcf6922','#ffe68966','#8b340522','#260800cf');
 g.fillRect(0,-r,456,r*2);
 for(let x of [-7,5,435,447]){g.fillStyle=brush(g,0,-r,0,r,...brass);g.fillRect(x,-r-1,14,2*r+2)}
 for(const k of [-1,1]){
  const x=228+k*176;
  g.fillStyle=brush(g,0,-r,0,r,'#370c03','#b43910','#ff6335','#a61c0a','#520d05');g.fillRect(x-8,-r-1,16,2*r+2);
  for(const o of [-7,5]){g.fillStyle=brush(g,0,-r,0,r,...brass);g.fillRect(x+o,-r-1,2,2*r+2)}
  tassel(g,x,r-2,.075*sin(3*t+k)+k*(.19*kick-.23*sin(u*TAU)+.3*overshoot))
 }
 g.restore()
}
function twinkle(x,y,r,a){
 if(a<=0)return;g.save();g.translate(x,y);g.globalAlpha=clamp(a);
 spot(g,0,0,r*2,r*2,'#ffc01acc');g.rotate(.13*sin(x+a));g.fillStyle='#ffffdd';g.beginPath();
 for(let j=0;j<8;j++){let m=j%2?.108:r>20&&j%4===0?.72:1;g.lineTo(r*m*cos(j*TAU/8),r*m*sin(j*TAU/8))}
 g.fill();circle(g,0,0,r*.15,'#fff');g.restore()
}
const petals=Array.from({length:29},(_,i)=>[rnd(),rnd(),rnd(),rnd(),rnd(),i%3]);
function petal(x,y,s,a,tilt,shade,alpha){
 g.save();g.globalAlpha=alpha;g.translate(x,y);g.rotate(a);g.scale(s,s*tilt);
 g.fillStyle=shade?brush(g,0,-10,3,10,'#ffe9a5','#ff8054','#f32e12','#a91601'):brush(g,0,-9,0,8,'#ffe7da','#ff839d','#ed1860','#a11049');
 g.beginPath();g.moveTo(-16,0);g.bezierCurveTo(-8,-3,1,-15,13,-8);g.bezierCurveTo(17,-6,14,-1,16,2);g.bezierCurveTo(10,11,-7,9,-16,0);g.fill();
 line(g,'M-15 0 Q4 -1 11 -5','#ffdfa2a1',.8);g.restore()
}
function fall(t,p){
 petals.forEach(([a,b,c,d,e,red],i)=>{
  const near=i>23, u=(a+t/(4.2+4*d))%1;
  const q=ramp(p,.19,1.45),breeze=sin(u*10+e*11);
  let x=(i%2===0?100:1390)+(i%2===0?1:-1)*(c*330+u*270)+breeze*(24+b*87)+q*220*(b-.25),y=u*(997-b*210)-30+17*sin(11*u+b*34)-q*(190+240*c);
  const scale=(.32+.44*e)*(near?1.9:1)*(1+q*.45);
  let a1=ramp(u,0,.1)*(1-ramp(u,.88,.99))*(near?.93:.81)*(1-ramp(p,.85,1.31));
  petal(x,y,scale,u*8+e*23,cos(17*u+c*20),red,a1)
 })
}
function air(t,p){
 g.save();g.globalCompositeOperation='screen';
 // 蒸笼口的湿热气流与晨光里的浮尘。
 for(let j=0;j<4;j++){
  const cycle=(t/2.54+j*.25)%1;
  for(let k=0;k<11;k++){
   const a=cycle-k*.021;if(a<0)continue;
   const x=221+sin(j*7)*17+sin(9*a+4*j+t*.64)*18*a+43*a*a;
   g.globalAlpha=.114*sin(Math.PI*a);spot(g,x,601-a*171,12+a*35,20+a*28,'#fffbd4')
  }
 }
 g.globalAlpha=1;
 for(const x of [344,1150]){
   const heat=.24+.12*sin(t*2.52+x)+.55*ramp(p,0,.22)*(1-ramp(p,.26,.88));
   g.globalAlpha=heat;spot(g,x,350,78,58,'#ffac16');spot(g,x,349,33,25,'#ffaf21')
 }
 for(let i=0;i<62;i++){
  let x=210+i*71%1066+sin(i+2*t)*11,y=822-(i*53+t*(8+i%9))%686;
  g.globalAlpha=.54*pow(sin(i*7+t*1.7),4);circle(g,x,y,.87+i%3*.54,'#ffe38b')
 }
 g.restore();
 for(let i=0;i<2;i++){
  let v=(t+5.5-i*1.19)%6.2;twinkle(i?1056:460,248,17+9*sin(v*4),pow(Math.max(0,1-Math.abs(v-.46)*2.1),2))
 }
 const z=(t+.1)%6.2;
 for(const [i,x] of [580,693,823,947].entries())twinkle(x,[209,256,230,268][i],21,Math.max(0,1-Math.abs(z-1.07-i*.19)*4.5));
}
function butterfly(t,p){
 // 两片前翅和后翅各自绕背部铰点振动。
 const q=ramp(p,.06,1.04);if(p>1.18)return;
 let x=1102+37*cos(t*2.06)+sin(t*4.2)*11-q*280,y=699-14*sin(t*4.28)-32*cos(t*1.41)-q*213;
 g.save();g.globalAlpha=1-ramp(p,.86,1.15);g.translate(x,y);g.rotate(-.44+.5*cos(t*3)-q*.42);g.scale(1.12,1.12);
 g.lineWidth=1;line(g,'M0 7L0 -6 M-4 -11 Q0 -8 0 -4 Q1 -9 5 -11','#572511',1.7);
 for(const k of [-1,1]){
  g.save();g.scale(k*(.19+.82*(.5+.5*cos(t*37+k*.42))+k*.08),1);
  const path=new Path2D('M0 1 Q8 -17 21 -16 Q25 -7 12 0 C24 4 11 16 5 11 Q1 8 0 1');
  g.fillStyle=brush(g,0,10,17,-10,'#f68a08','#ffde51','#ffffb2');g.strokeStyle='#8a390c';g.lineWidth=1.45;g.stroke(path);g.fill(path);
  line(g,'M0 1L13 -1 M1 1L17 -12 M4 3 L12 8','#df811c',.8);
  circle(g,16,-9,2,'#fff');g.restore()
 }
 g.restore()
}
const duration=1.72, handoff=1.035;
function paint(t,p){
 const reduced=motion.matches;
 if(reduced)t=0;
 const push=ramp(p,.55,1.59),cam=1+2.64*push**1.64;
 g.resetTransform();g.globalAlpha=1;
 g.save();g.translate(768,512);g.scale(cam,cam);g.translate(-768,-512-76*push);
 g.drawImage(shop,0,0,W,H);
 const dawn=reduced?0:1-ramp(t,0,1.18);
 g.fillStyle='rgba(61,29,16,'+(dawn*.24)+')';g.fillRect(0,0,W,H);
 // 在门内做景别衔接。画幅通过门槛前，茶厅始终约束在门洞内。
 // 茶厅从一开始就在门后，视差随相机前进逐步收窄至全屏。
 const near=ramp(p,.68,1.57);
 g.save();
 g.beginPath();g.rect(540,402,454,402);g.clip();
 const w=mix(964,W,near)/cam,cy=mix(680,588,near);
 g.drawImage(hall,768-w/2,cy-w/3,w,w/1.5);
 g.globalAlpha=1-near;
 g.fillStyle=brush(g,540,0,994,0,'#50220994','#45190023','#45190012','#45190029','#50220994');
 g.fillRect(540,402,454,402);
 g.fillStyle=brush(g,0,402,0,532,'#3a1606aa','#3a160600');g.fillRect(540,402,454,130);
 g.restore();
 blind(t,p);
 if(!reduced&&p<1.48){
  air(t,p);butterfly(t,p);fall(t,p);
  if(p>0){
   const v=ramp(p,.19,1.34);
   g.save();g.globalCompositeOperation='screen';
   spot(g,823,686,428,312,'rgba(255,210,101,'+(.56*sin(Math.PI*v))+')');
   g.restore();
   for(let j=0;j<26;j++){
    const b=clamp((p-.27-(j%6)*.065)/.77),a=j*8.779;
    twinkle(766+cos(a)*(90+211*b),694-b*(133+141*sin(a))-(j%5)*21,6+8*(j%3)/2,sin(b*Math.PI))
   }
  }
 }
 g.restore();
 if(p>0){
   const sun=ramp(p,1.08,1.37)*(1-ramp(p,1.37,1.66));
   g.fillStyle='rgba(255,239,193,'+sun*.30+')';g.fillRect(0,0,W,H);
   film.style.opacity=String(1-ramp(p,1.36,duration));
 }
 if(p<.34){
   g.globalAlpha=1-ramp(p,0,.34);g.fillStyle=brush(g,0,795,0,1024,'#4a1e0000','#48160043','#3e160777');g.fillRect(0,795,W,229);g.globalAlpha=1
 }
}
let ready=false,done=false,inside=false,started=null,wait=0,raf=0,previous=-1000,origin=performance.now();
const lesson=el('#outside .lesson');
function present(){
 if(inside)return;
 if(film.parentNode===facade&&!done){stage.appendChild(film);film.style.zIndex=9}
 inside=true;enter();
}
function finish(){
 if(done)return;
 done=true;clearTimeout(wait);cancelAnimationFrame(raf);film.remove();film.removeEventListener("click",finish);mat=null;
 if(started!==null){present();if(!ready||motion.matches||performance.now()-origin-started*1000<duration*1000)ShopUI.fx('xhInside');window.xhWelcome.busy=false}
}
function draw(t){
 const p=started===null?0:t-started;
 if(started!==null&&film.parentNode===facade){
   const fade=ramp(p,0,.23);
   row.style.opacity=1-fade;row.style.transform='translateY('+(fade*13)+'%) scale('+(1-.05*fade)+')';
   if(fade===1){stage.appendChild(film);film.style.zIndex=9;row.hidden=true}
 }
 if(p>=handoff)present();
 if(p>=duration)return finish();
 paint(t,p);
}
function frame(now){
 if(done||document.hidden)return;
 if(facade.hidden&&started===null){finish();return}
 if(now-previous>=(started===null?31:12)){
  previous=now;
  try{draw((now-origin)/1000)}catch(err){console.warn('开张动画已略过',err);finish();return}
 }
 if(!done&&(!motion.matches||started!==null))raf=requestAnimationFrame(frame)
}
function wake(){
 cancelAnimationFrame(raf);
 if(ready&&!done&&!document.hidden&&typeof window.xhRecord!=='function')raf=requestAnimationFrame(frame)
}
function begin(t){
 if(started!==null)return;
 started=t;
 if(!ready||motion.matches||done){present();ShopUI.fx("xhInside");finish();window.xhWelcome.busy=false;return}
 ShopUI.fx('xhOpen');
 row.inert=true;
 film.style.pointerEvents='auto';
 film.addEventListener('click',finish,{once:true});
}
window.xhWelcome=onEntered=>{
 if(started!==null||facade.hidden||window.xhWelcome.busy)return;
 if(!ready&&!motion.matches&&!done){
   window.xhWelcome.busy=true;
   const resume=()=>{
     window.xhWelcome.busy=false;
     if(!facade.hidden&&started===null)window.xhWelcome(onEntered)
   };
   const guard=setTimeout(()=>{finish();resume()},1800);
   prepared.finally(()=>{clearTimeout(guard);resume()});
   return
 }
 enter=onEntered;window.xhWelcome.busy=true;
 begin((performance.now()-origin)/1000);
 if(!done){
   // WebKit 在后台可能暂停绘帧，业务开始仍只调用一次。
   setTimeout(()=>{if(!done)present()},handoff*1000);
   wait=setTimeout(finish,1950);wake()
 }
};
document.addEventListener('visibilitychange',wake);
motion.addEventListener('change',()=>{if(started!==null)finish();else if(ready&&!done&&motion.matches)paint(0,0);else wake()});
window.addEventListener('pagehide',()=>{cancelAnimationFrame(raf);if(started!==null)finish()});
window.addEventListener('pageshow',wake);
const preload=Promise.all([shop.decode(),hall.decode(),document.fonts.load('82px ink','早茶')]);
// 只重绘门帘，不再调用 enter 或更改营业状态。
const replay=document.createElement('button');
replay.id='replayOpening';replay.className='ivory';replay.textContent='重播开张';
replay.style.cssText='position:absolute;right:9%;top:12%;font-size:1.48cqw;min-height:3.3cqw;padding:0 1.1cqw;z-index:5';
el('#inside').append(replay);
let playFrame=0,deadline=0;
function stopReplay(natural){
 if(natural!==true)ShopUI.fx("xhInside");
 cancelAnimationFrame(playFrame);clearTimeout(deadline);
 film.removeEventListener('click',stopReplay);film.remove();mat=null;
 replay.disabled=false;el('#inside').inert=false
}
replay.onclick=async()=>{
 if(window.xhWelcome.busy||replay.disabled)return;
 replay.disabled=true;
 try{
  await preload;
  if(!facade.hidden){replay.disabled=false;return}
  if(!done)finish();
  mat=weave();film.style.cssText='pointer-events:auto;z-index:39;opacity:1';
  stage.appendChild(film);el('#inside').inert=true;
  film.addEventListener('click',stopReplay);
  ShopUI.fx('xhReplay');
  const start=performance.now();
  function advance(now){
   const t=Math.max(0,(now-start)/1000);
   if(t>=duration+.4){stopReplay(true);return}
   paint(t,Math.max(0,t-.4));playFrame=requestAnimationFrame(advance)
  }
  deadline=setTimeout(()=>stopReplay(true),2700);advance(start)
 }catch(e){stopReplay();ShopUI.toast('开张画面加载失败')}
};
window.addEventListener('pagehide',()=>{if(replay.disabled)stopReplay(true);ShopUI.fx('leave')});
const prepared=preload.then(()=>{
 if(done||facade.hidden)return;
 mat=weave();
 if(lesson&&lesson.textContent.includes("虾饺")&& !lesson.querySelector("canvas"))lesson.prepend(ShopUI.food(8));
 origin=performance.now();paint(0,0);facade.prepend(film);ready=true;
 if(typeof window.xhRecord==='function'){window.xhRecord(t=>{open.click();if(started!==null)started=t},draw);return}
 wake();
}).catch(e=>{console.warn('门面使用静态画稿',e);finish()});
})();
