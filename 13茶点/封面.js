(()=>{
 const by=id=>document.getElementById(id),notice=by('bulletin');
 by('noticeKey').onclick=()=>{window.zaoSound?.('button');notice.showModal();notice.scrollTop=0};
 by('dismissNews').onclick=()=>notice.close();
 notice.onclick=e=>{if(e.target===notice){const r=notice.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)notice.close()}};
 notice.onclose=()=>by('noticeKey').focus({preventScroll:true});
 by('replayKey').onclick=()=>{
   if(window.brandIntro)return;
   try{sessionStorage.setItem('once.replay','1');location.reload()}
   catch{location.replace('开篇.html?replay=1')}
 };
 const bun=by('siuMai');
 function check(){
   const can=Xinghai.studied()[1];
   bun.className=can?'lesson':'lock';
   bun.setAttribute('aria-label',can?'学做干蒸烧卖':'虾饺课达到七星后解锁烧卖');
   bun.innerHTML='<span class="plaque">'+(can?'学做烧卖':'虾饺七星解锁')+'</span>';
   bun.onclick=()=>{
    if(can){window.zaoSound?.('button');location.href='西关早市.html#siumai';return}
    window.zaoSound?.('wrong');clearTimeout(noticeTimer);by('note').textContent='水晶虾饺获七星，解锁干蒸烧卖';by('note').hidden=false;
    noticeTimer=setTimeout(()=>by('note').hidden=true,2200)
   };
 }
 check();window.addEventListener('pageshow',check);
})();
