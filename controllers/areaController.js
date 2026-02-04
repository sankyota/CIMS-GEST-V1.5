const db = require('../config/database');

// 1. Crear un área
exports.crearArea = (req, res) => {
    const { nombre } = req.body;
    
    if (!nombre) {
        return res.status(400).json({ error: 'El nombre del área es obligatorio' });
    }

    const query = 'CALL CrearArea(?)';

    db.query(query, [nombre], (err, result) => {
        if (err) {
            console.error('❌ Error al crear el área:', err);
            return res.status(500).json({ error: 'Error al crear el área' });
        }
        res.status(201).json({ message: '✅ Área creada exitosamente', id: result[0].insertId });
    });
};

// 2. Obtener todas las áreas
exports.obtenerAreas = (req, res) => {
    const query = 'CALL ObtenerAreas()';
    
    db.query(query, (err, results) => {
        if (err) {
            console.error('❌ Error al obtener áreas:', err);
            return res.status(500).json({ error: 'Error al obtener áreas' });
        }
        res.status(200).json(results[0]);  
    });
};

// 3. Obtener un área por ID
exports.obtenerAreaPorId = (req, res) => {
    const { id } = req.params;
    const query = 'CALL ObtenerAreaPorID(?)';

    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('❌ Error al obtener el área:', err);
            return res.status(500).json({ error: 'Error al obtener el área' });
        }
        const area = results[0];
        if (area.length === 0) {
            return res.status(404).json({ error: 'Área no encontrada' });
        }
        res.status(200).json(area[0]);
    });
};

// 4. Actualizar un área
exports.actualizarArea = (req, res) => {
    const { id } = req.params;
    const { nombre } = req.body;

    if (!nombre) {
        return res.status(400).json({ error: 'El nombre del área es obligatorio' });
    }

    const query = 'CALL ActualizarArea(?, ?)';

    db.query(query, [id, nombre], (err, result) => {
        if (err) {
            console.error('❌ Error al actualizar el área:', err);
            return res.status(500).json({ error: 'Error al actualizar el área' });
        }
        
        if (result && result.affectedRows === 0) {
            return res.status(404).json({ error: 'Área no encontrada' });
        }
        
        res.status(200).json({ message: '✅ Área actualizada exitosamente' });
    });
};

// 5. Eliminar un área 
exports.eliminarArea = (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM area WHERE id = ?';
    
    db.query(query, [id], (err, result) => {
        if (err) {
            console.error('❌ Error al eliminar el área:', err);
            return res.status(500).json({ error: 'Error al eliminar el área' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Área no encontrada' });
        }
        res.status(200).json({ message: '✅ Área eliminada exitosamente' });
    });
};