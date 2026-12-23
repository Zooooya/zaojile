// 只有外层窗口持有两首曲子。切换步骤或重播片头只会替换内页。
(()=>{
 'use strict';
 let quiet=false;
 try{quiet=localStorage.getItem('zaojile.muted')==='1'}catch{}
 const tracks=['Html','Dim Sum at Dawn'].map((name,i)=>{
   const audio=new Audio('音效/'+name+'.m4a');
   audio.loop=true;audio.preload=i?'metadata':'auto';audio.volume=0;
   return audio
 });
 let sel=0,duck=false,unlocked=false,fade=0,ctx;
 function context(){
   if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();
   return ctx
 }
 function mix(){
   cancelAnimationFrame(fade);
   if(quiet||document.hidden){
     for(const a of tracks){a.volume=0;if(!a.paused)a.pause()}
     return
   }
   const gains=sel?[0,.092]:[duck?.055:.115,0];
   const active=tracks[sel];
   if(unlocked&&active.paused)active.play().catch(()=>{});
   const from=tracks.map(a=>a.volume),t=performance.now();
   function frame(n){
     const k=Math.min(1,Math.max(0,(n-t)/260));
     for(let i=0;i<2;i++){
       const a=tracks[i];a.volume=from[i]*(1-k)+gains[i]*k;
       if(k===1&&i!==sel&&!a.paused)a.pause()
     }
     if(k<1)fade=requestAnimationFrame(frame)
   }
   frame(t);
 }
 window.teaMusic={
   context,
   route(page){const next=+(page==='星海小灶.html');if(next!==sel||duck){sel=next;duck=false;mix()}},
   toggle(value){if(quiet!==value){quiet=value;mix()}},
   lower(value){if(duck!==value){duck=value;mix()}},
   wake(){
     if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{});
     if(!unlocked||tracks[sel].paused){unlocked=true;mix()}
   }
 };
 document.addEventListener('visibilitychange',mix);
 window.addEventListener('pageshow',e=>{if(e.persisted)mix()});
 const ui=document.createElement('iframe');ui.title='灶急了！';ui.allow='autoplay; fullscreen';
 ui.style.cssText='position:fixed;inset:0;border:0;width:100%;height:100%';
 ui.src='开篇.html?v=144'+(location.hash||'&intro=1');document.body.replaceChildren(ui);
})();
