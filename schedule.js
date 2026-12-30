(() => {
  const open = document.querySelector('#schedule-open');
  if (!open || !window.HTMLDialogElement) return;
  const date = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date());
  const specialDay = '2026-12-30';
  const breaks = [
    ['2026-12-23','2026-12-25','연말 휴진','12월 23일(수) – 25일(금)','12월 26일(토)'],
    ['2027-01-01','2027-01-01','신정 휴진','2027년 1월 1일(금)','1월 2일(토)']
  ];
  const dialog = document.createElement('dialog');
  dialog.id = 'clinic-calendar';
  dialog.setAttribute('aria-labelledby','month-title');
  dialog.innerHTML = `
    <div class="cal-top">
      <small>쿨펫외과동물병원 <i></i> <span></span></small>
      <h2 id="month-title" tabindex="-1" autofocus></h2>
      <button aria-label="닫기">×</button>
      <svg aria-hidden="true" width="156" height="86" viewBox="0 0 156 86" fill="none">
        <path d="M0 86Q60 88 105 54T168 30V86" fill="#195064"/>
        <path d="M36 86Q108 85 156 55V86" fill="#207477"/>
        <path d="M83 17v32M69 25l28 16M69 41l28-16M77 21l6 6 6-6M77 45l6-6 6 6M70 32l8-2-2-8M90 44l-2-8 8-2M70 34l8 2-2 8M90 22l-2 8 8 2" stroke="#bcebe6" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M46 42v12m-6-6h12m60-39v8m-4-4h8" stroke="white"/>
        <circle cx="110" cy="45" r="2" fill="white"/><circle cx="59" cy="15" r="2" fill="#94d9cb"/>
      </svg>
    </div>
    <div class="cal-body">
      <div class="cal-days"></div>
      <div class="cal-key">휴진일 <span>매주 수요일 · 일요일 정기 휴진</span></div>
      <div class="cal-breaks"></div>
      <button class="expand-month">전체 진료 일정 보기　→</button>
      <a href="tel:031-911-9975">전화 문의 <b>031-911-9975</b></a>
    </div>
    <div class="cal-end"><button>오늘 하루 보지 않기</button><button>닫기</button></div>`;
  document.body.append(dialog);
  const get = selector => dialog.querySelector(selector);
  function upcoming(){
    const today=date();
    const limit=new Date(Date.parse(today)+7*86400000).toISOString().slice(0,10);
    return breaks.some(([start,end])=>start<=limit && today<=end);
  }
  function render(compact=false) {
    dialog.classList.toggle('compact',compact);
    const today = date();
    const [y,m] = today.split('-').map(Number);
    const month = today.slice(0,7);
    const next = new Date(Date.UTC(y,m,1)).toISOString().slice(0,7);
    get('small span').textContent = compact ? "진료 일정" : y+"년";
    get('h2').textContent = compact ? '연말연시 진료 안내' : m+'월 진료 일정';
    get('svg').style.visibility = [12,1,2].includes(m)?'visible':'hidden';
    const days = get('.cal-days');
    days.innerHTML = [...'일월화수목금토'].map(d=>'<b>'+d+'</b>').join('');
    for(let i=1;i<=new Date(y,m,0).getDate();i++) {
      const day = new Date(y,m-1,i).getDay();
      const iso = month+'-'+String(i).padStart(2,'0');
      const closed = day===0 || (day===3 && iso!==specialDay) || breaks.some(([a,b])=>iso>=a && iso<=b);
      const cell = document.createElement('span');
      if(i===1) cell.style.gridColumnStart=day+1;
      cell.textContent=i;
      if(closed) cell.className='off';
      cell.setAttribute('aria-label',m+'월 '+i+'일'+(closed?' 휴진':''));
      if(iso===specialDay){
        cell.className='special-day';
        cell.setAttribute('aria-label','12월 30일 정상 진료');
      }
      days.append(cell);
    }
    const entries=breaks.filter(([a,b])=>b>=today && a.slice(0,7)<=next)
      .map(([start,,label,range,resume])=>[start,label,range,resume+' 진료 재개']);
    if(today<=specialDay) entries.push([specialDay,'정상 진료','12월 30일(수)','10:00–19:00 · 점심 13:00–14:00']);
    entries.sort(([a],[b])=>a.localeCompare(b));
    get('.cal-breaks').innerHTML=entries.map(([,label,range,info])=>
      '<div><b>'+label+'</b>'+range+'</div><small>'+info+'</small>').join('');
    document.querySelectorAll('.date-notice').forEach(el=>el.remove());
    for(const target of document.querySelectorAll('#visit-hours .way-label, .hours > div:first-child')){
      for(const [,label,range] of entries){
        const note=document.createElement('span');
        note.className='date-notice';
        note.textContent=range+' '+label;
        if(target.matches('.way-label')) target.parentElement.append(note);
        else target.append(note);
      }
    }
  }
  const notify=()=>document.dispatchEvent(new Event('calendar-change'));
  render();
  function show(compact=false){ render(compact);dialog.showModal();notify(); }
  dialog.addEventListener('close',notify);
  get('.expand-month').onclick=()=>{render();get('h2').focus()};
  const key='clinic-schedule-hidden-20261230';
  open.hidden=false;
  open.onclick=()=>show();
  document.querySelector('#holiday-notice')?.remove();
  get('.cal-top button').onclick=get('.cal-end button:last-child').onclick=()=>dialog.close();
  get('.cal-end button').onclick=()=>{
    try{localStorage.setItem(key,date())}catch{}
    dialog.close();
  };
  document.addEventListener('visibilitychange',()=>{if(!document.hidden && dialog.open)render(dialog.classList.contains('compact') && upcoming())});
  let hidden=false;
  try{hidden=localStorage.getItem(key)===date()}catch{}
  const januaryCard = document.querySelector('#thanks26') && date() >= '2026-12-31' && date() <= '2027-01-30';
  if(!januaryCard && !hidden && !location.hash && upcoming())show(true);
})();
