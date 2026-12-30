const q=$('#q'), spec=$('#spec'), avail=$('#avail'), sort=$('#sort');
spec.innerHTML += DEPARTMENTS.map(d=>`<option>${d.name}</option>`).join('');
spec.value = new URLSearchParams(location.search).get('dept') || '';
if (spec.selectedIndex < 0) spec.value = '';
function render(){
  const term = q.value.trim().toLowerCase().replace(/^dr\.?\s*/,'');
  const list = DOCTORS.filter(d => d.name.toLowerCase().includes(term) && (!spec.value || d.dept===spec.value) && (!avail.value || availability(d).key===avail.value));
  const by = {exp:(a,b)=>b.exp-a.exp, feeLow:(a,b)=>a.fee-b.fee, feeHigh:(a,b)=>b.fee-a.fee}[sort.value];
  if (by) list.sort(by);
  $('#list').innerHTML = list.map(doctorCard).join('');
  $('#count').textContent = `${list.length} ${list.length===1?'doctor':'doctors'} shown`;
  $('#none').hidden = list.length>0;
  $('#clear').hidden = !(q.value || spec.value || avail.value || sort.value);
}
q.oninput = render; spec.onchange = avail.onchange = sort.onchange = render;
$('#clear').onclick = () => { $('#filters').reset(); spec.value=''; render(); };
render();
