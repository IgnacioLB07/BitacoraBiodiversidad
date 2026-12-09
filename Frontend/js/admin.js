// js/admin.js — Panel de administración: tablas dinámicas con agregar, editar y eliminar (consume la API con fetch)
const API = 'http://localhost:5000/api';
const SESION = 'bitacora_usuario'; // misma sesión que usa la página principal

const $ = (id) => document.getElementById(id);

// Catálogos para mostrar nombres en lugar de ids y llenar los <select>
const cat = { especies: [], zonas: [], usuarios: [], roles: [], grupos: [], estados: [], habitats: [], provincias: [], avistamientos: [] };

const estado = { pestana: 'avistamientos', registros: [], editandoId: null, eliminarId: null };

// ---------------------------------------------------------------- Utilidades
async function api(ruta, opciones = {}) {
  const res = await fetch(API + ruta, {
    headers: { 'Content-Type': 'application/json' },
    ...opciones
  });
  const datos = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(datos.error || `Error ${res.status}`);
  return datos;
}

// Escapa texto antes de meterlo en el HTML de la tabla
function esc(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const nombre = (lista, id, campo = 'nombre') => (lista.find((x) => x._id === id) || {})[campo] || id || '—';
const fecha = (f) => (f ? new Date(f).toISOString().slice(0, 10) : '');
// Fecha de hoy en la hora local (no en UTC, que en la noche de Costa Rica ya es el día siguiente)
const hoy = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const enumOpciones = (lista) => () => lista.map((v) => ({ valor: v, texto: v.replace(/_/g, ' ') }));
// Un avistamiento se muestra como "Especie · fecha · zona"
const nombreAvistamiento = (id) => {
  const a = cat.avistamientos.find((x) => x._id === id);
  return a ? `${nombre(cat.especies, a.especieId, 'nombreComun')} · ${fecha(a.fecha)} · ${nombre(cat.zonas, a.zonaId)}` : (id || '—');
};
const opcionesAvistamientos = () => cat.avistamientos.map((a) => ({ valor: a._id, texto: nombreAvistamiento(a._id) }));
const opciones = (lista, campo = 'nombre') => lista.map((x) => ({ valor: x._id, texto: x[campo] }));

const BADGE = { pendiente: 'text-bg-warning', confirmado: 'text-bg-success', corregido: 'text-bg-primary' };
const badge = (e) => `<span class="badge ${BADGE[e] || 'text-bg-secondary'}">${esc(e)}</span>`;

function aviso(texto, error = false) {
  const t = $('toast');
  t.classList.toggle('text-bg-danger', error);
  t.classList.toggle('text-bg-dark', !error);
  $('toastTexto').textContent = texto;
  bootstrap.Toast.getOrCreateInstance(t).show();
}

// ---------------------------------------------------------------- Configuración de cada colección
// columnas: lo que muestra la tabla · campos: lo que pide el formulario
// leer(doc) saca el valor del documento · escribir(body, valor) lo pone en el body que se manda a la API
const COLECCIONES = {
  avistamientos: {
    titulo: 'Avistamientos',
    singular: 'avistamiento',
    ruta: '/avistamientos',
    etiqueta: (d) => `${nombre(cat.especies, d.especieId, 'nombreComun')} (${fecha(d.fecha)})`,
    columnas: [
      { titulo: 'Fecha', html: (d) => fecha(d.fecha) },
      { titulo: 'Especie', html: (d) => esc(nombre(cat.especies, d.especieId, 'nombreComun')) },
      { titulo: 'Provincia', html: (d) => esc(d.division?.provincia || '—') },
      { titulo: 'Cantón', html: (d) => esc(d.division?.canton || '—') },
      { titulo: 'Zona', html: (d) => esc(nombre(cat.zonas, d.zonaId)) },
      { titulo: 'Observador', html: (d) => esc(nombre(cat.usuarios, d.usuarioId)) },
      { titulo: 'Estado', html: (d) => badge(d.estadoValidacion) }
    ],
    campos: [
      { id: 'usuarioId', label: 'Observador', tipo: 'select', opciones: () => opciones(cat.usuarios), requerido: true },
      { id: 'especieId', label: 'Especie', tipo: 'select', opciones: () => opciones(cat.especies, 'nombreComun'), requerido: true },
      { id: 'zonaId', label: 'Zona (define provincia y cantón)', tipo: 'select', opciones: () => opciones(cat.zonas), requerido: true },
      { id: 'fecha', label: 'Fecha', tipo: 'date', requerido: true, leer: (d) => fecha(d.fecha) },
      { id: 'lng', label: 'Longitud', tipo: 'number', requerido: true, leer: (d) => d.ubicacion?.coordinates?.[0],
        escribir: (b, v) => { b.ubicacion = { type: 'Point', coordinates: [Number(v), b.ubicacion?.coordinates?.[1]] }; } },
      { id: 'lat', label: 'Latitud', tipo: 'number', requerido: true, leer: (d) => d.ubicacion?.coordinates?.[1],
        escribir: (b, v) => { b.ubicacion.coordinates[1] = Number(v); } },
      { id: 'estadoValidacion', label: 'Estado', tipo: 'select', requerido: true,
        opciones: () => ['pendiente', 'confirmado', 'corregido'].map((e) => ({ valor: e, texto: e })) },
      { id: 'notas', label: 'Notas', tipo: 'textarea', ancho: 12 }
    ]
  },

  especies: {
    titulo: 'Especies',
    singular: 'especie',
    nuevo: 'Nueva especie',
    ruta: '/especies',
    etiqueta: (d) => d.nombreComun,
    columnas: [
      { titulo: 'Nombre común', html: (d) => `${esc(d.nombreComun)}<div class="text-cientifico">${esc(d.nombreCientifico)}</div>` },
      { titulo: 'Grupo', html: (d) => esc(nombre(cat.grupos, d.grupoId)) },
      { titulo: 'Conservación', html: (d) => esc(nombre(cat.estados, d.estadoConservacionId)) },
      { titulo: 'Hábitats', html: (d) => esc((d.habitatIds || []).map((h) => nombre(cat.habitats, h)).join(', ')) }
    ],
    campos: [
      { id: '_id', label: 'Id (opcional, ej. esp14)', tipo: 'text', soloCrear: true },
      { id: 'nombreComun', label: 'Nombre común', tipo: 'text', requerido: true },
      { id: 'nombreCientifico', label: 'Nombre científico', tipo: 'text', requerido: true },
      { id: 'grupoId', label: 'Grupo taxonómico', tipo: 'select', opciones: () => opciones(cat.grupos), requerido: true },
      { id: 'estadoConservacionId', label: 'Estado de conservación', tipo: 'select', opciones: () => opciones(cat.estados), requerido: true },
      { id: 'habitatIds', label: 'Hábitats (Ctrl + clic para varios)', tipo: 'multiselect', opciones: () => opciones(cat.habitats), ancho: 12 }
    ]
  },

  zonas: {
    titulo: 'Zonas',
    singular: 'zona',
    nuevo: 'Nueva zona',
    ruta: '/zonas',
    etiqueta: (d) => d.nombre,
    columnas: [
      { titulo: 'Nombre', html: (d) => esc(d.nombre) },
      { titulo: 'Tipo', html: (d) => esc((d.tipo || '').replace('_', ' ')) },
      { titulo: 'Provincia', html: (d) => esc(d.division?.provincia || '—') },
      { titulo: 'Cantón', html: (d) => esc(d.division?.canton || '—') },
      { titulo: 'Centro (lng, lat)', html: (d) => esc((d.centro?.coordinates || []).join(', ')) }
    ],
    campos: [
      { id: '_id', label: 'Id (opcional, ej. zon09)', tipo: 'text', soloCrear: true },
      { id: 'nombre', label: 'Nombre', tipo: 'text', requerido: true },
      { id: 'tipo', label: 'Tipo', tipo: 'select', requerido: true,
        opciones: () => ['parque_nacional', 'reserva', 'refugio', 'canton'].map((t) => ({ valor: t, texto: t.replace('_', ' ') })) },
      { id: 'provincia', label: 'Provincia', tipo: 'select', requerido: true,
        opciones: () => cat.provincias.map((p) => ({ valor: p.nombre, texto: p.nombre })),
        leer: (d) => d.division?.provincia, escribir: (b, v) => { b.division = { provincia: v }; } },
      { id: 'canton', label: 'Cantón', tipo: 'select', requerido: true, dependeDe: 'provincia',
        opciones: (prov) => ((cat.provincias.find((p) => p.nombre === prov) || {}).cantones || []).map((c) => ({ valor: c.nombre, texto: c.nombre })),
        leer: (d) => d.division?.canton, escribir: (b, v) => { b.division.canton = v; } },
      { id: 'lng', label: 'Longitud del centro', tipo: 'number', requerido: true, leer: (d) => d.centro?.coordinates?.[0],
        escribir: (b, v) => { b.centro = { type: 'Point', coordinates: [Number(v), null] }; } },
      { id: 'lat', label: 'Latitud del centro', tipo: 'number', requerido: true, leer: (d) => d.centro?.coordinates?.[1],
        escribir: (b, v) => { b.centro.coordinates[1] = Number(v); } }
    ]
  },

  usuarios: {
    titulo: 'Usuarios',
    singular: 'usuario',
    ruta: '/usuarios',
    etiqueta: (d) => d.nombre,
    columnas: [
      { titulo: 'Nombre', html: (d) => esc(d.nombre) },
      { titulo: 'Correo', html: (d) => esc(d.correo) },
      { titulo: 'Rol', html: (d) => esc(nombre(cat.roles, d.rolId)) },
      { titulo: 'Registro', html: (d) => fecha(d.fechaRegistro) },
      { titulo: 'Logros', html: (d) => (d.logros || []).length }
    ],
    campos: [
      { id: 'nombre', label: 'Nombre', tipo: 'text', requerido: true },
      { id: 'correo', label: 'Correo', tipo: 'email', requerido: true },
      { id: 'rolId', label: 'Rol', tipo: 'select', opciones: () => opciones(cat.roles), requerido: true },
      { id: 'contrasena', label: 'Contraseña (al editar, vacía = no cambia)', tipo: 'password', requeridoAlCrear: true, leer: () => '' }
    ]
  },
  // ---- Registros ligados a un avistamiento
  fotos: {
    titulo: 'Fotos',
    singular: 'foto',
    nuevo: 'Nueva foto',
    ruta: '/fotos',
    etiqueta: (d) => `la foto de ${nombreAvistamiento(d.avistamientoId)}`,
    columnas: [
      { titulo: 'Avistamiento', html: (d) => esc(nombreAvistamiento(d.avistamientoId)) },
      { titulo: 'Archivo', html: (d) => esc((d.url || '').startsWith('data:') ? 'imagen subida' : d.url) },
      { titulo: 'Formato', html: (d) => esc(d.formato) },
      { titulo: 'Peso (KB)', html: (d) => esc(d.pesoKb ?? '—') },
      { titulo: 'Subida', html: (d) => fecha(d.fechaSubida) }
    ],
    campos: [
      { id: 'avistamientoId', label: 'Avistamiento', tipo: 'select', opciones: opcionesAvistamientos, requerido: true, ancho: 12 },
      { id: 'url', label: 'URL de la imagen', tipo: 'text', requerido: true, ancho: 12 },
      { id: 'formato', label: 'Formato', tipo: 'select', opciones: enumOpciones(['jpg', 'jpeg', 'png', 'webp']), requerido: true },
      { id: 'pesoKb', label: 'Peso (KB)', tipo: 'number' },
      { id: 'fechaSubida', label: 'Fecha de subida', tipo: 'date', requerido: true, leer: (d) => fecha(d.fechaSubida) || hoy() }
    ]
  },

  comentarios: {
    titulo: 'Comentarios',
    singular: 'comentario',
    ruta: '/comentarios',
    etiqueta: (d) => `el comentario de ${nombre(cat.usuarios, d.usuarioId)}`,
    columnas: [
      { titulo: 'Fecha', html: (d) => fecha(d.fecha) },
      { titulo: 'Usuario', html: (d) => esc(nombre(cat.usuarios, d.usuarioId)) },
      { titulo: 'Comentario', html: (d) => esc(d.texto) },
      { titulo: 'Avistamiento', html: (d) => esc(nombreAvistamiento(d.avistamientoId)) }
    ],
    campos: [
      { id: 'avistamientoId', label: 'Avistamiento', tipo: 'select', opciones: opcionesAvistamientos, requerido: true, ancho: 12 },
      { id: 'usuarioId', label: 'Usuario', tipo: 'select', opciones: () => opciones(cat.usuarios), requerido: true },
      { id: 'fecha', label: 'Fecha', tipo: 'date', requerido: true, leer: (d) => fecha(d.fecha) || hoy() },
      { id: 'texto', label: 'Comentario (máx. 300 caracteres)', tipo: 'textarea', requerido: true, ancho: 12 }
    ]
  },

  validaciones: {
    titulo: 'Validaciones',
    singular: 'validación',
    nuevo: 'Nueva validación',
    ruta: '/validaciones',
    etiqueta: (d) => `la validación de ${nombreAvistamiento(d.avistamientoId)}`,
    columnas: [
      { titulo: 'Fecha', html: (d) => fecha(d.fecha) },
      { titulo: 'Avistamiento', html: (d) => esc(nombreAvistamiento(d.avistamientoId)) },
      { titulo: 'Experto', html: (d) => esc(nombre(cat.usuarios, d.expertoId)) },
      { titulo: 'Resultado', html: (d) => badge(d.resultado) },
      { titulo: 'Especie sugerida', html: (d) => esc(d.especieSugeridaId ? nombre(cat.especies, d.especieSugeridaId, 'nombreComun') : '—') }
    ],
    campos: [
      { id: 'avistamientoId', label: 'Avistamiento', tipo: 'select', opciones: opcionesAvistamientos, requerido: true, ancho: 12 },
      { id: 'expertoId', label: 'Experto', tipo: 'select', requerido: true,
        opciones: () => opciones(cat.usuarios.filter((u) => u.rolId === 'rol_exp')) },
      { id: 'resultado', label: 'Resultado', tipo: 'select', opciones: enumOpciones(['confirmado', 'corregido']), requerido: true },
      { id: 'especieSugeridaId', label: 'Especie sugerida (si se corrige)', tipo: 'select', opciones: () => opciones(cat.especies, 'nombreComun') },
      { id: 'fecha', label: 'Fecha', tipo: 'date', requerido: true, leer: (d) => fecha(d.fecha) || hoy() },
      { id: 'comentario', label: 'Comentario del experto', tipo: 'textarea', ancho: 12 }
    ]
  },

  // ---- Catálogos
  habitats: {
    titulo: 'Hábitats',
    singular: 'hábitat',
    ruta: '/habitats',
    etiqueta: (d) => d.nombre,
    columnas: [
      { titulo: 'Nombre', html: (d) => esc(d.nombre) },
      { titulo: 'Descripción', html: (d) => esc(d.descripcion) },
      { titulo: 'Especies', html: (d) => cat.especies.filter((e) => (e.habitatIds || []).includes(d._id)).length }
    ],
    campos: [
      { id: '_id', label: 'Id (opcional, ej. hab_paramo)', tipo: 'text', soloCrear: true },
      { id: 'nombre', label: 'Nombre', tipo: 'text', requerido: true },
      { id: 'descripcion', label: 'Descripción', tipo: 'textarea', ancho: 12 }
    ]
  },

  grupos: {
    titulo: 'Grupos taxonómicos',
    singular: 'grupo',
    ruta: '/grupos-taxonomicos',
    etiqueta: (d) => d.nombre,
    columnas: [
      { titulo: 'Nombre', html: (d) => esc(d.nombre) },
      { titulo: 'Descripción', html: (d) => esc(d.descripcion) },
      { titulo: 'Especies', html: (d) => cat.especies.filter((e) => e.grupoId === d._id).length }
    ],
    campos: [
      { id: '_id', label: 'Id (opcional, ej. grp_peces)', tipo: 'text', soloCrear: true },
      { id: 'nombre', label: 'Nombre', tipo: 'text', requerido: true },
      { id: 'descripcion', label: 'Descripción', tipo: 'textarea', ancho: 12 }
    ]
  },

  estados: {
    titulo: 'Estados de conservación',
    singular: 'estado',
    ruta: '/estados-conservacion',
    etiqueta: (d) => d.nombre,
    columnas: [
      { titulo: 'Orden', html: (d) => esc(d.orden) },
      { titulo: 'Código', html: (d) => `<span class="badge text-bg-secondary">${esc(d.codigo)}</span>` },
      { titulo: 'Nombre', html: (d) => esc(d.nombre) },
      { titulo: 'Especies', html: (d) => cat.especies.filter((e) => e.estadoConservacionId === d._id).length }
    ],
    campos: [
      { id: '_id', label: 'Id (opcional, ej. cons_ex)', tipo: 'text', soloCrear: true },
      { id: 'nombre', label: 'Nombre', tipo: 'text', requerido: true },
      { id: 'codigo', label: 'Código UICN', tipo: 'select', opciones: enumOpciones(['NE', 'LC', 'NT', 'VU', 'EN', 'CR']), requerido: true },
      { id: 'orden', label: 'Orden (0 = menos amenazado)', tipo: 'number', requerido: true }
    ]
  },

  division: {
    titulo: 'División territorial',
    singular: 'provincia',
    ruta: '/division-territorial',
    soloLectura: true, // catálogo oficial: solo se consulta
    etiqueta: (d) => d.nombre,
    columnas: [
      { titulo: 'Código', html: (d) => esc(d.codigo) },
      { titulo: 'Provincia', html: (d) => esc(d.nombre) },
      { titulo: 'Cantones', html: (d) => (d.cantones || []).length },
      { titulo: 'Ejemplos', html: (d) => esc((d.cantones || []).slice(0, 4).map((c) => c.nombre).join(', ') + '…') }
    ],
    campos: []
  },

  // ---- Comunidad
  roles: {
    titulo: 'Roles',
    singular: 'rol',
    ruta: '/roles',
    etiqueta: (d) => d.nombre,
    columnas: [
      { titulo: 'Nombre', html: (d) => esc(d.nombre) },
      { titulo: 'Permisos', html: (d) => (d.permisos || []).map((p) => `<span class="badge text-bg-light border me-1">${esc(p.replace(/_/g, ' '))}</span>`).join('') },
      { titulo: 'Usuarios', html: (d) => cat.usuarios.filter((u) => u.rolId === d._id).length }
    ],
    campos: [
      { id: '_id', label: 'Id (opcional)', tipo: 'text', soloCrear: true },
      { id: 'nombre', label: 'Nombre', tipo: 'select', opciones: enumOpciones(['usuario', 'experto', 'admin']), requerido: true },
      { id: 'permisos', label: 'Permisos (Ctrl + clic para varios)', tipo: 'multiselect', ancho: 12,
        opciones: enumOpciones(['crear_avistamiento', 'validar_avistamiento', 'comentar', 'gestionar_usuarios', 'gestionar_catalogos', 'moderar']) }
    ]
  },

  logros: {
    titulo: 'Logros',
    singular: 'logro',
    ruta: '/logros',
    etiqueta: (d) => d.nombre,
    columnas: [
      { titulo: 'Nombre', html: (d) => esc(d.nombre) },
      { titulo: 'Descripción', html: (d) => esc(d.descripcion) },
      { titulo: 'Criterio', html: (d) => esc(`${(d.criterio?.campo || '').replace(/([A-Z])/g, ' $1').toLowerCase()} ≥ ${d.criterio?.minimo ?? '—'}`) },
      { titulo: 'Usuarios que lo tienen', html: (d) => cat.usuarios.filter((u) => (u.logros || []).some((l) => l.logroId === d._id)).length }
    ],
    campos: [
      { id: '_id', label: 'Id (opcional, ej. log05)', tipo: 'text', soloCrear: true },
      { id: 'nombre', label: 'Nombre', tipo: 'text', requerido: true },
      { id: 'descripcion', label: 'Descripción', tipo: 'text', requerido: true, ancho: 12 },
      { id: 'campo', label: 'Se gana al llegar a…', tipo: 'select', requerido: true,
        opciones: () => [['totalAvistamientos', 'avistamientos registrados'], ['zonasDistintas', 'zonas distintas'], ['totalComentarios', 'comentarios escritos']].map(([valor, texto]) => ({ valor, texto })),
        leer: (d) => d.criterio?.campo, escribir: (b, v) => { b.criterio = { campo: v }; } },
      { id: 'minimo', label: 'Cantidad mínima', tipo: 'number', requerido: true,
        leer: (d) => d.criterio?.minimo, escribir: (b, v) => { b.criterio.minimo = Number(v); } }
    ]
  }
};

// ---------------------------------------------------------------- Carga de datos
async function cargarCatalogos() {
  const [especies, zonas, usuarios, roles, grupos, estados, habitats, provincias, avistamientos] = await Promise.all([
    api('/especies'), api('/zonas'), api('/usuarios'), api('/roles'),
    api('/grupos-taxonomicos'), api('/estados-conservacion'), api('/habitats'), api('/division-territorial'), api('/avistamientos')
  ]);
  Object.assign(cat, { especies, zonas, usuarios, roles, grupos, estados, habitats, provincias, avistamientos });
}

// Avistamientos usa la búsqueda con filtros; las demás colecciones, el listado normal
async function cargarRegistros() {
  const conf = COLECCIONES[estado.pestana];
  if (estado.pestana === 'avistamientos') {
    const filtros = new URLSearchParams();
    if ($('fProvincia').value) filtros.set('provincia', $('fProvincia').value);
    if ($('fCanton').value) filtros.set('canton', $('fCanton').value);
    if ($('fEspecie').value) filtros.set('especieId', $('fEspecie').value);
    if ($('fEstado').value) filtros.set('estado', $('fEstado').value);
    estado.registros = await api(`/avistamientos/buscar?${filtros}`);
  } else {
    estado.registros = await api(conf.ruta);
  }
  pintarTabla();
}

async function recargarTodo() {
  await cargarCatalogos();
  pintarResumen();
  llenarFiltros();
  await cargarRegistros();
}

// ---------------------------------------------------------------- Pintar
async function pintarResumen() {
  const todos = await api('/avistamientos');
  const pendientes = todos.filter((a) => a.estadoValidacion === 'pendiente').length;
  // Cada tarjeta lleva a su tabla; "Por validar" abre Avistamientos filtrado por Pendiente
  const tarjetas = [
    { icono: 'bi-binoculars', numero: todos.length, texto: 'Avistamientos', ir: 'avistamientos' },
    { icono: 'bi-hourglass-split', numero: pendientes, texto: 'Por validar', ir: 'avistamientos', estado: 'pendiente' },
    { icono: 'bi-flower1', numero: cat.especies.length, texto: 'Especies', ir: 'especies' },
    { icono: 'bi-people', numero: cat.usuarios.length, texto: 'Usuarios', ir: 'usuarios' }
  ];
  $('resumen').innerHTML = tarjetas.map((t) => `
    <div class="col-6 col-lg-3">
      <button type="button" class="card shadow-sm tarjeta-resumen h-100 w-100 text-start" data-ir="${t.ir}" data-estado="${t.estado || ''}" title="Ver ${t.texto.toLowerCase()}">
        <div class="card-body d-flex align-items-center gap-3">
          <i class="bi ${t.icono} icono"></i>
          <div><div class="numero">${t.numero}</div><div class="text-muted small">${t.texto}</div></div>
          <i class="bi bi-chevron-right ms-auto text-muted"></i>
        </div>
      </button>
    </div>`).join('');
}

// Las 4 colecciones principales van como pestañas; las demás, en el menú "Más colecciones"
const PRINCIPALES = ['avistamientos', 'especies', 'zonas', 'usuarios'];
const GRUPOS_MAS = [
  { titulo: 'Registros', claves: ['fotos', 'comentarios', 'validaciones'] },
  { titulo: 'Catálogos', claves: ['habitats', 'grupos', 'estados', 'division'] },
  { titulo: 'Comunidad', claves: ['roles', 'logros'] }
];

function pintarPestanas() {
  const enMas = !PRINCIPALES.includes(estado.pestana);
  const pestanas = PRINCIPALES.map((clave) => `
    <li class="nav-item" role="presentation">
      <button class="nav-link ${clave === estado.pestana ? 'active' : ''}" data-pestana="${clave}" type="button" role="tab">${COLECCIONES[clave].titulo}</button>
    </li>`).join('');
  const menu = GRUPOS_MAS.map((g, i) => `
      ${i ? '<li><hr class="dropdown-divider" /></li>' : ''}
      <li><h6 class="dropdown-header">${g.titulo}</h6></li>
      ${g.claves.map((clave) => `<li><button class="dropdown-item ${clave === estado.pestana ? 'active' : ''}" data-pestana="${clave}" type="button">${COLECCIONES[clave].titulo}</button></li>`).join('')}`).join('');
  $('tabs').innerHTML = pestanas + `
    <li class="nav-item dropdown">
      <button class="nav-link dropdown-toggle ${enMas ? 'active' : ''}" data-bs-toggle="dropdown" type="button" aria-expanded="false">
        ${enMas ? COLECCIONES[estado.pestana].titulo : 'Más colecciones'}
      </button>
      <ul class="dropdown-menu">${menu}</ul>
    </li>`;
}

function pintarTabla() {
  const conf = COLECCIONES[estado.pestana];
  $('tablaHead').innerHTML = `<tr>${conf.columnas.map((c) => `<th>${c.titulo}</th>`).join('')}<th class="text-end">Acciones</th></tr>`;
  $('tablaBody').innerHTML = estado.registros.length
    ? estado.registros.map((d) => `
        <tr>
          ${conf.columnas.map((c) => `<td>${c.html(d)}</td>`).join('')}
          <td class="acciones text-end">${conf.soloLectura ? '<span class="text-muted small">solo lectura</span>' : `
            <button class="btn btn-sm btn-outline-primary" data-editar="${esc(d._id)}" title="Editar"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-sm btn-outline-danger" data-eliminar="${esc(d._id)}" title="Eliminar"><i class="bi bi-trash"></i></button>`}
          </td>
        </tr>`).join('')
    : `<tr><td colspan="${conf.columnas.length + 1}" class="text-center text-muted py-4">No hay registros con esos filtros.</td></tr>`;
  $('contador').textContent = `${estado.registros.length} ${estado.registros.length === 1 ? 'registro' : 'registros'}`;
  $('btnNuevoTexto').textContent = conf.nuevo || `Nuevo ${conf.singular}`;
  $('filtros').classList.toggle('invisible', estado.pestana !== 'avistamientos');
  $('btnNuevo').classList.toggle('d-none', Boolean(conf.soloLectura));
}

function llenarSelect(select, lista, textoVacio) {
  const actual = select.value;
  select.innerHTML = `<option value="">${textoVacio}</option>` +
    lista.map((o) => `<option value="${esc(o.valor)}">${esc(o.texto)}</option>`).join('');
  select.value = lista.some((o) => o.valor === actual) ? actual : '';
}

function llenarFiltros() {
  llenarSelect($('fProvincia'), cat.provincias.map((p) => ({ valor: p.nombre, texto: p.nombre })), 'Todas');
  llenarSelect($('fEspecie'), opciones(cat.especies, 'nombreComun'), 'Todas');
  llenarCantonesFiltro();
}

function llenarCantonesFiltro() {
  const prov = cat.provincias.find((p) => p.nombre === $('fProvincia').value);
  llenarSelect($('fCanton'), prov ? prov.cantones.map((c) => ({ valor: c.nombre, texto: c.nombre })) : [], 'Todos');
  $('fCanton').disabled = !prov;
}

// ---------------------------------------------------------------- Formulario (agregar / editar)
function controlHTML(campo, valor) {
  const req = campo.requerido ? 'required' : '';
  const v = esc(valor ?? '');
  switch (campo.tipo) {
    case 'textarea':
      return `<textarea class="form-control" id="c_${campo.id}" rows="3" ${req}>${v}</textarea>`;
    case 'select':
    case 'multiselect': {
      const multiple = campo.tipo === 'multiselect' ? 'multiple size="5"' : '';
      return `<select class="form-select" id="c_${campo.id}" ${multiple} ${req}></select>`;
    }
    default:
      return `<input type="${campo.tipo}" class="form-control" id="c_${campo.id}" value="${v}" ${campo.tipo === 'number' ? 'step="any"' : ''} ${req} />`;
  }
}

function opcionesDe(campo, form) {
  const padre = campo.dependeDe ? $(`c_${campo.dependeDe}`)?.value : undefined;
  return campo.opciones(padre, form);
}

function llenarOpcionesCampo(campo, valor) {
  const select = $(`c_${campo.id}`);
  const lista = opcionesDe(campo);
  const seleccion = [].concat(valor ?? []);
  select.innerHTML = (campo.tipo === 'select' ? '<option value="">Seleccione…</option>' : '') +
    lista.map((o) => `<option value="${esc(o.valor)}" ${seleccion.includes(o.valor) ? 'selected' : ''}>${esc(o.texto)}</option>`).join('');
}

function abrirFormulario(id = null) {
  const conf = COLECCIONES[estado.pestana];
  const doc = id ? estado.registros.find((r) => r._id === id) : {};
  estado.editandoId = id;
  $('modalTitulo').textContent = id ? `Editar ${conf.singular}` : (conf.nuevo || `Nuevo ${conf.singular}`);
  $('formError').classList.add('d-none');
  $('formRegistro').classList.remove('was-validated');

  const campos = conf.campos.filter((c) => !(c.soloCrear && id));
  $('camposForm').innerHTML = campos.map((c) => {
    const valor = c.leer ? c.leer(doc) : doc[c.id];
    const requerido = c.requerido || (c.requeridoAlCrear && !id);
    return `<div class="col-md-${c.ancho || 6}">
      <label class="form-label" for="c_${c.id}">${c.label}${requerido ? ' <span class="text-danger">*</span>' : ''}</label>
      ${controlHTML({ ...c, requerido }, c.tipo.includes('select') ? '' : valor)}
    </div>`;
  }).join('');

  // Los <select> se llenan después, porque algunos dependen de otro (cantón depende de provincia)
  campos.filter((c) => c.tipo.includes('select')).forEach((c) => llenarOpcionesCampo(c, c.leer ? c.leer(doc) : doc[c.id]));
  campos.filter((c) => c.dependeDe).forEach((c) => {
    $(`c_${c.dependeDe}`).addEventListener('change', () => llenarOpcionesCampo(c, ''));
  });

  // Avistamientos: al elegir la zona se proponen sus coordenadas
  if (estado.pestana === 'avistamientos') {
    $('c_zonaId').addEventListener('change', (e) => {
      const zona = cat.zonas.find((z) => z._id === e.target.value);
      if (zona?.centro?.coordinates) {
        $('c_lng').value = zona.centro.coordinates[0];
        $('c_lat').value = zona.centro.coordinates[1];
      }
    });
  }

  bootstrap.Modal.getOrCreateInstance($('modalForm')).show();
}

function leerFormulario() {
  const conf = COLECCIONES[estado.pestana];
  const body = {};
  conf.campos.filter((c) => !(c.soloCrear && estado.editandoId)).forEach((c) => {
    const control = $(`c_${c.id}`);
    let valor = c.tipo === 'multiselect' ? [...control.selectedOptions].map((o) => o.value) : control.value.trim();
    if (valor === '' && !c.requerido && !c.escribir) return;      // campo opcional vacío: no se manda
    if (c.id === 'contrasena' && valor === '') return;             // al editar, contraseña vacía = no cambia
    if (c.escribir) c.escribir(body, valor);
    else body[c.id] = valor;
  });
  return body;
}

async function guardar(e) {
  e.preventDefault();
  const form = $('formRegistro');
  if (!form.checkValidity()) {
    form.classList.add('was-validated');
    return;
  }
  const conf = COLECCIONES[estado.pestana];
  const body = leerFormulario();
  $('btnGuardar').disabled = true;
  try {
    if (estado.editandoId) {
      await api(`${conf.ruta}/${encodeURIComponent(estado.editandoId)}`, { method: 'PUT', body: JSON.stringify(body) });
      aviso('Registro actualizado');
    } else {
      await api(conf.ruta, { method: 'POST', body: JSON.stringify(body) });
      aviso('Registro agregado');
    }
    bootstrap.Modal.getInstance($('modalForm')).hide();
    form.classList.remove('was-validated');
    await recargarTodo();
  } catch (err) {
    $('formError').textContent = err.message;
    $('formError').classList.remove('d-none');
  } finally {
    $('btnGuardar').disabled = false;
  }
}

// ---------------------------------------------------------------- Eliminar
function pedirEliminar(id) {
  const conf = COLECCIONES[estado.pestana];
  if (estado.pestana === 'usuarios' && id === usuarioActual()?._id) {
    aviso('No puedes eliminar tu propia cuenta mientras estás en el panel', true);
    return;
  }
  const doc = estado.registros.find((r) => r._id === id);
  estado.eliminarId = id;
  $('eliminarNombre').textContent = conf.etiqueta(doc);
  bootstrap.Modal.getOrCreateInstance($('modalEliminar')).show();
}

async function eliminar() {
  const conf = COLECCIONES[estado.pestana];
  try {
    await api(`${conf.ruta}/${encodeURIComponent(estado.eliminarId)}`, { method: 'DELETE' });
    bootstrap.Modal.getInstance($('modalEliminar')).hide();
    aviso('Registro eliminado');
    await recargarTodo();
  } catch (err) {
    aviso(err.message, true);
  }
}

// ---------------------------------------------------------------- Sesión (solo rol admin)
function usuarioActual() {
  try { return JSON.parse(localStorage.getItem(SESION) || 'null'); } catch { return null; }
}

async function mostrarSegunSesion() {
  const u = usuarioActual();
  const esAdmin = u && u.rolId === 'rol_admin';
  $('vistaLogin').classList.toggle('d-none', esAdmin);
  $('vistaPanel').classList.toggle('d-none', !esAdmin);
  $('btnSalir').classList.toggle('d-none', !esAdmin);
  $('adminNombre').classList.toggle('d-none', !esAdmin);
  if (esAdmin) {
    $('adminNombre').textContent = u.nombre;
    pintarPestanas();
    try {
      await recargarTodo();
    } catch (err) {
      aviso(`No se pudo cargar la información: ${err.message}`, true);
    }
  }
}

async function login(e) {
  e.preventDefault();
  $('loginError').classList.add('d-none');
  try {
    const u = await api('/usuarios/login', {
      method: 'POST',
      body: JSON.stringify({ correo: $('loginCorreo').value.trim(), contrasena: $('loginPass').value })
    });
    if (u.rolId !== 'rol_admin') throw new Error('Esta cuenta no tiene rol de administrador');
    localStorage.setItem(SESION, JSON.stringify(u));
    $('formLogin').reset();
    mostrarSegunSesion();
  } catch (err) {
    $('loginError').textContent = err.message;
    $('loginError').classList.remove('d-none');
  }
}

// ---------------------------------------------------------------- Eventos
document.addEventListener('DOMContentLoaded', () => {
  $('formLogin').addEventListener('submit', login);
  $('btnSalir').addEventListener('click', () => { localStorage.removeItem(SESION); mostrarSegunSesion(); });
  $('formRegistro').addEventListener('submit', guardar);
  $('btnConfirmarEliminar').addEventListener('click', eliminar);
  $('btnNuevo').addEventListener('click', () => abrirFormulario());

  $('resumen').addEventListener('click', (e) => {
    const t = e.target.closest('[data-ir]');
    if (!t) return;
    estado.pestana = t.dataset.ir;
    if (estado.pestana === 'avistamientos') {
      ['fProvincia', 'fEspecie'].forEach((id) => { $(id).value = ''; });
      llenarCantonesFiltro();
      $('fEstado').value = t.dataset.estado; // "pendiente" para "Por validar", vacío para el resto
    }
    pintarPestanas();
    cargarRegistros().catch((err) => aviso(err.message, true));
    $('tabs').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  $('tabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pestana]');
    if (!b) return;
    estado.pestana = b.dataset.pestana;
    pintarPestanas();
    cargarRegistros().catch((err) => aviso(err.message, true));
  });

  $('tablaBody').addEventListener('click', (e) => {
    const editar = e.target.closest('[data-editar]');
    const borrar = e.target.closest('[data-eliminar]');
    if (editar) abrirFormulario(editar.dataset.editar);
    if (borrar) pedirEliminar(borrar.dataset.eliminar);
  });

  $('fProvincia').addEventListener('change', () => { llenarCantonesFiltro(); cargarRegistros(); });
  ['fCanton', 'fEspecie', 'fEstado'].forEach((id) => $(id).addEventListener('change', () => cargarRegistros()));
  $('btnLimpiar').addEventListener('click', () => {
    ['fProvincia', 'fEspecie', 'fEstado'].forEach((id) => { $(id).value = ''; });
    llenarCantonesFiltro();
    cargarRegistros();
  });

  mostrarSegunSesion();
});
