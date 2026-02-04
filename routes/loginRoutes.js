const express = require('express');
const router = express.Router();
const loginController = require('../controllers/loginController');

// Rutas limpias
router.post('/login', loginController.login);
router.get('/logout', loginController.logout);

module.exports = router;