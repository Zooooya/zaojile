// 72 × 48 布面，c.step(x, y, active) 每步 10 ms。x 向右，y 向近侧，输入的模为倾斜幅度。
window.cloth = function cloth(){
  'use strict';
  const W=72,H=48,N=W*H,gripLimit=.79,dt=.01;
  const flow=new Float64Array(N),bound=new Float64Array(N),net=new Float64Array(N),level=new Float64Array(N);
  let u,v,drift,hasX,hasY,progress,left,right,back,front;
  function clear(){
    u=v=drift=hasX=hasY=progress=left=right=back=front=0;
    let sum=0;
    for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
      const dx=(x+.5-W*.47)/22,dy=(y+.5-H*.53)/15;
      const d=1-dx*dx-dy*dy+.048*Math.cos(12*dy+dx)*Math.sin(9*dx);
      flow[i]=Math.max(0,d)**.82;
      sum+=flow[i];
    }
    for(let i=0;i<N;i++){
      const q=N*flow[i]/sum;
      bound[i]=Math.min(gripLimit,q);flow[i]=q-bound[i];level[i]=q;
    }
  }

  // 倾斜引起的输送遇到高液面时变缓。邻格之间只交换可流动的部分。
  function exchange(i,j,tilt,spread){
    const d=level[i]-level[j];
    const carry=Math.min(2.4,tilt>0?flow[i]:flow[j])*tilt/(1+Math.max(0,tilt>0?-d:d)*1.1);
    const levelOut=spread*(d>0?Math.min(d,flow[i]):-Math.min(-d,flow[j]));
    const amount=carry+levelOut;
    net[i]-=amount;net[j]+=amount;
  }
  function step(x,y,active){
    let speed=Math.hypot(x,y);
    if(speed>1){x/=speed;y/=speed;speed=1}
    if(active && speed>.04){
      drift=27;
      hasX+=Math.abs(x)*dt;
      hasY+=Math.abs(y)*dt;
      progress+=speed*dt;
      // 只统计有意倾向两侧的动作，小幅手抖和落台余势不算回倾。
      if(x<-.12)left-=x*dt;else if(x>.12)right+=x*dt;
      if(y<-.12)back-=y*dt;else if(y>.12)front+=y*dt;
    }else if(drift===0){u=v=0;return}
    else drift--;
    u+=(x-u)*.162;v+=(y-v)*.162;
    // 端起摇动时浆面更易摊开，放平后逐渐挂布。以当前速度调节横、纵两向的液面均衡。
    const spread=.008+.061*Math.min(1,Math.hypot(u,v)*1.8);
    const dx=u*.0925,dy=v*.0925;
    for(let tick=0;tick<4;tick++){
      net.fill(0);
      for(let i=0;i<N;i++){
        if(i%W!==W-1)exchange(i,i+1,dx,spread);
        if(i<N-W)exchange(i,i+W,dy,spread);
      }
      for(let i=0;i<N;i++){
        const f=flow[i]+net[i];
        const grip=Math.min(f,gripLimit-bound[i])*.0484;
        bound[i]+=grip;flow[i]=f-grip;level[i]=flow[i]+bound[i];
      }
    }
  }
  function stats(){
    let wet=0,dev=0,sum=0,max=0,n=0,min=Infinity;
    const sectors=new Array(9).fill(0);
    for(let i=0;i<N;i++){
      const h=level[i];sum+=h;dev+=Math.abs(h-1);
      if(h>=.36)wet++;
      else sectors[Math.floor(i/W/16)*3+Math.floor(i%W/24)]++;
      if(h>max){max=h;n=i}
      if(h<min)min=h;
    }
    // 任一轴上来回倾动都计入，左右拖动即可，不要求同时练习前后。
    const balance=Math.max(Math.min(left,right),Math.min(back,front));
    return {covered:wet/N,even:1-dev/(2*N),sum,min,max,deepest:Math.floor(n/W/16)*3+Math.floor(n%W/24),
      driest:sectors.indexOf(Math.max(...sectors)),hasX,hasY,progress,balance,balanced:balance>=.28};
  }
  clear();return {clear,step,stats,level,W,H};
};
