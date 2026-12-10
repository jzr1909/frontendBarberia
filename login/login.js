const API_LOGIN = "http://localhost:8080/api/usuarios/login";
const CLAVE_SESION = "barberia_sesion";
const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const form = document.getElementById("loginForm");
const btnIngresar = document.getElementById("btnIngresar");

form.addEventListener("submit", iniciarSesion);

["correo", "password"].forEach(id => {
  document.getElementById(id).addEventListener("input", limpiarErrores);
});

async function iniciarSesion(evento) {
  evento.preventDefault();
  limpiarErrores();

  const correo = document.getElementById("correo").value.trim();
  const password = document.getElementById("password").value;

  let valido = true;
  if (!correo) {
    marcarError("correo", "errorCorreo", "Ingresa tu correo electrónico.");
    valido = false;
  } else if (!REGEX_CORREO.test(correo)) {
    marcarError("correo", "errorCorreo", "El correo no tiene un formato válido.");
    valido = false;
  }
  if (!password) {
    marcarError("password", "errorPassword", "Ingresa tu contraseña.");
    valido = false;
  }
  if (!valido) return;

  btnIngresar.disabled = true;
  btnIngresar.textContent = "Ingresando...";

  try {
    const respuesta = await fetch(API_LOGIN, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ correo, password })
    });

    if (respuesta.status === 401) {
      mostrarAlerta("Correo o contraseña incorrectos, o la cuenta está inactiva.");
      return;
    }
    if (!respuesta.ok) {
      throw new Error(`HTTP ${respuesta.status}`);
    }

    const usuario = await respuesta.json();
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
    window.location.href = "../panel/panel.html";
  } catch (error) {
    console.error("Error al iniciar sesión:", error);
    mostrarAlerta(error instanceof TypeError
      ? "No hay conexión con el servidor. Verifica que el backend esté en ejecución."
      : "Ocurrió un error inesperado. Intenta de nuevo.");
  } finally {
    btnIngresar.disabled = false;
    btnIngresar.textContent = "Ingresar";
  }
}

function mostrarAlerta(texto) {
  const alerta = document.getElementById("mensaje");
  alerta.textContent = texto;
  alerta.classList.remove("hidden");
}

function marcarError(idCampo, idMensaje, texto) {
  document.getElementById(idCampo).classList.add("invalido");
  const mensaje = document.getElementById(idMensaje);
  mensaje.textContent = texto;
  mensaje.classList.remove("hidden");
}

function limpiarErrores() {
  ["correo", "password"].forEach(id => document.getElementById(id).classList.remove("invalido"));
  ["errorCorreo", "errorPassword"].forEach(id => {
    const mensaje = document.getElementById(id);
    mensaje.textContent = "";
    mensaje.classList.add("hidden");
  });
  document.getElementById("mensaje").classList.add("hidden");
}