const byId = id => document.getElementById(id);
const toggle = byId('toggle');
function menu(open){
  byId('menu').classList.toggle('open',open);
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기');
  toggle.textContent=open?'×':'☰';
}
document.addEventListener('click',e=>menu(e.target===toggle && toggle.getAttribute('aria-expanded')==='false'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
const feature = document.querySelector('.feature');
const first = feature.querySelector('h1').textContent;
const tagline = byId('tagline').textContent;
const genre = byId('genre').innerHTML;
let elis=false;
function cycle(){
  elis=byId('works').classList.toggle('elis');
  feature.querySelector('h1').textContent=elis?'PROJECT ELIS':first;
  byId('tagline').textContent=elis?'연구소의 복도에서 어린 시절을 마주하는 웨스턴펑크 로그라이트':tagline;
  byId('genre').innerHTML=elis?'시나리오·컷신 <span>·</span> Unreal Engine <span>·</span> 1인 개발 · AI 활용':genre;
  byId('read').href=elis?'elis.html':'let-me-in.html';
  byId('watch').querySelector('span').textContent=elis?'오프닝 영상':'티저 영상';
  byId('read').firstChild.textContent=elis?'연출 기획 보기 ':'저택 탐색 보기 ';
  byId('page').textContent=elis?'02':'01';
}
byId('prev').onclick=byId('next').onclick=cycle;
const cinema=byId('cinema');
byId('watch').onclick=()=>{
  const v=cinema.querySelector('video');
  v.src=elis?'assets/elis/opening.mp4':'assets/let-me-in/teaser.mp4?v=B';
  cinema.showModal();
  v.play().catch(()=>{});
};

cinema.onclick=e=>{if(e.target===cinema || e.target.closest('.close'))cinema.close()};
cinema.onclose=()=>cinema.querySelector('video').pause();
function oldLinks(){
 const dest=new Map([['#let-me-in','let-me-in.html'],['#project-elis','elis.html'],['#elis-sim','elis.html#elis-sim'],['#elis-gameplay','elis.html#demo'],['#lucernia','assets/docs/teams.pdf#page=4'],['#hoyeonga-novel','assets/docs/teams.pdf#page=4']]);
 if(dest.has(location.hash))location.replace(dest.get(location.hash));
}
window.addEventListener('hashchange',oldLinks);
oldLinks();
