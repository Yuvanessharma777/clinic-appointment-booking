const sel = $('#finderDept');
sel.innerHTML = '<option value="">Any department</option>' + DEPARTMENTS.map(d=>`<option>${d.name}</option>`).join('');
function soonest(){
  const found = DOCTORS.filter(d => !sel.value || d.dept===sel.value).map(d => ({d, n:nextFree(d)})).filter(x=>x.n)
    .sort((a,b) => (a.n.date+a.n.time).localeCompare(b.n.date+b.n.time))[0];
  $('#finderBook').hidden = !found;
  if (!found){ $('#finderResult').innerHTML = '<span>No free slots in this department right now.</span>'; return; }
  const {d,n} = found;
  $('#finderResult').innerHTML = `<img src="${portrait(d)}" alt=""><div><strong>${d.name}</strong><span>${niceDate(n.date)} at ${niceTime(n.time)}, ${d.dept}</span></div>`;
  $('#finderBook').href = `appointment.html?doctor=${d.id}&date=${n.date}&time=${n.time}`;
}
sel.onchange = soonest; soonest();
$('#deptGrid').innerHTML = DEPARTMENTS.map(d => `<a class="dept" href="doctors.html?dept=${encodeURIComponent(d.name)}"><span class="dept-icon">${svgIcon(d.icon,26)}</span><span><h3>${d.name}</h3><p>${d.about}</p></span></a>`).join('');
$('#featured').innerHTML = ['d09','d02','d12'].map(id => doctorCard(doctorById(id))).join('');
