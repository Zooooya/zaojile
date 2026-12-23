// All art, the tilt simulation and the three recipe rows share 1536 × 1024.
// Only the camera and the size of the out-of-scene controls use CSS pixels.
(()=>{
  'use strict';
  const root=document.documentElement,stage=document.getElementById('stage');
  if(window.teaDesktop)root.dataset.desktopStall='';
  const measure=document.createElement('div');
  measure.className='safeInsets';measure.ariaHidden='true';
  const caption=document.createElement('div');
  caption.className='counterTitle';caption.ariaHidden='true';
  caption.innerHTML='<b>西关布拉肠</b><span></span>';
  stage.insertBefore(caption,stage.firstChild);
  const backdrop=document.createElement('div');
  backdrop.ariaHidden='true';backdrop.className='counterLight';
  document.body.prepend(measure,backdrop);
  const pour=!!document.getElementById('pad');
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  if(root.dataset.phone){
    // Foreground objects sit on the counter, behind hands and all controls.
    for(const id of [pour?'header':'kitchen','stove','scrapeScene']){
      const anchor=document.getElementById(id);
      if(!anchor)continue;
      const props=document.createElement('div');
      props.className='wings';props.ariaHidden='true';
      if(id!=='scrapeScene')props.append(document.createElement('i'));
      (id==='scrapeScene'?anchor.firstElementChild:anchor).after(props);
    }
  }
  let previous='';
  function section(){
    const part=stage.classList.contains('seasoning')?'淋汁':pour?'铺浆':stage.classList.contains('scraping')?'刮粉':stage.classList.contains('steaming')?'蒸制':'下馅';
    if(previous===part)return;
    previous=part;root.dataset.dish=part;
    caption.lastElementChild.textContent=(window.chefName||'广阿绣')+'掌勺　·　'+part;
  }
  section();
  new MutationObserver(section).observe(stage,{attributes:true,attributeFilter:['class']});
  const style=stage.style;
  let scale=1;
  function fit(){
    const css=getComputedStyle(measure);
    const n=key=>parseFloat(css[key])||0;
    const phone=root.dataset.phone==='landscape';
    const l=n('paddingLeft'),r=n('paddingRight'),t=n('paddingTop'),b=n('paddingBottom');
    const width=Math.max(1,innerWidth-l-r),height=Math.max(1,innerHeight-t-b);
    const head=clamp(.17*height,65,123),controls=clamp(.26*height,116,160);
    const portrait=height>width*1.025&&height>=width*920/1260+head+controls+8;
    const compact=!portrait&&(height<600||width<910);
    const mode=portrait?'tall':compact?'short':'wide';
    if(root.dataset.counter!==mode)root.dataset.counter=mode;
    let midY=t+height/2;
    scale=phone?Math.min(innerWidth/1536,innerHeight/1024):portrait?width/1260:Math.min(width/1536,height/1024);
    const gap=(width/scale-1536)*.5;

    if(portrait){
      const used=scale*920;
      const inset=Math.max(0,height-used-head-controls)*.46;
      midY=t+inset+head+512*scale;
    }
    const px=(key,value)=>style.setProperty('--'+key,value+'px');
    style.setProperty('--unit',1/scale);
    if(phone){
      midY=innerHeight*.5;
      px('leftHand',(l+12-innerWidth*.5)/scale+768);
      px('rightHand',(r+12-innerWidth*.5)/scale+768);
      px('homeGap',Math.max(11,b+3)/scale);
      px('phoneRail',Math.max((l+18-innerWidth*.5)/scale+768,(r+18-innerWidth*.5)/scale+768));
      px('phoneTop',(t+8)/scale);
    }
    px('space',Math.max(0,gap));
    px('headH',head);
    px('under',clamp((height-920*scale-head-controls)*.112,6,37));
    px('screenW',width);px('screenH',height);
    px('offsetY',(t+height/2-midY)/scale);
    px('tap',clamp(44/scale,74,144));
    px('text',clamp(16/scale,32,56));
    px('hint',clamp(16.5/scale,35,56));
    px('rail',clamp((width/scale-1536)*.32,0,274));
    style.left=(phone?innerWidth*.5:l+width*.5)+'px';style.top=midY+'px';
    style.transform='translate(-50%,-50%) scale('+scale+')';
    return scale;
  }
  window.counterView={fit,get scale(){return scale}};
  fit();
  window.addEventListener('pageshow',fit);
})();
