// 点单图案取自灶台的鲜料、青花碟和三张米卷。各款分别摆盘，保留原画比例。
(()=>{
'use strict';
if(!window.teaDesktop)return;
const paths=['06下馅/鲜料.webp','08刮粉/青花碟.webp','08刮粉/米卷.webp'];
const assets=paths.map(path=>{const i=new Image();i.src=path;return i});
const cuts=[[66,73,228,240],[330,70,285,245],[634,75,285,241],[940,66,286,243],
 [30,368,284,255],[322,355,290,255],[627,358,294,245],[956,360,251,243],
 [30,644,285,250],[322,640,270,273],[614,654,300,246],[940,645,284,248],
 [28,929,290,259],[330,947,278,214],[631,928,250,250],[986,967,172,185]];
const index=Object.keys(rollMenu.names);
const ready=Promise.all(assets.map(i=>i.decode()));
const motifs=[
 [[0,102,61,82,-.3],[14,61,78,79,.21],[15,108,99,20,.1]],
 [[1,79,67,117,.02]],
 [[3,82,67,115,-.2]],
 [[4,80,66,111,-.08]],
 [[2,51,56,87,-.29],[1,103,76,96,.13]],
 [[3,104,63,100,-.47],[2,49,53,77,-.32],[1,80,82,84,.19]],
 [[1,101,56,97,.14],[14,56,78,83,-.17]],
 [[8,92,62,105,-.32],[0,58,73,82,-.3]],
 [[9,98,54,90,.52],[1,64,76,96,-.08]],
 [[2,101,55,89,.32],[10,62,74,95,-.32]],
 [[12,108,57,90,.12],[5,49,45,67,-.5],[1,72,80,92,.12],[11,122,83,44,.17]],
 [[4,104,49,90,.21],[1,53,57,82,-.29],[14,94,84,71,.18]],
 []
];
function surface(w,h){
 const node=document.createElement('canvas');node.width=w*2;node.height=h*2;
 node.setAttribute('aria-hidden','true');const c=node.getContext('2d');c.scale(2,2);
 c.imageSmoothingQuality='high';return c;
}
function piece(c,i,x,y,w,r=0){
 const rect=cuts[i],h=w*rect[3]/rect[2];
 c.save();c.translate(x,y);c.rotate(r);
 c.drawImage(assets[0],...rect,-w/2,-h/2,w,h);c.restore();
}
function dish(c,rolls,soy,onion){
 c.drawImage(assets[1],3,37,206,99);
 c.save();c.translate(107,83);c.rotate(-.072);
 if(soy<3){
    c.fillStyle=['#a44919','#c37d3a','#78300b'][soy];
    c.beginPath();c.ellipse(1,6,[79,68,84][soy],[32,27,36][soy],0,0,Math.PI*2);c.fill();
 }
 for(let j=0;j<3;j++){
    const row=rolls[j],y=-29+23*j;
    c.save();c.translate(0,y);c.rotate([-.031,.018,-.005][j]);
    c.shadowColor='#873f1885';c.shadowBlur=5;c.shadowOffsetY=4;
    c.drawImage(assets[2],...[[17,131,1216,309],[15,522,1209,294],[15,878,1218,289]][j],-72,-17,144,37);
    c.shadowBlur=0;c.shadowOffsetY=0;
    const ids=index.flatMap((name,i)=>row[name]?[i]:[]);
    if(ids.length){
      for(let n=0;n<6;n++){
        c.globalAlpha=.52;piece(c,ids[n%ids.length],-53+21*n,1+2*Math.sin(4*n+j),18+(n%3)*2,.4*Math.sin(n*2+j));
      }
    }
    c.globalAlpha=1;
    for(let n=0;n<[5,2,10,0][onion];n++)piece(c,15,51*Math.sin(n*2.46+j*6),Math.sin(3*n+j*7)*8,5+2*(n%2),.7*n);
    c.restore();
 }
 c.restore();
 if(soy===3){
   c.save();c.translate(182,109);c.rotate(-.13);c.scale(1,.68);
   c.shadowColor='#7c350975';c.shadowBlur=5;c.shadowOffsetY=4;
   for(const [size,tone] of [[23,'#f8eddf'],[21,'#4c5d95'],[20,'#fffaf2'],[17,'#8a3915'],[15,'#592509']]){
     c.fillStyle=tone;c.beginPath();c.arc(0,0,size,0,Math.PI*2);c.fill();c.shadowColor='transparent';
   }
   c.strokeStyle='#efbd71';c.lineWidth=1.5;c.beginPath();c.arc(0,0,13,3.6,4.9);c.stroke();c.restore();
 }
}
function label(i,mode='dish'){
 const c=surface(160,126);
 ready.then(()=>{
    if(mode==='raw'){piece(c,i,80,64,102);return}
    if(i===12||i===13){
      c.translate(0,1);c.scale(.75,.79);
      dish(c,i===12?[{},{},{}]:[rollMenu.portions(1),rollMenu.portions(0),rollMenu.portions(2)],0,0);
      if(i===13){piece(c,4,126,50,70,.2);piece(c,0,64,67,65,-.24)}
      return;
    }
    for(const a of motifs[i])piece(c,...a);
 }).catch(()=>{c.canvas.hidden=true});
 return c.canvas;
}
function order(s){
 const c=surface(216,144);
 ready.then(()=>{dish(c,s.rolls,s.soy,s.onion)}).catch(()=>{c.canvas.hidden=true});
 return c.canvas;
}
window.plates={label,order,ready};
})();
