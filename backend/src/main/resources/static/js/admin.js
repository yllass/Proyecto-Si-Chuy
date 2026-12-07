
// ==========================================
// ELEMENTOS DEL PANEL ADMINISTRATIVO
// ==========================================

const listaPedidos = document.getElementById("lista-pedidos");
const mensajeAdmin = document.getElementById("mensaje-admin");
const botonActualizar = document.getElementById("btn-actualizar");

const totalPedidos = document.getElementById("total-pedidos");
const pedidosPendientes = document.getElementById("pedidos-pendientes");
const pedidosPreparacion = document.getElementById("pedidos-preparacion");
const pedidosCamino = document.getElementById("pedidos-camino");


// ==========================================
// CARGAR PEDIDOS
// ==========================================

async function cargarPedidos() {

    listaPedidos.innerHTML = "<p>Cargando pedidos...</p>";
    mensajeAdmin.textContent = "";

    try {

        const respuesta = await fetch("/api/admin/pedidos");

        if (!respuesta.ok) {
            throw new Error("No se pudieron consultar los pedidos.");
        }

        const pedidos = await respuesta.json();

        mostrarEstadisticas(pedidos);
        mostrarPedidos(pedidos);

        mensajeAdmin.textContent =
            "Pedidos actualizados correctamente.";

    } catch (error) {

        console.error(error);

        listaPedidos.innerHTML =
            "<p>No fue posible cargar los pedidos.</p>";

        mensajeAdmin.textContent = error.message;

    }

}


// ==========================================
// MOSTRAR ESTADÍSTICAS
// ==========================================

function mostrarEstadisticas(pedidos) {

    totalPedidos.textContent = pedidos.length;

    pedidosPendientes.textContent =
        pedidos.filter(p => p.estado === "PENDIENTE").length;

    pedidosPreparacion.textContent =
        pedidos.filter(p => p.estado === "EN_PREPARACION").length;

    pedidosCamino.textContent =
        pedidos.filter(p => p.estado === "EN_CAMINO").length;

}


// ==========================================
// MOSTRAR PEDIDOS
// ==========================================

function mostrarPedidos(pedidos) {

    listaPedidos.innerHTML = "";

    if (pedidos.length === 0) {

        listaPedidos.innerHTML =
            "<p>No hay pedidos registrados todavía.</p>";

        return;
    }

    pedidos.forEach(pedido => {

        const tarjeta = document.createElement("article");
        tarjeta.className = "pedido-admin";

        // Número de pedido
        const titulo = document.createElement("h3");
        titulo.textContent = "Pedido #" + pedido.idPedido;

        // Estado actual
        const estado = document.createElement("span");
        estado.className =
            "pedido-estado " + obtenerClaseEstado(pedido.estado);

        estado.textContent = pedido.estado.replaceAll("_", " ");

        // Información del cliente
        const datos = document.createElement("div");
        datos.className = "pedido-datos";

        datos.appendChild(
            crearDato("Cliente", pedido.nombreCliente)
        );

        datos.appendChild(
            crearDato("Teléfono", pedido.telefono)
        );

        datos.appendChild(
            crearDato("Dirección", pedido.direccion)
        );

        datos.appendChild(
            crearDato("Fecha", formatearFecha(pedido.fechaPedido))
        );

        // Productos
        const tituloProductos = document.createElement("h4");
        tituloProductos.textContent = "Productos del pedido";

        const productos = document.createElement("div");

        pedido.productos.forEach(producto => {

            const fila = document.createElement("div");
            fila.className = "pedido-producto";

            const nombre = document.createElement("span");

            nombre.textContent =
                producto.nombre_producto +
                " x " + producto.cantidad;

            const importe = document.createElement("strong");

            importe.textContent =
                "$" + Number(producto.importe).toFixed(2);

            fila.appendChild(nombre);
            fila.appendChild(importe);

            productos.appendChild(fila);

        });

        // Total
        const total = document.createElement("p");
        total.className = "pedido-total";

        total.textContent =
            "Total: $" + Number(pedido.total).toFixed(2);

        // Selector de estado
        const controles = document.createElement("div");
        controles.className = "control-estado";

        const selector = document.createElement("select");

        const estados = [
            ["PENDIENTE", "Pendiente"],
            ["EN_PREPARACION", "En preparación"],
            ["EN_CAMINO", "En camino"],
            ["ENTREGADO", "Entregado"]
        ];

        estados.forEach(([valor, texto]) => {

            const opcion = document.createElement("option");

            opcion.value = valor;
            opcion.textContent = texto;

            if (pedido.estado === valor) {
                opcion.selected = true;
            }

            selector.appendChild(opcion);

        });

        const botonGuardar = document.createElement("button");
        botonGuardar.type = "button";
        botonGuardar.textContent = "Guardar estado";

        botonGuardar.addEventListener("click", () => {

            actualizarEstado(pedido.idPedido, selector.value);

        });

        controles.appendChild(selector);
        controles.appendChild(botonGuardar);

        // Construir tarjeta
        tarjeta.appendChild(titulo);
        tarjeta.appendChild(estado);
        tarjeta.appendChild(datos);
        tarjeta.appendChild(tituloProductos);
        tarjeta.appendChild(productos);
        tarjeta.appendChild(total);
        tarjeta.appendChild(controles);

        listaPedidos.appendChild(tarjeta);

    });

}


// ==========================================
// CREAR ELEMENTOS DE INFORMACIÓN
// ==========================================

function crearDato(etiqueta, valor) {

    const elemento = document.createElement("p");

    const texto = document.createElement("strong");

    texto.textContent = etiqueta + ": ";

    elemento.appendChild(texto);
    elemento.appendChild(
        document.createTextNode(valor ?? "No disponible")
    );

    return elemento;

}


// ==========================================
// CLASE VISUAL DEL ESTADO
// ==========================================

function obtenerClaseEstado(estado) {

    switch (estado) {

        case "PENDIENTE":
            return "estado-pendiente";

        case "EN_PREPARACION":
            return "estado-preparacion";

        case "EN_CAMINO":
            return "estado-camino";

        case "ENTREGADO":
            return "estado-entregado";

        default:
            return "";

    }

}


// ==========================================
// FORMATEAR FECHA
// ==========================================

function formatearFecha(fecha) {

    if (!fecha) {
        return "No disponible";
    }

    const fechaObjeto = new Date(fecha);

    if (Number.isNaN(fechaObjeto.getTime())) {
        return String(fecha);
    }

    return fechaObjeto.toLocaleString("es-MX");

}


// ==========================================
// ACTUALIZAR ESTADO DEL PEDIDO
// ==========================================

async function actualizarEstado(idPedido, nuevoEstado) {

    try {

        const respuesta = await fetch(
            "/api/admin/pedidos/" + idPedido + "/estado",
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    estado: nuevoEstado
                })
            }
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(
                resultado.mensaje || "No se pudo actualizar el estado."
            );
        }

        mensajeAdmin.textContent =
            "El pedido #" + idPedido +
            " se actualizó correctamente.";

        await cargarPedidos();

    } catch (error) {

        console.error(error);

        mensajeAdmin.textContent = error.message;

    }

}


// ==========================================
// BOTÓN ACTUALIZAR
// ==========================================

botonActualizar.addEventListener("click", cargarPedidos);


// ==========================================
// INICIAR PANEL
// ==========================================

cargarPedidos();
