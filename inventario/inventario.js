

async function obtenerProducto() {
    console.log("Iniciando consulta de Producto...");
    const id = document.getElementById("id").value;
    if (!id) {
        alert("Por favor, ingresa un id válido.");
        return;
    }
    const url = `http://localhost:8080/productos/${id}`;
    console.log("URL solicitada:", url);
    try {
        const respuesta = await fetch(url);
        if (!respuesta.ok) {
            const mensajeError = await respuesta.text();
            throw new Error(`Error ${respuesta.status}: ${mensajeError}`);
        }
        const producto = await respuesta.json();
        document.getElementById("id").value = producto.id || "";
        document.getElementById("nombre").value = producto.nombre || "";
        document.getElementById("descripcion").value = producto.descripcion || "";
        document.getElementById("categoria").value = producto.categoria || "";
        document.getElementById("precioVenta").value = producto.precioVenta || "";
        document.getElementById("stockActual").value = producto.stockActual || "";
        document.getElementById("estado").value = producto.estado || "";


        console.log("Producto encontrado:", producto);
    } catch (error) {
        console.error("Error al obtener el Producto:", error);
        alert("Hubo un problema al buscar el Producto: " + error.message);
    }
}


async function obtenerListaProductos() {
    console.log("Iniciando consulta de lista de productos...");

    const url = "http://localhost:8080/productos";
    const tabla = document.getElementById("tablaProductos");

    if (!tabla) {
        console.error("No se encontró la tabla de productos en el HTML.");
        return;
    }

    try {
        const respuesta = await fetch(url, {
            method: "GET",
            headers: {
                "Accept": "application/json"
            }
        });

        if (!respuesta.ok) {
            if (respuesta.status === 204) {
                mostrarMensajeLista("No hay productos registrados.");
                return;
            }

            const mensajeError = await respuesta.text();
            throw new Error(`Error ${respuesta.status}: ${mensajeError}`);
        }

        const productos = await respuesta.json();
        

        // Limpiar los registros anteriores
        tabla.replaceChildren();

        if (!Array.isArray(productos) || productos.length === 0) {
            mostrarMensajeLista("No hay productos registrados.");
            return;
        }

        // Recorrer los productos recibidos
        productos.forEach(producto => {

            const fila = tabla.insertRow();
            

            fila.insertCell().textContent = producto.idProducto;
            fila.insertCell().textContent = producto.nombre;
            fila.insertCell().textContent = producto.descripcion;
            fila.insertCell().textContent = producto.categoria;
            fila.insertCell().textContent = producto.precioVenta;
            fila.insertCell().textContent = producto.stockActual;
            fila.insertCell().textContent = producto.estado ? "Activo": "Inactivo";

        });

        console.log("Lista de productos obtenida correctamente.");

    } catch (error) {
        console.error("Error al obtener la lista de productos:", error);

        mostrarMensajeLista("Error al cargar los productos.");

        alert("Hubo un problema al obtener la lista de productos: " + error.message);
    }
}

async function mostrarMensajeLista(mensaje) {
     const tabla = document.getElementById("tablaProductos");

    if (!tabla) {
        console.error("No se encontró la tabla de productos.");
        return;
    }

    tabla.replaceChildren();

    const fila = tabla.insertRow();
    const celda = fila.insertCell();

    celda.colSpan = 7;
    celda.className = "empty-cell";
    celda.textContent = mensaje;
}



async function registrarProducto() {
    console.log("Iniciando registro de Producto...");
    const nombre = document.getElementById("nombre").value;
    const descripcion = document.getElementById("descripcion").value;
    const categoria = document.getElementById("categoria").value;
    const precioVenta = document.getElementById("precioVenta").value;
    const stockActual = document.getElementById("stockActual").value;
    const estado = document.getElementById("estado").value;
    

    if ( !nombre || !descripcion || !categoria || !precioVenta || !stockActual || !estado) {
        alert("Por favor, completa todos los campos antes de registrar.");
        return;
    }
    const producto = {
        
        nombre: nombre,
        descripcion: descripcion,
        categoria: categoria,
        precioVenta: parseFloat (precioVenta),
        stockActual: parseInt (stockActual),
        estado: estado
        

    };
    console.log("Producto a registrar:", producto);
    const url = "http://localhost:8080/productos";
    try {
        const respuesta = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(producto),
        });
        if (!respuesta.ok) {
            const mensajeError = await respuesta.text();
            throw new Error(`Error ${respuesta.status}: ${mensajeError}`);
        }
        const resultado = await respuesta.json();
        console.log("Producto registrado con éxito:", resultado);
        alert("El Producto se registró con éxito.")

        limpiarFormulario();
    } catch (error) {
        console.error("Error al registrar el producto:", error);
        alert("Hubo un problema al registrar el producto: " + error.message);
    }
}


async function actualizarProducto() {
    const id = document.getElementById("id").value;
    const nombre = document.getElementById("nombre").value;
    const descripcion = document.getElementById("descripcion").value;
    const categoria = document.getElementById("categoria").value;
    const precioVenta = document.getElementById("precioVenta").value;
    const stockActual = document.getElementById("stockActual").value;
    const estado = document.getElementById("estado").value;

    if ( !nombre || !descripcion || !categoria || !precioVenta || !stockActual || !estado) {
        alert("Por favor, completa todos los campos antes de registrar.");
        return;
    }
    const producto = {
        
        nombre: nombre,
        descripcion: descripcion,
        categoria: categoria,
        precioVenta: parseFloat (precioVenta),
        stockActual: parseInt (stockActual),
        estado: estado
        

    };
    console.log("Producto a actualizar:", producto);
    const url = `http://localhost:8080/productos/${id}`;
    try {
        const respuesta = await fetch(url, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(producto),
        });
        if (!respuesta.ok) {
            const mensajeError = await respuesta.text();
            throw new Error(`Error ${respuesta.status}: ${mensajeError}`);
        }
        const resultado = await respuesta.json();
        console.log("Producto actualizado con éxito:", resultado);
        alert("El producto se actualizó con éxito.");
    } catch (error) {
        console.error("Error al actualizar el producto:", error);
        alert("Hubo un problema al actualizar el producto: " + error.message);
    }
}


async function eliminarProducto() {
    console.log("Iniciando proceso para eliminar producto...");
    const id = document.getElementById("id").value;
    if (!id) {
        alert("Por favor, ingresa un codigo válido para eliminar.");
        return;
    }
    const url = `http://localhost:8080/productos/${id}`;
    console.log("URL solicitada:", url);
    try {
        const respuesta = await fetch(url, {
            method: "DELETE",
        });
        if (respuesta.ok) {
            const mensaje = await respuesta.text();
            console.log("Respuesta del servidor:", mensaje);
            alert("Producto eliminado con éxito.");
        } else if (respuesta.status === 404) {
            const mensaje = await respuesta.text();
            console.warn("Error: producto no encontrado.");
            alert("Error: " + mensaje);
        } else {
            throw new Error(`Error ${respuesta.status}: ${await respuesta.text()}`);
        }
    } catch (error) {
        console.error("Ocurrió un error al eliminar el producto:", error);
        alert("Hubo un problema al eliminar el producto: " + error.message);
    }
}


async function limpiarFormulario() {
    document.getElementById("id").value = "";
    document.getElementById("nombre").value = "";
    document.getElementById("descripcion").value = "";
    document.getElementById("categoria").value = "";
    document.getElementById("precioVenta").value = "";
    document.getElementById("stockActual").value = "";
    document.getElementById("estado").value = "";

}

