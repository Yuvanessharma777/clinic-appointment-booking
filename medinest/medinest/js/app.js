/* Shared: storage, theme, sound, header, footer, dialogs, toasts, dates. */
const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- storage ---------- */
const KEY = 'medinest.appointments';
const pref = {
  get(k){ try { return localStorage.getItem('medinest.'+k); } catch { return null; } },
  set(k,v){ try { localStorage.setItem('medinest.'+k, v); } catch {} }
};
function loadAppointments(){
  try {
    const list = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(list) ? list.filter(a => a && a.id && a.date && a.time) : [];
  } catch { return []; }
}
function saveAppointments(list){
  try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch { return false; }
}

/* ---------- dates and doctors ---------- */
const BOOK_AHEAD_DAYS = 60;
const isoDate = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const fromIso = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y,m-1,d); };
const addDays = (d,n) => new Date(d.getFullYear(), d.getMonth(), d.getDate()+n);
const niceDate = s => fromIso(s).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
const niceTime = t => { const [h,m] = t.split(':').map(Number); return `${h%12||12}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`; };
const money = n => '\u20B9' + n.toLocaleString('en-IN');
const SLOTS = {Morning:['09:00','09:30','10:00','10:30','11:00','11:30','12:00'], Afternoon:['14:00','14:30','15:00','15:30','16:00'], Evening:['17:00','17:30','18:00','18:30','19:00']};
const doctorById = id => DOCTORS.find(d => d.id === id);

function slotTaken(docId, date, time){
  return loadAppointments().some(a => a.doctorId===docId && a.date===date && a.time===time && a.status!=='Cancelled');
}
function slotPast(date, time){
  const [h,m] = time.split(':').map(Number), d = fromIso(date);
  d.setHours(h,m,0,0);
  return d <= new Date();
}
function freeSlots(doc, date){
  if (doc.onLeave || !doc.days.includes(fromIso(date).getDay())) return [];
  return Object.values(SLOTS).flat().filter(t => !slotPast(date,t) && !slotTaken(doc.id,date,t));
}
function nextFree(doc){
  for (let i=0;i<=BOOK_AHEAD_DAYS;i++){
    const date = isoDate(addDays(new Date(),i)), free = freeSlots(doc,date);
    if (free.length) return {date, time:free[0], offset:i};
  }
  return null;
}
function availability(doc){
  const n = nextFree(doc);
  if (!n) return {key:'leave', label: doc.onLeave ? 'On leave' : 'Fully booked', cls:'badge-off'};
  if (n.offset===0) return {key:'today', label:'Available today', cls:'badge-ok'};
  return {key:'later', label: n.offset===1 ? 'Available tomorrow' : 'Next: '+fromIso(n.date).toLocaleDateString('en-IN',{day:'numeric',month:'short'}), cls:'badge-info'};
}
const statusOf = a => a.status==='Cancelled' ? 'Cancelled' : slotPast(a.date,a.time) ? 'Completed' : 'Confirmed';
const statusClass = s => ({Confirmed:'badge-ok',Completed:'badge-info',Cancelled:'badge-bad'}[s]);

/* ---------- sound (off until the visitor turns it on) ---------- */
let audio;
function play(kind='click'){
  if (pref.get('sound')!=='on') return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    const notes = {click:[520], success:[523,659,784], error:[220,185], toggle:[440,660]}[kind];
    notes.forEach((f,i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i*.1;
      o.frequency.value = f; g.gain.setValueAtTime(.07,t); g.gain.exponentialRampToValueAtTime(.001,t+.14);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t+.15);
    });
  } catch {}
}

/* ---------- UI helpers ---------- */
function toast(msg){
  const box = $('#toasts'), t = document.createElement('div');
  t.className='toast'; t.textContent=msg; box.append(t);
  setTimeout(() => t.remove(), 4500);
}
function openDialog(html, label){
  const d = document.createElement('dialog');
  d.setAttribute('aria-label', label);
  d.innerHTML = `<button class="icon-btn close" data-close aria-label="Close">\u2715</button>${html}`;
  d.addEventListener('click', e => { if (e.target===d || e.target.closest('[data-close]')) d.close(); });
  d.addEventListener('close', () => d.remove());
  document.body.append(d); d.showModal();
  return d;
}
/* Field validation: rules = {name: value => error message or ''} */
function validateForm(form, rules){
  let first = null;
  for (const [name, rule] of Object.entries(rules)){
    const el = form.elements[name], msg = rule(el.value.trim());
    el.setAttribute('aria-invalid', !!msg);
    $('#err-'+name).textContent = msg;
    if (msg && !first) first = el;
  }
  if (first){ first.focus(); play('error'); }
  return !first;
}
const emailRule = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter an email such as name@example.com.';
const nameRule = v => /^[\p{L}\p{M}][\p{L}\p{M} .'-]{1,59}$/u.test(v) ? '' : 'Enter a name of at least 2 letters, without numbers.';
const field = (name,label,control,extra='') => `<div class="field ${extra}"><label for="${name}">${label}</label>${control}<span class="error" id="err-${name}" aria-live="polite"></span></div>`;

/* ---------- header and footer ---------- */
const PAGES = [['index.html','Home'],['doctors.html','Find Doctors'],['appointment.html','Book Appointment'],['my-appointments.html','My Appointments'],['about.html','About & Contact']];
const svgIcon = (p,size=20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
const LOGO = '<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="11" fill="#2563EB"/><path d="M15 8h6v6h6v5h-6v6h-6v-6H9v-5h6z" fill="#fff"/><path d="M8 25q10 8 20 0" fill="none" stroke="#34D399" stroke-width="3" stroke-linecap="round"/></svg>';

(function buildShell(){
  const here = location.pathname.split('/').pop() || 'index.html';
  $('#header').outerHTML = `<header class="site-header"><a class="skip" href="#main">Skip to content</a><nav class="wrap nav" aria-label="Main">
    <a class="brand" href="index.html">${LOGO}MediNest</a>
    <ul class="nav-links" id="navLinks">${PAGES.map(([u,n])=>`<li><a href="${u}" ${u===here?'aria-current="page"':''}>${n}</a></li>`).join('')}</ul>
    <button class="icon-btn" id="soundBtn"></button><button class="icon-btn" id="themeBtn"></button>
    <button class="icon-btn menu-btn" id="menuBtn" aria-label="Menu" aria-expanded="false" aria-controls="navLinks">${svgIcon('M4 7h16M4 12h16M4 17h16')}</button>
  </nav></header>`;
  $('#footer').outerHTML = `<footer class="site-footer"><div class="wrap"><div class="foot-grid">
    <div><a class="brand" href="index.html">${LOGO}MediNest</a><p class="muted" style="margin-top:12px">Your Health, Our Priority. A demonstration clinic appointment booking system.</p></div>
    <div><h4>Explore</h4><ul>${PAGES.map(([u,n])=>`<li><a href="${u}">${n}</a></li>`).join('')}</ul></div>
    <div><h4>Opening hours</h4><ul class="muted"><li>Mon to Sat</li><li>9:00 AM to 7:30 PM</li><li>Sunday closed</li></ul></div>
    <div><h4>Contact (sample)</h4><ul class="muted"><li>12 Example Road, Demo City</li><li>+91 00000 00000</li><li>hello@medinest.example</li></ul></div>
  </div><p class="disclaimer">MediNest is a fictional frontend project. It is not connected to any hospital, books no real appointments and gives no medical advice. In an emergency, contact your local emergency services. Data stays in this browser. \u00A9 ${new Date().getFullYear()} MediNest demo.</p></div></footer><div id="toasts" role="status" aria-live="polite"></div>`;

  const themeBtn = $('#themeBtn'), soundBtn = $('#soundBtn');
  function paint(){
    const dark = document.documentElement.dataset.theme==='dark', on = pref.get('sound')==='on';
    themeBtn.innerHTML = svgIcon(dark ? 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M19 5l-1.500 1.500M6.500 17.500L5 19' : 'M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z');
    themeBtn.setAttribute('aria-label', dark?'Switch to light mode':'Switch to dark mode'); themeBtn.title = themeBtn.getAttribute('aria-label');
    soundBtn.innerHTML = svgIcon('M4 9v6h4l5 4V5L8 9z' + (on ? 'M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12' : 'M17 9l5 6M22 9l-5 6'));
    soundBtn.setAttribute('aria-label', on?'Sound is on. Turn off':'Sound is off. Turn on'); soundBtn.title = soundBtn.getAttribute('aria-label');
    soundBtn.setAttribute('aria-pressed', on);
  }
  themeBtn.onclick = () => {
    const next = document.documentElement.dataset.theme==='dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next; pref.set('theme', next); paint(); play('toggle');
  };
  soundBtn.onclick = () => {
    const on = pref.get('sound')!=='on'; pref.set('sound', on?'on':'off'); paint(); play('toggle');
    toast(on ? 'Sound on' : 'Sound off');
  };
  $('#menuBtn').onclick = e => e.currentTarget.setAttribute('aria-expanded', $('#navLinks').classList.toggle('open'));
  window.addEventListener('storage', () => { document.documentElement.dataset.theme = pref.get('theme') || document.documentElement.dataset.theme; paint(); });
  document.addEventListener('click', e => { if (e.target.closest('.btn,.choice,.slot,.day') ) play('click'); });
  paint();
})();

/* ---------- doctor card + profile (used on Home and Find Doctors) ---------- */
function doctorCard(d){
  const a = availability(d);
  return `<article class="doc"><img class="doc-photo" src="${portrait(d)}" alt="Portrait of ${d.name}" loading="lazy">
    <div class="doc-body"><span class="badge ${a.cls}">${a.label}</span><h3>${d.name}</h3><div class="muted">${d.dept}</div>
    <div class="doc-facts"><span><b>${d.exp} years</b>experience</span><span style="text-align:right"><b>${money(d.fee)}</b>consultation</span></div>
    <div class="doc-actions"><button class="btn btn-ghost btn-sm" data-profile="${d.id}">View Profile</button>
    ${a.key==='leave' ? '<button class="btn btn-sm" disabled>Unavailable</button>' : `<a class="btn btn-sm" href="appointment.html?doctor=${d.id}">Book Appointment</a>`}</div></div></article>`;
}
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-profile]'); if (!btn) return;
  const d = doctorById(btn.dataset.profile), a = availability(d), n = nextFree(d);
  const days = d.days.map(i => ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][i]).join(', ');
  openDialog(`<div class="picked" style="margin:0 0 18px;clear:both"><img src="${portrait(d)}" alt=""><div><h3 style="margin:0">${d.name}</h3><p>${d.dept}</p><span class="badge ${a.cls}">${a.label}</span></div></div>
    <p>${d.bio}</p><dl class="rows">
    ${[['Qualifications',d.qual],['Experience',d.exp+' years'],['Languages',d.lang],['Clinic days',days],['Consultation fee',money(d.fee)],['Next free slot', n ? `${niceDate(n.date)}, ${niceTime(n.time)}` : 'None at present']].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <p class="muted" style="margin-top:12px;font-size:.88rem">Fictional profile for demonstration.</p>
    ${a.key!=='leave' ? `<div class="actions"><a class="btn" href="appointment.html?doctor=${d.id}">Book Appointment</a></div>` : ''}`, 'Profile of '+d.name);
});
