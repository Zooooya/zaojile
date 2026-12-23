// 绒绒三羊 · 共用角色装配。每张图集在载入时分区取样一次。
// 时间为秒，局部原点在地面。所有关节都以局部坐标计算，允许离线逐帧跳转。
(()=>{
  'use strict';
  if(!window.__woolSolo&&!document.documentElement.classList.contains('kindling'))return;
  const root=new URL('.',document.currentScript.src), {PI,cos,sin,abs,hypot,min,max,atan2}=Math;
  const frames=['羊绒部件','衣饰部件','神态','侧望','心情'];
  const source=window.woolSources||{};
  const images={};
  const units=v=>max(0,min(1,v));
  function sheet(w,h){
    const a=document.createElement('canvas');a.width=w;a.height=h;return a;
  }
  function part(name,rect,cut=1){
    const [x,y,w,h]=rect;
    const a=sheet(w,h),c=a.getContext('2d'),im=images[name];
    c.drawImage(im,x,y,w,h,0,0,w,h);
    // Suppress the nearly transparent paper residue in the sprite gutters.
    if(cut>1){
      c.globalCompositeOperation='destination-in';
      for(let i=1;i<cut;i++)c.drawImage(im,x,y,w,h,0,0,w,h);
      c.globalCompositeOperation='source-over';
    }
    return a;
  }
  function put(c,img,x,y,w,h,angle=0,px=.5,py=.5){
    if(!(abs(w)>.01&&abs(h)>.01))return;
    c.save();c.translate(x,y);
    if(angle)c.rotate(angle);
    c.scale(Math.sign(w),Math.sign(h));
    c.drawImage(img,-px*abs(w),-py*abs(h),abs(w),abs(h));
    c.restore();
  }
  function radial(stops){
    const a=sheet(192,192),c=a.getContext('2d'),g=c.createRadialGradient(96,96,0,96,96,96);
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));c.fillStyle=g;c.fillRect(0,0,192,192);return a;
  }
  const umber=radial(['#4e180bc5','#6a250e8e','#802b1143','#88301000']);
  const warm=radial(['#a3472188','#b350253f','#bc582600']);
  const pearl=radial(['#fffef4ff','#fff1c585','#ffeead00']);
  function create(){
    const cloth=[[36,117,357,222],[439,112,378,273],[853,117,367,267],[10,512,393,179],[422,535,408,179],[928,494,229,243],[53,849,326,352],[434,868,381,322],[914,881,251,313]].map(r=>part('衣饰部件',r,2));
    const [rump,breast,puff,fore,shin,thigh,ear,tuft,horn]=[
      [0,31,424,363],[426,33,420,366],[868,41,377,335],[69,414,311,397],[496,418,237,404],
      [866,410,360,418],[14,875,397,324],[449,884,356,320],[876,873,353,339]
    ].map(r=>part('羊绒部件',r,2));
    const [red,green,pink,ribbonA,ribbonB,bell,fruit,bloom,envelope]=cloth;
    const necks=[red,green,pink];
    function inShade(img){
      const canvas=sheet(img.width,img.height),p=canvas.getContext('2d');
      p.drawImage(img,0,0);p.globalCompositeOperation='source-atop';
      const g=p.createLinearGradient(0,0,0,img.height);
      g.addColorStop(0,'#6a31124d');g.addColorStop(1,'#7b310d13');
      p.fillStyle=g;p.fillRect(0,0,img.width,img.height);
      return canvas;
    }
    const foreFar=inShade(fore),thighFar=inShade(thigh);
    function shadeOnTable(c,a){
      const {x,y,size,lift,legs}=a;
      c.save();c.translate(x,y);c.scale(size,size);
      c.globalAlpha*=.87/(1+lift*.023);
      put(c,umber,14+lift*.13,-1,228+lift*.2,57);
      put(c,umber,1,-1,148,32);
      for(const leg of legs){
        const k=units(1-max(0,lift-leg.y-(leg.near?1:8))*.11)*(1-units(leg.wave*3));
        if(k>.01){c.save();c.globalAlpha*=k;put(c,umber,leg.x,leg.y,51,14);c.restore()}
      }
      c.restore();
    }
    // Hoof tips are the contact points. Each leg drawing already has a hoof.
    // Give the nearer pair a little more weight as the body turns.
    function limb(c,a,l){
      const {sx,sy,x,y,angle,axle,flank,layer,wave}=l;
      const k=.91+.09*layer;
      const lean=atan2(sx-x,y-sy),r=lean*.64+angle*.36;
      const reach=hypot(x-sx,y-sy);
      if(axle<0){
        const h=43*k+min(9,max(0,reach-29)*.6);
        const direction=flank;
        put(c,layer>.01?thigh:thighFar,x,y+.06,direction*46*k,h,r*.72+.06*direction,.391,.954);
      }else{
        const sign=-flank;
        const h=40*k+min(9,max(0,reach-28)*.61);
        const spin=r-sign*.075, px=.465,py=.948;
        // For a wave, keep the shoulder inside the chest as the hoof travels
        // in an arc outwards to the cheek. The resting foot is the same limb.
        const u=wave*(2-wave), arm=-flank;
        const rootX=x+sin(spin)*h*.77, rootY=y-cos(spin)*h*.77;
        const upper=rootX*(1-u)+(arm*(a.id===2?29:24)+5*a.orient)*u;
        const base=rootY*(1-u)+(a.bodyY+(a.id===2?19:16))*u;
        const theta=spin*(1-u)-arm*((a.id===2?2.64:2.77)+.063*sin(18*a.t))*u;
        const len=h*(1-u)+45*u;
        put(c,layer>.01||wave>.01?fore:foreFar,upper,base,sign*(39*k-2*u),len,theta,px,py-.77);
      }

    }
    function neck(c,id,x,y,angle,orient,run,flap,pendulum,accessoryScale=1){
      c.save();c.translate(x,y);c.rotate(angle);c.scale(accessoryScale,accessoryScale);
      if(id===0){
        // 两片飘带系在领口画面左侧，肩膀转向时保留同一系点。
        const ripple=.068*flap;
        put(c,ribbonB,-26,2,59,23,-.29-ripple,.94,.42);
        put(c,ribbonA,-26,2,64,25,-.045-ripple*.78,.94,.36);
      }
      put(c,necks[id],0,0,86,id===0?37:47,0,.5,id===0?.51:.32);
      const pin=id===0?0:orient;
      put(c,warm,8*pin,17,42,29);
      c.save();c.translate(15*pin,11);c.rotate(pendulum);
      put(c,bell,0,0,20,22,0,.5,.14);
      c.restore();c.restore();
    }
    function crown(c,id,x,y,sway,k=1){
      if(id===1)put(c,fruit,x,y,33*k,34*k,.24*sway,.51,.82);
      if(id===2)put(c,bloom,x+28*k,y+9*k,37*k,32*k,-.08+.12*sway,.4,.56);
    }

    // Anchor all portraits under the wool cap. Facial replacement happens
    // on a blink or an accent. The soft ear edges are on separate pivots.
    function portrait(name,rect,sets,opacity=2){
      const image=part(name,rect,opacity);
      const w=image.width,h=image.height;
      const base=sheet(w,h),b=base.getContext('2d');
      b.drawImage(image,0,0);
      const ears=sets.map(([ax,ay,path,sign])=>{
        const patch=sheet(w,h),ctx=patch.getContext('2d'),p=new Path2D(path);
        ctx.clip(p);ctx.drawImage(image,0,0);
        // Leave the root in the wool. Only the outside of the ear
        // is cleared, so the free edge can swing over its attachment.
        b.save();b.globalCompositeOperation='destination-out';
        b.translate(ax+sign*w*.078,ay+11);b.scale(1,.59);b.translate(-ax,-ay);
        b.fill(p);b.restore();
        return {ax,ay,patch,sign};
      });
      return function(c,x,y,width,height,tilt,flop){
        c.save();c.translate(x,y);c.rotate(tilt);c.scale(width/w,height/h);c.translate(-w*.5,-h*.5);
        for(const {ax,ay,patch,sign} of ears){
          c.save();c.translate(ax,ay);c.rotate(sign*.17*Math.tanh(flop*3.5));
          c.translate(-ax,-ay);c.drawImage(patch,0,0);c.restore();
        }
        c.drawImage(base,0,0);c.restore();
      };
    }
    const earsF=[[157,240,'M0 217Q81 219 144 193L186 218Q141 301 117 351L0 357Z',-1],
                 [403,240,'M558 217Q474 221 410 193L368 218Q424 315 445 350L558 360Z',1]];
    const front=[[44,8],[655,8],[44,413],[655,413],[44,825],[655,825]].map(([x,y])=>portrait('心情',[x,y,558,405],earsF));
    const smallEars=[[84,193,'M0 160Q62 173 109 152L124 196L74 267H0Z',-1],[337,193,'M418 160Q356 173 309 152L294 196L344 267H418Z',1]];
    const content=portrait('神态',[10,57,418,341],smallEars,4);
    const laugh=portrait('神态',[10,452,418,341],smallEars,4);
    const earsQ=[[151,244,'M0 210 Q52 260 160 210L177 241Q115 335 84 359H0Z',-1]];
    const earsS=[[203,232,'M0 201 Q116 248 210 202L234 245Q152 356 100 365H0Z',-1]];
    const side=[];
    for(let j=0;j<2;j++)for(let i=0;i<3;i++)
      side.push(portrait('侧望',[512*i,28+j*510,512,433],j?earsS:earsQ,6));
    const faceBook={happy:front[0],wink:front[1],asleep:front[2],sad:front[3],kiss:front[4],wow:front[5],smile:content,laugh};
    function head(c,id,x,y,angle,view,expression,ears,lag,s=1){
      c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);
      const dir=view<0?-1:1,n=abs(view);
      let face=faceBook[expression]||content;
      if(n){
        const i=expression==='wow'?2:['laugh','asleep','kiss'].includes(expression)?1:0;
        face=side[(n===2?3:0)+i];
      }
      const w=n===2?122:n===1?125:134;
      const h=n?103:101;
      face(c,0,0,dir*w,h,0,ears);
      crown(c,id,n===2?0:dir*2,-37-1.25*lag,lag-angle*2,id===2?1.14:1.05);
      c.restore();
    }
    function gaze(a){
      const {id,t,shock,blink,joy,turn}=a;
      // The first glance leads the brake. Hold the pose through the pause.
      let view=0;
      if(id===0){
        if(t<1.04)view=t>.282&&t<.836?2:1;
        else if(t>1.385&&t<3.19)view=t>2.675&&t<2.98?-2:-1;
      }else if(id===1){
        if(t<.19)view=-1;
        else if(t>.35&&t<1.91||t>2.365&&t<3.22)view=1;
      }else if(t>.34&&t<2.045||t>2.445&&t<3.15)view=-1;
      let expression=shock>.4?'wow':blink>.42?(joy>.34?'laugh':'asleep'):joy>.49?'happy':'smile';
      if(id===2&&(t<.295||t>3.485&&t<3.79))expression='wink';
      if(id===1&&t>3.22&&t<3.82)expression=blink>.46?'asleep':'smile';
      return {view,expression};
    }
    function draw(c,a){
      const {x,y,size,lift,id,orient,run,headY,bodyY,flap,lag,roll,tilt,ears,up,tailWag}=a;
      const {view,expression}=gaze(a),q=abs(orient);
      c.save();c.translate(x,y);c.scale(size,size);c.translate(0,-lift);
      for(const leg of a.legs)if(leg.layer<1)limb(c,a,leg);
      // Keep the skull over the shoulder. Pitch pivots about the upper chest,
      // also when the eyes turn ahead of the torso.
      const bx=-6*orient, shoulder=bx+16*orient;
      const hx=shoulder+1.3*a.turn+8*roll,hy=headY-9.2+.8*sin(a.t*8)*run;
      put(c,puff,bx-51*orient,bodyY-5-7*tailWag,32,32,tailWag*.5);
      c.save();c.translate(bx,bodyY);c.rotate(roll);
      const rest=a.settle, squash=units(a.squash);
      const span=99+6*q+8*rest+5*squash;
      const h=76-8*squash+9*rest;
      put(c,rump,0,5+4*rest,span,h);
      put(c,breast,12*orient,3+5*rest,91+9*rest,h);
      put(c,warm,12*orient,5,88,53);c.restore();
      for(const leg of a.legs)if(leg.layer>0&&leg.wave<.32){
        c.save();c.globalAlpha*=leg.layer;limb(c,a,leg);c.restore();
      }
      // A continuous upper chest covers the collar opening even on a head turn.
      const chin=.28*Math.tanh((tilt-.096*up*Math.sign(view))/.28);
      const nx=shoulder+.45*a.turn,ny=bodyY+4+4*roll*orient;
      const faceScale=a.headScale??.94;
      const jawY=Math.max(hy+4.5,ny-45)+43*(1-faceScale);
      const throatX=hx-21*Math.sin(chin);
      const collarTilt=chin*.59+roll*.19;
      put(c,breast,nx,ny-13,85,63,collarTilt);
      put(c,puff,throatX,ny-20,78,54,chin);
      for(const side of [-1,1])
        put(c,tuft,nx+side*21,ny-14+side*18*collarTilt,side*39,39,collarTilt);
      neck(c,id,nx,ny,collarTilt,orient,run,flap,.32*flap+.12*lag,.925);
      put(c,warm,nx,ny-5,75,17,collarTilt);
      head(c,id,hx,jawY,chin,view,expression,ears,lag,faceScale);
      for(const leg of a.legs)if(leg.wave>=.32)limb(c,a,leg);
      c.restore();
    }
    return {draw,shadeOnTable,head,neck,limb,put,rump,breast,puff,fore,shin,thigh,ear,tuft,horn,cloth,pearl,warm,envelope};
  }
  let result;
  window.makeLambArt=()=>result;
  window.makeLambArt.ready=Promise.all(frames.map(async name=>{
    const im=new Image();
    im.src=source[name]||new URL(name+'.webp',root).href;
    await im.decode();images[name]=im;
  })).then(()=>{
    result=create();
    for(const name of frames)delete images[name];
    return result;
  });
})();
