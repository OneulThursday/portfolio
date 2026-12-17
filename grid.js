const get=id=>document.getElementById(id);
const board=['.금금..','일금세금일','일세금세금','일일금일.','.일세일.'].join('');
const masks=['.#./#X#/.#.','#/X/#/#','X#/##','#...#/.#.#./..X..','###/#X#/###','#/#/X/#/#','..#../..#../##X##/..#../..#..','#####/##X##'];
const tags=['일금','일세','일'];
const plan=[[1, 4, 0, "D3", ["D2", "E2", "C3", "E3", "C4", "D4"], 13], [1, 6, 1, "D5", ["D3", "B5", "C5", "D5"], 9], [1, 4, 1, "B3", ["A2", "C2", "A3", "B3", "A4", "B4"], 3], [1, 0, 0, "B1", ["B1", "C1", "B2"], 0], [2, 0, 1, "C5", ["B5", "C5", "D5"], 16], [2, 7, 0, "C2", ["B1", "C1", "A2", "B2", "D2", "E2"], 10], [2, 0, 1, "C3", ["C2", "B3", "D3"], 7], [2, 7, 0, "C4", ["A3", "C3", "E3", "A4", "B4", "C4", "D4"], 0], [3, 4, 0, "D3", ["D2", "E2", "C3", "E3", "C4", "D4"], 13], [3, 6, 1, "D5", ["D3", "B5", "C5", "D5"], 9], [3, 0, 1, "B2", ["A2", "C2", "B3"], 6], [3, 2, 0, "B1", ["B1", "C1", "B2"], 3], [3, 2, 2, "A3", ["A3", "A4", "B4"], 0], [4, 0, 0, "B1", ["B1", "C1", "B2"], 16], [4, 0, 0, "B4", ["A4", "B4", "C4", "B5"], 12], [4, 0, 1, "C3", ["C2", "B3", "D3"], 9], [4, 0, 1, "D5", ["D4", "C5", "D5"], 6], [4, 7, 0, "C3", ["A2", "D2", "E2", "A3", "C3", "E3"], 0], [5, 0, 0, "D4", ["C4", "D4", "D5"], 16], [5, 5, 0, "B3", ["B1", "B2", "B4", "B5"], 12], [5, 6, 1, "C3", ["C2", "A3", "B3", "D3", "C5"], 7], [5, 4, 0, "D2", ["C1", "D2", "E2", "C3", "E3"], 2], [5, 5, 2, "A2", ["A2", "A4"], 0]];
const coord=i=>'ABCDE'[i%5]+(1+Math.floor(i/5));
const index=s=>'ABCDE'.indexOf(s[0])+5*(Number(s[1])-1);
function target(aim,head,shell,gone){
  const mask=masks[head].split('/');
  const row=mask.findIndex(r=>r.includes('X'));
  const col=mask[row].indexOf('X');
  return Array.from(board,(_,i)=>i).filter(i=>{
    const x=i%5-aim%5+col,y=Math.floor(i/5)-Math.floor(aim/5)+row;
    const point=mask[y]?.[x];
    return !gone.has(i)&&tags[shell].includes(board[i])&&(point==='#'||point==='X');
  });
}
let mode=true,aim=12,gone=new Set(),hits=[];
const cells=Array.from(board,(_,i)=>{
  const b=document.createElement('button');
  b.onclick=()=>{aim=i;render()};
  get('board').append(b);
  return b;
});
function render(){
  const step=Number(get('frame').value),finished=mode&&step===plan.length;
  const [hunter,h,s,pos]=plan[Math.min(step,plan.length-1)];
  get('head').disabled=get('shell').disabled=mode;
  if(mode){
    const played=plan.slice(0,step);
    const shells=[12,9,12];
    for(const shot of played)shells[shot[2]]--;
    gone=new Set(played.filter(r=>r[0]===hunter).flatMap(r=>r[4].map(index)));
    aim=index(pos);
    get('head').selectedIndex=h;
    get('shell').selectedIndex=s;
    get('pathStats').textContent='남은 쉘　철갑 '+shells[0]+'　파쇄 '+shells[1]+'　범용 '+shells[2];
    get('progress').textContent=step+' / 23발 · '+played.reduce((a,r)=>a+r[4].length,0)+' / 95칸';
    get('back').disabled=step===0;
    get('forward').disabled=finished;
  }
  get('boardname').textContent=(mode?'헌터 '+hunter+' / 5':'자유 조준')+'　남은 장갑 '+(19-gone.size)+'칸';
  hits=target(aim,get('head').selectedIndex,get('shell').selectedIndex,gone);
  cells.forEach((b,i)=>{
    const empty=board[i]==='.'||gone.has(i);
    b.disabled=mode;
    b.textContent=empty?'·':board[i];
    b.className=(empty?'empty':board[i])+(hits.includes(i)?' hit':'');
    b.setAttribute('aria-pressed',!finished&&i===aim);
    b.setAttribute('aria-label',coord(i)+' '+(empty?'빈칸':board[i])+(hits.includes(i)?' 파괴 가능':''));
  });
  get('hit').textContent=finished?'95칸 제거 완료 · 범용 쉘 10개가 남았습니다.':gone.size===19?'모두 제거했습니다.':coord(aim)+' 조준 · '+(hits.length?'제거할 '+hits.length+'칸　'+hits.map(coord).join(' '):'위치나 조합을 바꿔 보세요.');
  get('fire').disabled=!hits.length;
}
function selectMode(follow){
  mode=follow;
  get('follow').setAttribute('aria-pressed',mode);
  get('free').setAttribute('aria-pressed',!mode);
  get('guide').hidden=!mode;
  get('fire').hidden=mode;
  get('frame').value=0;
  get('head').selectedIndex=get('shell').selectedIndex=0;
  gone.clear();aim=12;render();
}
get('back').onclick=()=>{get('frame').stepDown();render()};
get('forward').onclick=()=>{get('frame').stepUp();render()};
get('frame').oninput=render;
get('follow').onclick=()=>selectMode(true);
get('free').onclick=()=>selectMode(false);
get('fire').onclick=()=>{hits.forEach(i=>gone.add(i));render()};
get('reset').onclick=()=>selectMode(mode);
get('head').onchange=get('shell').onchange=render;
selectMode(true);
