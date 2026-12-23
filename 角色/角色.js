// 桌面窗口以原生存档为准。直接打开 HTML 时使用同源本地记录。
(() => {
  'use strict';
  const names={qian:'广阿绣',ni:'广小彩'}, key='zaojile.chef';
  const valid=id=>id==='ni'||id==='qian';
  function apply(id){
    window.chefID=id;
    window.chefName=names[id];
    document.documentElement.dataset.chef=id;
  }
  let id=window.chefID;
  if(!valid(id)){try{id=localStorage.getItem(key)}catch{}}
  apply(valid(id)?id:'qian');
  window.setChef=id=>{
    if(!valid(id))return;
    apply(id);
    if(window.ZJBook?.active){window.ZJBook.record({chef:id});return}
    try{localStorage.setItem(key,id)}catch{}
    window.webkit?.messageHandlers?.chefChoice?.postMessage(id);
  };
  window.chefSheet=id=>'05铺浆/'+(id==='ni'?'小昵':'')+'表情.webp';
  window.chefFrame=(id,n)=>id==='ni'
    ? [[13,417,830,13,417,833,14,420,835][n],[1,415,833][Math.floor(n/3)],400,408]
    : [[21,413,831][n%3],3+418*Math.floor(n/3),384,408];
  const portraits=new Map(), requests=new WeakMap();
  window.chefPortrait=async(canvas,id,n)=>{
    const req=Symbol();
    requests.set(canvas,req);
    if(!portraits.has(id)){
      const img=new Image();img.src=window.chefSheet(id);
      portraits.set(id,img.decode().then(()=>img));
    }
    const img=await portraits.get(id);
    if(requests.get(canvas)!==req)return;
    const rect=window.chefFrame(id,n), c=canvas.getContext('2d');
    const w=canvas.width,h=canvas.height,k=Math.min(w/rect[2],h/rect[3]);
    c.clearRect(0,0,w,h);c.save();
    c.translate(w/2,h/2);c.scale(id==='ni'?k:-k,k);
    c.drawImage(img,...rect,-rect[2]/2,-rect[3]/2,rect[2],rect[3]);
    c.restore();
  };
})();
