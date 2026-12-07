
const API_URL = "/api/productos";

const formulario = document.getElementById("form-producto");
const tabla = document.getElementById("tabla-productos");
const mensaje = document.getElementById("mensaje");

const campoId = document.getElementById("idProducto");
const campoNombre = document.getElementById("nombre");
const campoDescripcion = document.getElementById("descripcion");
const campoPrecio = document.getElementById("precio");
const campoImagen = document.getElementById("imagen");
const campoCategoria = document.getElementById("idCategoria");
const campoDisponible = document.getElementById("disponible");

const tituloFormulario = document.getElementById("titulo-formulario");
const botonGuardar = document.getElementById("btn-guardar");
const botonCancelar = document.getElementById("btn-cancelar");

// MOSTRAR MENSAJES
function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto;
    mensaje.className = tipo;

    setTimeout(() => {
        mensaje.textContent = "";
        mensaje.className = "";
    }, 4000);
}

// CONSULTAR PRODUCTOS
async function cargarProductos() {
    try {
        const respuesta = await fetch(API_URL);

        if (!respuesta.ok) {
            throw new Error("No se pudieron consultar los productos");
        }

        const productos = await respuesta.json();

        tabla.innerHTML = "";

        productos.forEach(producto => {
            const fila = document.createElement("tr");

            const valores = [
                producto.idProducto,
                producto.nombre,
                `$${Number(producto.precio).toFixed(2)}`,
                producto.idCategoria,
                producto.disponible ? "Disponible" : "No disponible"
            ];

            valores.forEach(valor => {
                const celda = document.createElement("td");
                celda.textContent = valor ?? "";
                fila.appendChild(celda);
            });

            const celdaAcciones = document.createElement("td");
            celdaAcciones.className = "acciones";

            const botonEditar = document.createElement("button");
            botonEditar.textContent = "Editar";
            botonEditar.className = "btn-editar";
            botonEditar.addEventListener("click", () => editarProducto(producto));

            const botonEliminar = document.createElement("button");
            botonEliminar.textContent = "Eliminar";
            botonEliminar.className = "btn-eliminar";
            botonEliminar.addEventListener("click", () => eliminarProducto(producto.idProducto));

            celdaAcciones.appendChild(botonEditar);
            celdaAcciones.appendChild(botonEliminar);

            fila.appendChild(celdaAcciones);
            tabla.appendChild(fila);
        });

    } catch (error) {
        mostrarMensaje(error.message, "mensaje-error");
    }
}

// REGISTRAR O MODIFICAR PRODUCTO
formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const id = campoId.value;

    const producto = {
        nombre: campoNombre.value.trim(),
        descripcion: campoDescripcion.value.trim(),
        precio: Number(campoPrecio.value),
        imagen: campoImagen.value.trim(),
        idCategoria: Number(campoCategoria.value),
        disponible: campoDisponible.value === "true"
    };

    try {
        const respuesta = await fetch(
            id ? `${API_URL}/${id}` : API_URL,
            {
                method: id ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(producto)
            }
        );

        if (!respuesta.ok) {
            const error = await respuesta.json().catch(() => null);
            throw new Error(error?.mensaje || "No se pudo guardar el producto");
        }

        mostrarMensaje(
            id ? "Producto actualizado correctamente" : "Producto registrado correctamente",
            "mensaje-exito"
        );

        limpiarFormulario();
        cargarProductos();

    } catch (error) {
        mostrarMensaje(error.message, "mensaje-error");
    }
});

// CARGAR DATOS PARA EDITAR
function editarProducto(producto) {
    campoId.value = producto.idProducto;
    campoNombre.value = producto.nombre ?? "";
    campoDescripcion.value = producto.descripcion ?? "";
    campoPrecio.value = producto.precio ?? "";
    campoImagen.value = producto.imagen ?? "";
    campoCategoria.value = producto.idCategoria ?? "";
    campoDisponible.value = String(producto.disponible);

    tituloFormulario.textContent = "Modificar producto";
    botonGuardar.textContent = "Guardar cambios";
    botonCancelar.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// ELIMINAR PRODUCTO
async function eliminarProducto(id) {
    const confirmar = confirm("¿Estás seguro de eliminar este producto?");

    if (!confirmar) {
        return;
    }

    try {
        const respuesta = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!respuesta.ok) {
            throw new Error("No se pudo eliminar el producto");
        }

        mostrarMensaje("Producto eliminado correctamente", "mensaje-exito");
        cargarProductos();

    } catch (error) {
        mostrarMensaje(error.message, "mensaje-error");
    }
}

// LIMPIAR FORMULARIO
function limpiarFormulario() {
    formulario.reset();
    campoId.value = "";

    tituloFormulario.textContent = "Registrar producto";
    botonGuardar.textContent = "Registrar producto";
    botonCancelar.hidden = true;
}

// CANCELAR EDICIÓN
botonCancelar.addEventListener("click", limpiarFormulario);

// CARGAR PRODUCTOS AL ABRIR LA PÁGINA
cargarProductos();
