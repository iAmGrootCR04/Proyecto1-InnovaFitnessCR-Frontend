const HOST = "http://localhost:8080";

let ejerciciosGlobal = [];

const CATEGORIAS = [
  "PECHO",
  "ESPALDA",
  "HOMBROS",
  "BRAZOS",
  "PIERNAS",
  "GLUTEO",
  "CORE"
];

function getToken() {
  return localStorage.getItem("token");
}

function esAdmin() {
  return localStorage.getItem("rol") === "ROLE_ADMIN";
}

function headers() {
  return {
    "Content-Type": "application/json",
    "Authorization": "Bearer " + getToken()
  };
}

function initEjercicios() {
  aplicarPermisosEjercicios();
  initCategorias();
  eventos();
  obtener();
  modoCrear();
}

function eventos() {
  document.getElementById("filtroCategoria")
    .addEventListener("change", aplicarFiltro);

  document.getElementById("imagenFile")
    .addEventListener("change", mostrarPreview);
}

function aplicarPermisosEjercicios() {
  if (!esAdmin()) {
    document.getElementById("form-ejercicio")?.classList.add("d-none");
  }
}

function mostrarPreview() {
  const archivo = document.getElementById("imagenFile").files[0];
  const preview = document.getElementById("imagenPreview");

  if (archivo) {
    const reader = new FileReader();
    reader.onload = function (e) {
      preview.innerHTML = `<img src="${e.target.result}" style="width:100%; height:100%; object-fit:cover;">`;
    };
    reader.readAsDataURL(archivo);
  } else {
    preview.innerHTML = `<span style="color:#999; font-size:12px;">Vista previa</span>`;
  }
}

function modoCrear() {
  document.getElementById("btnCrear").style.display = "inline-block";
  document.getElementById("btnActualizar").style.display = "none";
}

function modoEditar() {
  document.getElementById("btnCrear").style.display = "none";
  document.getElementById("btnActualizar").style.display = "inline-block";
}

function initCategorias() {

  const form = document.getElementById("categoria");
  form.innerHTML = `<option value="">Seleccione categoría</option>`;

  CATEGORIAS.forEach(c => {
    form.innerHTML += `<option value="${c}">${c}</option>`;
  });

  const filtro = document.getElementById("filtroCategoria");
  filtro.innerHTML = `<option value="TODOS">Todas</option>`;

  CATEGORIAS.forEach(c => {
    filtro.innerHTML += `<option value="${c}">${c}</option>`;
  });
}

async function obtener() {

  const tabla = document.getElementById("tabla");

  tabla.innerHTML = `
    <tr>
      <td colspan="6" class="text-center text-muted py-4">
        Cargando...
      </td>
    </tr>
  `;

  const res = await fetch(`${HOST}/ejercicios`, {
    headers: headers()
  });

  if (res.status === 401) {
    alert("Sesión expirada");
    localStorage.clear();
    return;
  }

  ejerciciosGlobal = await res.json();

  aplicarFiltro();
}

function aplicarFiltro() {

  const categoria = document.getElementById("filtroCategoria").value;

  const filtrados = categoria === "TODOS"
    ? ejerciciosGlobal
    : ejerciciosGlobal.filter(e => e.categoria === categoria);

  pintarTabla(filtrados);
}

function pintarTabla(data) {

  const tabla = document.getElementById("tabla");
  tabla.innerHTML = "";

  data.forEach(e => {
    tabla.innerHTML += `
      <tr>
        <td class="fw-semibold">${e.id}</td>
        <td>${e.nombre}</td>
        <td class="text-muted small">${e.descripcion}</td>
        <td>
          <img src="${e.imagenUrl}" 
               class="img-thumbnail rounded-3" 
               style="width: 70px; height: 70px; object-fit: cover;">
        </td>
        <td>
          <span class="badge bg-primary-subtle text-dark">
            ${e.categoria}
          </span>
        </td>
        <td>
          ${esAdmin() ? `
            <button class="btn btn-sm btn-outline-warning me-1"
              onclick='editar(${JSON.stringify(e)})'>✏️</button>
            <button class="btn btn-sm btn-outline-danger"
              onclick='eliminar(${e.id})'>🗑️</button>
          ` : ''}
        </td>
      </tr>
    `;
  });

  if (data.length === 0) {
    tabla.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-muted py-4">
          Sin resultados
        </td>
      </tr>
    `;
  }
}

async function crear() {

  if (!esAdmin()) return alert("No tiene permisos");

  const archivo = document.getElementById("imagenFile").files[0];

  if (!archivo) {
    return alert("Por favor selecciona una imagen");
  }

  const formData = new FormData();
  formData.append("nombre", document.getElementById("nombre").value);
  formData.append("descripcion", document.getElementById("descripcion").value);
  formData.append("categoria", document.getElementById("categoria").value);
  formData.append("file", archivo);

  const res = await fetch(`${HOST}/ejercicios/create-with-image`, {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + getToken()
    },
    body: formData
  });

  if (res.ok) {
    alert("Ejercicio creado con éxito");
    await obtener();
    limpiar();
  } else {
    alert("Error al crear ejercicio");
  }
}

function editar(e) {
  document.getElementById("id").value = e.id;
  document.getElementById("nombre").value = e.nombre;
  document.getElementById("descripcion").value = e.descripcion;
  document.getElementById("imagenUrl").value = e.imagenUrl;
  document.getElementById("categoria").value = e.categoria;

  const preview = document.getElementById("imagenPreview");
  preview.innerHTML = `<img src="${e.imagenUrl}" style="width:100%; height:100%; object-fit:cover;">`;

  modoEditar();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function actualizar() {

  if (!esAdmin()) return alert("No tiene permisos");

  const id = document.getElementById("id").value;
  const archivo = document.getElementById("imagenFile").files[0];

  if (archivo) {
    const formData = new FormData();
    formData.append("nombre", document.getElementById("nombre").value);
    formData.append("descripcion", document.getElementById("descripcion").value);
    formData.append("categoria", document.getElementById("categoria").value);
    formData.append("file", archivo);

    const res = await fetch(`${HOST}/ejercicios/${id}/with-image`, {
      method: "PUT",
      headers: {
        "Authorization": "Bearer " + getToken()
      },
      body: formData
    });

    if (res.ok) {
      alert("Ejercicio actualizado con éxito");
      await obtener();
      limpiar();
    } else {
      const errorText = await res.text();
      alert(`Error al actualizar ejercicio: ${res.status} ${errorText}`);
    }
  } else {

    await fetch(`${HOST}/ejercicios/${id}`, {
      method: "PUT",
      headers: headers(),
      body: JSON.stringify(getFormData())
    });

    alert("Ejercicio actualizado");
    await obtener();
    limpiar();
  }
}

async function eliminar(id) {

  if (!esAdmin()) return alert("No tiene permisos");

  if (!confirm("¿Eliminar ejercicio?")) return;

  await fetch(`${HOST}/ejercicios/${id}`, {
    method: "DELETE",
    headers: headers()
  });

  await obtener();
}

function getFormData() {
  return {
    nombre: document.getElementById("nombre").value,
    descripcion: document.getElementById("descripcion").value,
    imagenUrl: document.getElementById("imagenUrl").value,
    categoria: document.getElementById("categoria").value.toUpperCase(),
  };
}

function limpiar() {
  document.getElementById("id").value = "";
  document.getElementById("nombre").value = "";
  document.getElementById("descripcion").value = "";
  document.getElementById("imagenUrl").value = "";
  document.getElementById("imagenFile").value = "";
  document.getElementById("categoria").value = "";

  const preview = document.getElementById("imagenPreview");
  preview.innerHTML = `<span style="color:#999; font-size:12px;">Vista previa</span>`;

  modoCrear();
}

function cancelarEdicion() {
  limpiar();
}