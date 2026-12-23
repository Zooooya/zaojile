// Controller for the cover only. No bitmap resampling, camera shake or movement of hit areas.
(() => {
'use strict';
const {cos,sin,pow,min,max,PI,exp,hypot,sqrt}=Math;
const {mist,swifts,petals,petal,glow,shine,stamp,porcelain}=window.inkWeather;
const el=id=>document.getElementById(id),map=el('map'),canvas=el('weather'),gd=el('guangdong');
const ctx=canvas.getContext('2d',{alpha:true}), quietMotion=matchMedia('(prefers-reduced-motion: reduce)');
const hover=matchMedia('(hover:hover) and (pointer:fine)');
const clamp=x=>min(1,max(0,x)), unit=x=>x-Math.floor(x);
let px=-2000,py=-2000,lean=0,near=0,lift=0,hot=0,tap=-100,flutter=-100,manual=false;
let raf=0,last=null,time=0,gone=false,active=false,ready=false,shiftX=0,shiftY=0;
const route=[[1020,686],[1033,673],[1044,665],[1058,661],[1072,651],[1088,643],[1104,640],[1121,638],[1138,631],[1150,624],[1162,613],[1177,598]];
// Stroke along the gold filigree and softly reflect the light in the shop windows.
function southernLights(c,t,h,travel){
  const {base,rise,pulse,path,label}=travel,delta=base-rise;
  if(!pulse)return;
  c.save();c.translate(0,delta);c.globalAlpha=pulse;
  // Project the warm window lights with the same oblique rotation as the wooden plate.
  const a=travel.tilt||0;
  c.translate(921,710);c.transform(1, .206*a, 0, 1+.921*a, 0, 0);c.translate(-921,-710);
  const breathe=.5-.5*cos(t*2.24);
  // A small highlight travels from the coast to the tower, then hands off to the dotted trail.
  const coast=clamp((travel.elapsed-.25)/.68);
  if(coast>0&&coast<1){
    const x=815+coast*194,y=787-96*coast-8*sin(PI*coast);
    const blink=sin(PI*coast)**2;
    glow(c,x,y,49,blink*.82);shine(c,x,y,10*blink,.91*blink,.08);
  }
  c.save();c.globalCompositeOperation='screen';
  stamp(c,porcelain,936,765,236,67,.075+.06*breathe+.12*h);
  glow(c,907,729,115,.13+.19*breathe+.22*h);
  glow(c,967,663,65,.12+.16*breathe+.18*h);
  for(let i=0;i<3;i++){
    const phase=unit(t*.22+i*.28);
    const x=965,y=699-phase*77;
    glow(c,x,y,10+3*breathe,.58*pow(sin(phase*PI),2));
  }
  for(const [x,y] of [[864,709],[883,709],[911,699],[925,699],[930,730],[881,730]]){
    glow(c,x,y,8,.34+.2*sin(t*2+x)+h*.32);
  }
  for(let i=0;i<29;i++){
    const s=unit(i*.6133+t*(.186+.022*(i%8)));
    const x=802+211*unit(i*.386)+11*sin(s*6.28+i*4.85),y=847-73*unit(i*.386)-87*s-17*unit(i*.548);
    const a=pow(sin(PI*s),2)*(.6+.36*cos(3.7*t+i*45.8));
    if(i%5===0)shine(c,x,y,4+h*2,a);
    else glow(c,x,y,2+i%4,a*.77);
  }
  c.restore();
  // Ripple from the illuminated Guangzhou landmark. The wave is projected onto the plane.
  for(let k=0;k<2;k++){
    const s=unit(.36*t+.5*k),a=sin(PI*s);
    c.save();c.translate(913,731);c.rotate(-.32);
    c.globalAlpha=pulse*(.5+h*.38)*a*a; c.beginPath();c.ellipse(0,0,54+s*86,15+s*34,0,.05,PI*.94);
    c.strokeStyle='#fff8ac';c.lineWidth=2.1-s;c.stroke();
    c.globalAlpha*=.55;c.strokeStyle='#ffb021';c.lineWidth=4;c.stroke();c.restore();
  }
  if(h>.002)shine(c,964,612,12,h,.21);
  c.restore();
  c.save();
  const pos=path<1?path:unit((t+.29)/3.47)*1.38;
  for(let i=0;i<route.length;i++){
    const u=i/(route.length-1);
    const x=route[i][0],y=route[i][1]+delta*(1-u);
    const vis=clamp(11*path-i+1)*path;
    if(!vis)continue;
    const flash=exp(-pow((pos-u)*9,2));
    c.globalAlpha=vis;
    glow(c,x,y,12+flash*8+h*3,.8);
    c.beginPath();c.arc(x,y,3.3+flash*1.6,0,2*PI);c.fillStyle='#fffee1';c.fill();
    if(flash>.25)shine(c,x,y,13+4*h,flash*.92,.2);
  }
  c.restore();
  if(label<=0)return;
  c.save();c.globalAlpha=label;
  const sweep=unit((t+.89)*.237),L=sin(sweep*PI);
  glow(c,1268,525,79,.09+.16*breathe+.18*h);
  glow(c,1366,610,47,.12+.22*breathe+.19*h);
  shine(c,1186+169*sweep,526,10+7*h,L*L,.18);
  shine(c,1361-166*sweep,618,7+h*5,pow(L,5),-.12);
  if(h>.002) {
    c.save();c.beginPath();
    c.moveTo(1192,529);c.lineTo(1357,529);c.quadraticCurveTo(1378,529,1383,548);
    c.bezierCurveTo(1405,557,1405,590,1383,597);c.quadraticCurveTo(1377,618,1358,617);
    c.lineTo(1190,617);c.quadraticCurveTo(1171,616,1167,597);
    c.bezierCurveTo(1145,589,1145,557,1167,548);c.quadraticCurveTo(1171,528,1192,529);c.closePath();
    c.globalAlpha=h*.81;c.lineWidth=2.8;c.strokeStyle='#fffbbb';c.stroke();c.clip();
    const w=1110+unit(t*.68)*371;
    const g=c.createLinearGradient(w-36,575,w+34,594);
    g.addColorStop(0,'#fff8b900');g.addColorStop(.51,'#fffec250');g.addColorStop(1,'#fff0c000');
    c.fillStyle=g;c.fillRect(1149,526,257,98);
    c.restore();
  }
  c.restore();
}
function illumination(c,t,opacity){
  c.save();c.globalCompositeOperation='screen';
  for(const [x,y] of [[157,884],[1391,910]]){
    const a=.57+.17*cos(2.6*t+x)+.047*sin(6*t-y);
    glow(c,x,y,65,a*.7);glow(c,x,y,24,a);glow(c,x,y+24,9,a*.65);
  }
  for(let i=0;i<22;i++){
    const s=unit(i*.381966+t*.136), x=i%2===0?90+unit(.673*i)*335:1070+unit(i*.777)*454;
    const y=933-(i%2)*186-255*s;
    glow(c,x+sin(7*s+i)*37,y,3+4*unit(i*.555),.78*sin(PI*s)**2);
  }
  c.restore();
  if(opacity<.05)return;
  c.save();c.globalAlpha=opacity;
  const q=unit(t/9.6);
  if(q<.24){
    let a=clamp(q/.24);
    shine(c,152+43*a,165+3*sin(PI*a),7,pow(sin(PI*a),2),.18);
    shine(c,416+44*a,166-3*sin(PI*a),7,pow(sin(PI*a),2),.18);
  }
  const r=unit((t+.77)/9.6);
  if(r<.265)shine(c,505+3*sin(t*2),87+45*r/.265,8,sin(PI*r/.265),.1);
  c.restore();
}
function draw(t,dt){
  const c=ctx;
  c.setTransform(canvas.width/1536,0,0,canvas.height/1024,0,0);
  c.clearRect(0,0,1536,1024);
  const [kx,ky]=window.kiteCenter(t);
  if(px>=0&&!manual){
    const hand=kiteHit(px,py)||flowerHit(px,py)?'pointer':'';
    if(map.style.cursor!==hand)map.style.cursor=hand;
  }
  const travel=window.mapTravel.tick(manual?0:dt);
  const focus=document.activeElement===gd;
  const over=focus || (px>1146&&px<1402&&py>522&&py<622) ||
     Math.abs((py-670+(px-906)*.47)/62)+Math.abs((px-906)/135)<1.2;
  const centered=px>=0?max(-1,min(1,(px-768)/768)):0;
  const approach=clamp(1-hypot(px-kx,py-ky)/175);
  // Integrate responses in seconds so that the kite behaves consistently across refresh rates.
  lean+=(centered-lean)*(1-exp(-dt*3.4));
  near+=(approach-near)*(1-exp(-dt*7));
  hot+=((over?1:0)-hot)*(1-exp(-dt*15));
  lift=near+max(0,sin(clamp((t-flutter)/1.45)*PI))*1.45;
  mist(c,t,lean,0); swifts(c,t);
  c.save();c.translate(0,travel.base);
  window.paintLandmarks(c,t,px,py-travel.base);c.restore();
  southernLights(c,t,hot,travel);
  const x=travel.elapsed;
  if(x>0&&x<1.46){
    const bright=sin(PI*x/1.46);
    stamp(c,porcelain,202+310*bright,213,810,304,.36*bright*bright);
    stamp(c,porcelain,930+160*bright,851,887,197,.44*bright*bright);
    const phase=clamp((x-.36)/.88),energy=sin(PI*phase);
    for(let i=0;i<16;i++){
      const u=i/15,rr=u*5.13+phase*.43;
      shine(c,913+cos(rr)*138*(.45+phase),724+travel.base-travel.rise+sin(rr)*70-68*phase,
        2+6*unit(i*.74),energy*(.58+.42*cos(t*6+i)));
    }
  }
  mist(c,t,lean,1);
  illumination(c,t,1-travel.alpha);
  window.drawPaperKite(c,t,lean,lift);
  petals(c,t,lean,px,py);
  if(t-tap<1.28){
    const s=clamp((t-tap)/1.28);
    for(let j=0;j<11;j++){
      const a=j*2.4,u=sin(a),v=cos(a),dst=(70+13*(j%5))*(1-(1-s)**2);
      const x=shiftX+u*dst+18*sin(t*3+j)*s,y=shiftY+v*dst+90*s*s-62*s;
      if(j%2)petal(c,x,y,.68,s*9+j,a+4*s,(1-s)**.72);
      else shine(c,x,y,6+3*sin(a),sin(PI*sqrt(s)));
    }
  }
}
function resize(){
  const b=map.getBoundingClientRect();
  if(!b.width)return;
  const w=min(3072,Math.round(b.width*min(3,window.devicePixelRatio||1)));
  if(w>0&&w!==canvas.width){canvas.width=w;canvas.height=Math.round(w/1.5)}
}
let needsResize=false;
function frame(now){
  raf=0;if(!active)return;
  const dt=last===null?0:min(.08,(now-last)/1000);
  last=now;time+=dt;
  if(needsResize){needsResize=false;resize()}
  draw(time,dt);raf=requestAnimationFrame(frame);
}
function point(x,y){px=x;py=y}
function leave(){point(-2000,-2000);map.style.cursor=''}
function coords(event){
  const box=map.getBoundingClientRect();
  return [(event.clientX-box.left)*1536/box.width,(event.clientY-box.top)*1024/box.height];
}
function kiteHit(x,y){
  const [u,v]=window.kiteCenter(time);
  return hypot((x-u-lean*12)/81,(y-v+23*lift)/54)<1;
}
function sync(){
  if(manual)return;
  const run=!document.documentElement.classList.contains('kindling')&&ready&&!gone&&!document.hidden&&!map.hidden&&!quietMotion.matches;
  if(active!==run){
    active=run;last=null;
    if(run){resize();raf=requestAnimationFrame(frame)}
    else {cancelAnimationFrame(raf);raf=0;leave();lean=near=hot=0}
  }
  canvas.hidden=quietMotion.matches;
}
map.addEventListener('pointermove',e=>{
  if(!active||!hover.matches||e.pointerType==='touch')return;
  point(...coords(e));
});
map.addEventListener('pointerleave',leave);
function flowerHit(x,y){
  return (x<163&&y>460&&y<608)||(x>1424&&y>625&&y<756);
}
function touchArt(x,y){
  if(kiteHit(x,y)){
    if(time-flutter>.45){flutter=time;if(!manual)window.zaoSound('kite')}
  }else if(flowerHit(x,y)){
    shiftX=x;shiftY=y;tap=time;if(!manual)window.zaoSound('leaf');
  }
}
map.addEventListener('click',e=>{
  if(e.target!==map)return;
  const [x,y]=coords(e);
  if(active&&(kiteHit(x,y)||flowerHit(x,y)))touchArt(x,y);
  else if(location.hash!=='#map'&&location.hash!=='#atlas'){
    if(window.mapTravel.depth===0){refocus=false;window.zaoSound('start')||chime([392,523.25]);location.hash='map'}
  }
});
addEventListener('blur',leave);
addEventListener('pagehide',()=>{gone=true;sync()});
addEventListener('pageshow',()=>{gone=false;sync()});
document.addEventListener('visibilitychange',sync);
quietMotion.addEventListener('change',sync);
new ResizeObserver(()=>{if(active)needsResize=true}).observe(map);
const art=map.querySelector('img');
const boot=()=>{ready=true;sync()};
if(art.complete)boot();else art.addEventListener('load',boot,{once:true});
window.coverScene={
  sync,
  point,
  tap(x,y){if(manual)touchArt(x,y)},
  get kiteTime(){return flutter},get blossomTime(){return tap},
  // The bundled offline review tool can advance the same renderer without a visible window.
  seek(t){
    if(!manual){manual=true;cancelAnimationFrame(raf);raf=0;active=false;resize();canvas.hidden=false}
    const dt=max(0,min(.08,t-time));time=t;
    mapTravel.seek(Math.max(0,t-3.4));draw(t,dt);
  },
  get running(){return active},get elapsed(){return time}
};
})();
