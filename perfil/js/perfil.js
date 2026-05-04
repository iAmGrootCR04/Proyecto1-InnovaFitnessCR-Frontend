const PERF_HOST = "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    const clienteId = localStorage.getItem("clienteId");

    if (!clienteId) {
        alert("Sesión no válida. Por favor inicia sesión.");
        window.location.href = "login.html";
        return;
    }

    cargarDatosPerfil(clienteId);
    document.getElementById("formPerfil").addEventListener("submit", (e) => {
        e.preventDefault();
        guardarCambiosPerfil(clienteId);
    });
});

async function cargarDatosPerfil(id) {
    try {
        const response = await fetch(`${PERF_HOST}${id}`);

        if (!response.ok) throw new Error("No se pudo obtener la información del cliente");

        const cliente = await response.json();

        document.getElementById("perf_nombre").innerText = cliente.usuario.nombre;
        document.getElementById("perf_email").innerText = cliente.usuario.email;
        document.getElementById("perf_peso_vista").innerText = `${cliente.peso} kg`;
        document.getElementById("perf_altura_vista").innerText = `${cliente.altura} m`;
        document.getElementById("perf_peso_input").value = cliente.peso;
        document.getElementById("perf_altura_input").value = cliente.altura;
        calcularIMCLocal(cliente.peso, cliente.altura);

    } catch (error) {
        console.error("Error:", error);

    }
}

function calcularIMCLocal(peso, altura) {
    if (peso > 0 && altura > 0) {
        const imc = (peso / (altura * altura)).toFixed(1);
        document.getElementById("perf_imc").innerText = imc;

        let estado = "";
        if (imc < 18.5) estado = "Bajo peso";
        else if (imc < 25) estado = "Peso normal";
        else if (imc < 30) estado = "Sobrepeso";
        else estado = "Obesidad";

        document.getElementById("perf_imc_estado").innerText = estado;
    }
}

async function guardarCambiosPerfil(id) {
    const peso = document.getElementById("perf_peso_input").value;
    const altura = document.getElementById("perf_altura_input").value;
    const passActual = document.getElementById("perf_pass_actual").value;
    const passNueva = document.getElementById("perf_pass_nueva").value;

    const datosActualizar = {
        peso: peso,
        altura: altura,
        passwordActual: passActual,
        passwordNueva: passNueva
    };

    try {
        const response = await fetch(`${PERF_HOST}/clientes/${id}/update-profile`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datosActualizar)
        });

        if (response.ok) {
            alert("¡Perfil actualizado con éxito!");
            cargarDatosPerfil(id);
            document.getElementById("perf_pass_actual").value = "";
            document.getElementById("perf_pass_nueva").value = "";
        } else {
            const errorData = await response.json();
            alert("Error: " + (errorData.message || "No se pudo actualizar el perfil"));
        }
    } catch (error) {
        console.error("Error al guardar:", error);
        alert("Ocurrió un error en la conexión con el servidor");
    }
}
console.log("ID recuperado de localStorage:", localStorage.getItem("clienteId"));

async function testConexion() {
    try {
        const id = localStorage.getItem("clienteId");
        const resp = await fetch(`http://localhost:8080/clientes/${id}`);
        const data = await resp.json();
        console.log("Datos recibidos del servidor:", data);
    } catch (e) {
        console.error("Error de conexión al backend:", e);
    }
}
testConexion();