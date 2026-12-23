// 西关茶市 · 所有运动以片头秒数驱动。回放、跳转取样和实机共用一套轨迹。
(() => {
  'use strict';
  if(!document.documentElement.classList.contains('kindling'))return;
  const {PI,cos,sin,exp,min,max,pow,abs}=Math;
  const sat=n=>max(0,min(1,n)),frac=n=>n-Math.floor(n);
  function S(t,a,b){const u=sat((t-a)/(b-a));return u*u*(3-2*u)}
  const {shine,stamp,porcelain,glow,petal}=window.inkWeather;
  function puffTile(){
    const tile=document.createElement('canvas');tile.width=128;tile.height=128;
    const ctx=tile.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#fffdf5ef');g.addColorStop(.3,'#fffefbbe');g.addColorStop(.77,'#fffff52e');g.addColorStop(1,'#fffeef00');
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return tile;
  }
  // Wisps follow rising parcels of hot air. Travel from the lid reaches the cup last.
  function steam(c,puff,t,x,y,h,w,phase,amount,side){
    const pulse=max(0,t-1.925-abs(768-x)/2750);
    const gust=side*sin(pulse*5.8)*exp(-3.04*pulse);
    for(let j=0;j<2;j++){
      const k=phase+j*2.52;
      for(let i=0;i<22;i++){
        const u=frac(i/22+.432*t+.47*j+phase),age=u*u;
        const drift=.62*sin(5.86*u-2.26*t+k)+.44*sin(9.1*u-4.1*t+k*.56)+.3*sin(14*u-4.55*t);
        const a=x+(j-.5)*w*.64+w*u*(.5+drift+gust*2.65);
        const b=y-h*(.74*u+.25*age);
        const radius=w*(.42+.64*u+.37*sin(PI*u)**2)*(.96+.12*cos(i));
        stamp(c,puff,a,b,radius*1.35,radius*2.3,amount*.29*(.7+.25*sin(t*2.27+5*u+k))*(1-S(u,.5,1))*S(u,0,.15));
      }
    }
  }
  function tea(c,t){
    const dt=max(0,t-2.02);
    if(dt<=0||dt>=1.5)return;
    c.save();c.beginPath();c.ellipse(1185,703,54,9.1,0,0,2*PI);c.clip();
    for(let i=0;i<3;i++){
      const u=sat((dt-i*.169)/.85);
      if(u===0||u===1)continue;
      const r=3+56*u;
      c.save();c.globalAlpha*=sin(PI*u)*(.67-.12*i);
      c.beginPath();c.ellipse(1171-7*u,704,r,r*.197,0,.11,5.92);
      c.lineWidth=1.34;c.strokeStyle='#fff4b6';c.stroke();c.restore();
    }
    c.restore();
  }
  // The swallows clear the skyline before the first brush stroke.
  function birds(c,t){
    if(t>=1.64)return;
    for(const [delay,dx,dy,k] of [[0,0,0,1], [.19,40,18,.73],[.25,74,-7,.60]]){
      const q=t-delay, u=sat((q+.40)/1.89);
      const x=1030-528*u+dx,y=185-59*sin(PI*u)+dy-36*u;
      const angle=sin(2.4*q+delay*7)*.2, flap=sin(17*q+delay*5)*(.48+.52*cos(2.55*q+.55)**2);
      c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);
      c.globalAlpha*=.67*S(u,0,.16)*(1-S(t,1.05,1.53));
      for(const side of [-1,1]){
        const v=15*flap*side;
        c.beginPath();c.moveTo(2,0);
        c.quadraticCurveTo(2,-5+v*.66,15,v+side*6);
        c.quadraticCurveTo(3,v*.56,1,2);c.closePath();
        c.fillStyle=side<0?'#5c8170':'#284d42';c.fill();
      }
      c.beginPath();c.moveTo(-11,1);c.quadraticCurveTo(-6,-4,1,-2);
      c.lineTo(13,-3);c.lineTo(8,.5);c.lineTo(15,4);c.quadraticCurveTo(2,1,-11,1);
      c.fillStyle='#405e51';c.fill();c.restore();
    }
  }
  // Each petal has a release point, an individual fall time and a landing mark.
  // The lightest petals catch the puff of steam and tumble outwards.
  const drifts=[
    [186,98,505,807,-1.39,3.94,1.12,4.4], [1292,157,1032,928,-.64,3.54,1.37,1.1],
    [1284,146,1070,731,-1.87,3.18,.72,.1], [165,128,443,729,-.64,3.4,.65,1.44],
    [319,42,517,893,.09,3.44,.81,3.9], [1348,88,1040,823,.19,3.82,.87,3.45],
    [164,97,408,748,1.94,3.21,1.24,1.62], [1190,146,983,872,2.01,3.62,.72,1.3],
    [199,50,457,724,2.21,3.34,.55,2.3], [1372,71,1103,796,2.23,2.94,1.16,1.87]
  ];
  function kapok(c,t){
    for(const [x0,y0,end,land,start,duration,k,seed] of drifts){
      if(t<start)continue;
      const u=sat((t-start)/duration),r=u*(1.29-.29*u), f=sin(u*PI);
      const side=x0>768?1:-1;
      const lift=max(0,t-1.88),gust=lift*exp(-2.65*lift);
      const drift=x0+(end-x0)*r+f*(59*sin(10*u+seed)+16*sin(18*u+seed)+side*gust*611);
      const y=y0+(land-y0)*pow(u,1.16)-f*(46*sin(6*u+seed)+gust*363);
      // Bring the petals down through the space between the handles and the crockery.
      const x=drift+S(y,475,665)*(side>0?-max(0,drift-1052+21*sin(seed+u*8)):max(0,393-drift));
      const spin=seed+u*8.47+sin(seed+7*u)*.41+gust*4;
      const angle=side*(.55+1.73*cos(9*u+seed))*f+(seed*.23-.51)*u;
      const rest=1.12+PI*Math.round((seed+8.47+sin(seed+7)*.41-1.12)/PI);
      const settle=S(u,.91,1);
      if(y>land-154){
        c.save();c.globalAlpha*=.27*S(y,land-154,land);
        c.beginPath();c.ellipse(x+6+(land-y)*.125,land+3,18*k,3.35*k,angle*.16,0,2*PI);
        c.fillStyle='#7f3513';c.fill();c.restore();
      }
      const readable=t<2.20?1:1-S(t,2.20,2.51)*S(x,289,368)*(1-S(x,1151,1242))*(1-S(y,403,492));
      petal(c,x,y,k*(.86+.52*u),spin*(1-settle)+settle*rest,angle,readable*S(t,start,start+.13)*.96);
    }
  }
  window.marketMorning=market=>{
    const lamp=window.makeMarketLantern(), puff=puffTile();
    return (c,t)=>{
      c.drawImage(market,0,0,1536,1024);
      // Morning sun, anchored to the opening between the arcades.
      c.save();c.globalCompositeOperation='screen';
      glow(c,639,399,217,.14+.056*sin(t*3));
      stamp(c,porcelain,797,521,1033,372,.15);
      c.restore();
      birds(c,t);
      lamp(c,t,100,273,116,0,133);
      lamp(c,t,1424,267,105,1.58,125);
      steam(c,puff,t,126,656,214,51,1.55,.96,-1);
      steam(c,puff,t,224,693,178,42,.38,.88,-1);
      steam(c,puff,t,1186,704,142,29,.66,.80,1);
      steam(c,puff,t,1218,584,101,19,.2,.58,1);
      tea(c,t);
      for(const [x,y,at,r] of [[178,647,.42,7],[1380,533,.95,7],[1175,682,2.16,8],[1334,783,2.81,8],[274,713,3.19,6],[120,949,3.43,5]]){
        const u=sat((t-at)/.48),a=sin(u*PI)**2;
        if(a>0.005)shine(c,x+13*u,y-3*u,r*a,.82*a,.25+1.3*u);
      }
      kapok(c,t);
    }
  };
})();
