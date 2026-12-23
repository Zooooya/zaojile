// 出笼的梯形布面只展开一次。卷起和上碟共用同一份馅料、焦边与米皮。
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const {sin,cos,PI,min,max}=Math,clamp=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
function sheet(w,h){
  const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d');
}
const cuts=[[17,131,1216,309],[15,522,1209,294],[15,878,1218,289]];
const rows=[[316,521,892,111],[284,646,946,118],[246,782,1012,129]];
const platePos=[[746,531,466],[779,637,513],[754,748,484]];
function prepare(surface,food,burnt,i){
  const a=sheet(1800,232),y0=[455,542,627][i],dy=[85,84,84][i];
  const wav=x=>sin(x*.013+i*3)*3+sin(x*.029+i)*1.6+cos(x*.065)*.8;
  a.beginPath();a.moveTo(37,14);
  for(let x=38;x<1764;x+=6)a.lineTo(x,13+wav(x));
  a.quadraticCurveTo(1789,11,1781,42);
  for(let y=42;y<197;y+=5)a.lineTo(1781+.088*(y-42)+wav(y+60*i),y);
  a.quadraticCurveTo(1799,223,1760,220);
  for(let x=1760;x>=40;x-=6)a.lineTo(x,220+wav(x+138));
  a.quadraticCurveTo(3,227,8,197);
  for(let y=196;y>40;y-=5)a.lineTo(9+.066*(196-y)+wav(y+50*i),y);
  a.quadraticCurveTo(14,13,37,14);a.closePath();
  a.save();a.clip();
  for(let j=0;j<232;j+=2){
    const sy=y0+dy*j/232,l=381-(sy-448)*.424,r=1149+(sy-448)*.424;
    a.drawImage(surface,2*l,2*sy,2*(r-l),2*dy/116,0,j,1800,2.1);
  }
  const gloss=a.createLinearGradient(0,0,0,232);
  for(const [y,color] of [[0,'#ca854554'],[.084,'#fffef598'],[.15,'#ffffff06'],[.82,'#fffbe302'],[.89,'#fff6e677'],[.96,'#c5834563'],[1,'#90572c66']])gloss.addColorStop(y,color);
  a.fillStyle=gloss;a.fillRect(0,0,1800,232);a.restore();
  a.strokeStyle=burnt?'#a0653acc':'#fffbee';a.lineWidth=3;a.stroke();
  // Counterpart of the flat sheet, in the same material coordinates.
  // Only the section the scraper has reached can show through the top layer.
  const inside=sheet(1080,240);
  const edge=381-(y0+42-448)*.424;
  if(burnt)inside.drawImage(a.canvas,20,15,1760,201,0,0,1080,240);
  else inside.drawImage(food,edge*2,(y0-408)*2,(1530-2*edge)*2,dy*2,0,0,1080,240);
  const skin=sheet(1080,272);
  skin.drawImage($('riceFolds'),...cuts[i],0,0,1080,272);
  const b=sheet(1080,272),mask=sheet(1080,272),part=sheet(1080,272);
  let last=-1;
  function gather(p){
    if(last===p)return b.canvas;
    last=p;
    // The loose end travels with the bend. The tail at the blade keeps its
    // own coordinates. Blend only where the two portions already overlap.
    const visible=min(1,Math.sqrt(p*p+.065*(1-p)**2));
    const sw=1080*visible;
    const a0=min(202,.35*sw)/visible,a1=min(387,.77*sw)/visible;
    function side(ctx,left){
      ctx.clearRect(0,0,1080,272);
      ctx.drawImage(skin.canvas,left?0:1080-sw,0,sw,272,0,0,1080,272);
      const g=ctx.createLinearGradient(a0,0,a1,0);
      g.addColorStop(0,left?'#fff':'#fff0');g.addColorStop(1,left?'#fff0':'#fff');
      ctx.save();ctx.globalCompositeOperation='destination-in';
      ctx.fillStyle=g;ctx.fillRect(0,0,1080,272);ctx.restore();
    }
    side(mask,true);side(part,false);
    mask.save();mask.globalCompositeOperation='lighter';mask.drawImage(part.canvas,0,0);mask.restore();
    b.clearRect(0,0,1080,272);
    b.drawImage(mask.canvas,0,0);b.save();b.globalCompositeOperation='source-atop';
    if(burnt){
      b.globalAlpha=.94;
      b.drawImage(inside.canvas,1080*(1-p),0,1080*p,240,0,0,1080,272);
      b.globalCompositeOperation='multiply';b.globalAlpha=.82;b.drawImage(mask.canvas,0,0);
      b.globalCompositeOperation='destination-in';b.globalAlpha=1;b.drawImage(mask.canvas,0,0);
    }else{
      part.clearRect(0,0,1080,272);
      part.drawImage(inside.canvas,1080*(1-p),0,1080*p,240,0,20,1052,200);
      // Each ingredient disappears in the turn before showing through the upper skin.
      const veil=part.createLinearGradient(0,0,1080,0);
      veil.addColorStop(0,'#fff0');veil.addColorStop(min(.35,.065/visible),'#fff0');
      veil.addColorStop(min(.73,.165/visible),'#fff');veil.addColorStop(.91,'#fff');veil.addColorStop(1,'#fff0');
      part.save();part.globalCompositeOperation='destination-in';part.fillStyle=veil;
      part.fillRect(0,0,1080,272);part.restore();
      b.globalAlpha=.59;b.drawImage(part.canvas,0,0);
      b.globalAlpha=.24;b.drawImage(mask.canvas,0,0);
    }
    b.restore();return b.canvas;
  }
  return {flat:a.canvas,gather};
}
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const windowed=(v,lo,hi)=>ease((v-lo)/(hi-lo));
// The sheet is held flat by its weight. At the turning point, the outer
// edges lift at different rates and the last few centimetres tuck under.
function lay(c,flat,x,y,w,h,front,span,p){
  const remaining=w*(1-p),lift=windowed(p,0,.105);
  const overlap=min(span*.55,57*lift);
  const tuck=1-windowed(remaining,8,156);
  const offset=tuck*82;
  // The free tail curls first at the top left, then follows underneath.
  const loose=windowed(p,.78,.94)*(1-windowed(p,.952,1));
  const end=front+overlap-x,begin=max(offset,front-x-55*lift);
  const top=y-h*.5,bot=y+h*.5;
  if(end<=offset+1||remaining<1)return;
  c.save();
  const width=end-offset;
  shadow(c,x+offset+width*.5,y+.31*h,width*.551,h*.31,.23);
  if(p<.0001){
    c.shadowColor='#8c380f7a';c.shadowBlur=7;c.shadowOffsetY=5;
    c.drawImage(flat,x,y-h/2,w,h);c.restore();return;
  }
  if(loose>.001){
    const r=min(48,remaining*.57)*loose;
    const l=x+offset,a=x+end;
    c.beginPath();c.moveTo(l+r*1.9,top+7*loose);
    c.bezierCurveTo(l+r*.91,top+5*loose,l+r*.69,y-h*.34,l+r*.52,y-h*.21);
    c.bezierCurveTo(l+r*.30,y-h*.06,l+r*.22,y+h*.14,l+r*.39,y+h*.25);
    c.bezierCurveTo(l+r*.6,bot-r*.24,l+r*.86,bot-r*.27,l+r*1.4,bot-r*.18);
    c.lineTo(a,bot);c.lineTo(a,top);c.closePath();c.clip();
  }
  const base=begin-offset;
  if(base>0)c.drawImage(flat,0,0,1800*base/w,232,x+offset,top,base+.35,h);
  const reach=end-begin;
  // A smooth, crease shaped by the bend and the remaining length of dough.
  const steps=max(1,Math.ceil(reach/1.18));
  for(let j=0;j<steps;j++){
    const u=j/steps,v=(j+1)/steps,m=(u+v)*.5;
    const bend=ease(m)*lift;
    const rise=sin(PI*m)*2.0*lift;
    const t=top+(h*(.115+.09*tuck)+2*sin(13*p))*bend+4*tuck-rise;
    const b=bot-(h*(.083+.12*tuck)+2*cos(9*p))*bend-5*tuck-rise*.4;
    const sx=mix(base,remaining,u),sx1=mix(base,remaining,v);
    if(sx1>sx)c.drawImage(flat,1800*sx/w,0,1800*(sx1-sx)/w,232,x+begin+reach*u,t,reach/steps+.55,b-t);
  }
  c.restore();
}
function sparkle(c,x,y,r,ratio=.65){
  c.save();c.translate(x,y);c.scale(r*ratio,r);
  c.beginPath();c.moveTo(0,-1);
  for(let i=0;i<4;i++){c.quadraticCurveTo(.09,-.09,1,0);c.rotate(PI/2)}
  c.fillStyle='#fffddc';c.shadowBlur=9;c.shadowColor='#ffab13';c.fill();c.restore();
}
function star(c,x,y,r){
  c.save();c.translate(x,y);c.beginPath();
  for(let j=0;j<10;j++){
    const a=PI*j/5,d=j%2?r*.5:r;c.lineTo(d*sin(a),-d*cos(a));
  }
  c.closePath();c.lineJoin='round';c.lineWidth=r*.16;c.strokeStyle='#9e470e';
  const g=c.createLinearGradient(0,-r,0,r);
  g.addColorStop(0,'#fff994');g.addColorStop(.52,'#ffe431');g.addColorStop(1,'#ff9706');
  c.fillStyle=g;c.shadowBlur=9;c.shadowColor='#ffb91b';c.fill();c.stroke();c.restore();
}
function shadow(c,x,y,w,h,opacity){
  c.save();c.translate(x,y);c.scale(w,h);
  const g=c.createRadialGradient(0,0,.18,0,0,1);
  g.addColorStop(0,'rgba(97,34,7,'+opacity+')');g.addColorStop(1,'#84370700');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
// The cuff continues beyond the viewport. Draw the forearm behind the illustrated grip.
function toolArtwork(){
  const a=sheet(1590,998),red=window.chefID==='ni';
  a.drawImage($('scrapeHand'),0,0);
  if(red){
    a.save();a.globalCompositeOperation='source-atop';a.beginPath();
    a.moveTo(1223,649);a.quadraticCurveTo(1333,468,1483,529);a.lineTo(1587,658);
    a.lineTo(1587,993);a.lineTo(1273,993);a.closePath();a.clip();
    a.fillStyle='#d95121d9';a.fillRect(1220,520,372,480);
    a.globalCompositeOperation='source-atop';a.globalAlpha=.22;a.drawImage($('scrapeHand'),0,0);a.restore();
  }
  a.globalCompositeOperation='destination-in';
  const g=a.createLinearGradient(1430,680,1575,849);
  g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');a.fillStyle=g;
  a.fillRect(0,0,1590,998);return a.canvas;
}
function blade(c,hand,x,y,h,angle){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(h/472,h/472);c.translate(-15,-354);
  const red=window.chefID==='ni';
  c.save();c.translate(1395,686);c.rotate(1.043);
  const grad=c.createLinearGradient(0,-149,0,186);
  const hues=red?['#883118','#ce4c23','#ed682c','#d3471b','#842714']:['#124e45','#347969','#5e9480','#226558','#124338'];
  hues.forEach((h,i)=>grad.addColorStop(i*.25,h));
  c.beginPath();c.moveTo(-64,-105);c.quadraticCurveTo(120,-170,290,-163);
  c.lineTo(2900,-215);c.lineTo(2900,245);c.lineTo(245,184);c.quadraticCurveTo(42,172,-74,116);
  c.closePath();c.fillStyle=grad;c.fill();c.clip();
  c.lineWidth=4;c.strokeStyle='#ffdf9755';
  for(let j=0;j<17;j++){
    for(let k=-1;k<2;k++){
      c.save();c.translate(j*151+(k===0?72:0),k*116);c.rotate(j*.24+k);
      for(let f=0;f<5;f++){
        c.beginPath();c.ellipse(0,24,15,23,0,0,PI*2);c.stroke();c.rotate(PI*.4);
      }
      c.restore();
    }
  }
  c.restore();c.drawImage(hand,0,0);c.restore();
}
function guide(c,x,y,t){
  c.save();c.translate(x+9*sin(t*4),y);
  c.lineCap=c.lineJoin='round';
  c.shadowBlur=6;c.shadowColor='#ae500b99';
  for(let j=0;j<2;j++){
    c.beginPath();c.moveTo(23*j+8,-13);c.lineTo(23*j-7,0);c.lineTo(23*j+8,13);
    c.strokeStyle='#fffada';c.lineWidth=12;c.stroke();c.strokeStyle='#e89119';c.lineWidth=6;c.stroke();
  }
  c.restore();
}
function mist(c,x,y,t,seed){
  c.save();c.lineCap='round';
  for(let j=0;j<3;j++){
    const p=(t*.47+seed*.113+j/3)%1;
    c.globalAlpha=.135*sin(PI*p);c.strokeStyle='#fffcec';
    c.lineWidth=4+7*p;c.shadowColor='#fff';c.shadowBlur=13;
    const l=x+14*sin(3*p+seed)+j*14,b=y-71*p;
    c.beginPath();c.moveTo(l,b);c.bezierCurveTo(l-12,b-15,l+22,b-29,l+5,b-47);c.stroke();
  }
  c.restore();
}
// The steamer and board both use a 1536 × 1024 camera. Track the three
// bands from their actual height on the pulled-out tray to the board.
function transfer(c,cache,time){
  const stove=1-windowed(time,.08,.49);
  const cloth=1-windowed(time,.23,.54);
  const rice=windowed(time,.19,.37);
  c.save();
  if(stove>0){
    c.globalAlpha=stove;c.drawImage($('stove'),0,0,1536,1024);
  }
  if(cloth>0){
    c.globalAlpha=cloth;
    c.drawImage($('steamTray'),0,12*windowed(time,.20,.54),1536,1024);
    c.globalAlpha=1-windowed(time,0,.22);
    c.drawImage($('steamArt'),0,0,1536,1024);
  }
  if(rice>0){
    c.globalAlpha=rice;
    for(const [i,[x,y,w,h]] of rows.entries()){
      const k=windowed(time,.34+.047*i,.69+.047*i);
      const start=[455,542,627][i],length=[85,84,84][i];
      const center=554+(start+length*.5-411)*312/334;
      const cy=mix(center+4,y,k)-12*sin(PI*k);
      const height=mix(90,h,k);
      const width=mix(784+(start+length*.5-448)*.848,w,k);
      const cx=mix(770,x+w*.5,k);
      const flat=cache[i].flat;
      shadow(c,cx,cy+height*.32,width*.55,height*.31,.23*k);
      c.save();c.shadowColor='#8c380f80';c.shadowOffsetY=5*k;c.shadowBlur=7*k;
      if(k===1)c.drawImage(flat,x,y-h/2,w,h);
      else{
        c.shadowColor='#0000';
        for(let b=0;b<58;b++){
          const ww=width+(1-k)*(b/57-.5)*73;
          c.drawImage(flat,0,4*b,1800,4,cx-ww*.5,cy+(b/58-.5)*height,ww,height/58+.44);
        }
      }
      c.restore();
    }
  }
  // A little warm steam crosses the frame as the cloth comes away.
  const mistLift=sin(PI*clamp(time/.78));
  if(mistLift>0){
    c.globalAlpha=mistLift*mistLift*.41;
    for(let j=0;j<7;j++){
      c.save();c.translate(313+151*j+35*sin(j+time*4),630+74*cos(j*7)-time*390);
      c.scale(220+47*sin(j),244+35*cos(j));
      const glow=c.createRadialGradient(0,0,0,0,0,1);
      glow.addColorStop(0,'#fff6dc');glow.addColorStop(1,'#fff9ee00');
      c.fillStyle=glow;c.fillRect(-1,-1,2,2);c.restore();
    }
  }
  c.restore();
}
const sizes=[428,452,460];
const placeX=i=>[755,773,747][i];
// Return the whole scraper pose including its underside. The blade can pass
// under a roll, carry it to rest and arc into the next row without fading.
function movingBlade(i,h,tail,y,p,rest,drift){
  const seat=windowed(rest,0,.3),away=windowed(rest,.71,1);
  const slide=windowed(p,0,.23);
  const angle=.023+.041*sin(p*PI*2)+drift*.0007-.085*seat+.075*away;
  const x=tail+4-56*slide-95*seat+193*away;
  return [x,y+drift*.24-8*slide+9*seat-4*away,h*1.10,angle];
}
function afterPose(i){
  const [x,y,w,h]=rows[i];
  return movingBlade(i,h,placeX(i)+sizes[i]/2,y,1,1,0);
}
function handArc(old,goal,u){
  const v=ease(u);
  return goal.map((a,j)=>mix(old[j],a,v)-(j===1?56:j===3?.14:0)*sin(PI*v));
}
window.scrapeRows=rows;
window.makeRiceArt=(steam,bridge,whole=false)=>{
  const food=bridge.trayContents(true),surface=steam.surface(),burnt=steam.state.burnt;
  const cache=rows.map((_,i)=>prepare(surface,food,burnt,i)),hand=whole?null:toolArtwork();
  const c=$('rollArt').getContext('2d');
  const steamStars=steam.state.stars;
  // On a phone, let the cook's forearm continue past the original frame.
  const wide=!!document.documentElement.dataset.phone;
  const right=wide?2368:1536,ratio=wide?1:1.5;
  if(wide){c.canvas.width=right;c.canvas.height=1024;c.canvas.style.width=right+'px'}
  const drawWhole=whole&&window.wholeRice.artist({surface,cache,shadow,platePos,star,sparkle,mist,steamStars});
  return ({state,cutAge,count,progress,settle,stars,plating,age,t,drift,moving,still,entry=2,sauce})=>{
    c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,right,1024);
    if(sauce){
      sauce.draw(c,{cache,platePos,star,sparkle,shadow,mist,steamStars,stars,still,right});
      return;
    }
    if(drawWhole){
      drawWhole(c,{state,count,stars,t,age,moving,still,entry,plating,cutAge});return;
    }
    if(entry<.8){
      transfer(c,cache,entry);
      c.save();c.globalAlpha=windowed(entry,.05,.27);
      for(let i=0;i<steamStars;i++)star(c,750+31*i,138,13);
      c.restore();return;
    }
    for(let i=0;i<steamStars;i++)star(c,750+31*i,138,13);
    for(let i=0;i<stars;i++)star(c,926+31*i,138,13+(i===stars-1?4*max(0,1-age*2):0));
    if(plating>0){
      c.save();c.translate(768,639+690*(1-plating));
      shadow(c,1,34,526,214,.52);c.drawImage($('bluePlate'),-525,-249,1050,498);c.restore();
    }
    const rolled=[];
    let tool=null;
    for(let i=0;i<3;i++){
      const [x,y,w,h]=rows[i],{flat,gather}=cache[i];
      const active=i===count,p=i<count?1:active?progress:0;
      const front=x+w*(1-p),rest=i<count?1:active?settle:0;
      const [px,py,pw]=platePos[i];
      const rw=mix(sizes[i],pw,plating),rh=rw*.247;
      // Account for the soft turn of the dough at the leading edge.
      const extra=23*windowed(p,0,.12)*(1-p);
      const span=rw*p+extra;
      const left=front-extra;
      const carry=windowed(rest,.17,.82);
      const lift=still?0:16*sin(PI*carry);
      const cx=mix(left+span/2,mix(placeX(i),px,plating),carry);
      const cy=mix(y+(active?drift*.048:0),py,plating)-lift-(still?0:11*sin(plating*PI));
      if(p<1){
        lay(c,flat,x,y,w,h,left,span,p);
        if(active&&!moving&&p<.7&&!settle){
          const hint=min(1,1-p*2);
          if(hint>0){
            c.save();c.globalAlpha=hint;
            guide(c,left-min(128,(left-x)*.62),y,t);
            if(p===0){sparkle(c,left-42,y-h*.35,9+3*sin(4*t));sparkle(c,x+79,y+h*.28,7-3*sin(4*t))}
            c.restore();
          }
        }
      }
      if(p>.0002){
        const anchor=windowed(p,0,.15);
        const height=mix(h*.92,rh,anchor);
        const pitch=(i===1?.017:-.017)*carry;
        shadow(c,cx,cy+height*.34+lift*.74,span*.575,height*.28,.38-lift*.01);
        rolled.push(()=>{
          c.save();c.translate(cx,cy);c.rotate(pitch);
          const skin=gather(p);
          c.shadowBlur=7+lift*.52;c.shadowColor='#75360c57';c.shadowOffsetX=-2;c.shadowOffsetY=4;
          c.drawImage(skin,-span/2,-height/2,span,height);c.restore();
        });
      }
      if(active){
        tool=movingBlade(i,h,cx+span/2,cy,p,rest,drift);
        if(!still&&i>0&&age<.41)tool=handArc(afterPose(i-1),tool,age/.41);
        if(!still&&i===0&&entry<1.12)tool=handArc([1575,y-18,h*1.10,-.06],tool,(entry-.72)/.40);
      }
    }
    if(count===3&&!still&&age<.47)tool=handArc(afterPose(2),[1600,845,145,.13],age/.47);
    if(tool){
      const [bx,y,h,tilt]=tool;
      shadow(c,bx+126,y+43,183,57,.31);blade(c,hand,bx,y,h,tilt);
    }
    for(const paint of rolled)paint();
    if(!still){
      for(let i=0;i<3;i++){
        const [x,y,w,h]=rows[i];
        if(i<=count)mist(c,i<count?placeX(i)-40:x+w*(1-(i===count?progress:0))*.46,y-h*.33,t,i+3);
      }
      if(age<.72&&count>0){
        const i=count-1;
        for(let j=0;j<8;j++){
          const a=PI*2*j/8;
          sparkle(c,placeX(i)+cos(a)*(sizes[i]*.46+age*98),rows[i][1]+sin(a)*(31+age*51)-age*19,12*(1-age/.72));
        }
      }
    }
    if(plating>.82){
      for(let j=0;j<8;j++){
        const a=j*PI/4+PI/8;
        sparkle(c,768+435*cos(a),640+189*sin(a),(7+4*sin(4*t+j))*windowed(plating,.82,1));
      }
      if(!still)mist(c,808,503,t,6);
    }
  };
};
})();

// 西关早市教学。前一关的布框与粉皮在同一平面上，整张松边后才能合拢。
// 逻辑坐标与灶台一致，命中和实际画出的边沿使用同一组采样点。
(()=>{
'use strict';
const {PI,sin,cos,abs,hypot,max,min}=Math;
const clamp=x=>min(1,max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x)),mix=(a,b,k)=>a+(b-a)*k;
const N=112,mid=768,cy=636,rx=501,ry=204,startY=802,endY=575;
const markers=[619,917],mod=i=>(i+N)%N;
const rim=[];
// 按弧长重排，直边和圆角的手感一致。
const dense=Array.from({length:8*N+1},(_,i)=>{
  const a=.55-2*PI*i/(8*N),v=Math.sign(sin(a))*abs(sin(a))**.57;
  return [mid+rx*Math.sign(cos(a))*abs(cos(a))**.57*(1+.065*v),cy+ry*v];
});
let d=0;
dense.forEach((p,i)=>{if(i)d+=hypot(p[0]-dense[i-1][0],p[1]-dense[i-1][1]);p.push(d)});
for(let i=0,j=1;i<N;i++){
 const at=d*i/N;while(dense[j][2]<at)j++;
 const a=dense[j-1],b=dense[j],t=(at-a[2])/(b[2]-a[2]);
 rim[i]=[mix(a[0],b[0],t),mix(a[1],b[1],t)];
}
function nearest(x,y){
 let dist=Infinity,idx=0;
 rim.forEach(([a,b],i)=>{const k=hypot(a-x,b-y);if(k<dist){idx=i;dist=k}});
 return [idx,dist];
}
const atEdge=i=>rim[mod(i)];
function inward(i){
 const [x,y]=atEdge(i-1),[a,b]=atEdge(i+1),r=hypot(a-x,b-y);
 return [(b-y)/r,(x-a)/r];
}
function create(){
 const loose=new Uint8Array(N),cuts=[false,false];
 let done=0,fold=0,cursor=0,next=0,point=null,tap=-1,pressed=-1;
 function mark(i){
   for(let k=-3;k<=3;k++){const j=mod(i+k);if(!loose[j]){loose[j]=1;done++}}
   cursor=i;
   if(done<N){next=i;while(loose[next])next=mod(next+1)}
 }
 function progress(stage){return stage===0?done/N:stage===1?fold:stage===2?(+cuts[0]+cuts[1])/2:1}
 function aim(x,y){return markers.findIndex((a,i)=>!cuts[i]&&abs(x-a)<94&&abs(y-endY)<112)}
 function down(stage,x,y){
   point=null;tap=-1;
   if(stage===0){
     const [idx,dist]=nearest(x,y);
     if(dist>100)return '沿粉皮外圈走，先松边';
     cursor=idx;point={x,y,idx};
   }else if(stage===1){
     if(abs(x-mid)>473||abs(y-mix(startY,endY,fold))>126)return '按住下方刮板，向上推';
     point={x,y,fold};
   }else{
     tap=aim(x,y);if(tap<0)return '点金线，用刮板切开';
   }
   return '';
 }
 function move(stage,x,y){
   if(stage===0&&point){
     const [i,dist]=nearest(x,y);
     if(dist>101){point={x,y,idx:i,away:true};return '回到外圈，接着刮'}
     if(point.away){point={x,y,idx:i};return ""}
     const delta=mod(i-point.idx+N/2)-N/2;
     if(abs(delta)>N/5||hypot(x-point.x,y-point.y)>345){point={x,y,idx:i};return ''}
     if(delta)for(let j=0;j<=abs(delta);j++)mark(mod(point.idx+j*Math.sign(delta)));
     point={x,y,idx:i};
   }else if(stage===1&&point){
     if(abs(x-point.x)>204){point={x,y,fold};return '平稳向上推，两板合拢'}
     fold=max(fold,clamp(point.fold+(point.y-y)/(startY-endY)));
   }
   return '';
 }
 function up(stage,x,y){
   if(stage===2&&tap>=0&&aim(x,y)===tap){pressed=tap;cuts[tap]=true}
   if(stage===1&&fold>.90)fold=1;
   point=null;tap=-1;
 }
 function step(stage){
   if(!stage){const from=next;for(let j=0;j<13&&done<N;j++)mark(mod(from+j))}
   if(stage===1)fold=clamp(fold+.25);
   if(stage===2){pressed=cuts.indexOf(false);if(pressed>=0)cuts[pressed]=true}
 }
 return {down,move,up,step,progress,loose,cuts,get fold(){return fold},get next(){return next},
 get cursor(){return cursor},get pressed(){return pressed}};
}
window.wholeRice={create,rim};
function canvas(w,h){
 const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d');
}
function gradient(c,y,h,colors){
 const g=c.createLinearGradient(0,y,0,y+h);
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
}
function curve(c,pts){
 c.beginPath();
 const last=pts.at(-1),a=pts[0];c.moveTo((last[0]+a[0])/2,(last[1]+a[1])/2);
 pts.forEach(([x,y],i)=>{const [u,v]=pts[(i+1)%pts.length];c.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2)});c.closePath();
}
function frame(){
 const a=canvas(1536,1024);
 const ring=(dx,dy)=>curve(a,rim.map(([x,y])=>[mid+(x-mid)*(1+dx/rx),cy+(y-cy)*(1+dy/ry)]));
 for(let j=17;j>=0;j-=2){
  a.save();a.translate(0,j);ring(69,44);
  a.fillStyle=j>10?'#703613':j>3?'#ac581e':'#f3ad54';a.fill();a.restore();
 }
 ring(68,44);a.lineWidth=4;a.strokeStyle='#72351a';a.stroke();
 a.fillStyle=gradient(a,375,500,['#ffdc91','#c27832','#ffe7a7','#e6a042','#ffd477']);a.fill();
 ring(59,37);a.strokeStyle='#b47136';a.lineWidth=2;a.stroke();
 ring(51,32);a.fillStyle=gradient(a,400,472,['#86603c','#ceae7b','#9d6634']);a.fill();
 a.save();a.clip();a.translate(0,10);ring(50,31);
 a.fillStyle=gradient(a,387,487,['#ad9169','#ded1b6','#f2e7d0','#f4e6c9','#e7d5b5','#c9ac81']);a.fill();a.clip();
 for(let j=0;j<2;j++){
  a.lineWidth=1.1;
  for(let n=0;n<1540;n+=3){
    a.strokeStyle=n%2?'#71451922':'#fffbe680';a.beginPath();
    if(j){a.moveTo(110,n);a.lineTo(1460,n+7)}else{a.moveTo(n,360);a.lineTo(n+(n-768)*.13,900)}
    a.stroke();
  }
 }
 a.restore();
 for(let i=0;i<N;i+=14){
   const [x,y]=rim[i],[u,v]=inward(i);a.save();a.translate(mid+(x-mid)*1.12,cy+(y-cy)*1.185);a.rotate(Math.atan2(-u,v));
   for(let j=-2;j<=2;j++){a.fillStyle=j%2?'#8d431e':'#ffce7c';a.fillRect(j*4,-8,4,17)}
   a.restore();
 }
 return a.canvas;
}
// 一张有连续高光的粉皮，采样自本单实际蒸好的布面。
function material(surface){
 const a=canvas(2100,860);a.fillStyle='#fff7e3';a.fillRect(0,0,2100,860);
 for(let j=0;j<430;j++){
  const sy=450+262*j/430,l=384-(sy-448)*.424;
  a.drawImage(surface,2*l,2*sy,(1530-2*l)*2,1.45,0,j*2,2100,2.2);
 }
 return a.canvas;
}
function spatula(c,x,y,angle,size=1,push=0){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size*(.86-.26*push));
 c.shadowColor='#693f2677';c.shadowBlur=12;c.shadowOffsetY=7;
 c.beginPath();c.moveTo(-120,0);c.quadraticCurveTo(0,3,120,0);c.lineTo(108,-103);
 c.quadraticCurveTo(107,-115,92,-115);c.lineTo(-92,-115);c.quadraticCurveTo(-108,-115,-108,-103);c.closePath();
 for(let i=-7;i<=7;i++){c.roundRect(i*12-3.6,-103,7.2,44,3.5)}
 c.fillStyle=gradient(c,-115,116,['#fffdf1','#e7e5df','#fffefa','#fff','#d5d6d6','#f8f6fa']);c.fill('evenodd');
 c.shadowColor='transparent';c.lineWidth=1.6;c.strokeStyle='#83634699';c.stroke();
 c.beginPath();c.moveTo(-119,-3);c.lineTo(119,-3);c.lineWidth=3;c.strokeStyle='#fff';c.stroke();
 c.restore();
}
function arrow(c,x,y,a,t){
 c.save();c.translate(x,y);c.rotate(a);c.translate(6*sin(5*t),0);c.lineCap=c.lineJoin='round';
 for(let k=0;k<2;k++){
  c.beginPath();c.moveTo(k*21-16,-13);c.lineTo(k*21,0);c.lineTo(k*21-16,13);
  c.strokeStyle='#965018';c.lineWidth=15;c.stroke();c.strokeStyle='#fffbd5';c.lineWidth=12;c.stroke();c.strokeStyle='#f79911';c.lineWidth=6;c.stroke();
 }
 c.restore();
}
function mound(i,b,extra=0){
 const [x,y]=rim[i],[u,v]=inward(i);
 const f=(b[mod(i-1)]+2*b[i]+b[mod(i+1)])/4;
 const h=f*(34+3*sin(i*1.35)+extra)+sin(7*i)*1.9;
 return [x+u*h,y+v*h];
}
window.wholeRice.artist=({surface,cache,shadow,platePos,star,sparkle,mist,steamStars})=>{
 const board=frame(),rice=material(surface);
 const skins=cache.map(a=>a.gather(1));
 const strip=canvas(1800,236);
 // 边缘搭接，切之前始终是一条长粉。
 // 连皮的两个交界还没切开，取同一段粉皮的中腹补足接口。
 for(let i=0;i<3;i++)strip.drawImage(skins[i],i*600-30,0,660,236);
 for(const x of [600,1200]){
   const join=canvas(330,236);
   join.drawImage(skins[x/600],300,0,490,272,0,0,330,236);
   const g=join.createLinearGradient(0,0,330,0);
   for(const [n,m] of [[0,0],[.29,1],[.71,1],[1,0]])g.addColorStop(n,'rgba(255,255,255,'+m+')');
   join.globalCompositeOperation='destination-in';join.fillStyle=g;join.fillRect(0,0,330,236);
   strip.drawImage(join.canvas,x-165,0);
 }
 // 在卷起的粉皮上保留沿卷长分布的原馅料和葱花。只改变粉皮包裹的厚度。
 strip.save();strip.globalCompositeOperation='source-atop';strip.globalAlpha=.32;
 strip.drawImage(rice,96,585,1908,231,0,25,1800,181);strip.restore();
 function sheet(c,s,moving,t,stage){
   const pts=rim.map((_,i)=>mound(i,s.loose));
   c.save();curve(c,pts);c.shadowColor='#77411188';c.shadowBlur=8;c.shadowOffsetY=5;c.fillStyle='#f8e6cf';c.fill();
   c.shadowColor='transparent';c.clip();c.drawImage(rice,243,422,1050,430);
   c.restore();
   c.save();c.lineJoin=c.lineCap='round';
   for(const [z,color,k] of [[0,'#9a652e75',17],[1,'#f4dfbf',15],[3,'#fffae9',10],[4,'#ffffff',3]]){
     c.lineWidth=k;c.strokeStyle=color;c.beginPath();
     let drawing=false;
     for(let i=0;i<=N;i++){
       const [x,y]=pts[mod(i)],[u,v]=inward(i),a=x+u*z,b=y+v*z-2;
       if(drawing)c.lineTo(a,b);else c.moveTo(a,b);
       drawing=!!s.loose[mod(i)];
     }
     c.stroke();
   }
   if(stage===0){
     // 金色的虚线只保留在还黏着的地方。
     for(let i=0;i<N;i++)if(!s.loose[i]){
      const [x,y]=rim[i],[a,b]=atEdge(i+1);
      c.beginPath();c.moveTo(x,y);c.lineTo(mix(x,a,.55),mix(y,b,.55));
      c.lineWidth=6;c.strokeStyle='#fff9ce';c.stroke();c.strokeStyle='#d6841a';c.lineWidth=3;c.stroke();
     }
     const index=moving?s.cursor:s.next;
     const [x,y]=mound(index,s.loose),[u,v]=inward(index);
     spatula(c,x+u*2,y+v*2,Math.atan2(-u,v),.74,.36);
     if(!moving){const j=mod(index+3),[a,b]=rim[j],[p,q]=inward(j);arrow(c,a+p*29,b+q*29,Math.atan2(p,-q),t)}
   }
   c.restore();
 }
 // 近沿翻过来时，下层不动。翻上来的薄皮绕折线弯曲，远沿由另一块板挡住。
 function wrap(c,s,t,moving){
   const f=s.fold;
   if(!f)sheet(c,s,false,t,1);
   else{
    const pts=rim.map((_,i)=>mound(i,s.loose));
    c.save();curve(c,pts);c.clip();
    const top=465+64*ease((f-.52)/.48),bottom=807-185*f;
    const w=934,left=301;
    const sweep=sin(f*PI),ridge=8+22*sweep;
    for(let j=0;j<234;j++){
     const u=j/234,x=left+u*w,bow=sweep*(18*sin(7*u-5*f)+5*cos(17*u+6*f)),a=top+bow*.27,b=bottom+bow;
     const depth=max(0,b-a),bend=min(depth,ridge+f*55);
     const sx=2100*(x-243)/1050;
     c.drawImage(rice,sx,2*(a-422),8,depth*2,x,a,4.45,depth);
     const flap=min(806-b,bend);
     if(flap>0){
       c.save();c.translate(x,b);c.scale(1,-1);
       c.drawImage(rice,sx,2*(b-422),8,max(1,(806-b)*2),0,0,4.45,flap);
       c.restore();
     }
     const h=min(depth,flap+10+f*45),base=b-h;
     c.globalAlpha=clamp(f*7);
     c.drawImage(strip.canvas,u*1800,0,8,236,x,base,4.45,h);
     c.globalAlpha=1;
    }
    c.restore();
    if(f<.16){c.save();c.globalAlpha=1-ease(f/.16);sheet(c,s,false,t,1);c.restore()}
   }
   const a=mid+206*sin(PI*2*f)*sin(PI*f),b=mid-85*sin(PI*f);
   spatula(c,b,465+64*ease((f-.52)/.48),.025,.98,.1);
   spatula(c,a,807-185*f,PI+.05*sin(2*PI*f),1.09,.85);
   if(!moving)arrow(c,a,740-160*f,-PI/2,t);
 }
 function cut(c,s,t,age,plating,still){
   const gap=s.cuts.map((yes,i)=>yes?12*(s.pressed===i&&!still?ease(age/.17):1):0);
   const joins=[-gap[0],0,gap[1]];
   const fly=plating,open=ease(fly/.18),close=ease((fly-.82)/.18);
   const zoom=1-.39*open,offset=mid-355*open,plateX=mix(1800,1120,open)-352*close,scale=.61+.39*close;
   // 布框与青花碟并排。一次只有一双板，先托最右一段，再回到下一段。
   if(!fly&&!s.cuts[0]&&!s.cuts[1]){
     shadow(c,mid,endY+34,501,30,.32);
     c.save();c.shadowBlur=7;c.shadowColor='#77360866';c.shadowOffsetY=4;
     c.drawImage(strip.canvas,301,endY-47,934,94);c.restore();
   }
   const pieces=[];
   if(!fly&&(s.cuts[0]!==s.cuts[1])){
    // 第一刀后只出现一个断口，余下长段仍然相连。
    const split=s.cuts[0]?1:2;
    for(const [a,b,dx] of [[0,split,-10],[split,3,10]]){
      const width=(b-a)*934/3,x=301+934*a/3+dx;
      shadow(c,x+width/2,endY+35,width*.54,29,.32);
      c.drawImage(strip.canvas,a*600,0,(b-a)*600,236,x,endY-47,width,94);
    }
   }
   if(fly||s.cuts.every(Boolean))for(let i=0;i<3;i++){
    const [x,y,w]=platePos[i],p=ease((fly-.18-.215*(2-i))/.205),h=sin(p*PI);
    const cx=mix(offset+zoom*((i-1)*298+joins[i]),plateX+scale*(x-mid),p),yy=mix(cy+zoom*(endY-cy),639+scale*(y-639),p)-h*80;
    const width=mix(326*zoom,w*scale,p),height=mix(98*zoom,w*.247*scale,p);
    pieces.push({cx,yy,width,height,p,h,i});
   }
   pieces.sort((a,b)=>a.h-b.h);
   for(const {cx,yy,width,height,p,h,i} of pieces){
    shadow(c,cx,yy+height*.36+h*64,width*.56,height*.29,.34-.18*h);
    if(h>.01){
      c.save();c.globalAlpha=min(1,h*4);
      spatula(c,cx,yy-12*h,-.04,.75,.8);spatula(c,cx,yy+15*h,PI+.04,.77,.85);c.restore();
    }
    c.save();c.translate(cx,yy);c.rotate((i===1?.017:-.017)*p);
    c.shadowColor='#77360855';c.shadowBlur=7;c.shadowOffsetY=4;
    c.drawImage(skins[i],-width/2,-height/2,width,height);c.restore();
   }
   if(fly)return;
   markers.forEach((x,i)=>{
     if(s.cuts[i])return;
     x+=s.cuts[0]?10:s.cuts[1]?-10:0;
     c.save();c.beginPath();c.moveTo(x,510);c.lineTo(x,636);c.setLineDash([9,7]);c.strokeStyle='#fffadc';c.lineWidth=9;c.stroke();
     c.strokeStyle='#cc6a17';c.lineWidth=4;c.stroke();c.restore();
     arrow(c,x,482,PI/2,t);
   });
   if(!still&&s.pressed>=0&&age<.30){
     const z=sin(PI*age/.30);c.save();c.globalAlpha=min(1,z*3);
     spatula(c,markers[s.pressed],endY-38*(1-z),PI/2,.65,.6);c.restore();
   }
 }
 return (c,{state:s,count,stars,t,age,moving,still,entry,plating,cutAge})=>{
   const intro=still?1:ease(entry/.51);
   c.save();c.translate(768,636-75*(1-intro));c.scale(.84+.16*intro,.82+.18*intro);c.translate(-768,-636);
   const open=ease(plating/.18),close=ease((plating-.82)/.18);
   if(plating<1){
    c.save();c.translate(mid-355*open-820*close,cy);c.scale(1-.39*open,1-.39*open);c.translate(-mid,-cy);
    shadow(c,770,860,691,91,.34);c.drawImage(board,0,0);c.restore();
   }
   if(plating>0){
    c.save();c.translate(mix(1800,1120,open)-352*close,639);c.scale(.61+.39*close,.61+.39*close);
    shadow(c,1,34,526,214,.52);c.drawImage(document.getElementById('bluePlate'),-525,-249,1050,498);c.restore();
   }
   if(!count)sheet(c,s,moving,t,0);
   else if(count===1)wrap(c,s,t,moving);
   else cut(c,s,t,cutAge,plating,still);
   if(!still&&(!plating||plating>=1)){
    for(let i=0;i<3;i++)mist(c,485+285*i,count<2?541:535,t,2+i);
    if(count&&age<.55)for(let i=0;i<7;i++)sparkle(c,mid+cos(i*6.28/7)*(300+age*150),endY+sin(i*6.28/7)*(85+age*65),10*(1-age/.55));
   }
   c.restore();
   if(intro<1){
    c.save();c.globalAlpha=1-intro;for(const id of ['stove','steamTray','steamArt'])c.drawImage(document.getElementById(id),0,0,1536,1024);c.restore();
   }
   for(let i=0;i<steamStars;i++)star(c,750+31*i,138,13);
   for(let i=0;i<stars;i++)star(c,926+31*i,138,13+(i===stars-1?4*max(0,1-age*2):0));
 };
};
})();
