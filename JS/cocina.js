
// =====================================
// PANEL PRINCIPAL DE COCINA
// CORRALES RESTAURANT
// =====================================

const sidebarCocina =
    document.getElementById("sidebar");

const contenidoCocina =
    document.getElementById("contenido");

const toggleSidebarCocina =
    document.getElementById("toggleSidebar");

let moduloCocinaActual = "inicio";

const MODULOS_COCINA = {

    inicio: {

        titulo: "Panel de Cocina"

    },

    pedidos: {

        titulo: "Gestión de pedidos",

        icono: "fa-clipboard-list",

        descripcion:
            "Consulta y prepara los pedidos confirmados."

    },

    mermas: {

        titulo: "Registro de mermas",

        icono: "fa-trash-can",

        descripcion:
            "Registra los desperdicios de insumos."

    },

    conteos: {

        titulo: "Conteos de turno",

        icono: "fa-boxes-stacked",

        descripcion:
            "Verifica las existencias físicas."

    }

};


// =====================================
// NAVEGACIÓN
// =====================================

function mostrarModuloCocina(nombre) {

    // ABRIR KDS EN UNA NUEVA PESTAÑA
    if (nombre === "kds") {

        window.open("kds.html", "_blank");

        return;

    }

    if (!MODULOS_COCINA[nombre]) return;

    moduloCocinaActual = nombre;

    document.querySelectorAll(
        ".menu-item[data-modulo]"
    ).forEach(boton => {

        boton.classList.toggle(

            "activo",

            boton.dataset.modulo === nombre

        );

    });

    // Conserva el resto de tu función.
    document.querySelectorAll(
        ".modulo"
    ).forEach(modulo => {

        modulo.classList.remove("visible");

    });

    document.getElementById(
        "tituloPagina"
    ).textContent = MODULOS_COCINA[nombre].titulo;

    if (nombre === "inicio") {

        document.getElementById(
            "inicio"
        ).classList.add("visible");

        actualizarInicioCocina();

    } else {

        document.getElementById(
            "moduloDinamico"
        ).classList.add("visible");

        if (

            nombre === "pedidos" &&

            typeof renderizarPedidosCocina === "function"

        ) {

            renderizarPedidosCocina();

        } else if (

            nombre === "mermas" &&

            typeof renderizarMermasCocina === "function"

        ) {

            renderizarMermasCocina();

        } else if (

            nombre === "conteos" &&

            typeof renderizarConteosCocina === "function"

        ) {

            renderizarConteosCocina();

        } else {

            renderizarPendienteCocina(nombre);

        }

    }

    cerrarNotificacionesCocina();

    window.scrollTo(0, 0);

}


// =====================================
// MÓDULOS PENDIENTES
// =====================================

function renderizarPendienteCocina(nombre) {

    const modulo = MODULOS_COCINA[nombre];

    document.getElementById(
        "moduloDinamico"
    ).innerHTML = `

        <article class="cocina-panel">

            <h3>${modulo.titulo}</h3>

            <div class="cocina-vacio">

                <i class="fa-solid ${modulo.icono}"></i>

                <p>${modulo.descripcion}</p>

                <br>

                Módulo pendiente de programación.

                <br><br>

                <button class="cocina-boton"
                    onclick="mostrarModuloCocina('inicio')">

                    Regresar al inicio

                </button>

            </div>

        </article>

    `;

}

// =====================================
// MENÚ LATERAL
// =====================================

function cambiarSidebarCocina() {

    const reducido =
        sidebarCocina.classList.toggle("oculto");

    contenidoCocina.classList.toggle(

        "expandido",

        reducido

    );

    toggleSidebarCocina.setAttribute(

        "aria-expanded",

        String(!reducido)

    );

    toggleSidebarCocina.title = reducido

        ? "Expandir menú"

        : "Contraer menú";

    localStorage.setItem(

        "corrales_sidebar_cocina",

        reducido ? "reducido" : "expandido"

    );

}

function restaurarSidebarCocina() {

    const reducido = localStorage.getItem(

        "corrales_sidebar_cocina"

    ) === "reducido";

    sidebarCocina.classList.toggle(

        "oculto",

        reducido

    );

    contenidoCocina.classList.toggle(

        "expandido",

        reducido

    );

    toggleSidebarCocina.setAttribute(

        "aria-expanded",

        String(!reducido)

    );

    toggleSidebarCocina.title = reducido

        ? "Expandir menú"

        : "Contraer menú";

}

toggleSidebarCocina.addEventListener(

    "click",

    cambiarSidebarCocina

);

document.querySelectorAll(
    ".menu-item[data-modulo]"
).forEach(boton => {

    boton.addEventListener("click", () => {

        mostrarModuloCocina(

            boton.dataset.modulo

        );

    });

});

document.querySelectorAll(
    ".sidebar .menu-item"
).forEach(boton => {

    boton.title = boton.textContent.trim();

});

// =====================================
// FECHA LOCAL
// =====================================

function fechaLocalCocina(fecha = new Date()) {

    const anio = fecha.getFullYear();

    const mes = String(
        fecha.getMonth() + 1
    ).padStart(2, "0");

    const dia = String(
        fecha.getDate()
    ).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;

}

function fechaRegistroCocina(valor) {

    if (!valor) return "";

    if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) {

        return valor;

    }

    const fecha = new Date(valor);

    return Number.isNaN(fecha.getTime())

        ? ""

        : fechaLocalCocina(fecha);

}

function actualizarFechaCocina() {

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
// TURNO ACTUAL
// =====================================

function actualizarTurnoCocina() {

    const ahora = new Date();

    const minutos = ahora.getHours() * 60 +
        ahora.getMinutes();

    const turnos = leerRegistrosCocina(

        "corrales_turnos"

    );

    const convertir = hora => {

        const [h, m] = String(hora)
            .split(":")
            .map(Number);

        return h * 60 + m;

    };

    const turno = turnos.find(t => {

        if (!t.activo) return false;

        const entrada = convertir(t.entrada);

        const salida = convertir(t.salida);

        if (!Number.isFinite(entrada) ||
            !Number.isFinite(salida)) {

            return false;

        }

        const dia = (ahora.getDay() + 6) % 7;

        const diaAnterior = (dia + 6) % 7;

        const dias = Array.isArray(t.dias)

            ? t.dias

            : [0, 1, 2, 3, 4, 5, 6];

        if (salida > entrada) {

            return dias.includes(dia) &&

                minutos >= entrada &&

                minutos < salida;

        }

        return (

            dias.includes(dia) &&
            minutos >= entrada

        ) || (

            dias.includes(diaAnterior) &&
            minutos < salida

        );

    });

    document.getElementById(
        "turnoActualCocina"
    ).textContent = turno

        ? `Turno ${turno.nombre}`

        : "Sin turno configurado para esta hora";

}


// =====================================
// LEER DATOS COMPARTIDOS
// =====================================

function leerRegistrosCocina(clave) {

    try {

        const datos = JSON.parse(

            localStorage.getItem(clave) || "[]"

        );

        return Array.isArray(datos)

            ? datos

            : [];

    } catch {

        return [];

    }

}

function obtenerPedidosActivosCocina() {

    return obtenerPedidos()

        .filter(p =>

            ["Confirmado", "En cocina"]
                .includes(p.estado)

        )

        .sort((a, b) =>

            new Date(

                a.fechaConfirmacion ||
                a.fechaRecepcion

            ) -

            new Date(

                b.fechaConfirmacion ||
                b.fechaRecepcion

            )

        );

}

function obtenerPedidosListosHoyCocina() {

    const hoy = fechaLocalCocina();

    return obtenerPedidos().filter(p =>

        p.fechaListo &&

        fechaRegistroCocina(p.fechaListo) === hoy &&

        p.estado !== "Cancelado"

    );

}

function obtenerMermasHoyCocina() {

    return leerRegistrosCocina(

        "corrales_mermas"

    ).filter(m =>

        fechaRegistroCocina(m.fecha) ===
        fechaLocalCocina()

    );

}

function cantidadPlatillosCocina(pedido) {

    return (pedido.platos || []).reduce(

        (total, p) => total + (Number(p.cantidad) || 0),

        0

    );

}

// =====================================
// INDICADORES DE COCINA
// =====================================

function actualizarIndicadoresCocina() {

    const pedidos = obtenerPedidosActivosCocina();

    const pendientes = pedidos.filter(

        p => p.estado === "Confirmado"

    );

    const preparando = pedidos.filter(

        p => p.estado === "En cocina"

    );

    const listos = obtenerPedidosListosHoyCocina();

    const mermas = obtenerMermasHoyCocina();

    const tarjetas = [

        {

            titulo: "Por preparar",

            valor: pendientes.length,

            icono: "fa-clipboard-list",

            clase: "cocina-icono-amarillo",

            descripcion: "Pedidos confirmados por Caja"

        },

        {

            titulo: "En preparación",

            valor: preparando.length,

            icono: "fa-kitchen-set",

            clase: "",

            descripcion: "Pedidos en proceso"

        },

        {

            titulo: "Listos hoy",

            valor: listos.length,

            icono: "fa-circle-check",

            clase: "cocina-icono-verde",

            descripcion: "Pedidos preparados durante el día"

        },

        {

            titulo: "Mermas del día",

            valor: mermas.length,

            icono: "fa-trash-can",

            clase: "",

            descripcion: "Registros de desperdicios"

        }

    ];

    document.getElementById(
        "indicadoresCocina"
    ).innerHTML = tarjetas.map(t => `

        <article class="cocina-tarjeta">

            <div class="cocina-tarjeta-icono ${t.clase}">

                <i class="fa-solid ${t.icono}"></i>

            </div>

            <p>${t.titulo}</p>

            <h2>${t.valor}</h2>

            <small>${t.descripcion}</small>

        </article>

    `).join("");

}


// =====================================
// ESTADOS VISUALES
// =====================================

function estadoHTMLCocina(estado) {

    const clases = {

        "Confirmado": "cocina-confirmado",

        "En cocina": "cocina-preparacion",

        "Listo": "cocina-listo",

        "En reparto": "cocina-listo",

        "Entregado": "cocina-listo"

    };

    return `

        <span class="cocina-estado ${clases[estado] || ""}">

            ${seguroPedido(estado)}

        </span>

    `;

}

// =====================================
// PEDIDOS PENDIENTES
// =====================================

function actualizarPendientesCocina() {

    const contenedor = document.getElementById(

        "pedidosPendientesCocina"

    );

    const pedidos = obtenerPedidosActivosCocina()

        .slice(0, 6);

    if (!pedidos.length) {

        contenedor.innerHTML = `

            <div class="cocina-vacio">

                <i class="fa-solid fa-clipboard-check"></i>

                No hay pedidos pendientes.

                <br><br>

                Los pedidos aparecerán cuando
                sean confirmados por Caja.

            </div>

        `;

        return;

    }

    contenedor.innerHTML = pedidos.map(p => `

        <div class="cocina-pedido">

            <div class="cocina-pedido-info">

                <strong>

                    ${seguroPedido(p.codigo)}

                </strong>

                <small>

                    ${cantidadPlatillosCocina(p)}
                    platillo(s) ·

                    ${seguroPedido(p.modalidad)}

                </small>

                <small>

                    ${fechaHoraPedido(

                        p.fechaConfirmacion ||
                        p.fechaRecepcion

                    )}

                </small>

            </div>

            ${estadoHTMLCocina(p.estado)}

            <button class="cocina-enlace"
                title="Ver pedido"
                onclick="consultarPedidoInicioCocina(
                    ${Number(p.id)}
                )">

                <i class="fa-solid fa-eye"></i>

            </button>

        </div>

    `).join("");

}


// =====================================
// CONSULTAR PEDIDO
// =====================================

function consultarPedidoInicioCocina(id) {

    mostrarModuloCocina("pedidos");

    if (

        typeof verDetallePedidoCocina === "function"

    ) {

        verDetallePedidoCocina(id);

    }

}


// =====================================
// PEDIDOS PREPARADOS RECIENTEMENTE
// =====================================

function actualizarRecientesCocina() {

    const tabla = document.getElementById(

        "tablaRecientesCocina"

    );

    const pedidos = obtenerPedidos()

        .filter(p =>

            p.fechaListo &&

            p.estado !== "Cancelado"

        )

        .sort((a, b) =>

            new Date(b.fechaListo) -

            new Date(a.fechaListo)

        )

        .slice(0, 6);

    if (!pedidos.length) {

        tabla.innerHTML = `

            <tr>

                <td colspan="5" class="cocina-vacio">

                    No existen pedidos preparados.

                </td>

            </tr>

        `;

        return;

    }

    tabla.innerHTML = pedidos.map(p => `

        <tr>

            <td>

                <strong style="color:var(--vino)">

                    ${seguroPedido(p.codigo)}

                </strong>

            </td>

            <td>

                ${seguroPedido(p.modalidad)}

            </td>

            <td>

                ${cantidadPlatillosCocina(p)}

            </td>

            <td>

                ${fechaHoraPedido(p.fechaListo)}

            </td>

            <td>

                ${estadoHTMLCocina(p.estado)}

            </td>

        </tr>

    `).join("");

}

// =====================================
// NOTIFICACIONES
// =====================================

const btnNotificacionesCocina =
    document.getElementById(

        "btnNotificacionesCocina"

    );

const panelNotificacionesCocina =
    document.getElementById(

        "panelNotificacionesCocina"

    );

function actualizarNotificacionesCocina() {

    const pedidos = obtenerPedidosActivosCocina()

        .filter(p => p.estado === "Confirmado");

    const contador = document.getElementById(

        "contadorNotificacionesCocina"

    );

    contador.textContent = pedidos.length;

    contador.hidden = pedidos.length === 0;

    const lista = document.getElementById(

        "listaNotificacionesCocina"

    );

    if (!pedidos.length) {

        lista.innerHTML = `

            <div class="cocina-vacio">

                <i class="fa-regular fa-bell"></i>

                No hay pedidos nuevos.

            </div>

        `;

        return;

    }

    lista.innerHTML = pedidos.map(p => `

        <div class="cocina-notificacion">

            <i class="fa-solid fa-clipboard-list"></i>

            <div style="flex:1">

                <strong>

                    Nuevo pedido:
                    ${seguroPedido(p.codigo)}

                </strong>

                <p>

                    ${cantidadPlatillosCocina(p)}
                    platillo(s) pendientes de preparación.

                </p>

                <p>

                    ${fechaHoraPedido(

                        p.fechaConfirmacion ||
                        p.fechaRecepcion

                    )}

                </p>

            </div>

            <button class="cocina-enlace"
                onclick="consultarPedidoInicioCocina(
                    ${Number(p.id)}
                )">

                Ver

            </button>

        </div>

    `).join("");

}

function cerrarNotificacionesCocina() {

    panelNotificacionesCocina.hidden = true;

}

btnNotificacionesCocina.addEventListener(

    "click",

    event => {

        event.stopPropagation();

        panelNotificacionesCocina.hidden =

            !panelNotificacionesCocina.hidden;

    }

);

document.addEventListener("click", event => {

    if (!event.target.closest(
        ".cocina-notificaciones"
    )) {

        cerrarNotificacionesCocina();

    }

});

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        cerrarNotificacionesCocina();

    }

});

// =====================================
// MENSAJES PERSONALIZADOS
// =====================================

function mensajeCocina(mensaje, icono = "success") {

    if (typeof Swal !== "undefined") {

        Swal.fire({

            icon: icono,

            title: mensaje,

            confirmButtonText: "Entendido",

            confirmButtonColor: "#761B13",

            iconColor: "#C5A059",

            footer: "CORRALES RESTAURANT"

        });

    } else {

        alert(mensaje);

    }

}


// =====================================
// ACTUALIZAR PANEL PRINCIPAL
// =====================================

function actualizarInicioCocina() {

    actualizarFechaCocina();

    actualizarTurnoCocina();

    actualizarIndicadoresCocina();

    actualizarPendientesCocina();

    actualizarRecientesCocina();

}


// =====================================
// SINCRONIZACIÓN
// =====================================

function sincronizarDatosCocina() {

    actualizarNotificacionesCocina();

    if (moduloCocinaActual === "inicio") {

        actualizarInicioCocina();

    }

    if (

        moduloCocinaActual === "pedidos" &&

        typeof actualizarPedidosCocina === "function"

    ) {

        actualizarPedidosCocina();

    }

}

window.addEventListener("storage", event => {

    const claves = [

        "corrales_pedidos",

        "corrales_mermas",

        "corrales_inventario",

        "corrales_empleados",

        "corrales_turnos",

        "corrales_conteos"

    ];

    if (

        claves.includes(event.key) ||

        event.key === null

    ) {

        sincronizarDatosCocina();

    }

});

window.addEventListener(

    "pedidosActualizados",

    sincronizarDatosCocina

);

window.addEventListener(

    "focus",

    sincronizarDatosCocina

);


// =====================================
// INICIALIZACIÓN
// =====================================

restaurarSidebarCocina();

mostrarModuloCocina("inicio");

actualizarNotificacionesCocina();

setInterval(

    sincronizarDatosCocina,

    5000

);

console.log(

    "Corrales Restaurant: sesión de Cocina activa."

);
