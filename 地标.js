/* 在封面原有地标上添几笔。所有坐标基于 1536 × 1024 的原图，按场景时间直接求值。 */
(() => {
  'use strict';
  const {sin,cos,PI,exp,max} = Math;
  const wave = PI*2;
  const phase = v => v-Math.floor(v);
  function dot(g,x,y,r,color,a) {
    g.globalAlpha=a; g.fillStyle=color;
    g.beginPath(); g.arc(x,y,r,0,wave); g.fill();
  }
  function line(g,x,y,X,Y,color,w,a=1) {
    g.strokeStyle=color; g.globalAlpha=a; g.lineWidth=w;
    g.beginPath(); g.moveTo(x,y); g.lineTo(X,Y); g.stroke();
  }

  // 顶脊铜钉作支点。波峰从旗杆向旗梢传递，背光折面跟着移动。
  function pennant(g,t,near) {
    const x=992.6, y=215;
    line(g,x,242,x,y-1,'#69340c',2.05,.92);
    line(g,x-.42,241,x-.42,y,'#ffc04f',.82);
    dot(g,x,y-1.6,2.15,'#ae5720',1);
    dot(g,x-.34,y-2,1.44,'#ffd457',1);
    dot(g,x-.91,y-2.45,.65,'#fffeda',1);
    const a=t*5.1+.64*sin(2.7*t);
    const span=29+2*sin(t*2.35)+1.4*near;
    function edge(u,v) {
      return y+v*(13-u*2)+u*(1.2+2*sin(t*1.33)+(.95+near*.45)*
        (3.2*sin(a-6*u-.22*v)+1.13*sin(1.53*a-10*u)))+1.42*sin(PI*u)*sin(a-5*u);
    }
    const cloth=g.createLinearGradient(x,y,x+span,y);
    for(let k=0;k<=10;k++) {
      const u=k/10,s=(.5+.5*cos(a-5.8*u))*(1-.35*u);
      cloth.addColorStop(u,'rgb('+Math.round(181+74*s)+','+Math.round(34+62*s)+','+Math.round(16+18*s)+')');
    }
    const outline=(m,tip,notch)=>{
      g.beginPath(); g.moveTo(x+.9,edge(0,m));
      for(let k=1;k<=18;k++) {const u=tip*k/18; g.lineTo(x+span*u,edge(u,m));}
      g.lineTo(x+span*notch,edge(notch,.5));
      for(let k=18;k>=0;k--) {const u=tip*k/18; g.lineTo(x+span*u,edge(u,1-m));}
      g.closePath();
    };
    outline(0,1,.77); g.strokeStyle='#a35522';g.lineWidth=1.08; g.stroke();
    g.fillStyle=cloth;g.fill(); g.strokeStyle='#ffce5e';g.lineWidth=.85;g.stroke();
    outline(.135,.88,.694); g.lineWidth=.66;g.strokeStyle='#ffdf7c'; g.stroke();
    const h=edge(.287,.5);
    dot(g,x+span*.287,h,2.39,'#fbd062',.97);
    dot(g,x+span*.287,h,1.17,'#e24c18',.95);
  }

  // 炊烟沿气流带走，每段独立扩散。小桥下的金白反光随波向外消散。
  function riverside(g,t,near) {
    for(let j=0;j<25;j++) {
      const u=phase(.225*t+j/25),p=t*1.85-u*7.2;
      const x=993.5+(15+5*near)*u*u+u*(7*sin(p)+2*cos(1.9*p));
      const y=474-u*51;
      const r=1.62+u*6.4;
      const fog=g.createRadialGradient(x,y,0,x,y,r);
      fog.addColorStop(0,'#fff8db'); fog.addColorStop(1,'rgba(255,253,247,0)');
      dot(g,x,y,r,fog,(.27+near*.09)*(1-u)*(.8+.2*sin(j*3)));
    }
    const gap=phase(.51*t);
    for(let k=0;k<3;k++) {
      const u=phase(gap+k/3),a=sin(PI*u)*(.64+.25*near);
      g.globalAlpha=a; g.lineWidth=.68+u*.44; g.strokeStyle='#fff8c0';
      g.beginPath();g.ellipse(965,572+u*1.6,1+12*u,.45+2.7*u,0,.07,2.87);g.stroke();
    }
    for(let k=0;k<10;k++){
      const u=phase(k*.607+t*.59);
      const x=943+40*phase(k*.3757)+1.9*sin(t*3+k*.7);
      const y=566+15*phase(k*.279)+1.3*u;
      line(g,x,y,x+(1.2+4*phase(k*.43))*sin(PI*u),y-.16,k%3?'#fffce2':'#ffdd84',1.05,.92*sin(PI*u)**2);
    }
    const lamps=.32+.4*near+.12*sin(t*2.9)+.05*sin(5.8*t);
    dot(g,1006.6,519.4,2.86,'#ffbd3c',lamps);
    line(g,981,495,981,501,'#ffdc77',2,lamps);
    line(g,985,494.6,985,500.6,'#ffdc77',1.7,lamps);
  }

  // 细沙贴着沙丘，雪粒从峰间卷起再下落。首尾全透明，避免跨周期闪跳。
  function flurries(g,t,near,snow) {
    const n=snow?27:20;
    for(let j=0;j<n;j++){
      const h=phase(j*.618),k=phase(j*.372),m=phase((j+1)*.2718);
      const u=phase(t*(.22+.16*k)+j*.2513);
      const f=sin(PI*u);
      const x=(snow?310:330)+h*(snow?160:138)+(42+21*m)*u;
      const lift=(snow?10:6)*f+1.9*sin(u*10+3*j);
      const y=snow?493+39*k+13*(u-.5)-lift:390-(x-350)*.22+18*m-lift;
      const a=f*f*(.5+.48*near);
      if(j%5===2) {
        const dx=(snow?7:13)*f;
        line(g,x,y,x+dx,y+dx*(snow?.09:-.23),snow?'#fffdf0':'#fff0a4',.85,a*.9);
      } else dot(g,x,y,.7+m*.84,snow?'#fffffa':'#ffeb94',a);
    }
  }

  function panda(g,t,near) {
    const chew=.5-.5*cos(t*6.1);
    const bite=(.35+.65*near)*(.52+.48*cos(t*1.26))*chew;
    // 保留原有黑眼圈，只在眨眼期间轻盖眼睛的高光。
    const u=t%6.75;
    const blink=max(0,1-((u-1.41)/.15)**2,1-((u-4.94)/.13)**2,1-((u-5.24)/.1)**2);
    for(const [x,y] of [[677.3,503.1],[691.9,499.2]]) {
      dot(g,x,y,2.96,'#76492c',blink);
      dot(g,x+.29,y+.23,2.06,'#3d261a',(.63+.32*near)*(1-blink));
      dot(g,x-.12,y-.52,.92,'#fffeea',(.86+.14*near)*(1-blink));
      if(blink>0) {
        g.globalAlpha=blink;g.lineWidth=1.21;g.strokeStyle='#331e16';g.beginPath();
        g.moveTo(x-2.1,y+.83);g.quadraticCurveTo(x-.33,y-2.55,x+2.14,y-.32);g.stroke();
      }
    }
    if(near>0.005) {
      dot(g,672,509.8,2.8,'#fc7e53',near*.29);
      dot(g,696,505.8,2.3,'#fc7e53',near*.26);
    }
    const tx=693.3+.66*bite,ty=510.1-.9*bite;
    line(g,693,515,tx,ty,'#787a13',1.56,.79);
    const lx=5.55+1.22*bite, ly=-1.4+2.1*sin(t*5.9)*(.6+.4*near)+bite;
    g.beginPath();g.moveTo(tx,ty);g.quadraticCurveTo(tx+2,ty-2.9+ly,tx+lx,ty+ly);
    g.quadraticCurveTo(tx+2.7,ty+1.3+ly,tx,ty);g.fillStyle='#839512';g.globalAlpha=.92;g.fill();
    line(g,tx,ty-.25,tx+lx*.78,ty+ly-.49,'#d5d839',.53,.78);
  }

  window.paintLandmarks = function paintLandmarks(ctx,t,px=-2000,py=-2000) {
    ctx.save();
    ctx.lineCap=ctx.lineJoin='round';
    const near=(x,y,w)=>exp(-((px-x)**2+(py-y)**2)/(w*w));
    pennant(ctx,t,near(998,262,85));
    riverside(ctx,t,near(975,533,90));
    flurries(ctx,t,near(444,352,103),false);
    flurries(ctx,t,near(420,503,105),true);
    panda(ctx,t,near(683,511,68));
    ctx.restore();
  };
})();
