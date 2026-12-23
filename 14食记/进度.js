(()=>{
'use strict';
const host='',local='zao.foodJourney.cloud.1',trial='zao.foodJourney.team.1';
const bridge=window.webkit?.messageHandlers?.foodShelf;
const read=(key,store)=>{try{return JSON.parse(store().getItem(key))}catch{return null}};
let a=bridge?window.__shelf:read(local,()=>localStorage);
let t=bridge?window.__trial:read(trial,()=>sessionStorage);
const team=!!t,active=team||!!a;
const hex=arr=>Array.from(arr,n=>n.toString(16).padStart(2,'0')).join('');
const hash=async s=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))));
const blank=()=>({v:1,chef:window.chefID==='ni'?'ni':'qian',best:[0,0,0,0,0,0],shop:''});
function guest(){
 const d=blank();
 d.best=Array.from(window.stallBest||d.best);
 try{d.shop=window.Xinghai?JSON.stringify(Xinghai.read()):window.xhStore||localStorage.getItem('xinghai.zj.v1')||''}catch{}
 return d
}
function valid(d){
 try{return d?.v===1&&['qian','ni'].includes(d.chef)&&Array.isArray(d.best)&&d.best.length===6&&d.best.every(n=>Number.isInteger(n)&&(n===0||n>=7&&n<=15))&&typeof d.shop==='string'&&d.shop.length<=16384&&(!d.shop||JSON.parse(d.shop)?.v===1)}catch{return false}
}
function install(d){
 if(!valid(d))throw Error('存档格式不兼容，请更新游戏');
 window.chefID=d.chef;window.stallBest=d.best.slice();window.xhStore=d.shop
}
if(active)install(t||a.data);
const changed=()=>window.dispatchEvent(new Event('shelfchange'));
let expired=false;
let error='',busy=null,timer=0,conflict=null,closed=false;
async function write(key,data){
 if(bridge){await bridge.postMessage({op:key,raw:data?JSON.stringify(data):''});return}
 const s=key==='team'?sessionStorage:localStorage,k=key==='team'?trial:local;
 if(data)s.setItem(k,JSON.stringify(data));else s.removeItem(k)
}
function persist(){
 const p=write(team?'team':'account',team?t:a);
 p.catch(()=>{error='本机保存失败，请检查可用空间';changed()});return p
}
async function api(secret,method='GET',body){
 if(!host)throw Error('云端服务还没开通，游客进度会保存在本机');
 const ac=new AbortController(),tid=setTimeout(()=>ac.abort(),9000);
 try{
  const r=await fetch(host+'/api/game',{method,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:ac.signal,
   headers:{'x-zj-device':secret,...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
  if(r.status===401)return null;
  if(!r.ok&&r.status!==409)throw Error('暂时无法连接云端');
  const out=await r.json();
  if(out.data&&!valid(out.data))throw Error('云端存档版本较新，请先更新游戏');
  return {...out,conflict:r.status===409}
 }finally{clearTimeout(tid)}
}
const isHome=()=>!!document.getElementById('playerKey');
function sync(){
 if(!a||team||closed||expired||conflict||!host)return Promise.resolve();
 if(busy)return busy;
 clearTimeout(timer);
 busy=(async()=>{
  const old=a,rev=a.rev,dirty=a.dirty,seq=a.seq;
  const result=await api(a.key,dirty?'PUT':'GET',dirty?{data:a.data,rev}:undefined);
  if(a!==old||closed)return;
  if(!result){expired=true;error='关联已过期，请重新登录';return}
  if(result.conflict){
   if(JSON.stringify(result.data)===JSON.stringify(a.data)){a.rev=result.rev;a.saved=result.saved;a.dirty=false}
   else{conflict=result;error='两台设备都有更新，请选择保留的进度';return}
  }else if(dirty){
   a.rev=result.rev;a.saved=result.saved;
   if(seq===a.seq)a.dirty=false;else timer=setTimeout(sync,250)
  }else if(result.rev>rev&&result.data){
   if(a.dirty||!isHome()){conflict=result;error='另一个设备有新进度，请在封面选择';return}
   a.data=result.data;a.rev=result.rev;a.saved=result.saved;install(a.data);
   await persist();if(!document.querySelector('dialog[open]'))location.reload();else error='云端有更新，关闭后刷新生效';
   return
  }
  error='';await persist()
 })().catch(()=>{error='网络暂不可用，进度保存在本机'}).finally(()=>{busy=null;changed()});
 return busy
}
function record(patch){
 if(!active||closed)return;
 if(team){Object.assign(t,patch);persist();return}
 Object.assign(a.data,patch);a.seq++;a.dirty=true;persist();changed();
 clearTimeout(timer);timer=setTimeout(sync,500)
}
function guard(){
 if(!bridge){
  const now=read(local,()=>localStorage);
  if((a?.key||null)!==(now?.key||null)||(!team&&now&&now.seq!==a?.seq)){closed=true;location.reload();return}
 }
 if(a&&!team)sync()
}
if(!bridge)addEventListener('storage',e=>{if(e.key===local)guard()});
addEventListener('pageshow',e=>{if(e.persisted&&(active||(!bridge&&read(trial,()=>sessionStorage)))){location.reload();return}if(isHome()||a?.dirty)guard()});
addEventListener('online',()=>sync());
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&isHome())guard()});
window.ZJBook={active,team,host,hash,record,guest,sync,api,
 state:()=>({expired,nickname:a?.name,data:t||a?.data||guest(),error,busy:!!busy,saved:a?.saved,dirty:a?.dirty,conflict}),
 async startTeam(code){
  if(!/^[0-9]{6}$/.test(code.trim())||await hash(code.trim())!=='0ece2784eec73d4d46899f5f57dabb898323c67746e51f7ba10b171a7dd1c7ef')throw Error('口令不正确，请核对后再试');
  const d=blank();d.shop=JSON.stringify({v:1,coins:300});await write('team',d);location.replace('开篇.html?team=1')
 },
 async exitTeam(){await write('team',null);location.replace('开篇.html')},
 async pair(){
  const key=hex(crypto.getRandomValues(new Uint8Array(32))),code=await hash(key);
  return {key,code,url:host+'/?pair='+code}
 },
 async login(key,result,copy){
  if(!result||!Number.isInteger(result.rev))throw Error('还未确认关联');
  const data=result.data||(copy?guest():blank());
  if(!valid(data))throw Error('无法读取进度');
  if(a?.dirty){
   if(!expired||!a.profile||a.profile!==result.profile)throw Error('请用原账号恢复待同步进度');
   a.key=key;expired=false;await persist();location.replace('开篇.html');return
  }
  const next={key,profile:result.profile,name:result.nickname,data,seq:0,rev:result.rev,saved:result.saved,dirty:!result.data};
  if(next.dirty){const r=await api(key,'PUT',{rev:0,data});if(!r||r.conflict)throw Error('云端已有更新，请重新登录');next.rev=r.rev;next.saved=r.saved;next.dirty=false}
  await write('account',next);location.replace('开篇.html')
 },
 async resolve(useCloud){
  if(!conflict)return;
  a.rev=conflict.rev;a.saved=conflict.saved;a.dirty=!useCloud;
  if(useCloud)a.data=conflict.data;
  conflict=null;error='';a.seq++;await persist();if(useCloud)location.reload();else await sync()
 },
 async logout(){
  await sync();if(a.dirty||conflict)throw Error('请先同步或处理进度冲突');
  await api(a.key,'DELETE');closed=true;await write('account',null);location.replace('开篇.html')
 }
}
})();
