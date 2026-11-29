// models/usuario.js
const mongoose = require('mongoose');

// Sin validaciones en Mongoose: las reglas están en el validator de la BD (BaseDatos/crear_bd.js)
const UsuarioSchema = new mongoose.Schema({
  // Los usuarios iniciales usan ids legibles (usr01); a los nuevos se les genera uno automáticamente
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  nombre: { type: String },
  correo: { type: String },
  contrasena: { type: String, select: false }, // nunca se devuelve en las consultas
  rolId: { type: String },
  fechaRegistro: { type: Date, default: Date.now },
  logros: [{ _id: false, logroId: String, fecha: Date }]
}, { collection: 'Usuarios', versionKey: false }); // Especificar el nombre de la colección

module.exports = mongoose.model('usuario', UsuarioSchema);
