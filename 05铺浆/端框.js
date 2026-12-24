// 画稿在静止相机下投射到布面、厚木边和两侧手腕。物理场始终在布面自身的坐标系中。
(() => {
'use strict';
const W=1536,H=1024,abs=Math.abs;
const vertex=`
attribute vec2 original;
uniform vec3 pose;
varying vec2 uv;
void main(){
  vec2 p=original-vec2(763.,566.);
  const float focal=1770.;
  const float sine=.535, cosine=.84485;
  // Unproject onto the horizontal plane. The vertical front face has real thickness.
  float z=-clamp((original.y-743.)/42.,0.,1.)*36.;
  float y=(p.y+z*(cosine-sine*p.y/focal))/(sine+cosine*p.y/focal);
  float x=p.x*(1.-(cosine*y+sine*z)/focal);
  float a=pose.x*.103, b=pose.y*.117;
  float X=cos(a)*x+sin(a)*z;
  float Z=-sin(a)*x+cos(a)*z;
  float Y=cos(b)*y+sin(b)*Z;
  Z=cos(b)*Z-sin(b)*y+74.*pose.z;
  float depth=1.-(cosine*Y+sine*Z)/focal;
  vec2 point=vec2(763.,678.)+vec2(X,sine*Y-cosine*Z)/depth;
  // The wrists stay on the rails while the sleeve ends remain anchored below the camera.
  float weight=smoothstep(776.,1024.,original.y);
  point=mix(point,original+vec2(0.,64.),weight);
  uv=original;
  gl_Position=vec4((point/vec2(768.,512.)-1.)*vec2(1.,-1.),0.,1.);
}`;
const fragment=`
precision highp float;
uniform sampler2D painting;
uniform sampler2D field;
uniform vec3 pose;
varying vec2 uv;
void main(){
  vec4 wood=texture2D(painting,uv/vec2(1536.,1024.));
  float v=(uv.y-448.)/266.;
  float wide=mix(771.,997.,v);
  float u=(uv.x-mix(379.,266.,v))/wide;
  if(min(min(u,v),min(1.-u,1.-v))>=0.){
    vec4 rice=texture2D(field,vec2(u,v*997./wide));
    wood.rgb=rice.rgb+wood.rgb*(1.-rice.a);
  }
  vec2 normal=pose.xy;
  float light=1.+.044*dot(normal,vec2(.76,-.45));
  wood.rgb=min(wood.rgb*light,vec3(wood.a*.982));
  gl_FragColor=wood;
}`;
function gpu(gl,asset,milk){
  const p=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(p,s);gl.deleteShader(s);
  }
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  const mesh=[];
  for(let j=0;j<64;j++)for(let i=0;i<96;i++){
    const x=i*16,y=j*16;
    mesh.push(x,y,x+16,y,x,y+16,x,y+16,x+16,y,x+16,y+16);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STATIC_DRAW);
  const at=gl.getAttribLocation(p,'original');gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(at);
  const pose=gl.getUniformLocation(p,'pose');
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  for(const [unit,id,source] of [[0,'painting',asset],[1,'field',milk]]){
    gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
    for(const f of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,f,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
    gl.uniform1i(gl.getUniformLocation(p,id),unit);
  }
  if(gl.getError()!==gl.NO_ERROR)throw Error('texture upload');
  gl.viewport(0,0,W,H);
  return (x,y,raise,refresh)=>{
    if(refresh)gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,milk);
    gl.uniform3f(pose,x,y,raise);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,mesh.length/2);
  };
}
// Software fallback on Macs where the web view cannot upload a locally bundled texture.
function software(screen,hands,milk){
  const ctx=screen.getContext('2d');
  return (x,y,up)=>{
    ctx.clearRect(0,0,W,H);ctx.save();ctx.translate(763,678-56*up);ctx.rotate(x*.079);ctx.scale(1+Math.min(1,Math.max(0,up))*.008,1);ctx.translate(-763,-566);
    ctx.drawImage(hands,0,0);
    for(let k=0;k<266;k++){
      const v=k/266,w=771+226*v;
      ctx.drawImage(milk,0,milk.height*v*997/w,milk.width,1.2,379-113*v,448+k,w,1.1);
    }
    ctx.restore();
  };
}
window.traySurface = function(screen,hands,shadow){
  const milk=document.createElement('canvas'),paint=window.createBatter(milk);
  let draw,need=true;
  function fallback(){
    const clone=screen.cloneNode(false);screen.replaceWith(clone);screen=clone;
    draw=software(clone,hands,milk);clone.dataset.engine='canvas';need=true;
  }
  try {
    const gl=screen.getContext('webgl',{alpha:true,antialias:false,preserveDrawingBuffer:true,depth:false,premultipliedAlpha:true});
    if(!gl)throw Error('No GL');
    draw=gpu(gl,hands,milk);screen.dataset.engine='webgl';
    screen.addEventListener('webglcontextlost',fallback,{once:true});
  }catch(e){console.warn(e);fallback()}
  return (visible,level,ax,ay,up,t,heat,update)=>{
    if(!visible){screen.hidden=true;shadow.hidden=true;need=true;return}
    if(!need&&!update)return;
    need=false;screen.hidden=false;shadow.hidden=false;
    paint(level,ax,ay,t,heat);
    draw(ax,ay,up,true);
    shadow.style.transform='translate('+(-15*ax+up*12)+'px,'+(45-17*up+ay*12)+'px) rotate('+ax*1.4+'deg) scale('+(1-.08*up)+','+(.57+.54*up)+')';
    shadow.style.opacity=1-.18*up;
  };
};
})();
