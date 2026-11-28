
// =====================================
// GESTIÓN DE PEDIDOS - COCINA
// CORRALES RESTAURANT
// =====================================

function obtenerPedidosGestorCocina() {

    const hoy = fechaLocalCocina();

    return obtenerPedidos()

        .filter(p =>

            p.estado === "Confirmado" ||

            p.estado === "En cocina" ||

            (
                p.fechaListo &&

                p.estado !== "Cancelado" &&

                fechaRegistroCocina(p.fechaListo) === hoy
            )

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


// ESTADO OPERATIVO PARA COCINA

function estadoOperativoCocina(pedido) {

    if (pedido.fechaListo) {

        return "Listo";

    }

    return pedido.estado;

}


// TIEMPO DESDE LA CONFIRMACIÓN

function minutosEsperaCocina(pedido) {

    const inicio = new Date(

        pedido.fechaConfirmacion ||
        pedido.fechaRecepcion

    ).getTime();

    const final = pedido.fechaListo

        ? new Date(pedido.fechaListo).getTime()

        : Date.now();

    if (!Number.isFinite(inicio) ||
        !Number.isFinite(final)) {

        return 0;

    }

    return Math.max(

        0,

        Math.floor((final - inicio) / 60000)

    );

}


// MODALIDAD DEL PEDIDO

function modalidadPedidoCocina(pedido) {

    if (pedido.modalidad === "Local") {

        return pedido.mesa

            ? `Mesa ${pedido.mesa}`

            : "Consumo local";

    }

    return pedido.modalidad;

}

// =====================================
// INTERFAZ PRINCIPAL
// =====================================

function renderizarPedidosCocina() {

    document.getElementById(
        "moduloDinamico"
    ).innerHTML = `

        <div class="pc-encabezado">

            <div>

                <h1>Gestión de pedidos</h1>

                <p>

                    Control de órdenes de preparación.

                </p>

            </div>

            <button class="pc-boton"
                onclick="actualizarPedidosCocina()">

                <i class="fa-solid fa-rotate"></i>

                Actualizar

            </button>

        </div>

        <div id="indicadoresPedidosCocina"
            class="pc-indicadores">
        </div>

        <article class="pc-panel">

            <h3>

                <i class="fa-solid fa-clipboard-list"></i>

                Órdenes de preparación

            </h3>

            <p class="pc-descripcion">

                Los pedidos se organizan según
                su orden de confirmación.

            </p>

            <div class="pc-filtros">

                <div class="pc-buscador">

                    <i class="fa-solid fa-magnifying-glass"></i>

                    <input id="pcBuscar"
                        placeholder="Buscar pedido o platillo..."
                        oninput="renderizarTarjetasPedidosCocina()">

                </div>

                <select id="pcEstado"
                    onchange="renderizarTarjetasPedidosCocina()">

                    <option value="">
                        Todos los estados
                    </option>

                    <option value="Confirmado">
                        Por preparar
                    </option>

                    <option value="En cocina">
                        En preparación
                    </option>

                    <option value="Listo">
                        Listos
                    </option>

                </select>

                <select id="pcModalidad"
                    onchange="renderizarTarjetasPedidosCocina()">

                    <option value="">
                        Todas las modalidades
                    </option>

                    <option value="Local">
                        Local
                    </option>

                    <option value="Recoger">
                        Recoger
                    </option>

                    <option value="Domicilio">
                        Domicilio
                    </option>

                </select>

                <button class="pc-secundario"
                    onclick="limpiarFiltrosPedidosCocina()">

                    <i class="fa-solid fa-filter-circle-xmark"></i>

                    Limpiar

                </button>

            </div>

            <p id="pcResultados"
                class="pc-descripcion">
            </p>

            <div id="tarjetasPedidosCocina"
                class="pc-pedidos">
            </div>

            <div class="pc-aviso">

                <i class="fa-solid fa-circle-info"></i>

                Los cambios realizados en Cocina
                se reflejarán en Caja y en la pantalla KDS
                cuando esté integrada.

            </div>

        </article>

        <dialog id="modalPedidoCocina"
            class="pc-modal">
        </dialog>

    `;

    actualizarPedidosCocina();

}


function actualizarPedidosCocina() {

    if (!document.getElementById(
        "tarjetasPedidosCocina"
    )) return;

    actualizarIndicadoresPedidosCocina();

    renderizarTarjetasPedidosCocina();

}

// =====================================
// INDICADORES
// =====================================

function actualizarIndicadoresPedidosCocina() {

    const pedidos = obtenerPedidosGestorCocina();

    const tarjetas = [

        {

            titulo: "Por preparar",

            estado: "Confirmado",

            icono: "fa-clipboard-list",

            clase: "pc-amarillo"

        },

        {

            titulo: "En preparación",

            estado: "En cocina",

            icono: "fa-kitchen-set",

            clase: "pc-azul"

        },

        {

            titulo: "Listos hoy",

            estado: "Listo",

            icono: "fa-circle-check",

            clase: "pc-verde"

        }

    ];

    document.getElementById(
        "indicadoresPedidosCocina"
    ).innerHTML = tarjetas.map(t => `

        <article class="pc-indicador">

            <i class="fa-solid ${t.icono}
                ${t.clase}"></i>

            <p>${t.titulo}</p>

            <h2 class="${t.clase}">

                ${pedidos.filter(p =>

                    estadoOperativoCocina(p) ===
                    t.estado

                ).length}

            </h2>

        </article>

    `).join("");

}

// =====================================
// MOSTRAR PLATILLOS
// =====================================

function platillosHTMLCocina(pedido) {

    return (pedido.platos || []).map(p => `

        <div class="pc-platillo">

            <div class="pc-platillo-fila">

                <span class="pc-cantidad">

                    ${Number(p.cantidad)} ×

                </span>

                <span class="pc-platillo-nombre">

                    ${seguroPedido(p.nombre)}

                </span>

            </div>

            ${p.observaciones

                ? `

                    <div class="pc-observacion">

                        <i class="fa-solid
                            fa-triangle-exclamation"></i>

                        <span>

                            ${seguroPedido(p.observaciones)}

                        </span>

                    </div>

                `

                : ""

            }

        </div>

    `).join("");

}


// =====================================
// RENDERIZAR PEDIDOS
// =====================================

function renderizarTarjetasPedidosCocina() {

    const contenedor = document.getElementById(
        "tarjetasPedidosCocina"
    );

    if (!contenedor) return;

    const buscar = document.getElementById(
        "pcBuscar"
    ).value.trim().toLowerCase();

    const estado = document.getElementById(
        "pcEstado"
    ).value;

    const modalidad = document.getElementById(
        "pcModalidad"
    ).value;

    const pedidos = obtenerPedidosGestorCocina()

        .filter(p => {

            const texto = [

                p.codigo,

                p.mesa,

                ...(p.platos || []).map(
                    plato => plato.nombre
                )

            ].join(" ").toLowerCase();

            return (

                (!buscar || texto.includes(buscar)) &&

                (!estado ||
                    estadoOperativoCocina(p) === estado) &&

                (!modalidad ||
                    p.modalidad === modalidad)

            );

        });

    document.getElementById(
        "pcResultados"
    ).textContent =

        `${pedidos.length} pedido(s) encontrado(s).`;

    if (!pedidos.length) {

        contenedor.innerHTML = `

            <div class="pc-vacio">

                <i class="fa-solid fa-clipboard-check"></i>

                No hay órdenes de preparación.

                <br><br>

                Los pedidos aparecerán cuando
                sean confirmados por Caja.

            </div>

        `;

        return;

    }

    contenedor.innerHTML = pedidos.map(p => {

        const estadoActual =
            estadoOperativoCocina(p);

        const minutos =
            minutosEsperaCocina(p);

        const clases = {

            "Confirmado": "pc-header-confirmado",

            "En cocina": "pc-header-preparando",

            "Listo": "pc-header-listo"

        };

        return `

            <article class="pc-pedido">

                <div class="pc-pedido-header
                    ${clases[estadoActual]}">

                    <span class="pc-codigo">

                        ${seguroPedido(p.codigo)}

                    </span>

                    ${estadoHTMLCocina(estadoActual)}

                </div>

                <div class="pc-pedido-body">

                    <div class="pc-pedido-info">

                        <span>

                            <i class="fa-solid fa-utensils"></i>

                            ${seguroPedido(
                                modalidadPedidoCocina(p)
                            )}

                        </span>

                        <span class="pc-tiempo
                            ${minutos >= 20 &&
                                estadoActual !== "Listo"
                                ? "pc-tiempo-alerta"
                                : ""
                            }">

                            <i class="fa-regular fa-clock"></i>

                            ${minutos} min

                        </span>

                    </div>

                    <p class="pc-descripcion">

                        Confirmado:

                        ${fechaHoraPedido(
                            p.fechaConfirmacion ||
                            p.fechaRecepcion
                        )}

                    </p>

                    ${platillosHTMLCocina(p)}

                    ${p.observaciones

                        ? `

                            <div class="pc-observacion
                                pc-observacion-general">

                                <i class="fa-solid
                                    fa-note-sticky"></i>

                                <div>

                                    <strong>
                                        Observaciones generales
                                    </strong>

                                    <br>

                                    ${seguroPedido(
                                        p.observaciones
                                    )}

                                </div>

                            </div>

                        `

                        : ""

                    }

                </div>

                <div class="pc-pedido-footer">

                    <button class="pc-secundario"
                        title="Ver detalle"
                        onclick="verDetallePedidoCocina(
                            ${Number(p.id)}
                        )">

                        <i class="fa-solid fa-eye"></i>

                    </button>

                    ${estadoActual === "Confirmado"

                        ? `

                            <button class="pc-boton"
                                onclick="confirmarEstadoPedidoCocina(
                                    ${Number(p.id)},
                                    'En cocina'
                                )">

                                <i class="fa-solid fa-play"></i>

                                Iniciar preparación

                            </button>

                        `

                        : ""

                    }

                    ${estadoActual === "En cocina"

                        ? `

                            <button class="pc-boton-verde"
                                onclick="confirmarEstadoPedidoCocina(
                                    ${Number(p.id)},
                                    'Listo'
                                )">

                                <i class="fa-solid fa-check"></i>

                                Marcar como listo

                            </button>

                        `

                        : ""

                    }

                    ${estadoActual === "Listo"

                        ? `

                            <div class="pc-finalizado">

                                <i class="fa-solid fa-circle-check"></i>

                                Preparación finalizada

                            </div>

                        `

                        : ""

                    }

                </div>

            </article>

        `;

    }).join("");

}


// =====================================
// LIMPIAR FILTROS
// =====================================

function limpiarFiltrosPedidosCocina() {

    ["pcBuscar", "pcEstado", "pcModalidad"]

        .forEach(id => {

            document.getElementById(id).value = "";

        });

    if (typeof sincronizarSelectoresCR === "function") {

        sincronizarSelectoresCR();

    }

    renderizarTarjetasPedidosCocina();

}


// =====================================
// CONTROL DE MODALES
// =====================================

function abrirModalPedidoCocina(titulo, contenido) {

    const modal = document.getElementById(
        "modalPedidoCocina"
    );

    modal.innerHTML = `

        <div class="pc-modal-header">

            <h2>${seguroPedido(titulo)}</h2>

            <button class="pc-cerrar"
                aria-label="Cerrar"
                onclick="cerrarModalPedidoCocina()">

                <i class="fa-solid fa-xmark"></i>

            </button>

        </div>

        ${contenido}

    `;

    if (!modal.open) {

        modal.showModal();

    }

}


function cerrarModalPedidoCocina() {

    const modal = document.getElementById(
        "modalPedidoCocina"
    );

    if (modal?.open) {

        modal.close();

    }

}


function campoDetallePedidoCocina(etiqueta, valor) {

    return `

        <div class="pc-detalle">

            <small>${seguroPedido(etiqueta)}</small>

            <strong>

                ${seguroPedido(valor || "Pendiente")}

            </strong>

        </div>

    `;

}


// =====================================
// DETALLE DEL PEDIDO
// =====================================

function verDetallePedidoCocina(id) {

    const pedido = obtenerPedidosGestorCocina()

        .find(p => Number(p.id) === Number(id));

    if (!pedido) return;

    abrirModalPedidoCocina(

        "Detalle de preparación",

        `

        <div class="pc-modal-body">

            <div class="pc-pedido-header
                pc-header-confirmado">

                <span class="pc-codigo">

                    ${seguroPedido(pedido.codigo)}

                </span>

                ${estadoHTMLCocina(
                    estadoOperativoCocina(pedido)
                )}

            </div>

            <h3 class="pc-subtitulo">

                Información de la orden

            </h3>

            <div class="pc-detalles">

                ${campoDetallePedidoCocina(

                    "Modalidad",

                    modalidadPedidoCocina(pedido)

                )}

                ${campoDetallePedidoCocina(

                    "Canal",

                    pedido.canal

                )}

                ${campoDetallePedidoCocina(

                    "Confirmación",

                    pedido.fechaConfirmacion

                        ? fechaHoraPedido(
                            pedido.fechaConfirmacion
                        )

                        : "Pendiente"

                )}

                ${campoDetallePedidoCocina(

                    "Inicio de preparación",

                    pedido.fechaPreparacion

                        ? fechaHoraPedido(
                            pedido.fechaPreparacion
                        )

                        : "Pendiente"

                )}

                ${campoDetallePedidoCocina(

                    "Finalización",

                    pedido.fechaListo

                        ? fechaHoraPedido(
                            pedido.fechaListo
                        )

                        : "Pendiente"

                )}

                ${campoDetallePedidoCocina(

                    "Tiempo transcurrido",

                    minutosEsperaCocina(pedido) + " minutos"

                )}

            </div>

            <h3 class="pc-subtitulo">

                Platillos solicitados

            </h3>

            ${platillosHTMLCocina(pedido)}

            ${pedido.observaciones

                ? `

                    <div class="pc-observacion">

                        <i class="fa-solid fa-note-sticky"></i>

                        <div>

                            <strong>
                                Observaciones generales
                            </strong>

                            <br>

                            ${seguroPedido(
                                pedido.observaciones
                            )}

                        </div>

                    </div>

                `

                : ""

            }

        </div>

        <div class="pc-modal-footer">

            <button class="pc-secundario"
                onclick="cerrarModalPedidoCocina()">

                Cerrar

            </button>

            ${pedido.estado === "Confirmado"

                ? `

                    <button class="pc-boton"
                        onclick="confirmarEstadoPedidoCocina(
                            ${Number(pedido.id)},
                            'En cocina'
                        )">

                        Iniciar preparación

                    </button>

                `

                : ""

            }

            ${pedido.estado === "En cocina"

                ? `

                    <button class="pc-boton-verde"
                        onclick="confirmarEstadoPedidoCocina(
                            ${Number(pedido.id)},
                            'Listo'
                        )">

                        Marcar como listo

                    </button>

                `

                : ""

            }

        </div>

        `

    );

}

// =====================================
// CONFIRMAR CAMBIO DE ESTADO
// =====================================

function confirmarEstadoPedidoCocina(id, estado) {

    const pedido = obtenerPedidos().find(

        p => Number(p.id) === Number(id)

    );

    const valido = pedido && (

        (
            pedido.estado === "Confirmado" &&

            estado === "En cocina"
        ) ||

        (
            pedido.estado === "En cocina" &&

            estado === "Listo"
        )

    );

    if (!valido) {

        cerrarModalPedidoCocina();

        actualizarPedidosCocina();

        mensajeCocina(

            "El estado del pedido ha cambiado.",

            "warning"

        );

        return;

    }

    const finalizar = estado === "Listo";

    abrirModalPedidoCocina(

        finalizar

            ? "Finalizar preparación"

            : "Iniciar preparación",

        `

        <div class="pc-modal-body">

            <div class="pc-detalles">

                ${campoDetallePedidoCocina(

                    "Pedido",

                    pedido.codigo

                )}

                ${campoDetallePedidoCocina(

                    "Modalidad",

                    modalidadPedidoCocina(pedido)

                )}

            </div>

            ${platillosHTMLCocina(pedido)}

            <div class="pc-aviso">

                <i class="fa-solid fa-circle-info"></i>

                ${finalizar

                    ? `

                        Confirma que todos los platillos
                        están preparados.

                        Caja podrá consultar inmediatamente
                        el pedido como listo.

                    `

                    : `

                        Se registrará la fecha y hora
                        de inicio de preparación.

                    `

                }

            </div>

        </div>

        <div class="pc-modal-footer">

            <button class="pc-secundario"
                onclick="cerrarModalPedidoCocina()">

                Cancelar

            </button>

            <button class="${finalizar

                ? "pc-boton-verde"

                : "pc-boton"

            }"

                onclick="ejecutarEstadoPedidoCocina(
                    ${Number(pedido.id)},
                    '${estado}'
                )">

                <i class="fa-solid fa-check"></i>

                ${finalizar

                    ? "Confirmar pedido listo"

                    : "Confirmar inicio"

                }

            </button>

        </div>

        `

    );

}


// =====================================
// EJECUTAR CAMBIO
// =====================================

function ejecutarEstadoPedidoCocina(id, estado) {

    try {

        const pedido = obtenerPedidos().find(

            p => Number(p.id) === Number(id)

        );

        const valido = pedido && (

            (
                pedido.estado === "Confirmado" &&

                estado === "En cocina"
            ) ||

            (
                pedido.estado === "En cocina" &&

                estado === "Listo"
            )

        );

        if (!valido) {

            throw new Error(

                "El pedido cambió de estado."

            );

        }

        cambiarEstadoPedido(

            Number(id),

            estado,

            "Cocina"

        );

        const actualizado = obtenerPedidos().find(

            p => Number(p.id) === Number(id)

        );

        if (actualizado?.estado !== estado) {

            throw new Error(

                "No fue posible actualizar el pedido."

            );

        }

        cerrarModalPedidoCocina();

        sincronizarDatosCocina();

        mensajeCocina(

            estado === "Listo"

                ? "Pedido listo. Caja puede consultarlo."

                : "Preparación iniciada correctamente.",

            "success"

        );

    } catch (error) {

        cerrarModalPedidoCocina();

        actualizarPedidosCocina();

        mensajeCocina(

            error.message ||

            "No fue posible actualizar el pedido.",

            "error"

        );

    }

}

console.log(

    "Corrales Restaurant: pedidos de Cocina activos."

);

