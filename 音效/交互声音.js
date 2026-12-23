// 独立网页版在真实手势发生后才打开声音。Mac 客户端和离屏审稿继续走原通道。
(() => {
  'use strict';
  const native=window.webkit?.messageHandlers?.kitchenAudio;
  const page=decodeURIComponent(location.pathname.split('/').pop());
  let player;
  try{if(window!==parent)player=parent.teaMusic}catch{}
  const browser=!native && /^https?:$/.test(location.protocol);
  if(browser && page==='开篇.html' && !location.hash){
    const entry=new URL(location.href);
    let replay=entry.searchParams.get('replay')==='1';
    try{replay ||= sessionStorage.getItem('once.replay')==='1'}catch{}
    const explicit=replay||entry.searchParams.get('intro')==='1';
    let seen=false;
    try{
      seen=sessionStorage.getItem('zaojile.started')==='1';
      sessionStorage.setItem('zaojile.started','1');
    }catch{}
    const back=performance.getEntriesByType?.('navigation')?.[0]?.type==='back_forward';
    if(!back && (explicit || !seen))window.__brandLaunch=true;
    if(explicit){
      entry.searchParams.delete('intro');
      try{history.replaceState(history.state,'',entry.href)}catch{}
    }
  }
  function webPlayer(){
    const Context=window.AudioContext||window.webkitAudioContext;
    const gains={gdUp:0.253,leaf:0.35,kite1:0.246,kite2:0.258,kite3:0.246,kite4:0.246,wrong:0.23,eggTap:0.316,eggFlow:0.246,clothDown:0.341,clothUp:0.35,onion1:0.268,onion2:0.246,onion3:0.246,onion4:0.246,beef1:0.35,beef2:0.246,beef3:0.246,beef4:0.246,beef5:0.284,beef6:0.35,beef7:0.336,beef8:0.35,beef9:0.35,
      hover:.075,button:.74,start:.60,pop:.22,popChen:.22,intro:.26,rise:.16,chen:.23,chenHar:.24,chenBun:.30,order:.55,pour:.95,fill:.11,
      fail:.30,reward:.39,finish:.83,in:.26,out:.17,scrape:.16,soy:.31,steam:.28,timer:.16,birds:.80,xhStreet:.86,xhHall:.92,xhDoor:.19};
    const pref='zaojile.muted';
    const buffers=new Map(),live=new Map(),wanted=new Set();
    let quiet=false,paused=false,away=false,ctx,master,birds;
    const blocked=()=>quiet||paused||away||document.hidden;
    function restore(){
      try{quiet=localStorage.getItem(pref)==='1'}catch{}
      window.setMarketQuiet?.(quiet);
      sync();
    }
    function checkSwitch(){
      const button=document.getElementById('sound');
      if(!button)return;
      const off=button.getAttribute('aria-pressed')==='false';
      if(off===quiet)return;
      quiet=off;
      try{localStorage.setItem(pref,quiet?'1':'0')}catch{}
      sync();
    }
    function stop(id){
      const item=live.get(id);
      live.delete(id);
      if(item?.source)try{
        if((id.startsWith('chen')||id==='intro')&&item.level&&ctx.state==='running'&&!blocked()){
          item.level.gain.setValueAtTime(item.level.gain.value,ctx.currentTime);
          item.level.gain.linearRampToValueAtTime(0,ctx.currentTime+.03);
          item.source.stop(ctx.currentTime+.04);
        }else item.source.stop();
      }catch{try{item.source.stop()}catch{}}
      if(id==='birds')birds?.pause();
    }
    function prepare(id){
      if(!buffers.has(id)){
        const request=fetch('音效/'+id+'.wav').then(r=>{
          if(!r.ok)throw Error(String(r.status));
          return r.arrayBuffer();
        }).then(data=>ctx.decodeAudioData(data));
        buffers.set(id,request);
      }
      return buffers.get(id);
    }
    function start(id,loop){
      if(!ctx||blocked()||!Object.hasOwn(gains,id))return;
      const old=live.get(id);
      if(old && (loop||!old.source||old.source.buffer.duration>.5))return;
      stop(id);
      const item={};live.set(id,item);
      // 长鸟声流式播放，解码只为短采样保留。通过 Web Audio 控制移动端音量。
      if(id==='birds'){
        try{
          if(!birds){
            birds=new Audio('音效/birds.m4a');birds.loop=true;
            const level=ctx.createGain();level.gain.value=gains.birds;
            ctx.createMediaElementSource(birds).connect(level).connect(master);
          }
          birds.play().catch(()=>{if(live.get(id)===item)stop(id)});
        }catch{stop(id)}
        return;
      }
      const actor=id==='pop'||id==='popChen', file=actor?'pop':id;
      const queued=performance.now();
      prepare(file).then(buffer=>{
        if(live.get(id)!==item)return;
        const delay=(performance.now()-queued)/1000;
        // 双铺首句随当前对话生效。切句、静音或离开时会从 live 移除，慢网仍能等到录音。
        const dialogue=id==='chenHar'||id==='chenBun';
        if(blocked()||(!loop&&delay>((actor||id==='intro') ? .09 : dialogue ? Infinity : id==='chen' ? 1.5 : .55))||((actor||id==='rise'||id==='intro')&&ctx.state!=='running')){stop(id);if(id==='xhDoor')sync();return}
        const source=ctx.createBufferSource(),level=ctx.createGain();
        item.source=source;item.level=level;
        source.buffer=buffer;source.loop=loop;level.gain.value=gains[id];
        source.connect(level).connect(master);
        source.onended=()=>{if(live.get(id)===item)live.delete(id);source.disconnect();level.disconnect();if(id==="xhDoor")sync();else if(id==="intro"||id.startsWith("chen"))syncMusic()};
        source.start(0,id==='xhDoor'?doorOffset+delay:(id==='rise'||id==='intro')?delay:0);
        if(id==='intro'||id.startsWith('chen'))syncMusic();
      }).catch(()=>{buffers.delete(file);if(live.get(id)===item){stop(id);if(id==="xhDoor")sync()}});
    }
    const shop=page==='星海小灶.html',song=shop?'Dim Sum at Dawn':'Html';
    let music,gain,doorOffset=0;
    function syncMusic(){
      if(player){
        if(!away){
          player.toggle(quiet);
          player.lower(!!(live.get('intro')?.source||live.get('chen')?.source||live.get('chenHar')?.source||live.get('chenBun')?.source));
        }
        return
      }
      if(blocked()||!ctx||document.getElementById('brandCurtain')?.classList.contains('waiting')){music?.pause();return}
      if(!music){
        music=new Audio('音效/'+song+'.m4a');music.loop=true;
        gain=ctx.createGain();gain.gain.value=0;
        ctx.createMediaElementSource(music).connect(gain).connect(ctx.destination);
        try{music.currentTime=Number(sessionStorage.getItem('zaojile.'+song))||0}catch{}
      }
      if(music.paused)music.play().catch(()=>{});
      const duck=!shop&&(live.get('intro')?.source||live.get('chen')?.source||live.get('chenHar')?.source||live.get('chenBun')?.source);
      gain.gain.setTargetAtTime(duck?.035:.115,ctx.currentTime,duck?.025:.14);
    }
    addEventListener('pagehide',()=>{away=true;sync();if(music){music.pause();try{sessionStorage.setItem('zaojile.'+song,music.currentTime)}catch{}}});
    const clips={qian:['qianServe',.24],ni:['niServe',.36]};
  let film=null;
  function warm(chef){
    if(!clips[chef]||!['下馅.html','水晶虾饺.html'].includes(page))return;
    const [id]=clips[chef];
    ensureContext();
    return prepare(id).catch(()=>{buffers.delete(id);return null});
  }
  function silence(){
    if(!film?.node)return;
    const node=film.node;film.node=null;
    try{node.stop()}catch{}
    node.disconnect();
  }
  function syncFilm(){
    const f=film;
    if(!f)return;
    const v=f.video;
    if(blocked()||f.waiting||v.paused||v.ended||v.seeking||v.readyState<2||ctx?.state!=='running'){
      silence();return;
    }
    if(!f.buffer){
      if(!f.pending){
        f.pending=true;
        warm(f.chef).then(buffer=>{
          f.pending=false;
          if(f===film&&buffer){f.buffer=buffer;syncFilm()}
        });
      }
      return;
    }
    const now=ctx.currentTime,t=v.currentTime;
    if(t>=f.buffer.duration){silence();return}
    if(f.node&&f.rate===v.playbackRate&&Math.abs(f.from+(now-f.start)*f.rate-t)<.075)return;
    silence();
    const node=ctx.createBufferSource();
    f.node=node;f.start=now;f.from=t;f.rate=v.playbackRate;
    node.buffer=f.buffer;
    node.playbackRate.value=f.rate;
    node.connect(f.gain);
    node.start(now,t);
  }
  window.serveTrack={warm,attach(video,chef){
    film?.detach();
    if(!clips[chef]||!['下馅.html','水晶虾饺.html'].includes(page))return;
    ensureContext();
    const gain=ctx.createGain();
    gain.gain.value=clips[chef][1];
    gain.connect(ctx.destination);
    const events=new AbortController(),opt={signal:events.signal};
    const f=film={video,chef,gain,waiting:true,detach(){
      if(film!==f)return;
      events.abort();silence();gain.disconnect();film=null;
    }};
    video.addEventListener('playing',()=>{f.waiting=false;syncFilm()},opt);
    for(const name of ['waiting','pause','ended','error','seeking','emptied']){
      video.addEventListener(name,()=>{f.waiting=true;silence()},opt);
    }
    for(const name of ['timeupdate','ratechange'])video.addEventListener(name,syncFilm,opt);
    ctx.addEventListener('statechange',syncFilm,opt);
    warm(chef).then(buffer=>{if(film===f&&buffer){f.buffer=buffer;syncFilm()}});
    return f.detach;
  }};
    function sync(){
      syncFilm();
      syncMusic();
      if(blocked()){for(const id of live.keys())stop(id)}
      else for(const id of wanted)if(id!=='xhHall'||!live.has('xhDoor'))start(id,true);
    }
    function ensureContext(){
      if(ctx)return;
      ctx=player?.context()||new Context();master=ctx.createGain();
      master.gain.value=.60;master.connect(ctx.destination);
    }
    // 早市是新文档。允许自动播放的 WebView 可随动画起播，受限网页不在下次点击补响。
    if(page==='西关早市.html'){
      try{
        if(localStorage.getItem(pref)!=='1'){
          ensureContext();
          prepare('rise').catch(()=>buffers.delete('rise'));
          prepare('pop').catch(()=>buffers.delete('pop'));
          const line=location.hash==='#shrimp'?'chenHar':location.hash==='#siumai'?'chenBun':'chen';
          prepare(line).catch(()=>buffers.delete(line));
        }
      }catch{}
    }
    // 让首帧等到手势解锁、原声解码都完成。超时或切走时由片头控制器取消。
    if(page==='开篇.html'&&window.__brandLaunch){
      const ready=()=>prepare('intro').then(()=>ctx.state==='running'&&!blocked());
      window.brandAudio={
        get muted(){return quiet},
        get running(){return ctx?.state==='running'},
        async start(){
          if(quiet||document.hidden)return false;
          ensureContext();
          const opened=ctx.state==='running'?Promise.resolve():ctx.resume();
          await Promise.all([opened,ready()]);
          return ctx.state==='running'&&!blocked();
        }
      };
    }
    function unlock(e){
      if(!e.isTrusted || (quiet&&!e.target.closest?.('#sound')))return;
      try{
        ensureContext();
        if(shop)prepare('xhDoor').catch(()=>buffers.delete('xhDoor'));if(ctx.state!=='running')ctx.resume().catch(()=>{});
        sync();
      }catch{}
    }
    let extraWarm=false;
    function primeExtras(){
      if(extraWarm||!ctx||quiet)return;
      extraWarm=true;
      const scene={'开篇.html':/^(gdUp|leaf|kite|wrong)/,'端框铺浆.html':/^(cloth|wrong)/,
        '下馅.html':/^(egg|beef|onion|wrong)/,'星海小灶.html':/^(eggTap|beef|onion|wrong)/}[page];
      if(scene)for(const id of Object.keys(gains))if(scene.test(id))prepare(id).catch(()=>buffers.delete(id));
    }
    document.addEventListener('pointerdown',primeExtras,{passive:true});
    document.addEventListener('keydown',primeExtras);
    for(const type of ['pointerdown','touchend','keydown','click'])document.addEventListener(type,unlock,{capture:true,passive:true});
    document.addEventListener('DOMContentLoaded',()=>{
      restore();
      const b=document.getElementById('sound');
      if(b)new MutationObserver(checkSwitch).observe(b,{attributes:true,attributeFilter:['aria-pressed']});
    },{once:true});
    document.addEventListener('visibilitychange',sync);
    addEventListener('storage',e=>{if(e.key===pref)restore()});
    addEventListener('pageshow',()=>{away=false;restore()});
    return {postMessage(key){
      checkSwitch();
      if(shop&&['xhOutside','xhInside','xhOpen','xhReplay'].includes(key)){
        const outside=key==='xhOutside',other=outside?'xhHall':'xhStreet';
        wanted.delete(other);stop(other);stop('xhDoor');
        wanted.add(outside?'xhStreet':'xhHall');
        if(key==='xhOpen'||key==='xhReplay'){
          stop('xhHall');doorOffset=key==='xhReplay'?.30:.70;start('xhDoor',false);
        }
        sync();return;
      }
      if(key==='warmIntro'){
        try{
          if(localStorage.getItem(pref)!=='1'&&!document.hidden){
            ensureContext();prepare('intro').catch(()=>buffers.delete('intro'));
          }
        }catch{}
        return;
      }
      if(key==='intro'&&ctx?.state!=='running')return;
      if(key==='intro')player?.wake();
      if(key==='leave'){away=true;paused=false;wanted.clear();sync();return}
      if(key==='pause'||key==='resume'){paused=key==='pause';sync();return}
      if(key[0]==='-'){const id=key.slice(1);wanted.delete(id);stop(id);return}
      if(key[0]==='+'){
        const id=key.slice(1);
        if(['steam','timer','birds'].includes(id)){wanted.add(id);sync()}
        return;
      }
      if((key==='pop'||key==='popChen'||key==='rise'||key==='order')&&page==='西关早市.html'&&ctx?.state!=='running')return;
      start(key,false);
    }};
  }
  const bus=native||(browser&&(window.AudioContext||window.webkitAudioContext)?webPlayer():null);
  const last = new Map();
  // Count accepted actions, not raw pointer samples. Rotate without immediate repeats.
  const variants = {kite:4,beef:9,onion:4};
  const take = Object.create(null);
  function play(name) {
    if (!bus) return false;
    const cooldown = {beef:110,onion:135,eggTap:160,wrong:230,leaf:550,clothUp:110,clothDown:110,hover:175,button:75,start:120,fill:105,order:380,finish:340,reward:500}[name];
    if (cooldown) {
      const now = performance.now();
      if (document.hidden || now-(last.get(name)??-Infinity)<cooldown) return true;
      last.set(name,now);
    }
    if(Object.hasOwn(variants,name)){
      const count=variants[name];
      const i=take[name]??Math.floor(Math.random()*count);
      take[name]=(i+1)%count;
      name+=String(i+1);
    }
    bus.postMessage(name);
    return true;
  }
  window.zaoSound = play;
  if (!bus) return;
  const target = e => e.target.closest?.('button:not(:disabled),a[href]');
  const hover = node => {
    if (!node || node.id==='brandCurtain' || node.id==='sound' || node.closest('[inert],[hidden]')) return;
    play('hover');
  };
  let dwell=0,over=null,tab=false;
  function cancel(){ clearTimeout(dwell); over=null }
  document.addEventListener('pointerover',e=>{
    const node=target(e);
    if(e.pointerType!=='mouse'||e.buttons||!node||node===over)return;
    cancel();over=node;
    dwell=setTimeout(()=>{ if(over===node && node.matches(':hover:not(:disabled)'))hover(node) },115);
  });
  document.addEventListener('pointerout',e=>{if(over && !over.contains(e.relatedTarget))cancel()});
  document.addEventListener('pointerdown',()=>{tab=false;cancel()},true);
  document.addEventListener('keydown',e=>{tab=e.key==='Tab'||e.key==='ArrowLeft'||e.key==='ArrowRight'},true);
  document.addEventListener('focusin',e=>{if(tab)hover(target(e));tab=false});
  // 有专属反馈的操作在其状态实际变更处发声，下面只处理普通控件。
  document.addEventListener('click',e=>{
    cancel();
    const b=target(e);
    if(!b||b.id==='sound'||b.id==='brandCurtain')return;
    if(page==='口味试搭.html'){
      play(b.id==='new'?'order':b.closest('#food')&&!b.hasAttribute('data-less')?'fill':'button');
    }else if(page==='开篇.html'){
      if(b.id==='chefDismiss')play('button');
    }else if(page==='西关早市.html'){
      if(b.matches('#mix,#make,#returnBook'))play('button');
    }else if(page==='端框铺浆.html'){
      if(!b.closest('#steps')||b.id==='help')play('button');
    }else if(page==='下馅.html'){
      if(!b.matches('#plain,#undo,#retry,#steamAction'))play('button');
    }
  },true);
  addEventListener('pagehide',()=>{cancel();play('leave')});
  addEventListener('pageshow',()=>{
    if(page==='西关早市.html')play('+birds');
  });
})();
