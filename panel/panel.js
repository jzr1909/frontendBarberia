const CLAVE_SESION = "barberia_sesion";

const PANELES = {
  CLIENTE: {
    titulo: "Panel de cliente",
    modulos: [
      { nombre: "Inicio", descripcion: "Servicios, horarios y contacto de la barbería.", href: "../inicio/inicio.html" },
      { nombre: "Reservar cita", descripcion: "Elige servicio, barbero y horario.", href: null },
      { nombre: "Mis citas", descripcion: "Próximas citas y reservas anteriores.", href: null }
    ]
  },
  BARBERO: {
    titulo: "Panel de barbero",
    modulos: [
      { nombre: "Mi agenda", descripcion: "Citas asignadas para hoy y la semana.", href: null },
      { nombre: "Servicios", descripcion: "Catálogo de cortes y tratamientos.", href: "../servicios/servicios.html" }
    ]
  },
  ADMIN: {
    titulo: "Panel de administración",
    modulos: [
      { nombre: "Inicio", descripcion: "Servicios, horarios y contacto de la barbería.", href: "../inicio/inicio.html" },
      { nombre: "Inventario", descripcion: "Productos, precios y existencias.", href: "../inventario/inventario.html" },
      { nombre: "Ventas", descripcion: "Registro de cobros y comprobantes.", href: "../ventas/ventas.html" },
      { nombre: "Gestión de barberos", descripcion: "Registro del equipo de barberos.", href: "../barberos/index.html" },
      { nombre: "Gestión de servicios", descripcion: "Catálogo de cortes y tratamientos.", href: "../servicios/servicios.html" },
      { nombre: "Agenda y reservas", descripcion: "Citas de todos los barberos.", href: null }
    ]
  },
    SUPERADMIN: {
    titulo: "Panel de superadministrador",
    modulos: [
      { nombre: "Inicio", descripcion: "Servicios, horarios y contacto de la barbería.", href: "../inicio/inicio.html" },
      { nombre: "Inventario", descripcion: "Productos, precios y existencias.", href: "../inventario/inventario.html" },
      { nombre: "Ventas", descripcion: "Registro de cobros y comprobantes.", href: "../ventas/ventas.html" },
      { nombre: "Gestión de usuarios", descripcion: "Crear, editar y eliminar cuentas del sistema.", href: null },
      { nombre: "Solicitudes de barberías", descripcion: "Aprobar o rechazar barberías nuevas.", href: null },
      { nombre: "Gestión de barberos", descripcion: "Registro del equipo de barberos.", href: "../barberos/index.html" },
      { nombre: "Gestión de servicios", descripcion: "Catálogo de cortes y tratamientos.", href: "../servicios/servicios.html" }
    ]
  }
};

const sesion = JSON.parse(sessionStorage.getItem(CLAVE_SESION) || "null");

if (!sesion) {
  window.location.replace("../login/login.html");
} else {
  iniciarPanel(sesion);
}

function iniciarPanel(usuario) {
  const config = PANELES[usuario.rol];

  if (!config) {
    alert("Tu rol no tiene un panel asignado.");
    cerrarSesion();
    return;
  }

  document.getElementById("pnNombre").textContent = `${usuario.nombre} ${usuario.apellido}`;
  document.getElementById("pnRol").textContent = usuario.rol;
  document.getElementById("pnTitulo").textContent = config.titulo;

  const pagina = window.location.pathname.split("/").pop();
  const lista = document.getElementById("listaModulos");
  const tarjetas = document.getElementById("pnModulos");
  lista.innerHTML = "";
  tarjetas.innerHTML = "";

  config.modulos.forEach(modulo => {
    const li = document.createElement("li");
    const enlace = document.createElement(modulo.href ? "a" : "span");
    enlace.className = "nav-link" + (modulo.href ? "" : " disabled");
    if (modulo.href) enlace.href = modulo.href;
    enlace.textContent = modulo.nombre;
    li.appendChild(enlace);
    lista.appendChild(li);

    const tarjeta = document.createElement(modulo.href ? "a" : "div");
    tarjeta.className = "module-card" + (modulo.href ? "" : " disabled");
    if (modulo.href) tarjeta.href = modulo.href;
    tarjeta.innerHTML = `<h3>${modulo.nombre}</h3><p>${modulo.descripcion}</p>`;
    tarjetas.appendChild(tarjeta);
  });

  document.getElementById("btnSalir").addEventListener("click", cerrarSesion);
}

function cerrarSesion() {
  sessionStorage.removeItem(CLAVE_SESION);
  window.location.replace("../index.html");
}