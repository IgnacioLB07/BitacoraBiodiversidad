// models/logro.js
const mongoose = require('mongoose');
const { Int32 } = mongoose.Schema.Types;

// Sin validaciones en Mongoose: las reglas están en el validator de la BD (BaseDatos/crear_bd.js)
const LogroSchema = new mongoose.Schema({
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  nombre: { type: String },
  descripcion: { type: String },
  criterio: {
    campo: { type: String },
    minimo: { type: Int32 } // Int32 porque el validator de la BD pide "int"
  }
}, { collection: 'Logros', versionKey: false }); // Especificar el nombre de la colección

module.exports = mongoose.model('logro', LogroSchema);
