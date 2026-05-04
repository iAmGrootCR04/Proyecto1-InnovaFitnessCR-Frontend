const US_HOST = "http://localhost:8080";

let us_data = [];
let us_clientes = [];
let us_id_creado = null;
let modoEdicion = false;
let cliente_editando_id = null;

// INIT
window.initUsuarios = function () {
  us_obtener();
};

// HEADERS
function us_headers() {
  return {
    "Content-Type": "application/json",
    "Authorization": "Bearer " + localStorage.getItem("token")
  };
}

async function us_obtener() {
  const resU = await fetch(`${US_HOST}/usuarios`, { headers: us_headers() });
  const resC = await fetch(`${US_HOST}/clientes`, { headers: us_headers() });
  if (!resC.ok) {
    console.error("Error al obtener clientes:", resC.status);
    return;
  }
  us_data = await resU.json();
  us_clientes = await resC.json();

  us_render(us_data);
}

function us_render(data) {
  const tabla = document.getElementById("us_tabla");
  tabla.innerHTML = "";

  const soloClientes = data.filter(u => u.rol && u.rol.toUpperCase() !== "ROLE_ADMIN");

  soloClientes.forEach(u => {
    const c = us_clientes.find(x => x.usuario && x.usuario.id === u.id);

    let imc = "-";
    if (c) {
      if (c.indiceMasaCorporal) {
        imc = c.indiceMasaCorporal.toFixed(2);
      } else if (c.peso > 0 && c.altura > 0) {
        let altMetros = c.altura > 3 ? c.altura / 100 : c.altura;
        imc = (c.peso / (altMetros * altMetros)).toFixed(2);
      }
    }

    let edadMostrada = (c && c.edad) ? c.edad : "-";

    tabla.innerHTML += `
      <tr>
        <td>${u.id}</td>
        <td>${u.nombre}</td>
        <td>${u.email}</td>
        <td>${u.telefono}</td>
        <td>${c ? c.peso + " kg" : "-"}</td>
        <td class="fw-bold">${edadMostrada}</td>
        <td>${c ? Math.round(c.altura > 3 ? c.altura : c.altura * 100) + " cm" : "-"}</td>
        <td class="fw-bold text-primary">${imc}</td>
        <td>${c ? "₡" + c.mensualidad : "-"}</td>
        <td>
          <div class="d-flex gap-1">
            <button class="btn btn-sm btn-outline-warning" onclick='us_editar(${JSON.stringify(u)})'>✏️</button>
            <button class="btn btn-sm btn-outline-danger" onclick='us_eliminar(${u.id})'>🗑️</button>
          </div>
        </td>
      </tr>
    `;
  });
}
async function us_crear() {
  const body = {
    nombre: us_nombre.value,
    email: us_email.value,
    contrasena: us_contrasena.value,
    telefono: us_telefono.value,
    rol: "ROLE_USER"
  };

  try {
    const res = await fetch(`${US_HOST}/usuarios`, {
      method: "POST",
      headers: us_headers(),
      body: JSON.stringify(body)
    });

    if (!res.ok) {
      alert("Error al crear usuario: " + res.status);
      return;
    }

    const usuario = await res.json();
    us_id_creado = usuario.id;

    document.getElementById("cl_form").style.display = "block";
    alert("Usuario creado. Complete los datos de salud.");

  } catch (error) {
    alert("Error de conexión.");
  }
}

function us_editar(u) {
  const cliente = us_clientes.find(c => c.usuario.id === u.id);

  us_id.value = u.id;
  us_nombre.value = u.nombre;
  us_email.value = u.email;
  us_telefono.value = u.telefono;

  if (cliente) {
    cl_peso.value = cliente.peso;
    cl_fechaNacimiento.value = cliente.fechaNacimiento || "";
    cl_altura.value = cliente.altura;
    cl_mensualidad.value = cliente.mensualidad;
    cliente_editando_id = cliente.id;
  }

  us_id_creado = u.id;
  modoEdicion = true;
  document.getElementById("cl_form").style.display = "block";
}

async function cl_crear() {

  let alturaValor = parseFloat(cl_altura.value);

  if (alturaValor > 3) {
    alturaValor = alturaValor / 100;
  }
  const body = {
    peso: cl_peso.value,
    fechaNacimiento: cl_fechaNacimiento.value,
    altura: alturaValor,
    mensualidad: cl_mensualidad.value,
    usuario: { id: us_id_creado }
  };

  if (modoEdicion) {
    await fetch(`${US_HOST}/usuarios/${us_id_creado}`, {
      method: "PUT",
      headers: us_headers(),
      body: JSON.stringify({
        nombre: us_nombre.value,
        email: us_email.value,
        telefono: us_telefono.value,
        contrasena: us_contrasena.value,
        rol: "ROLE_USER"
      })
    });

    await fetch(`${US_HOST}/clientes/${cliente_editando_id}`, {
      method: "PUT",
      headers: us_headers(),
      body: JSON.stringify(body)
    });
    alert("Actualizado con éxito");
  } else {
    await fetch(`${US_HOST}/clientes`, {
      method: "POST",
      headers: us_headers(),
      body: JSON.stringify(body)
    });
    alert("Cliente creado");
  }

  limpiarTodo();
  await us_obtener();
}

async function us_eliminar(id) {
  if (!confirm("¿Eliminar usuario y cliente?")) return;
  const cliente = us_clientes.find(c => c.usuario.id === id);
  if (cliente) {
    await fetch(`${US_HOST}/clientes/${cliente.id}`, { method: "DELETE", headers: us_headers() });
  }
  await fetch(`${US_HOST}/usuarios/${id}`, { method: "DELETE", headers: us_headers() });
  await us_obtener();
}

function limpiarTodo() {
  us_id.value = "";
  us_nombre.value = "";
  us_email.value = "";
  us_contrasena.value = "";
  us_telefono.value = "";

  cl_peso.value = "";
  cl_fechaNacimiento.value = "";
  cl_altura.value = "";
  cl_mensualidad.value = "";

  document.getElementById("cl_form").style.display = "none";
  us_id_creado = null;
  cliente_editando_id = null;
  modoEdicion = false;
}

function cl_cancelar() { limpiarTodo(); }