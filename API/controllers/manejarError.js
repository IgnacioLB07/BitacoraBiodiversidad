// controllers/manejarError.js
// 400 si el id no es válido, un campo tiene el tipo equivocado, el correo ya existe o el documento no cumple el validator de la BD; 500 para lo demás
function manejarError(res, err) {
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Id no válido' });
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: 'Algún campo tiene un tipo de dato incorrecto', detalle: err.message });
  }
  if (err.code === 11000) {
    return res.status(400).json({ error: 'Ya existe un registro con ese valor', campo: err.keyValue });
  }
  if (err.code === 121) {
    return res.status(400).json({ error: 'El documento no cumple las reglas de la base de datos', detalle: err.errInfo });
  }
  res.status(500).json({ error: err.message });
}

module.exports = manejarError;
