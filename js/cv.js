// CV de una página (barra lateral). ?foto=0 lo genera sin foto.
if (new URLSearchParams(location.search).get('foto') === '0') document.body.classList.add('sin-foto');

fetch('data/data.json').then(r => r.json()).then(async data => {
  const p = data.profile;
  const edu = e => `<div class="block"><b>${e.title}</b><small>${e.current ? '<span>En curso</span>' : `<span>${e.institution}</span> · <span>${e.year}</span>`}</small></div>`;

  document.getElementById('side').innerHTML = `
    <img src="img/foto-perfil.jpg" alt="">
    <h2>Contacto</h2>
    <p>${p.email}</p><p>${p.phone}</p><p>${p.location}</p><p>${p.linkedin}</p><p>carlos-urzola.netlify.app</p>
    <h2>Competencias</h2>
    ${p.cv_skills.map(s => `<div class="block"><b>${s.title}</b><small>${s.text}</small></div>`).join('')}
    <h2>Formación</h2>
    ${data.education.filter(e => e.cv).map(edu).join('')}`;

  document.getElementById('main').innerHTML = `
    <h1>${p.name}</h1>
    <div class="role">${p.cv_title}</div>
    <h2>Perfil Profesional</h2>
    <p>${p.cv_summary}</p>
    <h2>Experiencia Laboral</h2>
    ${data.experience.filter(e => e.desc_cv).map(e => `
      <div class="job">
        <div class="head"><span>${e.role_es}</span><span>${e.period_cv}</span></div>
        <div class="company">${e.company_cv || e.company}</div>
        <div>${e.desc_cv}</div>
      </div>`).join('')}
    <h2>Proyectos propios</h2>
    <p>${p.cv_projects}</p>
    <h2>Idiomas, intereses y disponibilidad</h2>
    ${p.cv_extra.map(t => `<p>${t}</p>`).join('')}`;

  await translatePage();
});
