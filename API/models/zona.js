// models/zona.js
const mongoose = require('mongoose');

// Sin validaciones en Mongoose: las reglas están en el validator de la BD (BaseDatos/crear_bd.js)
const ZonaSchema = new mongoose.Schema({
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  nombre: { type: String },
  tipo: { type: String },
  centro: {
    type: { type: String },                              // siempre "Point"
    coordinates: { type: [Number], default: undefined }  // [longitud, latitud]
  }
}, { collection: 'Zonas', versionKey: false }); // Especificar el nombre de la colección

module.exports = mongoose.model('zona', ZonaSchema);
