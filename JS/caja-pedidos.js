
// =====================================
// GESTIÓN DE PEDIDOS - CAJA
// CORRALES RESTAURANT
// =====================================

function renderizarPedidosCaja() {

    const contenedor = document.getElementById(
        "moduloDinamico"
    );

    contenedor.innerHTML = `

        <div class="cp-encabezado">

            <div>

                <h1>Gestión de pedidos</h1>

                <p>
                    Administra los pedidos
                    de todos los canales.
                </p>

            </div>

            <button class="cp-boton"
                onclick="mostrarModuloCaja('nuevoPedido')">

                <i class="fa-solid fa-plus"></i>

                Nuevo pedido

            </button>

        </div>

        <div class="cp-indicadores"
            id="indicadoresPedidosCaja">
        </div>

        <article class="caja-panel">

            <h3>Control de pedidos</h3>

            <p class="caja-descripcion">

                Consulta, confirma y administra
                los pedidos registrados.

            </p>

            <div class="cp-filtros">

                <div class="cp-buscador">

                    <i class="fa-solid fa-magnifying-glass"></i>

                    <input id="buscarPedidoCaja"
                        placeholder="Pedido, cliente o teléfono..."
                        oninput="renderizarTablaPedidosCaja()">

                </div>

                <select id="filtroEstadoCaja"
                    onchange="renderizarTablaPedidosCaja()">

                    <option value="">
                        Todos los estados
                    </option>

                    ${ESTADOS_PEDIDOS.map(e => `

                        <option value="${seguroPedido(e)}">

                            ${seguroPedido(e)}

                        </option>

                    `).join("")}

                </select>

                <select id="filtroCanalCaja"
                    onchange="renderizarTablaPedidosCaja()">

                    <option value="">
                        Todos los canales
                    </option>

                    ${CANALES_PEDIDOS.map(c => `

                        <option value="${seguroPedido(c)}">

                            ${seguroPedido(c)}

                        </option>

                    `).join("")}

                </select>

                <select id="filtroModalidadCaja"
                    onchange="renderizarTablaPedidosCaja()">

                    <option value="">
                        Todas las modalidades
                    </option>

                    ${MODALIDADES_PEDIDOS.map(m => `

                        <option value="${seguroPedido(m)}">

                            ${seguroPedido(m)}

                        </option>

                    `).join("")}

                </select>

                <input type="date"
                    id="filtroFechaCaja"
                    onchange="renderizarTablaPedidosCaja()">

                <button class="cp-secundario"
                    onclick="limpiarFiltrosPedidosCaja()">

                    <i class="fa-solid fa-filter-circle-xmark"></i>

                    Limpiar

                </button>

            </div>

            <p class="caja-descripcion"
                id="cantidadPedidosCaja">
            </p>

            <div class="tabla-contenedor">

                <table class="caja-tabla">

                    <thead>

                        <tr>

                            <th>Pedido</th>

                            <th>Cliente</th>

                            <th>Canal</th>

                            <th>Modalidad</th>

                            <th>Total</th>

                            <th>Estado</th>

                            <th>Cobro POS</th>

                            <th>Acciones</th>

                        </tr>

                    </thead>

                    <tbody id="tablaPedidosCaja">
                    </tbody>

                </table>

            </div>

        </article>

        <dialog class="cp-modal"
            id="modalPedidoCaja">
        </dialog>

    `;

    actualizarPedidosCaja();

}


// =====================================
// ACTUALIZAR MÓDULO
// =====================================

function actualizarPedidosCaja() {

    if (!document.getElementById(
        "tablaPedidosCaja"
    )) return;

    actualizarIndicadoresPedidosCaja();

    renderizarTablaPedidosCaja();

}


// =====================================
// INDICADORES
// =====================================

function actualizarIndicadoresPedidosCaja() {

    const pedidos = obtenerPedidos();

    const tarjetas = [

        {
            titulo: "Recibidos",
            valor: pedidos.filter(
                p => p.estado === "Recibido"
            ).length,
            icono: "fa-inbox"
        },

        {
            titulo: "En preparación",
            valor: pedidos.filter(
                p => ["Confirmado", "En cocina"]
                    .includes(p.estado)
            ).length,
            icono: "fa-fire-burner"
        },

        {
            titulo: "Listos",
            valor: pedidos.filter(
                p => p.estado === "Listo"
            ).length,
            icono: "fa-circle-check"
        },

        {
            titulo: "En reparto",
            valor: pedidos.filter(
                p => p.estado === "En reparto"
            ).length,
            icono: "fa-motorcycle"
        }

    ];

    document.getElementById(
        "indicadoresPedidosCaja"
    ).innerHTML = tarjetas.map(t => `

        <article class="cp-tarjeta">

            <i class="fa-solid ${t.icono}"></i>

            <p>${t.titulo}</p>

            <h2>${t.valor}</h2>

        </article>

    `).join("");

}

// =====================================
// FILTROS Y TABLA
// =====================================

function minutosEsperaPedidoCaja(pedido) {

    const fecha = new Date(
        pedido.fechaRecepcion
    ).getTime();

    if (!Number.isFinite(fecha)) return 0;

    return Math.max(

        0,

        Math.floor(
            (Date.now() - fecha) / 60000
        )

    );

}

function renderizarTablaPedidosCaja() {

    const tabla = document.getElementById(
        "tablaPedidosCaja"
    );

    if (!tabla) return;

    const buscar = document.getElementById(
        "buscarPedidoCaja"
    ).value.trim().toLowerCase();

    const estado = document.getElementById(
        "filtroEstadoCaja"
    ).value;

    const canal = document.getElementById(
        "filtroCanalCaja"
    ).value;

    const modalidad = document.getElementById(
        "filtroModalidadCaja"
    ).value;

    const fecha = document.getElementById(
        "filtroFechaCaja"
    ).value;

    const pedidos = obtenerPedidos()

        .filter(p => {

            const texto = [

                p.codigo,

                p.cliente,

                p.telefono,

                p.mesa

            ].join(" ").toLowerCase();

            return (

                (!buscar || texto.includes(buscar)) &&

                (!estado || p.estado === estado) &&

                (!canal || p.canal === canal) &&

                (!modalidad || p.modalidad === modalidad) &&

                (!fecha ||
                    fechaRegistroCaja(
                        p.fechaRecepcion
                    ) === fecha)

            );

        })

        .sort((a, b) =>

            new Date(b.fechaRecepcion) -
            new Date(a.fechaRecepcion)

        );

    document.getElementById(
        "cantidadPedidosCaja"
    ).textContent =

        `${pedidos.length} pedido(s) encontrado(s).`;

    if (!pedidos.length) {

        tabla.innerHTML = `

            <tr>

                <td colspan="8" class="caja-vacio">

                    <i class="fa-solid fa-clipboard-list"></i>

                    No existen pedidos para mostrar.

                </td>

            </tr>

        `;

        return;

    }

    tabla.innerHTML = pedidos.map(p => {

        const minutos = minutosEsperaPedidoCaja(p);

        const alerta =

            p.estado === "Recibido" &&

            minutos >= 5;

        return `

            <tr class="${alerta ? "cp-pendiente" : ""}">

                <td>

                    <strong class="caja-codigo">

                        ${seguroPedido(p.codigo)}

                    </strong>

                    <small class="cp-texto-secundario">

                        ${fechaHoraPedido(p.fechaRecepcion)}

                    </small>

                    ${alerta ? `

                        <small class="cp-alerta-tiempo">

                            <i class="fa-solid fa-clock"></i>

                            ${minutos} min sin confirmar

                        </small>

                    ` : ""}

                </td>

                <td>

                    <span class="cp-cliente">

                        ${seguroPedido(
                            p.cliente || "Consumidor final"
                        )}

                    </span>

                    <small class="cp-texto-secundario">

                        ${seguroPedido(p.telefono || "Sin teléfono")}

                    </small>

                </td>

                <td>${seguroPedido(p.canal)}</td>

                <td>${seguroPedido(p.modalidad)}</td>

                <td>

                    <strong>

                        ${monedaPedido(p.total)}

                    </strong>

                </td>

                <td>${estadoHTMLCaja(p.estado)}</td>

                <td>

                    <span class="${p.cobrado
                        ? "cp-cobrado"
                        : "cp-sin-cobro"}">

                        ${p.cobrado
                            ? "Registrado"
                            : "Sin registrar"}

                    </span>

                </td>

                <td>

                    <div class="cp-acciones">

                        <button class="caja-accion"
                            title="Ver detalle"
                            onclick="verDetallePedidoCaja(${Number(p.id)})">

                            <i class="fa-solid fa-eye"></i>

                        </button>

                        ${p.estado === "Recibido" ? `

                            <button class="caja-accion"
                                title="Confirmar pedido"
                                onclick="solicitarCambioEstadoCaja(
                                    ${Number(p.id)},
                                    'Confirmado'
                                )">

                                <i class="fa-solid fa-check"></i>

                            </button>

                        ` : ""}

                    </div>

                </td>

            </tr>

        `;

    }).join("");

}


// =====================================
// LIMPIAR FILTROS
// =====================================

function limpiarFiltrosPedidosCaja() {

    [

        "buscarPedidoCaja",

        "filtroEstadoCaja",

        "filtroCanalCaja",

        "filtroModalidadCaja",

        "filtroFechaCaja"

    ].forEach(id => {

        const campo = document.getElementById(id);

        if (!campo) return;

        if (campo._flatpickr) {

            campo._flatpickr.clear();

        } else {

            campo.value = "";

        }

    });

    if (typeof sincronizarSelectoresCR === "function") {

        sincronizarSelectoresCR();

    }

    renderizarTablaPedidosCaja();

}

// =====================================
// VENTANAS MODALES
// =====================================

function abrirModalPedidoCaja(titulo, contenido) {

    const modal = document.getElementById(
        "modalPedidoCaja"
    );

    modal.innerHTML = `

        <div class="cp-modal-header">

            <h2>${seguroPedido(titulo)}</h2>

            <button class="cp-cerrar"
                aria-label="Cerrar"
                onclick="cerrarModalPedidoCaja()">

                <i class="fa-solid fa-xmark"></i>

            </button>

        </div>

        ${contenido}

    `;

    if (!modal.open) {

        modal.showModal();

    }

}

function cerrarModalPedidoCaja() {

    const modal = document.getElementById(
        "modalPedidoCaja"
    );

    if (modal?.open) modal.close();

}

function campoDetallePedidoCaja(titulo, valor) {

    return `

        <div class="cp-detalle-campo">

            <small>${seguroPedido(titulo)}</small>

            <strong>

                ${seguroPedido(valor || "No registrado")}

            </strong>

        </div>

    `;

}


// =====================================
// DETALLE DEL PEDIDO
// =====================================

function verDetallePedidoCaja(id) {

    const p = obtenerPedidos().find(

        pedido => pedido.id === Number(id)

    );

    if (!p) {

        mensajeCaja(
            "No se encontró el pedido.",
            "warning"
        );

        return;

    }

    abrirModalPedidoCaja(

        "Detalle del pedido " + p.codigo,

        `

        <div class="cp-modal-body">

            <div class="cp-detalle-estado">

                ${estadoHTMLCaja(p.estado)}

                <span class="${p.cobrado
                    ? "cp-cobrado"
                    : "cp-sin-cobro"}">

                    <i class="fa-solid fa-cash-register"></i>

                    ${p.cobrado
                        ? "Cobro registrado"
                        : "Cobro pendiente de registrar"}

                </span>

            </div>

            <div class="cp-detalle-grid">

                ${campoDetallePedidoCaja(
                    "Cliente",
                    p.cliente || "Consumidor final"
                )}

                ${campoDetallePedidoCaja(
                    "Teléfono",
                    p.telefono
                )}

                ${campoDetallePedidoCaja(
                    "Canal de origen",
                    p.canal
                )}

                ${campoDetallePedidoCaja(
                    "Modalidad",
                    p.modalidad
                )}

                ${campoDetallePedidoCaja(
                    "Fecha de recepción",
                    fechaHoraPedido(p.fechaRecepcion)
                )}

                ${campoDetallePedidoCaja(
                    "Referencia POS",
                    p.referenciaPOS
                )}

                ${p.modalidad === "Local"

                    ? campoDetallePedidoCaja(
                        "Mesa",
                        p.mesa
                    )

                    : ""

                }

                ${p.modalidad === "Domicilio"

                    ? `

                        ${campoDetallePedidoCaja(
                            "Zona",
                            p.zona
                        )}

                        ${campoDetallePedidoCaja(
                            "Dirección",
                            p.direccion
                        )}

                        ${campoDetallePedidoCaja(
                            "Referencia de ubicación",
                            p.referencia
                        )}

                    `

                    : ""

                }

            </div>

            <h3 class="cp-subtitulo">

                Detalle de platillos

            </h3>

            <div class="tabla-contenedor">

                <table class="caja-tabla">

                    <thead>

                        <tr>

                            <th>Platillo</th>

                            <th>Cantidad</th>

                            <th>Precio</th>

                            <th>Subtotal</th>

                        </tr>

                    </thead>

                    <tbody>

                        ${(p.platos || []).map(plato => `

                            <tr>

                                <td>

                                    <strong>

                                        ${seguroPedido(plato.nombre)}

                                    </strong>

                                    ${plato.observaciones ? `

                                        <small class="cp-texto-secundario">

                                            ${seguroPedido(
                                                plato.observaciones
                                            )}

                                        </small>

                                    ` : ""}

                                </td>

                                <td>${Number(plato.cantidad)}</td>

                                <td>

                                    ${monedaPedido(plato.precio)}

                                </td>

                                <td>

                                    ${monedaPedido(plato.subtotal)}

                                </td>

                            </tr>

                        `).join("")}

                    </tbody>

                </table>

            </div>

            ${p.observaciones ? `

                <div class="cp-observaciones">

                    <strong>

                        <i class="fa-solid fa-note-sticky"></i>

                        Observaciones del pedido

                    </strong>

                    ${seguroPedido(p.observaciones)}

                </div>

            ` : ""}

            ${p.motivoCancelacion ? `

                <div class="cp-observaciones">

                    <strong>Motivo de cancelación</strong>

                    ${seguroPedido(p.motivoCancelacion)}

                </div>

            ` : ""}

            <div class="cp-totales">

                <div class="cp-total-fila">

                    <span>Subtotal</span>

                    <strong>

                        ${monedaPedido(p.subtotal)}

                    </strong>

                </div>

                <div class="cp-total-fila">

                    <span>Domicilio</span>

                    <strong>

                        ${monedaPedido(p.envio || 0)}

                    </strong>

                </div>

                <div class="cp-total-fila cp-total-final">

                    <span>Total</span>

                    <strong>

                        ${monedaPedido(p.total)}

                    </strong>

                </div>

            </div>

            <h3 class="cp-subtitulo">

                Historial de estados

            </h3>

            <div class="cp-historial">

                ${(p.historial || []).map(h => `

                    <div class="cp-historial-item">

                        <div class="cp-historial-icono">

                            <i class="fa-solid
                                ${h.estado === "Cancelado"
                                    ? "fa-xmark"
                                    : "fa-check"}">
                            </i>

                        </div>

                        <div>

                            <strong>

                                ${seguroPedido(h.estado)}

                            </strong>

                            <p>

                                ${fechaHoraPedido(h.fecha)}

                            </p>

                            <p>

                                Responsable:

                                ${seguroPedido(
                                    h.responsable || "Sistema"
                                )}

                            </p>

                        </div>

                    </div>

                `).join("")}

            </div>

        </div>

        <div class="cp-modal-footer">

            <button class="cp-secundario"
                onclick="cerrarModalPedidoCaja()">

                Cerrar

            </button>

            ${botonesEstadoPedidoCaja(p)}

        </div>

    `);

}

// =====================================
// ACCIONES SEGÚN EL ESTADO
// =====================================

function botonesEstadoPedidoCaja(p) {

    let botones = "";

    const id = Number(p.id);

    if (["Recibido", "Confirmado"].includes(p.estado)) {

        botones += `

            <button class="cp-cancelar"
                onclick="abrirCancelacionPedidoCaja(${id})">

                <i class="fa-solid fa-ban"></i>

                Cancelar pedido

            </button>

        `;

    }

    if (p.estado === "Recibido") {

        botones += `

            <button class="cp-boton"
                onclick="solicitarCambioEstadoCaja(
                    ${id},
                    'Confirmado'
                )">

                <i class="fa-solid fa-check"></i>

                Confirmar pedido

            </button>

        `;

    }

    if (p.estado === "Listo") {

        if (p.modalidad === "Domicilio") {

            botones += `

                <button class="cp-boton"
                    onclick="solicitarCambioEstadoCaja(
                        ${id},
                        'En reparto'
                    )">

                    <i class="fa-solid fa-motorcycle"></i>

                    Enviar a reparto

                </button>

            `;

        } else {

            botones += `

                <button class="cp-boton"
                    onclick="solicitarCambioEstadoCaja(
                        ${id},
                        'Entregado'
                    )">

                    <i class="fa-solid fa-check-double"></i>

                    Marcar entregado

                </button>

            `;

        }

    }

    if (p.estado === "En reparto") {

        botones += `

            <button class="cp-boton"
                onclick="solicitarCambioEstadoCaja(
                    ${id},
                    'Entregado'
                )">

                <i class="fa-solid fa-check-double"></i>

                Confirmar entrega

            </button>

        `;

    }

    return botones;

}


// =====================================
// SOLICITAR CAMBIO DE ESTADO
// =====================================

function solicitarCambioEstadoCaja(id, estado) {

    const pedido = obtenerPedidos().find(

        p => p.id === Number(id)

    );

    if (!pedido) return;

    const mensajes = {

        "Confirmado":
            "El pedido quedará disponible para Cocina y KDS.",

        "En reparto":
            "El pedido será registrado como enviado a domicilio.",

        "Entregado":
            "El pedido quedará registrado como entregado."

    };

    abrirModalPedidoCaja(

        "Confirmar operación",

        `

        <div class="cp-modal-body">

            <div class="cp-observaciones">

                <strong>

                    Pedido ${seguroPedido(pedido.codigo)}

                </strong>

                Estado actual:

                ${seguroPedido(pedido.estado)}

                <br>

                Nuevo estado:

                ${seguroPedido(estado)}

                <br><br>

                ${seguroPedido(mensajes[estado] || "")}

            </div>

            ${estado === "Entregado" && !pedido.cobrado ? `

                <div class="cp-observaciones">

                    <strong>Observación de cobro</strong>

                    El pedido todavía no tiene
                    una referencia POS registrada.

                </div>

            ` : ""}

            <div id="errorPedidoCaja"
                class="cp-error">
            </div>

        </div>

        <div class="cp-modal-footer">

            <button class="cp-secundario"
                onclick="verDetallePedidoCaja(${Number(id)})">

                Volver

            </button>

            <button class="cp-boton"
                id="btnConfirmarEstadoCaja">

                Confirmar

            </button>

        </div>

    `);

    document.getElementById(
        "btnConfirmarEstadoCaja"
    ).onclick = () => {

        ejecutarCambioEstadoCaja(id, estado);

    };

}


// =====================================
// EJECUTAR CAMBIO
// =====================================

function ejecutarCambioEstadoCaja(
    id,
    estado,
    motivo = ""
) {

    try {

        const resultado = cambiarEstadoPedido(

            Number(id),

            estado,

            "Caja",

            motivo

        );

        const actualizado = obtenerPedidos().find(

            p => p.id === Number(id)

        );

        if (resultado === false ||
            actualizado?.estado !== estado) {

            throw new Error(
                "No se pudo realizar el cambio de estado."
            );

        }

        cerrarModalPedidoCaja();

        actualizarPedidosCaja();

        sincronizarDatosCaja();

        mensajeCaja(

            "Pedido actualizado correctamente."

        );

    } catch (error) {

        mostrarErrorPedidoCaja(

            error.message ||
            "No fue posible actualizar el pedido."

        );

    }

}

function mostrarErrorPedidoCaja(mensaje) {

    const error = document.getElementById(
        "errorPedidoCaja"
    );

    if (error) {

        error.textContent = mensaje;

        error.classList.add("visible");

    } else {

        mensajeCaja(mensaje, "warning");

    }

}


// =====================================
// CANCELACIÓN DE PEDIDOS
// =====================================

function abrirCancelacionPedidoCaja(id) {

    const pedido = obtenerPedidos().find(

        p => p.id === Number(id)

    );

    if (!pedido) return;

    if (!["Recibido", "Confirmado"]
        .includes(pedido.estado)) {

        mensajeCaja(

            "El pedido no puede cancelarse en su estado actual.",

            "warning"

        );

        return;

    }

    abrirModalPedidoCaja(

        "Cancelar pedido",

        `

        <form onsubmit="guardarCancelacionPedidoCaja(
            event,
            ${Number(id)}
        )">

            <div class="cp-modal-body">

                <div class="cp-observaciones">

                    <strong>

                        ${seguroPedido(pedido.codigo)}

                    </strong>

                    La cancelación quedará registrada
                    en el historial del pedido.

                    ${pedido.cobrado ? `

                        <br><br>

                        El pedido tiene un cobro POS registrado.

                        Cualquier devolución deberá gestionarse
                        en el POS existente.

                    ` : ""}

                </div>

                <div class="cp-campo">

                    <label for="motivoCancelacionCaja">

                        Motivo de cancelación

                    </label>

                    <textarea id="motivoCancelacionCaja"
                        placeholder="Describe el motivo de cancelación..."
                        maxlength="500"
                        required></textarea>

                </div>

                <div class="cp-error"
                    id="errorPedidoCaja">
                </div>

            </div>

            <div class="cp-modal-footer">

                <button type="button"
                    class="cp-secundario"
                    onclick="verDetallePedidoCaja(${Number(id)})">

                    Volver

                </button>

                <button type="submit"
                    class="cp-cancelar">

                    <i class="fa-solid fa-ban"></i>

                    Confirmar cancelación

                </button>

            </div>

        </form>

    `);

}

function guardarCancelacionPedidoCaja(event, id) {

    event.preventDefault();

    const motivo = document.getElementById(
        "motivoCancelacionCaja"
    ).value.trim();

    if (!motivo) {

        mostrarErrorPedidoCaja(

            "Debes indicar el motivo de cancelación."

        );

        return;

    }

    ejecutarCambioEstadoCaja(

        id,

        "Cancelado",

        motivo

    );

}

console.log(

    "Corrales Restaurant: gestión de pedidos de Caja activa."

);
