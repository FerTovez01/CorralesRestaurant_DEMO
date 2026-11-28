
// ==========================================
// MÓDULO ADMINISTRATIVO DE PEDIDOS
// ==========================================

const iconosCanalesPedido = {

    "Catálogo": "fa-solid fa-globe",
    "WhatsApp": "fa-brands fa-whatsapp",
    "Teléfono fijo": "fa-solid fa-phone",
    "Celular": "fa-solid fa-mobile-screen",
    "Presencial": "fa-solid fa-store"

};

function claseEstadoPedido(estado) {

    return "ped-" + estado
        .toLowerCase()
        .replace(/\s+/g, "-");

}

function renderizarPedidos() {

    const contenedor = document.getElementById(
        "moduloDinamico"
    );

    contenedor.innerHTML = `

        <div class="ped-encabezado">

            <div>

                <h1>Gestión de pedidos</h1>

                <p>
                    Supervisión de pedidos de todos
                    los canales del restaurante.
                </p>

            </div>

            <button class="inv-boton-secundario"
                    onclick="actualizarModuloPedidos()">

                <i class="fa-solid fa-rotate"></i>
                Actualizar

            </button>

        </div>

        <div class="ped-indicadores"
             id="indicadoresPedidos">
        </div>

        <article class="ped-panel">

            <h3>Bandeja general de pedidos</h3>

            <div class="ped-filtros">

                <div class="inv-buscador">

                    <i class="fa-solid fa-magnifying-glass"></i>

                    <input type="text"
                           id="buscarPedido"
                           placeholder="Buscar pedido o cliente..."
                           oninput="renderizarTablaPedidos()">

                </div>

                <select id="filtroEstadoPedido"
                        onchange="renderizarTablaPedidos()">

                    <option value="">
                        Todos los estados
                    </option>

                    ${ESTADOS_PEDIDOS.map(e => `

                        <option value="${e}">${e}</option>

                    `).join("")}

                </select>

                <select id="filtroCanalPedido"
                        onchange="renderizarTablaPedidos()">

                    <option value="">
                        Todos los canales
                    </option>

                    ${CANALES_PEDIDOS.map(c => `

                        <option value="${c}">${c}</option>

                    `).join("")}

                </select>

                <select id="filtroModalidadPedido"
                        onchange="renderizarTablaPedidos()">

                    <option value="">
                        Todas las modalidades
                    </option>

                    ${MODALIDADES_PEDIDOS.map(m => `

                        <option value="${m}">${m}</option>

                    `).join("")}

                </select>

                <input type="date"
                       id="filtroFechaPedido"
                       onchange="renderizarTablaPedidos()">

            </div>

            <div class="tabla-contenedor">

                <table>

                    <thead>

                        <tr>

                            <th>Pedido</th>
                            <th>Cliente</th>
                            <th>Canal</th>
                            <th>Modalidad</th>
                            <th>Recepción</th>
                            <th>Total</th>
                            <th>Estado</th>
                            <th>Cobro</th>
                            <th>Acciones</th>

                        </tr>

                    </thead>

                    <tbody id="tablaPedidos"></tbody>

                </table>

            </div>

        </article>

        <div class="ped-distribucion">

            <article class="ped-panel">

                <h3>Pedidos por canal — Hoy</h3>

                <div id="distribucionCanalesPedidos">
                </div>

            </article>

            <article class="ped-panel">

                <h3>Pedidos por modalidad — Hoy</h3>

                <div id="distribucionModalidadPedidos">
                </div>

            </article>

        </div>

        <dialog class="ped-modal"
                id="modalPedidoAdmin">
        </dialog>

    `;

    actualizarModuloPedidos();

}

function actualizarModuloPedidos() {

    if (!document.getElementById("tablaPedidos")) {

        return;

    }

    actualizarIndicadoresPedidos();

    renderizarTablaPedidos();

    renderizarDistribucionPedidos();

}

// ==========================================
// INDICADORES ADMINISTRATIVOS
// ==========================================

function actualizarIndicadoresPedidos() {

    const hoy = fechaLocalPedido(new Date());

    const pedidos = obtenerPedidos();

    const pedidosHoy = pedidos.filter(p =>

        fechaLocalPedido(p.fechaRecepcion) === hoy

    );

    const pendientes = pedidos.filter(p =>

        !["Entregado", "Cancelado"].includes(p.estado)

    );

    const entregados = pedidos.filter(p =>

        p.estado === "Entregado" &&

        fechaLocalPedido(p.fechaEntrega) === hoy

    );

    const ventas = entregados.reduce(

        (total, p) => total + p.total,

        0

    );

    const indicadores = [

        {
            titulo: "Pedidos del día",
            valor: pedidosHoy.length,
            icono: "fa-clipboard-list"
        },

        {
            titulo: "Pedidos pendientes",
            valor: pendientes.length,
            icono: "fa-clock"
        },

        {
            titulo: "Entregados hoy",
            valor: entregados.length,
            icono: "fa-circle-check"
        },

        {
            titulo: "Ventas entregadas hoy",
            valor: monedaPedido(ventas),
            icono: "fa-wallet"
        }

    ];

    document.getElementById(
        "indicadoresPedidos"
    ).innerHTML = indicadores.map(i => `

        <article class="ped-tarjeta">

            <i class="fa-solid ${i.icono}"></i>

            <p>${i.titulo}</p>

            <h2>${i.valor}</h2>

        </article>

    `).join("");

}

// ==========================================
// TABLA DE PEDIDOS
// ==========================================

function renderizarTablaPedidos() {

    const buscar = document.getElementById(
        "buscarPedido"
    ).value.toLowerCase().trim();

    const estado = document.getElementById(
        "filtroEstadoPedido"
    ).value;

    const canal = document.getElementById(
        "filtroCanalPedido"
    ).value;

    const modalidad = document.getElementById(
        "filtroModalidadPedido"
    ).value;

    const fecha = document.getElementById(
        "filtroFechaPedido"
    ).value;

    const lista = obtenerPedidos().filter(p => {

        const texto = [

            p.codigo,
            p.cliente,
            p.telefono,
            p.mesa

        ].join(" ").toLowerCase();

        return texto.includes(buscar) &&

            (!estado || p.estado === estado) &&

            (!canal || p.canal === canal) &&

            (!modalidad || p.modalidad === modalidad) &&

            (!fecha ||
                fechaLocalPedido(p.fechaRecepcion) === fecha);

    }).sort((a, b) =>

        new Date(b.fechaRecepcion) -
        new Date(a.fechaRecepcion)

    );

    document.getElementById(
        "tablaPedidos"
    ).innerHTML = lista.map(p => {

        const minutos = Math.floor(

            (Date.now() -
                new Date(p.fechaRecepcion).getTime())

            / 60000

        );

        const retrasado =

            p.estado === "Recibido" && minutos >= 5;

        return `

            <tr class="${retrasado ? "ped-retrasado" : ""}">

                <td>

                    <span class="ped-codigo">

                        ${seguroPedido(p.codigo)}

                    </span>

                    ${retrasado ? `

                        <small class="ped-secundario">

                            <i class="fa-solid fa-clock"></i>

                            ${minutos} min sin confirmar

                        </small>

                    ` : ""}

                </td>

                <td>

                    <span class="ped-cliente">

                        ${seguroPedido(p.cliente)}

                    </span>

                    <small class="ped-secundario">

                        ${seguroPedido(p.telefono || "")}

                    </small>

                </td>

                <td>

                    <div class="ped-canal">

                        <i class="${iconosCanalesPedido[p.canal]
                            || "fa-solid fa-receipt"}"></i>

                        ${seguroPedido(p.canal)}

                    </div>

                </td>

                <td>

                    ${seguroPedido(p.modalidad)}

                    ${p.mesa ? `

                        <small class="ped-secundario">

                            Mesa ${seguroPedido(p.mesa)}

                        </small>

                    ` : ""}

                </td>

                <td>

                    ${fechaHoraPedido(p.fechaRecepcion)}

                </td>

                <td>

                    <strong>${monedaPedido(p.total)}</strong>

                </td>

                <td>

                    <span class="ped-estado
                        ${claseEstadoPedido(p.estado)}">

                        ${seguroPedido(p.estado)}

                    </span>

                </td>

                <td>

                    <span class="${p.cobrado
                        ? "ped-cobrado"
                        : "ped-no-cobrado"}">

                        ${p.cobrado ? "Cobrado" : "Pendiente"}

                    </span>

                </td>

                <td>

                    <button class="inv-accion"
                            title="Ver detalle del pedido"
                            onclick="verDetallePedidoAdmin(${p.id})">

                        <i class="fa-solid fa-eye"></i>

                    </button>

                </td>

            </tr>

        `;

    }).join("") || `

        <tr>

            <td colspan="9" class="inv-vacio">

                No se encontraron pedidos registrados.

            </td>

        </tr>

    `;

}

// ==========================================
// DETALLE DEL PEDIDO
// ==========================================

function verDetallePedidoAdmin(id) {

    const pedido = obtenerPedidos().find(
        p => p.id === Number(id)
    );

    if (!pedido) return;

    const modal = document.getElementById(
        "modalPedidoAdmin"
    );

    modal.innerHTML = `

        <div class="inv-modal-header">

            <h3>Detalle del pedido</h3>

            <button class="inv-cerrar"
                    onclick="cerrarDetallePedidoAdmin()">

                <i class="fa-solid fa-xmark"></i>

            </button>

        </div>

        <div class="ped-encabezado">

            <h1>${seguroPedido(pedido.codigo)}</h1>

            <span class="ped-estado
                ${claseEstadoPedido(pedido.estado)}">

                ${seguroPedido(pedido.estado)}

            </span>

        </div>

        <div class="ped-detalle">

            ${campoDetallePedido("Cliente", pedido.cliente)}

            ${campoDetallePedido("Teléfono", pedido.telefono)}

            ${campoDetallePedido("Canal", pedido.canal)}

            ${campoDetallePedido("Modalidad", pedido.modalidad)}

            ${campoDetallePedido(
                "Recepción",
                fechaHoraPedido(pedido.fechaRecepcion)
            )}

            ${campoDetallePedido(
                "Cobro",
                pedido.cobrado ? "Cobrado" : "Pendiente"
            )}

            ${campoDetallePedido(
                "Referencia POS",
                pedido.referenciaPOS
            )}

            ${pedido.mesa
                ? campoDetallePedido("Mesa", pedido.mesa)
                : ""}

        </div>

        ${pedido.modalidad === "Domicilio" ? `

            <h3>Información de entrega</h3>

            <div class="ped-detalle">

                ${campoDetallePedido(
                    "Dirección",
                    pedido.direccion
                )}

                ${campoDetallePedido(
                    "Referencia",
                    pedido.referencia
                )}

                ${campoDetallePedido(
                    "Zona",
                    pedido.zona
                )}

            </div>

        ` : ""}

        <h3 style="margin:20px 0">

            Platos solicitados

        </h3>

        <div class="tabla-contenedor">

            <table>

                <thead>

                    <tr>

                        <th>Plato</th>
                        <th>Cantidad</th>
                        <th>Precio</th>
                        <th>Subtotal</th>

                    </tr>

                </thead>

                <tbody>

                    ${pedido.platos.map(p => `

                        <tr>

                            <td>

                                <strong>

                                    ${seguroPedido(p.nombre)}

                                </strong>

                                <small class="ped-secundario">

                                    Receta V${p.versionReceta}

                                </small>

                                ${p.observaciones ? `

                                    <div class="ped-observaciones">

                                        ${seguroPedido(
                                            p.observaciones
                                        )}

                                    </div>

                                ` : ""}

                            </td>

                            <td>${p.cantidad}</td>

                            <td>${monedaPedido(p.precio)}</td>

                            <td>${monedaPedido(p.subtotal)}</td>

                        </tr>

                    `).join("")}

                </tbody>

            </table>

        </div>

        ${pedido.observaciones ? `

            <div class="ped-observaciones">

                <strong>

                    <i class="fa-solid fa-comment"></i>

                    Observaciones generales

                </strong>

                <p>${seguroPedido(pedido.observaciones)}</p>

            </div>

        ` : ""}

        <div class="ped-resumen">

            <div class="ped-resumen-fila">

                <span>Subtotal</span>

                <strong>

                    ${monedaPedido(pedido.subtotal)}

                </strong>

            </div>

            <div class="ped-resumen-fila">

                <span>Costo de envío</span>

                <strong>

                    ${monedaPedido(pedido.envio)}

                </strong>

            </div>

            <div class="ped-resumen-fila ped-total">

                <span>Total del pedido</span>

                <span>${monedaPedido(pedido.total)}</span>

            </div>

        </div>

        <h3>Historial de estados</h3>

        <div class="ped-historial">

            ${pedido.historial.map(h => `

                <div class="ped-evento">

                    <div class="ped-evento-icono">

                        <i class="fa-solid fa-check"></i>

                    </div>

                    <div>

                        <h4>${seguroPedido(h.estado)}</h4>

                        <p>${fechaHoraPedido(h.fecha)}</p>

                        <p>

                            Responsable:

                            ${seguroPedido(h.responsable)}

                        </p>

                        ${h.motivo ? `

                            <p>

                                Motivo:

                                ${seguroPedido(h.motivo)}

                            </p>

                        ` : ""}

                    </div>

                </div>

            `).join("")}

        </div>

        <div class="inv-modal-footer">

            <button class="inv-boton"
                    onclick="cerrarDetallePedidoAdmin()">

                Cerrar detalle

            </button>

        </div>

    `;

    if (!modal.open) {

        modal.showModal();

    }

}

function campoDetallePedido(titulo, valor) {

    return `

        <div>

            <small>${seguroPedido(titulo)}</small>

            <strong>

                ${seguroPedido(valor || "No registrado")}

            </strong>

        </div>

    `;

}

function cerrarDetallePedidoAdmin() {

    document.getElementById("modalPedidoAdmin").close();

}

// ==========================================
// DISTRIBUCIÓN DE PEDIDOS
// ==========================================

function renderizarDistribucionPedidos() {

    const hoy = fechaLocalPedido(new Date());

    const pedidos = obtenerPedidos().filter(p =>

        fechaLocalPedido(p.fechaRecepcion) === hoy

    );

    const total = pedidos.length;

    document.getElementById(
        "distribucionCanalesPedidos"
    ).innerHTML = CANALES_PEDIDOS.map(canal => {

        const cantidad = pedidos.filter(
            p => p.canal === canal
        ).length;

        return barraDistribucionPedido(

            canal,

            cantidad,

            total,

            iconosCanalesPedido[canal]

        );

    }).join("");

    document.getElementById(
        "distribucionModalidadPedidos"
    ).innerHTML = MODALIDADES_PEDIDOS.map(modalidad => {

        const cantidad = pedidos.filter(
            p => p.modalidad === modalidad
        ).length;

        const iconos = {

            "Local": "fa-solid fa-utensils",

            "Recoger": "fa-solid fa-bag-shopping",

            "Domicilio": "fa-solid fa-motorcycle"

        };

        return barraDistribucionPedido(

            modalidad,

            cantidad,

            total,

            iconos[modalidad]

        );

    }).join("");

}

function barraDistribucionPedido(
    nombre,
    cantidad,
    total,
    icono
) {

    const porcentaje = total > 0

        ? cantidad / total * 100

        : 0;

    return `

        <div class="ped-canal-fila">

            <div class="ped-canal-info">

                <span>

                    <i class="${icono}"></i>

                    ${seguroPedido(nombre)}

                </span>

                <strong>

                    ${cantidad} (${porcentaje.toFixed(1)}%)

                </strong>

            </div>

            <div class="ped-barra">

                <div class="ped-barra-valor"
                     style="width:${porcentaje}%">

                </div>

            </div>

        </div>

    `;

}

// ==========================================
// ACTUALIZACIÓN AUTOMÁTICA
// ==========================================

// Cambios realizados en otra pestaña

window.addEventListener("storage", event => {

    if (event.key === CLAVE_PEDIDOS) {

        actualizarModuloPedidos();

    }

});

// Cambios realizados en la misma pestaña

window.addEventListener(
    "pedidosActualizados",
    actualizarModuloPedidos
);

// Actualizar tiempos de espera

setInterval(() => {

    if (document.getElementById("tablaPedidos")) {

        actualizarModuloPedidos();

    }

}, 5000);
