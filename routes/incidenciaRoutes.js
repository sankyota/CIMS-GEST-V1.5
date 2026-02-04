const express = require('express');
const router = express.Router();
const incidenciaController = require('../controllers/incidenciaController');

// Rutas limpias
router.post('/incidencias', incidenciaController.crearIncidencia);
router.get('/incidencias', incidenciaController.obtenerIncidencias);
router.get('/incidencias/historico', incidenciaController.obtenerHistorial);

module.exports = router;