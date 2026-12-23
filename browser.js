// 旧书签可能直接指向封面。统一走常驻入口，保留图册位置。
if(self===top && /^https?:$/.test(location.protocol) && decodeURI(location.pathname).endsWith('/开篇.html')){
 const url=new URL('./',location.href);url.search='?v=150';url.hash=location.hash;
 location.replace(url.href)
}
(()=>{
  window.teaDesktop=true;
  const key='zaojile.rollBest.v1';
  function read(){
    let old;
    try{old=JSON.parse(localStorage.getItem(key))}catch{}
    return Array.from({length:6},(_,i)=>Number.isInteger(old?.[i])&&old[i]>=7&&old[i]<=15?old[i]:0);
  }
  function refresh(){
    if(window.ZJBook?.active)return;
    window.stallBest=read();
    window.dispatchEvent(new Event('stallbestchange'));
  }
  window.stallBest=read();
  window.saveRollBest=(i,n)=>{
    if(!Number.isInteger(i)||i<0||i>5||!Number.isInteger(n)||n<7||n>15)return;
    const a=read();a[i]=Math.max(n,a[i]);
    try{localStorage.setItem(key,JSON.stringify(a))}catch{}
  };
  addEventListener('pageshow',e=>{if(e.persisted){refresh();if(window.Xinghai&&document.getElementById('inside'))location.reload()}});
  addEventListener('storage',e=>{if(e.key===key)refresh()});
})();
(()=>{
 if(parent===window)return;
 let music;try{music=parent.teaMusic}catch{return}
 if(!music)return;
 const go=()=>music.route(decodeURIComponent(location.pathname.split('/').pop()));
 go();addEventListener('pageshow',go);
 for(const name of ['pointerdown','touchend','keydown','click'])addEventListener(name,e=>{if(e.isTrusted)music.wake()},{capture:true,passive:true});
})();
