const API_BASE = 'http://localhost:5000/api';

const state = {
  avistamientos: [],
  fotos: [],
  validaciones: [],
  comentarios: [],
  especies: [],
  usuarios: [],
  zonas: [],
  grupos: [],
  habitats: [],
  estadosConservacion: [],
  logros: [],
  usuarioActual: JSON.parse(localStorage.getItem('bitacora_usuario') || 'null'),
  filtroEstado: 'todos',
  busqueda: '',
  avistamientoActivoId: null,
  heroFotoIndex: 0
};

const $ = (id) => document.getElementById(id);

function showToast(msg, isError = false) {
  const toast = $('toast');
  toast.textContent = msg;
  toast.className = `toast${isError ? ' error' : ''}`;
  setTimeout(() => toast.classList.add('hidden'), 3200);
}

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Error HTTP ${res.status}`);
  }
  return data;
}

function getEspecie(id) {
  return state.especies.find((e) => e._id === id);
}

function getUsuario(id) {
  return state.usuarios.find((u) => u._id === id);
}

function getZona(id) {
  return state.zonas.find((z) => z._id === id);
}

function getGrupo(id) {
  return state.grupos.find((g) => g._id === id);
}

function getHabitat(id) {
  return state.habitats.find((h) => h._id === id);
}

function getEstadoConservacion(id) {
  return state.estadosConservacion.find((e) => e._id === id);
}

function getLogro(id) {
  return state.logros.find((l) => l._id === id);
}

function getGrupoIcono(grupoId) {
  const mapa = {
    grp_aves: 'bird',
    grp_anfibios: 'droplets',
    grp_reptiles: 'turtle',
    grp_mamiferos: 'paw-print',
    grp_insectos: 'bug',
    grp_plantas: 'sprout',
    grp_hongos: 'flower-2'
  };
  return mapa[grupoId] || 'leaf';
}

function formatFecha(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('es-CR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

function obtenerFormatoArchivo(file) {
  const mapa = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
  return mapa[file.type] || 'jpg';
}

function leerArchivoComoBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        dataUrl: reader.result,
        formato: obtenerFormatoArchivo(file),
        pesoKb: Math.max(1, Math.round(file.size / 1024))
      });
    };
    reader.onerror = () => reject(new Error('No se pudo leer el archivo'));
    reader.readAsDataURL(file);
  });
}

async function cargarDatos() {
  try {
    const [
      avistamientos,
      fotos,
      validaciones,
      comentarios,
      especies,
      usuarios,
      zonas,
      grupos,
      habitats,
      estadosConservacion,
      logros
    ] = await Promise.all([
      apiFetch('/avistamientos'),
      apiFetch('/fotos'),
      apiFetch('/validaciones'),
      apiFetch('/comentarios'),
      apiFetch('/especies'),
      apiFetch('/usuarios'),
      apiFetch('/zonas'),
      apiFetch('/grupos-taxonomicos'),
      apiFetch('/habitats'),
      apiFetch('/estados-conservacion'),
      apiFetch('/logros')
    ]);
    state.avistamientos = avistamientos;
    state.fotos = fotos;
    state.validaciones = validaciones;
    state.comentarios = comentarios;
    state.especies = especies;
    state.usuarios = usuarios;
    state.zonas = zonas;
    state.grupos = grupos;
    state.habitats = habitats;
    state.estadosConservacion = estadosConservacion;
    state.logros = logros;

    poblarSelectores();
    actualizarEstadoCuentaUI();
    renderStats();
    renderAvistamientos();
    renderActividad();

    if (state.avistamientoActivoId && state.avistamientos.some((a) => a._id === state.avistamientoActivoId)) {
      renderDetalle(state.avistamientoActivoId);
    }
  } catch (err) {
    showToast(`Error al cargar datos: ${err.message}`, true);
  }
}

function poblarSelectores() {
  const optEspecies = state.especies
    .map((e) => `<option value="${e._id}">${e.nombreComun} (${e.nombreCientifico})</option>`)
    .join('');

  $('newEspecie').innerHTML = optEspecies;
  $('valEspecieSugerida').innerHTML = optEspecies;

  $('newZona').innerHTML = state.zonas
    .map((z) => `<option value="${z._id}">${z.nombre}</option>`)
    .join('');
}

function esExpertoOAdmin(usuario) {
  return Boolean(usuario && (usuario.rolId === 'rol_exp' || usuario.rolId === 'rol_admin'));
}

function guardarSesion(usuario) {
  state.usuarioActual = usuario;
  if (usuario) {
    localStorage.setItem('bitacora_usuario', JSON.stringify(usuario));
  } else {
    localStorage.removeItem('bitacora_usuario');
  }
  actualizarEstadoCuentaUI();
}

function actualizarEstadoCuentaUI() {
  const u = state.usuarioActual;
  const btn = $('btnCuenta');
  const label = $('userLabel');

  if (u) {
    btn.classList.add('logged-in');
    label.textContent = u.nombre.split(' ')[0];
    label.classList.remove('hidden');
    $('vistaLogueado').classList.remove('hidden');
    $('vistaAuth').classList.add('hidden');
    $('perfilNombre').textContent = u.nombre;
    $('perfilCorreo').textContent = u.correo;
    $('perfilRol').textContent = u.rolId.replace('rol_', '');
    const logrosUsuario = (u.logros || [])
      .map((item) => {
        const l = getLogro(item.logroId);
        return `<span class="logro-chip" title="${l?.descripcion || ''}"><i data-lucide="award"></i> ${l?.nombre || item.logroId}</span>`;
      })
      .join('');
    $('perfilLogros').innerHTML = logrosUsuario || '<span class="muted">Sin logros desbloqueados aún.</span>';
  } else {
    btn.classList.remove('logged-in');
    label.textContent = '';
    label.classList.add('hidden');
    $('vistaLogueado').classList.add('hidden');
    $('vistaAuth').classList.remove('hidden');
  }

  const logueado = Boolean(u);
  $('formFoto').classList.toggle('hidden', !logueado);
  $('gateFoto').classList.toggle('hidden', logueado);

  $('formComentario').classList.toggle('hidden', !logueado);
  $('gateComentario').classList.toggle('hidden', logueado);

  const puedeValidar = esExpertoOAdmin(u);
  $('formValidacion').classList.toggle('hidden', !puedeValidar);
  $('gateValidacion').classList.toggle('hidden', puedeValidar);
  if (!logueado) {
    $('gateValidacionMsg').textContent = 'Inicia sesión con una cuenta de experto para validar.';
    $('btnGateValLogin').classList.remove('hidden');
  } else if (!puedeValidar) {
    $('gateValidacionMsg').textContent = 'Solo los usuarios con rol experto o admin pueden emitir validaciones.';
    $('btnGateValLogin').classList.add('hidden');
  }

  if (typeof gestionarAccesoAdmin === 'function') {
    gestionarAccesoAdmin(u);
  }

  if (state.avistamientoActivoId && state.avistamientos.some((a) => a._id === state.avistamientoActivoId)) {
    renderDetalle(state.avistamientoActivoId);
  }
}

function gestionarAccesoAdmin(usuario = typeof state !== 'undefined' ? state.usuarioActual : null) {
  const btn = document.getElementById('btnIrAdmin');
  if (!btn) return;

  if (!btn.dataset.adminBound) {
    btn.dataset.adminBound = '1';
    btn.addEventListener('click', () => {
      const actual = typeof state !== 'undefined' ? state.usuarioActual : null;
      if (!actual) return;
      window.location.href = './admin.html';
    });
  }

  const rol = String(usuario?.rolId || usuario?.rol || '').toLowerCase();
  const esAdmin = Boolean(usuario && (usuario.rolId === 'rol_admin' || rol === 'rol_admin' || rol === 'admin'));
  btn.classList.toggle('hidden', !esAdmin);
}

function exigirLogin(mensaje = 'Inicia sesión o crea una cuenta para continuar') {
  if (state.usuarioActual) return true;
  showToast(mensaje, true);
  $('modalCuenta').classList.remove('hidden');
  return false;
}

function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

function renderStats() {
  $('countTodos').textContent = state.avistamientos.length;
  $('countConfirmados').textContent = state.avistamientos.filter((a) => a.estadoValidacion === 'confirmado').length;
  $('countPendientes').textContent = state.avistamientos.filter((a) => a.estadoValidacion === 'pendiente').length;
  $('countCorregidos').textContent = state.avistamientos.filter((a) => a.estadoValidacion === 'corregido').length;
  $('statFotosBadge').innerHTML = `<i data-lucide="camera"></i> ${state.fotos.length} fotos`;
  $('statValidacionesBadge').innerHTML = `<i data-lucide="check-circle-2"></i> ${state.validaciones.length} revisiones`;
  refreshIcons();
}

function renderAvistamientos() {
  const grid = $('gridAvistamientos');
  const term = state.busqueda.trim().toLowerCase();

  const filtrados = state.avistamientos.filter((a) => {
    if (state.filtroEstado !== 'todos' && a.estadoValidacion !== state.filtroEstado) return false;
    if (!term) return true;

    const esp = getEspecie(a.especieId);
    const usr = getUsuario(a.usuarioId);
    const zona = getZona(a.zonaId);
    const grupo = getGrupo(esp?.grupoId);
    const texto = [esp?.nombreComun, esp?.nombreCientifico, usr?.nombre, zona?.nombre, grupo?.nombre, a.zonaId, a.notas]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return texto.includes(term);
  });

  if (!filtrados.length) {
    grid.innerHTML = `<div class="empty-state">No hay avistamientos que coincidan con tu búsqueda.</div>`;
    return;
  }

  grid.innerHTML = filtrados
    .map((a) => {
      const esp = getEspecie(a.especieId);
      const iconoGrupo = getGrupoIcono(esp?.grupoId);
      const fotosAvi = state.fotos.filter((f) => f.avistamientoId === a._id);
      const portada = fotosAvi[0];

      const fallbackHtml = `<div class="botanical-cover ${esp?.grupoId || ''}"><div class="cover-emblem"><i data-lucide="${iconoGrupo}"></i></div><span class="cover-caption">${portada ? 'Imagen local pendiente' : 'Sin fotografía'}</span></div>`;

      const mediaHtml = portada
        ? `<img src="${portada.url}" alt="${esp?.nombreComun || 'Avistamiento'}" onerror="this.outerHTML='${fallbackHtml.replace(/"/g, '&quot;')}'; if(window.lucide) lucide.createIcons();" />`
        : fallbackHtml;

      return `
        <article class="card" data-id="${a._id}">
          <div class="card-media">
            ${mediaHtml}
            <span class="card-pill-top status-${a.estadoValidacion}"><span class="status-dot"></span>${a.estadoValidacion}</span>
            <span class="card-photo-pill"><i data-lucide="camera"></i> ${fotosAvi.length}</span>
          </div>
          <div class="card-info">
            <h3 class="card-title">${esp?.nombreComun || a.especieId}</h3>
            <p class="card-sub">${esp?.nombreCientifico || a.zonaId}</p>
          </div>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('click', () => abrirDetalle(card.dataset.id));
  });
  refreshIcons();
}

function renderActividad() {
  const highlights = $('vlogHighlights');
  const list = $('listaActividad');

  if (!state.avistamientos.length) {
    highlights.innerHTML = '';
    list.innerHTML = `<div class="empty-state">Aún no hay actividad registrada.</div>`;
    return;
  }

  const validacionesTop = state.validaciones.slice(0, 3);
  const trendingHtml = validacionesTop.length
    ? `
      <article class="vlog-card" style="cursor:default">
        <div class="vlog-trending-head">
          <i data-lucide="sparkles"></i>
          <span>Últimas revisiones</span>
        </div>
        <div class="vlog-trending-list">
          ${validacionesTop
            .map((v, i) => {
              const avi = state.avistamientos.find((a) => a._id === v.avistamientoId);
              const esp = getEspecie(avi?.especieId);
              const exp = getUsuario(v.expertoId);
              return `
                <div class="vlog-trending-item" data-id="${v.avistamientoId}">
                  <span class="vlog-rank">0${i + 1}</span>
                  <div>
                    <strong>${esp?.nombreComun || 'Avistamiento'} · ${v.resultado}</strong>
                    <span>${exp?.nombre || v.expertoId} — ${v.comentario || 'Revisado'}</span>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </article>
    `
    : '';

  const c = state.comentarios[0];
  let quoteHtml = '';
  if (c) {
    const autor = getUsuario(c.usuarioId);
    const aviCom = state.avistamientos.find((item) => item._id === c.avistamientoId);
    const espCom = getEspecie(aviCom?.especieId);
    quoteHtml = `
      <article class="vlog-card vlog-quote" data-id="${c.avistamientoId}">
        <div class="vlog-quote-icon"><i data-lucide="quote"></i></div>
        <p class="vlog-quote-text">“${c.texto}”</p>
        <div class="vlog-quote-divider"></div>
        <p class="vlog-author">${autor?.nombre || c.usuarioId}${espCom ? ` · ${espCom.nombreComun}` : ''}</p>
      </article>
    `;
  }

  highlights.innerHTML = `${trendingHtml}${quoteHtml}`;

  list.innerHTML = state.avistamientos
    .slice(0, 9)
    .map((a) => {
      const esp = getEspecie(a.especieId);
      const usr = getUsuario(a.usuarioId);
      const zona = getZona(a.zonaId);
      const iconoGrupo = getGrupoIcono(esp?.grupoId);
      const fotosAvi = state.fotos.filter((f) => f.avistamientoId === a._id);
      const comAvi = state.comentarios.filter((item) => item.avistamientoId === a._id);
      const portada = fotosAvi[0];

      const fallbackHtml = `<div class="botanical-cover"><div class="cover-emblem"><i data-lucide="${iconoGrupo}"></i></div><span class="cover-caption">${portada ? 'Imagen local' : 'Sin foto'}</span></div>`;
      const mediaHtml = portada
        ? `<img src="${portada.url}" alt="${esp?.nombreComun || ''}" onerror="this.outerHTML='${fallbackHtml.replace(/"/g, '&quot;')}'; if(window.lucide) lucide.createIcons();" />`
        : fallbackHtml;

      return `
        <article class="vlog-card" data-id="${a._id}">
          <div class="vlog-card-top">
            <i data-lucide="calendar"></i>
            <span>${formatFecha(a.fecha)} — ${zona?.nombre || a.zonaId}</span>
          </div>
          <div class="vlog-card-body">
            <div class="vlog-media">${mediaHtml}</div>
            <h3 class="vlog-title">${esp?.nombreComun || a.especieId}</h3>
            <p class="vlog-author">${usr?.nombre || a.usuarioId}</p>
            <p class="vlog-excerpt">${a.notas || 'Registro de campo en la bitácora.'}</p>
            <div class="vlog-footer">
              <span class="vlog-chip"><i data-lucide="camera"></i> ${fotosAvi.length}</span>
              <span class="vlog-chip"><i data-lucide="message-square"></i> ${comAvi.length}</span>
              <span class="vlog-chip">${a.estadoValidacion}</span>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  highlights.querySelectorAll('[data-id]').forEach((el) => {
    el.addEventListener('click', () => abrirDetalle(el.dataset.id));
  });
  list.querySelectorAll('[data-id]').forEach((el) => {
    el.addEventListener('click', () => abrirDetalle(el.dataset.id));
  });
  refreshIcons();
}

function abrirDetalle(id) {
  state.avistamientoActivoId = id;
  state.heroFotoIndex = 0;
  renderDetalle(id);
  $('modalDetalle').classList.remove('hidden');
}

function renderHeroFoto(fotosAvi) {
  const img = $('detalleHeroImg');
  const placeholder = $('detalleHeroPlaceholder');
  const dots = $('heroDots');

  if (!fotosAvi.length) {
    img.classList.add('hidden');
    placeholder.classList.remove('hidden');
    $('detalleHeroUrl').textContent = 'Sin fotografía registrada';
    dots.innerHTML = '';
    return;
  }

  const idx = Math.min(state.heroFotoIndex, fotosAvi.length - 1);
  const actual = fotosAvi[idx];

  placeholder.classList.add('hidden');
  img.classList.remove('hidden');
  img.src = actual.url;
  img.onerror = () => {
    img.classList.add('hidden');
    placeholder.classList.remove('hidden');
    $('detalleHeroUrl').textContent = actual.url;
  };

  dots.innerHTML = fotosAvi.length > 1
    ? fotosAvi.map((_, i) => `<span class="hero-dot ${i === idx ? 'active' : ''}" data-dot="${i}"></span>`).join('')
    : '';

  dots.querySelectorAll('[data-dot]').forEach((dot) => {
    dot.addEventListener('click', () => {
      state.heroFotoIndex = Number(dot.dataset.dot);
      renderHeroFoto(fotosAvi);
    });
  });
}

function renderDetalle(id) {
  const a = state.avistamientos.find((item) => item._id === id);
  if (!a) return;

  const esp = getEspecie(a.especieId);
  const usr = getUsuario(a.usuarioId);
  const zona = getZona(a.zonaId);
  const grupo = getGrupo(esp?.grupoId);
  const estadoUicn = getEstadoConservacion(esp?.estadoConservacionId);
  const habitatsNombres = (esp?.habitatIds || []).map((hid) => getHabitat(hid)?.nombre).filter(Boolean);
  const fotosAvi = state.fotos.filter((f) => f.avistamientoId === id);

  renderHeroFoto(fotosAvi);

  const badge = $('detalleBadge');
  badge.textContent = a.estadoValidacion;
  badge.className = `hero-status-pill badge-${a.estadoValidacion}`;

  $('detalleSubtitulo').textContent = esp ? esp.nombreCientifico : '';
  $('detalleTitulo').textContent = esp ? esp.nombreComun : a.especieId;
  $('detalleTags').innerHTML = [
    grupo ? `<span class="detail-tag">${grupo.nombre}</span>` : '',
    estadoUicn ? `<span class="detail-tag">${estadoUicn.codigo} · ${estadoUicn.nombre}</span>` : '',
    ...habitatsNombres.map((h) => `<span class="detail-tag">${h}</span>`)
  ].join('');
  $('detalleZona').textContent = zona ? zona.nombre : a.zonaId;
  $('detalleNotas').textContent = a.notas || 'Sin notas descriptivas.';
  $('detalleEstadoText').textContent = a.estadoValidacion;
  $('detalleUsuario').textContent = usr ? usr.nombre : a.usuarioId;
  $('detalleFecha').textContent = formatFecha(a.fecha);
  const coords = a.ubicacion?.coordinates;
  $('detalleCoords').textContent = coords ? `${coords[1]}, ${coords[0]}` : '—';

  const logueado = Boolean(state.usuarioActual);
  const puedeValidar = esExpertoOAdmin(state.usuarioActual);

  $('detalleFotosCount').textContent = fotosAvi.length;
  $('listaFotos').innerHTML = fotosAvi.length
    ? fotosAvi
        .map(
          (f) => `
          <div class="foto-item">
            <div class="foto-thumb">
              <img src="${f.url}" alt="Foto ${f.formato}" onerror="this.outerHTML='<div class=\\'media-placeholder\\'><i data-lucide=\\'image\\'></i><span>${f.formato.toUpperCase()}</span></div>'; if(window.lucide) lucide.createIcons();" />
            </div>
            <div class="foto-meta">
              <span>${f.formato.toUpperCase()}${f.pesoKb ? ` · ${f.pesoKb}KB` : ''}</span>
              ${logueado ? `<button class="btn-delete" data-del-foto="${f._id}" title="Eliminar"><i data-lucide="x"></i></button>` : ''}
            </div>
          </div>
        `
        )
        .join('')
    : '<p class="muted">Aún no hay fotos para este avistamiento.</p>';

  $('listaFotos').querySelectorAll('[data-del-foto]').forEach((btn) => {
    btn.addEventListener('click', () => eliminarFoto(btn.dataset.delFoto));
  });

  const valAvi = state.validaciones.filter((v) => v.avistamientoId === id);
  $('detalleValidacionesCount').textContent = valAvi.length;
  $('listaValidaciones').innerHTML = valAvi.length
    ? valAvi
        .map((v) => {
          const exp = getUsuario(v.expertoId);
          const sug = v.especieSugeridaId ? getEspecie(v.especieSugeridaId) : null;
          return `
            <div class="timeline-item">
              <div class="timeline-top">
                <strong>${exp ? exp.nombre : v.expertoId}</strong>
                <div>
                  <span class="hero-status-pill badge-${v.resultado}" style="position:static">${v.resultado}</span>
                  ${puedeValidar ? `<button class="btn-delete" data-del-val="${v._id}" title="Eliminar"><i data-lucide="x"></i></button>` : ''}
                </div>
              </div>
              ${sug ? `<p style="margin:4px 0"><strong>Especie sugerida:</strong> ${sug.nombreComun}</p>` : ''}
              <p style="margin:4px 0">${v.comentario || 'Sin comentario'}</p>
              <span class="muted">${formatFecha(v.fecha)}</span>
            </div>
          `;
        })
        .join('')
    : '<p class="muted">Sin validaciones de expertos todavía.</p>';

  $('listaValidaciones').querySelectorAll('[data-del-val]').forEach((btn) => {
    btn.addEventListener('click', () => eliminarValidacion(btn.dataset.delVal));
  });

  const comAvi = state.comentarios.filter((c) => c.avistamientoId === id);
  $('detalleComentariosCount').textContent = comAvi.length;
  $('listaComentarios').innerHTML = comAvi.length
    ? comAvi
        .map((c) => {
          const autor = getUsuario(c.usuarioId);
          return `
            <div class="timeline-item">
              <div class="timeline-top">
                <strong>${autor ? autor.nombre : c.usuarioId}</strong>
                <span class="muted">${formatFecha(c.fecha)}</span>
              </div>
              <p style="margin:2px 0">${c.texto}</p>
            </div>
          `;
        })
        .join('')
    : '<p class="muted">Sin comentarios todavía.</p>';

  refreshIcons();
}

async function eliminarFoto(id) {
  try {
    await apiFetch(`/fotos/${id}`, { method: 'DELETE' });
    showToast('Foto eliminada');
    await cargarDatos();
  } catch (err) {
    showToast(err.message, true);
  }
}

async function eliminarValidacion(id) {
  try {
    await apiFetch(`/validaciones/${id}`, { method: 'DELETE' });
    showToast('Validación eliminada');
    await cargarDatos();
  } catch (err) {
    showToast(err.message, true);
  }
}

function initEventos() {
  document.querySelectorAll('.view-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.view-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const esActividad = tab.dataset.view === 'actividad';
      $('vistaCatalogo').classList.toggle('hidden', esActividad);
      $('vistaActividad').classList.toggle('hidden', !esActividad);
    });
  });

  document.querySelectorAll('.pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      state.filtroEstado = pill.dataset.estado;
      renderAvistamientos();
    });
  });

  $('inputBuscar').addEventListener('input', (e) => {
    state.busqueda = e.target.value;
    renderAvistamientos();
  });

  document.querySelectorAll('.nav-btn[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn[data-nav]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const tabCatalogo = document.querySelector('.view-tab[data-view="catalogo"]');
      if (tabCatalogo) tabCatalogo.click();
      const target = btn.dataset.nav === 'pendientes' ? 'pendiente' : 'todos';
      const pill = document.querySelector(`.pill[data-estado="${target}"]`);
      if (pill) pill.click();
    });
  });

  document.querySelectorAll('.sheet-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.sheet-tab').forEach((t) => t.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.add('hidden'));
      tab.classList.add('active');
      $(tab.dataset.tab).classList.remove('hidden');
    });
  });

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.close;
      $(id).classList.add('hidden');
      if (id === 'modalDetalle') state.avistamientoActivoId = null;
    });
  });

  const abrirNuevo = () => {
    if (!exigirLogin('Inicia sesión o crea una cuenta para registrar avistamientos')) return;
    $('newFecha').value = new Date().toISOString().slice(0, 10);
    $('newPreviewImg').classList.add('hidden');
    $('newPreviewLabel').classList.remove('hidden');
    $('modalNuevo').classList.remove('hidden');
  };
  $('btnNuevoAvistamiento').addEventListener('click', abrirNuevo);
  $('btnHeaderNuevo').addEventListener('click', abrirNuevo);

  $('btnCuenta').addEventListener('click', () => {
    $('modalCuenta').classList.remove('hidden');
  });

  document.querySelectorAll('[data-open-cuenta]').forEach((btn) => {
    btn.addEventListener('click', () => {
      $('modalCuenta').classList.remove('hidden');
    });
  });

  document.querySelectorAll('[data-auth-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('[data-auth-tab]').forEach((t) => t.classList.remove('active'));
      document.querySelectorAll('.auth-panel').forEach((p) => p.classList.add('hidden'));
      tab.classList.add('active');
      $(tab.dataset.authTab).classList.remove('hidden');
    });
  });

  $('panelLogin').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const usuario = await apiFetch('/usuarios/login', {
        method: 'POST',
        body: JSON.stringify({
          correo: $('loginCorreo').value.trim(),
          contrasena: $('loginPass').value
        })
      });
      guardarSesion(usuario);
      $('panelLogin').reset();
      $('modalCuenta').classList.add('hidden');
      showToast(`Bienvenido, ${usuario.nombre}`);
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $('panelRegistro').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const usuario = await apiFetch('/usuarios', {
        method: 'POST',
        body: JSON.stringify({
          nombre: $('regNombre').value.trim(),
          correo: $('regCorreo').value.trim(),
          contrasena: $('regPass').value,
          rolId: $('regRol').value
        })
      });
      guardarSesion(usuario);
      $('panelRegistro').reset();
      $('modalCuenta').classList.add('hidden');
      showToast(`Cuenta creada. ¡Hola, ${usuario.nombre}!`);
      await cargarDatos();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $('btnCerrarSesion').addEventListener('click', () => {
    guardarSesion(null);
    $('modalCuenta').classList.add('hidden');
    showToast('Sesión cerrada');
  });

  $('newZona').addEventListener('change', (e) => {
    const z = getZona(e.target.value);
    if (z?.centro?.coordinates) {
      $('newLng').value = z.centro.coordinates[0];
      $('newLat').value = z.centro.coordinates[1];
    }
  });

  $('valResultado').addEventListener('change', (e) => {
    $('grupoEspecieSugerida').classList.toggle('hidden', e.target.value !== 'corregido');
  });

  $('fotoArchivo').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    $('fotoFormato').value = obtenerFormatoArchivo(file);
    $('fotoPeso').value = Math.max(1, Math.round(file.size / 1024));
  });

  $('newFotoArchivo').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    $('newFotoFormato').value = obtenerFormatoArchivo(file);
    const { dataUrl } = await leerArchivoComoBase64(file);
    $('newPreviewImg').src = dataUrl;
    $('newPreviewImg').classList.remove('hidden');
    $('newPreviewLabel').classList.add('hidden');
  });

  $('formFoto').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.avistamientoActivoId || !exigirLogin('Inicia sesión para subir fotos')) return;

    const archivo = $('fotoArchivo').files[0];
    let url = $('fotoUrl').value.trim();
    let formato = $('fotoFormato').value;
    let pesoKb = $('fotoPeso').value !== '' ? Number($('fotoPeso').value) : undefined;

    try {
      if (archivo) {
        const serializada = await leerArchivoComoBase64(archivo);
        url = serializada.dataUrl;
        formato = serializada.formato;
        if (pesoKb === undefined) pesoKb = serializada.pesoKb;
      }

      if (!url) {
        showToast('Selecciona una imagen o pega una URL', true);
        return;
      }

      await apiFetch('/fotos', {
        method: 'POST',
        body: JSON.stringify({
          avistamientoId: state.avistamientoActivoId,
          url,
          formato,
          ...(pesoKb !== undefined ? { pesoKb } : {})
        })
      });

      $('formFoto').reset();
      showToast('Foto agregada');
      await cargarDatos();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $('formValidacion').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.avistamientoActivoId || !exigirLogin('Inicia sesión para validar')) return;
    const resultado = $('valResultado').value;
    try {
      await apiFetch('/validaciones', {
        method: 'POST',
        body: JSON.stringify({
          avistamientoId: state.avistamientoActivoId,
          expertoId: state.usuarioActual._id,
          resultado,
          especieSugeridaId: resultado === 'corregido' ? $('valEspecieSugerida').value : null,
          comentario: $('valComentario').value.trim()
        })
      });
      $('valComentario').value = '';
      showToast('Validación registrada');
      await cargarDatos();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $('formComentario').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.avistamientoActivoId || !exigirLogin('Inicia sesión para comentar')) return;
    try {
      await apiFetch('/comentarios', {
        method: 'POST',
        body: JSON.stringify({
          avistamientoId: state.avistamientoActivoId,
          usuarioId: state.usuarioActual._id,
          texto: $('comTexto').value.trim(),
          fecha: new Date().toISOString()
        })
      });
      $('comTexto').value = '';
      showToast('Comentario publicado');
      await cargarDatos();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $('formNuevoAvistamiento').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!exigirLogin('Inicia sesión para registrar avistamientos')) return;
    try {
      const creado = await apiFetch('/avistamientos', {
        method: 'POST',
        body: JSON.stringify({
          usuarioId: state.usuarioActual._id,
          especieId: $('newEspecie').value,
          zonaId: $('newZona').value.trim(),
          ubicacion: {
            type: 'Point',
            coordinates: [Number($('newLng').value), Number($('newLat').value)]
          },
          fecha: $('newFecha').value,
          notas: $('newNotas').value.trim(),
          estadoValidacion: 'pendiente'
        })
      });

      const archivo = $('newFotoArchivo').files[0];
      const fotoUrl = $('newFotoUrl').value.trim();

      if (archivo) {
        const serializada = await leerArchivoComoBase64(archivo);
        await apiFetch('/fotos', {
          method: 'POST',
          body: JSON.stringify({
            avistamientoId: creado._id,
            url: serializada.dataUrl,
            formato: serializada.formato,
            pesoKb: serializada.pesoKb
          })
        });
      } else if (fotoUrl) {
        await apiFetch('/fotos', {
          method: 'POST',
          body: JSON.stringify({
            avistamientoId: creado._id,
            url: fotoUrl,
            formato: $('newFotoFormato').value
          })
        });
      }

      $('formNuevoAvistamiento').reset();
      $('modalNuevo').classList.add('hidden');
      showToast('Avistamiento registrado');
      await cargarDatos();
    } catch (err) {
      showToast(err.message, true);
    }
  });
}

initEventos();
actualizarEstadoCuentaUI();
refreshIcons();
cargarDatos();

// Enlaces desde la landing: explorar.html?cuenta=registro | ?cuenta=login | ?nuevo=1
(function abrirDesdeLanding() {
  const params = new URLSearchParams(location.search);
  const cuenta = params.get('cuenta');
  if (cuenta) {
    $('btnCuenta').click();
    document.querySelector(`[data-auth-tab="${cuenta === 'registro' ? 'panelRegistro' : 'panelLogin'}"]`)?.click();
  }
  if (params.get('nuevo')) $('btnHeaderNuevo').click();
})();
