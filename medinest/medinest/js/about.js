$('#team').innerHTML = DOCTORS.map(d => `<figure><img src="${portrait(d)}" alt="" style="object-fit:cover"><figcaption><b>${d.name}</b><br><span class="muted">${d.dept}</span></figcaption></figure>`).join('');
const today = new Date().getDay();
$('#hours').innerHTML = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].map((n,i) =>
  `<div><dt>${n}${i===today?' (today)':''}</dt><dd>${i ? '9:00 AM to 7:30 PM' : 'Closed'}</dd></div>`).join('');
const form = $('#contact');
form.innerHTML = field('name','Name','<input id="name" name="name" maxlength="60" autocomplete="name">') +
  field('email','Email','<input id="email" name="email" type="email" maxlength="80" autocomplete="email">') +
  field('subject','Subject','<input id="subject" name="subject" maxlength="100">') +
  field('message','Message','<textarea id="message" name="message" maxlength="1000"></textarea>') +
  '<button class="btn" type="submit">Check and submit</button>';
form.addEventListener('submit', e => {
  e.preventDefault();
  const ok = validateForm(form, {name:nameRule, email:emailRule,
    subject: v => v.length>=3 ? '' : 'Enter a subject of at least 3 characters.',
    message: v => v.length>=10 ? '' : 'Write a message of at least 10 characters.'});
  if (!ok) return;
  form.reset(); $$('[aria-invalid]',form).forEach(el => el.removeAttribute('aria-invalid'));
  play('success'); toast('Form looks good. This is a demo, so nothing was sent.');
});
