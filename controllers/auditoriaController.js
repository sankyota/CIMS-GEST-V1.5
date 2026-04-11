const db = require('../config/database');

exports.obtenerHistorial = (req, res) => {
    // Obtenemos las últimas 500 acciones ordenadas por la más reciente
    const query = 'SELECT * FROM auditoria_acciones ORDER BY fecha_accion DESC LIMIT 500';
    
    db.query(query, (err, results) => {
        if (err) {
            console.error('❌ Error obteniendo auditoría:', err);
            return res.status(500).json({ error: 'Error al obtener el historial' });
        }
        res.status(200).json(results);
    });
};