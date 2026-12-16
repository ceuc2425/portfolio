// Ventana para elegir formato e idioma al descargar el CV
document.addEventListener('click', e => {
  if (!e.target.closest('.cv-download-btn')) return;
  e.preventDefault();
  let modal = document.getElementById('cv-modal');
  if (!modal) {
    const link = (file, name, label) => `<a href="${file}" download="${name}" lang="${label === 'English' ? 'en' : 'es'}">↓ ${label}</a>`;
    modal = document.createElement('dialog');
    modal.id = 'cv-modal';
    modal.innerHTML = `
      <h3>Descargar CV</h3>
      <div><strong>Con foto</strong><small>Barra lateral, una página</small>
        <p>${link('Carlos_Urzola_CV_2026_diseno.pdf', 'CV_Carlos_Urzola.pdf', 'Español')}${link('Carlos_Urzola_CV_2026_design_EN.pdf', 'Resume_Carlos_Urzola.pdf', 'English')}</p></div>
      <div><strong>Sin foto</strong><small>El mismo diseño, sin fotografía</small>
        <p>${link('Carlos_Urzola_CV_2026_sin_foto.pdf', 'CV_Carlos_Urzola.pdf', 'Español')}${link('Carlos_Urzola_CV_2026_no_photo_EN.pdf', 'Resume_Carlos_Urzola.pdf', 'English')}</p></div>
      <div><strong>ATS</strong><small>Texto simple, para portales de empleo</small>
        <p>${link('Carlos_Urzola_CV_2026.pdf', 'CV_Carlos_Urzola_ATS.pdf', 'Español')}${link('Carlos_Urzola_CV_2026_EN.pdf', 'Resume_Carlos_Urzola_ATS.pdf', 'English')}</p></div>
      <button type="button">Cerrar ✕</button>`;
    document.body.appendChild(modal);
    modal.querySelector('button').onclick = () => modal.close();
    modal.addEventListener('click', ev => { if (ev.target === modal) modal.close(); });
  }
  modal.showModal();
});

const cvStyle = document.createElement('style');
cvStyle.textContent = `
#cv-modal{max-height:92vh;margin:auto;width:min(420px,92vw);border:0;border-radius:18px;padding:1.5rem;background:#fff;color:#18181b;font-family:inherit;text-align:left}
#cv-modal::backdrop{background:rgba(0,0,0,.7)}
#cv-modal h3{font-size:1.25rem;margin:0 0 1rem}
#cv-modal div{border:1px solid #e4e4e7;border-radius:12px;padding:.9rem 1rem;margin-bottom:.8rem}
#cv-modal strong{display:block}
#cv-modal small{display:block;color:#71717a;margin-bottom:.6rem}
#cv-modal p{display:flex;gap:.5rem;margin:0}
#cv-modal a{flex:1;text-align:center;background:#2563eb;color:#fff;text-decoration:none;border-radius:8px;padding:.6rem;font-weight:700}
#cv-modal button{width:100%;background:none;border:1px solid #d4d4d8;border-radius:8px;padding:.55rem;cursor:pointer;color:inherit}`;
document.head.appendChild(cvStyle);

// Estadísticas (GoatCounter, sin cookies): descargas de CV y clics en WhatsApp
document.addEventListener('click', e => {
  const a = e.target.closest('a[href$=".pdf"], a[href*="wa.me/"]');
  if (!a || a.matches('.cv-download-btn') || !window.goatcounter || !window.goatcounter.count) return;
  const href = a.getAttribute('href');
  const path = href.includes('wa.me/') ? 'clic-whatsapp' : 'descarga-' + href.split('/').pop();
  window.goatcounter.count({ path, title: path, event: true });
});
