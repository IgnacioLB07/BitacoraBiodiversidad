// routes/grupoTaxonomicoRoutes.js
const express = require('express');
const router = express.Router();
const grupoTaxonomicoController = require('../controllers/grupoTaxonomicoController');

router.get('/grupos-taxonomicos', grupoTaxonomicoController.getGruposTax);       // listar
router.post('/grupos-taxonomicos', grupoTaxonomicoController.createGrupoTax);    // agregar
router.get('/grupos-taxonomicos/:id', grupoTaxonomicoController.getGrupoTax);    // ver uno
router.put('/grupos-taxonomicos/:id', grupoTaxonomicoController.updateGrupoTax); // actualizar
router.delete('/grupos-taxonomicos/:id', grupoTaxonomicoController.deleteGrupoTax); // eliminar

module.exports = router;
