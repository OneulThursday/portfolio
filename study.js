const comparison = document.querySelector('#compare');
if (comparison) {
  const tabs = [...comparison.querySelectorAll('button')];
  const views = [...comparison.querySelectorAll('figure')];
  function showVersion(i) {
    tabs.forEach((tab,n) => tab.setAttribute('aria-pressed', String(i === n)));
    views.forEach((view,n) => {view.hidden = i !== n});
  }
  tabs.forEach((tab,i) => tab.addEventListener('click', () => showVersion(i)));
  showVersion(2);
}
const study = document.querySelector('[data-story="quest"]');
if (study) {
  const fields = [...study.querySelectorAll('small,h3,p,button:first-of-type')];
  const stages = [
    fields.map(el => el.textContent),
    ['03　/　짙은 안개 능선','남은 손으로 할 수 있는 일','가방을 옮겨 주자 한스가 응급처치를 마칩니다. 길드로 돌아온 뒤, 한스가 다음 원정 소식을 도로시에게 전해 달라고 합니다.','주점에서 도로시를 만난다 →'],
    ['04　/　주점','서로 다른 대답','도로시는 요리사로 돌아가기로 했습니다. 길드에는 한스가 들고 갈 장비가 남아 있습니다.','한스의 가방을 꾸린다 →'],
    ['04　/　모험가 길드','한 사람 몫의 짐','도로시가 가지 않겠다는 말을 듣자 한스가 그녀를 찾아 달려갑니다. 둘이 함께하던 임무는 여기까지입니다.','하루 뒤로 넘긴다 →'],
    ['05　/　주점','귀환 소식','전선에 갔던 모험가 일부가 돌아왔습니다. 도로시는 왕실에 납품하게 된 케이크를 권합니다. 한스의 편지를 읽은 뒤 마감하면 약속 장소로 오겠다고 합니다.','약속 장소에서 기다린다 →'],
    ['05　/　크로나 항구','빈 약속 장소','한스도, 도로시도, 세실리아도 나타나지 않습니다. 화면은 모험가 길드로 옮겨갑니다. 세실리아가 두 이름 앞에서 손을 멈춥니다.','세실리아의 컷신 콘티 보기 ↓']
  ];
  const reset = study.querySelector('.restart');
  let current = 0;
  function setStage(n) {
    current = n;
    fields.forEach((field,i) => {field.textContent = stages[n][i]});
    reset.hidden = n === 0;
  }
  fields[3].addEventListener('click', () => {
    if (current + 1 < stages.length) setStage(current + 1);
    else location.hash = 'scene';
  });
  reset.addEventListener('click', () => {setStage(0);fields[3].focus()});
}
