const express = require('express');
const router = express.Router();
const auditoriaController = require('../controllers/auditoriaController');
const { requireAdmin } = require('../middleware/auth'); 

// Solo los admins deberían ver la auditoría completa
router.get('/auditoria', requireAdmin, auditoriaController.obtenerHistorial);

module.exports = router;