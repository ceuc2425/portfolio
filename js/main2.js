async function initV2() {
  try {
    const r = await fetch('data/data.json');
    const data = await r.json();
    const p = data.profile;

    // Education Categorization
    const professionalLevels = ['Profesional', 'CFGS', 'Técnico', 'Bachillerato'];
    const techKeywords = ['programación', 'web', 'php', 'javascript', 'html', 'css', 'java', 'software', 'multiplataforma', 'informática', 'digital'];

    const mainEdu = data.education.filter(e => professionalLevels.includes(e.level));
    const techEdu = data.education.filter(e => 
      !professionalLevels.includes(e.level) && 
      (techKeywords.some(kw => e.title.toLowerCase().includes(kw)) || techKeywords.some(kw => e.institution.toLowerCase().includes(kw)))
    );
    const otherEdu = data.education.filter(e => 
      !professionalLevels.includes(e.level) && 
      !(techKeywords.some(kw => e.title.toLowerCase().includes(kw)) || techKeywords.some(kw => e.institution.toLowerCase().includes(kw)))
    );

    document.getElementById('v2-name').innerText = p.name;
    document.getElementById('v2-title').innerText = p.title_es;
    document.getElementById('v2-contact').innerHTML = `
      <a href="mailto:${p.email}">${p.email}</a> | 
      <span>${p.phone}</span> | 
      <span>${p.location}</span> | 
      <a href="https://${p.linkedin}" target="_blank">${p.linkedin}</a>
    `;

    document.getElementById('v2-personal').innerHTML = `
      <div><strong>Residencia/Permiso:</strong> ${p.personal_info.residence_permit || '---'}</div>
      <div><strong>Idiomas:</strong> ${p.personal_info.languages.map(l => `<span>${l.lang}</span> (<span>${l.level}</span>)`).join(', ')}</div>
      <div><strong>Carnet/Coche:</strong> ${p.personal_info.license || '---'} ${p.personal_info.car ? `/ <span>${p.personal_info.car}</span>` : ''}</div>
      <div><strong>Disponibilidad:</strong> <span>Viajes:</span> <span>${p.personal_info.travel_available || '---'}</span>, <span>Traslado:</span> <span>${p.personal_info.relocation_available || '---'}</span></div>
    `;

    document.getElementById('v2-profile').innerHTML = `
      ${p.bio_es}<br><br>
      ${p.bio_es2}<br><br>
      ${p.bio_es3}
    `;

    document.getElementById('v2-experience').innerHTML = data.experience.map(e => `
      <div class="cv-exp-item">
        <div class="cv-exp-header">
          <span>${e.role_es}</span>
          <span>${e.period}</span>
        </div>
        <div class="cv-exp-sub">
          <span>${e.company}</span>
          <span>${e.sector_es}</span>
        </div>
        <div class="cv-exp-desc">${e.desc_es}</div>
      </div>
    `).join('');

    document.getElementById('v2-education-main').innerHTML = mainEdu.map(e => `
      <div class="cv-edu-item">
        <div class="cv-edu-main">${[e.title, e.institution].filter(Boolean).join(' - ')}</div>
        <div class="cv-edu-sub">${e.year} ${e.current ? '(En curso)' : ''}</div>
      </div>
    `).join('');

    document.getElementById('v2-education-tech').innerHTML = techEdu.map(e => `
      <div class="cv-edu-item">
        <div class="cv-edu-main">${e.title}</div>
        <div class="cv-edu-sub">${e.institution} (${e.year})</div>
      </div>
    `).join('');

    document.getElementById('v2-education-others').innerHTML = otherEdu.map(e => `
      <div class="cv-edu-item">
        <div class="cv-edu-main">${e.title}</div>
        <div class="cv-edu-sub">${e.institution} (${e.year})</div>
      </div>
    `).join('');

    document.getElementById('v2-projects').innerHTML = data.projects.map(pr => `
      <div class="cv-skill-cat"><strong>${pr.title}:</strong> ${pr.summary.replace(/ (Vídeo con datos de prueba|Video with test data)\./, '')}</div>
    `).join('');

    document.getElementById('v2-skills').innerHTML = data.stack.map(cat => `
      <div class="cv-skill-cat">
        <strong>${cat.category}:</strong> ${cat.items.map(i => `<span>${i.name}</span>`).join(', ')}
      </div>
    `).join('');

    await translatePage();

  } catch (e) {
    console.error('Error loading V2:', e);
  }
}


initV2();