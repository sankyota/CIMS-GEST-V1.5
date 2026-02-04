const express = require('express');
const router = express.Router();
const mantenimientoController = require('../controllers/mantenimientoController');

// Rutas limpias
router.post('/mantenimientos/iniciar', mantenimientoController.iniciarMantenimiento);
router.post('/mantenimientos/finalizar', mantenimientoController.finalizarMantenimiento);
router.get('/mantenimientos/historial', mantenimientoController.obtenerHistorial);

module.exports = router;