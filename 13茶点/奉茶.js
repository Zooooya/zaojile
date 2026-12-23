(()=>{
 const {X,fx}=ShopUI;
 // 教学奉茶只记课程星数。营业凭据仍由原桌收取。
 window.serveLesson=(name,food,labels,marks,retry)=>{
   if(teaTable.active)return;
   const total=marks.reduce((a,b)=>a+b,0),bun=name==='干蒸烧卖';
   fx('order');
   const grade=()=>{
     if(bun)X.learnBun(total);else X.learn(total);
     const msg=total===12?(bun?'收腰收得靓，一啖咬落去，鲜甜又爽口！':'睇得见虾，又夹得起，呢笼虾饺正呀！'):
      marks[3]<3?'下次睇准火候，虾肉仲会爽口啲。':bun?'留住个开口，烧卖就似朵花咁靓。':'个肚仔留厚少少，夹起嚟就唔怕穿啦。';
     const canNext=!bun&&X.studied()[1];
     return {msg,next:canNext?'学做烧卖 ›':!bun?'再练虾饺 ›':'回美食图册 ›',url:canNext?'西关早市.html#siumai':bun?'开篇.html#atlas':null}
   };
   dispatchEvent(new CustomEvent('zao:served-food',{detail:{chef:window.chefID,food,customer:'陈伯',dish:name,
    lesson:{grade,retry,labels,marks:[...marks],total},stars:marks[3]}}))
 };
})();
