(()=>{
 const {X,fx}=ShopUI;
 // 教学奉茶只记课程星数。营业凭据仍由原桌收取。
 window.serveLesson=(name,food,labels,marks,retry)=>{
   if(teaTable.active)return;
   const total=marks.reduce((a,b)=>a+b,0),bun=name==='干蒸烧卖';
   fx('order');
   const grade=()=>{
     if(bun)X.learnBun(total);else X.learn(total);
     const msg=total===12?(bun?'收腰收得漂亮，一口咬下去，鲜甜又爽口！':'看得见虾仁，也夹得稳，这笼虾饺做得真好！'):
      marks[3]<3?'下次看准火候，虾仁会更爽口。':bun?'留住中间的小口，烧卖就像一朵花。':'底部留厚一点，夹起来就不容易破。';
     const canNext=!bun&&X.studied()[1];
     return {msg,next:canNext?'学做烧卖 ›':!bun?'再练虾饺 ›':'回美食图册 ›',url:canNext?'西关早市.html#siumai':bun?'开篇.html#atlas':null}
   };
   dispatchEvent(new CustomEvent('zao:served-food',{detail:{chef:window.chefID,food,customer:'陈伯',dish:name,
    lesson:{grade,retry,labels,marks:[...marks],total},stars:marks[3]}}))
 };
})();
