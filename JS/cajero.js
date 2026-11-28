
// =====================================
// SESIÓN DE CAJA
// CORRALES RESTAURANT
// =====================================

const sidebarCaja = document.getElementById("sidebar");

const contenidoCaja = document.getElementById("contenido");

const toggleSidebarCaja =
    document.getElementById("toggleSidebar");

let moduloCajaActual = "inicio";

const MODULOS_CAJA = {

    inicio: {

        titulo: "Panel de Caja"

    },

    pedidos: {

        titulo: "Gestión de pedidos",

        descripcion:
            "Consulta y administra los pedidos de todos los canales.",

        icono: "fa-clipboard-list"

    },

    nuevoPedido: {

        titulo: "Nuevo pedido",

        descripcion:
            "Registra pedidos manuales y selecciona los platillos.",

        icono: "fa-circle-plus"

    },

    disponibilidad: {

        titulo: "Disponibilidad de platillos",

        descripcion:
            "Administra los productos disponibles para los clientes.",

        icono: "fa-utensils"

    },

    clientes: {

        titulo: "Gestión de clientes",

        descripcion:
            "Consulta clientes y su historial de pedidos.",

        icono: "fa-users"

    },

    cobros: {

        titulo: "Registro de cobros POS",

        descripcion:
            "Registra las referencias de los cobros realizados.",

        icono: "fa-cash-register"

    },

    repartos: {

        titulo: "Gestión de repartos",

        descripcion:
            "Administra los pedidos a domicilio.",

        icono: "fa-motorcycle"

    }

};


// =====================================
// MENÚ LATERAL
// =====================================

function cambiarSidebarCaja() {

    const reducido =
        sidebarCaja.classList.toggle("oculto");

    contenidoCaja.classList.toggle(
        "expandido",
        reducido
    );

    toggleSidebarCaja.setAttribute(
        "aria-expanded",
        String(!reducido)
    );

    toggleSidebarCaja.title = reducido
        ? "Expandir menú"
        : "Contraer menú";

    localStorage.setItem(

        "corrales_sidebar_caja",

        reducido ? "reducido" : "expandido"

    );

}

toggleSidebarCaja.addEventListener(
    "click",
    cambiarSidebarCaja
);

function restaurarSidebarCaja() {

    const reducido = localStorage.getItem(
        "corrales_sidebar_caja"
    ) === "reducido" || window.innerWidth <= 768;

    sidebarCaja.classList.toggle(
        "oculto",
        reducido
    );

    contenidoCaja.classList.toggle(
        "expandido",
        reducido
    );

    toggleSidebarCaja.setAttribute(
        "aria-expanded",
        String(!reducido)
    );

    toggleSidebarCaja.title = reducido
        ? "Expandir menú"
        : "Contraer menú";

}


// =====================================
// NAVEGACIÓN
// =====================================

function mostrarModuloCaja(nombre) {

    if (!MODULOS_CAJA[nombre]) return;

    moduloCajaActual = nombre;

    document.querySelectorAll(
        ".caja-menu .menu-item"
    ).forEach(boton => {

        boton.classList.toggle(

            "activo",

            boton.dataset.modulo === nombre

        );

    });

    document.querySelectorAll(".modulo")
        .forEach(modulo => {

            modulo.classList.remove("visible");

        });

    document.getElementById(
        "tituloPagina"
    ).textContent = MODULOS_CAJA[nombre].titulo;

    const dinamico = document.getElementById(
        "moduloDinamico"
    );

    if (nombre === "inicio") {

        document.getElementById(
            "inicio"
        ).classList.add("visible");

        actualizarInicioCaja();

    } else {

        dinamico.classList.add("visible");

        if (nombre === "pedidos" &&
            typeof renderizarPedidosCaja === "function") {

            renderizarPedidosCaja();

        } else if (nombre === "nuevoPedido" &&
            typeof renderizarNuevoPedidoCaja === "function") {

            renderizarNuevoPedidoCaja();

        } else if (nombre === "disponibilidad" &&
            typeof renderizarDisponibilidadCaja === "function") {

            renderizarDisponibilidadCaja();

        } else if (nombre === "clientes" &&
            typeof renderizarClientesCaja === "function") {

            renderizarClientesCaja();

        } else if (nombre === "cobros" &&
            typeof renderizarCobrosCaja === "function") {

            renderizarCobrosCaja();

        } else if (nombre === "repartos" &&
            typeof renderizarRepartosCaja === "function") {

            renderizarRepartosCaja();

        } else {

            renderizarModuloPendienteCaja(nombre);

        }

    }

    cerrarPanelNotificacionesCaja();

}

function renderizarModuloPendienteCaja(nombre) {

    const datos = MODULOS_CAJA[nombre];

    document.getElementById(
        "moduloDinamico"
    ).innerHTML = `

        <div class="caja-encabezado-modulo">

            <h1>${datos.titulo}</h1>

            <p>${datos.descripcion}</p>

        </div>

        <article class="caja-panel">

            <div class="caja-vacio">

                <i class="fa-solid ${datos.icono}"></i>

                <h3>${datos.titulo}</h3>

                <p>Módulo pendiente de implementación.</p>

            </div>

        </article>

    `;

}

document.querySelectorAll(
    ".caja-menu .menu-item"
).forEach(boton => {

    boton.title = boton.textContent.trim();

    boton.addEventListener("click", () => {

        mostrarModuloCaja(
            boton.dataset.modulo
        );

    });

});

// =====================================
// FUNCIONES GENERALES
// =====================================

function fechaActualCaja(fecha = new Date()) {

    return fecha.getFullYear() + "-" +
        String(fecha.getMonth() + 1).padStart(2, "0") + "-" +
        String(fecha.getDate()).padStart(2, "0");

}

function fechaRegistroCaja(valor) {

    if (!valor) return "";

    if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) {

        return valor;

    }

    const fecha = new Date(valor);

    return Number.isNaN(fecha.getTime())
        ? ""
        : fechaActualCaja(fecha);

}

function pedidosHoyCaja() {

    const hoy = fechaActualCaja();

    return obtenerPedidos().filter(p =>

        fechaRegistroCaja(p.fechaRecepcion) === hoy

    );

}

function claseEstadoCaja(estado) {

    const clases = {

        "Recibido": "caja-recibido",

        "Confirmado": "caja-confirmado",

        "En cocina": "caja-cocina",

        "Listo": "caja-listo",

        "En reparto": "caja-reparto",

        "Entregado": "caja-entregado",

        "Cancelado": "caja-cancelado"

    };

    return clases[estado] || "";

}

function estadoHTMLCaja(estado) {

    return `

        <span class="caja-estado
            ${claseEstadoCaja(estado)}">

            ${seguroPedido(estado)}

        </span>

    `;

}

function mensajeCaja(mensaje, icono = "success") {

    if (typeof Swal === "undefined") {

        alert(mensaje);

        return;

    }

    Swal.fire({

        icon: icono,

        title: mensaje,

        confirmButtonText: "Entendido",

        confirmButtonColor: "#761B13",

        iconColor: "#C5A059",

        footer: "CORRALES RESTAURANT"

    });

}


// =====================================
// INDICADORES
// =====================================

function actualizarIndicadoresCaja() {

    const pedidos = obtenerPedidos();

    const hoy = fechaActualCaja();

    const recibidos = pedidos.filter(
        p => p.estado === "Recibido"
    ).length;

    const cocina = pedidos.filter(
        p => ["Confirmado", "En cocina"].includes(p.estado)
    ).length;

    const listos = pedidos.filter(
        p => p.estado === "Listo"
    ).length;

    const entregados = pedidos.filter(p =>

        p.estado === "Entregado" &&

        fechaRegistroCaja(p.fechaEntrega) === hoy

    ).length;

    const tarjetas = [

        {

            titulo: "Pedidos recibidos",

            valor: recibidos,

            icono: "fa-inbox",

            descripcion: "Pendientes de confirmar"

        },

        {

            titulo: "En cocina",

            valor: cocina,

            icono: "fa-fire-burner",

            descripcion: "Confirmados y en preparación"

        },

        {

            titulo: "Pedidos listos",

            valor: listos,

            icono: "fa-circle-check",

            descripcion: "Pendientes de entregar"

        },

        {

            titulo: "Entregados hoy",

            valor: entregados,

            icono: "fa-bag-shopping",

            descripcion: "Pedidos finalizados"

        }

    ];

    document.getElementById(
        "indicadoresCaja"
    ).innerHTML = tarjetas.map(t => `

        <article class="caja-tarjeta">

            <div class="caja-tarjeta-icono">

                <i class="fa-solid ${t.icono}"></i>

            </div>

            <p>${t.titulo}</p>

            <h2>${t.valor}</h2>

            <small>${t.descripcion}</small>

        </article>

    `).join("");

}

// =====================================
// PEDIDOS QUE REQUIEREN ATENCIÓN
// =====================================

function obtenerPedidosAtencionCaja() {

    return obtenerPedidos()

        .filter(p =>

            ["Recibido", "Listo"].includes(p.estado)

        )

        .sort((a, b) => {

            if (a.estado !== b.estado) {

                return a.estado === "Listo" ? -1 : 1;

            }

            return new Date(a.fechaRecepcion) -
                new Date(b.fechaRecepcion);

        });

}

function renderizarPedidosAtencionCaja() {

    const pedidos =
        obtenerPedidosAtencionCaja().slice(0, 5);

    const contenedor = document.getElementById(
        "pedidosAtencionCaja"
    );

    if (!pedidos.length) {

        contenedor.innerHTML = `

            <div class="caja-vacio">

                <i class="fa-solid fa-clipboard-check"></i>

                No existen pedidos pendientes de atención.

            </div>

        `;

        return;

    }

    contenedor.innerHTML = pedidos.map(p => `

        <div class="caja-pedido-atencion">

            <div class="caja-pedido-info">

                <strong>

                    ${seguroPedido(p.codigo)}

                </strong>

                <p>

                    ${seguroPedido(p.cliente || "Consumidor final")}

                </p>

                <p>

                    ${seguroPedido(p.canal)} ·

                    ${seguroPedido(p.modalidad)}

                </p>

            </div>

            <div class="caja-pedido-total">

                <strong>

                    ${monedaPedido(p.total)}

                </strong>

                ${estadoHTMLCaja(p.estado)}

            </div>

            <button class="caja-accion"
                title="Consultar pedido"
                onclick="consultarPedidoDesdeInicio(${Number(p.id)})">

                <i class="fa-solid fa-eye"></i>

            </button>

        </div>

    `).join("");

}

function consultarPedidoDesdeInicio(id) {

    mostrarModuloCaja("pedidos");

    if (typeof verDetallePedidoCaja === "function") {

        verDetallePedidoCaja(id);

    }

}


// =====================================
// PEDIDOS POR CANAL
// =====================================

function renderizarCanalesCaja() {

    const pedidos = pedidosHoyCaja();

    const total = pedidos.length;

    const canales = [

        "Presencial",

        "WhatsApp",

        "Catálogo",

        "Teléfono fijo",

        "Celular"

    ];

    document.getElementById(
        "canalesCaja"
    ).innerHTML = canales.map(canal => {

        const cantidad = pedidos.filter(
            p => p.canal === canal
        ).length;

        const porcentaje = total
            ? cantidad / total * 100
            : 0;

        return `

            <div class="caja-canal">

                <div class="caja-canal-info">

                    <span>${canal}</span>

                    <strong>

                        ${cantidad} · ${porcentaje.toFixed(0)}%

                    </strong>

                </div>

                <div class="caja-barra">

                    <div class="caja-barra-valor"
                        style="width: ${porcentaje}%">

                    </div>

                </div>

            </div>

        `;

    }).join("");

}


// =====================================
// PEDIDOS RECIENTES
// =====================================

function renderizarPedidosRecientesCaja() {

    const pedidos = obtenerPedidos()

        .sort((a, b) =>

            new Date(b.fechaRecepcion) -
            new Date(a.fechaRecepcion)

        )

        .slice(0, 7);

    const tabla = document.getElementById(
        "tablaRecientesCaja"
    );

    if (!pedidos.length) {

        tabla.innerHTML = `

            <tr>

                <td colspan="6"
                    class="caja-vacio">

                    <i class="fa-solid fa-folder-open"></i>

                    Todavía no existen pedidos registrados.

                </td>

            </tr>

        `;

        return;

    }

    tabla.innerHTML = pedidos.map(p => `

        <tr>

            <td class="caja-codigo">

                ${seguroPedido(p.codigo)}

            </td>

            <td>

                ${seguroPedido(p.cliente || "Consumidor final")}

            </td>

            <td>

                ${seguroPedido(p.canal)}

            </td>

            <td>

                ${seguroPedido(p.modalidad)}

            </td>

            <td>

                ${monedaPedido(p.total)}

            </td>

            <td>

                ${estadoHTMLCaja(p.estado)}

            </td>

        </tr>

    `).join("");

}

function actualizarInicioCaja() {

    actualizarIndicadoresCaja();

    renderizarPedidosAtencionCaja();

    renderizarCanalesCaja();

    renderizarPedidosRecientesCaja();

}

// =====================================
// NOTIFICACIONES
// =====================================

const btnNotificacionesCaja =
    document.getElementById("btnNotificacionesCaja");

const panelNotificacionesCaja =
    document.getElementById("panelNotificacionesCaja");

const contadorNotificacionesCaja =
    document.getElementById("contadorNotificacionesCaja");

function actualizarNotificacionesCaja() {

    const pedidos = obtenerPedidosAtencionCaja();

    contadorNotificacionesCaja.textContent =
        pedidos.length > 99 ? "99+" : pedidos.length;

    contadorNotificacionesCaja.hidden =
        pedidos.length === 0;

    const lista = document.getElementById(
        "listaNotificacionesCaja"
    );

    if (!pedidos.length) {

        lista.innerHTML = `

            <div class="caja-vacio">

                <i class="fa-regular fa-bell-slash"></i>

                No tienes notificaciones pendientes.

            </div>

        `;

        return;

    }

    lista.innerHTML = pedidos.map(p => {

        const listo = p.estado === "Listo";

        return `

            <button class="caja-notificacion-item"
                onclick="consultarPedidoDesdeInicio(${Number(p.id)})">

                <div class="caja-notificacion-icono">

                    <i class="fa-solid
                        ${listo
                            ? "fa-circle-check"
                            : "fa-cart-shopping"}">

                    </i>

                </div>

                <div>

                    <strong>

                        ${listo
                            ? "Pedido listo para entregar"
                            : "Pedido pendiente de confirmar"}

                    </strong>

                    <p>

                        ${seguroPedido(p.codigo)} ·

                        ${seguroPedido(p.canal)}

                    </p>

                    <p>

                        ${monedaPedido(p.total)}

                    </p>

                </div>

            </button>

        `;

    }).join("");

}

function cerrarPanelNotificacionesCaja() {

    panelNotificacionesCaja.classList.remove(
        "abierto"
    );

    btnNotificacionesCaja.setAttribute(
        "aria-expanded",
        "false"
    );

}

btnNotificacionesCaja.addEventListener(
    "click",
    () => {

        const abierto =
            panelNotificacionesCaja.classList.toggle(
                "abierto"
            );

        btnNotificacionesCaja.setAttribute(
            "aria-expanded",
            String(abierto)
        );

    }
);

document.getElementById(
    "cerrarNotificacionesCaja"
).addEventListener(
    "click",
    cerrarPanelNotificacionesCaja
);

document.addEventListener("click", event => {

    if (!event.target.closest(".caja-notificaciones")) {

        cerrarPanelNotificacionesCaja();

    }

});

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        cerrarPanelNotificacionesCaja();

    }

});


// =====================================
// SINCRONIZACIÓN DE PEDIDOS
// =====================================

function sincronizarDatosCaja() {

    actualizarNotificacionesCaja();

    if (moduloCajaActual === "inicio") {

        actualizarInicioCaja();

    }

    if (moduloCajaActual === "pedidos" &&
        typeof actualizarPedidosCaja === "function") {

        actualizarPedidosCaja();

    }

}

window.addEventListener("storage", event => {

    if (event.key === "corrales_pedidos" ||
        event.key === null) {

        sincronizarDatosCaja();

    }

});

window.addEventListener(

    "pedidosActualizados",

    sincronizarDatosCaja

);

setInterval(sincronizarDatosCaja, 5000);


// =====================================
// FECHA DEL ENCABEZADO
// =====================================

function actualizarFechaCaja() {

    document.getElementById(
        "fechaActual"
    ).textContent = new Date().toLocaleDateString(

        "es-HN",

        {

            weekday: "long",

            day: "numeric",

            month: "long",

            year: "numeric"

        }

    );

}


// =====================================
// INICIALIZACIÓN
// =====================================

restaurarSidebarCaja();

actualizarFechaCaja();

actualizarInicioCaja();

actualizarNotificacionesCaja();

console.log(

    "Corrales Restaurant: sesión de Caja activa."

);
