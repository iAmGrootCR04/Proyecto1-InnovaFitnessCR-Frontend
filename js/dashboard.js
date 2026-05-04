const rol = localStorage.getItem("rol");

// Mostrar/ocultar menús según rol
if (rol === "ROLE_ADMIN") {
  document.querySelectorAll(".admin-only").forEach(el => el.classList.remove("hidden"));
  document.querySelectorAll(".user-only").forEach(el => el.classList.add("hidden"));
} else if (rol === "ROLE_USER") {
  document.querySelectorAll(".admin-only").forEach(el => el.classList.add("hidden"));
  document.querySelectorAll(".user-only").forEach(el => el.classList.remove("hidden"));
}

// Cargar contenido dinámico
function loadPage(page) {
  fetch(page)
    .then(res => res.text())
    .then(html => {
      document.getElementById("content").innerHTML = html;
      if (page.includes("inicio")) {
        mostrarBienvenida();
      } else if (page.includes("ejercicios")) {
        initEjercicios();
      } else if (page.includes("rutinas")) {
        aplicarPermisos();
        cargarCatalogo();
      } else if (page.includes("reportes")) {
        inicializarReportes();
      } else if (page.includes("clientes")) {
        initUsuarios();
      } else if (page.includes("perfil")) {
        if (typeof cargarInformacion === "function") {
          const id = localStorage.getItem("clienteId") || localStorage.getItem("userId");
          cargarInformacion(id);
        }
      }
    })
    .catch(() => {
      document.getElementById("content").innerHTML = "<p>Error al cargar la página.</p>";
    });
}

function logout() {
  localStorage.clear
  window.location.href = "index.html";
}

loadPage("inicio/inicio.html");
