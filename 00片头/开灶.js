// The native shell grants one launch. The offline renderer alone gets a seekable clock.
(() => {
  'use strict';
  const html=document.documentElement, preview=!!window.__brandPreview;
  const ink=window.brandStrokes;
  delete window.brandStrokes;
  if(!html.classList.contains('kindling'))return;
  const stage=document.getElementById('stage'), title=document.getElementById('titleInk');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const coverItems=['map','book','sound','chefSwitch','miniKeys'].map(id=>document.getElementById(id));
  const layer=document.createElement('button'),canvas=document.createElement('canvas');
  layer.id='brandCurtain';layer.type='button';layer.setAttribute('aria-label','灶急了！跳过片头，进入封面');
  layer.append(canvas); stage.append(layer);
  const listeners=new AbortController(), options={signal:listeners.signal,capture:true};
  let ended=false,playing=false,draw,last=null,time=0,raf=0,hint=0,deadline=0,runCover=false;
  const frames=[];
  // R20 仅在真实片头的第一帧起播。完整播放时保留跨封面的尾音。
  let introStarted=false,introAttempted=false;
  function stopIntro(){
    if(!introStarted)return;
    introStarted=false;
    window.zaoSound?.('-intro');
  }
  if(!preview){
    window.zaoSound?.('warmIntro');
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stopIntro()});
    window.addEventListener('hashchange',stopIntro,{once:true});
    window.addEventListener('pagehide',stopIntro,{once:true});
  }
  function load(file){
    const im=new Image();im.src='00片头/'+file+'.webp';
    frames.push(im.decode());return im;
  }
  function restartCover(){
    if(!runCover){runCover=true;html.classList.remove('kindling');window.coverScene?.sync()}
  }
  function resize(){
    const w=Math.min(3072,Math.max(720,Math.round(stage.clientWidth*Math.min(3,devicePixelRatio||1))));
    if(w!==canvas.width){canvas.width=w;canvas.height=Math.round(w*2/3)}
  }
  function paint(t){
    resize();
    if(!preview&&t>=4.10)restartCover();
    const u=Math.max(0,Math.min(1,(t-4.55)/.11));
    title.style.opacity=u*u*(3-2*u);
    layer.hidden=t>=4.70;
    if(t>=3.90)layer.classList.remove('prompt');
    draw(t);
  }
  function finish(reason){
    if(ended)return;
    if(reason!=='complete')stopIntro();
    ended=true;cancelAnimationFrame(raf);clearTimeout(deadline);clearTimeout(hint);
    listeners.abort();title.style.removeProperty('opacity');
    coverItems.forEach(el=>{el.inert=false});
    layer.remove();canvas.width=canvas.height=1;
    html.classList.remove('kindling','ignited');html.dataset.brandEnd=reason;
    delete window.brandIntro;delete window.createStoveRenderer;delete window.stoveEyes;delete window.makeMarketLantern;delete window.marketMorning;
    delete window.makeTableLambs;delete window.makeLambArt;
    delete window.brandAudio;delete window.__brandLaunch;window.coverScene?.sync();
  }
  function playback(now){
    if(ended||document.hidden)return;
    if(!introAttempted){
      introAttempted=true;
      introStarted=true;window.zaoSound?.('intro');
    }
    if(last!==null)time+=Math.max(0,(now-last)/1000); // 以实际经过时间对齐原声，隐藏时 resume 会清空 last
    last=now;
    if(time>=4.70){finish('complete');return}
    try{paint(time);raf=requestAnimationFrame(playback)}catch(e){console.warn(e);finish('error')}
  }
  function resume(){
    if(preview||ended||!playing)return;
    cancelAnimationFrame(raf);last=null;
    if(!document.hidden)raf=requestAnimationFrame(playback);
  }
  const audio=preview?null:window.brandAudio;
  let waiting=false,opening=false;
  const label=document.createElement('span');
  label.className='brandAction';
  function ask(){
    waiting=true;layer.classList.add('waiting');layer.append(label);
    label.textContent='有声播放';layer.setAttribute('aria-label','有声播放片头，按 Esc 跳过');
  }
  function go(){
    if(ended||playing)return;
    clearTimeout(deadline);waiting=false;opening=false;label.remove();
    layer.classList.remove('waiting');layer.setAttribute('aria-label','跳过片头，进入封面');
    playing=true;resume();
  }
  function launch(){
    if(ended||playing||opening)return;
    if(!audio||audio.muted){go();return}
    opening=true;label.textContent='正在开灶…';
    clearTimeout(deadline);
    deadline=setTimeout(()=>finish('unavailable'),12000);
    audio.start().then(ok=>{
      if(ended)return;
      if(ok||audio.muted)go();
      else{opening=false;clearTimeout(deadline);ask()}
    }).catch(()=>finish('unavailable'));
  }
  function skip(e){
    e.preventDefault();e.stopImmediatePropagation();
    if(waiting&&e.key!=='Escape'){launch();return}
    finish('skip');
  }
  if(!preview){
    coverItems.forEach(el=>{el.inert=true});
    layer.addEventListener('click',skip,options);
    layer.addEventListener('pointermove',()=>{
      if(time<.12||time>3.88)return;
      layer.classList.add('prompt');clearTimeout(hint);
      hint=setTimeout(()=>layer.classList.remove('prompt'),1200);
    },options);
    window.addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
      if(['Escape','Enter',' '].includes(e.key))skip(e);
    },options);
    window.addEventListener('pagehide',()=>finish('away'),options);
    window.addEventListener('hashchange',()=>finish('away'),options);
    document.addEventListener('visibilitychange',resume,options);
    media.addEventListener('change',()=>{if(media.matches)finish('reduced')},options);
    deadline=setTimeout(()=>finish('unavailable'),audio?15000:4200);
  }
  const art={market:load('西关茶市'),body:load('砂锅'),lids:Array.from({length:9},(_,i)=>load('锅盖'+i))};
  const ready=Promise.all([...frames,title.decode(),window.makeLambArt.ready]).then(()=>{
    if(ended)return;
    draw=window.createStoveRenderer(canvas,art,ink);
    paint(0);
    clearTimeout(deadline);html.classList.add('ignited');
    if(audio&&!audio.muted){
      ask();
      if(audio.running)launch();
    }else go();
  });
  window.brandIntro=preview?{ready,seek:paint}:{ready,get elapsed(){return time}};
  clearTimeout(window.brandDeadline);
  if(!preview)ready.catch(e=>{console.warn('片头未能载入，已进入封面',e);finish('error')});
})();
