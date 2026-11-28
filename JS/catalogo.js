
// =========================================
// CATÁLOGO DIGITAL
// CORRALES RESTAURANT
// =========================================

const CLAVE_CARRITO_DIGITAL = "corrales_carrito_cliente";

let categoriaDigitalActual = "Todos";

let productoDigitalActual = null;

let cantidadDigitalActual = 1;


function seguroDigital(valor) {

    return String(valor ?? "")

        .replace(/&/g, "&amp;")

        .replace(/</g, "&lt;")

        .replace(/>/g, "&gt;")

        .replace(/"/g, "&quot;")

        .replace(/'/g, "&#39;");

}


function obtenerCarritoDigital() {

    try {

        const carrito = JSON.parse(

            localStorage.getItem(CLAVE_CARRITO_DIGITAL)

            || "[]"

        );

        return Array.isArray(carrito) ? carrito : [];

    } catch {

        return [];

    }

}


function guardarCarritoDigital(carrito) {

    localStorage.setItem(

        CLAVE_CARRITO_DIGITAL,

        JSON.stringify(carrito)

    );

}


function normalizarTextoDigital(texto) {

    return String(texto || "")

        .normalize("NFD")

        .replace(/[\u0300-\u036f]/g, "")

        .toLowerCase();

}


function configuracionCatalogoDigital() {

    if (typeof obtenerConfiguracion === "function") {

        return obtenerConfiguracion().catalogo;

    }

    return {

        activo: true,

        mostrarPrecios: true,

        mostrarFotos: true,

        mostrarTiempo: true,

        mostrarDisponibilidad: true

    };

}


function permitePedidosDigital() {

    // Para la DEMO no bloquearemos los pedidos
    // según la hora real del dispositivo.

    return configuracionCatalogoDigital().activo !== false;

}

const ICONOS_CATEGORIAS_DIGITALES = {

    Todos: "fa-border-all",

    Tacos: "fa-utensils",

    Pupusas: "fa-bread-slice",

    Pollo: "fa-drumstick-bite",

    Hamburguesas: "fa-burger",

    Sopas: "fa-bowl-food",

    Bebidas: "fa-glass-water"

};


function renderizarCategoriasDigitales() {

    const categorias = obtenerCategoriasDigitales();

    document.getElementById(

        "catCategorias"

    ).innerHTML = categorias.map(categoria => `

        <button class="cat-categoria

            ${categoria === categoriaDigitalActual

                ? "activa" : ""}"

            data-categoria="${seguroDigital(categoria)}">

            <i class="fa-solid

                ${ICONOS_CATEGORIAS_DIGITALES[categoria]

                    || "fa-utensils"}">

            </i>

            ${seguroDigital(categoria)}

        </button>

    `).join("");


    document.querySelectorAll(

        ".cat-categoria"

    ).forEach(boton => {

        boton.addEventListener("click", () => {

            categoriaDigitalActual = boton.dataset.categoria;

            renderizarCategoriasDigitales();

            renderizarProductosDigitales();

        });

    });

}


function obtenerProductosFiltradosDigitales() {

    const busqueda = normalizarTextoDigital(

        document.getElementById("catBuscar").value

    );

    return obtenerMenuDigital().filter(producto => {

        const coincideCategoria =

            categoriaDigitalActual === "Todos" ||

            producto.categoria === categoriaDigitalActual;

        const contenido = normalizarTextoDigital(

            producto.nombre + " " +

            producto.descripcion + " " +

            producto.categoria

        );

        return coincideCategoria &&

            contenido.includes(busqueda);

    });

}


document.getElementById(

    "catBuscar"

).addEventListener(

    "input",

    renderizarProductosDigitales

);

function renderizarProductosDigitales() {

    const productos = obtenerProductosFiltradosDigitales();

    const config = configuracionCatalogoDigital();

    const permitePedidos = permitePedidosDigital();

    document.getElementById(

        "catResultados"

    ).textContent = productos.length +

        (productos.length === 1

            ? " producto"

            : " productos");


    const contenedor = document.getElementById(

        "catProductos"

    );


    if (!productos.length) {

        contenedor.innerHTML = `

            <div class="cat-vacio">

                <i class="fa-solid fa-magnifying-glass"></i>

                <h3>No encontramos productos</h3>

                <p>Intenta buscar otro platillo.</p>

            </div>

        `;

        return;

    }


    contenedor.innerHTML = productos.map(producto => `

        <article class="cat-producto">

            ${config.mostrarFotos !== false ? `

                <div class="cat-producto-imagen

                    ${producto.disponible ? "" : "agotado"}">

                    <img

                        src="${seguroDigital(producto.foto)}"

                        alt="${seguroDigital(producto.nombre)}"

                        loading="lazy"

                        onerror="this.onerror=null;this.src='image/logo.png'">

                    ${config.mostrarDisponibilidad !== false ? `

                        <span class="cat-disponibilidad

                            ${producto.disponible ? "" : "agotado"}">

                            <i class="fa-solid fa-circle"></i>

                            ${producto.disponible

                                ? "Disponible"

                                : "No disponible"}

                        </span>

                    ` : ""}

                </div>

            ` : ""}

            <div class="cat-producto-info">

                <span class="cat-producto-categoria">

                    ${seguroDigital(producto.categoria)}

                </span>

                <h3>

                    ${seguroDigital(producto.nombre)}

                </h3>

                <p>

                    ${seguroDigital(producto.descripcion)}

                </p>

                ${config.mostrarTiempo !== false ? `

                    <div class="cat-tiempo">

                        <i class="fa-regular fa-clock"></i>

                        ${Number(producto.tiempo)} min aprox.

                    </div>

                ` : ""}

                <div class="cat-producto-pie">

                    ${config.mostrarPrecios !== false ? `

                        <strong class="cat-precio">

                            ${monedaDigital(producto.precio)}

                        </strong>

                    ` : ""}

                    <button class="cat-agregar"

                        onclick="abrirProductoDigital(${Number(producto.id)})"

                        ${!producto.disponible || !permitePedidos

                            ? "disabled" : ""}>

                        <i class="fa-solid fa-plus"></i>

                        ${producto.disponible

                            ? "Agregar"

                            : "Agotado"}

                    </button>

                </div>

            </div>

        </article>

    `).join("");

}

function abrirProductoDigital(id) {

    const producto = obtenerProductoDigital(id);

    if (!producto || !producto.disponible ||

        !permitePedidosDigital()) {

        return;

    }

    productoDigitalActual = producto;

    cantidadDigitalActual = 1;

    const config = configuracionCatalogoDigital();

    const galeria = producto.galeria || [producto.foto];

    document.getElementById(

        "catDetalleProducto"

    ).innerHTML = `

        <button class="cat-cerrar"

            onclick="cerrarProductoDigital()">

            <i class="fa-solid fa-xmark"></i>

        </button>

        <div class="cat-detalle">

            <div>

                ${config.mostrarFotos !== false ? `

                    <img class="cat-detalle-imagen"

                        id="catImagenDetalle"

                        src="${seguroDigital(producto.foto)}"

                        alt="${seguroDigital(producto.nombre)}">

                    ${galeria.length > 1 ? `

                        <div class="cat-galeria">

                            ${galeria.map((foto, indice) => `

                                <button onclick="cambiarFotoDigital(${indice})">

                                    <img src="${seguroDigital(foto)}"

                                        alt="Vista ${indice + 1}">

                                </button>

                            `).join("")}

                        </div>

                    ` : ""}

                ` : ""}

            </div>

            <div class="cat-detalle-info">

                <span class="cat-producto-categoria">

                    ${seguroDigital(producto.categoria)}

                </span>

                <h2>${seguroDigital(producto.nombre)}</h2>

                <p>${seguroDigital(producto.descripcion)}</p>

                ${config.mostrarPrecios !== false ? `

                    <strong class="cat-precio">

                        ${monedaDigital(producto.precio)}

                    </strong>

                ` : ""}

                <div class="cat-cantidad">

                    <button onclick="cambiarCantidadDigital(-1)"

                        aria-label="Disminuir cantidad">

                        <i class="fa-solid fa-minus"></i>

                    </button>

                    <strong id="catCantidadDetalle">1</strong>

                    <button onclick="cambiarCantidadDigital(1)"

                        aria-label="Aumentar cantidad">

                        <i class="fa-solid fa-plus"></i>

                    </button>

                </div>

                <label for="catObservaciones">

                    Observaciones del platillo

                </label>

                <textarea

                    id="catObservaciones"

                    class="cat-observaciones"

                    maxlength="200"

                    placeholder="Ej. Sin cebolla, salsa aparte...">

                </textarea>

                ${config.mostrarPrecios !== false ? `

                    <div class="cat-detalle-total">

                        <span>Subtotal</span>

                        <strong id="catSubtotalDetalle">

                            ${monedaDigital(producto.precio)}

                        </strong>

                    </div>

                ` : ""}

                <button class="cat-agregar"

                    onclick="agregarCarritoDigital()">

                    <i class="fa-solid fa-bag-shopping"></i>

                    Agregar a mi pedido

                </button>

            </div>

        </div>

    `;

    document.getElementById(

        "catModalProducto"

    ).showModal();

}


function cambiarCantidadDigital(cambio) {

    cantidadDigitalActual = Math.max(

        1,

        Math.min(99, cantidadDigitalActual + cambio)

    );

    document.getElementById(

        "catCantidadDetalle"

    ).textContent = cantidadDigitalActual;

    const subtotal = document.getElementById(

        "catSubtotalDetalle"

    );

    if (subtotal && productoDigitalActual) {

        subtotal.textContent = monedaDigital(

            productoDigitalActual.precio *

            cantidadDigitalActual

        );

    }

}


function cambiarFotoDigital(indice) {

    if (!productoDigitalActual) return;

    const galeria = productoDigitalActual.galeria

        || [productoDigitalActual.foto];

    if (galeria[indice]) {

        document.getElementById(

            "catImagenDetalle"

        ).src = galeria[indice];

    }

}


function cerrarProductoDigital() {

    document.getElementById(

        "catModalProducto"

    ).close();

    productoDigitalActual = null;

}


function verMenuOriginal() {

    document.getElementById(

        "catModalMenu"

    ).showModal();

}

function agregarCarritoDigital() {

    if (!productoDigitalActual) return;

    const producto = obtenerProductoDigital(

        productoDigitalActual.id

    );

    if (!producto || !producto.disponible ||

        !permitePedidosDigital()) {

        notificarDigital(

            "Este producto ya no está disponible.",

            "warning"

        );

        cerrarProductoDigital();

        renderizarProductosDigitales();

        return;

    }

    const observaciones = document.getElementById(

        "catObservaciones"

    ).value.trim();

    const carrito = obtenerCarritoDigital();

    const existente = carrito.find(item =>

        Number(item.id) === Number(producto.id) &&

        item.observaciones === observaciones

    );

    if (existente) {

        existente.cantidad = Math.min(

            99,

            Number(existente.cantidad) + cantidadDigitalActual

        );

        existente.precio = producto.precio;

    } else {

        carrito.push({

            lineaId: Date.now() + "-" +

                Math.random().toString(36).slice(2, 8),

            id: producto.id,

            nombre: producto.nombre,

            categoria: producto.categoria,

            precio: producto.precio,

            foto: producto.foto,

            cantidad: cantidadDigitalActual,

            observaciones

        });

    }

    try {

        guardarCarritoDigital(carrito);

        cerrarProductoDigital();

        actualizarCarritoDigital();

        notificarDigital(

            "Producto agregado a tu pedido."

        );

    } catch {

        notificarDigital(

            "No fue posible guardar el producto.",

            "error"

        );

    }

}


function actualizarCarritoDigital() {

    const carrito = obtenerCarritoDigital();

    const cantidad = carrito.reduce(

        (total, item) => total + Number(item.cantidad),

        0

    );

    const subtotal = carrito.reduce(

        (total, item) => total +

            Number(item.precio) * Number(item.cantidad),

        0

    );

    document.getElementById(

        "catCantidadCarrito"

    ).textContent = cantidad;

    document.getElementById(

        "catFlotanteCantidad"

    ).textContent = cantidad +

        (cantidad === 1 ? " producto" : " productos");

    document.getElementById(

        "catFlotanteTotal"

    ).textContent = monedaDigital(subtotal);

    document.getElementById(

        "catCarritoFlotante"

    ).hidden = cantidad === 0;

}


function notificarDigital(mensaje, icono = "success") {

    if (typeof Swal !== "undefined") {

        Swal.fire({

            toast: true,

            position: "top-end",

            icon: icono,

            title: mensaje,

            showConfirmButton: false,

            timer: 2500,

            timerProgressBar: true,

            iconColor: "#C5A059",

            background: "#FFFFFF",

            color: "#761B13"

        });

    } else {

        alert(mensaje);

    }

}

function actualizarEstadoCatalogoDigital() {

    const config = configuracionCatalogoDigital();

    const estado = document.getElementById(

        "catEstadoRestaurante"

    );

    const aviso = document.getElementById(

        "catAviso"

    );

    const activo = permitePedidosDigital();

    estado.textContent = activo

        ? "Recibiendo pedidos · DEMO"

        : "Pedidos no disponibles";

    estado.classList.toggle(

        "cerrado",

        !activo

    );

    aviso.hidden = activo;

    aviso.textContent = config.mensajeCerrado

        || "En este momento no estamos recibiendo pedidos.";

}


function sincronizarCatalogoDigital() {

    actualizarEstadoCatalogoDigital();

    renderizarCategoriasDigitales();

    renderizarProductosDigitales();

    actualizarCarritoDigital();

}


window.addEventListener("storage", event => {

    if (

        event.key === "corrales_disponibilidad" ||

        event.key === "corrales_configuracion" ||

        event.key === CLAVE_CARRITO_DIGITAL ||

        event.key === null

    ) {

        sincronizarCatalogoDigital();

    }

});


window.addEventListener(

    "pageshow",

    sincronizarCatalogoDigital

);


window.addEventListener(

    "focus",

    sincronizarCatalogoDigital

);


// INICIALIZACIÓN

sincronizarCatalogoDigital();


console.log(

    "Corrales Restaurant: catálogo digital activo."

);
