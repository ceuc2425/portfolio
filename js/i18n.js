// Idioma ES/EN. El español es la fuente; data/en.json traduce texto a texto.
let lang = new URLSearchParams(location.search).get('lang') || localStorage.getItem('lang') || 'es';
let dict = null;
const dictReady = fetch('data/en.json').then(r => r.json()).then(d => { dict = d; }).catch(err => console.error('en.json:', err));
const originals = new WeakMap(); // nodo o elemento → texto en español y texto puesto

const PATTERNS = [
  [/^Ver (\d+) experiencias adicionales$/, 'View $1 more positions'],
  [/^Ver otros estudios y certificados \((\d+)\)$/, 'View other studies and certificates ($1)'],
  [/^(\d+) competencias · ver detalle$/, '$1 skills · view details'],
  [/^Tarjeta (\d+)$/, 'Card $1'],
  [/^Ver en grande el vídeo de (.*)$/, 'Enlarge the video of $1'],
  [/^(\d{4}) \(En curso\)$/, '$1 (In progress)'],
];

function translateText(t) {
  const key = t.trim();
  if (!key) return t;
  let out = dict[key];
  if (out === undefined) {
    const p = PATTERNS.find(([re]) => re.test(key));
    if (p) out = key.replace(p[0], p[1]);
  }
  if (out === undefined) {
    // textos compuestos: "empresa · sector", "título - centro", "SENA (2022)", "Proyecto:"
    const sep = [' · ', ' - '].find(s => key.includes(s));
    const paren = key.match(/^(.+) \((.+)\)$/);
    if (sep) out = key.split(sep).map(translateText).join(sep);
    else if (paren) out = `${translateText(paren[1])} (${translateText(paren[2])})`;
    else if (key.endsWith(':')) out = translateText(key.slice(0, -1)) + ':';
  }
  return out === undefined ? t : t.replace(key, () => out);
}

// aplica el idioma a un valor, recordando el original en español
function localize(holder, slot, value, set) {
  const slots = originals.get(holder) || {};
  originals.set(holder, slots);
  if (!slots[slot] || slots[slot].shown !== value) slots[slot] = { es: value, shown: value };
  const next = lang === 'en' ? translateText(slots[slot].es) : slots[slot].es;
  slots[slot].shown = next;
  if (next !== value) set(next);
}

function localizeTree(root) {
  if (root.nodeType === Node.TEXT_NODE) {
    localize(root, 'text', root.nodeValue, v => { root.nodeValue = v; });
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE || root.closest('script, style, .lang-toggle')) return;
  const label = root.getAttribute('aria-label');
  if (label) localize(root, 'label', label, v => root.setAttribute('aria-label', v));
  root.childNodes.forEach(localizeTree);
}

function localizeLinks() {
  document.querySelectorAll('a[href^="Carlos_Urzola_CV_2026"]').forEach(a => {
    a.setAttribute('href', lang === 'en' ? 'Carlos_Urzola_CV_2026_EN.pdf' : 'Carlos_Urzola_CV_2026.pdf');
    a.setAttribute('download', lang === 'en' ? 'Carlos_Urzola_Resume_2026.pdf' : 'CV_Carlos_Urzola_2026.pdf');
  });
}

// traduce la página, vigila lo que se crea después y pone el botón de idioma
async function translatePage() {
  await dictReady;
  if (!dict) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'lang-toggle';
  const apply = () => {
    document.documentElement.lang = lang;
    b.textContent = lang === 'en' ? 'ES' : 'EN';
    b.setAttribute('aria-label', lang === 'en' ? 'Ver en español' : 'View in English');
    localizeTree(document.body);
    localizeLinks();
  };
  b.onclick = () => {
    lang = lang === 'en' ? 'es' : 'en';
    localStorage.setItem('lang', lang);
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
    apply();
  };
  document.body.appendChild(b);
  apply();
  new MutationObserver(changes => changes.forEach(c => {
    if (c.type === 'characterData') localizeTree(c.target);
    else c.addedNodes.forEach(localizeTree);
  })).observe(document.body, { childList: true, subtree: true, characterData: true });
}
