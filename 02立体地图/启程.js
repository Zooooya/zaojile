// Same camera, sky effects and pointer trail survive both pages. The coordinates match
// the 1536 × 1024 design grid (rendered at 3072 × 2048). Only Guangdong lifts out of its recess.
(() => {
'use strict';
const get=id=>document.getElementById(id);
const front=get('titleTerrain'),cover=get('titleLayer');
const box=get('relief'),island=get('island'),body=get('mainland'),gd=get('south'),wall=get('edge'),
      pointer=get('province'),badge=get('guangdong'),crest=get('crest'),home=get('toTitle'),start=get('begin');
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>x*x*(3-2*x),curve=(x,a,b)=>ease(clamp((x-a)/(b-a)));
let target=false,age=0,lastTarget=null,listen=false,init=false,ready=false,focus=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const DURATION=1.93, liftStart=.34;
const keys=window.gdLiftKeys||[],frames=[];
const motion=document.createElement('canvas');
motion.id='gdMotion';motion.width=624;motion.height=640;motion.hidden=true;
gd.after(motion);
const ink=motion.getContext('2d',{alpha:true});
let sequence=false,previous=-1;
async function prepareLift(){
  if(keys.length!==73||!ink||reduce.matches)return;
  // 触屏浏览器沿用同一条浮起轨迹和独立省片，不同时持有 73 帧全分辨率图像。
  if(window.phoneStandalone || (matchMedia('(pointer:coarse)').matches && !location.protocol.startsWith('file')))return;
  // Limit concurrent local decodes and only switch to the sequence once every frame is ready.
  try{
    let next=0;
    await Promise.all(Array.from({length:6},async()=>{
      while(next<keys.length){
        const n=next++,im=new Image();
        im.src='02立体地图/浮起/'+String(n).padStart(2,'0')+'.webp';
        await im.decode();
        if(im.naturalWidth!==624||im.naturalHeight!==640)throw Error('广东动画帧尺寸');
        frames[n]=im;
      }
    }));
    sequence=true;
  }catch{sequence=false;frames.length=0}
}
const transforms={base:0,rise:0,alpha:0,pulse:0,path:0,label:0,elapsed:0,tilt:0};
function display(v){
  const mix=curve(v,0,.42);
  // The whole map settles before the province springs out of its socket.
  const y=-17*curve(v,.08,.71)-3.4*Math.sin(Math.PI*curve(v,.31,.88))**2;
  const f=Math.round(clamp((v-liftStart)/1.2)*72);
  const [lift,angle]=keys[f]||[43*curve(v,.5,1.14),0];
  const path=curve(v,.9,1.48),opacity=curve(v,1.28,1.63);
  Object.assign(transforms,{base:y,rise:lift,tilt:angle,alpha:mix,pulse:curve(v,.19,.81),path,label:opacity,elapsed:v});
  // One camera move through the crossfade keeps both map outlines registered.
  const shift='translate3d(0,'+(100*y/1024)+'%,0)';
  cover.hidden=mix===1;
  if(!cover.hidden)front.style.transform=v>0?shift:'none';
  box.style.opacity=mix;box.hidden=v<=0;
  start.style.opacity=1-curve(v,0,.24);start.hidden=v>=.24;
  if(v>0){
    island.style.transform=shift;
    if(sequence){
      if(previous!==f){
        // The Blender render contains the true plate, oblique axis and sheared sleeve.
        // Copy the entire alpha rectangle in one operation so no empty frame is exposed.
        ink.globalCompositeOperation='copy';ink.drawImage(frames[f],0,0);
        previous=f;motion.dataset.frame=String(f);
      }
      gd.hidden=wall.hidden=true;motion.hidden=false;
    }else{
      gd.hidden=wall.hidden=false;motion.hidden=true;
      gd.style.transform='translate3d(0,'+(-100*lift/1024)+'%,0)';
      wall.style.opacity=curve(lift,3,36);
    }
    const b=curve(v,1.285,1.7),settle=Math.sin(Math.PI*curve(v,1.43,1.89))**2;
    crest.style.opacity=opacity;
    crest.style.transform='translate3d('+((1-b)*-1.45)+'%,'+((1-b)*.8)+'%,0) scale('+(1-(1-b)*.09+.022*settle)+')';
  }
  const usable=target&&ready&&v>=1.51;
  for(const el of [pointer,badge])if(el.hidden===usable)el.hidden=!usable;
  home.hidden=!target||v<.45;home.style.opacity=curve(v,.45,.8);
  if(usable&&focus){badge.focus({preventScroll:true});focus=false}
  if(!target&&v===0&&focus){start.focus({preventScroll:true});focus=false}
  if(listen&&v>=.545){listen=false;chime([659.25,784,987.77]);}
}
function change(travel,instant=false,keyboard=false,silent=false){
  const before=target;
  target=travel;focus=keyboard;listen=!silent&&target&&!before&&!instant&&!reduce.matches;
  get('map').classList.toggle('titlePage',!target);
  if(instant||reduce.matches)age=target?DURATION:0;
  if(!ready)age=0;
  lastTarget=null;display(age);
}
function tick(dt){
  if(!ready)return transforms;
  const limit=target?DURATION:0;
  if(reduce.matches)age=limit;
  else age=target?Math.min(limit,age+dt):Math.max(limit,age-dt*1.78);
  if(lastTarget!==age){display(age);lastTarget=age}
  return transforms;
}
const loaded=Promise.all([prepareLift(),...[...box.querySelectorAll('img')].map(img=>img.decode())]).then(()=>{
  ready=true;
  change(location.hash==='#map',location.hash==='#atlas'||location.hash==='#map'&&!init);
});
start.onclick=e=>{if(!target){window.zaoSound('start')||chime([392,523.25]);refocus=e.detail===0;location.hash='map'}};
home.onclick=e=>{if(target){window.zaoSound('button')||chime([523.25,392]);refocus=e.detail===0;location.hash=''}};
function choose(){
  if(!target&&age===0) start.click();
}
reduce.addEventListener('change',()=>change(target,true));
window.mapTravel={tick,loaded,choose,change,
  get frame(){return sequence?previous:-1},get depth(){return age},get choosing(){return target},get usable(){return !badge.hidden},
  launch(){init=true;change(location.hash==='#map',true,false,true)},
  seek(t){target=t>0;display(age=clamp(t/DURATION)*DURATION);lastTarget=age;}
};
})();
