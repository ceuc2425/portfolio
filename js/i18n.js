// Idioma ES/EN. El español es la fuente; data/en.json traduce texto a texto.
const LANG = new URLSearchParams(location.search).get('lang') || localStorage.getItem('lang') || 'es';
document.documentElement.lang = LANG;
const dict = LANG === 'en' ? fetch('data/en.json').then(r => r.json()) : Promise.resolve(null);

const PATTERNS = [
  [/^Ver (\d+) experiencias adicionales$/, 'View $1 more positions'],
  [/^Ver otros estudios y certificados \((\d+)\)$/, 'View other studies and certificates ($1)'],
  [/^(\d+) competencias · ver detalle$/, '$1 skills · view details'],
  [/^Tarjeta (\d+)$/, 'Card $1'],
  [/^Ver en grande el vídeo de (.*)$/, 'Enlarge the video of $1'],
  [/^(\d{4}) \(En curso\)$/, '$1 (In progress)'],
  [/^Viajes: (.*), Traslado: (.*)$/, 'Travel: $1, Relocation: $2'],
];

function translateText(t, d) {
  const key = t.trim();
  if (!key) return t;
  let out = d[key];
  if (out === undefined) {
    const p = PATTERNS.find(([re]) => re.test(key));
    if (p) out = key.replace(p[0], p[1]);
  }
  return out === undefined ? t : t.replace(key, () => out);
}

// traduce en el sitio todas las cadenas de los datos
async function translateData(obj) {
  const d = await dict;
  if (!d) return obj;
  (function walk(o) {
    for (const k in o) {
      if (typeof o[k] === 'string') o[k] = translateText(o[k], d);
      else if (o[k] && typeof o[k] === 'object') walk(o[k]);
    }
  })(obj);
  return obj;
}

// traduce el texto fijo de la página y pone el botón de idioma
async function translatePage() {
  const d = await dict;
  if (d) {
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = tw.nextNode());) n.nodeValue = translateText(n.nodeValue, d);
    document.querySelectorAll('[aria-label]').forEach(el => el.setAttribute('aria-label', translateText(el.getAttribute('aria-label'), d)));
    document.querySelectorAll('a[href="Carlos_Urzola_CV_2026.pdf"]').forEach(a => {
      a.href = 'Carlos_Urzola_CV_2026_EN.pdf';
      a.download = 'Carlos_Urzola_Resume_2026.pdf';
    });
  }
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'lang-toggle';
  b.textContent = LANG === 'en' ? 'ES' : 'EN';
  b.setAttribute('aria-label', LANG === 'en' ? 'Ver en español' : 'View in English');
  b.onclick = () => {
    localStorage.setItem('lang', LANG === 'en' ? 'es' : 'en');
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    location.replace(url);
  };
  document.body.appendChild(b);
}
