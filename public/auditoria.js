document.addEventListener("DOMContentLoaded", async () => {
    const userData = await checkAuth();
    if (!userData || !userData.user.isAdmin) {
        alert("Acceso denegado. Se requiere nivel de Administrador.");
        window.location.href = "/configuracion.html";
        return;
    }

    cargarAuditoria();

    document.getElementById('search-auditoria').addEventListener('input', (e) => {
        const text = e.target.value.toLowerCase();
        const filas = document.querySelectorAll('#tabla-auditoria tr');
        filas.forEach(fila => {
            if(fila.innerText.toLowerCase().includes(text)) {
                fila.style.display = '';
            } else {
                fila.style.display = 'none';
            }
        });
    });
});

async function cargarAuditoria() {
    const tbody = document.getElementById('tabla-auditoria');
    try {
        const response = await fetch('/api/auditoria', {
            headers: setAuthHeader()
        });

        if (!response.ok) throw new Error("Error al cargar auditoría");

        const data = await response.json();
        
        tbody.innerHTML = '';
        if (data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center">No hay registros</td></tr>';
            return;
        }

        data.forEach(log => {
            const tr = document.createElement('tr');
            
            // Formatear la fecha
            const fecha = new Date(log.fecha_accion).toLocaleString();
            
            // Colores por acción para que se vea genial
            let colorPill = '#6c757d'; // Default gris
            if (log.accion.includes('CREAR')) colorPill = '#28a745'; // Verde
            if (log.accion.includes('MODIFICAR') || log.accion.includes('ACTUALIZAR')) colorPill = '#ffc107'; // Amarillo
            if (log.accion.includes('ELIMINAR') || log.accion.includes('PERDIDA')) colorPill = '#dc3545'; // Rojo

            tr.innerHTML = `
                <td style="font-size: 12px; color: #555;">${fecha}</td>
                <td style="font-weight: bold;">👤 ${log.usuario_nombre}</td>
                <td><span style="background-color: ${colorPill}; color: ${colorPill==='#ffc107'?'black':'white'}; padding: 4px 8px; border-radius: 12px; font-size: 11px; font-weight: bold;">${log.accion}</span></td>
                <td>${log.detalles}</td>
            `;
            tbody.appendChild(tr);
        });

    } catch (error) {
        console.error(error);
        tbody.innerHTML = '<tr><td colspan="4" class="text-center" style="color:red;">Error de conexión</td></tr>';
    }
}