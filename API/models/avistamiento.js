// models/avistamiento.js
const mongoose = require('mongoose');

// Sin validaciones en Mongoose: las reglas están en el validator de la BD (BaseDatos/crear_bd.js)
const AvistamientoSchema = new mongoose.Schema({
  usuarioId: { type: String },
  especieId: { type: String },
  zonaId: { type: String },
  ubicacion: {
    type: { type: String },                              // siempre "Point"
    coordinates: { type: [Number], default: undefined }  // [longitud, latitud]
  },
  fecha: { type: Date },
  notas: { type: String },
  estadoValidacion: { type: String, default: 'pendiente' },
  division: { provincia: String, canton: String } // provincia y cantón, copiados de la zona
}, { collection: 'Avistamientos', versionKey: false }); // Especificar el nombre de la colección

module.exports = mongoose.model('avistamiento', AvistamientoSchema);
