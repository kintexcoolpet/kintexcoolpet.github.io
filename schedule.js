(() => {
  const open = document.querySelector('#schedule-open');
  if (!open || !window.HTMLDialogElement) return;
  const date = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date());
  const breaks = [
    ['2026-12-23','2026-12-25','연말 휴진','12월 23일(수) – 25일(금)'],
    ['2027-01-01','2027-01-01','신정 휴진','1월 1일(금)']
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
      <a href="tel:031-911-9975">전화 문의 <b>031-911-9975</b></a>
    </div>
    <div class="cal-end"><button>오늘 하루 보지 않기</button><button>닫기</button></div>`;
  document.body.append(dialog);
  const get = selector => dialog.querySelector(selector);
  function render() {
    const today = date();
    const [y,m] = today.split('-').map(Number);
    const month = today.slice(0,7);
    const next = new Date(Date.UTC(y,m,1)).toISOString().slice(0,7);
    get('small span').textContent = y+'년';
    get('h2').textContent = m+'월 진료 일정';
    get('svg').style.visibility = [12,1,2].includes(m)?'visible':'hidden';
    const days = get('.cal-days');
    days.innerHTML = [...'일월화수목금토'].map(d=>'<b>'+d+'</b>').join('');
    for(let i=1;i<=new Date(y,m,0).getDate();i++) {
      const day = new Date(y,m-1,i).getDay();
      const iso = month+'-'+String(i).padStart(2,'0');
      const closed = day===0 || day===3 || breaks.some(([a,b])=>iso>=a && iso<=b);
      const cell = document.createElement('span');
      if(i===1) cell.style.gridColumnStart=day+1;
      cell.textContent=i;
      if(closed) cell.className='off';
      cell.setAttribute('aria-label',m+'월 '+i+'일'+(closed?' 휴진':''));
      days.append(cell);
    }
    get('.cal-breaks').innerHTML=breaks.filter(([a,b])=>b>=today && a.slice(0,7)<=next)
      .map(([, ,label,range])=>'<div><b>'+label+'</b>'+range+'</div>').join('');
  }
  function show(){ render();dialog.showModal(); }
  const key='clinic-schedule-hidden';
  open.hidden=false;
  open.onclick=show;
  document.querySelector('#holiday-notice')?.remove();
  get('.cal-top button').onclick=get('.cal-end button:last-child').onclick=()=>dialog.close();
  get('.cal-end button').onclick=()=>{
    try{localStorage.setItem(key,date())}catch{}
    dialog.close();
  };
  document.addEventListener('visibilitychange',()=>{if(!document.hidden && dialog.open)render()});
  let hidden=false;
  try{hidden=localStorage.getItem(key)===date()}catch{}
  if(!hidden && !location.hash)show();
})();
