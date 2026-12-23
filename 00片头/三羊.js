// 三羊开灶 · 茶桌上的调度，所有时刻为片头本地秒数。
// 画面底边 1024，炉足 849。领跑小羊在炉前过，另外两只在左右两条短道。
(() => {
  'use strict';
  if(!window.__woolSolo&&!document.documentElement.classList.contains('kindling'))return;
  const {PI,min,max,sin,cos,abs,exp,floor,sqrt}=Math;
  const unit=v=>max(0,min(1,v));
  const ramp=(t,a,b)=>unit((t-a)/(b-a));
  function S(t,a,b){const u=ramp(t,a,b);return u*u*(3-2*u)}
  const hold=(t,a,b,c,d)=>S(t,a,b)*(1-S(t,c,d));
  const beat=(t,mid,r)=>t<mid?S(t,mid-r,mid):1-S(t,mid,mid+r);
  function cue(t,k){
    for(let i=2;i<k.length;i+=2)if(t<k[i])return k[i-1]+(k[i+1]-k[i-1])*S(t,k[i-2],k[i]);
    return k[k.length-1];
  }
  // A tempo change affects the stride, not just the speed at which the artwork translates.
  function dash(t,a,b,accel,brake){
    const s=max(0,min(b-a,t-a)),z=b-a-s,L=b-a-(accel+brake)/2;
    if(s<accel)return .5*s*s/(accel*L);
    if(z<brake)return 1-.5*z*z/(brake*L);
    return (s-accel*.5)/L;
  }
  const jumps=[
    [[1.913,2.363,65]],
    [[1.854,2.352,92],[2.64,2.94,30]],
    [[1.985,2.399,65],[3.165,3.475,34]]
  ];
  function flight(id,t){
    let lift=0,air=0,fold=0,pitch=0,follow=0;
    for(const [start,end,h] of jumps[id]){
      const u=ramp(t,start,end),q=4*u*(1-u),after=max(0,t-end);
      const pre=beat(t,start-.045,.097),land=beat(t,end+.043,.091),amp=sqrt(h/90);
      const bounce=sin(32*after)*exp(-13*after);
      air+=q;lift+=q*h;
      fold+=amp*(.91*pre+1.05*land-.36*beat(t,end+.142,.085));
      pitch+=amp*((2*u-1)*q*1.2+.36*land-.15*pre);
      follow+=amp*(sin(u*2*PI)+1.2*bounce);
    }
    return {lift,air,fold,pitch,follow};
  }
  function blocking(id,t){
    if(id===0){
      const out=dash(t,-.064,1.26,.12,.24),back=dash(t,2.54,3.355,.12,.26);
      const run=hold(t,-.07,.07,1.072,1.285)+hold(t,2.53,2.66,3.12,3.36);
      const orient=cue(t,[0,.97,1.10,.97,1.44,.12,1.72,-.14,2.3,-.77,2.67,-.99,3.075,-.95,3.435,.025,3.76,.12]);
      return {x:459+491*out+38*S(t,1.91,2.36)-230*back,
        y:974+17*sin(PI*out)-6*S(t,1.9,2.36)+23*back,
        size:1.035,orient,run,strides:out*4.43+back*2.21+.49,
        turn:cue(t,[0,.88,.84,.85,1.285,-.28,1.53,-.83,2.41,-.62,2.76,-.9,3.02,-.85,3.38,.16,3.62,-.09]),
        tilt:cue(t,[0,-.06,.94,-.04,1.227,.12,1.51,.23,1.77,.24,2.12,-.095,2.48,.1,2.91,.06,3.28,-.11,3.57,.16,3.87,.065]),
        up:cue(t,[0,.02,1.032,.04,1.363,.97,2.37,1,2.61,-.17,3.01,0,3.3,.69,3.59,0]),
        joy:1-hold(t,1.035,1.25,2.343,2.61), blink:max(beat(t,.568,.071),beat(t,1.23,.086),beat(t,2.404,.083),hold(t,3.456,3.559,3.80,3.92)),
        paw:hold(t,3.33,3.49,3.78,3.96),nod:beat(t,1.22,.14)+.58*beat(t,3.29,.1)};
    }
    if(id===1){
      const follow=dash(t,.195,.92,.14,.19),scurry=dash(t,2.52,3.15,.1,.17);
      const orient=cue(t,[0,-.32,.18,-.28,.51,.74,1.53,.65,2.04,.16,2.44,.62,2.87,.93,3.24,.45,3.49,.31]);
      return {x:439+34*follow-34*S(t,1.854,2.352)+70*scurry,
        y:768+51*follow-25*S(t,1.85,2.35)+61*scurry,
        size:.825+.038*follow+.04*scurry,orient,
        run:.675*hold(t,.195,.346,.754,.95)+.76*hold(t,2.53,2.64,3,3.16),
        strides:1.96*follow+1.53*scurry+.18,
        turn:cue(t,[0,-.72,.14,-.71,.48,.92,1.29,.76,1.74,.69,2.24,.26,2.49,.89,3.01,.9,3.41,.21,3.77,.61]),
        tilt:cue(t,[0,-.19,.21,.02,.58,.085,1.09,.08,1.35,-.16,1.71,-.235,2.21,.1,2.77,-.1,3.12,.15,3.45,-.17,3.89,-.04]),
        up:cue(t,[0,-.8,.217,-.48,.50,-.3,1.03,-.5,1.31,1,2.25,.94,2.53,.15,3.21,-.34,3.7,.035]),
        joy:hold(t,.29,.51,1.094,1.31)+S(t,2.246,2.49),
        blink:max(beat(t,.158,.084),beat(t,.815,.075),beat(t,1.78,.075),beat(t,2.379,.086),hold(t,2.732,2.799,2.938,3.042),beat(t,3.536,.09)),
        paw:hold(t,1.36,1.53,1.66,1.78),nod:.63*beat(t,.09,.19)+.74*beat(t,3.118,.116)};
    }
    const retreat=dash(t,.654,1.253,.105,.18),chase=dash(t,2.525,3.145,.133,.157);
    return {x:1049-25*retreat+29*S(t,1.985,2.399)-80*chase+37*S(t,3.165,3.475),
      y:767+27*retreat-7*S(t,1.985,2.399)+91*chase-37*S(t,3.165,3.475),
      size:.871+.058*chase,orient:cue(t,[0,-.32,.56,-.58,1.06,-.68,1.74,-.46,2.24,-.21,2.54,-.79,2.97,-.93,3.27,-.15,3.57,-.45]),
      run:.54*hold(t,.65,.758,1.10,1.25)+.98*hold(t,2.52,2.65,3.038,3.16),
      strides:1.38*retreat+1.94*chase+.31,
      turn:cue(t,[0,.175,.458,-.76,.914,-.79,1.29,-.18,1.599,-.88,2.27,-.32,2.92,-.95,3.32,.1,3.61,-.47]),
      tilt:cue(t,[0,.21,.53,-.11,1.007,-.06,1.339,-.12,1.659,.23,2.18,.1,2.416,-.16,2.711,.098,3.128,-.11,3.46,.26,3.81,.04]),
      up:cue(t,[0,.1,.5,-.55,1.3,-.4,1.62,1,2.38,.96,2.6,-.28,3.09,-.49,3.34,.41,3.65,.13]),
      joy:hold(t,.24,.455,1.227,1.48)+S(t,2.386,2.695),
      blink:max(beat(t,.32,.085),hold(t,.789,.864,1.002,1.08),beat(t,1.94,.077),beat(t,2.439,.088),hold(t,3.164,3.28,3.46,3.57)),
      paw:hold(t,.162,.342,.541,.68),nod:.45*beat(t,.43,.2)+.8*beat(t,1.22,.11)};
  }
  function pose(id,t){
    const a=blocking(id,t), jump=flight(id,t);
    const {orient,run,strides,paw}=a;
    const cycle=strides*2*PI,dir=orient<0?-1:1;
    const front=sqrt(max(0,1-orient*orient));
    const gait=run*cos(cycle),float=run*max(0,-cos(cycle+.05)),drop=jump.fold+.57*a.nod;
    const lag=.83*run*sin(cycle-.72)+jump.follow+.15*sin(8*t+id*1.9);
    const shock=hold(t,1.78+id*.034,1.955+id*.045,2.197+id*.045,2.405+id*.04);
    const lift=jump.lift+float*(id?9:14),squash=drop+.42*gait;
    // Let the wool settle over the feet, then rise off the table before a stride.
    const settle=(1-run)*(1-jump.air);
    const bodyY=-60+4.5*settle+6.2*drop+3.0*gait+1.05*sin(t*6.2+id);
    const roll=orient*(.123*run*sin(cycle+.37)+.32*jump.pitch);
    const headY=bodyY-37.5+2.2*drop+1.75*lag-3.1*a.up+3.1*abs(orient)+roll*13*orient-2*shock;
    const tilt=a.tilt+.47*roll+.09*lag;
    const ears=.22*lag+.083*sin(t*8+id*4)+.26*beat(t,.34+id*.28,.09)-.24*beat(t,2.5+id*.35,.17);
    const legs=[];
    // Two pairs in perspective. Leading hooves gather underneath the breast,
    // then extend during the suspended part of the stride.
    for(const axle of [-1,1])for(const flank of [-1,1]){
      const fore=axle===1;
      const depth=axle*front+flank*orient;
      const near=depth>=0;
      const across=fore?14.5+1.5*run:19;
      const sx=-5*orient+axle*27*orient-flank*(across*front+3.5*abs(orient));
      const sy=bodyY+20+3.6*depth;
      const phase=strides+axle*.145+flank*.064;
      const u=phase-floor(phase+.5);
      const swing=unit((abs(u)-.143)/.357);
      const power=id===0?1:.69;
      // The hoof stays planted for 28.6% of a run cycle. On release, the
      // fore and hind legs separate, fold back, then reach for the next step.
      const reach=swing===0?-u*106:-Math.sign(u)*(15.16*cos(swing*PI/2)+14.7*sin(swing*PI));
      const stride=reach*run*power;
      const liftFoot=(sin(swing*PI/2)**4*(8+1.8*axle)+sin(swing*PI)*2.25)*run;
      const wave=flank===(id===2?1:-1)&&axle===1?paw:0;
      const kick=jump.air*(axle*13*orient-flank*12*front);
      const angle=-stride*.033*orient-kick*.024-.055*orient*axle;
      const x=sx+stride*orient+kick+orient*(fore?5+run*3:-1);
      const y=-.65-3.7*(front+abs(orient)-depth)-liftFoot
             -jump.air*(fore?4:7)+6*jump.pitch*axle+1.5*float*(1-axle);
      const layer=S(depth,-.36,.36);
      legs.push({x,y,sx,sy,near,axle,flank,depth,layer,wave,angle});
    }
    legs.sort((a,b)=>a.depth-b.depth);
    return {...a,id,t,tilt,lag,roll,ears,squash,lift,bodyY,headY,legs,shock,settle,
      look:a.turn*.77,flap:lag*.68+.3*sin(t*7+id),tailWag:sin(t*17+id*2)*.62+.3*lag};
  }
  if(window.__woolSolo){window.lambPose=pose;return}
  window.makeTableLambs=()=>{
    const {draw,shadeOnTable}=window.makeLambArt();
    const {shine,stamp,porcelain}=window.inkWeather;
    // Debris stays in table coordinates after the hoof leaves the spot.
    const prints=[];
    function contact(id,when,side,force){
      const a=blocking(id,when);
      prints.push({when,side,force,x:a.x+side*a.size*37,y:a.y-3});
    }
    for(const s of [-1,1]){
      for(let i=0;i<3;i++)contact(i,jumps[i][0][1],s,.83);
      contact(0,3.31,s,.61);
    }
    for(const t of [.134,.391,.65,.902])contact(0,t,-1,.77);
    for(const t of [2.73,3.03])contact(0,t,1,.66);
    return (c,t)=>{
      if(t>=4.37)return;
      const trio=[pose(1,t),pose(2,t),pose(0,t)];
      c.save();c.globalAlpha*=1-S(t,3.94,4.36);
      for(const a of trio)shadeOnTable(c,a);
      for(const {when,side,force,x,y} of prints){
        const u=(t-when)/.272;
        if(u<=0||u>=1)continue;
        const q=1-(1-u)**2,a=sin(PI*u)*force;
        stamp(c,porcelain,x+side*q*30,y-8*u,51*a,15*a,.81*a);
        shine(c,x+side*52*q,y-24*sin(u*2.45),a*6.8,a,q);
        shine(c,x+side*70*q,y-13*sin(u*2.52),a*4.1,a,-q);
      }
      for(const a of trio)draw(c,a);
      c.restore();
    };
  };
})();
