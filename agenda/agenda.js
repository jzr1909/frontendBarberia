const API_AGENDA = "http://localhost:8080/api/agenda";

const dom = {
  fechaActual: document.getElementById("fechaActual"),
  apiStatusDot: document.getElementById("apiStatusDot"),
  apiStatusText: document.getElementById("apiStatusText"),
  formCita: document.getElementById("formCita"),
  barberiaId: document.getElementById("barberiaId"),
  barberoId: document.getElementById("barberoId"),
  clienteId: document.getElementById("clienteId"),
  servicioId: document.getElementById("servicioId"),
  fecha: document.getElementById("fecha"),
  duracion: document.getElementById("duracion"),
  horaInicio: document.getElementById("horaInicio"),
  notas: document.getElementById("notas"),
  btnDisponibilidad: document.getElementById("btnDisponibilidad"),
  alertaAgenda: document.getElementById("alertaAgenda"),
  rolFiltro: document.getElementById("rolFiltro"),
  btnTodas: document.getElementById("btnTodas"),
  btnActivas: document.getElementById("btnActivas"),
  btnHistorial: document.getElementById("btnHistorial"),
  cuerpoTablaCitas: document.getElementById("cuerpoTablaCitas"),
};

document.addEventListener("DOMContentLoaded", () => {
  const manana = new Date();
  manana.setDate(manana.getDate() + 1);
  if (dom.fecha) {
    dom.fecha.value = manana.toISOString().split("T")[0];
  }

  if (dom.fechaActual) {
    const hoy = new Date().toLocaleDateString("es-CO", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    dom.fechaActual.textContent = `${hoy.charAt(0).toUpperCase() + hoy.slice(1)} — Módulo 5: Agenda y Reservas`;
  }

  consultarDisponibilidad();
  cargarCitas("todas");
});

function mostrarAlerta(mensaje, tipo = "ok") {
  if (!dom.alertaAgenda) return;
  dom.alertaAgenda.textContent = mensaje;
  dom.alertaAgenda.className = `alert-box ${tipo === "ok" ? "alert-ok" : "alert-error"}`;
}

function actualizarEstadoApi(conectada) {
  if (!dom.apiStatusDot || !dom.apiStatusText) return;
  dom.apiStatusDot.classList.remove("online", "offline");
  if (conectada) {
    dom.apiStatusDot.classList.add("online");
    dom.apiStatusText.textContent = "API REST conectada";
  } else {
    dom.apiStatusDot.classList.add("offline");
    dom.apiStatusText.textContent = "API sin conexión";
  }
}

async function consultarDisponibilidad() {
  const barberoId = dom.barberoId.value;
  const fecha = dom.fecha.value;
  const duracion = dom.duracion.value;

  if (!barberoId || !fecha) {
    mostrarAlerta("Ingresa el ID del barbero y la fecha.", "error");
    return;
  }

  try {
    const url = `${API_AGENDA}/disponibilidad?barberoId=${barberoId}&fecha=${fecha}&duracion=${duracion}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const horas = await res.json();

    actualizarEstadoApi(true);
    dom.horaInicio.innerHTML = "";

    if (!Array.isArray(horas) || horas.length === 0) {
      dom.horaInicio.innerHTML = `<option value="">Sin horarios disponibles</option>`;
      mostrarAlerta("No hay horarios libres para ese día.", "error");
      return;
    }

    horas.forEach((hora) => {
      const val = hora.length === 5 ? `${hora}:00` : hora;
      const opt = document.createElement("option");
      opt.value = val;
      opt.textContent = hora.slice(0, 5);
      dom.horaInicio.appendChild(opt);
    });

    mostrarAlerta(`Se cargaron ${horas.length} horarios disponibles.`, "ok");
  } catch (err) {
    actualizarEstadoApi(false);
    mostrarAlerta("No se pudo consultar disponibilidad. Revisa que el backend esté en localhost:8080.", "error");
  }
}

dom.formCita.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!dom.horaInicio.value) {
    mostrarAlerta("Selecciona una hora disponible antes de registrar.", "error");
    return;
  }

  const body = {
    clienteId: Number(dom.clienteId.value),
    barberiaId: Number(dom.barberiaId.value),
    barberoId: Number(dom.barberoId.value),
    servicioId: Number(dom.servicioId.value),
    fecha: dom.fecha.value,
    horaInicio: dom.horaInicio.value,
    duracionMinutos: Number(dom.duracion.value),
    notas: dom.notas.value.trim(),
  };

  try {
    const res = await fetch(`${API_AGENDA}/citas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();

    if (!res.ok) {
      mostrarAlerta(data.error || `Error HTTP ${res.status} al crear cita.`, "error");
      return;
    }

    mostrarAlerta(`Cita #${data.cita.id} registrada con éxito.`, "ok");
    dom.notas.value = "";
    await consultarDisponibilidad();
    await cargarCitas("todas");
  } catch (err) {
    mostrarAlerta("Error de red al registrar la cita.", "error");
  }
});

async function cargarCitas(modo = "todas") {
  const rol = dom.rolFiltro.value;
  const usuarioId = dom.clienteId.value || 1;
  const barberiaId = dom.barberiaId.value || 1;

  let url = `${API_AGENDA}/citas`;
  if (modo === "activas") {
    url = `${API_AGENDA}/citas/activas?usuarioId=${usuarioId}&barberiaId=${barberiaId}&rol=${rol}`;
  } else if (modo === "historial") {
    url = `${API_AGENDA}/citas/historial?usuarioId=${usuarioId}&barberiaId=${barberiaId}&rol=${rol}`;
  }

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const citas = await res.json();
    actualizarEstadoApi(true);
    pintarTabla(Array.isArray(citas) ? citas : []);
  } catch (err) {
    actualizarEstadoApi(false);
    dom.cuerpoTablaCitas.innerHTML = `<tr><td colspan="9">Error al cargar las citas.</td></tr>`;
  }
}

function pintarTabla(citas) {
  if (citas.length === 0) {
    dom.cuerpoTablaCitas.innerHTML = `<tr><td colspan="9">No hay citas registradas.</td></tr>`;
    return;
  }

  dom.cuerpoTablaCitas.innerHTML = citas
    .map(
      (c) => `
      <tr>
        <td>#${c.id}</td>
        <td>${c.clienteId}</td>
        <td>${c.barberiaId}</td>
        <td>${c.barberoId}</td>
        <td>${c.fecha}</td>
        <td>${(c.horaInicio || "").slice(0, 5)} - ${(c.horaFin || "").slice(0, 5)}</td>
        <td><span class="status-badge st-${c.estado}">${c.estado}</span></td>
        <td>${c.notas || "-"}</td>
        <td class="row-actions">
          <button type="button" class="btn btn-secondary btn-sm" onclick="cambiarEstadoCita(${c.id}, 'CONFIRMADA')">Confirmar</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="cambiarEstadoCita(${c.id}, 'COMPLETADA')">Completar</button>
          <button type="button" class="btn btn-danger btn-sm" onclick="cancelarCita(${c.id})">Cancelar</button>
          <button type="button" class="btn btn-danger btn-sm" onclick="eliminarCita(${c.id})">Eliminar</button>
        </td>
      </tr>
    `
    )
    .join("");
}

window.cambiarEstadoCita = async function (id, estado) {
  const res = await fetch(`${API_AGENDA}/citas/${id}/estado`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ estado }),
  });
  const data = await res.json();
  if (!res.ok) {
    mostrarAlerta(data.error || "No se pudo actualizar el estado.", "error");
    return;
  }
  mostrarAlerta(`Cita #${id} cambiada a ${estado}.`, "ok");
  cargarCitas("todas");
};

window.cancelarCita = async function (id) {
  const res = await fetch(`${API_AGENDA}/citas/${id}/cancelar`, { method: "PATCH" });
  const data = await res.json();
  if (!res.ok) {
    mostrarAlerta(data.error || "No se pudo cancelar la cita.", "error");
    return;
  }
  mostrarAlerta(`Cita #${id} cancelada.`, "ok");
  cargarCitas("todas");
};

window.eliminarCita = async function (id) {
  const res = await fetch(`${API_AGENDA}/citas/${id}`, { method: "DELETE" });
  if (!res.ok) {
    mostrarAlerta("No se pudo eliminar la cita.", "error");
    return;
  }
  mostrarAlerta(`Cita #${id} eliminada.`, "ok");
  cargarCitas("todas");
};

dom.btnDisponibilidad.addEventListener("click", consultarDisponibilidad);
dom.btnTodas.addEventListener("click", () => cargarCitas("todas"));
dom.btnActivas.addEventListener("click", () => cargarCitas("activas"));
dom.btnHistorial.addEventListener("click", () => cargarCitas("historial"));
dom.rolFiltro.addEventListener("change", () => cargarCitas("todas"));