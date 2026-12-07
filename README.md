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
