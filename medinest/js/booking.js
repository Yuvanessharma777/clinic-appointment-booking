const STEPS = ['Department','Doctor','Date','Time','Details','Confirm'];
const state = {step:0, dept:'', doctorId:'', date:'', time:'', patient:{name:'',age:'',phone:'',email:'',reason:''}};
const stage = $('#stage'), next = $('#next'), back = $('#back');
let month = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

/* preselect from the URL: ?doctor=d02 (&date=&time=) */
(function preset(){
  const p = new URLSearchParams(location.search), d = doctorById(p.get('doctor'));
  if (!d) return;
  state.dept = d.dept;
  if (!nextFree(d)){ state.step = 1; return; }
  state.doctorId = d.id; state.step = 2;
  const date = p.get('date'), time = p.get('time');
  if (date && /^\d{4}-\d\d-\d\d$/.test(date) && freeSlots(d,date).includes(time)){
    Object.assign(state, {date, time, step:4}); month = new Date(fromIso(date).getFullYear(), fromIso(date).getMonth(), 1);
  }
})();

const complete = i => [!!state.dept, !!state.doctorId, !!state.date, !!state.time, patientValid(), false][i];
const reachable = i => Array.from({length:i},(_,k)=>k).every(complete);

const RULES = {
  name: nameRule,
  age: v => /^\d{1,3}$/.test(v) && +v>=0 && +v<=120 ? '' : 'Enter age in whole years, from 0 to 120.',
  phone: v => /^\+?[\d\s-]+$/.test(v) && v.replace(/\D/g,'').length>=10 && v.replace(/\D/g,'').length<=13 ? '' : 'Enter a phone number with 10 to 13 digits.',
  email: emailRule,
  reason: v => v.length>=5 ? '' : 'Describe the reason in at least 5 characters.'
};
function patientValid(){ return Object.entries(RULES).every(([k,r]) => !r(String(state.patient[k]).trim())); }

function choice(attr, value, pressed, html){ return `<button type="button" class="choice" data-${attr}="${esc(value)}" aria-pressed="${pressed}">${html}</button>`; }
const head = (t,sub) => `<h2 tabindex="-1">${t}</h2><p class="muted">${sub}</p>`;

const views = [
  () => head('Select a department','What kind of care do you need?') + '<div class="choices">' +
    DEPARTMENTS.map(d => choice('dept', d.name, d.name===state.dept, `<span class="dept-icon">${svgIcon(d.icon,24)}</span>${d.name}`)).join('') + '</div>',
  () => {
    const d = doctorById(state.doctorId);
    return head('Select a doctor', state.dept) + '<div class="choices">' + DOCTORS.filter(x=>x.dept===state.dept).map(x => {
      const a = availability(x);
      return choice('doctor', x.id, x.id===state.doctorId, `<img src="${portrait(x)}" alt=""><span>${x.name}<small>${x.exp} years, ${money(x.fee)}</small><small>${a.label}</small></span>`)
        .replace('<button', a.key==='leave' ? '<button disabled style="opacity:.5;cursor:not-allowed"' : '<button');
    }).join('') + '</div>' + (d ? `<div class="picked"><img src="${portrait(d)}" alt="Portrait of ${d.name}"><div><p><b>${d.name}</b>, ${d.qual}</p><p>${d.bio}</p><p>Speaks ${d.lang}</p></div></div>` : '');
  },
  () => {
    const d = doctorById(state.doctorId), today = new Date(), min = isoDate(today), max = isoDate(addDays(today,BOOK_AHEAD_DAYS));
    const y = month.getFullYear(), m = month.getMonth(), count = new Date(y,m+1,0).getDate();
    let cells = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(x=>`<b>${x}</b>`).join('') + '<span></span>'.repeat(month.getDay());
    for (let i=1;i<=count;i++){
      const date = isoDate(new Date(y,m,i)), open = date>=min && date<=max && freeSlots(d,date).length>0;
      cells += `<button type="button" class="day" data-date="${date}" aria-label="${niceDate(date)}" aria-pressed="${date===state.date}" ${open?'':'disabled'}>${i}</button>`;
    }
    return head('Select a date', `Highlighted days are open for ${d.name}. You can book up to ${BOOK_AHEAD_DAYS} days ahead.`) + `<div class="cal">
      <div class="cal-head"><button type="button" class="icon-btn" data-month="-1" aria-label="Previous month" ${isoDate(month)<=min?'disabled style="opacity:.35"':''}>&#8249;</button>
      <h3 style="margin:0">${month.toLocaleDateString('en-IN',{month:'long',year:'numeric'})}</h3>
      <button type="button" class="icon-btn" data-month="1" aria-label="Next month" ${isoDate(new Date(y,m+1,1))>max?'disabled style="opacity:.35"':''}>&#8250;</button></div>
      <div class="cal-grid">${cells}</div></div>`;
  },
  () => {
    const d = doctorById(state.doctorId), free = freeSlots(d,state.date);
    return head('Select a time', `${niceDate(state.date)}. Crossed-out times are booked or have passed.`) + Object.entries(SLOTS).map(([part,times]) =>
      `<h3>${part}</h3><div class="slots">${times.map(t => `<button type="button" class="slot" data-time="${t}" aria-pressed="${t===state.time}" ${free.includes(t)?'':'disabled'}>${niceTime(t)}</button>`).join('')}</div>`).join('');
  },
  () => {
    const p = state.patient, input = (n,type,extra='') => `<input id="${n}" name="${n}" type="${type}" value="${esc(p[n])}" ${extra}>`;
    return head('Patient information','Use made-up details if you are only trying the demo.') + `<form id="patient" class="form-grid" novalidate>
      ${field('name','Full name',input('name','text','autocomplete="name" maxlength="60"'),'full')}
      ${field('age','Age',input('age','text','inputmode="numeric" maxlength="3"'))}
      ${field('phone','Phone number',input('phone','tel','autocomplete="tel" maxlength="18"'))}
      ${field('email','Email address',input('email','email','autocomplete="email" maxlength="80"'),'full')}
      ${field('reason','Reason for visit',`<textarea id="reason" name="reason" maxlength="300">${esc(p.reason)}</textarea>`,'full')}</form>`;
  },
  () => {
    const d = doctorById(state.doctorId), p = state.patient;
    return head('Review and confirm','Check the details before you confirm.') + '<dl class="rows">' + [
      ['Doctor',d.name],['Department',d.dept],['Date',niceDate(state.date)],['Time',niceTime(state.time)],['Consultation fee',money(d.fee)],
      ['Patient',p.name],['Age',p.age],['Phone',p.phone],['Email',p.email],['Reason for visit',p.reason]
    ].map(([k,v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('') + '</dl>';
  }
];

function summary(){
  const d = doctorById(state.doctorId);
  $('#summary').innerHTML = [['Department',state.dept],['Doctor',d?.name],['Date',state.date&&niceDate(state.date)],['Time',state.time&&niceTime(state.time)],['Fee',d&&money(d.fee)]]
    .map(([k,v]) => `<div><dt>${k}</dt><dd>${v ? esc(v) : '<span class="muted">Not chosen</span>'}</dd></div>`).join('');
}
function controls(){
  next.textContent = state.step===5 ? 'Confirm appointment' : 'Continue';
  next.disabled = state.step<4 && !complete(state.step);
  back.disabled = state.step===0;
  $('#progress').innerHTML = STEPS.map((s,i) => `<li><button type="button" data-step="${i}" ${reachable(i)?'':'disabled'} ${i===state.step?'aria-current="step"':''} class="${i<state.step&&complete(i)?'done':''}" aria-label="Step ${i+1}: ${s}">${i+1}<span>. ${s}</span></button></li>`).join('');
  summary();
}
function render(focus){
  stage.innerHTML = views[state.step]();
  controls();
  if (focus){
    stage.classList.remove('step-in'); void stage.offsetWidth; stage.classList.add('step-in');
    $('h2',stage).focus({preventScroll:true});
    if ($('#progress').getBoundingClientRect().top < 80) $('#progress').scrollIntoView({block:'start'});
  }
}
const go = i => { state.step = i; render(true); };

stage.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const {dept, doctor, date, time, month:shift} = b.dataset;
  if (shift){ month = new Date(month.getFullYear(), month.getMonth()+Number(shift), 1); return render(); }
  if (dept && dept!==state.dept) Object.assign(state, {dept, doctorId:'', date:'', time:''});
  if (doctor && doctor!==state.doctorId){
    Object.assign(state, {doctorId:doctor, date:'', time:''});
    month = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const n = nextFree(doctorById(doctor)); if (n) month = new Date(fromIso(n.date).getFullYear(), fromIso(n.date).getMonth(), 1);
  }
  if (date && date!==state.date) Object.assign(state, {date, time:''});
  if (time) state.time = time;
  const attr = ['dept','doctor','date','time'].find(k => b.dataset[k]);
  render();
  $(`[data-${attr}="${CSS.escape(b.dataset[attr])}"]`, stage)?.focus({preventScroll:true});
});
stage.addEventListener('input', e => {
  if (!e.target.form) return;
  state.patient[e.target.name] = e.target.value;
  if (e.target.getAttribute('aria-invalid')==='true'){
    const msg = RULES[e.target.name](e.target.value.trim());
    e.target.setAttribute('aria-invalid', !!msg); $('#err-'+e.target.name).textContent = msg;
  }
});
stage.addEventListener('submit', e => { e.preventDefault(); next.click(); });
stage.addEventListener('keydown', e => { if (e.key==='Enter' && e.target.tagName==='INPUT'){ e.preventDefault(); next.click(); } });
$('#progress').addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (b && !b.disabled) go(+b.dataset.step); });
back.onclick = () => go(state.step-1);
next.onclick = () => {
  if (state.step===4){
    if (!validateForm($('#patient'), RULES)) return;
    for (const k in state.patient) state.patient[k] = state.patient[k].trim();
  }
  if (state.step===5) return confirmBooking();
  go(state.step+1);
};

function newId(list){
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let id;
  do { id = 'MN-' + Array.from(crypto.getRandomValues(new Uint8Array(6)), n => chars[n % chars.length]).join(''); }
  while (list.some(a => a.id===id));
  return id;
}
function confirmBooking(){
  const d = doctorById(state.doctorId);
  if (!freeSlots(d,state.date).includes(state.time)){   // re-check: another tab may have taken it
    play('error'); toast('That time is no longer available. Please choose another.');
    state.time = ''; return go(freeSlots(d,state.date).length ? 3 : 2);
  }
  const list = loadAppointments();
  const a = {id:newId(list), doctorId:d.id, doctorName:d.name, dept:d.dept, fee:d.fee, date:state.date, time:state.time,
             patient:{...state.patient}, status:'Confirmed', createdAt:new Date().toISOString()};
  if (!saveAppointments([...list, a])){ play('error'); return toast('Could not save. Check that browser storage is allowed.'); }
  play('success');
  const dlg = openDialog(`<div class="center" style="clear:both"><svg class="tick" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36"/><path d="M24 41l11 11 22-24"/></svg>
    <h2>Appointment confirmed</h2><p>Your demo booking is saved. No real clinic has been contacted.</p></div>
    <dl class="rows">${[['Booking ID',a.id],['Doctor',a.doctorName],['Date',niceDate(a.date)],['Time',niceTime(a.time)],['Patient',a.patient.name]].map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <div class="actions" style="justify-content:center"><a class="btn" href="my-appointments.html">Go to My Appointments</a><button class="btn btn-ghost" data-close>Book another</button></div>`, 'Appointment confirmed');
  dlg.addEventListener('close', () => {
    Object.assign(state, {step:0, dept:'', doctorId:'', date:'', time:''});
    for (const k in state.patient) state.patient[k]='';
    history.replaceState(null,'','appointment.html'); render(true);
  });
}
window.addEventListener('storage', () => { if (state.time && slotTaken(state.doctorId,state.date,state.time)){ state.time=''; if (state.step>3) state.step=3; toast('That time was just booked in another tab.'); } render(); });
render();
