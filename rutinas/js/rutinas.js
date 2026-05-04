var API_BASE_URL_RUT = 'http://localhost:8080/rutinas';
var API_EJERCICIOS_URL_RUT = 'http://localhost:8080/ejercicios';

var agregados = [];
var ejerciciosCargados = [];
var todasLasRutinas = [];
var modalEj = null;
var editandoId = null;

if (typeof esAdmin !== 'function') {
    window.esAdmin = function () {
        return localStorage.getItem('rol') === 'ROLE_ADMIN';
    };
}

window.aplicarPermisos = function () {
    const formulario = document.getElementById('seccionFormularioAdmin');
    const filtrosFav = document.querySelector('.filtros-container');
    const rol = localStorage.getItem('rol');

    if (formulario) {
        if (rol === 'ROLE_ADMIN') {
            formulario.style.setProperty('display', 'block', 'important');
            if (filtrosFav) filtrosFav.style.display = 'none';
        } else {
            formulario.style.display = 'none';
            if (filtrosFav) filtrosFav.style.display = 'flex';
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        aplicarPermisos();
        cargarCatalogo();
    }, 100);
});

function actualizarEstadoCategoria() {
    const selectorCat = document.getElementById('rCat');
    if (selectorCat) {
        selectorCat.disabled = agregados.length > 0;
    }
}

window.filtrarEjercicios = async function () {
    const selectorCat = document.getElementById('rCat');
    if (!selectorCat) return;

    const categoria = selectorCat.value.toUpperCase();
    const sec = document.getElementById('secEjercicios');
    let token = localStorage.getItem('token');

    if (!categoria) {
        if (sec) sec.style.display = 'none';
        return;
    }

    try {
        const lista = document.getElementById('listaEjercicios');
        if (lista) lista.innerHTML = '<p class="text-center">Cargando ejercicios...</p>';
        if (sec) sec.style.display = 'block';

        const response = await fetch(`${API_EJERCICIOS_URL_RUT}/por-categoria/${categoria}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        ejerciciosCargados = await response.json();
        renderizarListaDisponibles();
    } catch (error) { console.error("Error al filtrar:", error); }
};

function renderizarListaDisponibles() {
    const lista = document.getElementById('listaEjercicios');
    if (!lista) return;

    const disponibles = ejerciciosCargados.filter(e => !agregados.some(a => a.ejercicioId === e.id));

    lista.innerHTML = disponibles.map(e => `
        <div class="rf-ej-row">
            <div class="rf-ej-thumb">
              <img src="${e.imagenUrl || 'images/placeholder.png'}" alt="${e.nombre}" />
            </div>
            <div class="rf-ej-info">
                <div class="rf-ej-nombre">${e.nombre}</div>
                <div class="rf-ej-musculo">${e.categoria}</div>
            </div>
            <button class="rf-btn rf-btn-info" onclick="window.abrirModal(${e.id}, '${e.nombre.replace(/'/g, "\\'")}')">+ Seleccionar</button>
        </div>
    `).join('');
}

window.abrirModal = function (id, nombre) {
    modalEj = { id, nombre };
    document.getElementById('mSeries').value = '4';
    document.getElementById('mReps').value = '12';
    document.getElementById('mDescanso').value = '60s';
    document.getElementById('modalTitulo').textContent = nombre;
    document.getElementById('overlay').classList.add('active');
};

window.cerrarModal = function () {
    document.getElementById('overlay').classList.remove('active');
    modalEj = null;
};

window.confirmarEjercicio = function () {
    const series = document.getElementById('mSeries').value;
    const reps = document.getElementById('mReps').value;
    const desc = document.getElementById('mDescanso').value.trim();

    agregados.push({
        ejercicioId: modalEj.id,
        _nombre: modalEj.nombre,
        series: parseInt(series),
        repeticiones: parseInt(reps),
        descanso: desc,
        orden: agregados.length + 1
    });

    cerrarModal();
    renderAgregados();
    renderizarListaDisponibles();
    actualizarEstadoCategoria();
};

function renderAgregados() {
    const sec = document.getElementById('secAgregados');
    const lista = document.getElementById('listaAgregados');
    if (!sec || !lista) return;

    sec.style.display = agregados.length ? 'block' : 'none';

    lista.innerHTML = agregados.map((ej, i) => {
        const ejercicioCompleto = ejerciciosCargados.find(item => item.id === ej.ejercicioId) || {};
        return `
            <div class="rf-ag-card">
              <div class="rf-ag-thumb">
                <img src="${ejercicioCompleto.imagenUrl || 'images/placeholder.png'}" alt="${ej._nombre}">
              </div>
              <div class="rf-ag-info">
                <div class="rf-ag-nombre">${ej._nombre}</div>
                <div class="rf-badges">
                  <span class="rf-badge rf-badge-s">${ej.series} series</span>
                  <span class="rf-badge rf-badge-r">${ej.repeticiones} reps</span>
                  <span class="rf-badge rf-badge-d">${ej.descanso}</span>
                </div>
              </div>
              <button class="rf-btn rf-btn-danger" onclick="quitarEjercicio(${i})">✕</button>
            </div>
        `;
    }).join('');
}
window.quitarEjercicio = function (i) {
    agregados.splice(i, 1);
    renderAgregados();
    renderizarListaDisponibles();
    actualizarEstadoCategoria();
};


window.guardarRutina = async function () {
    let token = localStorage.getItem('token');

    const nombre = document.getElementById('rNombre').value.trim();
    if (!nombre || agregados.length === 0) {
        alert("Por favor completa el nombre y añade al menos un ejercicio.");
        return;
    }

    const dto = {
        nombre: nombre,
        descripcion: document.getElementById('rDesc').value.trim(),
        nivelDificultad: document.getElementById('rDif').value,
        categoria: document.getElementById('rCat').value,
        ejercicios: agregados.map((ej, index) => ({
            ejercicioId: ej.ejercicioId,
            series: ej.series,
            repeticiones: ej.repeticiones,
            descanso: ej.descanso,
            orden: index + 1
        }))
    };

    const metodo = editandoId ? 'PUT' : 'POST';
    const url = editandoId ? `${API_BASE_URL_RUT}/${editandoId}` : API_BASE_URL_RUT;

    try {
        const response = await fetch(url, {
            method: metodo,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(dto)
        });

        if (response.ok) {
            alert(editandoId ? '¡Rutina actualizada correctamente!' : '¡Rutina guardada!');
            location.reload();
        } else {
            alert("Error al procesar la solicitud.");
        }
    } catch (e) {
        console.error(e);
        alert('Error de conexión.');
    }
};


window.cargarCatalogo = async function () {
    let token = localStorage.getItem('token');
    try {
        const response = await fetch(API_BASE_URL_RUT, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        todasLasRutinas = await response.json();
        renderizarCatalogo(todasLasRutinas);
    } catch (e) { console.error("Error al cargar catálogo", e); }
};

function renderizarCatalogo(lista) {
    const contenedor = document.getElementById('contenedorCatalogo');
    if (!contenedor) return;

    const isAdmin = window.esAdmin();
    const clienteIdActual = parseInt(localStorage.getItem('userId'));

    contenedor.innerHTML = lista.map(rutina => {
        const esFav = rutina.clientesQueLaPrefieren?.some(c => c.id === clienteIdActual);

        const botonesAdmin = `
            <button class="rf-btn rf-btn-info" onclick="editarRutina(${rutina.id})" title="Editar">
                <i class="bi bi-pencil-square"></i>
            </button>
            <button class="rf-btn rf-btn-danger" onclick="eliminarRutina(${rutina.id})" title="Eliminar">
                <i class="bi bi-trash"></i>
            </button>
        `;

        const botonesUsuario = `
            <button class="rf-btn-fav" onclick="toggleFavorito(${rutina.id})">
                <i class="${esFav ? 'bi-heart-fill text-danger' : 'bi-heart'}" id="fav-icon-${rutina.id}"></i>
            </button>
        `;

        return `
            <div class="rutina-card">
                <div class="rutina-info">
                    <span class="badge-categoria">${rutina.categoria || 'General'}</span>
                    <h3>${rutina.nombre}</h3>
                    <p>${rutina.descripcion || ''}</p>
                </div>
                <div class="rutina-actions">
                    ${isAdmin ? botonesAdmin : botonesUsuario}
                    <button class="rf-btn rf-btn-neutral" onclick="verMas(${rutina.id})">Detalles</button>
                </div>
            </div>
        `;
    }).join('');
}

window.editarRutina = function (id) {
    const rutina = todasLasRutinas.find(r => r.id === id);
    if (!rutina) return;

    editandoId = id;

    document.getElementById('rNombre').value = rutina.nombre;
    document.getElementById('rDesc').value = rutina.descripcion;
    document.getElementById('rDif').value = rutina.nivelDificultad;
    document.getElementById('rCat').value = rutina.categoria;

    agregados = (rutina.ejerciciosRutina || []).map(re => ({
        ejercicioId: re.ejercicio.id,
        _nombre: re.ejercicio.nombre,
        series: re.series,
        repeticiones: re.repeticiones,
        descanso: re.descanso,
        orden: re.orden
    }));

    renderAgregados();
    window.filtrarEjercicios();
    actualizarEstadoCategoria();

    document.getElementById('btnGuardar').textContent = "ACTUALIZAR RUTINA";
    document.getElementById('seccionFormularioAdmin').scrollIntoView({ behavior: 'smooth' });
};

window.eliminarRutina = async function (id) {
    if (!confirm("¿Seguro que deseas eliminar esta rutina?")) return;
    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_BASE_URL_RUT}/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) { alert("Rutina eliminada."); cargarCatalogo(); }
    } catch (e) { console.error(e); }
};


window.toggleFavorito = async function (rutinaId) {
    const token = localStorage.getItem('token');
    const clienteId = localStorage.getItem('userId');
    if (!clienteId) return;

    const icon = document.getElementById(`fav-icon-${rutinaId}`);
    const esFav = icon.classList.contains('bi-heart-fill');
    const metodo = esFav ? 'DELETE' : 'POST';

    try {
        await fetch(`http://localhost:8080/clientes/${clienteId}/favoritas/${rutinaId}`, {
            method: metodo,
            headers: { 'Authorization': `Bearer ${token}` }
        });
        cargarCatalogo();
    } catch (e) { console.error(e); }
};

window.verMas = function (id) {
    const rutina = todasLasRutinas.find(r => r.id === id);
    if (!rutina) return;

    const ejerciciosArr = rutina.ejerciciosRutina || [];

    const filasHtml = ejerciciosArr.length > 0
        ? ejerciciosArr.map(re => {
            const ej = re.ejercicio || {};
            return `
                <tr>
                    <td class="rf-td-ej">
                      <div class="rf-detalle-ej">
                        <img class="rf-detalle-img" src="${ej.imagenUrl || 'images/placeholder.png'}" alt="${ej.nombre || 'Ejercicio'}" />
                        <span>${ej.nombre || 'Ejercicio'}</span>
                      </div>
                    </td>
                    <td class="rf-td-val">${re.series || '--'}</td>
                    <td class="rf-td-val">${re.repeticiones || '--'}</td>
                    <td class="rf-td-val">${re.descanso || '--'}</td>
                </tr>
            `;
        }).join('')
        : '<tr><td colspan="4" style="text-align:center; padding:20px;">No hay ejercicios</td></tr>';

    const modalBody = document.querySelector('.rf-modal');
    if (!window.modalOriginalHTML) window.modalOriginalHTML = modalBody.innerHTML;

    modalBody.innerHTML = `
        <div class="rf-modal-header-table">
            <h3 style="margin:0; color:white;">${rutina.nombre.toUpperCase()}</h3>
        </div>
        <div class="rf-table-container">
            <table class="rf-custom-table">
                <thead>
                    <tr>
                        <th>EJERCICIO</th><th>SERIES</th><th>REPS</th><th>DESCANSO</th>
                    </tr>
                </thead>
                <tbody>${filasHtml}</tbody>
            </table>
        </div>
        <div class="rf-modal-actions">
            <button class="rf-btn rf-btn-neutral" onclick="window.cerrarDetalleRutina()">VOLVER</button>
        </div>
    `;

    document.getElementById('overlay').classList.add('active');
};

window.cerrarDetalleRutina = function () {
    document.getElementById('overlay').classList.remove('active');
    if (window.modalOriginalHTML) document.querySelector('.rf-modal').innerHTML = window.modalOriginalHTML;
};