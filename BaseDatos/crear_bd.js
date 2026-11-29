// BaseDatos/crear_bd.js
// Crea la base BitacoraBiodiversidad con sus 12 colecciones, validators, índices y datos iniciales.
// Ejecutar desde CMD:  mongosh --file BaseDatos/crear_bd.js
// ¡OJO! Borra la base completa y la vuelve a crear (se puede correr las veces que haga falta).

const bd = db.getSiblingDB("BitacoraBiodiversidad");
bd.dropDatabase();

// Helper: crea la colección con su validator ($jsonSchema)
function crear(nombre, required, properties) {
  bd.createCollection(nombre, {
    validator: { $jsonSchema: { bsonType: "object", required: required, properties: properties } },
    validationLevel: "strict",
    validationAction: "error"
  });
}

// Se usa "number" (no "double") para que acepte tanto 10 como 10.5
const punto = {
  bsonType: "object",
  required: ["type", "coordinates"],
  properties: {
    type: { enum: ["Point"] },
    coordinates: { bsonType: "array", minItems: 2, maxItems: 2, items: { bsonType: "number" } } // [longitud, latitud]
  }
};

// ---------------------------------------------------------------- 1. Roles
crear("Roles", ["_id", "nombre", "permisos"], {
  nombre: { enum: ["usuario", "experto", "admin"] },
  permisos: { bsonType: "array", items: { bsonType: "string" } }
});
bd.Roles.insertMany([
  { _id: "rol_user", nombre: "usuario", permisos: ["crear_avistamiento", "comentar"] },
  { _id: "rol_exp", nombre: "experto", permisos: ["crear_avistamiento", "validar_avistamiento", "comentar"] },
  { _id: "rol_admin", nombre: "admin", permisos: ["crear_avistamiento", "validar_avistamiento", "comentar", "gestionar_usuarios", "gestionar_catalogos", "moderar"] }
]);

// ---------------------------------------------------------------- 2. Grupos_taxonomicos
crear("Grupos_taxonomicos", ["_id", "nombre"], {
  nombre: { bsonType: "string" },
  descripcion: { bsonType: "string" }
});
bd.Grupos_taxonomicos.insertMany([
  { _id: "grp_aves", nombre: "Aves", descripcion: "Animales con plumas y pico" },
  { _id: "grp_anfibios", nombre: "Anfibios", descripcion: "Ranas, sapos y salamandras" },
  { _id: "grp_reptiles", nombre: "Reptiles", descripcion: "Serpientes, lagartos, tortugas y cocodrilos" },
  { _id: "grp_mamiferos", nombre: "Mamíferos", descripcion: "Animales con pelo que amamantan a sus crías" },
  { _id: "grp_insectos", nombre: "Insectos", descripcion: "Mariposas, escarabajos, hormigas y otros" },
  { _id: "grp_plantas", nombre: "Plantas", descripcion: "Árboles, orquídeas, helechos y otras plantas" },
  { _id: "grp_hongos", nombre: "Hongos", descripcion: "Setas y otros hongos" }
]);

// ---------------------------------------------------------------- 3. Estados_conservacion (categorías UICN)
crear("Estados_conservacion", ["_id", "nombre", "codigo", "orden"], {
  nombre: { bsonType: "string" },
  codigo: { enum: ["NE", "LC", "NT", "VU", "EN", "CR"] },
  orden: { bsonType: "int", minimum: 0 }
});
bd.Estados_conservacion.insertMany([
  { _id: "cons_ne", nombre: "No evaluado", codigo: "NE", orden: NumberInt(0) },
  { _id: "cons_lc", nombre: "Preocupación menor", codigo: "LC", orden: NumberInt(1) },
  { _id: "cons_nt", nombre: "Casi amenazado", codigo: "NT", orden: NumberInt(2) },
  { _id: "cons_vu", nombre: "Vulnerable", codigo: "VU", orden: NumberInt(3) },
  { _id: "cons_en", nombre: "En peligro", codigo: "EN", orden: NumberInt(4) },
  { _id: "cons_cr", nombre: "En peligro crítico", codigo: "CR", orden: NumberInt(5) }
]);

// ---------------------------------------------------------------- 4. Habitats
crear("Habitats", ["_id", "nombre"], {
  nombre: { bsonType: "string" },
  descripcion: { bsonType: "string" }
});
bd.Habitats.insertMany([
  { _id: "hab_bosque", nombre: "Bosque húmedo tropical", descripcion: "Lluvias frecuentes y vegetación densa" },
  { _id: "hab_nuboso", nombre: "Bosque nuboso", descripcion: "Bosque de altura cubierto de neblina casi todo el año" },
  { _id: "hab_seco", nombre: "Bosque seco tropical", descripcion: "Estación seca marcada; árboles que pierden las hojas" },
  { _id: "hab_manglar", nombre: "Manglar", descripcion: "Bosque costero inundado por agua salobre" },
  { _id: "hab_humedal", nombre: "Humedal", descripcion: "Lagunas, pantanos y zonas inundables" },
  { _id: "hab_playa", nombre: "Playa y costa", descripcion: "Arena, rocas y vegetación costera" }
]);

// ---------------------------------------------------------------- 5. Zonas
crear("Zonas", ["_id", "nombre", "tipo", "centro"], {
  nombre: { bsonType: "string" },
  tipo: { enum: ["parque_nacional", "reserva", "refugio", "canton"] },
  centro: punto
});
bd.Zonas.insertMany([
  { _id: "zon01", nombre: "Parque Nacional Braulio Carrillo", tipo: "parque_nacional", centro: { type: "Point", coordinates: [-83.96, 10.17] } },
  { _id: "zon02", nombre: "Parque Nacional Manuel Antonio", tipo: "parque_nacional", centro: { type: "Point", coordinates: [-84.15, 9.39] } },
  { _id: "zon03", nombre: "Reserva Biológica Bosque Nuboso Monteverde", tipo: "reserva", centro: { type: "Point", coordinates: [-84.80, 10.30] } },
  { _id: "zon04", nombre: "Parque Nacional Tortuguero", tipo: "parque_nacional", centro: { type: "Point", coordinates: [-83.52, 10.54] } },
  { _id: "zon05", nombre: "Parque Nacional Corcovado", tipo: "parque_nacional", centro: { type: "Point", coordinates: [-83.59, 8.54] } },
  { _id: "zon06", nombre: "Parque Nacional Palo Verde", tipo: "parque_nacional", centro: { type: "Point", coordinates: [-85.34, 10.35] } },
  { _id: "zon07", nombre: "Parque Nacional Cahuita", tipo: "parque_nacional", centro: { type: "Point", coordinates: [-82.83, 9.74] } },
  { _id: "zon08", nombre: "Parque Nacional Volcán Poás", tipo: "parque_nacional", centro: { type: "Point", coordinates: [-84.23, 10.20] } }
]);

// ---------------------------------------------------------------- 6. Especies
crear("Especies", ["_id", "nombreComun", "nombreCientifico", "grupoId", "estadoConservacionId"], {
  nombreComun: { bsonType: "string" },
  nombreCientifico: { bsonType: "string" },
  grupoId: { bsonType: "string" },
  estadoConservacionId: { bsonType: "string" },
  habitatIds: { bsonType: "array", items: { bsonType: "string" } }
});
bd.Especies.insertMany([
  { _id: "esp01", nombreComun: "Rana de ojos rojos", nombreCientifico: "Agalychnis callidryas", grupoId: "grp_anfibios", estadoConservacionId: "cons_lc", habitatIds: ["hab_bosque"] },
  { _id: "esp02", nombreComun: "Quetzal", nombreCientifico: "Pharomachrus mocinno", grupoId: "grp_aves", estadoConservacionId: "cons_nt", habitatIds: ["hab_nuboso"] },
  { _id: "esp03", nombreComun: "Lapa roja", nombreCientifico: "Ara macao", grupoId: "grp_aves", estadoConservacionId: "cons_lc", habitatIds: ["hab_bosque", "hab_seco"] },
  { _id: "esp04", nombreComun: "Tucán pico iris", nombreCientifico: "Ramphastos sulfuratus", grupoId: "grp_aves", estadoConservacionId: "cons_lc", habitatIds: ["hab_bosque"] },
  { _id: "esp05", nombreComun: "Perezoso de tres dedos", nombreCientifico: "Bradypus variegatus", grupoId: "grp_mamiferos", estadoConservacionId: "cons_lc", habitatIds: ["hab_bosque"] },
  { _id: "esp06", nombreComun: "Mono congo", nombreCientifico: "Alouatta palliata", grupoId: "grp_mamiferos", estadoConservacionId: "cons_vu", habitatIds: ["hab_bosque", "hab_seco"] },
  { _id: "esp07", nombreComun: "Danta", nombreCientifico: "Tapirus bairdii", grupoId: "grp_mamiferos", estadoConservacionId: "cons_en", habitatIds: ["hab_bosque", "hab_nuboso"] },
  { _id: "esp08", nombreComun: "Cocodrilo americano", nombreCientifico: "Crocodylus acutus", grupoId: "grp_reptiles", estadoConservacionId: "cons_vu", habitatIds: ["hab_manglar", "hab_humedal"] },
  { _id: "esp09", nombreComun: "Tortuga lora", nombreCientifico: "Lepidochelys olivacea", grupoId: "grp_reptiles", estadoConservacionId: "cons_vu", habitatIds: ["hab_playa"] },
  { _id: "esp10", nombreComun: "Rana arlequín", nombreCientifico: "Atelopus varius", grupoId: "grp_anfibios", estadoConservacionId: "cons_cr", habitatIds: ["hab_bosque", "hab_nuboso"] },
  { _id: "esp11", nombreComun: "Mariposa morfo azul", nombreCientifico: "Morpho peleides", grupoId: "grp_insectos", estadoConservacionId: "cons_ne", habitatIds: ["hab_bosque"] },
  { _id: "esp12", nombreComun: "Caoba", nombreCientifico: "Swietenia macrophylla", grupoId: "grp_plantas", estadoConservacionId: "cons_vu", habitatIds: ["hab_bosque", "hab_seco"] },
  { _id: "esp13", nombreComun: "Hongo copa roja", nombreCientifico: "Cookeina speciosa", grupoId: "grp_hongos", estadoConservacionId: "cons_ne", habitatIds: ["hab_bosque"] }
]);

// ---------------------------------------------------------------- 7. Logros
crear("Logros", ["_id", "nombre", "descripcion", "criterio"], {
  nombre: { bsonType: "string" },
  descripcion: { bsonType: "string" },
  criterio: {
    bsonType: "object",
    required: ["campo", "minimo"],
    properties: { campo: { bsonType: "string" }, minimo: { bsonType: "int", minimum: 1 } }
  }
});
bd.Logros.insertMany([
  { _id: "log01", nombre: "Primer avistamiento", descripcion: "Registra tu primer avistamiento", criterio: { campo: "totalAvistamientos", minimo: NumberInt(1) } },
  { _id: "log02", nombre: "Explorador", descripcion: "Registra 5 avistamientos", criterio: { campo: "totalAvistamientos", minimo: NumberInt(5) } },
  { _id: "log03", nombre: "Viajero", descripcion: "Registra avistamientos en 3 zonas distintas", criterio: { campo: "zonasDistintas", minimo: NumberInt(3) } },
  { _id: "log04", nombre: "Comunidad", descripcion: "Escribe tu primer comentario", criterio: { campo: "totalComentarios", minimo: NumberInt(1) } }
]);

// ---------------------------------------------------------------- 8. Usuarios (logros incrustados)
crear("Usuarios", ["_id", "nombre", "correo", "contrasena", "rolId", "fechaRegistro"], {
  nombre: { bsonType: "string" },
  correo: { bsonType: "string", pattern: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$" },
  contrasena: { bsonType: "string" },
  rolId: { enum: ["rol_user", "rol_exp", "rol_admin"] },
  fechaRegistro: { bsonType: "date" },
  logros: {
    bsonType: "array",
    items: { bsonType: "object", required: ["logroId", "fecha"], properties: { logroId: { bsonType: "string" }, fecha: { bsonType: "date" } } }
  }
});
// Contraseñas: valores de ejemplo (en el Avance 3 se generan con bcrypt)
bd.Usuarios.insertMany([
  { _id: "usr01", nombre: "María Rojas", correo: "maria@correo.com", contrasena: "$2b$10$ejemploHashMaria", rolId: "rol_user", fechaRegistro: new Date("2026-09-01"),
    logros: [{ logroId: "log01", fecha: new Date("2026-09-20") }, { logroId: "log03", fecha: new Date("2026-10-15") }] },
  { _id: "usr02", nombre: "Carlos Vargas", correo: "carlos@correo.com", contrasena: "$2b$10$ejemploHashCarlos", rolId: "rol_exp", fechaRegistro: new Date("2026-09-02"),
    logros: [{ logroId: "log01", fecha: new Date("2026-09-25") }] },
  { _id: "usr03", nombre: "Ana Solís", correo: "ana@correo.com", contrasena: "$2b$10$ejemploHashAna", rolId: "rol_user", fechaRegistro: new Date("2026-09-10"),
    logros: [{ logroId: "log01", fecha: new Date("2026-09-28") }, { logroId: "log04", fecha: new Date("2026-10-11") }] },
  { _id: "usr04", nombre: "Luis Mora", correo: "luis@correo.com", contrasena: "$2b$10$ejemploHashLuis", rolId: "rol_exp", fechaRegistro: new Date("2026-09-12"), logros: [] },
  { _id: "usr05", nombre: "Admin Bitácora", correo: "admin@bitacora.cr", contrasena: "$2b$10$ejemploHashAdmin", rolId: "rol_admin", fechaRegistro: new Date("2026-08-30"), logros: [] }
]);

// ---------------------------------------------------------------- 9. Avistamientos (colección principal, la del CRUD)
crear("Avistamientos", ["usuarioId", "especieId", "zonaId", "ubicacion", "fecha", "estadoValidacion"], {
  usuarioId: { bsonType: "string" },
  especieId: { bsonType: "string" },
  zonaId: { bsonType: "string" },
  ubicacion: punto,
  fecha: { bsonType: "date" },
  notas: { bsonType: "string", maxLength: 500 },
  estadoValidacion: { enum: ["pendiente", "confirmado", "corregido"] }
});

// _id fijos para poder enlazar Fotos, Comentarios y Validaciones
const avi = [];
for (let i = 0; i < 15; i++) avi.push(new ObjectId());

function a(i, usuarioId, especieId, zonaId, lng, lat, fecha, notas, estado) {
  return { _id: avi[i], usuarioId, especieId, zonaId, ubicacion: { type: "Point", coordinates: [lng, lat] }, fecha: new Date(fecha), notas, estadoValidacion: estado };
}
bd.Avistamientos.insertMany([
  a(0, "usr01", "esp01", "zon01", -83.95, 10.16, "2026-10-10", "En una hoja cerca del río, de noche", "confirmado"),
  a(1, "usr01", "esp02", "zon03", -84.79, 10.31, "2026-10-12", "Macho con cola larga en un aguacatillo", "confirmado"),
  a(2, "usr03", "esp05", "zon02", -84.16, 9.38, "2026-10-14", "Bajando de un guarumo", "confirmado"),
  a(3, "usr03", "esp06", "zon02", -84.14, 9.39, "2026-10-14", "Tropa de unos 8 individuos aullando", "pendiente"),
  a(4, "usr01", "esp08", "zon06", -85.33, 10.34, "2026-10-15", "Asoleándose en la orilla de la laguna", "confirmado"),
  a(5, "usr03", "esp09", "zon04", -83.51, 10.55, "2026-10-18", "Hembra desovando en la playa", "pendiente"),
  a(6, "usr01", "esp03", "zon05", -83.58, 8.55, "2026-10-20", "Pareja volando sobre el dosel", "confirmado"),
  a(7, "usr03", "esp04", "zon01", -83.97, 10.18, "2026-10-21", "Comiendo frutos", "corregido"),
  a(8, "usr01", "esp11", "zon01", -83.96, 10.17, "2026-10-22", "Volando en un claro del sendero", "pendiente"),
  a(9, "usr03", "esp07", "zon05", -83.60, 8.53, "2026-10-25", "Huellas y luego el animal cruzando el río", "confirmado"),
  a(10, "usr01", "esp13", "zon03", -84.80, 10.30, "2026-10-26", "Sobre un tronco caído", "pendiente"),
  a(11, "usr03", "esp01", "zon04", -83.53, 10.53, "2026-10-28", "Varias en un estanque", "confirmado"),
  a(12, "usr01", "esp05", "zon07", -82.84, 9.73, "2026-11-01", "Dormido en un almendro de playa", "pendiente"),
  a(13, "usr03", "esp12", "zon06", -85.35, 10.36, "2026-11-03", "Árbol grande junto al sendero", "pendiente"),
  a(14, "usr01", "esp10", "zon08", -84.22, 10.21, "2026-11-05", "Posible rana arlequín, no estoy segura", "corregido")
]);

// ---------------------------------------------------------------- 10. Fotos
crear("Fotos", ["avistamientoId", "url", "formato", "fechaSubida"], {
  avistamientoId: { bsonType: "objectId" },
  url: { bsonType: "string" },
  formato: { enum: ["jpg", "jpeg", "png", "webp"] },
  pesoKb: { bsonType: "number", minimum: 0 },
  fechaSubida: { bsonType: "date" }
});
bd.Fotos.insertMany([
  { avistamientoId: avi[0], url: "/img/avi01_1.jpg", formato: "jpg", pesoKb: 850, fechaSubida: new Date("2026-10-10") },
  { avistamientoId: avi[0], url: "/img/avi01_2.jpg", formato: "jpg", pesoKb: 790, fechaSubida: new Date("2026-10-10") },
  { avistamientoId: avi[1], url: "/img/avi02_1.jpg", formato: "jpg", pesoKb: 1200, fechaSubida: new Date("2026-10-12") },
  { avistamientoId: avi[2], url: "/img/avi03_1.png", formato: "png", pesoKb: 2100, fechaSubida: new Date("2026-10-14") },
  { avistamientoId: avi[4], url: "/img/avi05_1.jpg", formato: "jpg", pesoKb: 960, fechaSubida: new Date("2026-10-15") },
  { avistamientoId: avi[6], url: "/img/avi07_1.webp", formato: "webp", pesoKb: 430, fechaSubida: new Date("2026-10-20") },
  { avistamientoId: avi[9], url: "/img/avi10_1.jpg", formato: "jpg", pesoKb: 1500, fechaSubida: new Date("2026-10-25") },
  { avistamientoId: avi[14], url: "/img/avi15_1.jpg", formato: "jpg", pesoKb: 1100, fechaSubida: new Date("2026-11-05") }
]);

// ---------------------------------------------------------------- 11. Comentarios
crear("Comentarios", ["avistamientoId", "usuarioId", "texto", "fecha"], {
  avistamientoId: { bsonType: "objectId" },
  usuarioId: { bsonType: "string" },
  texto: { bsonType: "string", minLength: 1, maxLength: 300 },
  fecha: { bsonType: "date" }
});
bd.Comentarios.insertMany([
  { avistamientoId: avi[0], usuarioId: "usr03", texto: "¿La viste cerca del río?", fecha: new Date("2026-10-11") },
  { avistamientoId: avi[0], usuarioId: "usr01", texto: "Sí, a unos 20 metros del puente", fecha: new Date("2026-10-11") },
  { avistamientoId: avi[1], usuarioId: "usr02", texto: "¡Excelente foto del quetzal!", fecha: new Date("2026-10-13") },
  { avistamientoId: avi[5], usuarioId: "usr01", texto: "¿Había más tortugas esa noche?", fecha: new Date("2026-10-19") },
  { avistamientoId: avi[14], usuarioId: "usr04", texto: "Por la foto parece otra especie, la reviso", fecha: new Date("2026-11-06") }
]);

// ---------------------------------------------------------------- 12. Validaciones
crear("Validaciones", ["avistamientoId", "expertoId", "resultado", "fecha"], {
  avistamientoId: { bsonType: "objectId" },
  expertoId: { bsonType: "string" },
  resultado: { enum: ["confirmado", "corregido"] },
  especieSugeridaId: { bsonType: ["string", "null"] },
  comentario: { bsonType: "string" },
  fecha: { bsonType: "date" }
});
bd.Validaciones.insertMany([
  { avistamientoId: avi[0], expertoId: "usr02", resultado: "confirmado", especieSugeridaId: null, comentario: "Identificación correcta", fecha: new Date("2026-10-12") },
  { avistamientoId: avi[1], expertoId: "usr02", resultado: "confirmado", especieSugeridaId: null, comentario: "Macho adulto", fecha: new Date("2026-10-13") },
  { avistamientoId: avi[2], expertoId: "usr04", resultado: "confirmado", especieSugeridaId: null, comentario: "Correcto", fecha: new Date("2026-10-15") },
  { avistamientoId: avi[4], expertoId: "usr04", resultado: "confirmado", especieSugeridaId: null, comentario: "Adulto grande", fecha: new Date("2026-10-16") },
  { avistamientoId: avi[6], expertoId: "usr02", resultado: "confirmado", especieSugeridaId: null, comentario: "Correcto", fecha: new Date("2026-10-21") },
  { avistamientoId: avi[7], expertoId: "usr02", resultado: "corregido", especieSugeridaId: "esp03", comentario: "Por la foto es una lapa roja, no un tucán", fecha: new Date("2026-10-22") },
  { avistamientoId: avi[9], expertoId: "usr04", resultado: "confirmado", especieSugeridaId: null, comentario: "Correcto", fecha: new Date("2026-10-26") },
  { avistamientoId: avi[11], expertoId: "usr02", resultado: "confirmado", especieSugeridaId: null, comentario: "Correcto", fecha: new Date("2026-10-29") },
  { avistamientoId: avi[14], expertoId: "usr04", resultado: "corregido", especieSugeridaId: "esp01", comentario: "Es una rana de ojos rojos", fecha: new Date("2026-11-06") }
]);

// ---------------------------------------------------------------- Índices
bd.Usuarios.createIndex({ correo: 1 }, { unique: true });
bd.Especies.createIndex({ nombreCientifico: 1 }, { unique: true });
bd.Zonas.createIndex({ centro: "2dsphere" });
bd.Avistamientos.createIndex({ ubicacion: "2dsphere" });   // mapa: avistamientos cercanos
bd.Avistamientos.createIndex({ especieId: 1 });            // búsqueda por especie
bd.Avistamientos.createIndex({ zonaId: 1 });               // búsqueda por zona
bd.Avistamientos.createIndex({ fecha: -1 });               // búsqueda por fecha
bd.Fotos.createIndex({ avistamientoId: 1 });
bd.Comentarios.createIndex({ avistamientoId: 1 });
bd.Validaciones.createIndex({ avistamientoId: 1 });

// ---------------------------------------------------------------- Resumen
print("Base BitacoraBiodiversidad creada:");
bd.getCollectionNames().sort().forEach(c => print("  " + c + ": " + bd.getCollection(c).countDocuments() + " documentos"));
