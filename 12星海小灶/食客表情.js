// 每位食客有一张等菜脸和一张满足脸。眨眼借用同一人物闭眼时的笔触。
// 图集坐标依次为等菜和满意的取景框，双眼在这两个画面上的对应点。
(()=>{
'use strict';
const portraits=[
 [[0,20,443,422],[0,896,443,432],[[202,259,211,1141],[334,231,340,1110]]],
 [[445,27,442,412],[445,899,442,419],[[649,281,661,1158],[769,240,783,1121]]],
 [[0,441,450,418],[0,1329,449,409],[[206,694,209,1592],[333,664,338,1566]]],
 [[443,462,444,412],[443,1341,444,416],[[648,694,657,1588],[771,661,778,1557]]],
 [[6,22,454,425],[6,899,454,433],[[208,279,206,1149],[333,244,342,1110]]],
 [[449,5,438,424],[449,892,438,422],[[649,281,659,1148],[779,245,782,1110]]],
 [[0,440,466,440],[0,1325,466,445],[[241,702,249,1584],[375,663,374,1548]]],
 [[461,450,426,421],[461,1330,426,429],[[641,694,647,1571],[765,658,776,1540]]],
 [[0,53,466,527],[0,655,464,532],[[222,284,227,946],[366,299,374,943]]],
 [[406,118,418,452],[411,719,407,459],[[549,369,553,996],[717,365,721,996]]],
 [[765,34,489,541],[765,636,489,551],[[861,352,865,980],[1018,329,1022,958]]]
];
// 家人紧靠在一起，按帽檐和脸颊分开，保留三个人自己的发型和朝向。
const family=[
 ['M0 40H468V177Q416 245 409 329Q407 352 438 387L456 479L420 579H0Z',
  'M0 650H476V802Q422 857 416 929L461 1077L421 1186H0Z'],
 ['M405 320Q418 124 610 119Q795 121 823 316L778 422Q789 560 616 568Q463 562 448 433L447 411Z',
  'M413 929Q431 720 610 727Q785 715 818 933L776 1036Q768 1174 616 1179Q482 1179 446 1021Z'],
 ['M772 217L900 34H1254V578H816L770 508L780 426L821 341Q809 268 772 217Z',
  'M775 823L896 628H1254V1195H816L770 1110L778 1035L816 939Q813 884 775 823Z']
];
const size=192,cache=new Map();
function layer(){
 const c=document.createElement('canvas');c.width=c.height=size;
 return c
}
function draw(im,n,full,blink){
 const [x,y,w,h]=portraits[n][+full],s=size/Math.max(w,h);
 const ox=(size-w*s)/2-x*s,oy=(size-h*s)/2-y*s;
 const c=layer(),g=c.getContext('2d');
 g.imageSmoothingQuality='high';g.save();g.setTransform(s,0,0,s,ox,oy);
 if(n>=8)g.clip(new Path2D(family[n-8][+full]));
 g.drawImage(im,x,y,w,h,x,y,w,h);g.restore();
 if(blink){
  // 只换眼睛，保留等菜的嘴型、眼镜和发丝。眼皮边缘柔化，不逐帧重画。
  for(const [ax,ay,bx,by] of portraits[n][2]){
   const r=n>7?72:54,eye=layer(),e=eye.getContext('2d');
   e.setTransform(s,0,0,s,ox,oy);e.translate(ax,ay);e.scale(1,.86);
   const mask=e.createRadialGradient(0,0,.71*r,0,0,r);
   mask.addColorStop(0,'#000');mask.addColorStop(1,'#0000');
   e.fillStyle=mask;e.fillRect(-r,-r,2*r,2*r);
   e.globalCompositeOperation='source-in';e.scale(1,1/.86);
   e.drawImage(im,-bx,-by);g.drawImage(eye,0,0)
  }
 }
 return c
}
function face(im,n,full,blink=false){
 const k=n+':'+(full?'smile':blink?'blink':'look'),c=layer();
 const render=()=>{
  if(!cache.has(k))cache.set(k,draw(im,n,full,blink));
  c.getContext('2d').drawImage(cache.get(k),0,0)
 };
 if(im.complete&&im.naturalWidth)render();else im.addEventListener('load',render,{once:true});
 return c
}
const el=cls=>{const node=document.createElement('span');node.className=cls;return node};
function bubble(im,n,full){
 const b=el('mood'),a=el('thought'),frame=el('moodFace'),status=el('moodSign');
 b.dataset.mood=full?'happy':'wait';b.dataset.guest=n;b.setAttribute('aria-hidden','true');
 b.style.setProperty('--phase',-((n*7+3)%13)*.23+'s');
 b.style.setProperty('--blink-time',(3.21+n%4*.39)+'s');
 frame.append(face(im,n,full));
 if(!full){
  const blink=face(im,n,false,true);blink.className='blink';frame.append(blink);
  status.append(el('pearl'),el('pearl'),el('pearl'))
 }else{
  status.innerHTML='<svg viewBox="0 0 40 40"><path d="M20 35C16 30 2 22 2 12C2 2 14 -1 20 8C26 -1 38 2 38 12C38 22 24 31 20 35Z" fill="#ef5040" stroke="#fff6cd" stroke-width="3"/><path d="M8 13Q9 8 13 8" fill="none" stroke="#ffc8a6" stroke-width="3.5" stroke-linecap="round"/></svg>';
  a.append(el('twinkle'))
 }
 a.append(frame,status);b.append(a);return b
}
// 每张坐姿和步姿的发顶相对于原画中心线的水平偏移、距离画布上缘的高度。
const side=[[27,21],[24,21],[12,23],[10,25],[32,30],[5,27],[-4,15],[-8,24],[15,17],null,[8,16]];
const middle=[[2,10],[-10,10],[-8,11],[0,8],[0,7],[-3,9],[7,1],[0,5],null,[-3,30]];
const moving=[[15,20],[22,22],[0,20],[-2,26],[18,27],[-10,25],[-14,18],[-28,24],[-2,15],[-8,86],[2,15]];
function seated(im,n,full,pos,table,cx,base,h,pixels){
 const b=bubble(im,n,full),[dx,dy]=pos===1?middle[n]:side[n],s=h/pixels;
 const x=cx+(pos===0?-dx:dx)*s,y=base-h+dy*s;
 // 前后排的两把椅子靠得近，气泡稍向各自桌心收，尾尖仍对着发顶。
 let inset=0;
 if(table===3)inset=pos===0?1.1:-1.1;
 if(table===0&&pos===2)inset=-.88;
 if(table===1&&pos===0)inset=n===8 ? .55 : .88;
 b.style.setProperty('--tip',.53*inset+'cqw');
 if(inset<0||table===1&&n===8)b.classList.add('insideEdge');
 b.style.left=(x/15.36+inset)+'%';b.style.top=y/10.24+'%';
 if(table>1)b.classList.add('distant');
 return b
}
function walking(im,n,leave,rear,heightPercent){
 const b=bubble(im,n,leave),[dx,dy]=moving[n];
 const height=n>=8?483:421;
 b.style.left=(50+dx/height*heightPercent/15*100)+'%';
 b.style.top=dy/height*100+'%';
 if(leave)b.style.scale='-1 1';
 if(rear)b.classList.add('distant');
 return b
}
window.DinerMood={seated,walking};
})();
