// 西关茶座。用当局装盘图层与青花碟逐帧对齐，按当前角色装载画稿。
(()=>{
'use strict';
const $=key=>document.getElementById(key),dlg=$('hospitality'),stage=$('stage');
const scene=$('teaScene'),mist=$('teaMist'),taste=$('tasteRoll'),invite=$('dishReady');
const back=$('serveBack'),again=$('serveAgain'),home=$('serveHome'),reply=$('verdict');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=x=>Math.max(0,Math.min(1,x)),clock=()=>performance.now()/1000;
const seats=[[489,570,354],[732,570,354],[794,570,354],[826,570,354],[826,590,354],
 [826,633,504],[826,674,606],...Array.from({length:5},()=>[826,775,630])];
// 两拍快步、收身、送碟，触桌稍停，然后抬眼。
const cues=[0,.088,.16,.245,.397,.558,.646,.756,.944,1.068,1.243,1.445];
let queuedFilm=null;
let ticket=null,loadJob=null,serial=0,raf=0,timer=0;
async function art(path){
 const img=new Image();img.src='10上桌/'+path;await img.decode();return img;
}
function prepare(chef,side){
 if(!reduce.matches&&window.serveTrack&&['qian','ni'].includes(chef)){
    window.serveTrack.warm(chef);
    if(!ticket&&queuedFilm?.chef!==chef){
      const video=document.createElement('video');
      video.muted=video.defaultMuted=video.playsInline=true;video.preload='auto';
      video.src='10上桌/影片/'+(chef==='ni'?'小昵':'阿茜')+'空盘.mp4';
      queuedFilm={chef,video};
    }
 }
 const key=chef+'-'+side+'-'+reduce.matches;
 if(loadJob?.key===key)return loadJob.data;
 const ni=chef==='ni',files=ni?['小昵.webp']:Array.from({length:12},(_,i)=>'阿茜/'+String(i+1).padStart(2,'0')+'.jpg');
 if(!ni&&(reduce.matches||window.teaDesktop))files.splice(0,11);
 const data=Promise.all([Promise.all(files.map(art)),side?art('小碟.webp'):null])
  .then(([frames,dip])=>({frames,dip})).catch(err=>{console.warn('茶座画稿加载失败',err);return null});
 loadJob={key,data};return data;
}
// 连续版的时间戳并非等距。始终用视频解码时间选盘位，绝不按动画计数或假定帧率。
// 小昵第一版 1280×720 / 24 fps。前30帧只见空桌或盘底；零宽表示不可见。
// 盘心、长短半径和旋转（弧度）。落桌后还有一段水平滑动。
const niTrack=Array.from({length:97},(_,n)=>{
 const [x,y,rx,ry,a=0]=n<30?[0,0,0,0]:
 n<32?[625,464,211,39,.096]:
 n===32?[686,535,232,62,.025]:
 n===33?[709,556,236,68,.015]:
 [n<=37?732:n<=39?734:n===40?722:n===41?706:n===42?680:n===43?657:n===44?646:633,590,240,76];
 return [n/24,x/1280,y/720,rx/1280,ry/720,a];
});
const landing=s=>s.chef==='ni'?34/24:2.833333;
function land(s){
 if(s.landed)return;
 s.landed=true;
 window.dispatchEvent(new CustomEvent('zao:plate-landed',{detail:{chef:s.chef,customer:s.customer,soy:s.soy,mediaTime:s.film?landing(s):null,frameTime:s.film?.time??null}}));
}
function release(s){
 const f=s?.film;if(!f?.video)return;
 const v=f.video;f.video=null;f.detachSound?.();
 v.onplaying=v.onwaiting=v.onpause=null;
 window.zaoSound?.('-serve');
 clearTimeout(f.watchdog);clearTimeout(f.start);
 f.pause=f.resume=f.poll=f.fallback=null;
 if(f.callback!=null)v.cancelVideoFrameCallback?.(f.callback);
 v.onerror=v.onended=v.ontimeupdate=v.onloadeddata=null;
 v.pause();v.removeAttribute('src');v.load();
}
function startFilm(s){
 const track=s.chef==='ni'?niTrack:window.plateTrack;
 if(reduce.matches||track?.length!==97||!track.every(row=>Array.isArray(row)&&row.length===6&&row.every(Number.isFinite)))return;
 const v=queuedFilm?.chef===s.chef?queuedFilm.video:document.createElement('video');queuedFilm=null;
 const f=s.film={video:v,time:-1,track,index:0,ended:false};
 const live=()=>ticket===s&&f.video===v;
 const fallback=()=>{
    if(!live())return;
    release(s);s.film=null;s.frame=-1;
    if(s.shown)layout(s);
    paint();
 };
 const watch=()=>{clearTimeout(f.watchdog);f.watchdog=setTimeout(fallback,f.time<0?12000:6500)};
 const update=(time,ended=false)=>{
    if(!live()||f.asleep||v.readyState<2)return;
    if(!ended&&time<=f.time)return;
    f.time=time;
    while(f.index+1<track.length&&track[f.index+1][0]<=time+.00005)f.index++;
    if(ended){
       // 留一张干净的末帧供缩放时重画，立刻释放解码器和文件句柄。
       const final=document.createElement('canvas');final.width=v.videoWidth;final.height=v.videoHeight;
       final.getContext('2d').drawImage(v,0,0);f.final=final;
       f.ended=true;f.doneAt=clock();release(s);
    }else watch();
    paint();
 };
 const tick=(_,meta)=>{
    if(!live())return;
    f.decodedAt=Date.now();update(meta.mediaTime);
    if(live())f.callback=v.requestVideoFrameCallback(tick);
 };
 const play=()=>{
    if(!live())return;
    watch();v.play().catch(()=>{if(!f.asleep)fallback()});
 };
 f.pause=()=>{f.asleep=true;clearTimeout(f.watchdog);v.pause()};
 f.resume=()=>{if(f.asleep){f.asleep=false;play()}};
 f.fallback=fallback;
 // 后台窗口可能节流解码回调，此时以媒体时钟补帧，不能提前解锁品尝。
 f.poll=()=>{if(!v.paused&&(!f.decodedAt||Date.now()-f.decodedAt>70))update(v.currentTime)};
 v.muted=v.defaultMuted=v.playsInline=true;v.preload='auto';
 // Follow the actual movie, including buffering, backgrounding and resume.
 const syncServe=()=>{
    if(!live()||f.asleep||v.paused||v.ended||document.hidden||v.readyState<2)return;
    window.zaoSound?.((s.chef==='ni'?'serveN:':'serveQ:')+Math.round(v.currentTime*1000));
 };
 v.onplaying=syncServe;
 v.onpause=v.onwaiting=()=>{if(live())window.zaoSound?.('-serve')};
 v.onerror=fallback;
 v.onended=()=>update(v.currentTime,true);
 v.ontimeupdate=()=>{if(v.readyState>=3)syncServe();if(!f.decodedAt||Date.now()-f.decodedAt>95)update(v.currentTime)};
 v.onloadeddata=()=>update(v.currentTime);
 if(v.requestVideoFrameCallback)f.callback=v.requestVideoFrameCallback(tick);
 f.detachSound=window.serveTrack?.attach(v,s.chef);
 if(!v.getAttribute('src'))v.src='10上桌/影片/'+(s.chef==='ni'?'小昵':'阿茜')+'空盘.mp4';
 f.start=setTimeout(()=>{if(!f.asleep)play()},Math.max(0,s.at-clock())*1000);
}
function plate(s,i){
 if(s.film){
    const [,x,y,rx,ry,angle]=s.film.track[i];
    return [x*1672,y*941,rx*3344,ry*1882,angle];
 }
 if(s.chef==='ni')return [.5483445*1672,.81555367*941,.31957894*1672,.24654622*941];
 const [x,y,w]=seats[i];return [x,y,w,w/3];
}
function layout(s){
 const w=dlg.clientWidth,h=dlg.clientHeight;
 if(!w||!h)return;
 const dpr=Math.min(2,window.devicePixelRatio||1,2560/w,1600/h);
 const ratio=w/h,viewH=ratio<1?Math.min(h,1.02*w):h;
 const scale=viewH/941,viewW=w/scale;
 const offset=(w-1672*scale)*.5,top=(h-viewH)*.48;
 s.scale=scale;s.left=offset;s.top=top;s.extra=Math.max(0,(viewW-1672)/2);
 for(const el of [scene,mist]){
    const r=el===scene?dpr:Math.min(dpr,1.3);
    el.width=Math.round(w*r);el.height=Math.round(h*r);
    el.getContext('2d').setTransform(scale*r,0,0,scale*r,offset*r,top*r);
 }
 const [x,y,pw,ph]=plate(s,s.film?s.film.track.length-1:11);
 Object.assign(taste.style,{left:(offset+(x-pw*.49)*scale)+'px',top:(top+(y-ph*.51)*scale)+'px',
        width:pw*.98*scale+'px',height:ph*1.06*scale+'px'});
 s.frame=-1;
}
// 加宽手机只在画面边缘延展街景和木桌，人物和盘子始终共用同一个比例。
function backdrop(c,img,s){
 const W=1672,H=941,iw=img.naturalWidth||img.videoWidth||img.width,ih=img.naturalHeight||img.videoHeight||img.height;
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 if(s.top>0){
    const band=s.top/s.scale;
    c.drawImage(img,0,0,iw,ih*.074,0,-band,W,band+1);
    c.drawImage(img,0,ih*.943,iw,ih*.057,0,H-1,W,band*1.2+1);
 }
 if(!s.extra){c.drawImage(img,0,0,W,H);return}
 const edge=283;
 c.drawImage(img,0,0,W,H);
 for(let j=0;j<25;j++){
    const a=j/25,b=(j+1)/25,u=edge*a,v=edge*b;
    const l=u+s.extra*a*a,h=v+s.extra*b*b,src=(v-u)*iw/W;
    c.drawImage(img,(edge-v)*iw/W,0,src,ih,edge-h-.5,0,h-l+1,H);
    c.drawImage(img,(W-edge+u)*iw/W,0,src,ih,W-edge+l-.5,0,h-l+1,H);
 }
}
function compose(s,i){
 const c=scene.getContext('2d');
 const frame=s.film?(s.film.final||s.film.video):s.frames.length===1?s.frames[0]:s.frames[i];
 backdrop(c,frame,s);
 // 另上的蘸碟在手指离开后显现，留出茶杯、主盘和底部按钮间的空隙。
 const dipAt=landing(s)+.44;
 if(s.sideSauce&&s.dip&&(!s.film||s.film.time>=dipAt)){
    const sx=s.film?421:s.chef==='ni'?477:436,sy=s.film?782:801,w=s.film?114:146;
    c.save();if(s.film)c.globalAlpha=clamp((s.film.time-dipAt)/.22);
    c.save();c.translate(sx,sy);
    c.shadowColor='#51230388';c.shadowOffsetY=5;c.shadowBlur=11;
    c.drawImage(s.dip,-w*.5,-w*.246,w,w*.492);c.restore();
    c.drawImage(s.sideSauce,sx-w*.49,sy-w*.238,w*.98,w*.459);c.restore();
 }
 const [x,y,w,h,a=0]=plate(s,i);
 if(!w){s.frame=i;return}
 c.save();c.translate(x,y);c.rotate(a);
 if(s.lesson){
    // 竹笼底部随青花托盘，笼壁高度独立于盘面俯角。
    const bw=w*.61,bh=bw*.32+h*.55,top=h*.22-bh;
    c.save();c.fillStyle='#76371e55';c.shadowColor='#57271699';c.shadowBlur=w*.03;
    c.beginPath();c.ellipse(0,h*.06,bw*.46,h*.23,0,0,Math.PI*2);c.fill();c.restore();
    c.drawImage(s.food,-bw/2,top,bw,bh);
 }else c.drawImage(s.food,-w*.45,-h*.455,w*.90,h*.816);
 c.restore();
 s.frame=i;
}
function shimmer(c,x,y,r,opacity){
 c.save();c.globalAlpha=clamp(opacity);c.translate(x,y);c.scale(r,r*1.18);
 c.beginPath();c.moveTo(0,-1);
 for(let j=0;j<4;j++){c.quadraticCurveTo(.06,-.08,.74,0);c.rotate(Math.PI/2)}
 c.closePath();c.fillStyle='#fffbe3';c.shadowBlur=10;c.shadowColor='#ffad20';c.fill();c.restore();
}
function air(s,t,still){
 const c=mist.getContext('2d');
 c.save();c.resetTransform();c.clearRect(0,0,mist.width,mist.height);c.restore();
 if(still)return;
 const [x,y,w,h]=plate(s,s.frame);
 if(!w)return;
 c.save();c.translate(x,y-(s.lesson?w*.20:0));c.scale(w/600,w/600);
 for(let i=0;i<4;i++){
    const f=(t*.52+i*.237)%1,xx=(i-1.5)*66+15*Math.sin(t*2+i);
    const yy=-16-f*143;
    const g=c.createRadialGradient(xx,yy,0,xx,yy,22+f*31);
    g.addColorStop(0,'rgba(255,251,230,'+.33*Math.sin(f*Math.PI)+')');g.addColorStop(1,'rgba(255,251,229,0)');
    c.fillStyle=g;c.fillRect(xx-55,yy-55,110,110);
 }
 c.restore();
 const age=t-(s.film?landing(s):s.chef==='ni'?.21:.911);
 if(age>=0&&age<.86){
    for(let j=0;j<10;j++){
      const v=age*1.35-j*.024,a=j*2.4;
      if(v>0&&v<1)shimmer(c,x+w*(.35+.23*v)*Math.cos(a),y+h*.44*Math.sin(a)-v*88,8+7*Math.sin(v*3),Math.sin(Math.PI*v));
    }
 }
 if(s.ready&&!s.tasted){
    for(const [a,b,k] of [[-.38,-.16,0],[.37,.05,1.9],[.28,-.28,3.6]]){
      const u=(Math.sin(t*3.7+k)+1)/2;shimmer(c,x+w*a,y+h*b,5+10*u,.2+u*.78);
    }
 }
}
function paint(){
 const s=ticket;if(!s||!s.frames)return;
 const still=reduce.matches,t=clock()-s.at,f=s.film;
 if(f&&!f.ended&&still){f.fallback();return}
 if(f&&f.time<0)return;
 if(!s.shown){
    if(t<0&&!still)return;
    s.shown=true;dlg.hidden=false;stage.inert=true;
    dlg.setAttribute('aria-label',window.chefName+'上菜，'+s.customer+'的'+(s.dish||'布拉肠'));
    layout(s);dlg.focus({preventScroll:true});
 }
 // 热气从桌面升起带出新画面，限制两只餐碟同时可见的范围。
 if(!s.faded){
    const a=still?1:clamp(t/.34),u=1-(1-a)**2;
    const r=145*u-25;
    dlg.style.webkitMaskImage=a===1?'none':'radial-gradient(ellipse farthest-corner at 46% 67%,#000 '+r+'%,transparent '+(r+25)+'%)';
    dlg.style.setProperty('--halo',String(.32*Math.sin(a*Math.PI)));
    s.faded=a===1;
 }
 let i=f?f.index:11;
 if(s.frames.length>1&&!still)while(i>0&&t<cues[i]+.155)i--;
 if(s.frame!==i)compose(s,i);
 const time=f?f.time+(f.ended?clock()-f.doneAt:0):t;
 if(f&&time+.00005>=landing(s))land(s);
 if(!s.ready&&(f?f.ended:still||t>=(s.chef==='ni'?.74:1.60))){
    if(window.teaDesktop&&['qian','ni'].includes(s.chef)&&!f)land(s);
    back.disabled=false;
    s.ready=true;invite.hidden=false;taste.hidden=false;
    invite.textContent='请'+s.customer+'尝尝';taste.setAttribute('aria-label',invite.textContent);
    if(document.activeElement===dlg)invite.focus({preventScroll:true});
    if(s.frames.length>1){s.frames=[s.frames[11]];loadJob=null}
 }
 if(still||!s.airTime||time-s.airTime>=.03){air(s,time,still);s.airTime=time}
}
function loop(){
 raf=0;if(ticket?.film?.video)ticket.film.poll();paint();
 if(ticket&&(!reduce.matches||!ticket.ready)&&!document.hidden)raf=requestAnimationFrame(loop);
}
function close(){
 release(ticket);back.disabled=false;serial++;ticket=null;cancelAnimationFrame(raf);clearTimeout(timer);raf=timer=0;
 stage.inert=false;dlg.hidden=true;
 dlg.classList.remove("graded");
 for(const el of [taste,invite,again,home,reply,$("serveNext"),$("recordNote")])el.hidden=true;
 for(const el of [scene,mist])el.width=1;
}
async function enter({detail}){
 if(ticket)return;
 dlg.classList.toggle('dimSum',!!detail.lesson);
 const tag=++serial;
 const eta=clock()+.29;
 const s=ticket={...detail,shown:false,ready:false,frame:-1,tasted:false};
 const assets=await prepare(s.chef,!!s.sideSauce);
 if(tag!==serial)return;
 if(!assets){close();loadJob=null;return}
 Object.assign(s,assets,{at:Math.max(eta,clock())});
 if(window.teaDesktop&&['qian','ni'].includes(s.chef)){back.disabled=true;startFilm(s)}
 loop();
 // WKWebView can suspend animation frames for off-screen windows.
 timer=setTimeout(()=>{if(ticket===s)paint()},2020);
}
function message(s){
 const tooMuch=s.portions.some(p=>p.amount>1.43);
 if(s.stars<3)return tooMuch?'味道有点重，下次早点收壶。':'还有些位置没沾到汁，下次淋匀一点。';
 if(s.soy===3)return '豉油分开上，想蘸几多就几多。';
 if(s.soy===4)return '不加豉油，每一口都是米香。';
 if(s.onion===3)return '记得我不要葱花，谢谢！';
 if(s.soy===1)return '豉油少少，食得出米香。';
 if(s.soy===2)return '豉油多一点，拌匀一起吃才够味！';
 if(s.scraped===3&&s.heat===3)return '粉皮又薄又滑，啱晒我口味！';
 return '趁热吃，这会儿米香最好！';
}
// 练习入口只核算玩家实际参与的步骤。完整单从铺浆结算链接带来第一项。
function wholeScore(s){
 const menu=window.rollMenu,guest=menu.initial.guest,next=(guest+1)%menu.customers.length;
 const query=new URLSearchParams(location.search),params=new URLSearchParams(location.hash.slice(1));
 const complete=!query.has('dish')&&params.get('batter')==='3'&&params.has('r');
 const first=complete?0:({steam:2,burnt:2,scrape:3,soy:4}[query.get('dish')]||1);
 const scores=[Number(params.get('batter')),window.filling.state.stars,s.heat,s.scraped,s.stars];
 const total=scores.slice(first).reduce((a,v)=>a+v,0);
 const out=$('wholeScore'),title=complete?'整单':'练习';
 const labels=['铺浆','下馅','蒸制','刮粉','淋汁'];
 let delay=0;
 const mark=(n,j)=>'<svg viewBox="0 0 36 36" aria-hidden="true" style="animation-delay:'+(60*delay++)+'ms"><path d="M18 2 23 12 34 13 26 21 28 33 18 27 8 33 10 21 2 13 13 12Z" stroke="#ad5516" stroke-linejoin="round" stroke-width="2.3" fill="'+(j<n?'#ffce39':'#fff6de')+'"/></svg>';
 const rows=labels.map((label,i)=>'<div class="grade" aria-label="'+label+(i<first?'略过':scores[i]+'颗星')+'"><span>'+label+'</span>'+(i<first?'<small>略过</small>':'<span>'+[0,1,2].map(j=>mark(scores[i],j)).join('')+'</span>')+'</div>');
 out.dataset.total=String(total);
 out.innerHTML=rows.join('')+'<div class="sum"><span>'+title+'</span><b>'+total+' <small>/ '+(5-first)*3+'</small></b></div>';
 const best=window.stallBest,old=best[guest];
 if(complete&&total>old){
    if(window.ZJBook?.active){if(total>=7)window.ZJBook.record({best:best.map((n,i)=>i===guest?total:n)})}
    else window.saveRollBest(guest,total);
    best[guest]=total;
 }
 const count=best.filter(Boolean).length;
 $('recordNote').textContent=complete?(!old?'新印章':total>old?'新纪录':'最佳 '+old+' 星')+' · 食记 '+count+'/6':'从铺浆开始可集章';
 const order=window.fillingOrder;
 if(order.shopID&&complete&&params.getAll('batter').length===1){
   // 品尝后仍可重淋；仅在确定离开时结算，两个返回按钮共享一次提交。
   s.delivery={id:order.shopID,guest,total};
   reply.querySelector('.redStamp').innerHTML='小<br>灶';
 }
 $('serveNext').textContent=s.delivery?'回店上菜 〉':'接'+menu.customers[next][0]+'的单 〉';
 $('serveNext').onclick=()=>leaveTable('口味试搭.html'+menu.hash(menu.byGuest(next)));
 if(order.lesson&&complete){
    const graduate=window.Xinghai.canOpen();
    $('serveNext').textContent=graduate?'上工作台 〉':'学做虾饺 〉';
    $('serveNext').onclick=()=>leaveTable(graduate?'星海小灶.html#hall':'西关早市.html#shrimp');
 }
 $('serveNext').hidden=false;
 $('teaScore').hidden=true;dlg.classList.add('graded');
 $('serveHome').textContent=order.homeText;
}
function leaveTable(target){
 const s=ticket;
 if(!s?.tasted)return;
 if(s.delivery){
    if(!s.submitted){
      const {id,guest,total}=s.delivery;
      window.Xinghai.deliverRoll(id,guest,total);
      s.submitted=true;
    }
    target=window.fillingOrder.homeURL;
 }
 location.href=target;
}
function verdict(){
 const s=ticket;if(!s?.ready||s.tasted)return;
 s.tasted=true;taste.hidden=invite.hidden=true;
 $('diner').textContent=s.customer;
 if(s.lesson){
    const {grade,labels,marks,total}=s.lesson,info=grade();
    $('teaReply').textContent=info.msg;$('teaScore').hidden=true;
    const out=$('wholeScore');out.dataset.total=total;
    out.innerHTML=labels.map((label,i)=>'<div class="grade"><span>'+label+'</span><span>'+'★'.repeat(marks[i])+'☆'.repeat(3-marks[i])+'</span></div>').join('')+
     '<div class="sum"><span>'+s.dish+'</span><b>'+total+'<small> / 12</small></b></div>';
    reply.hidden=false;dlg.classList.add('graded');
    const next=$('serveNext');next.hidden=false;next.textContent=info.next;
    next.onclick=()=>{if(info.url)leaveTable(info.url);else retry(true)};
    home.hidden=info.url==='开篇.html#atlas';home.textContent='回图册';again.hidden=!info.url;
    next.focus({preventScroll:true});window.zaoSound?.('reward');return
 }
 $('teaReply').textContent=message(s);
 $('teaStars').innerHTML=[0,1,2].map(j=>'<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M18 2 23 12 34 13 26 21 28 33 18 27 8 33 10 21 2 13 13 12Z" stroke="#a24b12" stroke-linejoin="round" stroke-width="2.4" fill="'+(j<s.stars?'#ffcf3f':'#fff5d6')+'"/></svg>').join('');
 $('teaScore').setAttribute('aria-label','淋汁 '+s.stars+' 颗星');
 reply.hidden=home.hidden=false;again.hidden=s.soy===4;
 if(window.teaDesktop){
    wholeScore(s);$('recordNote').hidden=false;
    $('serveNext').focus({preventScroll:true});
 }else home.focus({preventScroll:true});
}
function retry(restart=false){
 if(!ticket||back.disabled)return;
 if(ticket.lesson){const cb=ticket.lesson.retry;close();if(restart===true)cb();else $('finish').focus({preventScroll:true});return}
 close();$('scrapeRetry').click();$('scrapeZone').focus({preventScroll:true});
}
$('recordNote').onclick=()=>{if(ticket?.tasted)location.href='口味试搭.html#book'};
taste.onclick=invite.onclick=verdict;
again.onclick=()=>retry(true);back.onclick=()=>retry();
home.onclick=()=>leaveTable(ticket?.lesson?'开篇.html#atlas':window.fillingOrder.homeURL);
const audio=$('serveSound');
function sync(){audio.setAttribute('aria-pressed',$('sound').getAttribute('aria-pressed'))}
new MutationObserver(sync).observe($('sound'),{attributes:true,attributeFilter:['aria-pressed']});
audio.onclick=()=>{$('sound').click();sync()};sync();
addEventListener('keydown',e=>{
 if(!ticket||e.metaKey||e.ctrlKey||e.altKey)return;
 if(!ticket.shown||e.repeat){e.preventDefault();e.stopImmediatePropagation();return}
 if(e.key==='Escape'||e.key.toLowerCase()==='r'){e.preventDefault();retry()}
 if((e.key==='Enter'||e.key===' ')&&!e.target.closest?.('button')){e.preventDefault();verdict()}
 e.stopImmediatePropagation();
},true);
addEventListener('resize',()=>{if(ticket?.shown){layout(ticket);paint()}});
function wake(){
 if(ticket?.film?.video)ticket.film.resume();
 if(ticket?.frames&&!raf)loop();
}
function sleep(){
 if(ticket?.film?.video)ticket.film.pause();
 cancelAnimationFrame(raf);raf=0;
}
document.addEventListener('visibilitychange',()=>document.hidden?sleep():wake());
addEventListener('pageshow',wake);
addEventListener('pagehide',e=>{if(e.persisted)sleep();else close()});
addEventListener('zao:served-food',enter);
window.teaTable={get active(){return !!ticket},get visible(){return !!ticket?.shown},prepare,close,paint};
})();
