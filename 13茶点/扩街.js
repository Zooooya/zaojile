(()=>{
const mode=location.hash.slice(1);
if(!['shrimp','siumai'].includes(mode))return;
const bun=mode==='siumai',title=bun?'干蒸烧卖':'水晶虾饺';
if(bun&&!Xinghai.studied()[1]){location.replace('开篇.html#atlas');return}
const stage=el('stage'), layer=document.createElement('canvas'),c=layer.getContext('2d');
stage.classList.remove('rising','counterOpen');stage.classList.add('expanding');
layer.id='lanes';layer.width=2304;layer.height=1536;layer.setAttribute('aria-label','西关早市 · '+title+'铺');
el('view').after(layer);
const hero=window.chefID==='ni'?'ni':'girl';
const m={"canvas": [3072, 2048], "fps": 45, "originalRect": [384, 256, 2304, 1536], "background": "分层/background.webp", "market": "分层/market.webp", "shops": {"shrimp": {"name": "水晶虾饺", "world": [-3.36, 11.41, 0.0], "rotationZ": 0, "anchor": [533.38, 1306.61], "sign": [698.33, 1131.79], "gate": {"file": "分层/shrimp-gate.webp", "rect": [772, 1090, 311, 281], "anchor": [928, 1240], "origin": [156, 150]}, "still": {"file": "分层/shrimp.webp", "rect": [66, 776, 997, 945], "anchor": [533.38, 1306.61], "origin": [467.38, 530.61]}, "layers": [{"file": "分层/shrimp-01-street.webp", "rect": [66, 1059, 997, 662], "anchor": [533.38, 1492.73], "origin": [467.38, 433.73], "world": [-3.36, 11.41, -2.18], "start": 0, "peak": 11, "end": 18}, {"file": "分层/shrimp-02-frame.webp", "rect": [263, 883, 541, 524], "anchor": [533.38, 1306.61], "origin": [270.38, 423.61], "world": [-3.36, 11.41, 0.0], "start": 9, "peak": 20, "end": 27}, {"file": "分层/shrimp-03-counter.webp", "rect": [460, 1163, 359, 264], "anchor": [639.28, 1355.03], "origin": [179.28, 192.03], "world": [-3.36, 9.85, 0.0], "start": 18, "peak": 29, "end": 36}, {"file": "分层/shrimp-04-baskets.webp", "rect": [267, 1011, 574, 420], "anchor": [639.28, 1244.89], "origin": [372.28, 233.89], "world": [-3.36, 9.85, 1.29], "start": 27, "peak": 38, "end": 45}, {"file": "分层/shrimp-05-tiles.webp", "rect": [220, 802, 629, 372], "anchor": [533.38, 1034.26], "origin": [313.38, 232.26], "world": [-3.36, 11.41, 3.19], "start": 36, "peak": 47, "end": 54}, {"file": "分层/shrimp-06-sign.webp", "rect": [560, 1027, 251, 198], "anchor": [682.72, 1108.52], "origin": [122.72, 81.52], "world": [-3.36, 9.21, 3.12], "start": 45, "peak": 56, "end": 63}, {"file": "分层/shrimp-07-rim.webp", "rect": [429, 866, 209, 124], "anchor": [533.38, 946.32], "origin": [104.38, 80.32], "world": [-3.36, 11.41, 4.22], "start": 54, "peak": 65, "end": 72}, {"file": "分层/shrimp-08-mascot.webp", "rect": [410, 776, 247, 156], "anchor": [533.38, 917.29], "origin": [123.38, 141.29], "world": [-3.36, 11.41, 4.56], "start": 63, "peak": 74, "end": 81}]}, "siumai": {"name": "干蒸烧卖", "world": [11.41, -3.36, 0.0], "rotationZ": -90, "anchor": [2538.62, 1306.61], "sign": [2373.67, 1131.79], "gate": {"file": "分层/siumai-gate.webp", "rect": [1988, 1090, 311, 281], "anchor": [2144, 1240], "origin": [156, 150]}, "still": {"file": "分层/siumai.webp", "rect": [1985, 762, 1022, 956], "anchor": [2538.62, 1306.61], "origin": [553.62, 544.61]}, "layers": [{"file": "分层/siumai-01-street.webp", "rect": [1985, 1041, 1022, 677], "anchor": [2538.62, 1492.73], "origin": [553.62, 451.73], "world": [11.41, -3.36, -2.18], "start": 0, "peak": 11, "end": 18}, {"file": "分层/siumai-02-frame.webp", "rect": [2268, 884, 541, 521], "anchor": [2538.62, 1306.61], "origin": [270.62, 422.61], "world": [11.41, -3.36, 0.0], "start": 9, "peak": 20, "end": 27}, {"file": "分层/siumai-03-counter.webp", "rect": [2253, 1163, 359, 264], "anchor": [2432.72, 1355.03], "origin": [179.72, 192.03], "world": [9.85, -3.36, 0.0], "start": 18, "peak": 29, "end": 36}, {"file": "分层/siumai-04-baskets.webp", "rect": [2230, 1011, 576, 421], "anchor": [2432.72, 1244.89], "origin": [202.72, 233.89], "world": [9.85, -3.36, 1.29], "start": 27, "peak": 38, "end": 45}, {"file": "分层/siumai-05-tiles.webp", "rect": [2225, 802, 629, 372], "anchor": [2538.62, 1034.26], "origin": [313.62, 232.26], "world": [11.41, -3.36, 3.19], "start": 36, "peak": 47, "end": 54}, {"file": "分层/siumai-06-sign.webp", "rect": [2261, 1026, 251, 200], "anchor": [2389.28, 1108.52], "origin": [128.28, 82.52], "world": [9.21, -3.36, 3.12], "start": 45, "peak": 56, "end": 63}, {"file": "分层/siumai-07-rim.webp", "rect": [2434, 867, 209, 122], "anchor": [2538.62, 946.32], "origin": [104.62, 79.32], "world": [11.41, -3.36, 4.22], "start": 54, "peak": 65, "end": 72}, {"file": "分层/siumai-08-mascot.webp", "rect": [2436, 762, 204, 183], "anchor": [2538.62, 917.29], "origin": [102.62, 155.29], "world": [11.41, -3.36, 4.56], "start": 63, "peak": 74, "end": 81}]}}, "actors": {"girl": "03西关早市/入场/girl.webp", "ni": "03西关早市/入场/ni.webp", "chen": "03西关早市/入场/chen.webp", "mark": "03西关早市/入场/mark.webp"}};
const imgs={},clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
function piece(a,u=1,d=0,opacity=1){
 if(!a||!imgs[a.file]||!imgs[a.file].complete||!imgs[a.file].naturalWidth)return;
 const [x,y]=a.anchor;c.save();c.globalAlpha=opacity;c.translate(x,y+d);c.scale(u,u);c.translate(-x,-y);c.drawImage(imgs[a.file],...a.rect);c.restore()
}
// 最后七帧让带底色的分件画面淡出，避免两层半透明轮廓叠色。
let built=null;
function build(k,f){
 if(f<0)return;
 const a=m.shops[k];piece(a.gate,1,0,ease(f/11));
 if(f>=88){piece(a.still);if(k===mode)built=null;return}
 if(f>81){
  if(!built){
   const [x,y,w,h]=a.still.rect,scale=c.getTransform().a;
   const left=Math.floor(x*scale)-3,top=Math.floor(y*scale)-3;
   const patch=document.createElement('canvas');
   patch.width=Math.ceil(w*scale)+7;patch.height=Math.ceil(h*scale)+7;
   const g=patch.getContext('2d');
   g.drawImage(c.canvas,-left,-top);
   parts(a,81);
   const complete=document.createElement('canvas');
   complete.width=patch.width;complete.height=patch.height;
   complete.getContext('2d').drawImage(c.canvas,-left,-top);
   c.save();c.resetTransform();c.drawImage(patch,left,top);c.restore();
   built={patch:complete,left,top};
  }
  piece(a.still);
  c.save();c.resetTransform();c.globalAlpha=1-ease((f-81)/7);
  c.drawImage(built.patch,built.left,built.top);c.restore();return
 }
 parts(a,f)
}
function parts(a,f){
 for(const l of a.layers){
  if(f<l.start)continue;
  const u=ease((f-l.start)/11),v=ease((f-l.peak)/7);
  piece(l,1.04*u-.04*v,27*(1-u)-3.6*(u-v))
 }

}
function draw(f){
 frame=f;
 c.setTransform(.75,0,0,.75,0,0);c.drawImage(imgs[m.background],0,0,3072,2048);
 const z=1+(1-ease(f/36))/3;c.translate(1536,1024);c.scale(z,z);c.translate(-1536,-1024);
 c.drawImage(imgs[m.market],...m.originalRect);
 if(bun)build("shrimp",90);build(mode,f-36);
 for(const n of [hero,'chen','mark']){if(n==='mark')c.globalAlpha=ease((f-130+9)/9);c.drawImage(imgs[m.actors[n]],...m.originalRect)}c.globalAlpha=1
}
const lines=bun?['虾饺做得真漂亮！这次试试干蒸烧卖。记得留一个小口，不要把它捏合。',
 '陈伯，我托住底部，轻轻收紧边缘，给顶部留一圈花边。','对了！再点一点鱼籽，做好后趁热端过来。']:
 ['早上好！今天想吃一笼水晶虾饺。皮要擀得薄，还要看得见里面的虾仁。',
 '陈伯，皮这么薄，夹起来会不会破？','边缘薄一点，中间厚一些。沿着一边捏出弯弯的梳背，就可以了。'];
const talk=el('talk'),goOn=el('accept');
let index=-1,ready=false,frame=0,last=null,raf=0,rose=false;
const voice=bun?'chenBun':'chenHar';
function stopVoice(){window.zaoSound('-'+voice)}
function say(i){
 if(i>=lines.length){stopVoice();window.zaoSound('start');location.href='水晶虾饺.html#'+(bun?'siumai':'school');return}
 index=i;stopVoice();el('dialog').hidden=false;talk.hidden=true;
 el('speaker').textContent=i===1?window.chefName:'陈伯';el('speech').textContent=lines[i];
 el('dialog').setAttribute('aria-label',el('speaker').textContent+'　'+lines[i]);
 for(const key of ['mix','make'])el(key).hidden=true;
 goOn.hidden=false;goOn.textContent=i===2?'学做'+(bun?'烧卖':'虾饺')+' ›':'下一句 ›';
 if(!less.matches)el('speech').animate([{opacity:.25,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:240});
 if(!i&&!quiet&&!document.hidden)window.zaoSound(voice)
}
function finish(){
 if(index>=0)return;
 cancelAnimationFrame(raf);frame=130;if(ready)draw(130);window.zaoSound('-rise');say(0)
}
function tick(now){
 if(document.hidden||frame>=130)return;
 if(last!==null)frame+=Math.min(80,now-last)*.045;last=now;
 if(frame>=35&&!rose){rose=true;window.zaoSound('rise')}
 if(frame>=130){finish();return}
 draw(frame);raf=requestAnimationFrame(tick)
}
talk.textContent='跳过扩建 ›';talk.onclick=finish;
goOn.onclick=()=>{window.zaoSound('button');say(index+1)};
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||!['Escape','Enter',' '].includes(e.key))return;
 if(e.key!=='Escape'&&e.target.closest?.('button,a'))return;
 e.stopImmediatePropagation();e.preventDefault();if(e.repeat)return;
 if(index<0)finish();else if(e.key==='Escape'){stopVoice();location.href='开篇.html#atlas'}else goOn.click()
},true);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){cancelAnimationFrame(raf);stopVoice();last=null}
 else if(ready&&frame<130)raf=requestAnimationFrame(tick)
});
addEventListener('pagehide',()=>{cancelAnimationFrame(raf);stopVoice()});
addEventListener('pageshow',e=>{if(e.persisted&&frame<130&&ready){cancelAnimationFrame(raf);last=null;raf=requestAnimationFrame(tick)}});
// 先等背景、早市和当前铺位的底图，动画就可以开场。分件图在后台逐张解码，
// 到达后会补进当前帧，避免 Promise.all 把整段扩建卡在最后一张图片上。
const load=file=>{
 const img=imgs[file]=new Image();img.decoding='async';img.src=file.startsWith('分层/')?'13茶点/'+file+'?v=151':file;
 return new Promise(resolve=>{
  const done=()=>{
   if(typeof img.decode==='function')img.decode().catch(()=>{}).finally(()=>resolve(img));
   else resolve(img)
  };
  if(img.complete)done();else{img.onload=done;img.onerror=()=>resolve(img)}
 })
};
const shopFiles=k=>{const s=m.shops[k];return [s.gate,s.still,...s.layers].map(a=>a.file)};
const core=[m.background,m.market,m.actors[hero],m.actors.chen,m.actors.mark,...shopFiles(mode).slice(0,2)];
const deferred=(bun?['shrimp','siumai']:['shrimp']).flatMap(shopFiles).filter(file=>!core.includes(file));
Promise.all(core.map(load)).then(()=>{
 ready=true;draw(frame);if(less.matches)finish();else raf=requestAnimationFrame(tick)
});
Promise.all(deferred.map(load)).then(()=>{if(ready){draw(frame>=130?130:frame)}});
})();
