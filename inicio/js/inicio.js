function mostrarBienvenida() {
  const id = localStorage.getItem("userId");
  const token = localStorage.getItem("token");
  const welcome = document.getElementById("welcomeMessage");

  if (id && token) {
    fetch(`http://localhost:8080/usuarios/${id}`, {
      headers: { "Authorization": `Bearer ${token}` }
    })
      .then(res => {
        if (!res.ok) throw new Error("Error al obtener usuario");
        return res.json();
      })
      .then(usuario => {
        console.log(usuario); // 👈 para verificar qué trae
        welcome.textContent = `Bienvenido, ${usuario.nombre}`;
      })
      .catch(err => {
        console.error(err);
        welcome.textContent = "Bienvenido a InnovaFitnessCR";
      });
  } else {
    welcome.textContent = "Bienvenido a InnovaFitnessCR";
  }
}