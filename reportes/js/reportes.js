const US_HOST_REPORT = "http://localhost:8080";

window.inicializarReportes = function () {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('rol');

    console.log("Verificando permisos para reportes...");

    if (!token || userRole !== 'ROLE_ADMIN') {
        alert("Acceso denegado: Se requieren permisos de Administrador.");
        document.getElementById("content").innerHTML = "<h2>No tiene permisos para ver esto.</h2>";
        return;
    }

    console.log("Cargando estadísticas para el panel de administración...");

    cargarReporteClientes();
    cargarReporteEjercicios();
    cargarReporteRutinas();
};

function getReportHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + localStorage.getItem("token")
    };
}

async function cargarReporteClientes() {
    try {

        const resTotal = await fetch(`${US_HOST_REPORT}/clientes/stats/total`, { headers: getReportHeaders() });
        const total = await resTotal.json();
        document.getElementById('total-clientes').innerText = total;

        const resIngresos = await fetch(`${US_HOST_REPORT}/clientes/stats/ingresos`, { headers: getReportHeaders() });
        const ingresos = await resIngresos.json();
        document.getElementById('ingreso-total').innerText = `₡${ingresos.toLocaleString()}`;

        const resEdad = await fetch(`${US_HOST_REPORT}/clientes/stats/promedio-edad`, { headers: getReportHeaders() });
        const edad = await resEdad.json();
        document.getElementById('promedio-edad').innerText = `${edad.toFixed(1)} años`;

    } catch (error) {
        console.error("Error en Clientes:", error);
        if (document.getElementById('total-clientes')) document.getElementById('total-clientes').innerText = "Error";
    }
}

async function cargarReporteEjercicios() {
    try {
        const resT = await fetch(`${US_HOST_REPORT}/ejercicios/stats/total`, { headers: getReportHeaders() });
        const total = await resT.json();
        document.getElementById('total-ejercicios').innerText = total;

        const resC = await fetch(`${US_HOST_REPORT}/ejercicios/stats/categorias-count`, { headers: getReportHeaders() });
        const catCount = await resC.json();
        document.getElementById('total-categorias').innerText = catCount;
    } catch (error) {
        console.error("Error en Ejercicios:", error);
    }
}

async function cargarReporteRutinas() {
    try {
        const resT = await fetch(`${US_HOST_REPORT}/rutinas/stats/total`, { headers: getReportHeaders() });
        const total = await resT.json();
        document.getElementById('total-rutinas').innerText = total;

        const resD = await fetch(`${US_HOST_REPORT}/rutinas/stats/dificultad`, { headers: getReportHeaders() });
        const dificultades = await resD.json();
        const listaDiv = document.getElementById('dificultad-lista');

        if (listaDiv) {
            listaDiv.innerHTML = '<strong style="display:block; margin-bottom:5px;">Por Dificultad:</strong>';
            dificultades.forEach(item => {
                listaDiv.innerHTML += `<div style="margin-left:10px;">• ${item[0]}: ${item[1]}</div>`;
            });
        }
    } catch (error) {
        console.error("Error en Rutinas:", error);
    }
}