const API_URL = "api/activos";
const API_URL_EMPLEADOS = "api/empleados";
const API_URL_ASIGNACIONES = "api/asignaciones";

const tbody = document.querySelector(".data-table tbody");
const searchInput = document.getElementById("search");
const searchButton = document.getElementById("search-button");
const estadoFilter = document.getElementById("filtro-estado");
const asignadoFilter = document.getElementById("filtro-asignado");
const areaFilter = document.getElementById("filtro-area");

// --- VARIABLES DE PAGINACIÓN ---
let currentPage = 1;
const itemsPerPage = 10;
let totalPages = 1;

// --- UTILIDAD: Obtener Token ---
const getAuthHeaders = () => {
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
    };
};

// Obtener empleados
const getEmpleados = async () => {
    try {
        const response = await fetch(API_URL_EMPLEADOS, { 
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } 
        });
        if (!response.ok) throw new Error(`Error ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error("❌ Error al obtener empleados:", error);
        return [];
    }
};

// Actualizar estado
const actualizarEstado = async (activoId, estado) => {
    try {
        const response = await fetch(`${API_URL}/${activoId}/estado`, {
            method: "PUT",
            headers: getAuthHeaders(),
            body: JSON.stringify({ estado: estado }),
        });
        if (!response.ok) throw new Error(`Error: ${response.status}`);

        Swal.fire({
            icon: 'success',
            title: 'Estado actualizado',
            timer: 1500,
            showConfirmButton: false
        });

        loadActivos(searchInput ? searchInput.value.trim() : "");
    } catch (error) {
        console.error("❌ Error al actualizar estado:", error);
        Swal.fire("Error", "No se pudo actualizar el estado", "error");
    }
};

// Asignar nuevo activo
const asignarNuevoActivo = async (activoId, empleadoId) => {
    try {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const fechaAsignacion = `${year}-${month}-${day}`;

        const response = await fetch(`${API_URL}/${activoId}/asignar`, {
            method: "POST",
            headers: getAuthHeaders(),
            body: JSON.stringify({
                empleado_id: empleadoId,
                fecha_asignacion: fechaAsignacion
            })
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Error al asignar el activo");

        Swal.fire({
            icon: 'success',
            title: 'Asignado',
            timer: 2000
        });

        loadActivos(searchInput ? searchInput.value.trim() : "");
    } catch (error) {
        console.error("❌ Error al asignar activo:", error);
        Swal.fire("Error", error.message, "error");
    }
};

// Cargar activos
const loadActivos = async (filter = "") => {
    try {
        tbody.innerHTML = `<tr><td colspan="12" style="text-align: center;">⏳ Cargando datos...</td></tr>`;

        const response = await fetch(API_URL, { 
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } 
        });
        
        if (!response.ok) throw new Error(`Error ${response.status}`);

        const data = await response.json();
        const empleados = await getEmpleados();

        const empleadosMap = {};
        empleados.forEach(emp => {
            empleadosMap[emp.id] = { nombre: emp.nombre, area_id: emp.area_id };
        });

        const activosConEmpleados = data.map(item => ({
            ...item,
            nombre_empleado: item.empleado_id_asignado
                ? (empleadosMap[item.empleado_id_asignado]?.nombre || "Desconocido")
                : "No asignado",
            area: item.area || "Sin área"
        }));

        if (areaFilter && areaFilter.options.length <= 1) {
            const currentArea = areaFilter.value;
            const areasUnicas = [...new Set(activosConEmpleados.map(i => i.area).filter(Boolean))].sort();
            areaFilter.innerHTML = '<option value="">Todas las áreas</option>';
            areasUnicas.forEach(area => {
                const option = document.createElement("option");
                option.value = area;
                option.textContent = area;
                if (area === currentArea) option.selected = true;
                areaFilter.appendChild(option);
            });
        }

        const estadoSeleccionado = estadoFilter ? estadoFilter.value : "";
        const asignadoSeleccionado = asignadoFilter ? asignadoFilter.value : "";
        const areaSeleccionada = areaFilter ? areaFilter.value : "";

        const filteredData = activosConEmpleados.filter(item => {
            const searchTerm = filter.toLowerCase();
            const coincideBusqueda =
                (item.ItemCode && item.ItemCode.toLowerCase().includes(searchTerm)) ||
                (item.ItemName && item.ItemName.toLowerCase().includes(searchTerm)) ||
                (item.marca && item.marca.toLowerCase().includes(searchTerm)) ||
                (item.modelo && item.modelo.toLowerCase().includes(searchTerm)) ||
                (item.area && item.area.toLowerCase().includes(searchTerm)) ||
                (item.nombre_empleado && item.nombre_empleado.toLowerCase().includes(searchTerm));

            const coincideEstado = !estadoSeleccionado || item.estado === estadoSeleccionado;
            
            const coincideAsignado =
                !asignadoSeleccionado ||
                (asignadoSeleccionado === "asignado" && item.empleado_id_asignado && item.estado !== "Pérdida") ||
                (asignadoSeleccionado === "no_asignado" && !item.empleado_id_asignado);

            const coincideArea = !areaSeleccionada || item.area === areaSeleccionada;

            return coincideBusqueda && coincideEstado && coincideAsignado && coincideArea;
        });

        totalPages = Math.ceil(filteredData.length / itemsPerPage);
        if (currentPage > totalPages) currentPage = totalPages || 1;
        if (currentPage < 1) currentPage = 1;

        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginatedItems = filteredData.slice(startIndex, endIndex);

        renderPaginationControls();

        if (!paginatedItems.length) {
            tbody.innerHTML = `<tr><td colspan="12" style="text-align: center;">No se encontraron resultados.</td></tr>`;
            return;
        }

        tbody.innerHTML = "";

        paginatedItems.forEach(item => {
            const fechaCompra = item.fecha_compra ? item.fecha_compra.split("T")[0] : "-";
            const marca = item.marca || "-";
            const modelo = item.modelo || "-";

            let incidenciasHtml = `<span style="color: #ccc;">0</span>`;
if (item.total_incidencias > 0) {
    incidenciasHtml = `<button class="btn-icon btn-ia-popup" data-id="${item.id}" data-nombre="${item.ItemName}" style="color: red; font-weight: bold; font-size: 1.2em; border:none; background:transparent; cursor:pointer;" title="Predicción de vida útil">${item.total_incidencias} 🛠️</button>`;
}
            // --- 1. PREPARAR ELEMENTOS (Estado, Propietario, Historial) ---
            
            // Selector Estado

const estadoSelect = document.createElement("select");
estadoSelect.className = "estado-select";

// Usamos un objeto para mapear Valor -> Etiqueta Visual
const estados = [
    { valor: "Disponible", etiqueta: "Disponible" },
    { valor: "Pérdida", etiqueta: "No disponible" } // Aquí ocurre la magia
];

estados.forEach(itemEstado => {
    const option = document.createElement("option");
    
    // Lo que se guarda internamente (Pérdida)
    option.value = itemEstado.valor; 
    
    // Lo que el usuario ve en pantalla (No disponible)
    option.textContent = itemEstado.etiqueta; 
    
    // La comparación lógica sigue funcionando con el valor original
    if (item.estado === itemEstado.valor) option.selected = true;
    
    estadoSelect.appendChild(option);
});
            const btnSaveEstado = document.createElement("button");
            btnSaveEstado.textContent = "💾";
            btnSaveEstado.className = "btn-icon btn-blue";
            btnSaveEstado.onclick = () => actualizarEstado(item.id, estadoSelect.value);

            // Selector Propietario
            const propietarioSelect = document.createElement("select");
            propietarioSelect.className = "propietario-select";
            const defaultOp = document.createElement("option");
            defaultOp.value = "";
            defaultOp.textContent = "Seleccionar...";
            defaultOp.selected = !item.empleado_id_asignado;
            defaultOp.disabled = true;
            propietarioSelect.appendChild(defaultOp);
            Object.keys(empleadosMap).forEach(id => {
                const option = document.createElement("option");
                option.value = id;
                option.textContent = empleadosMap[id].nombre;
                if (String(item.empleado_id_asignado) === String(id)) option.selected = true;
                propietarioSelect.appendChild(option);
            });
            const btnSaveProp = document.createElement("button");
            btnSaveProp.textContent = "💾";
            btnSaveProp.className = "btn-icon btn-green";
            btnSaveProp.onclick = () => {
                if(!propietarioSelect.value) return Swal.fire("Aviso", "Selecciona un empleado primero", "warning");
                asignarNuevoActivo(item.id, propietarioSelect.value);
            };

            // Botón Historial
            const btnHistorial = document.createElement("button");
            btnHistorial.innerHTML = "📜";
            btnHistorial.className = "btn-icon btn-gray";
            btnHistorial.title = "Ver Historial";
            btnHistorial.onclick = () => verHistorial(item.id, item.ItemName);

            //Botón Editar
            const btnEditar = document.createElement("button");
            btnEditar.innerHTML = "✏️";
            btnEditar.className = "btn-icon btn-blue";
            btnEditar.title = "Editar datos por error de tipeo";
            btnEditar.onclick = () => abrirModalEditarActivo(item);
            // --- 2. CONSTRUIR FILA ---
            const row = document.createElement("tr");

            // Celdas de Texto (Columnas 1-9)
            row.innerHTML = `
                <td>${item.ItemCode || "S/N"}</td>
                <td><strong style="color:var(--primary-color)">${item.ItemName || "N/A"}</strong></td>
                <td>${marca}</td>
                <td>${modelo}</td>
                <td>${fechaCompra}</td>
                <td>${item.Price ? (item.Currency === 'PEN' ? 'S/' : '$') + parseFloat(item.Price).toFixed(2) : "-"}</td>
                <td>${item.Currency || "USD"}</td>
                <td>${item.area || '<span class="badge gray">Sin Área</span>'}</td>
                <td class="text-center">${incidenciasHtml}</td>
            `;

            // --- CELDAS INTERACTIVAS ---

            // A) Columna Asignado a
            const tdAsignacion = document.createElement("td");
            if (item.estado === "Pérdida") {
                tdAsignacion.innerHTML = `<span class="badge red" style="background:#ffcccc; color:#cc0000; padding:2px 6px; border-radius:4px; font-size:11px;">No Asignable</span>`;
            } else {
                const divAsig = document.createElement("div");
                divAsig.style.display = "flex";
                divAsig.style.gap = "5px";
                divAsig.style.alignItems = "center";
                divAsig.appendChild(propietarioSelect);
                divAsig.appendChild(btnSaveProp);
                tdAsignacion.appendChild(divAsig);
            }
            row.appendChild(tdAsignacion);

            // B) Columna Historial y Edición
            const tdAcciones = document.createElement("td");
            tdAcciones.style.textAlign = "center";
            tdAcciones.style.whiteSpace = "nowrap"; 
            tdAcciones.appendChild(btnHistorial);
            tdAcciones.appendChild(btnEditar); 
            row.appendChild(tdAcciones);

            // C) Columna Estado 
            const tdEstado = document.createElement("td");
            const divEstado = document.createElement("div");
            divEstado.style.display = "flex";
            divEstado.style.gap = "5px";
            divEstado.style.alignItems = "center";
            divEstado.appendChild(estadoSelect);
            divEstado.appendChild(btnSaveEstado);
            tdEstado.appendChild(divEstado);
            row.appendChild(tdEstado);
            tbody.appendChild(row);
        });

        $('.propietario-select').select2({
        placeholder: "Buscar empleado...",
        width: '180px',
        allowClear: true
    });

    } catch (error) {
        console.error("❌ Error al cargar activos:", error);
        tbody.innerHTML = `<tr><td colspan="12" style="text-align: center; color: red;">Error de conexión. Intente recargar.</td></tr>`;
    }
};

// --- RENDER PAGINATION ---
const renderPaginationControls = () => {
    let paginationContainer = document.getElementById("pagination-controls");
    if (!paginationContainer) {
        const tableContainer = document.querySelector(".table-container") || document.querySelector(".data-table");
        if (tableContainer) {
            paginationContainer = document.createElement("div");
            paginationContainer.id = "pagination-controls";
            paginationContainer.className = "pagination-controls";
            paginationContainer.style.marginTop = "15px";
            paginationContainer.style.display = "flex";
            paginationContainer.style.justifyContent = "center";
            paginationContainer.style.gap = "15px";
            paginationContainer.style.alignItems = "center";
            tableContainer.parentNode.insertBefore(paginationContainer, tableContainer.nextSibling);
        } else { return; }
    }

    paginationContainer.innerHTML = "";

    const createBtn = (text, onClick, disabled) => {
        const btn = document.createElement("button");
        btn.textContent = text;
        btn.className = "btn-pagination";
        btn.disabled = disabled;
        btn.onclick = onClick;
        return btn;
    };

    paginationContainer.appendChild(createBtn("⬅ Anterior", () => {
        if (currentPage > 1) { currentPage--; loadActivos(searchInput ? searchInput.value.trim() : ""); }
    }, currentPage === 1));

    const pageInfo = document.createElement("span");
    pageInfo.style.fontWeight = "bold";
    pageInfo.textContent = ` Página ${currentPage} de ${totalPages > 0 ? totalPages : 1} `;
    paginationContainer.appendChild(pageInfo);

    paginationContainer.appendChild(createBtn("Siguiente ➡", () => {
        if (currentPage < totalPages) { currentPage++; loadActivos(searchInput ? searchInput.value.trim() : ""); }
    }, currentPage >= totalPages));
};

// --- EXPORTAR A PDF (CON INCIDENCIAS Y ASIGNADO) ---
async function exportarPDF() {
    try {
        const response = await fetch(API_URL, { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } });
        const activos = await response.json();
        
        const estVal = estadoFilter ? estadoFilter.value : "";
        const asigVal = asignadoFilter ? asignadoFilter.value : "";
        const areaVal = areaFilter ? areaFilter.value : "";

        let data = activos;
        if (estVal) data = data.filter(a => a.estado === estVal);
        if (areaVal) data = data.filter(a => a.area === areaVal);
        if (asigVal === "asignado") data = data.filter(a => a.empleado_id_asignado && a.estado !== "Pérdida");
        else if (asigVal === "no_asignado") data = data.filter(a => !a.empleado_id_asignado);

        const jspdfLib = window.jspdf || window.jsPDF;
        if (!jspdfLib) return Swal.fire("Error", "Librería PDF no cargada", "error");

        const { jsPDF } = jspdfLib.umd ? jspdfLib.umd : (typeof jspdfLib === 'function' ? { jsPDF: jspdfLib } : jspdfLib);
        const doc = new jsPDF('l', 'mm', 'a4'); // Landscape (Horizontal)

        doc.setFontSize(14);
        doc.text("Reporte de Activos TI", 14, 15);
        doc.setFontSize(10);
        doc.text(`Fecha: ${new Date().toLocaleString()}`, 14, 22);
        
        doc.autoTable({
            // ✅ AGREGAMOS LAS COLUMNAS NUEVAS EN EL ENCABEZADO
            head: [["Serie", "Equipo", "Marca", "Modelo", "Estado", "Área", "Incid.", "Asignado a", "Moneda", "Precio"]],
            body: data.map(a => [
                a.ItemCode || "-",
                a.ItemName || "-",
                a.marca || "-",
                a.modelo || "-",
                a.estado || "-",
                a.area || "Sin Asignar",
                // ✅ DATOS NUEVOS
                a.total_incidencias || 0,
                a.nombre_empleado || "No Asignado",
                // DATOS FINANCIEROS AL FINAL
                a.Currency || "USD",
                (parseFloat(a.Price) || 0).toFixed(2) // Precio corregido
            ]),
            startY: 28,
            theme: 'grid',
            styles: { fontSize: 8 }, // Letra pequeña para que quepa todo
            headStyles: { fillColor: [41, 128, 185] },
            columnStyles: {
                0: { cellWidth: 25 }, // Serie
                1: { cellWidth: 25 }, // Equipo
                7: { cellWidth: 35 }  // Asignado a
            }
        });

        doc.save("reporte_activos_completo.pdf");
    } catch (e) {
        console.error(e);
        Swal.fire("Error", "Fallo al generar PDF: " + e.message, "error");
    }
}

// --- EXPORTAR A EXCEL  ---
async function exportarExcel() {
    try {
        const response = await fetch(API_URL, { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } });
        const activos = await response.json();
        
        //  mismos filtros que en pantalla 
        const estVal = estadoFilter ? estadoFilter.value : "";
        const asigVal = asignadoFilter ? asignadoFilter.value : "";
        const areaVal = areaFilter ? areaFilter.value : "";
        
        let data = activos;
        if (estVal) data = data.filter(a => a.estado === estVal);
        if (areaVal) data = data.filter(a => a.area === areaVal);
        if (asigVal === "asignado") data = data.filter(a => a.empleado_id_asignado && a.estado !== "Pérdida");
        else if (asigVal === "no_asignado") data = data.filter(a => !a.empleado_id_asignado);

        if (typeof XLSX === 'undefined') return Swal.fire("Error", "Librería Excel no cargada", "error");

        // Definimos las filas
        const rows = [
            // 1. Encabezados (Igual que el PDF)
            ["Código", "Nombre", "Marca", "Modelo", "Fecha Compra", "Estado", "Área", "Incidencias", "Asignado a", "Moneda", "Precio"],
            
            // 2. Datos Mapeados
            ...data.map(a => [
                a.ItemCode || "-",
                a.ItemName || "-",
                a.marca || "-",
                a.modelo || "-",
                a.fecha_compra ? a.fecha_compra.split("T")[0] : "-",
                a.estado || "-",
                a.area || "Sin Área",
                a.total_incidencias || 0,
                a.nombre_empleado || "No Asignado", 
                a.Currency || "USD",
                parseFloat(a.Price) || 0.00 //  Número puro para que Excel funcione bien
            ])
        ];

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.aoa_to_sheet(rows);

        // Ajustar ancho de columnas para que se vea bonito al abrir
        const wscols = [
            {wch: 15}, // Código
            {wch: 20}, // Nombre
            {wch: 15}, // Marca
            {wch: 15}, // Modelo
            {wch: 12}, // Fecha
            {wch: 12}, // Estado
            {wch: 15}, // Área
            {wch: 10}, // Incidencias
            {wch: 25}, // Asignado a (Ancho extra para nombre completo)
            {wch: 8},  // Moneda
            {wch: 12}  // Precio
        ];
        ws['!cols'] = wscols;

        XLSX.utils.book_append_sheet(wb, ws, "Inventario");
        XLSX.writeFile(wb, "inventario_completo.xlsx");

    } catch (e) {
        console.error(e);
        Swal.fire("Error", "Fallo al exportar Excel", "error");
    }
}

// --- EVENT LISTENERS ---
document.addEventListener("DOMContentLoaded", () => {
    loadActivos();

    if (searchButton) searchButton.addEventListener("click", () => { currentPage = 1; loadActivos(searchInput.value.trim()); });
    if (searchInput) searchInput.addEventListener("keyup", (e) => { 
        if(e.key === "Enter") { currentPage = 1; loadActivos(searchInput.value.trim()); }
    });
    
    [estadoFilter, asignadoFilter, areaFilter].forEach(filtro => {
        if(filtro) filtro.addEventListener("change", () => { currentPage = 1; loadActivos(searchInput ? searchInput.value.trim() : ""); });
    });

    const setupModal = () => {
        const exportModal = document.getElementById("exportModal");
        if(!exportModal) return;

        document.getElementById("btn-exportar-todo")?.addEventListener("click", () => exportModal.style.display = "flex");
        document.getElementById("modal-close")?.addEventListener("click", () => exportModal.style.display = "none");
        
        document.getElementById("btn-confirm-pdf")?.addEventListener("click", async () => {
            exportModal.style.display = "none";
            Swal.fire({ title: 'Generando PDF...', didOpen: () => Swal.showLoading() });
            await exportarPDF();
            Swal.close();
        });

        document.getElementById("btn-confirm-excel")?.addEventListener("click", async () => {
            exportModal.style.display = "none";
            Swal.fire({ title: 'Generando Excel...', didOpen: () => Swal.showLoading() });
            await exportarExcel();
            Swal.close();
        });

        window.onclick = (e) => { if (e.target == exportModal) exportModal.style.display = "none"; };
    };
    setupModal();
});

// --- VER HISTORIAL  ---
async function verHistorial(id, nombre) {
    try {
        Swal.fire({ title: 'Cargando historial...', didOpen: () => Swal.showLoading() });

        const res = await fetch(`api/activos/${id}/historial`, { 
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } 
        });
        
        if(!res.ok) throw new Error("Error en API");
        const data = await res.json();
        
        Swal.close();

        // 1. Cabecera con SOLO 2 columnas
        let html = `<div style="max-height: 300px; overflow-y: auto;">
                    <table style="width:100%; text-align:left; border-collapse: collapse;">
                      <thead>
                        <tr style="background:#f4f4f4; border-bottom: 2px solid #ddd;">
                            <th style="padding:8px;">Fecha Asignación</th>
                            <th style="padding:8px;">Empleado</th>
                        </tr>
                      </thead>
                      <tbody>`;
        
        if (data.length === 0) {
            html += `<tr><td colspan="2" style="padding:10px; text-align:center;">Sin movimientos registrados.</td></tr>`;
        } else {
            // 2. Filas con SOLO Fecha y Nombre
            data.forEach(mov => {
                const desde = mov.fecha_asignacion ? mov.fecha_asignacion.split("T")[0] : "-";
                html += `<tr style="border-bottom: 1px solid #eee;">
                            <td style="padding:8px; color:#555;">${desde}</td>
                            <td style="padding:8px; font-weight:bold;">${mov.nombre_empleado || "Desconocido"}</td>
                         </tr>`;
            });
        }
        html += `</tbody></table></div>`;

        Swal.fire({
            title: `Historial: ${nombre}`,
            html: html,
            width: '600px', // Un poco más angosto ya que tiene menos columnas
            showCloseButton: true,
            focusConfirm: false
        });
    } catch (e) {
        Swal.fire("Error", "No se pudo cargar el historial", "error");
    }
}

async function predecirVidaUtil(activoId, nombreActivo) {
    Swal.fire({ 
        title: '🤖 Generando Perfil de Salud...', 
        text: 'La IA está analizando el historial completo del equipo.',
        didOpen: () => Swal.showLoading() 
    });

    try {
        const response = await fetch(`/api/predecir-vida/${activoId}`, {
            headers: getAuthHeaders()
        });
        
        if (!response.ok) throw new Error("Error de red");
        const data = await response.json();
        
        // Armar el HTML de la lista de incidencias
        let listaHtml = '<ul style="text-align: left; font-size: 13px; max-height: 180px; overflow-y: auto; padding-left: 15px; margin-bottom: 15px; list-style-type: none;">';
        
        if (data.incidencias && data.incidencias.length > 0) {
            data.incidencias.forEach(inc => {
                const colorBadge = inc.estado === 'Solucionado' ? '#28a745' : '#ffc107';
                const textColor = inc.estado === 'Solucionado' ? 'white' : 'black';
                const icono = inc.estado === 'Solucionado' ? '✅' : '⏳';
                
                listaHtml += `
                    <li style="margin-bottom: 10px; border-bottom: 1px solid #eee; padding-bottom: 8px;">
                        <b>${inc.fecha_reporte}</b>: ${inc.descripcion} <br>
                        <span style="display:inline-block; margin-top:4px; background:${colorBadge}; color:${textColor}; padding:2px 8px; border-radius:10px; font-size:10px; font-weight:bold;">
                            ${icono} ${inc.estado} ${inc.estado === 'Solucionado' ? `(Cierre: ${inc.fecha_solucion})` : ''}
                        </span>
                    </li>
                `;
            });
        } else {
            listaHtml += '<li><i>No hay incidencias registradas.</i></li>';
        }
        listaHtml += '</ul>';

        // Lanzar el popup final
        Swal.fire({
            title: `Perfil de Salud: ${nombreActivo}`,
            icon: 'info',
            width: '80%', // Aumentamos el ancho al 80% de la pantalla o un valor fijo como '900px'
            customClass: {
                container: 'my-swal-container'
            },
            html: `
                <div style="text-align:left; padding: 10px;">
                    <h4 style="font-size: 18px; margin-bottom: 15px; color:#2d3e50; border-bottom: 2px solid #eee; padding-bottom: 5px;">
                        📋 Historial de Incidencias Detallado
                    </h4>
                    
                    <div style="background: white; border: 1px solid #ddd; border-radius: 8px; margin-bottom: 20px;">
                        ${listaHtml}
                    </div>

                    <h4 style="font-size: 18px; margin-bottom: 10px; color:#6f42c1;">
                        🔮 Análisis Predictivo IA
                    </h4>
                    <div style="background:#f0f4f8; padding:20px; border-left:5px solid #6f42c1; border-radius:4px; font-size: 16px; line-height: 1.6; color: #333;">
                        ${data.prediccion}
                    </div>
                </div>
            `,
            confirmButtonColor: '#6f42c1',
            confirmButtonText: 'Cerrar Perfil de Salud',
            allowOutsideClick: false
        });
    } catch (error) {
        Swal.fire("Error", "No se pudo cargar el perfil de salud.", "error");
    }
}


async function abrirModalEditarActivo(item) {
    const fechaFormat = item.fecha_compra ? item.fecha_compra.split('T')[0] : '';

    const { value: formValues } = await Swal.fire({
        title: '✏️ Editar Datos del Activo',
        width: '650px', 
        html: `
            <div style="text-align: left; font-size: 14px; display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-top: 15px;">
                
                <div style="grid-column: span 2;">
                    <label>Código del Producto:</label>
                    <input id="swal-itemcode" class="swal2-input" style="width: 100%; margin: 0; text-transform: uppercase;" value="${item.ItemCode || ''}">
                </div>
                
                <div style="grid-column: span 2;">
                    <label>Nombre del Activo:</label>
                    <input id="swal-name" class="swal2-input" style="width: 100%; margin: 0; text-transform: uppercase;" value="${item.ItemName || ''}">
                </div>
                
                <div>
                    <label>Marca:</label>
                    <input id="swal-marca" class="swal2-input" style="width: 100%; margin: 0; text-transform: uppercase;" value="${item.marca || ''}">
                </div>
                
                <div>
                    <label>Modelo:</label>
                    <input id="swal-modelo" class="swal2-input" style="width: 100%; margin: 0; text-transform: uppercase;" value="${item.modelo || ''}">
                </div>
                
                <div>
                    <label>Fecha de Compra:</label>
                    <input id="swal-fecha" type="date" class="swal2-input" style="width: 100%; margin: 0;" value="${fechaFormat}">
                </div>

                <div style="display: flex; gap: 10px;">
                    <div style="flex: 1;">
                        <label>Precio:</label>
                        <input id="swal-precio" type="number" step="0.01" class="swal2-input" style="width: 100%; margin: 0;" value="${item.Price || 0}">
                    </div>
                    <div style="flex: 1;">
                        <label>Moneda:</label>
                        <select id="swal-moneda" class="swal2-input" style="width: 100%; margin: 0; padding: 0 10px;">
                            <option value="Soles" ${item.Currency === 'Soles' || item.Currency === 'SOL' ? 'selected' : ''}>Soles</option>
                            <option value="Dolares" ${item.Currency === 'Dolares' || item.Currency === 'USD' ? 'selected' : ''}>Dólares</option>
                        </select>
                    </div>
                </div>
            </div>
        `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: '💾 Guardar Cambios',
        cancelButtonText: 'Cancelar',
        preConfirm: () => {
            return {
                // DATOS EDITABLES (
                ItemCode: document.getElementById('swal-itemcode').value.trim().toUpperCase(),
                ItemName: document.getElementById('swal-name').value.trim().toUpperCase(),
                marca: document.getElementById('swal-marca').value.trim().toUpperCase(),
                modelo: document.getElementById('swal-modelo').value.trim().toUpperCase(),
                fecha_compra: document.getElementById('swal-fecha').value || null,
                Price: document.getElementById('swal-precio').value,
                Currency: document.getElementById('swal-moneda').value,
                
                // DATOS INTOCABLES 
                estado: item.estado,
                BarCode: item.BarCode, // El código de barras físico del escáner sigue protegido
                QuantityOnStock: item.QuantityOnStock,
                ItemsGroupCode: item.ItemsGroupCode,
                FechaBaja: item.FechaBaja,
                MotivoBaja: item.MotivoBaja
            }
        }
    });

    // Si el usuario confirma guardar
    if (formValues) {
        try {
            Swal.fire({ title: 'Actualizando...', didOpen: () => Swal.showLoading() });
            
            const response = await fetch(`/api/activos/${item.id}`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify(formValues)
            });

            if (!response.ok) throw new Error("Error al actualizar");

            Swal.fire({
                icon: 'success',
                title: '¡Actualizado!',
                text: 'El activo ha sido corregido exitosamente.',
                timer: 1500,
                showConfirmButton: false
            });
            
            loadActivos(document.getElementById("search") ? document.getElementById("search").value.trim() : ""); 

        } catch (error) {
            console.error("Error al editar:", error);
            Swal.fire('Error', 'No se pudo actualizar el activo', 'error');
        }
    }
}




tbody.addEventListener('click', (e) => {
    const btnIA = e.target.closest('.btn-ia-popup');
    if (btnIA) {
        const activoId = btnIA.getAttribute('data-id');
        const nombreActivo = btnIA.getAttribute('data-nombre');
        predecirVidaUtil(activoId, nombreActivo);
    }
});




