// 画在锅身局部坐标里。所有视线、眼睑、眼神光和腮红都是矢量笔触，
// 左右眼共用视线目标，靠近火口时微收，盖子升起才跟到上方。
(() => {
  if(!document.documentElement.classList.contains('kindling'))return;
  const {min,max,abs,sin,cos,PI}=Math;
  const S=(t,a,b)=>{let u=min(1,max(0,(t-a)/(b-a)));return u*u*(3-2*u)};
  const gate=(t,a,b,c,d)=>S(t,a,b)*(1-S(t,c,d));
  function dot(c,x,y,rx,ry,col,r=0){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,r,0,PI*2);c.fill();
  }
  function brush(c,d,col,w){
    c.beginPath();c.moveTo(d[0],d[1]);c.bezierCurveTo(...d.slice(2));
    c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  function gleam(c,x,y,r){
    c.save();c.translate(x,y);c.fillStyle='#fffbe6';c.beginPath();c.moveTo(0,-r*1.22);
    for(let j=0;j<4;j++){c.quadraticCurveTo(.2*r,-.2*r,r,0);c.rotate(PI/2)}
    c.fill();c.restore();
  }
  window.stoveEyes=(c,t)=>{
    const dark='#301914',warm='#592e18';
    const down=gate(t,.08,.219,.445,.538);
    // 视线跟着被蒸汽顶起的那一侧走。最后两下太快，小灶索性闭紧眼睛。
    const left=gate(t,.605,.70,.78,.86)+gate(t,.966,1.051,1.137,1.211)+.8*gate(t,1.29,1.359,1.416,1.511);
    const right=gate(t,.43,.526,.59,.693)+gate(t,.78,.862,.96,1.037)+gate(t,1.137,1.211,1.289,1.36);
    const lookUp=gate(t,.435,.527,2.185,2.378);
    const pop=gate(t,1.828,1.915,2.213,2.39);
    const squint=gate(t,1.433,1.565,1.812,1.867);
    const strain=squint*gate(t,1.52,1.646,1.717,1.8)*sin(62*t);
    const blink=gate(t,2.314,2.379,2.406,2.492);
    const read=gate(t,2.408,2.562,2.955,3.097);
    const smile=S(t,3.34,3.514);
    const shine=gate(t,2.94,3.072,3.292,3.434);
    const runner=-5.4*gate(t,.01,.11,.21,.50);
    const X=runner+5*(right-left)+2.7*pop*cos((t-1.92)*9)+read*6.1;
    const Y=6.25*down-6.3*lookUp-1.95*pop-5.6*read;
    const open=max(0,1-max(blink,squint,smile));
    c.save();c.lineJoin=c.lineCap='round';
    for(const side of [-1,1]){
      const cheek=.55+.39*smile+.30*squint;
      c.save();c.translate(60*side,20-2.6*smile);c.rotate(-side*.165);
      c.globalAlpha*=cheek;
      const blush=c.createRadialGradient(0,0,0,0,0,16);
      blush.addColorStop(0,'#ff7857');blush.addColorStop(.54,'#ff8362da');blush.addColorStop(1,'#ff916100');
      dot(c,0,0,16,8.1,blush);
      for(let j=-1;j<=1;j++)dot(c,5*j,0,1.1,2.76,'#ffdb9f',.41);
      c.restore();
      const w=17.9+3.5*pop+.98*shine,H=20.7+3.35*pop-.8*down;
      const x=side*(37.4+pop*2),y=7.6-1.28*pop+1.5*down+2.5*blink+1.5*squint+.8*strain;
      const ix=X-side*(1.1+1.85*down),iy=Y+.8;
      c.save();c.translate(x,y);c.rotate(-side*.045);
      if(open>.105){
        const height=H*open;
        // Upper and lower lids close over a round iris. Its highlights keep their size.
        const rise=(1-open)*(6-9*smile);
        c.save();c.beginPath();c.ellipse(0,rise,w,height,0,0,2*PI);
        c.fillStyle='#fff9df';c.fill();
        c.lineWidth=3.65;c.strokeStyle=dark;c.stroke();c.clip();
        const sclera=c.createLinearGradient(0,-H,0,H);
        sclera.addColorStop(0,'#efbf86');sclera.addColorStop(.32,'#fff8e3');sclera.addColorStop(.88,'#fffff2');
        c.fillStyle=sclera;c.fillRect(-w,-H,w*2,H*2);
        c.translate(ix,iy);
        const radius=14.35-2.6*pop+1.46*shine;
        const iris=c.createLinearGradient(0,-radius,0,radius);
        iris.addColorStop(0,'#251619');iris.addColorStop(.52,'#432116');iris.addColorStop(.83,'#a9511c');iris.addColorStop(1,'#f59835');
        dot(c,0,0,radius,radius*1.137,dark);
        dot(c,0,0,radius-1.15,radius*1.137-1.15,iris);
        dot(c,0,-1,radius*.644,radius*.835,'#21161a');
        dot(c,-5,-6,4.53,4.25,'#fffefa');
        dot(c,5.4,4.9,2.16,2.05,'#fffbd7');
        dot(c,-3.52,radius*.858,3.79,1.22,'#ffba4d',.29);
        if(shine>0)gleam(c,3,-2.2,shine*6.4);
        c.restore();
        brush(c,[-w,rise-height*.14,-w*.91,rise-height*1.28,w*.86,rise-height*1.35,w,rise-height*.18],dark,3.2);
      }
      if(open<.31){
        c.save();c.globalAlpha*=1-S(open,.105,.31);
        if(squint>.6){
          c.scale(side,1);
          for(const dir of [-1,1]){
            const path=[13,-2+dir*10,5,-2+dir*7,-4,-2+dir*3,-13,1];
            brush(c,path,'#fff1bd',8);brush(c,path,dark,5.8);
          }
        }else{
          const q=smile;
          const arch=[-16.6,4+q*2,-9,9-25*q,9,9-25*q,16.6,4+q*2];
          brush(c,arch,'#ffecc6',8);brush(c,arch,dark,5.8);
        }
        c.restore();
      }
      c.restore();
    }
    c.restore();
  };
})();
