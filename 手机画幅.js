// 横屏安装版通过 UA 或 WKUserScript 标记；局域网试玩识别触屏手机。
(()=>{
  const root=document.documentElement;
  const native=!!window.phoneStandalone||navigator.userAgent.includes('ZaoPhone');
  const phone=native||(/iPhone|iPod|Android.+Mobile/.test(navigator.userAgent)||
    (matchMedia('(pointer: coarse)').matches&&Math.min(screen.width,screen.height)<580));
  if(!phone)return;
  window.phoneStandalone=native;
  const style=document.createElement('style');
  style.textContent=`
    html[data-phone]{
      --safe-l:max(env(safe-area-inset-left,0px),var(--android-l,0px));
      --safe-r:max(env(safe-area-inset-right,0px),var(--android-r,0px));
      --safe-b:max(env(safe-area-inset-bottom,0px),var(--android-b,0px));
      --safe-t:max(env(safe-area-inset-top,0px),var(--android-t,0px));
      overscroll-behavior:none;-webkit-text-size-adjust:100%;text-size-adjust:100%
    }
    html[data-phone=turn] body:after{
      position:fixed;inset:0;z-index:2147483647;display:grid;place-content:center;white-space:pre;
      text-align:center;content:"灶急了！\\A 请把手机横过来";touch-action:none;
      color:#144e43;font:600 24px/2.1 ink,serif;letter-spacing:2px;
      background:linear-gradient(#fff8de55,#fff7decf),url("云海纸面.webp") 50%/cover
    }`;
  document.head.append(style);
  let orderWasClosed=false;
  function orient(){
    const turn=innerHeight>innerWidth;
    const next=turn?'turn':'landscape';
    if(root.dataset.phone===next)return;
    root.dataset.phone=next;
    if(turn){
      const panel=document.getElementById('curtain');
      if(panel?.hidden&&window.trayOrder){orderWasClosed=true;document.getElementById('avatar')?.click()}
    }else if(orderWasClosed){orderWasClosed=false;document.getElementById('resume')?.click()}
  }
  orient();addEventListener('resize',orient);addEventListener('pageshow',orient);
})();
