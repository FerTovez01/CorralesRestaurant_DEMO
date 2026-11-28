
// =====================================
// NUEVO PEDIDO - CAJA
// CORRALES RESTAURANT
// =====================================

let carritoNuevoPedido = [];

let menuNuevoPedido = [];

let zonasNuevoPedido = [];

let modalidadesNuevoPedido = [];


// =====================================
// CONFIGURACIÓN COMPARTIDA
// =====================================

function configuracionNuevoPedido() {

    if (typeof obtenerConfiguracion === "function") {

        return obtenerConfiguracion();

    }

    try {

        return JSON.parse(
            localStorage.getItem(
                "corrales_configuracion"
            ) || "{}"
        );

    } catch {

        return {};

    }

}

function cargarZonasNuevoPedido() {

    const config = configuracionNuevoPedido();

    let zonas = [];

    if (typeof obtenerZonasActivas === "function") {

        zonas = obtenerZonasActivas();

    } else {

        zonas = config.zonas || [];

    }

    if (!Array.isArray(zonas)) return [];

    return zonas

        .filter(z =>

            z.activo !== false &&
            z.activa !== false

        )

        .map((z, indice) => ({

            id: String(z.id ?? indice + 1),

            nombre: z.nombre,

            tarifa: Number(
                z.tarifa ??
                z.costo ??
                z.precio
            )

        }))

        .filter(z =>

            z.nombre &&
            Number.isFinite(z.tarifa) &&
            z.tarifa >= 0

        );

}

function cargarModalidadesNuevoPedido() {

    const config = configuracionNuevoPedido();

    const modalidades = config.modalidades;

    if (typeof obtenerModalidadesActivas === "function") {

        const activas = obtenerModalidadesActivas();

        if (Array.isArray(activas)) {

            return activas.map(m =>

                typeof m === "string"
                    ? m
                    : m.nombre

            ).filter(m =>

                MODALIDADES_PEDIDOS.includes(m)

            );

        }

    }

    if (!modalidades) {

        return [...MODALIDADES_PEDIDOS];

    }

    if (Array.isArray(modalidades)) {

        return modalidades

            .filter(m =>

                typeof m === "string" ||
                (m.activo !== false &&
                 m.activa !== false)

            )

            .map(m =>

                typeof m === "string"
                    ? m
                    : m.nombre

            )

            .filter(m =>

                MODALIDADES_PEDIDOS.includes(m)

            );

    }

    return MODALIDADES_PEDIDOS.filter(m => {

        const valor =
            modalidades[m] ??
            modalidades[m.toLowerCase()];

        if (typeof valor === "object" && valor !== null) {

            return valor.activo !== false &&
                valor.activa !== false;

        }

        return valor !== false;

    });

}

function cargarDatosNuevoPedido() {

    menuNuevoPedido = obtenerMenuPedidos();

    zonasNuevoPedido = cargarZonasNuevoPedido();

    modalidadesNuevoPedido =
        cargarModalidadesNuevoPedido();

}

function valorCampoNuevoPedido(id) {

    return document.getElementById(id)
        ?.value.trim() || "";

}

// =====================================
// INTERFAZ PRINCIPAL
// =====================================

function renderizarNuevoPedidoCaja() {

    cargarDatosNuevoPedido();

    const categorias = [...new Set(

        menuNuevoPedido.map(p =>

            p.categoria || "General"

        )

    )];

    document.getElementById(
        "moduloDinamico"
    ).innerHTML = `

        <div class="np-encabezado">

            <div>

                <h1>Nuevo pedido</h1>

                <p>
                    Registra pedidos y selecciona
                    los platillos solicitados.
                </p>

            </div>

            <button class="cp-secundario"
                onclick="mostrarModuloCaja('pedidos')">

                <i class="fa-solid fa-arrow-left"></i>

                Volver a pedidos

            </button>

        </div>

        <form id="formNuevoPedidoCaja"
            onsubmit="guardarNuevoPedidoCaja(event)">

            <div class="np-distribucion">

                <div>

                    <!-- DATOS DEL PEDIDO -->

                    <article class="np-panel">

                        <h3>

                            <i class="fa-solid fa-clipboard-list"></i>

                            Información del pedido

                        </h3>

                        <div class="np-dos-columnas">

                            <div class="np-campo">

                                <label>Canal de origen</label>

                                <select id="npCanal" required>

                                    <option value="Presencial">
                                        Presencial
                                    </option>

                                    <option value="WhatsApp">
                                        WhatsApp
                                    </option>

                                    <option value="Teléfono fijo">
                                        Teléfono fijo
                                    </option>

                                    <option value="Celular">
                                        Celular
                                    </option>

                                </select>

                            </div>

                            <div class="np-campo">

                                <label>Modalidad de atención</label>

                                <select id="npModalidad"
                                    onchange="cambiarModalidadNuevoPedido()"
                                    required>

                                    <option value="">
                                        Seleccionar modalidad
                                    </option>

                                    ${modalidadesNuevoPedido.map(m => `

                                        <option value="${seguroPedido(m)}">

                                            ${seguroPedido(m)}

                                        </option>

                                    `).join("")}

                                </select>

                            </div>

                        </div>

                        <div class="np-dos-columnas">

                            <div class="np-campo">

                                <label>Nombre del cliente</label>

                                <input type="text"
                                    id="npCliente"
                                    maxlength="100"
                                    placeholder="Consumidor final">

                            </div>

<div class="np-campo">

    <label for="npTelefono">

        Teléfono

    </label>

    <div class="cli-autocompletar">

        <input type="tel"
            id="npTelefono"
            maxlength="20"
            placeholder="0000-0000"
            oninput="mensajeClienteEncontradoCaja('', false)">

        <button type="button"
            class="cli-buscar-telefono"
            title="Buscar cliente"
            onclick="autocompletarClienteCaja()">

            <i class="fa-solid fa-magnifying-glass"></i>

        </button>

    </div>

    <small id="npMensajeCliente"
        class="cli-mensaje-telefono">
    </small>

</div>


                        </div>

                        <!-- CONSUMO LOCAL -->

                        <div id="npDatosLocal"
                            class="np-oculto">

                            <div class="np-campo">

                                <label>Número de mesa</label>

                                <input type="text"
                                    id="npMesa"
                                    maxlength="20"
                                    placeholder="Ejemplo: Mesa 05">

                            </div>

                        </div>

                        <!-- DOMICILIO -->

                        <div id="npDatosDomicilio"
                            class="np-oculto">

                            <div class="np-aviso">

                                <i class="fa-solid fa-motorcycle"></i>

                                Completa los datos necesarios
                                para la entrega a domicilio.

                            </div>

                            <div class="np-campo">

                                <label>Zona de domicilio</label>

                                <select id="npZona"
                                    onchange="actualizarTotalesNuevoPedido()">

                                    <option value="">
                                        Seleccionar zona
                                    </option>

                                    ${zonasNuevoPedido.map(z => `

                                        <option value="${seguroPedido(z.id)}">

                                            ${seguroPedido(z.nombre)}

                                            - ${monedaPedido(z.tarifa)}

                                        </option>

                                    `).join("")}

                                </select>

                            </div>

                            <div class="np-campo">

                                <label>Dirección de entrega</label>

                                <textarea id="npDireccion"
                                    maxlength="300"
                                    placeholder="Colonia, barrio o dirección">
                                </textarea>

                            </div>

                            <div class="np-campo">

                                <label>Referencia de ubicación</label>

                                <input type="text"
                                    id="npReferencia"
                                    maxlength="200"
                                    placeholder="Punto de referencia">

                            </div>

                        </div>

                    </article>

                    <!-- MENÚ DE PLATILLOS -->

                    <article class="np-panel">

                        <h3>

                            <i class="fa-solid fa-utensils"></i>

                            Menú de platillos

                        </h3>

                        <div class="np-filtros">

                            <div class="np-buscador">

                                <i class="fa-solid fa-magnifying-glass"></i>

                                <input id="npBuscar"
                                    placeholder="Buscar platillo..."
                                    oninput="renderizarMenuNuevoPedido()">

                            </div>

                            <select id="npCategoria"
                                onchange="renderizarMenuNuevoPedido()">

                                <option value="">
                                    Todas las categorías
                                </option>

                                ${categorias.map(c => `

                                    <option value="${seguroPedido(c)}">

                                        ${seguroPedido(c)}

                                    </option>

                                `).join("")}

                            </select>

                        </div>

                        <div id="npProductos"
                            class="np-productos">
                        </div>

                    </article>

                </div>

                <!-- CARRITO -->

                <article class="np-panel np-carrito-panel">

                    <div class="np-carrito-header">

                        <h3>

                            <i class="fa-solid fa-cart-shopping"></i>

                            Resumen del pedido

                        </h3>

                        <span class="np-contador"
                            id="npContador">

                            0 productos

                        </span>

                    </div>

                    <div id="npCarrito">
                    </div>

                    <div class="np-campo"
                        style="margin-top:20px">

                        <label>Observaciones generales</label>

                        <textarea id="npObservaciones"
                            maxlength="500"
                            placeholder="Indicaciones adicionales..."></textarea>

                    </div>

                    <div class="np-totales">

                        <div class="np-total-fila">

                            <span>Subtotal</span>

                            <strong id="npSubtotal">

                                L 0.00

                            </strong>

                        </div>

                        <div class="np-total-fila">

                            <span>Domicilio</span>

                            <strong id="npEnvio">

                                L 0.00

                            </strong>

                        </div>

                        <div class="np-total-fila np-total-final">

                            <span>Total</span>

                            <strong id="npTotal">

                                L 0.00

                            </strong>

                        </div>

                    </div>

                    <div id="npError"
                        class="np-error">
                    </div>

                    <button type="submit"
                        id="npRegistrar"
                        class="np-registrar"
                        disabled>

                        <i class="fa-solid fa-circle-check"></i>

                        Registrar pedido

                    </button>

                    <button type="button"
                        class="np-limpiar"
                        onclick="limpiarNuevoPedidoCaja()">

                        <i class="fa-solid fa-trash"></i>

                        Limpiar pedido

                    </button>

                    <div class="np-aviso"
                        style="margin-top:20px">

                        El pedido se registrará como
                        Recibido y deberá ser confirmado
                        antes de enviarlo a Cocina.

                    </div>

                </article>

            </div>

        </form>

    `;

    if (modalidadesNuevoPedido.includes("Local")) {

        document.getElementById(
            "npModalidad"
        ).value = "Local";

    }

    cambiarModalidadNuevoPedido();

    renderizarMenuNuevoPedido();

    renderizarCarritoNuevoPedido();

}

// =====================================
// MENÚ DE PLATILLOS
// =====================================

function iconoPlatilloNuevoPedido(categoria) {

    const texto = String(
        categoria || ""
    ).toLowerCase();

    if (texto.includes("bebida")) {

        return "fa-glass-water";

    }

    if (texto.includes("postre")) {

        return "fa-ice-cream";

    }

    if (texto.includes("rápida")) {

        return "fa-burger";

    }

    if (texto.includes("pollo")) {

        return "fa-drumstick-bite";

    }

    return "fa-utensils";

}

function imagenPlatilloNuevoPedido(p) {

    const foto = String(
        p.foto || p.imagen || ""
    );

    const permitida =

        /^data:image\/(png|jpeg|webp);base64,/i.test(foto) ||

        /^image\/(?:platos\/)?[\w.-]+\.(png|jpg|jpeg|webp)$/i.test(foto);

    if (foto && permitida) {

        return `

            <img src="${seguroPedido(foto)}"
                alt="${seguroPedido(p.nombre)}">

        `;

    }

    return `

        <i class="fa-solid
            ${iconoPlatilloNuevoPedido(p.categoria)}">
        </i>

    `;

}

function renderizarMenuNuevoPedido() {

    const contenedor = document.getElementById(
        "npProductos"
    );

    if (!contenedor) return;

    const buscar = valorCampoNuevoPedido(
        "npBuscar"
    ).toLowerCase();

    const categoria = valorCampoNuevoPedido(
        "npCategoria"
    );

    const productos = menuNuevoPedido.filter(p => {

        return (

            (!buscar ||

                String(p.nombre)
                    .toLowerCase()
                    .includes(buscar)

            ) &&

            (!categoria ||

                (p.categoria || "General") === categoria

            )

        );

    });

    if (!productos.length) {

        contenedor.innerHTML = `

            <div class="np-vacio">

                <i class="fa-solid fa-utensils"></i>

                No existen platillos para mostrar.

                <br><br>

                Verifica las recetas registradas
                desde Administración.

            </div>

        `;

        return;

    }

    contenedor.innerHTML = productos.map(p => `

        <article class="np-producto
            ${p.disponible === false
                ? "np-no-disponible"
                : ""}">

            <div class="np-producto-imagen">

                ${imagenPlatilloNuevoPedido(p)}

            </div>

            <div class="np-producto-info">

                <h4>

                    ${seguroPedido(p.nombre)}

                </h4>

                <span class="np-categoria">

                    ${seguroPedido(
                        p.categoria || "General"
                    )}

                </span>

                <p class="np-producto-descripcion">

                    ${seguroPedido(
                        p.descripcion ||
                        "Platillo del restaurante."
                    )}

                </p>

                ${p.tiempo ? `

                    <small class="np-categoria">

                        <i class="fa-regular fa-clock"></i>

                        ${seguroPedido(p.tiempo)} min

                    </small>

                ` : ""}

                <div class="np-precio">

                    ${monedaPedido(p.precio)}

                </div>

                <button type="button"
                    class="np-agregar"
                    onclick="agregarPlatilloNuevoPedido(
                        ${Number(p.id)}
                    )"
                    ${p.disponible === false
                        ? "disabled"
                        : ""}>

                    <i class="fa-solid
                        ${p.disponible === false
                            ? "fa-ban"
                            : "fa-plus"}">
                    </i>

                    ${p.disponible === false
                        ? "No disponible"
                        : "Agregar"}

                </button>

            </div>

        </article>

    `).join("");

}

// =====================================
// CARRITO DE PEDIDOS
// =====================================

function agregarPlatilloNuevoPedido(id) {

    const producto = obtenerMenuPedidos().find(

        p => Number(p.id) === Number(id)

    );

    if (!producto || producto.disponible === false) {

        mensajeCaja(

            "El platillo no está disponible.",

            "warning"

        );

        return;

    }

    const existente = carritoNuevoPedido.find(

        p => Number(p.id) === Number(id)

    );

    if (existente) {

        existente.cantidad++;

    } else {

        carritoNuevoPedido.push({

            id: Number(producto.id),

            nombre: producto.nombre,

            precio: Number(producto.precio),

            cantidad: 1,

            observaciones: ""

        });

    }

    renderizarCarritoNuevoPedido();

}

function cambiarCantidadNuevoPedido(id, cambio) {

    const producto = carritoNuevoPedido.find(

        p => p.id === Number(id)

    );

    if (!producto) return;

    producto.cantidad += cambio;

    if (producto.cantidad <= 0) {

        carritoNuevoPedido =
            carritoNuevoPedido.filter(

                p => p.id !== Number(id)

            );

    }

    renderizarCarritoNuevoPedido();

}

function eliminarPlatilloNuevoPedido(id) {

    carritoNuevoPedido =
        carritoNuevoPedido.filter(

            p => p.id !== Number(id)

        );

    renderizarCarritoNuevoPedido();

}

function guardarObservacionPlatillo(id, valor) {

    const producto = carritoNuevoPedido.find(

        p => p.id === Number(id)

    );

    if (producto) {

        producto.observaciones = valor;

    }

}

function renderizarCarritoNuevoPedido() {

    const contenedor = document.getElementById(
        "npCarrito"
    );

    if (!contenedor) return;

    const cantidad = carritoNuevoPedido.reduce(

        (total, p) => total + p.cantidad,

        0

    );

    document.getElementById(
        "npContador"
    ).textContent = `${cantidad} productos`;


if (telefono && !telefonoClienteValido(telefono)) {

    mostrarErrorNuevoPedido(

        "Ingresa un teléfono válido de Honduras."

    );

    return;

}

    if (!carritoNuevoPedido.length) {

        contenedor.innerHTML = `

            <div class="np-vacio">

                <i class="fa-solid fa-cart-shopping"></i>

                Agrega platillos al pedido.

            </div>

        `;

    } else {

        contenedor.innerHTML =
            carritoNuevoPedido.map(p => `

                <div class="np-carrito-item">

                    <div class="np-carrito-fila">

                        <div class="np-carrito-info">

                            <strong>

                                ${seguroPedido(p.nombre)}

                            </strong>

                            <small>

                                ${monedaPedido(p.precio)}

                                por unidad

                            </small>

                            <small>

                                Subtotal:

                                ${monedaPedido(
                                    p.precio * p.cantidad
                                )}

                            </small>

                        </div>

                        <div class="np-cantidad-control">

                            <button type="button"
                                onclick="cambiarCantidadNuevoPedido(
                                    ${p.id}, -1
                                )">

                                <i class="fa-solid fa-minus"></i>

                            </button>

                            <span>${p.cantidad}</span>

                            <button type="button"
                                onclick="cambiarCantidadNuevoPedido(
                                    ${p.id}, 1
                                )">

                                <i class="fa-solid fa-plus"></i>

                            </button>

                        </div>

                        <button type="button"
                            class="np-eliminar"
                            title="Eliminar platillo"
                            onclick="eliminarPlatilloNuevoPedido(
                                ${p.id}
                            )">

                            <i class="fa-solid fa-trash"></i>

                        </button>

                    </div>

                    <input type="text"
                        class="np-observacion-item"
                        maxlength="200"
                        placeholder="Observación: sin cebolla..."
                        value="${seguroPedido(p.observaciones)}"
                        oninput="guardarObservacionPlatillo(
                            ${p.id},
                            this.value
                        )">

                </div>

            `).join("");

    }

    actualizarTotalesNuevoPedido();

}

// =====================================
// MODALIDADES DE ATENCIÓN
// =====================================

function cambiarModalidadNuevoPedido() {

    const modalidad = valorCampoNuevoPedido(
        "npModalidad"
    );

    const local = modalidad === "Local";

    const domicilio = modalidad === "Domicilio";

    document.getElementById(
        "npDatosLocal"
    ).classList.toggle(

        "np-oculto",

        !local

    );

    document.getElementById(
        "npDatosDomicilio"
    ).classList.toggle(

        "np-oculto",

        !domicilio

    );

    document.getElementById(
        "npMesa"
    ).required = local;

    document.getElementById(
        "npTelefono"
    ).required = domicilio;

    document.getElementById(
        "npZona"
    ).required = domicilio;

    document.getElementById(
        "npDireccion"
    ).required = domicilio;

    document.getElementById(
        "npReferencia"
    ).required = domicilio;

    actualizarTotalesNuevoPedido();

}

function zonaSeleccionadaNuevoPedido() {

    const id = valorCampoNuevoPedido(
        "npZona"
    );

    return zonasNuevoPedido.find(

        z => String(z.id) === id

    );

}


// =====================================
// CÁLCULO DE TOTALES
// =====================================

function calcularTotalesNuevoPedido() {

    const subtotal = carritoNuevoPedido.reduce(

        (total, p) =>

            total + p.precio * p.cantidad,

        0

    );

    const modalidad = valorCampoNuevoPedido(
        "npModalidad"
    );

    const zona = zonaSeleccionadaNuevoPedido();

    const envio = modalidad === "Domicilio"

        ? Number(zona?.tarifa || 0)

        : 0;

    return {

        subtotal: Number(subtotal.toFixed(2)),

        envio: Number(envio.toFixed(2)),

        total: Number(
            (subtotal + envio).toFixed(2)
        )

    };

}

function actualizarTotalesNuevoPedido() {

    const totales = calcularTotalesNuevoPedido();

    document.getElementById(
        "npSubtotal"
    ).textContent = monedaPedido(totales.subtotal);

    document.getElementById(
        "npEnvio"
    ).textContent = monedaPedido(totales.envio);

    document.getElementById(
        "npTotal"
    ).textContent = monedaPedido(totales.total);

    document.getElementById(
        "npRegistrar"
    ).disabled = !carritoNuevoPedido.length;

}

function mostrarErrorNuevoPedido(mensaje) {

    const error = document.getElementById(
        "npError"
    );

    error.textContent = mensaje;

    error.classList.add("visible");

}

// =====================================
// REGISTRAR NUEVO PEDIDO
// =====================================

async function guardarNuevoPedidoCaja(event) {

    event.preventDefault();

    document.getElementById(
        "npError"
    ).classList.remove("visible");

    const canal = valorCampoNuevoPedido(
        "npCanal"
    );

    const modalidad = valorCampoNuevoPedido(
        "npModalidad"
    );

    const cliente = valorCampoNuevoPedido(
        "npCliente"
    ) || "Consumidor final";

    const telefono = valorCampoNuevoPedido(
        "npTelefono"
    );

    const mesa = valorCampoNuevoPedido(
        "npMesa"
    );

    const direccion = valorCampoNuevoPedido(
        "npDireccion"
    );

    const referencia = valorCampoNuevoPedido(
        "npReferencia"
    );

    const observaciones = valorCampoNuevoPedido(
        "npObservaciones"
    );

    const zona = zonaSeleccionadaNuevoPedido();

    if (!canal || !modalidad) {

        mostrarErrorNuevoPedido(

            "Selecciona el canal y la modalidad."

        );

        return;

    }

    if (!cargarModalidadesNuevoPedido()
        .includes(modalidad)) {

        mostrarErrorNuevoPedido(

            "La modalidad seleccionada ya no está habilitada."

        );

        return;

    }

    if (!carritoNuevoPedido.length) {

        mostrarErrorNuevoPedido(

            "Agrega al menos un platillo."

        );

        return;

    }

    if (modalidad === "Local" && !mesa) {

        mostrarErrorNuevoPedido(

            "Indica el número de mesa."

        );

        return;

    }

    if (modalidad === "Domicilio") {

        if (!telefono || !direccion ||
            !referencia || !zona) {

            mostrarErrorNuevoPedido(

                "Completa todos los datos del domicilio."

            );

            return;

        }

        const zonaActual = cargarZonasNuevoPedido()
            .find(z => z.id === zona.id);

        if (!zonaActual ||
            zonaActual.tarifa !== zona.tarifa) {

            zonasNuevoPedido = cargarZonasNuevoPedido();

            mostrarErrorNuevoPedido(

                "Las zonas o tarifas cambiaron. " +
                "Vuelve a abrir Nuevo pedido y selecciona la zona."

            );

            return;

        }

    }

    // Verificar disponibilidad y precios actuales.

    const menuActual = obtenerMenuPedidos();

    for (const item of carritoNuevoPedido) {

        const producto = menuActual.find(

            p => Number(p.id) === item.id

        );

        if (!producto || producto.disponible === false) {

            mostrarErrorNuevoPedido(

                item.nombre + " ya no está disponible."

            );

            return;

        }

        if (Number(producto.precio) !== item.precio) {

            item.precio = Number(producto.precio);

            renderizarCarritoNuevoPedido();

            mostrarErrorNuevoPedido(

                "El precio de " + item.nombre +
                " cambió. Revisa el nuevo total."

            );

            return;

        }

    }

    const totales = calcularTotalesNuevoPedido();

    const datos = {

        cliente: cliente,

        telefono: telefono,

        canal: canal,

        modalidad: modalidad,

        mesa: modalidad === "Local"
            ? mesa
            : "",

        direccion: modalidad === "Domicilio"
            ? direccion
            : "",

        referencia: modalidad === "Domicilio"
            ? referencia
            : "",

        zona: modalidad === "Domicilio"
            ? zona.nombre
            : "",

        envio: totales.envio,

        observaciones: observaciones,

        responsable: "Caja",

        platos: carritoNuevoPedido.map(p => ({

            id: p.id,

            cantidad: p.cantidad,

            observaciones: p.observaciones

        }))

    };

    const boton = document.getElementById(
        "npRegistrar"
    );

    boton.disabled = true;

    try {

        const pedido = registrarPedido(datos);

        if (!pedido || !pedido.id) {

            throw new Error(

                "No fue posible registrar el pedido."

            );

        }

        carritoNuevoPedido = [];

        mostrarModuloCaja("pedidos");

        sincronizarDatosCaja();

        if (typeof Swal !== "undefined") {

            await Swal.fire({

                icon: "success",

                title: "Pedido registrado",

                text: pedido.codigo +
                    " · " + monedaPedido(pedido.total),

                confirmButtonText: "Ver pedido",

                confirmButtonColor: "#761B13",

                iconColor: "#C5A059",

                footer: "CORRALES RESTAURANT"

            });

        }

        if (moduloCajaActual === "pedidos") {

            verDetallePedidoCaja(pedido.id);

        }

    } catch (error) {

        if (document.getElementById("npError")) {

            mostrarErrorNuevoPedido(

                error.message ||
                "Error al registrar el pedido."

            );

            boton.disabled = false;

        } else {

            mensajeCaja(error.message, "warning");

        }

    }

}


// =====================================
// LIMPIAR PEDIDO
// =====================================

async function limpiarNuevoPedidoCaja() {

    let confirmado = true;

    if (typeof Swal !== "undefined") {

        const resultado = await Swal.fire({

            icon: "warning",

            title: "¿Limpiar pedido?",

            text: "Se eliminarán los productos y datos ingresados.",

            showCancelButton: true,

            confirmButtonText: "Sí, limpiar",

            cancelButtonText: "Volver",

            confirmButtonColor: "#761B13",

            cancelButtonColor: "#888888",

            iconColor: "#C5A059"

        });

        confirmado = resultado.isConfirmed;

    } else {

        confirmado = confirm(

            "¿Deseas limpiar el pedido?"

        );

    }

    if (!confirmado) return;

    carritoNuevoPedido = [];

    renderizarNuevoPedidoCaja();

}

console.log(

    "Corrales Restaurant: nuevo pedido de Caja activo."

);
