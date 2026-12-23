// 小灶 · 宫灯。以两百单位为灯腹宽度，丝面、铜件和灯穗各在初始化时绘制。
// 调用 const lamp = makeMarketLantern()，逐帧 lamp(ctx, seconds, x, y, width, phase)。
(() => {
  'use strict';
  const {sin, cos, PI, abs, exp, max} = Math;
  const tau = 2*PI;
  let drawLantern;
  window.makeMarketLantern = function makeMarketLantern() {
    if(drawLantern) return drawLantern;
    let seed = 0x9f7c9;
    const rnd = () => ((seed = (Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
    function sprite(w,h,ox,oy,paint,scale=2) {
      const art=document.createElement('canvas');
      art.width=w*scale; art.height=h*scale;
      const c=art.getContext('2d');
      c.scale(scale,scale); c.translate(ox,oy);
      c.lineCap='round'; c.lineJoin='round';
      paint(c);
      return ctx=>ctx.drawImage(art,-ox,-oy,w,h);
    }
    const stops=(g,colors)=>{
      colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
      return g;
    };
    function path(c,p,fill,outline,w=1) {
      if(typeof p==='string')p=new Path2D(p);
      if(fill){c.fillStyle=fill;c.fill(p);}
      if(outline){c.strokeStyle=outline;c.lineWidth=w;c.stroke(p);}
    }
    function oval(c,x,y,rx,ry,fill,edge,w) {
      const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,tau);path(c,p,fill,edge,w);
    }
    const metal=(c,r)=>stops(c.createLinearGradient(-r,0,r,0),[
      '#85401a','#e59626','#ffda64','#fffbc7','#ffbc3d','#e59116','#a34814','#fbc357','#934219']);
    function bead(c,y,r,red=false) {
      const g=c.createRadialGradient(-r*.4,y-r*.43,0,0,y,r);
      stops(g,red?['#fff9c9','#ff9752','#da3214','#8c1b13']:['#fffbee','#ffee98','#ffbb26','#a34a15']);
      oval(c,0,y,r,r,g,'#853810',.9);
    }
    const glow=sprite(396,396,198,198,c=>{
      const g=c.createRadialGradient(0,0,29,0,0,194);
      g.addColorStop(0,'#ffcf42a0');g.addColorStop(.35,'#ffbb2366');
      g.addColorStop(.59,'#ffbe382a');g.addColorStop(1,'#ffa91f00');
      c.fillStyle=g;c.fillRect(-198,-198,396,396);
    },1);
    const body=sprite(232,250,116,129,c=>{
      // 铜环、顶盘。
      oval(c,0,-104,6.7,9.5,null,'#903c14',4.8);
      oval(c,0,-104,6.7,9.5,null,'#ffcb58',2.9);
      bead(c,-113,4.7,true);
      path(c,'M-32 -89 Q-29 -97 -10 -98 Q-6 -100 -6 -103 L6 -103 Q6 -99 10 -98 Q29 -97 32 -89 Z',metal(c,33),'#932f0d',1.3);
      // 前后两侧的丝绢共用一个曲面轮廓。腹部最宽处略偏下。
      const shell = new Path2D('M-38 -76 C-75 -72 -100 -45 -100 1 C-100 42 -77 73 -37 77 Q0 83 37 77 C77 73 100 42 100 1 C100 -45 75 -72 38 -76 Q0 -82 -38 -76Z');
      const light=c.createRadialGradient(-8,9,4,0,2,106);
      light.addColorStop(0,'#ffeb8b');light.addColorStop(.31,'#ffab35');
      light.addColorStop(.62,'#ff601a');light.addColorStop(.84,'#e73612');light.addColorStop(1,'#9c1512');
      path(c,shell,light,'#a83214',2);
      c.save();c.clip(shell);
      const drum=stops(c.createLinearGradient(0,-80,0,80),['#851013eb','#e72a0d5a','#f9581200','#ff842600','#fa4a1426','#b30b0ec4']);
      c.fillStyle=drum;c.fillRect(-102,-84,204,168);
      // 按圆面经度画灯骨，越接近侧面越密。
      const rib=(p,k,back=false)=>{
        if(!back){
          p.moveTo(38*k,-78);p.bezierCurveTo(75*k,-72,100*k,-45,100*k,1);
          p.bezierCurveTo(100*k,42,77*k,73,37*k,79);
        }else{
          p.lineTo(37*k,79);p.bezierCurveTo(77*k,73,100*k,42,100*k,1);
          p.bezierCurveTo(100*k,-45,75*k,-72,38*k,-78);
        }
      };
      for(let i=0;i<9;i++){
        const a=-cos(PI*i/9), b=-cos(PI*(i+1)/9);
        const panel=new Path2D();rib(panel,a);rib(panel,b,true);panel.closePath();
        const dye=stops(c.createLinearGradient(100*a,0,100*b,0),['#8c130d52','#ffda6630','#ffce5014','#cd271003','#81130d47']);
        path(c,panel,dye);
        if(i){
          const r=new Path2D();rib(r,a);
          path(c,r,null,'#a91b1059',4.7);path(c,r,null,'#c33d0cda',1.9);
          c.save();c.translate(1.15,0);path(c,r,null,'#ffe496d1',1.15);c.restore();
        }
      }
      // 竹篾横圈、织纹与金箔微点，避免纯平渐变。
      for(let j=-12;j<=12;j++){
        const y=j*6.25;
        const p=new Path2D(); p.moveTo(-106,y-6);p.quadraticCurveTo(0,y+8+j*.42,106,y-6);
        path(c,p,null,j%3?'#fadd7519':'#9b1d0d27',j%3?.85:1.05);
      }
      for(let j=0;j<8600;j++){
        const x=rnd()*204-102,y=rnd()*160-80;
        c.fillStyle=rnd()<.54?'#fff4bb21':'#a7310e14';c.fillRect(x,y,.5+rnd()*1.5,.25+rnd()*.8);
      }
      // 两端錾金如意云头，沿球面投影压缩。
      for(const side of [-1,1]){
        c.save();c.scale(1,side);
        for(let i=-4;i<=4;i++){
          const phi=i*PI/9;
          c.save();c.translate(71*sin(phi),67-8*(1-cos(phi)));c.scale(cos(phi),1);
          c.rotate(-sin(phi)*.2);
          path(c,'M-13 -2 Q-7 -1 -6 -6 Q-4 -10 0 -14 Q4 -10 6 -6 Q7 -1 13 -2 L14 9 L-14 9Z','#ba220d77','#ffcf58',1.8);
          path(c,'M-5 1 Q-1 -2 0 -7 Q1 -2 5 1 L0 5Z','#ffdb72');
          oval(c,0,-19,1.75,2.3,'#ffeb92');
          c.restore();
        }
        c.restore();
      }
      c.restore();
      // 顶、底两圈鎏金口沿和朱漆嵌带。
      for(const side of [-1,1]){
        c.save();c.scale(1,side);
        path(c,'M-43 74 Q0 82 43 74 L39 90 Q0 99 -39 90Z',metal(c,43),'#8f3415',1.9);
        path(c,'M-41 79 Q0 87 41 79 L40 85 Q0 93 -40 85Z','#aa2412','#682219',.8);
        for(let i=-4;i<=4;i++){
          const k=i/4.8,x=k*42;
          oval(c,x,86-4*k*k,1.7,1.65,'#ffe7a0');
        }
        path(c,'M-42 75 Q0 83 42 75',null,'#fff0a0',2.25);
        path(c,'M-39 89 Q0 97 39 89',null,'#ffdd76',1.35);
        c.restore();
      }
      path(c,'M-24 94 Q0 97 24 94 Q20 102 8 102 L-8 102 Q-20 102 -24 94Z',metal(c,25),'#8d3813',1.3);
      bead(c,104,4.9);
    },3);
    const cord=sprite(12,714,6,0,c=>{
      c.fillStyle='#972817';c.fillRect(-1.9,0,3.8,714);
      c.fillStyle='#e65a20';c.fillRect(-1.1,0,1.4,714);
      c.beginPath();
      for(let y=0;y<714;y+=8){c.moveTo(-1.3,y+2);c.lineTo(1.3,y);}
      c.strokeStyle='#ffce6480';c.lineWidth=1;c.stroke();
      bead(c,668,4);bead(c,676,5.5,true);bead(c,683,3.6);
    });
    const knot=sprite(46,60,23,8,c=>{
      path(c,'M0 0L0 42',null,'#ab2310',3.2);
      bead(c,9,5,true);
      path(c,'M0 13L11 24L0 35L-11 24Z',null,'#932715',5.5);
      path(c,'M0 13L11 24L0 35L-11 24Z',null,'#f2a526',2.8);
      bead(c,24,5.5,true);bead(c,36,4.6);
      path(c,'M-5 39 Q-10 40 -11 49 H11 Q10 40 5 39Z',metal(c,11),'#8c3518',1.5);
    },3);
    const fringe=(color,offset)=>sprite(62,128,31,5,c=>{
      for(let i=0;i<65;i++){
        const k=i/32-1,x0=8*k,y=96+13*rnd()-abs(k)*4;
        const x=k*(14+12*rnd())+offset*(1+rnd());
        const hair=new Path2D();hair.moveTo(x0,0);
        hair.bezierCurveTo(x0+offset,31,x-offset+6*sin(i),y-28,x,y);
        path(c,hair,null,color[Math.floor(rnd()*color.length)],.58+rnd()*1.6);
      }
      path(c,'M-9 0H9L10 14H-10Z',metal(c,10),'#9d3817',1.3);
      path(c,'M-9 5H9M-9 9H9',null,'#b43613',1.6);
    },3);
    const back=fringe(['#960e0b','#a9200c','#c02d0b','#e6450c','#fff09a'],-1.24);
    const front=fringe(['#d52c11','#ed4110','#ff751a','#ffb42b','#cc200c','#fe8d26'],.67);
    return drawLantern=function(c,t,x,y,width,phase=0,hookY=y-4*width) {
      if(!(width>0) || c.globalAlpha<=0)return;
      const dt=max(0,t-1.82), a=t*2.17+phase;
      const kick=sin(9.2*dt)*exp(-3.1*dt)*(.85+.15*cos(phase));
      const pend=.038*sin(a)+.009*sin(.66*a+.3)+(x<768?-1:1)*.078*kick;
      const drag=sin(a-.72)*.043+.016*sin(1.44*a)+.088*sin(10.7*dt)*exp(-2.8*dt);
      c.save();
      c.translate(x,y);c.scale(width/200,width/200);
      const length=(y-hookY)*200/width;
      c.translate(0,-length);c.rotate(pend);
      c.save();c.beginPath();c.rect(-16,0,32,length);c.clip();
      c.translate(0,length-800);cord(c);c.restore();
      oval(c,0,0,5.6,5.6,'#a3381b','#ffcb58',1.5);
      c.translate(0,length);
      c.save();c.globalAlpha*=.86+.11*cos(4.1*t+phase);glow(c);c.restore();
      c.rotate(.008*sin(a-.78)+.009*kick);body(c);
      c.translate(0,105);c.rotate(drag*.68);knot(c);c.translate(0,47);
      c.rotate(drag+.026*sin(4.1*t+phase));back(c);
      c.rotate(.025*sin(4.75*t-.4+phase)+.03*kick);front(c);
      c.restore();
    };
  };
})();
