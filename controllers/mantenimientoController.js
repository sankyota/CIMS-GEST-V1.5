const db = require('../config/database');

// 1. Iniciar mantenimiento
exports.iniciarMantenimiento = (req, res) => {
    const { incidencia_id, init_mantenimiento } = req.body;

    if (!incidencia_id || !init_mantenimiento) {
        return res.status(400).json({ error: 'Faltan datos obligatorios para iniciar mantenimiento' });
    }

    db.query('CALL sp_iniciar_mantenimiento(?, ?)', [incidencia_id, init_mantenimiento], (err, results) => {
        if (err) {
            console.error("❌ Error:", err);
            return res.status(500).json({ error: err.sqlMessage || 'Error al iniciar mantenimiento' });
        }
        res.status(201).json({ message: "✅ Mantenimiento iniciado" });
    });
};

// 2. Finalizar mantenimiento
exports.finalizarMantenimiento = (req, res) => {
    const { incidencia_id, fin_mantenimiento } = req.body;

    if (!incidencia_id || !fin_mantenimiento) {
        return res.status(400).json({ error: 'Faltan datos obligatorios para finalizar mantenimiento' });
    }

    db.query('CALL sp_finalizar_mantenimiento(?, ?)', [incidencia_id, fin_mantenimiento], (err, results) => {
        if (err) {
            console.error("❌ Error:", err);
            return res.status(500).json({ error: err.sqlMessage || 'Error al finalizar mantenimiento' });
        }
        res.status(200).json({ message: "✅ Mantenimiento finalizado" });
    });
};

// 3. Obtener historial de mantenimiento
exports.obtenerHistorial = (req, res) => {
    db.query('CALL sp_historial_mantenimiento()', (err, results) => {
        if (err) {
            console.error("❌ Error:", err);
            return res.status(500).json({ error: 'Error al obtener el historial' });
        }
        res.status(200).json(results[0]);
    });
};