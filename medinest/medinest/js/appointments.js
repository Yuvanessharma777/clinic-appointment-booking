const q=$('#q'), status=$('#status'), list=$('#list');
function render(){
  const all = loadAppointments();
  const counts = s => all.filter(a => statusOf(a)===s).length;
  $('#stats').innerHTML = [['Total bookings',all.length],['Upcoming',counts('Confirmed')],['Completed',counts('Completed')],['Cancelled',counts('Cancelled')]]
    .map(([k,v]) => `<div><b>${v}</b><span>${k}</span></div>`).join('');
  const term = q.value.trim().toLowerCase();
  const rank = a => ({Confirmed:0,Completed:1,Cancelled:2}[statusOf(a)]);
  const shown = all.filter(a => (a.id.toLowerCase().includes(term) || String(a.patient?.name).toLowerCase().includes(term)) && (!status.value || statusOf(a)===status.value))
    .sort((a,b) => rank(a)-rank(b) || (a.date+a.time).localeCompare(b.date+b.time));
  if (!shown.length){
    list.innerHTML = all.length
      ? '<div class="empty"><h3>No matching appointments</h3><p>Check the booking ID or name, or choose another status.</p></div>'
      : '<div class="empty"><h3>No appointments yet</h3><p>Once you book a visit, it will appear here.</p><a class="btn" href="appointment.html">Book an Appointment</a></div>';
    return;
  }
  list.innerHTML = shown.map(a => {
    const s = statusOf(a), d = fromIso(a.date);
    return `<article class="appt ${s==='Cancelled'?'is-cancelled':''}">
      <div class="appt-date"><b>${d.getDate()}</b>${d.toLocaleDateString('en-IN',{month:'short'})} ${d.getFullYear()}</div>
      <div class="appt-main"><span class="badge ${statusClass(s)}">${s}</span><h3>${esc(a.doctorName)}</h3>
        <p class="muted">${esc(a.dept)}</p><p><b>${niceTime(a.time)}</b>, ${esc(a.patient?.name)}, ${money(a.fee)}</p><p class="muted">Booking ID ${esc(a.id)}</p></div>
      <div class="appt-actions"><button class="btn btn-ghost btn-sm" data-view="${esc(a.id)}">View details</button>
        ${s==='Confirmed' ? `<button class="btn btn-ghost btn-sm" data-cancel="${esc(a.id)}">Cancel appointment</button>` : ''}</div></article>`;
  }).join('');
}
const rows = items => '<dl class="rows">' + items.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('') + '</dl>';
list.addEventListener('click', e => {
  const b = e.target.closest('[data-view],[data-cancel]'); if (!b) return;
  const id = b.dataset.view || b.dataset.cancel, a = loadAppointments().find(x => x.id===id); if (!a) return render();
  if (b.dataset.view){
    openDialog('<h2>Appointment details</h2>' + rows([['Booking ID',a.id],['Status',statusOf(a)],['Doctor',a.doctorName],['Specialization',a.dept],['Date',niceDate(a.date)],['Time',niceTime(a.time)],['Consultation fee',money(a.fee)],
      ['Patient',a.patient?.name],['Age',a.patient?.age],['Phone',a.patient?.phone],['Email',a.patient?.email],['Reason',a.patient?.reason],['Booked on',new Date(a.createdAt).toLocaleString('en-IN')]]), 'Appointment details');
    return;
  }
  const dlg = openDialog(`<h2>Cancel this appointment?</h2><p>${esc(a.doctorName)} on ${niceDate(a.date)} at ${niceTime(a.time)}. The time slot will be released.</p>
    <div class="actions"><button class="btn btn-ghost" data-close>Keep appointment</button><button class="btn btn-danger" id="yes">Yes, cancel it</button></div>`, 'Confirm cancellation');
  $('#yes',dlg).onclick = () => {
    const all = loadAppointments(), item = all.find(x => x.id===id);
    if (item) item.status = 'Cancelled';
    const ok = item && saveAppointments(all);
    dlg.close(); render(); play(ok?'toggle':'error');
    toast(ok ? 'Appointment cancelled' : 'Could not cancel. Please try again.');
  };
});
q.oninput = render; status.onchange = render;
window.addEventListener('storage', render);
render();
