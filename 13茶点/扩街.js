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
const m={"canvas": [3072, 2048], "fps": 45, "originalRect": [384, 256, 2304, 1536], "background": "分层/background.webp", "market": "分层/market.webp", "shops": {"shrimp": {"name": "水晶虾饺", "world": [-3.36, 11.41, 0.0], "rotationZ": 0, "anchor": [533.38, 1306.61], "sign": [698.33, 1131.79], "gate": {"file": "分层/shrimp-gate.webp", "rect": [772, 1090, 311, 281], "anchor": [928, 1240], "origin": [156, 150]}, "still": {"file": "分层/shrimp.webp", "rect": [68, 782, 993, 951], "anchor": [533.38, 1306.61], "origin": [465.38, 524.61]}, "layers": [{"file": "分层/shrimp-01-street.webp", "rect": [68, 1067, 993, 666], "anchor": [533.38, 1492.73], "origin": [465.38, 425.73], "world": [-3.36, 11.41, -2.18], "start": 0, "peak": 11, "end": 18}, {"file": "分层/shrimp-02-frame.webp", "rect": [263, 884, 540, 523], "anchor": [533.38, 1306.61], "origin": [270.38, 422.61], "world": [-3.36, 11.41, 0.0], "start": 9, "peak": 20, "end": 27}, {"file": "分层/shrimp-03-counter.webp", "rect": [460, 1164, 359, 260], "anchor": [639.28, 1355.03], "origin": [179.28, 191.03], "world": [-3.36, 9.85, 0.0], "start": 18, "peak": 29, "end": 36}, {"file": "分层/shrimp-04-baskets.webp", "rect": [266, 1020, 543, 409], "anchor": [639.28, 1244.89], "origin": [373.28, 224.89], "world": [-3.36, 9.85, 1.29], "start": 27, "peak": 38, "end": 45}, {"file": "分层/shrimp-05-tiles.webp", "rect": [220, 802, 628, 372], "anchor": [533.38, 1034.26], "origin": [313.38, 232.26], "world": [-3.36, 11.41, 3.19], "start": 36, "peak": 47, "end": 54}, {"file": "分层/shrimp-06-sign.webp", "rect": [560, 1026, 251, 199], "anchor": [682.72, 1108.52], "origin": [122.72, 82.52], "world": [-3.36, 9.21, 3.12], "start": 45, "peak": 56, "end": 63}, {"file": "分层/shrimp-07-rim.webp", "rect": [426, 868, 215, 114], "anchor": [533.38, 946.32], "origin": [107.38, 78.32], "world": [-3.36, 11.41, 4.22], "start": 54, "peak": 65, "end": 72}, {"file": "分层/shrimp-08-mascot.webp", "rect": [407, 782, 253, 143], "anchor": [533.38, 917.29], "origin": [126.38, 135.29], "world": [-3.36, 11.41, 4.56], "start": 63, "peak": 74, "end": 81}]}, "siumai": {"name": "干蒸烧卖", "world": [11.41, -3.36, 0.0], "rotationZ": -90, "anchor": [2538.62, 1306.61], "sign": [2373.67, 1131.79], "gate": {"file": "分层/siumai-gate.webp", "rect": [1988, 1090, 311, 281], "anchor": [2144, 1240], "origin": [156, 150]}, "still": {"file": "分层/siumai.webp", "rect": [2011, 766, 993, 967], "anchor": [2538.62, 1306.61], "origin": [527.62, 540.61]}, "layers": [{"file": "分层/siumai-01-street.webp", "rect": [2011, 1080, 993, 653], "anchor": [2538.62, 1492.73], "origin": [527.62, 412.73], "world": [11.41, -3.36, -2.18], "start": 0, "peak": 11, "end": 18}, {"file": "分层/siumai-02-frame.webp", "rect": [2268, 884, 541, 528], "anchor": [2538.62, 1306.61], "origin": [270.62, 422.61], "world": [11.41, -3.36, 0.0], "start": 9, "peak": 20, "end": 27}, {"file": "分层/siumai-03-counter.webp", "rect": [2253, 1163, 358, 263], "anchor": [2432.72, 1355.03], "origin": [179.72, 192.03], "world": [9.85, -3.36, 0.0], "start": 18, "peak": 29, "end": 36}, {"file": "分层/siumai-04-baskets.webp", "rect": [2263, 1020, 543, 409], "anchor": [2432.72, 1244.89], "origin": [169.72, 224.89], "world": [9.85, -3.36, 1.29], "start": 27, "peak": 38, "end": 45}, {"file": "分层/siumai-05-tiles.webp", "rect": [2225, 802, 629, 372], "anchor": [2538.62, 1034.26], "origin": [313.62, 232.26], "world": [11.41, -3.36, 3.19], "start": 36, "peak": 47, "end": 54}, {"file": "分层/siumai-06-sign.webp", "rect": [2261, 1026, 251, 200], "anchor": [2389.28, 1108.52], "origin": [128.28, 82.52], "world": [9.21, -3.36, 3.12], "start": 45, "peak": 56, "end": 63}, {"file": "分层/siumai-07-rim.webp", "rect": [2431, 868, 215, 114], "anchor": [2538.62, 946.32], "origin": [107.62, 78.32], "world": [11.41, -3.36, 4.22], "start": 54, "peak": 65, "end": 72}, {"file": "分层/siumai-08-mascot.webp", "rect": [2440, 766, 197, 178], "anchor": [2538.62, 917.29], "origin": [98.62, 151.29], "world": [11.41, -3.36, 4.56], "start": 63, "peak": 74, "end": 81}]}}, "actors": {"girl": "03西关早市/入场/girl.webp", "ni": "03西关早市/入场/ni.webp", "chen": "03西关早市/入场/chen.webp", "mark": "03西关早市/入场/mark.webp"}};
const imgs={},clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
function piece(a,u=1,d=0,opacity=1){
 const [x,y]=a.anchor;c.save();c.globalAlpha=opacity;c.translate(x,y+d);c.scale(u,u);c.translate(-x,-y);c.drawImage(imgs[a.file],...a.rect);c.restore()
}
function build(k,f){
 if(f<0)return;
 const a=m.shops[k];piece(a.gate,1,0,ease(f/11));
 if(f>=88){piece(a.still);return}
 for(const l of a.layers){
  if(f<l.start)continue;
  const u=ease((f-l.start)/11),v=ease((f-l.peak)/7);
  piece(l,1.04*u-.04*v,27*(1-u)-3.6*(u-v))
 }
 if(f>81)piece(a.still,1,0,ease((f-81)/7))
}
function draw(f){
 frame=f;
 c.setTransform(.75,0,0,.75,0,0);c.drawImage(imgs[m.background],0,0,3072,2048);
 const z=1+(1-ease(f/36))/3;c.translate(1536,1024);c.scale(z,z);c.translate(-1536,-1024);
 c.drawImage(imgs[m.market],...m.originalRect);
 if(bun)build("shrimp",90);build(mode,f-36);
 for(const n of [hero,'chen','mark']){if(n==='mark')c.globalAlpha=ease((f-130+9)/9);c.drawImage(imgs[m.actors[n]],...m.originalRect)}c.globalAlpha=1
}
const lines=bun?['虾饺整得几靓喎！今次试吓干蒸烧卖，记住留返个口，唔好捏埋呀！',
 '陈伯，咁我托住个底，轻轻收一收腰，留返上面朵花。','啱喇！再点少少鱼籽，趁热端过嚟啦！']:
 ['早晨呀！今日想食笼水晶虾饺，皮要薄，仲要睇得见入面只虾㗎！',
 '陈伯，皮咁薄，夹起嚟会唔会穿㗎？','边薄，中间厚少少。沿住一边捏出弯弯嘅梳背，就得喇！'];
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
const load=file=>{const img=imgs[file]=new Image();img.src=file.startsWith('分层/')?'13茶点/'+file:file;return img.decode()};
Promise.all([m.background,m.market,m.actors[hero],m.actors.chen,m.actors.mark,...(bun?['shrimp','siumai']:['shrimp']).flatMap(k=>{const s=m.shops[k];return [s.gate,s.still,...s.layers].map(a=>a.file)})].map(load)).then(()=>{
 ready=true;if(frame>=130)draw(130);else if(less.matches)finish();else raf=requestAnimationFrame(tick)
}).catch(()=>{layer.hidden=true;ready=false;finish()});
})();
