# BitacoraBiodiversidad
Proyecto Final del curso Base de Datos NoSQL de la Universidad Fidélitas (SC-609) IIIC 2026

# Qué hace el proyecto?
La aplicación web denominada Bitácora de Biodiversidad, orientada al registro colaborativo de avistamientos de flora y fauna. La plataforma permitirá a los usuarios registrar observaciones mediante fotografías, ubicación geográfica, fecha y notas descriptivas. Asimismo, incorporará funcionalidades de búsqueda, visualización de avistamientos en un mapa, comentarios y validación de identificaciones por parte de usuarios con conocimientos especializados.

Tecnologías utilizadas
  -Visual Studio Code
  -Git y Github
  -Postman
  -MongoDB
  -JavaScript
  -HTML y CSS
    
# Contribuidores del proyecto
  -Juan Carlos Hernandez Marín
  -Ignacio Rodolfo Leitón Benavides
  -Jimena Rivera Sancho
  -Andrés Ignacio Martínez Pérez

# Cómo correr el proyecto
1. Crear la base de datos (la borra y la vuelve a crear con datos iniciales):
   `mongosh --file BaseDatos/crear_bd.js`
2. Instalar y arrancar la API:
   `cd API` → `npm install` → `npm start`
3. La API queda en `http://localhost:5000/api`.

# Cuentas de prueba
`BaseDatos/crear_bd.js` crea 5 cuentas de prueba: 1 admin (admin@bitacora.cr, entra a `/admin.html`), 2 expertos y 2 usuarios.
Las contraseñas se guardan encriptadas con bcrypt y **no se publican en este repositorio**: se comparten en privado dentro del grupo.

En la página pública solo se pueden crear cuentas de usuario o experto. Los administradores se crean desde el panel admin.

# Cómo agregar una colección a la API
Cada colección lleva 4 archivos, con estos nombres (ejemplo con Especies):

| Carpeta | Archivo |
|---|---|
| `API/models/` | `especie.js` |
| `API/services/` | `especieService.js` |
| `API/controllers/` | `especieController.js` |
| `API/routes/` | `especieRoutes.js` |

- Copiar el patrón de **Usuarios** o **Avistamientos**, que ya están listos.
- Luego descomentar la línea de la colección en `API/app.js` y probar en Postman.
- Rutas: `GET /api/<coleccion>`, `POST /api/<coleccion>`, `GET/PUT/DELETE /api/<coleccion>/:id`.
- Las colecciones con ids legibles (`esp01`, `zon01`, `rol_user`…) deben declarar el `_id` como en `models/usuario.js`; si no, los registros nuevos no se guardan.
- Las validaciones están en la base de datos (`BaseDatos/crear_bd.js`), no en Mongoose.

# Avance de la API
| Colección | Ruta | Responsable | Estado |
|---|---|---|---|
| Usuarios | `/api/usuarios` | Juan Carlos | ✅ Listo |
| Avistamientos | `/api/avistamientos` | Juan Carlos | ✅ Listo |
| Roles | `/api/roles` | Juan Carlos | ✅ Listo |
| Grupos_taxonomicos | `/api/grupos-taxonomicos` | Ignacio Leitón | ✅ Listo |
| Estados_conservacion | `/api/estados-conservacion` | Juan Carlos | ✅ Listo |
| Habitats | `/api/habitats` | Ignacio Leitón | ✅ Listo |
| Zonas | `/api/zonas` | Ignacio Leitón | ✅ Listo |
| Logros | `/api/logros` | Ignacio Leitón | ✅ Listo |
| Especies | `/api/especies` | Jimena Rivera | ✅ Listo | 
| Fotos | `/api/fotos` | Andrés | ✅ Listo |
| Comentarios | `/api/comentarios` | Jimena Rivera | ✅ Listo | ✅ Listo
| Validaciones | `/api/validaciones` | Andrés | ✅ Listo |
| Division_territorial | `/api/division-territorial` (solo lectura) | Juan Carlos | ✅ Listo |

# Consultas por Costa Rica (provincia y cantón)
Cada avistamiento guarda una copia de su `division: { provincia, canton }`, tomada de su zona. Si no se manda, la API la completa sola.

| Ruta | Qué devuelve |
|---|---|
| `GET /api/division-territorial` | Las 7 provincias con sus 84 cantones incrustados |
| `GET /api/avistamientos/buscar?provincia=&canton=&especieId=&zonaId=&estado=&desde=&hasta=` | Avistamientos filtrados (todos los filtros son opcionales) |
| `GET /api/avistamientos/reporte/provincias` | Las 7 provincias con total de avistamientos, especies distintas y cantones con actividad |
| `GET /api/avistamientos/reporte/provincias/:provincia` | Una provincia agrupada por cantón |
