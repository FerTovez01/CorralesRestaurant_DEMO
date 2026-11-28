
// =====================================
// GESTIÓN DE COBROS POS - CAJA
// CORRALES RESTAURANT
// =====================================


// =====================================
// PEDIDOS HABILITADOS PARA COBRO
// =====================================

function pedidoPuedeCobrarseCaja(pedido) {

    return pedido &&

        !pedido.cobrado &&

        !["Recibido", "Cancelado"].includes(
            pedido.estado
        );

}


// =====================================
// ESTADO DEL COBRO
// =====================================

function estadoCobroCaja(pedido) {

    if (pedido.estado === "Cancelado") {

        return "cancelado";

    }

    return pedido.cobrado

        ? "cobrado"

        : "pendiente";

}

function estadoCobroHTMLCaja(pedido) {

    if (pedido.estado === "Cancelado") {

        return `

            <span class="cb-estado cb-cancelado">

                <i class="fa-solid fa-ban"></i>

                Cancelado

            </span>

        `;

    }

    if (pedido.cobrado) {

        return `

            <span class="cb-estado cb-cobrado">

                <i class="fa-solid fa-circle-check"></i>

                Cobrado

            </span>

        `;

    }

    return `

        <span class="cb-estado cb-pendiente">

            <i class="fa-regular fa-clock"></i>

            Pendiente

        </span>

    `;

}


// =====================================
// COBROS REGISTRADOS HOY
// =====================================

function obtenerCobrosHoyCaja() {

    const hoy = fechaActualCaja();

    return obtenerPedidos().filter(p =>

        p.cobrado &&

        p.fechaCobro &&

        fechaRegistroCaja(p.fechaCobro) === hoy

    );

}


// =====================================
// PEDIDOS PENDIENTES
// =====================================

function obtenerPendientesCobroCaja() {

    return obtenerPedidos().filter(

        pedidoPuedeCobrarseCaja

    );

}

function sumarImportesCobrosCaja(pedidos) {

    return pedidos.reduce(

        (total, p) => total + (Number(p.total) || 0),

        0

    );

}

// =====================================
// INTERFAZ PRINCIPAL
// =====================================

function renderizarCobrosCaja() {

    document.getElementById(
        "moduloDinamico"
    ).innerHTML = `

        <div class="cb-encabezado">

            <div>

                <h1>Gestión de cobros POS</h1>

                <p>

                    Control y registro de cobros
                    del restaurante.

                </p>

            </div>

            <button class="cb-boton"
                onclick="actualizarCobrosCaja()">

                <i class="fa-solid fa-rotate"></i>

                Actualizar

            </button>

        </div>

        <!-- INDICADORES -->

        <div class="cb-indicadores"
            id="indicadoresCobrosCaja">
        </div>

        <!-- PANEL DE COBROS -->

        <article class="cb-panel">

            <h3>

                <i class="fa-solid fa-cash-register"></i>

                Control de cobros

            </h3>

            <p class="cb-descripcion">

                Consulta los pedidos pendientes y
                registra las referencias de los
                comprobantes emitidos por el POS.

            </p>

            <!-- FILTROS -->

            <div class="cb-filtros">

                <div class="cb-buscador">

                    <i class="fa-solid fa-magnifying-glass"></i>

                    <input id="cbBuscar"
                        placeholder="Pedido, cliente o referencia POS..."
                        oninput="renderizarTablaCobrosCaja()">

                </div>

                <select id="cbEstado"
                    onchange="renderizarTablaCobrosCaja()">

                    <option value="">
                        Todos los estados
                    </option>

                    <option value="pendiente">
                        Pendientes de cobro
                    </option>

                    <option value="cobrado">
                        Cobrados
                    </option>

                    <option value="cancelado">
                        Cancelados
                    </option>

                </select>

                <input type="date"
                    id="cbFecha"
                    title="Fecha de cobro o recepción"
                    onchange="renderizarTablaCobrosCaja()">

                <button class="cb-secundario"
                    onclick="limpiarFiltrosCobrosCaja()">

                    <i class="fa-solid fa-filter-circle-xmark"></i>

                    Limpiar

                </button>

            </div>

            <p class="cb-descripcion"
                id="cbResultados">
            </p>

            <!-- TABLA -->

            <div class="tabla-contenedor">

                <table class="caja-tabla">

                    <thead>

                        <tr>

                            <th>Pedido</th>

                            <th>Cliente</th>

                            <th>Modalidad</th>

                            <th>Importe</th>

                            <th>Estado del pedido</th>

                            <th>Estado del cobro</th>

                            <th>Referencia POS</th>

                            <th>Acciones</th>

                        </tr>

                    </thead>

                    <tbody id="tablaCobrosCaja">
                    </tbody>

                </table>

            </div>

            <div class="cb-aviso">

                <i class="fa-solid fa-circle-info"></i>

                <div>

                    <strong>Integración con POS externo</strong>

                    <br>

                    El pago se realiza mediante el
                    sistema POS existente del restaurante.

                    Esta plataforma únicamente registra
                    la referencia del comprobante.

                </div>

            </div>

        </article>

        <dialog id="modalCobroCaja"
            class="cb-modal">
        </dialog>

    `;

    actualizarCobrosCaja();

}


// =====================================
// ACTUALIZAR MÓDULO
// =====================================

function actualizarCobrosCaja() {

    if (!document.getElementById(
        "tablaCobrosCaja"
    )) return;

    actualizarIndicadoresCobrosCaja();

    renderizarTablaCobrosCaja();

}

// =====================================
// INDICADORES DE COBROS
// =====================================

function actualizarIndicadoresCobrosCaja() {

    const cobrados = obtenerCobrosHoyCaja();

    const pendientes =
        obtenerPendientesCobroCaja();

    const tarjetas = [

        {

            titulo: "Total cobrado hoy",

            valor: monedaPedido(

                sumarImportesCobrosCaja(cobrados)

            ),

            icono: "fa-wallet",

            clase: "cb-icono-verde",

            descripcion: "Cobros registrados en el día"

        },

        {

            titulo: "Pendiente de cobro",

            valor: monedaPedido(

                sumarImportesCobrosCaja(pendientes)

            ),

            icono: "fa-clock",

            clase: "cb-icono-amarillo",

            descripcion: "Saldo de pedidos habilitados"

        },

        {

            titulo: "Pedidos cobrados hoy",

            valor: cobrados.length,

            icono: "fa-circle-check",

            clase: "cb-icono-verde",

            descripcion: "Con referencia POS registrada"

        },

        {

            titulo: "Pedidos pendientes",

            valor: pendientes.length,

            icono: "fa-receipt",

            clase: "",

            descripcion: "Pendientes de registrar cobro"

        }

    ];

    document.getElementById(
        "indicadoresCobrosCaja"
    ).innerHTML = tarjetas.map(t => `

        <article class="cb-tarjeta">

            <div class="cb-icono ${t.clase}">

                <i class="fa-solid ${t.icono}"></i>

            </div>

            <p>${t.titulo}</p>

            <h2>${t.valor}</h2>

            <small>${t.descripcion}</small>

        </article>

    `).join("");

}

// =====================================
// TABLA DE COBROS
// =====================================

function renderizarTablaCobrosCaja() {

    const tabla = document.getElementById(
        "tablaCobrosCaja"
    );

    if (!tabla) return;

    const buscar = document.getElementById(
        "cbBuscar"
    ).value.trim().toLowerCase();

    const estado = document.getElementById(
        "cbEstado"
    ).value;

    const fecha = document.getElementById(
        "cbFecha"
    ).value;

    const pedidos = obtenerPedidos()

        .filter(p => {

            const texto = [

                p.codigo,

                p.cliente,

                p.telefono,

                p.referenciaPOS

            ].join(" ").toLowerCase();

            const fechaPedido = fechaRegistroCaja(

                p.fechaCobro || p.fechaRecepcion

            );

            const coincideEstado =

                !estado ||

                estadoCobroCaja(p) === estado;

            return (

                (!buscar || texto.includes(buscar)) &&

                coincideEstado &&

                (!fecha || fechaPedido === fecha)

            );

        })

        .sort((a, b) =>

            new Date(b.fechaRecepcion) -

            new Date(a.fechaRecepcion)

        );

    document.getElementById(
        "cbResultados"
    ).textContent =

        `${pedidos.length} pedido(s) encontrado(s).`;

    if (!pedidos.length) {

        tabla.innerHTML = `

            <tr>

                <td colspan="8" class="cb-vacio">

                    <i class="fa-solid fa-cash-register"></i>

                    No existen pedidos para mostrar.

                </td>

            </tr>

        `;

        return;

    }

    tabla.innerHTML = pedidos.map(p => `

        <tr>

            <td>

                <strong class="caja-codigo">

                    ${seguroPedido(p.codigo)}

                </strong>

                <small class="cb-texto-secundario">

                    ${fechaHoraPedido(p.fechaRecepcion)}

                </small>

            </td>

            <td>

                ${seguroPedido(
                    p.cliente || "Consumidor final"
                )}

            </td>

            <td>

                ${seguroPedido(p.modalidad)}

            </td>

            <td>

                <strong>

                    ${monedaPedido(p.total)}

                </strong>

            </td>

            <td>

                ${estadoHTMLCaja(p.estado)}

            </td>

            <td>

                ${estadoCobroHTMLCaja(p)}

                ${p.estado === "Cancelado" && p.cobrado

                    ? `<small class="cb-texto-secundario">

                        Revisar devolución en POS

                       </small>`

                    : ""

                }

            </td>

            <td>

                ${p.referenciaPOS

                    ? `

                        <span class="cb-referencia">

                            ${seguroPedido(p.referenciaPOS)}

                        </span>

                        <small class="cb-texto-secundario">

                            ${p.fechaCobro
                                ? fechaHoraPedido(p.fechaCobro)
                                : ""}

                        </small>

                    `

                    : `<span class="cb-texto-secundario">

                        Sin referencia

                       </span>`

                }

            </td>

            <td>

                <div class="cb-acciones">

                    <button class="caja-accion"
                        title="Ver detalle"
                        onclick="verDetalleCobroCaja(
                            ${Number(p.id)}
                        )">

                        <i class="fa-solid fa-eye"></i>

                    </button>

                    ${pedidoPuedeCobrarseCaja(p)

                        ? `

                            <button class="cb-boton"
                                onclick="abrirRegistroCobroCaja(
                                    ${Number(p.id)}
                                )">

                                <i class="fa-solid fa-wallet"></i>

                                Cobrar

                            </button>

                        `

                        : ""

                    }

                </div>

            </td>

        </tr>

    `).join("");

}


// =====================================
// LIMPIAR FILTROS
// =====================================

function limpiarFiltrosCobrosCaja() {

    document.getElementById(
        "cbBuscar"
    ).value = "";

    document.getElementById(
        "cbEstado"
    ).value = "";

    const fecha = document.getElementById(
        "cbFecha"
    );

    if (fecha._flatpickr) {

        fecha._flatpickr.clear();

    } else {

        fecha.value = "";

    }

    if (typeof sincronizarSelectoresCR === "function") {

        sincronizarSelectoresCR();

    }

    renderizarTablaCobrosCaja();

}

// =====================================
// CONTROL DE VENTANAS MODALES
// =====================================

function abrirModalCobroCaja(titulo, contenido) {

    const modal = document.getElementById(
        "modalCobroCaja"
    );

    modal.innerHTML = `

        <div class="cb-modal-header">

            <h2>${seguroPedido(titulo)}</h2>

            <button class="cb-cerrar"
                aria-label="Cerrar"
                onclick="cerrarModalCobroCaja()">

                <i class="fa-solid fa-xmark"></i>

            </button>

        </div>

        ${contenido}

    `;

    if (!modal.open) {

        modal.showModal();

    }

}

function cerrarModalCobroCaja() {

    const modal = document.getElementById(
        "modalCobroCaja"
    );

    if (modal?.open) {

        modal.close();

    }

}

function campoDetalleCobroCaja(etiqueta, valor) {

    return `

        <div class="cb-detalle-campo">

            <small>

                ${seguroPedido(etiqueta)}

            </small>

            <strong>

                ${seguroPedido(valor || "No registrado")}

            </strong>

        </div>

    `;

}


// =====================================
// FORMULARIO DE REGISTRO
// =====================================

function abrirRegistroCobroCaja(id) {

    const pedido = obtenerPedidos().find(

        p => Number(p.id) === Number(id)

    );

    if (!pedidoPuedeCobrarseCaja(pedido)) {

        mensajeCaja(

            "El pedido no está habilitado para cobro.",

            "warning"

        );

        return;

    }

    abrirModalCobroCaja(

        "Registrar cobro POS",

        `

        <form id="formCobroCaja"
            onsubmit="guardarCobroCaja(
                event,
                ${Number(pedido.id)}
            )">

            <div class="cb-modal-body">

                <div class="cb-importe">

                    <i class="fa-solid fa-wallet"></i>

                    <p>Importe total del pedido</p>

                    <h2>

                        ${monedaPedido(pedido.total)}

                    </h2>

                </div>

                <div class="cb-detalle-grid">

                    ${campoDetalleCobroCaja(

                        "Código de pedido",

                        pedido.codigo

                    )}

                    ${campoDetalleCobroCaja(

                        "Cliente",

                        pedido.cliente || "Consumidor final"

                    )}

                    ${campoDetalleCobroCaja(

                        "Modalidad",

                        pedido.modalidad

                    )}

                    ${campoDetalleCobroCaja(

                        "Estado del pedido",

                        pedido.estado

                    )}

                </div>

                <div class="cb-campo">

                    <label for="cbReferencia">

                        Referencia del comprobante POS *

                    </label>

                    <input type="text"
                        id="cbReferencia"
                        maxlength="60"
                        placeholder="Ejemplo: POS-0026"
                        autocomplete="off"
                        required>

                    <small>

                        Ingresa el número de comprobante
                        emitido por el POS externo.

                    </small>

                </div>

                <label class="cb-confirmacion">

                    <input type="checkbox"
                        id="cbConfirmacion"
                        required>

                    Confirmo que el importe completo
                    del pedido fue cobrado en el POS
                    externo del restaurante.

                </label>

                <div class="cb-error"
                    id="cbError"
                    role="alert">
                </div>

                <div class="cb-aviso">

                    <i class="fa-solid fa-shield-halved"></i>

                    Este registro no realiza cargos
                    bancarios ni procesa pagos.

                </div>

            </div>

            <div class="cb-modal-footer">

                <button type="button"
                    class="cb-secundario"
                    onclick="cerrarModalCobroCaja()">

                    Cancelar

                </button>

                <button type="submit"
                    class="cb-boton"
                    id="cbGuardar">

                    <i class="fa-solid fa-circle-check"></i>

                    Confirmar cobro

                </button>

            </div>

        </form>

        `

    );

}


// =====================================
// MOSTRAR ERRORES
// =====================================

function mostrarErrorCobroCaja(mensaje) {

    const error = document.getElementById(
        "cbError"
    );

    if (!error) return;

    error.textContent = mensaje;

    error.classList.add("visible");

}

// =====================================
// GUARDAR COBRO POS
// =====================================

function guardarCobroCaja(event, id) {

    event.preventDefault();

    const referencia = document.getElementById(
        "cbReferencia"
    ).value.trim();

    const confirmado = document.getElementById(
        "cbConfirmacion"
    ).checked;

    const pedidos = obtenerPedidos();

    const pedido = pedidos.find(

        p => Number(p.id) === Number(id)

    );

    // Validar estado actual del pedido.

    if (!pedidoPuedeCobrarseCaja(pedido)) {

        mostrarErrorCobroCaja(

            "El pedido ya fue cobrado, cancelado " +
            "o todavía no está confirmado."

        );

        return;

    }

    // Validar referencia.

    if (!referencia || referencia.length > 60) {

        mostrarErrorCobroCaja(

            "Ingresa una referencia POS válida."

        );

        return;

    }

    // Evitar referencias duplicadas.

    const referenciaDuplicada = pedidos.some(p =>

        Number(p.id) !== Number(id) &&

        p.cobrado &&

        String(p.referenciaPOS || "")
            .trim()
            .toLowerCase() === referencia.toLowerCase()

    );

    if (referenciaDuplicada) {

        mostrarErrorCobroCaja(

            "Esta referencia POS ya está asociada " +
            "a otro pedido."

        );

        return;

    }

    // Confirmar cobro externo.

    if (!confirmado) {

        mostrarErrorCobroCaja(

            "Debes confirmar que el cobro fue realizado."

        );

        return;

    }

    const boton = document.getElementById(
        "cbGuardar"
    );

    boton.disabled = true;

    try {

        // Función compartida de pedidos-datos.js.

        registrarCobroPedido(

            Number(id),

            referencia

        );

        // Verificar que el cambio fue guardado.

        const actualizado = obtenerPedidos().find(

            p => Number(p.id) === Number(id)

        );

        if (
            !actualizado?.cobrado ||
            actualizado.referenciaPOS !== referencia
        ) {

            throw new Error(

                "No se pudo confirmar el registro del cobro."

            );

        }

        cerrarModalCobroCaja();

        actualizarCobrosCaja();

        if (typeof sincronizarDatosCaja === "function") {

            sincronizarDatosCaja();

        }

        mensajeCaja(

            "Cobro registrado correctamente. " +
            actualizado.codigo +
            " — " +
            monedaPedido(actualizado.total),

            "success"

        );

    } catch (error) {

        mostrarErrorCobroCaja(

            error.message ||

            "No fue posible registrar el cobro."

        );

    } finally {

        boton.disabled = false;

    }

}

// =====================================
// DETALLE DEL COBRO
// =====================================

function verDetalleCobroCaja(id) {

    const pedido = obtenerPedidos().find(

        p => Number(p.id) === Number(id)

    );

    if (!pedido) {

        mensajeCaja(

            "No se encontró el pedido.",

            "warning"

        );

        return;

    }

    abrirModalCobroCaja(

        "Detalle del cobro",

        `

        <div class="cb-modal-body">

            <div class="cb-importe">

                <i class="fa-solid fa-receipt"></i>

                <p>Importe del pedido</p>

                <h2>

                    ${monedaPedido(pedido.total)}

                </h2>

                ${estadoCobroHTMLCaja(pedido)}

            </div>

            <div class="cb-detalle-grid">

                ${campoDetalleCobroCaja(

                    "Código de pedido",

                    pedido.codigo

                )}

                ${campoDetalleCobroCaja(

                    "Cliente",

                    pedido.cliente || "Consumidor final"

                )}

                ${campoDetalleCobroCaja(

                    "Modalidad",

                    pedido.modalidad

                )}

                ${campoDetalleCobroCaja(

                    "Estado del pedido",

                    pedido.estado

                )}

                ${campoDetalleCobroCaja(

                    "Referencia POS",

                    pedido.referenciaPOS || "Sin referencia"

                )}

                ${campoDetalleCobroCaja(

                    "Fecha del cobro",

                    pedido.fechaCobro

                        ? fechaHoraPedido(pedido.fechaCobro)

                        : "Pendiente"

                )}

                ${campoDetalleCobroCaja(

                    "Importe registrado",

                    monedaPedido(

                        pedido.cobrado ? pedido.total : 0

                    )

                )}

                ${campoDetalleCobroCaja(

                    "Saldo pendiente",

                    monedaPedido(

                        pedido.cobrado ||
                        pedido.estado === "Cancelado"

                            ? 0

                            : pedido.total

                    )

                )}

            </div>

            ${pedido.estado === "Cancelado" &&
              pedido.cobrado

                ? `

                    <div class="cb-aviso">

                        <i class="fa-solid fa-triangle-exclamation"></i>

                        Este pedido fue cancelado después
                        de registrar su cobro. Cualquier
                        devolución debe verificarse en
                        el POS externo.

                    </div>

                `

                : ""

            }

        </div>

        <div class="cb-modal-footer">

            <button class="cb-secundario"
                onclick="cerrarModalCobroCaja()">

                Cerrar

            </button>

            <button class="cb-secundario"
                onclick="verPedidoDesdeCobroCaja(
                    ${Number(pedido.id)}
                )">

                <i class="fa-solid fa-clipboard-list"></i>

                Ver pedido

            </button>

            ${pedidoPuedeCobrarseCaja(pedido)

                ? `

                    <button class="cb-boton"
                        onclick="abrirRegistroCobroCaja(
                            ${Number(pedido.id)}
                        )">

                        <i class="fa-solid fa-wallet"></i>

                        Registrar cobro

                    </button>

                `

                : ""

            }

        </div>

        `

    );

}


// =====================================
// CONSULTAR PEDIDO RELACIONADO
// =====================================

function verPedidoDesdeCobroCaja(id) {

    cerrarModalCobroCaja();

    mostrarModuloCaja("pedidos");

    verDetallePedidoCaja(id);

}

// =====================================
// SINCRONIZACIÓN DE COBROS
// =====================================

function sincronizarCobrosCaja() {

    if (

        typeof moduloCajaActual !== "undefined" &&

        moduloCajaActual === "cobros"

    ) {

        actualizarCobrosCaja();

    }

}


// Cambios realizados desde otras pestañas.

window.addEventListener("storage", event => {

    if (

        event.key === "corrales_pedidos" ||

        event.key === null

    ) {

        sincronizarCobrosCaja();

    }

});


// Cambios realizados en la misma sesión.

window.addEventListener(

    "pedidosActualizados",

    sincronizarCobrosCaja

);

console.log(

    "Corrales Restaurant: gestión de cobros POS activa."

);
