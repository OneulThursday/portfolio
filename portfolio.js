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
  byId('tagline').textContent=elis?'장갑을 읽고 탄약을 조합하는 웨스턴펑크 로그라이트':tagline;
  byId('genre').innerHTML=elis?'전투 설계 <span>·</span> Unreal Engine <span>·</span> 1인 개발':genre;
  byId('read').href=elis?'#project-elis':'#let-me-in';
  byId('watch').querySelector('span').textContent=elis?'오프닝 영상':'티저 영상';
  byId('page').textContent=elis?'02':'01';
}
byId('prev').onclick=byId('next').onclick=cycle;
const cinema=byId('cinema');
byId('watch').onclick=()=>{
  const v=cinema.querySelector('video');
  v.src=elis?'assets/elis/opening.mp4':'assets/let-me-in/teaser.mp4';
  cinema.showModal();
  v.play().catch(()=>{});
};
const studyTarget=()=>byId(location.hash.slice(1))?.closest('.study');
function route(){
  const dialog=studyTarget();
  document.querySelectorAll('.study[open]').forEach(d=>{if(d!==dialog)d.close()});
  if(!dialog)return;
  dialog.showModal();
  dialog.scrollTop=0;
  if(location.hash==='#elis-sim')byId('elis-sim').scrollIntoView({block:'center'});
}
document.querySelectorAll('.study,#cinema').forEach(d=>{
  d.addEventListener('click', e=>{if(e.target===d||e.target.closest('.close'))d.close()});
  d.addEventListener('close',()=>{
    d.querySelectorAll('video').forEach(v=>v.pause());
    if(studyTarget()===d)history.replaceState(null,'',location.pathname+location.search);
  });
});
window.addEventListener('hashchange',route);
route();
