
// models/especie.js
const mongoose = require('mongoose');

// Sin validaciones en Mongoose: las reglas están en el validator de la BD
const EspecieSchema = new mongoose.Schema({
  // Los ids iniciales usan esp01; los nuevos se generan automáticamente
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  nombreComun: { type: String },
  nombreCientifico: { type: String },
  grupoId: { type: String },
  estadoConservacionId: { type: String },
  habitatIds: { type: [String] }
}, { collection: 'Especies', versionKey: false });

module.exports = mongoose.model('especie', EspecieSchema);
