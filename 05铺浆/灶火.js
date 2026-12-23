(() => {
'use strict';
const {cos,sin,PI,max,min,abs,exp}=Math,TAU=PI*2;
const clamp=x=>min(1,max(0,x)),wrap=x=>x-Math.floor(x);
const $=id=>document.getElementById(id);
const sign=document.createElement('canvas');sign.width=sign.height=96;
const soft=sign.getContext('2d'),g=soft.createRadialGradient(48,48,0,48,48,47);
g.addColorStop(0,'#ffffd2');g.addColorStop(.23,'#ffd965dd');g.addColorStop(.56,'#ffb22267');g.addColorStop(1,'#ff9e0000');soft.fillStyle=g;soft.fillRect(0,0,96,96);
const fog=document.createElement('canvas');fog.width=fog.height=120;
const brush=fog.getContext('2d'),white=brush.createRadialGradient(60,60,2,60,60,59);
white.addColorStop(0,'#fffef2cc');white.addColorStop(.57,'#fff9e36c');white.addColorStop(1,'#fff8ec00');brush.fillStyle=white;brush.fillRect(0,0,120,120);
function glow(c,x,y,r,a=1){
  const alpha=c.globalAlpha;c.globalAlpha=alpha*clamp(a);
  c.drawImage(sign,x-r,y-r,2*r,2*r);c.globalAlpha=alpha;
}
function sparkle(c,x,y,r,a=1,rot=0){
  if(a<.01||r<.05)return;
  c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=clamp(a);glow(c,0,0,r*1.9,.78);
  c.beginPath();c.moveTo(0,-r);
  for(let k=0;k<4;k++){c.quadraticCurveTo(r*.08,-r*.08,r,0);c.rotate(PI*.5)}
  c.fillStyle='#fffccc';c.fill();c.lineWidth=.9;c.strokeStyle='#ffac19';c.stroke();c.restore()
}
function star(c,x,y,r){
  c.save();c.translate(x,y);glow(c,0,0,r*1.76,.94);c.beginPath();
  for(let k=0;k<10;k++){
    const a=TAU*k*.1,rad=k%2?r*.53:r;
    c.lineTo(sin(a)*rad,-cos(a)*rad);
  }
  c.closePath();c.lineJoin='round';
  const grad=c.createLinearGradient(0,-r,0,r);grad.addColorStop(0,'#ffffbf');grad.addColorStop(.42,'#ffea3d');grad.addColorStop(.78,'#ffbc04');grad.addColorStop(1,'#ff8022');
  c.fillStyle=grad;c.fill();c.lineWidth=2;c.strokeStyle='#9c4407';c.stroke();c.restore();
}
function room(c,t){
  // Rising wisps drift out of the steaming cabinet into the window light.
  for(let col=0;col<3;col++)for(let j=0;j<17;j++){
    const p=wrap(j/17+t*(.37+.026*col));
    const a=t*1.7-6*p+2.7*col;
    const x=[424,927,1078][col]+(11+18*p)*sin(a)+p*19*cos(1.82*a);
    const y=[416,353,479][col]-[244,191,210][col]*p,r=(6+26*p)*(1+.18*cos(t-j));
    c.globalAlpha=sin(p*PI)**1.4*(col===2?.065:.094);
    c.drawImage(fog,x-r,y-r*1.3,r*2,r*2.6);
  }
  c.globalAlpha=1;
  for(let j=0;j<20;j++){
    const q=wrap(j*.578+t*(.089+.019*(j%4))),x=125+1180*wrap(j*.3357)+sin(j+q*5.3)*45,y=584-406*q;
    glow(c,x,y,3+4.5*wrap(j*.32),.84*sin(PI*q)**2)
  }
}
function pour(c,t){
  // Run highlights from the lip of the ladle down to the concentric ripples on the cloth.
  c.save();c.lineCap='round';
  for(let j=0;j<5;j++){
    const s=wrap(t*1.72+j*.21),x=754+29*(1-s)**2+(j%4-1.5)*(6-3*s),y=557+136*s;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-4*(1-s),y+6,x-6*(1-s),y+12);
    c.lineWidth=1+j%3;c.strokeStyle='#fffef1';c.globalAlpha=.72*sin(PI*s);c.stroke();
  }
  for(let i=0;i<4;i++){
    const s=wrap(t*.863+i/4),w=13+s*139;
    c.save();c.translate(753,697);c.scale(w,w*.269);c.rotate(t*.74+i*.72);
    for(let n=0;n<3;n++){
      c.beginPath();c.arc(0,0,1,n*2.1,n*2.1+.96);
      c.strokeStyle='#fffffa';c.lineWidth=(2.6-s)/w;c.globalAlpha=sin(s*PI)*.92;c.stroke()
    }
    c.restore()
  }
  c.restore();
  for(const [x,y,n] of [[691,624,0],[716,598,1],[847,648,2]]){
    const q=.5+.5*cos(t*4+n*2.1);sparkle(c,x,y,12+10*q,.26+q*.74);
  }
  const turn=sin(4*t);
  glow(c,turn>0?823:714,817,18,.8*turn*turn);
}
function arrow(c,x,y,angle,t){
  c.save();c.translate(x,y);c.rotate(angle);
  c.translate(7*sin(5*t),0);
  c.beginPath();c.moveTo(-36,-3.5);c.lineTo(12,-3.5);c.lineTo(9,-13);c.lineTo(34,0);c.lineTo(9,13);c.lineTo(12,3.5);c.lineTo(-36,3.5);c.closePath();
  c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#fff7d8';c.stroke();c.fillStyle='#e9900b';c.fill();c.strokeStyle='#b06003';c.lineWidth=1;c.stroke();c.restore();
}
let prior=-1;
function expression(c,state,t){
  const {finishAt,nearAt,starAt,liftAt,effort,worry,active,ready,stars,reduce}=state;
  const elapsed=t-finishAt,fresh=t-liftAt,score=t-starAt,tip=t-nearAt;
  let n=0,bob=0,tilt=0;
  if(finishAt>=0){
    n=elapsed<.22?4:elapsed<.56?8:elapsed<.83?5:elapsed<1.14?6:elapsed<1.72?7:elapsed<2.4?5:elapsed%4<.24?6:5;
    bob=-16*sin(PI*clamp(elapsed/.55));tilt=-6*sin(PI*clamp((elapsed-.53)/.69));
  }else if(ready){n=wrap(t*.44)>.86?7:8}
  else if(worry){n=tip<.39?3:2;tilt=2.6*sin(t*18)}
  else if(liftAt>=0&&fresh<.33){n=3;bob=-10*sin(PI*fresh/.33)}
  else if(stars>0&&score<.74){n=score<.24?8:5;bob=-9*sin(PI*score/.74)}
  else if(liftAt>=0&&!active)n=4;
  else if(effort>.3)n=0;
  if(n!==7&&n!==6&&n!==8&&wrap((t+.61)/3.67)<.036&&!reduce)n=1;
  if(reduce){n=finishAt>=0?5:ready?8:worry?2:0;tilt=bob=0}
  if(prior!==n){
    const f=$('face').getContext('2d');f.clearRect(0,0,384,408);
    f.drawImage($('portraits'),...window.chefFrame(window.chefID,n),0,0,384,408);
    prior=n;$('avatar').dataset.frame=n;
  }
  $('avatar').style.transform=reduce?'none':'translateY('+(bob+3*sin(2.75*t))+'px) rotate('+(tilt+.94*cos(1.87*t))+'deg)';
  if(n===6||n===7||n===8){
    sparkle(c,235,291,18+3*sin(4*t),.9,.14);sparkle(c,255,254,11,.9);sparkle(c,419,372,13,.97,-.2)
  }
  if(n===3){
    c.save();c.lineWidth=5;c.strokeStyle='#ffbf38';c.lineCap='round';c.translate(251,249);
    for(let i=0;i<3;i++){c.rotate(.57);c.beginPath();c.moveTo(-15,0);c.lineTo(-32,0);c.stroke()}c.restore();
  }
}
window.stagePaint=(state,t)=>{
  const c=$('fx').getContext('2d');
  c.clearRect(0,0,1536,1024);
  const u=state.reduce?.28:t;
  room(c,u);
  if(state.liftAt<0)pour(c,u);
  expression(c,state,t);
  for(let i=0;i<state.stars;i++){
    const x=391+i*30.4,y=136,p=state.reduce?1:clamp((t-state.earned[i])/.54);
    star(c,x,y,15.4+sin(PI*p)*7);
    if(p<1)for(let j=0;j<7;j++){
      const a=j*TAU/7,r=15+37*p;
      sparkle(c,x+r*cos(a),y+r*sin(a),6*(1-p),sin(p*PI));
    }
  }
  if(state.liftAt>=0&&state.finishAt<0){
    if(!state.ready&&t-state.liftAt>.55&&(!state.active||state.effort<.22||state.worry)){
      const d=state.hintAngle;
      const x=764+cos(d)*207,y=634+sin(d)*91+59*(1-state.up);
      arrow(c,x,y,d,u);
    }
    if(state.ready)for(let j=0;j<5;j++){
      sparkle(c,409+j*173,635+72*cos(j*3.67)+46*(1-state.up),14,.62+.36*sin(j*1.54+3*u))
    }
  }
  if(state.finishAt>=0){
    const dt=t-state.finishAt;
    if(dt<1.76&&!state.reduce)for(let k=0;k<41;k++){
      const s=clamp(dt/1.76-.12*wrap(k*.318)),q=wrap(.618*k),p=wrap(k*.352);
      const x=762+(q-.5)*(610+770*(1-(1-s)**3)),y=703-(285+670*p)*s+720*s*s;
      sparkle(c,x,y,5+11*q,clamp(s*10)*clamp((.95-s)*3),s*4+k)
    }
    for(let i=0;i<4;i++)sparkle(c,[361,1114,564,1195][i],[648,605,789,748][i],15+4*cos(3*u+i),.74+.25*sin(3*u+2*i))
  }
};
})();
