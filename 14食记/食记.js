(()=>{
const $=id=>document.getElementById(id),book=window.ZJBook,dialog=$('shelf'),body=$('shelfBody'),team=$('teamKey'),player=$('playerKey');
let view='',attempt=0,checking=false;
const hint=text=>$('shelfHint').textContent=text;
const button=(id,title,cl='main')=>'<button id="'+id+'" class="'+cl+'">'+title+'</button>';
const watch=(id,go)=>$(id).onclick=async()=>{try{await go()}catch(e){hint(e.message||'请稍后重试')}};
function labels(){
 team.setAttribute('aria-pressed',String(book.team));team.querySelector('span').textContent=book.team?'团队':'';
 player.querySelector('span').textContent=book.team?'试玩':book.active?'食记':'账号';
}
function show(title,html){
 $('shelfTitle').textContent=title;body.innerHTML=html;hint('');
 if(!dialog.open)dialog.showModal();
}
function squad(){
 view='team';++attempt;
 if(book.team){
 const choices=[['开篇.html#atlas','广东图册'],['星海小灶.html#hall','营业工作台'],['西关早市.html','布拉肠'],['口味试搭.html#book','街坊食记'],['西关早市.html#shrimp','水晶虾饺'],['西关早市.html#siumai','干蒸烧卖']];
 const steps=[['端框铺浆.html','铺浆'],['下馅.html','下馅'],['下馅.html?dish=steam','蒸制'],['下馅.html?dish=scrape','刮粉'],['下馅.html?dish=soy','淋汁'],['下馅.html?dish=burnt','焦糊']];
 const links=a=>a.map(([path,name])=>'<a href="'+path+'">'+name+'</a>').join('');
 show('团队试玩','<p>已开放现有课程及营业台。退出团队模式后恢复个人进度。</p><div class="grid">'+links(choices)+'</div><p>布拉肠单练</p><div class="steps">'+links(steps)+'</div>'+button('teamOut','退出团队模式','muted'));
 watch('teamOut',()=>book.exitTeam());return
 }
 show('团队入口','<form id="teamForm"><p>输入制作团队口令，直接试菜和开店。<br>试玩成绩不会记入个人食记。</p><input id="teamCode" type="password" aria-label="团队口令" placeholder="六位团队口令" inputmode="numeric" required maxlength="42" autocomplete="off" autocapitalize="off" spellcheck="false">'+button('enterTeam','进入团队试玩')+'</form>');
 $('teamCode').focus();$('teamForm').onsubmit=async e=>{
  e.preventDefault();if(checking)return;checking=true;
  try{await book.startTeam($('teamCode').value)}catch(err){hint(err.message);$('teamCode')?.select()}finally{checking=false}
 };
}
function stats(d){
 const s=JSON.parse(d.shop||'{}'),high=Math.max(...d.best);
 return '<div class="stats">'+[['布拉肠',high+'/15'],['虾饺',(Number(s.best)||0)+'/12'],['烧卖',(Number(s.bunBest)||0)+'/12']].map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join('')+'</div><p>星海小灶　已招待 '+Number(s.served||0)+' 桌　·　'+Number(s.coins||0)+' 枚木棉币</p>'
}
async function pair(){
 const id=++attempt;view='pair';
 const {code,key,url}=await book.pair();if(id!==attempt)return;
 show('关联设备','<p>在浏览器登录或注册，核对相同的设备码后确认。</p><b>'+code.slice(0,8).toUpperCase()+'</b>'+button('linkDevice','打开注册与登录')+button('checkDevice','已确认，读取食记','muted')+button('cancelDevice','返回','muted'));
 watch('cancelDevice',account);
 watch('linkDevice',async()=>{
  if(window.webkit?.messageHandlers?.foodShelf)await window.webkit.messageHandlers.foodShelf.postMessage({op:'pair',code});
  else window.open(url,'_blank','noopener,noreferrer');
  hint('请在新页面确认后返回这里。')
 });
 watch('checkDevice',async()=>{
   hint('正在读取食记…');const result=await book.api(key);
   if(id!==attempt)return;
   if(!result)return hint('尚未关联，请在登录页确认设备码。');
   if(result.data){await book.login(key,result,false);return}
   show('第一本食记','<p>要带上这台设备已有的游客进度吗？</p>'+stats(book.guest())+button('adopt','继承游客进度')+button('empty','新建空白食记','muted'));
   watch('adopt',()=>book.login(key,result,true));watch('empty',()=>book.login(key,result,false))
 });
}
function account(){
 if(book.team){squad();return}
 view='account';++attempt;const s=book.state();
 if(!book.active){
  show('我的食记','<p>游客进度 · 保存在此设备</p>'+stats(s.data)+(book.host?'<p>首次登录可继承游客进度，换设备后用同一账号继续。</p>'+button('pair','注册或登录'):'<p>云存档尚未开放，当前进度自动保存在本机。</p>')+button('keep','继续游玩','muted'));
  if(book.host)watch('pair',pair);watch('keep',()=>dialog.close());return
 }
 if(s.expired){
  show('重新登录',stats(s.data)+'<p>关联已到期。请用原账号重新关联这台设备。</p>'+button('again','重新登录'));
  watch('again',pair);return
 }
 if(s.conflict){
  show('两份食记','<p>两台设备均有更新。请选择要保留的一份，另一份将被替换。</p><b>本机</b>'+stats(s.data)+'<b>云端</b>'+stats(s.conflict.data)+'<div class="grid">'+button('localWin','保留本机','')+button('cloudWin','保留云端','')+'</div>');
  watch('localWin',()=>book.resolve(false));watch('cloudWin',()=>book.resolve(true));return
 }
 show(s.nickname+'的食记',stats(s.data)+'<p>'+(s.busy?'同步中…':s.dirty?'等待同步':s.saved?'上次同步　'+new Date(s.saved).toLocaleString('zh-CN'):'')+'</p>'+button('sync','立即同步')+button('logout','退出账号','muted'));
 hint(s.error);watch('sync',async()=>{hint('正在同步…');await book.sync()});watch('logout',()=>book.logout())
}
dialog.addEventListener('close',()=>{view='';attempt++;body.replaceChildren()});
dialog.addEventListener('keydown',e=>e.stopPropagation());
$('shelfClose').onclick=()=>dialog.close();
watch('teamKey',squad);watch('playerKey',account);
addEventListener('shelfchange',()=>{labels();if(view==='account'&&dialog.open)account()});
labels();
if(book.team&&location.search.includes('team=1')){
 history.replaceState(null,'',location.pathname);squad()
}
})();
