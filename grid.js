const get=id=>document.getElementById(id);
const map=['.금금..','일금세금일','일세금세금','일일금일.','.일세일.'].join('');
const shapes=[[0,-1,1,-5,5],[-5,0,5,10],[0,1,5,6],[-6,-5,-4,-1,0,1,4,5,6]];
const tags=['일금','일세','일'];
let aim=12, gone=new Set(), hits=[];
const cells=Array.from(map,(m,i)=>{
  const b=document.createElement('button');
  b.onclick=()=>{aim=i;render()};
  get('board').append(b);
  return b;
});
function render(){
 const offsets=shapes[get('head').selectedIndex];
 const valid=tags[get('shell').selectedIndex];
 hits=[];
 cells.forEach((b,i)=>{
   const value=map[i], blank=value==='.'||gone.has(i);
   const hit=!blank && offsets.includes(i-aim) && Math.abs(i%5-aim%5)<=1 && valid.includes(value);
   if(hit)hits.push(i);
   b.textContent=blank?'·':value;
   b.className=(blank?'empty':value)+(hit?' hit':'');
   b.setAttribute('aria-pressed',i===aim);
   b.setAttribute('aria-label','ABCDE'[i%5]+(Math.floor(i/5)+1)+' '+(blank?'빈칸':value)+(hit?' 파괴 가능':''));
 });
 get('hit').textContent='남은 장갑 '+(19-gone.size)+'칸 · '+(gone.size===19?'모두 제거했습니다':hits.length?'이번 발로 '+hits.length+'칸 파괴 가능':'조준 위치나 조합을 바꿔 보세요');
 get('fire').disabled=!hits.length;
}
get('fire').onclick=()=>{hits.forEach(i=>gone.add(i));render()};
get('reset').onclick=()=>{gone.clear();aim=12;get('head').selectedIndex=get('shell').selectedIndex=0;render()};
get('head').onchange=get('shell').onchange=render;
render();
