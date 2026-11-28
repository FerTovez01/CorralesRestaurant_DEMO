
// =====================================
// GESTIÓN DE REPARTOS - CAJA
// CORRALES RESTAURANT
// =====================================

const ESTADOS_REPARTO_CAJA = [

    "Listo",

    "En reparto",

    "Entregado"

];


// =====================================
// OBTENER PEDIDOS A DOMICILIO
// =====================================

function obtenerRepartosCaja() {

    return obtenerPedidos()

        .filter(p =>

            p.modalidad === "Domicilio" &&

            ESTADOS_REPARTO_CAJA.includes(p.estado)

        )

        .sort((a, b) =>

            new Date(b.fechaRecepcion) -
            new Date(a.fechaRecepcion)

        );

}


// =====================================
// SALDO PENDIENTE
// =====================================

function saldoRepartoCaja(pedido) {

    return pedido.cobrado

        ? 0

        : Number(pedido.total) || 0;

}


// =====================================
// ESTADOS DE REPARTO
// =====================================

function estadoRepartoHTMLCaja(estado) {

    const estilos = {

        "Listo": {

            clase: "rp-listo",

            icono: "fa-box"

        },

        "En reparto": {

            clase: "rp-en-reparto",

            icono: "fa-truck"

        },

        "Entregado": {

            clase: "rp-entregado",

            icono: "fa-circle-check"

        }

    };

    const datos = estilos[estado] || {

        clase: "",

        icono: "fa-clock"

    };

    return `

        <span class="rp-estado ${datos.clase}">

            <i class="fa-solid ${datos.icono}"></i>

            ${seguroPedido(estado)}

        </span>

    `;

}

function estadoPagoRepartoCaja(pedido) {

    return pedido.cobrado

        ? `

            <span class="rp-estado rp-pagado">

                <i class="fa-solid fa-circle-check"></i>

                Pagado

            </span>

        `

        : `

            <span class="rp-estado rp-pendiente">

                <i class="fa-solid fa-clock"></i>

                Pendiente de pago

            </span>

        `;

}

// =====================================
// INTERFAZ PRINCIPAL
// =====================================

function renderizarRepartosCaja() {

    document.getElementById(
        "moduloDinamico"
    ).innerHTML = `

        <div class="rp-encabezado">

            <div>

                <h1>Gestión de repartos</h1>

                <p>

                    Control de pedidos y entregas
                    a domicilio.

                </p>

            </div>

            <button class="rp-boton"
                onclick="actualizarRepartosCaja()">

                <i class="fa-solid fa-rotate"></i>

                Actualizar

            </button>

        </div>

        <div class="rp-indicadores"
            id="indicadoresRepartosCaja">
        </div>

        <article class="rp-panel">

            <h3>

                <i class="fa-solid fa-truck"></i>

                Pedidos a domicilio

            </h3>

            <p class="rp-descripcion">

                Consulta los pedidos listos para
                despacho, en reparto y entregados.

            </p>

            <!-- FILTROS -->

            <div class="rp-filtros">

                <div class="rp-buscador">

                    <i class="fa-solid fa-magnifying-glass"></i>

                    <input id="rpBuscar"
                        placeholder="Pedido, cliente o teléfono..."
                        oninput="renderizarTarjetasRepartosCaja()">

                </div>

                <select id="rpEstado"
                    onchange="renderizarTarjetasRepartosCaja()">

                    <option value="">
                        Todos los estados
                    </option>

                    <option value="Listo">
                        Listos para despacho
                    </option>

                    <option value="En reparto">
                        En reparto
                    </option>

                    <option value="Entregado">
                        Entregados
                    </option>

                </select>

                <select id="rpZona"
                    onchange="renderizarTarjetasRepartosCaja()">

                    <option value="">
                        Todas las zonas
                    </option>

                </select>

                <input type="date"
                    id="rpFecha"
                    title="Fecha de recepción del pedido"
                    onchange="renderizarTarjetasRepartosCaja()">

                <button class="rp-secundario"
                    onclick="limpiarFiltrosRepartosCaja()">

                    <i class="fa-solid fa-filter-circle-xmark"></i>

                    Limpiar

                </button>

            </div>

            <p id="rpResultados"
                class="rp-descripcion">
            </p>

            <div id="tarjetasRepartosCaja"
                class="rp-pedidos">
            </div>

            <div class="rp-aviso">

                <i class="fa-solid fa-circle-info"></i>

                <div>

                    <strong>
                        Integración con Cocina y Caja
                    </strong>

                    <br>

                    Los pedidos a domicilio aparecerán
                    cuando Cocina los marque como listos.

                    El estado de pago se obtiene
                    del gestor de Cobros POS.

                </div>

            </div>

        </article>

        <dialog id="modalRepartoCaja"
            class="rp-modal">
        </dialog>

    `;

    actualizarRepartosCaja();

}


// =====================================
// ACTUALIZAR MÓDULO
// =====================================

function actualizarRepartosCaja() {

    if (!document.getElementById(
        "tarjetasRepartosCaja"
    )) return;

    actualizarZonasRepartosCaja();

    actualizarIndicadoresRepartosCaja();

    renderizarTarjetasRepartosCaja();

}

// =====================================
// INDICADORES DE REPARTOS
// =====================================

function actualizarIndicadoresRepartosCaja() {

    const pedidos = obtenerRepartosCaja();

    const hoy = fechaActualCaja();

    const listos = pedidos.filter(

        p => p.estado === "Listo"

    );

    const enReparto = pedidos.filter(

        p => p.estado === "En reparto"

    );

    const entregados = pedidos.filter(p =>

        p.estado === "Entregado" &&

        p.fechaEntrega &&

        fechaRegistroCaja(p.fechaEntrega) === hoy

    );

    const pendienteCobro = pedidos.reduce(

        (total, p) => total + saldoRepartoCaja(p),

        0

    );

    const tarjetas = [

        {

            titulo: "Listos para despacho",

            valor: listos.length,

            icono: "fa-box",

            clase: "rp-icono-amarillo",

            descripcion: "Esperando salida del restaurante"

        },

        {

            titulo: "En reparto",

            valor: enReparto.length,

            icono: "fa-truck",

            clase: "rp-icono-azul",

            descripcion: "Pedidos en proceso de entrega"

        },

        {

            titulo: "Entregados hoy",

            valor: entregados.length,

            icono: "fa-circle-check",

            clase: "rp-icono-verde",

            descripcion: "Entregas finalizadas en el día"

        },

        {

            titulo: "Pendiente de cobro",

            valor: monedaPedido(pendienteCobro),

            icono: "fa-wallet",

            clase: "",

            descripcion: "Domicilios sin cobro registrado"

        }

    ];

    document.getElementById(
        "indicadoresRepartosCaja"
    ).innerHTML = tarjetas.map(t => `

        <article class="rp-tarjeta">

            <div class="rp-icono ${t.clase}">

                <i class="fa-solid ${t.icono}"></i>

            </div>

            <p>${t.titulo}</p>

            <h2>${t.valor}</h2>

            <small>${t.descripcion}</small>

        </article>

    `).join("");

}


// =====================================
// ZONAS DE ENTREGA
// =====================================

function actualizarZonasRepartosCaja() {

    const selector = document.getElementById(
        "rpZona"
    );

    if (!selector) return;

    const anterior = selector.value;

    const zonas = [...new Set(

        obtenerRepartosCaja()

            .map(p => p.zona)

            .filter(Boolean)

    )].sort();

    selector.innerHTML = `

        <option value="">
            Todas las zonas
        </option>

        ${zonas.map(z => `

            <option value="${seguroPedido(z)}">

                ${seguroPedido(z)}

            </option>

        `).join("")}

    `;

    selector.value = zonas.includes(anterior)

        ? anterior

        : "";

    if (typeof sincronizarSelectoresCR === "function") {

        sincronizarSelectoresCR();

    }

}

// =====================================
// RENDERIZAR REPARTOS
// =====================================

function renderizarTarjetasRepartosCaja() {

    const contenedor = document.getElementById(
        "tarjetasRepartosCaja"
    );

    if (!contenedor) return;

    const buscar = document.getElementById(
        "rpBuscar"
    ).value.trim().toLowerCase();

    const estado = document.getElementById(
        "rpEstado"
    ).value;

    const zona = document.getElementById(
        "rpZona"
    ).value;

    const fecha = document.getElementById(
        "rpFecha"
    ).value;

    const pedidos = obtenerRepartosCaja()

        .filter(p => {

            const texto = [

                p.codigo,

                p.cliente,

                p.telefono,

                p.direccion,

                p.zona

            ].join(" ").toLowerCase();

            return (

                (!buscar || texto.includes(buscar)) &&

                (!estado || p.estado === estado) &&

                (!zona || p.zona === zona) &&

                (!fecha ||
                    fechaRegistroCaja(
                        p.fechaRecepcion
                    ) === fecha)

            );

        });

    document.getElementById(
        "rpResultados"
    ).textContent =

        `${pedidos.length} pedido(s) encontrado(s).`;

    if (!pedidos.length) {

        contenedor.innerHTML = `

            <div class="rp-vacio">

                <i class="fa-solid fa-truck"></i>

                No existen repartos para mostrar.

                <br><br>

                Los pedidos a domicilio aparecerán
                cuando estén listos para despacho.

            </div>

        `;

        return;

    }

    contenedor.innerHTML = pedidos.map(p => `

        <article class="rp-pedido">

            <div class="rp-pedido-header">

                <span class="rp-codigo">

                    ${seguroPedido(p.codigo)}

                </span>

                ${estadoRepartoHTMLCaja(p.estado)}

            </div>

            <div class="rp-pedido-body">

                <div class="rp-cliente">

                    <div class="rp-avatar">

                        <i class="fa-solid fa-user"></i>

                    </div>

                    <div>

                        <strong>

                            ${seguroPedido(
                                p.cliente || "Cliente"
                            )}

                        </strong>

                        <small>

                            ${seguroPedido(
                                p.telefono || "Sin teléfono"
                            )}

                        </small>

                    </div>

                </div>

                <div class="rp-dato">

                    <i class="fa-solid fa-location-dot"></i>

                    <span>

                        ${seguroPedido(
                            p.zona || "Sin zona"
                        )}

                    </span>

                </div>

                <div class="rp-dato">

                    <i class="fa-solid fa-map"></i>

                    <span>

                        ${seguroPedido(
                            p.direccion || "Sin dirección"
                        )}

                    </span>

                </div>

                <div class="rp-dato">

                    <i class="fa-solid fa-signs-post"></i>

                    <span>

                        ${seguroPedido(
                            p.referencia || "Sin referencia"
                        )}

                    </span>

                </div>

                <div class="rp-dato">

                    <i class="fa-regular fa-clock"></i>

                    <span>

                        ${fechaHoraPedido(
                            p.fechaRecepcion
                        )}

                    </span>

                </div>

                <div class="rp-resumen">

                    <div class="rp-fila">

                        <span>Subtotal</span>

                        <strong>

                            ${monedaPedido(p.subtotal)}

                        </strong>

                    </div>

                    <div class="rp-fila">

                        <span>Envío</span>

                        <strong>

                            ${monedaPedido(p.envio)}

                        </strong>

                    </div>

                    <div class="rp-fila rp-total">

                        <span>Total</span>

                        <span>

                            ${monedaPedido(p.total)}

                        </span>

                    </div>

                    <div class="rp-fila">

                        <span>Estado de pago</span>

                        ${estadoPagoRepartoCaja(p)}

                    </div>

                    <div class="rp-fila">

                        <span>Pendiente de cobro</span>

                        <strong class="rp-cobrar">

                            ${monedaPedido(
                                saldoRepartoCaja(p)
                            )}

                        </strong>

                    </div>

                </div>

            </div>

            <div class="rp-pedido-footer">

                <button class="rp-secundario"
                    title="Ver detalle"
                    onclick="verDetalleRepartoCaja(
                        ${Number(p.id)}
                    )">

                    <i class="fa-solid fa-eye"></i>

                </button>

                ${p.estado !== "Entregado"

                    ? `

                        <button class="rp-whatsapp"
                            title="Mensaje para repartidor"
                            onclick="verMensajeRepartoCaja(
                                ${Number(p.id)}
                            )">

                            <i class="fa-brands fa-whatsapp"></i>

                        </button>

                    `

                    : ""

                }

                ${p.estado === "Listo"

                    ? `

                        <button class="rp-boton"
                            onclick="confirmarDespachoCaja(
                                ${Number(p.id)}
                            )">

                            <i class="fa-solid fa-truck"></i>

                            Despachar

                        </button>

                    `

                    : ""

                }

                ${p.estado === "En reparto"

                    ? `

                        <button class="rp-boton"
                            onclick="confirmarEntregaCaja(
                                ${Number(p.id)}
                            )">

                            <i class="fa-solid fa-circle-check"></i>

                            Confirmar entrega

                        </button>

                    `

                    : ""

                }

                ${p.estado === "Entregado"

                    ? `

                        <span class="rp-estado rp-entregado">

                            <i class="fa-solid fa-check"></i>

                            Entrega finalizada

                        </span>

                    `

                    : ""

                }

            </div>

        </article>

    `).join("");

}


// =====================================
// LIMPIAR FILTROS
// =====================================

function limpiarFiltrosRepartosCaja() {

    [

        "rpBuscar",

        "rpEstado",

        "rpZona"

    ].forEach(id => {

        document.getElementById(id).value = "";

    });

    const fecha = document.getElementById(
        "rpFecha"
    );

    if (fecha._flatpickr) {

        fecha._flatpickr.clear();

    } else {

        fecha.value = "";

    }

    if (typeof sincronizarSelectoresCR === "function") {

        sincronizarSelectoresCR();

    }

    renderizarTarjetasRepartosCaja();

}

// =====================================
// CONTROL DE MODALES
// =====================================

function abrirModalRepartoCaja(titulo, contenido) {

    const modal = document.getElementById(
        "modalRepartoCaja"
    );

    modal.innerHTML = `

        <div class="rp-modal-header">

            <h2>${seguroPedido(titulo)}</h2>

            <button class="rp-cerrar"
                aria-label="Cerrar"
                onclick="cerrarModalRepartoCaja()">

                <i class="fa-solid fa-xmark"></i>

            </button>

        </div>

        ${contenido}

    `;

    if (!modal.open) {

        modal.showModal();

    }

}

function cerrarModalRepartoCaja() {

    const modal = document.getElementById(
        "modalRepartoCaja"
    );

    if (modal?.open) {

        modal.close();

    }

}

function campoDetalleRepartoCaja(etiqueta, valor) {

    return `

        <div class="rp-detalle-campo">

            <small>${seguroPedido(etiqueta)}</small>

            <strong>

                ${seguroPedido(valor || "No registrado")}

            </strong>

        </div>

    `;

}


// =====================================
// DETALLE DEL REPARTO
// =====================================

function verDetalleRepartoCaja(id) {

    const pedido = obtenerRepartosCaja().find(

        p => Number(p.id) === Number(id)

    );

    if (!pedido) return;

    abrirModalRepartoCaja(

        "Detalle del reparto",

        `

        <div class="rp-modal-body">

            <div class="rp-pedido-header">

                <strong class="rp-codigo">

                    ${seguroPedido(pedido.codigo)}

                </strong>

                ${estadoRepartoHTMLCaja(
                    pedido.estado
                )}

            </div>

            <h3 class="rp-subtitulo">

                Datos de entrega

            </h3>

            <div class="rp-detalle-grid">

                ${campoDetalleRepartoCaja(

                    "Cliente",

                    pedido.cliente

                )}

                ${campoDetalleRepartoCaja(

                    "Teléfono",

                    pedido.telefono

                )}

                ${campoDetalleRepartoCaja(

                    "Zona",

                    pedido.zona

                )}

                ${campoDetalleRepartoCaja(

                    "Dirección",

                    pedido.direccion

                )}

                ${campoDetalleRepartoCaja(

                    "Referencia",

                    pedido.referencia

                )}

                ${campoDetalleRepartoCaja(

                    "Canal de origen",

                    pedido.canal

                )}

                ${campoDetalleRepartoCaja(

                    "Fecha de despacho",

                    pedido.fechaReparto

                        ? fechaHoraPedido(
                            pedido.fechaReparto
                        )

                        : "Pendiente"

                )}

                ${campoDetalleRepartoCaja(

                    "Fecha de entrega",

                    pedido.fechaEntrega

                        ? fechaHoraPedido(
                            pedido.fechaEntrega
                        )

                        : "Pendiente"

                )}

            </div>

            <h3 class="rp-subtitulo">

                Detalle del pedido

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

                        ${(pedido.platos || []).map(p => `

                            <tr>

                                <td>

                                    ${seguroPedido(p.nombre)}

                                    ${p.observaciones

                                        ? `<small>

                                            ${seguroPedido(
                                                p.observaciones
                                            )}

                                           </small>`

                                        : ""

                                    }

                                </td>

                                <td>${Number(p.cantidad)}</td>

                                <td>

                                    ${monedaPedido(p.precio)}

                                </td>

                                <td>

                                    ${monedaPedido(p.subtotal)}

                                </td>

                            </tr>

                        `).join("")}

                    </tbody>

                </table>

            </div>

            ${pedido.observaciones

                ? `

                    <div class="rp-aviso">

                        <i class="fa-solid fa-note-sticky"></i>

                        ${seguroPedido(
                            pedido.observaciones
                        )}

                    </div>

                `

                : ""

            }

            <div class="rp-resumen">

                <div class="rp-fila">

                    <span>Subtotal</span>

                    <strong>

                        ${monedaPedido(pedido.subtotal)}

                    </strong>

                </div>

                <div class="rp-fila">

                    <span>Envío</span>

                    <strong>

                        ${monedaPedido(pedido.envio)}

                    </strong>

                </div>

                <div class="rp-fila rp-total">

                    <span>Total del pedido</span>

                    <span>

                        ${monedaPedido(pedido.total)}

                    </span>

                </div>

                <div class="rp-fila">

                    <span>Estado de pago</span>

                    ${estadoPagoRepartoCaja(pedido)}

                </div>

                <div class="rp-fila">

                    <span>Pendiente de cobro</span>

                    <strong class="rp-cobrar">

                        ${monedaPedido(
                            saldoRepartoCaja(pedido)
                        )}

                    </strong>

                </div>

            </div>

        </div>

        <div class="rp-modal-footer">

            <button class="rp-secundario"
                onclick="cerrarModalRepartoCaja()">

                Cerrar

            </button>

            ${pedido.estado !== "Entregado"

                ? `

                    <button class="rp-whatsapp"
                        onclick="verMensajeRepartoCaja(
                            ${Number(pedido.id)}
                        )">

                        <i class="fa-brands fa-whatsapp"></i>

                        Mensaje para repartidor

                    </button>

                `

                : ""

            }

            ${!pedido.cobrado

                ? `

                    <button class="rp-boton"
                        onclick="irCobroDesdeRepartoCaja(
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
// INTEGRACIÓN CON COBROS POS
// =====================================

function irCobroDesdeRepartoCaja(id) {

    cerrarModalRepartoCaja();

    mostrarModuloCaja("cobros");

    abrirRegistroCobroCaja(id);

}

// =====================================
// CONSTRUIR MENSAJE DE REPARTO
// =====================================

function construirMensajeRepartoCaja(pedido) {

    const platillos = (pedido.platos || [])

        .map(p =>

            `- ${p.cantidad} x ${p.nombre}` +

            (p.observaciones

                ? ` (${p.observaciones})`

                : "")

        ).join("\n");

    return [

        "CORRALES RESTAURANT",

        "PEDIDO PARA ENTREGA A DOMICILIO",

        "",

        `Pedido: ${pedido.codigo}`,

        `Cliente: ${pedido.cliente || "Cliente"}`,

        `Teléfono: ${pedido.telefono || ""}`,

        `Zona: ${pedido.zona || ""}`,

        `Dirección: ${pedido.direccion || ""}`,

        `Referencia: ${pedido.referencia || ""}`,

        "",

        "DETALLE DEL PEDIDO",

        platillos,

        "",

        `Subtotal: ${monedaPedido(pedido.subtotal)}`,

        `Envío: ${monedaPedido(pedido.envio)}`,

        `Total: ${monedaPedido(pedido.total)}`,

        "",

        `Estado de pago: ${
            pedido.cobrado
                ? "PAGADO"
                : "PENDIENTE"
        }`,

        `Cobrar al entregar: ${
            monedaPedido(
                saldoRepartoCaja(pedido)
            )
        }`,

        "",

        `Observaciones: ${
            pedido.observaciones || "Ninguna"
        }`

    ].join("\n");

}


// =====================================
// MOSTRAR MENSAJE
// =====================================

function verMensajeRepartoCaja(id) {

    const pedido = obtenerRepartosCaja().find(

        p => Number(p.id) === Number(id)

    );

    if (!pedido) return;

    if (pedido.estado === "Entregado") {

        mensajeCaja(

            "El pedido ya fue entregado.",

            "warning"

        );

        return;

    }

    abrirModalRepartoCaja(

        "Mensaje para repartidor",

        `

        <div class="rp-modal-body">

            <p class="rp-descripcion">

                Copia la información del pedido para
                compartirla con el repartidor.

            </p>

            <br>

            <div class="rp-mensaje-contenedor">

                <textarea id="rpMensaje"
                    class="rp-mensaje"
                    readonly></textarea>

            </div>

            <div class="rp-aviso">

                <i class="fa-solid fa-circle-info"></i>

                Comparte únicamente los datos necesarios
                para realizar la entrega.

                El mensaje no se enviará automáticamente.

            </div>

        </div>

        <div class="rp-modal-footer">

            <button class="rp-secundario"
                onclick="cerrarModalRepartoCaja()">

                Cerrar

            </button>

            <button class="rp-whatsapp"
                onclick="copiarMensajeRepartoCaja()">

                <i class="fa-solid fa-copy"></i>

                Copiar mensaje

            </button>

        </div>

        `

    );

    document.getElementById(
        "rpMensaje"
    ).value = construirMensajeRepartoCaja(pedido);

}


// =====================================
// COPIAR MENSAJE
// =====================================

async function copiarMensajeRepartoCaja() {

    const campo = document.getElementById(
        "rpMensaje"
    );

    if (!campo) return;

    try {

        if (!navigator.clipboard) {

            throw new Error("Portapapeles no disponible");

        }

        await navigator.clipboard.writeText(

            campo.value

        );

        cerrarModalRepartoCaja();

        mensajeCaja(

            "Mensaje copiado correctamente.",

            "success"

        );

    } catch {

        campo.focus();

        campo.select();

        alert(

            "Seleccionamos el mensaje. " +
            "Presiona Ctrl + C para copiarlo."

        );

    }

}

// =====================================
// CONFIRMAR DESPACHO
// =====================================

function confirmarDespachoCaja(id) {

    const pedido = obtenerRepartosCaja().find(

        p => Number(p.id) === Number(id)

    );

    if (!pedido || pedido.estado !== "Listo") {

        mensajeCaja(

            "El pedido no está listo para despacho.",

            "warning"

        );

        return;

    }

    abrirModalRepartoCaja(

        "Confirmar despacho",

        `

        <div class="rp-modal-body">

            <div class="rp-resumen">

                <div class="rp-fila">

                    <span>Pedido</span>

                    <strong>

                        ${seguroPedido(pedido.codigo)}

                    </strong>

                </div>

                <div class="rp-fila">

                    <span>Cliente</span>

                    <strong>

                        ${seguroPedido(pedido.cliente)}

                    </strong>

                </div>

                <div class="rp-fila">

                    <span>Zona</span>

                    <strong>

                        ${seguroPedido(pedido.zona)}

                    </strong>

                </div>

                <div class="rp-fila rp-total">

                    <span>Cobrar al entregar</span>

                    <span>

                        ${monedaPedido(
                            saldoRepartoCaja(pedido)
                        )}

                    </span>

                </div>

            </div>

            <div class="rp-aviso">

                <i class="fa-solid fa-truck"></i>

                Al confirmar, el pedido cambiará
                al estado En reparto y se registrará
                automáticamente la fecha y hora
                del despacho.

            </div>

        </div>

        <div class="rp-modal-footer">

            <button class="rp-secundario"
                onclick="cerrarModalRepartoCaja()">

                Cancelar

            </button>

            <button class="rp-boton"
                onclick="ejecutarEstadoRepartoCaja(
                    ${Number(pedido.id)},
                    'En reparto'
                )">

                <i class="fa-solid fa-truck"></i>

                Confirmar despacho

            </button>

        </div>

        `

    );

}

// =====================================
// CONFIRMAR ENTREGA
// =====================================

function confirmarEntregaCaja(id) {

    const pedido = obtenerRepartosCaja().find(

        p => Number(p.id) === Number(id)

    );

    if (!pedido || pedido.estado !== "En reparto") {

        mensajeCaja(

            "El pedido no se encuentra en reparto.",

            "warning"

        );

        return;

    }

    abrirModalRepartoCaja(

        "Confirmar entrega",

        `

        <div class="rp-modal-body">

            <div class="rp-resumen">

                <div class="rp-fila">

                    <span>Pedido</span>

                    <strong>

                        ${seguroPedido(pedido.codigo)}

                    </strong>

                </div>

                <div class="rp-fila">

                    <span>Cliente</span>

                    <strong>

                        ${seguroPedido(pedido.cliente)}

                    </strong>

                </div>

                <div class="rp-fila">

                    <span>Estado de pago</span>

                    ${estadoPagoRepartoCaja(pedido)}

                </div>

                <div class="rp-fila rp-total">

                    <span>Pendiente de cobro</span>

                    <span>

                        ${monedaPedido(
                            saldoRepartoCaja(pedido)
                        )}

                    </span>

                </div>

            </div>

            ${!pedido.cobrado

                ? `

                    <div class="rp-aviso">

                        <i class="fa-solid fa-triangle-exclamation"></i>

                        El pedido todavía no tiene un
                        cobro POS registrado.

                        Puedes confirmar la entrega,
                        pero el saldo continuará pendiente
                        hasta registrar el cobro.

                    </div>

                `

                : `

                    <div class="rp-aviso">

                        <i class="fa-solid fa-circle-check"></i>

                        El pedido cuenta con un cobro
                        registrado correctamente.

                    </div>

                `

            }

            <br>

            <p class="rp-descripcion">

                Confirma que el cliente recibió
                correctamente su pedido.

            </p>

        </div>

        <div class="rp-modal-footer">

            <button class="rp-secundario"
                onclick="cerrarModalRepartoCaja()">

                Cancelar

            </button>

            ${!pedido.cobrado

                ? `

                    <button class="rp-secundario"
                        onclick="irCobroDesdeRepartoCaja(
                            ${Number(pedido.id)}
                        )">

                        Registrar cobro

                    </button>

                `

                : ""

            }

            <button class="rp-boton"
                onclick="ejecutarEstadoRepartoCaja(
                    ${Number(pedido.id)},
                    'Entregado'
                )">

                <i class="fa-solid fa-circle-check"></i>

                Confirmar entrega

            </button>

        </div>

        `

    );

}


// =====================================
// EJECUTAR CAMBIO DE ESTADO
// =====================================

function ejecutarEstadoRepartoCaja(id, estado) {

    const pedido = obtenerRepartosCaja().find(

        p => Number(p.id) === Number(id)

    );

    const transicionValida = pedido && (

        (pedido.estado === "Listo" &&
            estado === "En reparto") ||

        (pedido.estado === "En reparto" &&
            estado === "Entregado")

    );

    if (!transicionValida) {

        cerrarModalRepartoCaja();

        actualizarRepartosCaja();

        mensajeCaja(

            "El estado del pedido cambió. " +
            "Actualiza la información.",

            "warning"

        );

        return;

    }

    try {

        cambiarEstadoPedido(

            Number(id),

            estado,

            "Caja"

        );

        const actualizado = obtenerPedidos().find(

            p => Number(p.id) === Number(id)

        );

        if (actualizado?.estado !== estado) {

            throw new Error(

                "No fue posible actualizar el estado."

            );

        }

        cerrarModalRepartoCaja();

        actualizarRepartosCaja();

        if (typeof sincronizarDatosCaja === "function") {

            sincronizarDatosCaja();

        }

        mensajeCaja(

            estado === "En reparto"

                ? "Pedido despachado correctamente."

                : "Entrega registrada correctamente.",

            "success"

        );

    } catch (error) {

        cerrarModalRepartoCaja();

        mensajeCaja(

            error.message ||

            "No fue posible actualizar el pedido.",

            "error"

        );

    }

}

// =====================================
// SINCRONIZACIÓN DE REPARTOS
// =====================================

function sincronizarRepartosCaja() {

    if (

        typeof moduloCajaActual !== "undefined" &&

        moduloCajaActual === "repartos"

    ) {

        actualizarRepartosCaja();

    }

}


// Cambios desde otras pestañas.

window.addEventListener("storage", event => {

    if (

        event.key === "corrales_pedidos" ||

        event.key === null

    ) {

        sincronizarRepartosCaja();

    }

});


// Cambios dentro de la misma sesión.

window.addEventListener(

    "pedidosActualizados",

    sincronizarRepartosCaja

);

console.log(

    "Corrales Restaurant: gestión de repartos activa."

);
