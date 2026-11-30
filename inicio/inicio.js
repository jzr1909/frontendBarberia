// ---------- Contenido editable ----------
// Cambia aquí los servicios y horarios reales. Los precios se dejan como "Consultar" hasta confirmarlos.

const SERVICIOS = [
  {
    nombre: "Corte clásico",
    descripcion: "Corte a tijera o máquina, con lavado y acabado.",
    duracion: "40 min",
    precio: "Consultar"
  },
  {
    nombre: "Arreglo de barba",
    descripcion: "Perfilado, recorte y toalla caliente.",
    duracion: "30 min",
    precio: "Consultar"
  },
  {
    nombre: "Corte y barba",
    descripcion: "Combinación de corte y arreglo de barba.",
    duracion: "70 min",
    precio: "Consultar"
  },
  {
    nombre: "Tratamiento capilar",
    descripcion: "Hidratación y cuidado del cuero cabelludo.",
    duracion: "45 min",
    precio: "Consultar"
  }
];

// dias usa el número de getDay(): 0 = domingo, 1 = lunes ... 6 = sábado
const HORARIOS = [
  { etiqueta: "Lunes a viernes", dias: [1, 2, 3, 4, 5], apertura: 9, cierre: 19 },
  { etiqueta: "Sábado", dias: [6], apertura: 9, cierre: 17 },
  { etiqueta: "Domingo", dias: [0], apertura: null, cierre: null }
];

// ---------- Lógica ----------

document.addEventListener("DOMContentLoaded", () => {
  renderServicios();
  renderHorarios();
  actualizarEstadoHoy();
  // Revisa cada minuto por si la barbería abre o cierra mientras la página está abierta
  setInterval(actualizarEstadoHoy, 60_000);
});

function renderServicios() {
  document.getElementById("listaServicios").innerHTML = SERVICIOS.map(s => `
    <article class="servicio-card">
      <h3>${s.nombre}</h3>
      <p>${s.descripcion}</p>
      <div class="servicio-meta">
        <span>${s.duracion}</span>
        <span>${s.precio}</span>
      </div>
    </article>`).join("");
}

function renderHorarios() {
  document.getElementById("listaHorarios").innerHTML = HORARIOS.map(h => {
    const cerrado = h.apertura === null;
    const horario = cerrado
      ? `<span class="cerrado">Cerrado</span>`
      : `${formatearHora(h.apertura)} – ${formatearHora(h.cierre)}`;
    return `<tr><td>${h.etiqueta}</td><td>${horario}</td></tr>`;
  }).join("");
}

function estaAbiertoAhora(ahora = new Date()) {
  const horarioHoy = HORARIOS.find(h => h.dias.includes(ahora.getDay()));
  if (!horarioHoy || horarioHoy.apertura === null) {
    return false;
  }
  const horaActual = ahora.getHours() + ahora.getMinutes() / 60;
  return horaActual >= horarioHoy.apertura && horaActual < horarioHoy.cierre;
}

function actualizarEstadoHoy() {
  const dot = document.getElementById("estadoDot");
  const texto = document.getElementById("estadoTexto");
  const abierto = estaAbiertoAhora();

  dot.classList.toggle("online", abierto);
  dot.classList.toggle("offline", !abierto);
  texto.textContent = abierto ? "Abierto ahora" : "Cerrado en este momento";
}

// 9 → "9:00 a. m.", 19 → "7:00 p. m."
function formatearHora(hora) {
  const horas = Math.floor(hora);
  const minutos = Math.round((hora - horas) * 60);
  const periodo = horas < 12 ? "a. m." : "p. m.";
  const hora12 = horas % 12 === 0 ? 12 : horas % 12;
  return `${hora12}:${String(minutos).padStart(2, "0")} ${periodo}`;
}