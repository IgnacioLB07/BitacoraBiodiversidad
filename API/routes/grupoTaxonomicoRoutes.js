const express = require('express');
const router = express.Router();
const grupoTaxonomicoController = require('../controllers/grupoTaxonomicoController');

router.get('/grupos-taxonomicos', grupoTaxonomicoController.getGruposTaxonomicos);
router.post('/grupos-taxonomicos', grupoTaxonomicoController.createGrupoTaxonomico);
router.get('/grupos-taxonomicos/:id', grupoTaxonomicoController.getGrupoTaxonomico);
router.put('/grupos-taxonomicos/:id', grupoTaxonomicoController.updateGrupoTaxonomico);
router.delete('/grupos-taxonomicos/:id', grupoTaxonomicoController.deleteGrupoTaxonomico);

module.exports = router;
