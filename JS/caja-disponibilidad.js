
// =====================================
// DISPONIBILIDAD DE PLATILLOS - CAJA
// CORRALES RESTAURANT
// =====================================

const CLAVE_DISPONIBILIDAD_CAJA =
    "corrales_disponibilidad";


// =====================================
// OBTENER DISPONIBILIDAD
// =====================================

function obtenerDisponibilidadCaja() {

    try {

        const datos = JSON.parse(

            localStorage.getItem(
                CLAVE_DISPONIBILIDAD_CAJA
            ) || "{}"

        );

        if (!datos ||
            typeof datos !== "object" ||
            Array.isArray(datos)) {

            return {};

        }

        return datos;

    } catch {

        return {};

    }

}


// =====================================
// GUARDAR DISPONIBILIDAD
// =====================================

function guardarDisponibilidadCaja(datos) {

    localStorage.setItem(

        CLAVE_DISPONIBILIDAD_CAJA,

        JSON.stringify(datos)

    );

    window.dispatchEvent(

        new Event("disponibilidadActualizada")

    );

}


// =====================================
// OBTENER PLATILLOS
// =====================================

function obtenerPlatillosDisponibilidadCaja() {

    const disponibilidad =
        obtenerDisponibilidadCaja();

    return obtenerMenuPedidos().map(p => ({

        ...p,

        disponible:
            disponibilidad[String(p.id)] !== false

    }));

}

function valorFiltroDisponibilidadCaja(id) {

    return document.getElementById(id)
        ?.value.trim() || "";

}

// =====================================
// INTERFAZ PRINCIPAL
// =====================================

function renderizarDisponibilidadCaja() {

    const productos =
        obtenerPlatillosDisponibilidadCaja();

    const categorias = [...new Set(

        productos.map(p =>

            p.categoria || "General"

        )

    )].sort();

    document.getElementById(
        "moduloDinamico"
    ).innerHTML = `

        <div class="cd-encabezado">

            <div>

                <h1>Disponibilidad de platillos</h1>

                <p>
                    Controla los productos disponibles
                    para la venta.
                </p>

            </div>

            <button class="caja-boton"
                onclick="actualizarDisponibilidadCaja()">

                <i class="fa-solid fa-rotate"></i>

                Actualizar menú

            </button>

        </div>

        <!-- INDICADORES -->

        <div class="cd-indicadores"
            id="indicadoresDisponibilidadCaja">
        </div>

        <!-- CONTROL DEL MENÚ -->

        <article class="cd-panel">

            <h3>

                <i class="fa-solid fa-utensils"></i>

                Control del menú

            </h3>

            <p class="cd-descripcion">

                Activa o desactiva temporalmente
                los platillos del restaurante.

            </p>

            <!-- FILTROS -->

            <div class="cd-filtros">

                <div class="cd-buscador">

                    <i class="fa-solid fa-magnifying-glass"></i>

                    <input id="cdBuscar"
                        placeholder="Buscar platillo..."
                        oninput="renderizarPlatillosDisponibilidadCaja()">

                </div>

                <select id="cdCategoria"
                    onchange="renderizarPlatillosDisponibilidadCaja()">

                    <option value="">
                        Todas las categorías
                    </option>

                    ${categorias.map(c => `

                        <option value="${seguroPedido(c)}">

                            ${seguroPedido(c)}

                        </option>

                    `).join("")}

                </select>

                <select id="cdEstado"
                    onchange="renderizarPlatillosDisponibilidadCaja()">

                    <option value="">
                        Todos los estados
                    </option>

                    <option value="disponible">
                        Disponibles
                    </option>

                    <option value="agotado">
                        No disponibles
                    </option>

                </select>

                <button class="cd-limpiar"
                    onclick="limpiarFiltrosDisponibilidadCaja()">

                    <i class="fa-solid fa-filter-circle-xmark"></i>

                    Limpiar

                </button>

            </div>

            <p id="cdResultados"
                class="cd-resultados">
            </p>

            <!-- PLATILLOS -->

            <div id="cdProductos"
                class="cd-productos">
            </div>

            <!-- AVISO -->

            <div class="cd-aviso">

                <i class="fa-solid fa-circle-info"></i>

                <div>

                    <strong>
                        Disponibilidad compartida
                    </strong>

                    <br>

                    Los cambios se reflejan en el menú
                    de Caja y podrán ser consultados
                    desde el catálogo digital del cliente.

                    Las recetas, precios y pedidos
                    existentes no serán modificados.

                </div>

            </div>

        </article>

    `;

    actualizarDisponibilidadCaja();

}

// =====================================
// INDICADORES DE DISPONIBILIDAD
// =====================================

function actualizarIndicadoresDisponibilidadCaja() {

    const contenedor = document.getElementById(

        "indicadoresDisponibilidadCaja"

    );

    if (!contenedor) return;

    const productos =
        obtenerPlatillosDisponibilidadCaja();

    const disponibles = productos.filter(

        p => p.disponible

    ).length;

    const agotados = productos.filter(

        p => !p.disponible

    ).length;

    const tarjetas = [

        {

            titulo: "Total de platillos",

            valor: productos.length,

            icono: "fa-utensils",

            clase: "",

            descripcion: "Platillos activos del menú"

        },

        {

            titulo: "Disponibles",

            valor: disponibles,

            icono: "fa-circle-check",

            clase: "cd-verde",

            descripcion: "Habilitados para la venta"

        },

        {

            titulo: "No disponibles",

            valor: agotados,

            icono: "fa-ban",

            clase: "cd-rojo",

            descripcion: "Deshabilitados temporalmente"

        }

    ];

    contenedor.innerHTML = tarjetas.map(t => `

        <article class="cd-tarjeta">

            <div class="cd-tarjeta-icono ${t.clase}">

                <i class="fa-solid ${t.icono}"></i>

            </div>

            <p>${t.titulo}</p>

            <h2>${t.valor}</h2>

            <small>${t.descripcion}</small>

        </article>

    `).join("");

}

// =====================================
// IMÁGENES DE PLATILLOS
// =====================================

function iconoDisponibilidadCaja(categoria) {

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

function imagenDisponibilidadCaja(producto) {

    const foto = String(

        producto.foto ||
        producto.imagen ||
        ""

    );

    const permitida =

        /^data:image\/(png|jpeg|webp);base64,/i.test(foto) ||

        /^image\/(?:platos\/)?[\w.-]+\.(png|jpg|jpeg|webp)$/i.test(foto);

    const icono = iconoDisponibilidadCaja(
        producto.categoria
    );

    if (foto && permitida) {

        return `

            <img src="${seguroPedido(foto)}"
                alt="${seguroPedido(producto.nombre)}"
                loading="lazy"
                onerror="this.hidden=true;
                this.nextElementSibling.hidden=false;">

            <i class="fa-solid ${icono}" hidden></i>

        `;

    }

    return `

        <i class="fa-solid ${icono}"></i>

    `;

}


// =====================================
// RENDERIZAR PLATILLOS
// =====================================

function renderizarPlatillosDisponibilidadCaja() {

    const contenedor = document.getElementById(
        "cdProductos"
    );

    if (!contenedor) return;

    const buscar = valorFiltroDisponibilidadCaja(
        "cdBuscar"
    ).toLowerCase();

    const categoria = valorFiltroDisponibilidadCaja(
        "cdCategoria"
    );

    const estado = valorFiltroDisponibilidadCaja(
        "cdEstado"
    );

    const productos =
        obtenerPlatillosDisponibilidadCaja()

        .filter(p => {

            const coincideNombre =

                !buscar ||

                String(p.nombre)
                    .toLowerCase()
                    .includes(buscar);

            const coincideCategoria =

                !categoria ||

                (p.categoria || "General") === categoria;

            const coincideEstado =

                !estado ||

                (estado === "disponible" &&
                    p.disponible) ||

                (estado === "agotado" &&
                    !p.disponible);

            return coincideNombre &&
                coincideCategoria &&
                coincideEstado;

        });

    document.getElementById(
        "cdResultados"
    ).textContent =

        `${productos.length} platillo(s) encontrado(s).`;

    if (!productos.length) {

        contenedor.innerHTML = `

            <div class="cd-vacio">

                <i class="fa-solid fa-utensils"></i>

                No existen platillos para mostrar.

                <br><br>

                Verifica los filtros o las recetas
                registradas desde Administración.

            </div>

        `;

        return;

    }

    contenedor.innerHTML = productos.map(p => `

        <article class="cd-producto
            ${p.disponible ? "" : "cd-agotado"}">

            <div class="cd-imagen">

                ${imagenDisponibilidadCaja(p)}

                <span class="cd-etiqueta
                    ${p.disponible
                        ? "cd-etiqueta-disponible"
                        : "cd-etiqueta-agotado"}">

                    <i class="fa-solid
                        ${p.disponible
                            ? "fa-check"
                            : "fa-ban"}">
                    </i>

                    ${p.disponible
                        ? "Disponible"
                        : "No disponible"}

                </span>

            </div>

            <div class="cd-info">

                <h4>

                    ${seguroPedido(p.nombre)}

                </h4>

                <span class="cd-categoria">

                    ${seguroPedido(
                        p.categoria || "General"
                    )}

                </span>

                <p class="cd-producto-descripcion">

                    ${seguroPedido(
                        p.descripcion ||
                        "Platillo del restaurante."
                    )}

                </p>

                ${p.tiempo ? `

                    <small class="cd-categoria">

                        <i class="fa-regular fa-clock"></i>

                        ${seguroPedido(p.tiempo)} min

                    </small>

                ` : ""}

                <div class="cd-precio">

                    ${monedaPedido(p.precio)}

                </div>

                <div class="cd-control">

                    <div class="cd-control-texto">

                        <strong>Disponibilidad</strong>

                        <small>

                            ${p.disponible
                                ? "Habilitado para venta"
                                : "Venta deshabilitada"}

                        </small>

                    </div>

                    <button type="button"
                        class="cd-switch
                            ${p.disponible ? "activo" : ""}"
                        role="switch"
                        aria-checked="${p.disponible}"
                        aria-label="Disponibilidad de ${seguroPedido(p.nombre)}"
                        title="${p.disponible
                            ? "Desactivar platillo"
                            : "Activar platillo"}"
                        onclick="cambiarDisponibilidadCaja(
                            ${Number(p.id)}
                        )">
                    </button>

                </div>

            </div>

        </article>

    `).join("");

}

// =====================================
// CAMBIAR DISPONIBILIDAD
// =====================================

function cambiarDisponibilidadCaja(id) {

    const producto =
        obtenerPlatillosDisponibilidadCaja()

        .find(p =>

            Number(p.id) === Number(id)

        );

    if (!producto) {

        mensajeCaja(

            "No se encontró el platillo.",

            "warning"

        );

        return;

    }

    const disponibilidad =
        obtenerDisponibilidadCaja();

    const nuevoEstado = !producto.disponible;

    disponibilidad[String(id)] = nuevoEstado;

    try {

        guardarDisponibilidadCaja(
            disponibilidad
        );

        actualizarDisponibilidadCaja();

        notificarDisponibilidadCaja(

            producto.nombre,

            nuevoEstado

        );

    } catch (error) {

        mensajeCaja(

            "No fue posible guardar la disponibilidad.",

            "error"

        );

        console.error(error);

    }

}


// =====================================
// NOTIFICACIÓN DE CAMBIO
// =====================================

function notificarDisponibilidadCaja(
    nombre,
    disponible
) {

    if (typeof Swal === "undefined") return;

    Swal.fire({

        toast: true,

        position: "top-end",

        icon: disponible ? "success" : "warning",

        title: disponible
            ? "Platillo habilitado"
            : "Platillo deshabilitado",

        text: nombre,

        showConfirmButton: false,

        timer: 2200,

        timerProgressBar: true,

        iconColor: "#C5A059",

        background: "#FFFFFF",

        color: "#761B13"

    });

}


// =====================================
// ACTUALIZAR MÓDULO
// =====================================

function actualizarDisponibilidadCaja() {

    if (!document.getElementById(
        "cdProductos"
    )) return;

    const selector = document.getElementById(
        "cdCategoria"
    );

    const categoriaAnterior = selector.value;

    const categorias = [...new Set(

        obtenerPlatillosDisponibilidadCaja()

            .map(p => p.categoria || "General")

    )].sort();

    selector.innerHTML = `

        <option value="">
            Todas las categorías
        </option>

        ${categorias.map(c => `

            <option value="${seguroPedido(c)}">

                ${seguroPedido(c)}

            </option>

        `).join("")}

    `;

    selector.value = categorias.includes(
        categoriaAnterior
    ) ? categoriaAnterior : "";

    if (typeof sincronizarSelectoresCR === "function") {

        sincronizarSelectoresCR();

    }

    actualizarIndicadoresDisponibilidadCaja();

    renderizarPlatillosDisponibilidadCaja();

}


// =====================================
// LIMPIAR FILTROS
// =====================================

function limpiarFiltrosDisponibilidadCaja() {

    [

        "cdBuscar",

        "cdCategoria",

        "cdEstado"

    ].forEach(id => {

        const campo = document.getElementById(id);

        if (campo) campo.value = "";

    });

    if (typeof sincronizarSelectoresCR === "function") {

        sincronizarSelectoresCR();

    }

    renderizarPlatillosDisponibilidadCaja();

}

// =====================================
// SINCRONIZACIÓN DEL MENÚ
// =====================================

function sincronizarMenuDisponibilidadCaja() {

    if (typeof moduloCajaActual === "undefined") {

        return;

    }

    if (moduloCajaActual === "disponibilidad") {

        actualizarDisponibilidadCaja();

    }

    if (moduloCajaActual === "nuevoPedido") {

        if (typeof cargarDatosNuevoPedido === "function") {

            cargarDatosNuevoPedido();

        }

        if (typeof renderizarMenuNuevoPedido === "function") {

            renderizarMenuNuevoPedido();

        }

    }

}

window.addEventListener("storage", event => {

    if (

        event.key === "corrales_recetas" ||

        event.key === "corrales_disponibilidad" ||

        event.key === null

    ) {

        sincronizarMenuDisponibilidadCaja();

    }

});

window.addEventListener(

    "disponibilidadActualizada",

    sincronizarMenuDisponibilidadCaja

);

console.log(

    "Corrales Restaurant: disponibilidad de platillos activa."

);
