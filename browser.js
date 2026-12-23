(()=>{
  window.teaDesktop=true;
  const key='zaojile.rollBest.v1';
  function read(){
    let old;
    try{old=JSON.parse(localStorage.getItem(key))}catch{}
    return Array.from({length:6},(_,i)=>Number.isInteger(old?.[i])&&old[i]>=7&&old[i]<=15?old[i]:0);
  }
  function refresh(){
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
