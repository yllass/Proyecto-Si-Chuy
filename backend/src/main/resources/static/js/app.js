
// ==========================================
// ELEMENTOS DEL HTML
// ==========================================

const contenedor = document.getElementById("productos");
const mensaje = document.getElementById("mensaje");

const carritoContenedor = document.getElementById("carrito-productos");
const contadorCarrito = document.getElementById("contador-carrito");

const subtotalElemento = document.getElementById("subtotal");
const totalElemento = document.getElementById("total");

const botonConfirmar = document.getElementById("btn-confirmar");
const botonVaciar = document.getElementById("btn-vaciar");

// Arreglo donde guardaremos los productos seleccionados
let carrito = [];


// ==========================================
// CARGAR PRODUCTOS DESDE POSTGRESQL
// ==========================================

async function cargarProductos() {

    try {

        const respuesta = await fetch("/api/productos");

        if (!respuesta.ok) {
            throw new Error("No se pudieron consultar los productos");
        }

        const productos = await respuesta.json();

        contenedor.innerHTML = "";

        const disponibles = productos.filter(
            producto => producto.disponible === true
        );

        if (disponibles.length === 0) {

            contenedor.innerHTML =
                "<p>No hay productos disponibles por el momento.</p>";

            return;
        }

        disponibles.forEach(producto => {

            const tarjeta = document.createElement("article");
            tarjeta.className = "producto-card";

            const imagen = document.createElement("div");
            imagen.className = "producto-imagen";
            imagen.textContent = "🍣";

            const informacion = document.createElement("div");
            informacion.className = "producto-info";

            const nombre = document.createElement("h3");
            nombre.textContent = producto.nombre;

            const descripcion = document.createElement("p");
            descripcion.textContent = producto.descripcion || "";

            const precio = document.createElement("span");
            precio.className = "precio";
            precio.textContent =
                "$" + Number(producto.precio).toFixed(2);

            const estado = document.createElement("span");
            estado.className = "estado";
            estado.textContent = "Disponible";

            const botonAgregar = document.createElement("button");
            botonAgregar.type = "button";
            botonAgregar.className = "boton-confirmar";
            botonAgregar.textContent = "Agregar al carrito";

            botonAgregar.addEventListener("click", () => {
                agregarAlCarrito(producto);
            });

            informacion.appendChild(nombre);
            informacion.appendChild(descripcion);
            informacion.appendChild(precio);
            informacion.appendChild(estado);
            informacion.appendChild(botonAgregar);

            tarjeta.appendChild(imagen);
            tarjeta.appendChild(informacion);

            contenedor.appendChild(tarjeta);

        });

    } catch (error) {

        console.error(error);

        mensaje.textContent =
            "No fue posible cargar los productos. Intenta nuevamente.";

    }

}


// ==========================================
// AGREGAR PRODUCTOS AL CARRITO
// ==========================================

function agregarAlCarrito(producto) {

    const productoExistente = carrito.find(
        item => item.idProducto === producto.idProducto
    );

    if (productoExistente) {

        productoExistente.cantidad++;

    } else {

        carrito.push({

            idProducto: producto.idProducto,
            nombre: producto.nombre,
            precio: Number(producto.precio),
            cantidad: 1

        });

    }

    actualizarCarrito();

    mensaje.textContent =
        producto.nombre + " se agregó al carrito.";

}


// ==========================================
// MOSTRAR EL CARRITO
// ==========================================

function mostrarCarrito() {

    carritoContenedor.innerHTML = "";

    if (carrito.length === 0) {

        carritoContenedor.innerHTML =
            '<p class="carrito-vacio">Tu carrito está vacío.</p>';

        return;
    }

    carrito.forEach(producto => {

        const elemento = document.createElement("div");
        elemento.className = "carrito-item";

        const informacion = document.createElement("div");

        const nombre = document.createElement("h3");
        nombre.textContent = producto.nombre;

        const precio = document.createElement("p");
        precio.textContent =
            "Precio: $" + producto.precio.toFixed(2);

        const importe = document.createElement("p");
        importe.className = "carrito-precio";
        importe.textContent =
            "Subtotal: $" +
            (producto.precio * producto.cantidad).toFixed(2);

        informacion.appendChild(nombre);
        informacion.appendChild(precio);
        informacion.appendChild(importe);

        const controles = document.createElement("div");
        controles.className = "carrito-controles";

        const botonRestar = document.createElement("button");
        botonRestar.type = "button";
        botonRestar.textContent = "-";
        botonRestar.setAttribute("aria-label", "Disminuir cantidad");

        botonRestar.addEventListener("click", () => {
            cambiarCantidad(producto.idProducto, -1);
        });

        const cantidad = document.createElement("span");
        cantidad.textContent = producto.cantidad;

        const botonSumar = document.createElement("button");
        botonSumar.type = "button";
        botonSumar.textContent = "+";
        botonSumar.setAttribute("aria-label", "Aumentar cantidad");

        botonSumar.addEventListener("click", () => {
            cambiarCantidad(producto.idProducto, 1);
        });

        const botonEliminar = document.createElement("button");
        botonEliminar.type = "button";
        botonEliminar.className = "boton-eliminar";
        botonEliminar.textContent = "Eliminar";

        botonEliminar.addEventListener("click", () => {
            eliminarDelCarrito(producto.idProducto);
        });

        controles.appendChild(botonRestar);
        controles.appendChild(cantidad);
        controles.appendChild(botonSumar);
        controles.appendChild(botonEliminar);

        elemento.appendChild(informacion);
        elemento.appendChild(controles);

        carritoContenedor.appendChild(elemento);

    });

}


// ==========================================
// CAMBIAR CANTIDAD
// ==========================================

function cambiarCantidad(idProducto, cambio) {

    const producto = carrito.find(
        item => item.idProducto === idProducto
    );

    if (!producto) {
        return;
    }

    producto.cantidad += cambio;

    if (producto.cantidad <= 0) {

        eliminarDelCarrito(idProducto);

        return;
    }

    actualizarCarrito();

}


// ==========================================
// ELIMINAR PRODUCTO
// ==========================================

function eliminarDelCarrito(idProducto) {

    carrito = carrito.filter(
        item => item.idProducto !== idProducto
    );

    actualizarCarrito();

}


// ==========================================
// CALCULAR SUBTOTAL Y TOTAL
// ==========================================

function calcularTotal() {

    const subtotal = carrito.reduce(
        (acumulado, producto) => {
            return acumulado +
                producto.precio * producto.cantidad;
        },
        0
    );

    subtotalElemento.textContent =
        "$" + subtotal.toFixed(2);

    totalElemento.textContent =
        "$" + subtotal.toFixed(2);

}


// ==========================================
// ACTUALIZAR TODA LA INFORMACIÓN
// ==========================================

function actualizarCarrito() {

    mostrarCarrito();

    calcularTotal();

    const cantidadTotal = carrito.reduce(
        (acumulado, producto) => {
            return acumulado + producto.cantidad;
        },
        0
    );

    contadorCarrito.textContent = cantidadTotal;

    botonConfirmar.disabled = carrito.length === 0;

}


// ==========================================
// VACIAR CARRITO
// ==========================================

botonVaciar.addEventListener("click", () => {

    carrito = [];

    actualizarCarrito();

    mensaje.textContent = "El carrito se vació correctamente.";

});


// ==========================================
// INICIAR APLICACIÓN
// ==========================================

cargarProductos();

actualizarCarrito();


// ==========================================
// CONFIRMAR Y REGISTRAR PEDIDO
// ==========================================

const formularioPedido = document.getElementById("formulario-pedido");
const formularioConfirmar = document.getElementById("form-confirmar-pedido");
const mensajePedido = document.getElementById("mensaje-pedido");

// Mostrar formulario al presionar continuar
botonConfirmar.addEventListener("click", () => {

    if (carrito.length === 0) {
        return;
    }

    formularioPedido.hidden = false;

    formularioPedido.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

});

// Enviar pedido al backend
formularioConfirmar.addEventListener("submit", async (evento) => {

    evento.preventDefault();

    if (carrito.length === 0) {
        mensajePedido.textContent = "Tu carrito está vacío.";
        return;
    }

    const nombreCliente =
        document.getElementById("nombre-cliente").value.trim();

    const telefono =
        document.getElementById("telefono-cliente").value.trim();

    const direccion =
        document.getElementById("direccion-cliente").value.trim();

    if (!nombreCliente || !telefono || !direccion) {
        mensajePedido.textContent =
            "Completa todos los datos para continuar.";
        return;
    }

    // Preparar información para enviar a Java
    const pedido = {

        nombreCliente: nombreCliente,
        telefono: telefono,
        direccion: direccion,

        productos: carrito.map(producto => ({
            idProducto: producto.idProducto,
            cantidad: producto.cantidad
        }))

    };

    try {

        const respuesta = await fetch("/api/pedidos", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(pedido)

        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(
                resultado.detail || resultado.mensaje ||
                "No fue posible registrar el pedido."
            );
        }

        mensajePedido.textContent =
            "¡Pedido registrado correctamente! Número de pedido: " +
            resultado.idPedido +
            ". Total: $" +
            Number(resultado.total).toFixed(2);

        // Limpiar carrito y formulario
        carrito = [];

        actualizarCarrito();

        formularioConfirmar.reset();

        formularioPedido.hidden = true;

        // Desplazar a mensaje de confirmación
        mensajePedido.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    } catch (error) {

        console.error("Error al registrar pedido:", error);

        mensajePedido.textContent = error.message;

    }

});
