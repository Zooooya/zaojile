// Rice-batter surface, rendered in cloth UVs. The simulation is the only source
// of wetness. Both views use the same samples; neither one changes the level field.
(() => {
  'use strict';
  const NX=72, NY=48, W=NX*8, H=NY*7, N=W*H;
  const {sin,cos,min,max,abs,sqrt}=Math;
  const sat=n=>n<=0?0:n>=1?1:n;
  const stops=[[0,194,144,98],[.18,215,174,125],[.36,237,204,150],[.64,248,230,195],[.78,255,248,227],[1.17,255,255,248],[1.62,155,211,199],[2.5,81,168,161],[4,26,126,126],[7,8,87,91]];
  // Smooth in simulation space before reconstructing the normals. Clamping
  // outside the four edges prevents a phantom dry border on a full frame.
  function soften(level,temp,depth){
    for(let y=0,i=0;y<NY;y++)for(let x=0;x<NX;x++,i++){
      temp[i]=.65*level[i]+.175*(level[x?i-1:i]+level[x===NX-1?i:i+1]);
    }
    for(let y=0,i=0;y<NY;y++)for(let x=0;x<NX;x++,i++){
      depth[i]=.65*temp[i]+.175*(temp[y?i-NX:i]+temp[y===NY-1?i:i+NX]);
    }
  }
  window.createBatter = canvas => {
    canvas.width=W; canvas.height=H;
    const ctx=canvas.getContext('2d',{alpha:true});
    const pixels=ctx.createImageData(W,H), rgba=pixels.data;
    const lut=new Uint8ClampedArray(701*3);
    for(let i=0;i<=700;i++){
      const k=max(1,stops.findIndex(v=>v[0]>=i*.01));
      const l=stops[k-1],r=stops[k],s=(i*.01-l[0])/(r[0]-l[0]);
      for(let j=0;j<3;j++)lut[i*3+j]=l[j+1]+s*(r[j+1]-l[j+1]);
    }
    const buf=new Float32Array(NX*NY), z=new Float32Array(NX*NY);
    const values=()=>new Float32Array(N);
    const cell=new Uint16Array(N), fx=values(),fy=values(),height=values();
    const sky=values(), waves=values(),crest=values(), silk=values(), grain=values(), sun=values(), sheen=values();
    // Static components of the reflected window and the cloth's fine ripples.
    // Warp by a fraction of a cell so the advancing meniscus has a hand-drawn edge.
    for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
      const u=x/W,v=y/H, dx=u-.472,dy=(v-.51)*.68;
      const r=sqrt(dx*dx+dy*dy)*W;
      const a=.72*sin(x*.116+y*.075)+.55*cos(y*.197-x*.032)+.42*sin(.247*y+.18*x);
      const b=.43*cos(x*.054+y*.168)+.28*sin(.288*x-.097*y)+.24*cos(.42*x+.26*y);
      const X=max(0,min(NX-1.0001,(x+.5+a*1.5+b*.8)/8-.5));
      const Y=max(0,min(NY-1.0001,(y+.5+b*1.48+a*.72)/7-.5));
      cell[i]=(Y|0)*NX+(X|0);fx[i]=X-(X|0);fy[i]=Y-(Y|0);
      sky[i]=.52*sin(.019*x+.011*y)+.38*cos(.035*x-.024*y)+.24*sin(.058*y+.007*x)+.12*a;
      const phase=r*.386+.57*a+.57*b+.38*sin(y*.18-x*.01);
      waves[i]=sin(phase)+.41*cos(r*.57-x*.024+a)+.15*b;
      crest[i]=cos(phase);
      silk[i]=sin(.134*y+.092*x+1.17*sin(.058*x-.015*y)+a*.47+1.67*sin(.036*x+.043*y))+
        .64*cos(.286*y+.094*x+1.42*sin(.052*y+.013*x)+b)+.32*a+.13*sin(y*.65-.022*x);
      grain[i]=a*.2+.32*b+.16*sin(.74*y+.34*x)+.13*cos(x*1.38+y*.88);
      sun[i]=sat(.91-1.63*u+.19*sin(y*.093+x*.024)+.13*a+.1*b);
      sheen[i]=sat(1.19-r/147);
    }
    function sample(level){
      soften(level,buf,z);
      for(let i=0;i<N;i++){
        const p=cell[i],f=fx[i],v=fy[i];
        const h=z[p]+(z[p+1]-z[p])*f;
        height[i]=h+(z[p+NX]+(z[p+NX+1]-z[p+NX])*f-h)*v;
      }
    }
    function heatmap(){
      for(let i=0,k=0;i<N;i++,k+=4){
        const off=3*min(700,max(0,(height[i]*100+.5)|0));
        rgba[k]=lut[off];rgba[k+1]=lut[off+1];rgba[k+2]=lut[off+2];rgba[k+3]=255;
      }
    }
    function paint(ax,ay,t){
      const tilt=ax*.36+ay*.32, drift=.105*sin(t*1.51), shimmer=.16*cos(t*1.95);
      const phase=t*2.46, tang=1-.72*sat(abs(ax)+abs(ay)),s=sin(phase),d=cos(phase);
      for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
        const h=height[i], k=i*4;
        if(h<=.073){rgba[k+3]=0;continue}
        const gx=height[x===W-1?i:i+1]-height[x?i-1:i];
        const gy=height[y===H-1?i:i+W]-height[y?i-W:i];
        const nz=gx*.8+gy*.53, slope=min(1,(abs(gx)+abs(gy))*5.1);
        const water=sat((h-.133)*10.5), milk=h/(.29+h), body=sat((h-.46)*1.38);
        const roll=sat((h-1.3)*.46)*sheen[i]*tang;
        const ripple=(waves[i]*d-crest[i]*s)*roll;
        const folds=silk[i]*(1-.87*roll)+ripple*1.35+grain[i]*.41;
        const light=sky[i]+.38*sun[i];
        const gloss=folds+.22*light+tilt+drift+shimmer*grain[i]+nz*1.17;
        const ribbon=sat((gloss-1.49)*2.84)*sat((2.31-gloss)*3.22);
        const flash=sat((folds+.82*light+.24*grain[i]-1.9+shimmer)*2.24);
        const rim=sat(1-abs(h-.285)*5.97);
        const window=sat(1-abs(nz*6.8-.83-tilt*.6+grain[i]*.51)*2.42);
        const spec=sat(ribbon*(.41+sun[i]*.55+roll*.65)+flash*.7+
          window*slope*(.42+.27*sun[i])+rim*(.72+grain[i]*.51));
        const l=light*8.3+folds*2.8+min(9,max(-13,nz*42))+sun[i]*5.4;
        const edge=(1-water)*(69+37*slope)+rim*4+sat(1-abs(h-.197)*14)*16;
        const shade=l-edge+grain[i]*1.4;
        const shine=spec*(.68+.32*body);
        rgba[k]=248+shade*.56+milk*3+shine*12;
        rgba[k+1]=225+shade*.94+milk*10+shine*33;
        rgba[k+2]=205+shade*1.13+milk*21+shine*56;
        rgba[k+3]=sat((h-.073)*13.51)*(47+96*water+milk*101+shine*42);
      }
    }
    return (level,ax=0,ay=0,t=0,heat=false)=>{
      sample(level);
      if(heat)heatmap();else paint(ax,ay,t);
      ctx.putImageData(pixels,0,0);
    };
  };
})();
