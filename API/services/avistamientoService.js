// services/avistamientoService.js
const Avistamiento = require('../models/avistamiento');
const Zona = require('../models/zona');
const DivisionTerritorial = require('../models/divisionTerritorial');

class AvistamientoService {
  // Si no viene la división (provincia y cantón), se copia de la zona del avistamiento
  async completarDivision(data) {
    if (data.zonaId && !data.division) {
      const zona = await Zona.findById(data.zonaId);
      if (zona && zona.division) data.division = zona.division;
    }
    return data;
  }

  async createAvistamiento(data) {
    const avistamiento = new Avistamiento(await this.completarDivision(data));
    await avistamiento.save();
    return avistamiento;
  }

  async getAvistamientos() {
    return await Avistamiento.find().sort({ fecha: -1 }); // del más reciente al más antiguo
  }

  async getAvistamiento(id) {
    return await Avistamiento.findById(id);
  }

  async updateAvistamiento(id, data) {
    return await Avistamiento.findByIdAndUpdate(id, await this.completarDivision(data), { returnDocument: 'after' });
  }

  async deleteAvistamiento(id) {
    return await Avistamiento.findByIdAndDelete(id);
  }

  // Búsqueda por filtros: provincia, canton, especieId, zonaId, estado, desde, hasta (todos opcionales)
  async buscarAvistamientos(filtros) {
    const match = {};
    if (filtros.provincia) match['division.provincia'] = filtros.provincia;
    if (filtros.canton) match['division.canton'] = filtros.canton;
    if (filtros.especieId) match.especieId = filtros.especieId;
    if (filtros.zonaId) match.zonaId = filtros.zonaId;
    if (filtros.estado) match.estadoValidacion = filtros.estado;
    if (filtros.desde || filtros.hasta) {
      match.fecha = {};
      if (filtros.desde) match.fecha.$gte = new Date(filtros.desde);
      if (filtros.hasta) match.fecha.$lte = new Date(filtros.hasta);
    }

    return Avistamiento.aggregate([
      { $match: match },
      { $lookup: { from: 'Especies', localField: 'especieId', foreignField: '_id', as: 'especie' } },
      {
        $project: {
          usuarioId: 1, especieId: 1, zonaId: 1, ubicacion: 1, fecha: 1, notas: 1, estadoValidacion: 1, division: 1,
          especie: { $first: '$especie.nombreComun' }
        }
      },
      { $sort: { fecha: -1 } }
    ]);
  }

  // Reportes por provincia: las 7 provincias, aunque no tengan avistamientos
  async reportePorProvincia() {
    return DivisionTerritorial.aggregate([
      { $lookup: { from: 'Avistamientos', localField: 'nombre', foreignField: 'division.provincia', as: 'avistamientos' } },
      {
        $project: {
          _id: 0,
          codigo: 1,
          provincia: '$nombre',
          totalAvistamientos: { $size: '$avistamientos' },
          especiesDistintas: { $size: { $setUnion: ['$avistamientos.especieId', []] } },
          cantonesConActividad: { $size: { $setUnion: ['$avistamientos.division.canton', []] } },
          ultimoAvistamiento: { $max: '$avistamientos.fecha' }
        }
      },
      { $sort: { totalAvistamientos: -1, codigo: 1 } }
    ]);
  }

  // Detalle de una provincia agrupado por cantón
  async reportePorCanton(provincia) {
    return Avistamiento.aggregate([
      { $match: { 'division.provincia': provincia } },
      {
        $group: {
          _id: '$division.canton',
          totalAvistamientos: { $sum: 1 },
          especies: { $addToSet: '$especieId' },
          ultimoAvistamiento: { $max: '$fecha' }
        }
      },
      {
        $project: {
          _id: 0,
          canton: '$_id',
          totalAvistamientos: 1,
          especiesDistintas: { $size: '$especies' },
          ultimoAvistamiento: 1
        }
      },
      { $sort: { totalAvistamientos: -1, canton: 1 } }
    ]);
  }
}

module.exports = new AvistamientoService();
