const mongoose = require('mongoose');
const { Int32 } = mongoose.Schema.Types;

const LogroSchema = new mongoose.Schema({
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  nombre: { type: String },
  descripcion: { type: String },
  criterio: {
    campo: { type: String },
    minimo: { type: Int32 }
  }
}, { collection: 'Logros', versionKey: false });

module.exports = mongoose.model('logro', LogroSchema);
