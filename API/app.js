// app.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

const app = express();

// Conectar a la base de datos
connectDB();

// Middleware
app.use(cors());                // permite que el front consuma la API aunque esté en otro puerto
app.use(bodyParser.json({ limit: '10mb' })); // lee el body en formato JSON (soporta imágenes Base64)

// Front-end (index.html, js, css) servido desde la carpeta Frontend
app.use(express.static(path.join(__dirname, '..', 'Frontend')));

// Rutas — un archivo por colección en routes/, models/, services/ y controllers/
// Para agregar una: crear los 4 archivos, descomentar su línea y probar en Postman.

// Catálogos
app.use('/api', require('./routes/rolRoutes'));                    // /api/roles          ✅
app.use('/api', require('./routes/grupoTaxonomicoRoutes'));        // /api/grupos-taxonomicos ✅
app.use('/api', require('./routes/estadoConservacionRoutes'));     // /api/estados-conservacion ✅
app.use('/api', require('./routes/habitatRoutes'));                // /api/habitats       ✅
app.use('/api', require('./routes/zonaRoutes'));                   // /api/zonas          ✅
app.use('/api', require('./routes/logroRoutes'));                  // /api/logros         ✅
app.use('/api', require('./routes/divisionTerritorialRoutes'));    // /api/division-territorial ✅
app.use('/api', require('./routes/especieRoutes'));                // /api/especies       ✅

// Principales
app.use('/api', require('./routes/usuarioRoutes'));                // /api/usuarios       ✅
app.use('/api', require('./routes/avistamientoRoutes'));           // /api/avistamientos  ✅

// Ligadas a un avistamiento
app.use('/api', require('./routes/fotoRoutes'));                   // /api/fotos        ✅
app.use('/api', require('./routes/comentarioRoutes'));          // /api/comentarios
app.use('/api', require('./routes/validacionRoutes'));             // /api/validaciones ✅

const PORT = process.env.PORT || 5000; // En Mac el 5000 lo puede usar AirPlay; en ese caso usar PORT=3000
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
