// A bowed bamboo frame, lacquered swallow and two silk streamers.
// Dimensions are in the cover illustrator's 1536 x 1024 drawing space.
(() => {
'use strict';
const {cos,sin,abs}=Math;
const ink='#224a49',edge='#824529',ivory='#fff8db',gold='#ffcf62',jade='#0a6660';
const patrol = t=>[1358+35*cos(t*.64+.58)+12*sin(t*1.42),277+40*sin(.96*t+.32)+14*cos(t*1.55)];
window.drawPaperKite = (c,t,lean,breath)=>{
  const [u,v]=patrol(t);
  const X=u+12*lean, Y=v-23*breath;
  const gust=.5+.5*sin(t*2.12-.8), flex=sin(t*3.8)+.45*cos(t*5.6);
  const roll=-.22+.20*sin(t*.69+1.38)+.09*cos(t*1.93)+breath*.16;
  const yaw=.35*sin(.85*t-.1)-.15, pitch=.24+.15*sin(t+.3);
  const a=cos(roll), b=sin(roll), d=cos(yaw), e=sin(yaw), f=cos(pitch),g=sin(pitch);
  const scale=.84+.05*sin(t*.8)+.02*cos(t*.58);
  // The sail bows away from the observer, with the wing tips yielding first.
  function project(x,y){
    const z=x*x*(.0028+.00046*flex)+.0018*y*y+.09*y;
    const q=x*d+z*e, w=(z*d-x*e);
    const h=y*f-w*g, k=scale*640/(640+w*f+y*g);
    return [X+(q*a-h*b)*k,Y+(q*b+h*a)*k];
  }
  c.save(); c.lineJoin='round'; c.lineCap='round';
  const stroke=(col,size)=>{c.strokeStyle=col;c.lineWidth=size*scale;c.stroke()};
  const paint=(col,border,width=1)=>{if(col){c.fillStyle=col;c.fill()}if(border)stroke(border,width)};
  let side=1;
  const p=(x,y)=>project(side*x,y);
  function shape(fill,border,width,start,...segs){
    c.beginPath(); c.moveTo(...p(...start));
    for(const s of segs){
      if(!s.length)c.closePath();
      else if(s.length===2)c.lineTo(...p(...s));
      else if(s.length===4)c.quadraticCurveTo(...p(...s.slice(0,2)),...p(...s.slice(2)));
      else c.bezierCurveTo(...p(s[0],s[1]),...p(s[2],s[3]),...p(s[4],s[5]));
    }
    paint(fill,border,width);
  }
  function dot(x,y,r,color,outline,width=1){
    c.beginPath(); c.arc(...p(x,y),r*scale,0,Math.PI*2); paint(color,outline,width);
  }
  function band(x1,y1,x2,y2,...colors){
    const grad=c.createLinearGradient(...p(x1,y1),...p(x2,y2));
    colors.forEach((h,i)=>grad.addColorStop(i/(colors.length-1),h));return grad;
  }
  // Bowline trails off frame to the right, kept well above the entry plaque.
  const cord=c.createLinearGradient(X,Y,1525,443);
  cord.addColorStop(0,'#a86735af'); cord.addColorStop(.65,'#9d5c345e');cord.addColorStop(1,'#a25d2d3d');
  c.beginPath(); c.moveTo(...project(0,8));
  c.bezierCurveTo(X+51,Y+94+15*gust,1420+17*sin(t),414+14*gust,1550,464+7*sin(t*1.3));
  stroke('#fffbedaf',2.4);stroke(cord,1.2);
  // Integrate the ribbon tangent from each tail tip. The wind reaches the tips late.
  for(side of [-1,1]){
    let [rx,ry]=p(38,64),hue=side===1?'#ea5131':'#db401c';
    const length=side===1?109:138,left=[],right=[],folds=[];
    for(let j=0;j<=44;j++){
      const s=j/44;
      const wave=2.85*t-9*s+side*.8+.8*sin(t*1.03-3*s);
      const ang=roll+.37+side*.09+s*(.54+.24*gust)+(.14+.61*s)*sin(wave)+.16*cos(5*s+t*1.46);
      const nx=cos(ang),ny=-sin(ang), w=(2.9-s*1.8)*(.45+.65*abs(sin(7*s-2.1*t+side)));
      left.push([rx+w*nx,ry+w*ny]);right.push([rx-w*nx,ry-w*ny]);
      folds.push([rx,ry]);
      rx-=ny*length/44;ry+=nx*length/44;
    }
    c.beginPath();c.moveTo(...left[0]);for(const point of left)c.lineTo(...point);
    for(const point of right.reverse())c.lineTo(...point); c.closePath();
    paint(hue,'#ffcd68',.7);
    c.beginPath();c.moveTo(...left[0]);for(const point of left)c.lineTo(...point);stroke('#ffe18d',.88);
    for(const n of [14,32,43]){
      const [x,y]=folds[n],m=2.3+sin(t*4-n);
      c.save();c.translate(x,y);c.rotate(.4*sin(t*3-n)-.15);
      c.beginPath();c.moveTo(-6,-m);c.lineTo(6,m+.6);c.lineTo(5,-m);c.lineTo(-5,m+.6);c.closePath();
      paint(n===32?jade:'#ef5c21',gold,1); c.restore();
    }
  }
  // Split tail, back-swept wings and layered painted primaries.
  for(side of [-1,1]){
    shape(band(0,19,39,65,jade,ink,'#143637'),edge,1.4,[0,12],[12,12],[22,34,41,67],[25,59,13,51,0,36],[]);
    shape(band(4,27,40,59,'#f59738','#c22719'),gold,1.35,[4,21],[18,30,36,61],[18,51,13,45,4,21],[]);
    shape(null,ivory,1.4,[10,29],[21,49,30,54]);
    shape(band(8,-20,90,-42,'#116a66','#27867b','#103937'),edge,1.65,
      [6,-17],[39,-20,70,-45,96,-55],[89,-35,81,-18,74,-14],[73,-8,64,0,57,1],
      [54,8,45,12,38,12],[31,19,17,19,7,14],[]);
    shape(null,gold,2,[9,-15],[40,-19,73,-44,93,-52]);
    shape(null,'#fcba4f',1,[12,14],[23,17,33,15,38,10],[47,10,54,5,56,-1],[65,-3,72,-11,72,-15],[80,-21,87,-37,92,-49]);
    shape(band(20,-10,81,-37,'#b1281f','#f2572b','#fdb035'),gold,1.45,
      [9,-11],[33,-10,68,-38,87,-46],[67,-23,44,0,10,5],[]);
    shape(ivory,null,0,[35,-12],[51,-17,61,-27,75,-34],[66,-26,49,-14,35,-12]);
    for(let j=0;j<3;j++){
      const x=38+j*18,y=[5,-5,-20][j];
      shape(band(x,y,x-13,y+6,ivory,'#7fd4bd'),null,0,[x+10,y-9-j],[x+6,y-2,x-2,y+4,x-16,y+6],[x-6,y+1,x+1,y-2,x+10,y-9-j]);
      dot(x+4,y-1,1.35,gold);
    }
    // Ruyi curls and red sun medallion.
    shape(null,gold,1.6,[13,11],[20,13,28,7,26,2],[24,-2,20,1,22,4],[24,5,24,3]);
    dot(29,-7,5.5,ivory,gold,1.1);dot(29,-7,3.5,'#c92d14');dot(28,-8,1,'#fff8a5');
    shape(null,'#f8a138',.86,[10,-6],[26,-12,33,-12,45,-19]);
  }
  side=1;
  shape(band(-10,-22,14,25,'#093331','#0d6e64','#133b36'),edge,1.4,
    [0,-35],[-16,-35,-19,-20,-14,-9],[-18,5,-13,22,0,35],[13,22,18,5,14,-9],[19,-20,16,-35,0,-35],[]);
  shape(band(-10,4,11,22,'#ffffec','#fff5ce','#f7bd63'),gold,1.4,
    [0,-7],[-14,-7,-16,11,0,29],[16,11,14,-7,0,-7],[]);
  for(side of [-1,1]){
    shape('#f65a23',gold,1,[0,-29],[6,-35,13,-35,17,-34],[8,-33,8,-28,0,-23],[]);
    shape(ivory,gold,.8,[3,-24],[10,-30,17,-26,14,-19],[12,-16,8,-15,3,-20],[]);
    dot(9,-22,3.5,'#253532');dot(8,-23,1.15,'#fff');
    shape(jade,ink,.5,[1,22],[2,12,10,13,9,9],[9,15,6,20,1,22]);
  }
  shape('#d5371d','#f5a226',1.35,[-13,-13],[0,-18,13,-13],[10,-5,6,-7,0,-1],[-6,-7,-10,-5,-13,-13],[]);
  shape('#ffbf3d','#793d1c',1,[-5,-19],[0,-25],[5,-19],[0,-16],[]);
  for(let i=0;i<5;i++)dot(4*sin(1.2566*i),6-4*cos(1.2566*i),2.8,'#e44323','#ffc034',.5);
  dot(0,6,2.4,gold);
  c.restore();
};
window.kiteCenter=patrol;
})();
