// A single orthographic camera. Cycles renders the actual moving brick, joinery
// and tile meshes. Interactive paper actors and the UI stay independent of the plate.
(() => {
  'use strict';
  const get=id=>document.getElementById(id),stage=get('stage'), still=get('view');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const present=()=>stage.dataset.page==='market';
  if(stage.classList.contains('expanding')||!present()||reduce.matches){stage.classList.remove('rising');return}
  // Foot positions, sparks and the marker split share the original camera coordinates.
  // The video cache and the visible backing store use real export pixels.
  const W=1728,H=1152;
  const layer=document.createElement('canvas');
  layer.width=2160;layer.height=1440;layer.id='marketPop';layer.setAttribute('aria-hidden','true');
  layer.hidden=true;still.after(layer);
  const c=layer.getContext('2d',{alpha:false});
  c.setTransform(layer.width/W,0,0,layer.height/H,0,0);
  const keys=['girl','chen','mark'];
  const parts={};
  const clamp=n=>Math.max(0,Math.min(1,n)), smooth=n=>n*n*(3-2*n), progress=(t,a,b)=>clamp((t-a)/(b-a));
  const clip=document.createElement('video');
  clip.muted=clip.defaultMuted=clip.playsInline=true;
  clip.preload='auto';clip.disablePictureInPicture=true;
  clip.setAttribute('aria-hidden','true');
  clip.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:-3;pointer-events:none';
  layer.before(clip);
  let done=false,manual=false,raf=0,tail=null,elapsed=0,deadline;
  let suspended=false,previous=0;
  let riseStarted=false;
  function startRise(){
    if(done||manual||suspended||document.hidden||riseStarted||!present()||reduce.matches)return;
    if(clip.paused||clip.seeking||clip.currentTime>.16)return;
    riseStarted=true;
    window.zaoSound('rise');
  }
  const popped=new Set();
  function stopRise(){
    for(const id of popped)window.zaoSound('-'+id);
    // 出场历史保留到本次动画结束，避免回到窗口时重响。
    if(riseStarted){riseStarted=false;window.zaoSound('-rise')}
    clip.removeEventListener('playing',startRise);
  }
  clip.addEventListener('playing',startRise);
  const folder='03西关早市/入场/';
  // Keep all 90 Blender frames. Only the building sequence runs at 45 fps.
  const fps=45, length=90/fps, duration=length+1;
  const plate=document.createElement('canvas');
  const bg=plate.getContext('2d',{alpha:false});
  let last=-1;
  function sample(){
    if(clip.readyState<2)return;
    const i=Math.min(length*fps-1,Math.floor(clip.currentTime*fps+.001));
    if(i===last)return;
    bg.drawImage(clip,0,0,plate.width,plate.height);
    last=i;
  }
  const film=new Promise((resolve,reject)=>{
    clip.addEventListener('loadeddata',()=>{
      const w=clip.videoWidth,h=clip.videoHeight;
      if(![1440,1920,2160].includes(w)||2*w!==3*h||!(Math.abs(clip.duration-length)<=.035)){
        reject(Error('unexpected film '+w+'×'+h+' '+clip.duration));return;
      }
      plate.width=w;plate.height=h;
      resolve();
    },{once:true});
    clip.addEventListener('error',()=>{reject(Error('street film '+clip.error?.code));finish('error')},{once:true});
    clip.src=folder+'筑街.mp4';
    clip.load();
  });
  const primed=Promise.all([film,...keys.map(k=>{
    const img=new Image();parts[k]=img;img.src=folder+(k==='girl'&&window.chefID==='ni'?'ni':k)+'.webp';
    return img.decode().then(()=>{
      if(img.naturalWidth<W||img.naturalWidth*2!==img.naturalHeight*3)throw Error('unexpected layer '+k);
    });
  }),still.decode()]);
  function stamp(name,opacity=1){
    if(opacity<=0)return;
    c.globalAlpha=clamp(opacity);c.drawImage(parts[name],0,0,W,H);
  }
  function twinkle(x,y,u,k=1){
    if(u<=0||u>=1)return;
    c.save();c.translate(x,y);c.rotate(-.4+u*.65);
    c.globalAlpha=Math.sin(u*Math.PI);c.scale(k,k);
    c.beginPath();c.moveTo(0,-12);c.quadraticCurveTo(1,-1,8,0);c.quadraticCurveTo(1,1,0,12);
    c.quadraticCurveTo(-1,1,-8,0);c.quadraticCurveTo(-1,-1,0,-12);
    c.fillStyle='#fffcca';c.shadowColor='#ff9f15';c.shadowBlur=8;c.fill();c.restore();
  }
  function pop(name,t,begin,x,y,h,lean){
    const p=progress(t,begin,begin+.38);
    if(!p)return;
    const id=name==='chen'?'popChen':'pop';
    if(!manual&&!popped.has(id)){
      popped.add(id);
      if(!document.hidden && t-begin<.13)window.zaoSound(id);
    }
    // Paper standees spring up at their feet. Uniform scale preserves the portrait.
    const launch=1-(1-clamp(p/.48))**3;
    const jump=progress(p,.03,.76);
    const dy=-(4*jump*(1-jump))*h;
    const size=.28+.72*launch+.042*Math.sin(Math.PI*progress(p,.26,.67))-.018*Math.sin(Math.PI*progress(p,.68,1));
    c.save();c.translate(x,y+dy);c.rotate(lean*(1-p)**2*Math.cos(p*6));c.scale(size,size);
    c.translate(-x,-y);stamp(name,clamp(p*7));c.restore();
    const u=progress(t,begin+.05,begin+.48);
    for(let i=0;i<6;i++){
      const angle=-.28-i*.5,dist=(52+u*77)*(1+.18*(i%2));
      twinkle(x+Math.cos(angle)*dist,y-9+Math.sin(angle)*dist+30*u*u,u,.39+.35*(i%2));
    }
  }
  // Cue times refer to the original 30 fps storyboard, trimmed at frame 22.
  // Convert to plate frames before mapping to playback time, as in 起街.py.
  const lights=[[385,450,1.92],[692,416,2.23],[993,266,2.66],[545,192,2.84],
                [782,165,3.15],[915,89,3.42],[1247,284,3.58],[1410,391,3.79],
                [548,515,3.58],[682,439,3.86],[641,569,3.98],[919,643,4.22]].map(([x,y,t])=>[x,y,(t*30-22)/1.25/fps]);
  let announced=false;
  function draw(t){
    elapsed=t;
    layer.hidden=false;
    c.globalAlpha=1;c.drawImage(plate,0,0,W,H);
    for(const [x,y,delay] of lights){
      const local=(t-delay)*fps/30;
      const u=progress(local,0,.30);
      twinkle(x+12*u,y+7-34*u,u,.78);
      twinkle(x-14-8*u,y+13-24*u,progress(local,.037,.249),.43);
    }
    // Actor animation uses real seconds relative to the end of construction.
    const actorTime=t-length;
    pop('girl',actorTime,0,805,747,29,-.12);
    pop('chen',actorTime,.17,1034,726,18,.08);
    const m=progress(actorTime,.48,.76);
    if(m>0){
      if(!announced&&!manual){announced=true;window.zaoSound('order')}
      // drawImage crops in source pixels, even after the destination transform.
      const mark=parts.mark,mw=mark.naturalWidth,mh=mark.naturalHeight;
      const sy=Math.round(545*mh/H),dy=sy*H/mh;
      c.globalAlpha=smooth(m);
      c.drawImage(mark,0,sy,mw,mh-sy,0,dy,W,H-dy);
      c.save();c.translate(1049,448);const z=.66+.34*(1-(1-m)**3)+.07*Math.sin(m*Math.PI);
      c.scale(z,z);c.translate(-1049,-448);c.globalAlpha=clamp(3*m);c.drawImage(mark,0,0,mw,sy,0,0,W,dy);c.restore();
    }
    const k=smooth(progress(actorTime,.54,.79));
    get('talk').style.opacity=k;get('talk').style.translate='0 '+(1-k)*12+'px';
    get('glint').style.opacity=k;
    // Cross into the high-sample still only when feet, table and marker align exactly.
    const settle=smooth(progress(actorTime,.80,1));
    if(settle>0){
      c.save();c.globalAlpha=settle;c.imageSmoothingQuality='high';
      c.drawImage(still,0,0,W,H);c.restore();
    }
  }
  function tick(now){
    if(done||manual||suspended)return;
    if(stage.classList.contains('expanding')||!present()||reduce.matches){finish('away');return}
    // The audio-free film is the master clock. A slow decoder cannot cause
    // a character to jump out before the last bamboo table leg has landed.
    sample();
    if(clip.ended||clip.currentTime>=length-.002){
      if(tail===null)tail=length;
      else tail+=Math.min(.074,(now-previous)/1000);
    }
    previous=now;
    const t=tail??clip.currentTime;
    if(t>=duration){finish('complete');return}
    draw(t);raf=requestAnimationFrame(tick);
  }
  function skip(e){
    if((e.type==='click'||e.type==='pointerdown')&&e.composedPath().includes(get('sound')))return;
    if(e.type==='keydown'){
      if(e.metaKey||e.ctrlKey||e.altKey||['Meta','Alt','Shift','Control'].includes(e.key))return;
      if(e.key==='Escape'&&present()){e.preventDefault();e.stopImmediatePropagation()}
    }
    finish('skip');
  }
  const events=['pointerdown','keydown','click','hashchange','pagehide'];
  function finish(reason){
    if(done)return;
    done=true;if(reason!=='complete')stopRise();cancelAnimationFrame(raf);clearTimeout(deadline);
    for(const event of events)window.removeEventListener(event,skip,true);
    reduce.removeEventListener('change',finish);
    document.removeEventListener('visibilitychange',visibility);
    stage.classList.remove('rising');
    stage.dataset.entry=typeof reason==='string'?reason:'reduced';
    get('talk').style.removeProperty('opacity');get('talk').style.removeProperty('translate');get('glint').style.removeProperty('opacity');
    layer.remove();clip.pause();clip.removeAttribute('src');clip.load();clip.remove();
    plate.width=plate.height=layer.width=layer.height=1;
    for(const key of keys)delete parts[key];
    delete window.streetIntro;
  }
  function visibility(){
    if(done||manual||stage.dataset.entry!=='building')return;
    suspended=document.hidden;cancelAnimationFrame(raf);
    if(suspended){if(riseStarted||popped.size)stopRise();clip.pause();clearTimeout(deadline)}
    else play();
  }
  function play(){
    if(done||manual||suspended)return;
    previous=performance.now();
    clearTimeout(deadline);
    deadline=setTimeout(()=>finish('timeout'),10500);
    if(tail===null&&!clip.ended)clip.play().catch(()=>{if(!manual&&!suspended)finish('unavailable')});
    raf=requestAnimationFrame(tick);
  }
  for(const event of events)window.addEventListener(event,skip,true);
  document.addEventListener('visibilitychange',visibility);
  reduce.addEventListener('change',finish);
  stage.dataset.entry='loading';
  deadline=setTimeout(()=>finish('unavailable'),6400);
  window.streetIntro={
    ready:primed,
    get elapsed(){return elapsed},
    get decoded(){return last},
    get dimensions(){return [plate.width,layer.width,...keys.map(k=>parts[k].naturalWidth),still.naturalWidth]},
    async seek(t){
      manual=true;stopRise();cancelAnimationFrame(raf);clearTimeout(deadline);clip.pause();
      await primed;
      const n=Math.min(length*fps-1,Math.max(0,Math.floor(t*fps+.0001)));
      if(last!==n||clip.seeking){
        await new Promise((resolve,reject)=>{
          const limit=setTimeout(()=>reject(Error('seek timeout '+n)),3500);
          clip.addEventListener('seeked',()=>{clearTimeout(limit);resolve()},{once:true});
          clip.currentTime=(n+.40)/fps;
        });
        sample();
      }
      draw(t);
      for(const a of document.getAnimations()){a.pause();a.currentTime=t*1000}
    }
  };
  primed.then(()=>{
    if(done||manual)return;
    clearTimeout(deadline);
    sample();draw(0);stage.dataset.entry='building';
    if(document.hidden){suspended=true;return}
    play();
  }).catch(()=>finish('error'));
})();
