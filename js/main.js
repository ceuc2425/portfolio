/* ═══════════════════════════════════════
   CARLOS URZOLA — main.js
 ═══════════════════════════════ */

// ── THEME & INIT ────────────────────────────────────────────────
function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  
  btn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  });
}

// Initialize theme immediately
initThemeToggle();

// Safe render wrapper to prevent one failure from breaking the whole site
function safeRender(fn, ...args) {
  try {
    fn(...args);
  } catch (e) {
    console.error(`Error in ${fn.name}:`, e);
  }
}

fetch('data/data.json')
  .then(r => {
    if (!r.ok) throw new Error('Network response was not ok');
    return r.json();
  })
  .then(data => {
    console.log('Data loaded successfully');
    
    // 1. Render all sections first
    safeRender(renderHero, data.profile);
    safeRender(renderStack, data.stack);
    safeRender(renderPersonal, data.profile);
    safeRender(renderAbout, data.profile, data.experience);
    safeRender(renderPortfolio, data.projects);
    safeRender(renderFormacion, data.education);
    safeRender(renderMethodology, data.methodology);
    safeRender(renderAiJourney, data.ai_journey);
    safeRender(renderContact, data.profile);
    safeRender(renderFooter, data.profile);
    
    // 2. Now initialize observers and nav because elements now exist in DOM
    initScrollReveal();
    initActiveNav();
    
    safeRender(initPdfDownload, data);
    safeRender(initSliders);
    safeRender(initCarousel, 'stack-container');
    safeRender(initCarousel, 'projects-grid');
    safeRender(initVideoModal);
    
    // Final icon pass to ensure all new elements have icons
    if (window.lucide) {
      lucide.createIcons();
    }
  })
  .catch(err => {
    console.error('CRITICAL ERROR loading data.json:', err);
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  });

// ── HERO ──────────────────────────────────────────────────────
function renderHero(p) {
  const stats = p.stats.map(s => `
    <div class="stat-card">
      <div class="stat-num">${s.num}</div>
      <div class="stat-label">${s.label}</div>
    </div>`).join('');

  document.getElementById('hero').innerHTML = `
    <div class="hero-left">
      ${p.available_for_internship ? `
      <div class="hero-tag"><span class="dot"></span>
        Disponible para prácticas DAM · Open to internship
      </div>` : ''}
      <h1 class="hero-name">${p.name.split(' ')[0]}<br/><span>${p.name.split(' ')[1]}</span></h1>
      <p class="hero-title">${p.title_es}</p>
       <p class="hero-desc">${p.bio_es}</p>
       <div class="hero-cta">
        <a href="index2.html" class="btn-primary" style="text-decoration: none;">Ver CV Vite 2026</a>
        <a class="btn-version cv-download-btn" href="#" download style="text-decoration: none; display: inline-flex; align-items: center;">↓ Descargar CV</a>
        <a class="btn-outline" href="#portfolio">Ver proyectos →</a>
      </div>
      <div class="hero-stats">
      ${stats}
      ${p.available_for_internship ? `
      <div class="available-badge">
        <div class="label">🎓 Prácticas DAM</div>
        <div class="value">Disponible · Alicante / Remoto</div>
      </div>` : ''}
      </div>

    </div>
    <div class="hero-right">
      <div class="hero-profile-container">
        <div class="hero-photo">
          <img src="img/foto-perfil.jpg" alt="Carlos Urzola" id="profile-photo">
        </div>
      </div>
    </div>`;
}

function renderStack(stack) {
  const track = document.getElementById('stack-container');
  if (!track || !stack) return;
  track.className = 'carousel';

  const modal = document.createElement('dialog');
  modal.id = 'skill-modal';
  modal.innerHTML = '<div class="modal-bar"><span></span><button type="button">Cerrar ✕</button></div><ul></ul>';
  document.body.appendChild(modal);
  modal.querySelector('button').onclick = () => modal.close();
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });

  stack.forEach(cat => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'skill-card';
    card.innerHTML = `<span class="skill-icon"><i data-lucide="${cat.icon}"></i></span><span class="skill-card-text"><strong>${cat.category}</strong><small>${cat.items.length} competencias · ver detalle</small></span>`;
    card.onclick = () => {
      modal.querySelector('span').textContent = cat.category;
      modal.querySelector('ul').innerHTML = cat.items.map(i => `<li>${i.name}</li>`).join('');
      modal.showModal();
    };
    track.appendChild(card);
  });


}

function renderAbout(p, experience) {
  document.getElementById('about-bio').innerHTML = `
    <p>${p.bio_es}</p>
    <p>${p.bio_es2}</p>
    <p>${p.bio_es3}</p>`;
  
  if (p.philosophy) {
    document.getElementById('philosophy').innerHTML = `
      <div class="phil-label">Filosofía</div>
      <div class="phil-text">${p.philosophy}</div>
    `;
  }
  
  if (p.how_i_work) {
    document.getElementById('how-i-work').innerHTML = `
      <div class="how-label">Cómo trabajo</div>
      <ul class="how-list">
        ${p.how_i_work.map(item => `<li>${item}</li>`).join('')}
      </ul>
    `;
  }
  
  const mainExp = experience.slice(0, 3);
  const othersExp = experience.slice(3);
  
  const renderExpItem = (e) => `
    <div class="exp-item reveal">
      <div class="exp-year">${e.period.split('–')[0].trim()}</div>
      <div>
        <div class="exp-role">${e.role_es}</div>
        <div class="exp-co">${e.company} · ${e.sector_es} · ${e.duration_es}</div>
        <div class="exp-tags">
          ${e.tags.map(t => `<span class="exp-tag">${t}</span>`).join('')}
        </div>
      </div>
    </div>`;

  let expHtml = mainExp.map(renderExpItem).join('');
  
  if (othersExp.length > 0) {
    expHtml += `
      <details class="exp-others">
        <summary>Ver ${othersExp.length} experiencias adicionales</summary>
        <div class="exp-others-content">
          ${othersExp.map(renderExpItem).join('')}
        </div>
      </details>`;
  }
  
  document.getElementById('exp-list').innerHTML = expHtml;
}

function renderPersonal(p) {
  const info = p.personal_info;
  if (!info) return;

  document.getElementById('personal-data').innerHTML = `
    <div class="data-item"><span class="data-label">Residencia/Permiso:</span> <span class="data-value">${info.residence_permit || '---'}</span></div>
    <div class="data-item"><span class="data-label">Idiomas:</span> <span class="data-value">${info.languages.map(l => `${l.lang} (${l.level})`).join(', ')}</span></div>
    <div class="data-item"><span class="data-label">Carnet/Coche:</span> <span class="data-value">${info.license || '---'} ${info.car ? '/ ' + info.car : ''}</span></div>
    <div class="data-item"><span class="data-label">Dispon. Viajes:</span> <span class="data-value">${info.travel_available || '---'}</span></div>
    <div class="data-item"><span class="data-label">Dispon. Traslado:</span> <span class="data-value">${info.relocation_available || '---'}</span></div>
  `;

  document.getElementById('hobbies-container').innerHTML = p.hobbies.map(h => `
    <span class="hobby-tag">${h}</span>
  `).join('');
}

function renderAiJourney(journey) {
  const el = document.getElementById('ai-journey-list');
  if (!el || !journey) return;
  el.innerHTML = journey.map(j => `
    <div class="ai-item reveal">
      <div class="ai-phase">${j.phase}</div>
      <div>
        <div class="ai-period">${j.period}</div>
        <div class="ai-title">${j.title}</div>
        <p class="ai-desc">${j.desc_es}</p>
        ${j.quote ? `<div class="ai-quote">${j.quote}</div>` : ''}
      </div>
    </div>`).join('');
}

function renderFormacion(education) {
  const mainEdu = education.slice(0, 3);
  const othersEdu = education.slice(3);
  
  const renderEduItem = (e) => `
    <div class="edu-item${e.current ? ' current' : ''}">
      <div class="edu-year">${e.year}</div>
      <div>
        <div class="edu-title">${e.title}</div>
        <div class="edu-institution">${e.institution}</div>
        <span class="edu-level${e.current ? ' current-badge' : ''}">${e.current ? 'En curso' : e.level}</span>
      </div>
    </div>`;

  let eduHtml = mainEdu.map(renderEduItem).join('');
  
  if (othersEdu.length > 0) {
    eduHtml += `
      <details class="edu-others">
        <summary>Ver otros estudios y certificados (${othersEdu.length})</summary>
        <div class="edu-others-content">
          ${othersEdu.map(renderEduItem).join('')}
        </div>
      </details>`;
  }
  
  document.getElementById('edu-list').innerHTML = eduHtml;
}

function renderMethodology(methodology) {
  const el = document.getElementById('methodology-grid');
  if (!el || !methodology) return;
  el.innerHTML = methodology.map(m => `
    <div class="method-card reveal">
      <div class="method-step">${m.step}</div>
      <div class="method-content">
        <div class="method-title">${m.title}</div>
        <p class="method-desc">${m.desc}</p>
      </div>
    </div>`).join('');
}

function renderPortfolio(projects) {
  const statusLabel = { wip:'En construcción', live:'Live', professional:'Proyecto profesional' };
  const statusClass = { wip:'status-wip', live:'status-live', professional:'status-professional' };

  const cards = projects.map(p => `
    <div class="project-card reveal">
      <div class="project-card-inner">
        <div class="project-top">
          <div class="project-icon" style="background:${p.icon_bg}">
            <i data-lucide="${p.icon}"></i>
          </div>
          <div class="project-links">
            ${p.github ? `<a href="${p.github}" target="_blank" title="GitHub"><i data-lucide="github"></i></a>` : ''}
            ${p.demo   ? `<a href="${p.demo}"   target="_blank" title="Demo"><i data-lucide="external-link"></i></a>` : ''}
            ${p.doc    ? `<a href="${p.doc}"    target="_blank" title="Docs"><i data-lucide="file-text"></i></a>` : ''}
          </div>
        </div>
        ${p.media ? `<button type="button" class="video-btn" aria-label="Ver en grande el vídeo de ${p.title}"><video class="project-media" src="${p.media}" autoplay muted loop playsinline preload="metadata"></video></button>` : ''}
        <div class="project-title">${p.title}</div>
        ${p.summary ? `<div class="project-detail"><div class="detail-text">${p.summary}</div></div>` : ''}
        
        ${p.problem ? `<div class="project-detail"><div class="detail-label">Problema</div><div class="detail-text">${p.problem}</div></div>` : ''}
        ${p.goal ? `<div class="project-detail"><div class="detail-label">Objetivo</div><div class="detail-text">${p.goal}</div></div>` : ''}
        ${p.solution ? `<div class="project-detail"><div class="detail-label">Solución</div><div class="detail-text">${p.solution}</div></div>` : ''}
        ${p.architecture ? `<div class="project-detail"><div class="detail-label">Arquitectura</div><div class="detail-text">${p.architecture}</div></div>` : ''}
        <div class="project-detail">
          <div class="detail-label">Tecnologías</div>
          <div class="detail-text">${p.stack.join(' · ')}</div>
        </div>
        <div class="project-detail">
          <div class="detail-label">Mi Papel</div>
          <div class="detail-text">${p.my_role}</div>
        </div>
        
        <span class="project-status ${statusClass[p.status]||'status-wip'}">${statusLabel[p.status]||p.status}</span>
      </div>
    </div>`).join('');

  document.getElementById('projects-grid').innerHTML = cards;
}

function renderContact(p) {
  document.getElementById('contact-links').innerHTML = `
    <a class="contact-link" href="mailto:${p.email}">
      <span class="icon"><i data-lucide="mail"></i></span>
      <div><div class="cl-label">Email</div><div class="cl-val">${p.email}</div></div>
    </a>
    <a class="contact-link" href="tel:${p.phone.replace(/[\s-]/g,'')}">
      <span class="icon"><i data-lucide="phone"></i></span>
      <div><div class="cl-label">Teléfono</div><div class="cl-val">${p.phone}</div></div>
    </a>
    <a class="contact-link" href="https://${p.linkedin}" target="_blank">
      <span class="icon"><i data-lucide="linkedin"></i></span>
      <div><div class="cl-label">LinkedIn</div><div class="cl-val">${p.linkedin.replace('linkedin.com/in/','')}</div></div>
    </a>
    <a class="contact-link" href="https://${p.web}" target="_blank">
      <span class="icon"><i data-lucide="globe"></i></span>
      <div><div class="cl-label">Web</div><div class="cl-val">${p.web}</div></div>
    </a>
    <div class="contact-link" style="opacity:0.4;pointer-events:none;">
      <span class="icon"><i data-lucide="map-pin"></i></span>
      <div><div class="cl-label">Ubicación</div><div class="cl-val">${p.location}</div></div>
    </div>`;
}

function renderFooter(p) {
  document.getElementById('footer').innerHTML = `
    <span>© ${new Date().getFullYear()} ${p.name}</span>
    <span>HTML · CSS · JS — sin frameworks</span>`;
}

function initPdfDownload(data) {
  const btns = document.querySelectorAll('.cv-download-btn');
  if (!btns.length) return;

  btns.forEach(btn => btn.addEventListener('click', async (ev) => {
    ev.preventDefault();
    
    const p = data.profile;
    const template = document.getElementById('pdf-template');
    
    document.getElementById('pdf-bio').innerText = `${p.bio_es} ${p.bio_es2}`;
    
    document.getElementById('pdf-experience').innerHTML = data.experience.map(e => `
      <div style="margin-bottom: 12px;">
        <div style="display: flex; justify-content: space-between; font-weight: bold; color: #18181b;">
          <span>${e.role_es} - ${e.company}</span>
          <span style="font-weight: normal; color: #666;">${e.period}</span>
        </div>
        <p style="font-size: 9pt; color: #444; margin: 4px 0;">${e.desc_es}</p>
      </div>
    `).join('');

    document.getElementById('pdf-education').innerHTML = data.education.map(e => `
      <div style="margin-bottom: 8px; display: flex; justify-content: space-between;">
        <span style="font-weight: bold; font-size: 9pt;">${e.title}</span>
        <span style="font-size: 9pt; color: #666;">${e.year}</span>
      </div>
      <div style="font-size: 8pt; color: #888; margin-bottom: 8px;">${e.institution}</div>
    `).join('');

    document.getElementById('pdf-stack').innerHTML = data.stack.map(s => `
      <div style="margin-bottom: 4px;">
        <strong>${s.category}:</strong> ${s.items.map(i => i.name).join(', ')}
      </div>
    `).join('');

    const opt = {
      margin: 0,
      filename: `CV_Carlos_Urzola_${new Date().getFullYear()}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    try {
      await html2pdf().set(opt).from(template).save();
    } catch (err) {
      console.error('Error generating PDF:', err);
    }
  }));
}

function initScrollReveal() {
  const obs = new IntersectionObserver(
    es => es.forEach(e => { if(e.isIntersecting) e.target.classList.add('visible'); }),
    { threshold: 0.07 }
  );
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-links a');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(s => { if(window.scrollY >= s.offsetTop - 100) current = s.id; });
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#'+current));
  }, { passive:true });
}
// ── CARRUSELES ────────────────────────────────────────────────
function initSliders() {
  ['methodology-grid'].forEach(id => {
    const track = document.getElementById(id);
    if (!track) return;
    track.classList.add('slider');
    const nav = document.createElement('div');
    nav.className = 'slider-nav';
    [['‹', -1, 'Anterior'], ['›', 1, 'Siguiente']].forEach(([txt, dir, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = txt;
      b.setAttribute('aria-label', label);
      b.onclick = () => track.scrollBy({ left: dir * (track.firstElementChild.offsetWidth + 16), behavior: 'smooth' });
      nav.appendChild(b);
    });
    track.before(nav);
    // las tarjetas fuera de la vista no deben quedarse transparentes
    track.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  });
}

// ── VÍDEO EN GRANDE ───────────────────────────────────────────
function initVideoModal() {
  const modal = document.createElement('dialog');
  modal.id = 'video-modal';
  modal.innerHTML = '<div class="modal-bar"><span></span><button type="button">Cerrar ✕</button></div><video controls loop muted playsinline></video>';
  document.body.appendChild(modal);
  const video = modal.querySelector('video');
  modal.querySelector('button').onclick = () => modal.close();
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
  modal.addEventListener('close', () => video.pause());
  document.querySelectorAll('.project-card').forEach(card => {
    const src = card.querySelector('.project-media');
    if (!src) return;
    card.classList.add('has-media');
    card.addEventListener('click', e => {
      if (e.target.closest('a')) return;
      modal.querySelector('span').textContent = card.querySelector('.project-title').textContent;
      video.src = src.getAttribute('src');
      modal.showModal();
      video.play();
    });
  });
}

// Carrusel circular: la tarjeta activa siempre queda en el centro
function initCarousel(id) {
  const track = document.getElementById(id);
  if (!track || !track.children.length) return;
  track.classList.add('carousel');
  const cards = [...track.children];
  const n = cards.length;
  let current = 0;

  const nav = document.createElement('div');
  nav.className = 'carousel-nav';
  nav.innerHTML = '<button type="button" aria-label="Anterior">‹</button><div class="dots"></div><button type="button" aria-label="Siguiente">›</button>';
  const [prev, next] = nav.querySelectorAll(':scope > button');
  const dots = cards.map((card, i) => {
    const d = document.createElement('button');
    d.type = 'button';
    d.className = 'dot';
    d.setAttribute('aria-label', `Tarjeta ${i + 1}`);
    d.onclick = () => go(i);
    nav.querySelector('.dots').appendChild(d);
    return d;
  });

  function go(i) {
    current = (i + n) % n;
    cards.forEach((c, k) => {
      const o = ((k - current + n + Math.floor(n / 2)) % n) - Math.floor(n / 2);
      c.style.setProperty('--o', o);
      c.classList.add('visible');
      c.classList.toggle('active', o === 0);
      c.classList.toggle('far', Math.abs(o) > 1);
      c.inert = Math.abs(o) > 1;
      dots[k].classList.toggle('active', o === 0);
    });
  }
  prev.onclick = () => go(current - 1);
  next.onclick = () => go(current + 1);

  // deslizar con el dedo o arrastrando
  let startX = null, dragged = false;
  track.addEventListener('pointerdown', e => { startX = e.clientX; dragged = false; });
  track.addEventListener('pointerup', e => {
    if (startX !== null && Math.abs(e.clientX - startX) > 40) {
      dragged = true;
      go(current + (e.clientX < startX ? 1 : -1));
    }
    startX = null;
  });
  // pulsar una tarjeta lateral la trae al centro; solo la central abre el detalle
  track.addEventListener('click', e => {
    const i = cards.findIndex(c => c.contains(e.target));
    if (dragged || (i >= 0 && i !== current)) {
      e.stopPropagation();
      e.preventDefault();
      if (!dragged) go(i);
    }
  }, true);

  track.after(nav);
  go(0);
}
