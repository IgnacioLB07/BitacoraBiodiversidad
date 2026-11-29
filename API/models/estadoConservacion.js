// models/estadoConservacion.js
const mongoose = require('mongoose');
const { Int32 } = mongoose.Schema.Types;

// Sin validaciones en Mongoose: las reglas están en el validator de la BD (BaseDatos/crear_bd.js)
const EstadoConservacionSchema = new mongoose.Schema({
  // Ids legibles (cons_lc); si no se manda uno, se genera automáticamente
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  nombre: { type: String },
  codigo: { type: String },
  orden: { type: Int32 } // Int32 porque el validator de la BD pide "int"
}, { collection: 'Estados_conservacion', versionKey: false });

module.exports = mongoose.model('estadoConservacion', EstadoConservacionSchema);
