// js/landing.js — página de inicio: contadores, mapa por provincias y tarjetas de especies (datos en vivo de la API)
const API = 'http://localhost:5000/api';
const $ = (id) => document.getElementById(id);

// Fotos de Wikimedia Commons (licencias libres, con crédito). La clave es el _id de la especie en la BD.
const FOTOS = {
  esp01: { url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Red-eyed_tree_frog_in_Costa_Rica_01.jpg/960px-Red-eyed_tree_frog_in_Costa_Rica_01.jpg',
           autor: 'Bernard Gagnon', licencia: 'CC0', pagina: 'https://commons.wikimedia.org/wiki/File:Red-eyed_tree_frog_in_Costa_Rica_01.jpg' },
  esp02: { url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Resplendent_quetzal_in_Costa_Rica_01.jpg/960px-Resplendent_quetzal_in_Costa_Rica_01.jpg',
           autor: 'Bernard Gagnon', licencia: 'CC0', pagina: 'https://commons.wikimedia.org/wiki/File:Resplendent_quetzal_in_Costa_Rica_01.jpg' },
  esp03: { url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Scarlet_Macaws_at_Uvita_Beach%2C_Costa_Rica_01.jpg/960px-Scarlet_Macaws_at_Uvita_Beach%2C_Costa_Rica_01.jpg',
           autor: 'Satdeep Gill', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Scarlet_Macaws_at_Uvita_Beach,_Costa_Rica_01.jpg' },
  esp05: { url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/03/Brown-throated_sloth_%28Bradypus_variegatus%29_female.jpg/960px-Brown-throated_sloth_%28Bradypus_variegatus%29_female.jpg',
           autor: 'Charles J. Sharp', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Brown-throated_sloth_(Bradypus_variegatus)_female.jpg' },
  esp07: { url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Baird%27s_tapir_mother_with_baby_%2892151%29.jpg/960px-Baird%27s_tapir_mother_with_baby_%2892151%29.jpg',
           autor: 'Rhododendrites', licencia: 'CC BY-SA 4.0', pagina: "https://commons.wikimedia.org/wiki/File:Baird's_tapir_mother_with_baby_(92151).jpg" },
  esp09: { url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Lepidochelys_olivacea.jpg/960px-Lepidochelys_olivacea.jpg',
           autor: 'Bernard Gagnon', licencia: 'CC BY-SA 3.0', pagina: 'https://commons.wikimedia.org/wiki/File:Lepidochelys_olivacea.jpg' }
};

// Color de cada estado de conservación (código UICN)
const COLOR_ESTADO = {
  NE: ['#F1EFE8', '#444441'], LC: ['#EAF3DE', '#27500A'], NT: ['#E1F5EE', '#085041'],
  VU: ['#FAEEDA', '#633806'], EN: ['#FAECE7', '#712B13'], CR: ['#FCEBEB', '#791F1F']
};

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

async function api(ruta) {
  const res = await fetch(API + ruta);
  if (!res.ok) throw new Error(`Error ${res.status}`);
  return res.json();
}

// ---------------------------------------------------------------- Contadores (suben desde 0 al verse en pantalla)
function animarContador(el, fin) {
  const pasos = 40;
  let i = 0;
  const t = setInterval(() => {
    i++;
    el.textContent = Math.round((fin * i) / pasos);
    if (i >= pasos) clearInterval(t);
  }, 25);
}

function pintarContadores(valores) {
  const elementos = document.querySelectorAll('[data-contador]');
  const arrancar = (el) => animarContador(el, valores[el.dataset.contador] ?? 0);
  if (!('IntersectionObserver' in window)) return elementos.forEach(arrancar);
  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => { if (e.isIntersecting) { arrancar(e.target); obs.unobserve(e.target); } });
  }, { threshold: 0.5 });
  elementos.forEach((el) => obs.observe(el));
}

// ---------------------------------------------------------------- Mapa por provincias
const colorProvincia = (n) => (n >= 6 ? '#0F6E56' : n >= 3 ? '#1D9E75' : n >= 1 ? '#9FE1CB' : '#D3D1C7');

function mostrarResumen(p) {
  $('ppAyuda').textContent = 'Haz clic para ver el detalle por cantón';
  $('ppNombre').textContent = p.provincia;
  $('ppResumen').textContent = p.totalAvistamientos
    ? `${plural(p.totalAvistamientos, 'avistamiento', 'avistamientos')} · ${plural(p.especiesDistintas, 'especie', 'especies')} · ${plural(p.cantonesConActividad, 'cantón', 'cantones')} con actividad`
    : 'Todavía no hay avistamientos aquí. ¡Sé la primera persona en registrar uno!';
}

async function mostrarCantones(p, elemento) {
  document.querySelectorAll('.prov.activa').forEach((x) => x.classList.remove('activa'));
  elemento.classList.add('activa');
  mostrarResumen(p);
  const lista = $('ppCantones');
  if (!p.totalAvistamientos) { lista.innerHTML = ''; return; }
  lista.innerHTML = '<li class="text-secondary">Cargando cantones…</li>';
  try {
    const cantones = await api(`/avistamientos/reporte/provincias/${encodeURIComponent(p.provincia)}`);
    lista.innerHTML = cantones.map((c) => `<li><span>${esc(c.canton)}</span><strong>${plural(c.totalAvistamientos, 'avistamiento', 'avistamientos')}</strong></li>`).join('');
  } catch {
    lista.innerHTML = '<li class="text-danger">No se pudo cargar el detalle.</li>';
  }
}

async function pintarMapa(reporte, totales) {
  const svg = await (await fetch('img/mapa-cr.svg')).text();
  $('contenedorMapa').innerHTML = svg;
  const porNombre = Object.fromEntries(reporte.map((p) => [p.provincia, p]));
  const resumenPais = () => {
    $('ppAyuda').textContent = 'Pasa el mouse por una provincia';
    $('ppNombre').textContent = 'Costa Rica';
    $('ppResumen').textContent = `${plural(totales.avistamientos, 'avistamiento', 'avistamientos')} en ${plural(totales.provincias, 'provincia', 'provincias')}`;
  };
  resumenPais();

  document.querySelectorAll('#contenedorMapa .prov').forEach((el) => {
    const p = porNombre[el.dataset.provincia] || { provincia: el.dataset.provincia, totalAvistamientos: 0, especiesDistintas: 0, cantonesConActividad: 0 };
    el.style.fill = colorProvincia(p.totalAvistamientos);
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `${p.provincia}: ${plural(p.totalAvistamientos, 'avistamiento', 'avistamientos')}`);
    el.addEventListener('mouseenter', () => mostrarResumen(p));
    el.addEventListener('focus', () => mostrarResumen(p));
    el.addEventListener('click', () => mostrarCantones(p, el));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mostrarCantones(p, el); } });
  });
  $('contenedorMapa').addEventListener('mouseleave', () => { if (!document.querySelector('.prov.activa')) resumenPais(); });
}

// ---------------------------------------------------------------- Tarjetas de especies
function pintarEspecies(especies, estados, avistamientos) {
  const conFoto = especies.filter((e) => FOTOS[e._id]);
  $('tarjetasEspecies').innerHTML = conFoto.map((e) => {
    const foto = FOTOS[e._id];
    const estado = estados.find((s) => s._id === e.estadoConservacionId) || {};
    const [fondo, texto] = COLOR_ESTADO[estado.codigo] || COLOR_ESTADO.NE;
    const provincias = [...new Set(avistamientos.filter((a) => a.especieId === e._id && a.division).map((a) => a.division.provincia))];
    return `
      <div class="col-sm-6 col-lg-4">
        <div class="tarjeta-especie" tabindex="0" aria-label="${esc(e.nombreComun)}">
          <div class="interior">
            <div class="cara frente">
              <img src="${esc(foto.url)}" alt="${esc(e.nombreComun)}" loading="lazy" />
              <div class="nombre">${esc(e.nombreComun)}</div>
            </div>
            <div class="cara reverso">
              <h3 class="h5 mb-0">${esc(e.nombreComun)}</h3>
              <p class="fst-italic text-secondary mb-2">${esc(e.nombreCientifico)}</p>
              <span class="estado mb-3" style="background:${fondo};color:${texto}">${esc(estado.codigo || 'NE')} · ${esc(estado.nombre || 'No evaluado')}</span>
              <p class="small mb-0"><i class="bi bi-geo-alt"></i> ${provincias.length ? `Vista en ${esc(provincias.join(', '))}` : 'Aún sin avistamientos registrados'}</p>
              <p class="credito mb-0">Foto: <a href="${esc(foto.pagina)}" target="_blank" rel="noopener">${esc(foto.autor)}</a> · ${esc(foto.licencia)}</p>
            </div>
          </div>
        </div>
      </div>`;
  }).join('');

  // En pantallas táctiles no hay "hover": un toque voltea la tarjeta
  document.querySelectorAll('.tarjeta-especie').forEach((t) => {
    t.addEventListener('click', (e) => { if (!e.target.closest('a')) t.classList.toggle('volteada'); });
    t.addEventListener('keydown', (e) => { if (e.key === 'Enter') t.classList.toggle('volteada'); });
  });

  $('creditosFotos').innerHTML = 'Fotos de especies: Wikimedia Commons — ' +
    conFoto.map((e) => `<a href="${esc(FOTOS[e._id].pagina)}" target="_blank" rel="noopener">${esc(e.nombreComun)}</a> (${esc(FOTOS[e._id].autor)}, ${esc(FOTOS[e._id].licencia)})`).join(' · ') + '.';
}

// ---------------------------------------------------------------- Inicio
async function iniciar() {
  try {
    const [avistamientos, especies, usuarios, estados, reporte] = await Promise.all([
      api('/avistamientos'), api('/especies'), api('/usuarios'), api('/estados-conservacion'), api('/avistamientos/reporte/provincias')
    ]);
    const totales = {
      avistamientos: avistamientos.length,
      especies: especies.length,
      provincias: reporte.filter((p) => p.totalAvistamientos > 0).length,
      observadores: usuarios.length
    };
    pintarContadores(totales);
    pintarEspecies(especies, estados, avistamientos);
    await pintarMapa(reporte, totales);
  } catch (err) {
    console.error(err);
    document.querySelectorAll('[data-contador]').forEach((el) => { el.textContent = '—'; });
    $('ppResumen').textContent = 'No se pudo conectar con la base de datos. Revisa que la API esté corriendo.';
  }
}

document.addEventListener('DOMContentLoaded', iniciar);
