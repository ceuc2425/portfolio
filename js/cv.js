// CV con diseño (barra lateral). Mismos datos que la web.
fetch('data/data.json').then(r => r.json()).then(async data => {
  const p = data.profile, info = p.personal_info;
  const edu = e => `<p><b>${e.title}</b><span>${e.institution}</span> <span>${e.year}</span>${e.current ? ' · <span>En curso</span>' : ''}</p>`;

  document.getElementById('side1').innerHTML = `
    <img src="img/foto-perfil.jpg" alt="">
    <h2>Contacto</h2>
    <p>${p.email}</p><p>${p.phone}</p><p>${p.location}</p><p>${p.linkedin}</p><p>carlos-urzola.netlify.app</p>
    <h2>Idiomas</h2>
    ${info.languages.map(l => `<p><span>${l.lang}</span> · <span>${l.level}</span></p>`).join('')}
    <h2>Competencias</h2>
    ${data.stack.map(c => `<p><b>${c.category}</b>${c.items.map(i => `<span>${i.name}</span>`).join(', ')}</p>`).join('')}`;

  document.getElementById('side2').innerHTML = `
    <h2>Formación</h2>${data.education.filter(e => e.level !== 'Curso').map(edu).join('')}
    <h2>Cursos</h2>${data.education.filter(e => e.level === 'Curso').map(edu).join('')}`;

  document.getElementById('main').innerHTML = `
    <h1>${p.name}</h1>
    <div class="role">${p.title_es}</div>
    <h2>Perfil Profesional</h2>
    <div class="item"><p>${p.bio_es}</p><p>${p.bio_es3}</p><p>${p.bio_es2}</p></div>
    <h2>Experiencia Laboral</h2>
    ${data.experience.map(e => `
      <div class="item">
        <div class="head"><span>${e.role_es}</span><span>${e.period}</span></div>
        <div class="sub"><span>${e.company}</span> · <span>${e.sector_es}</span></div>
        <p>${e.desc_es}</p>
      </div>`).join('')}
    <h2>Proyectos propios (en construcción)</h2>
    ${data.projects.map(pr => `<div class="item"><b>${pr.title}</b> — <span>${pr.summary.replace(' Vídeo con datos de prueba.', '')}</span></div>`).join('')}`;

  await translatePage();
});
