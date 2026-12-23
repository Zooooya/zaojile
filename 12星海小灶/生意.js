// 订单从落座、开单、出餐到送达。只在送达时结算，一笔存档包含完整交易。
(()=>{
'use strict';
const key='xinghai.zj.v1',layout=[[26.3,49.4,18,4],[60.1,49.4,17,4],[13.2,42.8,7.5,2],[43.7,42.8,7.5,2]];
const menu=[
 ['陈伯','老街坊','鲜虾肠','豉油照常 · 落葱花',0,22,9],
 ['花姨','花店老板','水晶虾饺','一笼四只，趁热上呀！',-1,20,9],
 ['阿钧','乐手','鸳鸯加蛋肠','猪肉牛肉加蛋 · 走葱',2,24,10],
 ['珍姐','茶楼常客','水晶虾饺','最钟意虾饺的弯弯梳背。',-1,20,9],
 ['细妹','初中生','三拼布拉肠','虾牛叉烧、蛋、斋 · 多豉油少葱',5,26,11],
 ['阿朗','高中生','水晶虾饺','打完波，想食笼热辣辣嘅虾饺！',-1,20,9],
 ['小禾','大学生','水晶虾饺','想画下这笼晶莹的虾饺。',-1,20,9],
 ['罗叔','上班族','豉油皇牛肉肠','冬菇芹菜生菜 · 少豉油多葱',4,26,11],
 ['米娅一家','外国游客 · 三人','水晶虾饺','一家三口，一笼四只一起尝。',-1,20,9]
].map(([name,job,dish,note,r,price,cost],i)=>({name,job,dish,note,price,cost,person:i,type:r<0?'shrimp':'roll',guest:r<0?i:r}));
const perks=[['迎客花茶',35,'每桌茶钱 ＋2'],['街坊熟客牌',68,'连续两桌满星起，每桌额外 ＋3'],['竹笼蒸点架',90,'每笼虾饺省 3 枚食材钱']];
const index=menu.map(m=>m.person),seatIDs=layout.map((_,i)=>i);
const choose=a=>a[Math.floor(Math.random()*a.length)],perm=a=>{let b=a.slice();for(let n=b.length;n>1;n--){let j=Math.floor(Math.random()*n);[b[j],b[n-1]]=[b[n-1],b[j]]}return b};
const idOK=id=>typeof id==='string'&&/^[a-z0-9]{1,64}$/i.test(id);
const count=n=>Number.isSafeInteger(n)&&n>=0;
const valid=o=>o&&idOK(o.id)&&count(o.guest)&&o.guest<(o.type==='roll'?6:9)&&['roll','shrimp'].includes(o.type);
const fits=(i,p)=>seatIDs.includes(i)&&index.includes(p)&&(p!==8||layout[i][3]>=3);
const capacity=3;
let serial=0;
function read(){
 const s={v:1,coins:0,served:0,bunBest:0,best:0,stars:0,chain:0,earned:0,spent:0,visits:[0,0,0,0],seats:[null,null,null,null],line:[],orders:[],active:null,log:[],owned:[],met:[]};
 try{
   const d=JSON.parse((typeof window.xhStore==='string'?window.xhStore:localStorage.getItem(key))||'{}');
   if(d?.v!==1)return s;
   for(const k of ['coins','served','bunBest','best','stars','chain','earned','spent'])if(count(d[k]))s[k]=d[k];
   if(Array.isArray(d.seats))for(let i of seatIDs){const p=d.seats[i];if(fits(i,p)&&!s.seats.includes(p)&&s.seats.filter(v=>v!==null).length<capacity)s.seats[i]=p}
   if(Array.isArray(d.visits))s.visits=s.visits.map((v,i)=>count(d.visits[i])?d.visits[i]:v);
   if(Array.isArray(d.log))s.log=d.log.filter(o=>valid(o)&&count(o.value)&&index.includes(o.person)).slice(-12);
   for(const k of ['owned','met','line'])if(Array.isArray(d[k]))s[k]=[...new Set(d[k])].filter(p=>index.includes(p)&&(k!=='owned'||p<perks.length));
   // 旧存档只有 active。新版的 orders 按接单顺序保存，第一单仍供原版页面读取。
   const orders=Array.isArray(d.orders)?d.orders:[d.active];
   for(const a of orders){
     if(s.orders.length>=capacity)break;
     if(!valid(a)||s.log.some(b=>b.id===a.id)||s.orders.some(b=>b.id===a.id))continue;
     const m=menu.find(m=>m.type===a.type&&m.guest===a.guest);
     const seat=a.seat??0;
     if(!m||!fits(seat,m.person)||s.orders.some(b=>b.seat===seat))continue;
     if(s.seats[seat]===null){
       if(s.seats.includes(m.person)||s.seats.filter(p=>p!==null).length>=capacity)continue;
       s.seats[seat]=m.person;
     }
     if(s.seats[seat]!==m.person)continue;
     const max=m.type==='roll'?15:12,ready=a.ready===true&&count(a.score)&&a.score>0&&a.score<=max;
     const step=count(a.step)&&a.step<=16?a.step:0,faults=count(a.faults)&&a.faults<=99?a.faults:0;
     s.orders.push({seat,person:m.person,guest:m.guest,type:m.type,id:a.id,ready,step,faults,
       ...(step&&count(a.stepAt)?{stepAt:a.stepAt}:{}),...(ready?{score:a.score,max}:{})});
   }
   s.active=s.orders[0]??null;
   s.line=s.line.filter(p=>!s.seats.includes(p));
 }catch{}
 return s;
}
function save(d){
 d.active=d.orders[0]??null;
 const raw=JSON.stringify(d),native=window.webkit?.messageHandlers?.xhStore;
 if(native||typeof window.xhStore==='string')window.xhStore=raw;
 if(window.ZJBook?.active){window.ZJBook.record({shop:raw});return}
 if(native)native.postMessage(raw);
 else try{localStorage.setItem(key,raw)}catch{window.xhStore=raw}
}
// 开店只排队。由大堂在每次到店的时刻叫下一组，空桌与已开单的桌子独立保存。
function queue(d){
 if(!d.line.length&&!d.served&&d.seats.every(p=>p===null)){
   d.line=perm([8,choose([4,5,6]),choose([0,2,7])]);
 }
 d.line.push(...perm(index.filter(p=>!d.line.includes(p)&&!d.seats.includes(p))));
}
function open(){
 if(!canOpen())return [];
 const d=read();
 if(!d.line.length&&d.seats.filter(p=>p!==null).length<capacity){queue(d);save(d)}
 return [];
}
function arrive(){
 if(!canOpen())return null;
 const d=read(),empty=seatIDs.filter(i=>d.seats[i]===null);
 if(layout.length-empty.length>=capacity)return null;
 const possible=p=>p!==d.log.at(-1)?.person&&empty.some(i=>fits(i,p));
 // 家庭只能坐圆桌，若两张圆桌都有人就保留顺位，先让可坐方桌的客人进门。
 if(!d.line.some(possible))queue(d);
 const at=d.line.findIndex(possible);
 if(at<0)return null;
 const [p]=d.line.splice(at,1);
 let seats=empty.filter(i=>fits(i,p));
 if(d.line.includes(8)&&seats.filter(i=>fits(i,8)).length===1){
   const small=seats.filter(i=>!fits(i,8));
   if(small.length)seats=small;
 }
 const i=choose(seats);
 d.seats[i]=p;
 save(d);
 return i;
}
function studied(){
 if(window.ZJBook?.team)return [true,true];
 const qualifies=(v,max)=>count(v)&&v>=7&&v<=max;
 return [Array.isArray(window.stallBest)&&window.stallBest.some(n=>qualifies(n,15)),qualifies(read().best,12)]
}
const canOpen=()=>studied().every(Boolean);
function offer(d,i){
 const m=seatIDs.includes(i)&&menu[d.seats[i]];
 return m?{seat:i,person:m.person,type:m.type,guest:m.guest}:null
}
function accept(i){
 if(!canOpen())return null;
 const d=read(),o=offer(d,i);
 if(!o)return null;
 const existing=d.orders.find(a=>a.seat===i);
 if(existing)return existing;
 if(d.orders.length>=capacity)return null;
 const prefix=Date.now().toString(36)+Math.random().toString(36).slice(2,9);
 let id;
 do{id=prefix+(++serial).toString(36)}while(d.orders.some(a=>a.id===id)||d.log.some(b=>b.id===id));
 const order={...o,id,ready:false,step:0,faults:0};
 d.orders.push(order);save(d);return order;
}
function progress(id,step,faults){
 const d=read(),a=d.orders.find(a=>a.id===id);
 if(!a||a.ready||!count(step)||step<a.step||step>16||!count(faults)||faults<a.faults||faults>99)return false;
 if(step===a.step&&faults===a.faults)return true;
 // 蒸制开始时间跟随工序保存，错拖不延长蒸制，重进大堂时可续上原计时。
 if(step>a.step){a.step=step;a.stepAt=Date.now()}
 a.faults=faults;save(d);return true;
}
function ready(type,id,guest,stars,max){
 const d=read(),a=d.orders.find(a=>a.id===id);
 if(!a||type!==a.type||a.guest!==guest||a.ready||!count(stars)||stars>max||stars<1)return false;
 a.ready=true;a.score=stars;a.max=max;save(d);return true;
}
function quote(d,p,stars=0){
 const {price,cost:c,type}=menu[p],has=i=>d.owned.includes(i);
 const cost=c-(has(2)&&type==='shrimp'?3:0),tea=has(0)?2:0,tip=[0,0,2,5][stars];
 const chain=stars===3?d.chain+1:0,bonus=chain>=2?(has(1)?6:3):0;
 return {price,cost,tea,tip,chain,bonus,value:price-cost+tea+tip+bonus};
}
function present(id,i){
 const d=read(),a=d.orders.find(a=>a.id===id);
 if(!a?.ready||a.seat!==i||a.person!==d.seats[i])return null;
 const stars=a.score===a.max?3:a.score>=a.max*.6?2:1;
 const bill={...a,stars,...quote(d,a.person,stars),no:d.served+1};
 d.served++;d.coins+=bill.value;d.earned+=bill.value;d.stars+=stars;d.chain=bill.chain;d.visits[i]++;
 if(!d.met.includes(a.person))d.met.push(a.person);
 d.log=[...d.log.slice(-11),bill];d.orders=d.orders.filter(o=>o!==a);d.seats[i]=null;save(d);return bill;
}
function buy(i){
 const d=read();if(!Number.isInteger(i)||!perks[i]||d.owned.includes(i)||d.coins<perks[i][1]||d.active)return false;
 d.spent+=perks[i][1];d.coins-=perks[i][1];d.owned.push(i);save(d);return true;
}
function learnBun(n){const d=read();if(studied()[1]&&count(n)&&n<=12&&n>d.bunBest){d.bunBest=n;save(d)}}
function learn(n){const d=read();if(count(n)&&n<=12&&n>d.best){d.best=n;save(d)}}
function drop(id){
 const d=read(),at=d.orders.findIndex(a=>a.id===id&&!a.ready);
 if(at<0)return false;
 d.orders.splice(at,1);save(d);return true;
}
window.Xinghai={studied,canOpen,layout,menu,perks,open,arrive,read,offer,quote,accept,progress,present,buy,learn,learnBun,drop,
 deliverRoll:(id,g,n)=>ready('roll',id,g,n,15),deliverShrimp:(id,g,n)=>ready('shrimp',id,g,n,12)};
})();
