// models/rol.js
const mongoose = require('mongoose');

// Sin validaciones en Mongoose: las reglas están en el validator de la BD (BaseDatos/crear_bd.js)
const RolSchema = new mongoose.Schema({
  // Ids legibles (rol_user); si no se manda uno, se genera automáticamente
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  nombre: { type: String },
  permisos: { type: [String] }
}, { collection: 'Roles', versionKey: false }); // Especificar el nombre de la colección

module.exports = mongoose.model('rol', RolSchema);
