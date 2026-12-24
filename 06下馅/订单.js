// 一张街坊单贯穿口味试搭、端框铺浆与下馅。网址的 r 存配方，order 仅供阅读。
(() => {
'use strict';
const names={shrimp:'鲜虾',beef:'牛肉',pork:'瘦肉',egg:'鸡蛋',charsiu:'叉烧',mushroom:'冬菇',chicken:'鸡肉',corn:'玉米',chive:'韭黄',cilantro:'芫荽',liver:'猪肝',celery:'芹菜',lettuce:'生菜'};
const preset=[
 ['鲜虾肠','shrimp',0,'东川路穗银的鲜虾肠，爽脆虾仁配滑嫩粉皮。'],
 ['牛肉肠','beef',3,'上九路银记的菜品记录里有招牌牛肉肠。'],
 ['鸡蛋肠','egg',2,'悦景轩饮茶菜单上单列布拉鸡蛋肠。'],
 ['叉烧肠','charsiu',3,'上九路银记有叉烧肠。茶楼还有蜜汁叉烧口味。'],
 ['猪牛鸳鸯','pork beef',0,'多宝路新联的鸳鸯肠搭猪肉和牛肉，这里用瘦肉表示猪肉。'],
 ['鸳鸯加蛋','pork beef egg',5,'新联有鸳鸯肠加蛋的记录，猪牛搭配见新联报道。'],
 ['鲜虾牛肉','shrimp beef',3,'上九路银记有鲜虾牛肉双拼，这里试做在同一条。'],
 ['韭黄鲜虾','shrimp chive',2,'广州悦景轩的饮茶搭配。韭黄的香气衬着鲜虾。'],
 ['香茜牛肉','beef cilantro',2,'广州悦景轩的香茜牛肉肠。香茜就是芫荽。'],
 ['猪肝肉片','liver pork',4,'银记天河南二路店有猪肝肉片肠。猪肝在粤语里也叫猪润。'],
 ['豉油皇牛肉','beef mushroom celery lettuce',1,'惠福东路银记的豉油皇牛肉肠。牛肉配冬菇、芹菜粒和碎生菜。'],
 ['虾牛叉烧','shrimp beef charsiu',7,'荔银食客提过虾仁、牛肉和叉烧同碟，这里试做在同一条。'],
 ['斋肠','',6,'荔湾洞神坊醒记有斋肠，试搭时不放馅料，单尝米香。']
];
const spokenNames=['鲜虾肠','牛肉肠','鸡蛋肠','叉烧肠','猪牛鸳鸯肠','鸳鸯肠加蛋','鲜虾牛肉肠','韭黄鲜虾肠','香茜牛肉肠','猪润肉片肠','牛肉加冬菇、芹菜同生菜','鲜虾、牛肉加叉烧','斋肠'];
const soy=['正常','少豉油','多豉油','另上','走豉油'];
const onion=['照常','少葱','多葱','走葱'];
const saySoy=['豉油照常','少一点豉油','多一点豉油','豉油另上','走豉油'];
const sayOnion=['加葱花','少一点葱花','多一点葱花','走葱'];
const customers=[
 ['陈伯',[0,0,0],0,0,'早晨！'],
 ['花姨',[7,8,4],1,1,'趁热吃，'],
 ['阿钧',[5,5,5],0,3,'今日肚饿，'],
 ['珍姐',[6,9,3],3,0,'谢谢，'],
 ['罗叔',[10,10,10],1,2,'早晨呀，'],
 ['细妹',[11,2,12],2,1,'麻烦你呀，']
];
const portions=i=>Object.fromEntries(preset[i][1].split(' ').filter(Boolean).map(k=>[k,1]));
const byGuest=i=>({guest:i,rolls:customers[i][1].map(portions),soy:customers[i][2],onion:customers[i][3],index:0});
const signature=r=>Object.keys(names).filter(k=>r[k]>0).map(k=>k+'='+r[k]).join('/');
const known=preset.map((_,i)=>signature(portions(i)));
const match=r=>known.indexOf(signature(r));
const parts=(r,short=false)=>Object.keys(names).filter(k=>r[k]>0).map(k=>names[k]+(r[k]===1?'':short?'×'+r[k]:'要'+r[k]+'份')).join(short?' ＋ ':'、');
const seq=['一','二','三'];

const params=new URLSearchParams(location.hash.slice(1));
function read(){
  const valid=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
  try{
    const state=JSON.parse(params.get('r'));
    if(!state || !valid(state.guest,customers.length) || !valid(state.soy,soy.length) ||
       !valid(state.onion,onion.length) || !valid(state.index,3))return null;
    const item=([key,n])=>Object.hasOwn(names,key)&&valid(n,10000)&&n>0;
    const roll=o=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.entries(o).every(item);
    if(!Array.isArray(state.rolls)||state.rolls.length!==3||!state.rolls.every(roll))return null;
    const {guest,rolls,soy:s,onion:o,index}=state;
    return {guest,rolls,soy:s,onion:o,index};
  }catch{return null}
}
const soyLabel=s=>s===0?'豉油照常':s===3?'豉油另上':soy[s];
const finish=s=>soyLabel(s.soy)+'　·　'+(s.onion===0?'加葱花':onion[s.onion]);
function summary(s){
  const lines=s.rolls.map((r,i)=>'第'+seq[i]+'条　'+(match(r)<0?parts(r,true):preset[match(r)][0]));
  return [customers[s.guest][0]+'　'+finish(s),...lines].join('\n');
}
const hash=s=>'#'+new URLSearchParams({r:JSON.stringify(s),order:summary(s)});
function row(r){
  const m=match(r);
  const items=Object.keys(names).filter(id=>r[id]>0).map(id=>({id,name:names[id],count:r[id]}));
  return {title:m<0?'自由混搭':preset[m][0],items};
}
// 接客单只沿用街坊原单。试搭、练习和无效配方不携带交单凭据。
function shopToken(order){
  const id=params.get('shop');
  if(!window.teaDesktop||!order||!id||!/^[a-zA-Z0-9]{1,64}$/.test(id)||
     params.getAll('shop').length!==1||params.getAll('r').length!==1||
     new URLSearchParams(location.search).has('dish'))return '';
  const [_,expected,sauce,scallion]=customers[order.guest];
  return order.soy===sauce&&order.onion===scallion&&
    order.rolls.every((roll,i)=>match(roll)===expected[i])?id:'';
}
const recipe=read(),initial=recipe||byGuest(0),shopID=shopToken(recipe);
const lesson=!!window.teaDesktop&&!shopID&&params.get('lesson')==='roll';
const route=hash(initial)+(shopID?'&shop='+shopID:lesson?'&lesson=roll':'');
const homeURL=lesson?'星海小灶.html#school':shopID?'星海小灶.html':'西关早市.html';
window.rollMenu={names,preset,spokenNames,soy,onion,saySoy,sayOnion,customers,portions,byGuest,
                 match,parts,seq,initial,finish,summary,hash};
window.fillingOrder={
  customer:customers[initial.guest][0],soy:soyLabel(initial.soy),onion:onion[initial.onion],
  rows:initial.rolls.map(row),
  shopID,lesson,homeURL,homeText:lesson?'回教学':shopID?'回小灶':'回早市',
  fillURL:'下馅.html'+route+(window.teaDesktop?'&batter=3':''),
  adjustURL:(shopID||lesson)?homeURL:'口味试搭.html#'+new URLSearchParams({r:JSON.stringify(initial)}),
  againURL:'端框铺浆.html'+route
};
})();
