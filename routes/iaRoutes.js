const express = require('express');
const router = express.Router();
const iaController = require('../controllers/iaController');

// Rutas de IA
router.post('/sugerir-solucion', iaController.sugerirSolucion);
router.post('/chat-guia', iaController.chatGuia);

module.exports = router;