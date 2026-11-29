// config/db.js
const mongoose = require('mongoose');

// Local por defecto. Para Atlas: definir la variable de entorno MONGO_URI con la cadena de conexión.
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/BitacoraBiodiversidad';

const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected');
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
