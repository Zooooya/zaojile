// 只在进入铺浆时计算一次小昵的衣袖。袖子以外的原画、投影与流体材质独立绘制。
// 不在游戏画布上挂滤镜。两张动作纹理都完成并确认布面可见后再一起使用。
window.prepareCostume = function(){
  if(window.chefID!=='ni')return;
  function sleeve(source){
    const surface=document.createElement('canvas');
    const w=surface.width=source.naturalWidth,h=surface.height=source.naturalHeight;
    const c=surface.getContext('2d',{willReadFrequently:true});
    c.drawImage(source,0,0);
    if(c.getImageData(w/2,h*.6,1,1).data[3]<240)throw Error('布面不可见');
    const width=Math.ceil(w*.15),top=Math.floor(h*.72);
    for(const left of [0,w-width]){
      const rect=c.getImageData(left,top,width,h-top), p=rect.data;
      for(let i=0;i<p.length;i+=4){
        const r=p[i],g=p[i+1],b=p[i+2],sat=Math.max(0,g-r);
        if(sat<3 || !p[i+3])continue;
        const tint=Math.min(1,(sat-3)/15);
        p[i]+=tint*(g+.68*sat-r);
        p[i+1]-=tint*.45*sat;
        p[i+2]+=tint*(g-.74*sat-b);
      }
      c.putImageData(rect,left,top);
    }
    for(const a of ['id','class','hidden'])if(source.hasAttribute(a))surface.setAttribute(a,source.getAttribute(a));
    if(source.alt)surface.setAttribute('aria-label',source.alt);
    return surface;
  }
  try{
    const layers=['pour','hands'].map(id=>document.getElementById(id));
    const fresh=layers.map(sleeve);
    layers.forEach((el,i)=>el.replaceWith(fresh[i]));
  }catch(err){console.warn('保留原画衣袖',err)}
};
