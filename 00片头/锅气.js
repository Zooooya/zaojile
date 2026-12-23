// 《灶急了！》固定片头。舞台 1536×1024，陶炉使用 550×550 局部坐标。
// 茶市绘景和舞台分层，题字沿用游戏原画。
(() => {
'use strict';
if(!document.documentElement.classList.contains('kindling'))return;
const {PI,sin,cos,abs,min,max,pow,floor,exp,sqrt,hypot}=Math;
const clamp=n=>min(1,max(0,n)),p=(t,a,b)=>clamp((t-a)/(b-a));
const smooth=z=>z*z*(3-2*z),S=(t,a,b)=>smooth(p(t,a,b));
const bell=(t,a,b)=>sin(PI*p(t,a,b)),fract=x=>x-floor(x);
const {glow,shine,stamp,porcelain,mist}=window.inkWeather;
function circle(c,x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill();
}
function tile(w,h,fn){
  const x=document.createElement('canvas');x.width=w;x.height=h;
  fn(x.getContext('2d'));return x;
}
function wash(color){
  return tile(384,384,c=>{
    const g=c.createRadialGradient(192,192,0,192,192,192);
    for(const [at,a] of [[0,'f0'],[.29,'b0'],[.58,'45'],[.81,'0b'],[1,'00']])g.addColorStop(at,color+a);
    c.fillStyle=g;c.fillRect(0,0,384,384);
  });
}
function cloud(seed){
  // A billow has bright, backlit scallops and a thin outline of powdered gold.
  return tile(620,440,c=>{
    c.translate(310,210);c.lineCap='round';
    stamp(c,porcelain,0,14,610,420,.74);
    for(let i=0;i<12;i++){
      let a=PI*2*i/12,u=sin(21*i+seed),x=146*cos(a),y=75*sin(a),r=78+32*u;
      c.beginPath();c.ellipse(x,y,r,r*.82,0,0,2*PI);
      const g=c.createLinearGradient(0,y-r,0,y+r);
      g.addColorStop(0,'#fffefa');g.addColorStop(.6,'#fff9e8d1');g.addColorStop(1,'#ffe4bf20');
      c.fillStyle=g;c.fill();
      if(sin(a)<.2){
        c.beginPath();c.ellipse(x,y,r,r*.82,0,3.32+.31*u,4.88+.43*u);
        c.strokeStyle='#e8aa4361';c.lineWidth=2.1;c.stroke();
      }
    }
    stamp(c,porcelain,0,-4,500,328,1);stamp(c,porcelain,-10,22,490,330,.95);
    c.beginPath();c.moveTo(-240,53);c.bezierCurveTo(-80,103,-49,-56,36,-66);
    c.bezierCurveTo(148,-75,127,45,63,37);c.bezierCurveTo(17,30,66,-35,74,-7);
    c.lineWidth=6;c.strokeStyle='#ffffeff0';c.stroke();c.lineWidth=1.9;c.strokeStyle='#eba44f6a';c.stroke();
  });
}
// Pre-render only once. The five silhouettes and the stamp are the actual cover paths.
function engrave(d,i){
  const [x,y,w,h]=[[76,29,191,132],[261,26,111,116],[359,32,98,114],[462,29,49,76],[448,103,34,34],[504,85,40,48]][i];
  const img=tile(w*5,h*5,c=>{
    c.scale(5,5);c.translate(-x,-y);
    const path=new Path2D(d),g=c.createLinearGradient(160,22,177,148);
    for(const [a,col] of [[0,'#064f41'],[.24,'#076155'],[.55,'#075448'],[.85,'#126954'],[1,'#387e62']])g.addColorStop(a,col);
    c.fillStyle=i===5?'#d94923':g;c.fill(path,'evenodd');
    c.globalCompositeOperation='source-atop';
    for(let k=0;k<w*h*.76;k++){
      const a=fract(k*.759823),b=fract(sin(k*1.893)*2974);
      c.fillStyle=k%3?'#bfc88c20':'#fff9cf25';c.fillRect(x+w*a,y+h*b,.14+.91*b,.2+.33*a);
    }
  });
  return {img,x,y,w,h};
}
function renderer(canvas,art,ink){
  const c=canvas.getContext('2d'), letters=ink.map(engrave);
  const morning=window.marketMorning(art.market);
  const lambs=window.makeTableLambs();
  const shade=wash('#773507'),flame=wash('#ff9828'),sun=wash('#ffe096'),smoke=[cloud(3),cloud(6),cloud(25)];
  const shadow=(x,y,w,h,a)=>stamp(c,shade,x,y,w,h,a);
  function fire(t){
    const hot=S(t,.035,.30),rush=S(t,.71,1.72)*(1-S(t,1.87,2.37));
    const amount=hot*(.87+.13*sin(17*t)+.045*cos(31*t)+rush*.32);
    c.save();c.translate(0,149);
    c.beginPath();c.ellipse(0,0,57,25,0,0,PI*2);c.clip();
    c.fillStyle='#602303';c.fillRect(-64,-35,128,70);
    stamp(c,flame,0,21,175,101,.30+.7*amount);
    for(let j=0;j<2;j++)for(let i=-2;i<=2;i++){
      let f=1-abs(i)*.24,h=(44+8*sin(t*15+i*2)+8*cos(t*21-i*4))*amount*f+3;
      let sway=8*sin(t*10+i*7)+4*cos(t*25+i*3);
      let x=i*18+3*cos(t*5+i);
      c.save();c.translate(x,24);c.scale(1-j*.36,1-j*.29);
      const lean=6.4*sin(t*11.2+i+.6)+2.4*sin(25*t+i);
      c.beginPath();c.moveTo(-15,5);
      c.bezierCurveTo(-20,-h*.54,lean-3,-h*.43,sway,-h);
      c.bezierCurveTo(sway+15,-h*.66,lean+6,-h*.52,lean+9,-h*.42);
      c.quadraticCurveTo(19,-h*.17,12,5);
      const amber=c.createLinearGradient(0,0,0,-h);
      amber.addColorStop(0,j?'#fffde1':'#ffe457');amber.addColorStop(1,j?'#ffeb62':'#ff6411');
      c.fillStyle=amber;c.fill();c.restore();
    }
    c.restore();
    c.save();c.globalCompositeOperation='screen';
    stamp(c,flame,0,151,224,144,amount*.66);glow(c,0,160,55,amount*.64);
    for(let side of [-1,1])for(let i=0;i<3;i++){
      glow(c,side*132*sin(.76+.219*i),109+37*cos(.76+.219*i),13,.67*amount);
    }
    stamp(c,flame,0,73,294,41,.29*amount);
    c.restore();
  }
  // Trapped vapour lifts one side first. The larger free flight follows a parabola
  // with a short opposite roll on descent, then two damped contacts.
  // 起止秒数、抬升、侧倾。第三下顶开之后逐次加快，最后扣住约 0.15 秒。
  const taps=[
    [.467,.635,10,-3.6],[.635,.783,15,5.2],[.783,.99,21,-7],
    [.99,1.16,14,5],[1.16,1.31,19,-6.4],[1.31,1.445,17,5.8],
    [1.445,1.565,19,-6.3],[1.565,1.67,12,4],
    [2.383,2.533,16,-5],[2.533,2.667,6,2]
  ];
  function lid(t){
    let lift=0,angle=0,dx=0;
    for(const [a,b,h,rot] of taps){
      if(t<a||t>=b)continue;
      const u=(t-a)/(b-a),y=4*u*(1-u);lift=h*y;angle=rot*y;
      break;
    }
    const u=p(t,1.817,2.383),q=4*u*(1-u);
    lift+=109*q;angle+=q*(14*cos(PI*(u-.14))+3.5);dx+=q*(13-19*u);
    const k=min(4,Math.round(abs(angle)*.25)),index=k===0?0:(angle>0?4+k:k);
    const correction=(angle-Math.sign(angle)*4*k)*PI/180*.962;
    c.save();c.translate(dx,-87-lift);
    c.rotate(correction);c.translate(0,87);
    c.drawImage(art.lids[index],-275,-275,550,550);c.restore();
  }
  function vapor(t){
    // 单侧冒出的热气稍迟于开缝，先往外喷，再沿锅盖两侧升起。
    const buildup=S(t,.59,1.65)*(1-S(t,1.825,1.955));
    if(buildup>0){
      for(const side of [-1,1]){
        stamp(c,porcelain,side*138,-77,82,37,.77*buildup);
        // A last pair of puffs escapes just before the lid springs free.
        for(let j=0;j<3;j++){
          const u=p(t,1.40+.07*j,1.92+.04*j);
          const drift=sin(PI*u);
          const x=side*(130+46*u+6.5*j+9*drift);
          const y=-82-(99+13*j)*u*u;
          stamp(c,porcelain,x,y,26+84*u,24+93*u,drift*.64*buildup);
        }
        for(const [a,b,h,rot] of taps){
          if(t<a||t>=b+.40||rot*side>0)continue;
          const u=(t-a)/(b-a+.40),e=1-(1-u)**2;
          const spread=35+70*u,opacity=sin(PI*u)*buildup;
          const x=side*(125+68*e+10*sin(u*6+a*13)),y=-78-99*u*u;
          stamp(c,porcelain,x,y,spread,spread*(.45+u),opacity*.75);
        }
      }
    }
    const launch=S(t,1.816,1.918)*(1-S(t,2.26,2.59));
    if(launch>0){
      stamp(c,porcelain,2,-105,307,121,.87*launch);
      for(let i=0;i<20;i++){
        const u=fract((t-1.82)*1.76+i*.317);
        const dir=i%2===0?-1:1;
        const x=dir*(86+152*u+27*sin(4*u+i)),y=-83-(64+96*fract(i*.427))*u;
        const r=(35+112*u)*(1+.16*sin(i));
        stamp(c,porcelain,x,y,r,r*1.21,launch*.95*bell(u,0,1));
      }
    }
    for(const side of [-1,1]){
      for(let j=0;j<4;j++){
        const u=fract(t*.78+.25*j+.09*side);
        const a=S(t,.35,.73)*sin(PI*u)**2*(.74+.25*sin(7*t+j));
        const x=side*(137+42*u+15*sin(6*u+side+2*t)),y=-66-171*u;
        stamp(c,porcelain,x,y,26+65*u,81+72*u,a*.92);
      }
    }
  }
  function drawStove(t){
    const travel=S(t,1.78,2.53),vanish=S(t,3.84,4.31);
    // Reframe around the two ceramic feet on the counter.
    const k=(1.366+.046*S(t,0,1)-.354*travel)*(1-.07*vanish);
    const cy=849-198*k;
    if(vanish>=1)return;
    c.save();c.globalAlpha*=1-vanish;c.translate(768,cy);c.scale(k,k);
    c.save();c.globalCompositeOperation='multiply';c.rotate(-.012);
    shadow(43,185,642,109,.48);shadow(0,191,391,62,.73);
    shadow(-74,200,89,11,.79);shadow(74,200,89,11,.79);
    c.restore();
    shadow(-76,199,96,21,.45);shadow(76,199,96,21,.45);
    stamp(c,sun,0,-112,654,418,.15+.32*bell(t,.22,2.4));
    c.drawImage(art.body,-275,-275,550,550);
    fire(t);window.stoveEyes(c,t);vapor(t);lid(t);
    for(const [x,y,start] of [[-114,-100,.28],[99,-66,.66],[-33,18,2.65],[119,-69,3.23]]){
      const a=bell(t,start,start+.35)**2;shine(c,x+14*S(t,start,start+.35),y,7*a,a*.86,t*.41);
    }
    c.restore();
  }
  function pressure(t){
    for(const side of [-1,1])for(let j=0;j<3;j++){
      const start=(side===1?1.32:1.49)+j*.028;
      const a=bell(t,start,start+.315);
      if(a<=.01)continue;
      c.save();c.translate(768+side*232,385);c.scale(side,1);
      c.rotate(j*.39-1.014);c.translate(42+27*S(t,start,start+.315),0);
      c.globalAlpha*=a;c.fillStyle=j===1?'#dd5122':'#efa11f';
      c.beginPath();c.moveTo(0,1);c.quadraticCurveTo(17,-8,42*a+8,-6);
      c.bezierCurveTo(47*a+10,0,46*a+8,9,39*a,7);c.closePath();c.fill();c.restore();
    }
  }
  function jets(t){
    // Steam follows two curved paths and unfurls into the clouds of the cover.
    for(let sign of [-1,1])for(let i=0;i<6;i++){
      const a=1.834+.047*i+(sign<0?0:.03),q=p(t,a,a+.944);
      if(q===0||q===1)continue;
      const u=1-(1-q)**2, alpha=sin(q*PI)**.76;
      const x=768+sign*(120+(228+i*33)*u),y=477+79*S(a,1.8,2.22)-(185+25*sin(i*3))*sin(u*2.2)-u*88;
      const r=(70+218*u)*(1+.28*cos(i*2.53+sign));
      c.save();c.translate(x,y);c.scale(sign,1);c.rotate(.28*sin(i*6.32+sign*1.38));stamp(c,smoke[i%3],0,0,r,.78*r,alpha*.95);c.restore();
    }
  }
  function sparks(t){
    for(let i=0;i<53;i++){
      const u=p(t,1.85+.29*fract(i*.632),2.78+.83*fract(i*.435));
      if(!u||u>=1)continue;
      const h=1-(1-u)**2,a=PI*(.074+fract(i*.618)*.852);
      const x=768+cos(a)*(325+387*fract(i*.431))*h;
      const y=517-(360+212*fract(i*.341))*h*sin(a)+178*u*u;
      c.save();c.translate(x,y);c.rotate(i+u*7);
      const opacity=sin(PI*u)**.84;
      c.globalAlpha*=opacity;
      if(i%5===1)shine(c,0,0,10,.98,.6);
      else{
        c.fillStyle=i%4===0?'#d8551e':'#e9a234';
        c.beginPath();c.ellipse(0,0,1+1.9*abs(cos(i)),3+3*abs(sin(i)),0,0,PI*2);c.fill();
      }
      c.restore();
    }
  }
  function title(t){
    if(t<2.226||t>=4.70)return;
    const move=S(t,3.89,4.57),scale=1.73-.73*move;
    const center=752-444*move,top=306-213*move-20*sin(move*PI);
    c.save();c.translate(center,top);c.scale(scale,scale);c.translate(-308,-93);
    c.globalAlpha*=1-S(t,4.59,4.70);
    for(let i=0;i<letters.length;i++){
      const {img,x,y,w,h}=letters[i],start=[2.226,2.356,2.485,2.61,2.719,2.92][i];
      const q=p(t,start,start+.37);
      if(!q)continue;
      const rise=1-(1-clamp(q*1.51))**3,settle=sin(PI*p(q,.26,.81));
      const X=x+w/2,Y=y+h/2;
      c.save();c.globalAlpha*=S(q,0,.25);
      if(i===5){
        c.translate(X,Y);const z=1+.65*(1-S(q,0,.42))-.088*bell(q,.42,.69);
        c.scale(z,z);c.rotate(-.18*(1-S(q,0,.39)));
      }else{
        const z=(.49+.51*rise)+.079*settle-.025*bell(q,.81,1);
        c.translate(X+(i===0?-13:0)*(1-rise),Y+(i>2?-28:33)*(1-rise)-5*settle);
        c.scale(z,z);c.rotate((i%2?1:-1)*.31*(1-rise));
      }
      c.drawImage(img,-w*.5,-h*.5,w,h);c.restore();
    }
    const blink=bell(t,2.92,3.46);shine(c,537,89,blink*6,blink,.25);
    c.restore();
  }
  function dissolve(t){
    if(t<=3.78||t>=4.66)return;
    for(let side of [1,-1])for(let j=0;j<5;j++){
      const u=p(t,3.78+j*.028,4.59+j*.017),x=768+side*(92+913*u**1.5)*(1-j*.092),y=709-93*j-146*u+cos(j+u*3)*94;
      const size=100+970*sin(u*2.3),a=bell(u,0,1)**.9;
      c.save();c.translate(x,y);c.scale(side,1);c.rotate(.28*sin(j*4.8+side)-.16*u);
      stamp(c,smoke[j%3],0,0,size,size*(.45+.17*sin(j)),a*.90);c.restore();
    }
  }
  return function draw(t){
    c.setTransform(canvas.width/1536,0,0,canvas.height/1024,0,0);
    c.clearRect(0,0,1536,1024);
    if(t>=4.70)return;
    const clear=S(t,4.09,4.57);
    if(clear<1){
      c.save();c.globalAlpha=1-clear;
      morning(c,t);c.restore();
      c.save();c.globalAlpha=1-clear;
      for(let i=0;i<26;i++){
        const q=fract(.16*t+i*.735),x=768+((i%2)*2-1)*(242+434*fract(.383*i)+14*sin(t*3+i));
        const y=955-q*783,r=sin(PI*q)**2;
        if(i%6)circle(c,x,y,r*1.82,'#fff0a9bf');
        else shine(c,x,y,r*5.5,r,t*.7);
      }
      drawStove(t);pressure(t);jets(t);sparks(t);
      lambs(c,t);c.restore();
    }
    dissolve(t);
    // Carry a pale wash behind the moving ink so it stays legible over the top blossoms.
    if(t>3.90 && t<4.59){
      let u=S(t,3.90,4.52), a=S(t,3.90,4.22)*(1-S(t,4.35,4.59));
      stamp(c,porcelain,641-419*u,240-144*u,1290,660,a);
      stamp(c,porcelain,350-114*u,217-104*u,812,468,a*.96);
    }
    title(t);
  };
}
window.createStoveRenderer=renderer;
})();
