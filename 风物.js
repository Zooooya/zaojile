// Independent foreground and distance layers. All paths use the illustration grid.
(() => {
'use strict';
const {sin,cos,PI,pow,floor,abs,sqrt,max,min}=Math, TAU=2*PI;
const clamp=x=>min(1,max(0,x)), unit=x=>x-floor(x);
function random(seed){
  return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
}
const paint=(c,col)=>{c.fillStyle=col;c.fill()};
const line=(c,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke()};
const sprites=[];
function craft(w,h,recipe){
  const tile=document.createElement('canvas');tile.width=w;tile.height=h;
  const c=tile.getContext('2d');recipe(c);return tile;
}
// Soft light, cached once to avoid per-frame canvas filters on Retina displays.
function radial(w,h,stops){
  return craft(w,h,c=>{
    c.scale(w/2,h/2);c.translate(1,1);const g=c.createRadialGradient(0,0,0,0,0,1);
    stops.forEach(([at,color])=>g.addColorStop(at,color));c.fillStyle=g;c.fillRect(-1,-1,2,2);
  });
}
const goldLight=radial(192,192,[[0,'#fffdd4'],[.18,'#fff89dd9'],[.42,'#ffbc39a0'],[.74,'#ff95222f'],[1,'#ff810000']]);
const porcelain=radial(360,200,[[0,'#fffce9ff'],[.38,'#fffbebdd'],[.68,'#fffaefa6'],[1,'#fffcf000']]);
function stamp(c,img,x,y,w,h,opacity){
  if(opacity<=.001)return;
  const a=c.globalAlpha;c.globalAlpha=a*clamp(opacity);
  c.drawImage(img,x-w*.5,y-h*.5,w,h);c.globalAlpha=a;
}
function glow(c,x,y,r,a){stamp(c,goldLight,x,y,r*2,r*2,a)}
function shine(c,x,y,r,a,rot=0){
  if(a<.02)return;
  glow(c,x,y,r*2.6,a*.8);c.save(); c.globalAlpha*=clamp(a);
  c.translate(x,y);c.rotate(rot);
  c.beginPath();c.moveTo(0,-r*1.32);
  for(let i=0;i<4;i++){c.quadraticCurveTo(.09*r,-.08*r,(i%2?1.32:1)*r,0);c.rotate(PI/2)}
  paint(c,'#fffef0');c.restore();
}
// Long cloud scrolls: distant transparent washes, fine contour strokes, and dry brush flecks.
function makeCloud(seed){
  const rng=random(seed);
  return craft(1100,320,c=>{
    c.lineCap='round';
    stamp(c,porcelain,543,172,1050,229,.71);
    const puffs=[[110,184,75],[191,155,74],[255,149,105],[346,137,107],[411,107,95],[492,102,141],[589,138,101],[642,150,72],[706,174,64],[752,166,101],[823,163,70],[913,180,83]];
    for(const [x,y0,r0] of puffs){
      const r=r0*(.84+.33*rng()),y=y0+30*rng(),h=r*(.51+.28*rng());
      stamp(c,porcelain,x,y+17,2.8*r,2.8*h,.8);
      const g=c.createLinearGradient(x,y-h,x,y+h);
      g.addColorStop(0,'#fffef1f0');g.addColorStop(.34,'#fff9e9cb');g.addColorStop(.67,'#ffe5c87c');g.addColorStop(1,'#ffe2c100');
      c.beginPath();c.moveTo(x-r,y+7);c.bezierCurveTo(x-.94*r,y-h*.66,x-.55*r,y-h*1.08,x-.07*r,y-h);
      c.bezierCurveTo(x+.47*r,y-h*1.17,x+.9*r,y-h*.49,x+r,y);
      c.quadraticCurveTo(x,y+1.8*h,x-r,y+7);paint(c,g);
      for(let i=0;i<10;i++){
        const theta=3.39+2.18*rng(), extent=.12+.68*rng(),lift=rng()*15;
        c.beginPath();c.ellipse(x,y+lift,r*(.96+.09*rng()),h,0,theta,theta+extent);
        line(c,i%3===0?'#efad536a':'#fffefaac',.8+3*rng());
      }
    }
    for(const [x,y,r] of [[330,151,32],[577,122,42],[849,184,23]]){
      c.beginPath();c.moveTo(x-5*r,y+.2*r);
      c.bezierCurveTo(x-1.5*r,y+r,x-1.5*r,y-.98*r,x,y-r);
      c.bezierCurveTo(x+1.38*r,y-r,x+1.04*r,y+.61*r,x+.13*r,y+.56*r);
      c.bezierCurveTo(x-.56*r,y+.53*r,x-.44*r,y-.48*r,x+.12*r,y-.23*r);
      c.bezierCurveTo(x+.32*r,y-.12*r,x+.17*r,y+.14*r,x+.08*r,y+.02*r);
      line(c,'#fff6d9db',5);line(c,'#eaa241aa',1.3);
    }
    for(let i=0;i<24;i++){
      const x=rng()*704,y=177+rng()*55,w=110+rng()*240;
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+w*.45,y+41,x+w*.6,y-34,x+w,y+rng()*18);
      c.bezierCurveTo(x+w*.59,y-25,x+w*.42,y+45,x,y);paint(c,i%4===1?'#ffd39160':'#fffdf3b3');
    }
    for(let i=0;i<2100;i++){
      const x=40+rng()*945,y=114+rng()*98;
      c.fillStyle=i%2?'#f7cc9133':'#fffff74e';c.fillRect(x,y,1+rng()*3,.6+rng()*2);
    }
    c.globalCompositeOperation='destination-in';
    const fade=c.createLinearGradient(0,0,1099,0);
    [[0,0],[.21,1],[.72,1],[1,0]].forEach(([s,a])=>fade.addColorStop(s,'rgba(255,255,255,'+a+')'));
    c.fillStyle=fade;c.fillRect(0,0,1100,320);
  });
}
function mist(c,t,lean,depth){
  if(!sprites.length)sprites.push(makeCloud(47),makeCloud(32));
  const long=(i,x,y,w,a,flip=1)=>{
    c.save(); c.translate(x,y);c.scale(flip,1);stamp(c,sprites[i],0,0,w,w*.29,a);c.restore();
  };
  if(depth===0){
    long(0,720+sin(.31*t)*77+lean*6,205-sin(.49*t)*8,346,.52);
    long(1,1340+sin(.46*t+.35)*75+lean*11,395+8*sin(.48*t),409,.58,-1);
    long(0,66+63*sin(.52*t-.28)+lean*10,424+8*cos(.5*t),471,.7);
    long(1,150+57*sin(.4*t+1.35),272+5*sin(t*.6),275,.48,-1);
    return;
  }
  long(1,293+sin(t*.42)*74+lean*19,735+13*cos(.64*t),609,.76);
  long(0,1389+sin(.47*t+2)*43+lean*16,735+8*sin(t*.65),445,.71,-1);
  long(0,948+sin(t*.46+.92)*41+lean*15,903+6*cos(.71*t),329,.49,-1);
  long(1,378+sin(.37*t)*77+lean*18,892+7*sin(.72*t),382,.68);
  const intro=pow(1-clamp(t/2.05),2.25);
  if(intro>0){
    stamp(c,porcelain,776,488,1440,885,intro*.72);
    long(0,176+425*intro,732-243*intro,1326,intro*.93);
    long(1,1466-401*intro,693-288*intro,1256,intro*.9,-1);
    long(1,55+340*intro,333-94*intro,947,intro*.87);
    long(0,1410-375*intro,785-107*intro,1090,intro*.89,-1);
  }
}
// A small flock banks and glides across the open gap between the peaks.
function swifts(c,t){
  for(let k=0;k<5;k++){
    const phase=unit((t+3.4-.46*k)/12.8), u=phase*1.29;
    if(u>=1)continue;
    const x=948-382*u,y=166-68*sin(3.1*u)-49*u+14*sin(u*6.2+k*.36)+[0,-22,13,-16,26][k];
    const a=clamp(u*7)*clamp((1-u)*7);
    const size=[1,.71,.85,.56,.47][k]*(.56+.52*sin(3.14*u));
    const glide=clamp(1.45+2*sin(t*2.4-.6*k));
    const wing=.22+.93*glide*sin(t*(17+.3*k)+k*7)+.17*sin(t*2.3+k);
    c.save();c.globalAlpha=.81*a; c.translate(x,y+1.1*wing); c.scale(size,size);c.rotate(.16+.21*cos(u*5));
    const flight=(side,col)=>{
      const tip=side*(12+6*cos(wing)),h=-wing*13-1.7*side;
      c.beginPath();c.moveTo(-4,0);c.quadraticCurveTo(tip*.38-2,-6-6*wing,tip,h);
      c.quadraticCurveTo(tip*.41,-1.9-6*wing,2,1);paint(c,col);
    };
    flight(-1,'#5e8276');
    c.beginPath();c.moveTo(-9,0);c.lineTo(-5,-1.3);c.bezierCurveTo(-4,-4,0,-2,4,0);c.lineTo(11,0);
    c.lineTo(6,2);c.lineTo(9,5);c.lineTo(2,2);c.quadraticCurveTo(-4,3,-6,.6);paint(c,'#204d48');
    flight(1,'#1e4342');c.restore();
  }
}
const rng=random(8367);
// Kapok petals leave the two flower branches. The curled face turns edge-on and catches the sun.
const flowers=Array.from({length:24},(_,n)=>({
  side:n%2===0?1:-1,phase:rng(),period:5.4+4.5*rng(),seed:rng()*TAU,near:n<7, speed:2.35+rng()*2.4,
  scale:n<7?.89+.37*rng():.28+.47*rng(),length:154+190*rng(),rise:45+105*rng()
}));
function petal(c,x,y,size,turn,angle,alpha){
  const front=cos(turn), tilt=sin(turn);
  c.save();c.globalAlpha*=clamp(alpha);
  c.translate(x,y);c.rotate(angle);
  c.scale(size,size*(.17+.83*abs(front)));c.transform(1,.26*tilt,.16*tilt,1,0,0);
  const g=c.createLinearGradient(-10,6,9,-5);
  g.addColorStop(0,front>0?'#9e2413':'#cc4317');g.addColorStop(.43,front>0?'#f63717':'#ff7141');g.addColorStop(.84,'#ff9560');g.addColorStop(1,'#ffed9f');
  c.beginPath();c.moveTo(-12,1);c.bezierCurveTo(-6,-3,1,-10,8,-7);c.bezierCurveTo(15,-5,12,-1,10,0);
  c.bezierCurveTo(14,7,3,9,-3,5);c.quadraticCurveTo(-8,1,-12,1);paint(c,g);line(c,'#b74219aa',.58);
  c.beginPath();c.moveTo(-11,1);c.quadraticCurveTo(3,-2,10,-6);c.quadraticCurveTo(3,.8,-11,1);paint(c,'#ffeb9ec7');
  c.beginPath();c.moveTo(-10,1);c.quadraticCurveTo(3,4,9,0);line(c,'#b52d18ad',.8);c.restore();
}
function petals(c,t,lean,px,py){
  for(const p of flowers){
    const {side,seed,near}=p, s=unit(t/p.period+p.phase), drift=sin(t*1.8+seed);
    let x=(side===1?68:1479)+side*(p.length*s+47*drift*(.15+s)+17*sin(t*3.15+seed)*s)+lean*19*p.scale;
    let y=(side===1?511:674)+s*s*(side===1?530:399)-sin(s*4.2)*p.rise+18*cos(t*1.72+seed);
    if(y>1048)continue;
    if(side===-1&&x<1342&&y>795)continue;
    const d=Math.hypot(px-x,py-y),sway=clamp(1-d/148);
    // Pass behind the printed inset and credit, avoiding hard seams.
    const clear=side<0?
      clamp(max(x-1342,795-y)/44)*clamp(max(x-1401,y-618,515-y)/23):
      clamp(max(534-x,936-y)/45);
    const alpha=clamp(s*8)*clamp((1-s)*6)*(near?.99:.88)*clear;
    petal(c,x+35*sway*drift,y-48*sway,p.scale*(.87+.31*s),seed+t*p.speed+2*sway,
      side*.85+drift*1.13+1.02*sin(seed+2.45*t),alpha);
  }
}
window.inkWeather={mist,swifts,petals,petal,glow,shine,stamp,porcelain};
})();
